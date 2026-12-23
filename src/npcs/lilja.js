const { sin, cos, PI } = Math

// Keep the whiskers on the cheeks during speech. The new hair starts
// beyond the face morphs, while the short hair on the nape stays fixed.
export function managerFace(head, front, section, silver) {
  const line = (c, path, width, relief = 0.035) =>
    head.stroke(c, path.map(([x, y, w]) => [x, y, front(x, y) + relief, w]), width, [0, 0, 1], 0.84, 5)
  for (const s of [-1, 1]) {
    line(0x975944, [[0.36 * s, 8.2, 0.1], [0.47 * s, 8.97], [0.86 * s, 9.72, 0.04]], 0.09)
    line(0x965446, [[1.72 * s, 5.53, 0.1], [2.93 * s, 5.08], [4.18 * s, 5.32], [5.08 * s, 5.94, 0.06]], 0.078)
    line(0xa9634e, [[1.48 * s, 3.68, 0.05], [2.33 * s, 3.29], [3.46 * s, 2.07], [3.63 * s, 0.77, 0.07]], 0.092)
    line(0xd4bfa2, [[1.26 * s, 7.91, 0.13], [2.63 * s, 8.35], [4.59 * s, 8.57, 0.08]], 0.16, 0.46)
  }
  for (const y of [9.65, 10.5]) {
    line(0xae745e, [
      [-4, y + 0.39, 0.03], [-2.2, y + 0.12], [-0.7, y], [0.5, y + 0.14],
      [1.9, y + 0.1], [3.9, y + 0.45, 0.05],
    ], 0.072)
  }
  head.fabric = [0.57, 0, 0.58]
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const u = i / 7
      const tip = 3.07 + u * 1.08
      line([0x493d35, 0x8a7866, silver, 0x86786c, 0xd5caba, 0x8e8176, silver, 0x71685f][i], [
        [s * (0.08 + 0.76 * u), 2.61 + 0.35 * u, 0.34],
        [s * (0.76 + 0.97 * u), 2.23 + 0.66 * u],
        [s * (1.91 + 1.12 * u), 2.08 + 0.48 * u],
        [s * (tip - 0.34), 1.38 + 0.6 * u, 0.82],
        [s * tip, 0.81 + 0.45 * u + 0.19 * sin(i * 3.6 + s), 0.08],
      ], i === 4 ? 0.17 : 0.385, 0.41 + 0.31 * sin(PI * u))
    }
  }
  head.userData.faceCount = head.vertices.length / 3

  // Follow the skull sections up from a high, uneven hairline. The part
  // is off centre, with short swept sides and one wave falling forward.
  function comb(a, t, lift = 0) {
    const side = sin(a)
    const front = Math.max(0, cos(a))
    const hairline = 7.6 + 4.44 * front + 1.69 * sin(2 * a) ** 2 * front + 0.33 * sin(5 * a)
    const y = hairline + (14.7 - hairline) * sin(1.56 * t)
    const [, w, d, z] = section(y)
    const angle = a + 1.12 * t + 0.3 * t * side
    const rise = 0.4 + 0.48 * sin(PI * t) + lift + 0.08 * cos(17 * a + 3 * t)
    return [
      (w + rise * (1 - t)) * sin(angle) + 1.19 * t * t,
      y + rise * t,
      z + (d + rise * (1 - t)) * cos(angle) - 0.54 * t,
    ]
  }
  head.grid(14, 58, (j, i, a) => head.vertex(0x938879, ...comb(a, j / 13), 0.72 + j * 0.022), true, true)
  for (let i = 0; i < 38; i++) {
    const a = i * PI / 19
    const path = [0.99, 0.76, 0.47, 0.22, 0].map((t, j) => {
      const v = comb(a + 0.06 * sin(i * 2.37 + t * 3), t, 0.14)
      if (!t) v[1] -= 0.4 * (1 + sin(3.61 * i))
      return [...v, [0.08, 0.94, 1, 0.86, 0.06][j]]
    })
    head.stroke([silver, 0x948a7e, 0xbeb6ab, 0xa29788][i % 4], path, 0.64, [sin(a), 0.39, cos(a)], 0.52, 5)
  }
  // Fine ends lifting from the part, swept in the same direction as
  // the crown. Only a few strands fall free over the high temple.
  for (let i = 0; i < 9; i++) {
    const a = -0.44 - i * 0.083
    const wisp = sin(i * 4.83)
    const path = [0.86, 0.63, 0.38, 0.19, 0].map((t, j) => {
      const v = comb(a + 0.07 * wisp * (1 - t), t, 0.33 + wisp * 0.14)
      if (j === 4) {
        v[0] -= 0.56 + 0.17 * wisp
        v[1] -= 1.55 + wisp
        v[2] += 0.73
      }
      return [...v, [0.08, 0.91, 1, 0.62, 0.03][j]]
    })
    head.stroke([0xd8cdbd, 0x918372, silver][i % 3], path, 0.21 + 0.1 * wisp, [0, 0.7, 1], 0.77, 5)
  }
  head.fabric = null
}

// The folded edge rests under his thumb. The free half
// bows out, with a second crease where it was folded across the columns.
export function paperDepth(x, y) {
  return 0.24 + 0.11 * Math.abs(x) + 0.018 * x * y - 0.05 * Math.abs(y) + 0.14 * sin(0.49 * x)
}

export function newspaper(page) {
  const sheet = (color, x, y, w, h, z, cols = 2, rows = 2) => {
    page.panel(color, Array.from({ length: rows }, (_, i) => {
      const v = y + h * i / (rows - 1)
      return Array.from({ length: cols }, (_, j) => {
        const u = x + w * j / (cols - 1)
        return [u, v, paperDepth(u, v) + z, 0.92 + 0.06 * cos(u + v * 0.1)]
      })
    }))
  }
  sheet(0x956d47, -6.79, -8.53, 13.54, 17.12, -0.43, 13, 9)
  sheet(0xe3ce9b, -6.54, -8.37, 13.57, 16.65, -0.22, 13, 9)
  sheet(0xd8be8e, -6.7, -8.28, 13.32, 16.77, 0, 13, 9)
  for (const x of [-6.7, 0]) {
    page.stroke(0xab895a, [-8.24, -4, 0, 4, 8.48].map(y => [x, y, paperDepth(x, y)]), x ? 0.17 : 0.068)
  }
  sheet(0x59473c, -5.92, 5.15, 11.86, 0.21, 0.07, 11)
  for (let i = 0; i < 12; i++) {
    const x = -5.8 + i * 0.98
    sheet(0x4e3d30, x, 5.69, 0.68 + 0.14 * sin(2 * i), 1.53 + 0.31 * cos(i * 2), 0.09)
  }
  sheet(0x846750, -5.8, 1.3, 5.43, 3.14, 0.09, 5)
  for (let i = 0; i < 6; i++) sheet(0x524234, -5.61 + 0.86 * i, 1.34, 0.69, i === 3 ? 2.65 : 1 + 0.58 * sin(i * 2), 0.16)
  for (const x of [-5.79, 0.45]) {
    for (let i = x < 0 ? 5 : 0; i < 16; i++) {
      const w = i % 5 === 4 ? 3.55 : 5.03 + 0.29 * sin(i * 5.2)
      sheet(i % 5 ? 0x83694e : 0x5f4a3a, x, 4.03 - i * 0.74, w, i % 5 ? 0.22 : 0.4, 0.1, 5)
    }
  }
}
