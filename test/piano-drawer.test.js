import test from 'node:test'
import assert from 'node:assert/strict'
import { pianoDrawer } from '../src/piano-drawer.js'
import { notes } from '../src/story.js'

test('The worn ivories track each clue without showing the contents of the locked drawer', () => {
  for (let mask = 0; mask < 8; mask++) {
    const known = notes.map((_, i) => !!(mask & (1 << i)))
    const drawing = pianoDrawer(Object.freeze(known), false, true)
    assert.doesNotMatch(drawing, /playing|ferry-stubs|23:40/)
    const keys = drawing.split('class="piano-key ').slice(1)
    assert.equal(keys.length, 13)
    for (const [i, key] of [3, 5, 7].entries()) {
      assert.equal(keys[key].includes('ivory-wear'), known[i])
    }
  }
})

test('The compartment opens once and still shows both tickets on a quiet visit', () => {
  for (const play of [true, false]) {
    const drawing = pianoDrawer([true, true, true], true, play)
    assert.match(drawing, /aria-hidden="true" focusable="false"/)
    assert.match(drawing, /class="piano-front" transform="translate\(0 105\)"/)
    assert.equal(drawing.includes('playing'), play)
    assert.equal(drawing.match(/23:40/g)?.length, 2)
    assert.doesNotMatch(drawing, /<animate|<script|<image/)
  }
})
