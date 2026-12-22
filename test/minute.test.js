import test from 'node:test'
import assert from 'node:assert/strict'
import { conversation } from '../src/dialogue.js'
import { about, give, has, outfit } from '../src/items.js'
import { bell, claim, dark, shut, spare, spend } from '../src/locks.js'
import { cast } from '../src/npcs/index.js'

const night = (extra) =>
  outfit({ health: 4, morale: 3, minutes: 40, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const who = Object.fromEntries(cast.map((person) => [person.id, person]))
function go(chat, ...path) {
  for (const key of path) {
    const i = chat.current().choices.findIndex((c) => c.to === key && !c.leave)
    assert.ok(i >= 0, chat.current().key + ' has no way to ' + key)
    chat.choose(i)
  }
}
// The breakfast cupboard, from the Collector's flat up to Lilja's kitchen.
const cupboard = { link: { id: 'breakfast' }, to: 'minute' }

test('“Give me a minute” is a claim at the bell, on his own slip', () => {
  const p = night()
  give(p, 'blank-slip')
  give(p, 'lease')
  assert.equal(spare(p), null, 'before the bell there is nothing to stall')
  p.minutes = bell
  assert.equal(spare(p), 'slip')
  assert.match(dark(p, '4'), /Twenty to midnight/)
  assert.match(shut(p, cupboard, 'collector'), /back ways/)
  assert.equal(claim(p), 'slip')
  assert.ok(!has(p, 'blank-slip'), 'the slip is spent on it')
  // The bell is held mid-stroke: every button and back way answers as it would.
  assert.equal(dark(p, '4'), null)
  assert.equal(dark(p, '12'), null)
  assert.equal(shut(p, cupboard, 'collector'), null)
  assert.equal(spare(p), null, 'one at a time')
  // Nothing ends it but a conversation.
  assert.equal(spend(p), false)
  p.facts.heldWith = 'marta'
  assert.equal(spend(p), true)
  assert.equal(p.facts.held, 'spent')
  assert.match(dark(p, '4'), /Twenty to midnight/)
})

test('Tom Rask winds Arvid’s watch, and it holds the company’s minute', () => {
  const p = night()
  give(p, 'service-watch')
  assert.match(about(p, 'service-watch'), /never been wound/)
  const tom = conversation(who.tom, p)
  go(tom, 'bureau', 'hub', 'winding')
  assert.match(tom.current().line, /Ask for it once/)
  assert.equal(p.knows.watchWound, true)
  assert.match(about(p, 'service-watch'), /holds the company’s minute/)
  p.minutes = bell
  // The slip goes first, the watch after it.
  give(p, 'blank-slip')
  assert.equal(claim(p), 'slip')
  p.facts.heldWith = 'tom'
  spend(p)
  p.facts.held = 'rung'
  assert.equal(spare(p), 'watch')
  assert.equal(claim(p), 'watch')
  assert.match(about(p, 'service-watch'), /spent/)
  p.facts.heldWith = 'signe'
  spend(p)
  assert.equal(spare(p), null)
})

test('No minute to claim once the night is over', () => {
  const p = night({ minutes: bell, facts: { night: 'came-down' } })
  give(p, 'blank-slip')
  assert.equal(spare(p), null)
  assert.equal(claim(p), null)
})
