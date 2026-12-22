import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, stateOf, tally } from '../src/dialogue.js'
import { give, has, outfit, proved } from '../src/items.js'
import { lift, situation } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'
import { things } from '../src/things.js'
import { headline, review } from '../src/tasks.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries(cast.map((person) => [person.id, person]))
const thing = Object.fromEntries(things.map((t) => [t.id, t]))
function go(chat, ...path) {
  for (const key of path) {
    const node = chat.current()
    const i = node.choices.findIndex((c) => c.to === key && !c.leave)
    assert.ok(i >= 0, node.key + ' has no way to ' + key)
    chat.choose(i)
  }
  return chat.current()
}
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key)
const names = (p) => review(p).map(headline)
const cup = thing.lilja.nodes.hub.choices.find((c) => c.check?.id === 'cup').check
// Everything up to the cup, by the shortest way that needs the ledger.
function toTheCup(p) {
  const kitchen = conversation(thing.lilja, p)
  go(kitchen, 'time', 'slip', 'look', 'long', 'upstairs', 'hub', 'order', 'hub', 'phone', 'report')
  return kitchen
}

test('The Bureau sees claimants only, and its two are where the paintings put them', () => {
  const p = night()
  assert.match(lift[1440](situation(p)), /claimants only/)
  give(p, 'claim-slip')
  assert.equal(lift[1440](situation(p)), null)
  assert.deepEqual([who.tom.room, thing.lilja.room, thing.tray.room, thing.arbor.room], ['watch', 'minute', 'claims', 'twelve'])
})

test('Tom Rask cannot say whose minute it is, and winds it while you read', () => {
  const p = night()
  give(p, 'claim-slip')
  const tom = conversation(who.tom, p)
  assert.match(tom.current().line, /another man’s slip/)
  assert.match(go(tom, 'whose').line, /read the name upside down/)
  const upside = go(tom, 'upside')
  assert.match(upside.direction, /LILJA, T\..*Purpose: cup/)
  assert.equal(p.knows.drawn, true)
  assert.equal(upside.thought[0], 'Observation', 'the green slip is the counterfoil')
  // Without the lease he has no number to quote for his own account.
  assert.match(go(tom, 'hub', 'number').line, /Faces change/)
  give(p, 'lease')
  go(tom, 'hub', 'account')
  assert.ok(has(p, 'blank-slip'))
  assert.ok(!go(tom, 'hub').choices.some((c) => c.to === 'account'))
})

test('Lilja hears every “sir” as All correct, until Elias can call him by his name', () => {
  const p = night()
  const kitchen = conversation(thing.lilja, p)
  assert.ok(!offers(kitchen, 'time'), 'nothing but reports, at first')
  go(kitchen, 'yessir')
  assert.equal(p.morale, 2)
  // Leave and come back: he asks for the night report in the same words.
  const again = conversation(thing.lilja, p)
  assert.equal(again.current().key, 'hello')
  assert.ok(!offers(again, 'yessir'), 'yes sir is said once')
  p.knows.drawn = true
  assert.ok(offers(conversation(thing.lilja, p), 'time'))
})

test('The Collector explains himself, admits the knock, and it is proof; nothing in the kitchen costs time', () => {
  const p = night({ minutes: 50 })
  p.knows.drawn = true
  p.knows.carbon = true
  p.knows.post = true
  const kitchen = toTheCup(p)
  assert.match(kitchen.current().line, /You copied it fair and signed/)
  assert.ok(proved(p).includes('lilja'))
  assert.match(go(kitchen, 'signed').line, /your father would not contest/)
  assert.equal(p.knows.whyAVale, true)
  go(kitchen, 'hub', 'under', 'fortyone')
  assert.equal(p.knows.liljaSum, true)
  go(kitchen, 'hub', 'owners', 'abolished', 'yours')
  assert.equal(p.minutes, 50, 'the Spare Minute costs nothing')
  assert.match(go(kitchen, 'didnt', 'hub').line, /The cup, Vale/)
})

test('The cup: easier with empty hands and after a “Yes, sir”, and either way the minute ends', () => {
  const p = night({ knows: { drawn: true } })
  conversation(thing.lilja, p).current()
  p.people.lilja.visited.push('yessir')
  const labels = () => tally(cup, p, stateOf(p, p.people.lilja)).parts.map(([label]) => label)
  assert.ok(labels().includes('Both your hands are empty'))
  assert.ok(labels().includes('You have said “Yes, sir” to him tonight'))
  give(p, 'bulbs')
  give(p, 'scarf')
  assert.equal(p.hands.length, 2)
  assert.ok(labels().includes('Both your hands are full'))
  // Double six catches it, double one drops it, and either way the minute ends.
  for (const [roll, key, fact] of [[0.999, 'caught', 'caught'], [0, 'broke', 'broken']]) {
    const q = night({ knows: { drawn: true } })
    const chat = conversation(thing.lilja, q, () => roll)
    go(chat, 'time', 'slip', 'look', 'long', 'upstairs', 'hub', 'order', 'hub', 'phone', 'report', 'before', 'hub')
    chat.choose(chat.current().choices.findIndex((c) => c.check?.id === 'cup'))
    assert.equal(chat.current().key, key)
    assert.equal(q.facts.minute, fact)
    // He asks after his papers, and the time after that the kitchen is empty.
    assert.equal(conversation(thing.lilja, q).current().key, 'done')
    assert.equal(conversation(thing.lilja, q).current().key, 'gone')
  }
})

test('Letting it fall needs no roll, and the Night Manager can strike the slip', () => {
  const p = night({ knows: { drawn: true, post: true } })
  const kitchen = toTheCup(p)
  const fall = go(kitchen, 'signed', 'hub', 'fall')
  assert.equal(fall.choices.filter((c) => c.to === 'let').length, 2)
  go(kitchen, 'let')
  assert.equal(p.facts.minute, 'let')
  assert.ok(go(kitchen, 'done').choices.some((c) => c.text.includes('inside your door')))
})

test('The books: initial or strike the line, close them when the minute ends, and the pledge goes back only on a cleared report', () => {
  const p = night({ knows: { post: true } })
  const tom = conversation(who.tom, p)
  assert.ok(!go(tom, 'whose', 'upside', 'hub').choices.some((c) => c.to === 'returned'))
  go(tom, 'order', 'struck')
  assert.equal(p.facts.books, 'struck')
  assert.ok(names(p).includes('Task complete: One minute outstanding'))
  // The cup closes them all the same, and square only on a report that says she came.
  p.facts.minute = 'caught'
  assert.match(go(tom, 'hub', 'close').line, /Not square/)
  assert.equal(p.facts.books, 'closed')
  assert.match(go(tom, 'hub', 'forfeit').line, /the record is yours/)
  p.facts.strikeReport = 'evidence'
  const before = p.minutes
  go(tom, 'hub', 'returned')
  assert.equal(p.facts.pledge, 'returned')
  assert.equal(p.minutes, before + 2)
  // Märta lends two, because the others do what she does.
  const marta = conversation(who.marta, p)
  go(marta, 'full', 'hub')
  const lent = p.minutes
  go(marta, 'returned')
  assert.equal(p.minutes, lent - 2)
  assert.equal(p.lent, 2)
})

test('Signe’s minute waits on appearance; the wire behind twelve calls the pledge', () => {
  const p = night()
  const tom = conversation(who.tom, p)
  go(tom, 'whose', 'upside', 'hub', 'lindholm')
  assert.ok(!offers(tom, 'appeared'))
  p.facts.strikeReport = 'witnesses'
  go(tom, 'appeared')
  assert.equal(p.knows.signeMinute, true)
  p.knows.wire = true
  const pledge = go(tom, 'hub', 'pledge')
  assert.equal(pledge.thought[0], 'Instinct')
  assert.match(pledge.thought[1], /minute arbor/)
})

test('The Long Minute: with his own slip filled in, Elias stays', () => {
  const p = night({ knows: { drawn: true } })
  const kitchen = conversation(thing.lilja, p)
  go(kitchen, 'time', 'slip', 'look', 'long', 'upstairs')
  assert.ok(!offers(kitchen, 'stay'))
  give(p, 'blank-slip')
  go(kitchen, 'hub', 'stay')
  assert.equal(p.facts.night, 'long-minute')
  assert.ok(!has(p, 'blank-slip'), 'the slip is spent')
  const news = names(p)
  assert.ok(news.includes('New task: Purpose: cup'))
})
