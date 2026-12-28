import assert from 'node:assert/strict'
import test from 'node:test'
import { recitalTV } from '../src/recital-tv.js'

test('The half-loaded recital cassette gives nothing away before the first viewing', () => {
  const idle = recitalTV(false, true)
  assert.equal(idle, recitalTV(false, false))
  assert.match(idle, /FIRST RECITAL/)
  assert.doesNotMatch(idle, /recital-picture|recital-wings|playing/)
  const first = recitalTV(true, true)
  assert.match(first, /class="recital-tv playing"/)
  assert.match(first, /class="recital-tracking" opacity="0"/)
  assert.match(first, /visibility="hidden"[\s\S]*class="recital-cassette"[\s\S]*FIRST RECITAL/)
  assert.match(first, /class="recital-door"/)
  assert.match(first, /class="recital-pilot"/)
  assert.doesNotMatch(idle, /recital-door|recital-pilot/)
  const still = recitalTV(true, false)
  assert.doesNotMatch(still, /FIRST RECITAL|recital-cassette|recital-tracking|playing/)
  assert.match(still, /class="recital-door"/)
  assert.match(still, /class="recital-pilot"/)
  assert.match(still, /class="recital-wings"/)
  assert.match(first, /class="recital-wings"/)
})

test('Both television pictures use only local shapes and leave controls and narration to the panel', () => {
  for (const art of [recitalTV(false, false), recitalTV(true, true), recitalTV(true, false)]) {
    assert.match(art, /^<svg [^>]*aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(art, /<(?:image|a|button|audio|video)\b|undefined|NaN/)
    const ids = [...art.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
    assert.equal(new Set(ids).size, ids.length)
    for (const [, id] of art.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id))
  }
})
