import { receiver, surfaces } from './receivers.js'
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
  dispatch: 0.32,
  transmitter: 0.24,
  foley: 0.19,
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
    const shape = pool
      ? new T.PlaneGeometry(96 * scale, 160 * scale / sin).rotateX(-Math.PI / 2)
      : receiver(surfaces(name, room)[0])
    const feet = new T.Vector2()
    const material = new T.ShaderMaterial({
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
        uniform float strength,water,time,scale;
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
          vec2 dx=vec2(.0042*exp2(blur),0.);
          vec4 sample0=textureLod(reflection,uv,blur)*.42
            +.22*(textureLod(reflection,uv+dx,blur)+textureLod(reflection,uv-dx,blur))
            +.07*(textureLod(reflection,uv+2.*dx,blur)+textureLod(reflection,uv-2.*dx,blur));
          vec3 rgb=sRGBTransferOETF(vec4(sample0.rgb/max(.01,sample0.a),1.)).rgb;
          float fade=1.-smoothstep(0.,112.,d.y);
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
      plane.visible = p.h === 0 && (!pool || (p.x > 235 && p.x < 848 && p.y < 779))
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
      const lift = name === 'storage' ? 2 * cos * (scene.userData.floodLevel ?? 0) : 0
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
