import test from 'node:test'
import assert from 'node:assert/strict'
import { revolvingDoor } from '../src/revolving-door.js'

test('Pushing the revolving door brings the same four leaves back to the lobby', () => {
  const still = revolvingDoor(false)
  const turn = revolvingDoor(true)
  assert.match(turn, /class="brass-door playing"/)
  assert.equal(turn.replace('brass-door playing', 'brass-door'), still)
  const bearings = Array.from(still.matchAll(/--leaf:(\d+)deg/g), hit => Number(hit[1]))
  assert.equal(new Set(bearings).size, 4)
  assert.deepEqual(bearings.map(angle => (angle + 90) % 360).sort(), bearings.sort())
  assert.equal(still.match(/<use href="#turn-leaf"/g).length, 4)
})

test('The revolving door insert stays decorative and resolves its glass and light locally', () => {
  const door = revolvingDoor(false)
  assert.match(door, /aria-hidden="true" focusable="false"/)
  assert.doesNotMatch(door, /playing|<text|<image|<button|<script|<animate/)
  for (const [, id] of door.matchAll(/(?:url\(#|href="#)([\w-]+)/g)) {
    assert.ok(door.includes('id="' + id + '"'), id)
  }
})
