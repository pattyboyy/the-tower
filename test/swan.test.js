import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, stateOf } from '../src/dialogue.js'
import { give, outfit, proved } from '../src/items.js'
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
const names = (news) => news.map(headline)
const look = (p, id) => {
  p.read.push(id)
  Object.assign((p.knows ??= {}), thing[id].learns)
}
const signe = (key) => ({ signe: { visited: [key], rolls: {}, flags: {} } })

test('The Black Swan is behind the skate ticket, and Petra, the register, Edith and the mittens are in it', () => {
  const p = night()
  assert.match(lift[54](situation(p)), /Admission by skate ticket/)
  give(p, 'skate-ticket')
  assert.equal(lift[54](situation(p)), null)
  assert.deepEqual(
    [who.petra.room, thing.hirebook.room, who.edith.room, thing.mittens.room],
    ['skates', 'skates', 'organ', 'organ'],
  )
})

test('Petra signed no. 26 out herself, and the register is proof 3', () => {
  const p = night()
  let petra = conversation(who.petra, p)
  assert.match(petra.current().direction, /The number is burned into the heel: 26/)
  assert.equal(petra.current().thought[0], 'Observation')
  assert.match(go(petra, 'nine').thought[1], /For when he’s off/)
  go(petra, 'hub')
  assert.ok(!offers(petra, 'who'), 'she says it is out before she says who it is out to')
  assert.match(go(petra, 'laced').line, /out on hire for eleven years/)
  assert.deepEqual(names(review(p)), ['New task: Skates no. 26'])
  // The register is the counter's until she has said whose line it is.
  assert.match(thing.hirebook.needs(stateOf(p)), /counter’s book/)
  go(petra, 'hub')
  assert.match(go(petra, 'who').line, /So I wrote her in myself/)
  assert.equal(thing.hirebook.needs(stateOf(p)), null)
  go(petra, 'hub')
  assert.ok(!offers(petra, 'lindholm'), 'not before he has read the line')
  look(p, 'hirebook')
  assert.match(thing.hirebook.result, /LIV L\. · VISITING · NO TICKET · 33 · No\. 26 · 23:50/)
  assert.ok(proved(p).includes('register'))
  assert.deepEqual(names(review(p)), ['Task complete: Skates no. 26'])
  assert.ok(!offers(petra, 'lindholm'), 'an L is only an L until somebody says whose girl Liv is')
  // The children's story or Signe's daughter puts a surname to it.
  for (const extra of [{ people: signe('daughter') }, { people: signe('witness') }, { knows: { peg: true } }]) {
    const q = night(extra)
    look(q, 'hirebook')
    const chat = conversation(who.petra, q)
    go(chat, 'laced', 'hub')
    assert.ok(offers(chat, 'lindholm'), JSON.stringify(extra))
  }
  p.knows.peg = true
  assert.match(go(petra, 'lindholm').line, /The relief who never came/)
  assert.match(go(petra, 'door').line, /they put it in the papers that she never came/)
  go(petra, 'hub')
  assert.match(petra.current().line, /laced, and is not touching it/)
  assert.equal(conversation(who.petra, night({ knows: { peg: true } })).current().thought[0], 'Instinct')
})

test('Edith counted four children, and keeps the fourth one’s mittens on low C', () => {
  const p = night()
  let edith = conversation(who.edith, p)
  assert.match(edith.current().line, /You looked up/)
  assert.match(go(edith, 'drone').line, /I don’t shut doors a child might come back through/)
  assert.match(edith.current().thought[1], /has not given up/)
  go(edith, 'hub')
  const mittens = go(edith, 'mittens')
  assert.match(mittens.line, /Four\.” .* “There should have been three/)
  assert.equal(mittens.thought[0], 'Observation')
  assert.deepEqual(names(review(p)), ['New task: The fourth child'])
  go(edith, 'hub')
  assert.ok(!offers(edith, 'name'))
  assert.match(go(edith, 'ida').thought[1], /Something under the applause/)
  // The register, or Signe, gives the girl her surname.
  look(p, 'hirebook')
  go(edith, 'hub')
  const name = go(edith, 'name')
  assert.match(name.line, /Then she came/)
  assert.deepEqual(names(review(p)).slice(-2).sort(), ['New task: Low C', 'Task complete: The fourth child'])
  go(edith, 'hub')
  assert.match(edith.current().line, /listening for feet on the stair/)
  assert.match(go(edith, 'give').line, /I’ll give them to her/)
  // Lennart's chain, the master and the children each change what he thinks.
  const q = night({ knows: { reel: true, peg: true }, people: { lennart: { visited: ['chained'], rolls: {}, flags: {} } } })
  const again = conversation(who.edith, q)
  assert.match(go(again, 'drone').thought[1], /meet his padlock/)
  assert.match(go(again, 'hub', 'ida').thought[1], /on the master/)
  assert.equal(go(again, 'hub', 'mittens').thought[0], 'Instinct')
})

test('The peg is empty now: one mitten went to the organ, and Gustav darned it', () => {
  assert.match(thing.pegs.intro, /Nothing on that peg but a loop of orange wool/)
  assert.match(thing.mittens.intro, /folded over the lowest C/)
  assert.match(thing.mittens.result, /darned in orange wool/)
  const p = night({ knows: { peg: true }, people: { nina: { visited: ['told'], rolls: {}, flags: {} } } })
  p.read.push('pegs')
  let gustav = conversation(who.gustav, p)
  gustav.choose(0)
  gustav = conversation(who.gustav, p)
  const mitten = go(gustav, 'mitten')
  assert.match(mitten.line, /Somebody took it in/)
  assert.equal(mitten.thought[0], 'Observation')
  p.read.push('mittens')
  delete p.people.gustav
  gustav = conversation(who.gustav, p)
  gustav.choose(0)
  assert.match(go(conversation(who.gustav, p), 'mitten').thought[1], /on the organ on fifty-four/)
})

test('Otto talks for a cup of cocoa or the ticket, and gives up the nines', () => {
  const p = night()
  give(p, 'skate-ticket')
  // Sara pours the cup; it is a drink worth a point of Health.
  const sara = conversation(who.sara, p)
  assert.match(sara.current().direction, /enamel jug/)
  go(sara, 'cup')
  assert.ok(p.hands.includes('cocoa'))
  go(sara, 'hub')
  assert.ok(!offers(sara, 'cup'), 'one cup a night')
  assert.match(go(sara, 'home').line, /It’s a door\. You push it/)
  assert.match(go(sara, 'hub', 'otto').line, /anybody with a cup/)
  // Otto is shut until he is brought something.
  let otto = conversation(who.otto, p)
  assert.match(otto.current().line, /Shop’s shut/)
  assert.ok(offers(otto, 'cocoa') && offers(otto, 'ticket'))
  assert.ok(!offers(otto, 'pairs'))
  go(otto, 'cocoa')
  assert.ok(!p.hands.includes('cocoa'), 'he drinks it')
  go(otto, 'hub')
  assert.ok(!offers(otto, 'ticket'))
  assert.ok(!offers(otto, 'twentysix'), 'he will not talk about no. 26 to a man who has not heard of it')
  assert.match(go(otto, 'pairs').line, /You and your sister/)
  assert.deepEqual(names(review(p)), ['New task: To be called for'])
  go(otto, 'hub', 'nines')
  assert.ok(p.owned.includes('skates'))
  assert.deepEqual(names(review(p)), ['Task complete: To be called for'])
  go(otto, 'hub')
  assert.ok(!offers(otto, 'nines'))
  assert.match(go(otto, 'in').line, /skates don’t sharpen themselves/)
  // The ticket opens him just as well, and he knows the hand on the back.
  const q = night()
  give(q, 'skate-ticket')
  const other = conversation(who.otto, q)
  assert.ok(!offers(other, 'cocoa'))
  assert.match(go(other, 'ticket').line, /That’s Arvid’s hand/)
  assert.ok(q.kept.includes('skate-ticket'), 'he gives it back')
  // No. 26, once he has heard of it.
  look(q, 'hirebook')
  look(q, 'mittens')
  assert.match(go(other, 'hub', 'twentysix').line, /red wool in the toe pick/)
  assert.match(other.current().thought[1], /worn through/)
})

test('The skates are worn on the feet, and the cocoa restores Health', async () => {
  const { items, eat, wear, level } = await import('../src/items.js')
  assert.equal(items.skates.place, 'feet')
  assert.deepEqual(items.cocoa.eat, { health: 1 })
  const p = night({ health: 3 })
  give(p, ['cocoa', 'skates'])
  assert.ok(eat(p, 'cocoa'))
  assert.equal(p.health, 4)
  const before = level(p, 'Memory')
  assert.ok(wear(p, 'skates'))
  assert.equal(level(p, 'Memory'), Math.min(3, before + 1))
})

test('Liv Åström skates to where the figure stops, and the wool is frozen there', () => {
  const p = night()
  const liv = conversation(who.liv, p)
  assert.match(liv.current().line, /Who stopped there/)
  assert.match(go(liv, 'mark').line, /like somebody called her off/)
  assert.equal(liv.current().thought[0], 'Attention')
  go(liv, 'hub')
  assert.ok(!offers(liv, 'too'))
  assert.match(go(liv, 'who').line, /I don’t think I’m the one they meant/)
  p.knows.peg = true
  assert.match(go(liv, 'hub', 'too').line, /Find out how it ends/)
  assert.match(thing.figure.result, /a piece of her mitten in the ice/)
  assert.equal(thing.figure.room, 'rink')
  assert.match(thing.pairs.result, /E\. and I\./)
})

test('Order 54: close the hire, keep it, or ring Gothenburg and let her sign it in', async () => {
  const { scenes } = await import('../src/things.js')
  const phone = scenes.find((s) => s.id === 'hirephone')
  assert.equal(phone.room, 'skates')
  // Before the post is his, the desk cannot ring out.
  const p = night()
  let chat = conversation(phone, p)
  assert.ok(!offers(chat, 'order'))
  assert.match(go(chat, 'internal').line, /There isn’t one, sir/)
  // With the post, but no way to know where she is, he can only close it or keep it.
  p.knows.post = true
  go(conversation(who.petra, p), 'laced', 'hub', 'who')
  look(p, 'hirebook')
  review(p)
  chat = conversation(phone, p)
  assert.deepEqual(go(chat, 'order').choices.map((c) => c.to), ['struck', 'kept', 'phone'])
  go(chat, 'phone')
  p.people.signe = { visited: ['daughter'], rolls: {}, flags: {} }
  assert.deepEqual(go(conversation(phone, p), 'order').choices.map((c) => c.to), ['struck', 'kept', 'rung', 'phone'])

  for (const [to, lean, morale, minutes, trust] of [
    ['struck', 'pencil', 3, 1, 0],
    ['kept', 'blotter', 3, 0, 0],
    ['rung', 'key', 4, 2, 1],
  ]) {
    const q = structuredClone(p)
    const before = q.minutes
    const call = conversation(phone, q)
    assert.ok(phone.nodes[to].facts, 'a final decision: ' + to)
    assert.equal(call.current().key, 'order', 'the book is still open where he left it')
    const node = go(call, to)
    assert.equal(q.facts.hire, to === 'rung' ? 'liv' : to)
    assert.equal(q.leanings[lean], 1)
    assert.equal(q.morale, morale)
    assert.equal(q.minutes - before, minutes)
    assert.equal(q.trust ?? 0, trust)
    assert.equal(names(review(q)).at(-1), 'Task complete: Skates no. 26 out. Hire not closed.')
    assert.ok(!offers(conversation(phone, structuredClone(q)), 'order'), 'a line is settled once')
    const petra = conversation(who.petra, q).current().line
    if (to === 'struck') assert.match(petra, /nothing to lace/)
    if (to === 'kept') assert.match(petra, /Mr Vale/)
    if (to !== 'rung') continue
    assert.match(node.line, /Number twenty-six/)
    assert.match(go(call, 'inside').line, /I could have found a door/)
    assert.match(go(call, 'standing').line, /It wasn’t both of us, was it/)
    const figure = go(call, 'figure')
    assert.match(figure.line, /a back outside edge with your arms out/)
    assert.equal(q.knows.ending, true)
    assert.match(go(call, 'signed').line, /Lindholm, Liv\. In\./)
    assert.match(conversation(who.petra, q).current().line, /line in ink/)
  }
  // Closed before he has met her, she is not lacing it.
  const fresh = night({ facts: { hire: 'struck' } })
  assert.match(conversation(who.petra, fresh).current().direction, /nothing in her hands/)
})

test('A call cut off halfway can be put through again', async () => {
  const { scenes } = await import('../src/things.js')
  const phone = scenes.find((s) => s.id === 'hirephone')
  const p = night({ knows: { post: true }, people: { signe: { visited: ['call'], rolls: {}, flags: {} } } })
  look(p, 'hirebook')
  go(conversation(phone, p), 'order', 'rung', 'inside')
  const again = conversation(phone, p)
  assert.equal(again.current().key, 'phone')
  assert.match(go(again, 'redial').line, /Still here/)
  go(again, 'figure', 'signed')
  assert.ok(!offers(conversation(phone, p), 'redial'))
})

test('Liv Åström skates the rest of the figure, and he can go out on the ice in his father’s nines', () => {
  const p = night({ knows: { peg: true } })
  review(p)
  const liv = conversation(who.liv, p)
  go(liv, 'mark', 'hub', 'too', 'hub')
  assert.ok(!offers(liv, 'rest'), 'nobody knows the ending yet')
  assert.deepEqual(names(review(p)), ['New task: Where it stops'])
  p.knows.ending = true
  const rest = go(liv, 'rest')
  assert.match(rest.direction, /This time she does not turn back/)
  assert.deepEqual(names(review(p)), ['Task complete: Where it stops'])
  assert.deepEqual(rest.choices.map((c) => c.to), ['watch'], 'in shoes he stays behind the barrier')
  assert.match(go(liv, 'watch').thought[1], /Where a porter stands/)
  // The same moment, in skates.
  const r = night({ knows: { peg: true, ending: true } })
  give(r, 'skates')
  r.wearing.feet = 'skates'
  const ice = conversation(who.liv, r)
  go(ice, 'mark', 'hub', 'rest')
  const morale = r.morale
  assert.match(go(ice, 'skate').line, /Two of us/)
  assert.equal(r.morale, morale + 1)
})
