const { sin, cos, PI } = Math
const brass = 0xf4bd62
const velvet = 0x341e2a

// The portrait's red lapels narrow into the black belt. Build them on
// the bodice so the folds and brooch follow the raised shoulder together.
export function astaBodice(body, skin) {
  const at = (x, y, lift) => [x, y, body.chest(x, y) + lift]
  const opening = [
    [14, 0.45], [17, 1.63], [20, 2.72], [23, 3.4], [25, 3.89],
    [26, 4.18], [27, 4.59], [29, 4.91], [31, 5.13], [32.3, 5.26], [33, 4.46],
  ]
  body.grid(opening.length, 13, (i, j) => {
    const [height, width] = opening[i]
    const u = (j - 6) / 6
    const x = u * width
    const y = height + u * u * 0.72 * (height < 32 ? 1 : 0)
    return body.vertex(i < 5 ? velvet : skin, ...at(x, y, 0.38), 0.93 - 0.36 * u * u)
  }, false)
  // Turn the neckline back to meet the independent neck joint.
  // The side points continue around the nape as a raised collar.
  body.grid(3, 13, (i, j) => {
    const u = (j - 6) / 6
    const x = (4.46 - i * 0.29) * u
    const z = body.chest(x, 33) + 0.38
    const neck = 0.69 + 3.96 * Math.sqrt(1 - u * u)
    return body.vertex(skin, x, 33 + i * 0.47, z + (neck - z) * i / 2, 0.93 - 0.36 * u * u - i * 0.046)
  }, false)
  body.fabric = [0.47, 0, 0.76]
  const band = [
    [31.1, 7.83, 7.52, 0.84, 0.55],
    [33, 6.86, 6.31, 0.78, 0.91],
    [35.13, 6.15, 5.6, 0.81, 1.16],
    [35.34, 5.83, 5.3, 0.87, 0.84],
    [34.5, 4.68, 4.29, 0.9, 0.44],
  ]
  body.grid(band.length, 27, (i, j) => {
    const [y, w, depth, offset, shade] = band[i]
    const a = offset + (PI - offset) * j / 13
    return body.vertex(0xbc3227, w * sin(a), y - 2.92 * Math.max(cos(a), 0), depth * cos(a) + 0.44, shade)
  }, false)
  body.fabric = null
  // Scalloped edge of the inset.
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.1
    body.oval(velvet, ...at(x, 25.78 + x * x * 0.09, 0.49), 0.86, 0.81, 0.23, 0, 6)
  }

  body.fabric = [0.47, 0, 0.76]
  // Height, roll line, edge, lift of the turned facing.
  const cut = [
    [13, 0, 0.83, 0.59],
    [15, 0.27, 2.68, 0.89],
    [18, 1.44, 5.74, 1.17],
    [21, 2.55, 8.06, 1.34],
    [24, 3.22, 9.72, 1.54],
    [26.8, 3.76, 11.32, 1.61],
    [27.7, 4.03, 9.32, 1.36],
    [29.3, 4.33, 10.53, 1.52],
    [30.85, 4.53, 9.58, 1.58],
    [32.14, 4.72, 7.81, 1.21],
    [33, 4.4, 6.08, 0.97],
  ]
  for (const side of [-1, 1]) {
    body.grid(cut.length, 7, (i, j) => {
      const [y, inner, outer, rise] = cut[i]
      const x = side * (inner + (outer - inner) * j / 6)
      const ridge = [0.68, 1, 0.94, 0.9, 0.83, 0.74, 0.08][j]
      const shade = [0.48, 1.26, 0.94, 0.78, 0.82, 1.15, 0.38][j]
      const color = j === 6 ? 0x551323 : i === 6 ? 0x921e22 : 0xcd3928
      return body.vertex(color, ...at(x, y, ridge * rise), shade)
    }, false)
    const line = cut.slice(0, 10).map(([y, inner, , rise]) => at(side * inner, y, rise * 0.75))
    body.stroke(0x651529, line, 0.23)
  }
  body.fabric = null

  // A spray of gilded leaves pinned on the near lapel.
  const x = -6.65, y = 26.57
  for (let i = 0; i < 8; i++) {
    const a = PI * i / 4 + 0.19
    const radius = i % 2 ? 1.28 : 1.78
    const px = x + radius * cos(a), py = y + radius * sin(a)
    body.oval(i % 2 ? 0xae723b : brass, ...at(px, py, 1.92), radius * 0.76, 0.61, 0.44, a, 7)
    body.oval(0xffedbd, ...at(px, py, 2.31), 0.39, 0.29, 0.16, a, 5)
  }
  body.oval(brass, ...at(x, y, 2.18), 1.2, 1.21, 0.76)
  body.oval(0x8e182a, ...at(x, y, 2.7), 0.83, 0.85, 0.53)
  body.oval(0xffeaa7, ...at(x - 0.23, y + 0.35, 3.18), 0.25, 0.21, 0.1, 0, 5)
}
