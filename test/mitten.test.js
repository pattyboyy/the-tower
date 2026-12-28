import test from 'node:test'
import assert from 'node:assert/strict'
import { Color, Mesh, Scene, ShaderMaterial, Texture, Vector3 } from 'three'
import { conversation, stateOf } from '../src/dialogue.js'
import { give, has, outfit } from '../src/items.js'
import { hushed, playCues } from '../src/cues.js'
import { cast } from '../src/npcs/index.js'
import { residentsIn } from '../src/npcs/residents.js'
import { ground, point, world } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import { reading } from '../src/reading.js'
import { things } from '../src/things.js'
import { book, headline, review } from '../src/tasks.js'

const night = (extra = {}) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, knows: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries(cast.map((one) => [one.id, one]))
const thing = Object.fromEntries(things.map((t) => [t.id, t]))
const met = (node, ...visited) => ({ visited: [node, ...visited], node, rolls: {}, flags: {} })
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key)
function go(chat, ...path) {
  for (const key of path) {
    const node = chat.current()
    const i = node.choices.findIndex((c) => c.to === key && !c.leave)
    assert.ok(i >= 0, node.key + ' has no way to ' + key)
    chat.choose(i)
  }
  return chat.current()
}
const names = (p) => review(p).map(headline)
const order54 = (p) =>
  reading({ ...p, facts: { nightKeys: 'signe', night: 'side-door', ...p.facts } })
    .map((l) => l.text)
    .find((l) => /Order 54\./.test(l))
const loft = (facts = {}, extra = {}) =>
  night({
    ...extra,
    facts,
    people: { edith: met('hub', 'hello', 'mittens', 'name'), signe: met('corner', 'daughter'), ...extra.people },
  })

test('Edith goes by the register, and will not have it from a porter', () => {
  const p = loft()
  const edith = conversation(who.edith, p)
  assert.ok(!offers(edith, 'home'))
  assert.match(go(edith, 'out').line, /When it says she’s in, come up and tell me again/)
  assert.ok(names(p).includes('New task: Low C'))
  go(edith, 'hub')
  assert.ok(!offers(edith, 'up') && !offers(edith, 'open') && !offers(edith, 'hers'))
  // Initialled, it still says out, and that was him.
  const kept = conversation(who.edith, loft({ hire: 'kept' }))
  assert.match(go(kept, 'out').thought[1], /You initialled that yourself/)
  // Closed by his own hand, he has to know that she got home.
  const blind = loft({ hire: 'struck' }, { people: { signe: met('corner') } })
  assert.ok(!offers(conversation(who.edith, blind), 'home'))
  for (const hire of ['struck', 'liv']) assert.ok(offers(conversation(who.edith, loft({ hire })), 'home'))
})

test('A call that was cut off has not signed anything in', () => {
  const p = night({
    read: ['hirebook'],
    knows: { post: true, register: true },
    people: { petra: met('hub', 'hello', 'laced', 'who'), edith: met('hub', 'hello', 'mittens', 'name'), signe: met('corner', 'daughter') },
  })
  const phone = things.find((t) => t.id === 'hirephone')
  go(conversation(phone, p), 'order', 'rung', 'figure')
  assert.match(conversation(phone, p).current().line, /nothing yet under IN/)
  assert.ok(!offers(conversation(who.edith, p), 'home') && offers(conversation(who.edith, p), 'out'))
  assert.match(conversation(who.petra, p).current().line, /goes on lacing/)
  go(conversation(phone, p), 'redial', 'signed')
  assert.match(conversation(phone, p).current().line, /one line in ink/)
  assert.ok(offers(conversation(who.edith, p), 'home') && !offers(conversation(who.edith, p), 'out'))
  assert.match(conversation(who.petra, p).current().line, /on its hook with the others/)
})

test('The mitten comes off the key, and he says whether the note does', () => {
  for (const [way, line, left] of [
    ['up', /one pair of blades/, /The low C is off/],
    ['open', /It was only ever the book/, /held down by a hymn book.*open, to anybody/],
  ]) {
    const p = loft({ hire: 'liv' }, { knows: { ending: true } })
    names(p)
    const edith = conversation(who.edith, p)
    const before = p.morale
    assert.match(go(edith, 'home').line, /somebody of eight/)
    assert.equal(p.facts.edith, 'stopped')
    assert.equal(p.facts.loft, undefined)
    assert.match(go(edith, 'stopped').line, /Two bars from the end/)
    assert.match(go(edith, way).line, line)
    assert.equal(p.facts.loft, way === 'up' ? 'quiet' : 'open')
    assert.equal(p.morale, before + 1)
    assert.ok(names(p).includes('Task complete: Low C'))
    assert.match(order54(p), left)
    assert.match(order54(p), /That was my daughter\.”$/, 'she keeps that for the end')
    assert.equal(thing.mittens.when(stateOf(p)), false)
    // And the pair is his to carry.
    go(edith, 'hers')
    assert.ok(has(p, 'mittens') && p.facts.mittens === 'his')
    assert.ok(names(p).includes('New task: Left on the tram'))
    go(edith, 'hub')
    for (const key of ['up', 'open', 'hers', 'drone', 'home']) assert.ok(!offers(edith, key), key)
  }
})

test('If the figure has been finished she hears that, and knows who it is', () => {
  const p = loft({ hire: 'liv', figure: 'finished' })
  assert.match(go(conversation(who.edith, p), 'home', 'up').line, /She’s gone through it/)
  assert.match(order54(p), /The figure has been skated to the end/)
})

test('What is only done, and decides nothing, is not called a final decision', () => {
  const lone = (person, key) => person.nodes[key]
  for (const node of [lone(who.edith, 'home'), lone(who.edith, 'hers'), lone(who.liv, 'rest'), lone(who.signe, 'wool')])
    assert.ok(node.facts && node.aside)
  for (const key of ['up', 'open']) assert.ok(who.edith.nodes[key].facts && !who.edith.nodes[key].aside)
})

test('Signe is given what there is, and it is her that is told or not', () => {
  for (const [items, line, take] of [
    [['mittens'], /I knitted those on the night boat.*hold them/s, /darned/],
    [['scarf'], /I sewed that on so it would come home.*hold it\./s, /brushed/],
    [['scarf', 'mittens'], /I sewed that on.*hold them/s, /darned/],
  ]) {
    const p = night({ people: { signe: met('corner', 'daughter') } })
    assert.ok(!offers(conversation(who.signe, p), 'wool'), 'nothing to give')
    give(p, items)
    const signe = conversation(who.signe, p)
    assert.match(go(signe, 'wool').line, line)
    assert.ok(!has(p, 'scarf') && !has(p, 'mittens'))
    assert.equal(p.facts.wool, 'signe')
    assert.match(go(signe, 'ask').line, take)
    assert.equal(p.knows.signeKnows, true)
    names(p)
    assert.equal(book(p).find((t) => t.id === 'wool').state, 'done')
  }
  // Or she is told, and then there is more of it.
  const p = night({ people: { signe: met('corner', 'daughter') } })
  give(p, 'scarf')
  const signe = conversation(who.signe, p)
  assert.match(go(signe, 'wool', 'inside').line, /Was she any good/)
  // What he says for the skating depends on whether anybody has finished it.
  const said = (facts) =>
    who.signe.nodes.inside.choices.filter((c) => !c.when || c.when(stateOf(night({ facts, people: { liv: met('hub', 'mark') } })))).map((c) => c.text)
  assert.match(said({}).join(), /trying to finish what she started/)
  assert.match(said({ figure: 'finished' }).join(), /finished it for her tonight/)
  assert.equal(said({}).length, 2)
  assert.equal(said({ figure: 'finished' }).length, 2)
  assert.match(go(signe, 'good').line, /I’ll say I’ve found her things/)
  go(signe, 'corner')
  assert.ok(!offers(signe, 'other'))
  give(p, 'mittens')
  assert.match(go(conversation(who.signe, p), 'other').line, /There was a hat/)
  assert.ok(!has(p, 'mittens'))
})

test('On the way out it can still be handed to her at the door', () => {
  const s = (items, facts = {}) => {
    const p = night({ facts })
    if (items.length) give(p, items)
    return stateOf(p)
  }
  const choice = thing.sidedoor.nodes.written.choices.find((c) => c.to === 'wool')
  assert.ok(choice.when(s(['mittens'])) && choice.when(s(['scarf'])))
  assert.ok(!choice.when(s([])) && !choice.when(s(['scarf'], { wool: 'signe' })))
  assert.match(thing.sidedoor.nodes.open.line(s([], { wool: 'signe' })), /something red buttoned inside her collar/)
  assert.doesNotMatch(thing.sidedoor.nodes.open.line(s([])), /red/)
})

test('The mark in the ice, and the ice, are described as they are now', () => {
  const s = (facts) => stateOf(night({ facts }))
  assert.match(thing.figure.intro(s({})), /It stops halfway into a turn/)
  assert.match(thing.figure.intro(s({ figure: 'finished' })), /a single line goes on from there/)
  const first = (facts) => conversation(who.liv, night({ facts })).current().direction
  assert.match(first({}), /to the organ/)
  assert.match(first({ edith: 'stopped' }), /exactly in time with nothing/)
  assert.match(first({ edith: 'stopped', loft: 'open' }), /to the organ/)
})

// One of them alone in the room, with a painting on the wall to copy from.
function studio(room, id) {
  const scene = new Scene()
  const painting = new Mesh(undefined, new ShaderMaterial({ uniforms: { plate: { value: new Texture() } } }))
  scene.add(painting)
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  const person = residentsIn(room).find((one) => one.id === id),
    scale = locations[room].playerScale
  const update = person.model(scene, person, scale)
  person.now = person.sweep = undefined
  if (original === undefined) delete globalThis.document
  else globalThis.document = original
  const find = (name) => scene.getObjectByName(name)
  const root = scene.children.find((c) => c.getObjectByName('Torso'))
  const limbs = ['Shoe', 'Forearm', 'Fingers', 'Torso'].flatMap((name) => root.getObjectsByProperty('name', name))
  const at = (o) => o.getWorldPosition(new Vector3())
  let t = 0,
    last = null
  return {
    person,
    find,
    root,
    where: (name) => at(find(name)),
    apart: (a, b) => at(find(a)).distanceTo(at(typeof b === 'string' ? find(b) : b)) / scale,
    hands: root.getObjectsByProperty('name', 'Fingers'),
    get time() {
      return t
    },
    run(seconds, facts = {}, each = () => {}, { reduced = false, most = 9 } = {}) {
      for (let i = 0; i < Math.round(seconds * 60); i++) {
        t += 1 / 60
        update(t, 1 / 60, { x: 430, y: 440, h: 0 }, false, facts, reduced)
        scene.updateMatrixWorld(true)
        const now = limbs.map(at)
        last?.forEach((v, j) => {
          const d = v.distanceTo(now[j]) / scale
          assert.ok(d < most, `${limbs[j].name} jumps ${d.toFixed(1)} at ${t.toFixed(2)}`)
        })
        last = now
        each(t)
      }
    },
  }
}
const heldKey = 'The mitten on the key',
  spare = 'The other mitten',
  bare = ['Bare keys, on the left', 'Bare keys, on the right']

test('She stops, and the mittens come off the painting and into her hands', () => {
  for (const [way, book, sings] of [
    ['quiet', 20, false],
    ['open', 1.5, true],
  ]) {
    const room = studio('organ', 'edith')
    room.run(20, {}, undefined, { most: 3 })
    assert.ok(![heldKey, spare, ...bare].some((n) => room.find(n).visible), 'they are painted')
    assert.ok(!hushed.has('organ') && !hushed.has('low C'))
    const start = room.find('Hymn book').position.clone()
    // Told, she stops, with a hand flat on the book.
    room.run(3, { edith: 'stopped' }, undefined, { most: 3 })
    assert.ok(hushed.has('organ') && !hushed.has('low C'), 'nothing is playing but the low C')
    assert.ok(room.apart('Hymn book', room.hands[1]) < 9)
    let up = null
    const facts = { edith: 'stopped', loft: way }
    const lifted = room.time
    room.run(
      way === 'quiet' ? 11 : 10,
      facts,
      (t) => {
        // Nothing of hers is in two places, and nothing vanishes.
        for (const [n, patch] of [
          [heldKey, bare[0]],
          [spare, bare[1]],
        ])
          assert.equal(room.find(n).visible, room.find(patch).visible, n + ' at ' + (t - lifted).toFixed(2))
        if (up === null && hushed.has('low C')) up = t - lifted
      },
      { most: 3 },
    )
    assert.equal(up === null, way === 'open')
    if (up !== null) assert.ok(up > 4.5 && up < 5, 'the key comes up as she takes the wool off it')
    assert.equal(hushed.has('organ'), !sings)
    const moved = room.find('Hymn book').position.distanceTo(start)
    assert.ok(way === 'quiet' ? moved > book : moved < book + 1, 'the book has moved ' + moved)
    // The pair is on the bench beside her until he is given it.
    for (const n of [heldKey, spare]) assert.ok(room.find(n).visible && Math.abs(room.find(n).position.y - 28.5) < 1.5)
    let out = 0
    room.run(
      8,
      { ...facts, mittens: 'his' },
      () => {
        if (room.find(spare).visible) out = Math.min(out, room.find(spare).position.z)
      },
      { most: 3 },
    )
    assert.ok(out < -15, 'held out behind her')
    assert.ok(!room.find(heldKey).visible && !room.find(spare).visible)
    assert.ok(bare.every((n) => room.find(n).visible), 'the keys stay clean')
  }
})

test('Asked for the mittens too soon, she finishes putting them down first', () => {
  const room = studio('organ', 'edith')
  room.run(2, { edith: 'stopped' })
  room.run(2, { edith: 'stopped', loft: 'quiet' })
  const facts = { edith: 'stopped', loft: 'quiet', mittens: 'his' }
  room.run(8, facts, undefined, { most: 3 })
  assert.ok(room.find(heldKey).visible)
  room.run(8, facts, undefined, { most: 3 })
  assert.ok(!room.find(heldKey).visible)
})

test('Edith’s pin holds while the garnets swing with her turn to the mittens', () => {
  const room = studio('organ', 'edith')
  const head = room.find('Torso').getObjectByName('Edith Moss')
  const { position, color } = head.geometry.attributes
  const at = (i) => new Vector3().fromBufferAttribute(position, i)
  const v = new Vector3()
  const travel = (i) => head.getVertexPosition(i, v).distanceTo(at(i))

  // Sample the outer end of the hairpin and the lowest point of each stone.
  let pin = -1
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) < 14 || position.getZ(i) > -9) continue
    if (pin < 0 || position.getX(i) > position.getX(pin)) pin = i
  }
  assert.ok(pin >= 0 && position.getX(pin) > 8)
  // Check each garnet separately from the curls and the two swinging
  // earrings. Adjacent facets belong to the same stone.
  const rim = new Color(0x470f21)
  const facets = new Set()
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) <= 14 || position.getZ(i) >= -6) continue
    // Use the dark girdle. The cap has a separate set of normals.
    if (Math.abs(color.getX(i) / color.getY(i) - rim.r / rim.g) < 0.01) facets.add(i)
  }
  const neighbours = new Map([...facets].map((i) => [i, []]))
  const triangles = head.geometry.index.array
  for (let i = 0; i < triangles.length; i += 3) {
    const face = triangles.subarray(i, i + 3)
    for (const j of face) if (facets.has(j)) neighbours.get(j).push(...face)
  }
  const tips = []
  while (facets.size) {
    const leaf = new Set([facets.values().next().value])
    for (const i of leaf) {
      facets.delete(i)
      for (const j of neighbours.get(i)) if (facets.has(j)) leaf.add(j)
    }
    const farthest = [...leaf].reduce((a, b) => at(a).distanceTo(at(pin)) > at(b).distanceTo(at(pin)) ? a : b)
    assert.ok(at(farthest).distanceTo(at(pin)) < 7)
    tips.push(farthest)
  }
  assert.equal(tips.length, 3)
  const stones = head.userData.drops.map(([start, end]) => {
    let tip = -1
    for (let i = start; i < end; i++) {
      if (color.getX(i) < 4 * color.getY(i)) continue
      if (tip < 0 || position.getY(i) < position.getY(tip)) tip = i
    }
    assert.ok(tip >= 0 && position.getY(tip) < 0)
    return tip
  })
  assert.equal(stones.length, 2)
  assert.ok(position.getX(stones[0]) * position.getX(stones[1]) < 0)

  const facts = { loft: 'quiet' }
  let swing = 0
  room.run(11, facts, () => {
    assert.equal(travel(pin), 0)
    for (const tip of tips) assert.equal(travel(tip), 0)
    swing = Math.max(swing, Math.min(...stones.map(travel)))
  })
  assert.ok(swing > 0.05 && swing < 1)
  room.run(1, facts, () => {
    for (const i of stones) assert.equal(travel(i), 0)
  }, { reduced: true })
})

test('Edith’s gold cord follows both shoulders from the garnet to the frill', () => {
  const room = studio('organ', 'edith')
  const { position, color } = room.find('Torso').geometry.attributes
  // The baked shadow changes the value but preserves the pigment ratios.
  const tinted = (hex) => {
    const { r, g, b } = new Color(hex)
    return (i) => Math.abs(color.getY(i) / color.getX(i) - g / r) < .001 &&
      Math.abs(color.getZ(i) / color.getX(i) - b / r) < .001
  }
  const back = Array.from({ length: position.count }, (_, i) => i)
    .filter((i) => position.getZ(i) < 0 && position.getY(i) > 22)
  const cloth = back.filter(tinted(0x502436))
  const cord = back.filter(tinted(0xc18858))
  const at = (i) => new Vector3().fromBufferAttribute(position, i)
  const stitches = []
  for (const side of [-1, 1]) {
    const half = cord.filter((i) => position.getX(i) * side > 0)
    assert.ok(half.some((i) => position.getY(i) < 25.5 && Math.abs(position.getX(i)) < 1.5))
    assert.ok(half.some((i) => position.getY(i) > 34 && Math.abs(position.getX(i)) < 1.5))
    const tip = half.reduce((a, b) => side * (position.getX(a) - position.getX(b)) > 0 ? a : b)
    const p = at(tip)
    assert.ok(side * p.x > 8)
    const base = cloth.reduce((a, b) => at(a).distanceTo(p) < at(b).distanceTo(p) ? a : b)
    stitches.push({ tip, base, p })
  }
  let travel = 0
  room.run(4, {}, () => {
    for (const { tip, base, p } of stitches) {
      travel = Math.max(travel, at(tip).distanceTo(p))
      assert.ok(at(tip).distanceTo(at(base)) < 1.6)
    }
  })
  assert.ok(travel > .5)
})

test('Edith lands on both painted manuals without playing through the red mitten', () => {
  const room = studio('organ', 'edith')
  const planes = [
    { hits: 0, low: 452.35, high: 453.8 },
    { hits: 0, low: 440.4, high: 441.7 },
  ]
  const v = new Vector3()
  const point = new Vector3()
  const tip = new Vector3()
  const previous = new Map()
  // Cover all four bars, including the excursion to the stops.
  room.run(28, {}, (t) => {
    const beat = t * 2.35 + 0.087 * Math.sin(t * 1.86) + 0.052 * Math.sin(t * 0.69)
    const strike = Math.abs(beat - Math.round(beat)) < 0.049
    for (const hand of room.hands) {
      const { position } = hand.geometry.attributes
      const { tips } = hand.userData
      if (!previous.has(hand)) previous.set(hand, new Map())
      const last = previous.get(hand)
      tip.y = Infinity
      for (const start of tips) {
        point.set(0, 0, 0)
        for (let i = start; i < start + 9; i++) point.add(v.fromBufferAttribute(position, i))
        point.multiplyScalar(1 / 9).applyQuaternion(hand.quaternion).add(hand.position)
        if (last.has(start)) assert.ok(last.get(start).distanceTo(point) < 3, 'finger jumps at ' + t)
        else last.set(start, new Vector3())
        last.get(start).copy(point)
        if (point.y < tip.y) tip.copy(point)
      }
      if (!strike) continue
      const h = hand.position.y
      const row = h < 56 ? 0 : h > 62 && h < 63 ? 1 : -1
      if (row < 0) continue
      const p = ground(tip.applyMatrix4(room.root.matrixWorld))
      // The ivory fronts follow the same slope as the repair under the mittens.
      const edge = p.y + 0.435 * p.x
      assert.ok(p.x > 306 && p.x < 339)
      assert.ok(edge > planes[row].low && edge < planes[row].high, 'missed key at ' + t)
      planes[row].hits++
    }
  })
  assert.ok(planes[0].hits > 150 && planes[1].hits > 25)
})

test('The clean keys lie flat against the painting, where the mittens were', () => {
  const room = studio('organ', 'edith')
  room.run(0.1, { loft: 'quiet' })
  for (const [name, x, y] of [
    [bare[0], 318, 323],
    [bare[1], 351, 313],
  ]) {
    const { position, uv, color } = room.find(name).geometry.attributes
    let near = Infinity
    for (let i = 0; i < position.count; i++) {
      const p = ground(new Vector3().fromBufferAttribute(position, i))
      near = Math.min(near, Math.hypot(p.x - x, p.y - y))
      assert.ok(p.x > 285 && p.x < 380 && p.y > 270 && p.y < 350)
      assert.ok(uv.getX(i) > 0 && uv.getX(i) < 1 && uv.getY(i) > 0 && uv.getY(i) < 1)
    }
    assert.ok(near < 25, name + ' is ' + near + ' away')
    assert.equal(color.itemSize, 4, 'soft at the edges')
    assert.ok(room.find(name).material.map)
  }
})

test('Petra takes no. 26 to its hook and has nothing in her hands', () => {
  const room = studio('skates', 'petra')
  const boot = 'Rental no. 26',
    hook = 'The hook for no. 26'
  room.run(30, {})
  assert.ok(room.apart(boot, room.hands[0]) < 14)
  const kept = room.time
  room.run(10, { hire: 'kept' })
  room.run(20, { hire: 'liv', call: 'open' })
  assert.ok(room.time > kept && room.apart(boot, room.hands[0]) < 14, 'initialled, or with Gothenburg still on the line, it is out')
  let hung = null
  let last = room.where(boot)
  const began = room.time
  room.run(40, { hire: 'struck' }, (t) => {
    const now = room.where(boot)
    assert.ok(now.distanceTo(last) < 4, 'the boot jumps at ' + (t - began))
    if (hung === null && room.apart(boot, hook) < 28 && now.distanceTo(last) < 1e-5) hung = t - began
    last = now
  })
  assert.ok(hung !== null && hung < 32, 'hung after ' + hung)
  const rest = room.where(boot)
  room.run(60, { hire: 'struck' }, () => {
    assert.ok(room.where(boot).distanceTo(rest) < 1e-3)
    assert.ok(!room.find('Suede polishing cloth').visible && !room.find('Waxed lace').visible)
  })
  // It hangs on the wall behind her, clear of the counter.
  const place = ground(rest)
  assert.ok(place.x > 385 && place.x < 405)
})

test('The lace keeps its gauge, follows the pinch and falls clear of the hand during the offer', () => {
  const room = studio('skates', 'petra')
  const boot = room.find('Rental no. 26')
  const lace = room.find('Waxed lace')
  const p = lace.geometry.attributes.position
  const ring = (i) => {
    const a = new Vector3().fromBufferAttribute(p, i)
    const b = new Vector3().fromBufferAttribute(p, i + 3)
    return lace.localToWorld(a.lerp(b, 0.5))
  }
  const a = new Vector3(), b = new Vector3()
  let pulls = 0, loose = 0
  room.run(23, {}, () => {
    const palm = boot.worldToLocal(room.hands[1].getWorldPosition(a))
    const tip = boot.worldToLocal(ring(p.count - 6))
    if (palm.y > 20) {
      assert.ok(tip.distanceTo(palm) < 0.5)
      pulls++
    }
    if (palm.y < 4) {
      assert.ok(tip.z > 4 && tip.y < 8 && tip.distanceTo(palm) > 5)
      loose++
    }
    for (let i = 0; i < p.count - 12; i += 6) {
      const d = lace.localToWorld(a.fromBufferAttribute(p, i)).distanceTo(lace.localToWorld(b.fromBufferAttribute(p, i + 3)))
      assert.ok(Math.abs(d / boot.getWorldScale(a).x - 0.49) < 0.001)
    }
  })
  assert.ok(pulls > 100 && loose > 60)
})

test('Both signatures leave the hanging loop on the hook through reduced-motion changes', () => {
  for (const hire of ['liv', 'struck']) {
    const room = studio('skates', 'petra')
    const loop = room.find('Laces in a loop'), hook = room.find('The hook for no. 26')
    const seated = () => {
      assert.ok(loop.visible)
      assert.ok(!room.find('Waxed lace').visible)
      const knot = loop.localToWorld(new Vector3(-8.45, 24.68, 0))
      assert.ok(hook.worldToLocal(knot).distanceTo(new Vector3(0, 0.88, 2.64)) < 0.001)
    }
    room.run(8.5)
    room.run(hire === 'liv' ? 1.5 : 7, { hire })
    room.run(0.2, { hire }, seated, { reduced: true, most: Infinity })
    room.run(0.2, { hire }, seated, { most: Infinity })
  }
})

test('Liv Åström goes through the mark, and the line she cuts stays in the ice', () => {
  const room = studio('rink', 'liv')
  const line = 'The rest of the figure'
  const k = locations.rink.playerScale
  const mark = new Vector3(...world(point(435, 288)))
  const near = () => {
    const d = room.where('Liv Åström').sub(mark)
    return Math.hypot(d.x, d.z) / k
  }
  // An arm coming down out of the spin is the fastest thing in the building.
  const quick = { most: 12 }
  let least = Infinity
  room.run(36, {}, () => (least = Math.min(least, near())), quick)
  assert.ok(least > 60, 'she turns short of it, by ' + least)
  assert.ok(!room.find(line).visible)
  least = Infinity
  let drawn = 0
  const facts = { figure: 'finished' }
  room.run(32, facts, () => {
    least = Math.min(least, near())
    const { count } = room.find(line).geometry.drawRange
    if (room.find(line).visible) {
      assert.ok(count >= drawn, 'it is never taken back')
      drawn = count
    }
  }, quick)
  assert.ok(least < 45, 'over it, ' + least)
  assert.equal(drawn, room.find(line).geometry.index.count)
  room.run(60, facts, () => assert.ok(room.find(line).visible), quick)
  // With nobody at the organ there is nothing to play down here either.
  const heard = () => {
    const out = []
    for (let t = 0; t < 18; t += 0.1) playCues('rink', t, t + 0.1, (...cue) => out.push(cue))
    return out.length
  }
  assert.ok(heard() > 0)
  room.run(0.1, { ...facts, edith: 'stopped' }, undefined, quick)
  assert.equal(heard(), 0)
  room.run(0.1, { ...facts, edith: 'stopped', loft: 'open' }, undefined, quick)
  assert.ok(heard() > 0)
})

test('Both sides of the final cut taper together and keep the same frost after a motion change', () => {
  const room = studio('rink', 'liv')
  const line = room.find('The rest of the figure')
  const { position, score } = line.geometry.attributes
  assert.equal(position.count, score.count)
  const width = (i) => new Vector3().fromBufferAttribute(position, i)
    .distanceTo(new Vector3().fromBufferAttribute(position, i + 1))
  for (let i = 0; i < score.count; i += 2) {
    assert.equal(score.getX(i), -1)
    assert.equal(score.getX(i + 1), 1)
    assert.equal(score.getY(i), score.getY(i + 1))
    if (i) assert.ok(score.getY(i) > score.getY(i - 2))
  }
  assert.equal(width(0), 0)
  assert.equal(width(score.count - 2), 0)
  assert.ok(width(60) > 0)
  const profile = score.array.slice()
  const facts = { figure: 'finished' }
  room.run(0.2, facts, undefined, { reduced: true, most: Infinity })
  assert.equal(line.geometry.drawRange.count, line.geometry.index.count)
  room.run(0.2, facts, undefined, { most: Infinity })
  assert.deepEqual(score.array, profile)
})

test('Shavings come from loaded edges, settle before the spin and leave no spray in reduced motion', () => {
  const room = studio('rink', 'liv')
  const round = room.find('Blade tracings')
  const ending = room.find('The end of the figure')
  for (const mesh of [round, ending]) {
    const { position, cut, flight } = mesh.geometry.attributes
    assert.equal(position.count, flight.count)
    assert.equal(cut.count, flight.count)
    assert.ok(flight.array.every(Number.isFinite))
    let edge, grains = 0
    for (let i = 0; i < flight.count;) {
      if (flight.getW(i) === 0) {
        edge = i
        i += 2
        continue
      }
      assert.ok(cut.getZ(edge) > 0)
      const born = cut.getX(i)
      assert.ok(Math.abs(born - cut.getX(edge)) <= 1 / 60 + 1e-6)
      const mid = new Vector3().fromBufferAttribute(position, edge)
        .lerp(new Vector3().fromBufferAttribute(position, edge + 1), 0.5)
      assert.ok(Math.abs(mid.x - position.getX(i)) < 0.0001)
      assert.ok(Math.abs(mid.z - position.getZ(i)) < 0.0001)
      if (mesh === round) assert.ok(born < 7.85 || born > 10.15)
      grains++
      i += 4
    }
    assert.ok(grains > 0)
    // Every triangle is either a patch of frost or part of a flying chip.
    const index = mesh.geometry.index.array
    for (let i = 0; i < index.length; i += 3) {
      const size = flight.getW(index[i])
      assert.equal(flight.getW(index[i + 1]), size)
      assert.equal(flight.getW(index[i + 2]), size)
    }
  }
  room.run(0.1, { figure: 'finished' }, undefined, { reduced: true })
  assert.ok(!round.visible && !ending.visible)
  assert.ok(room.find('The rest of the figure').visible)
})

test('The ice follows both skates and rests with Liv under reduced motion', () => {
  const room = studio('rink', 'liv')
  const image = room.find('Skater reflection')
  const positions = image.geometry.getAttribute('position')
  const check = () => {
    assert.ok(image.position.distanceTo(room.root.position) < 1e-6)
    assert.ok(positions.array.every(Number.isFinite))
    assert.equal(image.material.depthWrite, false)
    for (let j = 0; j < positions.count; j++) {
      assert.ok(Math.abs(positions.getY(j) - 0.14) < 1e-5)
    }
  }
  room.run(1, {}, check)
  const moving = positions.array.slice()
  room.run(1, {}, check)
  assert.notDeepEqual(positions.array, moving)
  const still = studio('rink', 'liv')
  const mesh = still.find('Skater reflection')
  still.run(0.1, {}, undefined, { reduced: true })
  const held = mesh.geometry.getAttribute('position').array.slice()
  still.run(1, {}, undefined, { reduced: true })
  assert.deepEqual(mesh.geometry.getAttribute('position').array, held)
})

test('Whoever is talking to her is shown all of what she skates', () => {
  const room = studio('rink', 'liv')
  const inside = () => {
    const { now, sweep } = room.person
    for (const k of ['x', 'y']) assert.ok(now[k] > sweep[k][0] - 0.5 && now[k] < sweep[k][1] + 0.5, k + ' at ' + room.time)
  }
  const quick = { most: 12 }
  room.run(20, {}, inside, quick)
  const usual = room.person.sweep
  assert.ok(usual.x[1] < 410)
  // The ending goes out past the mark, and the shot has to have room for it.
  let furthest = 0
  room.run(
    40,
    { figure: 'finished' },
    () => {
      inside()
      furthest = Math.max(furthest, room.person.now.x)
    },
    quick,
  )
  assert.ok(furthest > 540 && room.person.sweep.x[1] >= furthest - 0.5)
  // Standing still she is framed like anybody else.
  room.run(0.1, { figure: 'finished' }, undefined, { reduced: true, most: Infinity })
  assert.equal(room.person.sweep, null)
})

test('Coming back in finds it over, with or without motion', () => {
  for (const reduced of [false, true]) {
    const organ = studio('organ', 'edith')
    organ.run(0.2, { edith: 'stopped', loft: 'quiet', mittens: 'his' }, undefined, { reduced })
    assert.ok(!organ.find(heldKey).visible && !organ.find(spare).visible && organ.find(bare[0]).visible)
    assert.ok(organ.find('Hymn book').position.y < 30, 'on the bench')
    assert.ok(hushed.has('low C') && hushed.has('organ'))
    const left = studio('organ', 'edith')
    left.run(0.2, { edith: 'stopped', loft: 'open' }, undefined, { reduced })
    assert.ok(left.find(heldKey).visible && left.find('Hymn book').position.y > 45)
    assert.ok(!hushed.has('low C') && !hushed.has('organ'))
    const skates = studio('skates', 'petra')
    skates.run(0.2, { hire: 'liv' }, undefined, { reduced })
    assert.ok(skates.apart('Rental no. 26', 'The hook for no. 26') < 28)
    const rink = studio('rink', 'liv')
    rink.run(0.2, { figure: 'finished' }, undefined, { reduced })
    const { drawRange, index } = rink.find('The rest of the figure').geometry
    assert.ok(rink.find('The rest of the figure').visible && drawRange.count === index.count)
  }
})

test('Edith turns the first cuff gradually and both palms hang clear of each other', () => {
  const room = studio('organ', 'edith')
  room.run(0.3)
  room.run(2, { edith: 'stopped' })
  const facts = { edith: 'stopped', loft: 'quiet' }
  const first = room.find(heldKey), other = room.find(spare)
  let last, paired = 0
  function checkPair() {
    const gap = other.position.clone().sub(first.position).applyQuaternion(first.quaternion.clone().invert())
    assert.ok(gap.y > 2.48 && gap.y < 2.65)
    const cuff = (m) => new Vector3(0, 0, -6.4).applyQuaternion(m.quaternion).add(m.position)
    assert.ok(cuff(first).distanceTo(cuff(other)) < 2.75)
    paired++
  }
  const start = room.time
  room.run(10, facts, (t) => {
    if (!first.visible) return
    if (last) assert.ok(first.quaternion.angleTo(last) < 0.15)
    last = first.quaternion.clone()
    if (t - start > 6.85 && t - start < 7.9) checkPair()
  })
  room.run(5, { ...facts, mittens: 'his' }, (t) => {
    if (t - start > 12.2 && first.visible && other.visible) checkPair()
  })
  assert.ok(paired > 190)
})

test('Edith’s two gold rows follow the wool around each wrist as she plays', () => {
  const room = studio('organ', 'edith')
  const arms = room.root.getObjectsByProperty('name', 'Shoulder')
  assert.equal(arms.length, 2)
  const gold = new Color(0xe3ac59)
  const bands = arms.map(({ geometry }) => {
    const { color } = geometry.attributes
    const rows = []
    for (let i = 0; i < color.count; i += 28) {
      const complete = Array.from({ length: 28 }, (_, j) => {
        const k = i + j, scale = color.getX(k) / gold.r
        return scale > 0 && Math.abs(color.getY(k) - scale * gold.g) < 1e-5 &&
          Math.abs(color.getZ(k) - scale * gold.b) < 1e-5
      }).every(Boolean)
      if (complete) rows.push(i)
    }
    assert.equal(rows.length, 4)
    assert.ok(rows[2] - rows[1] > 28, 'plum wool separates the two bands')
    return rows
  })
  const a = new Vector3(), b = new Vector3()
  room.run(1.6, {}, () => {
    for (const [side, arm] of arms.entries()) {
      const attr = arm.geometry.attributes.position
      for (const start of bands[side]) {
        for (let i = 0; i < 28; i++) {
          a.fromBufferAttribute(attr, start + i)
          b.fromBufferAttribute(attr, start + (i + 1) % 28)
          const gap = a.distanceTo(b)
          assert.ok(gap > 0.35 && gap < 1.4)
        }
      }
    }
  })
})

test('The hymn book ribbon bends without stretching and rests on the bench after the lift', () => {
  const room = studio('organ', 'edith')
  room.run(.12)
  const { position } = room.find('Hymn book').geometry.attributes
  const start = position.count - 27
  const rest = position.array.slice(start * 3)
  const tip = position.count - 1
  const a = new Vector3(), b = new Vector3()
  let low = 0, swing = 0
  room.run(5, { loft: 'quiet' }, () => {
    for (let i = start; i < start + 3; i++) {
      a.fromBufferAttribute(position, i)
      assert.ok(a.distanceTo(b.fromArray(rest, (i - start) * 3)) < .0001)
    }
    for (const side of [0, 2]) {
      for (let i = start + 3 + side; i <= tip; i += 3) {
        a.fromBufferAttribute(position, i)
        b.fromBufferAttribute(position, i - 3)
        assert.ok(Math.abs(a.distanceTo(b) - .49) < .0001)
      }
    }
    low = Math.min(low, position.getY(tip))
    swing = Math.max(swing, Math.abs(rest.at(-1) - position.getZ(tip)))
  })
  assert.ok(low < -2.7 && swing > .35)
  assert.deepEqual(position.array.slice(start * 3), rest)
  const still = studio('organ', 'edith')
  still.run(.2, { loft: 'quiet' }, undefined, { reduced: true })
  const resting = still.find('Hymn book').geometry.attributes.position
  assert.deepEqual(resting.array.slice(start * 3), rest)
})
