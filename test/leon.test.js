import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Scene, ShaderMaterial, Texture, Vector3 } from 'three'
import { conversation, stateOf, tally } from '../src/dialogue.js'
import { about, give, has, outfit, proved, trust } from '../src/items.js'
import { cast, peopleIn } from '../src/npcs/index.js'
import { locations } from '../src/locations.js'
import { scenes } from '../src/things.js'
import { book, headline, review } from '../src/tasks.js'
import { bell } from '../src/locks.js'

// Leon Strand, who has had the porter's walk on a shelf for eleven years, and
// the knock that he and Ada will make for anybody who can say whose it is.
const night = (extra = {}) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, knows: {}, people: {}, routes: [], ...structuredClone(extra) })
const who = Object.fromEntries([...scenes, ...cast].map((one) => [one.id, one]))
const met = (node, ...visited) => ({ visited: [node, ...visited], node, rolls: {}, flags: {} })
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key)
function go(chat, ...path) {
  for (const key of path) {
    const node = chat.current()
    const i = node.choices.findIndex((c) => (c.to === key || c.check?.miss === key) && !c.leave)
    assert.ok(i >= 0, node.key + ' has no way to ' + key)
    chat.choose(i)
  }
  return chat.current()
}
const names = (p) => review(p).map(headline)
const six = () => 0.99,
  one = () => 0
// As far as the pen over the label.
function toLabel(p, dice = six) {
  const chat = conversation(who.leon, p, dice)
  if (chat.current().key === 'hello') go(chat, 'tone', 'hub')
  go(chat, 'ask', 'whose', 'foot', 'glove', 'made', 'door', 'rap', 'waited', 'label')
  return chat
}
const carrying = (knock, extra = {}) => {
  const p = night({
    ...extra,
    facts: { strikeReport: 'partial', nightKeys: 'signe', knock, ...extra.facts },
    people: { signe: met('sound', 'honest'), ...extra.people },
  })
  give(p, 'recorder')
  return p
}

test('He knows the porter by his shoes, whichever they are', () => {
  assert.equal(who.leon.room, 'foley')
  assert.ok(who.leon.spot)
  const p = night()
  assert.match(conversation(who.leon, p).current().line, /Resoled four times/)
  assert.match(conversation(who.leon, p).current().line, /headphones comes off/, 'and he is met again as he is')
  for (const [on, line] of [['orchard-boots', /Rubber/], ['skates', /Steel/]]) {
    const q = night()
    give(q, on)
    q.wearing.feet = on
    const hello = conversation(who.leon, q).current()
    assert.match(hello.line, line)
    assert.match(hello.thought[1], /left foot/)
  }
  // He says where the porter slows down. The porter did not know.
  assert.match(go(conversation(who.leon, night()), 'shoes').thought[1], /never once slowed down/)
})

test('The footsteps over the lobby are his own', () => {
  const p = night()
  let leon = conversation(who.leon, p)
  go(leon, 'tone', 'hub')
  assert.ok(!offers(leon, 'lobby'), 'nobody has told him there are any')
  p.people.ada = met('hub', 'hello', 'overhead')
  p.knows.pacing = true
  assert.deepEqual(names(p), ['New task: Thirty-one steps'])
  leon = conversation(who.leon, p)
  const lobby = go(leon, 'lobby')
  assert.match(lobby.line, /couldn’t get him out/)
  assert.equal(lobby.thoughts.length, 2)
  assert.equal(lobby.thought, undefined, 'the post is not his yet')
  assert.deepEqual(names(p), ['Task complete: Thirty-one steps'])
  assert.match(go(leon, 'breath').line, /nineteen seconds/)
  assert.equal(p.knows.breath, true)
  assert.match(go(leon, 'listening').line, /I’d have it/)
  // Not saying anything is an answer he can use.
  const q = night({ knows: { pacing: true, ownWalk: true }, people: { leon: met('lobby', 'hello', 'tone') } })
  assert.match(go(conversation(who.leon, q), 'breath', 'unsaid').line, /exactly how it goes/)
  // With the post his, the walk was always the Night Manager's.
  const r = night({ knows: { pacing: true, post: true } })
  assert.equal(go(conversation(who.leon, r), 'tone', 'lobby').thought[0], 'Duty')
  // The list on the cue sheet is as good as Ada for knowing about it.
  const listed = night({ people: { cues: met('list', 'sheet') } })
  assert.ok(offers((leon = conversation(who.leon, listed)), 'tone') && go(leon, 'tone') && offers(leon, 'lobby'))
  // And Ada has him in front of her at last.
  const ada = conversation(who.ada, p)
  assert.match(go(ada, 'sitter').line, /You’re my best/)
  assert.ok(!offers(ada, 'sitter'))
})

test('Order 8 leaves him listening to the building, or to a telephone', () => {
  const p = night({ facts: { occupancy: 'struck' }, people: { leon: met('hub', 'hello', 'tone') } })
  const leon = conversation(who.leon, p)
  assert.match(leon.current().line, /He means the quiet/)
  assert.match(go(leon, 'quiet').line, /all in time/)
  assert.match(go(leon, 'hub').line, /both ears/)
  const q = night({ facts: { occupancy: 'asked' }, people: { leon: met('hub', 'hello', 'tone') } })
  const rung = conversation(who.leon, q)
  assert.match(rung.current().line, /It’s rung/)
  assert.match(go(rung, 'rung').others[1][1], /Thursdays/)
  assert.ok(!/It’s rung/.test(go(rung, 'hub').line))
})

test('To have it made he has to say how near he was, and then do it himself', () => {
  const p = night()
  const leon = conversation(who.leon, p, six)
  go(leon, 'tone', 'hub', 'ask')
  assert.deepEqual(names(p), ['New task: Take one'])
  assert.match(go(leon, 'any').line, /four people/)
  // He may put himself at the desk. It does not sound right, and he says so.
  assert.match(go(leon, 'whose', 'desk').others[0][1], /nearer than that/)
  assert.deepEqual(
    leon.current().choices.map((c) => c.to),
    ['foot'],
  )
  go(leon, 'foot', 'glove')
  assert.equal(p.knows.glove, true)
  assert.match(go(leon, 'made', 'wrong').others[0][1], /one he’s not been on/)
  assert.equal(leon.current().speaker, 'Ada Wik', 'each of them speaks under their own name')
  assert.ok(!p.facts.door)
  assert.equal(go(leon, 'door').thought[0], 'Duty')
  assert.equal(p.facts.door, 'set')
  const rap = go(leon, 'rap')
  assert.equal(rap.cue, 'glove')
  assert.match(rap.direction, /pull it off with your teeth/)
  go(leon, 'waited')
  assert.equal(p.facts.door, 'taken')
  assert.deepEqual(
    go(leon, 'label').choices.map((c) => c.to),
    ['forged', 'honest', 'left'],
  )
  const task = book(p).find((t) => t.id === 'takeone')
  assert.deepEqual(task.steps.map(([, done]) => done), [true, true, false])
})

test('One who does not remember the glove gets a question mark, and it stays one', () => {
  const p = night()
  const leon = conversation(who.leon, p, one)
  go(leon, 'tone', 'hub', 'ask', 'whose', 'foot')
  assert.match(go(leon, 'vague').line, /question mark/)
  assert.ok(!p.knows.glove)
  assert.equal(go(leon, 'made', 'door', 'rap').cue, 'rap')
  // What he has heard and found since tells in his favour.
  const check = who.leon.nodes.foot.choices[0].check
  const odds = (extra) => tally(check, night(extra), stateOf(night(extra))).total
  assert.equal(odds({ knows: { reel: true, breath: true } }) - odds({}), 3)
})

test('He can walk out in the middle, and it is still the middle when he comes back', () => {
  const p = night()
  const leon = conversation(who.leon, p, six)
  go(leon, 'tone', 'hub', 'ask', 'whose', 'foot', 'glove', 'made', 'door')
  assert.equal(conversation(who.leon, p).current().key, 'door')
  go(conversation(who.leon, p), 'rap')
  const back = conversation(who.leon, p)
  assert.equal(back.current().key, 'waited')
  assert.equal(p.knows.knocked, true)
  go(back, 'label')
  assert.equal(conversation(who.leon, p).current().key, 'label', 'nobody goes anywhere until it has a label')
  // Left before the door, the asking can be picked up again.
  const q = night()
  const chat = conversation(who.leon, q, six)
  go(chat, 'tone', 'hub', 'ask')
  assert.ok(offers(conversation(who.leon, q), 'whose') && !offers(conversation(who.leon, q), 'ask'))
})

test('The label makes it a proof, until somebody who would know has heard it', () => {
  const p = night({ facts: { strikeReport: 'partial' }, knows: { blotter: true, glass: true } })
  const leon = toLabel(p)
  const before = trust(p)
  assert.equal(proved(p).length, 2)
  go(leon, 'forged')
  assert.ok(has(p, 'recorder'))
  assert.match(about(p, 'recorder'), /SIDE DOOR\. 23:40/)
  assert.equal(proved(p).length, 3, 'it counts')
  assert.equal(trust(p), before, 'Signe has not been told so')
  assert.ok(names(p).includes('Task complete: Take one'))
  // Märta has no ear. She knows where there is one.
  p.people.marta = met('hub', 'hello', 'vale', 'picket')
  const marta = conversation(who.marta, p)
  assert.ok(offers(marta, 'short') && !offers(marta, 'table'), 'three things, and she would like to see them')
  go(marta, 'short', 'hub')
  assert.match(go(marta, 'tin').line, /‘Hollow,’/)
  assert.equal(proved(p).length, 2)
  assert.ok(!offers((go(marta, 'hub'), marta), 'tin'))
})

test('Olaf hears that there is no house behind it, whatever it says on the lid', () => {
  for (const [knock, line] of [['forged', /I’d not play that to her/], ['honest', /good sound knock/]]) {
    const p = carrying(knock, { people: { olaf: met('cellar', 'hello') } })
    const olaf = conversation(who.olaf, p)
    const tape = go(olaf, 'tape')
    assert.match(tape.line, line)
    assert.equal(tape.cue, 'tape')
    assert.ok(!proved(p).includes('knock'))
    assert.ok(!offers((go(olaf, 'cellar'), olaf), 'tape'))
  }
})

test('Oona knows which one it is not, and gives away the one it is', () => {
  const p = carrying('forged', { people: { oona: met('hub', 'hello') } })
  const oona = conversation(who.oona, p)
  assert.ok(!offers(oona, 'fader'), 'he has not asked her about the Gala')
  assert.match(go(oona, 'tin').line, /no piano under it/)
  assert.match(go(oona, 'fader').line, /isn’t on the copy/)
  // Asked later instead, she can still be asked.
  const q = carrying('forged', { people: { oona: met('tin', 'hello') } })
  assert.ok(offers(conversation(who.oona, q), 'fader'))
  // Once he has heard the real one it is only a tape.
  const r = carrying('honest', { knows: { reel: true }, people: { oona: met('hub', 'hello') } })
  const third = conversation(who.oona, r)
  assert.match(go(third, 'tin').line, /You waited/)
  assert.ok(!offers(third, 'fader'))
})

test('With the real one heard, nobody offers to call this one that', () => {
  const p = night({ knows: { reel: true } })
  const leon = toLabel(p)
  assert.deepEqual(
    leon.current().choices.map((c) => c.to),
    ['honest', 'left'],
  )
  // And one labelled earlier stops counting beside it.
  const q = carrying('forged', { knows: { reel: true, blotter: true } })
  assert.deepEqual(proved(q), ['blotter', 'reel'])
})

test('Signe is played her own knock, and it is not hers', () => {
  const p = carrying('forged', { knows: { blotter: true, glass: true, glove: true } })
  const before = trust(p)
  let signe = conversation(who.signe, p)
  assert.ok(offers(signe, 'count') && !offers(signe, 'again'), 'three, if nobody plays it')
  // Two of them get tapped. He can still put it away.
  go(signe, 'count')
  assert.match(go(signe, 'two').line, /It wants three/)
  assert.equal(trust(p), before)
  signe = conversation(who.signe, p)
  const forgery = go(signe, 'forgery')
  assert.equal(forgery.cue, 'tape-glove')
  assert.match(forgery.line, /That’s you/)
  assert.equal(trust(p), before - 2)
  assert.equal(proved(p).length, 2)
  assert.match(go(signe, 'insist').line, /took my glove off/)
  assert.match(go(signe, 'owned').line, /Now it’s on the right thing/)
  assert.equal(trust(p), before - 1, 'owning up is worth half of it')
  assert.equal(p.facts.knock, 'bare')
  assert.match(about(p, 'recorder'), /better place for it/)
  signe = conversation(who.signe, p)
  for (const key of ['tape', 'forgery', 'count', 'again']) assert.ok(!offers(signe, key), key)
  // Without the glove she knows by the care he took.
  const q = carrying('forged')
  assert.match(go(conversation(who.signe, q), 'forgery', 'insist').line, /that carefully/)
})

test('With his own name on it she listens to the end', () => {
  for (const [knows, line] of [[{ glove: true }, /it was <i>wool<\/i>/], [{}, /smaller than I thought/]]) {
    const p = carrying('honest', { knows, people: { leon: met('hub', 'hello', 'tone') } })
    assert.deepEqual(names(p).filter((n) => /Whoever/.test(n)), ['New task: Whoever you were, just then'])
    const before = trust(p)
    const signe = conversation(who.signe, p)
    assert.match(go(signe, 'tape').line, line)
    assert.equal(trust(p), before + 1)
    assert.match(go(signe, 'eighty').line, /lifejackets/)
    assert.ok(names(p).includes('Task complete: Whoever you were, just then'))
    assert.equal(proved(p).length, 0, 'and it proves nothing')
    const leon = conversation(who.leon, p)
    assert.match(go(leon, 'played').others[0][1], /writes it on the box/)
  }
})

test('A label can be changed until it has been read out', () => {
  const p = night({ facts: { strikeReport: 'partial' }, people: { signe: met('sound', 'honest') } })
  const leon = toLabel(p)
  go(leon, 'forged', 'hub')
  assert.match(go(leon, 'relabel').line, /I didn’t press it down/)
  assert.equal(p.facts.knock, 'honest')
  assert.equal(proved(p).length, 0)
  assert.ok(!offers((go(leon, 'hub'), leon), 'relabel'))
  const signe = conversation(who.signe, p)
  assert.ok(offers(signe, 'tape') && !offers(signe, 'forgery'))
  // Left on the shelf there is nothing to carry, and nothing to change.
  const q = night({ knows: { breath: true } })
  const shelf = toLabel(q)
  assert.equal(go(shelf, 'left').thought[0], 'Duty')
  assert.ok(!has(q, 'recorder'))
  assert.ok(!offers((go(shelf, 'hub'), shelf), 'ask') && !offers(shelf, 'whose') && !offers(shelf, 'relabel'))
})

test('He tells her about the winter, and she had been past', () => {
  const p = night({ facts: { strikeReport: 'partial' }, knows: { breath: true }, people: { signe: met('sound', 'honest') } })
  const before = trust(p)
  const signe = conversation(who.signe, p)
  assert.match(go(signe, 'breath').line, /no good the one of us doing it/)
  assert.equal(trust(p), before + 1)
  assert.ok(!offers((go(signe, 'corner'), signe), 'breath'))
})

test('At the bell, with nobody on the step, it is still a knock', () => {
  const p = carrying('bare', { minutes: bell })
  p.people.sidedoor = { ...met('door'), flags: { boardsOff: true } }
  const door = conversation(who.sidedoor, p)
  const bolt = () => door.current().choices.find((c) => c.to === 'drawn')
  const before = bolt().total
  assert.match(go(door, 'tape').line, /your own hand/)
  go(door, 'door')
  assert.equal(bolt().total, before + 1)
  assert.ok(!offers(door, 'tape'), 'once')
  // Not before the bell, and not when she has come herself.
  for (const extra of [{ minutes: bell - 1 }, { minutes: bell, facts: { signeOutside: true, why: 'none' } }]) {
    const q = carrying('honest', extra)
    q.people.sidedoor = { ...met('door'), flags: { boardsOff: true } }
    assert.ok(!offers(conversation(who.sidedoor, q), 'tape'))
  }
})

// The room, as it is built, with both of them in it.
function room() {
  const scene = new Scene()
  const painting = new Mesh(undefined, new ShaderMaterial({ uniforms: { plate: { value: new Texture() } } }))
  scene.add(painting)
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  const scale = locations.foley.playerScale
  const pair = ['ada', 'leon'].map((id) => peopleIn('foley').find((p) => p.id === id))
  const updates = pair.map((person) => person.model(scene, person, scale))
  if (original === undefined) delete globalThis.document
  else globalThis.document = original
  const roots = pair.map((person) => scene.children.find((c) => c.name === person.name))
  const at = (o) => o.getWorldPosition(new Vector3())
  const part = (i, name) => roots[i].getObjectByName(name)
  const hands = roots.map((root) => root.getObjectsByProperty('name', 'Fingers'))
  const watched = [part(1, 'Headphones'), part(1, 'Boom pole'), part(1, 'Torso'), ...hands.flat(), ...roots[0].getObjectsByProperty('name', 'Coconut half')]
  let t = 3,
    last = null
  return {
    leon: pair[1],
    hands,
    part,
    apart: (a, b) => at(a).distanceTo(at(b)) / scale,
    run(seconds, facts = {}, { each = () => {}, reduced = false } = {}) {
      for (let i = 0; i < Math.round(seconds * 60); i++) {
        t += 1 / 60
        for (const update of updates) update(t, 1 / 60, { x: 250, y: 343, h: 0 }, false, facts, reduced)
        scene.updateMatrixWorld(true)
        const now = watched.map(at)
        last?.forEach((v, j) => {
          const d = v.distanceTo(now[j]) / scale
          assert.ok(d < 4.5, `${watched[j].name} jumps ${d.toFixed(1)} at ${t.toFixed(2)}`)
        })
        last = now
        each(t)
      }
    },
  }
}
const near = (person, x, y) => Math.hypot(person.now.x - x, person.now.y - y) < 1.5

test('Ada’s gravel follows each hand separately, settles between takes and holds when paused', () => {
  const foley = room()
  const tray = foley.part(0, 'Gravel tray')
  const position = tray.geometry.attributes.position
  const rest = position.array.slice()
  const movement = () => {
    let near = 0, far = 0
    for (let i = 1; i < rest.length; i += 3) {
      const step = position.array[i] - rest[i]
      if (!step) continue
      assert.ok(rest[i] > 0 && step >= -0.54 && step <= 2.2)
      if (rest[i - 1] < 0) near = Math.max(near, step)
      else far = Math.max(far, step)
    }
    return [near, far]
  }
  let left = false, right = false
  foley.run(4.5, {}, { each: () => {
    const [a, b] = movement()
    if (a > 0.9) left = true
    if (b > 0.9) right = true
  } })
  assert.ok(left && right)
  assert.deepEqual(position.array, rest)
  foley.run(6.2)
  let solo = false
  foley.run(1.35, {}, { each: () => {
    const [a, b] = movement()
    if (a > 0.9) solo = true
    assert.equal(b, 0)
  } })
  assert.ok(solo)
  foley.run(1.6, { occupancy: 'struck' })
  assert.deepEqual(position.array, rest)
  // A quiet visit starts in the resting pose, even mid-take.
  const quiet = room()
  const still = quiet.part(0, 'Gravel tray').geometry.attributes.position
  const version = still.version
  quiet.run(0.7, {}, { reduced: true })
  assert.equal(still.version, version)
  assert.deepEqual(still.array, rest)
})

test('Ada’s shell halves keep a bare cut edge and carry the three eyes on one husk only', () => {
  const foley = room()
  const tray = foley.part(0, 'Gravel tray')
  const halves = tray.parent.getObjectsByProperty('name', 'Coconut half')
  assert.equal(halves.length, 2)
  const eyes = halves.map(({ geometry }) => {
    const { position, color, normal } = geometry.attributes
    const pits = []
    let lip = 0
    for (let i = 0; i < position.count; i++) {
      const p = new Vector3().fromBufferAttribute(position, i)
      assert.ok(Number.isFinite(p.lengthSq() + normal.getX(i) + normal.getY(i) + normal.getZ(i)))
      if (p.y < -5.25 && color.getX(i) > 0.8) lip++
      if (color.getX(i) > 0.009) continue
      assert.ok(p.y > -1 && p.y < 1.2 && Math.hypot(p.x, p.z) > 4)
      if (!pits.some((q) => q.distanceTo(p) < 0.5)) pits.push(p)
    }
    assert.ok(lip > 48)
    return pits.length
  })
  assert.deepEqual(eyes.sort(), [0, 3])
})

test('The shadows on the gravel move from the near edge to the cut rims as Ada sets both halves down', () => {
  const foley = room()
  const tray = foley.part(0, 'Gravel tray')
  const { color, position } = tray.geometry.attributes
  foley.run(5)
  const raised = color.array.slice()
  foley.run(1.6, { occupancy: 'struck' })
  // Sample the tops of the stones in the cast shadow and under each rim.
  for (const side of [-1, 1]) {
    let cleared = 0, covered = 0
    for (let i = 0; i < position.count; i++) {
      if (position.getY(i) < 1.65 || side * position.getX(i) <= 0) continue
      const x = position.getX(i) - side * 8
      const z = position.getZ(i)
      const ratio = color.getX(i) / raised[i * 3]
      if (x < -3 && z > 3 && ratio > 1.6) cleared++
      if (Math.hypot(x, z + 1) < 4 && ratio < 0.4) covered++
    }
    assert.ok(cleared > 5)
    assert.ok(covered > 5)
  }
  const version = color.version
  foley.run(0.2, { occupancy: 'struck' })
  assert.equal(color.version, version)
})

test('Ada cups each shell over the gravel and the microphone stays clear as the rhythm changes', () => {
  const foley = room()
  const tray = foley.part(0, 'Gravel tray')
  const shells = tray.parent.getObjectsByProperty('name', 'Coconut half')
  const boom = foley.part(1, 'Boom pole')
  const color = tray.geometry.attributes.color
  const probe = new Vector3()
  let strikes = 0
  foley.run(33, {}, { each: () => {
    for (const [i, shell] of shells.entries()) {
      const hand = foley.hands[0][i]
      const centre = shell.worldToLocal(hand.getWorldPosition(probe))
      assert.ok(Math.abs(centre.x) < 0.2 && centre.y > 4 && centre.y < 5 && Math.abs(centre.z) < 0.5)
      const finger = probe.fromBufferAttribute(hand.geometry.attributes.position, hand.userData.tips[2])
      const local = shell.worldToLocal(hand.localToWorld(finger))
      assert.ok(local.y < 2.4 && local.z > 2.9)
      const mic = shell.worldToLocal(boom.localToWorld(probe.set(0, -23.8, 62.4)))
      assert.ok(mic.length() > 12)
      if (shell.position.y < 53) strikes++
    }
  } })
  assert.ok(strikes > 0 && color.version > 100)
  assert.ok(color.array.every(c => Number.isFinite(c) && c >= 0))
  // Returning to a completed order starts with the headphones already down.
  const still = room()
  still.run(0.1, { occupancy: 'struck' }, { reduced: true })
  const gravel = still.part(0, 'Gravel tray').geometry.attributes.color
  const resting = gravel.array.slice()
  still.run(0.2, { occupancy: 'struck' }, { reduced: true })
  assert.deepEqual(gravel.array, resting)
})

test('Leon takes the microphone to the door, waits there, and brings it back', () => {
  const foley = room()
  const { leon } = foley
  foley.run(14)
  assert.ok(near(leon, 390, 375.2) && !leon.stand && !leon.facing)
  // The gravel stops, and the shells are laid in it.
  foley.run(12, { door: 'set' })
  assert.ok(near(leon, 285, 371))
  assert.ok(foley.apart(foley.hands[0][0], foley.part(0, 'Coconut half')) > 9, 'Ada has let go of them')
  const { navigation } = locations.foley
  assert.deepEqual(navigation.route(leon.spot, leon.stand).at(-1), leon.stand)
  assert.ok(leon.facing.y < leon.stand.y, 'the porter faces the door and not the microphone')
  foley.run(9, { door: 'rapped' })
  foley.run(30, { door: 'taken' }, { each: () => assert.ok(near(leon, 285, 371), 'he does not leave before it has a label') })
  const free = () => foley.apart(foley.hands[0][0], foley.part(0, 'Coconut half')) > 9
  foley.run(4, { door: 'taken', knock: 'honest' }, { each: () => assert.ok(free(), 'nothing starts again until he is back') })
  foley.run(10, { door: 'taken', knock: 'honest' })
  assert.ok(!free())
  assert.ok(near(leon, 390, 375.2))
  assert.equal(leon.stand, leon.spot, 'and his visitor comes back with him')
  assert.equal(leon.facing, null)
  // Another night, before any of it.
  room().run(0.1)
  assert.equal(leon.stand, null)
})

test('He turns back for it from anywhere, and never walks through the tray', () => {
  const foley = room()
  foley.run(2)
  foley.run(3.2, { door: 'set' })
  foley.run(2, { door: 'set', knock: 'left' })
  foley.run(30, { door: 'set' }, { each: () => assert.ok(foley.apart(foley.part(1, 'Torso'), foley.part(0, 'Gravel tray')) > 24) })
  assert.ok(near(foley.leon, 285, 371))
})

test('When the order is struck the headphones come off, and go back on for a knock', () => {
  const foley = room()
  const worn = () => foley.part(1, 'Headphones').position.y - foley.part(1, 'Torso').position.y
  foley.run(3)
  assert.ok(worn() > 34)
  foley.run(5, { occupancy: 'struck' })
  assert.ok(worn() < 32, 'round his neck')
  foley.run(16, { occupancy: 'struck', door: 'set' })
  assert.ok(worn() > 34 && near(foley.leon, 285, 371))
  foley.run(16, { occupancy: 'struck', door: 'taken', knock: 'left' })
  assert.ok(worn() < 32 && near(foley.leon, 390, 375.2))
})

test('Coming back in finds them where they were, with or without motion', () => {
  for (const reduced of [false, true]) {
    const mid = room()
    mid.run(0.2, { door: 'rapped' }, { reduced })
    assert.ok(near(mid.leon, 285, 371))
    const after = room()
    after.run(0.2, { door: 'taken', knock: 'forged', occupancy: 'struck' }, { reduced })
    assert.ok(near(after.leon, 390, 375.2))
    assert.ok(after.part(1, 'Headphones').position.y - after.part(1, 'Torso').position.y < 32)
  }
})

test('Ada’s silk band holds its shape through the nod while the temple curls follow her turn', () => {
  const foley = room()
  const head = foley.part(0, 'Torso').getObjectByName('Ada Wik')
  const { position } = head.geometry.attributes
  const shapes = head.geometry.morphAttributes.position
  const { sway, trail } = head.morphTargetDictionary
  const [start, stop] = head.userData.headband
  const delta = new Vector3()
  assert.ok(start > head.userData.faceCount && stop > start)
  for (let i = start; i < stop; i++) {
    for (const shape of shapes) assert.equal(delta.fromBufferAttribute(shape, i).lengthSq(), 0)
  }
  const curls = head.userData.tendrils
  assert.equal(curls.length, 2)
  for (const [first, end] of curls) {
    let pins = 0, loose = 0
    for (let i = first; i < end; i++) {
      const motion = Math.hypot(shapes[sway].getX(i), shapes[trail].getZ(i))
      if (position.getY(i) > 10.5) {
        assert.equal(motion, 0)
        pins++
      }
      loose = Math.max(loose, motion)
    }
    assert.ok(pins > 0 && loose > 0.4 && loose < 1)
  }
  const w = head.morphTargetInfluences
  let turn = 0
  foley.run(0.8, { door: 'set' }, {
    each() { turn = Math.max(turn, Math.hypot(w[sway], w[trail])) },
  })
  assert.ok(turn > 0.1)
})

test('Ada’s two hoops and curls settle with reduced motion and keep the same head mesh', () => {
  const foley = room()
  const head = foley.part(0, 'Torso').getObjectByName('Ada Wik')
  const { sway, trail } = head.morphTargetDictionary
  const w = head.morphTargetInfluences
  assert.equal(head.userData.drops.length, 2)
  for (const [first, end] of head.userData.drops) {
    assert.ok(first >= head.userData.tendrils.at(-1)[1])
    assert.ok(end <= head.geometry.attributes.position.count && end > first)
  }
  foley.run(0.25, { occupancy: 'struck' }, {
    reduced: true,
    each() {
      assert.equal(w[sway], 0)
      assert.equal(w[trail], 0)
    },
  })
})

test("Ada's loose copper curls frame both sides of the band and stay pinned to the crown", () => {
  const foley = room()
  const head = foley.part(0, 'Torso').getObjectByName('Ada Wik')
  const { position, color } = head.geometry.attributes
  const shapes = head.geometry.morphAttributes.position
  const delta = new Vector3()
  let left = 0, right = 0, peak = 0, glints = 0
  for (let i = head.userData.faceCount; i < head.userData.headband[0]; i++) {
    const y = position.getY(i)
    if (y < 12) continue
    left = Math.min(left, position.getX(i))
    right = Math.max(right, position.getX(i))
    peak = Math.max(peak, y)
    if (y > 18 && color.getX(i) > 0.4 && color.getY(i) > 0.08) glints++
    for (const shape of shapes) assert.equal(delta.fromBufferAttribute(shape, i).lengthSq(), 0)
  }
  assert.ok(left < -11 && right > 11 && left > -12 && right < 12)
  assert.ok(peak > 21 && peak < 23 && glints > 20)
})

test('Both teal shoulder panels stay on the upper arm as Ada bends over the gravel', () => {
  const foley = room()
  const sleeves = foley.part(0, 'Gravel tray').parent.getObjectsByProperty('name', 'Shoulder')
  assert.equal(sleeves.length, 2)
  foley.run(.1)
  const panels = sleeves.map(({ geometry }) => {
    const { position, color } = geometry.attributes
    const teal = []
    for (let i = 0; i < color.count; i++) {
      if (color.getY(i) > 3 * color.getX(i) && color.getZ(i) > 3 * color.getX(i)) teal.push(i)
    }
    assert.ok(teal.length > 20)
    return { position, color, teal, initial: color.version }
  })
  foley.run(1.5, { door: 'set' }, { each() {
    for (const { position, color, teal, initial } of panels) {
      assert.equal(color.version, initial)
      for (const i of teal) assert.ok(position.getY(i) > -14, 'Shoulder colour crossed the elbow')
    }
  } })
})

test('The microphone pile trails the boom while its cradle stays rigid and settles in reduced motion', () => {
  const foley = room()
  const pole = foley.part(1, 'Boom pole')
  foley.run(.1)
  const p = pole.geometry.attributes.position
  const rest = p.clone()
  let moving = 0
  const struck = { occupancy: 'struck' }
  foley.run(2, struck, { each() {
    let bent = 0
    for (let i = 0; i < p.count; i++) {
      const shift = rest.getZ(i) - p.getZ(i)
      if (Math.abs(shift) < .001) continue
      assert.ok(rest.getY(i) < -5 && rest.getZ(i) > 56)
      assert.ok(Math.abs(shift) < 3.5)
      bent++
    }
    moving = Math.max(moving, bent)
  } })
  assert.ok(moving > 1000)
  const quiet = room()
  quiet.run(.1, struck, { reduced: true })
  const paused = quiet.part(1, 'Boom pole').geometry.attributes.position
  const still = paused.array.slice()
  assert.notDeepEqual(still, rest.array)
  quiet.run(.2, struck, { reduced: true })
  assert.deepEqual(paused.array, still)
  assert.deepEqual(p.array, still)
  foley.run(3.2)
  assert.deepEqual(p.array, rest.array)
})

test('Ada’s striped ends trail the turn to the door and settle back on pause', () => {
  const foley = room()
  const head = foley.part(0, 'Torso').getObjectByName('Ada Wik')
  const { sway, trail } = head.morphTargetDictionary
  const shapes = head.geometry.morphAttributes.position
  const w = head.morphTargetInfluences
  const ends = head.userData.silkEnds
  assert.equal(ends.length, 2)
  for (const [start, end] of ends) {
    for (const shape of [shapes[sway], shapes[trail]]) {
      const offset = new Vector3()
      for (let i = start; i < start + 16; i++) assert.equal(offset.fromBufferAttribute(shape, i).lengthSq(), 0)
      assert.ok(offset.fromBufferAttribute(shape, end - 1).length() > 2)
    }
  }
  let travel = 0
  foley.run(0.9, { door: 'set' }, {
    each() { travel = Math.max(travel, Math.abs(w[sway] * shapes[sway].getX(ends[0][1] - 1))) },
  })
  assert.ok(travel > 0.2)
  foley.run(0.2, { door: 'set' }, {
    reduced: true,
    each() { assert.equal(Math.hypot(w[sway], w[trail]), 0) },
  })
})
