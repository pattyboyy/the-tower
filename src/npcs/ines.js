import { capVisor, cos, gold, ink, PI, sides, sin, stripe } from './workshop.js'

// Pin the hair low at the nape and let the ends at the temples trail
// the turn towards the lamp. The roots stay inside the leather band.
function pinnedHair(head, hair) {
  head.oval(hair, 0, 4, -7, 4.62, 4.57, 4.48, 0, 10)
  head.userData.tendrils = []
  for (const s of sides) {
    const start = head.vertices.length / 3
    const loose = (path, radius, color) => head.stroke(
      color, path.map(([x, y, z, w]) => [s * x, y, z, w]), radius, [s * 0.65, 0, 0.78], 0.74,
    )
    loose([
      [3.19, 10, 6.2], [5.53, 8.31, 5.23], [6.31, 6.04, 3.65],
      [6.1, 4.33 + 0.5 * s, 4.33, 0.58], [6.48, 2.03 + s * 0.83, 3.84, 0.03],
    ], 0.42, hair)
    loose([
      [5.75, 9.7, 3], [6.36, 7.44, 3.55], [6.66, 5.75, 2.38, 0.7],
      [6.88, 4.51 - 0.47 * s, 2.67, 0.04],
    ], 0.27, 0x513329)
    head.userData.tendrils.push([start, head.vertices.length / 3])
    for (let j = 0; j < 3; j++) {
      const x = s * (2.21 + 1.14 * sin(0.84 * j))
      head.oval(j === 1 ? 0x422924 : hair, x, 1.51 + 0.7 * j, -7.32 + j, 2.38, 3.29, 3.05, s * (0.43 - 0.32 * j), 8)
    }
    head.stroke(0x55382a, [
      [s * 4.68, 8, -4.9], [s * 5.42, 5.77, -4.56], [s * 5.21, 2.53, -6.21],
      [s * 3.1, 0.48, -8.17], [s * 1.3, -0.14, -8.9, 0.1],
    ], 0.58, [s, 0, -0.4], 0.67)
  }
}

export function ferryCap(head, cloth, hair) {
  pinnedHair(head, hair)
  const start = head.vertices.length / 3
  // Pitch the crown up above the winged wheel. The dip in the cloth
  // falls away towards the centre so the top closes without a crease.
  const tilt = [0, 0, 0.58, 1.55, 1.66, 1.7, 1.14, 0.25]
  const rise = (a, row) => tilt[row] * cos(a) +
    Math.min(1, tilt[row]) * (0.21 * sin(3 * a + 0.54) - 0.43 * sin(a))
  head.loft(cloth, [
    [9.35, 7.4, 8.1], [10.8, 7.73, 8.27], [13.74, 8.08, 8.66],
    [15.32, 9.3, 10.17, 0.58], [15.92, 9.33, 10.31, 0.66],
    [16.39, 8.92, 9.83, 0.61], [16.64, 6.11, 6.75, 0.49], [16.54, 1.41, 1.53, 0.41],
  ], 32, (v, a, row) => { v[1] += rise(a, row) })
  const piping = Array.from({ length: 25 }, (_, i) => {
    const a = i * PI / 12
    return [9.33 * sin(a), 15.92 + rise(a, 4), 10.31 * cos(a) + 0.66]
  })
  head.stroke(0x9c7343, piping, 0.16, undefined, 1, 5)
  capVisor(head, ink, 8.31, 10.85)
  stripe(head, 0xc18e46, 10.05, 8.08, 8.68, 0.89)
  for (const s of sides) head.oval(gold, s * 7.72, 10.33, 1.91, 0.54, 0.76, 0.73, 0, 8)
  head.oval(gold, 0, 12.8, 8.54, 1.69, 1.69, 0.61)
  head.userData.headband = [start, head.vertices.length / 3]
}

export function rainCollar(body) {
  // Cut away the front of the standing collar for the shirt and tie.
  const rim = (y, w, d, turn) => Array.from({ length: 25 }, (_, i) => {
    const a = turn + (2 * PI - 2 * turn) * i / 24
    return [w * sin(a), y - 0.75 * cos(a), d * cos(a) + 0.46]
  })
  const top = rim(36.36, 6.52, 6.27, 0.68)
  body.panel(0x173741, [rim(31.27, 8.79, 7.04, 0.57), rim(34.3, 7.74, 6.98, 0.72), top])
  body.stroke(0x3f5e60, top, 0.14, undefined, 1, 5)
  body.loft(0xe7d6b5, [[33.12, 5.72, 5.92, 1], [35.74, 5.47, 5.5, 0.77]])
  // Keep the knot between the two folded points. The blade lies flat
  // against the bib and disappears under the overlapping lapels.
  const tie = 0x782821
  const blade = [[30.6, 1.05], [28, 1.19], [24, 1.43], [21, 1.6], [18, 1.74], [14, 1.88], [12, 0.11]]
  body.panel(tie, blade.map(([y, w]) =>
    [-1, 0, 1].map(u => [u * w, y, body.chest(u * w, y) + 0.91 - 0.23 * Math.abs(u), 1 + 0.16 * u]),
  ))
  body.loft(tie, [
    [29.43, 0.88, 0.48, body.chest(0, 29.43) + 0.87, 0.71],
    [30.17, 1.17, 0.83, body.chest(0, 30.17) + 1.02],
    [31.69, 1.72, 0.98, body.chest(0, 31.69) + 1.27],
    [32.54, 1.45, 0.57, body.chest(0, 32.54) + 1.05, 0.76],
  ], 10)
  for (const s of sides) {
    const at = (x, y, h) => [s * x, y, body.chest(x, y) + h]
    body.panel(0xe3d1a9, [
      [[s * 0.18, 35.23, 7.44], [s * 3.15, 35.57, 6.05], [s * 5.08, 35.88, 3.72]],
      [at(0.65, 32.33, 1.48), at(3.55, 32.64, 1.01), at(5.26, 33.19, 0.46)],
      [at(1.44, 30.2, 1.53), at(3.81, 30, 1.51), at(5.06, 30.8, 1.12)],
      [at(3.87, 27.6, 1.32), at(4.04, 27.17, 1.21), at(4.28, 27.71, 1.02)],
    ])
    body.stroke(0xa18252, [at(1.44, 30.2, 1.57), at(4.02, 27.18, 1.28), at(5.06, 30.8, 1.13)], 0.094)
  }
}
