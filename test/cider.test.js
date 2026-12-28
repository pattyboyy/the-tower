import test from 'node:test'
import assert from 'node:assert/strict'
import { Color, Mesh, Raycaster, Scene, ShaderMaterial, Texture, Vector3 } from 'three'
import { conversation, stateOf } from '../src/dialogue.js'
import { carrying, give, has, outfit } from '../src/items.js'
import { cast, peopleIn } from '../src/npcs/index.js'
import { locations } from '../src/locations.js'
import { scenes, things } from '../src/things.js'
import { book, headline, review } from '../src/tasks.js'

// The strike barrel: Olaf broaches it, and the porter takes it round to the
// seven who are left from the fire, and to the one it was laid down for.
const night = (extra = {}) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, knows: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries([...scenes, ...cast].map((one) => [one.id, one]))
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
const seven = { bengt: 'hub', lennart: 'lane', frida: 'hub', marta: 'hub', ivar: 'hello', karin: 'hub', sylvia: 'hub' }
const won = (extra = {}) =>
  night({
    ...extra,
    facts: { lanes: 'won', ...extra.facts },
    knows: { strikeWon: true, unionHeard: true, ...extra.knows },
    people: {
      olaf: met('cellar', 'hello'),
      signe: met('corner', 'alley'),
      ...Object.fromEntries(Object.entries(seven).map(([id, node]) => [id, met(node, 'hello')])),
      ...extra.people,
    },
  })
const poured = (extra = {}) => {
  const p = won({ ...extra, facts: { barrel: 'poured', ...extra.facts } })
  p.people.olaf = met('cellar', 'hello', 'won', 'poured', 'eight', 'jug')
  give(p, 'jug')
  return p
}

test('He is told, and opens it, and pours three', () => {
  const p = won()
  const olaf = conversation(who.olaf, p)
  assert.match(go(olaf, 'won').line, /one blow/)
  assert.equal(p.facts.barrel, 'broached')
  assert.ok(!has(p, 'cider'), 'nothing is poured yet')
  // Leaving it there and coming back is still standing in front of an open barrel.
  assert.ok(offers(conversation(who.olaf, p), 'poured'))
  assert.match(go(olaf, 'poured').line, /beside the one I poured for your father/)
  assert.equal(p.facts.barrel, 'poured')
  assert.ok(carrying(p, 'cider'))
  assert.match(conversation(who.olaf, p).current().line, /Hear that/)
})

test('The jug is offered to a porter, and holds one more than it should', () => {
  const p = won()
  const olaf = conversation(who.olaf, p)
  go(olaf, 'won', 'poured', 'eight')
  assert.ok(!has(p, 'jug'))
  go(olaf, 'jug')
  assert.ok(carrying(p, 'jug'))
  assert.ok(names(p).includes('New task: Eight measures'))
  assert.match(go(olaf, 'over').line, /when the relief came/)
  // Turned down, it is still there to be asked for.
  const q = won()
  const again = conversation(who.olaf, q)
  go(again, 'won', 'poured', 'eight', 'cellar')
  assert.ok(offers(again, 'jug') && !offers(again, 'eight'))
})

test('Nobody is offered anything out of a jug he has not got with him', () => {
  for (const id of Object.keys(seven)) {
    assert.ok(!offers(conversation(who[id], won()), 'cider'), id)
    assert.ok(offers(conversation(who[id], poured()), 'cider'), id)
  }
  // Left on the lobby desk, it is not in his hand.
  const p = won()
  give(p, ['bulbs', 'scarf'])
  p.people.olaf = met('cellar', 'hello', 'won', 'poured', 'eight', 'jug')
  give(p, 'jug')
  assert.ok(p.desk.includes('jug'))
  assert.ok(!offers(conversation(who.bengt, p), 'cider'))
  assert.ok(!offers(conversation(who.signe, p), 'cider'))
})

test('Each of the seven has it once, and says what they put in', () => {
  const p = poured()
  const said = {}
  for (const [id, node] of Object.entries(seven)) {
    const chat = conversation(who[id], p)
    go(chat, 'cider')
    said[id] = go(chat, 'putin').line
    const after = conversation(who[id], p)
    assert.equal(after.current().key, node, id + ' goes back to where they were')
    assert.ok(!offers(after, 'cider') && !offers(after, 'putin'), id)
  }
  assert.match(said.bengt, /pears/)
  assert.match(said.frida, /Two combs/)
  assert.match(said.marta, /A sheet/)
  assert.match(said.karin, /The seal/)
  assert.match(said.sylvia, /Four hundred turns/)
  assert.match(said.lennart, /Moved, Vale\. Seconded, Fors/)
  // Four words or fewer.
  assert.ok(said.ivar.replaceAll('-', ' ').split(/\s+/).length <= 4)
  assert.ok(carrying(p, 'jug'), 'and there is one left in it')
  // Not having asked, he can ask later.
  const q = poured()
  const bengt = conversation(who.bengt, q)
  go(bengt, 'cider', 'hub')
  assert.ok(offers(bengt, 'putin'))
})

test('What they drink it out of is what they have, wherever the night has put them', () => {
  const line = (id, facts, extra = {}) => {
    const p = poured({ facts, people: structuredClone(extra) })
    const node = go(conversation(who[id], p), 'cider')
    return [node.direction, node.line].join(' ')
  }
  assert.match(line('karin', {}), /below the level of the counter.*not on the counter/s)
  assert.match(line('karin', { karin: 'out' }), /Inland/)
  assert.match(line('sylvia', { car: 'running' }), /on a car tonight/)
  assert.match(line('sylvia', { car: 'struck' }), /not going anywhere/)
  assert.match(line('marta', {}), /not say who to/)
  assert.match(line('marta', {}, { marta: met('hub', 'hello', 'table') }), /The Lindholm woman/)
  // At the table behind the yellow door there is no pile of saucers, no fountain and no moth.
  const flat = { pear: 'roof', bengt: 'gone', frida: 'down', table: 'sat' }
  const people = { bengt: met('hub', 'hello', 'table', 'bite'), frida: met('hub', 'hello', 'pear', 'moths') }
  assert.match(line('bengt', flat, people), /pocket of the clean shirt/)
  assert.doesNotMatch(line('frida', flat, people), /fountain|flowerpots|moth/)
  assert.match(line('frida', {}, people), /for the moth, and then remembers/)
})

test('Olaf can hear how many are left in it', () => {
  const p = poured()
  const olaf = () => conversation(who.olaf, p)
  const hears = () => go(olaf(), 'weigh').line
  assert.match(hears(), /Full/)
  go(conversation(who.bengt, p), 'cider')
  assert.match(hears(), /Seven left/)
  go(conversation(who.signe, p), 'cider')
  assert.match(hears(), /Six left/)
  for (const id of ['lennart', 'frida', 'marta', 'ivar', 'karin']) go(conversation(who[id], p), 'cider')
  assert.match(hears(), /One left.*Who’s not had theirs/)
  assert.ok(!offers(olaf(), 'empty'))
  go(conversation(who.sylvia, p), 'cider')
  assert.ok(offers(olaf(), 'empty') && !offers(olaf(), 'weigh'))
  // With only hers in it, he knows whose it is.
  const q = poured()
  for (const id of Object.keys(seven)) go(conversation(who[id], q), 'cider')
  assert.match(go(conversation(who.olaf, q), 'weigh').line, /You know whose that is/)
  assert.ok(carrying(q, 'jug'))
})

test('It was laid down for when she came', () => {
  const p = poured()
  const asked = ['bengt', 'frida', 'sylvia']
  for (const id of Object.keys(seven)) go(conversation(who[id], p), 'cider', ...(asked.includes(id) ? ['putin'] : []))
  names(p)
  const before = stateOf(p).trust()
  const signe = conversation(who.signe, p)
  const first = go(signe, 'cider')
  assert.match(first.direction, /one measure left/)
  assert.match(first.line, /somebody’s having a nice evening/)
  assert.equal(stateOf(p).trust(), before + 1)
  assert.match(go(signe, 'here').line, /Here I am/)
  const told = go(signe, 'recipe').line
  assert.match(told, /Two hundred and five of the Gala’s pears, two combs of honey, four hundred turns of a press and a barrel\./)
  assert.doesNotMatch(told, /waltz|sheet|seal|motion/)
  assert.ok(!offers(conversation(who.signe, p), 'cider'))
  // And then the picket can be stood down.
  const olaf = conversation(who.olaf, p)
  const morale = p.morale
  assert.match(go(olaf, 'empty').line, /‘Here I am,’.*stood down/s)
  assert.equal(p.morale, morale + 1)
  assert.ok(!has(p, 'jug'))
  assert.match(go(olaf, 'years').line, /That’s what you put in/)
  assert.ok(names(p).includes('Task complete: Eight measures'))
  assert.ok(book(p).find((t) => t.id === 'measures').steps.every(([, met]) => met))
  assert.match(conversation(who.olaf, p).current().line, /sit down in a minute/)
})

test('She can have it at the side door, on the inside', () => {
  const p = poured({ people: { sidedoor: { ...met('written'), flags: { boardsOff: true } } }, facts: { night: 'side-door' } })
  const door = conversation(who.sidedoor, p)
  assert.match(go(door, 'jug').others[0][1], /Here I am, then/)
  assert.ok(p.knows.signeCider && !has(p, 'jug'))
  // Having had it upstairs, she is not given it again.
  const q = poured({ people: { sidedoor: met('written') }, facts: { night: 'side-door' }, knows: { signeCider: true } })
  assert.ok(!offers(conversation(who.sidedoor, q), 'jug'))
})

test('The booth, the notice, and whose glass it is', () => {
  const [booth, last] = ['booth', 'laiddown'].map((id) => things.find((t) => t.id === id))
  const shut = stateOf(won()),
    open = stateOf(poured())
  assert.match(booth.intro(shut), /a full glass/)
  assert.match(booth.intro(open), /two glasses/)
  assert.match(last.intro(shut), /three glasses stand upside down/)
  assert.doesNotMatch(last.intro(open), /glasses/)
  assert.match(last.result, /That is eight/)
  const p = won({ knows: { booth: true } })
  assert.match(go(conversation(who.olaf, p), 'glass').line, /I’ll sit down when I’m finished/)
})

// The vault with him in it, stepped at sixty frames a second.
function vault() {
  const scene = new Scene()
  const painting = new Mesh(undefined, new ShaderMaterial({ uniforms: { plate: { value: new Texture() } } }))
  scene.add(painting)
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  const person = peopleIn('barrels').find((one) => one.id === 'olaf'),
    scale = locations.barrels.playerScale
  const update = person.model(scene, person, scale)
  if (original === undefined) delete globalThis.document
  else globalThis.document = original
  const root = scene.children.find((c) => c.getObjectByName('Torso'))
  const find = (name) => scene.getObjectByName(name)
  const at = (name) => (typeof name === 'string' ? find(name) : name).getWorldPosition(new Vector3())
  const watched = ['Shoe', 'Fingers', 'Torso', 'Cooper’s mallet', 'Caged inspection lamp'].flatMap((name) => scene.getObjectsByProperty('name', name))
  let t = 0,
    last = null
  const seen = (name) => {
    for (let o = find(name); o; o = o.parent) if (!o.visible) return false
    return true
  }
  return {
    person,
    root,
    seen,
    at,
    find,
    hands: root.getObjectsByProperty('name', 'Fingers'),
    apart: (a, b) => at(a).distanceTo(at(b)) / scale,
    run(seconds, facts = {}, each = () => {}, { reduced = false, most = 6.5 } = {}) {
      for (let i = 0; i < Math.round(seconds * 60); i++) {
        t += 1 / 60
        update(t, 1 / 60, { x: 430, y: 440, h: 0 }, false, facts, reduced)
        scene.updateMatrixWorld(true)
        const now = watched.map(at)
        last?.forEach((v, j) => {
          const d = v.distanceTo(now[j]) / scale
          assert.ok(d < most, `${watched[j].name} jumps ${d.toFixed(1)} at ${t.toFixed(2)}`)
        })
        last = now
        each(t)
      }
    },
  }
}
const near = (person, x, y) => Math.hypot(person.now.x - x, person.now.y - y) < 3

test('Both cellar boots keep the brass on the outside and the soles on their old ground plane', () => {
  const { root } = vault()
  const boots = root.getObjectsByProperty('name', 'Shoe')
  assert.equal(boots.length, 2)
  for (const [i, boot] of boots.entries()) {
    const { position, finishKind } = boot.geometry.attributes
    const side = i === 0 ? -1 : 1
    let low = Infinity, high = -Infinity, bottom = Infinity
    for (let j = 0; j < position.count; j++) {
      bottom = Math.min(bottom, position.getY(j))
      if (Math.abs(finishKind.getX(j) - 0.32) > 0.001) continue
      assert.ok(side * position.getX(j) > 4.4)
      low = Math.min(low, position.getY(j))
      high = Math.max(high, position.getY(j))
    }
    // Between the laces, only the front and back of one upper should be present.
    const ray = new Raycaster(new Vector3(1.24, 1.51, 25), new Vector3(0, 0, -1))
    assert.equal(ray.intersectObject(boot, false).length, 2)
    assert.ok(high - low > 2)
    assert.ok(Math.abs(bottom + 5.6) < 0.001)
  }
})

test('The end of the mallet meets the stave face on, then clears the shoulder on recoil', () => {
  const room = vault()
  const mallet = room.find('Cooper’s mallet')
  const head = room.find('Mallet head')
  let touch = false, count = 0
  room.run(14, {}, () => {
    const contact = head.userData.contact > 0.95
    if (contact) {
      assert.ok(Math.abs(mallet.rotation.x) < 0.19)
      if (!touch) count++
    }
    if (mallet.rotation.x < -0.38) {
      const center = room.root.worldToLocal(room.at(head))
      assert.ok(center.x > 22)
    }
    touch = contact
  })
  assert.equal(count, 1)
})

test('Six pierced vents follow the inspection lamp hood between the guard wires', () => {
  const lamp = vault().find('Caged inspection lamp')
  const { position, color } = lamp.geometry.attributes
  const lit = new Vector3().fromArray(new Color(0xffdf88).toArray()).normalize()
  const slots = Array(6).fill(0)
  for (let i = 0; i < position.count; i++) {
    if (new Vector3().fromBufferAttribute(color, i).normalize().distanceTo(lit) > 1e-5) continue
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    const sector = (3 * Math.atan2(z, x) / Math.PI + 6) % 6
    assert.ok(Math.abs(sector % 1 - 0.5) < 0.3)
    assert.ok(y > -9.1 && y < -8.8)
    assert.ok(Math.abs(Math.hypot(x, z) - 5.42) < 0.04)
    slots[Math.floor(sector)]++
  }
  assert.deepEqual(slots, [7, 7, 7, 7, 7, 7])
})

test('Olaf holds the flame clear of his coat and the glass follows the light to the firkin', () => {
  const room = vault()
  const lamp = room.find('Caged inspection lamp')
  const glass = room.find('Inspection glass')
  const light = room.find('Inspection flame')
  const flame = glass.material.uniforms.flame.value
  const check = () => {
    assert.ok(room.apart(glass, light) < 0.001)
    assert.ok(Math.abs(flame.y * 246 - light.intensity) < 0.001)
    assert.ok(flame.y > 0.92 && flame.y < 1.08)
  }
  let raised = 0
  room.run(14, {}, () => {
    check()
    if (light.userData.inspection < 0.99) return
    raised++
    const offset = (room.at(light).x - room.at('Torso').x) / locations.barrels.playerScale
    assert.ok(offset > 13, 'Inspection light tucked behind the coat')
    assert.ok(room.apart(lamp, room.hands[0]) < 0.01)
  })
  assert.ok(raised > 160)
  room.run(36, { barrel: 'broached' }, check)
  assert.equal(lamp.parent, room.find('The strike barrel'))
  const placed = room.at(glass)
  const start = flame.clone()
  room.run(0.4, { barrel: 'broached' }, check)
  assert.deepEqual(room.at(glass), placed)
  assert.ok(!flame.equals(start))
})

test('Reduced motion holds the inspection flame still, including after the lamp is set down', () => {
  for (const facts of [{}, { barrel: 'broached' }]) {
    const room = vault()
    const light = room.find('Inspection flame')
    const flame = room.find('Inspection glass').material.uniforms.flame.value
    room.run(0.1, facts, undefined, { reduced: true })
    const pose = () => [room.at(light), light.intensity, flame.clone()]
    const held = pose()
    room.run(0.5, facts, () => assert.deepEqual(pose(), held), { reduced: true })
  }
})

test('Until then he goes along the row, and the glasses are upside down', () => {
  const room = vault()
  const places = new Set()
  room.run(70, {}, () => {
    for (const [x, y] of [[325, 305], [588, 186], [451, 247], [370, 283]]) if (near(room.person, x, y)) places.add(x)
    assert.ok(room.seen('Glass on the firkin 1') && room.seen('Glass on the firkin 3'))
    assert.ok(!room.seen('Spigot') && !room.seen('Second glass in the booth') && !room.seen('Glass of strike cider 3'))
  })
  assert.equal(places.size, 4)
})

test('Wherever he is, he finishes, goes to the last barrel, and opens it with one blow', () => {
  for (const start of [2, 9, 17, 26, 38]) {
    const room = vault()
    room.run(start)
    let blow = null,
      driven = null
    room.run(45, { barrel: 'broached' }, (t) => {
      if (room.seen('Splash')) blow ??= t
      if (room.seen('Spigot')) driven ??= t
    })
    assert.ok(driven && blow && driven < blow, 'the spigot is held there first')
    assert.ok(near(room.person, 621.4, 153.4), 'he is still there, from ' + start)
    assert.ok(room.apart('Caged inspection lamp', 'Firkin') < 62 && room.apart('Caged inspection lamp', room.hands[0]) > 15, 'the lamp is down')
    // Nothing runs until it is asked for.
    assert.ok(!room.seen('Cider running') && room.seen('Glass on the firkin 1'))
  }
})

test('Three glasses: one for him, one for the booth, and one for himself', () => {
  const room = vault()
  room.run(5)
  room.run(40, { barrel: 'broached' })
  const facts = { barrel: 'poured' }
  const seen = { running: 0, given: null, set: null }
  let was = false
  room.run(75, facts, (t) => {
    const now = room.seen('Cider running')
    if (now && !was) seen.running++
    was = now
    if (seen.given === null && room.seen('Glass of strike cider 1')) seen.given = 0
    if (seen.given === 0 && !room.seen('Glass of strike cider 1')) seen.given = t
    // The booth has it from the moment it leaves his hand, and not before.
    assert.ok(!(room.seen('Glass of strike cider 2') && room.seen('Second glass in the booth')))
    if (room.seen('Second glass in the booth')) seen.set ??= t
    for (const [i, hand] of [[2, 0], [3, 1]])
      if (room.seen('Glass of strike cider ' + i) && seen.given && i === 3) assert.ok(room.apart('Glass of strike cider 3', room.hands[hand]) < 9)
  })
  assert.equal(seen.running, 3, 'the spigot is shut between glasses')
  assert.ok(seen.given > 0 && seen.set > seen.given)
  assert.ok(near(room.person, 258, 335), 'and he stays by the booth')
  assert.ok(room.seen('Glass of strike cider 3') && !room.seen('Glass on the firkin 3'))
  assert.ok(room.apart('Cooper’s mallet', room.hands[1]) > 12, 'the mallet is through his belt')
  // He does not go back to knocking.
  room.run(60, facts, () => assert.ok(near(room.person, 258, 335)))
})

test('Hurried through it, he still does one thing at a time', () => {
  const room = vault()
  room.run(5)
  room.run(0.5, { barrel: 'broached' })
  let blow = null
  room.run(110, { barrel: 'poured' }, (t) => {
    if (room.seen('Splash')) blow ??= t
    if (room.seen('Cider running')) assert.ok(blow !== null)
  })
  assert.ok(near(room.person, 258, 335) && room.seen('Second glass in the booth'))
})

test('Coming back in finds it done, with or without motion', () => {
  for (const reduced of [false, true]) {
    const still = { reduced, most: 9 }
    const open = vault()
    open.run(0.5, { barrel: 'broached' }, undefined, still)
    assert.ok(near(open.person, 621.4, 153.4) && open.seen('Spigot') && open.seen('Glass on the firkin 1'))
    const done = vault()
    done.run(0.5, { barrel: 'poured' }, undefined, still)
    assert.ok(near(done.person, 258, 335) && done.seen('Second glass in the booth') && done.seen('Glass of strike cider 3'))
    assert.ok(!done.seen('Glass on the firkin 2') && done.seen('Spigot') && !done.seen('Cider running'))
    assert.ok(done.apart('Caged inspection lamp', 'Firkin') < 62)
  }
})

test('Reducing motion resolves the current stage of the pour, including a live handoff', () => {
  const poured = { barrel: 'poured' }
  const quiet = { reduced: true, most: Infinity }
  const approach = vault()
  approach.run(2)
  approach.run(9, { barrel: 'broached' })
  approach.run(1 / 60, { barrel: 'broached' }, undefined, quiet)
  assert.ok(near(approach.person, 621.4, 153.4))
  assert.ok(approach.seen('Spigot') && approach.seen('Glass on the firkin 1'))
  for (const elapsed of [0, 2.7, 14]) {
    const room = vault()
    room.run(0.1, { barrel: 'broached' }, undefined, { reduced: !elapsed })
    if (elapsed) room.run(elapsed, poured)
    const atBooth = () => {
      assert.ok(near(room.person, 258, 335))
      assert.deepEqual(room.person.stand, { x: 292, y: 364, h: 0 })
      assert.ok(room.seen('Glass of strike cider 3') && room.seen('Second glass in the booth'))
      assert.ok(!room.seen('Cider running') && !room.seen('Glass of strike cider 2'))
    }
    room.run(1 / 60, poured, atBooth, quiet)
    const glass = room.at('Glass of strike cider 3')
    room.run(0.1, poured, atBooth, { reduced: true })
    assert.deepEqual(room.at('Glass of strike cider 3'), glass)
    room.run(0.2, poured, atBooth)
  }
})

test('Olaf drinks at the rim with the cider level and contained in the tilted tumbler', () => {
  const room = vault()
  const glass = room.find('Glass of strike cider 3')
  const liquid = glass.getObjectByName('Strike cider')
  const head = room.find('Torso').getObjectByName('Olaf Brandt')
  const rim = new Vector3()
  const lip = new Vector3()
  const vertex = new Vector3()
  let samples = 0
  let contact = 0
  room.run(0.1, { barrel: 'broached' })
  room.run(43, { barrel: 'poured' }, () => {
    if (!glass.visible || glass.rotation.x > -0.05) return
    samples++
    const points = liquid.geometry.attributes.position
    let high = 0
    for (let i = 0; i < points.count; i++) {
      vertex.fromBufferAttribute(points, i)
      assert.ok(vertex.y >= 0 && vertex.y <= 8.2)
      assert.ok(Math.hypot(vertex.x, vertex.z) <= 2.42 + (0.58 * vertex.y) / 8.2)
      high = Math.max(high, vertex.y)
    }
    // The last cap is the flat centre of the surface, below the meniscus.
    const surface = []
    for (let i = points.count - 20; i < points.count; i++) {
      surface.push(liquid.localToWorld(vertex.fromBufferAttribute(points, i)).y)
    }
    assert.ok(Math.max(...surface) - Math.min(...surface) < 0.001)
    if (high > 8.08) {
      glass.localToWorld(rim.set(0, 9, -3))
      head.localToWorld(lip.fromBufferAttribute(head.geometry.attributes.position, head.userData.lips.inside + 13))
      assert.ok(rim.distanceTo(lip) < 0.2)
      contact++
    }
  })
  assert.ok(samples > 150 && contact > 65)
})

test('The porter goes where he goes, and there is a way there', () => {
  const { navigation, exits } = locations.barrels
  const room = vault()
  const stands = []
  const watch = () => stands.at(-1) !== room.person.stand && stands.push(room.person.stand)
  room.run(9, {}, watch)
  assert.deepEqual(stands, [null], 'on his round he is met where he always was')
  room.run(45, { barrel: 'broached' }, watch)
  assert.equal(stands.length, 2)
  room.run(60, { barrel: 'poured' }, watch)
  assert.equal(stands.length, 3)
  const [, barrel, booth] = stands
  for (const [a, b] of [[room.person.spot, barrel], [barrel, booth], [room.person.spot, booth]])
    assert.deepEqual(navigation.route(a, b).at(-1), b)
  for (const exit of exits) assert.deepEqual(navigation.route(exit.arrival, booth).at(-1), booth)
  // Close enough to be talking, and not on top of him.
  for (const [stand, x, y] of [[barrel, 621.4, 153.4], [booth, 258, 335]]) {
    const d = Math.hypot(stand.x - x, stand.y - y)
    assert.ok(d > 30 && d < 80, String(d))
  }
  assert.ok(!navigation.walkable({ x: 609, y: 159, h: 0 }), 'nobody walks through the firkin')
  // Another night, before any of it.
  vault().run(0.1)
  assert.equal(room.person.stand, null)
})

test('Olaf’s cap clears his eyes and the drinking rim has a clear approach to his lower lip', () => {
  const room = vault()
  const head = room.find('Torso').getObjectByName('Olaf Brandt')
  const p = head.geometry.attributes.position
  let peak = 0
  for (let i = head.userData.faceCount; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    if (z > 9 && Math.abs(x) < 6) {
      assert.ok(y > 8, 'peak covers the eyes')
      peak = Math.max(peak, z)
    }
    if (Math.abs(x) < 3 && y < 1) assert.ok(z < 6.8, 'hair crosses the tumbler')
  }
  assert.ok(peak > 10)
})

test('Olaf’s braces lie above both shoulders from the front of the yoke to the back', () => {
  const torso = vault().find('Torso')
  const shirt = new Mesh(torso.geometry, torso.material)
  const finish = shirt.geometry.attributes.finishKind
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  for (const x of [-8.8, -8, -7, 7, 8, 8.8]) {
    for (let z = -5.5; z <= 6.5; z += 0.5) {
      ray.ray.origin.set(x, 40, z)
      const hits = ray.intersectObject(shirt, false)
      const surface = (roughness) => hits.find((h) => Math.abs(finish.getX(h.face.a) - roughness) < 0.001)
      const strap = surface(0.63)
      const wool = surface(0.84)
      assert.ok(strap && wool, 'missing material at ' + [x, z])
      const gap = wool.distance - strap.distance
      assert.ok(gap > 0 && gap < 1.8, 'webbing cuts through or floats at ' + [x, z])
    }
  }
})

test('Olaf’s leather patches stay outside the elbows while the wool folds under the mallet', () => {
  const room = vault()
  const arms = room.root.getObjectsByProperty('name', 'Shoulder')
  assert.equal(arms.length, 2)
  const patches = arms.map((arm, side) => {
    const { position, finishKind } = arm.geometry.attributes
    const indices = []
    for (let i = 0; i < position.count; i++) {
      if (Math.abs(finishKind.getX(i) - 0.53) > 0.001) continue
      indices.push(i)
      assert.ok(position.getZ(i) < 0.04)
    }
    assert.ok(indices.length > 50)
    const averageX = indices.reduce((x, i) => x + position.getX(i), 0) / indices.length
    assert.ok((side ? 1 : -1) * averageX > 1)
    return indices
  })
  assert.equal(patches[0].length, patches[1].length)
  let travel = 0
  const initial = arms.map((arm, side) => new Vector3().fromBufferAttribute(arm.geometry.attributes.position, patches[side][0]))
  const n = new Vector3()
  room.run(7, {}, () => {
    arms.forEach((arm, side) => {
      const { position, normal } = arm.geometry.attributes
      for (const i of patches[side]) {
        n.fromBufferAttribute(normal, i)
        assert.ok(Math.abs(n.length() - 1) < 0.001)
      }
      const p = new Vector3().fromBufferAttribute(position, patches[side][0])
      travel = Math.max(travel, p.distanceTo(initial[side]))
    })
  })
  assert.ok(travel > 1)
})

test('The ends of Olaf’s hair trail the lantern turn while the roots stay under his cap', () => {
  const room = vault()
  const head = room.find('Torso').getObjectByName('Olaf Brandt')
  const p = head.geometry.attributes.position
  const { sway, trail } = head.morphTargetDictionary
  const shapes = head.geometry.morphAttributes.position
  const [[first, end]] = head.userData.tendrils
  let tips = 0, roots = 0
  for (let i = first; i < end; i++) {
    const displacement = Math.hypot(shapes[sway].getX(i), shapes[trail].getZ(i))
    if (p.getY(i) > 9.8) {
      assert.ok(displacement < 0.05)
      roots++
    }
    if (p.getY(i) < -1) {
      assert.ok(displacement > 0.5 && displacement < 1)
      tips++
    }
  }
  assert.ok(roots > 0 && tips > 0)
  const swing = () => Math.hypot(head.morphTargetInfluences[sway], head.morphTargetInfluences[trail])
  let peak = 0
  room.run(6, {}, () => { peak = Math.max(peak, swing()) })
  assert.ok(peak > 0.01)
  room.run(0.1, {}, undefined, { reduced: true, most: Infinity })
  const still = swing()
  room.run(0.3, {}, () => assert.equal(swing(), still), { reduced: true })
})
