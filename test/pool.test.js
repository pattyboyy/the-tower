import test from 'node:test'
import assert from 'node:assert/strict'
import { locations } from '../src/locations.js'
import { point, mix } from '../src/navigation.js'
import {
  deck,
  deckBoundary,
  balcony,
  balconyBoundary,
  stairTop,
  stairBottom,
  stairFoot,
  pool,
} from '../src/pool.js'
const door = locations.pool.exits[0]
test('Every exit has a return and an accessible threshold', () => {
  for (const [name, room] of Object.entries(locations))
    for (const exit of room.exits) {
      assert.ok(locations[exit.to].exits.some((e) => e.to === name))
      for (const origin of room.exits) {
        assert.deepEqual(room.navigation.route(origin.arrival, exit.spot).at(-1), exit.spot)
      }
    }
})
test('The landing and the deck connect only via the stairs', () => {
  const far = point(389, 860)
  assert.ok(deck.walkable(far))
  const path = pool.route(door.arrival, far)
  assert.deepEqual(path.slice(0, 3), [stairTop, stairBottom, stairFoot])
  assert.deepEqual(path.at(-1), far)
  assert.deepEqual(pool.route(far, door.spot).slice(-4), [stairFoot, stairBottom, stairTop, door.spot])
  const mid = pool.targetAt(831, 543)
  assert.ok(mid.h > 0 && mid.h < stairTop.h)
  assert.deepEqual(pool.route(mid, door.spot), [stairTop, door.spot])
  assert.deepEqual(pool.route(mid, far).slice(0, 2), [stairBottom, stairFoot])
})
test('Water, column, furniture, plants and outer edges are blocked', () => {
  for (const [x, y] of [
    [380, 705],
    [540, 720],
    [685, 665],
    [726, 721],
    [444, 749],
    [300, 789],
    [565, 554],
    [720, 888],
    [879, 783],
    [279, 532],
    [420, 486],
    [901, 689],
    [946, 899],
  ]) {
    assert.equal(deck.walkable(point(x, y)), false, [x, y].join(','))
  }
  assert.equal(pool.targetAt(520, 728), null)
})
test('All deck and landing corners are reachable without leaving the walk surface', () => {
  for (const [surface, vertices] of [
    [deck, deckBoundary],
    [balcony, balconyBoundary],
  ]) {
    for (const a of vertices)
      for (const b of vertices) {
        const path = surface.route(a, b)
        assert.deepEqual(path.at(-1), b)
        let start = a
        for (const end of path) {
          for (let i = 0; i <= 80; i++) assert.ok(surface.walkable(mix(start, end, i / 80)))
          start = end
        }
      }
  }
})
