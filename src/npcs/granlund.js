import { Color } from 'three'

const { sin, cos, PI } = Math

// The cap flattens the roots but turns the ends out over the collar.
// Tuck the upper right locks in where the pencil rests.
function capHair(head, hair, s) {
  for (let i = 0; i < 9; i++) {
    const wave = sin(4.1 * i + s)
    const a = 0.11 + 0.17 * i + 0.04 * cos(2 * i + s)
    const tuck = s > 0 ? Math.max(0, (a - 1) * 2) : 0
    const end = 0.47 + 2.18 * sin(a) ** 2 + 0.86 * cos(4 * i + s)
    const at = (r, y, b, w = 1) => [s * r * sin(a + b), y, -r * cos(a + b), w]
    const side = [s * sin(a), 0, -cos(a)]
    head.stroke(
      new Color(hair).multiplyScalar(0.76 + 0.32 * wave),
      [
        at(7.54, 9.68, 0),
        at(8.16 - tuck, 7.14, 0.04 * wave),
        at(8.27 - 0.6 * tuck, 5.64 + 0.7 * wave, -0.11 + 0.052 * wave),
        at(7.92, end + 1.39, -0.19, 1.05),
        at(7.49 + 0.47 * wave, end + 0.3, -0.12, 0.72),
        at(8.18 + 0.66 * wave, end, 0.07 * wave, 0.03),
      ],
      1.2, side, 0.62, 6, 11,
    )
    if (i % 3 !== 1) {
      head.stroke(
        0x64331f,
        [
          at(8.44 - tuck, 8.64, -0.03, 0.08),
          at(8.89 - tuck, 7.22, 0.04 * wave),
          at(8.95 - 0.6 * tuck, 5.68 + 0.63 * wave, -0.09 + 0.062 * wave, 0.89),
          at(8.47, end + 1.25, -0.16, 0.58),
          at(8.12, end + 0.4, -0.09, 0.03),
        ],
        0.32, side, 0.44, 4, 8,
      )
    }
  }
  // Short, broken waves below the brim.
  for (let i = 0; i < 4; i++) {
    const u = i / 3
    head.stroke(
      new Color(hair).multiplyScalar(0.78 + 0.42 * u),
      [
        [s * (5.3 - 1.8 * u), 9.62, 5 + 1.94 * u],
        [s * (6.69 - 1.38 * u), 8.03, 4.05 + 1.87 * u],
        [s * (7.3 - 1.26 * u), 7.19, 2.39 + 2.35 * u],
        [s * (7.38 - 0.64 * u), 6.5 + 0.31 * u, 1.61 + 1.45 * u, 0.79],
        [s * (7.11 - 0.45 * u), 5.28 + 0.32 * u, 1.85 + 1.3 * u, 0.08],
      ],
      0.64, [s, 0, 0.54], 0.79, 5, 8,
    )
  }
}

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
    if (!washed) {
      capHair(head, hair, s)
      continue
    }
    // Combed flat at breakfast.
    for (let i = 0; i < 8; i++) {
      const a = 0.14 + 0.19 * i + 0.04 * cos(i * 2 + s)
      const at = (r, y, b, w = 1) => [s * r * sin(a + b), y, -r * cos(a + b), w]
      const end = 0.34 + 2.3 * sin(a) ** 2 + 0.87 * cos(4 * i + s)
      head.stroke(
        hair,
        [
          at(7.32, 9, 0),
          at(7.88, 7, -0.04),
          at(7.45, 4.24, -0.12),
          at(6.89, end + 0.65, -0.18, 0.86),
          at(6.31, end, -0.29 + 0.09 * cos(i * 3), 0.04),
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

// The bench shirt is woven with a light flax stripe and a narrower
// madder overcheck. Work in cloth coordinates before either arm moves.
function flannel(colour, warp, weft) {
  const line = (x) => Math.max(0, 1 - Math.abs(sin(PI * x)) * 4.55)
  const flax = line(warp) + line(weft)
  const madder = Math.max(line(warp - 0.36), line(weft - 0.36))
  const shade = 0.61 - 0.15 * (cos(2 * PI * warp) + cos(2 * PI * weft))
  colour.multiplyScalar(shade)
  colour.r += 0.224 * flax + 0.096 * madder
  colour.g += 0.192 * flax + 0.018 * madder
  colour.b += 0.11 * flax + 0.009 * madder
  return colour
}

export function gradingSleeve(upper, side) {
  // Turn up the cuff before the checks run into the gold braid.
  const rows = [
    [-13.3, 5.13, 4.64, 0.57], [-13, 5.32, 4.76, 1], [-11.65, 5.42, 4.86, 1],
    [-11.29, 5.39, 4.78, 1.23], [-11.04, 5.11, 4.63, 0.48],
    [-10.3, 5.14, 4.64], [-9.19, 5.16, 4.69], [-8.6, 5.17, 4.72, 0.9],
    [-8.02, 5.24, 4.78], [-6.9, 5.37, 4.91], [-6, 5.45, 5.02],
    [-5.2, 5.52, 5.1], [-4.3, 5.61, 5.18], [-3.45, 5.68, 5.24],
    [-2.6, 5.77, 5.31], [-2, 5.83, 5.34], [-1.2, 5.76, 5.28],
    [-0.4, 5.68, 5.21], [0.69, 5.59, 5.13], [1.26, 5.55, 5.08],
    [1.86, 5.33, 4.97, 1, 0.37], [3.16, 4.63, 4.41, 1, 1.37],
    [3.88, 3.39, 3.52, 1, 2.1], [4.32, 2.03, 2.41, 1, 2.56],
  ]
  const dye = new Color()
  upper.grid(rows.length, 36, (i, j, a) => {
    const [y, width, depth, tone = 1, inset = 0] = rows[i]
    const fold = cos(4 * a + side) + 0.56 * sin(7 * a)
    const cuff = i < 5
    const drape = Math.max(0, Math.min(1, (2 - y) / 14)) * fold
    const r = 1 + (cuff ? 0.008 : 0.03) * drape
    const colour = cuff ? 0x283d2b : flannel(dye.setHex(0x496a40), j / 12 - side * 0.16, (y + 8.6) / 9.8)
    return upper.vertex(colour, width * r * sin(a) - side * inset,
      y + 0.23 * drape, depth * r * cos(a), tone * (1 + 0.1 * drape))
  }, true, true)
  upper.fabric = null
}

// The suspenders belong to the work trousers. They stay on when he
// unties the short apron and folds it on the crate.
export function gradingShirt(body) {
  const { grid, cols, start } = body.bandSurface
  const dye = new Color()
  for (let j = 0; j < grid.length; j++) {
    const y = grid[j][0]
    for (let i = 0; i < cols; i++) {
      const k = start + 3 * (j * cols + i)
      const bow = 0.91 * sin(4 * PI * i / cols) ** 2
      flannel(dye.fromArray(body.pigment, k), i / 12 - 0.5, (y - bow) / 9.8).toArray(body.pigment, k)
    }
  }
  const pine = 0x263b2a, flax = 0xc49c5c, leather = 0x734027, shade = 0x442514
  const face = (x, y, d) => [x, y, body.chest(x, y) + d]
  const placket = [9, 13, 16, 19, 23, 25, 27, 29, 31, 32]
  body.panel(pine, placket.map((y) => [-1.28, 0, 1.28].map((x) => face(x, y, 0.32))))
  body.stroke(0x243320, placket.map((y) => face(-1.08, y, 0.45)), 0.14)
  for (const y of [12, 18, 24, 30]) {
    body.oval(0x322618, ...face(0, y, 0.5), 0.82, 0.87, 0.37, 0, 8)
    body.oval(flax, ...face(0, y + 0.09, 0.74), 0.56, 0.56, 0.24, 0, 8)
  }

  for (const s of [-1, 1]) {
    const collar = [[35.4, 0.63, 4.22, 6.93], [33.6, 1.24, 6.9, 8.48],
      [31.5, 2.03, 7.7, 9.06], [29.2, 3.81, 6.73, 10.67], [26.9, 5.24, 5.56, 11.91]]
    const fold = (u) => collar.map(([y, a, b, z]) =>
      [s * (a + u * (b - a)), y, z - 0.46 * (b - a) * u + 0.26 * sin(PI * u)])
    const rows = [0, 0.4, 0.8, 1].map(fold)
    body.panel(pine, collar.map((_, i) => rows.map((row) => row[i])))
    body.stroke(0xb5a477, fold(0.07), 0.14)
    body.stroke(0x243021, fold(0.86), 0.22)
    body.stroke(0x967747, fold(0.74), 0.093)

    // Trace the changing depth of the shirt instead of pushing a straight
    // strap through the chest. The outer welt rounds over the shoulder.
    const strap = (y, dx, dz) => face(s * (5.39 + y * 0.158 + dx), y, dz)
    const rail = (dx, d) => [
      ...[7, 10, 13, 16, 19, 22, 25, 27, 29].map((y) => strap(y, dx, d)),
      [s * (10.16 + dx), 31, 6.48 + d], [s * (10.18 + dx), 32.16 + d - 0.29 * dx, 3.84],
      [s * (10.21 + dx), 32.65 + d - 0.34 * dx, 0], [s * (10 + dx), 32.08 + d - 0.28 * dx, -4.12],
      [s * (9.87 + dx), 30.18, -7.25 - d + 0.39 * dx], [s * (8.71 + dx), 26, -8.26 - d + 0.3 * dx],
      [s * (7.32 + dx), 19, -9.34 - d + 0.33 * dx], [s * (6.18 + dx), 7.5, -10.13 - d + 0.3 * dx],
    ]
    body.fabric = [0.58, 0, 0.55]
    const edges = [[-1.86, 0.12], [-1.63, 0.68], [0, 0.84], [1.63, 0.68], [1.86, 0.12]]
    const rails = edges.map(([x, z]) => rail(x, z))
    body.panel(leather, rails[0].map((_, i) => rails.map((row) => row[i])))
    for (const q of [-1, 1]) {
      // A strip of lighter leather sits just inside the rolled edge.
      body.panel(shade, [rail(q * 1.93, 0.22), rail(q * 1.77, 0.71), rail(q * 1.54, 0.74)])
      body.panel(0xb57342, [rail(q * 1.51, 0.78), rail(q * 1.27, 0.81)])
    }
    for (const y of [21.3, 23.28, 25.26])
      body.oval(shade, ...strap(y, 0, 0.91), 0.38, 0.42, 0.16, 0, 7)
    body.fabric = [0.4, 0.6, 0.2]
    for (const y of [15.1, 19.01])
      body.stroke(flax, [-2.08, 0, 2.08].map((dx) => strap(y, dx, 1.24)), 0.38)
    for (const q of [-1, 1])
      body.stroke(0xa46b31, [15.1, 17, 19.01].map((y) => strap(y, 2.08 * q, 1.21)), 0.37)
    body.stroke(0xf2c674, [14.93, 16.38, 17.69].map((y) => strap(y, 0, 1.43)), 0.27)
    body.oval(flax, ...strap(11.48, 0, 1.07), 0.86, 0.89, 0.43)
    body.fabric = null
  }
}

// His clean shirt has a bias-cut shoulder yoke and a box pleat below
// the seam. Work on the existing grid so the checks bend with the back.
export function breakfastShirt(body) {
  const { start, cols, grid } = body.bandSurface
  const { vertices, pigment } = body
  const ridge = (x) => Math.max(0, 1 - Math.abs(x))
  const thread = (v) => ridge(2.42 * cos(v * 0.476))
  for (let j = 0; j < grid.length; j++) {
    for (let i = 0; i < cols; i++) {
      const k = start + 3 * (j * cols + i)
      const x = vertices[k], y = vertices[k + 1]
      const back = -cos((2 * PI * i) / cols)
      const join = y - 23.6 - 3.8 * (1 - back * back)
      const panel = join > 0
      const dart = Math.abs(x) - 2.74 - 0.068 * (23 - y)
      const fold = ridge(dart / 1.04) - ridge((dart - 1.08) / 0.87)
      const tuck = back > 0 && !panel ? fold * ridge((y - 19) / 18) : 0
      const seam = ridge(join / 1.15)
      const bias = panel ? Math.max(thread(x + y), thread(y - x)) : 0
      const shade = 1 - 0.25 * Math.max(0, -back)
      const tone = (1 + 0.44 * tuck - 0.66 * seam + 0.29 * ridge((join + 1.2) / 0.81)) * shade
      vertices[k + 2] -= 0.86 * tuck + 0.48 * (ridge((join - 0.74) / 1.3) - seam) * back
      pigment[k] *= tone * (panel ? 0.8 - 0.38 * bias : 1)
      pigment[k + 1] *= tone * (panel ? 0.83 - 0.33 * bias : 1)
      pigment[k + 2] *= tone * (panel ? 0.77 - 0.42 * bias : 1)
    }
  }
  // Turn the ivory collar back over the yoke, leaving the neck free.
  body.loft(0xf5ead2, [
    [31.41, 8.24, 8.89, 0, 0.21],
    [31.92, 8.55, 9.11, 0, 0.24],
    [32.54, 8.24, 8.68],
    [34.92, 6.12, 6.55, 0.37],
    [35.16, 5.75, 6.29, 0.37, 0.78],
  ], 36, (v, a) => {
    v[1] -= Math.max(0, cos(a)) ** 4 * 1.33
  })
}
