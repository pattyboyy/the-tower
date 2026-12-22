import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, noteOn, stateOf, tally } from '../src/dialogue.js'
import { comesRound, hut, ida, onStep, sailing } from '../src/ida.js'
import { give, outfit } from '../src/items.js'
import { bell, lampsDown } from '../src/locks.js'
import { canRead, lines, reading, settled, settledFloors, touched } from '../src/reading.js'
import { cast } from '../src/npcs/index.js'
import { things } from '../src/things.js'
import { book } from '../src/tasks.js'

const night = (extra = {}) =>
  outfit({ health: 4, morale: 3, minutes: 10, read: [], rolls: {}, routes: [], beats: [], ...extra, facts: { ...extra.facts }, knows: { ...extra.knows }, people: { ...extra.people } })
const been = (...visited) => ({ visited, rolls: {}, flags: {}, node: visited.at(-1) })
function go(chat, ...path) {
  for (const key of path) {
    const node = chat.current()
    const i = node.choices.findIndex((c) => c.to === key)
    assert.ok(i >= 0, node.key + ' -> ' + key + ' of ' + node.choices.map((c) => c.to))
    chat.choose(i)
  }
  return chat.current()
}
const to = (node) => node.choices.map((c) => c.to ?? 'leave')
// Everybody he could have met, and what he could have found out.
const statement = { signe: been('hello', 'statement') }

test('There is a telephone at his end of the desk, and nobody he can think of to ring', () => {
  assert.ok(things.includes(hut) && hut.room === 'lobby')
  assert.ok(!hut.when(stateOf(night({ facts: { night: 'side-door' } }))))
  const p = night()
  assert.deepEqual(to(conversation(hut, p).current()), ['tone', 'leave'])
  // The first he hears of where she is may be from Magnus.
  const magnus = cast.find((c) => c.id === 'magnus')
  go(conversation(magnus, p), 'desk', 'messages', 'outside', 'desk')
  assert.equal(book(p).length, 0, 'the journal is told by review()')
  assert.deepEqual(to(conversation(hut, p).current()), ['lift', 'leave'])
  for (const known of [{ read: ['piano'] }, { read: ['bed'] }, { knows: { ida: true } }, { knows: { anniversary: true } }, { people: { signe: been('hello', 'ida') } }])
    assert.equal(to(conversation(hut, night(known)).current())[0], 'lift')
  // The boat is in, and the hut is shut.
  assert.deepEqual(to(conversation(hut, night({ read: ['piano'], minutes: bell })).current()), ['empty', 'leave'])
})

test('One call, two minutes, three things or one large one', () => {
  const p = night({ read: ['piano', 'fridge'], knows: { arvidAlive: true }, people: { ...statement } })
  give(p, 'tickets')
  const chat = conversation(hut, p)
  const first = go(chat, 'lift', 'case', 'porter', 'ida')
  assert.equal(p.minutes, 12)
  assert.match(first.line, /What have you had to eat/)
  assert.deepEqual(to(first), ['cake', 'duty'])
  assert.deepEqual(to(go(chat, 'cake', 'line')), ['tickets', 'truth', 'part', 'island', 'inside', 'without', 'promise', 'maybe'])
  go(chat, 'tickets', 'line', 'island', 'line')
  const third = go(chat, 'inside', 'line')
  assert.match(third.line, /He’d like it back/)
  assert.deepEqual(to(third), ['promise', 'maybe'])
  go(chat, 'maybe')
  assert.equal(p.minutes, 12, 'nothing said in it costs any more')
  assert.equal(p.stalls?.length, 1)
  // Tonight's has gone, whether or not he rang off.
  assert.deepEqual(to(conversation(hut, p).current()), ['leave'])

  const q = night({ read: ['piano'], knows: { corner: true } })
  const large = go(conversation(hut, q), 'lift', 'brother', 'ida', 'nothing', 'line', 'corner')
  assert.match(large.line, /He never told me that/)
  assert.deepEqual(to(large), ['promise', 'maybe'])
})

test('It is worth something to him to say it before she does', () => {
  const talk = (...path) => {
    const p = night({ read: ['piano'], people: { ...statement } })
    go(conversation(hut, p), 'lift', 'brother', 'ida', 'nothing', 'line', ...path)
    return p
  }
  const straight = talk('truth', 'said', 'line')
  assert.equal(straight.morale, 4)
  const drawn = talk('part', 'admitted', 'said', 'line')
  assert.equal(drawn.morale, 3)
  const half = talk('part', 'line')
  assert.equal(half.morale, 3)
  assert.ok(!to(conversation(hut, half).current()).includes('truth'))
  // He was called a porter, and then he was called her brother.
  const quiet = night({ read: ['piano'] })
  const node = go(conversation(hut, quiet), 'lift', 'brother', 'ida', 'nothing', 'line')
  assert.ok(!to(node).includes('truth') && !to(node).includes('part'), 'nobody has told the player yet')
  assert.ok(to(node).includes('piano') && !to(node).includes('tickets'))
})

test('The Door counts one thing about Ida, however he came by it', () => {
  const door = things.find((t) => t.id === 'sidedoor')
  const { check } = door.nodes.door.choices.find((c) => c.to === 'drawn')
  const about = (knows) => {
    const p = night({ knows })
    return tally(check, p, stateOf(p)).parts.filter(([label]) => /boat|sister/.test(label))
  }
  assert.deepEqual(about({}), [])
  assert.deepEqual(about({ rang: true }), [['Your sister asked what you had had to eat', 1]])
  assert.deepEqual(about({ ida: true, rang: true }), [['The way to the boat is drawn in red', 1]])
})

// --- the rail ---------------------------------------------------------------
const signedNight = { minutes: bell, facts: { night: 'side-door', nightKeys: 'signe', signeOutside: true, strikeReport: 'evidence' }, people: { ...statement, sidedoor: been('door', 'open', 'written') } }
const nights = {
  signed: signedNight,
  already: { minutes: bell, facts: { night: 'side-door', nightKeys: 'signe' }, people: { ...statement, sidedoor: been('door', 'empty') } },
  kept: { minutes: lampsDown + 2, facts: { night: 'side-door', nightKeys: 'elias' }, people: { ...statement, sidedoor: been('door', 'empty') } },
  early: { minutes: 40, facts: { night: 'hour-early', nightKeys: 'signe' }, people: { ...statement } },
  round: { minutes: 40, trust: 6, facts: { night: 'hour-early', nightKeys: 'signe' }, people: { ...statement } },
  unsettled: { minutes: 12, facts: { night: 'hour-early' } },
  roofs: { minutes: lampsDown, facts: { night: 'roofs', nightKeys: 'signe' }, people: { ...statement } },
  step: { minutes: lampsDown, trust: 6, facts: { night: 'roofs', nightKeys: 'signe' }, people: { ...statement } },
  alone: { minutes: lampsDown, facts: { night: 'roofs', nightKeys: 'elias' }, people: { ...statement } },
}
const minds = [
  {},
  { read: ['piano', 'fridge'], knows: { selmaAnswered: true, corner: true, letter: true, post: true, chair: true, tablenine: true, whyAVale: true, arvidAlive: true, fortyOne: true, ticketSpent: true }, people: { selma: been('hello', 'table', 'phrase'), vera: been('hello', 'sit'), letters: been('stack', 'middle') } },
  { read: ['piano', 'fridge'], knows: { mother: true, chair: true, answered: true, rang: true, corner: true, arvidAlive: true }, people: { selma: been('hello', 'name'), hut: been('desk', 'porter', 'cake', 'truth', 'corner', 'island') } },
  { read: ['piano'], people: { selma: been('hello', 'porter'), signe: been('hello', 'statement', 'halves', 'eighty'), hut: been('desk', 'brother', 'pear', 'popcorn') } },
  { read: ['bed'], knows: { eaten: ['cider', 'cocoa'], selmaTold: true }, people: { selma: been('hello', 'corner'), signe: been('hello', 'statement', 'metronome'), hut: been('desk', 'brother', 'piano') } },
  { read: ['piano'], knows: { eaten: ['pear'], answered: true }, people: { selma: been('hello', 'answer') } },
  { read: ['fridge', 'bed'], rolls: { bed: { pass: true } }, people: { selma: been('hello', 'table'), signe: been('hello', 'statement', 'halves') } },
]
const mix = (n, m) => night({ ...n, ...m, facts: n.facts, knows: { ...n.knows, ...m.knows }, people: { ...n.people, ...m.people } })
// Every way through it, from one night. Pages are few and it never goes back.
function walk(p, see, path = []) {
  const chat = conversation(ida, p)
  const node = chat.current()
  see(node, p, path)
  assert.ok(node.choices.length, path.join(' > ') + ' runs out of replies')
  node.choices.forEach((c, i) => {
    if (c.leave) return see(null, p, path)
    const copy = structuredClone(p)
    conversation(ida, copy).choose(i)
    assert.ok(!path.includes(c.to) && copy.people.ida.node === c.to, path.join(' > ') + ' > ' + c.to)
    walk(copy, see, [...path, c.to])
  })
}

test('Whoever he has been tonight, there is a way from the rail onto the boat', () => {
  const reached = new Set()
  let ends = 0
  for (const [name, n] of Object.entries(nights))
    for (const m of minds)
      for (const tickets of [true, false])
        for (const bare of [false, true]) {
          const p = mix(n, m)
          if (tickets) give(p, 'tickets')
          if (bare) p.wearing.lapel = null
          walk(p, (node, now, path) => {
            if (!node) {
              ends++
              assert.equal(now.facts.sailed, true, name)
              assert.ok(now.facts.rail && now.facts.called, name + ' ' + path)
              assert.doesNotMatch(sailing(now), /undefined|null|=>/)
              assert.equal(typeof noteOn(ida, now), 'string')
              return
            }
            reached.add(node.key)
            const words = [node.line, node.direction, node.thought?.[1], ...(node.thoughts ?? []).map((t) => t[1]), ...(node.others ?? []).map((o) => o[1])].join(' ')
            assert.doesNotMatch(words, /undefined|null|=>|!|"|'/, name + '/' + node.key + ': ' + words)
            // One true answer to each of the two questions that have one.
            if (['cake', 'pear', 'theirs', 'again', 'popcorn', 'cocoa', 'bun'].includes(node.key)) assert.equal(node.choices.length, 1, name + '/' + node.key)
            if (node.key === 'yours') assert.ok(node.choices.length >= 2)
          })
        }
  assert.ok(ends > 500)
  assert.deepEqual(Object.keys(ida.nodes).filter((key) => !reached.has(key)), [])
})

test('She knocks, thirty yards off, and he is on the same side of it this time', () => {
  const p = mix(nights.step, minds[1])
  give(p, 'tickets')
  assert.ok(onStep(stateOf(p)))
  const heard = go(conversation(ida, p), 'ticket', 'cake', 'knock')
  assert.equal(heard.cue, 'knock')
  assert.equal(heard.thoughts[0][0], 'Duty')
  assert.deepEqual(to(heard), ['alley', 'stay'])

  const went = structuredClone(p)
  go(conversation(ida, went), 'alley', 'front', 'relief', 'returned', 'mamma')
  assert.equal(went.facts.atStep, 'told')
  assert.equal(went.morale, 4)
  assert.ok(canRead(went), 'and so there is somebody to read the book')
  const g = reading(went).find((x) => x.floor === 'G')
  assert.match(g.text, /he came up behind me and said that there was nobody in/)
  assert.equal(g.lit, false, 'the door itself is still shut')
  assert.match(reading(went).map((x) => x.text).join(' '), /Relief appeared 23:41/)

  const sat = structuredClone(p)
  const left = go(conversation(ida, sat), 'stay')
  assert.match(left.line, /I didn’t get up either/)
  assert.equal(sat.morale, 2)
  assert.ok(!canRead(sat), 'she is on the step')
  assert.match(sailing(sat), /sitting on the step/)
})

test('An hour early, whoever has the keys comes out at half past to look at them', () => {
  const waits = (name) => {
    const p = mix(nights[name], minds[0])
    give(p, 'tickets')
    const keys = { early: 'crept', round: 'crept', unsettled: 'mine' }[name]
    const path = ['ticket', 'bun', keys, ...(keys === 'mine' ? ['hatch'] : []), 'mamma', 'round', 'yours', 'keep', 'wait']
    return [p, go(conversation(ida, p), ...path)]
  }
  const [p, node] = waits('round')
  assert.ok(comesRound(stateOf(p)))
  assert.equal(node.cue, 'knock')
  assert.match(node.others[0][1], /on a door that is standing open/)
  assert.match(reading(p).find((x) => x.floor === 'G').text, /I knocked on it at half past, in any case/)
  assert.match(waits('early')[1].line, /fire bucket/)
  const [q, other] = waits('unsettled')
  assert.match(other.others[0][1], /You might have <i>said<\/i>/)
  assert.ok(!canRead(q) && q.facts.theRing === 'hut')
})

test('He may leave the badge with somebody who has had one before', () => {
  const p = mix(nights.signed, minds[0])
  give(p, 'tickets')
  const chat = conversation(ida, p)
  const gate = go(chat, 'ticket', 'bun', 'signed', 'sent', 'mamma', 'round', 'yours', 'door', 'eleven', 'gangway')
  assert.match(gate.line, /Is the porter coming aboard/)
  go(chat, 'badge', 'brother', 'after', 'aboard')
  assert.equal(p.wearing.lapel, null)
  assert.deepEqual([p.facts.badge, p.facts.called, p.facts.rail, p.facts.sailed], ['ida', 'brother', 'door', true])
  assert.equal(p.health, 5, 'the bun was real')
})

test('The floors that come on are the floors he did something about', () => {
  const p = night({ ...signedNight, facts: { ...signedNight.facts, steam: 'struck', pear: 'kept', parcel: 'returned' } })
  assert.deepEqual(settledFloors(p), ['12', '3', 'G', 'B1', 'B7'])
  assert.equal(settled(p), 5)
  const read = reading(p).filter((x) => x.floor)
  assert.deepEqual(read.map((x) => x.floor), lines.map(([stop]) => stop))
  assert.deepEqual(read.filter((x) => x.lit).map((x) => x.floor), settledFloors(p))
  assert.equal(touched(night({ facts: { night: 'roofs' } }), 'G'), false)
})

test('Did he eat? He says what he had, and “No” only when it is true', () => {
  const asked = (extra) => {
    const p = mix(nights.signed, extra)
    give(p, 'tickets')
    const chat = conversation(ida, p)
    return [chat, go(chat, 'ticket')]
  }
  const both = { read: ['piano', 'fridge'], people: { vera: been('hello', 'sit'), hut: been('desk', 'brother', 'cake') } }
  assert.deepEqual(to(asked(both)[1]), ['popcorn', 'again'])
  assert.match(go(asked(both)[0], 'again').line, /^“That was on the telephone,”/)
  assert.match(go(asked(both)[0], 'popcorn').line, /mostly air/)
  const half = { people: { signe: been('hello', 'statement', 'halves'), hut: been('desk', 'brother', 'pear') } }
  assert.deepEqual(to(asked(half)[1]), ['again'])
  assert.deepEqual(to(asked({ people: { toast: been('table', 'ate') } })[1]), ['theirs'])
  assert.deepEqual(to(asked({ knows: { eaten: ['cocoa'] } })[1]), ['cocoa'])
  // The strike cider is not supper.
  assert.deepEqual(to(asked({ knows: { eaten: ['cider'] } })[1]), ['bun'])
  assert.deepEqual(to(go(conversation(hut, night({ read: ['piano'], people: { toast: been('table', 'ate') } })), 'lift', 'brother', 'ida')), ['theirs', 'duty'])
})

test('A night ends once, and the book has what went out at eleven whether he waited or not', () => {
  const door = things.find((t) => t.id === 'sidedoor')
  const open = { knows: {}, people: { sidedoor: { ...been('door', 'off'), flags: { boardsOff: true } } } }
  const bolt = (facts) => conversation(door, night({ ...open, minutes: bell, facts })).current().choices.some((c) => c.to === 'drawn')
  assert.ok(bolt({}))
  for (const over of ['all-correct', 'roofs', 'hour-early', 'side-door']) assert.ok(!bolt({ night: over }), over)

  const gone = night({ minutes: 38, facts: { night: 'hour-early', nightKeys: 'signe', reader: 'signe', strikeReport: 'evidence' } })
  assert.match(reading(gone).find((x) => x.floor === '10').text, /I read one at eleven as well/)
  const roofs = night({ minutes: lampsDown, facts: { night: 'roofs', nightKeys: 'signe', eleven: 'settlement', said: 'carry' } })
  assert.match(reading(roofs).find((x) => x.floor === '10').text, /he went out over the roofs/)
  // Malte Engman's carbon tells him about the post, and does nothing about the parcel.
  assert.equal(touched(night({ knows: { post: true, carbon: true }, facts: { night: 'roofs' } }), '3'), false)
  // She is in from the moment it opens, whether or not he writes it down.
  assert.match(sailing({ ...signedNight, people: { sidedoor: been('door', 'open') } }), /ferry cap|Lindholm|Signe/)
})
