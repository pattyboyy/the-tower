import test from 'node:test'
import assert from 'node:assert/strict'
import { eastRoom } from '../src/east-room.js'
import { things } from '../src/things.js'

const door = things.find(({ id }) => id === 'eastdoor')

test('8C keeps its contents hidden until the door has been opened', () => {
  for (const reduced of [true, false]) {
    const closed = eastRoom(false, true, undefined, reduced)
    assert.match(closed, /class="east-leaf"/)
    assert.doesNotMatch(closed, /paper-cone|eight-wire|playing|opening/)
    const open = eastRoom(true, true, undefined, reduced)
    assert.match(open, /aria-hidden="true" focusable="false"/)
    assert.match(open, /paper-cone/)
    assert.equal(open.includes('opening'), !reduced)
    assert.equal(open.includes('east-leaf'), !reduced)
    assert.equal(open.includes('playing'), !reduced)
  }
})

test('Revisiting 8C skips the swing and honours the existing occupancy decision', () => {
  for (const occupancy of [undefined, 'kept', 'struck', 'asked']) {
    const room = eastRoom(true, false, occupancy, false)
    assert.doesNotMatch(room, /east-leaf|opening/)
    assert.match(room, /paper-cone/)
    const result = door.result({ facts: { occupancy } })
    assert.equal(room.includes('playing'), result.includes('it takes a step'))
    assert.doesNotMatch(eastRoom(true, false, occupancy, true), /playing/)
  }
})
