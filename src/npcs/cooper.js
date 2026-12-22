import { cos, sin, PI, gold, sides } from './workshop.js'
import { makeShadow } from '../porter.js'

export function firkinShadow(firkin) {
  const [base, shade] = makeShadow(firkin)
  base.position.y = 0.35
  base.scale.set(0.52, 0.58, 1)
  shade.position.set(5, 0.31, -4)
  shade.scale.set(0.74, 0.81, 1)
}

export function nape(head, hair) {
  // Uneven tufts tuck under the dark tape of the cap, then turn
  // away from the neck at the collar.
  for (let i = -10; i <= 10; i++) {
    const a = i * 0.148, x = sin(a), z = -cos(a)
    const end = -1.32 + 2.12 * x * x + 0.8 * cos(i * 3.91)
    const strand = (h, radius, offset, width) =>
      [radius * x + offset * z, h, radius * z - offset * x - 0.23, width]
    const path = [
      strand(9.51, 6.83, 0.05, 0.63),
      strand(6, 7.39, 0.57 + 0.38 * cos(i), 1.07),
      strand(3.6, 7.22, 0.09, 1.06),
      strand(end + 1.81, 6.54, -0.64, 0.72),
      strand(end, 5.71 + 0.44 * sin(7 * i), -0.98 + 0.66 * sin(i), 0.04),
    ]
    head.stroke(hair, path, 1.08, [x, 0, z], 0.48, 7)
    if (i % 2)
      head.stroke(i % 3 ? 0x856449 : 0xb99c78,
        path.map(([u, y, v, w]) => [u + 0.49 * w * x, y, v + 0.49 * w * z, w]), 0.11)
  }
  for (let i = 0; i < 6; i++) {
    const a = i * PI / 3 + 0.19
    head.stroke(0x695a44, [[10.56, 7.97, 8.45], [12.18, 8.07, 8.62],
      [14.97, 6.13, 6.91], [16.55, 2.49, 2.82], [16.89, 0.12, 0.12]]
      .map(([y, w, d]) => [w * sin(a), y, d * cos(a)]), 0.16)
  }
  head.oval(0x483526, 0, 16.94, 0, 0.97, 0.47, 0.97, 0, 8)
}

// Keep the woven edges in the same deforming mesh as the checked shirt.
// The wide face of each strap turns over the shoulder with the cloth.
export function braces(m) {
  const web = [0x2f1d16, 0xb1824d, 0x46352a, 0x4d3c2e, 0x46352a, 0xb1824d, 0x2f1d16]
  const strap = (rows) => {
    m.fabric = [0.63, 0, 0.82]
    m.grid(rows.length, 7, (j, i) => {
      const [x, y, z, rise, back] = rows[j]
      const u = [-1.56, -1.24, -0.97, 0, 0.97, 1.24, 1.56][i]
      const crown = (1 - 0.38 * u * u) * 0.29
      const f = Math.max(-1, Math.min(1, z / 4))
      return m.vertex(web[i], x + u, y + u * rise + crown * (1 - Math.abs(f)), z + u * back + f * crown)
    }, false)
    m.fabric = [0.49, 0.04, 0.29]
  }
  for (const s of sides) {
    const rows = [[7.3, 2], [7.6, 6], [8, 10], [8.5, 15], [8.8, 19], [8.8, 22], [8.5, 26], [8.3, 29]]
      .map(([x,y]) => [s * x, y, m.chest(x * s, y) + 0.36, 0, -0.46 * s])
    strap([...rows,
      [s * 8, 30.8, 5.9, -0.2 * s, -0.42 * s],
      [s * 7.7, 32.38, 3.1, -0.39 * s, -0.28 * s],
      [s * 7.6, 33, 0, -0.45 * s, 0],
      [s * 7.6, 32.38, -3.1, -0.39 * s, 0.27 * s],
      [s * 7.6, 30.8, -6.37, -0.27 * s, 0.42 * s],
      [s * 6.9, 28.1, -8.27, -0.28 * s, 0.34 * s],
      [s * 5.2, 24.63, -8.61, -0.72 * s, 0.26 * s],
      [s * 2.9, 22.1, -8.68, -0.8 * s, 0.11 * s],
      [s * 0.96, 19.8, -8.92, -0.6 * s, 0],
    ])
    m.oval(gold, s * 8.8, 19, m.chest(s * 8.8, 19) + 0.89, 1.52, 0.57, 0.53)
    m.oval(0x65381e, s * 7.3, 1.2, 7.48, 2, 2.67, 0.95)
    m.oval(gold, s * 7.3, 0.7, 8.43, 0.64, 0.64, 0.25)
  }
  strap([[0, 20, -9.19, 0, 0], [0, 15, -8.86, 0, 0], [0, 10, -8.42, 0, 0],
    [0, 6, -8.45, 0, 0], [0, 1.8, -8.86, 0, 0]])
  for (const y of [1.6, 19.8]) {
    const w = y > 10 ? 2.74 : 2.12
    m.oval(0x703a21, 0, y, -9.28, w, 2.89, 0.84)
    m.oval(0x4b2a1e, 0, y, -9.56, w - 0.37, 2.43, 0.77)
    m.oval(gold, 0, y, -10.34, 0.67, 0.67, 0.18)
  }
  m.fabric = null
}
