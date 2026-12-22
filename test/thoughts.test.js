import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, stateOf, tally } from '../src/dialogue.js'
import { give, level, outfit, trust, wear } from '../src/items.js'
import { bell, eleven, quarter } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'
import { bellPage } from '../src/lift.js'
import { scenes, things } from '../src/things.js'
import { review } from '../src/tasks.js'
import {
  accept,
  carried,
  carry,
  ceiling,
  change,
  drain,
  drop,
  held,
  mull,
  offer,
  onHisMind,
  ripe,
  room,
  settle,
  speak,
  sway,
  tear,
  thoughts,
  worn,
} from '../src/thoughts.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 24, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries([...cast, ...scenes].map((person) => [person.id, person]))
const thing = Object.fromEntries(things.map((t) => [t.id, t]))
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
// In the middle of a conversation, at the page where something is said.
function at(id, key, p, random = high) {
  const person = who[id]
  p.people[id] = { visited: [key], rolls: {}, flags: {}, ...p.people[id], node: key }
  return conversation({ ...person, nodes: { ...person.nodes, [key]: { ...person.nodes[key], after: undefined } } }, p, random)
}
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key)
const been = (...visited) => ({ visited, rolls: {}, flags: {} })
// A night in which one thought has come up, and he has taken it up.
const minding = (id, extra) => {
  const p = night(extra)
  p.offered = [id]
  assert.ok(carry(p, id), id)
  return p
}
const wearIn = (p, id) => {
  p.minutes += thoughts[id].minutes
  mull(p)
  assert.ok(worn(p, id), id + ' has worn in')
  p.stirred = []
  return p
}
const told = (x, p) => (typeof x === 'function' ? x(p) : x)

test('Every thought has all of its words, and every line it adds belongs to a real scene', () => {
  assert.equal(Object.keys(thoughts).length, 11)
  const p = night()
  for (const [id, thought] of Object.entries(thoughts)) {
    for (const key of ['title', 'text', 'now', 'worn', 'then']) assert.ok(told(thought[key], p)?.length > 3, id + ' ' + key)
    for (const key of ['first', 'half', 'last'])
      for (const [voice, text] of told(thought[key], p)) assert.ok(text.length > 3 && voice.length > 3, id + ' ' + key)
    assert.equal(thought.adieu.length, 2)
    for (const stray of thought.strays)
      for (const at of stray.at) {
        const [person, node] = at.split('/')
        assert.ok(who[person]?.nodes[node], id + ' speaks at ' + at + ', which is nowhere')
      }
  }
})

test('A thought is offered once, by the night, and says so under the scene that caused it', () => {
  const p = night({ people: { bengt: been('which') } })
  const node = go(at('bengt', 'hub', p), 'chapel')
  assert.ok(p.knows.heOpen)
  assert.deepEqual(p.offered, ['arvids-boy'])
  assert.equal(node.within.lines[0][0], 'Observation')
  assert.deepEqual(node.within.news.map(([kind]) => kind), ['offered'])
  assert.match(node.within.news[0][1], /^New thought: Arvid’s Boy\. Press M/)
  assert.deepEqual(p.unseen, ['arvids-boy'])
  mull(p)
  assert.deepEqual(p.offered, ['arvids-boy'])
  assert.deepEqual(p.stirred, [])
  // The journal's own list of tasks says nothing about it.
  assert.ok(!review(p).some(([, task]) => /Arvid’s Boy/.test(task.title)))
})

test('Three separate “not yet”s, and the tickets, are the refundable kind', () => {
  const p = night({ minutes: 5 })
  give(p, 'tickets')
  const stall = (person) => {
    const chat = conversation(person, p, high)
    const i = chat.current().choices.findIndex((c) => c.stall)
    assert.ok(i >= 0, person.id + ' can be put off')
    chat.choose(i)
  }
  p.people.signe = { ...been('hello', 'ida'), node: 'ida' }
  stall(who.signe)
  stall(who.signe)
  assert.deepEqual(p.stalls, ['signe/ida'], 'the same place is counted once')
  stall(who.vera)
  stall(who.chair)
  mull(p)
  assert.ok(p.offered.includes('refundable'))
  carry(p, 'refundable')
  const before = p.minutes
  p.people.lennart = { ...been('offer'), node: 'offer' }
  stall(who.lennart)
  assert.equal(p.minutes, before + 1, 'a new one costs a minute while he is turning it over')
})

test('Sorry costs him something once he has noticed, and then it is not there to be said', () => {
  const p = night()
  go(at('ivar', 'picket', p), 'sorry')
  const second = go(at('magnus', 'night', p), 'sorry')
  assert.deepEqual(p.sorries, ['ivar/picket', 'magnus/night'])
  assert.deepEqual(second.within.lines[0][0], 'Composure')
  carry(p, 'one-of-those')
  const marta = at('marta', 'picket', p)
  assert.equal(marta.current().choices.find((c) => c.sorry).price, '−1 Morale.')
  const third = go(marta, 'sorry')
  assert.equal(p.morale, 2)
  assert.match(third.within.news[0][1], /One of Those · −1 Morale/)
  wearIn(p, 'one-of-those')
  const karin = at('karin', 'you', p)
  assert.ok(!offers(karin, 'sorry'))
  const morale = p.morale
  assert.match(go(karin, 'pinned').line, /We thought you’d asked for it/)
  assert.equal(p.morale, morale + 1)
  // Before that the plain sentence has not occurred to him.
  const early = at('karin', 'you', night())
  assert.ok(!offers(early, 'pinned') && offers(early, 'sorry'))
  // Everybody he could have said it to has an answer to the other thing.
  for (const [id, key, plain] of [
    ['ivar', 'picket', 'plain'],
    ['marta', 'picket', 'plain'],
    ['edith', 'name', 'plain'],
    ['signe', 'papers', 'stopped'],
    ['signe', 'threat', 'stopped'],
    ['signe', 'reference', 'joke'],
  ]) {
    const chat = at(id, key, structuredClone(p))
    assert.ok(!chat.current().choices.some((c) => c.sorry), id + ' is not apologised to')
    go(chat, plain)
  }
})

test('She lets people have one of those, and the second is refused', () => {
  const p = night({ minutes: 0 })
  const chat = conversation(who.signe, p, high)
  go(chat, 'papers', 'apology')
  assert.match(go(at('signe', 'threat', p), 'spent').line, /You’ve had yours/)
})

test('It wears in by the minutes he lives, argues halfway, and changes its effect', () => {
  const p = minding('occupancy', { knows: { speaker: true } })
  assert.deepEqual(sway(p, 'Attention'), [['The Appearance of Occupancy', -1]])
  assert.equal(ripe(p), 28, 'the halfway argument comes first')
  p.minutes += 4
  mull(p)
  assert.ok(p.thoughts.occupancy.half)
  // A lent minute puts the clock back. He has still lived it.
  p.minutes -= 1
  p.lent = 1
  assert.equal(ripe(p), 31)
  p.minutes = 31
  mull(p)
  assert.ok(worn(p, 'occupancy') && !carried(p, 'occupancy'))
  assert.deepEqual(sway(p, 'Attention'), [])
  assert.deepEqual(sway(p, 'Observation'), [['The Appearance of Occupancy', 1]])
  const heard = speak(p, 'nowhere/nothing')
  assert.equal(heard.lines[0][0], 'Appetite')
  assert.match(heard.news.at(-1)[1], /Thought worn in/)
  assert.deepEqual(drain(p), [])
})

test('A check names the thought that bears on it, and clothes cannot hide it', () => {
  const p = minding('return-by-hand', { knows: { post: true } })
  const check = { stat: 'morale', difficulty: 11, voice: 'Composure' }
  const { parts, total } = tally(check, p, stateOf(p))
  assert.deepEqual(parts, [
    ['Composure', 1],
    ['Return by Hand', -1],
  ])
  assert.equal(total, 3)
  assert.equal(level(p, 'Composure'), 0)
})

test('Four pockets, and a fifth in the lining of his father’s coat', () => {
  const p = night({ knows: { collar: true }, people: { signe: been('coat') } })
  p.offered = Object.keys(thoughts)
  for (const id of ['loaf', 'occupancy', 'two-short', 'high-c']) assert.ok(carry(p, id))
  assert.ok(!carry(p, 'refundable'), 'there is no fifth')
  assert.equal(room(p), 4)
  wearIn(p, 'loaf')
  assert.equal(room(p), 5)
  assert.ok(p.kept.includes('skate-ticket'), 'what was in the inside pocket')
  assert.ok(carry(p, 'refundable'))
  // It is only true of the coat it is about.
  wear(p, 'greatcoat')
  assert.deepEqual(sway(p, 'Composure'), [[thoughts.loaf.title, 1]])
  assert.equal(level(p, 'Instinct'), 0)
  give(p, 'shirtsleeves')
  assert.ok(wear(p, 'shirtsleeves'))
  assert.deepEqual(sway(p, 'Composure'), [])
  // Emptied out again, whatever is in the fifth stays where it is.
  drop(p, 'loaf')
  assert.equal(room(p), 4)
  assert.ok(!carry(p, 'one-of-those'))
})

test('Put down early it can be taken up again; worn in it costs a point and is gone', () => {
  const p = minding('occupancy', { knows: { speaker: true } })
  p.minutes += 5
  assert.ok(drop(p, 'occupancy'))
  assert.equal(p.morale, 3)
  assert.ok(carry(p, 'occupancy'))
  assert.equal(p.thoughts.occupancy.since, 29, 'the minutes are lost')
  wearIn(p, 'occupancy')
  assert.ok(drop(p, 'occupancy'))
  assert.equal(p.morale, 2)
  assert.ok(!carry(p, 'occupancy') && !held(p).length)
  assert.ok(!onHisMind(p).offered.length)
})

test('Arvid’s boy does not get above himself, and the last point of Morale is kept from him, not taken', () => {
  const p = minding('arvids-boy', { morale: 4, knows: { heOpen: true } })
  assert.equal(ceiling(p), 4)
  assert.equal(change(p, 'morale', 1), 0)
  p.morale = 5
  assert.equal(change(p, 'morale', 1), 0)
  assert.equal(p.morale, 5, 'what he already has is his')
  change(p, 'morale', -1)
  assert.equal(change(p, 'morale', 2), 0)
  assert.equal(change(p, 'health', 3), 1)
  // Knowing where the man was standing finishes it at once.
  p.knows.corner = true
  mull(p)
  assert.ok(worn(p, 'arvids-boy'))
  assert.equal(ceiling(p), 5)
  assert.match(bellPage(p).passages.find((x) => x.who === 'Memory').text, /so as to have been looking at something/)
})

test('A thing already settled does not finish a thought he takes up afterwards', () => {
  const p = minding('arvids-boy', { knows: { heOpen: true, corner: true } })
  mull(p)
  assert.ok(!worn(p, 'arvids-boy'))
  p.minutes += 12
  mull(p)
  assert.ok(worn(p, 'arvids-boy'))
})

test('He should never have asked: warm to begin with, and Signe can hear it', () => {
  const p = night()
  const node = go(at('bengt', 'midnight', p, low), 'taken')
  assert.ok(carried(p, 'never-asked'))
  assert.match(node.within.news[0][1], /Thought taken up/)
  // While it is nobody's fault a white check that misses costs nothing.
  const chat = conversation(who.chair, p, low)
  const morale = p.morale
  go(chat, 'empty')
  assert.equal(chat.current().key, 'cannot')
  assert.equal(p.morale, morale)
  const before = trust(p)
  p.minutes += 12
  mull(p)
  assert.ok(worn(p, 'never-asked'))
  assert.equal(trust(p), before - 1)
  assert.equal(ceiling(p), 4)
  // Said to her straight, it goes, and nothing is charged for it.
  p.knows.corner = true
  const straight = go(at('signe', 'father', p), 'straight')
  assert.ok(p.thoughts['never-asked'].gone)
  assert.match(straight.within.lines[0][1], /It starts with “I”/)
  assert.ok(!accept(p, 'never-asked') && !held(p).length)
})

test('The excuse is no use at the side door, and putting it down hands its comfort back', () => {
  const p = night({ minutes: bell })
  p.people.sidedoor = { ...been('door'), flags: { boardsOff: true }, node: 'door' }
  const total = (q) => tally(who.sidedoor.nodes.door.choices.find((c) => c.check?.id === 'bolt').check, q, stateOf(q)).total
  const before = total(p)
  assert.ok(accept(p, 'never-asked'))
  assert.equal(p.morale, 4)
  assert.equal(total(p), before, 'a point of comfort, and a point off for where it comes from')
  p.stirred = []
  go(conversation(who.sidedoor, p, low), 'drawn')
  assert.equal(p.morale, 3, 'a miss here costs what it always costs')
  p.morale = 4
  assert.ok(drop(p, 'never-asked'))
  assert.equal(p.morale, 3)
  assert.ok(!carry(p, 'never-asked') && !onHisMind(p).offered.length, 'and it cannot be taken up again')
})

test('A thought he has already been cured of is not left lying on the page', () => {
  const p = night({ leanings: { blotter: 3 }, people: { chair: been('voice') } })
  mull(p)
  assert.deepEqual(onHisMind(p).offered.map((t) => t.id), ['all-correct'])
  p.people.chair.visited.push('no')
  assert.deepEqual(onHisMind(p).offered, [])
  assert.ok(!carry(p, 'all-correct'))
})

test('All Correct cannot be put down by deciding to. It has to be told no', () => {
  const p = minding('all-correct', { leanings: { blotter: 3 }, knows: { chair: true, tape: true } })
  wearIn(p, 'all-correct')
  assert.ok(!drop(p, 'all-correct'))
  assert.ok(onHisMind(p).held[0].fast)
  p.people.chair = been('back', 'empty', 'voice')
  const chat = conversation(who.chair, p, high)
  const node = go(chat, 'voice', 'no')
  assert.deepEqual(node.within.lines.map(([voice]) => voice), ['Duty', 'Instinct'])
  assert.ok(!held(p).length)
})

test('Two short is an ambush, once, and afterwards the bell is only a bell', () => {
  const p = minding('two-short', { knows: { reel: true }, minutes: 30 })
  p.minutes += 5
  mull(p)
  assert.equal(p.morale, 2)
  assert.match(speak(p, 'x/y').news[0][1], /−1 Morale/)
  p.minutes += 1
  mull(p)
  assert.equal(p.morale, 2)
  p.minutes += 4
  mull(p)
  const bolt = who.sidedoor.nodes.door.choices.find((c) => c.check?.id === 'bolt').check
  const bellCounts = (q) => tally(bolt, q, stateOf(q)).parts.some(([label]) => /answering bells/.test(label))
  assert.ok(!bellCounts(p) && bellCounts(night()))
})

test('Return by Hand turns Duty round at the side door, with the badge on', () => {
  const p = minding('return-by-hand', { knows: { post: true }, voices: { Duty: 1 } })
  const bolt = who.sidedoor.nodes.door.choices.find((c) => c.check?.id === 'bolt').check
  const duty = () => tally(bolt, p, stateOf(p)).parts.find(([label]) => label === 'Duty')?.[1]
  assert.equal(duty(), -2)
  // One line struck is not enough by itself. They have to have had it out.
  p.facts.lanes = 'struck'
  mull(p)
  assert.ok(!worn(p, 'return-by-hand'))
  p.minutes += 5
  mull(p)
  assert.ok(p.thoughts['return-by-hand'].half && !worn(p, 'return-by-hand'))
  mull(p)
  assert.equal(duty(), 2)
  // An order he initialled does not settle it, however long he looks at it.
  const q = minding('return-by-hand', { knows: { post: true }, facts: { lanes: 'kept' } })
  q.minutes += 5
  mull(q)
  mull(q)
  assert.ok(!worn(q, 'return-by-hand'))
  // Nor does a line he struck before he had begun to argue about it.
  const early = minding('return-by-hand', { knows: { post: true }, facts: { lanes: 'struck' } })
  early.minutes += 5
  mull(early)
  mull(early)
  assert.ok(early.thoughts['return-by-hand'].half && !worn(early, 'return-by-hand'))
  early.minutes += 5
  mull(early)
  assert.ok(worn(early, 'return-by-hand'))
})

test('High C can be answered in three places, and the side door counts it once', () => {
  const p = minding('high-c', { knows: { highC: true }, minutes: 30 })
  p.people.selma = { ...been('table'), node: 'table' }
  p.people.edith = { ...been('hub', 'ida'), node: 'hub' }
  assert.ok(!offers(conversation(who.selma, p), 'answer'))
  wearIn(p, 'high-c')
  assert.match(go(conversation(who.edith, p), 'answer').line, /never a hard note/)
  assert.ok(p.knows.answered)
  assert.match(go(conversation(who.selma, p), 'answer').line, /I was going to come in/)
  const bolt = who.sidedoor.nodes.door.choices.find((c) => c.check?.id === 'bolt').check
  assert.equal(tally(bolt, p, stateOf(p)).parts.filter(([label]) => /answered it yourself/.test(label)).length, 1)
})

test('The stubs come off, and the tickets are not the refundable kind any more', () => {
  const p = minding('refundable', { minutes: 20 })
  give(p, 'tickets')
  assert.ok(!tear(p))
  wearIn(p, 'refundable')
  assert.ok(tear(p) && p.knows.ticketSpent && !tear(p))
})

test('Nothing is announced over a scene that will not bear it, and nothing is lost', () => {
  const p = night({ minutes: bell - 1, knows: { heOpen: true } })
  const door = conversation(who.sidedoor, p, high)
  assert.deepEqual([door.current().within.lines, door.current().within.news], [[], []])
  assert.ok(p.stirred.length)
  assert.match(drain(p)[0], /New thought: Arvid’s Boy/)
  p.facts.night = 'side-door'
  carry(p, 'arvids-boy')
  p.minutes += 20
  mull(p)
  assert.ok(!worn(p, 'arvids-boy'), 'nothing wears in once the night is over')
})

test('What a reply has just cost him is said even there', () => {
  const p = minding('one-of-those', { minutes: bell, sorries: ['ivar/picket', 'magnus/night'], facts: { signeOutside: true } })
  p.people.sidedoor = { ...been('door'), flags: { boardsOff: true }, node: 'door' }
  const node = go(conversation(who.sidedoor, p), 'flap', 'whySorry')
  assert.deepEqual(node.within.lines, [])
  assert.match(node.within.news[0][1], /−1 Morale/)
})

test('One stray line in a conversation, and never the same one twice', () => {
  const p = minding('high-c', { knows: { highC: true }, people: { oona: { ...been('hub'), node: 'hub' } } })
  p.stirred = []
  const first = conversation(who.oona, p).current().within
  assert.equal(first.lines[0][0], 'Oona Niemi')
  assert.equal(first.cue, 'hum')
  assert.deepEqual(conversation(who.oona, p).current().within.lines, [])
})

test('He can sit until he has thought it through, and not past the bell', () => {
  const p = minding('occupancy', { knows: { speaker: true }, minutes: quarter })
  p.stirred = []
  const chat = conversation(who.seat, p)
  // He gets up at the halfway argument first, and may sit down again.
  assert.equal(go(chat, 'thinking').within.lines[0][0], 'Attention')
  assert.equal(p.minutes, quarter + 4)
  const node = go(chat, 'still')
  assert.equal(p.minutes, quarter + 8)
  assert.ok(worn(p, 'occupancy'))
  assert.equal(node.within.lines[0][0], 'Appetite')
  const late = minding('occupancy', { knows: { speaker: true }, minutes: bell - 4 })
  assert.ok(!offers(conversation(who.seat, late), 'thinking'))
  // Not while Signe is up on ten, past the hour she has gone to read at.
  const hers = minding('occupancy', { knows: { speaker: true }, minutes: eleven - 3, facts: { reader: 'signe' } })
  hers.beats = ['quarter']
  assert.equal(offers(conversation(who.seat, hers), 'thinking'), offers(conversation(who.seat, hers), 'lamps'))
})

test('A save from before he had a mind is asked quietly what it has been thinking', () => {
  const p = night({ knows: { heOpen: true, reel: true, speaker: true, post: true } })
  settle(p)
  assert.deepEqual([...p.offered].sort(), ['arvids-boy', 'occupancy', 'return-by-hand', 'two-short'])
  assert.deepEqual(p.stirred, [])
  assert.equal(p.unseen.length, 4)
})

test('A minute lent after the bell has rung does not unring it', () => {
  const p = night({ minutes: bell, beats: ['quarter', 'eleven', 'lamps', 'bell'], people: { magnus: { ...been('night'), node: 'night' } } })
  go(conversation(who.magnus, p), 'three')
  assert.deepEqual([p.minutes, p.lent], [bell, 1])
})

test('What he says about 8C and about his tickets is still true after he has changed them', () => {
  assert.match(told(thing.eastdoor.result, stateOf(night({ facts: { occupancy: 'struck' } }))), /until tonight/)
})

test('A thought says what it does and never what it will turn into', () => {
  const p = night({ knows: { speaker: true, heOpen: true, reel: true, post: true, highC: true } })
  settle(p)
  settle(p)
  for (const t of onHisMind(p).offered) {
    assert.ok(t.note && t.text && t.voices.length, t.id)
    assert.notEqual(t.note, told(thoughts[t.id].then, p))
  }
  assert.ok(offer(p, 'loaf'))
})

test('A confession that takes the thought off him pays its point in full', () => {
  for (const [id, from, to] of [
    ['oona', 'eleven', 'mine'],
    ['selma', 'phrase', 'corner'],
  ]) {
    const p = minding('never-asked', { minutes: 50, knows: { corner: true, oneTicket: true } })
    wearIn(p, 'never-asked')
    p.morale = 4
    p.people[id] = { ...been(from), node: from }
    const person = who[id]
    const chat = conversation(
      { ...person, nodes: { ...person.nodes, [from]: { ...person.nodes[from], after: undefined, choices: [{ text: 'Say it.', to }] } } },
      p,
      high,
    )
    go(chat, to)
    assert.ok(p.thoughts['never-asked'].gone, id)
    assert.equal(p.morale, 5, id)
  }
})

test('Offered with no room for it, the excuse can still be taken from the next man', () => {
  const p = night({ people: { otto: { ...been('hub', 'asked'), node: 'asked' } } })
  for (const id of ['occupancy', 'arvids-boy', 'two-short', 'refundable']) {
    offer(p, id)
    assert.ok(carry(p, id), id)
  }
  assert.ok(!accept(p, 'never-asked'))
  assert.ok(drop(p, 'occupancy'))
  p.stirred = []
  const morale = p.morale
  const node = go(at('bengt', 'midnight', p, low), 'taken')
  assert.ok(carried(p, 'never-asked'))
  assert.equal(p.morale, Math.min(ceiling(p), morale + 1))
  assert.match(node.within.news[0][1], /Thought taken up: He Should Never/)
})

test('A point taken by a thought is named on the page where it goes', () => {
  const p = minding('two-short', { knows: { reel: true }, minutes: 30 })
  // Something else is waiting to be said first.
  offer(p, 'occupancy')
  p.minutes += 5
  mull(p)
  const { news } = speak(p, 'x/y')
  assert.equal(p.morale, 2)
  assert.ok(news.some(([kind, text]) => kind === 'cost' && /Two Short.*−1 Morale/.test(text)))
  assert.match(speak(p, 'x/y').lines[0]?.[1] ?? '', /./, 'and the argument follows')
})

test('The ambush is paid for once, however often he puts it down and takes it up', () => {
  const p = minding('two-short', { knows: { reel: true }, minutes: 30, morale: 4 })
  const note = () => onHisMind(p).held[0].note
  assert.match(note(), /once/)
  for (let i = 0; i < 3; i++) {
    p.minutes += 5
    mull(p)
    assert.equal(p.morale, 3)
    assert.match(note(), /nothing now/)
    assert.ok(drop(p, 'two-short') && carry(p, 'two-short'))
  }
  assert.equal(p.morale, 3)
})

test('A minute lent after the bell is not a minute of thinking', () => {
  const p = minding('two-short', { knows: { reel: true }, minutes: bell - 9, beats: ['quarter', 'eleven', 'lamps', 'bell'] })
  p.minutes = bell
  p.people.magnus = { ...been('night'), node: 'night' }
  mull(p, false)
  assert.ok(!worn(p, 'two-short'))
  go(conversation(who.magnus, p), 'three')
  assert.equal(p.lent, 1)
  assert.ok(!worn(p, 'two-short'))
})

test('A point paid is not announced again when he comes back to the page', () => {
  const p = night()
  go(at('bengt', 'midnight', p), 'oldenough')
  const { morale } = p
  assert.equal(conversation(who.bengt, p).current().change, 0)
  assert.equal(p.morale, morale)
})

test('A bolt he has already tried does not leave him with nothing to do but give up', () => {
  const p = night({ minutes: bell, morale: 2 })
  p.people.sidedoor = {
    visited: ['door', 'flap', 'whyNone'],
    flags: { boardsOff: true },
    rolls: { bolt: { a: 1, b: 1, stat: 9, pass: false, shut: 99 } },
    node: 'whyNone',
  }
  const { choices } = at('sidedoor', 'whyNone', p).current()
  assert.ok(choices.some((c) => !c.locked && c.to === 'door'))
  delete p.people.sidedoor.rolls.bolt
  assert.ok(!offers(at('sidedoor', 'whyNone', p), 'door'))
})
