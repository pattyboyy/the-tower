import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, odds, rollCheck, stateOf } from '../src/dialogue.js'
import { carrying, give, has, outfit, strip, wear, wearing } from '../src/items.js'
import { bell, dark, lampsDown, quarter } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'
import { things, scenes } from '../src/things.js'
import { objects } from '../src/story.js'
import { locations } from '../src/locations.js'
import { distance } from '../src/navigation.js'
import { reach } from './reach.js'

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
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key)
function leave(chat) {
  const i = chat.current().choices.findIndex((c) => c.leave)
  assert.ok(i >= 0, chat.current().key + ' cannot be left')
  assert.equal(chat.choose(i), undefined)
}

test('A check names what it is made of: the stat, a voice and every modifier that applies', () => {
  const scene = {
    id: 'bench',
    start: 'a',
    nodes: {
      a: {
        line: '.',
        choices: [
          {
            text: 'Try',
            to: 'won',
            check: {
              id: 'try',
              stat: 'morale',
              difficulty: 11,
              miss: 'lost',
              voice: 'Composure',
              mods: [
                [+2, 'A reason', (s) => s.knows.reason],
                [-1, 'Never applies', () => false],
                [(s) => -s.carrying().length, 'Full hands'],
              ],
            },
          },
        ],
      },
      won: { result: 'try', line: '.', choices: [{ text: 'x', leave: true }] },
      lost: { result: 'try', line: '.', choices: [{ text: 'x', leave: true }] },
    },
  }
  const p = night()
  let choice = conversation(scene, p).current().choices[0]
  assert.deepEqual(choice.parts, [['Composure', 1]])
  assert.deepEqual([choice.total, choice.chance], [4, odds(4, 11, true)])
  p.knows.reason = true
  give(p, ['prybar', 'saucer'])
  choice = conversation(scene, p).current().choices[0]
  assert.deepEqual(choice.parts, [
    ['Composure', 1],
    ['A reason', 2],
    ['Full hands', -2],
  ])
  assert.equal(choice.total, 4)
  const won = conversation(scene, p, high).choose(0)
  assert.equal(won.key, 'won')
  assert.deepEqual(won.result.parts, choice.parts)
})

test('Double six always lands and double one always misses, except where a check says low', () => {
  assert.equal(odds(0, 13, true), 3)
  assert.equal(odds(0, 13), 0)
  assert.equal(odds(20, 3, true), 97)
  assert.equal(odds(20, 3, 'low'), 100)
  assert.equal(odds(0, 18, 'low'), 3)
  assert.equal(rollCheck(0, 18, high, true).pass, true)
  assert.equal(rollCheck(20, 3, low, true).pass, false)
  assert.equal(rollCheck(20, 3, low, 'low').pass, true)
  // Checks written before voices existed keep their plain arithmetic.
  assert.equal(rollCheck(20, 3, low).pass, true)
  assert.equal(rollCheck(0, 18, high).pass, false)
})

test('A white check costs a point when it misses and opens again only when the sum is higher', () => {
  const p = night({ morale: 3 })
  give(p, 'saucer')
  const bengt = who.bengt
  let chat = conversation(bengt, p, low)
  go(chat, 'label', 'which', 'hub', 'chapel', 'said', 'hub')
  const miss = go(chat, 'told')
  assert.equal(miss.key, 'delicious')
  assert.deepEqual([miss.result.pass, miss.result.cost, p.morale], [false, 'morale', 2])
  const shutNow = go(chat, 'hub').choices.find((c) => c.check)
  assert.ok(shutNow.locked)
  // Choosing a shut check does nothing, even after a reload.
  chat = conversation(bengt, JSON.parse(JSON.stringify(p)), () => assert.fail('rolled a shut check'))
  const i = chat.current().choices.findIndex((c) => c.check)
  assert.equal(chat.choose(i).key, 'hub')
  // Getting the lost point back only restores the sum. Something new has to be found.
  p.morale = 3
  assert.ok(conversation(bengt, p).current().choices.find((c) => c.check).locked)
  p.knows.blotter = true
  chat = conversation(bengt, p, high)
  assert.ok(!chat.current().choices.find((c) => c.check).locked)
  assert.equal(go(chat, 'told').key, 'told')
  assert.equal(p.people.bengt.flags.told, true)
})

test('Every person, door and chair has lines, exits and things that exist', () => {
  assert.equal(cast.length, 37)
  assert.deepEqual(scenes.map((s) => s.id).sort(), ['bellbox', 'chair', 'cues', 'gauge', 'grand', 'handle', 'hirephone', 'hut', 'letters', 'lilja', 'newspapers', 'panorama', 'reels', 'report', 'seat', 'sidedoor', 'tank', 'toast'])
  const state = stateOf(night())
  const hours = [night(), night({ minutes: lampsDown }), night({ minutes: bell }), night({ minutes: bell, facts: { night: 'came-down' } })].map((p) => stateOf(p))
  for (const person of [...cast, ...scenes]) {
    assert.ok(person.id && person.name && person.role && person.title && person.nodes[person.start], person.id)
    for (const [key, node] of Object.entries(person.nodes)) {
      for (const c of node.choices) {
        assert.ok(c.text, person.id + '/' + key)
        assert.ok(c.leave || person.nodes[c.to], person.id + '/' + key + ' -> ' + c.to)
        if (c.check) assert.ok(person.nodes[c.check.miss]?.result === c.check.id, person.id + '/' + key)
      }
      // Whatever else is hidden, there is always something to say or a way out.
      for (const s of hours)
        assert.ok(
          node.choices.some((c) => !c.when || c.when(s)),
          person.id + '/' + key + ' can run out of replies',
        )
      // A goodbye is never where the next conversation starts, unless the night is over.
      if (person.id !== 'signe' && node.choices.every((c) => c.leave && !c.to))
        assert.ok(node.after || node.facts?.night, person.id + '/' + key + ' would greet him with a goodbye')
      for (const field of ['line', 'direction', 'thought'])
        if (typeof node[field] === 'function') node[field](state)
    }
  }
})

test('Things stand where he can walk to them, away from people and from each other', () => {
  assert.equal(new Set([...objects, ...things].map((t) => t.id)).size, objects.length + things.length)
  for (const t of things) {
    const room = locations[t.room]
    assert.ok(room, t.id)
    for (const exit of room.exits) assert.deepEqual(room.navigation.route(exit.arrival, t.spot).at(-1), t.spot, t.id)
    assert.ok(t.nodes || (t.intro && t.action && t.result && t.entry && t.voice), t.id)
    for (const person of cast) {
      if (person.room !== t.room) continue
      const { look, height } = person
      const covered = Math.abs(t.mark[0] - look.x) < height * 0.2 && t.mark[1] >= look.y - height && t.mark[1] <= look.y + 4
      assert.ok(!covered, t.id + ' is behind ' + person.name)
      assert.ok(distance(person.spot, t.spot) > 12, t.id + ' shares a stopping point with ' + person.name)
    }
    for (const other of things) {
      if (other === t || other.room !== t.room) continue
      const apart = Math.hypot(t.mark[0] - other.mark[0], (t.mark[1] - other.mark[1]) * 1.3)
      // The worn place on twelve is two things, one before the bell and one at it.
      if (t.when && other.when && apart === 0) continue
      assert.ok(apart > Math.min(t.radius, other.radius), t.id + ' overlaps ' + other.id)
    }
  }
})

test('A thing says why it cannot be done yet, in terms of what he has', () => {
  const p = night()
  const s = () => stateOf(p)
  assert.match(thing.trunk.needs(s()), /tag/)
  give(p, 'luggage-tag')
  assert.equal(thing.trunk.needs(s()), null)
  assert.match(thing.cage.needs(s()), /black water/)
  give(p, 'orchard-boots')
  assert.match(thing.cage.needs(s()), /black water/, 'owning boots is not wearing them')
  wear(p, 'orchard-boots')
  assert.equal(thing.cage.needs(s()), null, 'the ring is still his')
  p.facts.nightKeys = 'signe'
  p.facts.strikeReport = 'unchanged'
  assert.match(thing.cage.needs(s()), /Padlocked/)
  give(p, 'prybar')
  assert.equal(thing.cage.needs(s()), null)
  // The worn place is one thing before the bell and another at it.
  assert.ok(thing.footprints.when(s()) && !thing.report.when(s()))
  p.minutes = bell
  assert.ok(!thing.footprints.when(s()) && thing.report.when(s()))
  p.facts.night = 'all-correct'
  assert.ok(thing.footprints.when(s()) && !thing.report.when(s()) && !thing.seat.when(s()))
})

test('Magnus hands over the slip at a quarter to, and can lend a minute', () => {
  const p = night({ minutes: 10 })
  const chat = conversation(who.magnus, p)
  go(chat, 'desk')
  assert.ok(offers(chat, 'wait') && !offers(chat, 'slip') && !offers(chat, 'saucer'))
  go(chat, 'wait')
  assert.equal(p.minutes, quarter)
  go(chat, 'slip')
  assert.ok(has(p, 'slip') && p.knows.slip)
  assert.deepEqual(chat.current().news, [['kept', 'slip']])
  go(chat, 'square', 'recording')
  assert.equal(p.knows.tape, true)
  go(chat, 'desk', 'night', 'three')
  // The recording cost a minute, and he has just been lent it back.
  assert.deepEqual([p.lent, p.minutes], [1, quarter])
  p.knows.forTheDoor = true
  assert.ok(offers(go(chat, 'desk') && chat, 'saucer'))
})

test('Dag opens the stair to a man who has looked at the wall, and signs out the bar', () => {
  const p = night()
  let chat = conversation(who.dag, p)
  go(chat, 'watch')
  assert.ok(offers(chat, 'rota') && !offers(chat, 'wall') && !offers(chat, 'bar'))
  go(chat, 'glass')
  assert.equal(p.knows.glass, true)
  go(chat, 'watch')
  leave(chat)
  Object.assign(p.knows, thing.wall.learns, { boards: true })
  chat = conversation(who.dag, p)
  assert.equal(go(chat, 'wall', 'stair').key, 'stair')
  assert.deepEqual([p.knows.stair, p.routes], [true, ['guard']])
  go(chat, 'watch', 'bar')
  assert.ok(carrying(p, 'prybar'))
})

test('Bengt takes the saucer back, lends his boots and can be told she came', () => {
  const p = night()
  give(p, 'saucer')
  const chat = conversation(who.bengt, p, high)
  const hello = chat.current()
  assert.match(hello.line, /brought it back/)
  assert.deepEqual(hello.news, [['gone', 'saucer']])
  assert.deepEqual([p.hands, p.knows.orchard], [[], true])
  go(chat, 'bruised')
  assert.ok(has(p, 'orchard-boots') && !wearing(p, 'orchard-boots'))
  go(chat, 'hub', 'label', 'which', 'hub', 'chapel', 'said', 'midnight', 'taken', 'hub', 'told', 'marta', 'hub', 'order', 'relief')
  assert.deepEqual([p.knows.heOpen, p.knows.collar, p.facts.pear], [true, true, 'relief'])
  assert.ok(carrying(p, 'pear'))
  const i = chat.current().choices.findIndex((c) => c.leave)
  chat.choose(i)
  assert.equal(conversation(who.bengt, p).current().key, 'after')
  // A man who arrives without it is asked nothing about it.
  const other = night()
  assert.match(conversation(who.bengt, other).current().line, /You’re early/)
})

test('The others each give up one thing: a key, a card, a plate, four words and a note', () => {
  const p = night()
  let chat = conversation(who.vera, p)
  go(chat, 'sit')
  assert.deepEqual([p.health, p.knows.boothKey], [5, true])
  go(chat, 'keeper', 'asked', 'card')
  assert.ok(p.knows.arvidAlive && has(p, 'time-card'))
  assert.equal(dark(p, '1001'), null)
  chat = conversation(who.mira, p)
  go(chat, 'plate')
  assert.ok(p.knows.ida && has(p, 'plate'))
  chat = conversation(who.ivar, p)
  assert.equal(go(chat, 'sister').line, '“Your sister. She stopped.”')
  chat = conversation(who.olaf, p)
  go(chat, 'cellar', 'fire', 'log')
  assert.equal(p.knows.hollow, true)
  // Selma answers three notes only from a man who has opened the piano.
  chat = conversation(who.selma, p, low)
  go(chat, 'table')
  assert.ok(!offers(chat, 'phrase') && !offers(chat, 'round'))
  const cold = go(chat, 'name')
  assert.equal(cold.key, 'porter')
  p.read.push('piano')
  p.morale = 3
  chat = conversation(who.selma, p)
  go(chat, 'tape', 'table', 'phrase')
  assert.deepEqual([p.knows.selmaAnswered, p.morale], [true, 4])
})

test('Lennart keeps the count, says what was chalked up, and lends the key to the chapel', () => {
  const p = night({ minutes: quarter })
  const chapel = () => reach(p, 'apartment', false).has('chapel')
  assert.ok(reach(p, 'apartment', false).has('bowling'), 'the lanes are lit from a quarter to')
  assert.ok(!chapel(), 'the chapel is chained')
  const chat = conversation(who.lennart, p)
  go(chat, 'lane')
  assert.ok(!offers(chat, 'chained'), 'he has to be asked about the chapel first')
  go(chat, 'terms')
  assert.equal(p.knows.strikeOpen, true)
  go(chat, 'lane', 'chapel')
  assert.equal(p.knows.heOpen, true)
  // The house does not get the key. The man does.
  go(chat, 'lane', 'chained', 'refused')
  assert.ok(!has(p, 'committee-key'))
  go(chat, 'key')
  assert.deepEqual(chat.current().news, [['kept', 'committee-key']])
  assert.ok(chapel())
  assert.ok(!offers(go(chat, 'lane') && chat, 'chained'))
  assert.match(conversation(who.lennart, p).current().line, /Bring it back/)
})

test('His father’s letters: the last one stays shut until he knows what it answers', () => {
  const p = night({ minutes: quarter, facts: { strikeReport: 'evidence' } })
  assert.ok(reach(p, 'apartment', false).has('archive'))
  let chat = conversation(who.letters, p)
  assert.ok(!offers(chat, 'middle') && !offers(chat, 'last') && !offers(chat, 'notyet'))
  go(chat, 'first', 'stack', 'middle', 'stack')
  assert.equal(go(chat, 'notyet').thought[0], 'Memory')
  assert.ok(!p.knows.corner)
  // What was said in the chapel weighs on the Door until he knows where it was said from.
  const part = (label) => {
    const q = night({ minutes: bell, facts: { strikeReport: 'evidence' } })
    Object.assign(q.knows, p.knows)
    give(q, 'prybar')
    const door = conversation(who.sidedoor, q)
    go(door, 'prised', 'door')
    return door.current().choices.find((c) => c.check).parts.find(([name]) => name.includes(label))
  }
  assert.equal(part('He’ll open'), undefined)
  p.knows.heOpen = true
  assert.deepEqual(part('He’ll open'), ['“He’ll open.”', -1])
  chat = conversation(who.letters, p)
  assert.ok(offers(chat, 'last') && !offers(chat, 'notyet'))
  const last = go(chat, 'last')
  assert.match(last.line, /your shoes in the light/)
  assert.deepEqual([p.knows.corner, p.knows.letter, p.morale, p.minutes], [true, true, 2, quarter + 5])
  assert.deepEqual(part('He’ll open'), ['“He’ll open.” He was at the corner', 2])
  go(chat, 'stack')
  assert.ok(offers(chat, 'again') && !offers(chat, 'last'))
  // His mother will only speak of it to a man who already has it.
  p.morale = 2
  chat = conversation(who.selma, p)
  go(chat, 'table', 'corner')
  assert.deepEqual([p.knows.selmaTold, p.morale], [true, 3])
  assert.match(chat.current().line, /what he was like/)
  assert.ok(!offers(conversation(who.selma, night()), 'corner'))
})

test('The chair on twelve can be walked round, and the voice is a tape', () => {
  const p = night({ morale: 3 })
  let chat = conversation(who.chair, p, low)
  assert.deepEqual(chat.current().choices.find((c) => c.check).parts, [['Composure', 1]])
  assert.equal(go(chat, 'empty').key, 'cannot')
  assert.deepEqual([p.morale, p.knows.chair], [2, undefined])
  Object.assign(p.knows, { wall: true, tape: true })
  chat = conversation(who.chair, p, high)
  const again = chat.current().choices.find((c) => c.check)
  assert.ok(!again.locked)
  assert.deepEqual(again.parts.map(([, n]) => n), [1, 1, 1])
  go(chat, 'empty', 'voice', 'no')
  assert.deepEqual([p.knows.chair, p.knows.tape, p.morale], [true, true, 3])
})

test('The side door: boards, hands, the bolt, and three ways for the night to end there', () => {
  // With bare hands the boards are a Health check that can be failed.
  let p = night()
  let chat = conversation(who.sidedoor, p, low)
  assert.equal(p.knows.boards, true)
  assert.equal(go(chat, 'off').key, 'stuck')
  assert.equal(p.health, 3)
  assert.ok(!offers(go(chat, 'door') && chat, 'drawn'), 'no bolt while the boards are on')
  // The bar does it without a roll. Then the full hand counts against him.
  give(p, ['prybar', 'saucer'])
  chat = conversation(who.sidedoor, p, () => 0.5)
  go(chat, 'prised', 'door')
  let bolt = chat.current().choices.find((c) => c.check)
  assert.deepEqual(bolt.parts.at(-1), ['Your hands are full', -2])
  go(chat, 'hands', 'door')
  assert.deepEqual([p.hands, p.desk], [[], ['prybar', 'saucer']])
  bolt = chat.current().choices.find((c) => c.check)
  assert.ok(!bolt.parts.some(([label]) => label === 'Your hands are full'))
  assert.ok(bolt.total < 10 && bolt.chance <= 3, 'a man with nothing but a badge cannot draw it')
  // A miss tells him what his hand is missing, and the door shuts until he finds some of it.
  const held = go(chat, 'drawn')
  assert.equal(held.key, 'held')
  assert.match(held.line, /a report that says she came; the far side of a chair on twelve/)
  assert.ok(!offers(chat, 'sat'), 'he can only sit down at the bell')
  assert.ok(go(chat, 'door').choices.find((c) => c.check).locked)
  go(chat, 'fetch')
  assert.deepEqual(p.hands, ['prybar', 'saucer'])
  // At the bell, a failed door is the ending where he at least came down.
  p.minutes = bell
  chat = conversation(who.sidedoor, p)
  assert.match(chat.current().line, /Twenty to midnight/)
  go(chat, 'sat')
  assert.equal(p.facts.night, 'came-down')

  // A man who has done the night's work can draw it. Before half past, she is still on the quay.
  for (const [minutes, ending, last] of [
    [40, 'hour-early', 'early'],
    [lampsDown, 'side-door', 'empty'],
    [bell, 'side-door', 'empty'],
  ]) {
    p = night({ morale: 5, minutes, facts: { strikeReport: 'evidence' } })
    Object.assign(p.knows, { chair: true, ida: true, selmaAnswered: true, heOpen: true })
    give(p, 'prybar')
    chat = conversation(who.sidedoor, p, high)
    go(chat, 'prised', 'door', 'hands', 'door')
    const sum = chat.current().choices.find((c) => c.check)
    assert.deepEqual(
      sum.parts.map(([label]) => label),
      ['Duty', 'The report is cleared', 'Eleven years of answering bells', 'You walked round the chair', '“He’ll open.”', 'The way to the boat is drawn in red', 'Your mother answered'],
    )
    assert.equal(sum.total, 5 - 1 + 2 - 1 + 1 - 1 + 1 + 1)
    go(chat, 'drawn', last)
    assert.equal(p.facts.night, ending)
  }
})

test('At the bell he can go up and report, as he always has', () => {
  const p = night({ minutes: bell })
  const chat = conversation(who.report, p)
  assert.match(chat.current().line, /bell stops/)
  go(chat, 'correct')
  assert.equal(p.facts.night, 'all-correct')
  // Sitting in his chair is how the hour gets there.
  const q = night()
  const seat = conversation(who.seat, q)
  go(seat, 'lamps')
  assert.equal(q.minutes, lampsDown)
  leave(seat)
  const later = conversation(who.seat, q)
  assert.ok(!offers(later, 'lamps'))
  go(later, 'rung')
  assert.equal(q.minutes, bell)
})

test('The first part of the night can be played from 4B to an open side door', () => {
  const p = night({ minutes: 0, facts: { strikeReport: 'evidence', nightKeys: 'signe' } })
  const inReach = (room) => assert.ok(reach(p, 'apartment', false).has(room), room + ' cannot be reached yet')
  const look = (id) => {
    const t = thing[id] ?? objects.find((o) => o.id === id)
    inReach(t.room ?? 'apartment')
    assert.equal(t.needs?.(stateOf(p)) ?? null, null, id)
    p.read.push(id)
    p.minutes += t.minutes ?? 3
    Object.assign(p.knows, t.learns)
    give(p, t.give)
  }
  const talk = (id, random, ...path) => {
    inReach(who[id].room)
    const chat = conversation(who[id], p, random)
    go(chat, ...path)
    return chat
  }
  for (const o of objects) look(o.id)
  assert.ok(has(p, 'luggage-tag') && has(p, 'tickets'))
  // The lobby desk.
  for (const id of ['pigeonholes', 'saucer', 'blotter']) look(id)
  talk('magnus', high, 'desk', 'slip', 'square', 'recording')
  talk('sidedoor', high)
  // Security, and the stair behind the locker.
  look('wall')
  talk('dag', high, 'watch', 'wall', 'stair', 'watch', 'glass', 'watch', 'bar')
  assert.deepEqual(p.hands, ['saucer', 'prybar'])
  look('footprints')
  talk('chair', high, 'empty', 'voice')
  // The orchard, with the saucer.
  talk('bengt', high, 'bruised', 'hub', 'label', 'which', 'hub', 'chapel', 'midnight', 'taken', 'hub')
  assert.deepEqual(p.hands, ['prybar'])
  // The cage on B1 wants boots, and the ring or a bar.
  assert.match(thing.cage.needs(stateOf(p)), /black water/)
  wear(p, 'orchard-boots')
  assert.ok(dark(p, '54'))
  look('cage')
  assert.equal(dark(p, '54'), null, 'his father left him a skate ticket in the coat')
  // The lanes, the chained chapel, and the letters nobody could deliver.
  talk('lennart', high, 'lane', 'chapel', 'lane', 'chained', 'key')
  look('blackboard')
  talk('letters', high, 'first', 'stack', 'middle', 'stack', 'last')
  assert.ok(p.knows.corner && p.knows.letter)
  // Left Luggage, by ferry ticket.
  look('trunk')
  assert.ok(has(p, 'lease') && has(p, 'dinner-jacket') && has(p, 'collector-key'))
  talk('newspapers', high, 'counted')
  assert.ok(p.knows.papers)
  talk('mira', high, 'plate')
  talk('selma', high, 'table', 'phrase', 'table', 'corner')
  talk('vera', high, 'sit', 'keeper', 'asked', 'card')
  assert.ok(p.minutes < lampsDown, 'all of this fits before half past: ' + p.minutes)
  // He waits for the bell at his desk, and goes to the door.
  talk('seat', high, 'rung')
  assert.equal(p.minutes, bell)
  assert.ok(dark(p, 'B7') && !dark(p, '12') && !dark(p, 'G'))
  const door = talk('sidedoor', high, 'prised', 'door', 'hands', 'door')
  // In the coat and the badge it is less than even. Without them it is likely, and not certain.
  // Bengt’s excuse was worth a point of comfort, and the last letter has since taken it off his mind.
  assert.ok(p.thoughts['never-asked'].gone)
  assert.equal(door.current().choices.find((c) => c.check).chance, 42)
  wear(p, 'shirtsleeves')
  strip(p, 'lapel')
  const bolt = door.current().choices.find((c) => c.check)
  assert.ok(bolt.chance >= 50 && bolt.chance < 100, 'the Door is likely and uncertain: ' + bolt.chance + '%')
  go(door, 'drawn', 'empty')
  assert.equal(p.facts.night, 'side-door')
  assert.equal(dark(p, '1440'), null, 'afterwards the building is his to walk')
})

test('Signe’s letter to the union: she hands it over, Lennart minutes it, and the barrel waits on the motion', () => {
  const p = night({
    minutes: quarter,
    facts: { strikeReport: 'evidence', nightKeys: 'signe' },
    people: { signe: { visited: ['record'], rolls: {}, flags: {}, entry: 'record', node: 'record' } },
    // A man who counts things. The passive lines below are Arithmetic's.
    voices: { Arithmetic: 1 },
  })
  // She says nothing about the corner to a man she has no reason to trust.
  assert.equal(conversation(who.signe, p).current().key, 'printed')
  assert.ok(!offers(conversation(who.signe, p), 'alley'))
  p.knows.blotter = true
  // It is for the Boiler Room, where nobody could hear.
  assert.ok(!offers(conversation(who.signe, p), 'alley'))
  const boiler = { ...who.signe, room: 'boiler' }
  let chat = conversation(boiler, p, high)
  go(chat, 'alley')
  assert.equal(p.knows.manAtCorner, true)
  go(chat, 'corner')
  assert.ok(!offers(chat, 'father') && !offers(chat, 'heard'))
  go(chat, 'returned')
  assert.deepEqual(chat.current().news, [['kept', 'union-letter']])
  assert.match(chat.current().thought[1], /keeping a count/)
  // The coat on his back is the answer, if he can bring himself to see it.
  const blind = structuredClone(p)
  assert.equal(go(conversation(who.signe, blind, low), 'collar').key, 'blank')
  assert.ok(!blind.knows.corner)
  go(chat, 'corner', 'collar')
  assert.equal(p.knows.corner, true)
  const excuse = structuredClone(p)
  go(conversation(who.signe, excuse), 'father', 'defence')
  assert.equal(excuse.trust, -1)
  go(chat, 'father', 'straight')
  assert.equal(p.trust, 1)
  assert.equal(conversation(who.signe, p).current().key, 'corner', 'she is still standing where he left her')

  // The union is one man, and nobody ever asked him to sign for its post.
  chat = conversation(who.lennart, p)
  go(chat, 'lane', 'post')
  assert.ok(!has(p, 'union-letter'))
  go(chat, 'read')
  assert.equal(p.knows.unionHeard, true)
  go(chat, 'mine')
  assert.ok(has(p, 'committee-button'))
  assert.ok(wearing(p, 'badge'), 'he is handed the button; pinning it on is his to do')
  const morale = p.morale
  const won = structuredClone(p)
  go(chat, 'motion', 'tabled')
  assert.equal(p.knows.motionTabled, true)
  assert.match(go(chat, 'lane').line, /open yet/)
  assert.ok(!offers(chat, 'carried') && !offers(chat, 'post'))
  // He knows who the man in her letter was, and Lennart stood next to that man at midnight.
  assert.match(go(chat, 'arvid').line, /Half of that was his/)
  assert.equal(p.knows.lennartKnows, true)
  go(chat, 'lane')
  const olaf = conversation(who.olaf, p)
  go(olaf, 'cellar')
  assert.ok(offers(olaf, 'held') && !offers(olaf, 'won'))
  // Once he has been through the door the motion can be put again.
  p.facts.night = 'side-door'
  go(conversation(who.lennart, p), 'carried')
  assert.equal(p.knows.strikeWon, true)

  // Seconded on the spot: the strike is won, and the barrel is broached.
  go(conversation(who.lennart, won), 'motion', 'carried')
  assert.equal(won.morale, morale + 1)
  assert.equal(conversation(who.lennart, won).current().line, '“Member.”')
  const cellar = conversation(who.olaf, won)
  go(cellar, 'cellar', 'won')
  assert.equal(won.facts.barrel, 'broached')
  go(cellar, 'poured')
  assert.deepEqual(cellar.current().news, [['held', 'cider']])
  assert.ok(carrying(won, 'cider'))
  go(cellar, 'cellar')
  assert.ok(!offers(cellar, 'won') && !offers(cellar, 'held'))
  // And she is told.
  chat = conversation(who.signe, won)
  assert.ok(offers(chat, 'heard'))
  assert.doesNotMatch(go(chat, 'heard').line, /pinned/)
  wear(won, 'committee-button')
  assert.match(conversation(who.ivar, won).current().line, /Brother/)
  assert.match(go(conversation(who.magnus, won), 'desk').line, /not Mr Vale/)
})
