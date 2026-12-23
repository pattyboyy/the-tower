import { danceBodice, danceSleeve } from './alva-gown.js'
import { iceYoke, skateBoot, bootFlex } from './ice-costume.js'
import { skateProgram, rocker } from './skating.js'
import {
  figure,
  fold,
  ink,
  ivory,
  gold,
  hairline,
  stripe,
  lapels,
  curls,
  hoop,
  earring,
  PI,
  sin,
  cos,
  ease,
  windowed,
  lerp,
  sides,
  curtain,
} from './workshop.js'
import { jacket, tie, cuff, moustache } from './rounds.js'

// A shared pivot, not two independent idle loops. The joined hand is
// expressed in the same frame on both sides of the couple.
function waltz(rig, partner) {
  const { root, body, head, pose, finish } = rig
  const center = root.position.clone(),
    scale = root.scale.x
  // The last turn goes a little further round, so that they finish side on to
  // the floor and neither stands in front of the other.
  let last = false
  const angle = (b) => 0.78 + (PI * b) / 6 - 0.075 * sin((b * 2 * PI) / 3) + (last ? 0.79 * ease(b, 10, 12) : 0)
  const position = (b, round) => {
    const a = angle(b),
      side = partner ? -1 : 1
    // Keep the footfalls that straddle the first count identical. The
    // other bars travel out along a different arc on each turn.
    const arc = windowed(b, 1.6, 4.62, 6.4, 10.26)
    const x = 16 * sin((b * PI) / 6) + [0, -7, 3, -5][round] * arc
    const z = 10 * cos((b * PI) / 3) + [0, 4, -6, -5][round] * arc
    return [x - 18 * side * sin(a), z - 18 * side * cos(a)]
  }
  // Order 318 over, they come out of the turn on the last two beats of it. Played
  // out, they open to the floor and its chairs with the joined hands between
  // them, and bow, and close again. With the line only struck they stand where
  // they stopped.
  let over = false,
    bows = false,
    plain = false
  const since = curtain('ballroom', 8.4, 7)
  const update = finish((t, g, r) => {
    const rested = since(t, over, plain)
    last = rested !== null
    const slow = rested === null ? 0 : Math.min(1, rested / 2.8)
    const held = rested === null ? 0 : ease(rested, 2, 3.4)
    const round = Math.floor((rested === null ? t : t - rested) / 8.4) % 4
    const b = rested === null ? (t % 8.4) / 0.7 : 10 + 2 * (2 * slow - slow * slow),
      a = angle(b) + (partner ? PI : 0)
    const open = bows && rested !== null ? windowed(rested, 3.1, 4.4, 7.6, 9) : 0
    const bow = bows && rested !== null ? windowed(rested, 4.4, 5.5, 6.5, 7.7) : 0
    const breath = held * sin(1.15 * (rested ?? 0) + (partner ? 0.7 : 0))
    const side = partner ? -1 : 1
    const full = -1.36 * side,
      out = full * open
    const dip = round === 2 ? windowed(b, 4.24, 5.67, 6.01, 7.86) : 0
    const flourish = round === 1 ? windowed(b, 7, 8.34, 9.67, 11.3) : 0
    r.focus = 0.36 * (1 - dip)
    const [x, z] = position(b, round)
    root.rotation.y = a + out
    root.position.set(center.x + x * scale, center.y, center.z + z * scale)
    // Rise out of the first count. Alva follows Ludvig a fraction
    // later through the rib cage while the frame stays connected.
    const rise = (beat) => 1 - cos((2 * PI * (beat - 0.18)) / 3)
    const lift = rise(b)
    const height = (other) => 49.7 - 5.8 * dip + rise(other ? b - 0.134 : b) * 1.12
    const sway = (beat) => sin((PI * (beat - 0.23)) / 3)
    const beat = partner ? b - 0.134 : b
    const close = round === 3 ? windowed(b, 2.45, 4.21, 6.66, 8.24) : 0
    const meet =
      ease(b, 1, 2.46) * (1 - ease(b, 4.16, 5.27)) + ease(b, 7.4, 8.33) * (1 - ease(b, 9.48, 10.44))
    body.position.set(1.52 * sway(beat), height(partner), 0)
    body.rotation.set(
      partner ? -0.108 - 0.14 * dip : 0.031 + 0.121 * dip,
      0.088 * sway(beat + 0.23),
      0.079 * sway(beat),
    )
    head.rotation.set(
      -0.06 + 0.053 * cos(((beat + 0.21) * 2 * PI) / 3) + 0.065 * meet,
      (partner ? 0.48 : -0.4) * (1 - 0.87 * meet) - 0.09 * sway(beat + 0.37),
      0.042 * lift - 0.054 * sway(beat),
    )
    if (held) {
      // Her arms, and his knee. Nobody lets go.
      body.position.y += 0.35 * breath - (partner ? 7.5 : 1.5) * bow
      body.position.z -= (partner ? 1 : 4) * bow
      body.rotation.x += (partner ? 0.3 : 0.66) * bow
      if (!partner) body.rotation.z += 0.035 * held * (1 - open)
      const gaze = windowed(rested % 13, 4, 5.2, 8.4, 9.6)
      head.rotation.x += 0.24 * bow + 0.02 * breath
      head.rotation.y = lerp(head.rotation.y, (partner ? 0.3 : -0.3) * (1 - gaze) * (1 - open), held)
    }
    // Bias the cloth towards the outside of the turn. Sample the
    // previous third of a beat so the hem trails the change in speed.
    const turn = angle(b) - angle(b - 0.34)
    const trail = rested === null ? 1 : 1 - ease(rested, 0.2, 3.12)
    body.userData.coatTurn = {
      sweep: trail * (0.45 + 3.1 * turn + 0.45 * flourish),
      lag: trail * sway(b - 0.39),
      swing: trail * sin(((b - 0.54) * 2 * PI) / 3),
      open,
      bow,
      dip,
    }
    const reach = 31.5 - 6.5 * close + 1.26 * sin(((b - 0.25) * PI) / 3)
    // The palms face one another across the centre of the turn. Stop
    // each arm half a palm thickness short of the shared contact plane.
    const wristDepth = 18 - 1.74
    const clasp = [
      partner ? -reach : reach,
      86.6 - 7 * close - 10 * dip + 9 * flourish + lift * 2.1 + 0.52 * sin((b * PI) / 3),
      wristDepth,
    ]
    for (const s of sides) {
      const local = b + (s > 0 ? 1 : 0),
        p = local % 2,
        base = b - p
      const step = (beat) => {
        const [u, v] = position(beat, round)
        const d = angle(beat) + (partner ? PI : 0)
        return [u + s * 6.9 * cos(d), v - s * 6.9 * sin(d)]
      }
      const [x0, z0] = step(base + 0.5),
        [x1, z1] = step(base + 2.5)
      const f = ease(p, 1, 2),
        dx = lerp(x0, x1, f) - x,
        dz = lerp(z0, z1, f) - z
      const foot = [
        cos(a) * dx - sin(a) * dz,
        5.6 + 4.7 * sin(PI * Math.max(0, p - 1)) ** 2,
        sin(a) * dx + cos(a) * dz,
        s * 0.1 + angle(base + 0.5 + 2 * f) - angle(b),
        0.25 * sin(PI * f) * (1 - 1.4 * f),
      ]
      if (held) {
        // Whatever foot the turn left in the air comes down beside the other,
        // and each steps round for the bow and back again.
        const near = s < 0 ? 0 : 0.45
        const step = bows ? ease(rested, 3 + near, 3.75 + near) * (1 - ease(rested, 7.7 + near, 8.5 + near)) : 0
        const back = partner && s > 0 ? -8 * bow : 0
        const stand = [s * 7.2 * cos(full * step) + back * sin(full), -s * 7.2 * sin(full * step) + back * cos(full)]
        const u = lerp(foot[0], stand[0], held),
          v = lerp(foot[2], stand[1], held)
        foot[0] = cos(out) * u - sin(out) * v
        foot[1] = lerp(foot[1], 5.6, held) + 3.4 * sin(PI * step)
        foot[2] = sin(out) * u + cos(out) * v
        foot[3] = lerp(foot[3], s * 0.1, held) + full * step - out
        foot[4] *= 1 - held
      }
      const turned = (hand) => [cos(out) * hand[0] - sin(out) * hand[2], hand[1], sin(out) * hand[0] + cos(out) * hand[2]]
      const palm =
        s > 0 !== partner
          ? clasp
          : partner
            ? [13 + 0.94 * sway(b), height(false) + 32.6, 34.6 - 1.24 * sway(b)]
            : [-12 - 0.9 * sway(b - 0.134), height(true) + 23.5, 36.6 + 0.83 * sway(b - 0.134)]
      if (open) {
        // Lead the joined hands out in front before the bow. As the
        // shoulders open, let the elbows fall back towards the ribs.
        const joins = s > 0 !== partner
        const rest = joins
          ? turned([-side * (25 + 6 * bow), 66 - 7 * bow, wristDepth])
          : partner
            ? [21.1, 43 - 2 * bow, 7.2]
            : [-3, 61 - 9 * bow, 13 + 9 * bow]
        const from = turned(palm)
        const elbow = joins ? [s * (1 - 0.65 * open), -0.65 - 0.8 * open, 0.15 - 1.22 * open] : [s, -0.65, 0.15]
        pose(
          s,
          foot,
          from.map((v, i) => lerp(v, rest[i], open)),
          elbow,
        )
        continue
      }
      pose(s, foot, palm, [s, -0.65, 0.15])
    }
    // Both thumbs lead into the turn. Unwind the opening shoulders
    // and lower the fingers together as the couple faces the audience.
    const hand = rig.limbs[partner ? 0 : 1].hand
    hand.rotation.set(0, (-side * PI) / 2 - out, PI, 'YZX')
    hand.rotateX(side * (0.37 - 0.21 * open) - 2.08 * open - 0.19 * bow + 0.16 * flourish - 0.13 * dip)
    // A glance on the approach, a squeeze, then the partner answers.
    const delay = partner ? 0.43 : 0
    const answer = windowed(b - delay, 1.66, 2.61, 3.86, 5.46) + windowed(b - delay, 7.89, 8.7, 9.35, 10.96)
    const squeeze = windowed(b - delay, 4.05, 4.74, 5.87, 6.67)
    const joined = {
      curl: 0.19 + 0.065 * squeeze + 0.04 * dip,
      pinch: 0.14 + 0.14 * flourish,
      spread: 0.22,
    }
    const free = { curl: 0.21 + 0.12 * dip, spread: 0.32 + 0.44 * flourish, bend: 0.12 * flourish }
    r.hands = partner ? [joined, free] : [free, joined]
    r.face = {
      smile: 0.78 * answer + 0.52 * dip + 0.47 * close,
      brow: 0.36 * meet + 0.28 * flourish,
      tilt: (partner ? -0.38 : 0.29) * answer,
      x: (partner ? -1 : 1) * 0.59 * (1 - meet),
      y: (partner ? 0.47 : -0.47) * dip,
    }
    if (held) r.face.smile = lerp(r.face.smile, bows ? 0.5 + 0.3 * bow : 0.05, held)
  })
  return (time, dt, player, active, facts, reduced) => {
    over = ['struck', 'cadence'].includes(facts?.dancing)
    bows = facts?.dancing === 'cadence'
    plain = reduced
    return update(time, dt, player, active, facts, reduced)
  }
}
export function lucian(scene, p, scale) {
  const shirt = 0x24364b,
    hair = 0x33242a
  const rig = figure(scene, p, scale, {
    yaw: 0,
    skin: 0xe6b096,
    hair,
    shirt,
    pants: 0x1c2634,
    shoe: ink,
    trim: ivory,
    jaw: 6,
    shoulder: 14,
  })
  const { head, body, limbs } = rig
  body.userData.tails = new Set()
  jacket(body, shirt, -9, 1.09)
  lapels(body, 0x161e28, ivory)
  tie(body, 0x8f2424, true)
  hairline(head, hair, 4, 1, 1.05)
  head.oval(hair, 0, 10.73, -0.63, 7.27, 4.84, 7.32, 0, 19)
  moustache(head, hair)
  for (const s of sides) {
    // Two folded panels over the back vent, cut away at the sides.
    const first = body.vertices.length / 3
    const panel = (u, t) => {
      const pleat = sin(3 * PI * u + 0.38 * t)
      const x = s * (0.2 + 10.7 * u + t * (0.66 - 0.98 * u))
      const y = 2 - t * (28 - 7.2 * u ** 1.45)
      const z = -8.85 + 3.07 * u ** 2 - 1.91 * t - t * (1.07 + 0.34 * t) * pleat
      return [x, y, z]
    }
    body.grid(
      9,
      15,
      (row, col) => {
        const t = row / 8,
          u = col / 14
        return body.vertex(shirt, ...panel(u, t), 0.94 + 0.22 * sin(3 * PI * u + 0.48 * t))
      },
      false,
    )
    body.stroke(
      0x44526b,
      Array.from({ length: 9 }, (_, i) => panel(0.025, i / 8)),
      0.14,
    )
    body.stroke(
      0x131c2d,
      Array.from({ length: 13 }, (_, i) => panel(i / 12, 1)),
      0.23,
    )
    for (let i = first; i < body.vertices.length / 3; i++) body.userData.tails.add(i)
    body.oval(0x111b2a, s * 5.87, 2.54, -8.35, 1.23, 1.17, 0.65)
    body.oval(0xcb9052, s * 5.87, 2.54, -8.86, 0.82, 0.82, 0.34)
    if (s < 0)
      for (let k = 0; k < 4; k++)
        body.oval(k === 1 ? gold : 0xe3b298, -7 + cos(k * 1.57), 24 + sin(k * 1.57), 8.8, 1.1, 1.15, 0.73)
  }
  for (const { lower, calf, s } of limbs) {
    cuff(lower, gold)
    calf.stroke(
      0x4d6073,
      [
        [s * 4.3, -2, 0],
        [s * 4.9, -10, 0],
        [s * 4.78, -21, 0],
      ],
      0.51,
    )
  }
  return waltz(rig, false)
}
export function alba(scene, p, scale) {
  const shirt = 0xa32230,
    skin = 0xe4a77a,
    hair = 0x2c1821
  const rig = figure(scene, p, scale, {
    yaw: PI,
    skin,
    hair,
    shirt,
    sleeveCap: danceSleeve,
    pants: 0x7c2622,
    shoe: gold,
    short: true,
    trim: gold,
    build: 0.9,
    shoulder: 12,
    jaw: 4.3,
  })
  const { head, body, limbs } = rig
  body.loft(
    shirt,
    [
      [-37, 22.4, 21.3, -4],
      [-36.12, 22.2, 21, -4, 0.76],
      [-35.51, 22.04, 20.82, -4],
      [-32, 21.37, 19.85, -3],
      [-21, 18.89, 17.68, -2.31],
      [-12, 15.76, 14.74, -2],
      [1, 11.8, 9],
      [10, 9, 7.73],
      [22, 12.1, 10, 1],
      [28, 12.2, 8.5],
      [30, 9.23, 7.15],
      [31.8, 6.33, 5.59, 0.58],
      [32.6, 4.46, 4.33, 0.56],
    ],
    68,
    (v, a) => {
      const pleat = 10 * a + 0.032 * v[1]
      const k = 1 + (v[1] < 1 ? 0.071 : 0.019) * sin(pleat)
      if (v[1] < 1) v[3] *= 0.89 + 0.18 * sin(pleat) + 0.052 * cos(2 * pleat)
      v[0] *= k
      v[2] *= k
      v[1] += sin(6 * a) * 0.9 * (1 - ease(v[1], 9, 20))
    },
  )
  head.position.y = 38.13
  stripe(body, 0xe2a349, 9, 9.9, 8.4, 2)
  danceBodice(body, skin)
  for (const s of sides) {
    earring(head, s * 7.1, 2.5, 1.25, () => hoop(head, gold, s * 7.1, 0.1, 1.25, 1.18, 0.32, 2.4))
  }
  // The wave sweeps up from the temple into the flower. Keep the
  // shorter pin curls forward of the earrings as the head turns.
  hairline(head, hair, 3, -1, 1.06)
  head.oval(hair, 0, 10.5, -0.46, 7.34, 5.08, 7.52, 0, 19)
  for (let j = 0; j < 4; j++) {
    const u = j / 3
    head.stroke(hair, [
      [-5.85, 10.35, 3.65, 0.24], [-4.35, 11.5 + u, 6.47, 0.84],
      [-1.43, 10.26 + 2.36 * u, 7.79 - 0.35 * u],
      [2.18, 10.06 + 3.48 * u, 7.76 - 0.85 * u, 1.12],
      [5.37, 10.76 + 2.21 * u, 5.6], [6.83, 8.1 + 1.23 * u, 3.79, 0.67],
      [7.1, 6.4, 1.9, 0.08],
    ], 0.97, [0, 1, 0.22], 0.64)
  }
  for (const s of sides) {
    head.stroke(hair, [
      [s * 6.78, 10, 3.4, 1.55], [s * 6.21, 8.43, 5.16, 1.1],
      [s * 6.52, 6.31, 4.72, 0.83], [s * 7.28, 4.41, 3.66, 0.69],
      [s * 6.45, 2.17, 4.01, 0.48], [s * 6.86, 0.83, 4.41, 0.09],
    ], 0.71)
  }
  head.oval(hair, -2, 12, -6.81, 6.64, 6.84, 5.7)
  // Coils pinned round the bun, with a spray of silk petals and pearls.
  for (let j = 0; j < 5; j++) {
    const path = Array.from({ length: 14 }, (_, i) => {
      const t = i / 13
      const a = (2 * PI * j) / 5 + 3 * t
      const r = sin(0.2 + 2.64 * t)
      return [-2 + 6.47 * r * cos(a), 12 + 6.47 * r * sin(a), -6.81 - 5.6 * cos(0.2 + 2.64 * t), 0.47 + 0.55 * r]
    })
    head.stroke(j % 2 ? 0x492232 : 0x281521, path, 1.02)
  }
  for (let j = 0; j < 9; j++) {
    const a = j * 2.4
    const r = 0.98 + j * 0.255
    head.oval(
      j < 3 ? 0xff835b : j % 2 ? 0xb42029 : 0xe43d35,
      -5.74 + r * cos(a),
      13 + r * sin(a),
      -11.51 + 0.26 * r + 0.63 * cos(a),
      1.71,
      0.91,
      1.19,
      a + 1.34,
      9,
    )
  }
  head.oval(0xffcf88, -5.81, 12.99, -12.1, 0.92, 0.94, 0.77)
  for (let j = 0; j < 8; j++) {
    const a = j * 0.32
    head.oval(ivory, -3.52 + 5.3 * sin(a), 12.28 + 4.88 * cos(a), -10.8 - 0.51 * sin(a), 0.53, 0.54, 0.59, 0, 6)
  }
  for (const { lower } of limbs) stripe(lower, gold, -16, 3.47, 3.6, 1.32)
  return waltz(rig, true)
}

export function lune(scene, p, scale) {
  const hair = 0x592c1e,
    shirt = 0x30759b
  const rig = figure(scene, p, scale, {
    yaw: 0,
    skating: true,
    shirt,
    hair,
    skin: 0xf6cab8,
    pants: 0x212841,
    shoe: ivory,
    lace: 0x9c8061,
    build: 0.9,
    trim: ivory,
  })
  const { body, head, limbs } = rig
  jacket(body, shirt, -6, 0.94)
  body.loft(
    0x18476e,
    [
      [-14, 19.2, 18.41, -2],
      [-13.1, 18.6, 17.91, -2, 0.76],
      [-12.6, 18.39, 17.65, -2],
      [-8, 15.84, 14.79, -1],
      [3, 10.7, 8.8],
    ],
    28,
    fold,
  )
  iceYoke(body)
  stripe(body, ivory, 6, 11.43, 8.22, 2)
  hairline(head, hair, 4)
  curls(head, hair, 12, 4.7, 13, 2.4)
  head.oval(hair, 0, 16, -5, 4.31, 5.47, 4.15)
  // The bun follows the head through the spin. Wrap the loose ends
  // into the same coil and pin it just behind the band.
  for (let j = 0; j < 4; j++) {
    const lock = Array.from({ length: 13 }, (_, i) => {
      const t = i / 12
      const a = j * PI / 2 + 3.17 * t
      const arc = -0.53 + 1.91 * t
      return [4.24 * cos(arc) * sin(a), 16 + 5.44 * sin(arc), -5 + 4.13 * cos(arc) * cos(a), 1 - 0.64 * t]
    })
    head.stroke(j % 2 ? 0x642d1b : 0x46211c, lock, 0.57)
  }
  head.stroke(0x396990, Array.from({ length: 17 }, (_, i) => {
    const a = i * PI / 8
    return [4.42 * sin(a), 15.37 - 0.34 * cos(a), -5 + 4.26 * cos(a)]
  }), 0.52)
  // The band is fitted over the hair it holds. As a plain ellipse it sank
  // into the fuller side of the cut and showed there as broken dashes,
  // while standing off the forehead like a brim.
  const sectors = 48,
    reach = new Array(sectors).fill(0)
  for (let i = 0; i < head.vertices.length; i += 3) {
    const [x, y, z] = head.vertices.slice(i, i + 3)
    const a = Math.atan2(x, z)
    if (Math.abs(y - 11.39 + 0.75 * cos(a)) > 1.15) continue
    const k = (Math.round((a / (2 * Math.PI)) * sectors) + sectors) % sectors
    reach[k] = Math.max(reach[k], Math.hypot(x, z))
  }
  const near = (k, n) => Array.from({ length: 2 * n + 1 }, (_, j) => (k + j - n + sectors) % sectors)
  const widest = reach.map((_, k) => Math.max(...near(k, 1).map((j) => reach[j])))
  const girth = widest.map((_, k) => near(k, 2).reduce((sum, j) => sum + widest[j], 0) / 5)
  const fit = (a) => {
    const f = ((a / (2 * Math.PI)) * sectors + sectors) % sectors,
      k = Math.floor(f)
    return girth[k] + (girth[(k + 1) % sectors] - girth[k]) * (f - k)
  }
  head.loft(
    ivory,
    [
      [10.46, 1, 1],
      [10.7, 1, 1],
      [12.09, 1, 1],
      [12.32, 1, 1],
    ],
    48,
    (v, a, r) => {
      const size = fit(a) + 0.4 - [0.2, 0.04, 0, 0.14][r]
      v[0] = size * Math.sin(a)
      v[1] -= 0.75 * cos(a)
      v[2] = size * cos(a)
    },
  )
  for (let i = -1; i <= 1; i++)
    head.oval(i ? 0x418bc4 : gold, 4.12 + i * 0.92, 10.83 + 0.05 * i, 8.82 - i * 0.58, 0.59, 0.58, 0.47)
  for (const { foot, s } of limbs) {
    skateBoot(foot, s, ivory)
    // A flat running edge with a curved rocker and a lifted toe pick.
    // Both the contact calculation and the visible blade use this profile.
    const steel = 0xc7e2eb
    for (const z of [-2.8, 8.3])
      foot.loft(
        0x93a9b9,
        [
          [-9.12, 0.39, 2, z],
          [-8.36, 0.52, 1.48, z],
          [-6.57, 0.52, 1.19, z],
          [-5.92, 0.91, 2.22, z],
          [-5.48, 1.15, 2.52, z],
        ],
        12,
      )
    foot.grid(
      rocker.length,
      6,
      (row, k) => {
        const [z, y] = rocker[row]
        const [x, h] = [
          [-0.29, 0.13],
          [-0.22, 0],
          [0.22, 0],
          [0.29, 0.13],
          [0.29, 1.31],
          [-0.29, 1.31],
        ][k]
        return foot.vertex(k < 3 ? 0xf6feff : steel, x, y + h, z)
      },
      true,
    )
  }
  const skate = skateProgram(rig, scale)
  const boots = limbs.map(bootFlex)
  return (...args) => {
    const reaction = skate(...args)
    for (const flex of boots) flex()
    return reaction
  }
}
