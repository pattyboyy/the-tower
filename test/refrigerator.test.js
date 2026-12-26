import test from 'node:test'
import assert from 'node:assert/strict'
import { refrigerator } from '../src/refrigerator.js'

test('The ferry magnet hides the cake until the refrigerator is opened', () => {
  for (const reduced of [true, false]) {
    const door = refrigerator(false, false, reduced)
    assert.match(door, /enamel-door/)
    assert.match(door, /night shift\./)
    assert.doesNotMatch(door, /wax-paper|apple-slice|playing/)
    const open = refrigerator(true, true, reduced)
    assert.match(open, /aria-hidden="true" focusable="false"/)
    assert.match(open, /class="apple-slice"/)
    assert.equal(open.includes('playing'), !reduced)
    assert.equal(open.includes('enamel-door'), !reduced)
  }
})

test('A return visit leaves the waxed paper without a second helping or another door swing', () => {
  const revisit = refrigerator(true, false, false)
  assert.match(revisit, /wax-paper/)
  assert.doesNotMatch(revisit, /apple-slice|playing|enamel-door/)
  assert.equal(revisit, refrigerator(true, false, true))
})
