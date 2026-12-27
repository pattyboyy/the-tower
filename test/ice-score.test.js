import test from 'node:test'
import assert from 'node:assert/strict'
import { iceScore } from '../src/ice-score.js'

test('Only crouching brings the red fibres into focus and a return visit holds the close-up', () => {
  for (const continued of [false, true]) {
    const far = iceScore(false, continued, true)
    assert.equal(far, iceScore(false, continued, false))
    assert.doesNotMatch(far, /playing|ice-thread|scale\(3\.6\)/)
    const still = iceScore(true, continued, false)
    assert.match(still, /class="ice-thread"/)
    assert.match(still, /scale\(3\.6\)/)
    assert.equal(iceScore(true, continued, true).replace('ice-score playing', 'ice-score'), still)
    assert.match(still, /aria-hidden="true" focusable="false"/)
  }
})

test('The extra skating edge starts at the old stop only after the figure is finished', () => {
  for (const found of [false, true]) {
    const cut = iceScore(found, false, false)
    const longer = iceScore(found, true, false)
    assert.match(cut, /346 167 326 120/)
    assert.doesNotMatch(cut, /M326 120C/)
    assert.match(longer, /M326 120C/)
    assert.doesNotMatch(longer, /<image|<script|<text/)
  }
})
