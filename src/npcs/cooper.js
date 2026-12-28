import { cos, sin, PI, gold, sides, capVisor } from './workshop.js'
import { makeShadow } from '../porter.js'

// Thick leather quarters over the instep, with a padded collar and
// a short strap fastened on the outside of each ankle.
export function cellarBoot(foot, s) {
  // Retain the original sole height and footprint for the contact shadow.
  foot.loft(0x211923, [
    [-5.6, 4.46, 9.53, 3.65],
    [-5.18, 4.78, 9.87, 3.71],
    [-4.23, 4.81, 10, 3.74],
  ], 26)
  const hide = 0x4a2b21
  foot.fabric = [0.46, 0.045, 0.28]
  foot.loft(hide, [
    [-3.98, 4.74, 10, 3.71, 0.69],
    [-3.21, 4.8, 9.98, 3.74],
    [-2.18, 4.73, 9.84, 3.66],
    [-1.32, 4.6, 9.34, 3.41],
    [-0.59, 4.41, 8.65, 3.02],
    [0.94, 4.33, 7.34, 1.87],
    [2.77, 4.41, 6.09, 0.52],
    [3.38, 4.54, 5.97, 0.32, 0.68],
    [4.7, 4.76, 5.95, 0.08],
    [6.17, 4.71, 5.86, 0, 0.74],
  ], 24)
  foot.loft(0x39221e, [
    [5.46, 4.83, 6.02],
    [5.95, 5.03, 6.19],
    [6.73, 5, 6.09],
    [7.13, 4.81, 5.85],
  ], 22)
  foot.loft(0x955036, [[3.62, 4.75, 6.11, 0.25], [5.23, 4.89, 6.09, 0.12]], 24)
  foot.stroke(hide, [
    [0, 1.5, -5.39], [0, 6.37, -6.24], [0, 9.36, -6.26],
    [0, 9.68, -4.9], [0, 6.22, -4.56],
  ], 1.08, [0, 0, 1], 0.43)
  // A raised seam where the toe cap meets the vamp.
  foot.stroke(0x905c3a, [
    [-3.84, -3.79, 9.6], [-3.11, -2.05, 11.03], [-1.72, -0.92, 11.38],
    [0, -0.66, 11.88], [1.72, -0.92, 11.38], [3.11, -2.05, 11.03], [3.84, -3.79, 9.6],
  ], 0.16)
  // Wrap the waxed laces back down the sides of the tongue.
  for (const [y, z] of [[0.11, 10.1], [0.98, 9.22], [1.85, 8], [2.72, 6.76]]) {
    foot.stroke(0xd7a063, [
      [-2.48, y - 0.16, z - 1.46], [-1.24, y + 0.17, z - 0.36],
      [0, y + 0.2, z], [1.24, y + 0.14, z - 0.36], [2.48, y - 0.16, z - 1.46],
    ], 0.21)
  }
  foot.loft(0xa36a3a, [[-4.26, 4.88, 10.15, 3.74], [-3.85, 4.82, 10.1, 3.74]], 26)
  foot.fabric = [0.32, 0.48, 0.27]
  const bar = (y, z) => [s * 4.88, y, z]
  foot.stroke(gold, [
    bar(3.33, -1.15), bar(5.41, -1.15), bar(5.41, 1.65),
    bar(3.33, 1.65), bar(3.33, -1.15),
  ], 0.31, [1, 0, 0])
  foot.fabric = null
}

export function firkinShadow(firkin) {
  const [base, shade] = makeShadow(firkin)
  base.position.y = 0.35
  base.scale.set(0.52, 0.58, 1)
  shade.position.set(5, 0.31, -4)
  shade.scale.set(0.74, 0.81, 1)
}

export function nape(head, hair) {
  // Comb the hair back over each ear. The locks split where the
  // cap has pressed them flat and curl out again at the collar.
  const first = head.vertices.length / 3
  for (let i = -9; i <= 9; i++) {
    const a = i * 0.163, x = sin(a), z = -cos(a)
    const curl = sin(1.72 * i - 0.35)
    const end = -3.05 + 3.38 * x * x + 1.12 * curl + 0.59 * cos(3.7 * i)
    const strand = (h, radius, offset, width) =>
      [radius * x + offset * z, h, radius * z - offset * x - 0.23, width]
    const lay = x * 0.84 + 0.47 * curl
    const path = [
      strand(10.17, 6.81, 0.18, 0.68),
      strand(7.36, 7.58, lay - 0.49, 1.06),
      strand(5.16, 7.64 + 0.38 * curl, lay + 0.13, 1.13),
      strand(3.08, 7.32 + 0.28 * curl, lay + 0.36 + 0.27 * sin(i), 1.02),
      strand(end + 2.12, 6.57 + 0.4 * curl, lay - 0.15, 0.9),
      strand(end + 0.58, 7.25, lay - 0.79 + 0.37 * cos(i), 0.53),
      strand(end, 7.5 + 0.79 * cos(2 * i), lay - 0.89 + 0.54 * curl, 0.04),
    ]
    head.fabric = [0.61, -0.42, 0.46]
    head.stroke(curl > 0.54 ? 0xab8f72 : curl < -0.63 ? 0x876a52 : hair, path, 1.21, [x, 0, z], 0.49, 7, 12)
    if (Math.abs(i) % 5 === 1) continue
    const s = curl > 0.23 ? 1 : -1
    const line = path.map(([u, y, v, w]) => [
      u + (0.55 * x + 0.41 * s * z) * w, y, v + (0.55 * z - 0.41 * s * x) * w, w,
    ])
    head.stroke(s > 0 ? 0x775439 : 0xc2a67e, line, 0.12, [x, 0, z], 0.74, 4, 12)
  }
  head.fabric = null
  head.userData.tendrils = [[first, head.vertices.length / 3]]
}

// The soft crown slumps to one side over a rigid leather peak.
export function cellarCap(head) {
  capVisor(head, 0x30231c, 7.6)
  head.fabric = [0.86, 0, 0.79]
  const first = head.vertices.length
  head.loft(0x3c3026, [
    [10.36, 7.79, 8.34, 0, 0.42],
    [10.68, 8.41, 9.12, -0.17, 0.54],
    [11.27, 9.12, 9.57, -0.32, 0.75, -0.39],
    [12.68, 9.35, 9.64, -0.56, 1, -0.58],
    [13.97, 9.04, 9.24, -0.67, 1, -0.75],
    [15.15, 7.48, 7.99, -0.48, 1, -0.88],
    [15.89, 5.19, 5.4, -0.39, 0.91, -0.57],
    [16.22, 2.71, 2.86, -0.24, 0.93, -0.39],
    [16.31, 0.39, 0.39],
  ], 48, (v, a, row) => {
    const fold = sin(row * PI / 8)
    v[1] += fold * (0.69 * sin(a) + 0.25 * cos(4 * a))
    v[0] += fold * 0.38 * sin(6 * a + 0.39 * row)
    v[3] *= 1 + fold * (0.19 * cos(a * 7) + 0.08 * sin(14 * a + row * 0.53))
  })
  // Pin the panel seams to the actual folds of the wool.
  for (let i = 4; i < 48; i += 8) {
    const line = Array.from({ length: 7 }, (_, k) => {
      const at = first + 3 * (48 * (k + 1) + i)
      const [x, y, z] = head.vertices.slice(at, at + 3)
      return [x * 1.005, y + 0.014 * k, z * 1.005, k === 0 ? 0.24 : 1]
    })
    head.stroke(0x66503a, line, 0.128)
  }
  head.oval(0x3b2517, -0.29, 16.34, -0.13, 1.24, 0.41, 1.23)
  head.fabric = [0.34, 0.61, 0.16]
  for (const s of sides) {
    head.oval(0xb78645, s * 6.56, 9.96, 4.82, 0.64, 0.78, 0.67)
    head.oval(0x664221, s * 7.02, 9.96, 5.19, 0.23, 0.25, 0.26)
  }
  head.fabric = null
}

// Keep the woven edges in the same deforming mesh as the checked shirt.
// The wide face of each strap turns over the shoulder with the cloth.
export function braces(m) {
  const web = [0x2f1d16, 0xb1824d, 0x46352a, 0x4d3c2e, 0x46352a, 0xb1824d, 0x2f1d16]
  const strap = (rows) => {
    m.fabric = [0.63, 0, 0.82]
    m.grid(rows.length, 7, (j, i) => {
      const [x, y, z, rise, back] = rows[j]
      const u = [-1.56, -1.24, -0.97, 0, 0.97, 1.24, 1.56][i]
      const crown = (1 - 0.38 * u * u) * 0.29
      const f = Math.max(-1, Math.min(1, z / 4))
      return m.vertex(web[i], x + u, y + u * rise + crown * (1 - Math.abs(f)), z + u * back + f * crown)
    }, false)
    m.fabric = [0.49, 0.04, 0.29]
  }
  for (const s of sides) {
    const rows = [[7.3, 2], [7.6, 6], [8, 10], [8.5, 15], [8.8, 19], [8.8, 22], [8.5, 26], [8.35, 29]]
      .map(([x,y]) => [s * x, y, m.chest(x * s, y) + 0.36, 0, -0.46 * s])
    strap([...rows,
      // Carry the web over the shirt yoke. The high point of this
      // shoulder sits forward of the seam down the back.
      [s * 8.25, 30.36, 7.12, -0.15 * s, -0.42 * s],
      [s * 8.14, 31.62, 6.07, -0.25 * s, -0.32 * s],
      [s * 8.06, 32.78, 4.61, -0.29 * s, -0.21 * s],
      [s * 8, 33.54, 3, -0.31 * s, -0.12 * s],
      [s * 7.93, 33.83, 1.48, -0.3 * s, 0],
      [s * 7.87, 33.66, 0, -0.27 * s, 0],
      [s * 7.75, 33.19, -2.28, -0.29 * s, 0.1 * s],
      [s * 7.61, 32.5, -4.24, -0.31 * s, 0.19 * s],
      [s * 7.39, 30.99, -6.16, -0.26 * s, 0.34 * s],
      [s * 6.9, 28.1, -8.27, -0.28 * s, 0.34 * s],
      [s * 5.2, 24.63, -8.61, -0.72 * s, 0.26 * s],
      [s * 2.9, 22.1, -8.68, -0.8 * s, 0.11 * s],
      [s * 0.96, 19.8, -8.92, -0.6 * s, 0],
    ])
    // Curve the slide with the strap so the far rail sits on the ribs.
    const slide = (u, y) => {
      const x = s * (8.8 + u)
      return [x, y, m.chest(x, y) + 0.94]
    }
    const brass = 0xbd8542
    for (const edge of sides) {
      m.stroke(brass, [slide(edge * 1.68, 17.58), slide(edge * 1.68, 20.42)], 0.22)
      m.stroke(brass, [-1.68, 0, 1.68].map(u => slide(u, 19 + edge * 1.42)), 0.23)
    }
    m.stroke(gold, [-1.68, 0, 1.68].map(u => slide(u, 19)), 0.34)
    m.oval(0x65381e, s * 7.3, 1.2, 7.48, 2, 2.67, 0.95)
    m.oval(gold, s * 7.3, 0.7, 8.43, 0.64, 0.64, 0.25)
  }
  strap([[0, 20, -9.19, 0, 0], [0, 15, -8.86, 0, 0], [0, 10, -8.42, 0, 0],
    [0, 6, -8.45, 0, 0], [0, 1.8, -8.86, 0, 0]])
  for (const y of [1.6, 19.8]) {
    const w = y > 10 ? 2.74 : 2.12
    m.oval(0x703a21, 0, y, -9.28, w, 2.89, 0.84)
    m.oval(0x4b2a1e, 0, y, -9.56, w - 0.37, 2.43, 0.77)
    m.oval(gold, 0, y, -10.34, 0.67, 0.67, 0.18)
  }
  m.fabric = null
}
