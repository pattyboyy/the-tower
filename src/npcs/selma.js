// Selma's hair is set in broad, alternating finger waves. Keep the ridges
// in the head mesh so the loose ends follow her glance and answering nod.
export function fingerWaves(head, hair) {
  const amber = 0xd68138
  const deep = 0x692e20
  const light = 0xf0a359
  const lock = (path, width, axis, colour = hair) => {
    head.stroke(colour, path, width, axis, 0.78, 11)
    const ridge = path.map(([x, y, z, r = 1], i) => {
      const d = width * r * 0.775
      return [x + d * axis[0], y + d * axis[1], z + d * axis[2], r * (i === 0 ? 0.15 : 1)]
    })
    head.stroke(colour === deep ? hair : amber, ridge, 0.102 * width, axis, 0.58, 5)
  }
  head.oval(deep, 0, 10, -0.76, 7.57, 6.6, 8.05, 0, 24)
  head.oval(deep, 0, 6, -4.35, 7.33, 6.32, 5.41, 0, 20)
  // Part just off centre. The first ridge rolls forward onto the brow.
  lock(
    [
      [3.54, 14.2, 4.21, 0.23],
      [0.8, 15.3, 4.79],
      [-3.16, 13.94, 6.17],
      [-1.98, 11.36, 7.68],
      [-0.49, 10.24, 7.97, 0.66],
      [-0.15, 9.2, 7.49, 0.38],
      [-1.28, 8.67, 7.33, 0.045],
    ],
    1.68,
    [0, 0.41, 0.91],
  )
  lock(
    [
      [2.8, 14.73, 4.9, 0.15],
      [-2, 15.67, 3.5],
      [-5.79, 13.51, 4.29],
      [-4.05, 11.4, 6.73],
      [-3.98, 9.62, 6.93, 0.78],
      [-6.26, 8.45, 4.69, 0.25],
    ],
    1.89,
    [-0.42, 0.31, 0.84],
  )
  lock(
    [
      [2.87, 14.08, 4.45, 0.1],
      [4.77, 13.42, 5.11],
      [6.35, 11.41, 4.19],
      [6.02, 9.62, 4.46, 0.77],
      [5.05, 8.69, 5.14, 0.09],
    ],
    1.48,
    [0.48, 0.44, 0.75],
  )
  lock(
    [
      [3.83, 14.53, 3.93, 0.12],
      [2.53, 14.14, 5.76, 0.94],
      [0.5, 13.42, 7.18, 1.14],
      [1.94, 11.64, 7.54],
      [4.05, 10.94, 6.49, 0.82],
      [4.18, 9.41, 6.55, 0.63],
      [3.09, 8.78, 6.76, 0.13],
    ],
    1.76,
    [0.15, 0.24, 0.96],
  )
  lock(
    [
      [1.11, 11.93, 6.6, 0.06],
      [1.04, 10.75, 7.38, 0.78],
      [2.92, 9.99, 7.16],
      [2.67, 9.02, 7.33, 0.43],
      [1.39, 9.35, 7.54, 0.1],
    ],
    0.91,
    [0.15, 0.1, 0.98],
    deep,
  )
  // Copper comb marks catch the warm light only on the crests.
  head.stroke(
    light,
    [
      [-5.91, 14.07, 5.52, 0.15],
      [-5.34, 12.4, 6.85],
      [-4.81, 11.12, 7.94, 0.1],
    ],
    0.13,
  )
  for (const s of [-1, 1]) {
    const axis = [s * 0.97, 0.14, 0.19]
    const roll = (path, w, colour) =>
      lock(
        path.map(([x, y, z, r]) => [s * x, y, z, r]),
        w,
        axis,
        colour,
      )
    roll(
      [
        [4.5, 14.2, 1.7, 0.2],
        [6.85, 12.15, 0.7],
        [7.12, 10.96, 3.5],
        [6.65, 8.7, 4.71, 0.87],
        [7.51, 7.62, 2.52, 0.72],
        [7.34, 6.08, 2.09, 0.08],
      ],
      2.08,
    )
    roll(
      [
        [4, 12.51, -4, 0.2],
        [6.36, 10.7, -3.33],
        [7.92, 9.34, -0.45],
        [7.88, 7.53, -0.68],
        [7.63, 5.58, -3.38, 0.94],
        [8.04, 3.92, -3.64, 0.58],
        [7.64, 3.46, -2.13, 0.05],
      ],
      2.26,
    )
    roll(
      [
        [5.81, 8.74, -5.1, 0.18],
        [7.14, 6.62, -5.23],
        [6.82, 4.03, -6.43],
        [7.06, 2.23, -4.9],
        [7.88, 1.19, -3.28, 0.63],
        [7.44, 0.33, -3.93, 0.11],
      ],
      2.01,
      deep,
    )
    roll(
      [
        [7.14, 8.56, 3.5, 0.1],
        [7.97, 6.66, 2.67],
        [7.78, 5.38, 3.81, 0.79],
        [6.94, 5, 4.03, 0.13],
      ],
      0.71,
    )
  }
  lock(
    [
      [-3, 15.7, 2, 0.09],
      [-6.26, 14, 1.8, 0.77],
      [-7.2, 12.6, -1.1],
      [-7, 11.7, -4.5],
      [-7.45, 9.41, -5.4, 0.93],
      [-8.05, 8.14, -3.28, 0.62],
      [-8.72, 8.46, -2.44, 0.07],
    ],
    1.54,
    [-0.88, 0.41, -0.19],
  )
  for (let j = -2; j <= 2; j++) {
    const x = j * 2.81
    const drop = 0.111 * x * x
    lock(
      [
        [x * 0.55, 15.51 - drop * 0.4, 3, 0.2],
        [x * 0.87 + 0.38, 16.28 - drop * 0.51, -0.72 - 0.28 * j],
        [x - 0.72, 14.1 - drop, -4.36 + 0.16 * j],
        [x + 0.69, 10.17 - drop * 0.6, -8.31 + 0.39 * drop],
        [x - 0.48, 6.64 - drop * 0.48, -8.92],
        [x + 0.82, 3.35, -8.55, 0.83],
        [x - 0.22, 0.7, -6, 0.22],
      ],
      1.83,
      [0, 0.55, -0.83],
    )
  }
}

// Thread the pearls against the fitted blouse. The short ends disappear
// into the shoulder seams instead of stopping above the flower.
export function necklace(body, ivory, gold) {
  const strand = []
  for (let i = 0; i <= 20; i++) {
    const a = (Math.PI * i) / 20
    const x = 7.05 * Math.cos(a)
    const y = 31.3 - 7.1 * Math.sin(a)
    const z = body.chest(x, y) + 0.27
    const r = 0.35 + 0.22 * Math.sin(a)
    strand.push([x, y, z])
    body.oval(ivory, x, y, z, r, r, r, 0, 9)
  }
  body.stroke(gold, strand, 0.145)
  const [x, y, z] = strand[10]
  body.stroke(gold, [[x, y, z], [x, y - 0.51, z + 0.58]], 0.22)
  emerald(body, (u, v, d) => [x + 0.96 * u, y - 2.06 + v * 0.9, z + 0.89 + d], gold, ivory)
}

// Pear-cut stones set in an open gold rim. Separate faces keep the bright
// facets sharp as the existing earring motion carries them past the light.
function emerald(mesh, at, gold, ivory) {
  const cut = [
    [0, 1.78], [0.57, 0.89], [1.14, -0.25], [1.17, -1.02], [0.76, -1.59],
    [0, -1.85], [-0.76, -1.59], [-1.17, -1.02], [-1.14, -0.25], [-0.57, 0.89],
  ]
  const gem = [0x55c49e, 0x0d705b, 0x083636, 0x138a65, 0x47ac82, 0x9ae6c2, 0x087858, 0x08493c, 0x25926b, 0x096349]
  const ring = cut.map(([u, v]) => at(u, v, 0))
  const table = cut.map(([u, v]) => at(0.62 * u, 0.64 * v - 0.13, 0.4))
  // Close the back of the setting. The far earring turns edge-on when
  // Selma looks across the table.
  const back = mesh.vertex(0x086954, ...at(0, -0.36, -0.62))
  const seat = ring.map((p) => mesh.vertex(0x105144, ...p))
  const centre = mesh.vertex(0x086450, ...at(0, -0.46, 0.42))
  const crown = table.map((p) => mesh.vertex(0x086450, ...p))
  for (let i = 0; i < cut.length; i++) {
    const next = (i + 1) % cut.length
    mesh.panel(gem[i], [[ring[i], ring[next]], [table[i], table[next]]])
    mesh.triangles.push(crown[i], crown[next], centre, seat[next], seat[i], back)
  }
  mesh.stroke(gold, [...ring, ring[0]], 0.17, undefined, 1, 5)
  for (const i of [0, 3, 5, 7]) mesh.oval(ivory, ...ring[i], 0.23, 0.23, 0.23, 0, 6)
  mesh.oval(ivory, ...at(-0.59, 0.27, 0.39), 0.22, 0.32, 0.22, 0, 6)
}

export function earDrop(head, side, gold, ivory) {
  const x = side * 7.48
  head.oval(gold, x, 2.38, 1.64, 0.87, 0.83, 0.78, 0, 9)
  head.oval(ivory, x + side * 0.39, 2.46, 1.96, 0.61, 0.62, 0.56, 0, 9)
  head.stroke(gold, [[x, 2, 1.64], [side * 7.95, 1.34, 1.85], [side * 8.06, 0.63, 2]], 0.17)
  head.oval(ivory, side * 7.95, 1.35, 1.85, 0.38, 0.38, 0.38, 0, 6)
  // Cant each setting towards the cheek so the stone reads in profile
  // and when she turns away from the bandstand.
  emerald(head, (u, v, d) => [
    side * (8.06 + 0.78 * u + 0.63 * d), v - 1.13, 2 - 0.63 * u + 0.78 * d,
  ], gold, ivory)
}

// The pear cut repeats the necklace on the wrist that marks the beat.
export function bracelet(arm, gold, ivory) {
  arm.loft(0x154f45, [
    [-16.95, 2.31, 2.65, 0, 0.54],
    [-16.8, 2.52, 2.88],
    [-13.17, 2.81, 3.17],
    [-13, 2.53, 2.97, 0, 0.73],
  ], 24)
  for (const [y, r] of [[-16.71, 2.59], [-13.3, 2.88]]) {
    arm.loft(gold, [
      [y - 0.28, r - 0.11, r + 0.25, 0, 0.57],
      [y - 0.12, r, r + 0.36],
      [y + 0.15, r, r + 0.36, 0, 1.36],
      [y + 0.27, r - 0.11, r + 0.25],
    ], 24)
  }
  for (let i = 2; i <= 14; i++) {
    const a = i * Math.PI / 8 - 0.65
    arm.oval(i % 2 ? gold : ivory, 2.69 * Math.sin(a), -15, 2.98 * Math.cos(a), 0.5, 0.51, 0.5, 0, 7)
  }
  emerald(arm, (u, v, d) => {
    const r = 3.04 + d + 0.08 * v
    return [0.8 * u - 0.6 * r, -15 + v, 0.6 * u + 0.8 * r]
  }, gold, ivory)
}
