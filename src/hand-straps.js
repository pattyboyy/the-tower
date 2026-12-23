import { point, world } from './navigation.js'
import { Tailored } from './npcs/atelier.js'

// Pin on the illustrated rail, hanging length on the print, twist and leather.
// The return at the left door has a shorter, darker grip beside the upright.
const grips = [
  [221, 212, 17, -0.37, 0x7d775e],
  [262, 192, 24, -0.24, 0xaba483],
  [300, 173, 23, 0.54, 0xe2d5a2],
  [336.2, 155, 25, -0.21, 0xffe5ab],
  [372.4, 137, 24, 0.64, 0xfff2bd],
  [409, 119, 24, 0.69, 0xffdfa3],
  [447, 100, 23, -0.1, 0xefd198],
  [484.5, 80, 25, 0.38, 0xa1946c],
  [530, 57, 26, -0.13, 0x77664e],
]

// The background and the moving grips share their mounting coordinates.
export function strapWindows(rect) {
  return grips.map(([x, y, length]) => rect(x, y + length / 2 + 2, 14, length + 4))
}

export function handStraps(scene, finish) {
  const straps = grips.map(([x, y, length, twist, hide]) => {
    const m = new Tailored(scene, finish, 'Hand strap', ...world(point(x, y, 120)))
    m.fabric = [0.53, 0, 0.44]
    m.stroke(0x382117, [[0, 0, 0], [0, -10, 0]], 1.26)
    m.fabric = [0.3, 0.62, 0.34]
    m.loft(0x754422, [[-2.8, 1.1, 1], [-1, 1.9, 1.7], [0.8, 1.1, 1]], 7)
    m.loft(0xcb9148, [[-9.8, 1.3, 1.1], [-8.8, 1.6, 1.4], [-6.8, 1.35, 1.3]], 7)
    m.fabric = [0.53, 0.25, 0.44]
    m.stroke(
      hide,
      [
        [0, -9, 0],
        [-2.2, -15, 0],
        [-3.28, -22, 0],
        [0, -25, 0],
        [3.28, -22, 0],
        [2.2, -15, 0],
        [0, -9, 0],
      ],
      1.31,
      [0, 0, 1],
      0.82,
      7,
    )
    m.finish()
    m.scale.y = length / 23.6
    m.rotation.y = twist
    m.scale.x = 1 - 0.17 * Math.abs(twist)
    return { strap: m, frequency: 6 / Math.sqrt(m.scale.y) }
  })

  // Follow the existing bell and departure clocks. The grips lag the first
  // acceleration, rebound, then lose phase according to pendulum length.
  const ring = (u) => (u > 0 ? Math.exp(-2.9 * u) * Math.sin(9 * u) : 0)
  return (seconds, age, reduced) => {
    const t = seconds % 18
    const bell = 0.08 * ring(t - 2.93) - 0.061 * ring(t - 3.53) + 0.03 * ring(t - 7)
    const idle = Math.max(0, 1 - age)
    const lag = Math.max(0, age - 1.06)
    const kick = 0.43 * Math.exp(-0.92 * lag) * Math.min(1, 7 - age)
    for (let i = 0; i < straps.length; i++) {
      const { strap, frequency } = straps[i]
      const breeze = 0.027 * Math.sin(2.71 * seconds + i * 0.37)
      strap.rotation.z = reduced ? 0 : idle * (breeze + bell) - kick * Math.sin(frequency * lag)
    }
  }
}
