import { Color } from 'three'
import { box, cos, sin, sides, ease } from './workshop.js'

// The pocket follows the curve of his left hip. Ease the gathers out
// towards the bound waist and let the lower edge hang unevenly.
export function gradingApron(m) {
  const cut = [
    [-15, 17.9, 13.66, 1, 0.52],
    [-14.5, 18.16, 13.78, 1, 1.27],
    [-13.9, 18.14, 13.72, 1, 0.71],
    [-13.4, 18.1, 13.69, 1, 1.47],
    [-10, 17.85, 13.55, 1.03, 1],
    [-6, 17.67, 13.5, 1.1, 0.93],
    [-2, 17.89, 13.85, 1.3, 1],
    [2, 18.15, 14.25, 1.4, 0.95],
    [5.8, 18.94, 14.92, 1.95, 0.61],
    [6.25, 19.14, 15.11, 2, 1.24],
    [8.34, 19.12, 15.13, 2, 0.9],
    [9, 19.05, 15.12, 2, 1.11],
  ]
  const surface = (a, y, d = 0) => {
    const row = Math.max(1, cut.findIndex(([height]) => height >= y))
    const lo = cut[row - 1], hi = cut[row]
    const t = (y - lo[0]) / (hi[0] - lo[0])
    const span = i => lo[i] + (hi[i] - lo[i]) * t
    const slack = (9 - y) / 24
    const ripple = sin(11 * a + 0.074 * y) + 0.49 * cos(18 * a - 0.11 * y)
    const depth = d + slack * (0.4 + 0.49 * ripple)
    return [
      (span(1) + depth) * sin(a),
      y + slack * (0.6 * sin(4 * a) + 0.23 * ripple),
      span(3) + (span(2) + depth) * cos(a),
    ]
  }
  m.fabric = [0.72, 0, 0.55]
  m.grid(cut.length, 60, (r, i, a) => {
    const [y, , , , light] = cut[r]
    const scuff = 0.94 + 0.12 * sin(a * 13 + 0.11 * y) + 0.08 * sin(27 * a - 0.4 * y)
    return m.vertex(r === 3 || r === 10 ? 0xad7847 : 0x805034, ...surface(a, y), light * scuff)
  }, true, true)

  const place = (u, v, d) => {
    const a = -1.93 + 0.88 * u + 0.05 * v
    const bow = sin(Math.PI * u)
    const y = -10.34 + 13.2 * v - 1.06 * v * bow + 1.3 * u - 1.57 * bow * (1 - v) ** 4
    return surface(a, y, d + 0.19 + v * bow * (1.04 - 0.16 * cos(12 * u)))
  }
  const rows = [0, 0.044, 0.095, 0.35, 0.6, 0.82, 0.86, 0.95, 1]
  m.grid(rows.length, 13, (r, i) => {
    const edge = i === 0 || i === 12 || r === 0
    const light = edge ? 0.55 : 1 + 0.26 * cos(0.97 * i + 0.3 * r)
    const dye = r === 7 ? 0xbf8b4c : r === 6 || r === 8 ? 0x452819 : 0x754229
    return m.vertex(dye, ...place(i / 12, rows[r], edge ? 0 : 0.26), light)
  }, false)
  const seam = (u, v) => place(u, v, 0.32)
  for (const u of [0.06, 0.94]) {
    m.stroke(0xc18d58, rows.map(v => seam(u, v)), 0.095)
    m.oval(0xe0a850, ...place(u, 0.89, 0.45), 0.46, 0.48, 0.46, 0, 7)
  }
  m.stroke(0xd19c57, Array.from({ length: 13 }, (_, i) => seam((i + 0.8) / 13.6, 0.06)), 0.095)
  // Dark tuck and a rolled edge inside the patch.
  const rim = Array.from({ length: 13 }, (_, i) => place(i / 12, 1, 0.16))
  m.stroke(0x422215, rim, 0.31)
  m.stroke(0xce965a, rim.map(([x, y, z]) => [x - 0.26, y + 0.1, z]), 0.138)
  m.fabric = null
}

// Both hinges reverse the local cloth normal. Once the folds close, use
// the same shallow crown on all four layers so the corners hang together.
export function apronFold(m, side, skirt) {
  const cloth = skirt ? 0x825438 : 0x875b3d
  // As the pocket flattens, paint its welt into the outer layer.
  // There is only 0.02 of clearance between the two folded faces.
  const rows = [-13, -12.65, -12.31, -11.94, -10, -9, -8, -7, -6, -5, -4.5, -4, -3.5, -3, -2, -1.1, -0.68, -0.32, 0]
  const width = side < 0 ? 17 : 9
  m.fabric = [0.72, 0, 0.55]
  m.grid(rows.length, 2 * width, (r, i) => {
    const front = i < width
    const col = front ? i : 2 * width - 1 - i
    const x = 6 * side + 12 * col / (width - 1) - 6
    const y = rows[r]
    const edge = col === 0 || col === width - 1
    const thread = r === 2 || r === rows.length - 3
    const light = edge ? 0.66 : 0.93 + 0.14 * sin(1.47 * x + 0.24 * y)
    let dye = thread ? 0xc39158 : cloth
    if (front && side < 0 && x >= -11.25 && x <= -4.5) {
      const bow = sin(Math.PI * (x + 11.25) / 6.75)
      const h = y - (skirt ? 13 : 0)
      const rim = -5 - bow
      if (h >= -21 - bow && h <= rim) {
        const sewn = col === 1 || col === 10 || h > rim - 0.75 || h < -20 - bow
        dye = sewn ? 0xc68c4d : 0x754229
      }
    }
    return m.vertex(dye, x, y, (edge ? 0.18 : 0.275) * (front ? 1 : -1), light)
  }, true, true)
  m.fabric = null
  let previous = 0, flat
  return (weight) => {
    if (weight === previous) return
    previous = weight
    const g = m.geometry
    const p = g.attributes.position
    flat ??= p.array.slice()
    for (let j = 0; j < p.count; j++) {
      const u = (Math.abs(p.getX(j)) - 6) / 6
      const v = (p.getY(j) + 6.5) / 6.5
      const drop = 1.28 * u * u + 1.13 * v * v
      p.setZ(j, flat[j * 3 + 2] + weight * drop * side * (skirt ? -1 : 1))
    }
    p.needsUpdate = true
    g.computeVertexNormals()
  }
}

// The three exposed faces of the crate. Follow the length of each board with
// broken grain, a worn arris and a darker line where the boards meet.
export function packingCase(m) {
  const board = (color, length, width, seed, place) => {
    const rows = [
      [-1, 0.46, 0], [-0.87, 0.9, 0.095], [-0.58, 0.72, 0.095], [-0.49, 1.1, 0.095],
      [0.04, 1, 0.095], [0.41, 0.76, 0.095], [0.49, 1.08, 0.095], [0.86, 1, 0.095], [1, 1.47, 0],
    ]
    m.grid(rows.length, 8, (r, col) => {
      const i = col * 12 / 7
      const [v, light, raised] = rows[r]
      const knot = Math.exp(-((i - 6 - 3 * sin(seed)) ** 2) * 0.58)
      const ripple = 0.058 * sin(0.9 * i + seed + 0.44 * r) + (v < 0 ? -0.16 : 0.24) * knot
      const y = v + (1 - v * v) * ripple
      const shade = light * (0.94 + 0.16 * cos(seed + 0.8 * i + r) - (r === 4 ? 0.64 * knot : 0))
      return m.vertex(color, ...place((i / 12 - 0.5) * length, y * width / 2, raised + 0.025), shade)
    }, false)
  }
  m.fabric = [0.86, 0, 0.6]
  // A recessed dark core shows through the gaps between boards.
  box(m, 0x382a1d, 0, 10.4, 0, 32.6, 20.8, 18.7)
  for (const [i, y] of [3.4, 10.4, 17.4].entries()) {
    box(m, 0x523b25, 0, y, 9.9, 33.6, 5.4, 1)
    box(m, 0x503920, -16.6, y, 0, 1, 5.4, 18.8)
    board([0x85653e, 0x927044, 0x85673e][i], 33.6, 5.4, 4 * i, (u, v, d) => [u, y + v, 10.4 + d])
    board([0x775735, 0x815e39, 0x87643e][i], 18.8, 5.4, 2 + i, (u, v, d) => [-17.1 - d, y + v, u])
  }
  for (const [i, z] of [-7.4, -2.5, 2.5, 7.4].entries()) {
    box(m, 0x59452e, 0, 21.25, z, 34, 1.26, 4.5)
    board([0x947951, 0x856740, 0x96764c, 0x856842][i], 34, 4.5, 7 * i + 1, (u, v, d) => [u, 21.88 + d, z - v])
  }
  // Two old iron straps continue under the lid. Catch the light on the
  // bent edges and nail heads, leaving the stencilled end clear.
  m.fabric = [0.53, 0.51, 0.21]
  for (const s of sides) {
    const x = s * 14.35
    box(m, 0x454036, x, 11.32, 10.67, 2.1, 21.7, 0.26)
    box(m, 0x524e40, x, 22.12, 0.56, 2.1, 0.27, 20.5)
    box(m, 0xac8959, x, 22.07, 10.84, 2.16, 0.34, 0.19)
    for (const y of [3.4, 10.4, 17.4]) {
      m.panel(0xa08253, sides.map(v => sides.map(u => [x + 0.34 * u, y + 0.33 * v, 10.87, 1 + v * 0.43])))
      m.panel(0x493825, sides.map(v => sides.map(u => [-17.27, y + 0.38 * v, s * 7.72 + 0.38 * u])))
    }
  }
  m.fabric = null
}

export function pearStamp(m, x, y, z, ink, leaf = ink) {
  m.panel(ink, [[-2.4, 0.8], [-1.6, 1.8], [-0.2, 1.72], [1.4, 0.96], [2.32, 0.52]]
    .map(([dy, w]) => sides.map(s => [x + s * w, y + dy, z])))
  m.panel(leaf, [
    [[x + 0.28, y + 1.85, z], [x + 1.51, y + 2.07, z]],
    [[x + 0.93, y + 2.55, z], [x + 2.26, y + 2.68, z]],
  ])
}

const profile = [
  [-4, 0.06], [-4.17, 1.07], [-3.85, 2.25], [-3.2, 3.15], [-2.35, 3.64],
  [-1.55, 3.78], [-0.84, 3.72], [0, 3.57], [0.66, 3.26], [1.34, 2.81],
  [2.2, 2.24], [3, 1.93], [3.92, 1.72], [4.58, 1.45], [4.94, 0.87], [4.77, 0.05],
]

// Each bite replaces just one half of the skin with a scooped surface.
// Both versions meet on the same ring. No geometry changes during a toss.
export function orchardPear(pear, part) {
  const bites = [0, 1].map((i) => {
    const half = i ? profile.slice(0, 8) : profile.slice(7)
    const [skin, flesh] = ['Skin ', 'Bite '].map((name, cut) => {
      const m = part(pear, name + (i + 1))
      m.fabric = [0.45, 0, 0.22]
      // Dapple the yellow cheek with lenticels. Build them on the same
      // rings as the flesh so the scoops take the marks away with the skin.
      const bruiseAt = (y, a) => Math.exp(-0.7 * (y + 1.2) ** 2 - 9 * (1 - cos(a + 0.36)))
      const skinPoint = (y, radius, a, tooth, lift = 0) => {
        const bruise = bruiseAt(y, a)
        const lobe = 0.021 * cos(a * 5 + y * 0.3) + 0.016 * sin(3 * a)
        const d = radius * (1 + lobe - 0.44 * Math.sqrt(tooth) - 0.082 * bruise) + lift
        return [d * sin(a) + 0.018 * y * y, y, d * cos(a)]
      }
      const scoop = (y, a) => 1 - ((y + (i ? 1.7 : -1.95)) / (i ? 1.7 : 1.95)) ** 2 - 2.5 * (1 - cos(a + 1.36))
      m.grid(half.length, 36, (r, j, a) => {
        const [y, radius] = half[r]
        const bite = cut * Math.max(0, scoop(y, a))
        const fleck = sin(43 * a + y * 11) * sin(21.2 * y - 4 * a)
        const russet = ease(cos(a - 1.45) + 0.12 * fleck, 0.47, 1) * ease(4.6 - y, 0.2, 4)
        const bruise = bruiseAt(y, a)
        const color = new Color(0xeeba40).lerp(new Color(0x8a9f3d), ease(y, 0.1, 4.7))
          .lerp(new Color(0xc34b22), 0.77 * russet + 0.46 * ease(cos(a + 1.55), 0.65, 1))
          .lerp(new Color(0x6c341d), ease(bruise, 0.08, 0.93))
          .lerp(new Color(0xfff1c8), ease(bite, 0, 0.13))
        const shade = 0.93 + 0.13 * fleck + 0.034 * y - 0.15 * bite
        return m.vertex(color, ...skinPoint(y, radius, a, bite), shade)
      })
      for (let k = 0; k < 72; k++) {
        const row = 1 + (k % (half.length - 3))
        const a = k * 2.39996 + 0.7 * i
        const [y0, r0] = half[row], [y1, r1] = half[row + 1]
        const t = 0.51 + 0.32 * sin(k * 1.74)
        const y = y0 + (y1 - y0) * t
        if (cut && scoop(y, a) > -0.19) continue
        const radius = r0 + (r1 - r0) * t
        const size = 0.055 + 0.043 * (1 + cos(17 * k))
        const tip = (h, side) => skinPoint(y + h, radius + h * (r1 - r0) / (y1 - y0), a + side / radius, 0, 0.026)
        m.panel(k % 3 ? 0x995221 : 0xffde84, [
          [tip(-size * 0.74, -size), tip(-size * 0.64, size * 0.6)],
          [tip(size * 0.76, -size * 0.37), tip(size * 0.51, size)],
        ])
      }
      return m
    })
    return (eaten) => {
      skin.visible = !eaten
      flesh.visible = eaten
    }
  })
  // The stem bends under the curled blade of the leaf.
  pear.stroke(0x563121, [[0.41, 4.57, 0], [0.56, 6.18, 0], [1.45, 7.43, 0, 0.66]], 0.35)
  const blade = (u, v) => {
    const w = sin(Math.PI * u)
    return [0.61 + 5.05 * u, 6.03 + 1.48 * w - 0.83 * u - w * (0.81 * v + 0.53 * Math.abs(v)), 1.26 * w * v - 0.52 * u]
  }
  pear.grid(13, 7, (i, j) => {
    const u = i / 12, v = (j - 3) / 3
    const tone = 0.91 + 0.24 * v - 0.12 * cos(4 * i)
    return pear.vertex(j === 3 ? 0xc4b748 : j < 3 ? 0x4a6225 : 0x729230, ...blade(u, v), tone)
  }, false)
  for (let k = 0; k < 5; k++) {
    const a = k * 2 * Math.PI / 5
    pear.stroke(0x69331d, [[0.3, -4, 0], [0.3 + 0.8 * sin(a), -4.24, 0.8 * cos(a), 0.27]], 0.19, null, 1, 5, 2)
  }
  return bites
}
