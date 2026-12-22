import { point, mix, clamp } from './navigation.js'
import { walkSurface } from './walk-surface.js'

// Survey coordinates are in pixels on an 800-wide copy of each painting.
export const outline = (text, height = 0) =>
  text
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x, y] = pair.split(',').map(Number)
      return point(x, y, height)
    })

export function floor(label, h, border, holes = []) {
  const boundary = outline(border, h)
  const obstacles = holes.map((shape) => outline(shape, h))
  return { label, h, boundary, obstacles, ...walkSurface(boundary, 10, obstacles) }
}

export const flight = (radius, ...points) => ({ radius, points: points.map((p) => point(...p)) })

// Floors alternate with stair runs in traversal order. The projected Y
// direction can reverse on a switchback, so track progress along each run.
export function building(...parts) {
  const floors = parts.filter((p) => p.boundary)
  const flights = parts.filter((p) => p.points)
  const segments = flights.flatMap((run, i) =>
    run.points.slice(1).map((b, j) => ({
      i,
      j,
      a: run.points[j],
      b,
      radius: run.radius,
    })),
  )
  function nearest(p, picking = false) {
    let best = Infinity,
      answer
    for (const { i, j, a, b, radius } of segments) {
      const dx = b.x - a.x,
        dy = b.y - a.y
      const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1)
      const q = t === 0 ? a : t === 1 ? b : mix(a, b, t)
      const error = Math.hypot(q.x - p.x, q.y - p.y)
      if (error <= radius && error < best) {
        if (picking && flights[i].treads && !flights[i].treads.walkable(p)) continue
        best = error
        answer = { q, part: 2 * i + 1, index: j + t }
      }
    }
    return answer
  }
  function targetAt(x, y) {
    // Where a catwalk overlaps a lower slab, pick what is visible.
    const stair = nearest({ x, y }, true)
    const surface = floors.filter((f) => f.walkable({ x, y })).sort((a, b) => b.h - a.h)[0]
    if (surface && (!stair || surface.h >= stair.q.h)) return point(x, y, surface.h)
    if (stair) return stair.q
    let target,
      dist = Infinity
    for (const f of floors) {
      const q = f.targetAt(x, y)
      if (!q) continue
      const d = Math.hypot(x - q.x, y - q.y)
      if (d < dist) {
        dist = d
        target = q
      }
    }
    return target ?? null
  }
  const level = (p) => floors.find((f) => f.h === p.h && f.walkable(p))
  function locate(p) {
    const f = level(p)
    if (f) return { part: parts.indexOf(f) }
    const stair = nearest(p)
    if (stair && Math.hypot(stair.q.x - p.x, stair.q.y - p.y, stair.q.h - p.h) < 1e-5) return stair
  }
  function route(a, b) {
    const start = locate(a),
      end = locate(b)
    if (!start || !end) return []
    const step = start.part <= end.part ? 1 : -1
    const path = []
    for (let i = start.part; ; i += step) {
      const last = i === end.part,
        first = i === start.part
      const part = parts[i]
      if (part.boundary) {
        const from = first ? a : path.at(-1)
        const to = last ? b : parts[i + step].points.at(step === 1 ? 0 : -1)
        const leg = part.route(from, to)
        if (!leg.length) return []
        path.push(...leg)
      } else {
        const pts = part.points
        const left = first ? start.index : step === 1 ? 0 : pts.length - 1
        const right = last ? end.index : step === 1 ? pts.length - 1 : 0
        const middle = pts.filter((_, j) => j > Math.min(left, right) && j < Math.max(left, right))
        path.push(...(left > right ? middle.reverse() : middle), last ? b : pts[right])
      }
      if (last) return path
    }
  }
  return { floors, flights, route, targetAt, level, walkable: (p) => !!locate(p) }
}
