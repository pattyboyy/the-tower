import { MathUtils } from 'three'
import { inside } from './navigation.js'

const { lerp, smoothstep } = MathUtils

// The pool of light and the limits of the ice use the same painted boards.
export const iceSheet = [
  169, 308, 192, 281, 435, 204, 486, 202, 563, 216, 613, 244, 615, 263, 582, 287, 403, 338, 310, 365, 234, 354,
  192, 342,
]
export const onIce = (p) => p.h === 0 && inside(iceSheet, p.x, p.y)

// One beat per transfer. Keep a flat running edge until the weight
// is on the other skate. The free knee folds as the foot circles back in.
export function pushOff(leg, beat, sprint, blend, amount, sole) {
  const drive = smoothstep(beat, 0.42, 1.09)
  const recover = smoothstep(beat, 1.14, 1.98)
  const out = drive - recover
  const kick = Math.sin(Math.PI * smoothstep(beat, 1.08, 1.98))
  const weight = smoothstep(beat, 0, 0.45) - smoothstep(beat, 0.55, 0.96)
  const spread = 5.48 + (11.6 + 4.2 * sprint) * out - 1.04 * weight
  const reach = 8.7 - 4 * weight - (22.2 + 4.5 * sprint) * out - 4 * kick
  const pitch = amount * kick * (0.32 + 0.21 * sprint)
  const lift = leg.height - sole(leg.pitch)
  leg.pitch = lerp(leg.pitch, pitch, blend)
  leg.height = sole(leg.pitch) + lerp(lift, amount * (7.1 + 4 * sprint) * kick, blend)
  leg.track = lerp(leg.track, leg.s * lerp(5.74, spread, amount), blend)
  leg.reach = lerp(leg.reach, lerp(leg.s * 3.3, reach, amount), blend)
  leg.arc = lerp(leg.arc, kick, blend)
  leg.edge = leg.s * (0.048 + 0.53 * (smoothstep(beat, 0.48, 0.86) - smoothstep(beat, 1.14, 1.68)) - 0.12 * kick)
}

// Coast to a two-foot stop. Draw the free skate back under the coat
// and turn the toes inward to brake without a walking heel strike.
export function coast(limbs, sole) {
  const poses = limbs.map((leg) => {
    const { pitch, height, reach, track, s, edge } = leg
    const lift = Math.max(0, height - sole(pitch))
    return (time) => {
      const close = smoothstep(time, 0, 0.28)
      const lower = smoothstep(time, 0, 0.19)
      leg.reach = lerp(reach, s * 3.3, close)
      leg.track = lerp(track, s * 5.74, close)
      leg.edge = lerp(edge ?? 0, -s * 0.28, smoothstep(time, 0, 0.14))
      leg.pitch = pitch * (1 - lower)
      leg.height = sole(leg.pitch) + lift * (1 - lower)
    }
  })
  let elapsed = 0
  return (dt, left) => {
    elapsed += dt
    for (const pose of poses) pose(elapsed)
    return elapsed >= 0.28 && !left
  }
}

// The shoulders turn against the hips. The free arm trails the push,
// then sweeps forward as the knee returns under the coat.
export function balance(leg, phase, sprint, blend, bank, quiet) {
  const { arm, forearm, hand, s } = leg
  const sweep = s * Math.cos(phase - 0.38)
  const open = (quiet ? 0.57 : 0.84) + 0.21 * sweep - 0.12 * sprint
  arm.rotation.x = lerp(arm.rotation.x, 0.21 + (0.38 + 0.27 * sprint) * sweep, blend)
  arm.rotation.z = lerp(arm.rotation.z, s * open - 0.25 * bank, blend)
  arm.rotation.y = lerp(arm.rotation.y, -s * 0.18, blend)
  forearm.rotation.x = lerp(forearm.rotation.x, -0.51 - 0.28 * sprint + 0.25 * sweep, blend)
  forearm.rotation.z = lerp(forearm.rotation.z, 0.24 * s, blend)
  hand.rotation.z = lerp(hand.rotation.z, -s * 0.18, blend)
}
