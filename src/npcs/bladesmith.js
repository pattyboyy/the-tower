import { MathUtils } from 'three'
import { apron } from './rounds.js'
import { sides, gold, ink, stripe, windowed } from './workshop.js'

const { sin, cos } = Math
const { lerp, smoothstep } = MathUtils
const hide = 0x683522
const edge = 0x301d1a
const welt = 0xad6937
const stitch = 0xdfab68

// These pieces share the tailor's shoulder and hem deformation. Run
// the straps across the back and fasten both ends to the waist belt.
export function benchApron(body) {
  body.fabric = [0.48, 0, 0.37]
  apron(body, hide, welt, 23, -8, 8.7)
  const belt = (y, h, w, d, c) => {
    body.loft(
      c,
      [
        [y, w, d],
        [y + h, w, d],
      ],
      36,
    )
  }
  belt(-0.56, 4.28, 13.81, 9.83, edge)
  belt(-0.34, 3.82, 13.95, 9.94, hide)
  for (const y of [0.04, 3.06]) belt(y, 0.21, 14, 10, welt)
  const leather = [edge, hide, stitch, hide, 0x89482c, hide, stitch, hide, edge]
  const widths = [-1.66, -1.45, -1.27, -1.14, 0, 1.14, 1.27, 1.45, 1.66]
  for (const s of sides) {
    const rows = [
      [7.3, 22.1, body.chest(s * 7.3, 22.1) + 1.34, 0, -0.36],
      [7.6, 24.7, body.chest(s * 7.6, 24.7) + 0.65, 0, -0.37],
      [8, 28.4, body.chest(s * 8, 28.4) + 0.48, -0.1, -0.38],
      [8.51, 30.44, 6.49, -0.42, -0.35],
      [8.7, 32.43, 3.47, -0.43, -0.25],
      [8.7, 33.1, 0, -0.49, 0],
      [8.7, 32.41, -3.7, -0.46, 0.28],
      [8.5, 30.65, -6.02, -0.4, 0.38],
      [8.1, 27.91, -7.92, -0.38, 0.35],
      [6.71, 25, -8.63, -0.54, 0.27],
      [4.58, 21.88, -9.02, -0.66, 0.17],
      [2.43, 18.45, -9.08, -0.66, 0.09],
      [0, 14.64, -9.12, -0.61, 0],
      [-2.45, 10.7, -8.73, -0.58, -0.12],
      [-4.59, 6.81, -8.66, -0.48, -0.2],
      [-6.52, 3.41, -8.77, -0.42, -0.29],
      [-6.94, 2.46, -8.92, -0.2, -0.3],
    ]
    body.grid(
      rows.length,
      widths.length,
      (j, i) => {
        const [x, y, z, slope, tilt] = rows[j]
        const w = widths[i]
        const bend = 0.23 - 0.084 * w * w
        const f = MathUtils.clamp(z / 3.8, -1, 1)
        return body.vertex(
          leather[i],
          s * (x + w),
          y + w * slope + bend * (1 - Math.abs(f)),
          z + w * tilt + f * bend,
        )
      },
      false,
    )
    // Square brass slides and a doubled tab under the rivet.
    const slide = (u, v) => [s * (6.73 + u + v * 0.56), 24.9 + v - 0.56 * u, -9.07 + 0.28 * u + 0.22 * v]
    body.stroke(
      gold,
      [
        [-1.74, 1.2],
        [1.74, 1.2],
        [1.74, -1.2],
        [-1.74, -1.2],
        [-1.74, 1.2],
      ].map(([u, v]) => slide(u, v)),
      0.28,
    )
    body.stroke(welt, [slide(-1.58, 0), slide(1.58, 0)], 0.33)
    body.oval(edge, s * 7, 2, -8.83, 2.07, 2.54, 0.78, -s * 0.36, 10)
    body.oval(0x82422c, s * 7, 2, -9.16, 1.78, 2.28, 0.66, -s * 0.36, 10)
    body.oval(gold, s * 7, 1.5, -9.82, 0.58, 0.58, 0.27, 0, 8)
    body.oval(gold, s * 7.34, 22.86, body.chest(s * 7.34, 22.86) + 1.75, 0.62, 0.62, 0.35, 0, 8)
  }
  // The diamond takes the wear where the two straps cross.
  body.grid(
    3,
    4,
    (j, i, a) =>
      body.vertex(
        [edge, welt, hide][j],
        [3.23, 2.86, 2.46][j] * sin(a),
        14.64 + [4.24, 3.91, 3.37][j] * cos(a),
        -9.39 - 0.25 * j,
      ),
    true,
    true,
  )
  body.oval(gold, 0, 14.64, -9.94, 0.86, 0.86, 0.28, 0, 8)
  body.fabric = null
}

// A receding hairline. Fine grey locks turn just clear of the ears,
// tapering into the existing cropped nape.
export function silverLocks(head, hair) {
  head.oval(0x998b7e, 0, 6.34, -4.34, 6.48, 3.46, 3.38, 0, 18)
  for (let i = -14; i <= 14; i++) {
    const a = i * 0.113
    const side = Math.abs(sin(a))
    const top = 9.13 + 1.43 * side + 0.44 * sin(i * 1.77) + 0.28 * cos(3 * a)
    const end = 0.95 + 6.6 * side ** 3 + 0.52 * cos(4.5 * i)
    const path = [
      [top, 6.85, 0.23, 0.14],
      [lerp(top, end, 0.21), 7.41, 0.07, 0.87],
      [lerp(top, end, 0.48), 7.73, 0, 1.04],
      [lerp(top, end, 0.78), 7.2, -0.045, 0.88],
      [end, 6.29 + side * 0.73, -0.074, 0.08],
    ].map(([y, r, twist, w]) => {
      const b = a + twist * sin(a) + 0.06 * cos(i + y * 0.59) + 0.042 * sin(i * 1.18 + y * 0.28) + 0.12 * cos(y * 0.47)
      return [r * sin(b), y, -r * cos(b) - 0.38, w]
    })
    head.stroke(i % 4 ? hair : 0x978677, path, 0.95, [sin(a), 0, -cos(a)], 0.53, 6)
    if (i % 2)
      head.stroke(
        0xd2c5b0,
        path.map(([x, y, z, w]) => [x + 0.44 * w * sin(a), y, z - 0.41 * w * cos(a), w]),
        0.085,
        undefined,
        1,
        4,
      )
  }
}

export function shopBoot(foot, s) {
  foot.fabric = [0.45, 0.03, 0.32]
  foot.loft(0x3a2521, [
    [3.8, 4.63, 5.66],
    [5.1, 4.86, 5.88],
    [6.26, 4.92, 5.89],
    [6.58, 4.74, 5.79],
  ])
  stripe(foot, welt, 4.32, 4.88, 5.91, 0.39)
  stripe(foot, ink, 6.28, 4.99, 5.96, 0.48)
  foot.stroke(
    hide,
    [
      [0, 0.65, -5.58],
      [0, 4.8, -5.86],
      [0, 8.53, -6.3],
      [0, 8.31, -4.89],
      [0, 5.92, -4.74],
    ],
    0.92,
    [0, 0, 1],
    0.38,
  )
  foot.oval(gold, s * 4.88, 5.36, -0.32, 0.26, 0.51, 0.51, 0, 7)
  foot.fabric = null
}

// The teeth occupy z=5.9..20.7 on the file. Travel along the middle of
// that face, compensating for its rake at the fixed height of the steel.
export function filePass(file, t, u, action, sight, test) {
  const phase = 9.4 * t + 0.37 * sin(4 * t)
  // Clear the tip before either inspection starts. The file approaches
  // from above after the edge is horizontal again.
  const aside = Math.max(
    windowed(t % 25.32, 8.55, 9, 13.89, 14.39),
    Math.floor(t / 8.44) % 3 === 2 ? windowed(u, 1.86, 2.32, 4.19, 4.65) : 0,
  )
  const load = action * (1 - aside)
  const stroke = sin(phase) * load
  const rise = smoothstep(-cos(phase), 0, 0.87)
  const z = 15 + 2.52 * load + 4.85 * stroke
  const y = 52.18 + (31 - z) * Math.tan(0.052) + 0.63 * rise
  file.position.set(16 - 13 * load + sight + 3 * test, lerp(55, y, load), z)
  file.rotation.set(0.052, 0, -0.048 * load)
  return stroke
}
