import { DoubleSide, Float32BufferAttribute, Group, MeshBasicMaterial, MeshStandardMaterial, ReplaceStencilOp } from 'three'
import { point, world } from './navigation.js'
import { Section, pigmentMap } from './porter-mesh.js'

// Both pans are painted into the concourse. Set the loads in their
// respective planes, behind the nearest point on the walkable floor.
export function outgoingMail(scene) {
  const root = new Group()
  root.name = 'On the postal scales'
  scene.add(root)
  const load = new Section(root, new MeshStandardMaterial({
    map: pigmentMap(), vertexColors: true, roughness: .96, side: DoubleSide,
    stencilWrite: true, stencilRef: 1, stencilZPass: ReplaceStencilOp,
  }), 'Letters and parcel')
  const shade = new Section(root, new MeshBasicMaterial({
    color: 0x160c09, side: DoubleSide, vertexColors: true, transparent: true, depthWrite: false,
  }), 'Contact on the scale pans')
  shade.renderOrder = -100
  const opacity = []
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]]

  function pan(x, y, h, w, d, pack) {
    const start = load.vertices.length, first = shade.vertices.length
    pack(load, w, d)
    shade.grid(2, 4, (r, i) => {
      const [u, v] = corners[i]
      const margin = r ? 2.95 : .22
      opacity.push(1, 1, 1, r ? 0 : .93)
      return shade.vertex(0xffffff, u * (w + margin), -.04, v * (d + margin))
    })
    const [left, up, back] = world(point(x, y, h))
    // The platforms recede more steeply than the main floor tiles.
    for (const [vertices, from] of [[load.vertices, start], [shade.vertices, first]]) {
      for (let i = from; i < vertices.length; i += 3) {
        const u = vertices[i], v = vertices[i + 2]
        vertices[i] = left + .68 * u - .57 * v
        vertices[i + 1] += up
        vertices[i + 2] = back + .71 * u + .94 * v
      }
    }
  }

  pan(184, 91.6, 8, 9.48, 11.3, parcel)
  pan(149.37, 79.23, 10, 5.46, 8.41, letters)
  load.finish()
  shade.finish()
  shade.geometry.setAttribute('color', new Float32BufferAttribute(opacity, 4))
}

// A slight bevel leaves a highlight at the crease, with a darker lip below.
function packet(m, color, w, d, bottom, h, twist = 0) {
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  const b = Math.min(.39, .29 * h)
  const rows = [[0, b, .37], [b, 0, .7], [h - b, 0, .93], [h, b, 1.17]]
  const at = (i, j) => {
    const [u, v] = corners[i]
    const [y, inset, tone] = rows[j]
    return [u * (w - inset) - twist * v, bottom + y, v * (d - inset) + twist * u, tone]
  }
  for (let i = 0; i < 4; i++) m.panel(color, rows.map((_, j) => [at((i + 1) % 4, j), at(i, j)]))
  m.panel(color, [[at(0, 3), at(3, 3)], [at(1, 3), at(2, 3)]])
}

function tie(m, w, d, h, thread, radius) {
  for (const [x, z] of [[w, 0], [0, d]]) {
    const path = [
      [-x, 0, -z], [-x, h - .58, -z], [-.95 * x, h, -.95 * z],
      [.95 * x, h, .95 * z], [x, h - .58, z], [x, 0, z],
    ]
    m.stroke(0x542813, path, radius * 1.32)
    m.stroke(thread, path.map(([a, y, b]) => [a * 1.015, y + .19, b * 1.015]), radius)
  }
  for (const side of [-1, 1]) {
    const loop = [
      [0, h + .38, 0], [2.6, h + .77, -.34], [3.48, h + 1.5, .64],
      [1.86, h + 1.15, 1.22], [0, h + .53, 0], [-1.37, h + .35, 2.44],
      [-.54, h + .29, 4.25],
    ]
    m.stroke(thread, loop.map(([x, y, z]) => [side * x, y, z * side]), radius, undefined, 1, 5)
  }
  m.oval(thread, 0, h + .63, 0, .93, .59, .76, 0, 7)
}

function parcel(m, w, d) {
  const h = 11.71
  packet(m, 0xa87444, w, d, 0, h)
  // Fold the short end under a darker flap.
  m.panel(0x96592e, [
    [[-w, h, d], [w, h, d]],
    [[-3.1, 5.7, d + .13], [3.1, 5.7, d + .13]],
  ])
  m.stroke(0xe2a55e, [[-w, h, d], [-3.1, 5.7, d + .13], [3.1, 5.7, d + .13], [w, h, d]], .16)
  tie(m, w, d, h, 0xeabe79, .27)
  // A gummed label, two stamps and a few strokes of cancellation ink.
  const slip = (color, x, z, width, depth, lift) => {
    const pt = (u, v) => [x + u - .09 * v, h + lift, z + v + .09 * u]
    m.panel(color, [[pt(0, 0), pt(0, depth)], [pt(width, 0), pt(width, depth)]])
  }
  slip(0xe2c59a, 1.3, -9.82, 6.26, 7.34, .11)
  slip(0x9e2921, 4.11, -8.82, 2.35, 2.63, .18)
  slip(0x356265, 2.1, -8.94, 1.56, 1.92, .18)
  for (let i = 0; i < 3; i++) slip(0x513526, 2, -5.63 + i * .9, 4.3 - .54 * i, .27, .23)
  // Two faded handling arrows on the side.
  const ink = 0x583724
  const p = (y, z) => [w + .06, y, z]
  for (const z of [-7.9, -4.42]) {
    m.panel(ink, [[p(3.2, z - .5), p(3.2, z + .5)], [p(7.4, z - .5), p(7.4, z + .5)]])
    m.panel(ink, [[p(7.4, z - 1.5), p(7.4, z + 1.5)], [p(9, z - .08), p(9, z + .08)]])
  }
  m.panel(ink, [[p(2.08, -9.3), p(2.08, -3)], [p(2.71, -9.3), p(2.71, -3)]])
  m.oval(0x932317, 0, 5.71, d + .43, 1.49, 1.43, .49, 0, 9)
  m.oval(0xbb4930, 0, 5.71, d + .75, 1.16, 1.04, .26, 0, 9)
}

function letters(m, w, d) {
  const paper = [0x9e8563, 0xc5a77c, 0x929d90, 0xbaa07f]
  for (let i = 0; i < 8; i++) {
    packet(m, paper[i % 4], w, d, i * .71, .71, .71 * Math.sin(i * 2.67))
  }
  const h = .71 * 8
  m.panel(0xab8c6b, [
    [[-1.78, h + .05, -.4], [-1.78, h + .05, .4]],
    [[w - .35, h + .05, -d], [w - .35, h + .05, d]],
  ])
  tie(m, w, d, h, 0xad3c24, .21)
}
