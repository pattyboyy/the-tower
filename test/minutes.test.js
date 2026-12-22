import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, stateOf } from '../src/dialogue.js'
import { give, outfit, wear } from '../src/items.js'
import { cast } from '../src/npcs/index.js'
import { curtain } from '../src/npcs/workshop.js'
import { hushed, playCues } from '../src/cues.js'
import { things } from '../src/things.js'
import { bellPage } from '../src/lift.js'
import { links, situation } from '../src/locks.js'
import { reading } from '../src/reading.js'
import { book, headline, review } from '../src/tasks.js'

const night = (extra = {}) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries([...cast, ...things].map((one) => [one.id, one]))
const met = (...visited) => ({ visited, rolls: {}, flags: {} })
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
const lines = (p) => reading({ ...p, facts: { nightKeys: 'signe', night: 'side-door', ...p.facts } }).map((l) => l.text)
const B7 = (p) => lines(p).find((l) => /Order B7\./.test(l))

// Where each of them can be asked, and what else has to be true first.
const watches = { bengt: 'hub', olaf: 'cellar', ivar: 'hello', karin: 'hub', sylvia: 'hub', frida: 'hub' }
const asked = (id, p) => {
  p.people[id] ??= { ...met('hello'), node: watches[id] }
  return conversation(who[id], p)
}

test('Nobody has a watch to look at until the pledge is back', () => {
  for (const id of Object.keys(watches)) {
    assert.ok(!offers(asked(id, night()), 'watch'), id)
    assert.ok(offers(asked(id, night({ facts: { pledge: 'returned' } })), 'watch'), id)
  }
})

test('Each of them has been missing the same minute, and the journal keeps count of the eight', () => {
  const p = night({ facts: { pledge: 'returned' }, people: { marta: met('returned'), lennart: met('watch') } })
  assert.ok(review(p).map(headline).includes('New task: A minute a night'))
  const page = () => book(p).find((t) => t.id === 'eight')
  assert.equal(page().steps.filter(([, done]) => done).length, 2)
  for (const id of Object.keys(watches)) {
    const node = go(asked(id, p), 'watch')
    assert.ok(node.entry || p.people[id].visited.includes('watch'), id)
  }
  assert.ok(review(p).map(headline).includes('Task complete: A minute a night'))
  assert.equal(page().state, 'done')
})

test('They lend after Märta has and not before, and Olaf and Frida keep theirs', () => {
  const lends = { bengt: 1, ivar: 1, karin: 1 }
  for (const [id, minutes] of Object.entries(lends)) {
    const p = night({ facts: { pledge: 'returned' } })
    const chat = asked(id, p)
    go(chat, 'watch')
    assert.ok(!offers(chat, 'lent'), id + ' goes by her')
    p.people.marta = met('returned')
    assert.ok(offers(chat, 'lent'), id)
    const before = p.minutes
    go(chat, 'lent')
    assert.equal(p.minutes, before - minutes, id)
    assert.ok(!offers(asked(id, p), 'lent'), id + ' lends once')
  }
  for (const id of ['olaf', 'frida']) {
    const person = who[id]
    assert.ok(!Object.values(person.nodes).some((node) => node.lend), id)
  }
  const olaf = asked('olaf', night({ facts: { pledge: 'returned' } }))
  assert.match(go(olaf, 'watch', 'ferry').line, /stand still once and hear a boat/)
  const frida = asked('frida', night({ facts: { pledge: 'returned' } }))
  assert.match(go(frida, 'watch', 'twentieth').line, /Then you can’t have it/)
})

test('Sylvia’s minute depends on whether her car is going anywhere', () => {
  const ask = (car) => {
    const chat = asked('sylvia', night({ facts: { pledge: 'returned', car } }))
    return [go(chat, 'watch').line, offers(chat, 'lent')]
  }
  assert.match(ask('running')[0], /I’ll want all of it tonight/)
  assert.match(ask('struck')[0], /I was only going home/)
  assert.deepEqual([ask('running')[1], ask('struck')[1], ask()[1]], [false, true, false])
})

test('Ivar gives his back in four words or fewer', () => {
  for (const key of ['watch', 'lent'])
    assert.ok(who.ivar.nodes[key].line.split(/\s+/).length <= 4, key)
})

test('The toast is for Bengt, and he has to be told', () => {
  const p = night({ knows: { post: true } })
  const table = conversation(who.toast, p)
  go(table, 'look')
  assert.ok(review(p).map(headline).includes('New task: Toast, with a pear in it'))
  const bengt = asked('bengt', p)
  assert.ok(!offers(bengt, 'toast'), 'he does not know whose it is yet')
  const frida = asked('frida', p)
  assert.match(go(frida, 'toast', 'asked').line, /how much plainer/)
  assert.equal(p.knows.toastFor, true)
  assert.match(go(bengt, 'toast').line, /I thought she was making fun/)
  assert.ok(review(p).map(headline).includes('Task complete: Toast, with a pear in it'))
  assert.match(go(bengt, 'isnt', 'goup').line, /clean shirt/)
  // Order B7, amended.
  const roof = go(bengt, 'roof')
  assert.match(roof.line, /Two hands, porter/)
  assert.doesNotMatch(roof.line, /making fun/, 'he has said that already')
  assert.equal(p.facts.pear, 'roof')
  assert.match(B7(p), /It has not got there yet/)
  assert.match(bellPage(p).passages.find((l) => l.who === 'Appetite').text, /it is for the roof/)
  bengt.choose(0)
  assert.match(conversation(who.bengt, p).current().line, /You’ve still got it/)
  const up = asked('frida', p)
  const morale = p.morale
  assert.match(go(up, 'pear').line, /he sends the porter/)
  assert.equal(p.morale, morale + 1)
  assert.ok(!stateOf(p).has('pear'))
  assert.match(B7(p), /Amended, for the roof\. Delivered/)
  const back = conversation(who.bengt, p)
  assert.match(back.current().line, /Did she say anything/)
  assert.match(go(back, 'cold').line, /I’ll wash, then/)
})

test('The order can go to the roof without a word about the toast, and he says it then', () => {
  const p = night({ knows: { post: true, toastFor: true } })
  const bengt = asked('bengt', p)
  assert.match(go(bengt, 'order', 'roof').line, /I thought she was making fun/)
  assert.equal(p.knows.toastTold, true)
  assert.ok(!offers(conversation(who.bengt, p), 'toast'))
})

test('A pear he has eaten on the way is not delivered', () => {
  const p = night({ facts: { pear: 'roof' } })
  assert.ok(!offers(asked('frida', p), 'pear'))
  give(p, 'pear')
  assert.ok(offers(asked('frida', p), 'pear'))
})

test('No two things in the building go by the same name, and the other breakfast is remembered', () => {
  assert.equal(new Set(things.map((t) => t.title)).size, things.length)
  const table = conversation(who.toast, night({ knows: { breakfast: true } }))
  assert.match(go(table, 'look').thought[1], /two tables in this building/)
})

test('He can eat the breakfast, and she can laugh at him for it', () => {
  const p = night()
  const table = conversation(who.toast, p)
  go(table, 'ate')
  assert.equal(p.morale, 4)
  assert.ok(!offers(conversation(who.toast, p), 'ate'), 'once')
  const frida = asked('frida', p)
  assert.match(go(frida, 'ate', 'good').line, /It’s not me that wants telling/)
  p.facts.pear = 'roof'
  give(p, 'pear')
  assert.match(go(frida, 'hub', 'pear').line, /I’m cutting another/)
})

test('The veil is on a hook behind the yellow door, and she knows whose it is', () => {
  const { beesuit } = who
  const p = night()
  assert.ok(beesuit.when(stateOf(p)))
  const bees = () => !links.bees.beekeeper(situation(p))
  give(p, beesuit.give)
  assert.ok(!beesuit.when(stateOf(p)), 'the hook is empty')
  assert.ok(!bees(), 'it does nothing over his arm')
  assert.ok(wear(p, 'veil'))
  assert.ok(bees())
  assert.match(conversation(who.frida, p).current().line, /That’s my hat/)
  assert.doesNotMatch(conversation(who.frida, night()).current().line, /hat/)
})

test('She says what nobody else will about the night, and about the relief', () => {
  const p = night({ knows: { post: true, blotter: true } })
  const frida = asked('frida', p)
  assert.match(go(frida, 'stuck', 'alone').line, /so you know who to ask/)
  go(frida, 'hub', 'picket', 'hub')
  assert.match(go(frida, 'came').line, /Did anybody give her any toast/)
})

test('With the pledge back, eight windows go up when the ferry blows', () => {
  const heard = (facts) => lines(night({ facts })).some((l) => /Eight windows went up/.test(l))
  assert.ok(heard({ pledge: 'returned' }))
  assert.ok(!heard({}))
})

test('A loop that is over finishes its turn, and the room goes quiet with it', () => {
  const since = curtain('ballroom', 8.4, 7)
  assert.equal(since(1, false), null)
  assert.equal(since(2, true), null, 'they are in the middle of a turn')
  assert.ok(!hushed.has('ballroom'))
  assert.equal(since(6.9, true), null)
  assert.equal(since(7.1, true), 0)
  assert.ok(hushed.has('ballroom'))
  assert.equal(since(9.1, true), 2)
  const heard = []
  playCues('ballroom', 22.9, 23.1, (x, kind) => heard.push(kind))
  for (let t = 0; t < 23; t += 0.1) playCues('ballroom', t, t + 0.1, (x, kind) => heard.push(kind))
  assert.deepEqual(heard, [])
  assert.equal(since(10, false), null)
  assert.ok(!hushed.has('ballroom'))
  // Coming in afterwards, or with motion reduced, it was over long ago.
  assert.ok(curtain('ballroom', 8.4, 7)(3, true) > 30)
  const still = curtain('ballroom', 8.4, 7)
  still(3, false)
  assert.ok(still(3, true, true) > 30)
  hushed.delete('ballroom')
})

test('Whoever a scene looks across at is in the same room', () => {
  let looks = 0
  for (const one of [...cast, ...things])
    for (const node of Object.values(one.nodes ?? {}))
      if (node.watch) {
        looks++
        assert.equal(who[node.watch]?.room, one.room, one.id)
      }
  assert.equal(looks, 4, 'the two ways the dancing stops, and the two ways no. 26 comes in')
})

test('The gauge knows whether they are still dancing', () => {
  const at = (dancing) => stateOf(night({ facts: { dancing } }))
  const { gauge } = who
  const text = (node, s) => [node.line, node.thought].map((v) => (typeof v === 'function' ? v(s) : v)).flat().join(' ')
  for (const key of ['order', 'kept', 'tenants']) {
    const node = gauge.nodes[key]
    assert.match(text(node, at('cadence')), /stopped|nobody is dancing|going home/i, key)
    assert.match(text(node, at()), /still dancing|has not stopped|dancing stops/i, key)
    assert.equal(text(node, at('kept')), text(node, at()), key)
  }
})
