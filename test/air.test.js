import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation } from '../src/dialogue.js'
import { give, outfit } from '../src/items.js'
import { eleven } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'
import { scenes } from '../src/things.js'
import { book, headline, review } from '../src/tasks.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 30, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries([...cast, ...scenes].map((person) => [person.id, person]))
const high = () => 0.99,
  low = () => 0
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
const master = (chat) => chat.current().choices.find((c) => c.check)

test('Oona Niemi reads the slip, and says what her desk plays', () => {
  assert.equal(who.oona.room, 'studio')
  assert.ok(who.oona.spot)
  assert.equal(eleven, 43)
  const p = night()
  give(p, 'slip')
  review(p)
  let oona = conversation(who.oona, p)
  assert.match(oona.current().line, /tonight’s slip/)
  assert.ok(offers(oona, 'slip') && offers(oona, 'editor'))
  assert.equal(go(oona, 'slip').thought[0], 'Duty', 'he has not heard from Magnus that it is a recording')
  assert.ok(!p.knows.tape, 'reading the slip tells her about the line, not him about the desk')
  const desk = go(oona, 'desk')
  assert.ok(p.knows.tape && p.knows.notices)
  assert.match(desk.line, /every speaker in the building/)
  assert.deepEqual(names(review(p)), [], 'order 10 is not his until the post is')
  assert.match(go(oona, 'live').line, /not one word of it mine/)
  assert.match(go(oona, 'hub', 'gala').line, /I was the junior/)
  assert.deepEqual(names(review(p)), ['New task: A bar short'])
  assert.match(go(oona, 'fader').line, /I’ll ride the fader/)
  go(oona, 'hub')
  assert.ok(!offers(oona, 'cut') && !offers(oona, 'silence'), 'nothing to ask her until he has heard it')
  // Coming back, she is at the desk with her hand on the fader.
  assert.equal(conversation(who.oona, p).current().key, 'hub')
  // Without the slip there is nothing to hold out.
  oona = conversation(who.oona, night({ knows: { post: true } }))
  assert.match(oona.current().line, /whoever it’s lit for/)
  assert.ok(!offers(oona, 'slip'))
  // A man who has heard Magnus knows whose hand it is.
  const heard = night({ knows: { tape: true } })
  give(heard, 'slip')
  assert.equal(go(conversation(who.oona, heard), 'slip').thought[0], 'Instinct')
})

test('The master reel: Oona on the fader helps, Gala steam does not, and a miss waits for a better ear', () => {
  assert.equal(who.reels.room, 'studio')
  const p = night()
  let shelf = conversation(who.reels, p)
  assert.match(shelf.current().line, /STANDING ORDERS: MASTER/)
  assert.ok(!offers(shelf, 'order'), 'the book is not his to mark yet')
  assert.deepEqual(master(shelf).parts, [['Gala steam ticking in every pipe', -1]])
  const before = p.minutes
  assert.match(go(shelf, 'broadcast').line, /three clean notes/)
  assert.equal(p.minutes - before, 2)
  assert.deepEqual(names(review(p)), ['New task: A bar short'])
  p.people.oona = { visited: ['hello', 'gala', 'fader'], rolls: {}, flags: {} }
  p.facts.steam = 'tenants'
  shelf = conversation(who.reels, p)
  assert.deepEqual(master(shelf).parts, [
    ['Oona Niemi rides the fader', 2],
    ['You have heard where the broadcast copy ends', 1],
  ])

  // A miss costs a point of morale and shuts until the sum is higher.
  const missed = structuredClone(p)
  const deaf = conversation(who.reels, missed, low)
  assert.match(go(deaf, 'knock').line, /cannot say why/)
  assert.equal(missed.morale, 2)
  assert.ok(!missed.knows.reel)
  assert.ok(master(conversation(who.reels, missed)).locked)

  shelf = conversation(who.reels, p, high)
  const knock = go(shelf, 'knock')
  assert.match(knock.line, /two short, and one long/)
  assert.match(knock.direction, /Oona brings the applause down/)
  assert.equal(p.knows.reel, true)
  go(shelf, 'shelf')
  assert.ok(!offers(shelf, 'knock'), 'heard once is heard')
  assert.deepEqual(book(p).find((t) => t.id === 'master').steps, [
    ['Hear the master at twenty to midnight', true],
    ['Ask Oona why the copy is a bar short', false],
  ])
})

test('Why the copy is a bar short, and a night with no notices', () => {
  const p = night({ knows: { reel: true } })
  assert.deepEqual(names(review(p)), ['New task: A bar short'])
  const oona = conversation(who.oona, p)
  go(oona, 'editor', 'hub')
  const cut = go(oona, 'cut')
  assert.match(cut.line, /only cut I’ve ever made/)
  assert.equal(cut.thoughts.length, 2)
  assert.ok(who.oona.nodes.silence.facts, 'a final decision')
  go(oona, 'silence')
  assert.equal(p.facts.eleven, 'silence')
  go(oona, 'hub')
  assert.ok(!offers(oona, 'silence'))
  assert.deepEqual(names(review(p)), ['Task complete: A bar short'])

  // After eleven it has already gone out.
  const late = night({ minutes: eleven, knows: { reel: true } })
  const after = conversation(who.oona, late)
  go(after, 'editor', 'hub', 'cut')
  assert.ok(!offers(after, 'silence'))
  // And once the order is settled it is not hers to decide tonight.
  const settled = night({ knows: { reel: true }, facts: { notices: 'kept' } })
  const kept = conversation(who.oona, settled)
  go(kept, 'editor', 'hub', 'cut')
  assert.ok(!offers(kept, 'silence'))
})

test('Order 10 is struck, kept, or given to the desk', () => {
  const p = night({ knows: { post: true } })
  review(p)
  let shelf = conversation(who.reels, p)
  assert.deepEqual(
    go(shelf, 'order').choices.map((c) => c.to),
    ['struck', 'kept', 'shelf'],
    'he does not know she has never read one',
  )
  go(shelf, 'shelf')
  p.people.oona = { visited: ['hello', 'desk', 'live'], node: 'live', rolls: {}, flags: {} }
  p.knows.notices = true
  assert.deepEqual(names(review(p)), ['New task: Notices to be read as recorded'])
  shelf = conversation(who.reels, p)
  assert.deepEqual(
    go(shelf, 'order').choices.map((c) => c.to),
    ['struck', 'kept', 'live', 'shelf'],
  )

  for (const [to, lean, morale, minutes] of [
    ['struck', 'pencil', 3, 1],
    ['kept', 'blotter', 3, 0],
    ['live', 'key', 4, 1],
  ]) {
    const q = structuredClone(p)
    const chat = conversation(who.reels, q)
    const before = q.minutes
    assert.ok(who.reels.nodes[to].facts, 'a final decision: ' + to)
    go(chat, to)
    assert.equal(q.facts.notices, to)
    assert.equal(q.leanings[lean], 1)
    assert.equal(q.morale, morale)
    assert.equal(q.minutes - before, minutes)
    assert.deepEqual(names(review(q)), ['Task complete: Notices to be read as recorded'])
    const again = conversation(who.reels, q)
    assert.ok(!offers(again, 'order'), 'a line is settled once')
    assert.ok(again.current().line.length > 30 && again.current().direction.length > 30)

    // Oona has something to say about it, unless it stands.
    const oona = conversation(who.oona, q)
    const reply = { struck: 'blank', live: 'yours' }[to]
    if (!reply) {
      assert.match(oona.current().line, /Go on/)
      continue
    }
    assert.match(oona.current().line, to === 'live' ? /wrote something over the orders/ : /took my reel/)
    assert.match(go(oona, reply).line, to === 'live' ? /At eleven\. That’s minutes/ : /Somebody should know/)
    go(oona, 'hub')
    assert.ok(!offers(oona, reply))
  }
  // After eleven she has either read them already or will tomorrow.
  const read = structuredClone(p)
  read.facts = { notices: 'live', eleven: 'live' }
  read.minutes = 50
  assert.match(go(conversation(who.oona, read), 'yours').line, /a bolt like any other door/)
  const later = structuredClone(p)
  later.facts = { notices: 'live', eleven: 'tape' }
  later.minutes = 50
  assert.match(go(conversation(who.oona, later), 'yours').line, /Tomorrow, then/)
  assert.match(go(conversation(who.reels, structuredClone(later)), 'live').line, /^STANDING ORDERS: MASTER goes back in its box\. Tomorrow/)
  // Struck before eleven, the night is told so.
  const early = structuredClone(p)
  early.minutes = 40
  const thought = go(conversation(who.reels, early), 'struck').thought
  assert.match(thought[1], /eleven o’clock is still to come/)
})
