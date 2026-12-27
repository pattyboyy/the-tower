import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Scene, Vector3 } from 'three'
import { conversation } from '../src/dialogue.js'
import { give, has, outfit } from '../src/items.js'
import { cast } from '../src/npcs/index.js'
import { residentsIn } from '../src/npcs/residents.js'
import { locations } from '../src/locations.js'
import { reading } from '../src/reading.js'
import { book, headline, review } from '../src/tasks.js'

const night = (extra = {}) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, knows: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries(cast.map((one) => [one.id, one]))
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
const order3 = (p) =>
  reading({ ...p, facts: { nightKeys: 'signe', night: 'side-door', ...p.facts } })
    .map((l) => l.text)
    .find((l) => /Order 3\./.test(l))
const signed = (extra = {}) => {
  const p = night({
    ...extra,
    facts: { parcel: 'returned', ...extra.facts },
    knows: { post: true, ...extra.knows },
    people: { karin: met('hub', 'hello', 'opened'), ...extra.people },
  })
  give(p, ['settlement', 'bell-box-key'])
  return p
}

test('Benjamin is told he is off, and goes home by way of Nora', () => {
  const p = signed()
  const boy = conversation(who.benjamin, p)
  go(boy, 'key', 'delivered')
  assert.deepEqual(review(p).map(headline).filter((n) => /Nothing left/.test(n)), ['New task: Nothing left to carry'])
  assert.match(go(boy, 'relieved').line, /What do you do\? When you’re off\?/)
  assert.equal(who.benjamin.away(p.facts), false)
  const before = p.morale
  const home = go(boy, 'home')
  assert.equal(p.facts.boy, 'home')
  assert.equal(p.morale, before + 1)
  assert.ok(home.choices.every((c) => c.leave), 'there is nothing to say after good night')
  assert.equal(who.benjamin.away(p.facts), true)
  assert.ok(review(p).map(headline).includes('Task complete: Nothing left to carry'))
  // Two people notice.
  p.people.nora = met('hub', 'hello')
  assert.match(go(conversation(who.nora, p), 'goodnight').line, /did not know where to file it/)
  const karin = conversation(who.karin, p)
  assert.ok(!offers(karin, 'given'))
  assert.match(go(karin, 'sent').line, /back in a minute/)
  assert.match(order3(p), /has gone home to bed/)
})

test('Or he is given the wall', () => {
  const p = signed()
  const boy = conversation(who.benjamin, p)
  go(boy, 'key', 'delivered', 'relieved')
  // He can think better of it either way, once.
  assert.match(go(boy, 'post').line, /Is that post\?/)
  assert.ok(!offers(boy, 'relieved'))
  assert.match(go(boy, 'round').line, /It doesn’t rattle/)
  assert.equal(p.facts.boy, 'round')
  assert.equal(who.benjamin.away(p.facts), false)
  go(boy, 'hub')
  assert.ok(!offers(boy, 'relieved') && !offers(boy, 'post'))
  assert.match(go(boy, 'forme').line, /you’ve a book out/)
  assert.match(go(conversation(who.karin, p), 'given').line, /Two of them were right/)
  assert.match(order3(p), /has a round now/)
})

test('Karin is read her own letter, and what it means depends on the lanes', () => {
  const ask = (lanes, knows = { strikeOpen: true }) => {
    const p = signed({ facts: { lanes }, knows })
    const karin = conversation(who.karin, p)
    go(karin, 'towork')
    return [p, karin]
  }
  assert.ok(!offers(ask(undefined, {})[1], 'letter'), 'he has not heard how Lennart reads it')
  const [p, karin] = ask()
  assert.ok(review(p).map(headline).includes('New task: To the letter'))
  go(karin, 'letter')
  assert.ok(!offers(karin, 'late'))
  assert.match(go(karin, 'never').line, /I’ve been out for eleven years/)
  assert.match(go(karin, 'out').line, /It says I stop/)
  assert.equal(p.facts.karin, 'out')
  assert.ok(review(p).map(headline).includes('Task complete: To the letter'))
  const hub = go(karin, 'hub')
  assert.match(hub.line, /not serving/)
  assert.ok(!offers(karin, 'order') && !offers(karin, 'letter'))
  assert.deepEqual(hub.choices.filter((c) => c.leave).map((c) => c.text), ['Leave her to it'])
  assert.match(order3(p), /to the letter it was never open/)
  for (const lanes of ['struck', 'won']) {
    const [, tonight] = ask(lanes)
    go(tonight, 'letter')
    assert.ok(!offers(tonight, 'never'), lanes)
    assert.match(go(tonight, 'late', 'out').line, /It says I start/)
  }
})

test('She never went back, and Lennart has it minuted', () => {
  const p = signed({ facts: { karin: 'out' }, people: { lennart: met('lane', 'hello', 'terms') } })
  const lennart = conversation(who.lennart, p)
  assert.match(go(lennart, 'second').line, /with my face shut/)
  assert.match(who.lennart.nodes.carried.line({ visited: (key) => key === 'second', facts: {}, flags: {} }), /Three for\. Stål, to the letter/)
  assert.match(who.lennart.nodes.carried.line({ visited: () => false, facts: {}, flags: {} }), /Two for/)
})

test('Hearing about the post from Malte does not empty the counter', () => {
  const p = night({ knows: { post: true, carbon: true }, people: { karin: met('hello') } })
  const karin = conversation(who.karin, p, () => 0.99)
  go(karin, 'rule')
  const claim = karin.current().choices.find((c) => c.to === 'released')
  assert.ok(claim.parts.some(([label]) => /Malte Engman/.test(label)))
  assert.match(conversation(who.benjamin, p).current().direction, /like soup/)
  assert.ok(!order3(p).includes('Returned by hand'))
  go(karin, 'released', 'opened')
  assert.ok(has(p, 'bell-box-key'))
  review(p)
  assert.equal(book(p).find((t) => t.id === 'parcel').state, 'done')
})

// Both of them in one room, on one clock.
function hall() {
  const scene = new Scene()
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  const people = residentsIn('sorting')
  const updates = people.map((person) => person.model(scene, person, locations.sorting.playerScale))
  if (original === undefined) delete globalThis.document
  else globalThis.document = original
  const find = (name) => scene.getObjectByName(name)
  let t = 0
  return {
    find,
    boy: find('Benjamin Vik'),
    where: (name) => find(name).getWorldPosition(new Vector3()),
    run(seconds, facts = {}, speaking = null, each = () => {}, reduced = false) {
      for (let i = 0; i < seconds * 30; i++) {
        t += 1 / 30
        people.forEach((person, j) =>
          updates[j](t, 1 / 30, { x: 454, y: 322, h: 0 }, person.id === speaking, facts, reduced),
        )
        scene.updateMatrixWorld(true)
        each(t)
      }
    },
  }
}
const parcel = { parcel: 'returned' }

test('Benjamin supports the underside through the strike and Karin’s plait stays connected as she leans', () => {
  const room = hall(), karin = room.find('Karin Stål')
  const box = room.find('String-tied parcel')
  const hands = room.boy.getObjectsByProperty('name', 'Fingers')
  const plait = [1, 2, 3].map((i) => room.find('Plait ' + i))
  const end = (piece) => piece.localToWorld(new Vector3(0, -6.7, 0))
  let checked = 0
  room.run(11, {}, null, (t) => {
    for (let i = 1; i < plait.length; i++)
      assert.ok(end(plait[i - 1]).distanceTo(room.where(plait[i].name)) < 1e-5)
    const nape = karin.worldToLocal(room.where('Plait 1'))
    const tail = karin.worldToLocal(end(plait[2]))
    assert.ok(nape.y - tail.y > 13.5, 'ribbon lifted behind her head at ' + t)
    if (t < 8.4 || t > 8.7) return
    for (const hand of hands) {
      for (const k of hand.userData.tips) {
        const tip = new Vector3().fromBufferAttribute(hand.geometry.attributes.position, k)
        box.worldToLocal(hand.localToWorld(tip))
        assert.ok(Math.abs(tip.x) < 11 && tip.y < -7 && tip.y > -8.5, 'lost support at ' + t)
        checked++
      }
    }
  })
  assert.ok(checked >= 64)
})

test('He waits at the counter while she is talking, and on his own mark while he is', () => {
  const room = hall()
  room.run(30, {}, 'karin')
  const at = room.boy.position.clone()
  room.run(20, {}, 'karin')
  assert.ok(at.distanceTo(room.boy.position) < 1e-6)
  const [a, b] = ['String-tied parcel', 'Cancellation stamp'].map(room.where)
  assert.ok(a.distanceTo(b) / locations.sorting.playerScale < 40, 'within her reach')
  // And goes on with his round from there when she has finished.
  let furthest = 0
  room.run(16, {}, null, () => (furthest = Math.max(furthest, at.distanceTo(room.boy.position))))
  assert.ok(furthest > 100)
  room.run(30, {}, 'benjamin')
  const mark = room.boy.position.clone()
  room.run(10, {}, 'benjamin')
  assert.ok(mark.distanceTo(room.boy.position) < 1e-6 && mark.distanceTo(at) > 100)
})

test('The parcel changes hands once, in one place, and comes back as paper', () => {
  const room = hall()
  room.run(20, {}, 'karin')
  const his = room.find('String-tied parcel'),
    hers = room.find('Signed parcel'),
    stamp = room.find('Cancellation stamp'),
    drawer = room.find('Counter drawer')
  assert.ok(his.visible && !hers.visible)
  let last = [true, room.where('String-tied parcel')],
    swaps = 0,
    opened = 0,
    seated = false,
    joints = null
  const arms = ['Forearm', 'Fingers'].flatMap((name) => [room.boy, room.find('Karin Stål')].flatMap((g) => g.getObjectsByProperty('name', name)))
  room.run(30, parcel, 'karin', (t) => {
    assert.ok(his.visible !== hers.visible, 'in one pair of hands at ' + t)
    const now = [his.visible, room.where(his.visible ? 'String-tied parcel' : 'Signed parcel')]
    if (now[0] !== last[0]) {
      swaps++
      assert.ok(now[1].distanceTo(last[1]) / locations.sorting.playerScale < 3, 'a jump of ' + now[1].distanceTo(last[1]))
    }
    last = now
    opened = Math.max(opened, drawer.position.x)
    if (stamp.visible && drawer.position.x > 12 && stamp.position.y < 46) {
      const positions = stamp.geometry.attributes.position
      for (let i = 0; i < positions.count; i++) {
        const p = drawer.worldToLocal(stamp.localToWorld(new Vector3().fromBufferAttribute(positions, i)))
        assert.ok(p.x < -20.9 && p.x > -34 && p.z > 5.9 && p.z < 22.1 && p.y > 41.65, 'stamp through drawer')
      }
      seated = true
    }
    assert.ok(!room.find('Postal seal').visible, 'nobody stamps it')
    const next = arms.map((m) => m.position.clone())
    joints?.forEach((v, i) => assert.ok(v.distanceTo(next[i]) < 5, 'an arm jumps at ' + t))
    joints = next
  })
  assert.equal(swaps, 2)
  assert.ok(seated, 'stamp laid flat inside the drawer')
  assert.ok(his.scale.y < 0.2, 'folded flat')
  assert.ok(opened > 8 && drawer.position.x < 0.01, 'the drawer has been opened and shut')
  assert.equal(stamp.visible, false)
  // He has gone back to his mark, and stays there.
  const mark = room.boy.position.clone()
  room.run(40, parcel)
  assert.ok(mark.distanceTo(room.boy.position) < 1e-6)
})

test('Coming back in finds it over, with or without motion', () => {
  for (const reduced of [false, true]) {
    const room = hall()
    room.run(0.2, { ...parcel, karin: 'out', boy: 'round' }, null, undefined, reduced)
    assert.equal(room.find('Cancellation stamp').visible, false)
    assert.equal(room.find('Ink pad').visible, false)
    assert.ok(room.find('Bundle of letters').visible && !room.find('String-tied parcel').visible)
    const gone = hall()
    gone.run(0.2, { ...parcel, boy: 'home' }, null, undefined, reduced)
    assert.equal(gone.boy.visible, false)
  }
})

test('He finishes saying good night before he goes, and is gone at the gate', () => {
  const room = hall()
  room.run(20, {}, 'karin')
  room.run(40, parcel)
  const mark = room.boy.position.clone()
  const home = { ...parcel, boy: 'home' }
  room.run(5, home, 'benjamin')
  assert.ok(room.boy.visible && mark.distanceTo(room.boy.position) < 1e-6)
  let last = room.boy.rotation.y
  room.run(20, home, null, (t) => {
    const turn = Math.abs(Math.atan2(Math.sin(room.boy.rotation.y - last), Math.cos(room.boy.rotation.y - last)))
    assert.ok(turn < 0.2, 'he spins at ' + t)
    last = room.boy.rotation.y
  })
  assert.equal(room.boy.visible, false)
  assert.ok(mark.distanceTo(room.boy.position) > 60)
})

test('The dispatch satchel swings on its strap through the counter turn and rests with Benjamin', () => {
  const room = hall()
  const bag = room.find('Dispatch satchel')
  const anchor = bag.position.clone()
  const relative = new Matrix4(), inverse = new Matrix4(), v = new Vector3()
  const near = ['Thigh', 'Shoulder', 'Forearm', 'String-tied parcel'].map((name) => room.boy.getObjectByName(name))
  let last, min = 0, max = -1
  room.run(14, {}, null, (t) => {
    const angle = bag.rotation.x
    min = Math.min(min, angle)
    max = Math.max(max, angle)
    assert.deepEqual(bag.position, anchor)
    if (last !== undefined) assert.ok(Math.abs(angle - last) < 0.04)
    last = angle
    // Check the moving leather case in its own frame, below the brass loops.
    inverse.copy(bag.matrixWorld).invert()
    for (const mesh of near) {
      relative.multiplyMatrices(inverse, mesh.matrixWorld)
      const p = mesh.geometry.attributes.position
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(relative)
        if (Math.abs(v.x) < 7.56 && v.y < -3.3 && v.y > -16.7 && Math.abs(v.z) < 3.12)
          assert.fail(mesh.name + ' crossed the satchel at ' + t)
      }
    }
  })
  assert.ok(max - min > 0.16)
  const letters = { ...parcel, boy: 'round' }
  room.run(0.2, letters, null, undefined, true)
  const held = bag.matrixWorld.clone()
  room.run(1, letters, null, undefined, true)
  assert.ok(bag.matrixWorld.equals(held))
})

test('Benjamin takes the corner before separating the envelope and carries it back to the binding', () => {
  const room = hall()
  const letter = room.find('Envelope')
  const bundle = room.find('Bundle of letters')
  const hand = room.boy.getObjectByName('Fingers')
  const relative = new Matrix4(), corner = new Vector3()
  const facts = { ...parcel, boy: 'round' }
  let previous, held = false, released = false
  room.run(0.3)
  assert.ok(!letter.visible && !bundle.visible)
  room.run(8, facts, null, () => {
    assert.equal(letter.visible, bundle.visible)
    if (!letter.visible) return
    assert.ok(!room.find('String-tied parcel').visible)
    relative.copy(bundle.matrixWorld).invert().multiply(letter.matrixWorld)
    const offset = new Vector3().setFromMatrixPosition(relative)
    const grip = letter.localToWorld(corner.set(-6.5, -2, 0.4))
    const distance = hand.worldToLocal(grip).length()
    if (previous) assert.ok(letter.position.distanceTo(previous) < 1.4, 'Envelope jumps')
    previous = letter.position.clone()
    if (distance > 3) {
      assert.ok(Math.hypot(offset.x, offset.y) < 0.1 && Math.abs(offset.z - 3.24) < 0.1)
      released = true
    } else if (letter.position.y > 75) {
      assert.ok(distance < 0.01)
      held = true
    }
    // The topmost knot of the binding stands 2.675 units above the centre.
    for (const x of [-7, 0, 7]) for (const y of [-4.5, 0, 4.5]) {
      const p = corner.set(x, y, -0.25).applyMatrix4(relative)
      if (Math.abs(p.x) < 7.6 && Math.abs(p.y) < 5.4) assert.ok(p.z > 2.68)
    }
  })
  assert.ok(held && released)
  room.run(0.2, facts, null, undefined, true)
  const still = letter.matrixWorld.clone()
  room.run(1, facts, null, undefined, true)
  assert.ok(letter.matrixWorld.equals(still))
})
