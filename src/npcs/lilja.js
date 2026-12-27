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
    const hairline = 7.6 + 5.93 * front + 1.18 * sin(2 * a) ** 2 * front + 0.21 * sin(5 * a)
    const y = hairline + (14.7 - hairline) * sin(1.56 * t)
    const [, w, d, z] = section(y)
    const angle = a + 1.12 * t + 0.3 * t * side
    const rise = 0.22 + 0.31 * sin(PI * t) + lift + 0.08 * cos(17 * a + 3 * t)
    return [
      (w + rise * (1 - t)) * sin(angle) + 1.19 * t * t,
      y + rise * t,
      z + (d + rise * (1 - t)) * cos(angle) - 0.54 * t,
    ]
  }
  head.grid(14, 58, (j, i, a) => head.vertex(0x897d71, ...comb(a, j / 13), 0.72 + j * 0.022), true, true)
  for (let i = 0; i < 38; i++) {
    const a = i * PI / 19
    if (cos(a) > 0.13) continue
    const path = [0.99, 0.76, 0.47, 0.22, 0].map((t, j) => {
      const v = comb(a + 0.06 * sin(i * 2.37 + t * 3), t, 0.14)
      if (!t) v[1] -= 0.4 * (1 + sin(3.61 * i))
      return [...v, [0.08, 0.94, 1, 0.86, 0.06][j]]
    })
    head.stroke([silver, 0x948a7e, 0xbeb6ab, 0xa29788][i % 4], path, 0.49, [sin(a), 0.39, cos(a)], 0.52, 5)
  }
  // Swept from a high part on his left. Keep the tips clear of the raised brows.
  const colours = [0x756453, 0xb5a796, 0xd6cdbd, silver, 0x8f8174]
  for (let i = 0; i < 11; i++) {
    const u = i / 10
    const curl = sin(2.4 * i)
    const path = [
      [2.42 + 0.3 * curl, 14.6 - 0.45 * u, -0.65 + 3.82 * u, 0.19],
      [1.28 - 0.76 * u, 15.76 - 1.04 * u + 0.29 * curl, 1.36 + 3.5 * u],
      [-1.94 - 0.84 * u, 15.39 - 2.2 * u + 0.47 * curl, 2.22 + 3.79 * u],
      [-4.23 + 0.7 * u, 14.03 - 2.56 * u - 0.39 * curl, 2.84 + 3.37 * u, 0.79],
      [-5.81 + 1.63 * u, 12.11 - 1.57 * u + 0.29 * curl, 3.3 + 2.98 * u, 0.4],
      [-6.27 + 1.21 * u - 0.29 * curl, 10.52 + 0.47 * curl, 3.1 + 2.51 * u, 0.03],
    ]
    head.stroke(colours[i % 5], path, 0.36 + 0.135 * curl, [0, 0.44, 1], 0.59, 6)
  }
  // Comb back over each ear in a wave following the curve of the temple.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const u = i / 8
      const path = [
        [s * 2.25, 14.85 - 0.95 * u, -1.47 + 4.88 * u, 0.15],
        [s * 4.43, 14.64 - 2.56 * u, -1.26 + 5.73 * u],
        [s * 6.28, 12.78 - 3.33 * u, -1.64 + 5.35 * u],
        [s * 6.88, 10.54 - 2.31 * u, -1.37 + 2.19 * u, 0.9],
        [s * 6.42, 9.36 - 1.2 * u, -3.85 + 1.3 * u, 0.52],
        [s * 5.73, 8.64 - 0.47 * u, -4.78 + 0.65 * u, 0.05],
      ]
      head.stroke(colours[(i + 3) % 5], path, 0.5, [s, 0.35, 0], 0.55, 5)
    }
  }
  // Break the edge of the part with fine hairs brushing back towards the ear.
  for (let i = 0; i < 9; i++) {
    const u = i / 8
    const drift = 0.23 * sin(2.51 * i)
    head.stroke(colours[(i + 1) % 5], [
      [1.73 + drift, 14.93 - 0.79 * u, -0.93 + 4.94 * u, 0.09],
      [2.9, 15.25 - 1.34 * u + drift, -0.68 + 5.18 * u],
      [4.53, 14.29 - 2.15 * u + drift, -0.59 + 5.34 * u],
      [6.31, 12.17 - 2.51 * u, -0.46 + 4.1 * u, 0.56],
      [6.82, 11.2 - 2.63 * u, -1.7 + 3.14 * u, 0.08],
    ], 0.26 + 0.4 * drift, [1, 0.42, 0.32], 0.6, 5)
  }
  for (let i = 0; i < 5; i++) {
    const curl = sin(3.72 * i)
    head.stroke(i % 2 ? 0xa09586 : 0xe4dbcc, [
      [2.22, 14.5, 3.05, 0.1], [-0.31, 14.77, 5.32 + 0.26 * curl],
      [-2.52, 13.18 + 0.6 * curl, 6.35], [-3.56, 11.23 + 0.68 * curl, 6.73, 0.69],
      [-4.9 - 0.39 * curl, 10.4 + 0.52 * curl, 5.84, 0.43],
      [-5.96, 10.62 + curl, 5.32, 0.04],
    ], 0.16, [0, 0, 1], 0.67, 5)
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
  // Three nested leaves. The two below slip out on the open side.
  sheet(0x977956, -6.73, -8.65, 15.97, 18.86, -0.51, 17, 13)
  const inside = page.vertices.length / 3
  sheet(0xeee1bf, -6.56, -8.38, 15.28, 18.95, -0.26, 17, 13)
  const front = page.vertices.length / 3
  sheet(0xe0cdab, -6.7, -8.28, 14.91, 18.38, 0, 17, 13)
  for (const x of [-6.7, 0]) {
    const path = [-8.24, -4, 0, 4, 7, 10].map((y) => [x, y, paperDepth(x, y)])
    page.stroke(x ? 0xb39976 : 0xf5e6c8, path, x ? 0.16 : 0.064)
  }

  // Suggest an old masthead with broken strokes, a narrow rule and the
  // silhouette of the tower in coarse ink. Leave the text to the dialogue.
  const ink = 0x423633
  const rule = (x, y, w, h, tone = ink) =>
    sheet(tone, x, y, w, h, 0.12, Math.max(2, Math.ceil(w) + 1))
  rule(-6.14, 7.06, 13.7, 0.16)
  rule(-6.14, 6.72, 13.7, 0.09)
  for (let i = 0; i < 12; i++) {
    const x = -5.76 + i * 1.05 + (i >= 5 ? 0.54 : 0)
    const high = i === 0 || i === 5
    const h = high ? 1.86 : 1.19 + 0.18 * cos(2.32 * i)
    rule(x, 7.57, high ? 0.39 : 0.29, h)
    rule(x + 0.58, 7.54, 0.23, h - 0.21)
    rule(x - 0.08, 7.5 + h, 0.84, 0.26)
    if (i % 3) rule(x + 0.12, 7.49, 0.69, 0.24)
  }
  sheet(0x9c8b77, -6.08, 1.31, 5.61, 4.76, 0.09, 7, 5)
  for (let i = 0; i < 7; i++) {
    const h = [1.2, 1.83, 2.56, 3.95, 2.57, 1.53, 1.17][i]
    sheet(ink, -6.04 + 0.78 * i, 1.36, 0.79, h, 0.16, 2, 4)
    for (let j = 0; j < h - 0.7; j++) {
      sheet(0xe5c083, -5.8 + 0.78 * i, 1.86 + j * 0.9, 0.19, 0.35, 0.2)
    }
  }
  rule(0.6, 5.21, 6.93, 0.75)
  rule(0.6, 4.3, 5.52, 0.62)
  for (const x of [-5.98, 0.61, 4.33]) {
    const w = x < 0 ? 5.49 : 3.15
    for (let i = x < 0 ? 4 : 0; i < 16; i++) {
      const length = w * (i % 5 === 4 ? 0.68 : 0.95 + 0.05 * sin(i * 5.2 + x))
      rule(x, 3.42 - i * 0.71, length, i % 5 ? 0.22 : 0.36, i % 5 ? 0x796757 : ink)
    }
  }

  // Bend the whole printed mesh with the same two creases. The lower
  // left quarter, including all four finger pads, stays at rest.
  let rest
  let lastFold, lastLift
  return (fold, lift) => {
    if (fold === lastFold && lift === lastLift) return
    lastFold = fold
    lastLift = lift
    const geometry = page.geometry
    const { position } = geometry.attributes
    rest ??= position.array.slice()
    const c = cos(fold)
    const s = sin(fold)
    const a = cos(lift)
    const b = sin(lift)
    for (let i = 0; i < position.count; i++) {
      const x = rest[3 * i]
      const y = rest[3 * i + 1]
      const z = rest[3 * i + 2]
      const side = Math.max(0, x)
      const top = Math.max(0, y)
      const leaf = i < inside ? 1 : i < front ? 0.54 : 0
      const slip = leaf * side * (0.08 + 0.13 * fold) * (0.57 + top * 0.055)
      const curl = side * side * (0.012 + 0.014 * lift)
      position.setXYZ(
        i,
        x + side * (c - 1) - curl * s,
        y + top * (a - 1) + slip * 0.41,
        z + side * s + top * b + curl * c - slip,
      )
    }
    position.needsUpdate = true
    geometry.computeVertexNormals()
  }
}
