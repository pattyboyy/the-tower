import test from 'node:test'
import assert from 'node:assert/strict'
import { locations } from '../src/locations.js'
import { railings } from '../src/railings.js'
import { clamp, mix, point, sin, stairs } from '../src/navigation.js'
import { stairLine } from '../src/pool.js'
import { surfaces } from '../src/receivers.js'
import { walkSurface } from '../src/walk-surface.js'

const rooms = Object.entries(railings)
function segments(points) {
  return points.slice(1).map((p, i) => [points[i], p])
}

test('clicking the painted handrail never snaps to a floor or stair', () => {
  for (const [name, rails] of rooms)
    for (const { points } of rails) {
      for (const [a, b] of segments(points.map(([x, y]) => point(x, y))))
        for (const t of [0, 0.25, 0.5, 0.75, 1]) {
          const { x, y } = mix(a, b, t)
          assert.equal(locations[name].navigation.targetAt(x, y), null, name + ' ' + x + ',' + y)
        }
    }
})

// Undo the camera foreshortening before measuring clearance. On two
// disjoint segments the nearest pair includes at least one endpoint.
function separation(p, a, b) {
  const x = p.x - a.x,
    y = (p.y - a.y) / sin,
    dx = b.x - a.x,
    dy = (b.y - a.y) / sin
  const t = clamp((x * dx + y * dy) / (dx * dx + dy * dy || 1), 0, 1)
  return Math.hypot(x - dx * t, y - dy * t)
}
function side(a, b, p) {
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)
}
function clearance(a, b, c, d) {
  if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return 0
  return Math.min(separation(a, c, d), separation(b, c, d), separation(c, a, b), separation(d, a, b))
}

test('balustrades and stair end posts clear the entire walkable perimeter', () => {
  for (const [name, rails] of rooms) {
    const room = locations[name]
    for (const { h, boundary, obstacles } of surfaces(name, room)) {
      const surface = walkSurface(boundary, 0, obstacles)
      const edges = segments([...boundary, boundary[0]])
      for (const rail of rails) {
        const path = rail.points.map(([x, y]) => point(x, y + rail.drop, h))
        const index = Array.isArray(rail.h) ? rail.h.indexOf(h) : -1
        const post = index === 0 ? path[0] : path.at(-1)
        const lines = h === rail.h ? segments(path) : index < 0 ? [] : [[post, post]]
        for (const [a, b] of lines) {
          const label = name + ' at ' + a.x + ',' + a.y
          assert.ok(!surface.walkable(a), label)
          const d = Math.min(...edges.map(([c, d]) => clearance(a, b, c, d))) / room.playerScale
          assert.ok(d >= 20, label + ' floor gap ' + d)
        }
      }
    }
  }
})

// Both paths are piecewise linear. Split at every stair and rail joint,
// then minimize the relative motion over each shared elevation interval.
test('the porter clears the sloping rail throughout each stair flight', () => {
  for (const [name, rails] of rooms) {
    const { navigation, playerScale } = locations[name]
    const flights =
      navigation.flights?.map((f) => f.points) ?? { pool: [stairLine], apartment: [stairs] }[name] ?? []
    for (const { h, drop, points } of rails) {
      if (!Array.isArray(h)) continue
      const lengths = segments(points).map(([[x, y], [u, v]]) => Math.hypot(u - x, v - y))
      const total = lengths.reduce((a, b) => a + b)
      const base = points.map(([x, y], i) =>
        point(x, y + drop, h[0] + ((h[1] - h[0]) * lengths.slice(0, i).reduce((a, b) => a + b, 0)) / total),
      )
      for (const [a, b] of segments(base))
        for (const path of flights)
          for (const [p, q] of segments(path)) {
            const lo = Math.max(Math.min(a.h, b.h), Math.min(p.h, q.h))
            const hi = Math.min(Math.max(a.h, b.h), Math.max(p.h, q.h))
            if (lo > hi) continue
            const relative = (z) => {
              const r = mix(a, b, (z - a.h) / (b.h - a.h))
              const s = mix(p, q, (z - p.h) / (q.h - p.h))
              return point(r.x - s.x, r.y - s.y)
            }
            const d =
              (p.h === q.h
                ? separation(mix(a, b, (lo - a.h) / (b.h - a.h)), p, q)
                : separation(point(0, 0), relative(lo), relative(hi))) / playerScale
            assert.ok(d >= 20, name + ' at ' + lo + ' through ' + hi + ' gap ' + d)
          }
    }
  }
})
