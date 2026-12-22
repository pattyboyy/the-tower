import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation, stateOf } from '../src/dialogue.js'
import { give, outfit } from '../src/items.js'
import { lampsDown, lift, situation } from '../src/locks.js'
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
const offers = (chat, key) => chat.current().choices.some((c) => c.to === key && !c.locked)
const names = (p) => review(p).map(headline)
const take = (p, id) => {
  p.read.push(id)
  Object.assign(p.knows, thing[id].learns)
  give(p, thing[id].give)
}
const bolt = Object.values(thing.sidedoor.nodes)
  .flatMap((node) => node.choices)
  .find((c) => c.check?.id === 'bolt').check

test('The Crosswind Line opens to a ticket, and its three are where the paintings put them', () => {
  const p = night()
  assert.match(lift[87](situation(p)), /Admission by ticket/)
  give(p, 'tickets')
  assert.equal(lift[87](situation(p)), null)
  assert.deepEqual(
    [who.malte.room, who.sylvia.room, who.ines.room, thing.greenlamp.room, thing.handle.room],
    ['rotunda', 'rotunda', 'platform', 'platform', 'gondola'],
  )
})

test('Malte reads the carbon aloud: the second way to the post', () => {
  const p = night()
  give(p, 'tickets')
  // Before the post, Sylvia's request is one he has nothing to say to.
  assert.equal(conversation(who.sylvia, p).current().thought[0], 'Duty')
  const malte = conversation(who.malte, p)
  assert.match(go(malte, 'where').line, /doesn’t travel without something to report/)
  const carbon = go(malte, 'hub', 'carbon')
  assert.match(carbon.line, /who shall report to no one/)
  assert.equal(p.knows.post, true)
  assert.equal(carbon.thought[0], 'Instinct')
  assert.ok(!offers(malte, 'second') && !go(malte, 'hub').choices.some((c) => c.to === 'second'))
  // The suite upstairs gives him two more things to answer.
  p.knows.breakfast = true
  p.knows.mirror = true
  assert.match(go(malte, 'second').line, /only thing I order/)
  assert.match(go(malte, 'hub', 'listen').thought[1], /worn shiny/)
  // Somebody who already had Karin's parcel hears the same sentence twice.
  const q = night({ people: { karin: { visited: ['opened'], node: 'opened', rolls: {}, flags: {} } } })
  assert.equal(go(conversation(who.malte, q), 'carbon').thought[0], 'Arithmetic')
})

test('Sylvia clips the ferry tickets once, and a clipped ticket cannot be refunded', () => {
  const p = night()
  give(p, 'tickets')
  assert.equal(bolt.mods.find(([, label]) => /refunded/.test(label))[2](stateOf(p)), undefined)
  const sylvia = conversation(who.sylvia, p)
  assert.match(go(sylvia, 'clip').line, /A clean hole in each/)
  assert.equal(p.knows.ticketSpent, true)
  assert.equal(bolt.mods.find(([, label]) => /refunded/.test(label))[2](stateOf(p)), true)
  go(sylvia, 'hub')
  assert.ok(!offers(sylvia, 'clip'))
  assert.ok(!offers(sylvia, 'order'), 'no book without the post')
})

test('Order 87: a running order, a bulb in the green lamp, and the car goes over the roofs at half past', () => {
  const p = night({ knows: { post: true }, minutes: 60 })
  give(p, 'tickets')
  const sylvia = conversation(who.sylvia, p)
  assert.equal(sylvia.current().thought[0], 'Instinct')
  go(sylvia, 'terms')
  assert.ok(names(p).includes('New task: Hold the last car for the company’s traveller.'))
  assert.match(go(sylvia, 'hub', 'order').direction, /Hold the last car/)
  assert.match(go(sylvia, 'running').line, /aboard by half/)
  assert.equal(p.facts.car, 'running')
  assert.equal(p.leanings.key, 1)
  assert.ok(names(p).includes('Task complete: Hold the last car for the company’s traveller.'))
  assert.match(go(conversation(who.malte, p), 'carbon', 'hub', 'quay').line, /travel without a report/)
  // Without green on Platform Nine the boat will not wait for the car.
  const car = conversation(thing.handle, p)
  assert.ok(!offers(car, 'roofs'))
  assert.match(go(car, 'unheld').line, /Is there green on Platform Nine/)
  assert.match(thing.greenlamp.needs(stateOf(p)), /bayonet socket/)
  take(p, 'chandelier')
  assert.equal(thing.greenlamp.needs(stateOf(p)), null)
  take(p, 'greenlamp')
  const ines = conversation(who.ines, p)
  assert.match(go(ines, 'guard', 'hub', 'green').line, /passenger in transit/)
  const roofs = go(conversation(thing.handle, p), 'roofs')
  assert.equal(p.facts.night, 'roofs')
  assert.equal(p.minutes, lampsDown)
  assert.match(roofs.line, /out of the building for the first time in eleven years/)
  const news = names(p)
  assert.ok(news.includes('Task complete: The last ferry'), 'he makes the boat')
  assert.ok(news.includes('Task over: Side door to remain shut'), 'without the side door')
  // Half past and not after.
  const late = night({ knows: { post: true, greenLamp: true }, minutes: lampsDown, facts: { car: 'running' } })
  const handle = conversation(thing.handle, late).current()
  assert.ok(!handle.choices.some((c) => c.to === 'roofs' || c.to === 'unheld'))
  assert.match(handle.line, /Half past has gone/)
})

test('Kept or struck, the car stays in the building', () => {
  for (const [to, line] of [
    ['kept', /Same words tomorrow/],
    ['struck', /a car in a shed/],
  ]) {
    const p = night({ knows: { post: true, greenLamp: true }, minutes: 60 })
    assert.match(go(conversation(who.sylvia, p), 'terms', 'hub', 'order', to).line, line)
    assert.equal(p.facts.car, to)
    assert.ok(!conversation(who.sylvia, p).current().choices.some((c) => c.to === 'order'))
    assert.ok(!offers(conversation(thing.handle, p), 'roofs'))
    assert.ok(!go(conversation(who.malte, p), 'where', 'hub').choices.some((c) => c.to === 'quay'))
  }
})

test('Ines strikes the mark off Signe’s sheet against an amended report', () => {
  const p = night()
  const ines = conversation(who.ines, p)
  const signe = go(ines, 'signe')
  assert.match(signe.line, /I entered the mark on her sheet/)
  assert.equal(signe.thought[0], 'Duty')
  assert.ok(names(p).includes('New task: One mark'))
  go(ines, 'hub')
  assert.ok(!offers(ines, 'clear'))
  p.facts.strikeReport = 'witnesses'
  const morale = p.morale
  assert.match(go(conversation(who.ines, p), 'clear').line, /Witnessed/)
  assert.equal(p.knows.markStruck, true)
  assert.equal(p.morale, morale + 1)
  assert.ok(names(p).includes('Task complete: One mark'))
  assert.equal(conversation(who.ines, p).current().line, '“Vale.”')
  // A report corroborated the other way counts the same.
  const q = night({ knows: { corroborated: true } })
  assert.equal(go(conversation(who.ines, q), 'signe').thought[0], 'Composure')
})
