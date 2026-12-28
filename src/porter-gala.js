// Arvid's Winter Gala suit. Coordinates share the greatcoat's spine and
// the lapel pin's mounting plane, so the player can keep any badge on.
const ivory = 0xfff4de, piping = 0xc3aa8c, linen = 0xfffffa
const satin = 0x1b2130, edge = 0x454557, jet = 0x100f19, gold = 0xe9b967
const front = [0, 0, 1]

export function dinnerJacket(body) {
  // Trouser seat inside the shorter skirt, visible between the quarters.
  body.loft(0x27343e, [[-12.3, 5.37, 4.68], [-11, 8, 5.62], [-6, 10.1, 6], [0, 9.9, 5.7]])
  const shell = body.vertices.length
  body.loft(ivory, [
    [-1, 12.36, 8.46, -0.22, 0.88], [1, 12.26, 8.51, -0.22], [4, 11.77, 8, -0.15, 0.98],
    [8, 11.42, 7.94, -0.14, 0.87], [10.6, 11.82, 8.15, 0, 0.96],
    [13, 11.51, 7.79, 0.1, 0.71], [16, 12.02, 8.09, 0.2, 0.96],
    [22, 13.46, 8.94, 0.5], [27.5, 15.3, 9.01, 0.49, 1.09],
    [31.5, 16.4, 8.25, 0.16, 1.05], [33.4, 15.12, 7.31, 0, 1.13],
    [36.6, 6.44, 5.08, 0.37, 0.8],
  ], 42, (v, a, i) => {
    const fold = Math.cos(9 * a - (i - 1) * 0.31) + 0.31 * Math.sin(14 * a + i - 1)
    v[2] += 0.18 * Math.cos(a) * fold
    v[3] *= (0.94 + 0.088 * fold) * (1 - 0.44 * Math.sin(a) ** 8)
  })
  body.loft(0x995339, [[34, 4.88, 4.65, 2], [39, 4, 4.2, 2.38], [45, 4.13, 4.4, 2.6]])
  body.loft(satin, [[34, 7.85, 6.68, 0, 0.6], [35, 7.66, 6.71], [36.6, 6.93, 6.07, 0.2], [38.12, 6.03, 5.69, 0.65, 1.4]])
  body.loft(linen, [[33, 5.6, 5.52, 2.6, 0.66], [36, 5.8, 5.42, 2.6], [39, 5.1, 5.1, 2.5]])
  // Pleated shirt front and studs.
  body.panel(linen, [
    [[-1, 10, 8.58], [0, 10, 8.9], [1, 10, 8.58]],
    [[-5.4, 25, 9.88], [0, 25, 10.46], [5.4, 25, 9.88]],
    [[-6.5, 34, 7.53], [0, 36, 9.4], [6.5, 34, 7.53]],
  ])
  body.stroke(0xe2d4ba, [[0, 12, 9.1], [0, 25, 10.5], [0, 33, 9.69]], 0.56, front, 0.32)
  for (const [y, z] of [[17, 9.78], [22, 10.34], [27, 10.42]]) {
    body.oval(jet, 0, y, z, 0.52, 0.52, 0.35, 0, 8)
    body.oval(gold, -0.07, y + 0.1, z + 0.26, 0.23, 0.23, 0.13, 0, 6)
  }
  body.stroke(piping, [[0, 0, 8.6], [0, 5, 8.19], [0, 11, 8.56]], 0.14)
  for (const y of [4.1, 10.4]) {
    body.oval(jet, 0, y, 8.46, 1.07, 1.06, 0.5)
    body.oval(edge, 0, y + 0.14, 8.78, 0.81, 0.75, 0.26)
  }
  for (const s of [-1, 1]) {
    const mirror = (row) => row.map(([x, ...rest]) => [s * x, ...rest])
    const face = (color, rows) => body.panel(color, rows.map(mirror))
    // Roll the facing up to the peaked notch, then turn it over the shoulder.
    face(satin, [
      [[0, 10.6, 8.99], [0.3, 10.5, 9.1], [0.61, 10.6, 9]],
      [[1.7, 18, 9.86], [3.5, 18, 10.1, 1.32], [5.8, 18, 8.92, 0.72]],
      [[3.6, 26, 10.39], [6.77, 26, 10.59, 1.49], [10.1, 26, 8.49]],
      [[4.42, 30.2, 10.12], [8.34, 29.6, 10.39, 1.24], [13.65, 32.5, 6.5, 0.84]],
    ])
    face(satin, [
      [[4, 29.4, 10.18], [7.09, 29, 10.72], [10.34, 29.2, 9.32]],
      [[4.8, 34, 8.89], [7.36, 33, 9.84, 1.64], [11.73, 31, 7.75]],
      [[5.2, 37.8, 4.6], [6.39, 36.7, 5.47], [8.13, 35.78, 4.4]],
      [[5, 38.3, 0.1], [6.34, 37, -1], [7.12, 35.74, -2.2]],
    ])
    body.stroke(edge, mirror([[0, 10.5, 9.18, 0.2], [1.78, 18, 9.99], [3.65, 26, 10.47], [4.7, 32.4, 9.85]]), 0.19)
    body.stroke(edge, mirror([[7.2, 29.08, 10.74, 0.26], [10.31, 29.34, 9.47], [13.54, 32.4, 6.55, 0.19]]), 0.21)
    face(linen, [
      [[2.73, 29.9, 10.57], [3.51, 29.25, 10.3]],
      [[0, 35.21, 10.33], [5.34, 35.03, 8.94]],
      [[0, 37.05, 8.02], [4.9, 37.6, 6.39]],
    ])
    body.stroke(0xd6c8b6, mirror([[0.08, 36.66, 8.78], [2.83, 35.25, 9.81], [4.2, 33.09, 9.4, 0.22]]), 0.26)
    body.stroke(0xbaa890, mirror([[0.14, 35, 10.29, 0.22], [1.71, 32, 10.65], [3.51, 29.24, 10.43, 0.4]]), 0.15)
    // Two pinched loops, each with a turned edge and central pleat.
    face(jet, [
      [[0.6, 33.32, 10.59], [2.53, 32.5, 11.02], [4.68, 31.88, 10.32]],
      [[0.6, 34.12, 10.89], [2.6, 33.6, 11.52], [4.81, 33.32, 10.71]],
      [[0.6, 34.43, 10.79], [2.9, 34.32, 11], [4.94, 34.6, 10.47]],
      [[0.6, 34.8, 11.1], [2.6, 35.24, 11.42], [4.72, 36.51, 10.83]],
      [[0.6, 35.24, 10.75], [2.5, 36.03, 11.05], [4.55, 36.87, 10.16]],
    ])
    body.stroke(edge, mirror([[1, 34.45, 11.23, 0.25], [2.8, 35.39, 11.54], [4.68, 36.62, 10.89, 0.14]]), 0.24)
    // Slant welt pockets.
    const welt = mirror([[4.32, 3.64, 7.96], [8.1, 4.02, 6.24], [10.82, 4.56, 3.6]])
    body.stroke(piping, welt, 0.87, front, 0.43)
    body.stroke(ivory, welt.map(([x, y, z]) => [x,y + 0.32,z + 0.12]), 0.65, front, 0.51)
  }
  body.oval(satin, 0, 34.22, 11.24, 1.35, 1.66, 0.87)
  body.stroke(edge, [[-0.71, 35.12, 11.8], [0, 35.44, 11.98], [0.76, 35.12, 11.76]], 0.13)
  // Trace the back of the actual loft, including the folds. The short
  // half belt spans ten panels at the waist between the two pearl buttons.
  const at = (row, column, lift = 0.14) => {
    const i = shell + 3 * (42 * row + 21 + column)
    const v = body.vertices
    return [v[i], v[i + 1], v[i + 2] - lift]
  }
  const facing = [
    [1, 0.34, 0.59], [1, 0.47, 1.23], [1, 0.61, 0.95],
    [2, 0.29, 0.96], [2, 0.4, 1.18], [2, 0.48, 0.64],
  ]
  body.grid(facing.length, 11, (r, i) => {
    const [row, t, light] = facing[r]
    const a = at(row, i - 5, 0.34), b = at(row + 1, i - 5, 0.34)
    return body.vertex(r === 0 || r === 5 ? piping : ivory,
      a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, light)
  }, false)
  const back = [0, 0, -1]
  body.stroke(piping, Array.from({ length: 9 }, (_, i) => at(i + 2, 0)), 0.15, back, 0.64, 5)
  for (const s of [-1, 1]) {
    // Taper the darts into the shoulder seams.
    const dart = Array.from({ length: 8 }, (_, i) => [...at(i + 2, 4 * s), 1.2 - i * 0.14])
    body.stroke(0xc6b49b, dart, 0.18, back, 0.65, 5)
    const [x, y, z] = at(2, s * 4, 0.47)
    body.oval(0x594432, x, y, z, 1.04, 1.1, 0.46)
    body.oval(0xe5d0ac, x, y + 0.1, z - 0.3, 0.87, 0.91, 0.35)
    body.oval(linen, x - 0.19, y + 0.38, z - 0.56, 0.29, 0.22, 0.12, 0, 6)
  }
}

// Short rounded quarters. Reuse the thigh and stair deformation of the
// greatcoat with a shallower vent and a turned-under edge.
export function dinnerPanel(part, s) {
  const rows = [
    [-15.7, 13.42, 10.22, 0.46], [-15.19, 13.59, 10.43, 0.92],
    [-14.68, 13.58, 10.41, 1.09], [-10, 13.54, 10.28, 0.99],
    [-6, 13.28, 9.91, 0.91], [-2, 12.76, 9.14, 1],
    [1, 12.26, 8.51, 1],
  ]
  part.grid(rows.length, 22, (r, i) => {
    const [y, w, d, shade] = rows[r]
    const drop = Math.max(0, -y / 15.7)
    const edge = Math.max(0, 1 - i / 4)
    const angle = Math.PI * i / 21 + 0.3 * edge * drop ** 2
    const fold = Math.cos(9 * angle) + 0.31 * Math.sin(14 * s * angle)
    const crease = 0.18 * fold * (1 - drop) + 0.26 * drop * Math.sin(8 * angle + s * drop)
    return part.vertex(
      i === 0 || r === 0 ? piping : ivory,
      s * (w * Math.sin(angle) - 0.42 * drop),
      y + 3.7 * edge ** 2 * drop ** 3,
      (d + crease) * Math.cos(angle) - 0.22 - 0.41 * drop + 0.14 * s * drop,
      shade * (0.94 + 0.088 * fold) * (1 - 0.44 * Math.sin(angle) ** 8 * (1 - drop)),
    )
  }, false)
}
