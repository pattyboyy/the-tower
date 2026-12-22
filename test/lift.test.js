import test from 'node:test'
import assert from 'node:assert/strict'
import { outfit } from '../src/items.js'
import { bellPage, signeAt } from '../src/lift.js'

const night = (extra = {}) =>
  outfit({ health: 4, morale: 3, minutes: 82, read: [], rolls: {}, facts: {}, people: {}, routes: [], ...extra })
const said = (page, who) => page.passages.filter((p) => p.who === who).map((p) => p.text)
const voices = (page) => page.passages.filter((p) => p.kind === 'voice').map((p) => p.who)

test('At 23:38 the lift comes for him, and Signe is in it, on the step or by the sofa', () => {
  assert.equal(signeAt(night({ facts: { nightKeys: 'signe' } })), 'lift')
  assert.equal(signeAt(night({ facts: { nightKeys: 'signe', signeOutside: true } })), 'step')
  assert.equal(signeAt(night({ facts: { nightKeys: 'elias' } })), 'lobby')
  assert.equal(signeAt(night()), 'hall', 'until the hallway is settled she is still in it')
  const held = bellPage(night({ facts: { nightKeys: 'signe' } }))
  assert.match(said(held, 'Signe Lindholm')[0], /That’ll be yours/)
  assert.match(held.passages[0].text, /arrives without having been called/)
  const round = bellPage(night({ facts: { nightKeys: 'signe', signeOutside: true } }))
  assert.equal(said(round, 'Signe Lindholm').length, 0)
  assert.ok(said(round, 'The lift').some((t) => /went round at half past/.test(t)))
  assert.ok(said(round, 'The lift').some((t) => /<b>G<\/b>, because somebody is knocking/.test(t)))
  const kept = bellPage(night({ facts: { nightKeys: 'elias' } }))
  assert.ok(said(kept, 'The lift').some((t) => /beside a sofa/.test(t)))
  assert.ok(said(bellPage(night()), 'The lift').some((t) => /still on the fourth floor/.test(t)))
  assert.ok(said(kept, 'The lift').some((t) => /because it is your desk/.test(t)))
})

test('Six voices on one page, quietest first, and Duty last', () => {
  const page = bellPage(night({ facts: { nightKeys: 'signe' } }))
  assert.deepEqual(voices(page), ['Arithmetic', 'Appetite', 'Composure', 'Memory', 'Instinct', 'Duty'])
  assert.deepEqual(said(page, 'Duty'), ['Twelve.'])
  assert.deepEqual(said(page, 'Instinct'), ['Down.'])
  const turned = bellPage(night({ thoughts: { 'return-by-hand': { worn: true } } }))
  assert.deepEqual(said(turned, 'Duty'), ['A porter opens to the relief. That is the job.'])
})

test('Appetite knows what he did about the pear', () => {
  assert.match(said(bellPage(night()), 'Appetite')[0], /a pear on twelve/)
  assert.match(said(bellPage(night({ facts: { pear: 'kept' } })), 'Appetite')[0], /a pear on twelve/)
  assert.match(said(bellPage(night({ facts: { pear: 'struck' } })), 'Appetite')[0], /You saw to that/)
  assert.match(said(bellPage(night({ facts: { pear: 'relief' } })), 'Appetite')[0], /went to the relief/)
})

test('With the wire off there is no bell, and he hears it anyway', () => {
  const page = bellPage(night({ facts: { bell: 'silenced' } }))
  assert.ok(said(page, 'The lift').some((t) => /Nothing rings/.test(t)))
  assert.ok(said(page, 'The lift').some((t) => /because that is where you go at this hour/.test(t)))
})

test('After a claimed minute the bell finishes its stroke, and only two voices are left', () => {
  const page = bellPage(night({ facts: { nightKeys: 'signe' } }), true)
  assert.match(page.passages[0].text, /last inch/)
  assert.match(said(page, 'Signe Lindholm')[0], /the whole minute/)
  assert.deepEqual(voices(page), ['Arithmetic', 'Duty'])
  assert.ok(!said(page, 'The lift').some((t) => /rings, as it has rung/.test(t)), 'it does not ring twice')
})
