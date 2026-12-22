import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation } from '../src/dialogue.js'
import { outfit } from '../src/items.js'
import { cast } from '../src/npcs/index.js'
import { scenes, things } from '../src/things.js'
import { stateOf } from '../src/dialogue.js'
import { book, headline, review } from '../src/tasks.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 30, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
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

test('The door of 8C walks every nine seconds, and the wire goes up to ten', () => {
  const door = thing.eastdoor
  assert.equal(door.room, 'residential')
  assert.ok(door.spot)
  const p = night()
  assert.match(door.intro(stateOf(p)), /Nine seconds/)
  assert.equal(door.needs(stateOf(p)), null, 'his own ring opens it')
  assert.match(door.needs(stateOf(night({ facts: { nightKeys: 'signe' } }))), /Signe has the ring/)
  assert.match(door.intro(stateOf(night({ facts: { occupancy: 'struck' } }))), /stopped walking/)
  assert.match(door.intro(stateOf(night({ facts: { occupancy: 'kept' } }))), /Nine seconds/)
  p.read.push('eastdoor')
  p.knows.speaker = true
  assert.deepEqual(names(review(p)), ['New task: Nine seconds'])
})

test('Ada Wik walks 8C for him, and says whose sheet it is', () => {
  assert.equal(who.ada.room, 'foley')
  assert.ok(who.ada.spot)
  const p = night({ knows: { speaker: true } })
  p.read.push('eastdoor')
  review(p)
  const ada = conversation(who.ada, p)
  assert.match(ada.current().line, /8C, going to the window/)
  assert.match(ada.current().thought[1], /other end of the wire/)
  assert.match(go(ada, 'widower').others[0][1], /somebody awake upstairs/)
  go(ada, 'cues')
  assert.equal(p.knows.occupancy, true)
  assert.deepEqual(names(review(p)), ['Task complete: Nine seconds'], 'order 8 is not his until the post is')
  assert.equal(go(ada, 'whose').thought[0], 'Instinct')
  go(ada, 'hub')
  const overhead = go(ada, 'overhead')
  assert.match(overhead.line, /Thirty-one steps/)
  assert.equal(p.knows.pacing, true)
  // A man who knows the post is his hears whose cheques they are.
  const manager = night({ knows: { post: true } })
  const again = conversation(who.ada, manager)
  assert.equal(go(again, 'cues', 'whose').thought[0], 'Duty')
  assert.equal(conversation(who.ada, manager).current().key, 'hub', 'she is met again at the gravel')
  // One who has not seen the door only knows the turn.
  assert.match(conversation(who.ada, night()).current().thought[1], /East Hall on eight/)
})

test('Order 8 is struck, kept, or put on request, and Ada says so', () => {
  const p = night({ knows: { post: true } })
  review(p)
  let sheet = conversation(who.cues, p)
  assert.match(sheet.current().line, /MAINTAIN THE APPEARANCE OF OCCUPANCY/)
  const list = go(sheet, 'list')
  assert.match(list.line, /Over the lobby\. Night Manager/)
  assert.equal(list.thought[0], 'Duty')
  assert.deepEqual(names(review(p)), ['New task: Maintain the appearance of occupancy'])
  assert.deepEqual(
    go(sheet, 'sheet', 'order').choices.map((c) => c.to),
    ['struck', 'kept', 'sheet'],
    'he does not know who sleeps better for it',
  )
  go(sheet, 'sheet')
  p.people.ada = { visited: ['hello', 'widower'], node: 'widower', rolls: {}, flags: {} }
  sheet = conversation(who.cues, p)
  assert.deepEqual(
    go(sheet, 'order').choices.map((c) => c.to),
    ['struck', 'kept', 'asked', 'sheet'],
  )
  for (const [to, lean, morale, minutes, line, reply] of [
    ['struck', 'pencil', 3, 1, /Five hundred and fifty-nine flats/, 'quiet'],
    ['kept', 'blotter', 3, 0, null, null],
    ['asked', 'key', 4, 1, /I’ve never been asked for anything/, 'asked'],
  ]) {
    const q = structuredClone(p)
    const chat = conversation(who.cues, q)
    const before = q.minutes
    assert.ok(who.cues.nodes[to].facts, 'a final decision: ' + to)
    go(chat, to)
    assert.equal(q.facts.occupancy, to)
    assert.equal(q.leanings[lean], 1)
    assert.equal(q.morale, morale)
    assert.equal(q.minutes - before, minutes)
    assert.deepEqual(names(review(q)), ['Task complete: Maintain the appearance of occupancy'])
    const again = conversation(who.cues, q)
    assert.ok(!offers(again, 'order'), 'a line is settled once')
    assert.ok(again.current().line.length > 30)
    const ada = conversation(who.ada, q)
    if (!reply) {
      assert.match(ada.current().line, /Quietly/)
      continue
    }
    const said = go(ada, reply)
    assert.match([said.line, ...(said.others ?? []).map(([, text]) => text)].join(' '), line)
    go(ada, 'hub')
    assert.ok(!offers(ada, reply) && !offers(ada, 'overhead'), 'the Night Manager does not walk now')
  }
})
