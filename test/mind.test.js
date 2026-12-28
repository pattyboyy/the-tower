import test from 'node:test'
import assert from 'node:assert/strict'
import { bell } from '../src/locks.js'
import { carry, drop, onHisMind, thoughts } from '../src/thoughts.js'
import { emptyRack, pigeonholes, thoughtHeading, thoughtSeal } from '../src/mind.js'

test('The empty rack shows only the night illustration and each engraving resolves locally', () => {
  const scene = emptyRack(false)
  assert.match(scene, /class="night-files"[^>]+aria-hidden="true"/)
  assert.equal(scene.replace(/<[^>]*>/g, '').trim(), '')
  const names = [...scene.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id)
  assert.equal(new Set(names).size, names.length)
  const references = [...scene.matchAll(/(?:url\(|href=")#([\w-]+)/g)]
  assert.ok(references.length > 0)
  for (const [, id] of references) assert.ok(names.includes(id), id)
  assert.equal(emptyRack(true), scene.replace('night-files', 'night-files still'))
})

test('every thought has a distinct engraving without giving away its later effect', () => {
  const marks = new Set()
  for (const [id, { title, minutes }] of Object.entries(thoughts)) {
    const state = minutes + ' min'
    const heading = thoughtHeading({ id, title, minutes }, state)
    assert.equal(heading.replace(/<[^>]*>/g, '').trim(), state + title)
    assert.match(heading, /class="offered"/)
    assert.match(heading, /aria-hidden="true"/)
    assert.doesNotMatch(heading, /stroke-dasharray|undefined|NaN/)
    const mark = 'thought-' + id
    const seal = thoughtSeal({ id }, true)
    assert.ok(heading.includes('id="' + mark + '"'))
    assert.ok(seal.includes('href="#' + mark + '"'))
    assert.match(seal, /aria-hidden="true"/)
    marks.add(heading.match(/<svg.*?<\/svg>/s)[0].replace(mark, ''))
  }
  assert.equal(marks.size, Object.keys(thoughts).length)
})

test('the hotel rack tracks the actual capacity, including a worn loaf and a returned thought', () => {
  const p = { facts: {}, minutes: 20, offered: ['high-c', 'loaf'] }
  const rack = () => {
    const { held, room } = onHisMind(p)
    return pigeonholes(held, room)
  }
  assert.match(rack(), /^0 of 4<svg[^>]*aria-hidden="true"/)
  assert.equal(rack().match(/class="vacant"/g).length, 4)
  assert.ok(carry(p, 'high-c') && carry(p, 'loaf'))
  assert.match(rack(), /^2 of 4/)
  p.thoughts.loaf.worn = true
  assert.match(rack(), /^2 of 5/)
  assert.match(rack(), /class="worn"/)
  assert.ok(drop(p, 'high-c'))
  assert.equal(rack().match(/class="vacant"/g).length, 4)
  assert.doesNotMatch(rack(), /class="turning"/)
})

test('the dial uses lived minutes, stops at the bell and never measures a worn thought', () => {
  const p = { facts: {}, minutes: bell - 10, offered: ['high-c'] }
  assert.ok(carry(p, 'high-c'))
  const dial = () => thoughtHeading(onHisMind(p).held[0], '')
  assert.match(dial(), /class="turning"/)
  assert.doesNotMatch(dial(), /stroke-dasharray/)
  p.lent = 2
  p.minutes += 3
  assert.match(dial(), /stroke-dasharray="50 100"/)
  p.lent = 0
  p.thoughts['high-c'].since++
  assert.match(dial(), /class="late"/)
  p.facts.night = true
  assert.doesNotMatch(dial(), /stroke-dasharray|Infinity|NaN/)
  p.thoughts['high-c'].worn = true
  assert.match(dial(), /class="worn"/)
  assert.doesNotMatch(dial(), /stroke-dasharray/)
})
