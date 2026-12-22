import { onRail } from './railings.js'
// Coordinates are authored on the 1024px projection. Y is down on the print.
// Elevation h is in world units. Both axes in the ground plane have the same scale.
export const sin = 0.425,
  cos = Math.sqrt(1 - sin * sin),
  upper = 276
export const point = (x, y, h = 0) => ({ x, y, h })
export const depth = (p) => (p.y - 700 + cos * p.h) / sin
export const world = (p) => [p.x - 512, p.h, depth(p)]
// The other way about: where on the print something in the room is standing.
export const ground = ({ x, y, z }) => point(x + 512, z * sin + 700 - cos * y, y)
export function distance(a, b) {
  return Math.hypot(a.x - b.x, depth(a) - depth(b), a.h - b.h)
}
export const mix = (a, b, t) =>
  point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.h + (b.h - a.h) * t)
export const stairs = [
  point(340, 832),
  point(321, 829),
  point(201, 682, 104),
  point(188, 668, 104),
  point(222, 651, 104),
  point(343, 456, upper),
  point(361, 445, upper),
]
export const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
export function inside(poly, x, y) {
  let result = false
  for (let i = 0, j = poly.length - 2; i < poly.length; j = i, i += 2) {
    const a = poly[i],
      b = poly[i + 1],
      c = poly[j],
      d = poly[j + 1]
    if (b > y != d > y && x < ((c - a) * (y - b)) / (d - b) + a) result = !result
  }
  return result
}

// Inset the walkable boundaries by the player's stance. The first ring is
// the floor, the following rings enclose furniture and structural columns.
export const outlines = [
  [
    [
      241, 698, 375, 630, 486, 681, 554, 701, 613, 711, 650, 705, 747, 661, 882, 732, 866, 746, 798, 740,
      726, 776, 693, 828, 456, 937, 405, 909, 377, 846, 349, 843, 325, 837, 318, 814, 329, 796,
    ],
    [242, 703, 379, 646, 461, 704, 313, 785],
    [481, 819, 503, 805, 530, 814, 530, 836, 499, 846, 478, 836],
    [507, 747, 532, 736, 557, 747, 556, 761, 531, 770, 507, 760],
    [566, 760, 628, 715, 753, 763, 699, 851, 638, 857, 588, 879, 524, 830, 530, 802, 575, 786],
    [705, 712, 736, 707, 742, 768, 703, 775],
    [301, 848, 331, 829, 403, 868, 412, 918, 304, 888],
  ],
  [
    [
      129, 501, 314, 415, 351, 402, 401, 401, 436, 379, 474, 370, 505, 352, 537, 369, 605, 337, 677, 369,
      705, 389, 832, 444, 907, 464, 743, 549, 544, 455, 498, 428, 468, 414, 363, 454, 360, 425, 349, 417, 317, 423, 153, 498,
    ],
    [489, 405, 513, 396, 550, 411, 548, 460, 486, 446],
    [625, 446, 798, 368, 911, 434, 860, 482, 742, 524, 616, 464],
    [661, 361, 728, 376, 684, 396, 667, 386],
  ],
]
export const walkable = ({ x, y, h }) => {
  const [outer, ...holes] = outlines[h === upper ? 1 : 0]
  return inside(outer, x, y) && !holes.some((poly) => inside(poly, x, y))
}
function clear(a, b) {
  const steps = Math.ceil(distance(a, b) / 2)
  for (let i = 1; i < steps; i++) if (!walkable(mix(a, b, i / steps))) return false
  return true
}

// Small cached grids with rectangular cells in the projection, nearly
// square in world space. The search only runs when a new target is set.
function grid(h) {
  const map = new Map()
  for (let y = h ? 330 : 630; y < (h ? 555 : 940); y += 2)
    for (let x = 116; x < 910; x += 4) {
      const p = point(x, y, h)
      if (walkable(p)) map.set(x + y * 1024, p)
    }
  for (const [key, p] of map) {
    p.edges = []
    for (const dx of [-4, 0, 4])
      for (const dy of [-2, 0, 2]) {
        const q = map.get(key + dx + dy * 1024)
        if (q && p !== q && clear(p, q)) p.edges.push([q, distance(p, q)])
      }
  }
  return Array.from(map.values())
}
const grids = [grid(0), grid(upper)]
function closest(a) {
  let best,
    min = Infinity
  for (const b of grids[Number(a.h === upper)]) {
    const d = (a.x - b.x) ** 2 + ((a.y - b.y) / sin) ** 2
    if (d < min) {
      min = d
      best = b
    }
  }
  return best
}
const clean = (p) => point(p.x, p.y, p.h)
export function onFloor(p) {
  return walkable(p) ? clean(p) : clean(closest(p))
}
function floorRoute(a, b) {
  if (clear(a, b)) return [b]
  const start = closest(a),
    end = closest(b),
    open = new Set([start])
  const cost = new Map([[start, 0]]),
    prev = new Map()
  start.rank = 0
  while (open.size) {
    let p
    for (const node of open) if (!p || node.rank < p.rank) p = node
    if (p === end) {
      const path = [b]
      while (p) {
        path.unshift(clean(p))
        p = prev.get(p)
      }
      const smooth = []
      for (let i = 0; i < path.length;) {
        let j = path.length - 1
        while (j > i && !clear(a, path[j])) j--
        smooth.push((a = path[j]))
        i = j + 1
      }
      return smooth
    }
    open.delete(p)
    for (const [q, w] of p.edges) {
      const score = cost.get(p) + w
      if (score >= (cost.get(q) ?? Infinity)) continue
      cost.set(q, score)
      prev.set(q, p)
      q.rank = score + distance(q, end)
      open.add(q)
    }
  }
  return []
}
function stairPos(p) {
  let d = Infinity,
    result
  for (let i = 0; i < stairs.length - 1; i++) {
    const a = stairs[i],
      b = stairs[i + 1],
      dx = b.x - a.x,
      dy = b.y - a.y
    const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1)
    const foot = mix(a, b, t)
    const error = Math.hypot(foot.x - p.x, foot.y - p.y)
    if (error < d) {
      d = error
      result = { foot, step: i + t, d }
    }
  }
  return result
}
export const isStair = (p) => p.step != null || (p.h > 0 && p.h < upper) || !walkable(p)
export function targetAt(x, y) {
  if(onRail('apartment',x,y)) return null
  const p = point(x, y, y < 557 ? upper : 0),
    s = stairPos(p)
  if (s.d < (walkable(p) ? 10 : 36)) return { ...s.foot, step: s.step }
  const dest = onFloor(p)
  return Math.hypot(dest.x - x, dest.y - y) < 69 ? dest : null
}
export function route(a, b) {
  const from = isStair(a),
    to = isStair(b)
  if (!from && !to && a.h === b.h) return floorRoute(a, b)
  const last = stairs.length - 1
  const start = from ? stairPos(a).step : a.h === upper ? last : 0
  const end = to ? stairPos(b).step : b.h === upper ? last : 0
  const path = from ? [] : floorRoute(a, stairs[start])
  const dir = start < end ? 1 : -1
  for (let i = dir > 0 ? Math.floor(start) + 1 : Math.ceil(start) - 1; (i - end) * dir < 0; i += dir)
    path.push(stairs[i])
  if (to) path.push(b)
  else path.push(stairs[end], ...floorRoute(stairs[end], b))
  return path
}
