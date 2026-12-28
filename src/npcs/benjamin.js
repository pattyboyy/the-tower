import { postHorn } from './karin.js'
import { gold, sides } from './workshop.js'

const navy = 0x1a2a40
const leather = 0x281d20

// The cap presses the roots flat. Below the band the locks spring
// back in loose hooks, leaving the ears clear on both sides.
export function messengerWaves(head, hair) {
  head.oval(hair, 0, 9.61, -0.67, 7.18, 6.42, 7.74, 0, 24)
  for (const s of sides) {
    for (let j = 0; j < 8; j++) {
      const wave = Math.sin(3.71 * j + s * 1.6)
      const a = 1.39 + 0.236 * j + 0.046 * wave
      const back = Math.max(0, -Math.cos(a))
      const low = 6.59 - 5.21 * back + 0.72 * wave
      const roll = 0.12 + 0.14 * wave
      const path = (lift) => [
        [-0.19, 9.82, 6.42, 0.37],
        [-0.14, 8.56, 6.7, 0.97],
        [0.02 + 0.058 * wave, 7.65 - back, 6.82, 1.06],
        [roll, 7.28 - back * 3.02, 6.94, 1],
        [roll - 0.08, low + 0.75, 6.88, 0.82],
        [roll - 0.12, low, 7.32 + 0.29 * wave, 0.56],
        [roll - 0.05, low + 0.16, 7.87 + 0.21 * wave, 0.3],
        [roll + 0.035, low + 0.91, 7.81, 0.04],
      ].map(([offset, y, radius, w]) => {
        const r = radius + lift * w
        return [s * Math.sin(a + offset) * r, y, Math.cos(a + offset) * (r + 0.72) - 0.37, w]
      })
      const normal = [s * Math.sin(a), 0, Math.cos(a)]
      head.stroke(wave > 0 ? 0x38221b : hair, path(0), 1.34, normal, 0.7, 8)
      head.stroke(0x855032, path(0.93), 0.102, normal, 0.54, 5)
    }
  }
}

// A peaked post cap. Keep the visor up and close to the forehead so he
// can look over the parcel at the clerk, even part way through a nod.
export function messengerCap(head) {
  // The crown is cut wider than the band. Keep its front upright behind
  // the postal horn and let the wool slump toward the left ear.
  const crown = [
    [9.35, 7.49, 8.28, 0, 0.64],
    [10.88, 7.91, 8.56, 0, 0.78],
    [11.41, 8.44, 8.86, 0.18, 1],
    [12.67, 9.48, 9.35, 0.26, 0.86],
    [13.87, 9.95, 9.52, 0.16, 1],
    [15.03, 10.03, 9.63, 0.09, 1.29],
    [15.57, 9.82, 9.42, 0.13, 1.08],
    [16.37, 8.34, 8.22, 0.08, 0.89],
    [16.85, 6.67, 6.99, 0.06, 1.19],
    [17.17, 5.19, 5.86, 0, 1.05],
    [17.35, 3.42, 4.36, 0, 0.86],
    [17.4, 1.54, 2.53, 0, 0.87],
    [17.4, 0.42, 0.68, 0, 0.81],
  ]
  const shape = (v, a, i) => {
    const weight = Math.min(1, i / 5)
    const side = Math.sin(a)
    const loose = weight * Math.min(1, (12 - i) / 4)
    const crease = Math.sin(5 * a + 0.48 * i) + 0.45 * Math.sin(9 * a + 0.53 * i)
    // Leave a firm seat at the front so the folds cannot swallow
    // the narrow brass tubing of the badge.
    const front = Math.max(0, Math.cos(a)) ** 6
    v[0] -= (0.52 * weight - 0.14 * loose * crease * side) * (1 - front)
    v[2] -= 0.23 * front * Math.max(0, 1 - Math.abs(i - 3) * 0.5)
    v[1] += weight * (0.135 * v[2] + 0.088 * v[0]) + loose * (0.23 * crease - 0.34 * side * side)
    v[3] *= 1 + 0.12 * crease * loose
  }
  head.loft(navy, crown, 40, shape)
  const edge = (i, a) => {
    const [y, w, d, z] = crown[i]
    const v = [w * Math.sin(a), y, z + d * Math.cos(a), 1]
    shape(v, a, i)
    return v.slice(0, 3)
  }
  const piping = Array.from({ length: 41 }, (_, i) => edge(5, (Math.PI * i) / 20))
  head.stroke(0x405268, piping, 0.122, undefined, 1, 4)
  // Two pressed seams run from the front lip into the back piping.
  for (const side of sides) {
    const seam = [5, 6, 7, 8, 9, 10, 9, 8, 7, 6, 5].map((r, j) => {
      const a = [0.35, 0.365, 0.44, 0.58, 0.78, Math.PI / 2][Math.min(j, 10 - j)]
      const point = edge(r, side * (j > 5 ? Math.PI - a : a))
      point[1] += 0.055
      return point
    })
    head.stroke(0x0c182b, seam, 0.109, undefined, 1, 4)
    head.stroke(0x405266, seam.map(([x, y, z]) => [x + side * 0.15, y + 0.063, z]), 0.074, undefined, 1, 3)
  }
  head.loft(
    leather,
    [
      [9.24, 7.74, 8.37],
      [9.67, 7.97, 8.65],
      [10.76, 8.13, 8.79],
      [11, 8.02, 8.7],
    ],
    28,
  )
  const angles = Array.from({ length: 21 }, (_, i) => Math.PI * (i / 20 - 0.5))
  const brim = (a, u) => [
    Math.sin(a) * (7.17 + 0.78 * u),
    9.63 + 1.05 * Math.cos(a) - 0.33 * u,
    2.37 + Math.cos(a) * (5.73 + 2.69 * u),
  ]
  head.panel(
    0x231e22,
    [0, 0.55, 1].map((u) => angles.map((a) => brim(a, u))),
  )
  head.stroke(
    0x15141c,
    angles.map((a) => brim(a, 1)),
    0.22,
    undefined,
    1,
    4,
  )
  head.stroke(
    0x866146,
    angles.map((a) => brim(a, 0.88)),
    0.081,
    undefined,
    1,
    3,
  )
  head.stroke(
    0x52392a,
    angles.map((a) => [7.99 * Math.sin(a), 10.64 + 0.43 * Math.cos(a), 1.54 + 7.57 * Math.cos(a)]),
    0.245,
    undefined,
    1,
    5,
  )
  postHorn(head, (x, y, raise = 0) => {
    const u = x - 2.08
    return [u, y + 0.54, 9.42 + 0.29 * (y - 13.45) - 0.052 * u * u + raise]
  })
  for (const s of sides) {
    head.oval(0xb97437, s * 7.73, 10.64, 2.54, 0.38, 0.85, 0.87, 0, 9)
    head.oval(gold, s * 8, 10.76, 2.64, 0.19, 0.46, 0.47, 0, 7)
    // Light catches the crest of each lock, leaving a dark undercurl.
    const curl = (path, shade) => {
      const points = path.map(([x, y, z, r]) => [s * x, y, z, r])
      head.stroke(shade, points, 0.81, [0, 0, 1], 0.82, 6)
      head.stroke(
        0xad633b,
        points.map(([x, y, z, r]) => [x + s * 0.33 * r, y + 0.34 * r, z + 0.5 * r, r]),
        0.107,
        undefined,
        1,
        3,
      )
    }
    curl(
      [
        [3.2, 10.48, 6.12, 0.38],
        [4.39, 9.35, 6.45, 1],
        [5.18, 8.8, 5.91, 1.29],
        [6.45, 8.41, 5.03, 1.13],
        [7.43, 8.7, 4.15, 0.79],
        [7.74, 9.47, 3.65, 0.13],
      ],
      0x553021,
    )
    curl(
      [
        [6.67, 9.6, 3.38, 0.68],
        [6.98, 8.03, 3.26, 1.31],
        [6.71, 6.91, 3.38, 1.06],
        [6.28, 6.3, 3.57, 0.48],
        [6.34, 5.63, 3.18, 0.09],
      ],
      0x40231a,
    )
    if (s < 0)
      curl(
        [
          [0.29, 10.03, 7.14, 0.19],
          [1.49, 9.02, 7.63, 0.91],
          [2.55, 8.72, 7.41, 0.98],
          [2.86, 8.07, 7.29, 0.72],
          [2.28, 7.8, 7.37, 0.09],
        ],
        0x472a1c,
      )
  }
}

const strapEnd = (side, u) => [-10.2 + 1.68 * u, 6.4, side * 6.38 - 0.26]

function breastPocket(body, at) {
  // The folded flap echoes the sealed envelopes in the sorting hall.
  // Follow the roll of the tunic, easing the pocket out at its centre.
  const pocket = (u, y, lift) =>
    at(6.75 + 3.93 * u, y + 0.28 * u, lift + 0.26 * (1 - u * u))
  const across = [-1, -0.5, 0, 0.5, 1]
  const bottom = (u) => pocket(u, 15.23 + 1.29 * u * u, 0.19)
  body.panel(0x20444c, [
    across.map(bottom),
    ...[17.8, 20.5, 22.6, 23.6].map((y) => across.map((u) => pocket(u, y, 0.31))),
  ])
  const pocketEdge = (u) => [23.6, 20.5, 17.8].map((h) => pocket(u, h, 0.27))
  const welt = [...pocketEdge(-1), ...across.map(bottom), ...pocketEdge(1).reverse()]
  body.stroke(0x537474, welt, 0.14, undefined, 1, 4, 16)
  const point = (u) => pocket(u, 20.44 + 1.95 * Math.abs(u), 0.71)
  body.panel(0x32616b, [
    across.map(point),
    across.map((u) => pocket(u, 23.52, 0.73)),
    across.map((u) => pocket(u, 24.14, 0.31)),
  ])
  body.stroke(0xe0ad69, across.map(point), 0.19, undefined, 1, 5)
  body.stroke(0xa98146, across.map((u) => pocket(u, 23.56, 0.76)), 0.16, undefined, 1, 5)
  const [x, y, z] = pocket(0, 21.19, 0.87)
  body.oval(0xb57639, x, y, z, 0.99, 1.06, 0.26, 0, 10)
  body.oval(0xaa3028, x, y, z + 0.18, 0.82, 0.84, 0.34, 0, 10)
  body.oval(0xffb475, x - 0.21, y + 0.33, z + 0.48, 0.27, 0.14, 0.08, 0.43, 6)
}

export function postalTunic(body) {
  const at = (x, y, d = 0.28) => [x, y, body.chest(x, y) + d]
  // The overlap runs all the way from the belt to the throat.
  const row = [3.5, 7, 10, 14, 17, 20, 23, 26, 28, 30, 31.8]
  body.panel(
    0x1c393e,
    row.map((y) => [-1.65, -0.3, 1.7].map((x) => at(x, y))),
  )
  body.stroke(
    0x122627,
    row.map((y) => at(1.73, y, 0.34)),
    0.18,
    undefined,
    1,
    4,
  )
  body.stroke(
    0x688076,
    row.map((y) => at(1.48, y, 0.38)),
    0.08,
    undefined,
    1,
    3,
  )
  body.loft(
    0x183338,
    [
      [31.37, 7.96, 7.05, 0.3],
      [32.4, 7.78, 6.99, 0.51],
      [35.84, 5.67, 5.99, 0.71],
      [36.09, 5.48, 5.91, 0.7],
    ],
    24,
  )
  body.loft(
    0xe5cca0,
    [
      [35.72, 5.79, 6.11, 0.71],
      [36.22, 5.51, 5.91, 0.71],
    ],
    24,
  )
  for (const y of [6, 12.8, 19.64, 26.5, 33.75]) {
    const z = y > 32 ? 7.24 : at(0, y, 0.35)[2]
    body.oval(0x382321, 0, y, z, 0.99, 1.02, 0.33, 0, 10)
    body.oval(0xc28137, 0, y, z + 0.25, 0.83, 0.87, 0.45, 0, 10)
    body.oval(gold, -0.18, y + 0.27, z + 0.64, 0.36, 0.21, 0.09, 0.28, 6)
  }
  breastPocket(body, at)
  // Braid and a dark tab on the free shoulder.
  const shoulder = [
    [6.33, 34.12],
    [8.43, 33.45],
    [10.74, 32.29],
    [13.1, 31.34],
  ]
  const seam = (u) => shoulder.map(([x, y]) => [x, y - 0.32 * u * u, 2.12 * u])
  body.panel(0x19343c, [-1, 0, 1].map(seam))
  for (const s of sides) body.stroke(0x88734a, seam(s), 0.14, undefined, 1, 4)
  body.oval(0xc98c3a, 7.72, 33.95, 0, 0.88, 0.42, 0.88, 0, 8)
  // The satchel strap rides over one shoulder. Sample the shaped twill
  // at each edge so the leather follows the chest through the turn.
  const path = [

    [10, -8.51],
    [14, -7.76],
    [18, -7.04],
    [21, -6.78],
    [24, -6.62],
    [27, -6.96],
    [29, -7.49],
    [30.13, -7.64],
  ]
  const ribbon = (y, x, u, d = 0.56) => at(x + 1.78 * u, y, d - 0.13 * u * u)
  const lines = (u) => [
    strapEnd(1, u),
    ...path.map(([y, x]) => ribbon(y, x, u)),
    [-7.82 + 1.76 * u, 31.81 + 0.59 * u, 5.89 + 0.72 * u],
    [-8.43 + 1.71 * u, 33.13 + 0.8 * u, 4.22 + 0.41 * u],
    [-8.68 + 1.68 * u, 33.77 + 0.85 * u, 2.09],
    [-8.72 + 1.69 * u, 33.91 + 0.86 * u, 0.14],
    [-8.64 + 1.69 * u, 33.68 + 0.86 * u, -2.42],
    [-8.48 + 1.68 * u, 32.76 + 0.84 * u, -4.42 - 0.4 * u],
    [-8.06 + 1.72 * u, 31.26 + 0.57 * u, -5.96 - 0.61 * u],
    [-7.83 + 1.72 * u, 29.63, -7.01 - 0.73 * u],
    [-7.68 + 1.66 * u, 26, -7.96 - 0.49 * u],
    [-8.02 + 1.69 * u, 20, -8.13],
    [-8.22 + 1.69 * u, 12, -6.75],
    strapEnd(-1, u),
  ]
  const strips = [-1, -0.54, 0, 0.54, 1].map(lines)
  body.panel(
    0x673524,
    strips[0].map((_, i) => strips.map((strip) => strip[i])),
  )
  for (const s of sides) body.stroke(s === 1 ? 0xbc8250 : 0x301e19, lines(s), 0.17, undefined, 1, 4)
  const buckle = [
    [-1, 23.2],
    [1, 23.2],
    [1, 27.64],
    [-1, 27.64],
    [-1, 23.2],
  ].map(([s, y]) => at(-6.86 + 1.92 * s, y, 0.92))
  body.stroke(0xbd803f, buckle, 0.31, undefined, 1, 5)
  body.stroke(gold, [at(-6.81, 23.3, 1), at(-6.79, 26.36, 1.07)], 0.18, undefined, 1, 4)
}

// Both ends of the shoulder strap share a hinge at the belt.
// The brass loops moves with the bag and the leather stays on the shoulder.
export function dispatchSatchel(body, part) {
  const pouch = part(body, 'Dispatch satchel', -16.55, 2.8, -3.86)
  const edge = 0x321c1b, tan = 0xaa6936
  for (const side of sides) {
    // Set the forward loop in from the end, below the bent elbow.
    const x = side > 0 ? 4.15 : -5.72
    const seam = (u) => [
      strapEnd(side, u),
      [-11.8 + 1.58 * u, 5.72, side * 6.17 - 1.85],
      [-14.03 + 1.36 * u, 4.32, x * 0.73 + side * 1.64 - 3.12],
      [pouch.position.x + 1.18 * u, pouch.position.y, x + pouch.position.z],
    ]
    body.panel(0x693423, [-1, 0, 1].map(seam))
    for (const u of sides) body.stroke(u < 0 ? tan : edge, seam(u), 0.13, undefined, 1, 4)

    pouch.stroke(0xc08b46, [
      [x, -2.13, -1.09], [x, -0.06, -1.38], [x, 0, 0],
      [x, -0.06, 1.38], [x, -2.13, 1.09], [x, -2.13, -1.09],
    ], 0.23, undefined, 1, 5)
    pouch.panel(0x5d2e1e, [-1, 1].map((u) => [
      [x - 0.62 * side, -3.3, u], [x, -1.6, u], [x + 0.69 * side, -3.64, u],
    ]))
  }

  // The gussets soften near the base. Leave a shadow under the rolled flap.
  pouch.loft(0x55251b, [
    [-16.6, 6.85, 2.11], [-15.8, 7.4, 2.6], [-12.8, 7.5, 2.91],
    [-6.8, 7.31, 2.4], [-4, 7.11, 2.3], [-2.8, 6.66, 0.66],
  ], 24, (v) => {
    v[0] *= 1 + 0.24 * (1 - (v[0] / 7.5) ** 2)
    v[2] *= 1 + 0.33 * (1 - (v[2] / 3) ** 2)
  })
  const flap = (x) => [
    [x, -4.8, -2.4], [x * 0.98, -2.62, -1.82], [x * 0.98, -2.16, -0.12],
    [x, -2.78, 1.97], [x, -4.15, 2.98], [x, -7.8, 3.1],
    [x * 0.92, -10.73 + 0.024 * x * x, 3.18 - 0.007 * x * x],
  ]
  const rows = [-7, -6, -4, -2, 0, 2, 4, 6, 7].map(flap)
  pouch.panel(0x80422a, rows)
  for (const s of sides) pouch.stroke(edge, flap(s * 7), 0.21)
  pouch.stroke(tan, rows.map((r) => r.at(-1)), 0.15)
  pouch.panel(0x45241b, [-1.3, 0, 1.3].map((x) => [
    [x, -7.8, 3.34], [x, -11.3, 3.56], [x * 0.68, -14.18, 3.34],
  ]))
  pouch.stroke(0xd39a45, [
    [-1.74, -9.9, 3.63], [1.74, -9.9, 3.63], [1.74, -12.17, 3.63],
    [-1.74, -12.17, 3.63], [-1.74, -9.9, 3.63],
  ], 0.29)
  pouch.oval(gold, 0, -12, 3.9, 0.39, 0.45, 0.17, 0, 8)

  // Swing out on the loaded step and widen the arc on the counter turn.
  return (lag, travel, leadTurn, brace) => {
    const swing = 0.107 + 0.083 * (travel - lag) + 0.29 * Math.abs(leadTurn) + 0.035 * brace
    pouch.rotation.set(-swing, -Math.PI / 2, 0, 'YXZ')
  }
}
