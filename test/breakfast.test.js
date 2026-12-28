import test from 'node:test'
import assert from 'node:assert/strict'
import { Color, Mesh, Raycaster, Scene, ShaderMaterial, Texture, Vector3 } from 'three'
import { conversation, stateOf } from '../src/dialogue.js'
import { give, has, outfit } from '../src/items.js'
import { cast, peopleIn, personAt } from '../src/npcs/index.js'
import { visits } from '../src/npcs/residents.js'
import { distance, ground } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import { bell, lampsDown } from '../src/locks.js'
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
const state = (p, id) => book(p).find((t) => t.id === id)?.state
const B7 = (p) =>
  reading({ ...p, facts: { nightKeys: 'signe', night: 'side-door', ...p.facts } })
    .map((l) => l.text)
    .find((l) => /Order B7\./.test(l))
// He knows whose the pear is, and she has said it goes cold.
const cellar = (facts, extra = {}) => night({ ...extra, facts, people: { bengt: met('hub', 'hello', 'label', 'which'), ...extra.people } })
const flat = (facts = {}, extra = {}) =>
  night({
    ...extra,
    facts: { pear: 'roof', bengt: 'gone', ...facts },
    people: {
      bengt: met('hub', 'hello', 'label', 'which', 'roof', 'table'),
      frida: met('hub', 'hello', 'pear'),
      ...extra.people,
    },
  })

test('Told to stop, he has the good one himself, and says what it was like', () => {
  const p = cellar({}, { knows: { post: true } })
  const bengt = conversation(who.bengt, p)
  const before = p.morale
  assert.match(go(bengt, 'order', 'struck', 'best').line, /That’s a good pear/)
  assert.equal(p.facts.best, 'bengt')
  assert.equal(p.morale, before + 1)
  assert.match(go(bengt, 'word').line, /Every night, you tell him/)
  assert.match(B7(p), /B\. Granlund ate it/)
  assert.doesNotMatch(B7(cellar({ pear: 'struck' })), /ate it/)
})

test('The relief has the relief’s pear, and there is half of it for him', () => {
  const p = cellar({ pear: 'relief' }, { health: 3, people: { signe: met('corner', 'daughter') } })
  assert.ok(!offers(conversation(who.signe, p), 'pear'), 'he is not carrying one')
  give(p, 'pear')
  names(p)
  assert.equal(state(p, 'conference'), 'open')
  const signe = conversation(who.signe, p)
  go(signe, 'pear')
  assert.equal(p.facts.fed, 'signe')
  assert.ok(!has(p, 'pear'))
  assert.ok(names(p).includes('Task complete: Two hands, porter'))
  // And he hears what she is called.
  p.people.bengt = met('after', 'hello', 'hub', 'label', 'which', 'relief')
  const bengt = conversation(who.bengt, p)
  assert.match(go(bengt, 'had', 'spell').line, /FOR S\. LINDHOLM/)
  assert.equal(p.facts.saucer, 'lindholm')
})

test('Asked at the table what she is called, he writes it in his cap', () => {
  const p = flat({ pear: 'relief', fed: 'signe' })
  const bengt = conversation(who.bengt, p)
  assert.match(go(bengt, 'had').line, /He looks at his cap/)
  assert.ok(!offers(bengt, 'spell') && offers(bengt, 'band'))
  assert.match(go(bengt, 'band').line, /inside the band/)
  assert.equal(p.facts.saucer, undefined, 'the saucers are across the way')
  go(bengt, 'hub')
  assert.ok(!offers(bengt, 'had'))
})

test('He eats it, or he is asked for another and has to whistle', () => {
  const p = cellar({ pear: 'relief' }, { people: { bengt: met('after', 'hello', 'hub', 'relief') } })
  const bengt = conversation(who.bengt, p)
  assert.match(go(bengt, 'ate').line, /Was it good/)
  go(bengt, 'another')
  assert.ok(has(p, 'pear'))
  assert.ok(!offers(conversation(who.bengt, p), 'ate'))
})

test('He does not go to breakfast until the pear is seen to', () => {
  const wants = (facts, frida) =>
    cellar(facts, { knows: { toastFor: true }, people: { bengt: met('goup', 'hello', 'toast', 'isnt'), ...(frida && { frida: met('hub', 'pear') }) } })
  const next = (p) => {
    p.people.bengt.node = 'goup'
    const nodes = who.bengt.nodes.goup.choices.filter((c) => !c.when || c.when(stateOf(p, p.people.bengt)))
    return nodes.map((c) => c.to)
  }
  assert.ok(next(wants({})).includes('halfpast') && !next(wants({})).includes('wash'))
  assert.ok(!next(wants({ pear: 'roof' })).includes('wash'), 'it has not got there yet')
  for (const p of [wants({ pear: 'struck' }), wants({ pear: 'relief' }), wants({ pear: 'roof' }, true)]) assert.ok(next(p).includes('wash'))
})

test('It takes three goes: him to the chair, her down the ladder, and the toast', () => {
  const p = cellar({ pear: 'roof' }, { people: { frida: met('hub', 'hello', 'pear') } })
  names(p)
  assert.equal(state(p, 'cold'), 'open')
  const steps = () => book(p).find((t) => t.id === 'cold').steps.filter(([, done]) => done).length
  assert.equal(steps(), 0)
  assert.ok(!who.bengt.away(p.facts))
  go(conversation(who.bengt, p), 'cold')
  assert.ok(who.bengt.away(p.facts) && steps() === 1)
  assert.equal(thing.toast.when(stateOf(p)), false, 'it is somebody’s breakfast now')
  // The same conversation goes on at the table.
  const seated = peopleIn('beekeeper').find((one) => one.id === 'bengt')
  const bengt = conversation(seated, p)
  assert.equal(bengt.current().key, 'table')
  assert.match(go(bengt, 'waiting').line, /I’d not want to shout/)
  go(bengt, 'tell')
  assert.match(go(conversation(who.frida, p), 'sat').line, /<i>sat down<\/i>/)
  assert.ok(who.frida.away(p.facts) && steps() === 2)
  const both = conversation(seated, p)
  assert.equal(both.current().key, 'both')
  assert.ok(!offers(both, 'bite'), 'somebody has to do something first')
  const before = p.morale
  go(both, 'pour', 'bite')
  assert.equal(p.facts.coffee, 'poured')
  assert.equal(p.facts.table, 'sat')
  assert.equal(p.morale, before + 1)
  assert.ok(names(p).includes('Task complete: It goes cold'))
  assert.match(conversation(seated, p).current().line, /on the other half/)
})

test('She can be told he is there without his having asked', () => {
  const p = flat()
  assert.match(go(conversation(who.frida, p), 'wont').line, /In a shirt/)
  assert.equal(p.facts.frida, 'down')
})

test('Nothing said at the table has a sack, a tray or a watering can in it', () => {
  const p = flat({ frida: 'down', table: 'sat', pledge: 'returned', strikeReport: 'cleared' }, { knows: { toastFor: true, toast: true, blotter: true } })
  const cellarOnly = ['cold', 'toast', 'label', 'order', 'laid', 'wash', 'after']
  const roofOnly = ['moths', 'stuck', 'toast', 'ate', 'fun', 'sat', 'wont', 'pear']
  for (const [id, never] of [
    ['bengt', cellarOnly],
    ['frida', roofOnly],
  ]) {
    const seen = new Set()
    const { nodes } = who[id]
    const visit = (key) => {
      if (seen.has(key)) return
      seen.add(key)
      assert.ok(!never.includes(key), id + '/' + key + ' can be reached from the table')
      const memory = p.people[id]
      memory.node = key
      const s = stateOf(p, memory)
      const said = [nodes[key].line, nodes[key].direction]
        .map((x) => (typeof x === 'function' ? x(s) : x ?? ''))
        .join(' ')
      assert.doesNotMatch(said, /\b(sack|tray|apron on|the can|pot|fern|fountain|saucer by)\b/, id + '/' + key)
      for (const c of nodes[key].choices) if (c.to && !c.check && (!c.when || c.when(s))) visit(c.to)
    }
    visit('hub')
    assert.ok(seen.has('watch'))
  }
})

test('Both of them were at the fire, and she counted', () => {
  const p = flat({ frida: 'down' })
  const frida = peopleIn('beekeeper').find((one) => one.id === 'frida')
  const said = go(conversation(frida, p), 'picket').others
  assert.deepEqual(said.map(([name]) => name), ['Bengt Granlund', 'Frida Östman'])
  assert.equal(go(conversation(who.frida, night({ people: { frida: met('hub', 'hello') } })), 'picket').others?.length ?? 0, 0)
})

test('The twentieth moth comes out at twenty to midnight, wherever she is', () => {
  const at = (minutes, facts) => night({ minutes, facts, people: { frida: met('hub', 'hello', 'pear', 'watch', 'twentieth'), bengt: met('hub', 'table') } })
  assert.ok(!offers(conversation(who.frida, at(lampsDown, {})), 'moth'))
  assert.match(conversation(who.frida, at(lampsDown, { frida: 'down', bengt: 'gone', table: 'sat' })).current().line, /twig in her hatband/)
  for (const [facts, where, others] of [
    [{}, /on the leaf/, 1],
    [{ frida: 'down', bengt: 'gone', table: 'sat' }, /under the lamp/, 4],
  ]) {
    const p = at(bell, facts)
    const before = p.morale
    const node = go(conversation(who.frida, p), 'moth')
    assert.match(node.direction, where)
    assert.match(node.line, /“Twenty,” says Frida/)
    assert.match(node.others.at(-1)[1], /comes down on her hat/)
    assert.equal(p.facts.moth, 'out')
    assert.equal(node.others?.length ?? 0, others)
    assert.equal(p.morale, before + 1)
    assert.equal(p.minutes, bell)
    assert.ok(!offers(conversation(who.frida, p), 'moth'))
  }
  // Only if she has worked out what she has been missing.
  const p = night({ minutes: bell, people: { frida: met('hub', 'hello') } })
  assert.ok(!offers(conversation(who.frida, p), 'moth'))
})

test('Whoever goes to another room is the same person there, and never in both', () => {
  for (const person of visits) {
    const home = who[person.id]
    assert.equal(person.nodes, home.nodes)
    assert.ok(!cast.includes(person) && peopleIn(person.room).includes(person))
    for (const facts of [{}, { bengt: 'gone' }, { bengt: 'gone', frida: 'down' }])
      assert.notEqual(home.away(facts), person.away(facts), person.id + ' with ' + JSON.stringify(facts))
    const { navigation, exits } = locations[person.room]
    assert.equal(personAt(person.room, person.look.x, person.look.y - person.height * 0.6), person)
    assert.ok(distance(person.look, person.spot) > 40)
    for (const exit of exits) assert.deepEqual(navigation.route(exit.arrival, person.spot).at(-1), person.spot)
    assert.ok(!navigation.walkable || !navigation.walkable(person.look), 'nobody can walk through ' + person.id)
  }
  // Two people talked to at one table do not have to be talked to from one spot.
  const [a, b] = visits
  assert.ok(distance(a.spot, b.spot) > 4)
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
  const person = peopleIn(room).find((one) => one.id === id),
    scale = locations[room].playerScale
  const update = person.model(scene, person, scale)
  if (original === undefined) delete globalThis.document
  else globalThis.document = original
  const find = (name) => scene.getObjectByName(name)
  const root = scene.children.find((c) => c.getObjectByName('Torso'))
  const limbs = ['Shoe', 'Forearm', 'Fingers', 'Torso'].flatMap((name) => root.getObjectsByProperty('name', name))
  const at = (o) => o.getWorldPosition(new Vector3())
  let t = 0,
    last = null
  const seen = (name) => {
    for (let o = find(name); o; o = o.parent) if (!o.visible) return false
    return true
  }
  return {
    person,
    scale,
    find,
    root,
    seen,
    where: (name) => at(typeof name === 'string' ? find(name) : name),
    apart: (a, b) => at(find(a)).distanceTo(at(typeof b === 'string' ? find(b) : b)) / scale,
    hands: root.getObjectsByProperty('name', 'Fingers'),
    get time() {
      return t
    },
    run(seconds, facts = {}, each = () => {}, { reduced = false, most = 6 } = {}) {
      for (let i = 0; i < Math.round(seconds * 60); i++) {
        t += 1 / 60
        update(t, 1 / 60, { x: 430, y: 440, h: 0 }, false, facts, reduced)
        scene.updateMatrixWorld(true)
        // Somebody who is not in the room has nowhere to jump from.
        const now = root.visible ? limbs.map(at) : null
        if (now)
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

test('The empty lift borrows only clean stone and restores the painted saucer on reset', () => {
  const room = studio('harvest', 'bengt')
  const floor = room.find('Lift floor')
  const { uv, color } = floor.geometry.attributes
  const point = new Vector3()
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i) * 6144, v = (1 - uv.getY(i)) * 3072
    assert.ok(u > 1006 && u < 1062 && v > 2326 + 0.43 * (u - 1005) && v < 2560 - 0.4 * (u - 1005))
    point.fromBufferAttribute(color, i)
    assert.ok(Number.isFinite(point.lengthSq()))
  }
  for (const pear of ['struck', 'relief', 'roof']) {
    room.run(0.1, { pear })
    assert.ok(room.seen('Lift floor') && room.seen('Skirting'))
    room.run(0.1)
    assert.ok(!room.seen('Lift floor') && !room.seen('Skirting'))
  }
})

test('Bengt cradles the paper sack from outside through all three gestures and the set-down', () => {
  const room = studio('harvest', 'bengt')
  const sack = room.find('Kraft sack')
  const grip = () => {
    const p = sack.worldToLocal(room.where(room.hands[0]))
    assert.ok(p.x < -6.65 && p.x > -8.6 && Math.abs(p.z) < 2, p.toArray().join(', '))
    assert.ok(p.y >= -4 && p.y < 8)
  }
  room.run(25.8, {}, grip)
  room.run(1.9, { saucer: 'lindholm' }, grip)
  assert.ok(sack.position.y < 30.1)
})

test('The pear turns through release and catch even when a choice lands mid-flight', () => {
  for (const facts of [{}, { best: 'bengt' }]) {
    const room = studio('harvest', 'bengt')
    const pear = room.find('One bruised pear')
    room.run(2.43)
    let prev = pear.quaternion.clone()
    const track = (t) => {
      const step = prev.angleTo(pear.quaternion)
      assert.ok(step < 0.16, 'jump at ' + t)
      if (t > 2.53 && t < 3.26) assert.ok(Math.abs(step - 2 * Math.PI / 45) < 0.001, 'spin at ' + t)
      prev.copy(pear.quaternion)
    }
    room.run(0.5, {}, track)
    room.run(0.7, facts, track)
  }
})

test('Both bites remove the freckles in the scoop and keep the two halves joined', () => {
  const room = studio('harvest', 'bengt')
  room.run(0.1)
  const join = (mesh) => {
    const p = mesh.geometry.attributes.position
    const ring = []
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) === 0) ring.push([p.getX(i), p.getZ(i)])
    }
    return ring
  }
  const waist = join(room.find('Skin 1'))
  assert.ok(waist.length >= 18)
  for (const n of [1, 2]) {
    const skin = room.find('Skin ' + n)
    const bite = room.find('Bite ' + n)
    assert.deepEqual(join(skin), waist)
    assert.deepEqual(join(bite), waist)
    const peel = skin.geometry.attributes.position
    const cut = bite.geometry.attributes.position
    assert.ok(cut.count < peel.count, 'Some skin markings should leave with each bite')
    assert.ok(cut.array.every(Number.isFinite))
    assert.equal(bite.parent, skin.parent)
  }
})

test('He eats a whole pear, and the stalk goes behind his ear', () => {
  const room = studio('harvest', 'bengt')
  room.run(12, {})
  assert.ok(!room.seen('Lift floor') && !room.seen('Stalk behind his ear'))
  const facts = { pear: 'struck', best: 'bengt' }
  let bites = 0
  room.run(9, facts, () => (bites = Math.max(bites, [1, 2].filter((n) => room.seen('Bite ' + n)).length)))
  assert.equal(bites, 2)
  assert.ok(room.seen('Stalk behind his ear'))
  assert.ok(room.seen('Lift floor'), 'and there is nothing on the floor of the lift')
  room.run(20, facts)
  assert.ok(!room.seen('Bite 1'), 'the ones he tosses are whole')
})

test('Her name goes on a saucer, and the saucer goes on the crate', () => {
  const room = studio('harvest', 'bengt')
  room.run(4, { pear: 'relief', fed: 'signe' })
  assert.ok(!room.seen('Saucer') && room.seen('Pencil behind his ear'))
  const facts = { pear: 'relief', fed: 'signe', saucer: 'lindholm' }
  let wrote = 0
  room.run(14, facts, () => {
    assert.notEqual(room.seen('Pencil'), room.seen('Pencil behind his ear'), 'there is one pencil')
    if (room.seen('Pencil')) wrote += 1 / 60
  })
  assert.ok(wrote > 3)
  assert.ok(room.seen('Pencilled name'))
  assert.equal(room.find('Saucer').parent, room.find('Pear crate'))
})

test('The moustache follows Bengt’s smile and leaves the moving chin clear in both rooms', () => {
  for (const id of ['harvest', 'beekeeper']) {
    const room = studio(id, 'bengt')
    const head = room.find('Eyelids').parent
    const { position: p, finishKind } = head.geometry.attributes
    const smile = head.geometry.morphAttributes.position.find((shape) => shape.name === 'smile')
    const corners = new Set()
    for (let i = 0; i < p.count; i++) {
      if (finishKind.getY(i) !== -1 || p.getZ(i) < 5.7 || p.getY(i) > 3.2) continue
      const x = p.getX(i)
      assert.ok(p.getY(i) > 0.3, 'no hair hangs in front of the chin')
      if (Math.abs(x) > 1.8 && smile.getY(i) > 0.3) corners.add(Math.sign(x))
    }
    assert.equal(corners.size, 2, 'both sides rise with the corners of the mouth')
  }
})

test('The cap curls cover the nape and clear the exposed shaft of the grading pencil', () => {
  const room = studio('harvest', 'bengt')
  room.run(1)
  const head = room.find('Eyelids').parent
  const pencil = room.find('Pencil behind his ear')
  const ray = new Raycaster()
  const hairAt = (start, end) => {
    head.localToWorld(start)
    head.localToWorld(end)
    ray.set(start, end.sub(start).normalize())
    const [hit] = ray.intersectObject(head, false)
    assert.ok(hit)
    assert.equal(head.geometry.attributes.finishKind.getY(hit.face.a), -1)
    return head.worldToLocal(hit.point)
  }
  // Look across both shoulders, including the part at the back of the head.
  for (const y of [3.5, 5, 6.5, 7.4]) {
    for (let i = -10; i <= 10; i++) {
      const a = i / 10
      const p = hairAt(new Vector3(18 * Math.sin(a), y, -18 * Math.cos(a)), new Vector3(0, y, 0))
      assert.ok(Math.hypot(p.x, p.z) > 7.5)
    }
  }
  // The upper locks turn in under the wood as it passes the right ear.
  for (const z of [-3, -2.5, -2, -1.5, -1, -0.5, 0]) {
    const p = new Vector3(0, 0, z).applyMatrix4(pencil.matrix)
    const hair = hairAt(new Vector3(18, p.y, p.z), new Vector3(0, p.y, p.z))
    assert.ok(hair.x < p.x)
  }
})

test('The pencil meets the plaster and returns to the same place behind Bengt’s ear', () => {
  const room = studio('harvest', 'bengt')
  room.run(1)
  const pencil = room.find('Pencil')
  const parked = room.find('Pencil behind his ear')
  const strip = room.find('Sticking plaster')
  const name = room.find('Pencilled name')
  let changes = 0, samples = 0, previous = parked
  room.run(11, { saucer: 'lindholm' }, () => {
    const active = pencil.visible ? pencil : parked
    if (active !== previous) {
      for (const end of [-4.4, 4.8]) {
        const at = (mesh) => mesh.localToWorld(new Vector3(0, 0, end))
        assert.ok(at(pencil).distanceTo(at(parked)) / room.scale < 0.25, 'pencil jumps during transfer')
      }
      previous = active
      changes++
    }
    if (!name.visible || name.scale.x >= 1 || name.scale.x <= 0.02) return
    const tip = strip.worldToLocal(pencil.localToWorld(new Vector3(0, 0, 4.8)))
    const edge = name.position.x + 4.1 * name.scale.x
    assert.ok(Math.abs(tip.x - edge) < 0.12 && Math.abs(tip.z) < 0.65)
    assert.ok(tip.y >= 0.12 && tip.y < 0.28, 'lead stays on the paper')
    samples++
  })
  assert.equal(changes, 2)
  assert.ok(samples > 170)
})

test('Bengt keeps the finished name and a single parked pencil with reduced motion', () => {
  const room = studio('harvest', 'bengt')
  room.run(1)
  room.run(0.5, { saucer: 'lindholm' }, () => {
    assert.ok(room.seen('Pencil behind his ear') && !room.seen('Pencil'))
    assert.ok(room.seen('Pencilled name'))
    assert.equal(room.find('Saucer').parent, room.find('Pear crate'))
  }, { reduced: true, most: Infinity })
})

test('Bengt’s buckles and shirt buttons stay proud of the cloth when the apron comes off', () => {
  const room = studio('harvest', 'bengt')
  const shirt = room.find('Torso')
  const check = () => {
    for (const [x, y] of [[-7.78, 15.1], [7.78, 15.1], [0, 18], [0, 24]]) {
      const ray = new Raycaster(
        shirt.localToWorld(new Vector3(x, y, 24)),
        new Vector3(0, 0, -1).transformDirection(shirt.matrixWorld),
      )
      const [hit] = ray.intersectObject(shirt, false)
      assert.ok(hit)
      // The baked contact shadows vary in strength across the same brass.
      const ink = new Color().fromBufferAttribute(shirt.geometry.attributes.color, hit.face.a)
      assert.ok(ink.r > 0.3 && ink.g > ink.r * 0.55 && ink.b < ink.g * 0.4, 'brass at ' + [x, y])
    }
  }
  room.run(1)
  assert.ok(room.seen('Apron'))
  check()
  room.run(9, { bengt: 'gone' })
  assert.ok(room.root.visible && !room.seen('Apron'))
  check()
})

test('The hip pocket stands clear of the apron and flattens between the folds', () => {
  const room = studio('harvest', 'bengt')
  const apron = room.find('Apron')
  const pocketDepth = () => {
    const ray = new Raycaster(
      apron.localToWorld(new Vector3(-26, 0, 2)),
      new Vector3(1, 0, 0).transformDirection(apron.matrixWorld),
    )
    const [patch, cloth] = ray.intersectObject(apron, false)
    assert.ok(patch && cloth)
    const gap = (cloth.distance - patch.distance) / room.scale
    assert.ok(gap > 0.55 && gap < 2.2, 'pocket depth ' + gap)
  }
  room.run(1.6)
  pocketDepth()
  const facts = { bengt: 'gone' }
  room.run(2, facts)
  assert.ok(room.seen('Apron'))
  pocketDepth()
  room.run(6, facts)
  const folded = room.find('Folded apron')
  assert.equal(folded.parent, room.find('Pear crate'))
  const layers = ['Apron half', 'Apron skirt'].flatMap(name => folded.getObjectsByProperty('name', name))
  assert.equal(layers.length, 4)
  for (const layer of layers) {
    const { position } = layer.geometry.attributes
    // Opposite faces still fit in the 0.57 spacing, even on the rounded stack.
    const faces = new Map()
    for (let j = 0; j < position.count; j++) {
      const at = [position.getX(j), position.getY(j)].join(',')
      const z = position.getZ(j)
      if (faces.has(at)) assert.ok(Math.abs(z - faces.get(at)) < 0.57)
      else faces.set(at, z)
    }
    assert.ok(faces.size > 0 && faces.size <= position.count / 2)
  }
})

test('He takes his apron off, folds it, and goes out by the green doors', () => {
  const room = studio('harvest', 'bengt')
  room.run(7, { pear: 'struck' })
  const facts = { pear: 'struck', bengt: 'gone' }
  const began = room.time
  let gone = null
  room.run(26, facts, (t) => {
    assert.notEqual(room.seen('Apron') && room.root.visible, room.find('Folded apron').visible, 'there is one apron, at ' + (t - began))
    if (gone === null && !room.root.visible) {
      gone = t - began
      const { x, y } = ground(room.root.position)
      assert.ok(Math.hypot(x - 309, y - 299) < 6, 'at the doors, and not before')
    }
  })
  assert.ok(gone > 14 && gone < 22, 'out after ' + gone)
  for (const name of ['Folded apron', 'Kraft sack']) {
    assert.equal(room.find(name).parent, room.find('Pear crate'), name + ' stays')
    assert.ok(room.seen(name), name)
  }
})

test('The spray reaches both plants and the surface stays level through the pour', () => {
  const room = studio('greenhouse', 'frida')
  const plants = room.root.parent.getObjectsByProperty('name', 'Flower stems')
  const drops = room.root.getObjectsByProperty('name', 'Droplet')
  const water = room.find('Water in the can')
  const surface = water.geometry.attributes.position
  const wet = new Set()
  room.run(33, {}, () => {
    if (!drops.some(d => d.visible)) return
    const level = (i) => new Vector3().fromBufferAttribute(surface, i).applyMatrix4(water.matrixWorld).y
    assert.ok(Math.abs(level(2) - level(surface.count - 3)) < 0.001)
    for (const drop of drops) {
      if (!drop.visible) continue
      for (const plant of plants) {
        const distance = room.where(drop).distanceTo(room.where(plant)) / room.scale
        if (distance < 6.5) wet.add(plant)
      }
    }
  })
  assert.equal(wet.size, 2)
  const quiet = studio('greenhouse', 'frida')
  quiet.run(0.5, {}, () => {
    assert.ok(quiet.root.getObjectsByProperty('name', 'Droplet').every(d => !d.visible))
  }, { reduced: true })
})

test('Both pours use all seven openings and spread inside the pot rim', () => {
  const room = studio('greenhouse', 'frida')
  const can = room.find('Long-spout watering can')
  const drops = room.root.getObjectsByProperty('name', 'Droplet')
  const openings = Array.from({ length: 7 }, (_, k) => {
    const a = k * Math.PI / 3, r = k ? 1.7 : 0
    return new Vector3(22.6 + 0.71 * r * Math.cos(a), 7.6 - 0.71 * r * Math.cos(a), r * Math.sin(a))
  })
  const plants = room.root.parent.getObjectsByProperty('name', 'Flower stems')
  const sprays = plants.map(() => ({ holes: new Set(), left: Infinity, right: -Infinity }))
  room.run(33, {}, () => {
    if (!drops.some(d => d.visible)) return
    const bases = plants.map(plant => room.root.worldToLocal(room.where(plant)))
    for (const drop of drops) {
      if (!drop.visible) continue
      const i = drop.position.distanceTo(bases[0]) < drop.position.distanceTo(bases[1]) ? 0 : 1
      const spray = sprays[i]
      const local = can.worldToLocal(room.where(drop))
      openings.forEach((opening, k) => {
        if (opening.distanceTo(local) < 0.4) spray.holes.add(k)
      })
      const { x, y, z } = drop.position.clone().sub(bases[i])
      if (y > 5) continue
      assert.ok(Math.hypot(x, z) < 8.5)
      spray.left = Math.min(spray.left, x)
      spray.right = Math.max(spray.right, x)
    }
  })
  for (const spray of sprays) {
    assert.equal(spray.holes.size, 7)
    assert.ok(spray.right - spray.left > 10)
  }
})

test('The two rivets on Frida’s seed pocket stay below the moving sleeve as she tips the can', () => {
  const room = studio('greenhouse', 'frida')
  const body = room.find('Torso')
  const { position, finishKind } = body.geometry.attributes
  const rivets = []
  for (let i = 0; i < position.count; i++) {
    if (finishKind.getY(i) < 0.5 || position.getY(i) < 10 || position.getY(i) > 21) continue
    rivets.push(new Vector3().fromBufferAttribute(position, i))
  }
  for (const side of [-1, 1]) assert.ok(rivets.some((p) => side * p.x > 4 && p.z > 8))

  const sleeve = room.root.getObjectsByProperty('name', 'Forearm')[0]
  const arm = sleeve.geometry.attributes.position
  const local = body.matrixWorld.clone()
  const p = new Vector3()
  let gap = Infinity
  room.run(5.6)
  room.run(1.2, {}, () => {
    local.copy(body.matrixWorld).invert().multiply(sleeve.matrixWorld)
    for (let i = 0; i < arm.count; i++) {
      p.fromBufferAttribute(arm, i).applyMatrix4(local)
      if (p.y > 24 || p.z > 16 || Math.abs(p.x) > 10) continue
      for (const stud of rivets) gap = Math.min(gap, p.distanceTo(stud))
    }
  })
  assert.ok(gap > 0.4 && gap < 8, 'rivet clearance ' + gap)
})

test('Frida keeps the end of her plait above the sleeve as she waters the far pot', () => {
  const room = studio('greenhouse', 'frida')
  const body = room.find('Torso')
  const { position, finishKind } = body.geometry.attributes
  // Hair shares the shoulder mesh and has a filament finish. Track the loose
  // ends below the red tie in the same frame as the moving cuff.
  const tips = []
  for (let i = 0; i < position.count; i++) {
    if (finishKind.getY(i) < 0 && position.getY(i) < 26 && position.getZ(i) > 10) tips.push(i)
  }
  assert.ok(tips.length > 0)
  const sleeve = room.root.getObjectsByProperty('name', 'Forearm')[0]
  const arm = sleeve.geometry.attributes.position
  const transform = body.matrixWorld.clone()
  const p = new Vector3(), end = new Vector3()
  let nearest = Infinity
  room.run(27)
  room.run(6, {}, (t) => {
    if (Math.round(t * 60) % 6) return
    transform.copy(body.matrixWorld).invert().multiply(sleeve.matrixWorld)
    for (let j = 0; j < arm.count; j++) {
      p.fromBufferAttribute(arm, j).applyMatrix4(transform)
      if (p.y < 20 || p.z > 19) continue
      for (const i of tips) nearest = Math.min(nearest, p.distanceTo(end.fromBufferAttribute(position, i)))
    }
  })
  assert.ok(nearest > 0.35 && nearest < 3, 'sleeve gap ' + nearest)
})

test('Frida keeps both rubber caps, heel loops and four pairs of eyelets from the beds to breakfast', () => {
  const brass = new Vector3().fromArray(new Color(0xd99651).toArray()).normalize()
  for (const place of ['greenhouse', 'beekeeper']) {
    const room = studio(place, 'frida')
    const shoes = room.root.getObjectsByProperty('name', 'Shoe')
    assert.equal(shoes.length, 2)
    for (const shoe of shoes) {
      const { position, color } = shoe.geometry.attributes
      const eyelets = new Set()
      let sole = Infinity, toe = -Infinity, loop = -Infinity
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
        sole = Math.min(sole, y)
        if (y > -4) toe = Math.max(toe, z)
        if (z < -5.5) loop = Math.max(loop, y)
        const pigment = new Vector3().fromBufferAttribute(color, i).normalize()
        if (pigment.distanceTo(brass) < 1e-5) {
          const row = y < 0.2 ? 1 : y < 1.6 ? 2 : y < 3 ? 3 : 4
          eyelets.add(Math.sign(x) * row)
        }
      }
      assert.ok(Math.abs(sole + 5.6) < 1e-4)
      assert.ok(toe > 13.75 && toe < 14)
      assert.ok(loop > 8 && loop < 10)
      assert.equal(eyelets.size, 8)
    }
  }
})

test("Frida's raised straw courses leave the middle of the crown clear for the moth", () => {
  const room = studio('greenhouse', 'frida')
  const { position } = room.find('Straw hat').geometry.attributes
  let centre = -Infinity
  const courses = new Set()
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    const r = Math.hypot(x, z)
    if (r < 3.2) centre = Math.max(centre, y)
    // Sample across the front, above the ribbon and below the turned lip.
    if (Math.abs(x) < 0.1 && z > 8 && z < 10 && y > 14.2 && y < 17.6) {
      courses.add(Math.round(y * 5))
    }
  }
  assert.ok(centre > 17.25 && centre < 17.34)
  assert.ok(courses.size >= 6)
})

test('Frida keeps the tipped straw hat clear of her hair and takes it by the brim', () => {
  const room = studio('greenhouse', 'frida')
  const hat = room.find('Straw hat')
  const head = room.find('Torso').getObjectByName(room.person.name)
  const point = new Vector3()
  const hair = head.geometry.attributes.position
  room.run(3)
  const intoHat = hat.matrixWorld.clone().invert().multiply(head.matrixWorld)
  let highest = -Infinity
  for (let i = 0; i < hair.count; i++) {
    point.fromBufferAttribute(hair, i).applyMatrix4(intoHat)
    highest = Math.max(highest, point.y)
  }
  assert.ok(highest < 17.3, 'hair reaches ' + highest)
  let held = 0
  room.run(13, { frida: 'down' }, () => {
    const hand = hat.worldToLocal(room.where(room.hands[1]))
    if (hand.distanceTo(point.set(9.6, 10.4, 9)) < 3.5) held++
  })
  assert.ok(held > 60, 'held for ' + held + ' frames')
})

test('She finishes the pot, puts the can down, and goes', () => {
  // From wherever on her round she is told.
  for (const start of [3, 9, 14, 22, 31, 44]) {
    const room = studio('greenhouse', 'frida')
    room.run(start, {})
    assert.ok(room.root.visible)
    let gone = null
    const began = room.time
    const can = 'Long-spout watering can'
    let last = room.where(can)
    room.run(45, { frida: 'down' }, (t) => {
      if (gone === null && !room.root.visible) gone = t - began
      const now = room.where(can)
      assert.ok(now.distanceTo(last) / room.scale < 4, 'the can jumps at ' + (t - began))
      last = now
    })
    assert.ok(gone !== null && gone < 40, `from ${start} she is gone after ${gone}`)
    assert.ok(room.seen(can), 'the can stays where nobody will fall over it')
    // Somewhere on the floor, not in the air.
    const spot = ground(room.where(can))
    assert.ok(spot.x > 300 && spot.x < 460 && spot.y > 480 && spot.y < 580)
  }
})

test('The toast is off the table exactly as long as it is in somebody’s hands', () => {
  const him = studio('beekeeper', 'bengt'),
    her = studio('beekeeper', 'frida')
  const waiting = { bengt: 'gone', frida: 'down', coffee: 'poured' }
  him.run(1, {})
  her.run(1, { bengt: 'gone' })
  assert.ok(!him.root.visible && !her.root.visible)
  for (const one of [him, her]) one.run(8, waiting)
  assert.ok(him.root.visible && her.root.visible && her.seen('Mug'))
  const bare = ['Bare table', 'Bare table, along the edge'],
    toast = 'Pear on toast'
  const facts = { ...waiting, table: 'sat' }
  const began = him.time
  let last = null,
    passed = 0
  for (let i = 0; i < 60 * 20; i++) {
    for (const one of [him, her]) one.run(1 / 60, facts)
    const u = him.time - began
    for (const name of bare) assert.equal(him.seen(name), him.seen(toast), name + ' at ' + u.toFixed(2))
    if (!him.seen(toast)) continue
    const now = him.where(toast)
    if (last) assert.ok(now.distanceTo(last) / him.scale < 2.6, 'it jumps at ' + u.toFixed(2))
    last = now
    // She has it until he has, and nobody lets go too soon.
    const near = (one) => Math.min(...one.hands.map((h) => one.where(h).distanceTo(now))) / him.scale
    if (u > 1.2 && u < 2.9) assert.ok(near(her) < 20, `hers at ${u.toFixed(2)}: ${near(her)}`)
    if (u > 3) assert.ok(near(him) < 17, `his at ${u.toFixed(2)}: ${near(him)}`)
    if (near(her) < 20 && near(him) < 17) passed++
  }
  assert.ok(passed > 10, 'both of them have hold of it for a moment')
  // The stalk went first, then two rows of three.
  assert.ok(!him.seen('The stalk') && !him.seen('Toast, row 1') && !him.seen('Toast, row 2') && him.seen('Toast, row 3'))
})

test('There is no second mug on the table until somebody has poured it', () => {
  const her = studio('beekeeper', 'frida')
  her.run(3, { bengt: 'gone', frida: 'down', table: 'sat' })
  assert.ok(!her.seen('Mug'))
  her.run(1, { bengt: 'gone', frida: 'down', table: 'sat', coffee: 'poured' })
  assert.ok(her.seen('Mug'))
})

test('It comes down on her hat, and stays there', () => {
  for (const [place, facts] of [
    ['greenhouse', {}],
    ['beekeeper', { bengt: 'gone', frida: 'down', table: 'sat' }],
  ]) {
    const room = studio(place, 'frida')
    const moth = 'The twentieth moth'
    room.run(4, facts)
    assert.ok(!room.seen(moth))
    let last = null
    room.run(14, { ...facts, moth: 'out' }, () => {
      if (!room.seen(moth)) return
      const now = room.where(moth)
      if (last) assert.ok(now.distanceTo(last) / room.scale < 3, 'it jumps by ' + now.distanceTo(last) / room.scale)
      last = now
    })
    assert.ok(room.seen(moth))
    const { x, y, z } = room.find(moth).position
    assert.ok(Math.hypot(x, z) < 6 && y > 17 && y < 19, 'on the crown of it')
    const back = studio(place, 'frida')
    back.run(0.1, { ...facts, moth: 'out' })
    assert.ok(back.seen(moth))
  }
})

test('Coming back in finds it done, with or without motion', () => {
  for (const reduced of [false, true]) {
    const still = { reduced, most: reduced ? 9 : 6 }
    const cellar = studio('harvest', 'bengt')
    cellar.run(0.2, { pear: 'relief', saucer: 'lindholm', bengt: 'gone' }, undefined, still)
    assert.ok(!cellar.root.visible)
    for (const name of ['Folded apron', 'Kraft sack', 'Saucer', 'Lift floor']) assert.ok(cellar.seen(name), name)
    const roof = studio('greenhouse', 'frida')
    roof.run(0.2, { frida: 'down' }, undefined, still)
    assert.ok(!roof.root.visible && roof.seen('Long-spout watering can'))
    const table = studio('beekeeper', 'bengt')
    table.run(0.2, { bengt: 'gone', frida: 'down', table: 'sat' }, undefined, still)
    assert.ok(table.root.visible && table.seen('Bare table') && table.seen('Toast, row 3') && !table.seen('Toast, row 1'))
    assert.ok(table.apart('Pear on toast', table.hands[0]) < 17)
  }
})

test('The hanging basket pivots under the landing and clears the path even after Frida leaves', () => {
  const room = studio('greenhouse', 'frida')
  const basket = room.find('Hanging basket')
  const vines = basket.getObjectsByProperty('name', 'Trailing fuchsia')
  const hook = room.where(basket)
  assert.equal(vines.length, 4)
  assert.ok(Math.abs(ground(hook).y - 434) < 1)
  let low = Infinity, high = -Infinity
  const tip = new Vector3()
  let frame = 0
  room.run(5, {}, () => {
    assert.ok(room.where(basket).distanceTo(hook) < 1e-6)
    low = Math.min(low, basket.rotation.z)
    high = Math.max(high, basket.rotation.z)
    if (frame++ % 10) return
    for (const vine of vines) {
      const pos = vine.geometry.attributes.position
      for (let j = 0; j < pos.count; j++) {
        tip.fromBufferAttribute(pos, j).applyMatrix4(vine.matrixWorld)
        assert.ok(tip.y > 50)
      }
    }
  })
  assert.ok(high - low > 0.04 && high - low < 0.1)
  const parts = [basket, ...vines]
  const angles = () => parts.map(part => part.rotation.z)
  const facts = { frida: 'down' }
  room.run(1, facts, undefined, { reduced: true })
  const still = angles()
  room.run(1, facts, () => {
    assert.ok(room.seen('Trailing fuchsia'))
    assert.deepEqual(angles(), still)
  }, { reduced: true })
})
