import { Color, Vector3 } from 'three'
import { world, point } from '../navigation.js'
import { sin, cos, PI, ease, lerp, fold, ink, ivory, gold, stripe } from './workshop.js'

// Measured in model units so the same step clears the floor on every print.
// Start and end with both feet together. Each planted ankle stays fixed in
// world space until the opposite foot takes the weight.
export function walkLine(root, person, x, y, pace = 0.39) {
  return path(root.scale.x, person.look, point(x, y, person.look.h), pace, root)
}
// A partner can sample the same timeline without moving their own root.
export function pairedWalk(from, to, pace, wait, home) {
  return (scale, walker) => {
    const route = path(scale, point(...from), point(...to), pace, walker)
    // The return visit can include a long check or just a quick stop.
    // Both roles resolve the same visit without relying on update order.
    const extras = [0, 3.87, 1.24, 5.17, 2.42]
    const base = 2 * (route.trip + 0.98) + wait + home
    const period = extras.reduce((sum, n) => sum + base + n, 0)
    function visitAt(t) {
      let local = t % period,
        i = 0
      while (i < extras.length - 1 && local >= base + extras[i]) local -= base + extras[i++]
      return { visit: Math.floor(t / period) * extras.length + i, extra: extras[i], local, start: t - local }
    }
    function run(t) {
      const { visit, extra, local } = visitAt(t)
      const step = route.run(local, wait, home + extra, 0, PI, visit)
      return { ...step, visit, extra }
    }
    return { yaw: route.yaw, trip: route.trip, wait, run, visitAt }
  }
}
// Width, toe clearance, lateral transfer, shoulder swing, leading foot,
// cadence offset and habitual stance. A load changes the whole gait.
const gaits = {
  Nadia: [5.77, 1.72, 1.57, 0.106, -1, 1.46, 0.86],
  Noor: [6.09, 2, 1.81, 0.062, 1, 3.51, 1.43],
  Petra: [6.29, 2.21, 1.92, 0.081, -1, 2.1, -1.7],
  Sora: [5.22, 1.42, 1.12, 0.037, 1, 0.31, 0.84],
  Fern: [6.84, 2.4, 2.24, 0.072, -1, 4.42, -2.07],
  Pearl: [6.65, 1.87, 2.16, 0.049, 1, 0.35, 1.76],
  Olaf: [7.12, 2.77, 2.44, 0.132, -1, 1.7, -2.63],
  Raoul: [5.48, 2.21, 1.44, 0.068, 1, 2.35, 2.15],
  Frank: [6.28, 2.06, 2.07, 0.084, -1, 4.1, -3.6],
  Benji: [6.24, 2.62, 1.92, 0.054, -1, 3.77, -1.9],
  Milo: [5.83, 2.01, 1.76, 0.102, 1, 5.46, 2.84],
  Leon: [7.62, 1.63, 1.7, 0.058, 1, 1.12, -2.9],
}

// Maximum sideways clearance, in model units. Sara carries two full
// vessels down a narrow galley. Keep her on the surveyed centre line.
const clearanceByRoute = {
  Nadia: 2,
  Noor: 1.6,
  Petra: 3,
  Sora: 0,
  Fern: 5,
  Pearl: 6,
  Olaf: 11,
  Raoul: 9,
  Frank: 4,
  Benji: 7,
  Milo: 10,
}

// Travel time is shared with the partner. Warp the phase inside the trip
// only. Slower starts and finishes leave the cue at the far end exact.
function path(scale, origin, destination, pace, root) {
  const start = new Vector3(...world(origin)),
    end = new Vector3(...world(destination))
  const yaw = Math.atan2(end.x - start.x, end.z - start.z)
  const length = start.distanceTo(end) / scale
  const count = 1 + Math.max(1, Math.ceil(length / 32), Math.round(length / 26)),
    step = length / (count - 1)
  const trip = count * pace
  const [width, clearance, sway, twist, lead, seed, stagger] = gaits[root?.userData.profile] ?? gaits.Benji
  const room = Math.min(clearanceByRoute[root?.userData.profile] ?? 0, length * 0.052)
  const gait = {}
  if (root) root.userData.gait = gait

  function run(t, wait, home, look = 0, departure = PI - look, visit = 0) {
    if (root) root.userData.gait = gait
    const pivot = 0.98,
      period = 2 * (trip + pivot) + wait + home
    const u = t % period,
      away = u - trip,
      back = away - wait - pivot,
      stop = back - trip
    if (!root) return { away, back, stop, period }
    const returning = back >= 0
    const after = returning ? stop : away
    const duration = returning ? home : wait
    const address = returning ? 0 : look
    const local = returning ? back : u
    const turnTime = (after - duration) / pivot
    const turn = ease(turnTime, 0, 1)
    const faceTime = after / 0.88
    const face = ease(faceTime, 0, 1)
    const exit = returning ? PI : departure
    const angle = address * face + exit * turn
    const anticipates = (clock, arc) => arc * (ease(clock, -0.22, 0.81) - ease(clock, 0, 1))
    const leadTurn = anticipates(faceTime, address) + anticipates(turnTime, exit)
    const raw = Math.min(count, local / pace),
      fraction = raw / count
    const rhythm = seed + 2.4 * visit + (returning ? 0.91 : 0)
    const noise = 0.083 * sin(rhythm + 1.17 * raw) + 0.059 * sin(seed + raw * 0.66) + 0.17 * cos(rhythm)
    const phase = raw - 0.185 * sin(2 * PI * fraction) + noise * sin(PI * fraction) ** 2
    const i = Math.min(count - 1, Math.floor(phase)),
      f = phase - i
    const sign = lead * (i % 2 ? -1 : 1)
    const travel = ease(phase, 0, 1.25) * (1 - ease(phase, count - 1.21, count))
    const progress =
      i +
      (i === 0 ? 0.5 * f * f : f - 0.5 - (i === count - 1 ? 0.5 * f * f : 0)) -
      0.017 * sin(2 * PI * f) * travel
    // Bend the line between marks, with zero slope at both ends. Measure
    // lateral displacement relative to the direction of travel on each leg.
    const bend = room * (0.23 + 0.77 * sin(seed + visit * 1.82))
    const lane = (k) => bend * sin((PI * k) / (count - 1)) ** 2
    const bearing = (k) => Math.atan2(PI * bend * sin((2 * PI * k) / (count - 1)), length)
    const sideways = lane(progress)
    const steering = bearing(progress)
    const direction = yaw + (returning ? PI : 0)
    root.position.lerpVectors(start, end, returning ? 1 - progress / (count - 1) : progress / (count - 1))
    root.position.x += scale * sideways * cos(direction)
    root.position.z -= scale * sideways * sin(direction)
    root.rotation.y = direction + steering + angle

    // Footprints are specified in the floor frame. A service turn takes
    // two steps and a full reversal takes four. Each planted shoe holds
    // both position and orientation while the other one comes around.
    function pivotFoot(s, clock, arc, beats) {
      if (!arc) return [0, 0]
      const beat = clock * beats
      let heading = 0,
        height = 0
      for (let n = s * arc > 0 ? 0 : 1; n < beats; n += 2) {
        const q = ease(beat, n + 0.008, n + 0.992)
        const destination = (k) => (k < 0 ? 0 : k >= beats - 2 ? 1 : (k + 1.34) / beats)
        heading += arc * (destination(n) - destination(n - 2)) * q
        height += sin(PI * q) * (3.51 + 0.38 * s)
      }
      return [heading, height]
    }
    function foot(s) {
      const moving = sign === s
      const from = moving ? Math.max(0, i - 1) : i,
        to = moving ? Math.min(i + 1, count - 1) : i
      // Roll off the ball of the foot, swing past the supporting foot and
      // settle on the heel. The pivot stays fixed through double support.
      const swing = moving ? ease(f, 0.115, 0.929) : 0
      const toe = moving ? ease(f, 0.018, 0.274) * (1 - ease(f, 0.274, 0.704)) : 0
      const heel = moving ? ease(f, 0.569, 0.851) * (1 - ease(f, 0.851, 0.994)) : 0
      const pitch = 0.367 * toe - 0.166 * heel
      const contact = pitch > 0 ? 13.18 : -5.88
      const lift = contact * sin(pitch) + 5.6 * (cos(pitch) - 1) + clearance * sin(PI * swing)
      const advance = contact * (1 - cos(pitch)) + 5.6 * sin(pitch)
      const [faceFoot, adjust] = pivotFoot(s, faceTime, address, Math.abs(address) > 1.72 ? 4 : 2)
      const [turnFoot, swivel] = pivotFoot(s, turnTime, exit, Math.abs(exit) > 1.72 ? 4 : 2)
      // Sample the actual landing sites, then undo the moving frame of
      // the pelvis. The support foot never follows the curve under load.
      const dx = lerp(lane(from), lane(to), swing) - sideways
      const dz = (lerp(from, to, swing) - progress) * step
      const delta = lerp(bearing(from), bearing(to), swing) - steering + faceFoot + turnFoot - angle
      const spread = width + 0.84 * sin(PI * swing) + 0.34 * (adjust + swivel)
      const stance = (k) => (k === 0 || k === count - 1 ? stagger : 0)
      const offset = s * lerp(stance(from), stance(to), swing)
      const heading = delta + s * (0.092 + 0.066 * sin(PI * swing))
      return [
        dx * cos(steering) -
          dz * sin(steering) +
          s * spread * cos(delta) +
          offset * sin(delta) +
          advance * sin(heading),
        5.6 + lift + adjust + swivel,
        dx * sin(steering) +
          dz * cos(steering) -
          s * spread * sin(delta) +
          offset * cos(delta) +
          advance * cos(heading),
        heading,
        pitch,
      ]
    }

    const settle = ease(after, 0.09, 0.58) * (1 - ease(turnTime, -0.37, -0.04))
    const armPhase = PI * phase - 0.23
    const sweep = -lead * cos(armPhase) * travel
    const pulse = sin(PI * f)
    const swivel =
      Math.sign(exit) * sin((Math.abs(exit) > 1.72 ? 4 : 2) * PI * Math.min(1, Math.max(0, turnTime))) +
      (address
        ? Math.sign(address) *
          sin((Math.abs(address) > 1.72 ? 4 : 2) * PI * Math.min(1, Math.max(0, faceTime)))
        : 0)
    const load = sin(seed + 1.08 * t)
    const shift = -sign * sway * pulse - 0.98 * swivel + settle * (0.74 * load - 0.81 * lead)
    const bob =
      1.42 +
      travel * (0.14 - 1.24 * cos(2 * PI * (f - 0.069))) -
      0.71 * swivel ** 2 -
      0.53 * pulse * (1 - travel) +
      0.15 * load * settle
    const sightLine = bearing(Math.min(count - 1, progress + 1.34)) - steering
    const ready = sin(PI * ease(turnTime, -0.46, 0.13))
    gait.hip = -0.116 * sweep - 0.032 * shift
    gait.shoulders = twist * sweep + 0.34 * leadTurn + 0.35 * sightLine * travel
    gait.lean =
      0.052 * travel +
      0.057 * sin(PI * ease(phase, 0, 1.38)) -
      0.043 * sin(PI * ease(phase, count - 1.18, count))
    gait.look = 0.73 * leadTurn - 0.79 * gait.shoulders + sightLine * travel + 0.14 * ready * Math.sign(exit)
    gait.nod = 0.019 * sin(2 * PI * f - 0.68) * travel + 0.065 * ready
    gait.roll = -0.021 * shift - 0.041 * leadTurn - 0.24 * sightLine * travel
    const lag = -lead * cos(armPhase - 0.54) * travel
    return { u, away, back, stop, turn, foot, sweep, bob, shift, period, lag, travel, leadTurn }
  }
  return { run, yaw, trip }
}
// Each mark is [x, y, work facing, seconds on task]. A shift is a
// sequence of visits, so a trip past the same mark can have a new purpose.
// Build it once, sample by absolute time and keep both feet down at joins.
export function stations(root, pace, marks, order) {
  root.userData.walks = true
  const shortest = (a) => Math.atan2(sin(a), cos(a))
  const legs = order.map((station, i) => {
    const [x, y, facing, dwell] = marks[station]
    const from = marks[order.at(i - 1)]
    const route = path(
      root.scale.x,
      point(from[0], from[1]),
      point(x, y),
      pace * (1 + 0.056 * sin(i * 3.82)),
      root,
    )
    return { route, station, facing, dwell }
  })
  let period = 0
  for (const [i, leg] of legs.entries()) {
    const next = legs[(i + 1) % legs.length]
    leg.arrival = shortest(leg.facing - leg.route.yaw)
    leg.departure = shortest(next.route.yaw - leg.facing)
    leg.start = period
    leg.wait = 0.9 + leg.dwell + 0.45 * (1 - cos(i * 2.46))
    period += leg.route.trip + leg.wait + 0.98
    leg.end = period
  }
  const at = (t) => (t + legs[0].route.trip + 0.9) % period
  const round = (t) => {
    const clock = at(t)
    const leg = legs.find((l) => clock < l.end)
    const { route, station, wait, arrival, departure } = leg
    const visit = legs.indexOf(leg) + order.length * Math.floor((t + legs[0].route.trip + 0.9) / period)
    const step = route.run(clock - leg.start, wait, 0, arrival, departure, visit)
    const u = step.away - 0.9
    // Slow to inspect or hurry through a familiar task. Drive props and
    // hands from the same clock, leaving both ends of the action intact.
    const accent = 0.065 * sin(visit * 2.4 + station)
    const work = u >= 0 && u < leg.dwell ? u + leg.dwell * accent * sin((PI * u) / leg.dwell) ** 2 : -100
    return { ...step, station, visit, work, at: (index) => (index === station ? work : -100) }
  }
  // Just arrived and facing his work, he can go on from there by way of
  // another station: how far to move the clock to where the next one is `to`.
  round.divert = (t, to) => {
    const clock = at(t)
    const i = legs.findIndex((l) => clock < l.end)
    const next = legs.findIndex(
      (l, j) => l.station === legs[i].station && legs[(j + 1) % legs.length].station === to,
    )
    if (next < 0) return 0
    return legs[next].start + legs[next].route.trip - legs[i].start - legs[i].route.trip
  }
  return round
}
export function jacket(body, c, hem = -5, w = 1) {
  body.loft(
    c,
    [
      [hem, 12.6 * w, 9.4],
      [hem + 2, 12.9 * w, 9.6],
      [1, 11.9 * w, 8.4],
      [10, 10.6 * w, 7.9],
      [20, 12.8 * w, 9.45, 0.7],
      [27, 14 * w, 8.72],
      [30, 12 * w, 7.96],
      [34, 5.58, 5.64],
    ],
    24,
    fold,
  )
}
export function snaps(m, c = gold, x = 0) {
  for (const y of [2, 8, 14, 20, 26]) {
    const z = m.chest(x, y)
    m.oval(ink, x, y, z, 0.81, 0.84, 0.22)
    m.oval(c, x, y, z + 0.25, 0.71, 0.73, 0.43)
    for (const dx of [-0.18, 0.18]) m.oval(ink, x + dx, y, z + 0.657, 0.079, 0.093, 0.047, 0, 6)
  }
}
export function braid(m, c, x, y, z, n, lean) {
  // Three interleaved lengths, tapering into the ribbon.
  for (let band = 0; band < 3; band++) {
    const path = Array.from({ length: n * 3 + 1 }, (_, i) => {
      const t = i / 3,
        a = t * PI + (band * 2 * PI) / 3
      const w = 1 - (0.32 * t) / n
      return [x + 1.22 * sin(a) * w, y - 2.9 * t, z - lean * t + 0.79 * sin(2 * a) * w, w]
    })
    m.stroke(c, path, 1.36, [0, 0, 1], 0.89, 8)
    m.stroke(
      new Color(c).lerp(new Color(0xf7c783), 0.071),
      path.map(([x, y, z, w]) => [x, y, z + 1.13 * w, w]),
      0.093,
    )
  }
  stripeAt(m, 0xbb3530, x, y - n * 2.9 + 1, z - (n - 1) * lean)
}
function stripeAt(m, c, x, y, z) {
  m.oval(c, x, y, z, 2.3, 1.34, 2.47)
}
export function moustache(m, c) {
  const [width, thick, tip] = {
    Lucian: [4.32, 0.47, 0.16],
    Raoul: [5.61, 0.81, 1.21],
    Frank: [3.93, 0.71, -0.62],
    Otto: [4.91, 0.85, 0.43],
    Olaf: [5.4, 1.13, -0.86],
    Torsten: [3.4, 0.38, -0.22],
  }[m.userData.profile]
  for (const s of [-1, 1]) {
    const path = [
      [s * 0.06, 2.52, 7.46, 0.52],
      [s * 1.46, 2.55, 7.46],
      [s * width * 0.63, 2.19, 6.98, 0.87],
      [s * width * 0.87, 1.92 + 0.29 * tip, 6.47, 0.51],
      [s * width, 1.97 + tip, 6.1, 0.04],
    ]
    m.stroke(c, path, thick, [0, 0, 1], 0.96, 10)
    for (let j = -1; j <= 1; j++)
      m.stroke(
        new Color(c).lerp(new Color(0xf0bc83), j === 0 ? 0.075 : 0.032),
        path.map(([x, y, z, w = 1]) => [x, y + j * w * thick * 0.48, z + 0.95 * thick * w, w]),
        0.072,
      )
  }
}
export function tie(body, c, wing = false) {
  const neck = body.chest(0, 30) + 1.21
  if (wing)
    for (const s of [-1, 1]) {
      const wingRows = [
        [-2.62, 4.61, 5.28],
        [-2.16, 3, 5.68],
        [-1.16, 0.81, 5.8],
        [0, 0.5, 5.73],
        [1.5, 1.26, 5.72],
        [2.67, 3.51, 5.48],
        [2.95, 4.72, 5.17],
      ]
      body.panel(
        c,
        wingRows.map(([y, a, b]) =>
          [0, 0.33, 0.66, 1].map((u) => [
            s * lerp(a, b, u),
            30 + y,
            neck + 0.42 - 0.49 * u + 0.29 * cos(3 * y),
            0.91 + 0.2 * cos(3 * y),
          ]),
        ),
      )
      body.stroke(
        c,
        [
          [s * 0.67, 30, neck + 0.64],
          [s * 2.72, 30.18, neck + 0.68],
          [s * 5.61, 30.43, neck, 0.07],
        ],
        0.51,
      )
    }
  else
    body.panel(
      c,
      [
        [30, 1.23],
        [27, 1.24],
        [24, 1.47],
        [21, 1.61],
        [18, 1.74],
        [14, 1.91],
        [12, 0.11],
      ].map(([y, w]) =>
        [-1, 0, 1].map((u) => [u * w, y, body.chest(u * w, y) + 1 - 0.29 * Math.abs(u), 1 + 0.16 * u]),
      ),
    )
  body.oval(c, 0, 30, neck + 0.68, 1.61, 1.52, 1.02)
}
export function cuff(arm, c = ivory) {
  stripe(arm, c, -14, 3.52, 3.72, 0.66)
  stripe(arm, c, -12.6, 3.58, 3.76, 0.57)
}
export function workBoot(foot, c = ink) {
  stripe(foot, c, 1, 4.41, 5.49, 5)
  stripe(foot, 0xaf6933, 5, 4.61, 5.57, 1.41)
}

// Follow the jacket through its changes in depth, including the belt.
// The free end falls forward below the coat instead of cutting into it.
export function apron(body, color, thread, top, bottom, halfWidth) {
  const heights = [
    top,
    ...[22, 20, 16, 12, 10, 8, 5, 1, -3, -6, -8, -10, -12, -14].filter((y) => y < top && y > bottom),
    bottom,
  ]
  const surface = (u, y) => {
    const x = u * lerp(halfWidth, 11, (top - y) / (top - bottom))
    const tail = ease(-y, 0, -bottom)
    return [x, y, body.chest(x, y) + 1.04 + tail * 2.18, 0.96 + 0.075 * sin(u * 12 + tail)]
  }
  body.panel(
    color,
    heights.map((y) => Array.from({ length: 15 }, (_, i) => surface((i - 7) / 7, y))),
  )
  for (const side of [-1, 1]) {
    const edge = heights.map((y) => surface(side * 0.95, y))
    body.stroke(thread, edge, 0.106)
    if (top > 20) {
      const [x, y, z] = surface(side * 0.81, top)
      body.stroke(
        color,
        [
          [x, y - 0.67, z],
          [side * 7, 29, 7.9],
          [side * 7, 32.31, 5.12],
          [side * 7, 33.55, -2.12],
          [side * 6, 28, -8.74],
        ],
        1.02,
      )
      body.oval(gold, x, y - 0.63, z + 0.56, 0.59, 0.59, 0.39)
    }
  }
}
