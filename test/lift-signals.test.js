import test from 'node:test'
import assert from 'node:assert/strict'
import { stops } from '../src/locations.js'
import { liftSignal } from '../src/floor-signs.js'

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
