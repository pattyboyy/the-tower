import test from 'node:test'
import assert from 'node:assert/strict'
import { clockRack } from '../src/clock-rack.js'
import { things } from '../src/things.js'

test('Before reading, the clock shows three anonymous punches with no names or pencil marks', () => {
  const rack = clockRack(false, true)
  assert.match(rack, /aria-hidden="true" focusable="false"/)
  assert.equal(rack.match(/href="#clock-in"/g).length, 3)
  assert.match(rack, />18:00</)
  assert.doesNotMatch(rack, /LIND|BROMAN|VOSS|HOLM|Continuity|Talent|OUT|Lobby|23:20|lifting/)
})

test('The rack matches the existing clue, retaining the empty fourth pocket on a quiet revisit', () => {
  const { result } = things.find(({ id }) => id === 'punchclock')
  for (const motion of [true, false]) {
    const rack = clockRack(true, motion)
    assert.equal(rack.includes('clock-rack lifting'), motion)
    assert.equal(rack.match(/href="#clock-in"/g).length, 3)
    for (const line of ['LIND, K. Colour', 'BROMAN, F. Stills', 'HOLM, V. Continuity', 'VOSS, A.', 'Talent', 'Lobby, brochure, 23:20 —']) {
      assert.ok(result.includes(line) && rack.includes('>' + line + '<'), line)
    }
    const card = rack.slice(rack.indexOf('class="clock-card"'))
    assert.match(card, /VOSS, A\./)
    assert.match(card, />OUT</)
    assert.equal(card.match(/href="#clock-in"/g).length, 1)
    assert.doesNotMatch(card, /HOLM/)
  }
})
