import { Euler, Quaternion, Vector3 } from 'three'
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

// The beret sits low on the forehead. Fit the roots to its lining and
// gather the broader waves towards the off-centre start of the plait.
function counterWaves(head, hair) {
  const { sin, cos } = Math
  head.fabric = [0.57, 0, 0.53]
  head.grid(8, 36, (row, i, a) => {
    const t = row / 7, front = cos(a)
    const edge = 5.9 + 3.15 * front - 0.68 * sin(a) ** 2
    const r = 0.98 + 0.06 * sin(Math.PI * t) - 0.14 * (1 - t) ** 4
    return head.vertex(hair, 7.04 * r * sin(a), edge + (10.34 - edge) * t,
      7.62 * r * front - 0.31, 0.64 + 0.14 * sin(6 * a + 4 * t))
  }, true, true)

  const wave = (path, size, colour, axis) => {
    head.stroke(colour, path, size, axis, 0.78, 8)
    // Let a thin copper edge disappear into the next lock at each end.
    const glint = path.map(([x, y, z, w], i) => {
      const f = size * w * sin(Math.PI * i / (path.length - 1))
      return [x + 0.086 * x * f, y + 0.39 * f, z + 0.087 * z * f, w]
    })
    head.stroke(0xa45429, glint, 0.086 * size, undefined, 1, 4)
  }
  wave([[-5.8, 9.91, 4.3, 0.24], [-3.54, 9.34, 6.87, 1], [-1.96, 9.44, 7.32, 1.12],
    [0.2, 8.85, 7.83, 0.83], [2.64, 9.29, 7.09, 1.09], [4.86, 8.67, 6.01, 0.21]],
    1.03, 0x76361d, [0, 0, 1])
  head.userData.tendrils = []
  for (const s of sides) {
    const lock = (points, size, colour) => wave(
      points.map(([x, y, z, w]) => [s * x, y, z, w]), size, colour, [s, 0.3, 0.1])
    // Overlapping rolls above and behind the ear.
    lock([[3.56, 9.33, 6.66, 0.38], [5.37, 8.31, 6.26, 0.93], [7.08, 8.94, 4.39, 0.65],
      [7.79, 8.06, 2.23, 1.19], [7.41, 8.79, -0.89, 0.8], [6.88, 7.56, -3.88, 0.08]],
      1.17, 0x662a18)
    lock([[6.71, 9.6, -1.18, 0.27], [7.14, 8.15, -2.45, 0.85], [6.56, 8.13, -4.39, 1.11],
      [5.19, 7.13, -6.5, 1.12], [3.21, 7.51, -7.52, 0.94], [0, 6.43, -7.45, 0.32]],
      1.69, 0x522015)
    lock([[7.05, 8.54, 0.67, 0.16], [7.74, 7.2, -1.1, 0.72], [7.38, 6.78, -3.22, 1.08],
      [6.4, 5.29, -4.71, 1], [5.72, 5.38, -6.04, 1.04], [3.18, 4.71, -7.06, 0.75],
      [0.85, 4.53, -6.42, 0.19]], 1.56, hair)
    lock([[6.66, 6.07, -2.39, 0.28], [7.44, 4.51, -3.17, 0.88], [6.27, 3.83, -4.79, 1],
      [5.01, 3.03, -5.78, 0.81], [3.11, 3.86, -6.68, 0.25]], 1.29, 0x75341c)
    lock([[4.7, 9.45, 6.6, 0.6], [6.24, 8.91, 6.4, 0.87], [7.35, 9.41, 5.21, 0.66],
      [8.42, 8.87, 4.08, 0.6], [8.63, 9.31, 2.51, 0.07]], 0.67, 0x8d4424)
    const start = head.vertices.length / 3
    lock([[5.36, 9.4, 6.19, 0.77], [6.32, 8.13, 5.92, 1], [7.94, 7.94, 5.46, 0.85],
      [8.27, 6.92, 4.11, 0.64], [7.95, 5.38, 3.68, 0.51], [7.08, 4.79, 4.16, 0.38],
      [7.42, 3.61, 4.18, 0.07]], 0.73, 0x642814)
    lock([[6.67, 8.12, -2.12, 0.55], [8.12, 7.1, -2.4, 1], [9.2, 5.96, -3.67, 0.79],
      [8.71, 4.78, -4.48, 0.68], [7.48, 3.41, -4.5, 0.4], [8.24, 3.09, -4.45, 0.04]],
      0.76, 0x823c20)
    head.userData.tendrils.push([start, head.vertices.length / 3])
  }
  head.fabric = null
}

export function clerkDetails(head, hair) {
  postHorn(head)
  const start = head.vertices.length
  readingGlasses(head)
  const end = head.vertices.length
  head.oval(0x71371f, -4.12, 3.07, 5.38, 0.23, 0.23, 0.16, 0, 7)
  counterWaves(head, hair)
  for (const s of sides) {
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
  // The ear pieces are the pivot. Rotate the two rims, bridge, temples and
  // painted glints together from rest so repeated visits never bend the wire.
  const body = head.parent
  const wrist = new Quaternion().setFromEuler(new Euler(2.46, -1.26, 0))
    .premultiply(new Quaternion().setFromEuler(new Euler(0, 0.61, 0)))
  const turn = new Quaternion().setFromEuler(new Euler(-2.2, 0, 0.56))
  const index = new Vector3(-0.27, -5.29, 1.97).applyQuaternion(wrist)
  const target = new Vector3()
  const grip = new Quaternion()
  let rest, normals, previous = 0
  function adjust(amount) {
    const angle = amount * 0.123
    const c = Math.cos(angle), s = Math.sin(angle)
    if (amount !== previous) {
      const { position, normal } = head.geometry.attributes
      rest ??= position.array.slice(start, end)
      normals ??= normal.array.slice(start, end)
      for (let i = 0; i < rest.length; i += 3) {
        const y = rest[i + 1] - 5.63, z = rest[i + 2] + 0.63
        position.array[start + i + 1] = 5.63 + c * y + s * z
        position.array[start + i + 2] = -0.63 + c * z - s * y
        normal.array[start + i + 1] = c * normals[i + 1] + s * normals[i + 2]
        normal.array[start + i + 2] = c * normals[i + 2] - s * normals[i + 1]
      }
      position.needsUpdate = normal.needsUpdate = true
      previous = amount
    }
    // Reach just in front of the brass rivet with the straight index finger.
    // The head is scaled independently of both the torso and the hand.
    const y = 6.38 - 5.63, z = 8.52 + 0.63
    grip.copy(body.quaternion).multiply(head.quaternion).multiply(wrist)
    return target.set(5.74, 5.63 + c * y + s * z, -0.63 + c * z - s * y)
      .multiply(head.scale).sub(index).applyQuaternion(head.quaternion).add(head.position)
      .multiply(body.scale).applyQuaternion(body.quaternion).add(body.position).toArray()
  }
  return { adjust, turn, grip }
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
  // The back letter leans across the air-mail flap. Both are caught
  // under the same curved welt, with the upper corners free to bend.
  const across = [0, 0.25, 0.5, 0.75, 1]
  const back = (a, b, d) => at(5.85 + 4.68 * a + 0.27 * b, 19.17 + 1.17 * a + (5.91 - 0.55 * a) * b, d + 0.29 * b)
  const letter = (a, b, d) => at(5.06 + 5.88 * a - 0.29 * b, 19.12 + 1.24 * a + (3.1 + 1.73 * a) * b, d)
  const start = m.vertices.length / 3
  m.panel(0xd3a064, [0, 0.55, 1].map((b) => across.map((a) => back(a, b, 0.63))))
  m.stroke(0xffdaa2, across.map((a) => back(a, 1, 0.72)), 0.15)
  m.stroke(0x80512f, across.map((a) => back(a, 0.74, 0.68)), 0.114)
  m.panel(0xe9ce99, [0, 0.52, 0.73, 1].map((b) => across.map((a) => letter(a, b, 1.19))))
  for (let i = 0; i < 5; i++) {
    const a = i * 0.19 + 0.01
    m.panel(i % 2 ? 0x213754 : 0xab2f24, [
      [letter(a, 0.72, 1.27), letter(a + 0.105, 0.72, 1.27)],
      [letter(a + 0.093, 1, 1.27), letter(a + 0.198, 1, 1.27)],
    ])
  }
  m.stroke(0xffebc5, across.map((a) => letter(a, 1, 1.3)), 0.095)
  m.stroke(0x986948, [letter(0, 0.7, 1.3), letter(0.49, 0.23, 1.32), letter(1, 0.71, 1.3)], 0.105)
  const end = m.vertices.length / 3
  const welt = (a, b, d) => at(4.49 + 6.89 * a, 19.23 + 1.27 * a - 0.36 * Math.sin(Math.PI * a) + b, d)
  m.stroke(0x421918, across.map((a) => welt(a, 0, 1.32)), 0.71)
  m.stroke(0xaa3825, across.map((a) => welt(a, -0.31, 1.53)), 0.53)
  for (const a of [0.04, 0.96]) m.oval(0xd49149, ...welt(a, -0.27, 1.99), 0.21, 0.25, 0.14)

  const curl = new Float32Array(end - start)
  for (let i = start; i < end; i++) {
    const height = m.vertices[i * 3 + 1] - 19.23 - 0.19 * (m.vertices[i * 3] - 4.49)
    curl[i - start] = Math.max(0, height) ** 2 * 0.031
  }
  // Shoulder motion restores every paper vertex with the rest of the
  // coat each frame. Add the crease to those fresh coordinates.
  return function flexMail(bend) {
    if (!bend) return
    const p = m.geometry.attributes.position
    for (let i = start; i < end; i++) {
      const flex = bend * curl[i - start]
      p.setY(i, p.getY(i) - flex * 0.21)
      p.setZ(i, p.getZ(i) + flex)
    }
  }
}
