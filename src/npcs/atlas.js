import { box, gold, hoop, ivory, PI, sides, sin, ease } from './workshop.js'

const width = 11.9
// Both shores are printed on the bound spread as well as the loose sheet.
// The recto meets the right stack. Its verso lands on the left stack.
function chart(mesh, side, moving) {
  const right = side > 0
  const at = (x, y, ink = 0, shade = 1) => [
    moving ? x : side * x,
    y,
    moving ? -side * (0.015 + ink) : -1.5 - ink,
    shade,
  ]
  const strip = (color, x0, x1, top, bottom, z, cols = 12) => {
    mesh.panel(
      color,
      [top, bottom].map((y) =>
        Array.from({ length: cols + 1 }, (_, i) => {
          const x = x0 + ((x1 - x0) * i) / cols
          return at(x, Array.isArray(y) ? y[i] : y, z, 0.65 + 0.35 * ease(x, 0, 1.7))
        }),
      ),
    )
  }
  mesh.fabric = [0.74, 0, 0.25]
  strip(ivory, 0, width, 7.8, -7.8, 0)
  strip(0x387778, 0.58, 11.37, 7.16, -5.69, 0.015)
  strip(0x82aeb6, 0.79, 11.16, 6.95, -5.49, 0.03)
  // Ragged inlets and a small island. Equal subdivision keeps the
  // shoreline attached when the top edge curls away from the binding.
  const shore = right
    ? [6.86, 5.8, 5.26, 3.75, 4.35, 3.6, 2.34, 2.7, 1.3, -1.9, -2.2, -3.7, -4.86]
    : [6.66, 4.7, 4.16, 2.1, 1.78, 2.35, -0.35, -1.7, -2.8, -1.74, -4.41, -4.08, -5.39]
  strip(0xefd19c, 0.79, 11.16, 6.95, shore, 0.048)
  strip(
    0x879468,
    0.79,
    11.16,
    6.95,
    shore.map((v) => Math.min(6.95, v + 1.96)),
    0.064,
  )
  strip(0xffdf90, 1.7, 5.4, [-2.82, -2.47, -1.45, -2.19, -2.55], [-2.89, -3.5, -4.64, -3.71, -2.69], 0.05, 4)
  strip(0x815138, 1.46, 8.15, -6.16, -6.46, 0.03)
  strip(0x815138, 1.46, 6.8, -6.94, -7.15, 0.03)
  const town = right ? 9.5 : 6.5
  strip(0xc11c15, 0, town, -0.43, -0.91, 0.087)
  strip(0xb6120b, town - 0.72, town + 0.72, [-0.67, 0.25, -0.67], [-0.67, -1.59, -0.67], 0.1, 2)
  strip(0xffedcf, town - 0.26, town + 0.26, -0.45, -0.89, 0.12, 1)
  mesh.fabric = null
}

export function municipalAtlas(part, root) {
  const book = part(root, 'The municipal atlas', 0, 48, 16)
  const page = part(book, 'Unbound plate', 0, 0, -1.74)
  for (const s of sides) {
    book.fabric = [0.42, 0.04, 0.31]
    box(book, 0x165048, s * 6.24, 0, 0, 12.5, 17, 2.1)
    book.fabric = null
    box(book, 0xe9c590, s * 6.22, 0.13, -1.13, 11.84, 16, 0.65)
    for (const e of sides) {
      box(book, gold, s * 6.4, e * 6.8, 1.07, 9.4, 0.22, 0.1)
      box(book, gold, s * 6.4 + e * 4.7, 0, 1.07, 0.22, 13.82, 0.1)
      box(book, gold, s * 11.62, e * 7.62, 0.02, 1.9, 1.9, 2.21)
    }
    chart(book, s, false)
    chart(page, s, true)
  }
  box(book, 0x143b35, 0, 0, 0.25, 1.9, 17.2, 2)
  for (const y of [-6, -3, 3, 6]) box(book, gold, 0, y, 1.22, 2, 0.35, 0.16)
  hoop(book, gold, 6.4, 1.8, 1.1, 2.6, 0.14)
  hoop(book, gold, 6.4, 1.8, 1.1, 1.15, 0.11, 2.6)
  box(book, gold, 6.4, 1.8, 1.08, 5.2, 0.2, 0.1)
  box(book, gold, 6.4, -3.2, 1.08, 6.4, 0.5, 0.1)
  box(book, gold, 6.4, -4.3, 1.08, 4.2, 0.3, 0.1)
  // The silk marker folds over the lower lip of the boards.
  book.panel(
    0xb32022,
    [
      [-7, -1.41],
      [-8.32, -1.32],
      [-8.94, -0.67],
      [-9.61, 1.94],
      [-10.7, 4.1],
    ].map(([y, z]) => [
      [0.55, y, z],
      [1.94, y, z],
    ]),
  )
  const flat = Float32Array.from(page.vertices)
  function leaf(u, turn, lift) {
    // Only the moving leaf draws. Feed it back invisibly after release,
    // keeping the hinge continuous even across the loop boundary.
    page.visible = turn > 0 && turn < 1
    page.rotation.y = PI * (turn - ease(u, 8.26, 10.49))
    if (!page.visible) return
    const positions = page.geometry.attributes.position
    const arc = 1.31 * lift
    for (let i = 0; i < positions.count; i++) {
      const x = flat[3 * i],
        y = flat[3 * i + 1],
        f = x / width
      const bend = arc * sin(PI * f)
      positions.setXYZ(i, x - 0.38 * f * lift * lift, y, flat[3 * i + 2] + bend * (0.84 + 0.027 * y))
    }
    positions.needsUpdate = true
    page.geometry.computeVertexNormals()
  }
  return { book, page, leaf }
}
