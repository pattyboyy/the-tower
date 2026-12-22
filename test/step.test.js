import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation } from '../src/dialogue.js'
import { outfit } from '../src/items.js'
import { bell, goRound, lampsDown, willGoRound } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'
import { things } from '../src/things.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const thing = Object.fromEntries(things.map((t) => [t.id, t]))
const signe = cast.find((person) => person.id === 'signe')
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key)
function go(chat, ...path) {
  for (const key of path) {
    const i = chat.current().choices.findIndex((c) => c.to === key && !c.leave)
    assert.ok(i >= 0, chat.current().key + ' has no way to ' + key)
    chat.choose(i)
  }
  return chat.current()
}
// At the door with the boards off, Signe outside, at the bell.
function atTheDoor(extra = {}, random) {
  const p = night({ minutes: bell, trust: 4, facts: { nightKeys: 'signe' }, ...extra })
  goRound(p)
  p.people.sidedoor = { visited: [], rolls: {}, flags: { boardsOff: true } }
  return [p, conversation(thing.sidedoor, p, random)]
}

test('At half past she goes round, if she has the keys and trusts him to 4', () => {
  assert.equal(willGoRound(night({ trust: 6 })), false, 'not while the keys are on his belt')
  assert.equal(willGoRound(night({ trust: 1, facts: { nightKeys: 'signe' } })), false)
  const p = night({ trust: 4, facts: { nightKeys: 'signe' } })
  assert.equal(goRound(p), true)
  assert.equal(p.facts.signeOutside, true)
  assert.equal(signe.away(p.facts), true, 'she is not in the hallway any more')
  const gone = night({ trust: 4, facts: { nightKeys: 'signe', night: 'roofs' } })
  assert.equal(willGoRound(gone), true, 'over the roofs, she still knocks after he has gone')
  assert.equal(goRound(gone), false, 'but the night is over, and nobody announces it')
})

test('Two short, one long: the door knocks at the bell, and asks why before the bolt', () => {
  const [p, door] = atTheDoor()
  const node = door.current()
  assert.match(node.line, /Two short\. One long\./)
  assert.equal(node.cue, 'knock')
  assert.ok(!offers(door, 'drawn'), 'not before she has asked')
  const flap = go(door, 'flap')
  assert.match(flap.others[0][1], /Why didn’t you\?/)
  assert.equal(flap.others[0][0], 'Signe Lindholm')
  assert.deepEqual(
    flap.choices.map((c) => c.to),
    ['whyOrder', 'whyFather', 'whyDesk', 'whyNone', 'whySorry'],
    'two answers have to be earned elsewhere',
  )
  p.knows.corner = true
  p.knows.asta = true
  assert.equal(door.current().choices.length, 7)
  // Being sorry is not one of the reasons. She goes on holding up the flap.
  assert.match(go(door, 'whySorry').line, /That isn’t what I asked/)
  assert.ok(!p.facts.why)
  assert.equal(door.current().choices.length, 6)
  assert.match(go(door, 'whyDesk').line, /first sum of yours I’ve believed/)
  assert.equal(p.facts.why, 'desk')
  const bolt = door.current().choices.find((c) => c.check?.id === 'bolt')
  assert.ok(bolt.parts.some(([label, n]) => label === 'Two short, one long' && n === 2))
})

test('Before half past nobody is on the step, whatever she meant to do', () => {
  const p = night({ minutes: lampsDown - 1, facts: { signeOutside: true } })
  p.people.sidedoor = { visited: [], rolls: {}, flags: { boardsOff: true } }
  const door = conversation(thing.sidedoor, p)
  assert.ok(!offers(door, 'flap'))
  assert.ok(offers(door, 'drawn'))
})

test('She comes in and reports for duty: RELIEF APPEARED 23:40', () => {
  const [p, door] = atTheDoor({}, () => 0.999)
  go(door, 'flap', 'whyNone', 'drawn')
  assert.equal(door.current().key, 'drawn')
  const open = go(door, 'open')
  assert.match(open.others[0][1], /Reporting for the fire watch/)
  assert.equal(p.facts.night, 'side-door')
  assert.match(go(door, 'written').line, /RELIEF APPEARED 23:40/)
})

test('A miss is strike night again, except that she can hear him; a held ferry is one more try', () => {
  const [p, door] = atTheDoor({ trust: 5 }, () => 0)
  go(door, 'flap', 'whyOrder', 'drawn')
  const held = door.current()
  assert.equal(held.key, 'held')
  assert.match(held.others[0][1], /I can hear you’re there/)
  assert.ok(!offers(door, 'drawn2'), 'no green on Platform Nine')
  p.knows.greenLamp = true
  assert.ok(offers(door, 'drawn2'))
  go(door, 'drawn2')
  assert.equal(door.current().key, 'gone')
  assert.match(door.current().others[0][1], /That’s her away/)
  assert.ok(!door.current().choices.some((c) => c.check), 'the second try is red: one go')
  go(door, 'sat')
  assert.equal(p.facts.night, 'came-down')
  assert.match(door.current().line, /somebody sits down with her back to it/)
})

test('If she works the lift and did not go round, she is behind him when he opens on nobody', () => {
  const p = night({ minutes: bell, trust: 2, facts: { nightKeys: 'signe', signe: 'lift', lift: 'lobby' } })
  p.people.sidedoor = { visited: [], rolls: {}, flags: { boardsOff: true } }
  const door = conversation(thing.sidedoor, p, () => 0.999)
  assert.ok(!offers(door, 'flap'), 'nobody is on the step to ask')
  go(door, 'drawn')
  const empty = go(door, 'empty')
  assert.match(empty.direction, /Nobody is on the step/)
  assert.equal(empty.others[0][0], 'Signe Lindholm')
  assert.equal(p.facts.night, 'side-door')
  // He came down some other way, and it comes after him.
  const after = night({ minutes: bell, trust: 2, facts: { nightKeys: 'signe', signe: 'lift', lift: 'pool' } })
  after.people.sidedoor = { visited: [], rolls: {}, flags: { boardsOff: true } }
  const over = conversation(thing.sidedoor, after, () => 0.999)
  go(over, 'drawn')
  assert.match(go(over, 'empty').others[0][1], /Over your head the lift opens/)
  const alone = night({ minutes: bell, facts: { nightKeys: 'elias' } })
  alone.people.sidedoor = { visited: [], rolls: {}, flags: { boardsOff: true } }
  const shut = conversation(thing.sidedoor, alone, () => 0.999)
  go(shut, 'drawn')
  assert.match(go(shut, 'empty').others[0][1], /I’ve the return/, 'she has a boat to catch as well')
  const nobody = night({ minutes: bell })
  nobody.people.sidedoor = { visited: [], rolls: {}, flags: { boardsOff: true } }
  const bare = conversation(thing.sidedoor, nobody, () => 0.999)
  go(bare, 'drawn')
  assert.equal(go(bare, 'empty').others, undefined)
})
