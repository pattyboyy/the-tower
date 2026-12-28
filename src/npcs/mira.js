const { sin, cos, PI } = Math

// Sweep the lower hair up into a knot, leaving the two edges of the
// saffron band visible. The loops at the front sit above the brows.
export function pinnedCurls(head, hair) {
  head.fabric = [0.51, -1, 0.49]
  head.oval(hair, 0, 10, -2.24, 7.46, 6.84, 6.71, 0, 22)
  head.oval(hair, 0, 12.16, 1.41, 7.21, 5.44, 5.17, 0, 20)
  head.oval(hair, 1.05, 16.27, -7.84, 5.31, 4.67, 4.72, -0.32, 20)

  // Thicker, darker undercurl and a broken ribbon of reflected light.
  function lock(path, width, normal, i) {
    const light = [0x693820, 0x603829, 0x84452d, 0x643928][i % 4]
    const body = [0x35201c, hair, 0x442620, 0x291916][i % 4]
    head.stroke(body, path, width, normal, 0.84, 7)
    const ridge = path.map(([x, y, z, w = 1], k) => {
      const offset = w * width * 0.84
      return [
        x + normal[0] * offset,
        y + normal[1] * offset,
        z + normal[2] * offset,
        k === 0 || k === path.length - 1 ? 0.05 : w * (0.67 + 0.36 * sin(i + k * 1.93)),
      ]
    })
    head.stroke(light, ridge, width * 0.14, normal, 0.63, 5)
  }

  for (let i = 0; i < 16; i++) {
    const a = 1 + (i * (2 * PI - 2)) / 15
    const x = sin(a),
      z = cos(a)
    const path = [0, 0.17, 0.36, 0.57, 0.76, 0.88, 1].map((t, j) => {
      const b = a - 0.41 * t + 0.089 * sin(10 * t + i * 2.3)
      const r = [5.05, 6.29, 7.13, 7.24, 6.52, 5.33, 3.13][j] + 0.36 * sin(i * 1.7)
      return [
        r * sin(b) + t * t,
        3.28 + 3.76 * (1 + z) + (13.7 - 3.76 * (1 + z)) * t,
        -2.1 + r * cos(b) - 3.1 * t ** 3,
        [0.09, 0.68, 1, 0.89, 1.04, 0.72, 0.1][j],
      ]
    })
    lock(path, 1.17 + 0.22 * sin(i * 7.9), [x, 0.06, z], i)
  }
  const knot = head.vertices.length
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6
    const path = Array.from({ length: 9 }, (_, j) => {
      const t = j / 8,
        b = a + 1.89 * t + 0.29 * sin(i * 3.7 + t * 7.5)
      const r = (5.2 + 0.72 * cos(3 * b + i)) * sin(PI * t)
      return [
        1.04 + r * sin(b),
        16.11 - 4.63 * cos(PI * t) + 0.72 * cos(i * 2.26 + 6 * t),
        -7.81 + r * 0.89 * cos(b),
        j === 0 || j === 8 ? 0.18 : 0.92 + 0.24 * sin(i + j),
      ]
    })
    lock(path, 1.08, [sin(a + 0.91), 0.39, cos(a + 0.91)], i)
  }
  // Fine ends lift off the knot. Flatten them into the outer whorls
  // as they come round to the front of the ribbon.
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4
    const path = Array.from({ length: 9 }, (_, j) => {
      const t = j / 8
      const b = a + 2.18 * t
      const r = (6.54 + 0.49 * sin(a * 2)) * sin(0.33 + 2.28 * t)
      return [
        1.15 + r * sin(b),
        16.18 - 4.92 * cos(t * PI) + 0.68 * sin(4 * a + 8 * t),
        -7.89 + r * 0.84 * cos(b),
        j === 8 ? 0.03 : 1 - 0.5 * t,
      ]
    })
    head.stroke(i % 3 ? 0x542c1f : 0x875136, path, 0.17 + 0.06 * sin(a), undefined, 1, 5)
  }
  // Tuck the forward edge of the bun behind the piped edge of the band.
  for (let i = knot; i < head.vertices.length; i += 3) {
    const z = head.vertices[i + 2]
    if (z > -5.8) head.vertices[i + 2] = -5.8 + 0.28 * (z + 5.8)
  }
  // The left sweep doubles back on the right, with a loose curl above
  // the bridge. Keep the side curls behind the knot in the band.
  const waves = [
    [
      [2, 15, 2, 0.21],
      [4, 16.8, 3.7],
      [6, 15, 4.1],
      [6.98, 12.97, 3.67],
      [6.5, 9.64, 3.3, 0.36],
    ],
    [
      [0, 15, 2, 0.3],
      [2.6, 16.7, 3.1],
      [4.21, 14.62, 5.4],
      [5.62, 13.5, 5.35],
      [6.17, 11.55, 4.67],
      [5.12, 10.4, 4.84, 0.14],
    ],
    [
      [0, 15.3, 2.4, 0.35],
      [1.94, 15.46, 5.63],
      [2.41, 13.5, 6.88],
      [4.87, 11.89, 6],
      [5.44, 10.32, 4.7, 0.39],
    ],
    [
      [-5.93, 10.82, 3.53, 0.25],
      [-6, 14.38, 4.2],
      [-3.14, 15.86, 4.94],
      [-0.48, 16.51, 4.51],
      [1.4, 14.37, 5.2, 0.2],
    ],
    [
      [-6.27, 9.43, 3.68, 0.16],
      [-6.16, 11.85, 4.98],
      [-4.65, 14.16, 5.78],
      [-2, 14.1, 6.39],
      [0.56, 15.74, 4.51],
      [2.41, 15, 3.4, 0.24],
    ],
    [
      [0.91, 14, 4.6, 0.21],
      [-0.43, 13.65, 6.44],
      [-2.79, 12.4, 6.85],
      [-4.97, 12.33, 5.89],
      [-5.33, 10.66, 5.56],
      [-4.15, 10.1, 5.59, 0.09],
    ],
    [
      [-1.41, 15, 3.3, 0.18],
      [0, 15.41, 5.9],
      [1.18, 13.65, 7.12],
      [0.63, 12.13, 7.61],
      [-1.05, 11.55, 7.79],
      [-1.96, 10.37, 7.32, 0.42],
      [-1.29, 9.53, 7.36, 0.05],
    ],
  ]
  waves.forEach((path, i) => lock(path, i === 6 ? 0.79 : 1.34, [i < 3 ? 0.36 : -0.28, 0.44, 0.83], i))

  // Short returning curls cover the base of the sweep. Loose ends
  // run against the grain where the silk presses the hair back.
  for (let i = 0; i < 9; i++) {
    const a = i * 0.298 - 1.18
    const path = Array.from({ length: 8 }, (_, j) => {
      const t = j / 7
      const b = a + 0.27 * sin(5.83 * t + 0.58 * i)
      const h = cos(b)
      const r = 7.65 + 0.83 * sin(t * PI) + 0.34 * sin(i + 4 * t)
      return [
        sin(b) * r,
        9.13 + h * (8.64 - 3.92 * t) + 0.41 * sin(i * 3 + t * 7),
        1.42 + (1 - h) * 2.52 + t * (1.55 + 3.5 * h) + 0.21 * sin(9 * t + i),
        [0.08, 0.71, 1, 1, 0.91, 0.68, 0.42, 0.08][j],
      ]
    })
    lock(path, 0.86, [sin(a), cos(a), 0.24], i)
  }
  head.userData.tendrils = []
  for (const s of [-1, 1]) {
    const start = head.vertices.length / 3
    lock(
      [
        [s * 4.2, 13.72, 4.91, 0.34],
        [s * 5.87, 11.69, 5],
        [s * 5.31, 9.72, 5.65],
        [s * 5.78, 8.36, 5.71],
        [s * 6.67, 7.48, 5.14, 0.63],
        [s * 6.9, 6.04, 4.36, 0.42],
        [s * 6.13, 5.55, 4.4, 0.04],
      ],
      0.49,
      [s * 0.58, 0.17, 0.79],
      s + 1,
    )
    head.stroke(
      0x603523,
      [
        [s * 5.77, 11.71, 3.7, 0.17],
        [s * 7.83, 8.47, 1.35],
        [s * 7.81, 6, -1.1],
        [s * 7.43, 4.89, -2.4, 0.36],
        [s * 8.09, 4.22, -2.42, 0.03],
      ],
      0.28,
    )
    head.stroke(
      0x42201a,
      [
        [s * 4.19, 13.81, 5.36, 0.18],
        [s * 6.25, 11.35, 5.42],
        [s * 5.6, 9.91, 5.68, 0.69],
        [s * 6.05, 8.7, 5.7],
        [s * 7.25, 7.76, 5.05, 0.43],
        [s * 7.39, 6.1, 4.3, 0.02],
      ],
      0.2,
    )
    // Broken ringlets escaping the pinned hair behind the hoops. Keep the
    // ends back from the gold as the two swing through a turn.
    const turn = s < 0 ? 0.57 : -0.16
    const curl = [
      [s * 5.37, 10.37, -2.1, 0.32],
      [s * 7.23, 8.32, -2.24],
      [s * 7.61, 6.12, -3.06],
      [s * 7.24, 4.21, -4.13],
      [s * 8.79, 3.56, -4.28, 0.86],
      [s * (9.44 + turn), 2.34, -3.57, 0.79],
      [s * 9.15, 1.14 + turn, -2.33, 0.66],
      [s * 8.49, 0.27 + turn, -2.19, 0.47],
      [s * 8.56, -0.61 + turn, -2.9, 0.32],
      [s * 9.15, -0.9 + turn, -3.4, 0.04],
    ]
    lock(curl, 0.84, [s * 0.79, 0.21, 0.48], 2)
    head.stroke(0x975432, curl.map(([x, y, z, w = 1], i) =>
      [x + s * (0.59 + 0.48 * sin(i)), y + 0.39, z - 0.31, i === 9 ? 0.03 : w]), 0.13, undefined, 1, 5)
    head.userData.tendrils.push([start, head.vertices.length / 3])
  }
  head.fabric = null
}

export function readingGlasses(head) {
  const gold = 0xd9a562
  head.fabric = [0.34, 0.45, 0.13]
  const start = head.vertices.length / 3
  for (const s of [-1, 1]) {
    const rim = (a, w) => [
      s * (3.16 + 2.55 * cos(a)),
      4.33 + 1.84 * sin(a) + 0.15 * cos(a),
      7.56 - 1.06 * cos(a) - 0.34 * sin(a),
      w,
    ]
    head.stroke(
      gold,
      Array.from({ length: 25 }, (_, i) => rim((i * PI) / 12, 1)),
      0.154,
    )
    head.stroke(0xffe1a1, [rim(0.54, 0.04), rim(0.94, 1), rim(1.57, 0.09)], 0.19)
    head.stroke(
      gold,
      [
        [s * 5.71, 4.48, 6.5],
        [s * 6.44, 5.03, 5.89],
        [s * 7.09, 6.26, 1.54],
        [s * 7, 5.62, -0.12],
      ],
      0.152,
    )
    head.oval(0xffda86, s * 5.71, 4.49, 6.54, 0.3, 0.22, 0.25, 0, 7)
  }
  head.stroke(
    gold,
    [
      [-0.95, 5.13, 8.33],
      [0, 5.69, 8.58],
      [0.95, 5.13, 8.33],
    ],
    0.18,
  )
  head.userData.glasses = [start, head.vertices.length / 3]
  head.fabric = null
}

// Fold the russet silk over the ribbed collar. The two tails follow the
// finished sweater so they stay above the pattern when Mira leans forward.
export function atlasTie(body) {
  const silk = 0x762315, shadow = 0x42131b
  const trim = (v) => Math.abs(v) > 0.97 ? shadow : Math.abs(v) > 0.8 ? 0xb65031 : silk
  const widths = [-1, -0.89, -0.72, -0.45, -0.22, 0, 0.26, 0.52, 0.76, 0.89, 1]
  body.fabric = [0.53, 0, 0.64]
  body.grid(widths.length, 40, (j, i, a) => {
    const v = widths[j], turn = cos(a)
    const fold = 0.21 * cos(5 * v + 2 * a) + 0.18 * sin(4 * a)
    const r = 8.37 - v * 0.27 + fold
    const y = 31.92 + 1.69 * v - 2.06 * turn + 0.7 * sin(2 * a)
    return body.vertex(trim(v), r * sin(a), y, 0.36 + r * turn, 0.86 + 0.34 * fold + 0.1 * v)
  }, true)

  for (const s of [-1, 1]) {
    // Fold back under the top of the loop, leaving a slim opening.
    body.grid(17, widths.length, (j, i) => {
      const t = j / 16, v = widths[i]
      const bow = sin(PI * t)
      const lift = sin(2 * PI * t)
      const x = s * (0.57 + (5.61 + 0.42 * s) * bow)
      const y = 29.19 + bow * (1.03 * s + v * 1.95 - 0.36) + 0.55 * lift + v
      const ripple = cos(5 * v + t * 2.7) * bow
      const z = body.chest(x, y) + 2.06 + 1.12 * lift + 0.49 * ripple - 0.25 * bow
      return body.vertex(trim(v), x, y, z, 0.75 + 0.37 * lift + 0.17 * ripple)
    }, false)

    body.grid(10, widths.length, (j, i) => {
      const t = j / 9, v = widths[i]
      const x = s * (0.32 + (3.09 + s * 0.84) * t + v * (0.58 + 1.39 * t) + sin(t * 5) * 0.31)
      const y = 29.6 - (10.08 - s * 1.71) * t + t ** 4 * (v * 1.52 - Math.abs(v) * 0.45)
      const pleat = cos(5.69 * v + s * t * 1.6)
      return body.vertex(trim(v), x, y, body.chest(x, y) + 0.95 + 1.05 * (1 - t) + 0.47 * pleat, 0.8 + 0.26 * pleat)
    }, false)
  }
  body.oval(shadow, 0, 29.22, 10.53, 1.79, 1.93, 1.5, -0.15)
  body.grid(widths.length, 18, (j, i, a) => {
    const v = widths[j], gather = 0.16 * cos(7 * v + a)
    const round = 1 - 0.48 * v ** 4
    return body.vertex(
      trim(v),
      (1.86 + gather) * round * sin(a) + 0.43 * v,
      29.41 + 2.03 * v,
      10.87 + (1.49 + gather) * round * cos(a),
      1 + gather,
    )
  }, true, true)
  body.fabric = null
}
