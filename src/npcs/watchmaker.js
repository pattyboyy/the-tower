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
}
