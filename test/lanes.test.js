import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, stateOf, tally } from '../src/dialogue.js'
import { give, outfit, strip } from '../src/items.js'
import { cast, personAt, stance } from '../src/npcs/index.js'
import { lanesClosed, playCues, hushed } from '../src/cues.js'
import { crossings } from '../src/crossings.js'
import { reading, settled } from '../src/reading.js'
import { book, headline, review } from '../src/tasks.js'

const night = (extra = {}) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries(cast.map((person) => [person.id, person]))
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key)
function go(chat, ...path) {
  for (const key of path) {
    const node = chat.current()
    const i = node.choices.findIndex((c) => c.to === key && !c.leave)
    assert.ok(i >= 0, node.key + ' has no way to ' + key)
    chat.choose(i)
  }
  return chat.current()
}
const order = (p) => reading({ ...p, facts: { nightKeys: 'signe', night: 'side-door', ...p.facts } }).find((l) => /Order 2\./.test(l.text)).text

test('The Night Book is not opened at 2 until he has explained the terms and the post is his', () => {
  const p = night()
  const chat = conversation(who.lennart, p)
  go(chat, 'lane')
  assert.ok(!offers(chat, 'book'))
  go(chat, 'terms', 'lane')
  assert.ok(!offers(chat, 'book'), 'not his order yet')
  p.knows.post = true
  assert.ok(offers(chat, 'book'))
  assert.ok(review(p).map(headline).includes('New task: Until the last guest has bowled'))
  assert.match(go(chat, 'book').thought[1], /it is you that ended it/)
})

test('Striking it ends the strike with a pencil, which is not the same as ending it', () => {
  const p = night({ knows: { post: true, strikeOpen: true }, people: { marta: { visited: ['hello', 'vale', 'picket'], rolls: {}, flags: {}, node: 'hub' } } })
  const chat = conversation(who.lennart, p)
  const struck = go(chat, 'terms', 'lane', 'book', 'struck')
  assert.equal(p.facts.lanes, 'struck')
  assert.equal(p.morale, 2)
  assert.match(struck.line, /I pledged my watch/)
  assert.match(go(chat, 'stopped').line, /It was never the bowling/)
  const lane = go(chat, 'lane')
  assert.match(lane.direction, /sitting on the kerb/)
  assert.ok(!offers(chat, 'book') && !offers(chat, 'offer'), 'there is nothing left to bowl')
  assert.match(go(chat, 'chapel').line, /all ten of them, standing/)
  assert.ok(!p.knows.strikeWon)
  // Olaf will not broach the barrel for it, and Märta says what it was.
  const olaf = conversation(who.olaf, p)
  assert.match(go(olaf, 'cellar', 'shut').line, /I said when it ends/)
  assert.ok(!offers(olaf, 'won'))
  assert.match(go(conversation(who.marta, p), 'stopped').line, /You closed him/)
  assert.match(order(p), /The guest was not asked/)
})

test('A strike ended with a pencil can still be won, if the committee meets', () => {
  const p = night({ knows: { post: true } })
  const chat = conversation(who.lennart, p)
  go(chat, 'terms', 'lane', 'book', 'struck', 'lane')
  give(p, 'union-letter')
  const motion = go(chat, 'post', 'read', 'mine', 'motion')
  assert.match(motion.line, /terms it closed on be struck out/)
  assert.match(go(chat, 'carried').line, /the frame your pencil stopped him in/)
  assert.equal(p.facts.lanes, 'won')
  assert.equal(p.knows.strikeWon, true)
  assert.match(order(p), /two for, none against/)
})

test('Initialled, the lanes stay open, the strike goes on, and the motion can still end it', () => {
  const p = night({ knows: { post: true } })
  p.facts.parcel = 'returned'
  const chat = conversation(who.lennart, p)
  go(chat, 'terms', 'lane', 'book', 'kept')
  assert.equal(p.facts.lanes, 'kept')
  assert.equal(lanesClosed(p.facts), false)
  assert.equal(settled(p), 4)
  assert.match(order(p), /management and the union/)
  review(p)
  assert.equal(book(p).find((t) => t.id === 'lanes').state, 'done')
  go(chat, 'lane')
  assert.ok(offers(chat, 'offer') && !offers(chat, 'book'))
  give(p, 'union-letter')
  assert.match(go(chat, 'post', 'read', 'mine', 'motion', 'carried').line, /I’ll bowl this one out/)
  assert.equal(p.facts.lanes, 'won')
})

test('Taking his frame is relief of a kind, whichever way the ball goes', () => {
  for (const [roll, key, line] of [[0.999, 'strike', /very carefully/], [0, 'gutter', /any good/]]) {
    const p = night()
    const chat = conversation(who.lennart, p, () => roll)
    go(chat, 'terms', 'lane', 'offer')
    chat.choose(0)
    assert.equal(chat.current().key, key)
    assert.match(chat.current().line, line)
    assert.equal(p.morale, 4)
    go(chat, 'sat', 'lane')
    assert.ok(!offers(chat, 'offer'), 'once is all he will sit down for')
  }
  const p = night()
  const chat = conversation(who.lennart, p)
  go(chat, 'terms', 'lane', 'offer')
  const { check } = chat.current().choices[0]
  const labels = () => tally(check, p, stateOf(p, p.people.lennart)).parts.map(([label]) => label)
  assert.ok(!labels().includes('You have taken the badge off'))
  strip(p, 'lapel')
  assert.ok(labels().includes('You have taken the badge off'), 'the book says guest')
  give(p, ['bulbs', 'cider'])
  assert.ok(labels().includes('Both your hands are full'))
})

test('His watch comes back, and he lends a minute once Märta has', () => {
  const p = night({ facts: { pledge: 'returned' } })
  const chat = conversation(who.lennart, p)
  go(chat, 'lane')
  const watch = go(chat, 'watch')
  assert.match(watch.line, /a frame I can’t account for/)
  assert.ok(!offers(chat, 'lent'), 'he goes by her')
  p.people.marta = { visited: ['returned'], rolls: {}, flags: {} }
  assert.ok(offers(chat, 'lent'))
  const before = p.minutes
  go(chat, 'lent')
  assert.equal(p.minutes, before - 1)
  assert.ok(!offers(go(chat, 'lane') && chat, 'lent'))
})

test('Next door the lockers stop jumping, and the passage has no ball in it', () => {
  const marit = (lanes) => conversation(who.marit, night({ facts: { lanes }, people: { marit: { visited: ['hello', 'hub'], rolls: {}, flags: {}, node: 'hub' } } }))
  assert.ok(!offers(marit('kept'), 'quiet'))
  assert.match(go(marit('won'), 'quiet').line, /learn to count/)
  assert.match(go(marit('struck'), 'quiet').line, /I’d sooner have had the noise/)
  const { story } = crossings.find((c) => c.id === 'pins')
  assert.match(story(stateOf(night())), /ball roll overhead/)
  assert.match(story(stateOf(night({ facts: { lanes: 'won' } }))), /no ball rolling/)
})

test('Sitting down, he is clicked where he sits', () => {
  const standing = stance(who.lennart).height
  assert.equal(personAt('bowling', 482, 480)?.id, 'lennart')
  hushed.add('bowling')
  assert.equal(personAt('bowling', 482, 480), undefined, 'there is nobody standing there')
  assert.equal(personAt('bowling', 470, 540)?.id, 'lennart')
  assert.ok(stance(who.lennart).height < standing)
  hushed.delete('bowling')
})

test('The last sound in the alley belongs to the last ball', () => {
  const heard = []
  const listen = () => playCues('bowling', 11.95, 12.05, (x, kind) => heard.push(kind))
  listen()
  assert.deepEqual(heard, ['roller'])
  hushed.add('bowling')
  listen()
  assert.equal(heard.length, 1)
  hushed.delete('bowling')
})
