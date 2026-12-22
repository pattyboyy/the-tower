import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation } from '../src/dialogue.js'
import { outfit, proved, trust } from '../src/items.js'
import { cast } from '../src/npcs/index.js'
import { things } from '../src/things.js'
import { book, headline, review } from '../src/tasks.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries(cast.map((person) => [person.id, person]))
const thing = Object.fromEntries(things.map((t) => [t.id, t]))
const low = () => 0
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
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key && !c.locked)
const names = (news) => news.map(headline)
const seen = (extra) => {
  const p = night(extra)
  p.read.push('pegs')
  Object.assign((p.knows ??= {}), thing.pegs.learns)
  return p
}

test('The pegs are in the daycare on eight, and Nina and Gustav are on the beach on six', () => {
  assert.equal(thing.pegs.room, 'daycare')
  assert.match(thing.pegs.intro, /LIV \(VISITING\)\. Nothing on that peg but a loop of orange wool/)
  assert.match(thing.pegs.result, /GALA/)
  assert.deepEqual([who.nina.room, who.gustav.room], ['beach', 'beach'])
  const p = night()
  p.read.push('pegs')
  assert.deepEqual(names(review(p)), ['New task: LIV (VISITING)'])
  assert.match(book(p).find((t) => t.id === 'visiting').text, /^A coat peg/)
})

test('Catch the ball, and they will tell it once they know nobody is being put out', () => {
  const p = seen()
  let nina = conversation(who.nina, p, high)
  assert.match(nina.current().line, /Evening, Mr Vale/)
  const ball = go(nina, 'throw').choices.find((c) => c.check)
  assert.deepEqual(
    [ball.check.stat, ball.check.difficulty, ball.check.voice, ball.check.white],
    ['health', 9, 'Instinct', true],
  )
  assert.equal(go(nina, 'caught').key, 'caught')
  go(nina, 'hub')
  assert.ok(!offers(nina, 'throw'), 'caught once is caught')
  assert.match(go(nina, 'gala').line, /The best night of our lives/)
  go(nina, 'hub')
  assert.ok(!offers(nina, 'told'), 'they do not tell it until he says why he is asking')
  const liv = go(nina, 'liv')
  assert.equal(liv.line, '“Are you going to put us out?”')
  // Walk off before answering, and the question is still there to answer.
  assert.equal(conversation(who.nina, structuredClone(p)).current().choices.some((r) => r.to === 'nobody'), true)
  // Threaten them, and they were asleep. Apologise, and they will say.
  assert.match(go(nina, 'see').line, /Then we were asleep/)
  go(nina, 'hub')
  assert.match(go(nina, 'nobody').line, /We still sort of are/)
  assert.ok(!p.knows.peg)
  const told = go(nina, 'told')
  assert.match(told.line, /Her mum was at work, she said\. At the side door/)
  assert.match(told.line, /Twenty-six/)
  assert.equal(told.thought[0], 'Instinct')
  assert.ok(proved(p).includes('peg'))
  assert.deepEqual(names(review(p)).at(-1), 'Task complete: LIV (VISITING)')
  go(nina, 'asked')
  const morale = p.morale
  assert.match(go(nina, 'opened').line, /stop swearing/)
  assert.equal(p.morale, morale + 1)
  go(nina, 'hub')
  assert.match(nina.current().line, /neither of them is watching you/)
  // Gustav darned the mitten.
  const gustav = conversation(who.gustav, p)
  assert.match(gustav.current().line, /come back for the mitten/)
  gustav.choose(0)
  const again = conversation(who.gustav, p)
  assert.match(again.current().line, /three-turn at eight/)
  assert.match(go(again, 'mitten').line, /I darned it/)
  // Signe told him about the letter flap; Memory puts the two together.
  const q = seen({ people: { signe: { visited: ['witness'], rolls: {}, flags: {} } } })
  const kids = conversation(who.nina, q, high)
  go(kids, 'throw', 'caught', 'hub', 'liv', 'nobody')
  assert.equal(go(kids, 'told').thought[0], 'Memory')
})

test('Drop it, and they want it caught before they say a word', () => {
  const p = seen()
  let nina = conversation(who.nina, p, low)
  go(nina, 'throw')
  const miss = go(nina, 'caught')
  assert.equal(miss.key, 'dropped')
  assert.deepEqual([miss.result.cost, p.health], ['health', 3])
  go(nina, 'hub')
  assert.match(go(nina, 'gala').line, /We were asleep/)
  go(nina, 'hub', 'liv')
  const nobody = go(nina, 'nobody')
  assert.match(nobody.line, /Catch it first/)
  assert.ok(!offers(nina, 'told'))
  // Nobody is being put out: +2, and the shut check opens again.
  go(nina, 'throw')
  const ball = nina.current().choices.find((c) => c.check)
  assert.ok(!ball.locked)
  assert.ok(ball.parts.some(([label]) => label === 'Nobody is being put out'))
  nina = conversation(who.nina, p, high)
  assert.equal(nina.current().key, 'hub', 'a ball in the air is not where he is met again')
  go(nina, 'throw', 'caught', 'hub')
  assert.match(go(nina, 'told').line, /with her hands bare/)
  assert.equal(p.knows.peg, true)
  assert.equal(trust(p), trust({ ...p, knows: { ...p.knows, peg: false } }) + 1)
})

test('Without the peg there is nothing to ask them, and letting the ball go is allowed', () => {
  const p = night()
  const nina = conversation(who.nina, p)
  go(nina, 'throw')
  assert.match(go(nina, 'past').thought[1], /A porter does not play/)
  go(nina, 'hub')
  assert.ok(!offers(nina, 'liv'))
  go(nina, 'gala')
  assert.deepEqual(names(review(p)), ['New task: LIV (VISITING)'])
  assert.match(book(p).find((t) => t.id === 'visiting').text, /will not talk about/)
  assert.match(conversation(who.gustav, p).current().line, /Nina does the talking/)
})
