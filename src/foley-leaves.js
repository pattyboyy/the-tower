import { MathUtils, DynamicDrawUsage } from 'three'
import { depth, sin } from './navigation.js'

// Scattered along the edge of the painted heap, short of the cabinet and
// the tripod. Each curled leaf and its two shadow panels share one batch.
const sites = [
  [642, 352], [647, 348], [652, 355], [655, 345], [659, 351],
  [664, 356], [668, 347], [671, 342], [675, 351], [680, 355],
  [683, 348], [672, 360], [661, 339], [678, 344], [651, 359],
]
const { clamp } = MathUtils
const { cos, sin: wave, PI } = Math

export function dryLeaves({ quadBatch, rect }) {
  // Draw all shadows first. Two facets meet at the midrib and turn
  // together about the leaf's long axis as it rolls over.
  const mesh = quadBatch('dryLeaf', Array(4 * sites.length).fill(rect(663, 350, 66, 44)), 0xffcb74, 1)
  const { position, uv } = mesh.geometry.attributes
  position.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  const leaves = sites.map(([x, y], i) => {
    const leaf = { i, x, y, turn: 2.4 * i, size: 5.16 + 1.22 * cos(i * 13.51), flight: null }
    for (let side = 0; side < 2; side++) {
      for (let shadow = 0; shadow < 2; shadow++) {
        const start = 8 * (i + (1 - shadow) * sites.length) + 4 * side
        // Give each leaf a separate UV tile so the two halves agree on
        // the colour, serrations and veins, including at the central fold.
        for (let j = 0; j < 4; j++)
          uv.setXY(start + j, 2 * i + +(j === 1 || j === 2), 2 * shadow + (side + +(j > 1)) / 2)
      }
    }
    place(leaf, x, y, 0, leaf.turn, 0)
    return leaf
  })

  function place({ i, size }, x, y, lift, yaw, roll) {
    const c = cos(yaw), s = wave(yaw)
    const z = depth({ y, h: 0 })
    for (let j = 0; j < 8; j++) {
      const u = size * (j % 4 === 1 || j % 4 === 2 ? 1 : -1)
      const v = size * 0.74 * (+(j >= 4) + +(j % 4 > 1) - 1)
      const curl = Math.abs(v) * 0.37
      const across = v * cos(roll) - curl * wave(roll)
      const h = Math.max(0.08, lift + 0.2 + curl * cos(roll) + v * wave(roll))
      const px = x - 512 + c * u - s * across
      const pz = z + s * u + c * across
      position.setXYZ(i * 8 + j, px - h * 0.37, 0, pz + h * 0.42)
      position.setXYZ((i + sites.length) * 8 + j, px, h, pz)
    }
  }

  let previous
  return (time, contact, reduced) => {
    const step = contact && contact !== previous && !reduced && !contact.h
    previous = contact
    let moved = false
    for (const leaf of leaves) {
      const { i, x, y, turn } = leaf
      if (step && !leaf.flight) {
        const dx = x - contact.x, dz = (y - contact.y) / sin
        const distance = Math.hypot(dx, dz)
        if (distance < 18) {
          const power = 1 - distance / 24
          const flutter = wave(i * 7.97)
          const direction = Math.atan2(dz, dx) + 0.48 * flutter
          const reach = 10 + 15 * power
          leaf.flight = {
            start: time,
            duration: 0.46 + 0.34 * power + 0.08 * flutter,
            height: 5 + 22 * power,
            drift: -wave(contact.yaw ?? 0) * (8.4 + 5.3 * flutter),
            toX: clamp(x + reach * cos(direction), 641 + 1.4 * flutter, 683 + 1.7 * flutter),
            toY: clamp(y + reach * sin * wave(direction), 336, 361),
            spin: (i % 2 ? 1 : -1) * (1.2 + power),
          }
        }
      }
      const f = leaf.flight
      if (!f) continue
      const t = reduced ? 1 : clamp((time - f.start) / f.duration, 0, 1)
      // The first impact sheds most of the vertical energy. The second
      // short arc ends with the raised edges resting on the boards.
      const u = t < 0.75 ? t / 0.75 : (t - 0.75) * 4
      const arc = 4 * u * (1 - u) * (t < 0.75 ? 1 : 0.12)
      const progress = t * (1.7 - 0.7 * t)
      const angle = turn + progress * f.spin
      const roll = Math.sign(f.spin) * (2 * PI * Math.min(1, t / 0.75) + 1.6 * cos(i * 3.35) * arc)
      // Catch the wake behind the boot, then flutter back as the air settles.
      const lateral = arc * f.drift
      const px = clamp(x + (f.toX - x) * progress + lateral, 639, 686)
      place(leaf, px, y + (f.toY - y) * progress, f.height * arc, angle, roll)
      moved = true
      if (t === 1) {
        leaf.x = f.toX
        leaf.y = f.toY
        leaf.turn = angle
        leaf.flight = null
      }
    }
    if (moved) position.needsUpdate = true
  }
}
