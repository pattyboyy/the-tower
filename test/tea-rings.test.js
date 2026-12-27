import test from 'node:test'
import assert from 'node:assert/strict'
import { teaRings } from '../src/tea-rings.js'

test('The counter shows three worn rims but no times before a closer look', () => {
  const first = teaRings(false, true)
  assert.equal(first, teaRings(false, false))
  assert.equal(first.match(/fill="url\(#tea-dried\)"/g).length, 3)
  assert.doesNotMatch(first, /tea-hour|playing|tea-delay/)
  assert.match(first, /aria-hidden="true" focusable="false"/)
  assert.doesNotMatch(first, /<text|<image|<script|href=|<foreignObject/)
})

test('The three deposits remember eight, five past and ten past on inspection and return', () => {
  const still = teaRings(true, false)
  const play = teaRings(true, true)
  assert.doesNotMatch(still, /playing/)
  assert.equal(play.replace('counter-rings playing', 'counter-rings'), still)
  const faces = still.split('class="tea-hour"').slice(1)
  assert.equal(faces.length, 3)
  for (const [i, face] of faces.entries()) {
    const angles = [...face.matchAll(/transform="rotate\(([\d.]+)\)"/g)].map(m => Number(m[1]))
    assert.deepEqual(angles.slice(0, 12), Array.from({ length: 12 }, (_, j) => 30 * j))
    assert.deepEqual(angles.slice(12, 14), [240 + 2.5 * i, 30 * i])
  }
})
