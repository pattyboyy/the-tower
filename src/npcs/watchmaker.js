const { sin, cos } = Math

// Keep the upper lip free. Each half of the moustache changes direction
// at the cheek, with a few finer hairs trailing beyond the dark ends.
export function whiskers(head, silver) {
  const light = 0xddd1b7
  const ash = 0x998571
  const roots = 0x635043
  const lock = (c, path, r) => head.stroke(c, path, r, [0, 0, 1], 0.67, 5)
  head.loft(
    ash,
    [
      [-3.15, 0.43, 0.37, 4.24, 0.58],
      [-2.74, 2.74, 1.57, 4.46, 0.67],
      [-1.98, 3.98, 2.24, 4.38, 0.84],
      [-0.79, 4.77, 2.68, 4.41, 0.96],
      [0.17, 4.89, 2.71, 4.38, 0.83],
      [0.95, 4.29, 2.31, 4.35, 0.63],
    ],
    27,
    (p, a, j) => {
      p[1] += (1 - cos(a)) * (0.83 + 0.13 * j)
      p[3] *= 0.86 + 0.17 * cos(13 * a + j * 0.25)
    },
  )
  for (const s of [-1, 1]) {
    // A fan under the lower lip, with uneven tips along the chin.
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.42) / 9
      const x = s * u
      const bend = sin(i * 7.91 + s * 1.4)
      const end = -3.47 + 2.12 * u * u + 0.34 * bend
      const z = 7.11 - 2.37 * u * u
      lock(i % 3 === 2 ? ash : silver, [
        [x * 5.12, 0.8 + u * u * 1.9, z - 0.83, 0.24],
        [x * 5.24, 0.05 + u * u * 1.53, z - 0.11, 0.94],
        [x * 4.78 + bend * 0.08, -1.19 + u * u * 1.28, z, 1.06],
        [x * 4.17, end + 0.67, z - 0.65, 0.64],
        [x * 3.72 + bend * 0.31, end, z - 1.26, 0.04],
      ], 0.49)
      if (i % 3 === 1) lock(light, [
        [x * 5.23, 0.33 + u * u, z + 0.04, 0.05],
        [x * 4.8, -1.09 + u * u * 1.29, z + 0.32],
        [x * 4.18 + bend * 0.17, end + 0.38, z - 0.46, 0.03],
      ], 0.11)
    }
    lock(roots, [
      [s * 0.11, 2.55, 7.26, 0.34],
      [s * 1.33, 2.38, 7.41],
      [s * 3.02, 1.85, 6.89, 1.13],
      [s * 4.23, 1.07, 6.03, 0.61],
      [s * 4.98, 1.18, 4.87, 0.09],
    ], 0.84)
    for (let i = 0; i < 7; i++) {
      const u = i / 6
      const curl = 0.25 * sin(i * 4.2 + s)
      lock([ash, silver, silver, light, ash, light, silver][i], [
        [s * (0.12 + 0.72 * u), 2.4 + 0.88 * u, 7.57, 0.22],
        [s * (1.16 + 0.81 * u), 1.89 + 0.97 * u, 7.93 - 0.28 * u],
        [s * (2.62 + 0.68 * u), 1.35 + 1.16 * u, 7.52 - 0.36 * u],
        [s * (3.97 + 0.47 * u), 0.76 + 1.29 * u + curl, 6.55, 0.7],
        [s * (4.8 + 0.53 * u + curl), 0.56 + 1.66 * u + 0.22 * s, 5.38 - u * 0.54, 0.04],
      ], i === 5 ? 0.16 : 0.32)
    }
  }
  // Include the beard in the existing speech, jaw and cheek deformation.
  // The loupe pivot and the hair at the ear are built after this boundary.
  head.userData.faceCount = head.vertices.length / 3
}

export function temples(head, silver) {
  head.oval(0x908371, 0, 5.87, -4.09, 7.06, 7.07, 4.54)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const u = i / 10
      const wisp = sin(i * 7.9 + s)
      const high = i > 7
      const shade = [silver, 0xa19583, 0xe2d7be, 0x897867][i % 4]
      head.stroke(
        shade,
        [
          [s * (5.64 - 1.72 * u), 7.78 + 4.13 * u, 2.06 - 1.5 * u, 0.25],
          [s * (6.63 - 1.54 * u), 7.38 + 4.28 * u, 0.85 - 0.8 * u],
          [s * (7.09 - 1.63 * u), 7.31 + 4.65 * u + 0.47 * wisp, -1.86 - u],
          [s * (6.89 - 1.23 * u + 0.46 * wisp), 6.87 + 4.38 * u, -4.62 - 0.74 * u, 0.92],
          [s * (high ? 5.86 + 0.78 * wisp : 5.1 - u), 5.52 + 5.93 * u + wisp, -7.26 - u, 0.04],
        ],
        high ? 0.28 : 0.58,
        [s, 0, 0.24],
        0.78,
        5,
      )
    }
  }
  // Turn the wave behind the ear. Leave the front clear of the spring.
  const start = head.vertices.length / 3
  head.fabric = [0.6, -0.55, 0.41]
  for (const s of [-1, 1]) {
    const loose = s > 0 ? 0.87 : 0.38
    for (let i = 0; i < 5; i++) {
      const u = i / 4
      const tip = sin(7.1 * i + s)
      const wave = [
        [s * (4.16 - 0.8 * u), 9.44 + 1.64 * u, 1.48, 0.06],
        [s * (5.96 - 0.61 * u), 9.58 + 1.63 * u, -0.16, 0.86],
        [s * (6.27 + 0.38 * loose - 0.46 * u), 9.24 + 1.87 * u, -1.78, 1.12],
        [s * (6.34 + 1.31 * loose - 0.22 * u), 8.49 + 1.77 * u, -3.14, 0.76],
        [s * (6.48 + loose * (2.39 + 0.32 * tip)), 8.53 + 1.92 * u, -4.43, 0.48],
        [s * (6.27 + loose * (2.71 + 0.54 * tip)), 8.88 + 1.97 * u + 0.74 * tip, -5.3, 0.04],
      ]
      head.stroke(i % 2 ? silver : 0x83705e, wave, 0.48, [s, 0.64, 0], 0.8, 6)
      if (i % 2 === 0) {
        const edge = wave.map(([x, y, z, k]) => [x + s * 0.29 * k, y + 0.23 * k, z, k])
        head.stroke(0xf2dfbd, edge, 0.1, [s, 0, 0], 1, 5)
      }
    }
  }
  head.userData.templeWaves = [start, head.vertices.length / 3]
  head.fabric = null
}

// Cream piping follows the notched collar in Tom's portrait. Sew the
// pocket and chain into the same surface so they move with his shoulders.
export function workCoat(body) {
  const brass = 0xf4bd62
  const edge = 0xeac894
  const shadow = 0x112725
  const at = (x, y, lift = 0.4) => [x, y, body.chest(x, y) + lift]
  const stitch = (c, path, radius, lift) => body.stroke(c, path.map(([x, y]) => at(x, y, lift)), radius)
  const panel = (c, rows, lift) => body.panel(c, rows.map(([y, a, b]) =>
    [0, 0.25, 0.5, 0.75, 1].map((u) => [...at(a + u * (b - a), y, lift + 0.28 * sin(Math.PI * u)), 0.84 + 0.16 * u]),
  ))

  // A rolled stand cups the nape and opens over the shirt. Bring the
  // bound edges down to the notch on either side of the lapels.
  const fold = (a, u) => {
    const f = cos(a)
    const radius = 5.36 + 1.26 * (1 - u) + 0.56 * sin(Math.PI * u)
    return [radius * sin(a), 30.9 + 4.67 * u - 1.47 * u * f, 0.44 + radius * f]
  }
  const edgeAt = (i, u) => fold((0.53 + (2 * Math.PI - 1.06) * i / 28), u)
  body.panel(0x2d6059, [1, 0.88, 0.62, 0.28, 0].map((u) =>
    Array.from({ length: 29 }, (_, i) => [...edgeAt(i, u), 0.71 + 0.26 * u])))
  body.stroke(edge, Array.from({ length: 29 }, (_, i) => edgeAt(i, 1)), 0.22)
  panel(0x112c2c, [[32.8, -4.2, 4.2], [28, -3.6, 3.6], [22, -0.5, 0.5]], 0.2)
  panel(0xbea980, [[33.6, -3.62, 3.62], [31, -3.61, 3.61], [28.7, -2.11, 2.11], [26.8, 0, 0.25]], 0.55)
  stitch(0x947953, [[-0.14, 31.4], [0, 29.2], [0, 27.3]], 0.15, 1.11)
  body.oval(0xefbb61, ...at(0, 28.86, 1.14), 0.47, 0.51, 0.31)
  for (const s of [-1, 1]) {
    panel(0xffe8b9, [[34.2, s * 1.08, s * 3.44], [32.8, 0, s * 3.62], [30.27, s * 1.88, s * 2.26]], 1.15)
    body.stroke(edge, [fold(s * 0.53, 1), fold(s * 0.53, 0.69), at(s * 3.27, 30.37, 1.39)], 0.22)
    const lapel = [
      [33.88, 2.89, 5.48], [32.5, 3.61, 6.56], [31, 3.1, 8], [29.4, 2.7, 10.4],
      [28.2, 2.4, 7.1], [27.2, 2.1, 8.36], [25.8, 1.6, 6.7],
      [23, 0.54, 3], [21.3, 0, 0.23],
    ]
    panel(0x39756e, lapel.map(([y, a, b]) => [y, s * a, s * b]), 0.76)
    const rim = lapel.map(([y, , b]) => [s * b, y])
    stitch(shadow, rim, 0.48, 0.42)
    stitch(edge, rim, 0.29, 0.96)
    stitch(0x609186, lapel.map(([y, a]) => [s * a, y]), 0.19, 0.89)
  }
  const opening = [[-0.7, 0], [-0.7, 6], [-0.7, 11], [-0.7, 16], [-0.6, 20], [0, 21.3]]
  stitch(shadow, opening, 0.47, 0.23)
  stitch(edge, opening, 0.19, 0.71)
  for (const y of [3, 8, 13, 18.4]) {
    body.oval(0x472e1c, ...at(0.6, y, 0.43), 0.93, 0.97, 0.46)
    body.oval(brass, ...at(0.6, y, 0.85), 0.67, 0.68, 0.23)
    body.oval(0x70502e, ...at(0.6, y, 1.04), 0.36, 0.36, 0.14)
  }

  // A slender probe and two screwdrivers with different swivel caps.
  const tools = [
    [5.96, 22.8, 0xc1c5bc, 0.22],
    [8.28, 24.79, brass, 0.5],
    [10.12, 25.47, 0xbd8d49, 0.4],
  ]
  for (const [x, y, c, radius] of tools) {
    const shaft = [[x - 0.62, 18.8], [x - 0.38, 21.2], [x, y]]
    stitch(0x251f1b, shaft, radius + 0.17, 0.63)
    stitch(c, shaft, radius * 0.55, 1.09)
    if (x > 9) {
      for (let j = 0; j < 4; j++)
        body.oval(brass, ...at(x - 0.36 + j * 0.05, 21.44 + 0.62 * j, 0.91), 0.54, 0.21, 0.46)
    }
    body.oval(c, ...at(x, y, 0.86), radius * 1.56, 0.39, radius)
  }
  panel(0x255954, [[19.5, 4.37, 11.53], [16, 4.31, 11.12], [13.2, 4.61, 10.54], [12.57, 7, 8]], 0.56)
  stitch(0x386d62, [[4.39, 19], [4.5, 13.5], [7.33, 12.56], [10.43, 13.3], [11.45, 19.6]], 0.18, 0.62)
  stitch(0x122d2c, [[4.4, 19.15], [7.8, 19.44], [11.4, 19.99]], 0.93, 0.84)
  stitch(edge, [[4.4, 19.2], [7.8, 19.51], [11.4, 20.08]], 0.53, 1.39)

  // The fob chain hangs from the third button into the opposite welt.
  stitch(shadow, [[-11, 11.9], [-8, 11.5], [-5, 11.25]], 0.68, 0.37)
  stitch(0x56857a, [[-11, 11.48], [-8, 11.1], [-5, 10.82]], 0.43, 0.82)
  const chain = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16
    const sag = t * (1 - t)
    return at(-9.24 + 9.84 * t, 11.82 + 1.18 * t - 15 * sag, 0.89 + 2.8 * sag)
  })
  body.stroke(0x825430, chain, 0.32)
  for (let i = 1; i < chain.length; i += 2) {
    const [x, y, z] = chain[i]
    body.oval(brass, x, y, z + 0.18, 0.49, 0.29, 0.26, Math.atan2(chain[i + 1][1] - chain[i - 1][1], 1.23))
  }
}
