import { coast, pushOff } from './glide.js'
import * as T from 'three'
import { clamp, distance, depth } from './navigation.js'

const { lerp, smoothstep } = T.MathUtils
const pi = Math.PI
export const walkSpeed = 117
export const runSpeed = 224

// Ease the speed along the existing route, never rounding a path through
// a wall. A short look ahead lets the porter turn his head before a bend.
export function routeMotion() {
  let speed = 0
  return (p, path, scale, running, dt, library = false) => {
    if (!path.length) {
      speed = 0
      return { distance: 0, remaining: 0 }
    }
    let total = 0,
      previous = p
    for (const next of path) {
      total += distance(previous, next) / scale
      previous = next
    }
    const first = path[0]
    const span = distance(p, first) / scale
    const onStairs = Math.abs(first.h - p.h) > 0.01
    const cruise = running ? runSpeed : walkSpeed
    let limit = onStairs ? (running ? 139 : 95) : cruise
    // Slow before the first grip, including when running to the ladder.
    if (library) {
      const pace = running ? 64 : 47
      if (onStairs) limit = pace
      else if (path[1] && first.h !== path[1].h)
        limit = Math.min(limit, Math.sqrt(pace * pace + 2 * 570 * span))
    }
    let turn = 0
    if (path.length > 1 && span < 32) {
      const next = path[1]
      const a = Math.atan2(first.x - p.x, depth(first) - depth(p))
      const b = Math.atan2(next.x - first.x, depth(next) - depth(first))
      const bend = Math.atan2(Math.sin(b - a), Math.cos(b - a))
      const near = 1 - smoothstep(span, 0, running ? 31 : 19)
      limit *= 1 - 0.47 * near * smoothstep(Math.abs(bend), 0.4, 2.6)
      turn = bend * near * 0.49
    }
    const accel = running ? 890 : 690
    const brake = running ? 990 : 720
    const target = Math.min(limit, Math.sqrt(2 * brake * total))
    const end = clamp(target, speed - brake * dt, speed + accel * dt)
    const travel = ((speed + end) * dt) / 2
    speed = travel >= total ? 0 : end
    return {
      distance: travel * scale,
      remaining: Math.max(0, total - travel),
      turn: travel < span ? turn : 0,
    }
  }
}

// Step lengths in unscaled model space. One beat goes from the contact of
// one heel to the contact of the other. Walking overlaps the support phases,
// running leaves both feet clear of the floor between pushes.
const walk = { step: 48, support: 1.17, strike: 0.47, heel: -0.22, toe: 0.61 }
const run = { step: 72, support: 0.64, strike: 0.2, heel: -0.1, toe: 0.62 }
const stairs = { step: 32, support: 1.1, strike: 0.42, heel: -0.06, toe: 0.45 }

// Cubic Hermite segment with velocities in units per normalized swing.
// Position and velocity match on both sides of each key, including contact.
function curve(t, duration, a, b, va = 0, vb = 0) {
  const u = t / duration
  return lerp(a, b, u * u * (3 - 2 * u)) + t * (1 - u) * ((1 - u) * va - u * vb)
}

// Rotate about the heel or the toe, keeping the supporting edge stationary.
function roll(pitch) {
  return (pitch < 0 ? -6 : 13.36) * (1 - Math.cos(pitch)) + 6 * Math.sin(pitch)
}

function ankle(leg, cycle, gait, sprint, climb, slope, amount) {
  const { step, strike, support, heel, toe } = gait
  const front = step * strike,
    back = front - step * support
  const push = support * 0.35
  const release = (1.8 * toe) / push
  let pitch,
    reach,
    clearance = 0
  if (cycle < support) {
    const contact = cycle / support
    pitch =
      heel * (1 - smoothstep(contact, 0, 0.175)) + toe * Math.max(0, 1 - (support - cycle) / push) ** 1.8
    reach = front - step * cycle + roll(pitch)
  } else {
    const t = (cycle - support) / (2 - support)
    const velocity = -step * (2 - support)
    const low = back + roll(toe),
      high = front + roll(heel)
    // After pushing off, the heel folds up behind the hip. The knee
    // leads the boot forward, then the shin opens before heel strike.
    const recovery = lerp(0.092, 0.155, sprint)
    const takeoff = velocity + (13.36 * Math.sin(toe) + 6 * Math.cos(toe)) * release * (2 - support)
    const extension = lerp(0.885, 0.855, sprint)
    const trail = low + Math.min(0, takeoff) * recovery * 0.54
    const lead = high - velocity * (1 - extension) * 0.52
    if (t < recovery) reach = curve(t, recovery, low, trail, takeoff, 0)
    else if (t < extension) reach = curve(t - recovery, extension - recovery, trail, lead)
    else reach = curve(t - extension, 1 - extension, lead, high, 0, velocity)

    const fold = lerp(0.76, 1.13, sprint) - 0.26 * climb
    pitch =
      t < 0.18
        ? curve(t, 0.18, toe, fold, release * (2 - support), 0)
        : lerp(fold, heel, smoothstep(t, 0.18, 0.83))
    const lift = Math.sin(pi * t)
    clearance =
      lift *
      (2.17 +
        9 * sprint +
        8.6 * climb +
        (1.18 + 1.65 * sprint) * Math.cos(2 * pi * t) +
        3.35 * sprint * Math.cos(pi * t))
  }
  leg.pitch = pitch * amount
  leg.reach = lerp(leg.s * 3.3, reach, amount)
  leg.height = sole(leg.pitch) + amount * (clearance + reach * slope)
  leg.arc = Math.sin(pi * Math.max(0, (cycle - support) / (2 - support)))
}

function sole(pitch) {
  return 6 * Math.cos(pitch) + (pitch < 0 ? -6 : 13.36) * Math.sin(pitch)
}

// As the route runs out, finish with two staggered steps. Keep the boot
// coordinates relative to the destination to avoid pulling both feet
// backwards as the torso eases to rest.
function finishStride(limbs, remaining, sprint) {
  // Finish the current swing first. If both heels are up, catch the
  // weight on the leading foot and bring the trailing one underneath.
  const lead = limbs.reduce((a, b) => (a.reach > b.reach ? a : b))
  const first = lead.arc > 0 || lead.reach > remaining + 3 ? lead : (limbs.find((l) => l.arc > 0) ?? lead)
  const poses = limbs.map((leg) => {
    const landing = leg === first
    const pitch = leg.pitch
    const clearance = Math.max(0, leg.height - sole(pitch))
    const start = leg.reach - remaining
    const end = leg.s * 3.3
    const lift = Math.min(1, Math.abs(end - start) / 15)
    const delay = landing ? 0 : lerp(0.077, 0.043, sprint)
    const duration = landing ? lerp(0.135, 0.115, sprint) : 0.26
    const x = leg.track
    return (elapsed, left) => {
      const t = clamp((elapsed - delay) / duration, 0, 1)
      const u = t * t * (3 - 2 * t)
      const arc = Math.sin(t * pi) * lift
      const travel = left + lerp(start, end, u)
      // The heel can rise before the toe leaves its original spot.
      const push = smoothstep(-travel, 17, 36)
      leg.pitch = lerp(pitch, 0, u) + arc * (landing ? -0.04 : 0.35)
      if (!landing) leg.pitch = Math.max(leg.pitch, 0.65 * push * smoothstep(elapsed, 0, 0.082))
      leg.reach = travel + roll(leg.pitch) - roll(pitch) * (1 - u)
      leg.track = lerp(x, leg.s * 5.74, u)
      // Open the knee rather than pulling the whole body downward
      // when a long final stride leaves a boot far behind.
      leg.height = sole(leg.pitch) + clearance * (1 - u) + arc * (landing ? 1.4 : 3.2)
      if (leg.reach < 0) {
        const extension = Math.max(0, lerp(51, 54.75, smoothstep(elapsed, 0, 0.14)) - leg.height)
        const bound = -Math.sqrt(49.6 ** 2 - extension ** 2)
        const overlap = Math.max(0, 3 - Math.abs(bound - leg.reach))
        leg.reach = Math.max(leg.reach, bound) + (overlap * overlap) / 12
      }
    }
  })
  let elapsed = 0
  return (dt, left) => {
    elapsed += dt
    for (const pose of poses) pose(elapsed, left)
    return elapsed >= 0.36 && !left
  }
}

// Two-bone solve in the plane between hip and ankle. Lateral weight
// transfer moves the pelvis independently of the planted boot. Cancel
// the shin rotation at the ankle so the soles stay level on the ground.
const up = new T.Vector3(0, 1, 0)
const across = new T.Vector3(1, 0, 0)
function bend(leg, height, amount, sprint, skating) {
  const { hip, knee, foot, reach, pitch, side, s } = leg
  hip.position.y = height + leg.drop
  const down = hip.position.y - leg.height
  const z = reach - hip.position.z
  const span = Math.hypot(down, side)
  const angle = Math.acos(clamp((span * span + z * z - 26 * 26 - 24 * 24) / (2 * 26 * 24), -1, 1))
  const thigh = -Math.atan2(z, span) - Math.atan2(24 * Math.sin(angle), 26 + 24 * Math.cos(angle))
  hip.rotation.set(thigh, 0, Math.atan2(side, down), 'ZXY')
  knee.rotation.x = angle
  leg.toeOut = s * lerp(0.17, 0.084 - 0.048 * sprint, amount)
  if (skating) leg.toeOut = lerp(leg.toeOut, leg.edge ?? 0, skating)
  foot.quaternion
    .copy(hip.quaternion)
    .multiply(knee.quaternion)
    .invert()
    .multiply(leg.orientation.setFromAxisAngle(up, leg.toeOut))
    .multiply(leg.orientation.setFromAxisAngle(across, pitch))
}

export function gaitCycle(limbs) {
  const gait = { ...walk }
  for (const leg of limbs) leg.orientation = new T.Quaternion()
  let glide = 0,
    beat = 0.5,
    amount = 0,
    sprint = 0,
    climb = 0,
    slope = 0
  let steps = 0,
    settle,
    previousRemaining = Infinity
  // `stance` carries a standing weight shift: the pelvis moves over one
  // planted boot, the supporting hip rises and the free knee relaxes.
  // Its `lift` raises the boot on side `foot` for a pivot step.
  return function advance(
    distance,
    running,
    climbing,
    grade,
    dt,
    remaining = distance ? Infinity : 0,
    rail,
    stance,
    ice = false,
  ) {
    const moving = distance > 1e-6
    if (!amount) glide = Number(ice)
    const blend = (rate) => 1 - Math.exp(-dt * rate)
    if (remaining > previousRemaining + 0.01 || climbing) settle = null
    if (!settle && !climbing && amount > 0.43 && remaining < lerp(12, 17, sprint) && previousRemaining > 0)
      settle = ice && glide > 0.5 ? coast(limbs, sole) : finishStride(limbs, remaining + distance, sprint)
    previousRemaining = remaining
    const speed = dt > 0 && dt < 0.25 ? distance / dt : moving ? (running ? runSpeed : walkSpeed) : 0
    const fast = running && !climbing ? smoothstep(speed, walkSpeed * 0.83, runSpeed * 0.93) : 0
    sprint = lerp(sprint, fast, blend(moving ? 13 : 9))
    climb = lerp(climb, Number(climbing), blend(15))
    slope = lerp(slope, climbing ? grade : 0, blend(16))
    amount = lerp(amount, moving ? smoothstep(speed, 0, walkSpeed * 0.78) : 0, blend(moving ? 18 : 15))
    if (amount < 0.001 && !moving) {
      amount = 0
      beat = 0.5
    }
    if (amount > 0.99999) amount = 1
    for (const key in gait) gait[key] = lerp(lerp(walk[key], run[key], sprint), stairs[key], climb)
    // Only the pose changes on ice. Route motion still sets the
    // speed, distance to the stop and position on every frame.
    glide = climbing ? 0 : lerp(glide, Number(ice), blend(14))
    if (glide < 0.001) glide = 0
    if (glide > 0.999) glide = 1
    const skating = glide * amount
    const length = glide ? lerp(gait.step, 92 + 39 * sprint, glide) : gait.step
    beat = (beat + distance / length) % 2
    const phase = beat * pi
    const swing = Math.cos(phase)
    const shift = Math.sin(phase - 0.13)
    const load = Math.cos(2 * (phase - pi * lerp(0.14, 0.265, sprint)))
    const lateral = amount * shift * lerp(lerp(1.95, 1.13, sprint), 4.62, glide)
    let height = lerp(
      55.36,
      lerp(53.28, 52.33, sprint) - lerp(1.16, 3.36, sprint) * load - 1.4 * climb,
      amount,
    )
    if (skating) height = lerp(height, 50.1 - 2.5 * sprint - 1.46 * Math.cos(2 * phase - 0.62), skating)
    const still = stance ? 1 - amount : 0
    if (still) height -= stance.sink * still
    if (settle) {
      if (settle(dt, remaining) && !amount) settle = null
      for (const leg of limbs) leg.plant = null
    } else {
      for (const leg of limbs) {
        const cycle = (beat + (leg.s < 0 ? 1 : 0)) % 2
        ankle(leg, cycle, gait, sprint, climb, slope, amount)
        if (still && stance.lift && leg.s === stance.foot) leg.height += stance.lift * still
        leg.track = leg.s * lerp(5.74, 4.14 - 0.88 * sprint + leg.arc * (1.37 + 1.38 * sprint), amount)
        // During acceleration, changing stride length would otherwise slide
        // the loaded boot. Release the correction as the heel peels up.
        if (moving && !climbing && cycle < gait.support) {
          const natural = leg.reach - roll(leg.pitch)
          const planted = leg.plant == null ? natural : leg.plant - distance
          leg.plant = lerp(planted, natural, smoothstep(cycle / gait.support, 0.51, 1))
          leg.reach = leg.plant + roll(leg.pitch)
        } else leg.plant = null
        if (skating) pushOff(leg, cycle, sprint, glide, amount, sole)
      }
    }
    for (const leg of limbs) {
      const { s, hip } = leg
      // Stop the toe or heel at a post before solving the knee. Preserve
      // sole clearance when an uphill or downhill step gets shortened.
      if (rail) {
        const previous = leg.reach
        leg.reach = clamp(previous, Math.min(-3.3, 7 - rail.behind), Math.max(3.3, rail.ahead - 14))
        leg.height += (leg.reach - previous) * slope * amount
      }
      leg.drop = s * amount * shift * (0.62 - 0.29 * sprint) + (still ? s * stance.tilt * still : 0)
      hip.position.x = lateral + (still ? stance.x * still : 0) + s * 5.74
      hip.position.z = s * amount * (1.12 + 0.57 * sprint) * Math.cos(phase + 0.23)
      leg.side = leg.track - hip.position.x
      const z = leg.reach - hip.position.z
      const limit = leg.height + Math.sqrt(Math.max(0, 49.86 ** 2 - z * z - leg.side * leg.side)) - leg.drop
      // A soft reach limit avoids a snap to a straight knee at full extension.
      const overlap = Math.max(0, 1.5 - Math.abs(limit - height))
      height = Math.min(height, limit) - (amount * overlap * overlap) / 6
    }
    let landing
    for (const leg of limbs) {
      bend(leg, height, amount, sprint, skating)
      const airborne = settle || skating ? leg.height > sole(leg.pitch) + 0.12 : leg.arc > 0 && amount > 0.15
      if (leg.airborne && !airborne && (moving || settle)) landing = leg
      leg.airborne = airborne
    }
    if (landing) steps++
    return { phase, amount, sprint, slope, swing, shift, load, lateral, height, steps, landing, skating }
  }
}
