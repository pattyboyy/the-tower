import { Color } from 'three'

const { sin, cos, PI } = Math
const brass = 0xf4bd62,
  silk = 0xffedcf,
  dusk = 0x452231

// Each course follows the curl of Frida's brim. Use open strips here:
// a capped ring would put a flat disc through the dipped straw.
function plait(m, width, radius, base, height) {
  const count = 6
  m.grid(count * 2 + 1, 96, (row, _, a) => {
    const t = row / (2 * count)
    const w = (radius - 0.3) * (1 - t) + (width + 0.43) * t
    const d = (radius - 0.68) * (1 - t) + (width + 0.95) * t
    const curl = 0.79 * sin(2 * a - 0.42) * (1 - 0.72 * t)
    const stitch = row % 2
    const twist = cos(32 * a + row * 1.58)
    const y = base + 1.06 + curl + stitch * (0.095 + 0.035 * twist)
    const tone = row === 2 || row === 3 ? 0xb76838 : stitch ? 0xf6c979 : 0xc48043
    return m.vertex(tone, w * sin(a), y, d * cos(a), (1 - 0.23 * t) * (1 + 0.19 * twist))
  })
  // The shallow well in the crown stays free for the moth's feet.
  const relief = [-0.57, -0.14, 0.09, 0.16, 0.12]
  m.grid(relief.length, 72, (row, _, a) => {
    const w = width - 0.62 - row * 0.49
    const y = base + height + relief[row]
    return m.vertex(
      row % 2 ? 0xb56d34 : 0xeaba68,
      w * sin(a),
      y,
      (w + 0.6) * cos(a),
      0.93 + 0.18 * cos(24 * a + row * 1.1),
    )
  })
}

// The brim and top crease are one continuous piece, with a rolled
// edge and a separate grosgrain ribbon. +Z is the front of the hat.
export function brimmedHat(m, felt, band, edge, radius, width, base, height) {
  const straw = m.userData.profile === 'Fern'
  const shape = (v, a, i) => {
    const brim = i < 6
    const curl = straw ? 0.79 * sin(2 * a - 0.42) : 1.29 * sin(a) ** 2 - 0.61 * cos(a)
    const bend = brim ? curl * (i === 0 || i === 5 ? 0.28 : 1) : 0
    v[1] += bend + base
    if (i >= 10 && !straw) v[1] -= 0.97 * cos(a) ** 2
    if (straw) v[3] *= 0.95 + 0.105 * cos(18 * a + i * 0.51)
  }
  m.loft(
    felt,
    [
      [0, width - 0.23, width, 0.1, 0.52],
      [0, radius - 0.54, radius - 1, 0.1, 0.58],
      [0.32, radius, radius - 0.55],
      [0.73, radius + 0.08, radius - 0.45],
      [0.99, radius - 0.27, radius - 0.68],
      [1, width + 0.43, width + 0.95],
      [1.35, width, width + 0.48, 0, 0.6],
      [height * 0.63, width - 0.06, width + 0.32],
      [height - 0.73, width - 0.48, width + 0.06],
      [height, width - 1.36, width - 0.69],
      [height + 0.06, width - 2.47, width - 1.78],
      [height - 0.46, width - 3.31, width - 2.69, 0, 0.68],
      [height - 0.54, 1.11, 2.21, 0, 0.79],
    ],
    72,
    shape,
  )
  m.loft(
    band,
    [
      [base + 1.1, width + 0.12, width + 0.61],
      [base + 1.47, width + 0.25, width + 0.72],
      [base + 3.06, width + 0.25, width + 0.67],
      [base + 3.39, width + 0.1, width + 0.53],
    ],
    40,
  )
  m.loft(
    edge,
    [
      [base + 2.81, width + 0.31, width + 0.81],
      [base + 3.13, width + 0.3, width + 0.79],
    ],
    40,
  )
  if (straw) {
    plait(m, width, radius, base, height)
    // Pin the small spray to the outside of the ribbon.
    for (let j = 0; j < 4; j++) {
      const angle = -0.99 + (j - 1.5) * 0.146
      const x = (width + 0.85) * sin(angle),
        z = (width + 1.2) * cos(angle)
      m.oval(j % 2 ? 0x486436 : 0x789145, x, base + 2.38, z, 1.34, 0.92, 2.36, 0.37)
      flower(m, x - 0.71, base + 3.02 + (j % 2) * 1.29, z + 1.34, j % 2 ? 0xffb633 : silk, j === 2 ? 1.04 : 0.74)
    }
  }
}
function flower(m, x, y, z, c, size) {
  for (let j = 0; j < 6; j++) {
    const t = (j * PI) / 3
    m.oval(c, x + size * cos(t), y + size * sin(t), z + 0.32 * cos(t), size, 0.53 * size, 0.54 * size, t, 8)
  }
  m.oval(0xe98d33, x, y, z + 0.31, 0.7 * size, 0.7 * size, 0.63 * size)
}
export function plume(m) {
  // Short barbs fan out from a curved rachis. A notch in the trailing
  // edge breaks up the outline at game scale.
  const curve = (t) => [-5.32 - 17.88 * t, 14.23 + 6.61 * sin(2.46 * t) + 1.29 * t, 7.58 - 6.77 * t]
  const gold = new Color(0xf6a84b),
    cream = new Color(0xffebad)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 38; i++) {
      const t = i / 38,
        p = curve(t),
        e = curve(t + 0.098 * (1 - t))
      const width = side * (0.18 + 2.87 * sin(PI * t) ** 0.74) * (i === 25 && side < 0 ? 0.46 : 1)
      m.stroke(
        gold.clone().lerp(cream, 0.48 + 0.25 * sin(i * 13) + side * 0.18),
        [
          [...p, 0.36],
          [e[0] - 0.56, e[1] + 0.56 * width, e[2], 1],
          [e[0] - 1.66, e[1] + width, e[2] - 0.94 * width, 0.1],
        ],
        0.51,
        [0, 0, 1],
        0.27,
      )
    }
  }
  m.stroke(
    silk,
    Array.from({ length: 8 }, (_, i) => [...curve(i / 7), 1 - i / 9]),
    0.2,
  )
  flower(m, -6.13, 14.43, 7.26, 0xb82733, 1.41)
}
export function insignia(head) {
  const name = head.userData.profile
  const medallion = (x, y, z) => {
    head.oval(dusk, x, y, z, 1.49, 1.56, 0.29)
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4
      head.oval(brass, x + 1.18 * cos(a), y + 1.18 * sin(a), z + 0.28, 0.57, 0.24, 0.27, a, 7)
    }
    head.oval(brass, x, y, z + 0.41, 0.51, 0.51, 0.29)
  }
  switch (name) {
    case 'Nadia':
      head.loft(
        0x471d2d,
        [
          [10.35, 7.77, 8.29],
          [11.79, 7.99, 8.44],
        ],
        40,
        (v) => (v[1] -= 0.24 * v[0]),
      )
      head.loft(
        brass,
        [
          [11.64, 7.97, 8.52],
          [11.97, 8.07, 8.55],
        ],
        40,
        (v) => (v[1] -= 0.24 * v[0]),
      )
      medallion(-3.46, 13.61, 7.99)
      break
    case 'Pearl':
      for (let i = 0; i < 26; i++) {
        const a = i * 2.41,
          r = Math.sqrt((i + 0.55) / 26)
        head.oval(
          0xffcf9f,
          8.93 * r * cos(a),
          12 + 6.16 * Math.sqrt(1 - r * r),
          -2 + 9.46 * r * sin(a),
          0.39,
          0.34,
          0.39,
          0,
          8,
        )
      }
      break
    case 'Kit':
      for (const [x, z, c] of [
        [-4, 2, 0xf0bd32],
        [-2, 3, 0x4c9ca1],
        [-3.2, 1.1, silk],
      ])
        head.oval(c, x, 16.37, z, 0.85, 0.36, 0.47, 0.1)
      break
    case 'Kat':
      head.oval(dusk, -1.73, 17.36, 0, 0.68, 1.15, 0.68, 0.16)
      break
    case 'Ines':
    case 'Sylvie':
    case 'Dell':
      medallion(0, 12.99, 8.88)
      for (const s of [-1, 1])
        for (let j = 0; j < 2; j++)
          head.stroke(
            brass,
            [
              [s * 1.42, 12.81 + 0.57 * j, 8.86],
              [s * 3.04, 12.89 + 0.61 * j, 8.17],
              [s * (4.51 + j * 0.96), 13.27 + 0.85 * j, 7.04 - j, 0.08],
            ],
            0.24,
          )
      break
    case 'Marcel':
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6
        head.stroke(
          0x7c1f22,
          [
            [8.54 * sin(a), 16.55, 9.11 * cos(a)],
            [6.77 * sin(a), 17.24, 7.73 * cos(a)],
            [0, 17.26, 0, 0.14],
          ],
          0.14,
        )
      }
      head.oval(brass, 0, 17.36, 0, 1.31, 0.54, 1.39)
      break
    case 'Noor': {
      // The hood closes over the skull as a dome. Ending in a cone with a
      // flat cap, it sat on her head like a lampshade.
      const wrap = [
        [6, 7.63, 7, -1.86],
        [9, 8.31, 8.11, -0.57],
        [12, 8.1, 8.16, -0.19],
        [14.3, 7.35, 7.62, -0.4],
        [16, 6.05, 6.5, -0.7],
        [17.2, 4.3, 4.8, -0.9],
        [17.9, 2.3, 2.6, -1],
        [18.15, 0.3, 0.35, -1],
      ]
      // The brim tips forward over the brow; the tilt eases out up the crown.
      const droop = (i, a) => 2.63 * [1, 1, 1, 0.55, 0.25, 0.08, 0, 0][i] * cos(a) + 0.44 * sin(a)
      head.loft(0x316a5e, wrap, 48, (v, a, i) => {
        v[1] += droop(i, a)
        v[3] *= 0.84 + 0.14 * cos(6 * a + i * 0.7)
      })
      // A point just proud of the scarf at row `r` (fractional) and angle `a`.
      const on = (r, a, size) => {
        const i = Math.min(Math.floor(r), wrap.length - 2),
          f = r - i
        const at = (k) => {
          const [y, w, d, z] = wrap[k]
          return [1.05 * w * sin(a), y + droop(k, a), z + 1.05 * d * cos(a)]
        }
        const p = at(i),
          q = at(i + 1)
        return [...p.map((v, k) => v + (q[k] - v) * f), size]
      }
      // Below the hood the visible cloth is the under-layer of her model
      // (see noor in counters.js); these rows mirror it.
      const under = [
        [-5, 7.9, 5.6, -4.2],
        [1, 8.4, 6.6, -2.89],
        [8, 8.2, 7.4, -1.71],
        [13, 7.46, 7.36, -0.6],
      ]
      const low = (y, a, size) => {
        const i = y > 8 ? 2 : y > 1 ? 1 : 0,
          f = (y - under[i][0]) / (under[i + 1][0] - under[i][0])
        const m = (k) => under[i][k] + (under[i + 1][k] - under[i][k]) * f
        return [1.05 * m(1) * sin(a), y, m(3) + 1.05 * m(2) * cos(a), size]
      }
      // Folds fall from the crown and spread toward the collar at the back.
      for (let k = -3; k <= 3; k++) {
        head.stroke(
          [0x224c41, 0x448777, 0x29584c][(k + 3) % 3],
          Array.from({ length: 13 }, (_, n) => {
            const a = PI + k * (0.13 + 0.025 * n) + 0.05 * sin(2.1 * k + 0.42 * n),
              size = n % 12 ? 1 : 0.4
            return n < 6 ? on(4.5 - 0.46 * n, a, size) : low(9.5 - 2 * (n - 6), a, size)
          }),
          0.7,
          [sin(PI + 0.3 * k), 0.3, cos(PI + 0.3 * k)],
          0.34,
        )
      }
      for (const s of [-1, 1]) {
        const path = [
          [0.46, 11.34, 9.26],
          [s * 5.83, 9.43, 7.24],
          [s * 7.59, 3.21, 3.32],
          [s * 6.24, -3.1, 6.05],
          [s * 2.04, -7.59, 8.28],
        ]
        head.stroke(0xd59643, path, 0.24)
      }
      medallion(5.64, -3.65, 6.07)
      break
    }
    case 'Petra':
    case 'Alba':
    case 'Sora':
    case 'Edith':
    case 'Vera':
      flower(head, -6.55, 11.54, 4.96, name === 'Edith' ? silk : name === 'Petra' ? 0xffafcc : 0xe0442c, 1.02)
      break
    case 'Lune':
    case 'Mira':
      for (let i = -2; i <= 2; i++)
        head.stroke(
          name === 'Lune' ? 0x873f26 : 0x563241,
          [
            [i * 1.22, 14, -2, 0.36],
            [i * 1.34, 20.3 - 0.44 * i * i, -5.28],
            [i * 1.41, 16, -9.39, 0.38],
          ],
          0.57,
        )
      break
  }
}
