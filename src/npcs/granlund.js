import { Color } from 'three'

const { sin, cos, PI } = Math

// Two swept halves. Keep the central part and the lower lip clear so the
// corners lift with his smile and the first bite is visible in profile.
export function whiskers(head, hair, washed) {
  head.fabric = [0.57, 0, 0.7]
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const t = i / 6
      const ink = new Color(0x43241a).multiplyScalar(0.85 + 0.44 * cos(4 * i) + 0.45 * t)
      head.stroke(
        ink,
        [
          [s * (0.06 + 0.34 * t), 2.92, 7.08, 0.5],
          [s * (0.46 + 1.06 * t), 2.62 + 0.14 * t, 7.66 - 0.44 * t],
          [s * (1.31 + 1.1 * t), 2.09 + 0.3 * t, 7.78 - 0.74 * t],
          [s * (2.31 + 1.11 * t), 1.76 + 0.29 * t, 7.28 - 0.91 * t, 0.94],
          [s * (2.95 + 1.32 * t), 1.06 + 0.14 * cos(4 * i + s), 6.64 - 1.09 * t, 0.08],
        ],
        0.39,
        [0, 0, 1],
        1.35,
      )
    }
  }
  // Bind the moustache to the existing expression shapes, before the hair.
  head.userData.faceCount = head.vertices.length / 3
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const u = i / 4
      head.stroke(
        hair,
        [
          [s * 6.8, 10, 2],
          [s * 7.37, 8.36, 1 + 1.7 * u],
          [s * 7.04, 6.63, 1.74 + 1.59 * u],
          [s * (6.95 - 0.73 * u), 4.95, 1.77 + 1.81 * u, 0.75],
          [s * (6.62 - 0.65 * u), 3.63 + 0.52 * sin(i * 2), 1.84 + 1.66 * u, 0.06],
        ],
        0.6,
        [s, 0, 0.3],
        0.66,
      )
    }
    // Short locks turning out over the collar. Combed flat at breakfast.
    for (let i = 0; i < 8; i++) {
      const a = 0.14 + 0.19 * i + 0.04 * cos(i * 2 + s)
      const at = (r, y, b, w = 1) => [s * r * sin(a + b), y, -r * cos(a + b), w]
      const end = 0.34 + 2.3 * sin(a) ** 2 + 0.87 * cos(4 * i + s)
      const curl = washed ? 0 : 1.1
      head.stroke(
        hair,
        [
          at(7.32, 9, 0),
          at(7.88 + curl * 0.3, 7, -0.04),
          at(7.45 + curl * 0.5, 4.24, -0.12),
          at(6.89 + curl * 0.8, end + 0.65, -0.18, 0.86),
          at(6.31 + curl * (1.41 + 0.39 * sin(i * 5)), end, -0.29 + 0.09 * cos(i * 3), 0.04),
        ],
        1.04,
        [s * sin(a), 0, -cos(a)],
        0.57,
      )
    }
  }
  head.fabric = null
}

// One cut of cloth for the working cap and the one on his knee.
// A sloping crown gathered into a narrow band, with a soft fold over the bill.
export function graderCap(m) {
  const wool = 0x76341f,
    band = 0x51271b
  m.loft(
    band,
    [
      [8.86, 7.96, 7.6, 0, 0.62],
      [9.14, 8.19, 7.93],
      [10.39, 8.11, 8.02],
    ],
    40,
    (v, a) => {
      v[1] += 0.83 * cos(a)
    },
  )
  const rows = [
    [9.83, 8.14, 8.11, 0, 0.44],
    [10.11, 8.65, 8.84, 0.4, 0.8],
    [10.33, 9.03, 9.31, 0.65, 1.12],
    [10.61, 8.94, 9.22, 0.63, 0.66],
    [11.12, 9.42, 9.71, 0.6, 0.95],
    [12.23, 9.38, 9.63, 0.38, 1.06],
    [13.48, 8.64, 8.75, 0, 1.07],
    [14.67, 7.11, 7.15, -0.46],
    [15.31, 5.16, 5.1, -0.86],
    [15.67, 2.9, 2.88, -1.1],
    [15.82, 0.24, 0.24, -1.2],
  ]
  m.loft(wool, rows, 64, (v, a, r) => {
    const seam = cos(4 * a) ** 14
    const fold = 0.34 * sin(3 * a + 0.33 * r) + 0.12 * cos(9 * a - 0.25 * r)
    const fullness = sin((PI * r) / (rows.length - 1))
    v[1] += cos(a) * (0.85 - 0.22 * r) * Math.min(1, (10 - r) / 3) + fullness * (fold - 0.18 * seam)
    v[2] += 0.44 * cos(a) * fullness
    v[0] += fullness * (0.73 + 0.76 * fold)
    v[3] *= 1 - 0.28 * seam + 0.51 * fold + 0.056 * cos(19 * a + 0.7 * r)
  })
  const bill = (t, i) => {
    const a = PI * (i / 24 - 0.5),
      x = sin(a)
    return [x * (7.39 + 0.5 * t), 9.97 - 0.86 * x * x + 0.44 * t - 0.15 * t * t, 2.98 + cos(a) * (4.23 + 4.61 * t)]
  }
  const arc = (t) => Array.from({ length: 25 }, (_, i) => bill(t, i))
  m.panel(band, [0, 0.44, 0.84, 1].map(arc))
  m.stroke(
    0x743221,
    arc(1).filter((_, i) => !(i % 2)),
    0.24,
  )
  m.stroke(
    0xc27b48,
    arc(0.92).filter((_, i) => !(i % 2)),
    0.075,
  )
  m.oval(0x622816, 0, 15.83, -1.2, 0.68, 0.24, 0.7)
}
