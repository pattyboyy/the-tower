// Lay the embroidery on the same two triangles as each fold. The diagonal
// splits the square at u = v, so a stitch keeps its place as the silk bends.
function embroidery(silk, thread, stride) {
  const bindings = []
  function stitch(c, column, row, shade) {
    const i = Math.floor(column), j = Math.floor(row)
    const u = column - i, v = row - j
    const a = j * stride + i, b = a + (u > v ? 1 : stride), d = a + stride + 1
    const p = 1 - Math.max(u, v), q = Math.abs(u - v), t = Math.min(u, v)
    bindings.push([3 * a, 3 * b, 3 * d, p, q, t])
    const at = k => silk.vertices[3 * a + k] * p + silk.vertices[3 * b + k] * q + silk.vertices[3 * d + k] * t
    return thread.vertex(c, at(0), at(1), at(2) - 0.06, shade)
  }
  const gold = 0xffb957, wine = 0x7a1718, ember = 0xff7234
  const band = (color, centre, half, wave) => {
    thread.grid(2, 33, (r, i) => {
      const x = i / 4 + 1
      return stitch(color, x, centre + (2 * r - 1) * half + wave * (Math.abs(x - 5) - 2), 0.67 + r * 0.49)
    }, false)
  }
  for (const s of [-1, 1]) {
    band(wine, 5.41 + s * 0.49, 0.076, -s * 0.108)
    band(gold, 5.41 + s * 0.66, 0.046, -s * 0.108)
  }
  band(ember, 6.31, 0.048, -0.08)
  for (const x of [2.2, 5, 7.8]) {
    const span = x === 5 ? 1.7 : 0.86
    thread.grid(2, 9, (r, i) => {
      const u = (i - 4) / 4
      return stitch(x === 5 ? gold : ember, x + span * u, 5.41 + (2 * r - 1) * span * 0.17 * (1 - 0.97 * Math.abs(u)), r ? 1.23 : 0.62)
    }, false)
  }
  return () => {
    const { position, normal } = silk.geometry.attributes
    const target = thread.geometry.attributes
    for (let i = 0; i < bindings.length; i++) {
      const [a, b, d, p, q, t] = bindings[i]
      for (let k = 0; k < 3; k++) {
        const n = normal.array[a + k] * p + normal.array[b + k] * q + normal.array[d + k] * t
        const x = position.array[a + k] * p + position.array[b + k] * q + position.array[d + k] * t
        target.position.array[3 * i + k] = x - 0.06 * n
        target.normal.array[3 * i + k] = n
      }
    }
    target.position.needsUpdate = target.normal.needsUpdate = true
  }
}

// A narrow end of the scarf hangs over one shoulder, providing a
// recognizable patch of red even when the player faces away.
export function scarfEnd(silk, trim) {
  const folds = [
    [-0.7, -31, -2.6, 1.06],
    [-0.55, -30.21, -2.6, 0.73],
    [-0.47, -29.86, -2.58, 0.95],
    [-0.36, -29.1, -2.55, 0.54],
    [-0.12, -28.73, -2.52, 0.93],
    [0.27, -24, -2.9, 0.97],
    [1.56, -19.21, -3.25, 0.68],
    [2.1, -13, -3.12, 1],
    [1.55, -7.44, -1.63, 0.87],
    [0.35, -3.46, -1.21, 0.91],
    [0, 0.16, -0.27, 1.15],
    [-0.52, 0.3, 1.21, 1.11],
    [-1.12, -3.37, 4.17, 0.48],
    [-1.37, -7.2, 5.2, 0.48],
  ]
  const stride = 11
  const point = (r, i) => {
    const [x, y, z, shade] = folds[r]
    const f = i / (stride - 1) - 0.5
    const wave = Math.sin(f * 11 + r * 0.47)
    return [
      x + f * (6.75 + 0.64 * Math.sin(r)),
      y + f * (r < 5 ? 3 : 0.9),
      z + 0.41 * wave + (r > 8 ? 2.62 : -0.7) * f,
      shade * (0.79 + 0.28 * wave),
    ]
  }
  // A pair of narrow bands woven across the end, with a turned selvage.
  const thread = (r, i) => {
    const [x, y, z, b] = point(r, i)
    const outer = i === 0 || i === stride - 1
    const shade = r === 2 ? 0xffc568 : r === 3 ? 0x811b1b : r === 4 ? 0xff9345 : outer ? 0xff9b54 : i === 1 || i === stride - 2 ? 0xb41a0d : 0xe93117
    return silk.vertex(shade, x, y, z, b)
  }
  silk.grid(folds.length, stride, thread, false)
  const at = silk.vertices.length / 3
  // Cut shorter by the brass slider at the centre of his back.
  // The cream binding catches the light just below the hem. Each bundle
  // has the same number of rings so the solver can turn it about its knot.
  const rows = [
    [0, .17, 0x6b1a1b], [.09, .29, 0xff8541], [.19, .27, 0xffc36c],
    [.27, .14, 0x9e211b], [.53, .24], [.88, .14], [1, .055],
  ]
  for (let i = 0; i < stride; i++) {
    const [x, y, z] = point(0, i)
    const drop = 2.64 + .085 * i + .4 * Math.sin(i * 7) + .2 * Math.cos(i * 3)
    const yarn = i % 3 === 1 ? 0xff5623 : 0xc11b0f
    silk.grid(rows.length, 4, (j, k, a) => {
      const [u, radius, dye = yarn] = rows[j]
      const curl = Math.sin(3.8 * u + i * .68)
      return silk.vertex(
        dye,
        x + u * (.19 * curl - .28) + radius * Math.sin(a),
        y + .05 - u * drop,
        z - u * (.42 + .26 * curl) + radius * Math.cos(a),
        .87 + .2 * Math.cos(a - j * 1.6),
      )
    }, true, true)
  }
  return { count: 8, stride, at, sew: embroidery(silk, trim, stride) }
}

const ochre = 0xc28a4b,
  edge = 0x72402a,
  gold = 0xe9b967,
  fold = 0x97603a,
  seam = 0x613626

// Cross-sections and accent strokes use the same local frame as the spine.
export function overcoat(body) {
  body.loft(
    ochre,
    [
      [1, 11.72, 8, -0.66, 0.55],
      [3.5, 11.33, 7.63, -0.51, 0.69],
      [6, 10.6, 7.28, -0.42, 0.63],
      [8, 11.61, 7.92, -0.24, 0.96],
      [11.47, 11.24, 7.59, -0.12, 0.76],
      [14.53, 11.96, 8.15, 0.28, 0.93],
      [16, 11.42, 7.87, 0.22, 0.79],
      [22, 13.65, 8.96, 0.57, 1],
      [27, 15.18, 9.13, 0.42, 1.05],
      [31.56, 15.91, 8.18, 0.15, 1.04],
      [34, 13.71, 7.02, 0.22, 0.94],
      [36.54, 7.58, 5.43, 0.65, 0.57],
    ],
    44,
    (v, a, i) => {
      const ripple = Math.sin(8 * a + 0.25 * i) + 0.32 * Math.cos(14 * a - i)
      v[2] += Math.cos(a) * ripple * 0.36
      v[1] += Math.sin(3 * a + i) * 0.53
      v[3] *= (0.83 + 0.16 * ripple) * (1 - 0.54 * Math.sin(a) ** 8)
      if (v[2] > 0) v[3] *= 0.53 + 0.47 * Math.abs(Math.sin(a))
    },
  )
  // Shirt, neck and loosely tucked vermilion scarf.
  body.loft(0x995339, [
    [32, 4.91, 4.64, 2],
    [39, 4.01, 4.24, 2.38],
    [45, 4.13, 4.4, 2.6],
  ])
  body.panel(0x173747, [
    [
      [-0.6, 9, 9],
      [0.2, 9, 9],
      [0.78, 9, 9],
    ],
    [
      [-5.8, 26, 10],
      [0, 26, 10.4],
      [5.8, 26, 10],
    ],
    [
      [-6.6, 36, 6.3],
      [0, 37, 8],
      [6.6, 36, 6.3],
    ],
  ])
  body.loft(
    0xad251a,
    [
      [30, 4.93, 5.68, 4.9, 0.53],
      [33, 6.45, 6.85, 4.43],
      [36.1, 7.13, 6.81, 3.6, 0.94],
      [38.26, 6.14, 5.79, 2.92, 0.9],
      [39.24, 5.46, 5.22, 2.65, 0.54],
    ],
    32,
    (v, a, r) => {
      v[1] += Math.sin(a + r * 0.32) * 1.39 - 1.1 * Math.cos(a)
      v[3] *= 1 + 0.28 * Math.cos(6 * a + r)
    },
  )
  body.stroke(
    0xf04718,
    [
      [-6.1, 35, 7.67, 0.26],
      [-3.31, 32.71, 10.52],
      [1.32, 33.32, 11.46],
      [5.8, 36.62, 8.65, 0.2],
    ],
    1.44,
    [0, 0, 1],
    0.69,
  )
  body.stroke(
    0xde3916,
    [
      [-5.6, 34.17, 8.47, 0.48],
      [-1.58, 35.96, 10.87],
      [2.93, 35.35, 10.51],
      [5.75, 34.04, 8.06, 0.28],
    ],
    1.13,
    [0, 0, 1],
    0.71,
  )
  body.panel(0xdd3415, [
    [
      [-1.79, 14.2, 10.61, 0.48],
      [-1, 12, 10.31],
      [0.44, 16.5, 10.78, 0.69],
    ],
    [
      [-3.5, 23, 10.74, 0.74],
      [-1.79, 23.3, 11.21, 1.35],
      [1.4, 23.47, 10.71, 0.69],
    ],
    [
      [-2.6, 31.5, 11.45, 0.76],
      [-0.47, 32, 12.28, 1.25],
      [3.32, 33.1, 11.77, 0.69],
    ],
  ])
  body.stroke(
    0x7e1716,
    [
      [-0.62, 15.32, 10.72, 0.12],
      [-1, 24, 11.34],
      [1.62, 32.5, 12, 0.23],
    ],
    0.38,
  )
  // Popped collar flares away from the jaw, with a darker felt underside.
  const collar = [
    // Height, radius, rise at the front, drop at the corners, dye, shade.
    [30, 8.4, 0, 0, edge, 0.61],
    [33.8, 8.84, 0, 0, 0x713329, 0.73],
    [39, 9.47, 1.3, 0.3, 0x91412e, 1],
    [41.46, 10.03, 0.86, 1.55, 0x522723, 0.81],
    [41.78, 10.32, 0.8, 1.72, 0xeab265, 1.2],
    [42.7, 10.42, 0.6, 2.2, 0xd4924f, 1.15],
  ]
  body.grid(
    collar.length,
    38,
    (r, i) => {
      const a = 0.87 + ((Math.PI * 2 - 1.74) * i) / 37
      const f = Math.cos(a)
      // The top edge rounds down to the front corners. Left square, each
      // corner stood up beside the neck as a thin spike seen from behind.
      const corner = Math.max(0, 1 - Math.min(i, 37 - i) / 4) ** 2
      const [height, radius, rise, drop, dye, shade] = collar[r]
      const y = height + f * rise - drop * corner
      return body.vertex(dye, radius * Math.sin(a), y, 2.61 + radius * f, shade)
    },
    false,
  )
  for (const s of [-1, 1]) {
    const line = (c, points, width) =>
      body.stroke(
        c,
        points.map(([x, ...rest]) => [s * x, ...rest]),
        width,
      )
    const flap = (c, rows) =>
      body.panel(
        c,
        rows.map((row) => row.map(([x, ...rest]) => [s * x, ...rest])),
      )
    // Notched lapels fold over the shirt and cover the coat's placket.
    flap(0xeab367, [
      [
        [-0.18, 8.1, 9.22, 0.69],
        [0.52, 8.36, 9.69],
        [0.95, 8.71, 9.51, 0.46],
      ],
      [
        [2.58, 22, 11.16, 0.89],
        [4.78, 22.56, 11.42, 1.02],
        [6.55, 23.37, 10.43, 0.78],
      ],
      [
        [5, 30.1, 11.82, 0.93],
        [7.94, 29.43, 10.7, 1.1],
        [11.87, 28.26, 8.84, 0.86],
      ],
      [
        [6.02, 33.07, 11.39, 0.72],
        [7.54, 32.1, 11.01, 0.68],
        [9.31, 31.28, 9.94, 0.52],
      ],
    ])
    flap(0xd69952, [
      [
        [4.81, 29.63, 11.88, 0.56],
        [7.56, 31.89, 11.22, 0.85],
        [12.01, 32.6, 8.38, 0.71],
      ],
      [
        [5.52, 35, 11.58],
        [8.07, 35.1, 10.19, 1.12],
        [9.6, 36.6, 8.9, 0.89],
      ],
      [
        [7.75, 41.6, 9.3, 1.24],
        [8.7, 41.9, 9.1],
        [9.3, 38.3, 8.9, 0.69],
      ],
    ])
    line(
      0xffcb7b,
      [
        [0.58, 9, 9.7, 0.28],
        [3.14, 22, 11.43],
        [5.18, 30, 11.92],
        [5.7, 35, 11.61],
        [7.86, 41.55, 9.32, 0.36],
      ],
      0.24,
    )
    line(
      edge,
      [
        [0.87, 8.4, 9.36],
        [6.62, 23.57, 10.41],
        [11.9, 28.26, 8.81, 0.53],
      ],
      0.31,
    )
    line(
      0x77432e,
      [
        [5.16, 29.41, 11.88],
        [9.27, 31.4, 10.15],
        [11.83, 32.33, 8.38, 0.21],
      ],
      0.32,
    )
    line(
      fold,
      [
        [9.83, 8.1, 3.8, 0.3],
        [8.4, 11.26, 5.91],
        [10.4, 13.8, 4.56, 0.1],
      ],
      0.37,
    )
    // Sloping rain shield across the back and shoulder straps.
    flap(0xba7842, [
      [
        [0, 19.72, -9.44, 0.53],
        [7.34, 21.1, -7.62, 0.81],
        [13.41, 23, -3.21, 0.72],
      ],
      [
        [0, 21.9, -9.61],
        [7.49, 23.2, -8.03, 1.07],
        [14.42, 24.56, -3.51, 0.78],
      ],
      [
        [0, 29.4, -9.25, 0.66],
        [8.87, 30, -7.87, 1.19],
        [14.74, 31.6, -4.09, 0.7],
      ],
      [
        [0, 35, -6.07, 0.32],
        [6.74, 35, -5.3, 0.56],
        [13.42, 34, -3.05, 0.53],
      ],
    ])
    line(
      edge,
      [
        [0, 19.72, -9.54],
        [7.34, 21.1, -7.68],
        [13.41, 23, -3.21],
      ],
      0.36,
    )
    // A turned edge catches light above the shadow of the rain shield.
    line(0xe4a257, [
      [0, 20.41, -9.62, 0.45],
      [6.95, 21.69, -8.02],
      [12.98, 23.57, -3.72, 0.1],
    ], 0.19)
    line(
      fold,
      [
        [0.41, 7, -8.59],
        [0.36, 15, -8.29],
        [0.36, 19.64, -9.03],
      ],
      0.23,
    )
    // The shoulder tab folds over the sleeve head. A piped edge and
    // a dished button keep it distinct from the shoulder underneath.
    flap(0xd5934a, [
      [[8.33, 36.56, -1.1], [8.26, 37.04, 0.3], [8.33, 36.81, 1.75]],
      [[10, 36.27, -2.91], [10, 36.99, 0.2], [10, 36.75, 3.02]],
      [[12.7, 35.21, -2.71], [12.7, 35.93, 0.17], [12.7, 35.61, 2.71]],
      [[15.56, 33.01, -2.13], [15.63, 33.75, 0.2], [15.56, 33.45, 2.25]],
    ])
    for (const side of [-1, 1]) {
      line(seam, [
        [8.33, 36.6, 1.4 * side + 0.32, 0.42],
        [10, 36.5 + 0.24 * side, 2.98 * side],
        [12.7, 35.4 + 0.2 * side, 2.71 * side],
        [15.56, 33.24 + 0.22 * side, 2.21 * side, 0.5],
      ], 0.29)
    }
    body.oval(0x452825, 10.85 * s, 36.66, 0.31, 1.42, 0.46, 1.44, 0, 10)
    body.oval(0x96653b, 10.85 * s, 36.96, 0.31, 1.15, 0.52, 1.18, 0, 10)
    body.oval(gold, 10.78 * s, 37.32, 0.13, 0.86, 0.29, 0.75, 0, 10)
    for (let j = 0; j < 3; j++) {
      const y = 10.48 + j * 5.92,
        z = [7.42, 8.28, 9.84][j]
      const x = s * (4.54 + j * 1.61)
      body.oval(0x452825, x, y, z, 1.01, 1.02, 0.57)
      body.oval(0x96653b, x, y + 0.06, z + 0.28, 0.76, 0.77, 0.45)
      body.oval(gold, x + 0.13, y + 0.4, z + 0.6, 0.48, 0.29, 0.19)
    }
  }
  // A back tab secures the rain shield over its deep centre fold.
  body.panel(0x854329, [
    [
      [-1.98, 21.34, -9.79],
      [0, 19.06, -9.87],
      [1.98, 21.34, -9.79],
    ],
    [
      [-2.09, 25.35, -9.6],
      [0, 25.44, -9.93],
      [2.09, 25.35, -9.6],
    ],
  ])
  body.panel(0xd9914c, [
    [
      [-1.56, 21.52, -9.91],
      [0, 19.76, -10.04],
      [1.56, 21.52, -9.91],
    ],
    [
      [-1.68, 25.36, -9.72],
      [0, 25.45, -10.11],
      [1.68, 25.36, -9.72],
    ],
  ])
  body.oval(0x452825, 0, 22.1, -10.05, 1.08, 1.06, 0.53)
  body.oval(0x96653b, 0, 22.14, -10.49, 0.84, 0.84, 0.33)
  body.oval(gold, -0.21, 22.58, -10.74, 0.47, 0.22, 0.13)
  // Leather waist belt, keepers, prong and rolled brass buckle.
  body.loft(
    0x492b23,
    [
      [2.1, 12.12, 8.79, -0.27, 0.6],
      [2.66, 12.17, 8.95, -0.27],
      [5.53, 11.78, 8.68, -0.22],
      [6.02, 11.71, 8.57, -0.21, 1.52],
    ],
    40,
  )
  // Two lines of saddle stitching on the leather, following its taper.
  for (const y of [2.79, 5.38]) {
    const u = (y - 2.66) / 2.87
    for (let j = 0; j < 48; j++) {
      const angle = j * Math.PI / 24
      if (Math.abs(Math.sin(angle)) < 0.31) continue
      body.grid(2, 3, (i, k) => {
        const a = angle + (k - 1) * 0.046
        const raise = k === 1 ? 0.11 : 0.04
        return body.vertex(0xd99860,
          (12.17 - 0.39 * u + raise) * Math.sin(a),
          y + (2 * i - 1) * 0.14 + 0.062 * (k - 1),
          (8.95 - 0.27 * u + raise) * Math.cos(a) - 0.27 + 0.05 * u,
          k === 1 ? 1.12 : 0.52)
      }, false)
    }
  }
  // A brass slider on the back of the belt. Curve the two uprights
  // with the strap so the leather stays visible through the frame.
  for (const s of [-1, 1]) {
    body.stroke(0x452825, [[s * 2.61, 1.86, -9.12], [s * 2.61, 6.22, -8.82]], 0.51)
    body.stroke(0x96653b, [
      [0, 1.93, -9.43], [s * 2.43, 1.93, -9.29],
      [s * 2.71, 2.34, -9.29], [s * 2.71, 5.82, -9.02],
      [s * 2.36, 6.17, -8.99], [0, 6.17, -9.15],
    ], 0.39)
    body.stroke(gold, [[0, 6.3, -9.32], [s * 2.35, 6.29, -9.22], [s * 2.74, 5.58, -9.24, 0.14]], 0.2)
  }
  body.stroke(0xedb86a, [[0, 2.02, -9.59], [0, 4.11, -9.58], [0, 6.09, -9.35]], 0.32)
  body.stroke(
    gold,
    [
      [-2, 6, 8.82],
      [-3, 5.76, 8.82],
      [-3, 2.62, 8.87],
      [-2.72, 2.32, 8.88],
      [2.53, 2.32, 8.88],
      [2.95, 2.74, 8.86],
      [2.95, 5.76, 8.82],
      [2.46, 6, 8.82],
      [-2, 6, 8.82],
    ],
    0.49,
  )
  body.stroke(
    0xedb86a,
    [
      [-3.2, 4.1, 9.22],
      [0.75, 4.14, 9.19],
    ],
    0.34,
  )
  for (const s of [-1, 1])
    for (const a of [0.78, 2.49]) {
      const x = s * 8.64,
        z = 9.18 * Math.cos(a) - 0.27
      // Rivets on the folded ends of the four keepers.
      const front = Math.sign(z)
      const rim = [[0.72, 0.63, 0.46], [0.96, 0.66, 0.9], [1.15, 0.52, 1.21], [1.21, 0.15, 0.87]]
      body.grid(rim.length, 8, (i, j, angle) => {
        const [h, radius, shade] = rim[i]
        const lateral = radius * Math.cos(angle)
        return body.vertex(i < 2 ? 0x96653b : gold,
          x + 0.56 * s * h + 0.83 * front * lateral,
          4.2 + radius * Math.sin(angle),
          z + 0.83 * front * h - 0.56 * s * lateral, shade)
      }, true, true)
      body.stroke(
        fold,
        [
          [x, 1.6, z],
          [x, 3.94, z],
          [x * 0.96, 6.67, z],
        ],
        0.94,
      )
    }
}

// Each half wraps from the front opening around the hip to the back vent.
// The weighted hem flexes outwards with the thigh instead of clipping it.
export function coatPanel(section, s) {
  const rows = [
    // Roll the bound hem back under the coat. The pale stitching follows
    // the pleats, including the moving edge of the vent.
    [-30, 17.48, 12.5, -2.06, 0.77, seam],
    [-29.42, 17.5, 12.56, -2.06, 1.02, fold],
    [-28.96, 17.49, 12.55, -2.06, 0.92, edge],
    [-28.6, 17.46, 12.54, -2.06, 1, 0xeeb369],
    [-28.21, 17.39, 12.5, -2.03, 0.71, fold],
    [-27.52, 17.24, 12.42, -1.97, 1.04],
    [-23, 16.31, 12, -1.62, 0.96],
    [-15, 15, 11.63, -1.04, 1],
    [-9, 13.55, 10.46, -0.8, 1],
    [-5, 13.08, 10.09, -0.29, 0.91],
    [-2, 12.64, 9.39, -0.41, 0.83],
    [2.5, 11.86, 8.28, -0.27, 0.6],
    [4, 10.72, 7.73, -0.2, 0.48],
  ]
  section.grid(
    rows.length,
    38,
    (r, column) => {
      // Turn the cloth back on itself at the vent. The lining is visible
      // in profile and when a long stride draws the two panels apart.
      const i = Math.min(35, column)
      const lip = column - i
      const [y, w, d, z, shade, binding = ochre] = rows[r],
        t = i / 35
      const hem = Math.max(0, -y / 30)
      const a = Math.PI * t + hem ** 2 * (0.29 - 0.30 * t)
      const vent = Math.max(0, 1 - (35 - i) / 6)
      const f = Math.cos(a),
        pleat = (1 - vent) * (Math.sin(a * 9 + s * hem * 0.67) + 0.45 * Math.sin(a * 16 + hem * 1.65))
      const overlap = (1 - 0.55 * hem) * vent
      const x = s * ((w + pleat * hem) * Math.sin(a) - 0.5 * f - 1.24 * overlap + (lip === 2 ? 1.6 : 0))
      const color = lip ? seam : i === 0 || i === 35 ? edge : i === 1 || i === 34 ? 0xe0a558 : binding
      return section.vertex(
        color,
        x,
        y + hem * (0.87 * pleat + 1.52 * f + s * 0.52 * (1 - vent)),
        z + (d + pleat * hem * 1.15) * f - s * vent * 0.44 + lip * 0.43,
        shade * (0.79 + 0.30 * pleat) * (1 - 0.28 * Math.max(0, 1 - Math.abs(y - 2) / 6)),
      )
    },
    false,
  )
  section.panel(0xb57740, [
    [
      [5.26 * s, -10.23, 9.94, 0.69],
      [9.39 * s, -8.96, 8.43],
      [13 * s, -6.1, 4.38, 0.65],
    ],
    [
      [5.22 * s, -6.75, 10.08, 1.08],
      [9.35 * s, -5.14, 8.43, 1.26],
      [12.53 * s, -3.36, 4.71, 0.84],
    ],
  ])
  section.stroke(
    edge,
    [
      [5.3 * s, -10.42, 9.95],
      [9.39 * s, -9.25, 8.43],
      [13 * s, -6.21, 4.38],
    ],
    0.42,
  )
  section.oval(seam, s * 9, -7.72, 8.85, 0.74, 0.73, 0.45)
  section.oval(gold, s * 9, -7.44, 9.1, 0.51, 0.47, 0.29)
}

export function keyring(keys, hinge) {
  keys.stroke(
    0x472d26,
    [
      [0, 1, 0],
      [0.5, -1, 0.61],
      [0, -3, 1.5],
    ],
    0.88,
  )
  const loop = (x, y, z, r, parent = keys) =>
    parent.stroke(
      gold,
      Array.from({ length: 13 }, (_, i) => [
        x + Math.sin((i * Math.PI) / 6) * r,
        y + Math.cos((i * Math.PI) / 6) * r,
        z,
      ]),
      hinge ? 0.26 : 0.33,
    )
  loop(0.14, -4.74, 1.86, 2.21)
  const blades = []
  for (const [x, y, z, dx, length, rate] of [
    [-1.4, -6.85, 2.29, -1, 5.85, 14],
    [1.37, -6.9, 2.27, 1.47, 5.15, 18],
    [0, -7.59, 2.96, 0.17, 6.71, 10],
  ]) {
    // Signe already swings her keys as separate joints.
    if (hinge) {
      const key = hinge(x, y, z)
      loop(0, 0, 0, 0.94, key)
      key.stroke(gold, [[0, -0.87, 0], [dx, -5.26, 0.55]], 0.39)
      key.stroke(0xffcf75, [[dx, -4.68, 0.49], [dx + 1.22, -4.68, 0.49]], 0.54)
      continue
    }
    const first = keys.vertices.length
    loop(x, y, z, 0.94)
    const metal = x > 0 ? 0xc2d4d7 : gold
    keys.stroke(metal, [[x, y - 0.87, z], [x + dx, y - length, z + 0.58]], 0.45)
    const bit = (h, w) => {
      const at = x + dx * (1 - h / length)
      keys.stroke(0xffcf75, [[at, y - length + h, z + 0.54], [at + w, y - length + h, z + 0.54]], 0.51)
    }
    bit(0.34, x < 0 ? -1.44 : 1.35)
    if (x === 0) bit(1.78, 0.93)
    blades.push({ first, end: keys.vertices.length, x, y, z, rate, angle: 0, velocity: 0 })
  }
  return blades
}

// Each key pivots about its bow. Rotate just its portion of the shared
// mesh from rest, including the normals that catch the passing lights.
export function keyMotion(keys, blades) {
  const { position, normal } = keys.geometry.attributes
  const rest = position.array.slice()
  const normals = normal.array.slice()
  function swing(blade, a) {
    const { first, end, x, y, z } = blade
    if (!a) {
      // Copy the bind pose exactly, without subtracting and adding
      // the pivot again on the last frame of the swing.
      position.array.set(rest.subarray(first, end), first)
      normal.array.set(normals.subarray(first, end), first)
      return
    }
    const c = Math.cos(a), s = Math.sin(a)
    // The coat stops the keys falling inward. A lateral swing lifts
    // the teeth away from the cloth on the outside of the turn.
    const lift = -0.48 * Math.abs(a)
    const u = Math.cos(lift), v = Math.sin(lift)
    for (let i = first; i < end; i += 3) {
      const dx = rest[i] - x, dy = rest[i + 1] - y, dz = rest[i + 2] - z
      const h = s * dx + c * dy
      position.array[i] = x + c * dx - s * dy
      position.array[i + 1] = y + u * h - v * dz
      position.array[i + 2] = z + v * h + u * dz
      const nx = normals[i], ny = normals[i + 1], nz = normals[i + 2]
      const t = s * nx + c * ny
      normal.array[i] = c * nx - s * ny
      normal.array[i + 1] = u * t - v * nz
      normal.array[i + 2] = v * t + u * nz
    }
  }
  return (dt, phase, step, sprint, turn, quiet) => {
    const reset = quiet || !keys.visible || dt >= 0.25
    if (!reset && dt <= 0) return
    const settled = !step && Math.abs(turn) < dt * 0.001
    const pull = reset || settled ? 0 : step * (0.24 + 0.16 * sprint) * Math.sin(phase - 0.57) - (0.042 * turn) / dt
    const decay = Math.exp(-6.8 * dt)
    let changed = false
    for (const blade of blades) {
      // Exact damped spring over this frame. The long central key
      // lags its neighbours and takes longer to settle at a stop.
      const { rate, angle, velocity } = blade
      if (!pull && !velocity && !angle) continue
      const c = Math.cos(rate * dt), s = Math.sin(rate * dt)
      const offset = angle - pull
      const speed = (velocity + 6.8 * offset) / rate
      const next = pull + decay * (offset * c + speed * s)
      blade.velocity = decay * rate * (speed * c - offset * s) - 6.8 * (next - pull)
      blade.angle = next
      if (reset || (!pull && Math.abs(next) < 0.002 && Math.abs(blade.velocity) < 0.025)) {
        blade.angle = blade.velocity = 0
      }
      swing(blade, blade.angle)
      changed = true
    }
    if (changed) {
      position.needsUpdate = true
      normal.needsUpdate = true
    }
  }
}
