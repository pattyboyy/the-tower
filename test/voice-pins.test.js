import assert from 'node:assert/strict'
import test from 'node:test'
import { voices } from '../src/items.js'
import { engraving } from '../src/voice-pins.js'

test('Each voice has distinct decorative metalwork that takes its colour from the score', () => {
  const pins = voices.map(engraving)
  assert.equal(new Set(pins).size, voices.length)
  for (const pin of pins) {
    assert.match(pin, /^<svg aria-hidden="true" viewBox="0 0 24 24">(?:<(?:path|circle) [^>]+\/>)+<\/svg>$/)
    assert.match(pin, /fill="currentColor"/)
    assert.doesNotMatch(pin, /\b(?:id|tabindex|href)=|undefined|NaN/)
  }
  assert.equal(engraving('toString'), '')
  assert.equal(engraving('<title>'), '')
})
