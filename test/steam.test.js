import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation } from '../src/dialogue.js'
import { give, has, outfit } from '../src/items.js'
import { cast } from '../src/npcs/index.js'
import { scenes } from '../src/things.js'
import { book, headline, review } from '../src/tasks.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 30, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries([...cast, ...scenes].map((person) => [person.id, person]))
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

test('Marit Dahl asks whether he can swim, and her book is how he hears of the boiler', () => {
  assert.equal(who.marit.room, 'locker')
  assert.ok(who.marit.spot)
  const p = night()
  give(p, 'tickets')
  review(p)
  const marit = conversation(who.marit, p)
  assert.match(marit.current().line, /Can you swim/)
  assert.deepEqual(names(review(p)), ['New task: Can you swim?'])
  assert.match(go(marit, 'no').thought[1], /two tickets for a boat/)
  go(marit, 'hub')
  assert.ok(!offers(marit, 'boiling') && !offers(marit, 'book') && !offers(marit, 'floated'))
  assert.match(go(marit, 'degrees').line, /Thirty-eight/)
  assert.equal(p.knows.steam, true)
  assert.deepEqual(names(review(p)), ['New task: Thirty-eight degrees'])
  assert.match(go(marit, 'boiling').line, /boiling a ballroom/)
  go(marit, 'book')
  assert.ok(has(p, 'temperature-book'))
  assert.deepEqual(marit.current().news, [['kept', 'temperature-book']])
  assert.ok(!offers(go(marit, 'hub') && marit, 'book'), 'she has one book')
  assert.ok(!offers(marit, 'off') && !offers(marit, 'floated'), 'there is no lesson in a pool at blood heat')
  // A man with no ticket is only asked.
  assert.equal(go(conversation(who.marit, night()), 'need').thought, undefined)
})

test('The boiler gauge: a porter may not touch the wedge, and a manager settles it three ways', () => {
  assert.equal(who.gauge.room, 'boiler')
  const p = night()
  let gauge = conversation(who.gauge, p)
  assert.match(gauge.current().direction, /hardwood wedge/)
  assert.ok(!offers(gauge, 'order'), 'the book is not his to mark yet')
  assert.match(go(gauge, 'wedge').thought[1], /not for a porter to say/)
  assert.equal(p.facts.steam, undefined)
  go(gauge, 'plate')
  assert.match(go(gauge, 'gala').line, /600 ROOMS AND BALLROOM/)
  assert.deepEqual(names(review(p)), ['New task: Thirty-eight degrees'], 'the tab tells him as well as Marit does')
  assert.deepEqual(book(p)[0].steps, [
    ['Find what is holding the pressure', true],
    ['Settle the order on B1', false],
  ])
  p.knows.post = true
  review(p)
  gauge = conversation(who.gauge, p)
  assert.ok(!offers(gauge, 'wedge'))
  assert.deepEqual(
    go(gauge, 'order').choices.map((c) => c.to),
    ['struck', 'kept', 'tenants', 'plate'],
  )
  // Without reading the tab he does not know there is a WINTER to set it to.
  const blind = night()
  blind.knows.post = true
  assert.deepEqual(
    go(conversation(who.gauge, blind), 'order').choices.map((c) => c.to),
    ['struck', 'kept', 'plate'],
  )

  for (const [to, lean, morale, minutes] of [
    ['struck', 'pencil', 3, 1],
    ['kept', 'blotter', 3, 0],
    ['tenants', 'key', 4, 2],
  ]) {
    const q = structuredClone(p)
    const chat = conversation(who.gauge, q)
    const before = q.minutes
    assert.ok(who.gauge.nodes[to].facts, 'a final decision: ' + to)
    go(chat, to)
    assert.equal(q.facts.steam, to)
    assert.equal(q.leanings[lean], 1)
    assert.equal(q.morale, morale)
    assert.equal(q.minutes - before, minutes)
    assert.deepEqual(names(review(q)), ['Task complete: Thirty-eight degrees'])
    const again = conversation(who.gauge, q)
    assert.ok(!offers(again, 'order') && !offers(again, 'wedge'), 'a line is settled once')
    assert.ok(again.current().line.length > 30 && again.current().direction.length > 30)
  }
})

test('With the steam off she rules a line in her book and teaches him to float', () => {
  for (const steam of ['struck', 'tenants']) {
    const p = night({ facts: { steam } })
    const marit = conversation(who.marit, p)
    go(marit, 'no')
    assert.match(go(marit, 'hub').line, /pipes have stopped ticking/)
    assert.ok(!offers(marit, 'book'), 'nobody needs showing the book now')
    const off = go(marit, 'off')
    assert.match(off.line, steam === 'tenants' ? /Enough for the flats/ : /^“Off\.”/)
    assert.match(off.line, /First line I’ve ruled/)
    review(p)
    const floated = go(marit, 'floated')
    assert.equal(p.morale, 4)
    assert.match(floated.line, /always going to hold you/)
    assert.deepEqual(names(review(p)), ['Task complete: Can you swim?'])
    assert.match(go(marit, 'hub').line, /towel/)
    assert.ok(!offers(marit, 'floated'))
  }
  // He brings the book back when he tells her.
  const p = night()
  const marit = conversation(who.marit, p)
  go(marit, 'no', 'hub', 'degrees', 'boiling', 'book')
  p.facts.steam = 'struck'
  const back = conversation(who.marit, p)
  assert.equal(back.current().key, 'hub')
  go(back, 'off')
  assert.ok(!has(p, 'temperature-book'))
  assert.deepEqual(back.current().news, [['gone', 'temperature-book']])
})

test('If the order stands she goes on writing thirty-eight, and there is no lesson', () => {
  const p = night({ facts: { steam: 'kept' } })
  const marit = conversation(who.marit, p)
  go(marit, 'need', 'hub')
  assert.ok(!offers(marit, 'off') && !offers(marit, 'floated'))
  assert.match(go(marit, 'stands').line, /thirty-eight tomorrow/)
  review(p)
  assert.equal(book(p).find((t) => t.id === 'float').state, 'open')
  assert.equal(book(p).find((t) => t.id === 'steam').state, 'done')
})
