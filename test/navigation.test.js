import test from 'node:test'
import assert from 'node:assert/strict'
import { objects } from '../src/story.js'
import { stairs, route, point, distance, upper, walkable, targetAt, mix } from '../src/navigation.js'

test('Every object and main walking area is accessible from every other one', () => {
  const stops = [
    ...objects.map((o) => o.spot),
    point(449, 781),
    point(462, 911),
    point(788, 702),
    point(176, 487, upper),
    point(740, 537, upper),
  ]
  for (const a of stops)
    for (const b of stops) {
      assert.ok(walkable(a), JSON.stringify(a))
      const path = route(a, b)
      assert.deepEqual(path.at(-1), b)
      if (a.h !== b.h) {
        const order = a.h === 0 ? stairs : [...stairs].reverse()
        const first = path.indexOf(order[0])
        assert.deepEqual(path.slice(first, first + order.length), order)
      }
      let start = a
      for (const p of path) {
        if (
          start.h === p.h &&
          walkable(start) &&
          walkable(p) &&
          !(stairs.includes(start) && stairs.includes(p))
        ) {
          const n = Math.ceil(distance(start, p) / 2)
          for (let i = 1; i < n; i++) assert.ok(walkable(mix(start, p, i / n)))
        }
        start = p
      }
    }
})
test('Changing direction halfway up the stairs follows the landing', () => {
  const mid = targetAt(287, 550),
    low = point(449, 781),
    high = point(577, 373, upper)
  assert.ok(mid.h > 104 && mid.h < upper)
  assert.deepEqual(route(mid, low).slice(0, 5), stairs.slice(0, 5).reverse())
  assert.deepEqual(route(mid, high).slice(0, 2), stairs.slice(5))
  assert.deepEqual(route(high, mid).at(-1), mid)
  assert.equal(targetAt(0, 0), null)
})
