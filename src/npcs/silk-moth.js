import { ease, keys, lerp, once, sides, windowed } from './workshop.js'

const { sin, cos, PI } = Math

// Span, leading edge and trailing edge. The two fans overlap at the root.
// Keep them in the same mesh so the pair still costs one draw per side.
const fore = [
  [0, -1.1, 0.65],
  [1.5, -1.91, 1.33],
  [3.6, -2.9, 1.8],
  [5.6, -3.32, 1.51],
  [6.68, -3.36, 0.74],
  [7.28, -3.18, -0.51],
  [7.55, -2.84, -2.19],
]
const hind = [
  [0, -0.14, 2.16],
  [1.33, -0.1, 3.34],
  [2.7, 0.14, 3.98],
  [3.65, 0.36, 3.77],
  [4.3, 0.69, 3.29],
  [4.67, 1.01, 2.62],
  [4.84, 1.35, 1.7],
]

function fan(wing, side, outline) {
  const front = outline === fore
  const steps = 18
  wing.grid(
    outline.length,
    steps + 1,
    (i, j) => {
      const [x, from, to] = outline[i]
      const u = side > 0 ? j / steps : 1 - j / steps
      const span = x / outline.at(-1)[0]
      const z = lerp(from, to, u)
      const y = (front ? 0.23 : -0.18) + 0.36 * sin(PI * u) - 0.21 * span * span + 0.075 * cos(12 * PI * u) * span
      // Dusty tips, a warm broken border and pale veins between folds.
      const edge = i === outline.length - 1 || u > 0.95 || u < 0.04
      const bar = i === outline.length - 2 || (u > 0.82 && u < 0.9)
      const pigment = edge ? 0x92543a : bar ? 0xc69765 : front ? 0xfff9e6 : 0xedd4aa
      const shade = (0.83 + 0.19 * sin(PI * span)) * (1 + 0.1 * cos(12 * PI * u))
      return wing.vertex(pigment, side * x, y, z, shade)
    },
    false,
  )
}

function buildWing(part, moth, side) {
  const wing = part(moth, 'Moth wing', side * 0.51, 1.08, 0)
  wing.fabric = [0.52, 0, 0.25]
  fan(wing, side, hind)
  fan(wing, side, fore)
  // An umber eye with a crescent of old gold and a pin of reflected light.
  wing.oval(0x99572c, side * 4.38, 0.605, -0.94, 1.02, 0.11, 0.92, 0, 10)
  wing.oval(0x493033, side * 4.52, 0.68, -1.04, 0.72, 0.09, 0.63, 0, 10)
  wing.oval(0xffefd7, side * 4.33, 0.76, -1.18, 0.33, 0.06, 0.29, 0, 8)
  return wing
}

// Times are seconds after the existing story cue. The last shallow arc
// bleeds off the lateral motion before the feet touch the crown.
const approach = [
  [5, 27, 13, 20, 2.5, -0.15],
  [5.65, 27, 29, 10, 1.91, -0.39],
  [6.14, 18, 34, -2, 1.18, -0.26],
  [6.68, 7, 29, -7, 0.38, 0.13],
  [7.05, 2, 26, -4, 0.03, 0.17],
  [7.45, 0.64, 20.8, -0.75, 0.29, -0.04],
  [7.76, 0.65, 17.34, 0, 0.48, 0],
]

const perch = approach.at(-1).slice(1)

export function silkMoth(part, hat) {
  const moth = part(hat, 'The twentieth moth')
  moth.fabric = [0.7, 0, 0.4]
  moth.oval(0xb6946c, 0, 1.01, 1.17, 0.62, 0.52, 2.21)
  moth.oval(0xfff2d7, 0, 1.18, -0.45, 0.91, 0.87, 1.54)
  moth.oval(0xead0a6, 0, 1.26, -1.87, 0.7, 0.61, 0.73)
  const wings = sides.map((side) => {
    moth.oval(0x38262b, side * 0.54, 1.42, -2.12, 0.29, 0.28, 0.34, 0, 8)
    moth.stroke(
      0x82563d,
      [
        [side * 0.27, 1.55, -2.26],
        [side * 1.27, 2.03, -3.35],
        [side * 2.22, 1.91, -4.33, 0.35],
      ],
      0.15,
    )
    for (const row of [-1, 0, 1]) {
      moth.stroke(
        0x754930,
        [
          [side * 0.4, 1, row],
          [side * 1.05, 1.04, row * 1.36],
          [side * 1.62, 0, row * 1.88, 0.62],
        ],
        0.106,
        undefined,
        1,
        4,
      )
    }
    return { side, wing: buildWing(part, moth, side) }
  })
  const cue = once()
  return (time, happened, reduced) => {
    const u = cue(time, happened, reduced)
    moth.visible = u !== null && u > 5
    if (!moth.visible) return
    const [x, y, z, yaw, bank] = u >= 7.76 ? perch : keys(u, approach)
    const fly = 1 - ease(u, 7.33, 7.76)
    const phase = fly ? 32 * u + 0.84 * sin(u * 6.2) : 0
    moth.position.set(x, y + 0.46 * fly * sin(phase - 0.93), z)
    moth.rotation.set(0.13 * fly, yaw, bank, 'YXZ')
    moth.scale.setScalar(lerp(0.5, 1, ease(u, 5, 6)))
    // Ease the last upstroke into a still pose. A saved arrival and
    // reduced motion both skip directly to contact with the straw.
    const lift = 0.42 + 0.78 * sin(phase)
    const fold = 0.61 * windowed(u, 7.39, 7.67, 7.77, 8.19)
    const breathe = reduced ? 0 : 0.44 * windowed((u - 8.2) % 7.3, 1.2, 2.4, 2.8, 4.6)
    for (const { side, wing } of wings) {
      wing.rotation.z = side * lerp(0.23 + fold + breathe, lift, fly)
      wing.rotation.y = side * (0.04 + 0.16 * fly * cos(phase))
    }
  }
}
