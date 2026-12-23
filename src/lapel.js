// Coordinates on the turned-back left lapel. The long axis of the pin
// rises with the notch. Depth follows the roll of the cloth underneath.
function place(x, y, depth, shade = 1) {
  const u = 0.91 * x - 0.26 * y
  const v = 0.27 * x + 0.96 * y
  return [7.57 + u, 27.57 + v, 10.82 - 0.34 * u + 0.08 * v + depth, shade]
}

const gold = 0xffcf75, bronze = 0x96653b, ink = 0x452825

// The three lines, border and rivets follow the marks in the pocket icon.
function badge(body, bent) {
  // Roll one end back around a slanting crease. The dark reverse and the
  // narrow burnished ridge stay visible when the face turns away.
  function plate(x, y, z, light = 1) {
    if (!bent) return place(x, y, z, light)
    const d = Math.max(0, x - 0.38)
    return place(x + 0.14 * y - 1.63 * d + 1.19 - 0.35 * z, y - 0.24 * x, z + 0.67 * d, light)
  }
  const edge = (x, level, width) => [
    plate(x, -width, level), plate(x, width, level),
  ]
  const strip = (color, a, b, y, h, z, shade = 1) =>
    body.panel(color, [
      [plate(a, y - h, z, shade), plate(b, y - h, z, shade)],
      [plate(a, y + h, z, shade), plate(b, y + h, z, shade)],
    ])
  const end = bent ? 0.38 : 3.3
  strip(ink, -3.49, end + 0.15, -0.22, 1.52, 0.23, 0.71)
  const section = [
    [-3.34, 0.16, 1.32, 0.4], [-3.13, 0.52, 1.42, 1.4],
    [-2.03, 0.52, 1.42, 1.08, 0.34], [-1.41, 0.52, 1.42, 2.45, 0.34],
    [-0.79, 0.52, 1.42, 0.84, 0.34], [end - 0.18, 0.52, 1.42, 0.77],
    [end, 0.12, 1.32, 0.35],
  ]
  // Sweep the bevel around the plate, keeping the face flat for the etching.
  const profile = [
    [-1, 0, 0.17], [-1, 0.68, 0.39], [-0.84, 1, 0.91],
    [0.84, 1, 1.35], [1, 0.72, 3.2], [1, 0, 0.55],
  ]
  body.panel(bent ? 0xe9b967 : gold, profile.map(([y, z, shade]) =>
    section.map(([x, depth, w, shine, slant = 0]) => plate(x + slant * y, y * w, 0.17 + z * depth, shade * shine))))
  for (const y of [-1, 1]) strip(ink, -3.06, end - 0.16, y, 0.08, 0.71)
  for (const y of [-0.48, 0, 0.48]) {
    const w = y < 0 ? 1.45 : 1.98
    strip(ink, -w, Math.min(w, end - 0.21), y, 0.12, 0.73)
  }
  for (const x of bent ? [-2.66] : [-2.66, 2.66]) {
    strip(bronze, x - 0.27, x + 0.27, 0, 0.26, 0.72)
    strip(gold, x - 0.15, x + 0.15, 0.06, 0.15, 0.75, 3)
  }
  if (bent) {
    // Tarnish at the crease, and a pale line where the brass has cracked.
    const flap = [
      [0.38, 0.78, 1.49, 2.6], [0.67, 0.42, 1.42, 0.24],
      [1.07, 0.42, 1.39, 0.15], [1.35, 0.48, 1.38, 1.42],
      [1.6, 0.42, 1.37, 0.53], [2.96, 0.42, 1.34, 0.38],
      [3.14, 0.47, 1.32, 1.91], [3.31, 0.34, 1.27, 0.25],
    ]
    body.panel(gold, [edge(0.18, 0.68, 1.43), ...flap.map(([x, z, w, shade]) => [
      plate(x, -w, z, shade * 0.61), plate(x, w, z, shade),
    ])])
  }
}

function button(body) {
  // Recessed enamel inside a raised brass lip with a chip at two o'clock.
  const rings = [
    [2.65, 0.13, ink, 0.6], [2.5, 0.4, bronze, 1],
    [2.36, 0.69, gold, 2.4], [2.06, 0.7, gold, 1.8],
    [1.98, 0.61, 0x781825, 1], [1.69, 0.69, 0xf32b27, 1.5],
    [0, 0.83, 0xba1421, 1],
  ]
  body.grid(rings.length, 28, (row, i, angle) => {
    const [r, z, color, shade] = rings[row]
    const chip = row > 0 && row < 5 && (i === 25 || i === 24)
    const radius = chip ? r - (i === 25 ? 0.37 : 0.18) : r
    return body.vertex(chip ? ink : color, ...place(
      -Math.sin(angle) * radius, Math.cos(angle) * radius - (row ? 0 : 0.24), z,
      chip ? 1 : shade * (1 + 0.37 * Math.cos(angle))))
  })
  // The little ivory skyline in the centre of the union button.
  const roof = [[-1.36, 0.41], [-0.7, 0.12], [-0.7, 0.72], [-0.11, 0.39],
    [-0.11, 1.19], [0.47, 1.19], [0.47, 0.06], [1.28, 0.36]]
  body.panel(0xfff2c4, [roof.map(([x]) => place(x, -0.59, 0.84)), roof.map(([x, y]) => place(x, y, 0.84, 1.6))])
  body.panel(gold, [-1.18, -0.93].map(y => [place(-1, y, 0.83), place(1, y, 0.83)]))
}

// Bake the small fittings once. Swap only the final triangles in the coat's
// index buffer so the pin shares its draw, lighting, stencil and motion.
export function lapel(body, inset = 0) {
  const start = body.vertices.length
  const base = body.triangles.length
  const pins = new Map()
  function pin(id, build) {
    const first = body.triangles.length
    build()
    pins.set(id, body.triangles.slice(first))
  }
  pin('badge', () => badge(body, false))
  pin('bent-badge', () => badge(body, true))
  pin('committee-button', () => button(body))
  // The flat shirt pocket sits closer to the chest than a rolled lapel.
  if (inset) {
    for (let i = start + 2; i < body.vertices.length; i += 3) body.vertices[i] -= inset
  }
  body.geometry.setDrawRange(0, base)
  let current
  return (id) => {
    const next = pins.get(id)
    if (current === next) return
    current = next
    if (next) {
      const index = body.geometry.index
      index.set(next, base)
      index.clearUpdateRanges()
      index.addUpdateRange(base, next.length)
      index.needsUpdate = true
    }
    body.geometry.setDrawRange(0, base + (next?.length ?? 0))
  }
}
