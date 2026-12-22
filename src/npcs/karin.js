import { gold, ivory, lapels, sides } from './workshop.js'

// The horn follows the front of the beret. Its bell slopes back with the felt.
const beret = (x, y, raise = 0) => [x, y, 10.57 - 0.052 * (x + 1.9) ** 2 - 0.36 * Math.max(0, y - 13.85) + raise]
export function postHorn(head, front = beret) {
  const brass = 0xd9993d
  const pipe = (color, path, r, raise) =>
    head.stroke(
      color,
      path.map(([x, y]) => front(x, y, raise)),
      r,
      undefined,
      1,
      4,
    )
  const tubing = [
    [-0.7, 13.87],
    [-0.25, 12.94],
    [0.51, 12.38],
    [1.53, 12.27],
    [2.46, 12.57],
    [3.06, 13.2],
    [3.07, 13.93],
    [2.61, 14.52],
    [1.83, 14.64],
    [1.19, 14.19],
    [1, 13.49],
    [1.36, 12.93],
    [2.17, 12.55],
    [3.29, 12.67],
    [4.13, 13.32],
    [4.49, 14.2],
  ]
  pipe(0x452217, tubing, 0.37, -0.12)
  pipe(brass, tubing, 0.254, 0.12)
  pipe(ivory, tubing.slice(2, 9), 0.073, 0.36)
  pipe(
    gold,
    [
      [-0.98, 13.7],
      [-0.39, 14.04],
    ],
    0.26,
    0.17,
  )
  head.panel(
    brass,
    [
      [4.39, 14.01, 0.29],
      [4.61, 14.55, 0.39],
      [4.87, 15.04, 0.83],
    ].map(([x, y, r]) => [-1, 0, 1].map((u) => front(x + r * u, y - 0.23 * r * u, 0.22 + 0.13 * (1 - u * u)))),
  )
  pipe(
    gold,
    [
      [3.99, 15.28],
      [4.89, 15.06],
      [5.73, 14.8],
    ],
    0.22,
    0.23,
  )
}

// Sit low across the bridge, with swept corners and fine brass hinge pins.
function readingGlasses(head) {
  const frame = 0x251b1a
  const rim = [
    [0.62, 6.09, 8.62, 1.15],
    [1.15, 6.39, 8.58, 1.21],
    [2.96, 6.51, 8.42, 1.24],
    [4.62, 6.65, 8.07, 1.23],
    [5.9, 6.59, 7.58, 1.47],
    [5.62, 5.85, 7.7],
    [5.38, 5.04, 7.84, 0.78],
    [4.84, 4.39, 8.02, 0.73],
    [3.78, 4.12, 8.28, 0.69],
    [2.41, 4.15, 8.51, 0.72],
    [1.51, 4.4, 8.69, 0.8],
    [1.01, 5.06, 8.73],
    [0.62, 6.09, 8.62],
  ]
  for (const s of sides) {
    head.stroke(
      frame,
      rim.map(([x, y, z, w]) => [x * s, y, z, w ?? 1]),
      0.235,
    )
    head.stroke(
      frame,
      [
        [s * 5.72, 6.42, 7.67],
        [s * 6.67, 6.63, 4.67],
        [s * 7.08, 6.44, 1.65],
        [s * 6.76, 5.63, -0.63],
      ],
      0.24,
    )
    head.oval(gold, s * 5.73, 6.46, 7.98, 0.136, 0.138, 0.107, 0, 6)
    head.stroke(
      0xf4cc9b,
      [
        [s * 4.35, 5.83, 8.27, 0.13],
        [s * 3.63, 4.99, 8.43],
        [s * 2.99, 4.67, 8.57, 0.07],
      ],
      0.108,
    )
  }
  head.stroke(
    frame,
    [
      [-0.83, 6.09, 8.65],
      [0, 6.27, 8.83],
      [0.83, 6.09, 8.65],
    ],
    0.29,
  )
}

export function clerkDetails(head) {
  postHorn(head)
  readingGlasses(head)
  head.oval(0x71371f, -4.12, 3.07, 5.38, 0.23, 0.23, 0.16, 0, 7)
  // Coiled wisps meet the plait behind each ear, clear of the hinges.
  const wave = (path, shade = 0x74321b) => {
    head.stroke(shade, path, 0.9, [0, 0, 1], 0.74, 6)
    head.stroke(
      0xba6932,
      path.map(([x, y, z, w]) => [x, y + 0.28 * w, z + 0.66 * w, w]),
      0.13,
      undefined,
      1,
      3,
    )
  }
  wave([
    [-5.6, 10.4, 5.7, 0.28],
    [-4.6, 9.23, 6.65, 1.21],
    [-3.1, 9.03, 7.28, 1.12],
    [-1.1, 9.68, 7.66, 0.92],
    [1.32, 9.82, 7.8, 1.19],
    [3.11, 9.07, 7.43, 1.14],
    [5, 8.43, 6.44, 0.9],
    [6.65, 8.89, 4.5, 0.33],
  ])
  for (const s of sides) {
    const lock = (points) => wave(points.map(([x, y, z, r]) => [s * x, y, z, r]))
    lock([
      [4.74, 9.64, 6.38, 0.43],
      [6.52, 9.02, 5.16, 1.18],
      [7.32, 8.01, 3.75, 1.25],
      [7.45, 7.47, 2.46, 0.78],
      [7.07, 6.73, 0.67, 0.33],
    ])
    lock([
      [6.23, 7.75, 4.72, 0.33],
      [6.78, 7.34, 4.17, 0.58],
      [6.83, 6.59, 3.77, 0.45],
      [6.28, 5.5, 3.85, 0.33],
      [6.27, 4.82, 4.14, 0.27],
      [6.58, 4.4, 4.03, 0.07],
    ])
    lock([
      [6.72, 8.11, -0.91, 0.51],
      [7.28, 6.86, -2.45, 1.32],
      [7.01, 4.61, -3.66, 1.24],
      [6.18, 3.3, -4.89, 1.28],
      [4.06, 3.31, -6.37, 0.52],
    ])
    wave(
      [
        [s * 5.7, 10.27, 4.68, 0.24],
        [s * 7.06, 9.63, 3.65, 1.04],
        [s * 7.92, 9.1, 1.22, 1.13],
        [s * 7.87, 8.24, -0.25, 1.27],
        [s * 7.24, 7.91, -2.43, 1.01],
        [s * 6.29, 6.11, -4.28, 0.19],
      ],
      0x4e2114,
    )
    head.stroke(
      0xd99442,
      Array.from({ length: 9 }, (_, i) => {
        const a = (i * Math.PI) / 4
        return [s * head.userData.lobe + 0.58 * Math.cos(a), 2.38 + 0.87 * Math.sin(a), 0.91]
      }),
      0.167,
      undefined,
      1,
      4,
    )
  }
}

export function postalCoat(m) {
  lapels(m, 0x77231a, 0xe4c296, 11)
  const at = (x, y, d = 0.6) => [x, y, m.chest(x, y) + d]
  // Concentric rings make a recessed brass button with a dark welt.
  for (const y of [2, 8, 14]) {
    const [x, , z] = at(-0.51, y, 0.39)
    const rings = [
      [1.04, 0, 0x472421],
      [0.9, 0.37, 0x7c4421],
      [0.82, 0.58, 0xe9a954],
      [0.54, 0.63, 0xde8c3d],
      [0.46, 0.53, 0x844627],
      [0.04, 0.51, 0xa15b2c],
    ]
    m.grid(
      rings.length,
      12,
      (i, _, a) => {
        const [r, h, c] = rings[i]
        return m.vertex(c, x - r * Math.sin(a), y + r * Math.cos(a), z + h)
      },
      true,
      true,
    )
  }
  // A printed silk stock knotted above the lapels.
  for (const s of [-1, 1]) {
    const rows = [
      [31, 0.1, 1.17],
      [29, 0.25, 2.78],
      [26, 0.11, 3.11],
      [23, -0.28, 2.58],
      [20, 0.04, 1.77],
      [17, 0.11, 0.77],
    ]
    m.panel(
      s > 0 ? 0x223431 : 0x182929,
      rows.map(([y, a, b]) =>
        [0, 0.27, 0.64, 1].map((t) =>
          at(s * (a + (b - a) * t), y, 1.36 + 0.6 * Math.sin(5.3 * t) + Math.max(0, y - 26) * 0.24),
        ),
      ),
    )
    for (const [x, y] of [
      [1.57, 27.5],
      [1.29, 24],
      [0.73, 20.7],
    ]) {
      // The paired stitches are flat against the fold.
      const [u, v, w] = at(s * x, y, 2.12 + Math.max(0, y - 26) * 0.24)
      for (const [dx, dy, colour] of [
        [0, 0, 0xd68d41],
        [0.27, 0.36, 0xba4b22],
      ]) {
        m.panel(
          colour,
          [-1, 0, 1].map((r) =>
            [-1, 1].map((a) => [u + dx + a * (r ? 0.12 : 0.35), v + dy + r * 0.38, w + 0.11 - r * 0.12]),
          ),
        )
      }
    }
  }
  // Bring the knot out to the turned collar and gather the silk behind it.
  for (const s of sides) {
    m.stroke(
      0x1b3029,
      [
        [s * 4.01, 32.3, 6.16, 0.83],
        [s * 2.94, 32.93, 7.2, 1.16],
        [s * 1.24, 32.1, 8.39, 1.08],
        [s * 0.58, 30.56, 9.83, 0.49],
      ],
      1.39,
      [0, 0, 1],
      0.64,
    )
    m.stroke(
      0x81432a,
      [
        [s * 3.66, 33.19, 6.9, 0.1],
        [s * 2.41, 33.22, 8.63],
        [s * 1.17, 32.81, 9.51, 0.46],
      ],
      0.27,
    )
    for (const offset of [0, 0.84]) {
      m.stroke(
        0x995d37,
        [
          at(s * (4.31 - offset), 31.06, 1.51),
          at(s * (4.14 - offset), 29.34, 1.46),
          at(s * (3.51 - offset), 27.44, 1.36),
        ],
        0.09,
      )
    }
  }
  m.oval(0x203530, 0, 31.04, 9.5, 2.21, 2.69, 1.74)
  m.stroke(
    0x98502d,
    [
      [-1.41, 32.71, 10.15],
      [-0.21, 31.51, 11.21],
      [0.81, 29.46, 10.89],
    ],
    0.29,
  )
  m.stroke(
    0x3e503e,
    [
      [0.58, 33.1, 10.31],
      [1.21, 31.43, 10.99],
      [1.51, 30.14, 10.65],
    ],
    0.36,
  )
  // Airmail peeking out of the breast pocket.
  const across = [0, 0.25, 0.5, 0.75, 1]
  const letter = (a, b, d) => at(5.77 + 4.57 * a - 0.48 * b, 19.23 + 1.13 * a + 3.59 * b, d)
  m.panel(
    0xe9d2a7,
    [0, 0.48, 1].map((b) => across.map((a) => letter(a, b, 0.77))),
  )
  m.stroke(
    0xffefcd,
    across.map((a) => letter(a, 1, 0.84)),
    0.14,
  )
  for (let i = 0; i < 5; i++)
    m.stroke(
      i % 2 === 0 ? 0xa43128 : 0x253f54,
      [letter(0.06 + 0.19 * i, 0.82, 0.91), letter(0.14 + 0.19 * i, 1, 0.91)],
      0.22,
    )
  m.stroke(
    0x421918,
    across.map((a) => letter(a, 0, 0.89)),
    0.62,
  )
  m.stroke(
    0x973022,
    across.map((a) => letter(a, -0.11, 1.13)),
    0.48,
  )
}
