import test from 'node:test'
import assert from 'node:assert/strict'
import { hallway, passages, hallPoint, hallBoundary } from '../src/hallway.js'
import { point, upper, route, mix, walkable } from '../src/navigation.js'

test('Both apartment levels can reach the hall exit and return', () => {
  const door = passages.apartment
  assert.ok(walkable(door.spot) && walkable(door.arrival))
  for (const p of [point(449, 781), point(788, 702), point(577, 373, upper)]) {
    assert.deepEqual(route(p, door.spot).at(-1), door.spot)
    assert.deepEqual(route(door.arrival, p).at(-1), p)
  }
})
test('The teal door, wall returns, shoes and exposed edges block the player', () => {
  for (const [x, y] of [
    [97, 826],
    [356, 711],
    [560, 628],
    [672, 566],
    [777, 508],
    [810, 492],
    [1068, 380],
    [330, 847],
    [680, 734],
    [1320, 332],
    [245, 925],
  ]) {
    assert.equal(hallway.walkable(hallPoint(x, y)), false, [x, y].join(','))
  }
  assert.equal(hallway.targetAt(0, 0), null)
  const shoe = hallPoint(330, 836)
  const near = hallway.targetAt(shoe.x, shoe.y)
  assert.ok(near && hallway.walkable(near))
  assert.ok(hallway.route(hallPoint(244, 877), hallPoint(422, 790)).length > 1)
})
test('All turns, thresholds and both ends of the hallway are connected without cutting corners', () => {
  const stops = [
    passages.hall.spot,
    passages.hall.arrival,
    ...hallBoundary,
    ...[
      [185, 842],
      [328, 775],
      [410, 732],
      [618, 646],
      [725, 559],
      [903, 472],
      [978, 442],
      [1084, 437],
      [1221, 341],
      [1302, 388],
    ].map((p) => hallPoint(...p)),
  ]
  for (const start of stops)
    for (const end of stops) {
      const path = hallway.route(start, end)
      assert.deepEqual(path.at(-1), end)
      let p = start
      for (const q of path) {
        for (let i = 0; i <= 100; i++) assert.ok(hallway.walkable(mix(p, q, i / 100)))
        p = q
      }
    }
})
