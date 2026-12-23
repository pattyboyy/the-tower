import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, DoubleSide } from 'three'
import { beacon } from '../cinema.js'
import { ivory, gold, sides, sin, cos, PI } from './workshop.js'

// Part the crown away from centre. Join the side rolls under the red bow,
// leaving the separate ponytail free to catch up after a sudden movement.
function waves(head, hair) {
  head.fabric = [0.57, 0, 0.53]
  const soft = 0x351d2c
  head.oval(hair, 0, 9, -2.1, 7.52, 7.5, 8.46, 0, 23)
  head.oval(hair, 0, 11.56, 2.28, 7.21, 5.38, 4.66, 0, 21)
  for (let j = -3; j <= 3; j++) {
    const t = j / 3,
      u = Math.abs(t)
    const path = [
      [t * 5.8 - 1, 13.4 - 1.9 * u, 5.81 - 2.37 * u, 0.11],
      [t * 5.72 + 0.83, 16.01 - 1.42 * u + sin(j * 7) * 0.49, 3.48, 1.16],
      [t * 6.41 + 1.55, 16.71 - 2.82 * u + 0.4 * cos(j * 7.23), 0.42, 0.94],
      [t * 6.7 - 0.34, 16.21 - 1.87 * u, -3.95, 1.18],
      [t * 5.21 - 1.13, 14.92 - 1.77 * u, -7.61, 0.94],
      [t * 3.94, 12.83 - 1.74 * u, -10.46, 0.74],
      [t * 1.24, 10.97, -11.63, 0.15],
    ]
    head.stroke(j % 2 ? 0x301e2d : 0x241828, path, 1.73, [0, 1, 0.08], 0.77, 9)
    for (const sign of [-1, 1])
      head.stroke(
        sign < 0 ? 0x191121 : 0x4b2838,
        path.map(([x, y, z, w], k) => [
          x + (0.53 + 0.29 * sin(j + k * 2)) * w * sign,
          y + (1.13 + 0.29 * cos(j + k)) * w,
          z - 0.21 * k * w,
          w * 0.87,
        ]),
        0.156,
      )
  }
  for (const s of sides) {
    for (let j = 0; j < 5; j++) {
      const t = j / 4
      const path = [
        [s * (1.1 + t * 6), 15.9 - 6 * t, 5.8 - 4 * t, 0.34],
        [s * (4.8 + t * 2.87), 15.4 - 7 * t + 0.4 * s, 4.29 - 5.1 * t, 1.04],
        [
          s * (7.31 + t * 0.19 + 0.24 * cos(j * 3)),
          13.3 - 6.56 * t + 0.65 * sin(j * 3.7),
          -0.42 - 3.24 * t,
          1.16,
        ],
        [s * (6.53 + 0.42 * sin(j * 2)), 13.52 - 8.26 * t + sin(j * 2.04), -5.34 - 0.48 * t, 1.26],
        [s * (4.08 - 0.31 * t), 14.08 - 8.03 * t, -8.75 - 0.48 * sin(j * 4.16), 1.12],
        [s * 1.1, 11.5 - 3 * t, -11.72, 0.36],
      ]
      head.stroke(j % 2 ? hair : soft, path, 1.83, [0, 1, 0.13], 0.86, 9)
      head.stroke(
        j % 2 ? 0x522d3b : 0x653545,
        path.map(([x, y, z, w], i) => [
          x + 1.5 * w * s * sin(i * 0.62),
          y + 0.66 * w,
          z - (1.4 * w * Math.max(0, i - 2)) / 3,
          w * 0.74,
        ]),
        0.143,
      )
    }
    for (let j = 0; j < 3; j++) {
      const t = j / 2
      const curl = [
        [s * (3.43 - 0.6 * t), 15.04 - 3.61 * t, 5.32 - 2.73 * t, 0.1],
        [s * (6.33 + 1.18 * t), 16.31 - 4.91 * t, 3.26 - t, 1.02],
        [s * (8.36 + 0.28 * t), 14.51 - 5.82 * t, 0.48 - 2.18 * t, 1.19],
        [s * (8.62 - 0.14 * t), 12.77 - 5.92 * t, -3.92 - 0.62 * t, 0.94],
        [s * (7.27 - 0.4 * t), 12.72 - 5.3 * t, -6.17 - 0.12 * t, 0.75],
        [s * (6.17 - 0.71 * t), 13.42 - 5.45 * t, -7.86 - 0.3 * t, 0.24],
      ]
      head.stroke(j % 2 ? 0x311c26 : 0x291823, curl, 1.33, [0, 0, 1], 0.8, 9)
      head.stroke(
        0x6e3843,
        curl.map(([x, y, z, w], k) => [x + s * 0.93 * w, y + 0.61 * w * cos(k), z - 0.43 * w, w]),
        0.154,
      )
    }

    head.stroke(
      hair,
      [
        [s * 7.6, 9.44, 2.66, 0.66],
        [s * 7.94, 7, 3.14],
        [s * 7.84, 5.94, 2.24],
        [s * 7.96, 4.02, 2.29, 0.48],
        [s * 7.74, 3.11, 3.13, 0.04],
      ],
      0.52,
    )
  }
  // The last wave turns down above her eyebrow.
  head.stroke(
    hair,
    [
      [-5.81, 13.1, 3.62, 0.12],
      [-3.34, 15.24, 5.66],
      [0.39, 14.5, 7.32],
      [2.46, 12.64, 7.83, 0.84],
      [1.41, 10.42, 8.15, 0.51],
      [0.23, 10.61, 8.13, 0.32],
      [0.67, 11.39, 8.06, 0.04],
    ],
    1.07,
    [0, 0, 1],
    0.79,
    9,
  )
  head.stroke(
    0x512d34,
    [
      [-4.39, 15.09, 5.91, 0.09],
      [-1.88, 15.83, 7.32],
      [1.47, 14.47, 8.44],
      [2.76, 12.93, 8.35, 0.78],
      [1.89, 10.91, 8.47, 0.05],
    ],
    0.17,
  )
  head.fabric = null
}

function catEyes(head) {
  const frame = [
    [0.54, 7.56, 8.21],
    [2.4, 8.64, 8.24],
    [5.49, 8.93, 7.89],
    [7.08, 9.19, 7.21],
    [6.21, 6.49, 7.96],
    [5, 4.48, 8.12],
    [2.42, 4.26, 8.32],
    [0.9, 5.54, 8.42],
    [0.54, 7.56, 8.21],
  ]
  const ear = head.userData.lobe
  for (const s of sides) {
    head.fabric = [0.33, 0.48, 0.26]
    head.oval(0xb97031, s * (ear + 0.62), 2.79, 0.5, 1.15, 1.22, 1.08, 0, 9)
    head.oval(0xffdb7d, s * (ear + 1.51), 2.92, 0.43, 0.57, 0.72, 0.74, 0, 8)
    head.oval(gold, s * 6.97, 8.53, 7.54, 0.34, 0.37, 0.39, 0, 6)
    head.fabric = [0.26, 0.02, 0.17]
    head.stroke(
      ivory,
      frame.map(([x, y, z], i) => [s * x, y, z, i === 3 ? 1.38 : i < 4 ? 1.07 : 0.82]),
      0.38,
      undefined,
      1,
      8,
    )
    head.stroke(
      ivory,
      [
        [s * 6.45, 8.63, 7.51],
        [s * 7.49, 7.85, 4.13],
        [s * 7.51, 6.99, 0.39],
      ],
      0.42,
    )
  }
  head.stroke(
    ivory,
    [
      [-0.7, 7.32, 8.16],
      [0, 7.54, 8.53],
      [0.7, 7.32, 8.16],
    ],
    0.36,
  )
  head.fabric = null
}

// A low band across both lenses leaves her eyes clear. Feather it towards
// the nose and hinges, and borrow the lighthouse flash from the actual film.
function reflection(head) {
  const glass = new BufferGeometry()
  const xyz = [],
    color = [],
    indices = []
  for (const s of sides) {
    const base = xyz.length / 3
    for (let i = 0; i < 5; i++) {
      const t = i / 4
      const x = s * (1.27 + 4.53 * t)
      const y = 5.58 + 0.44 * t + 0.07 * x
      const z = 8.35 + 0.24 * sin(PI * t) - 0.32 * t
      for (const h of [-0.5, 0, 0.45]) {
        xyz.push(x, y + h, z)
        color.push(0.87, 0.94, 1, h === 0 ? sin(PI * t) : 0)
      }
      if (i > 0)
        for (let j = 0; j < 2; j++) {
          const a = base + 3 * i + j
          indices.push(a - 3, a - 2, a, a, a - 2, a + 1)
        }
    }
  }
  glass.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  glass.setAttribute('color', new Float32BufferAttribute(color, 4))
  glass.setIndex(indices)
  const glint = new Mesh(
    glass,
    new MeshBasicMaterial({ transparent: true, vertexColors: true, side: DoubleSide, depthWrite: false }),
  )
  glint.name = 'Lighthouse reflection'
  glint.material.forceSinglePass = true
  head.add(glint)
  return (t) => {
    const light = beacon(t)
    glint.visible = light > 0.01
    glint.material.opacity = 0.85 * light
  }
}

// The scarf lies under the booth key cord. Cut the spots on the same
// curved surface as the cloth so they stay flat as the collar turns.
function scarf(body) {
  const surface = (a, v, lift = 0) => {
    const fold = 0.14 * cos(5 * a + v) + 0.13 * sin(3 * PI * v)
    const w = 8.78 - 1.82 * v + fold + lift
    const d = 7.55 - 1.1 * v + fold + lift
    return [w * sin(a), 33.42 + 4.5 * v + 0.64 * sin(2 * a) + 0.24 * cos(3 * a), 0.59 + d * cos(a)]
  }
  body.fabric = [0.48, 0, 0.75]
  body.grid(
    10,
    56,
    (j, i, a) =>
      body.vertex(j === 1 ? 0xb29071 : 0xf5dfb6, ...surface(a, j / 9), 0.93 + 0.07 * cos(j * 1.61)),
    true,
    true,
  )
  for (let i = 0; i < 15; i++) {
    const angle = (i * 2 * PI) / 15
    disc(body, 0x362631, (x, y) => surface(angle + 0.064 * x, 0.61 + 0.11 * y, 0.07))
  }
  body.fabric = null
}

// A fan follows the surface at the centre and along its edge.
function disc(body, color, surface, count = 10) {
  const middle = body.vertex(color, ...surface(0, 0))
  for (let j = 0; j < count; j++) {
    const a = (2 * PI * j) / count
    const edge = body.vertex(color, ...surface(cos(a), sin(a)))
    body.triangles.push(middle, edge, j === count - 1 ? middle + 1 : edge + 1)
  }
}

function reelPin(body) {
  const face = (x, y, lift) => [x, y, body.chest(x, y) + lift]
  body.fabric = [0.32, 0.49, 0.21]
  disc(body, 0x875134, (x, y) => face(6.71 + 2.18 * x, 21.67 + 2.18 * y, 0.49), 22)
  disc(body, gold, (x, y) => face(6.71 + 1.97 * x, 21.67 + 1.97 * y, 0.62), 22)
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * PI) / 5
    disc(body, 0x39232a, (x, y) =>
      face(6.71 + 1.18 * sin(a) + 0.48 * x, 21.67 + 1.18 * cos(a) + 0.48 * y, 0.79),
    )
  }
  body.fabric = null
}

export function cinemaPortrait(head, body, hair) {
  waves(head, hair)
  catEyes(head)
  scarf(body)
  reelPin(body)
  return reflection(head)
}
