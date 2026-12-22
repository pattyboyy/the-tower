import { Color } from 'three'
import { box, cos, sin, sides, ease } from './workshop.js'

// Both hinges reverse the local cloth normal. Once the folds close, use
// the same shallow crown on all four layers so the corners hang together.
export function apronFold(m, side, skirt) {
  const cloth = skirt ? 0x825438 : 0x875b3d
  const rows = [-13, -12.65, -12.31, -11.94, -9.6, -6.5, -3.25, -1.1, -0.68, -0.32, 0]
  m.grid(rows.length, 18, (r, i) => {
    const col = i < 9 ? i : 17 - i
    const x = 6 * side + 1.5 * col - 6
    const y = rows[r]
    const edge = col === 0 || col === 8
    const thread = r === 2 || r === 8
    const light = edge ? 0.66 : 0.93 + 0.09 * sin(2.56 * col + 0.24 * y)
    return m.vertex(thread ? 0xc39158 : cloth, x, y, (edge ? 0.18 : 0.275) * (i < 9 ? 1 : -1), light)
  }, true, true)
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
      m.grid(half.length, 18, (r, j, a) => {
        const [y, radius] = half[r]
        const bruise = Math.exp(-((y + 1.2) ** 2) * 0.65 - 12 * (1 - cos(a + 0.36)))
        const bite = cut * Math.max(0, 1 - ((y + (i ? 1.7 : -1.95)) / (i ? 1.7 : 1.95)) ** 2 - 2.5 * (1 - cos(a + 1.36)))
        const d = radius * (1 + 0.029 * cos(3 * a + y * 0.3) - 0.54 * Math.sqrt(bite) - 0.055 * bruise)
        const color = new Color(0xeab638).lerp(new Color(0x9ca43d), ease(y, 0, 5))
          .lerp(new Color(0xc05a23), 0.75 * ease(cos(a + 1.55), 0.52, 1))
          .lerp(new Color(0x713517), bruise).lerp(new Color(0xffedb8), ease(bite, 0, 0.16))
        const shade = 0.92 + 0.12 * sin(53 * a + 17.1 * y) + 0.04 * y
        return m.vertex(color, d * sin(a) + 0.018 * y * y, y, d * cos(a), shade)
      })
      return m
    })
    return (eaten) => {
      skin.visible = !eaten
      flesh.visible = eaten
    }
  })
  pear.stroke(0x593821, [[0.4, 4.6, 0], [0.57, 6.2, 0], [1.38, 7.4, 0, 0.7]], 0.38)
  pear.panel(0x789236, [
    [[0.62, 6.1, 0], [2.3, 6.33, 1.04, 0.66], [4.7, 7.5, -0.1]],
    [[0.63, 6.16, 0], [2.45, 7.16, 0, 1.6], [4.7, 7.52, -0.1]],
    [[0.64, 6.2, 0], [2.61, 7.66, -0.91], [4.7, 7.54, -0.1]],
  ])
  return bites
}
