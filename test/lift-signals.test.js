import test from 'node:test'
import assert from 'node:assert/strict'
import { stops } from '../src/locations.js'
import { callDirection, callLamps, liftSignal } from '../src/floor-signs.js'

test('The lift lamp follows the stop order through the lobby and both basements', () => {
  const at = (floor) => stops.findIndex(([code]) => code === floor)
  for (const [a, b] of [['1440', '1001'], ['318', '10'], ['10', '4'], ['2', 'G'], ['G', 'B1'], ['B1', 'B7']]) {
    const down = liftSignal(at(a), at(b))
    const up = liftSignal(at(b), at(a))
    assert.match(down, /lift-gates descending/)
    assert.match(down, /scale\(1 -1\)/)
    assert.match(up, /lift-gates rising/)
    assert.match(up, /scale\(1 1\)/)
  }
  assert.equal(liftSignal(-1, at('G')), '')
  assert.equal(liftSignal(at('4'), at('4')), '')
})

test('Every available lift button previews the direction of the ensuing ride', () => {
  for (let from = 0; from < stops.length; from++) {
    const others = stops.filter((_, i) => i !== from)
    for (const [button, stop] of others.entries()) {
      const direction = callDirection(from, button)
      assert.ok(liftSignal(from, stops.indexOf(stop)).includes('lift-gates ' + direction))
    }
  }
  const lamps = callLamps()
  assert.match(lamps, /class="call-lamps" aria-hidden="true"/)
  assert.match(lamps, /class="rising"/)
  assert.match(lamps, /class="descending"/)
  assert.equal(lamps.match(/class="call-arrow"/g).length, 2)
  assert.doesNotMatch(lamps, /url\(#(ride|selector)-/)
})
