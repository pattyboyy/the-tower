import { onRail } from './railings.js'
import { point, clamp, mix } from './navigation.js'
import { walkSurface } from './walk-surface.js'

// The water touches the cutaway edge at the left, so the deck is one
// continuous concave strip. Follow its rim from the window to the sunbeds.
export const landingHeight = 170
const ring = (coords, h = 0) => coords.map(([x, y]) => point(x, y, h))
export const deckBoundary = ring([
  [109, 644],
  [168, 640],
  [204, 610],
  [223, 566],
  [260, 575],
  [335, 535],
  [376, 514],
  [432, 507],
  [462, 516],
  [504, 519],
  [529, 512],
  [581, 487],
  [608, 480],
  [661, 504],
  [696, 514],
  [738, 518],
  [769, 544],
  [776, 579],
  [794, 599],
  [796, 625],
  [835, 638],
  [861, 656],
  [892, 673],
  [877, 700],
  [877, 724],
  [948, 760],
  [943, 777],
  [865, 735],
  [812, 757],
  [834, 789],
  [869, 805],
  [857, 823],
  [792, 865],
  [719, 838],
  [655, 872],
  [686, 929],
  [554, 1002],
  [356, 850],
  [468, 790],
  [590, 878],
  [727, 804],
  [746, 793],
  [774, 782],
  [870, 722],
  [646, 563],
  [594, 584],
  [565, 600],
  [541, 609],
  [516, 597],
  [417, 529],
  [213, 631],
  [318, 712],
  [290, 727],
  [241, 750],
])
export const column = ring([
  [531, 550],
  [535, 523],
  [568, 509],
  [606, 530],
  [604, 569],
  [570, 584],
  [546, 572],
])
export const deck = walkSurface(deckBoundary, 16, [column])
export const balconyBoundary = ring(
  [
    [495, 362],
    [511, 354],
    [578, 396],
    [668, 353],
    [693, 372],
    [698, 374],
    [698, 380],
    [711, 386],
    [726, 386],
    [783, 422],
    [790, 442],
    [776, 448],
    [679, 383],
    [570, 423],
  ],
  landingHeight,
)
export const balcony = walkSurface(balconyBoundary, 18)
export const stairTop = point(782, 439, landingHeight)
export const stairFoot = point(885, 672)
export const stairBottom = point(894, 648)
export const stairLine = [stairFoot, stairBottom, stairTop]
// Keep the last short step onto the deck as part of the same connection.
function nearestStep(x, y) {
  let best
  for (let i = 0; i < stairLine.length - 1; i++) {
    const a = stairLine[i],
      b = stairLine[i + 1],
      dx = b.x - a.x,
      dy = b.y - a.y
    const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1)
    const p = mix(a, b, t),
      d = Math.hypot(x - p.x, y - p.y)
    if (!best || d < best.d) best = { d, p, index: i + t }
  }
  return best
}
function targetAt(x, y) {
  if (onRail('pool', x, y)) return null
  const s = nearestStep(x, y)
  if (s.d < 23) return s.p
  return balcony.targetAt(x, y) ?? deck.targetAt(x, y)
}
function region(p) {
  if (p.h === landingHeight) return 2
  if (p.h === 0 && deck.walkable(p)) return 0
  return 1
}
function route(a, b) {
  const from = region(a),
    to = region(b)
  if (from === to && from !== 1) return (from === 0 ? deck : balcony).route(a, b)
  const start = from === 1 ? nearestStep(a.x, a.y).index : from
  const end = to === 1 ? nearestStep(b.x, b.y).index : to
  const path = from === 0 ? deck.route(a, stairFoot) : from === 2 ? balcony.route(a, stairTop) : []
  if ((start < 1 && end > 1) || (start > 1 && end < 1)) path.push(stairBottom)
  if (to === 1) path.push(b)
  else {
    const entry = stairLine[to]
    path.push(entry, ...(to === 0 ? deck : balcony).route(entry, b))
  }
  return path
}
export const pool = { route, targetAt }
