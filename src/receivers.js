import { ballroomShadow } from './ballroom-light.js'
import { gardenRay } from './glasshouse.js'
import { shoreShadow } from './shore.js'
import { archShadow, tileEdge } from './promenade.js'
import * as T from 'three'
import { point, world } from './navigation.js'
import { classic, surfaces } from './room-floors.js'
export { surfaces }

export function receiver({ boundary, obstacles }) {
  const ring = (points) => points.map(({ x, y }) => new T.Vector2(x, y))
  const geo = new T.BufferGeometry()
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute([boundary, ...obstacles].flat().flatMap(world), 3),
  )
  geo.setIndex(T.ShapeUtils.triangulateShape(ring(boundary), obstacles.map(ring)).flat())
  return geo
}

// Build a strip in the same painted coordinates as the walking route.
// Pair the left and right edges at each bend so triangles never span
// two pitches. The strip receives light only, it has no collision surface.
function flightReceiver({ points, radius }) {
  const position = [], uv = [], index = []
  for (const [i, p] of points.entries()) {
    const a = points[i - 1] ?? p, b = points[i + 1] ?? p
    const dx = b.x - a.x, dy = b.y - a.y
    const size = radius / Math.hypot(dx, dy)
    for (const side of [-1, 1]) {
      position.push(...world(point(p.x - side * dy * size, p.y + side * dx * size, p.h)))
      uv.push(side, 0)
    }
    const j = i * 2
    if (i) index.push(j - 2, j - 1, j, j, j - 1, j + 1)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  return geometry
}

// Render the animated meshes from the direction of the dominant light.
// One small, reusable coverage map suffices for every floor and camera zoom.
// A wider filter away from the soles simulates an area light's penumbra.
export function shadowPass(renderer) {
  const target = new T.WebGLRenderTarget(256, 256, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const camera = new T.OrthographicCamera(-192, 192, 192, -192, 0.1, 2000)
  camera.layers.set(1)
  const origin = { value: new T.Vector3() },
    slope = { value: new T.Vector2() },
    scale = { value: 1 }
  const caster = new T.ShaderMaterial({
    side: T.DoubleSide,
    depthWrite: false,
    depthTest: false,
    uniforms: { origin, slope, scale },
    vertexShader: `
      uniform vec3 origin;
      uniform vec2 slope;
      uniform float scale;
      void main(){
        vec3 v=((modelMatrix*vec4(position,1.)).xyz-origin)/scale;
        gl_Position=vec4((v.xz+v.y*slope)/146.,0.,1.);
      }`,
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
  })
  return (scene, room, name) => {
    const strength = { value: 0 }
    // The bathhouse column and the ballroom chairs stand over the floor.
    // Let their painted depth stop both the shadow and its floor stencil.
    const depthTest = !!classic[name] || name === 'bathhouse' || name === 'ballroom'
    const projection = name === 'gallery' ? '#define GALLERY_SHADOW\n'
      : name === 'transmitter' ? '#define RELAY_SHADOW\n'
      : name === 'promenade' ? '#define PALM_SHADOW\n' + tileEdge : ''
    const settings = {
      uniforms: { origin, scale, strength, mask: { value: target.texture } },
      transparent: true,
      depthWrite: false,
      depthTest,
      side: T.DoubleSide,
      forceSinglePass: true,
      stencilWrite: true,
      stencilFunc: T.EqualStencilFunc,
      stencilFuncMask: 1,
      stencilWriteMask: 0,
      vertexShader: `
        uniform vec3 origin;
        uniform float scale;
        #ifdef FLIGHT_SHADOW
          uniform vec2 slope;
          varying float across;
        #endif
        varying vec2 d;
        void main(){
          d=(position.xz-origin.xz)/scale;
          #ifdef FLIGHT_SHADOW
          d+=(position.y-origin.y)*slope/scale;
          across=uv.x;
          #endif
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,.7,0.),1.);
        }`,
      fragmentShader: projection + `
        varying vec2 d;
        uniform sampler2D mask;
        #ifdef FLIGHT_SHADOW
          varying float across;
        #endif
        #if defined(GALLERY_SHADOW) || defined(PALM_SHADOW) || defined(RELAY_SHADOW)
          uniform vec3 origin;
          uniform float scale;
        #endif
        uniform float strength;
        void main(){
          float r=length(d);
          if(r>144.)discard;
          vec2 uv=.5+d/292.;
          float blur=.7+2.12*smoothstep(0.,96.,r);
          #ifdef GALLERY_SHADOW
          vec2 at=origin.xz+scale*d;
          vec2 onPrint=vec2(at.x+512.,700.+at.y*.425);
          float windowLight=smoothstep(385.,422.,onPrint.x)*(1.-smoothstep(11.8,17.,abs(dot(onPrint-vec2(470.,296.),vec2(.468,.884)))));
          blur-=windowLight*(.21+.74*smoothstep(0.,82.,r));
          #endif
          vec2 dx=vec2(.75*exp2(blur)/256.,0.);
          float penumbra=textureLod(mask,uv,blur).a*.36;
          penumbra+=.16*(textureLod(mask,uv+dx,blur).a+textureLod(mask,uv-dx,blur).a+
                        textureLod(mask,uv+dx.yx,blur).a+textureLod(mask,uv-dx.yx,blur).a);
          #ifdef FLIGHT_SHADOW
          penumbra*=(1.-smoothstep(15.,51.,r))*(1.-smoothstep(.62,1.,abs(across)));
          #endif
          float fade=(1.-smoothstep(67.,144.,r))*(1.-.36*smoothstep(9.,88.,r));
          #ifdef RELAY_SHADOW
          // The equipment aisle is narrow and lit from both sides.
          // Soften the cast before it hits the edge of the gallery mask.
          if(origin.y>77.) fade*=1.-smoothstep(9.,44.,r);
          #endif
          #ifdef GALLERY_SHADOW
          float carpet=307.+.31313*(onPrint.x-409.);
          float edge=smoothstep(.1,10.4,carpet-onPrint.y);
          float toe=1.-smoothstep(2.,14.,r);
          float endFade=mix(1.,max(toe,edge),smoothstep(404.,415.,onPrint.x)*(1.-smoothstep(542.,567.,onPrint.x)));
          gl_FragColor=vec4(.105,.058,.063,penumbra*endFade*mix(min(.38,strength)*fade,strength*(1.-smoothstep(85.,141.,r)),windowLight));
          #elif defined(PALM_SHADOW)
          vec2 at=origin.xz+scale*d;
          vec2 tile=vec2(at.x+512.,700.+at.y*.425);
          float aisle=1.-smoothstep(40.,99.,abs(origin.x+280.));
          float edge=mix(1.,tileEdge(tile),aisle*smoothstep(12.,42.,r));
          vec2 feet=vec2(origin.x+512.,700.+origin.z*.425);
          if(feet.x>574. && feet.x<692.){
            // Keep contact at the shoes even under the middle stile.
            float pane=panoramaBeam(panoramaFrame(tile));
            vec2 frame=panoramaFrame(feet);
            float mat=(1.-smoothstep(13.,26.,abs(frame.x)))*(1.-smoothstep(28.,42.,frame.y));
            edge*=mix(1.,.35+.65*pane,smoothstep(5.,22.,r)*mat);
          }
          gl_FragColor=vec4(.036,.026,.058,penumbra*strength*fade*edge);
          #else
          gl_FragColor=vec4(.019,.014,.024,penumbra*strength*fade);
          #endif
        }`,
    }
    const material = new T.ShaderMaterial(settings)
    // Mark the visible floor for travelling light, before any translucent
    // drawing. Leave the actor and wet-floor stencil bits undisturbed.
    const floorMask = new T.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      depthTest,
      side: T.DoubleSide,
      transparent: true,
      forceSinglePass: true,
      stencilWrite: true,
      stencilWriteMask: 4,
      stencilRef: 4,
      stencilZPass: T.ReplaceStencilOp,
    })
    const planes = surfaces(name, room).map((f) => {
      const plane = new T.Mesh(receiver(f), material)
      const mask = new T.Mesh(plane.geometry, floorMask)
      mask.position.y = 0.8
      mask.renderOrder = -110
      mask.name = 'Floor coverage'
      scene.add(mask)
      plane.renderOrder = -1
      plane.name = 'Light-space shadow'
      scene.add(plane)
      return [plane, f.h]
    })
    const runs = []
    if (name === 'stairs' || name === 'greenhouse') {
      // Share the caster and its map with the landing. Project the same
      // light ray onto the slope instead of baking a shadow into each tread.
      const inclined = new T.ShaderMaterial({
        ...settings,
        defines: { FLIGHT_SHADOW: 1 },
        uniforms: { ...settings.uniforms, slope },
      })
      for (const flight of room.navigation.flights) {
        const mesh = new T.Mesh(flightReceiver(flight), inclined)
        mesh.name = 'Shadow on the flight'
        mesh.renderOrder = -1
        scene.add(mesh)
        runs.push([mesh, flight.points[0], flight.points.at(-1)])
      }
    }
    return (pos, key) => {
      for (const [plane, h] of planes) plane.visible = pos.h === h
      let onFlight = false, transition = 1
      for (const [mesh, bottom, top] of runs) {
        mesh.visible = pos.h > bottom.h && pos.h < top.h
        if (mesh.visible) {
          onFlight = true
          transition = T.MathUtils.smoothstep(Math.min(pos.h - bottom.h, top.h - pos.h), 0, 13)
        } else if (pos.h === bottom.h || pos.h === top.h) {
          const end = pos.h === bottom.h ? bottom : top
          const reach = Math.hypot(pos.x - end.x, pos.y - end.y)
          transition = Math.min(transition, T.MathUtils.smoothstep(reach, 0, 14))
        }
      }
      if (!onFlight && !planes.some(([plane]) => plane.visible)) return
      origin.value.set(...world(pos))
      scale.value = room.playerScale
      if (name === 'greenhouse') {
        slope.value.set(gardenRay.x, gardenRay.z)
        strength.value = (onFlight ? 0.63 : Math.max(key.density, 0.52)) * transition
      } else {
        if (onFlight) slope.value.set(-0.22, 0.37)
        else slope.value.copy(key.direction)
        strength.value = (onFlight ? 0.43 : key.density) * transition
      }
      if (name === 'ballroom') strength.value = ballroomShadow(pos, slope.value, strength.value)
      if (name === 'beach') shoreShadow(pos, slope.value)
      if (name === 'promenade') strength.value = archShadow(pos, slope.value, strength.value)
      // Blend into the direction of the tall window as he crosses
      // the strip on the runner. Leave the shared light vector alone.
      if (name === 'gallery') {
        const distance = Math.abs((pos.x - 470) * 0.468 + (pos.y - 296) * 0.884)
        const light = T.MathUtils.smoothstep(pos.x, 396, 436) * (1 - T.MathUtils.smoothstep(distance, 10, 28))
        slope.value.x += (-0.79 - slope.value.x) * light
        slope.value.y += (1 - slope.value.y) * light
        strength.value += (0.75 - strength.value) * light
      }
      camera.position.copy(origin.value)
      camera.position.z += 500
      const bg = scene.background,
        alpha = renderer.getClearAlpha()
      try {
        scene.background = null
        scene.overrideMaterial = caster
        renderer.setClearAlpha(0)
        renderer.setRenderTarget(target)
        renderer.render(scene, camera)
      } finally {
        renderer.setRenderTarget(null)
        renderer.setClearAlpha(alpha)
        scene.overrideMaterial = null
        scene.background = bg
      }
    }
  }
}
