import { point, distance, mix, clamp } from './navigation.js'

// A boundary traced at foot level with clearance for the actor. Nodes at the
// corners let a path turn tightly around a door or column without a grid.
export function walkSurface(boundary, tolerance = 22, holes = []) {
  // The same even-odd test handles the perimeter and interior obstacles.
  const rings = [boundary, ...holes]
  const vertices = rings.flat()
  const edges = rings.flatMap((ring) => ring.map((a, i) => [a, ring[(i + 1) % ring.length]]))
  const eps = 1e-7
  function walkable(p) {
    let inside = false
    for (const [a, b] of edges) {
      const dx = b.x - a.x,
        dy = b.y - a.y
      const cross = (p.x - a.x) * dy - (p.y - a.y) * dx
      if (Math.abs(cross) < eps && (p.x - a.x) * (p.x - b.x) <= eps && (p.y - a.y) * (p.y - b.y) <= eps)
        return true
      if (a.y > p.y != b.y > p.y && cross / dy < 0) inside = !inside
    }
    return inside
  }
  // Split at all edge crossings, including a path through a vertex. Each
  // interval must be on the walkable side, even for a very thin obstacle.
  function clear(a, b) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      cuts = [0, 1]
    for (const [u, v] of edges) {
      const ex = v.x - u.x,
        ey = v.y - u.y
      const det = dx * ey - dy * ex
      if (Math.abs(det) < eps) continue
      const s = ((u.x - a.x) * dy - (u.y - a.y) * dx) / det
      const t = ((u.x - a.x) * ey - (u.y - a.y) * ex) / det
      if (s >= -eps && s <= 1 + eps && t > 0 && t < 1) cuts.push(t)
    }
    cuts.sort((x, y) => x - y)
    for (let i = 1; i < cuts.length; i++) {
      if (cuts[i] - cuts[i - 1] > eps && !walkable(mix(a, b, (cuts[i] + cuts[i - 1]) / 2))) return false
    }
    return true
  }
  const links = vertices.map((a) => vertices.filter((b) => a !== b && clear(a, b)))
  function route(start, end) {
    if (!walkable(start) || !walkable(end)) return []
    if (clear(start, end)) return [end]
    const prev = new Map(),
      cost = new Map([[start, 0]]),
      open = new Set([start])
    while (open.size) {
      let a
      for (const p of open) if (!a || cost.get(p) < cost.get(a)) a = p
      if (a === end) {
        const path = []
        while (a !== start) {
          path.unshift(a)
          a = prev.get(a)
        }
        return path
      }
      open.delete(a)
      const candidates = a === start ? vertices.filter((v) => clear(a, v)) : links[vertices.indexOf(a)]
      for (const b of clear(a, end) ? [...candidates, end] : candidates) {
        const score = cost.get(a) + distance(a, b)
        if (score >= (cost.get(b) ?? Infinity)) continue
        cost.set(b, score)
        prev.set(b, a)
        open.add(b)
      }
    }
    return []
  }
  function targetAt(x, y) {
    const p = point(x, y, boundary[0].h)
    if (walkable(p)) return p
    let closest = null,
      best = tolerance
    for (const [a, b] of edges) {
      const dx = b.x - a.x,
        dy = b.y - a.y
      const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1)
      const q = mix(a, b, t),
        d = Math.hypot(x - q.x, y - q.y)
      if (d < best) {
        closest = q
        best = d
      }
    }
    return closest
  }
  return { walkable, route, targetAt }
}
