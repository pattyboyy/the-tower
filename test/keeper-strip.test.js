import test from 'node:test'
import assert from 'node:assert/strict'
import { keeperStrip } from '../src/keeper-strip.js'
import { scripts } from '../src/npcs/night.js'

test('Only sitting down with Vera reveals the four frames of the keeper', () => {
  const { nodes } = scripts['Vera Holm']
  for (const beat of Object.keys(nodes)) {
    if (beat !== 'sit') assert.equal(keeperStrip(beat), '', beat)
  }
  const strip = keeperStrip('sit')
  assert.match(strip, /class="keeper-strip projecting"/)
  assert.equal(strip.match(/<use href="#keeper-gallery"/g).length, 4)
  assert.equal(strip.match(/class="keeper-beam"/g).length, 4)
  assert.equal(strip.replace(/<[^>]+>/g, ''), '')
})

test('Reduced motion retains the same four stills with only local film references', () => {
  const still = keeperStrip('sit', true)
  assert.equal(keeperStrip('sit', false).replace(' projecting', ''), still)
  assert.match(still, /aria-hidden="true" focusable="false"/)
  assert.doesNotMatch(still, /projecting|NaN|undefined|<image|<script|tabindex|https?:/)
  const ids = [...still.matchAll(/ id="([^"]+)"/g)].map((match) => match[1])
  assert.equal(ids.length, new Set(ids).size)
  for (const [, id] of still.matchAll(/(?:url\(#|href="#)([\w-]+)/g)) assert.ok(ids.includes(id), id)
})
