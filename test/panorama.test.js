import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, stateOf } from '../src/dialogue.js'
import { give, outfit } from '../src/items.js'
import { lampsDown, rooms, situation } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'
import { scenes, things } from '../src/things.js'
import { headline, review } from '../src/tasks.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries([...cast, ...scenes].map((person) => [person.id, person]))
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
const names = (news) => news.map(headline)

test('Rolf has a message from Ida, and keeps every table laid', () => {
  assert.equal(who.rolf.room, 'restaurant')
  assert.ok(who.rolf.spot)
  const p = night()
  give(p, 'tickets')
  review(p)
  const rolf = conversation(who.rolf, p)
  assert.match(rolf.current().line, /the tea is on the boat/)
  assert.match(go(rolf, 'tea').thought[1], /two tickets in it/)
  assert.match(go(rolf, 'here').line, /Table nine, for two/)
  assert.deepEqual(names(review(p)), ['New task: Table nine'])
  assert.match(go(rolf, 'years').line, /got as far as the gangway/)
  assert.deepEqual(names(review(p)), ['Task complete: Table nine'])
  go(rolf, 'hub')
  const tables = go(rolf, 'tables')
  assert.match(tables.line, /the owners’ on twelve/)
  assert.equal(tables.thought[0], 'Duty', 'he has not walked round the chair')
  assert.equal(p.knows.tables, true)
  assert.deepEqual(names(review(p)), [], 'order 6 is not his until the post is')
  go(rolf, 'hub')
  assert.ok(!offers(rolf, 'ferry') && !offers(rolf, 'harbour'))
  assert.equal(conversation(who.rolf, p).current().key, 'hub', 'he is met again at the tables')
  // Without the tickets, Instinct only knows she went home.
  assert.match(go(conversation(who.rolf, night()), 'tea').thought[1], /^Four\. Home\. Whatever/)
  // A man who has walked round the chair has seen the spoons.
  assert.equal(go(conversation(who.rolf, night({ knows: { chair: true } })), 'here', 'hub', 'tables').thought[0], 'Observation')
})

test('Table nine and the window are on six, and close with the Panorama', () => {
  const card = thing.tablenine
  assert.equal(card.room, 'restaurant')
  assert.match(card.intro, /RESERVED · VALE · 2 · 22:00/)
  assert.match(card.result, /Ten ticks/)
  const p = night()
  p.read.push('tablenine')
  assert.deepEqual(names(review(p)), ['New task: Table nine'])
  assert.equal(who.panorama.room, 'restaurant')
  assert.equal(rooms.restaurant(situation(night())), null)
  assert.match(rooms.restaurant(situation(night({ minutes: lampsDown }))), /closes at half past eleven/)
})

test('The window is a film, and order 6 is struck, kept, or kept for the tables', () => {
  const p = night()
  let glass = conversation(who.panorama, p)
  assert.match(glass.current().thought[1], /The sun is going down/)
  assert.ok(!offers(glass, 'order'), 'the book is not his to mark yet')
  const wake = go(glass, 'wake')
  assert.match(wake.line, /never reaches the shore/)
  assert.equal(p.knows.projection, true)
  assert.equal(go(glass, 'glass').thought, undefined, 'seen through once is seen through')
  assert.ok(!offers(glass, 'wake'))
  const rolf = conversation(who.rolf, p)
  go(rolf, 'here', 'hub')
  assert.match(go(rolf, 'ferry').line, /It was chosen/)

  review(p)
  p.knows.post = true
  assert.equal(names(review(p)).at(-1), 'New task: The view to be kept')
  glass = conversation(who.panorama, p)
  assert.deepEqual(
    go(glass, 'order').choices.map((c) => c.to),
    ['struck', 'kept', 'tables', 'glass'],
  )
  go(glass, 'glass')
  const blind = night({ knows: { post: true } })
  assert.deepEqual(
    go(conversation(who.panorama, blind), 'order').choices.map((c) => c.to),
    ['struck', 'kept', 'glass'],
    'he cannot strike only the view until he knows it is one',
  )

  for (const [to, lean, morale, minutes] of [
    ['struck', 'pencil', 3, 1],
    ['kept', 'blotter', 3, 0],
    ['tables', 'key', 4, 1],
  ]) {
    const q = structuredClone(p)
    const chat = conversation(who.panorama, q)
    const before = q.minutes
    assert.ok(who.panorama.nodes[to].facts, 'a final decision: ' + to)
    const node = go(chat, 'order', to)
    assert.equal(q.facts.view, to)
    assert.equal(q.leanings[lean], 1)
    assert.equal(q.morale, morale)
    assert.equal(q.minutes - before, minutes)
    assert.deepEqual(names(review(q)), ['Task complete: The view to be kept'])
    const again = conversation(who.panorama, q)
    assert.ok(!offers(again, 'order'), 'a line is settled once')
    const waiter = conversation(who.rolf, q)
    if (to === 'kept') {
      assert.match(node.line, /fork is laid straight/)
      assert.ok(!offers(waiter, 'harbour'))
      continue
    }
    // The quay clock tells the real time.
    assert.match(node.line, /The clock over the ticket hut says 23:\d\d\. On the bench under it a woman/)
    assert.match(node.line, new RegExp('says ' + clock(q.minutes)))
    assert.match(node.thought[1], /She is early/)
    assert.match(again.current().line, /woman on the suitcase/)
    assert.match(waiter.current().line, /The window, sir/)
    assert.match(go(waiter, 'harbour').line, to === 'tables' ? /^“The tables stay, then\.”/ : /^“Then I’ll clear twelve/)
    assert.ok(!offers(go(waiter, 'hub') && waiter, 'ferry'), 'there is no ferry in the window now')
  }
})

function clock(minutes) {
  const now = 22 * 60 + 17 + minutes
  return String(Math.floor(now / 60)).padStart(2, '0') + ':' + String(now % 60).padStart(2, '0')
}
