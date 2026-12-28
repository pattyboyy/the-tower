import { Matrix4, Quaternion, Vector3 } from 'three'
import { parquetReflection } from './parquet.js'
import { danceBodice, danceSleeve } from './alva-gown.js'
import { pearlSpray, iceHair, iceCollar, iceYoke, skateBoot, bootFlex } from './ice-costume.js'
import { skateProgram, rocker } from './skating.js'
import {
  figure,
  reachArm,
  fold,
  ink,
  ivory,
  gold,
  hairline,
  stripe,
  lapels,
  PI,
  sin,
  cos,
  ease,
  windowed,
  lerp,
  sides,
  curtain,
} from './workshop.js'
import { jacket } from './rounds.js'

// The shoulder seam and the back of the gown move with each dancer's
// breathing. Resolve these two contacts once both poses are available.
const couples = new WeakMap()
function danceHold({ root, body, limbs }, partner) {
  const scene = root.parent
  const pair = couples.get(scene) ?? []
  const { hand, upper, lower, bendArm, s } = limbs[partner ? 1 : 0]
  const seat = partner ? new Vector3(-11.6, 35.42, 3.18) : new Vector3(10.96, 20.82, -4.34)
  const across = partner ? new Vector3(-0.14, 1, -0.22) : new Vector3(-0.78, 0, 0.63)
  const up = partner ? new Vector3(-0.36, 0, 1) : new Vector3(0.63, -0.07, 0.78)
  const normal = new Vector3().crossVectors(across, up).normalize()
  across.normalize()
  up.crossVectors(normal, across)
  const grip = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(across, up, normal))
  const rotation = new Quaternion()
  const vertical = new Vector3(0, 1, 0)
  const palm = new Vector3()
  const pole = new Vector3()
  const dancer = {
    body,
    ready: false,
    touch(other, open) {
      const weight = 1 - ease(open, 0, 0.66)
      if (!weight) return
      rotation.setFromAxisAngle(vertical, PI).multiply(other.quaternion)
      palm.copy(seat).multiply(other.scale).applyQuaternion(rotation)
      palm.x -= other.position.x
      palm.y += other.position.y
      palm.z += 36 - other.position.z
      hand.position.lerp(palm, weight)
      hand.quaternion.slerp(rotation.multiply(grip), weight)
      // The raised sleeve cap rolls out under Alva's palm as he leans.
      if (partner) hand.translateX(1.21 * other.userData.coatTurn.dip)
      reachArm(upper.position, hand.position, pole.set(s, -0.65, 0.15), upper, lower)
      bendArm()
    },
  }
  pair[Number(partner)] = dancer
  if (pair[0] && pair[1]) couples.delete(scene)
  else couples.set(scene, pair)
  return (open) => {
    dancer.ready = true
    if (!pair[0]?.ready || !pair[1]?.ready) return
    pair[0].touch(pair[1].body, open)
    pair[1].touch(pair[0].body, open)
    pair[0].ready = pair[1].ready = false
  }
}

// A shared pivot, not two independent idle loops. The joined hand is
// expressed in the same frame on both sides of the couple.
function waltz(rig, partner, swing) {
  const { root, body, head, pose, finish } = rig
  const reflect = parquetReflection(rig, partner)
  const hold = danceHold(rig, partner)
  let open = 0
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
    open = bows && rested !== null ? windowed(rested, 3.1, 4.4, 7.6, 9) : 0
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
    const height = (other) => 49.7 - 4.5 * dip + rise(other ? b - 0.134 : b) * 1.12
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
    // Ludvig leads with the knee. Alva opens through the ribs and lets
    // the head follow last, returning to his shoulder before they rise.
    if (round === 2) {
      const brace = windowed(b, 3.94, 5.5, 6.34, 8.02)
      const arch = windowed(b, 4.62, 5.98, 6.25, 7.72)
      const release = windowed(b, 4.98, 6.22, 6.42, 7.49)
      body.position.z -= 3.7 * brace
      if (partner) {
        body.rotation.x -= 0.071 * arch
        body.rotation.z += 0.132 * arch
        head.rotation.x -= 0.29 * release
        head.rotation.y -= 0.35 * release
        head.rotation.z += 0.165 * release
      } else {
        body.position.y -= 0.48 * brace
        body.rotation.x += 0.289 * brace
        body.rotation.z -= 0.042 * brace
        head.rotation.x -= 0.164 * arch
        head.rotation.y += 0.33 * brace
      }
    }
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
    // He turns to her as they rise. She catches his eye a little later
    // and answers his nod before their shoulders come back into hold.
    const reply = bows && held && !plain ? rested - (partner ? 0.42 : 0) : 0
    const eyes = windowed(reply, 6.51, 6.92, 8.51, 9.2)
    const glance = windowed(reply, 6.65, 7.34, 8.67, 9.42)
    const nod = windowed(reply, 7.39, 7.68, 7.72, 8.12)
    if (glance) {
      r.focus *= 1 - glance
      head.rotation.y = lerp(head.rotation.y, side * (partner ? 0.79 : 1.02) * open, glance)
      head.rotation.x += (partner ? 0.13 : 0.21) * nod
      head.rotation.z -= side * (partner ? 0.14 : 0.075) * glance
    }
    const reach = 31.5 + 3.6 * dip - 6.5 * close + 1.26 * sin(((b - 0.25) * PI) / 3)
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
            ? [11.6 + 0.94 * sway(b), height(false) + 35.42, 31.8 - 1.24 * sway(b)]
            : [-10.96 - 0.9 * sway(b - 0.134), height(true) + 20.82, 42.6 + 0.83 * sway(b - 0.134)]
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
      // Open his knees around the skirt while both planted feet stay put.
      const turnout = lerp(0.11, partner ? 0 : 1.05, dip)
      pose(s, foot, palm, [s, -0.65, 0.15], 0, turnout)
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
    const free = { curl: 0.33 + 0.04 * dip - 0.12 * open, spread: 0.25 + 0.16 * flourish }
    r.hands = partner ? [joined, free] : [free, joined]
    r.face = {
      smile: 0.78 * answer + 0.52 * dip + 0.47 * close,
      brow: 0.36 * meet + 0.28 * flourish,
      tilt: (partner ? -0.38 : 0.29) * answer,
      x: (partner ? -1 : 1) * 0.59 * (1 - meet),
      y: (partner ? 0.47 : -0.47) * dip,
    }
    if (held) r.face.smile = lerp(r.face.smile, bows ? 0.5 + 0.3 * bow : 0.05, held)
    if (eyes || glance) {
      r.face.x = lerp(r.face.x, side * open * (1 - 0.44 * glance), eyes)
      r.face.smile += 0.25 * glance
      r.face.brow += 0.31 * (eyes - nod)
    }
  })
  return (time, dt, player, active, facts, reduced) => {
    over = ['struck', 'cadence'].includes(facts?.dancing)
    bows = facts?.dancing === 'cadence'
    plain = reduced
    const greeting = update(time, dt, player, active, facts, reduced)
    hold(open)
    swing?.(time, reduced)
    reflect()
    return greeting
  }
}

// The loops gather under the knot. A second leaf folds back under
// each one so a turn never shows the white shirt through the silk.
function dressBow(body) {
  const wine = 0x741725
  const throat = body.chest(0, 30) + 1.27
  for (const side of sides) {
    const point = (x, y, z) => [side * x, y, z]
    // Lay the points of the wing collar over the neckband.
    body.panel(ivory, [
      [point(0.13, 34.7, 6.8), point(2.23, 35.02, 6.38), point(4.32, 35.1, 4.83)],
      [point(0.52, 33.28, 9.01), point(2.09, 33.79, 8.64), point(4.31, 33.5, 6.83)],
      [point(1.37, 31.55, 9.62), point(3.18, 31.38, 9.34), point(4.86, 31.78, 7.31)],
      [point(4.07, 29.27, 9.41), point(4.26, 28.83, 9.3), point(4.46, 29.44, 9.18)],
    ])
    body.stroke(0xb38d64, [point(0.13, 34.7, 6.8), point(0.52, 33.28, 9.04), point(1.37, 31.55, 9.65)], 0.11)
    const fold = (u, v) => {
      const gathering = sin(PI * u)
      const ridge = -cos(2 * PI * v + 0.36 * u)
      const x = 0.68 + u * (5.64 + 0.25 * v + 0.11 * side) + 0.29 * gathering
      const y = 30.46 + (1.02 + 2.26 * u) * v + 0.21 * side * u
      const z = throat + 1.22 - 0.4 * u + 0.43 * gathering + (0.31 + 0.26 * u) * ridge
      return [side * x, y, z, 0.87 + 0.56 * ridge + 0.14 * gathering]
    }
    const steps = [0, 0.16, 0.35, 0.56, 0.77, 0.94, 1]
    const rows = steps.map(u => Array.from({ length: 13 }, (_, j) => fold(u, j / 6 - 1)))
    body.panel(wine, rows)
    body.panel(0x501420, rows.map(row => row.map(([x, y, z]) =>
      [1.04 * x, y - 0.34, z - 0.49],
    )))
    for (const edge of [-1, 1]) body.stroke(0x9d3940, steps.map(u => fold(u, edge)), 0.13, undefined, 1, 5)
    body.stroke(0x521221, rows.at(-1), 0.155, undefined, 1, 5)
  }
  body.loft(wine, [
    [28.76, 1.19, 0.73, throat + 1.05, 0.64],
    [29.23, 1.61, 1.15, throat + 1.13],
    [30.04, 1.51, 1.24, throat + 1.25, 0.85],
    [31.52, 1.69, 1.16, throat + 1.17],
    [32.11, 1.32, 0.74, throat + 1.03, 0.72],
  ], 14, (v, a) => {
    const pinch = cos(7 * a - 0.52 * v[1])
    v[2] += 0.14 * pinch
    v[3] *= 1 + 0.33 * pinch
  })
}

function eveningShirt(body) {
  body.loft(0xefe1c6, [[31.6, 6.87, 6.6], [34, 6.08, 5.94, 0.32], [35.46, 5.83, 5.63, 0.51]], 28)
  // The burgundy band falls towards the knot at the front.
  body.grid(3, 44, (i, j, a) => {
    const front = Math.max(0, cos(a))
    return body.vertex(0x651622, (7.34 - 0.26 * i) * sin(a), 32.94 + 0.72 * i - 1.37 * front ** 3,
      0.59 + (6.85 - 0.21 * i) * cos(a) + 1.75 * front ** 2, i ? 1 : 0.64)
  })
  for (const y of [17.8, 21.4, 25]) {
    body.oval(0x51352a, 0, y, body.chest(0, y) + 0.37, 0.71, 0.68, 0.33)
    body.oval(gold, 0, y + 0.14, body.chest(0, y) + 0.6, 0.49, 0.51, 0.36)
  }
}

// A crushed crimson carnation and folded linen on the left lapel.
function buttonhole(body) {
  body.panel(ivory, [
    [[6.4, 18, 9.5], [8.32, 18.2, 8.45], [10.17, 18.6, 6.91]],
    [[7.21, 19.6, 9.72], [9, 20.45, 8.78], [10.42, 21.5, 6.78]],
  ])
  body.stroke(0x141b26, [[6.26, 17.99, 9.64], [8.4, 18.23, 8.67], [10.54, 18.75, 7.03]], 0.34)
  body.stroke(0x526038, [[6.6, 20.7, 9.57, 0.11], [7.34, 23, 9.63], [7.92, 25.1, 9.48]], 0.33)
  body.stroke(0x6b733a, [[7.72, 23.21, 9.69, 0.1], [7.12, 24.34, 9.76], [5.71, 25.91, 9.92, 0.13]], 0.56)
  body.oval(0x6b1819, 7.87, 25.46, 9.61, 2.44, 2.08, 1.31)
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4, r = Math.sqrt(i) * 0.48
    const x = 7.96 + cos(a) * r, y = 25.81 + sin(a) * r
    const z = 11.37 - 0.49 * r - 0.28 * cos(a)
    body.oval(i % 2 ? 0xc1261c : 0x96171c, x, y, z, 0.66, 0.94, 0.47, a + 1.13, 7)
    body.stroke(0xe74b2d, [[x - 0.48, y, z + 0.32, 0.04], [x, y + 0.39, z + 0.45], [x + 0.46, y, z + 0.29, 0.07]], 0.13)
  }
}

// Cut two curved seams and a half-belt on the same fitted back as
// the tails. Keep the corners under the brass buttons above the vent.
function tailcoatBack(body) {
  const { grid, cols, start } = body.bandSurface
  function back(u, y, lift) {
    const row = grid.findIndex(([h]) => h >= y)
    const f = (y - grid[row - 1][0]) / (grid[row][0] - grid[row - 1][0])
    const col = (0.5 - u / (2 * PI)) * cols
    const i = start + 3 * (row * cols + Math.floor(col))
    const sample = (k) => lerp(body.vertices[k], body.vertices[k + 3], col % 1)
    const at = (axis) => lerp(sample(i + axis - 3 * cols), sample(i + axis), f)
    return [at(0) + lift * sin(u), at(1), at(2) - lift * cos(u)]
  }
  for (const s of sides) {
    const dart = [[.45, 3.4], [.39, 7], [.375, 11], [.42, 15], [.49, 19], [.67, 23], [.96, 26.5]]
    body.stroke(0x0a0d19, dart.map(([u, y]) => back(s * u, y, .08)), .24)
    body.stroke(0x445577, dart.map(([u, y]) => back(s * (u + .032), y, .16)), .14)
  }
  body.stroke(0x0e182a, [3, 8, 14, 17, 21, 25, 28, 31.8].map(y => back(0, y, .09)), .18)
  const band = [0x090d18, 0xb88549, 0x521b29, 0x782536, 0x521b29, 0xb88549, 0x101725]
  body.grid(band.length, 23, (i, j) => {
    const t = 1 - j / 11
    const h = (i - 3) / 3
    const y = 3.48 - .83 * t * t + h * (1.57 - .32 * t * t)
    const u = t * (.54 - .051 * h * h)
    return body.vertex(band[i], ...back(u, y, .81 - .3 * h * h), 1)
  }, false)
  for (const s of sides) {
    const loop = [2.13, 2.51, 3.35, 4.26, 4.61]
    body.stroke(0x13203a, loop.map(y => back(s * .24, y, .97)), .32)
    body.stroke(0xb78851, loop.map(y => back(s * .24, y, 1.21)), .1)
  }
}

export function lucian(scene, p, scale) {
  const shirt = 0x19293e,
    hair = 0x2b1a15
  const rig = figure(scene, p, scale, {
    yaw: 0,
    skin: 0xd59672,
    hair,
    shirt,
    pants: 0x1c2634,
    shoe: ink,
    trim: ivory,
    browSize: 0.69,
    shoulder: 14,
  })
  const { head, body, limbs } = rig
  body.userData.tails = new Set()
  jacket(body, shirt, -9, 1.09)
  tailcoatBack(body)
  lapels(body, 0x161e28, ivory)
  dressBow(body)
  eveningShirt(body)
  buttonhole(body)
  hairline(head, hair, 4, 1, 1.05)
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
    // Echo the two lines on Alva's skirt. Cut the braid into the pleats
    // themselves so the facing stays attached through the dip.
    const cuts = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.84, 0.862, 0.885, 0.928, 0.95, 0.972, 1]
    body.grid(
      cuts.length,
      15,
      (row, col) => {
        const t = cuts[row], u = col / 14
        const rise = 0.048 * cos(PI * u * 2) ** 6
        const hem = t - rise * ease(t, 0.5, 0.82) * (1 - ease(t, 0.9, 1))
        let dye = shirt
        if (row === 8 || row === 11) dye = 0xe6b667
        else if (row === 9 || row === 10) dye = 0x751f29
        return body.vertex(dye, ...panel(u, hem), 0.94 + 0.22 * sin(3 * PI * u + 0.48 * hem))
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
  }
  for (const { calf, s } of limbs) {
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
  const swing = ballroomHoops(rig)
  head.userData.tendrils = []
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
    const first = head.vertices.length / 3
    head.stroke(hair, [
      [s * 6.78, 10, 3.4, 1.55], [s * 6.21, 8.43, 5.16, 1.1],
      [s * 6.52, 6.31, 4.72, 0.83], [s * 7.28, 4.41, 3.66, 0.69],
      [s * 6.45, 2.17, 4.01, 0.48], [s * 6.94, 0.91, 4.65, 0.38],
      [s * 7.52, -0.2, 4.92, 0.24], [s * 7.32, -1.31, 4.65, 0.08],
    ], 0.71)
    head.userData.tendrils.push([first, head.vertices.length / 3])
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
  silkRose(head)
  for (const { lower } of limbs) stripe(lower, gold, -16, 3.47, 3.6, 1.32)
  return waltz(rig, true, swing)
}

// A fixed post through the lobe and a freely turning hammered oval.
// Include the small change in torso scale as the dancer breathes.
function ballroomHoops({ head, part }) {
  const drops = sides.map((s) => {
    const x = s * head.userData.lobe
    head.oval(gold, x, 2.98, 0.62, 0.49, 0.52, 0.46)
    head.stroke(0xba6b22, [[x, 2.98, 0.62], [x + s * 0.58, 2.61, 1.04], [x + s * 0.72, 2.13, 1.2]], 0.25)
    const ring = part(head, 'Waltz hoop', x + s * 0.72, 2.13, 1.2)
    ring.grid(25, 6, (j, k, a) => {
      const angle = (PI * j) / 12
      const r = 0.372 - 0.091 * cos(angle)
      const u = (1.39 + r * cos(a)) * sin(angle)
      const v = (2.46 + r * cos(a)) * cos(angle) - 2.46
      const glint = 1.15 + 0.53 * sin(4 * angle + a) + 0.17 * cos(7 * angle)
      return ring.vertex(k === 1 ? 0xffefc3 : k === 3 ? 0x90401a : gold, u, v, r * sin(a), glint)
    })
    return ring
  })
  const down = new Vector3(0, -1, 0)
  const local = new Vector3(), last = new Vector3(), lag = new Vector3()
  const inverse = new Matrix4()
  let previous = -1
  return (time, reduced) => {
    head.updateWorldMatrix(true, false)
    local.copy(down).transformDirection(inverse.copy(head.matrixWorld).invert())
    const dt = time - previous
    if (reduced || previous < 0 || dt <= 0 || dt >= 0.25) lag.set(0, 0, 0)
    else {
      const damp = Math.exp(-8 * dt)
      lag.multiplyScalar(damp).addScaledVector(last.sub(local), (0.095 * (1 - damp)) / dt)
    }
    previous = time
    last.copy(local)
    local.add(lag).normalize()
    for (const ring of drops) {
      ring.quaternion.setFromUnitVectors(down, local)
      ring.rotateY(0.61 * Math.sign(ring.position.x))
    }
  }
}

// Set the silk flower against the back-left coil. Each petal rolls
// out of the same cup and turns its hem back towards the lamp.
function silkRose(head) {
  const place = (x, y, z) => [
    -5.73 + 0.8 * x + 0.14 * y - 0.58 * z,
    13.26 + 0.97 * y + 0.23 * z,
    -11.71 - 0.6 * x + 0.19 * y - 0.78 * z,
  ]
  head.fabric = [0.39, 0, 0.78]
  // The folded backing anchors the petal bases in the bun, even in profile.
  head.oval(0x71122a, ...place(0, 0, 0.1), 2.27, 2.3, 1.66, 0, 12)
  for (const [count, reach, height, colour, rim] of [
    [7, 4.57, 1.72, 0xa2132b, 0xf45446],
    [5, 3.29, 2.24, 0xc71a31, 0xff7551],
    [4, 1.94, 2.75, 0xd5372c, 0xff9059],
  ]) {
    for (let j = 0; j < count; j++) {
      const start = 2 * PI * j / count + 0.63 * reach
      head.grid(6, 10, (row, col) => {
        const t = row / 5, u = 2 * col / 9 - 1
        const a = start + 0.52 * t + u * 4.24 / count
        const r = reach * (0.14 + 0.86 * t) * (1 - 0.29 * u * u + 0.07 * sin(3 * a))
        const z = height * (1 - (t - 0.84) ** 2) + 0.48 * u - 0.4 * u * u + 0.15 * sin(9 * u + j)
        const light = 0.32 + 0.81 * t + 0.17 * cos(u * 5 + j)
        return head.vertex(row === 5 ? rim : colour, ...place(r * cos(a), r * sin(a), z), light)
      }, false)
    }
  }
  head.fabric = null
  head.oval(gold, ...place(0, 0, 2.71), 0.98, 0.98, 0.98, 0, 9)
  head.oval(ivory, ...place(0, 0, 3.27), 0.67, 0.67, 0.67, 0, 8)

  // A pearl wire follows the curvature of the chignon.
  const wire = [place(-0.2, 2.2, 0)]
  for (let j = 0; j < 12; j++) {
    const a = -0.24 + j * 0.19
    const bead = [-3.7 + 6.62 * sin(a), 11.92 + 5.53 * cos(a), -11.31 - 1.06 * sin(1.58 * a)]
    wire.push(bead)
    const size = 0.41 + 0.19 * sin(PI * j / 11)
    head.oval(ivory, ...bead, size, size, size, 0, 7)
  }
  wire.push([2.5, 10.27, -10.2])
  head.stroke(gold, wire, 0.14)
}

export function lune(scene, p, scale) {
  const hair = 0x602b19,
    shirt = 0x22517c
  const rig = figure(scene, p, scale, {
    yaw: 0,
    skating: true,
    shirt,
    hair,
    skin: 0xf4b59a,
    pants: 0x212841,
    shoe: ivory,
    lace: 0x9c8061,
    build: 0.9,
    trim: ivory,
  })
  const { body, head, limbs } = rig
  jacket(body, shirt, -6, 0.94)
  body.loft(
    0x183955,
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
  iceCollar(body)
  iceHair(head, hair)
  for (const { foot, upper, s } of limbs) {
    pearlSpray(rig.part(upper, 'Shoulder pearls'), s)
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
