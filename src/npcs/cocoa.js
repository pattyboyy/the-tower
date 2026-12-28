import * as T from 'three'
import { sin as tilt, cos as rise } from '../navigation.js'

const { sin, cos, PI } = Math
const { smoothstep } = T.MathUtils
const cream = 0xfff1d2
const brass = 0xd19a52
const iron = 0x30212a

// The urn is fixed across from the windows. Carry two narrow reflections
// down the turned body, breaking their edges at each change in curvature.
export function copperUrn(tank, part) {
  const copper = 0x8e4226
  const dark = 0x371d1b
  tank.fabric = [0.27, 0.64, 0.28]
  const shine = (a, center, width) => Math.exp(-(((a - center) / width) ** 2))
  const profile = [
    [-22.3, 9.86, iron, 0.21],
    [-21.35, 9.7, iron],
    [-20.9, 9.55, brass],
    [-20.55, 9.4, copper],
    [-20.2, 8.6, dark],
    [-19.8, 8.6, copper],
    [-19.35, 8.45, copper],
    [-18.7, 6.45, dark],
    [-17.8, 5.5, copper],
    [-14.2, 5.43, copper, 0.52],
    [-13.9, 5.7, brass],
    [-13.38, 5.78, brass],
    [-12.5, 6.6, dark],
    [-11.05, 8.2, copper],
    [-10.3, 8.33, copper, 1.3],
    [-10, 8.5, dark],
    [-9.55, 8.55, dark],
    [-9.17, 8.59, brass],
    [-8.79, 8.52, brass],
    [-8.52, 8.27, dark],
    [-7.87, 8.06, copper, 0.6],
    [-7.32, 8.04, copper],
    [-1, 8.01, copper, 0.79],
    [6.7, 7.98, copper],
    [10.4, 7.97, copper, 1.13],
    [11.35, 8.01, copper, 0.54],
    [11.6, 8.23, dark],
    [11.92, 8.34, brass],
    [12.55, 8.33, brass],
    [12.82, 8.11, dark],
    [13.23, 8.14, copper],
    [13.68, 8.25, copper],
    [13.96, 8.27, dark],
    [14.18, 8.77, iron],
    [14.61, 8.74, copper, 1.3],
    [14.98, 8.45, copper],
    [15.43, 7.36, copper],
    [16.06, 5.6, copper, 1.25],
    [16.6, 2.29, copper],
    [16.79, 1.98, brass],
    [17.22, 1.86, brass],
  ]
  tank.grid(
    profile.length,
    64,
    (i, j, a) => {
      const [y, r, pigment, shade = 1] = profile[i]
      const column = a - PI - 0.2 + 0.027 * sin(y * 0.65) + (8 - r) * 0.13
      const warm = shine(column, -0.67, 0.15) + 0.55 * shine(column, -0.37, 0.06)
      const cool = shine(column, 0.95, 0.093) + 0.18 * shine(column, 0.69, 0.18)
      const color = new T.Color(pigment).multiplyScalar(0.43 + 0.49 * sin(3 * a) ** 2 + 0.11 * cos(17 * a))
      color.lerp(new T.Color(0xffd799), warm * 0.48).lerp(new T.Color(0xb4dbdf), cool * 0.67)
      return tank.vertex(color, r * sin(a), y, r * cos(a), shade * (y < -20.7 ? 0.09 : 0.63))
    },
    true,
    true,
  )
  tank.oval(iron, 0, 18.04, 0, 1.85, 1.39, 1.85)
  tank.oval(brass, 0, 19.22, 0, 0.7, 0.31, 0.7)
  for (const s of [-1, 1]) {
    for (const y of [2, 9]) tank.oval(brass, s * 7.94, y, 0, 1.01, 1.26, 1.48, 0, 8)
    tank.stroke(
      iron,
      [
        [s * 8, 9, 0],
        [s * 11.55, 9.53, 0],
        [s * 12.5, 6.8, 0],
        [s * 11.41, 3.45, 0],
        [s * 8, 2, 0],
      ],
      0.82,
    )
    tank.stroke(
      0xeec68a,
      [
        [s * 8.44, 9.73, -0.29],
        [s * 11.54, 10.24, -0.18],
        [s * 12.98, 8.23, -0.38, 0.1],
      ],
      0.18,
    )
  }
  // A flanged valve and black lever, with its outlet above the jug.
  tank.oval(dark, 0, 5, -7.76, 2.78, 2.78, 0.69)
  tank.oval(brass, 0, 5, -8.28, 2.18, 2.18, 0.57)
  tank.stroke(
    brass,
    [
      [0, 5, -8.5],
      [0, 5, -10.8],
      [0, 4.8, -12.9],
      [0, 2, -13],
    ],
    1.02,
  )
  tank.oval(0xb57234, 0, 5.15, -12.7, 1.36, 1.62, 1.37)
  tank.stroke(
    brass,
    [
      [0, 5.7, -12.7],
      [0, 8, -12.7],
    ],
    0.55,
  )
  tank.stroke(
    iron,
    [
      [-2.65, 8.33, -12.7],
      [0, 8, -12.7],
      [2.65, 8.33, -12.7],
    ],
    0.67,
  )
  tank.oval(brass, 0, 2.46, -13, 1.25, 0.49, 1.25)
  // An elbow runs up from the back of the boiler. Raise the dial
  // above Sara's shoulder so the needle stays visible during a refill.
  tank.stroke(brass, [[6.6, 9, 2], [9.14, 9, 2], [9.14, 18.6, 2]], 0.55)
  tank.oval(dark, 9.14, 9, 2, 0.89, 0.91, 0.91)
  tank.oval(brass, 9.14, 17.72, 2, 0.94, 0.71, 0.93)
  const angle = PI + 0.11
  const dial = (x, y, z) => [
    9.14 + z * sin(angle) + x * cos(angle),
    y + 21,
    2 + z * cos(angle) - x * sin(angle),
  ]
  const bezel = [
    [-0.99, 0.01, dark], [-0.98, 2.86, dark],
    [-0.75, 3.34, dark], [0.05, 3.37, dark], [0.2, 3.28, brass], [0.55, 3.26, brass],
    [0.69, 3.07, 0xffd376], [0.71, 2.94, brass], [0.57, 2.81, iron],
    [0.45, 2.7, dark], [0.45, 2.6, cream], [0.45, 2.36, cream],
  ]
  tank.grid(bezel.length, 36, (i, j, a) => {
    const [z, r, col] = bezel[i]
    return tank.vertex(col, ...dial(r * sin(a), r * cos(a), z), 0.89 + 0.21 * cos(a))
  }, true, true)
  tank.fabric = [0.62, 0, 0.13]
  for (let i = -6; i <= 6; i++) {
    const major = i % 3 === 0
    tank.grid(2, 2, (k, j) => {
      const a = 0.36 * i + (j - 0.5) * (major ? 0.13 : 0.08)
      const r = k ? 2.48 : major ? 1.7 : 2.07
      return tank.vertex(i > 3 ? 0xb33419 : iron, ...dial(r * sin(a), r * cos(a), 0.5))
    }, false)
  }
  tank.grid(2, 9, (k, j) => {
    const a = 1.21 + 0.13 * j
    const r = k ? 2.56 : 2.2
    return tank.vertex(0xb33419, ...dial(r * sin(a), r * cos(a), 0.51))
  }, false)
  tank.fabric = null
  const needle = part(tank, 'Urn pressure needle', ...dial(0, 0, 0.63))
  needle.rotation.order = 'YXZ'
  needle.rotation.y = angle
  needle.stroke(0xc32417, [[0, -0.7, 0], [0, 0.39, 0], [0, 2.08, 0, 0.33]], 0.24, [1, 0, 0], 0.44, 6)
  needle.oval(iron, 0, 0, 0, 0.39, 0.39, 0.23, 0, 8)
  return needle
}

// Pipe the wings and necks onto the individual buns in the painting.
// The foreground cutout puts the tray at 365. Separate the three rows
// along the sight line so each crust covers the row behind it.
export function choux(fixture, part) {
  const base = 367
  const counter = fixture([480, base, 0], 'Pastry tray')
  counter.scale.setScalar(1)
  const tray = part(counter, 'Choux swans', -480, 0, 0)
  const puffs = [
    [478.3, 301.3], [484.9, 304.6], [491.4, 307.9], [498.2, 310.4],
    [470.6, 303.3], [476.8, 306.3], [483.1, 308.9], [490.5, 312.2],
    [463.1, 304.8], [468, 308.1], [476, 310.7], [482.4, 313.3],
  ]
  const icing = 0xfff5e1
  const profile = [
    [-3.88, 3.24, 0.03], [-3.12, 1.85, 0.8], [-2, 0.88, 1.19],
    [-0.77, 0.39, 1.29], [0.34, 0.12, 1.04], [1.54, -0.14, 0.58], [2.19, -0.36, 0.05],
  ]
  const edge = [-1, -0.53, 0.04, 0.47, 1]
  const tones = [0x84401f, 0xe48d39, 0xfbc576, icing, icing]
  const neck = [
    [1, -0.35, 1], [1.99, 0.53, 0.98], [2.32, 1.52, 0.77], [2.1, 2.42, 0.61],
    [1.1, 3.64, 0.58], [0.87, 4.55, 0.59], [1.11, 5.34, 0.62], [1.76, 5.92, 0.74],
    [2.52, 6, 0.94], [3.25, 5.71, 0.68], [3.66, 5.24, 0.42], [4.13, 4.79, 0.03],
  ]
  function pastry(x, y, row, i, broken = false) {
    const z = 3 * row
    const h = (base - y + tilt * z) / rise
    const size = 0.91 + 0.12 * sin(5.1 * i)
    const reach = 0.11 * sin(i * 2.7)
    // Leave a thin edge of sugar along the fold of each wing.
    function wing(lift, depth) {
      tray.grid(profile.length, tones.length, (j, k) => {
        const [u, v, w] = profile[j]
        const fold = edge[k] + (k === 3 ? 0.19 * sin(j * 5 + i) : 0)
        return tray.vertex(tones[k], x + u * (0.88 + 0.08 * cos(i)), h + lift + v * size + w * fold,
          z + depth + w * (1 - fold * fold) * 0.51, 1.08 + 0.21 * sin(i + j * 8 + k))
      }, false)
    }
    wing(0.94, -0.84)
    if (!broken) {
      tray.grid(neck.length, 6, (j, k, a) => {
        const [u, v, w] = neck[j]
        const from = neck[Math.max(0, j - 1)], to = neck[Math.min(j + 1, neck.length - 1)]
        const angle = Math.atan2(to[1] - from[1], to[0] - from[0])
        const colour = j > 9 ? 0xbd5421 : k === 1 ? 0xb45623 : k === 5 ? icing : 0xffcf8e
        return tray.vertex(colour, x + u + reach * v + w * sin(a) * sin(angle),
          h + size * v - w * sin(a) * cos(angle), z + w * cos(a))
      })
      // A dot of chocolate on the head.
      const eye = x + 2.66 + reach * 6
      tray.panel(0x492019, [0.21, -0.21].map(dy =>
        [-0.19, 0.19].map(dx => [eye + dx, h + size * 6 + dy, z + 0.98])))
    }
    wing(-0.42, 0.97)
  }
  puffs.forEach(([x, y], i) => pastry(x, y, Math.floor(i / 4), i))
  // The one Sara keeps for herself sits just off the tray.
  pastry(503.25, 324.15, 3, 12, true)
}

// A swan on the jug and mug. The decoration follows the
// changing radius of each vessel and stays clear of the handle.
export function transfer(vessel, color, angle, y, scale, radius) {
  const trace = (path, width) =>
    vessel.stroke(
      color,
      path.map(([dx, dy, k = 1]) => {
        const h = y + dy * scale
        const r = radius(h) + 0.06
        const a = angle + (dx * scale) / r
        return [r * sin(a), h, r * cos(a), k]
      }),
      width * scale,
      [sin(angle), 0, cos(angle)],
      0.48,
    )
  swan(trace)
}

export function swan(trace) {
  trace(
    [
      [-2.66, 0.24, 0.03],
      [-1.29, -0.72, 1.28],
      [0, -0.98, 1.46],
      [1.38, -0.71, 0.53],
      [1.63, -0.03, 0.48],
      [0.85, 1.23, 0.46],
      [1.14, 1.94, 0.58],
      [1.92, 1.82, 0.64],
      [2.47, 1.41, 0.05],
    ],
    0.51,
  )
  trace(
    [
      [-2.07, 0.88, 0.08],
      [-1.12, 0.15],
      [0, -0.04, 1.2],
      [0.72, -0.59, 0.15],
    ],
    0.28,
  )
  trace(
    [
      [-2.31, -1.71, 0.03],
      [0, -1.94],
      [2.27, -1.71, 0.08],
    ],
    0.18,
  )
}

// Ease in the diameter while the leading edge falls, then let the tail
// fall free as the jug tips upright. The origin is the actual pouring lip.
export function thread(mesh, phase, start, stop, duration, length, reach = 0) {
  const head = T.MathUtils.clamp((phase - start) / duration, 0, 1)
  const tail = T.MathUtils.clamp((phase - stop) / duration, 0, 1)
  mesh.visible = head > tail
  if (!mesh.visible) return
  // Milk leaves the spout with a little outward speed. Travel along the
  // counter grows linearly while the drop grows with elapsed time squared.
  const drop = length * (head * head - tail * tail)
  const run = reach * (head - tail)
  mesh.position.x -= reach * tail
  mesh.position.y -= length * tail * tail
  mesh.rotation.z = -Math.atan2(run, drop)
  const width = (0.28 + 0.72 * smoothstep(head, 0, 1)) * (1 - 0.8 * tail)
  mesh.scale.set(width, Math.hypot(drop, run), width)
}

export function crema(foam) {
  foam.fabric = [0.32, 0, 0.14]
  // Repeat the transfer on the stoneware, leaving cocoa between the strokes.
  swan((path, width) => foam.stroke(
    cream,
    path.map(([x, y, weight = 1]) => [1.27 * x, 0.09, -1.29 * y, weight]),
    width * 1.54, [0, 1, 0], 0.19,
  ))
  for (let i = 0; i < 10; i++) {
    const a = i * 2.36
    const r = 0.09 + 0.13 * sin(1.7 * i) ** 2
    foam.oval(i % 3 ? 0xd7a677 : cream, 3.68 * sin(a), 0, 3.61 * cos(a), r, 0.1, r, 0, 5)
  }
}

// Two wisps on a small camera-facing plane. Both start inside the rim
// and drift away from the pour. The mug owns the effect as it moves.
export function cocoaSteam(mug) {
  const time = { value: 0 }
  const motion = { value: 0 }
  const steam = new T.Mesh(
    new T.PlaneGeometry(20, 24),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time, motion },
      vertexShader: `
      varying vec2 st;
      void main(){
        st=uv;
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=vec2(position.x,position.y+12.)*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `
      varying vec2 st;
      uniform float time,motion;
      float wisp(float x,float h,float t,float phase){
        float u=t-5.*h+phase;
        float drift=h*(.15*sin(2.6*u)+.17*cos(u)+motion);
        float d=(x-drift-.076*sin(1.45*u)) / (.054+.155*h);
        return exp(-d*d)*(.62+.38*sin(2.*u));
      }
      void main(){
        float y=st.y;
        float x=st.x-.5;
        float a=wisp(x+.081,y,time*1.54,.2)+wisp(x-.06,y,time*1.21,2.7);
        a*=smoothstep(0.,.09,y)*(1.-smoothstep(.13,.96,y));
        gl_FragColor=vec4(.94,.87,.76,.41*a);
        #include <colorspace_fragment>
      }`,
    }),
  )
  steam.name = 'Cocoa steam'
  steam.position.y = 4.56
  steam.frustumCulled = false
  mug.add(steam)
  return (t, sweep, travel) => {
    time.value = t
    motion.value = 0.06 * sweep - 0.18 * travel
    steam.visible = t > 0
  }
}
