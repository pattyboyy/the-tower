import { dark, shut } from '../src/locks.js'
import { locations, stops } from '../src/locations.js'

// Every room he can get to on foot, by crossing or by a lit lift button.
// With `hidden` off he uses only the passages a porter knows already: the
// six that are signed, and any that have been found or shown to him. With
// `hidden` set to 'none' he uses doors and the lift and no passage at all.
export function reach(p, from = 'apartment', hidden = true) {
  const seen = new Set([from])
  const queue = [from]
  for (const room of queue) {
    const next = []
    for (const d of locations[room].doors) {
      if (d.elevator) {
        for (const [floor, to] of stops) if (to !== room && !dark(p, floor)) next.push(to)
      } else if (
        !(d.link && hidden === 'none') &&
        !shut(p, d, room) &&
        (hidden || !d.link || d.link.signed || p.routes?.includes(d.link.id))
      )
        next.push(d.to)
    }
    for (const to of next)
      if (!seen.has(to)) {
        seen.add(to)
        queue.push(to)
      }
  }
  return seen
}
