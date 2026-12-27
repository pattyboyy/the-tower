import test from 'node:test'
import assert from 'node:assert/strict'
import { quayLamp } from '../src/quay-lamp.js'

test('The railway lamp keeps its empty bayonet socket and crack until the bulb is fitted', () => {
  const empty = quayLamp(false, false)
  assert.equal(empty, quayLamp(false, true))
  assert.doesNotMatch(empty, /quay-core|quay-bloom|playing/)
  assert.match(empty, /<ellipse rx="30" ry="9" cy="33"/)
  for (const on of [true, false]) {
    const frame = quayLamp(on, true)
    assert.match(frame, /M-97-29L-68-10/)
    assert.match(frame, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(frame, /<image|<text|<script/)
  }
})

test('Returning to Platform Nine or reducing motion leaves the green lens lit without a second ignition', () => {
  const first = quayLamp(true, true)
  const steady = quayLamp(true, false)
  assert.equal(first.replace('quay-lamp playing', 'quay-lamp'), steady)
  assert.match(steady, /class="quay-core"/)
  assert.match(steady, /class="quay-bloom"/)
})
