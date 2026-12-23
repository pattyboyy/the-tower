import test from 'node:test'
import assert from 'node:assert/strict'
import { frameNine } from '../src/frame-nine.js'

test('Frame nine keeps the watcher out of the lamp-lit strip and the intervening reply', () => {
  for (const beat of ['hello', 'nearly', 'hub', 'down', 'outside', 'why', 'corner', undefined])
    assert.equal(frameNine(beat), '')
  const strip = frameNine('strip')
  const print = frameNine('print')
  assert.match(strip, /class="frame-nine film developing"/)
  assert.doesNotMatch(strip, /class="second-coat"/)
  assert.match(print, /class="frame-nine print developing"/)
  assert.match(print, /class="second-coat"/)
  // Both copies show the same two breaks in the light under the door.
  const threshold = (art) => art.match(/class="threshold-shadows">([\s\S]*?)<\/g>/)[1]
  assert.equal(threshold(print), threshold(strip))
  assert.equal(threshold(strip).match(/<path /g).length, 2)
})

test('The still prints retain the illustration with no motion or external resources', () => {
  for (const beat of ['strip', 'print']) {
    const still = frameNine(beat, true)
    assert.equal(frameNine(beat, false).replace(' developing', ''), still)
    assert.match(still, /aria-hidden="true"/)
    assert.doesNotMatch(still, /developing|NaN|undefined|<image|<script|tabindex|href=/)
    const ids = [...still.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
    assert.equal(ids.length, new Set(ids).size)
    for (const [, id] of still.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id), id)
  }
})
