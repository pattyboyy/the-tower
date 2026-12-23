import * as T from 'three'
import { sin, cos } from './navigation.js'

// Footprints on the painting, then height above the surface in porter
// units. Outbound and inbound paths meet in a dark gap beside the brass.
const boards = [
  [260, 427, 0], [266, 424, 1], [278, 423, 16], [268, 390, 9],
  [258, 376, 0], [244, 387, 12], [252, 416, 24], [254, 431, 2],
]
const threshold = [
  [230, 447, 0], [233, 445, 1], [228, 452, 20], [217, 418, 13],
  [213, 385, 0], [204, 400, 7], [214, 430, 12], [226, 448, 1],
]
const flowers = [
  [269, 559, 0], [266, 557, 3], [273, 544, 22], [303, 539, 12],
  [322, 542, 0], [313, 533, 16], [296, 542, 28], [277, 559, 3],
]
const leaves = [
  [263, 554, 0], [259, 555, 2], [250, 545, 21], [244, 539, 9],
  [247, 528, 0], [261, 534, 13], [270, 544, 19], [265, 556, 2],
]

export function beeLadder(scene, room, scale, map, dimensions) {
  if (room !== 'beekeeper' && room !== 'greenhouse') return
  const garden = room === 'greenhouse'
  const paths = (garden ? [flowers, leaves] : [boards, threshold]).map(
    (route) => new T.CatmullRomCurve3(route.map(([x, y, h]) => new T.Vector3(x, y, h * scale)), true),
  )
  // Offset the starts so the returns and landings don't happen together.
  const offsets = [0.06, 0.18, 0.32, 0.46, 0.57, 0.69, 0.81, 0.94]
  const n = offsets.length
  const geometry = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(n * 6), 3)
  const flight = new T.BufferAttribute(new Float32Array(n * 8), 4)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('flight', flight)
  const pixels = { value: 1 }
  const clock = { value: -1 }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    stencilWrite: true,
    stencilWriteMask: 0,
    stencilFunc: T.EqualStencilFunc,
    stencilFuncMask: 1,
    stencilRef: 0,
    uniforms: { time: clock, pixels, plate: { value: map }, dimensions: { value: dimensions } },
    vertexShader: `
      uniform float pixels;
      uniform sampler2D plate;
      uniform vec2 dimensions;
      attribute vec4 flight;
      varying vec4 pose;
      varying float light;
      void main() {
        pose = flight;
        // Read a soft pool of colour under each insect, away from fine
        // grain and seams that would otherwise flicker during flight.
        vec2 uv = vec2(position.x+512., dimensions.y-700.-position.z*.425) / dimensions;
        vec3 floorLight = textureLod(plate,uv,4.).rgb;
        light = smoothstep(.006,.29,dot(floorLight,vec3(.24,.66,.1)));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        gl_PointSize = clamp(pixels * (9.3 + 2.5 * abs(flight.w)), 3., 64.);
      }`,
    fragmentShader: `
      varying vec4 pose;
      varying float light;
      float oval(vec2 p, vec2 radius) {
        float d = length(p / radius);
        float aa = clamp(.55*fwidth(d), .04, .65);
        return 1.-smoothstep(1.-aa,1.+aa,d);
      }
      void main() {
        vec2 q = gl_PointCoord*2.-1.;
        if (pose.w < 0.) {
          gl_FragColor = vec4(.085,.04,.018,pose.z*exp(-dot(q*q,vec2(5.,18.))));
          return;
        }
        vec2 p = mat2(cos(pose.x),-sin(pose.x),sin(pose.x),cos(pose.x))*q;
        vec2 side = vec2(p.x,abs(p.y));
        float abdomen = oval(p+vec2(.21,0.),vec2(.32,.195));
        float thorax = oval(p-vec2(.15,0.),vec2(.221,.218));
        float head = oval(p-vec2(.39,0.),vec2(.155,.154));
        float pollen = oval(side-vec2(-.08,.21),vec2(.08,.063));
        // At room distance a stripe can be narrower than a pixel.
        float line = 34.*(p.x-.87*p.y*p.y);
        float stripes = smoothstep(-.3,.33,cos(line));
        float bands = mix(stripes,.54,smoothstep(2.7,6.,fwidth(line)));
        vec3 black = vec3(.12,.081,.068);
        vec3 honey = vec3(1.,.64,.16);
        vec3 fur = mix(black,honey,.13+.87*bands);
        fur = mix(fur,vec3(1.,.73,.27),thorax);
        fur = mix(fur,black,head);
        fur = mix(fur,honey,pollen);
        fur *= (.81+.45*light)*(.89-.6*dot(q,vec2(.55,1.52)));
        fur += .24*exp(-90.*dot(q+vec2(.05,.12),q+vec2(.05,.12)));
        float body = max(max(abdomen,thorax),max(head,pollen));
        // Two gauzy pairs extend during flight and fold over the back at rest.
        float beat = pose.y;
        vec2 wing = vec2(side.x+.18*beat,side.y);
        float fore = oval(vec2(wing.x+.42*side.y-.21,wing.y-.16-.32*beat),vec2(.16,.13+.23*beat));
        float hind = oval(wing-vec2(-.14,.1+.26*beat),vec2(.14,.11+.11*beat));
        float film = max(fore,hind)*(.35+.34*beat)*(1.-.8*body);
        vec3 tint = mix(vec3(.81,.74,.53),vec3(1.,.98,.86),beat);
        tint *= .75+.31*light;
        float sheen = min(1.,film+.51)*(1.-body);
        gl_FragColor = vec4(mix(fur,tint,sheen),pose.z*max(body,film));
      }`,
  })
  const swarm = new T.Points(geometry, material)
  swarm.name = 'Bee ladder'
  swarm.renderOrder = 3
  swarm.frustumCulled = false
  scene.add(swarm)

  const here = new T.Vector3()
  const ahead = new T.Vector3()
  const { smoothstep } = T.MathUtils
  return (time, zoom) => {
    pixels.value = zoom * scale
    if (clock.value === time) return
    clock.value = time
    for (let i = 0; i < n; i++) {
      const path = paths[i % 2]
      // Keep a little distance between foragers on the same course.
      const period = i % 2 ? 7.9 : 9.3
      const cycle = (time / period + offsets[i] + 0.026 * Math.sin(0.71 * time + i * 4)) % 1
      const u = cycle - 0.046 * Math.sin(4 * Math.PI * cycle)
      const phase = time * (5.2 + i * 0.23) + i * 13
      path.getPoint(u, here)
      path.getPoint((u + 0.002) % 1, ahead)
      const lift = Math.max(0, here.z)
      const air = smoothstep(lift / scale, 0.2, 5)
      const x = here.x + scale * air * 2.6 * Math.sin(phase)
      const y = here.y + scale * air * 1.8 * Math.cos(phase * 1.37)
      const yaw = Math.atan2(ahead.y - here.y - cos * (ahead.z - here.z), ahead.x - here.x)
      const beat = air * (0.68 + 0.32 * Math.sin(phase * 15))
      const opacity = smoothstep(Math.min(u, 1 - u), 0.018, 0.082)
      const size = 0.65 + 0.31 * Math.cos(i * 7)
      // Draw all contacts first. The shadows soften on the wood or
      // foliage as the bodies lift.
      positions.setXYZ(i, x - 512 + 0.19 * lift, 0, (y - 700) / sin)
      flight.setXYZW(i, 0, 0, opacity * (0.78 - 0.55 * air), -size - air * 0.6)
      positions.setXYZ(n + i, x - 512, lift, (y - 700) / sin)
      flight.setXYZW(n + i, yaw, beat, opacity, size)
    }
    positions.needsUpdate = flight.needsUpdate = true
  }
}
