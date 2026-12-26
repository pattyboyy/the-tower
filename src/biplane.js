import { DoubleSide, Group, MeshStandardMaterial, ReplaceStencilOp } from 'three'
import { point, world } from './navigation.js'
import { Section, pigmentMap } from './porter-mesh.js'

// A wooden biplane on a thread in the narrow light between the slide
// and the painted pillar. The hook stays fixed under the cutaway ceiling.
export function biplane(scene) {
  const red = 0xa53621, cream = 0xffdfa6, brass = 0xd99b41, ink = 0x281b1f
  const material = new MeshStandardMaterial({
    vertexColors: true, map: pigmentMap(), side: DoubleSide, roughness: .77,
    stencilWrite: true, stencilRef: 1, stencilZPass: ReplaceStencilOp,
  })
  const hook = new Group()
  hook.name = 'Over the slide'
  hook.position.set(...world(point(382, 249, 174)))
  scene.add(hook)
  const length = 72
  const toy = new Section(hook, material, 'Wooden biplane', 0, -length, 0)
  const rod = (color, a, b, r) => toy.stroke(color, [a, b], r, undefined, 1, 5, 1)
  rod(0xb88b52, [0, length, 0], [0, 9, 0], .24)
  toy.oval(ink, 0, length, 0, 2.16, .86, 2.16, 0, 8)
  toy.oval(brass, 0, length - 1.35, 0, 1.13, 1.63, 1.13, 0, 7)
  toy.oval(brass, 0, 9, 0, .81, 1.3, .81, 0, 7)
  for (const side of [-1, 1]) rod(ink, [0, 9, 0], [side * 9, 5, 2], .19)

  // Turned fuselage, cockpit, tail and the brass band behind the prop.
  const along = (v) => {
    const z = v[1]
    v[1] = -v[2]
    v[2] = z
  }
  toy.loft(red, [
    [-22, .69, .85, -1.7], [-19, 1.25, 1.37, -1.5], [-9, 2.41, 2.69, -.74],
    [1, 3.68, 3.83], [10, 4.24, 4.1], [13, 3.4, 3.4],
  ], 14, along)
  toy.loft(brass, [[11, 4.28, 4.18], [13, 4.15, 4.11], [14, 3.16, 3.1]], 14, along)
  toy.oval(cream, 0, 3.12, -5.9, 2.31, .9, 3.53)
  toy.oval(ink, 0, 3.52, -5.9, 1.94, .63, 2.95)
  toy.oval(red, 0, 4.56, -18, .72, 4.82, 3.34)
  toy.oval(cream, 0, 5.51, -18.6, .76, .72, 3.19)
  toy.oval(red, 0, 1.61, -18.6, 8.7, .68, 3.23)

  // Wrap worn paint around the nose of each rib. Duplicate only the
  // colour boundary at the cream stripes, so there is no second skin.
  for (const y of [-2.4, 5]) {
    const span = y > 0 ? 22 : 19
    const profile = (x, a) => {
      const u = Math.abs(x) / span
      const edge = Math.max(0, (Math.abs(x) - span + 2) / 2) ** 2
      const camber = Math.sin(a)
      const depth = (5.02 - .55 * u - 4.42 * edge) * Math.cos(a)
      const height = (.92 - .29 * u - .62 * edge) * camber
      const grain = Math.abs(x) <= 10 && x % 2.5 === 0 ? 1.17 : .91
      return [x, y - height, 3 + depth, grain * (camber > 0 ? .62 : .92) + .028 * depth]
    }
    const band = (color, xs) =>
      toy.grid(xs.length, 12, (row, _, a) => toy.vertex(color, ...profile(xs[row], a)))
    const start = span - 6, end = span - 3
    const ribs = [-start]
    for (let x = -10; x <= 10; x += 2.5) ribs.push(x - .2, x, x + .2)
    ribs.push(start)
    band(red, ribs)
    for (const side of [-1, 1]) {
      const ordered = (xs) => side > 0 ? xs : xs.map((x) => -x).reverse()
      band(cream, ordered([start, end]))
      band(red, ordered([end, span - 2, span - .68, span - .19, span]))
      if (y > 0) {
        const x = side * 11.65
        toy.oval(0x243344, x, 5.71, 3, 2.62, .26, 2.62, 0, 12)
        toy.oval(cream, x, 5.89, 3, 1.78, .19, 1.78, 0, 10)
        toy.oval(red, x, 6.02, 3, .9, .16, .9, 0, 8)
      } else {
        rod(0x714629, [side * 3, -2, 4], [side * 13, 5, 6], .17)
        for (const z of [.3, 6]) rod(brass, [side * 12, y, z], [side * 13, 5, z], .37)
      }
    }
  }
  for (const side of [-1, 1]) {
    const x = side * 4.72
    for (const z of [1, 10]) rod(ink, [side * 2, -2, z], [x, -7.4, 7], .51)
    toy.oval(ink, x, -7.4, 7, 1, 2.54, 2.54, 0, 9)
    toy.oval(brass, x * 1.18, -7.4, 7, .44, 1.13, 1.13, 0, 8)
  }
  toy.finish()
  const prop = new Section(toy, material, 'Maple propeller', 0, 0, 15)
  prop.oval(ink, 0, 0, 0, 1.04, 8.21, .54, 0, 9)
  for (const side of [-1, 1]) prop.oval(cream, 0, 7 * side, 0, .83, 1.37, .6, 0, 7)
  prop.oval(brass, 0, 0, .37, 1.6, 1.6, 1.79, 0, 10)
  prop.finish()

  // Short pendulum swing, slower twist in the cord and a loose propeller.
  return (t) => {
    hook.rotation.z = .053 * Math.sin(1.68 * t)
    hook.rotation.x = .026 * Math.sin(1.82 * t + .6)
    toy.rotation.y = -.91 + .32 * Math.sin(.51 * t)
    prop.rotation.z = 1.11 + .51 * Math.sin(1.48 * t) + .16 * Math.sin(2.71 * t)
  }
}
