import { Vector3, DoubleSide, Float32BufferAttribute, Group, MeshBasicMaterial, MeshStandardMaterial, ReplaceStencilOp } from 'three'
import { sin, point, world } from './navigation.js'
import { Section, pigmentMap } from './porter-mesh.js'

// A wooden biplane on a thread in the narrow light between the slide
// and the painted pillar. The hook stays fixed under the cutaway ceiling.
export function biplane(scene, shadows) {
  const red = 0xa53621, cream = 0xffdfa6, brass = 0xd99b41, ink = 0x281b1f
  const material = new MeshStandardMaterial({
    vertexColors: true, map: pigmentMap(), side: DoubleSide, roughness: .77,
    stencilWrite: true, stencilRef: 1, stencilZPass: ReplaceStencilOp,
  })
  const toys = new Group()
  toys.name = 'Daycare toys'
  scene.add(toys)
  const hook = new Group()
  hook.name = 'Over the slide'
  hook.position.set(...world(point(382, 249, 174)))
  toys.add(hook)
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

  blocks(toys, material)
  const birds = mobile(toys, material, shadows)
  // Short pendulum swing, slower twist in the cord and a loose propeller.
  return (t) => {
    birds(t)
    hook.rotation.z = .053 * Math.sin(1.68 * t)
    hook.rotation.x = .026 * Math.sin(1.82 * t + .6)
    toy.rotation.y = -.91 + .32 * Math.sin(.51 * t)
    prop.rotation.z = 1.11 + .51 * Math.sin(1.48 * t) + .16 * Math.sin(2.71 * t)
  }
}

// Folded paper over the nap mat. A single spindle turns the whole mobile.
// Each paper bird can twist on its own thread below the crossbar.
function mobile(toys, material, shadows) {
  const bar = new Section(toys, material, 'Nursery mobile')
  bar.position.set(...world(point(609, 327, 225)))
  const brass = 0xe8ad4d, string = 0xc99858
  const rod = (mesh, tint, start, end, width) =>
    mesh.stroke(tint, [start, end], width, undefined, 1, 5, 1)
  bar.oval(brass, 0, 0, 0, 2.1, 1.2, 2.1, 0, 7)
  rod(bar, string, [0, 0, 0], [0, -12, 0], .38)
  rod(bar, 0x985534, [-38, -31, 0], [38, -31, 0], .84)
  for (const side of [-1, 1]) {
    rod(bar, string, [0, -12, 0], [29 * side, -31, 0], .28)
    bar.oval(brass, side * 38, -31, 0, 1.47, 1.47, 1.47, 0, 6)
  }
  for (const y of [-12, -31]) bar.oval(brass, 0, y, 0, 1.7, 2.2, 1.7, 0, 6)
  bar.finish()

  const birds = [
    [-35, 42, 0x48beb9, .85],
    [0, 71, 0xf25a36, -.31],
    [35, 29, 0xfbb942, 3.83],
  ].map(([x, drop, paper, angle]) => {
    const bird = new Section(bar, material, 'Paper crane', x, -31)
    rod(bird, string, [0, 0, 0], [0, 3 - drop, 0], .26)
    bird.oval(brass, 0, 7.8 - drop, 0, 1.15, 1.48, 1.15, 0, 6)
    const size = x === 0 ? 1.21 : 1
    const face = (tint, shade, ...points) => {
      for (const [u, v, z] of points)
        bird.triangles.push(bird.vertex(tint, size * u, size * v - drop, size * z, shade))
    }
    const fold = (shade, ...points) => face(paper, shade, ...points)
    // Leave the edge of the sheet unprinted at the wing tips.
    const wing = (a, b, tip, shade) => {
      const edge = (p, t) => p.map((v, i) => v + t * (tip[i] - v))
      const u = edge(a, .64), v = edge(b, .64)
      const r = edge(a, .74), s = edge(b, .74)
      fold(shade, a, b, v)
      fold(shade, a, v, u)
      face(0xffedbb, shade, u, v, s)
      face(0xffedbb, shade, u, s, r)
      fold(shade, r, s, tip)
    }
    const back = [0, 4, 0], keel = [0, -4, 0], breast = [6, 0, 0], rump = [-6, 0, 0]
    const crest = [9, 11, 0], bill = [14, 7, 0], tail = [-15, 9, 0]
    const outline = [[-3, 0, 0], [5, 0, 0], tail, crest]
    for (const side of [-1, 1]) {
      const hip = [-3, 0, 3 * side], shoulder = [4, 0, 3 * side]
      const neck = [8, 8, .88 * side], spine = [-6, 3, 1.04 * side]
      const tip = [-5, 8, 16 * side]
      outline.push(tip)
      fold(.85, hip, shoulder, keel)
      fold(1.1, hip, back, shoulder)
      fold(.67, rump, hip, keel)
      fold(.72, shoulder, breast, keel)
      fold(.95, back, hip, rump)
      fold(1.21, shoulder, back, breast)
      fold(.85, shoulder, neck, back)
      fold(1.12, shoulder, neck, breast)
      fold(.81, neck, breast, crest)
      fold(1.38, crest, neck, bill)
      fold(.94, neck, back, crest)
      fold(.83, neck, [9, 8.2, 0], bill)
      fold(.91, hip, spine, tail)
      fold(1.12, spine, hip, back)
      fold(.76, spine, back, tail)
      fold(1.32, hip, tail, rump)
      wing(hip, shoulder, tip, 1.53)
      wing([-10, 3, 8 * side], hip, tip, .96)
    }
    bird.rotation.order = 'ZXY'
    bird.finish()
    const folds = outline.map(([x, y, z]) => new Vector3(x * size, y * size - drop, z * size))
    return { bird, angle, folds }
  })
  const tip = new Vector3()
  return (time) => {
    bar.rotation.y = -.29 + .34 * Math.sin(.43 * time)
    for (const { bird, angle } of birds) {
      bird.rotation.z = .057 * Math.sin((1.5 + .05 * angle) * time + angle)
      bird.rotation.y = angle + .42 * Math.sin(.72 * time + angle * 3)
    }
    // Cast the folds onto the mat along the same ray as the light
    // across the porter's coat. The mobile has no independent clock.
    bar.updateWorldMatrix(true, true)
    let k = 0
    for (const { bird, folds } of birds) {
      for (const fold of folds) {
        tip.copy(fold).applyMatrix4(bird.matrixWorld)
        shadows[k++].set(tip.x + 512 - .84 * tip.y, 700 + tip.z * sin + .21 * tip.y)
      }
    }
  }
}

// Small turned and painted blocks on the back edge of the first table.
// Point the long edge along the grain of the painted top.
function blocks(toys, material) {
  const tower = new Section(toys, material, 'Beech blocks')
  tower.position.set(...world(point(257, 449.2, 31)))
  tower.rotation.y = -.73
  const maple = 0xc99157, cream = 0xe8bb7d, red = 0xa83524, blue = 0x2e6264, gold = 0xdf9734
  const edges = [[-1, 1], [1, 1], [1, -1], [-1, -1]]
  function brick(color, x, y, z, w, h, d, angle = 0) {
    const c = Math.cos(angle), s = Math.sin(angle)
    // Thin exposed beech under the lacquer at the rounded edges.
    const layers = [[0, .46, .52], [.33, .16, .91], [h - .36, .16, 1], [h, .45, 1.12]]
    tower.grid(4, 12, (r, i) => {
      const [dy, cut, tone] = layers[r]
      const [sx, sz] = edges[Math.floor(i / 3)]
      const a = i % 3, even = Math.floor(i / 3) % 2 === 0
      const u = sx * (w / 2 - cut + (a === 1 ? .08 : (even ? a === 0 : a === 2) ? .14 : -.41))
      const v = sz * (d / 2 - cut + (a === 1 ? .08 : (even ? a === 2 : a === 0) ? .14 : -.41))
      const wear = (i + 3 * r + Math.floor(x)) % 7 === 0
      return tower.vertex(wear && r === 3 ? maple : color, x + c * u + s * v, y + dy, z + c * v - s * u, tone)
    }, true, true)
  }
  for (const side of [-1, 1]) {
    const x = side * 8.3
    brick(side < 0 ? red : blue, x, 0, 0, 8.6, 8.5, 8.6, .06 * side)
  }
  brick(maple, 0, 8.5, 0, 25, 4, 8.8, -.016)
  brick(blue, -7.7, 12.5, 0, 9, 8.6, 8.6, -.11)
  brick(cream, -7.8, 21.1, 0, 9, 8.6, 8.6, .04)
  tower.loft(red, [[29.7, 5.8, 5.8, 0, .76, -7.8], [30.5, 5.8, 5.8, 0, 1, -7.8],
    [40.6, .43, .43, 0, 1.22, -7.8]], 19)
  tower.oval(gold, -7.8, 40.5, 0, 1.16, 1.21, 1.16, 0, 9)
  tower.loft(gold, [[12.5, 3.9, 3.9, 0, .65, 7], [13, 4.3, 4.3, 0, 1, 7],
    [22.1, 4.3, 4.3, 0, 1, 7], [22.5, 4, 4, 0, 1.24, 7]], 18)
  brick(red, 7, 22.5, 0, 9.6, 3.43, 9.6, -.26)
  tower.oval(0x642721, 6.7, 25.96, .44, 2.67, .09, 2.53, 0, 12)
  tower.oval(cream, 7, 29.48, 0, 3.7, 3.7, 3.7, 0, 14)
  // Faded round windows stamped on the two visible faces.
  for (const [x, y, angle] of [[-7.8, 25.4, .04], [-7.7, 16.8, -.11]]) {
    for (const turn of [angle, angle + Math.PI / 2]) {
      const light = Math.sin(turn), front = Math.cos(turn)
      const face = turn === angle ? 4.37 : 4.57
      const paint = y > 20 ? blue : cream
      // One thin transfer parallel to the side of the block, with a
      // broken ochre keyline around the ink. No raised rim on the stamp.
      tower.grid(4, 16, (j, i, a) => {
        const r = [.02, 1.89, 2.14, 2.69][j]
        const u = r * Math.sin(a)
        const v = r * Math.cos(a)
        const chip = (i + Math.floor(y) + j) % 13 === 0
        return tower.vertex(chip && j > 1 ? maple : j < 2 ? paint : gold,
          x + face * light + u * front, y + v, face * front - u * light, chip ? .74 : .97)
      })
    }
  }
  for (const y of [14.9, 19.8])
    tower.loft(red, [[y, 4.38, 4.38, 0, .78, 7], [y + .75, 4.38, 4.38, 0, 1, 7]], 18)
  tower.finish()

  // The rear window throws two short shadows across the painted tabletop.
  // Let the walnut stain show through the softer outer rings.
  const shade = new Section(tower, new MeshBasicMaterial({
    transparent: true, vertexColors: true, depthWrite: false, side: DoubleSide,
  }), 'Block shadows')
  const rgba = []
  for (const x of [-8.3, 8.3]) {
    shade.grid(4, 16, (row, i, angle) => {
      const r = [.001, .51, .77, 1][row]
      rgba.push(.023, .009, .005, [.86, .64, .29, 0][row])
      return shade.vertex(0xffffff, x + 6.9 * r * Math.sin(angle) - 1.2, .06, 4 + 9.65 * r * Math.cos(angle))
    }, true, false)
  }
  shade.finish()
  shade.geometry.setAttribute('color', new Float32BufferAttribute(rgba, 4))
}
