import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation } from '../src/dialogue.js'
import { give, outfit, proved, trust, wear } from '../src/items.js'
import { lift, situation } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'
import { scenes, things } from '../src/things.js'
import { headline, review } from '../src/tasks.js'

const low = () => 0
const high = () => 0.99
const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries(cast.map((person) => [person.id, person]))
const thing = Object.fromEntries(things.map((t) => [t.id, t]))
const tank = scenes.find((s) => s.id === 'tank')
function go(chat, ...path) {
  for (const key of path) {
    const node = chat.current()
    const i = node.choices.findIndex((c) => c.to === key && !c.leave)
    assert.ok(i >= 0, node.key + ' has no way to ' + key)
    chat.choose(i)
  }
  return chat.current()
}
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key && !c.locked)
const names = (news) => news.map(headline)
// Signe, as the hallway left her: the ending, and nothing asked since.
const after = (ending) => ({ signe: { visited: ['hello', ending], node: ending, rolls: {}, flags: {} } })

test('The Dawn Works is behind Vera’s time card, and Klara, Asta, the punch clock and the sky are in it', () => {
  const p = night()
  assert.match(lift[1001](situation(p)), /Admission by time card/)
  give(p, 'time-card')
  assert.equal(lift[1001](situation(p)), null)
  assert.deepEqual(
    [who.klara.room, who.asta.room, thing.punchclock.room, tank.room],
    ['colour', 'lighting', 'clocking', 'horizon'],
  )
  assert.match(thing.punchclock.result, /VOSS, A\. Talent.*Lobby, brochure, 23:20/)
  assert.match(thing.punchclock.result, /HOLM, V\./, 'the empty slot is the card in his pocket')
})

test('Klara needs the colour just before dawn, and only Signe has seen it', () => {
  const p = night({ people: after('printed') })
  // Signe has nothing to say about mornings until somebody has asked him.
  let signe = conversation(who.signe, p)
  assert.equal(signe.current().key, 'printed')
  assert.ok(!offers(signe, 'dawn'))
  const klara = conversation(who.klara, p)
  assert.match(klara.current().line, /just before/)
  assert.match(go(klara, 'before').line, /Five is the one just before/)
  assert.equal(p.knows.sunrise, true)
  assert.deepEqual(names(review(p)), ['New task: The fifth colour'])
  go(klara, 'hub')
  assert.ok(!offers(klara, 'mussel'))
  // Ask her, and she knows at once. Next time she is where the hallway left her.
  signe = conversation(who.signe, p)
  const dawn = go(signe, 'dawn')
  assert.match(dawn.line, /The inside of a mussel shell/)
  assert.equal(p.knows.mussel, true)
  assert.equal(conversation(who.signe, p).current().key, 'printed')
  assert.ok(!offers(conversation(who.signe, p), 'dawn'), 'asked once')
  // After the corner, the corner.
  const q = night({ people: { signe: { visited: ['hello', 'sound', 'alley'], node: 'dawn', rolls: {}, flags: {} } } })
  assert.equal(conversation(who.signe, q).current().key, 'corner')
  // Klara matches it at the first try, and asks the Lindholm woman in.
  const morale = p.morale
  const mussel = go(klara, 'mussel')
  assert.match(mussel.line, /disappears into it/)
  assert.equal(p.morale, morale + 1)
  assert.match(go(klara, 'steward').line, /she’s asked in/)
  assert.deepEqual(names(review(p)), ['Task complete: The fifth colour'])
})

test('Asta holds the pose until somebody says got it, and then she says what she saw from the lobby', () => {
  const p = night()
  let asta = conversation(who.asta, p, low)
  assert.match(asta.current().line, /He said hold that/)
  go(asta, 'pose')
  assert.deepEqual(names(review(p)), ['New task: Hold that'])
  go(asta, 'hub')
  const got = asta.current().choices.find((c) => c.check)
  assert.deepEqual([got.check.stat, got.check.difficulty, got.check.voice, got.check.white], ['morale', 11, 'Composure', true])
  assert.ok(got.parts.some(([label]) => label === 'She can see a porter’s coat'))
  // Said like a man reading out a notice: a point of Morale, and the line is shut.
  asta.choose(asta.current().choices.findIndex((c) => c.check))
  assert.equal(asta.current().key, 'held')
  assert.equal(p.morale, 2)
  go(asta, 'hub')
  assert.ok(!offers(asta, 'released'), 'shut until he has something more to say it with')
  // Klara says what she is waiting for, and it opens again.
  go(conversation(who.klara, p), 'nights', 'hub', 'asta')
  asta = conversation(who.asta, p, high)
  assert.ok(offers(asta, 'released'))
  assert.match(go(asta, 'released').line, /that’s my neck/)
  assert.ok(!proved(p).includes('asta'))
  const saw = go(asta, 'saw')
  assert.match(saw.line, /propped the letter flap with something brass/)
  assert.match(saw.line, /Two short and one long/)
  assert.ok(proved(p).includes('asta'))
  assert.equal(trust(p), trust({ ...p, knows: { ...p.knows, asta: false } }) + 1)
  assert.deepEqual(names(review(p)), ['Task complete: Hold that'])
  assert.match(go(asta, 'looked').line, /a man who’d been given something/)
  assert.equal(p.knows.given, true)
  go(asta, 'hub')
  assert.match(go(asta, 'tell').line, /If she asks me/)
  assert.match(conversation(who.asta, p).current().line, /lighting case/)
})

test('Dressed for the Gala, “got it” sounds like a guest saying it', () => {
  const p = night()
  give(p, 'dinner-jacket')
  wear(p, 'dinner-jacket')
  const asta = conversation(who.asta, p)
  go(asta, 'pose', 'hub')
  const got = asta.current().choices.find((c) => c.check)
  assert.deepEqual(
    got.parts.filter(([label]) => label !== 'Composure').map(([label, n]) => [label, n]),
    [['You are dressed for the Gala', 1]],
  )
})

test('Order 1001: keep the sky, give the notice, or open the shutters on the real night', () => {
  const p = night()
  let sky = conversation(tank, p)
  assert.match(sky.current().line, /SUNRISE POSTPONED UNTIL FURTHER NOTICE/)
  assert.ok(!offers(sky, 'order'))
  assert.match(go(sky, 'card').line, /Further notice to be given by the Night Manager/)
  assert.equal(p.knows.sunrise, true)
  assert.equal(conversation(tank, p).current().key, 'tank')
  p.knows.post = true
  review(p)
  // Without Klara there is no sunrise to run.
  sky = conversation(tank, p)
  assert.deepEqual(go(sky, 'order').choices.map((c) => c.to), ['kept', 'struck', 'tank'])
  go(conversation(who.klara, p), 'before')
  sky = conversation(tank, p)
  assert.deepEqual(sky.current().choices.map((c) => c.to), ['kept', 'notice', 'struck', 'tank'], 'the book is open where he left it')
  for (const [to, lean, minutes, change, words] of [
    ['kept', 'blotter', 0, 0, /goes on not moving/],
    ['notice', 'key', 2, -1, /a pink that is nearly right/],
    ['struck', 'pencil', 1, 0, /a real window/],
  ]) {
    const q = structuredClone(p)
    const before = [q.minutes, trust(q)]
    const node = go(conversation(tank, q), to)
    assert.match((node.direction ?? '') + node.line, words)
    assert.equal(q.facts.sunrise, to)
    assert.equal(q.leanings[lean], 1)
    assert.equal(q.minutes - before[0], minutes)
    assert.equal(trust(q) - before[1], change)
    assert.ok(names(review(q)).includes('Task complete: Sunrise postponed until further notice.'))
    assert.ok(!offers(conversation(tank, structuredClone(q)), 'order'), 'a line is settled once')
    const klara = conversation(who.klara, q).current().line
    if (to === 'notice') assert.match(klara, /The fifth was wrong/)
    if (to === 'struck') assert.match(klara, /Seven hours.*tins/)
  }
  // With the fifth colour, the sunrise is right all the way up.
  const r = structuredClone(p)
  r.knows.mussel = true
  go(conversation(who.klara, r), 'mussel')
  assert.match(go(conversation(tank, r), 'notice').line, /the inside of a mussel shell, then gold/)
  assert.match(conversation(who.klara, r).current().line, /All five/)
})

test('Frank lowers the camera once somebody says got it, and prints frame nine', () => {
  const p = night()
  let frank = conversation(who.frank, p)
  assert.match(frank.current().line, /She’s nearly right/)
  assert.ok(!offers(frank, 'down'))
  go(frank, 'nearly', 'hub')
  assert.deepEqual(frank.current().choices.map((c) => c.to ?? 'leave'), ['leave'], 'nothing else to say to a man behind a camera')
  // Asta is released, and the camera comes down.
  go(conversation(who.asta, p, high), 'pose', 'hub', 'released')
  frank = conversation(who.frank, p)
  assert.match(go(frank, 'down').line, /Got it means you’ve got it/)
  go(frank, 'outside')
  assert.deepEqual(names(review(p)).filter((n) => /Frame nine/.test(n)), ['New task: Frame nine'])
  assert.match(go(frank, 'strip').thought[1], /Two shoes on the inside of the door/)
  assert.match(go(frank, 'why').line, /photographed the buffet/)
  const minutes = p.minutes
  assert.ok(!proved(p).includes('negative'))
  const print = go(frank, 'print')
  assert.equal(p.minutes - minutes, 3)
  assert.match(print.line, /two dark shoes standing in it/)
  assert.ok(proved(p).includes('negative'))
  assert.ok(p.kept.includes('door-print'))
  assert.ok(names(review(p)).includes('Task complete: Frame nine'))
  // The second porter's coat: the second way to the man at the corner.
  assert.ok(!p.knows.corner)
  const corner = go(frank, 'corner')
  assert.equal(p.knows.corner, true)
  assert.equal(corner.thought[0], 'Instinct')
  assert.ok(conversation(who.signe, night({ knows: { corner: true }, people: { signe: { visited: ['hello', 'sound', 'alley'], node: 'corner', rolls: {}, flags: {} } } })).current().choices.some((c) => c.to === 'father'))
  // With the collar read, Memory knows whose coat it is.
  const q = night({ knows: { collar: true } })
  go(conversation(who.asta, q, high), 'pose', 'hub', 'released')
  assert.equal(go(conversation(who.frank, q), 'down', 'outside', 'strip', 'print', 'corner').thought[0], 'Memory')
})

test('The light box shows why Klara cannot see the fifth colour, and the island light goes round', () => {
  assert.match(thing.lightbox.result, /a thumbprint has worn into the corner/)
  assert.match(thing.lightbox.result, /FERRY STEPS/)
  assert.equal(thing.lighthouse.room, 'horizon')
  assert.match(thing.lighthouse.intro, /THE ISLAND LIGHT/)
  assert.doesNotMatch(thing.lighthouse.result({ knows: {} }), /real water/)
  assert.match(thing.lighthouse.result({ knows: { arvidAlive: true } }), /lit it at dusk/)
  const p = night()
  const klara = conversation(who.klara, p)
  go(klara, 'before', 'hub')
  assert.ok(!offers(klara, 'thumb'))
  p.read.push('lightbox')
  assert.match(go(conversation(who.klara, p), 'thumb').line, /I wore the colour off, looking/)
})
