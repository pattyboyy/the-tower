import { receiver, surfaces } from './receivers.js'
import { outline } from './floors.js'
import * as T from 'three'
import { sin, cos, world } from './navigation.js'

// Strength of the specular image on each finish. Only the lower floor
// reflects. Carpet, dry sand, stairs and grating absorb the reflection.
const finishes = {
  pool: 0.53,
  skates: 0.25,
  lobby: 0.24,
  locker: 0.21,
  storage: 0.43,
  junction: 0.38,
  laundry: 0.23,
  hall: 0.085,
  bowling: 0.21,
  jazz: 0.19,
  gallery: 0.15,
  executive: 0.19,
  penthouse: 0.17,
  neon: 0.24,
  utility: 0.14,
  greenhouse: 0.2,
  passage: 0.12,
  chapel: 0.15,
  // In the Ivory Suite the carpet is matte. Only the dressing glass reflects.
  security: 0.14,
  tunnel: 0.14,
  library: 0.09,

  harvest: 0.16,
  pears: 0.17,
  cider: 0.25,
  barrels: 0.26,

  rink: 0.62,
  organ: 0.29,
  cocoa: 0.19,
  claims: 0.43,
  watch: 0.15,
  clocking: 0.14,
  colour: 0.19,
  horizon: 0.37,
  rotunda: 0.39,
  winding: 0.18,
  platform: 0.46,
  gondola: 0.21,
  reception: 0.23,
  linen: 0.31,
  ballroom: 0.36,
  bathhouse: 0.58,
  promenade: 0.26,
  restaurant: 0.4,
  archive: 0.46,
  postal: 0.25,
  sorting: 0.22,
  dispatch: 0.62,
  transmitter: 0.24,
  foley: 0.19,
}

// The grates span most of the walkable area. Only the strips of glazed
// tile reflect a figure, including the apron beyond the last walkable row.
// Trace their edges independently of the route and the shadow receiver.
function dispatchTiles(scale) {
  const strips = [
    '68,316 105,334 142,354 150,360 133,353 113,344 105,337 79,327 68,325',
    '134,302 147,302 169,310 183,315 192,314 220,326 199,336',
    '210,342 226,332 261,350 281,355 283,361 306,376 284,379',
    '291,384 311,380 313,376 330,382 330,387 352,397 333,406 293,425 270,410 301,389',
    // Stop at the black cable, leaving its posts and the boxes dry.
    '404,483 460,456 478,465 498,456 498,441 582,400 590,404 596,403 628,418 647,414 662,406 662,397 704,377 720,392 550,472 568,481 564,481 564,477 563,477 563,481.9 505.3,481.9 505.3,477 503.8,477 503.8,481.9 501.5,481.9 501.5,463 492,462.5 492,471 489,471 487.5,478 474,476 461,478 444,487 429,493',
    '505.3,482.8 563,482.8 563,486 552,486 548,490 540,491 537,486 521,489 521,491 512,491 505.3,489',
  ].map((line) => outline(line).map(({ x, y }) => new T.Vector2(x, y)))
  const geometry = new T.ShapeGeometry(strips.map((ring) => new T.Shape(ring)))
  const vertices = geometry.getAttribute('position')
  for (let i = 0; i < vertices.count; i++)
    vertices.setXYZ(i, ...world({ x: vertices.getX(i), y: vertices.getY(i), h: 0 }))

  // Skip the mirror camera when even the longest reflected stride falls
  // on dry metal. Pad by the shader's sampling window in floor coordinates.
  const bounds = strips.map((ring) => {
    const box = new T.Box2().setFromPoints(ring)
    box.min.x -= 42 * scale
    box.max.x += 42 * scale
    box.min.y -= 124 * scale
    box.max.y += 22 * scale
    return box
  })
  return { geometry, visible: (p) => bounds.some((box) => box.containsPoint(p)) }
}

// A single small camera follows the feet from *below* the floor. Rendering
// only the porter's solid geometry keeps moving cuffs, coat and stride in
// register and omits his projected shadows and all scenery from the pass.
export function floorReflections(renderer) {
  const target = new T.WebGLRenderTarget(192, 320, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const mirror = new T.OrthographicCamera(-48, 48, 136, -24, 1, 1000)
  mirror.rotation.x = Math.asin(sin)
  mirror.layers.set(1)
  return (scene, room, name) => {
    if (!finishes[name]) return
    const scale = room.playerScale
    const pool = name === 'pool'
    // The basin is outside the walkable receiver. A small quad follows
    // the boots and the existing water stencil cuts out the coping and
    // ladders. The mirror image starts below the lip of the pool.
    const tiles = name === 'dispatch' && dispatchTiles(scale)
    const shape = pool
      ? new T.PlaneGeometry(96 * scale, 160 * scale / sin).rotateX(-Math.PI / 2)
      : tiles
        ? tiles.geometry
        : receiver(surfaces(name, room)[0])
    const feet = new T.Vector2()
    const material = new T.ShaderMaterial({
      defines: tiles ? { DISPATCH_TILES: 1 } : name === 'storage' ? { FLOOD_MIRROR: 1 } : {},
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      stencilWrite: true,
      stencilWriteMask: 0,
      stencilFuncMask: pool ? 3 : 1,
      stencilRef: pool ? 2 : 0,
      stencilFunc: T.EqualStencilFunc,
      uniforms: {
        reflection: { value: target.texture },
        feet: { value: feet },
        scale: { value: scale },
        strength: { value: finishes[name] },
        flood: { value: 0 },
        water: { value: pool ? 2 : ['bathhouse', 'storage', 'junction', 'linen'].includes(name) ? 1 : 0 },
        time: { value: 0 },
      },
      vertexShader: `
        varying vec2 floorPoint;
        void main(){
          floorPoint=(modelMatrix*vec4(position,1.)).xz*vec2(1.,.425)+vec2(512.,700.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        uniform sampler2D reflection;
        uniform float strength,water,time,scale,flood;
        uniform vec2 feet;
        varying vec2 floorPoint;
        void main(){
          vec2 d=(floorPoint-feet)/scale;
          if(abs(d.x)>42. || d.y< -22. || d.y>124.)discard;
          float y=floorPoint.y;
          float ripple=.22*sin(y*2.1)+.15*sin(y*4.87);
          ripple+=water*(sin(y*.73+time*2.16)+.65*sin(y*1.46-time+floorPoint.x*.13));
          float reach=max(0.,d.y);
          vec2 uv=(d+vec2(48.+ripple*(.24+.028*reach),24.))/vec2(96.,160.);
          float blur=.46+3.2*smoothstep(-6.,102.,reach);
          #ifdef DISPATCH_TILES
            // Scuffed glaze scatters the hem more than the soles. Keep
            // the flecks fixed to the painted floor as the porter turns.
            vec2 p=floorPoint;
            float grain=sin(4.6*p.y+.54*p.x+sin(p.x*1.6))*.52
                       +sin(2.7*p.y-.61*p.x)*.28+sin(8.1*p.y-.75*p.x)*.20;
            float spread=smoothstep(0.,75.,reach);
            uv+=vec2(grain*.018,sin(p.x*1.4+p.y*.82)*.008)*(.15+spread);
            blur=.52+(2.42+grain*.55)*spread;
          #endif
          #ifdef FLOOD_MIRROR
            // Fine parallel wavelets stay anchored in water coordinates.
            // They fold the long image of the coat away from the ankles.
            float swell=sin(.29*y-.27*floorPoint.x+.82*time);
            float wave=sin(y*1.48+.13*floorPoint.x+1.84*time+.82*ripple+1.6*swell);
            float chop=.69*wave+.31*sin(y*3.42-.18*floorPoint.x-time*2.24);
            float stretch=flood*smoothstep(8.,77.,reach);
            uv+=vec2(.035*chop,.039*wave+.025*swell)*stretch;
            blur=mix(blur,.55+1.62*smoothstep(4.,99.,reach),flood);
          #endif
          vec2 dx=vec2(.0042*exp2(blur),0.);
          vec4 sample0=textureLod(reflection,uv,blur)*.42
            +.22*(textureLod(reflection,uv+dx,blur)+textureLod(reflection,uv-dx,blur))
            +.07*(textureLod(reflection,uv+2.*dx,blur)+textureLod(reflection,uv-2.*dx,blur));
          vec3 rgb=sRGBTransferOETF(vec4(sample0.rgb/max(.01,sample0.a),1.)).rgb;
          float fade=1.-smoothstep(0.,112.,d.y);
          #ifdef DISPATCH_TILES
            fade=(1.-smoothstep(20.,104.,reach))*(.85+.15*grain);
            rgb*=vec3(.86,1.,1.06);
          #endif
          #ifdef FLOOD_MIRROR
            float sheen=.79+.18*wave+.19*chop+.09*swell;
            float veil=(1.-smoothstep(47.,118.,reach))*sheen;
            fade=mix(fade,1.61*veil,flood);
            rgb*=mix(vec3(1.),vec3(1.17,1.28,1.39),flood);
          #endif
          if(water>1.5){
            rgb*=vec3(.74,1.,1.12);
            fade=(1.-smoothstep(48.,122.,d.y))*(.86+.14*cos(y*.58-time*1.6));
          }
          gl_FragColor=vec4(rgb*vec3(.73,.78,.83),sample0.a*strength*fade*(.94+.085*ripple));
        }`,
    })
    const plane = new T.Mesh(shape, material)
    plane.name = 'Porter reflection'
    plane.renderOrder = -2
    scene.add(plane)
    let sampledAt = -Infinity
    return (p, time, reduced) => {
      plane.visible =
        p.h === 0 && (!tiles || tiles.visible(p)) && (!pool || (p.x > 235 && p.x < 848 && p.y < 779))
      if (!plane.visible) {
        sampledAt = -Infinity
        return
      }
      if (!reduced) material.uniforms.time.value = time
      // Only the blurred upper body is visible beyond the coping. When
      // stationary, refresh that pose at 6 Hz while the water continues
      // to distort it every frame. Track every step at full rate.
      if (pool && feet.x === p.x && feet.y === p.y + 22 && time >= sampledAt && time - sampledAt < 1 / 6) return
      sampledAt = time
      // The mirror image rises twice as far as the reflecting surface.
      const depth = name === 'storage' ? (scene.userData.floodLevel ?? 0) : 0
      const lift = 2 * cos * depth
      if (name === 'storage') {
        // Bit one follows the painted waterline beyond the ankles. The dry
        // concrete retains its original polish when he steps ashore.
        material.stencilFuncMask = depth > 0 ? 3 : 1
        material.stencilRef = depth > 0 ? 2 : 0
        material.uniforms.flood.value = T.MathUtils.smoothstep(depth, 0, 6)
      }
      feet.set(p.x, p.y + (pool ? 22 : -lift))
      if (pool) plane.position.set(...world({ x: feet.x, y: feet.y + 56 * scale, h: 0 }))
      mirror.left = -48 * scale
      mirror.right = 48 * scale
      mirror.top = 136 * scale
      mirror.bottom = -24 * scale
      mirror.updateProjectionMatrix()
      mirror.position.set(...world(p))
      mirror.position.y -= 500 * sin
      mirror.position.z += 500 * cos
      const bg = scene.background
      const alpha = renderer.getClearAlpha()
      try {
        scene.background = null
        renderer.setClearAlpha(0)
        renderer.setRenderTarget(target)
        renderer.render(scene, mirror)
      } finally {
        renderer.setRenderTarget(null)
        renderer.setClearAlpha(alpha)
        scene.background = bg
      }
    }
  }
}
