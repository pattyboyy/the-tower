import assert from 'node:assert/strict'
import test from 'node:test'
import { pegLabel } from '../src/peg-label.js'

test('The unread coat peg shows only the crayon face, even when motion is enabled', () => {
  const front = pegLabel(false, true)
  assert.equal(front, pegLabel(false, false))
  assert.match(front, /aria-hidden="true"/)
  assert.match(front, /\(VISITING\)/)
  assert.match(front, /#ac2816/)
  assert.doesNotMatch(front, /#453932|turning|scale\(-1 1\)/)
})

test('Reading turns the same cut tag over once and revisiting holds the pencil side', () => {
  const turn = pegLabel(true, true)
  const still = pegLabel(true, false)
  assert.match(turn, /class="peg-label turning"/)
  assert.match(turn, /class="peg-front"/)
  assert.match(turn, /\(VISITING\)/)
  assert.match(still, /#453932/)
  assert.doesNotMatch(still, /turning|peg-front|VISITING|#ac2816/)
  // One reflection flips the torn edge, the next one corrects the lettering.
  assert.equal(still.match(/scale\(-1 1\)/g).length, 2)
  assert.equal(turn.replace(' turning', '').replace(/<g class="peg-front">[^]*?<\/g>/, ''), still)
})
