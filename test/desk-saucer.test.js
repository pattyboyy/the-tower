import test from 'node:test'
import assert from 'node:assert/strict'
import { deskSaucer } from '../src/desk-saucer.js'
import { things } from '../src/things.js'

test('The juice ring gives away nothing about the underside before inspection', () => {
  for (const motion of [false, true]) {
    const saucer = deskSaucer(false, motion)
    assert.match(saucer, /aria-hidden="true" focusable="false"/)
    assert.match(saucer, /class="saucer-face"/)
    assert.doesNotMatch(saucer, /lifting|saucer-base|FOR THE DOOR/)
  }
})

test('The saucer turns once and holds the existing inscription on a quiet or repeat visit', () => {
  const clue = things.find(({ id }) => id === 'saucer')
  const turn = deskSaucer(true, true)
  const still = deskSaucer(true, false)
  assert.match(turn, /desk-saucer lifting/)
  assert.match(turn, /class="saucer-face"/)
  assert.doesNotMatch(still, /lifting|saucer-face/)
  for (const svg of [turn, still]) {
    assert.match(svg, /class="saucer-base"/)
    const inscription = svg.match(/<title>([^<]+)<\/title>/)[1]
    assert.equal(inscription, 'FOR THE DOOR')
    assert.ok(clue.result.includes(inscription) && clue.entry.includes(inscription))
  }
})
