import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation } from '../src/dialogue.js'
import { give, outfit } from '../src/items.js'
import { bell } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'
import { scenes } from '../src/things.js'
import { book, headline, review } from '../src/tasks.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 30, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries([...cast, ...scenes].map((person) => [person.id, person]))
const high = () => 0.99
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
const names = (news) => news.map(headline)
// What the bolt adds up to once the boards are off and his hands are empty.
function bolt(p) {
  give(p, 'prybar')
  const door = conversation(who.sidedoor, p, high)
  go(door, 'prised', 'door', 'hands', 'door')
  return door.current().choices.find((c) => c.check)
}

test('The bell box is by the lift on twelve, and it is locked to a porter', () => {
  assert.equal(who.bellbox.room, 'executive')
  const p = night()
  const box = conversation(who.bellbox, p)
  assert.match(box.current().direction, /keyhole the size of a watch key/)
  assert.ok(!offers(box, 'opened') && !offers(box, 'forced') && !offers(box, 'lifted'))
  assert.match(go(box, 'locked').thought[1], /addressed to somebody above you/)
  assert.ok(!offers(go(box, 'box') && box, 'locked'), 'he tries the lid once')
  assert.deepEqual(review(p), [], 'a locked box asks nothing of him')
  assert.equal(p.facts.bell, undefined)
})

test('The key from the parcel opens it, and lifting the wire is worth two at the Door', () => {
  const p = night({ morale: 4 })
  p.knows.post = true
  give(p, 'bell-box-key')
  assert.deepEqual(names(review(p)).filter((n) => /brass key/.test(n)), ['New task: A small brass key'])
  const before = bolt(night({ morale: 4 }))
  assert.ok(before.parts.some(([label, n]) => label === 'Eleven years of answering bells' && n === -1))

  const box = conversation(who.bellbox, p)
  assert.ok(offers(box, 'opened') && !offers(box, 'locked') && !offers(box, 'forced'))
  assert.match(go(box, 'opened').line, /single peg, set at twenty to twelve/)
  assert.equal(p.knows.box, 'opened')
  go(box, 'box')
  assert.equal(book(p).find((t) => t.id === 'bell').steps[0][1], true)
  // The card in the lid is another man's eleven years.
  assert.match(go(box, 'card').line, /D\.N\./)
  assert.deepEqual(names(review(p)), ['New task: Wind weekly'])
  const lifted = go(box, 'box', 'lifted')
  assert.equal(p.facts.bell, 'silenced')
  assert.match(lifted.thought[1], /Night Manager may dispose/)
  assert.deepEqual(names(review(p)), ['Task complete: A small brass key'])
  assert.ok(!offers(go(box, 'box') && box, 'lifted'), 'it comes off once')

  const after = bolt(p)
  assert.ok(after.parts.some(([label, n]) => label === 'No bell' && n === 1))
  assert.ok(!after.parts.some(([label]) => label === 'Eleven years of answering bells'))
})

test('Without the key Dag’s bar does it, and Dag asks', () => {
  const p = night()
  give(p, 'prybar')
  const box = conversation(who.bellbox, p)
  assert.ok(offers(box, 'forced') && !offers(box, 'opened'))
  assert.match(go(box, 'forced').direction, /bright crescent/)
  assert.equal(p.knows.box, 'forced')
  assert.deepEqual(names(review(p)), ['New task: A small brass key'], 'the box is the task, however he got into it')
  assert.match(go(box, 'box', 'lifted').thought[1], /You will be asked about this/)
  assert.equal(p.facts.bell, 'silenced')

  const dag = conversation(who.dag, p)
  assert.match(go(dag, 'watch').line, /one bar signed out tonight/)
  assert.match(go(dag, 'box').line, /monitor four/)
  assert.ok(!offers(go(dag, 'watch') && dag, 'box'))
  assert.ok(!/signed out tonight/.test(dag.current().line), 'he asks once')
  assert.ok(!offers(dag, 'wound'), 'he has not read the card')
  // A man Dag has already lent the bar to hears about it the moment he comes back.
  const q = night()
  go(conversation(who.dag, q), 'watch', 'glass')
  q.knows.box = 'forced'
  const back = conversation(who.dag, q)
  assert.equal(back.current().key, 'watch')
  assert.match(back.current().line, /one bar signed out tonight/)
})

test('Dag winds the bell, and can be asked to stop', () => {
  const p = night()
  p.knows.winder = true
  p.knows.wall = true
  review(p)
  const dag = conversation(who.dag, p)
  const wound = go(dag, 'watch', 'wound')
  assert.match(wound.line, /Wind bell, twelve/)
  assert.match(wound.line, /turn the camera round/)
  assert.deepEqual(names(review(p)), ['Task complete: Wind weekly'])
  go(dag, 'unwound')
  assert.equal(p.morale, 4)
  // A man who has not looked at the wall is not told what is on it.
  const q = night()
  q.knows.winder = true
  assert.doesNotMatch(go(conversation(who.dag, q), 'watch', 'wound').line, /photographed/)
})

test('With the wire off, twenty to midnight comes without a bell, and every line knows it', () => {
  const rung = night({ minutes: bell })
  const quiet = night({ minutes: bell, facts: { bell: 'silenced' } })
  assert.match(conversation(who.sidedoor, rung).current().line, /the bell has not stopped/)
  assert.match(conversation(who.sidedoor, quiet).current().line, /no bell/)
  assert.match(conversation(who.seat, rung).current().line, /The bell is ringing/)
  assert.match(conversation(who.seat, quiet).current().line, /No bell/)
  assert.match(conversation(who.report, rung).current().line, /bell stops/)
  assert.match(conversation(who.report, quiet).current().line, /No bell brought you up/)
  assert.match(conversation(who.bellbox, rung).current().line, /It is ringing/)
  assert.match(conversation(who.bellbox, quiet).current().line, /hammer is twitching at nothing/)
  // He can still take it off while it rings.
  give(rung, 'bell-box-key')
  const box = conversation(who.bellbox, rung)
  assert.match(go(box, 'opened', 'box', 'lifted').line, /quiet on twelve/)
  // Before the hour, his chair offers the hour by the name it will have.
  const early = night({ facts: { bell: 'silenced' } })
  const seat = conversation(who.seat, early)
  assert.deepEqual(
    seat.current().choices.filter((c) => c.to === 'rung').map((c) => c.text),
    ['Sit until twenty to midnight.'],
  )
  assert.match(go(seat, 'rung').line, /without a sound/)
  assert.equal(early.minutes, bell)
  // A miss at the bolt asks for the bell only while there is one.
  const miss = (p) => {
    give(p, 'prybar')
    const door = conversation(who.sidedoor, p, () => 0)
    return go(door, 'prised', 'door', 'hands', 'door', 'drawn').line
  }
  assert.match(miss(night()), /a twenty to midnight with no bell in it/)
  assert.doesNotMatch(miss(night({ facts: { bell: 'silenced' } })), /no bell in it/)
})

test('A night that ends with the bell still wired closes the key’s task', () => {
  const p = night()
  give(p, 'bell-box-key')
  review(p)
  p.facts.night = 'all-correct'
  assert.ok(names(review(p)).includes('Task over: A small brass key'))
  // A man who never had the key is not told about a box he never saw.
  const q = night()
  q.facts.night = 'all-correct'
  assert.ok(!names(review(q)).some((n) => /brass key/.test(n)))
})

test('Order 4: he counts the papers, reads the first, and settles the line three ways', () => {
  const p = night()
  let papers = conversation(who.newspapers, p)
  assert.equal(who.newspapers.room, 'collector')
  assert.ok(!offers(papers, 'first') && !offers(papers, 'order'))
  assert.match(go(papers, 'counted').line, /Four thousand and seventeen/)
  assert.equal(p.knows.papers, true)
  assert.deepEqual(names(review(p)), ['Task complete: The Collector’s door'])
  assert.ok(!offers(go(papers, 'stacks') && papers, 'order'), 'the book is not his to mark until the post is')
  p.knows.post = true
  papers = conversation(who.newspapers, p)
  assert.ok(names(review(p)).includes('New task: To be left inside his door'))
  // The amendment has to be earned by unfolding one.
  const order = go(papers, 'order')
  assert.match(order.direction, /Deliveries for the Collector to be left inside his door/)
  assert.deepEqual(
    order.choices.map((c) => c.to),
    ['struck', 'kept', 'stacks'],
  )
  go(papers, 'stacks')
  assert.match(go(papers, 'first').line, /RELIEF NO-SHOW ENDS TOWER STRIKE/)
  assert.match(papers.current().thought[1], /Four words in your handwriting/)
  go(papers, 'stacks', 'order')
  assert.ok(offers(papers, 'amended'))

  for (const [to, fact, lean, morale] of [
    ['struck', 'struck', 'pencil', 3],
    ['kept', 'kept', 'blotter', 3],
    ['amended', 'read-first', 'key', 4],
  ]) {
    const q = structuredClone(p)
    const chat = conversation(who.newspapers, q)
    assert.ok(who.newspapers.nodes[to].facts, 'a final decision: ' + to)
    go(chat, to)
    assert.equal(q.facts.deliveries, fact)
    assert.equal(q.leanings[lean], 1)
    assert.equal(q.morale, morale)
    assert.ok(names(review(q)).includes('Task complete: To be left inside his door'))
    const again = conversation(who.newspapers, q)
    assert.ok(!offers(again, 'order'), 'a line is settled once')
    assert.ok(again.current().line.length > 40)
  }
  // With the report cleared the first paper reads differently.
  const cleared = night({ facts: { strikeReport: 'evidence' } })
  cleared.knows.papers = true
  assert.match(go(conversation(who.newspapers, cleared), 'first').thought[1], /correction on file/)
  // A save from before the papers were a scene does not count them twice.
  assert.ok(!offers(conversation(who.newspapers, cleared), 'counted'))
})
