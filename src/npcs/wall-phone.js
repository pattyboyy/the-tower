import { Mesh, MeshBasicMaterial, PlaneGeometry, Float32BufferAttribute } from 'three'
import { box } from './workshop.js'

const { sin, cos, exp } = Math

// Falloff from the backboard onto the painted panelling. The pendant is
// just to the right, so the lower left corner casts the longest shadow.
function backing(wall) {
  const geo = new PlaneGeometry(40, 49, 12, 14)
  const p = geo.attributes.position
  const rgba = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i)
    const edge = Math.hypot(Math.max(0, Math.abs(x + 2) - 7.8), Math.max(0, Math.abs(y + 2) - 12.8))
    rgba.push(1, 1, 1, 0.78 * exp(-0.083 * edge * edge))
  }
  geo.setAttribute('color', new Float32BufferAttribute(rgba, 4))
  const shadow = new Mesh(
    geo,
    new MeshBasicMaterial({
      vertexColors: true,
      color: 0x130c09,
      transparent: true,
      depthWrite: false,
    }),
  )
  shadow.renderOrder = -105
  wall.add(shadow)
}

// Turn a profile around the local Z axis, out from the wall.
function face(m, color, x, y, z, rings, n = 16) {
  m.loft(
    color,
    rings.map(([depth, radius, shade]) => [depth, radius, radius, 0, shade]),
    n,
    (v) => {
      const [, height, back] = v
      v[0] += x
      v[1] = y - back
      v[2] = z + height
    },
  )
}

export function wallPhone(fixture, part) {
  const wall = fixture([392, 193, -0.78], 'Kitchen wall telephone')
  backing(wall)
  const m = part(wall, 'Rotary dial and twin bells')
  const black = 0x201d1c,
    enamel = 0x3c3530,
    brass = 0xb6844a,
    gold = 0xf4bd62
  m.material.finishes.set(black, [0.31, 0, 0.18])
  m.material.finishes.set(enamel, [0.37, 0, 0.2])
  m.material.finishes.set(brass, [0.34, 0.4, 0.28])

  // Rounded Bakelite shoulders, raised escutcheon and a dark walnut mounting block.
  box(m, 0x492e21, 0, 0, 1, 18.8, 29, 1.9)
  box(m, 0x633e2f, 0, 0, 2, 18.3, 28.4, 0.53)
  const shell = [
    [-13.6, 8.2, 2.1, 4.1, 0.56],
    [-13, 8.8, 2.6, 4.1],
    [-11.5, 8.8, 2.85, 4.1],
    [0, 8.8, 2.8, 4.1],
    [2.3, 8.7, 2.45, 4.1],
    [4.1, 8.4, 1.4, 3.4],
    [13, 8.4, 1.4, 3.4],
    [13.6, 7.8, 1.16, 3.4],
  ]
  const square = (u) => Math.sign(u) * Math.abs(u) ** 0.31
  m.grid(
    shell.length,
    20,
    (j, i, a) => {
      const [y, w, d, z, value] = shell[j]
      return m.vertex(black, w * square(sin(a)), y, z + d * square(cos(a)), value)
    },
    true,
    true,
  )
  for (const s of [-1, 1]) {
    const x = s * 5.22
    face(m, enamel, x, 9, 4.5, [
      [0, 3.81],
      [0.8, 3.86],
    ])
    // The curved gongs pick up the window above, a dark reflection of
    // the room below the equator, then the warm pendant on the right.
    const dome = [
      [0, 3.43],
      [0.45, 3.54],
      [1.4, 3.32],
      [2.3, 2.62],
      [2.82, 1.3],
      [2.91, 0.27],
    ]
    m.grid(
      dome.length,
      22,
      (j, i, a) => {
        const [z, r] = dome[j]
        const u = sin(a),
          v = -cos(a)
        const gleam = exp(-10 * ((u - 0.49) ** 2 + (v - 0.86) ** 2))
        const shade =
          (0.36 + 0.55 * Math.max(v, 0) + 0.35 * u * u + 1.83 * gleam) * [0.4, 0.75, 0.85, 1.15, 0.86, 0.49][j]
        return m.vertex(brass, x + r * u, 9 + r * v, 5.1 + z, shade)
      },
      true,
      true,
    )
    m.stroke(
      0xffedb8,
      [
        [x + 0.18, 11.54, 7.52, 0.07],
        [x + 1.27, 11, 7.69],
        [x + 2.15, 10.37, 7.53, 0.09],
      ],
      0.25,
    )
    m.stroke(
      0xc6c1ac,
      [
        [x - 3, 9.57, 6.99, 0.08],
        [x - 2.51, 10.6, 7.2],
        [x - 1.77, 11.51, 7, 0.06],
      ],
      0.16,
    )
    face(m, gold, x, 9, 5.32, [
      [0, 3.57],
      [0.25, 3.56],
    ])
    face(
      m,
      black,
      x,
      9,
      8,
      [
        [0, 0.69],
        [0.25, 0.54],
      ],
      10,
    )
    face(
      m,
      gold,
      x,
      9,
      8.25,
      [
        [0, 0.32],
        [0.28, 0.21],
      ],
      6,
    )
    for (const y of [-12, 1.6])
      face(
        m,
        brass,
        s * 7.15,
        y,
        6.72,
        [
          [0, 0.35],
          [0.21, 0.27],
        ],
        6,
      )
  }
  box(m, brass, 0, 2, 6.6, 7, 2, 0.45)
  box(m, 0xf0d4a1, 0, 2, 6.89, 6, 1.31, 0.12)
  for (let i = 0; i < 4; i++) box(m, 0x533528, -1.35 + i * 0.93, 2, 7, 0.48, 0.68, 0.18)

  face(
    m,
    enamel,
    0,
    -5.62,
    6.8,
    [
      [0, 6.66],
      [0.66, 6.45],
      [1.12, 5.96],
    ],
    24,
  )
  face(
    m,
    brass,
    0,
    -5.62,
    7.8,
    [
      [0, 5.81],
      [0.51, 5.72],
    ],
    24,
  )
  face(m, black, 0, -5.62, 8.27, [
    [0, 3.24],
    [0.4, 2.99],
  ])
  face(m, 0xe8cf99, 0, -5.62, 8.65, [
    [0, 2.41],
    [0.12, 2.33],
  ])
  for (let i = 0; i < 10; i++) {
    const a = 0.08 + i * 0.54
    face(
      m,
      black,
      4.49 * cos(a),
      -5.62 + 4.49 * sin(a),
      8.29,
      [
        [0, 1.02],
        [0.07, 0.89],
      ],
      8,
    )
  }
  // Finger stop and the lines of a little directory card under glass.
  for (const y of [-6.14, -5.51]) box(m, 0x835f3d, 0, y, 8.8, 2.69, 0.21, 0.07)
  m.stroke(
    gold,
    [
      [6.38, -7.66, 7.42],
      [5.33, -7.87, 8.84],
      [3.15, -7.63, 8.94],
    ],
    0.4,
  )

  // A single long receiver hangs vertically by its neck on two forks.
  for (const z of [4.4, 7.7]) {
    m.stroke(
      brass,
      [
        [-8, 4, 3],
        [-10.6, 3.9, z],
        [-13, 4.21, z],
        [-13.6, 5.43, z],
      ],
      0.52,
    )
  }
  const receiver = part(wall, 'Hanging receiver', -12, 4, 6)
  receiver.stroke(
    black,
    [
      [-11.78, 7, 6],
      [-12.42, 4, 6],
      [-12.94, 0, 6],
      [-12.78, -6, 6],
      [-11.7, -9, 6],
    ],
    1.66,
    [0, 0, 1],
    1,
    8,
  )
  receiver.stroke(
    0x83827a,
    [
      [-12.66, 5, 7.33, 0.08],
      [-13.31, 2.86, 7.48],
      [-13.6, 0, 7.51],
      [-13.42, -4, 7.48, 0.62],
      [-12.86, -7, 7.4, 0.08],
    ],
    0.3,
  )
  receiver.stroke(
    0x986443,
    [
      [-11, 3.61, 6.63, 0.08],
      [-11.3, 1, 6.18],
      [-11.14, -4.77, 6.34, 0.05],
    ],
    0.24,
  )
  for (const y of [7, -9]) {
    receiver.oval(black, -11.81, y, 6.2, 2.86, 2.87, 2.69)
    face(receiver, enamel, -11.81, y, 7.32, [
      [0, 2.66],
      [0.74, 3.11],
      [1.42, 3.03],
      [1.78, 2.44],
    ])
    face(receiver, brass, -11.81, y, 8, [
      [0, 3.13],
      [0.23, 3.13],
    ])
    face(receiver, black, -11.81, y, 9.09, [
      [0, 1.72],
      [0.13, 1.57],
    ])
    receiver.stroke(
      0xaf9f81,
      [
        [-14.36, y + 1.54, 8.9, 0.08],
        [-13.32, y + 2.49, 8.96],
        [-11.13, y + 2.87, 8.96, 0.07],
      ],
      0.22,
    )
    for (let j = -1; j <= 1; j++) box(receiver, 0x493a2a, -11.81 + j * 0.71, y, 9.23, 0.29, 1.35, 0.12)
  }
  for (const [socket, x, y, z] of [
    [receiver, -12, -11.8, 6],
    [m, -3, -14.3, 4.4],
  ]) {
    socket.loft(
      black,
      [
        [y - 1.42, 0.61, 0.61, z, 0.6, x],
        [y, 0.88, 0.8, z, 1, x],
        [y + 1.42, 0.65, 0.65, z, 1, x],
      ],
      8,
    )
    socket.loft(
      brass,
      [
        [y - 0.92, 0.84, 0.81, z, 0.8, x],
        [y - 0.5, 0.87, 0.85, z, 1, x],
      ],
      8,
    )
  }
  // Move the pivot to the forks without changing the fit of the receiver.
  const v = receiver.vertices
  for (let i = 0; i < v.length; i += 3) {
    v[i] -= receiver.position.x
    v[i + 1] -= receiver.position.y
    v[i + 2] -= receiver.position.z
  }
  const hammer = part(wall, 'Bell striker', 0, 3.35, 6.62)
  hammer.stroke(
    gold,
    [
      [0, 0, 0],
      [0, 3, 0],
      [0, 5.65, 0],
    ],
    0.28,
  )
  hammer.oval(black, 0, 5.65, 0, 0.85, 0.86, 0.88, 0, 7)
  hammer.oval(gold, 0, 5.65, 0.53, 0.57, 0.57, 0.49, 0, 6)
  const cord = part(wall, 'Braided telephone cord')
  cord.stroke(
    black,
    [
      [-12, -11.7, 6],
      [-12.7, -17, 6.6],
      [-12.28, -23, 5.5],
      [-11.29, -26.9, 5],
      [-9.88, -29, 4.71],
      [-7.85, -30, 4.5],
      [-5.67, -29.39, 4.11],
      [-4.22, -27, 3.93],
      [-3.55, -23, 3.71],
      [-3.17, -18, 4.1],
      [-3, -14.4, 4.4],
    ],
    0.47,
  )
  const rest = cord.vertices
  const swingWeight = [],
    gripWeight = []
  for (let i = 0; i < rest.length; i += 3) {
    const weight = Math.max(0, (-rest[i + 1] - 16) / 14)
    swingWeight.push(weight)
    gripWeight.push(rest[i] < -8 ? 1 - weight : 0)
  }

  // Finish only the interrupted ring. The cord follows the last strike
  // with a slower swing, keeping both ends pinned.
  let previous
  return (t) => {
    t = Math.min(t, 2)
    if (t === previous) return
    previous = t
    hammer.rotation.z = t >= 0.55 ? 0 : 0.157 * cos(42 * t) * exp(-14 * Math.max(0, t - 0.21))
    const rock = t >= 1 ? 0 : -0.077 * sin(17 * t) * exp(-4.2 * t)
    receiver.rotation.z = rock
    const dx = 15.7 * sin(rock),
      dy = 15.7 * (1 - cos(rock))
    const swing = t >= 2 ? 0 : 3.54 * exp(-2.25 * t) * cos(8.6 * t)
    const p = cord.geometry.attributes.position
    for (let i = 0; i < p.count; i++) {
      p.setXY(i, rest[3 * i] + swingWeight[i] * swing + gripWeight[i] * dx, rest[3 * i + 1] + gripWeight[i] * dy)
    }
    p.needsUpdate = true
  }
}
