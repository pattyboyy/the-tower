import test from 'node:test'
import assert from 'node:assert/strict'
import { tallMirror } from '../src/tall-mirror.js'

test('The worn silver lets light through without giving away the car before inspection', () => {
  const first = tallMirror(false, false)
  assert.equal(first, tallMirror(false, true))
  assert.match(first, /mirror-silver/)
  assert.doesNotMatch(first, /ivory-lift|ivory-call|<text|playing|inspected/)
  const look = tallMirror(true, true)
  assert.match(look, /inspected playing/)
  assert.equal(look.split('class="ivory-call"').length, 2)
  assert.match(look, />12<\/text>/)
})

test('A second look and reduced motion preserve the complete view through the mirror', () => {
  const still = tallMirror(true, false)
  assert.equal(still, tallMirror(true, true).replace(' playing', ''))
  for (const art of [tallMirror(false, false), still]) {
    assert.match(art, /aria-hidden="true" focusable="false"/)
    for (const [, id] of art.matchAll(/url\(#([^)]+)\)/g)) {
      assert.equal(art.split('id="' + id + '"').length, 2)
    }
  }
})
