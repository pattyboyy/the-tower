import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, stateOf } from '../src/dialogue.js'
import { give, has, outfit, strip, wear } from '../src/items.js'
import { dark as unlit, lift } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'
import { book, headline, review } from '../src/tasks.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 30, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries(cast.map((person) => [person.id, person]))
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
const offer = (chat, key) => chat.current().choices.find((c) => c.to === key)
const names = (news) => news.map(headline)

test('The three in the post room are people now, each with somewhere to stand', () => {
  for (const id of ['nora', 'benjamin', 'karin']) assert.ok(who[id]?.spot && who[id].nodes.hello, id)
  assert.equal(who.nora.room, 'archive')
  assert.equal(who.karin.room, 'sorting')
  assert.equal(who.benjamin.room, 'sorting')
})

test('Nora’s card goes in his pocket, and it is what Karin releases the parcel to', () => {
  const p = night({ facts: { nightKeys: 'signe', strikeReport: 'evidence' } })
  review(p)
  const nora = conversation(who.nora, p)
  assert.deepEqual(names(review(p)), ['New task: A card with no drawer'])
  assert.ok(!offer(nora, 'pocket'), 'he has to read it before he can say where it goes')
  assert.match(go(nora, 'card').direction, /See NIGHT PORTER/)
  const pocket = go(nora, 'pocket')
  assert.deepEqual(pocket.news, [['kept', 'nora-card']])
  assert.ok(has(p, 'nora-card'))
  assert.deepEqual(names(review(p)), ['Task complete: A card with no drawer'])
  go(nora, 'hub')
  assert.ok(!offer(nora, 'three') && !offer(nora, 'drawer'), 'nothing about the schedule until he has read it')

  const boy = conversation(who.benjamin, p)
  assert.match(boy.current().direction, /like soup/)
  go(boy, 'stamp', 'label')
  assert.deepEqual(names(review(p)), ['New task: Return by hand'])
  assert.deepEqual(book(p).find((t) => t.id === 'parcel').steps.map(([, met]) => met), [true, false])

  // Signe has the keys, so it is Morale 3, his coat (Composure 1), the card and the badge: 8 against 13.
  const karin = conversation(who.karin, p, low)
  assert.ok(!offer(karin, 'released'), 'he has to hear the rule first')
  go(karin, 'rule')
  const check = offer(karin, 'released')
  assert.equal(check.total, 8)
  assert.deepEqual(check.parts.map(([label]) => label.slice(0, 12)), ['Composure', 'Nora Åberg’s', 'A porter’s b'])
  assert.equal(go(karin, 'released').key, 'stamped', 'snake eyes: the stamp comes down')
  assert.ok(!p.knows.post && !has(p, 'settlement'))
  go(karin, 'hub')
  assert.ok(offer(karin, 'released').locked, 'a white check that missed is shut until something changes')
  // The miss cost a point of Morale. Walking round the chair on twelve only wins it back,
  // which is not enough: the sum has to be higher than it was for that roll.
  assert.equal(p.morale, 2)
  p.knows.chair = true
  assert.ok(offer(conversation(who.karin, p), 'released').locked)
  p.morale = 3
  review(p)
  const again = conversation(who.karin, p, high)
  assert.ok(!offer(again, 'released').locked)
  assert.match(go(again, 'released').line, /That’s a hand/)
  const opened = go(again, 'opened')
  assert.deepEqual(opened.news, [
    ['kept', 'settlement'],
    ['kept', 'bell-box-key'],
  ])
  assert.equal(opened.thoughts.length, 4)
  assert.ok(p.knows.post)
  assert.deepEqual(names(review(p)), [
    'Task complete: Return by hand',
    'New task: Three lines down',
    'New task: The rest of the page',
    'New task: A small brass key',
  ])
  go(again, 'knew', 'hub')
  assert.ok(!offer(again, 'released') && !offer(again, 'rule'), 'the parcel is gone from the counter')
  assert.match(go(again, 'order').direction, /DELIVERED/)
})

test('Without a card it is a hand and a lapel: keys and a badge help, a bare lapel hurts', () => {
  const total = (p) => {
    const chat = conversation(who.karin, p)
    go(chat, 'rule')
    return offer(chat, 'released').total
  }
  assert.equal(total(night()), 7, 'Morale 3, Composure 1, his own keys, the badge')
  assert.equal(total(night({ facts: { nightKeys: 'signe' } })), 5)
  const bare = night({ facts: { nightKeys: 'signe' } })
  strip(bare, 'lapel')
  assert.equal(total(bare), 2, 'no post on his lapel: she will not release to it')
  const member = night({ facts: { nightKeys: 'signe' } })
  give(member, 'committee-button')
  wear(member, 'committee-button')
  assert.equal(total(member), 5, 'the union button counts with a woman who was on the picket')
})

test('Knowing the post is his lights every button, and gives him one order of his own', () => {
  const p = night({ facts: { nightKeys: 'signe' } })
  const dark = () => Object.keys(lift).filter((floor) => unlit(p, floor))
  assert.ok(dark().length > 3, 'before: most of the lift is dark to him')
  p.knows.post = true
  give(p, ['settlement', 'bell-box-key'])
  // Each stop's own rule is still written. The man in charge is simply not asked.
  assert.deepEqual(dark(), [])
  const boy = conversation(who.benjamin, p)
  assert.match(boy.current().direction, /as if there were still something in it/)
  assert.equal(go(boy, 'key', 'delivered').change, 1)

  const nora = conversation(who.nora, p)
  assert.ok(offer(nora, 'card') && !offer(nora, 'three'), 'the first exchange is still the card')
  go(nora, 'carbons', 'hub', 'drawer', 'hub')
  const three = go(nora, 'three')
  assert.match(three.line, /four thousand and seventeen carbons for nobody/)
  const kept = structuredClone(p)
  const before = p.morale
  assert.equal(go(nora, 'retained').change, 1)
  assert.equal(p.facts.archivist, 'retained')
  assert.deepEqual(names(review(p)).filter((n) => /Three lines/.test(n)), ['Task complete: Three lines down'])
  go(nora, 'hub')
  assert.ok(!offer(nora, 'three'), 'a final decision is not offered twice')
  const other = conversation(who.nora, kept)
  go(other, 'three', 'released')
  assert.equal(kept.facts.archivist, 'released')
  assert.equal(stateOf(kept).morale(), before, 'telling her to stop earns nothing')
})
