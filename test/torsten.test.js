import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, stateOf, tally } from '../src/dialogue.js'
import { give, has, outfit, proved } from '../src/items.js'
import { rooms, situation } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'
import { things } from '../src/things.js'
import { reading } from '../src/reading.js'
import { book, review } from '../src/tasks.js'

const night = (extra = {}) =>
  outfit({
    health: 4,
    morale: 3,
    minutes: 45,
    read: [],
    rolls: {},
    people: {},
    routes: [],
    ...extra,
    facts: { nightKeys: 'signe', strikeReport: 'partial', minute: 'caught', ...extra.facts },
  })
const who = Object.fromEntries(cast.map((person) => [person.id, person]))
const papers = things.find((t) => t.id === 'newspapers')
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
const spoken = (node) => [node.line, ...(node.others ?? []).map(([, text]) => text)].join(' ')

test('The Collector is on the landing only once his minute is over and she has the keys', () => {
  const { away } = who.torsten
  assert.equal(away({}), true)
  assert.equal(away({ minute: 'caught' }), true)
  assert.equal(away({ nightKeys: 'signe' }), true)
  assert.equal(away({ minute: 'broken', nightKeys: 'elias' }), true)
  assert.equal(away({ minute: 'broken', nightKeys: 'signe' }), false)
  assert.equal(away({ minute: 'let', nightKeys: 'signe', signeOutside: true }), false, 'he waits there without her')
})

test('He says who sent him only if somebody did, and Signe has the name already', () => {
  const p = night()
  assert.match(conversation(who.torsten, p).current().line, /Kindly tell this person who I am/)
  const q = night({ people: { lilja: { visited: ['sent'], rolls: {}, flags: { liljaSent: true } } } })
  const hello = conversation(who.torsten, q).current()
  assert.match(hello.line, /You told me to ask for Miss Lindholm/)
  assert.deepEqual(hello.others[0], ['Signe Lindholm', '“I’ve had the name. It’s not on my sheet.”'])
})

test('His key is behind his post in the lobby, and Signe opens the door with it', () => {
  const p = night()
  const chat = conversation(who.torsten, p)
  const key = go(chat, 'was', 'hub', 'key')
  assert.match(key.line, /behind my post/)
  assert.ok(!offers(chat, 'door'), 'nobody can open it without the key')
  assert.match(go(chat, 'waits').line, /Go and get it/)
  give(p, 'collector-key')
  const back = conversation(who.torsten, p)
  assert.ok(offers(back, 'door'))
  const door = go(back, 'door')
  assert.equal(p.facts.collector, 'home')
  assert.equal(has(p, 'collector-key'), false, 'she keeps it')
  assert.equal(rooms.collector(situation(p)), null, 'and the flat stays open')
  assert.match(door.others[0][1], /pipe/)
  assert.match(go(back, 'reads').line, /relief failed to appear.*four feet away with his key in her hand/)
  assert.ok(!offers(back, 'door') && !offers(back, 'key'))
})

test('The oldest paper is his now, and the order can be amended because he read it out', () => {
  const p = night({ knows: { papers: true, post: true } })
  give(p, 'collector-key')
  const landing = conversation(who.torsten, p)
  go(landing, 'late', 'hub', 'key', 'door')
  let stacks = conversation(papers, p)
  assert.match(stacks.current().direction, /one short/)
  assert.ok(!offers(stacks, 'first'))
  assert.ok(!go(stacks, 'order').choices.some((c) => c.to === 'amended'), 'he has not heard it yet')
  go(landing, 'reads')
  stacks = conversation(papers, p)
  assert.match(go(stacks, 'amended').line, /He has already begun/)
  assert.equal(p.facts.deliveries, 'read-first')
  assert.ok(reading({ ...p, facts: { ...p.facts, night: 'side-door' } }).some((l) => /Order 4\./.test(l.text) && /He came home tonight/.test(l.text)))
})

test('Whose words and whose signature: said straight it counts, and said the easy way it costs', () => {
  for (const [key, trust] of [['mine', 1], ['order', -1]]) {
    const p = night({ knows: { lilja: true } })
    const chat = conversation(who.torsten, p)
    const node = go(chat, 'was', 'hub', 'wrote', key)
    assert.equal(p.trust, trust)
    assert.equal(node.speaker, 'Signe Lindholm')
  }
  const unheard = conversation(who.torsten, night())
  go(unheard, 'was', 'hub')
  assert.ok(!offers(unheard, 'wrote'), 'not before he has admitted it upstairs')
})

test('He signs as a tenant, and that alone corroborates the report', () => {
  const p = night({ knows: { lilja: true, carbon: true } })
  const chat = conversation(who.torsten, p, () => 0.999)
  go(chat, 'was', 'hub')
  assert.ok(!offers(chat, 'signed'))
  go(chat, 'wrote', 'mine', 'hub', 'sum', 'hub')
  const check = chat.current().choices.find((c) => c.to === 'signed').check
  const labels = tally(check, p, stateOf(p, p.people.torsten)).parts.map(([label]) => label)
  assert.ok(labels.includes('His sum no longer comes out') && labels.includes('You caught his cup'))
  const signed = go(chat, 'signed')
  assert.match(spoken(signed), /I can only sign as a tenant.*A tenant’s a witness/)
  assert.equal(p.knows.corroborated, true)
  assert.equal(p.trust, 2)
  const q = night({ knows: { lilja: true } })
  const missed = conversation(who.torsten, q, () => 0)
  assert.equal(go(missed, 'was', 'hub', 'wrote', 'mine', 'hub', 'signed').key, 'unsigned')
  assert.ok(!q.knows.corroborated)
})

test('Once she has gone round there is no key, no pen and nobody but the two of them', () => {
  const p = night({ facts: { signeOutside: true }, knows: { lilja: true } })
  give(p, 'collector-key')
  const chat = conversation(who.torsten, p)
  assert.match(chat.current().line, /gone to stand in an alley/)
  assert.equal(chat.current().others, undefined)
  assert.match(go(chat, 'alone', 'likely').line, /arrange these things/)
  go(chat, 'hub')
  for (const key of ['key', 'door', 'wrote', 'signed']) assert.ok(!offers(chat, key), key)
  assert.ok(offers(chat, 'post'))
})

test('He asks for the Night Book back, and is a tenant either way', () => {
  for (const path of [['no'], ['lend', 'no']]) {
    const p = night({ knows: { post: true } })
    const chat = conversation(who.torsten, p)
    const no = go(chat, 'was', 'hub', 'post', ...path)
    assert.match(no.line, /Then I am a tenant/)
    assert.deepEqual(no.thought, ['Duty', 'You, sir.'])
    assert.equal(p.leanings.key, 1)
  }
})

test('A weak report can be signed again with three proofs, whatever he signed the first time', () => {
  const hubs = { partial: 'sound', fabricated: 'grey', unchanged: 'locked' }
  for (const [report, hub] of Object.entries(hubs)) {
    const nightKeys = report === 'unchanged' ? 'elias' : 'signe'
    const p = night({
      facts: { strikeReport: report, nightKeys },
      knows: { blotter: true, glass: true },
      people: { signe: { visited: ['hello', hub], rolls: {}, flags: {}, node: hub } },
    })
    const chat = conversation(who.signe, p)
    assert.ok(!offers(chat, 'again'), 'two are not enough')
    p.knows.peg = true
    assert.equal(proved(p).length, 3)
    assert.ok(offers(chat, 'again'), report)
    const end = go(chat, 'again', nightKeys === 'elias' ? 'relieved' : 'resigned')
    assert.match(end.line, /Corroborated/)
    assert.equal(p.knows.corroborated, true)
    assert.equal(p.facts.nightKeys, 'signe')
    assert.equal(p.facts.strikeReport, report, 'the first signature is still the first')
    const after = conversation(who.signe, p)
    assert.equal(after.current().key, 'filed')
    assert.ok(!offers(after, 'again'))
  }
  const proven = night({
    facts: { strikeReport: 'evidence' },
    knows: { blotter: true, glass: true, peg: true },
    people: { signe: { visited: ['hello', 'printed'], rolls: {}, flags: {}, node: 'printed' } },
  })
  assert.ok(!offers(conversation(who.signe, proven), 'again'), 'a report already proved needs nothing')
})

test('A corroborated report is a cleared one to the Bureau and to the journal', () => {
  const p = night({ facts: { books: 'closed' }, knows: { corroborated: true }, people: { tom: { visited: ['pledge'], rolls: {}, flags: {} } } })
  assert.ok(offers(conversation({ ...who.tom, start: 'hub' }, night({ facts: { books: 'closed' }, knows: { corroborated: true } })), 'returned'))
  review(p)
  assert.equal(book(p).find((t) => t.id === 'pledge').steps[0][1], true)
})
