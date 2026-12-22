import test from 'node:test'
import assert from 'node:assert/strict'
import {
  carrying,
  eat,
  give,
  has,
  items,
  level,
  outfit,
  pickUp,
  proofs,
  setDown,
  shift,
  strip,
  take,
  trust,
  wear,
  wearing,
} from '../src/items.js'
import { objects, checks } from '../src/story.js'
import { things } from '../src/things.js'
import { cast } from '../src/npcs/index.js'

const fresh = (extra) => outfit({ health: 4, morale: 3, minutes: 0, read: [], rolls: {}, facts: {}, people: {}, ...extra })
const list = (x) => (x == null ? [] : [x].flat())

test('He starts the night in the coat, the badge and the shoes, with empty hands', () => {
  const p = fresh()
  assert.deepEqual(p.wearing, { coat: 'greatcoat', lapel: 'badge', feet: 'shoes' })
  assert.deepEqual([p.hands, p.kept, p.desk], [[], [], []])
  assert.ok(wearing(p, 'badge') && has(p, 'greatcoat') && !has(p, 'prybar'))
  // A save written before there were pockets gets them without losing anything.
  const old = { read: ['bed'], morale: 2 }
  outfit(old)
  assert.equal(old.morale, 2)
  assert.deepEqual(old.hands, [])
})

test('Two hands. A third thing goes to the desk, and nothing is handed over twice', () => {
  const p = fresh()
  assert.deepEqual(give(p, ['prybar', 'saucer']), [
    ['prybar', 'held'],
    ['saucer', 'held'],
  ])
  assert.deepEqual(give(p, 'pear'), [['pear', 'desk']])
  assert.deepEqual(give(p, ['pear', 'prybar']), [])
  assert.deepEqual(carrying(p), ['prybar', 'saucer'])
  assert.ok(!pickUp(p, 'pear'), 'both hands are full')
  assert.deepEqual(take(p, 'saucer'), ['saucer'])
  assert.ok(pickUp(p, 'pear'))
  assert.deepEqual([p.hands, p.desk], [['prybar', 'pear'], []])
  setDown(p)
  assert.deepEqual([p.hands, p.desk], [[], ['prybar', 'pear']])
  assert.deepEqual(give(p, ['tickets', 'lease', 'veil']).map(([, where]) => where), ['kept', 'kept', 'worn'])
  assert.throws(() => give(p, 'umbrella'), /Unknown item/)
})

test('Clothes move the voices, and a bare lapel costs him his post', () => {
  const p = fresh()
  assert.equal(shift(p, 'Duty'), 1)
  assert.equal(shift(p, 'Composure'), 1)
  assert.equal(shift(p, 'Instinct'), -1)
  assert.ok(!wear(p, 'dinner-jacket'), 'he does not own it yet')
  give(p, ['dinner-jacket', 'bent-badge', 'service-watch'])
  assert.ok(wear(p, 'dinner-jacket') && wear(p, 'bent-badge') && wear(p, 'service-watch'))
  assert.deepEqual(
    ['Duty', 'Appetite', 'Memory', 'Composure', 'Arithmetic', 'Instinct'].map((v) => shift(p, v)),
    [-1, 1, 1, -1, 1, 0],
  )
  assert.ok(strip(p, 'lapel') && strip(p, 'wrist'))
  assert.equal(shift(p, 'Duty'), -2)
  assert.ok(!strip(p, 'coat') && !strip(p, 'feet'), 'a coat and shoes are changed, never taken off')
  assert.ok(!wear(p, 'prybar'))
  // Losing what he has on puts the issued thing back.
  take(p, 'dinner-jacket')
  assert.equal(p.wearing.coat, 'greatcoat')
})

test('A voice is worth nought to three: one from 4B or the hallway, the rest from what he wears', () => {
  const p = fresh()
  assert.equal(level(p, 'Composure'), 1, 'the greatcoat alone')
  assert.equal(level(p, 'Instinct'), 0, 'never below nought')
  assert.equal(level(p, 'Memory'), 0)
  p.read.push('shelf', 'piano', 'bath', 'tv')
  assert.equal(level(p, 'Memory'), 1, 'two objects for one voice are still one point')
  assert.equal(level(p, 'Composure'), 2)
  assert.equal(level(p, 'Instinct'), 0)
  p.people.signe = { visited: ['hello', 'statement'], rolls: {}, flags: {} }
  assert.equal(level(p, 'Duty'), 2)
  give(p, 'bent-badge')
  wear(p, 'bent-badge')
  assert.deepEqual([level(p, 'Memory'), level(p, 'Duty'), level(p, 'Composure')], [2, 1, 1])
  p.voices = { Memory: 5 }
  assert.equal(level(p, 'Memory'), 3)
})

test('A pear is eaten out of the hand, once', () => {
  const p = fresh({ health: 2 })
  assert.ok(!eat(p, 'pear'))
  give(p, ['pear', 'prybar'])
  assert.ok(!eat(p, 'prybar'))
  assert.ok(eat(p, 'pear'))
  assert.deepEqual([p.health, p.hands], [3, ['prybar']])
  assert.ok(!eat(p, 'pear'))
})

test('Signe’s trust starts from the hallway and rises with the first three proofs', () => {
  const p = fresh()
  assert.equal(trust(p), 0)
  for (const [report, start] of [
    ['witnesses', 3],
    ['evidence', 2],
    ['partial', 1],
    ['unchanged', -1],
    ['fabricated', -2],
  ])
    assert.equal(trust(fresh({ facts: { strikeReport: report } })), start)
  p.facts.strikeReport = 'unchanged'
  for (const [i, id] of proofs.slice(0, 5).entries()) {
    p.knows[id] = true
    assert.equal(trust(p), -1 + Math.min(3, i + 1))
  }
})

test('Everything the game hands out is in the table, and has somewhere to go', () => {
  const handed = new Set()
  const collect = (source) => {
    for (const id of [...list(source?.give), ...list(source?.take), ...list(source?.wear)]) {
      assert.ok(items[id], 'unknown item ' + id)
      handed.add(id)
    }
  }
  for (const obj of [...objects, ...things]) {
    collect(obj)
    collect(obj.check ?? checks[obj.id])
    for (const node of Object.values(obj.nodes ?? {})) collect(node)
  }
  for (const person of cast) for (const node of Object.values(person.nodes)) collect(node)
  for (const [id, item] of Object.entries(items)) {
    assert.ok(['worn', 'held', 'kept'].includes(item.kind) && item.name && item.text, id)
    if (item.kind === 'worn') assert.ok(['coat', 'lapel', 'wrist', 'feet', 'head'].includes(item.place), id)
  }
  // The first part of the night hands out at least these.
  for (const id of ['luggage-tag', 'tickets', 'bent-badge', 'collector-key', 'saucer', 'slip', 'prybar', 'orchard-boots', 'pear', 'time-card', 'plate', 'dinner-jacket', 'service-watch', 'lease'])
    assert.ok(handed.has(id), id)
})
