import { counterLight } from './counter-light.js'
import { clamp, depth } from '../navigation.js'
import {
  roomKeys,
  serviceBell,
  register,
  fountainPen,
  pillbox,
  bathSheet,
  settleLinen,
  kerchief,
  apronDetails,
  laundryBib,
} from './hotel-work.js'
import {
  figure,
  settle,
  ease,
  lerp,
  grip,
  ink,
  ivory,
  gold,
  sides,
  box,
  earring,
  stripe,
  hairline,
  curls,
  lapels,
  windowed,
  sin,
  cos,
  PI,
  blend,
} from './workshop.js'
import { apron, jacket, snaps, stations, pivotFoot, workBoot } from './rounds.js'
import { Matrix4, Quaternion, Vector3 } from 'three'
import { benchApron, benchGrip, silverLocks, readers, shopBoot, filePass } from './bladesmith.js'

// The wide Marcel wave doubles back at the temple and rolls into a low knot.
function fingerWaves(head, hair) {
  const curl = (path, side, r) => {
    const axis = [side, 0, 0.65]
    head.stroke(hair, path, r, axis, 0.78, 10)
    for (const sign of sides) {
      const line = path.map(([x, y, z, w = 1]) => [
        x + side * 0.58 * r * w, y + sign * w * r * 0.31, z + w * r * 0.56, w,
      ])
      head.stroke(sign > 0 ? 0x664037 : 0x402831, line, 0.14, axis, 0.75, 5)
    }
  }
  curl([
    [0.63, 11.48, 6.4, 0.12], [-0.17, 10.47, 7.28, 0.76], [-2.23, 9.91, 7.29],
    [-4.63, 10.09, 5.92], [-6.42, 8.71, 4.28], [-6.17, 7.27, 4.02, 0.91],
    [-7.32, 5.97, 2.42], [-7.55, 5.09, 0.11], [-6.56, 3.58, -2.12, 0.18],
  ], -0.65, 1.37)
  for (const s of sides) {
    curl([
      [s * 4.98, 10.64, 4.31, 0.11], [s * 6.61, 8.94, 3.27, 0.85],
      [s * 7.47, 7.44, 1.13], [s * 7.63, 6.83, -1.15],
      [s * 7.26, 5.35, -2.48], [s * 7.38, 3.08, -2.07],
      [s * 6.48, 1.41, -3.67], [s * 3.11, 0.68, -6.53, 0.15],
    ], s, 1.32)
  }
  head.oval(hair, 0, 1.66, -6.24, 5.78, 3.91, 3.57)
  for (let i = 0; i < 6; i++) {
    const path = Array.from({ length: 9 }, (_, j) => {
      const a = PI * j / 8
      return [5.22 * cos(a) + 0.19 * i, 1.6 + sin(a) * (i * 1.27 - 3.17),
        -6.48 - sin(a) * (3.42 - 0.27 * (i - 2.5) ** 2), 0.39 + 0.61 * sin(a)]
    })
    head.stroke(hair, path, 0.94, [0, 0, 1], 0.7, 7)
  }
}

// The portrait's burgundy lapels turn out under the bow. The narrow
// copper welt follows the cloth right round the cut of each notch.
function receptionWelt(body) {
  const edge = [
    [5.08, 33.56], [7.53, 31.64], [9.92, 29.02],
    [9.73, 28.69], [7.06, 27.78], [6.71, 27.41],
    [10.02, 26.94], [9.92, 26.55], [8.07, 24.08],
    [6.18, 21.28], [4.51, 18.63], [2.96, 16.03], [0.73, 12.61],
  ]
  body.fabric = [0.49, 0.025, 0.59]
  const rows = [
    [0.54, 0.06, 0x30141f],
    [0.43, 0.57, 0x491924],
    [0.16, 0.94, 0xb55c40],
    [0.04, 1.03, 0xd98454],
    [-0.19, 0.98, 0x92343a],
    [-0.76, 0.88, 0x702033],
    [-1.44, 0.51, 0x431826],
  ]
  for (const s of sides) {
    body.grid(edge.length, rows.length, (i, j) => {
      const [u, seam] = edge[i]
      const [offset, height, dye] = rows[s < 0 ? rows.length - j - 1 : j]
      const x = s * (u + offset * Math.min(1, u / 3))
      // Stand the trim across the notch where the edge runs almost horizontally.
      const turn = i === 3 || i === 4 ? -0.38 : i === 5 || i === 6 ? 0.29 : 0
      const y = seam + turn * Math.max(-0.67, offset)
      return body.vertex(dye, x, y, body.chest(x, y) + height)
    }, false)
  }
  body.fabric = null
}

// The ivory collar folds back under both wings of the bow.
function receptionCollar(body) {
  body.loft(0xe9d6ba, [[31.6, 5.89, 6.35], [34, 5.38, 5.74, 0.24], [35.18, 4.88, 5.22, 0.51]], 28)
  for (const side of sides) {
    body.panel(ivory, [
      [[0.16, 32.4, 8.27], [2.11, 33.6, 7.56], [4.16, 35.28, 4.29]],
      [[1.76, 30.53, 8.77], [4.41, 31.62, 8.06], [5.16, 33.34, 4.71]],
      [[4.31, 28.98, 8.74], [4.78, 30.09, 7.86], [5.28, 31.39, 6.1]],
    ].map(row => row.map(([x, y, z]) => [side * x, y, z])))
  }
  // Pleats fan out from the pinched centre to a turned hem. The upper
  // edge comes forward under the chin as she bends over the guest book.
  const z = body.chest(0, 30) + 1.66
  const satin = 0xe49a27
  body.fabric = [0.44, 0.025, 0.52]
  for (const s of sides) {
    body.grid(11, 32, (i, j, a) => {
      const u = Math.min(i / 9, 1)
      const v = cos(a), face = s * sin(a)
      const x = s * (0.63 + u * (5.17 - 0.71 * v * v + 0.29 * v) - (i === 10 ? 0.19 : 0))
      const y = 31.26 + 0.07 * x + v * (0.83 + 2.03 * u * (1.63 - 0.63 * u)) - 0.19 * u * u
      const fold = cos(7.18 * v - 0.63 * u + s * 0.42)
      const roll = 1.09 * ease(y, 31, 34)
      const depth = face * (i === 10 ? 0.21 : 0.66 + 0.13 * u)
      const f = z + depth + roll - 0.43 * u + (0.46 - 0.17 * u) * fold
      const dye = i === 9 ? 0xffbc4c : i === 10 ? 0xb9641d : satin
      return body.vertex(dye, x, y, f, 0.89 + 0.29 * fold + 0.15 * v)
    }, true, true)
  }
  // Silk wrapped twice around the knot.
  body.loft(satin, [
    [29.78, 0.98, 0.9, z + 0.36, 0.62],
    [30.07, 1.28, 1.03, z + 0.44],
    [31.29, 1.49, 1.18, z + 0.84, 1.1],
    [32.41, 1.26, 0.96, z + 1.03],
    [32.78, 1.07, 0.79, z + 1.18, 1.18],
  ], 24, (p, a, i) => {
    p[3] *= 0.89 + 0.29 * cos(8 * a + 0.47 * i)
  })
  body.fabric = null
  // Curve the pin with the lapel instead of letting one corner stand out.
  const edge = (x, y, lift) => [x, y, body.chest(x, y) + lift]
  const plate = (c, w, h, lift) => body.panel(c,
    [-h, h].map(v => [-w, -w / 2, 0, w / 2, w].map(u => edge(u - 7.3, 21.8 + v, lift))))
  plate(gold, 2.69, 1.02, 1.06)
  plate(0x773931, 2.31, 0.63, 1.17)
  body.stroke(ivory, [-8.89, -7.3, -5.71].map(x => edge(x, 21.85, 1.28)), 0.17)
}

// The narrow shelf between the bell and the green lamp. Keep the
// envelopes below the swing of the key fob on the way to the ledger.
function letterRack(rack) {
  rack.rotation.y = 0.31
  rack.scale.set(0.92, 1, 0.91)
  const wood = 0x713629
  box(rack, 0x341a18, 0, 0.34, 0, 9.8, 0.68, 4.9)
  box(rack, wood, 0, 0.89, 0, 9.56, 0.48, 4.62)
  box(rack, 0x48201a, 0, 3.24, -1.96, 9.33, 4.98, 0.58)
  for (const side of sides) {
    box(rack, wood, side * 4.47, 2.05, 0, 0.51, 2.91, 4.24)
    box(rack, gold, side * 4.47, 3.54, 0, 0.54, 0.16, 4.32)
  }
  // A few slips and folded letters, staggered in the slot.
  for (const [z, x, h, paper, tilt] of [[-1.25, 0.16, 9.14, 0xd4b088, 0.087], [-0.71, -0.41, 8.61, ivory, -0.05],
    [-0.28, 0.48, 7.93, 0x779b94, -0.09], [0.4, -0.09, 7.31, 0xffe1ad, 0]]) {
    const start = rack.vertices.length
    box(rack, paper, x, (1 + h) / 2, z, 7.21, h - 1, 0.34)
    for (let i = start; i < rack.vertices.length; i += 3) rack.vertices[i + 1] += tilt * (rack.vertices[i] - x)
  }
  rack.stroke(0x98633e, [[-3.64, 7.15, 0.59], [0, 5.35, 0.59], [3.46, 7.15, 0.59]], 0.092)
  rack.oval(0xa93622, 0, 5.32, 0.66, 0.72, 0.72, 0.13, 0, 10)
  rack.oval(0xffbf62, -0.06, 5.45, 0.78, 0.29, 0.32, 0.06, 0, 8)
  box(rack, wood, 0, 2.13, 1.94, 9.42, 2.74, 0.62)
  box(rack, gold, 0, 3.54, 1.94, 9.54, 0.19, 0.71)
  box(rack, gold, 0, 2.27, 2.29, 4.51, 1.43, 0.17)
  box(rack, ink, 0, 2.27, 2.41, 3.94, 0.91, 0.13)
  box(rack, ivory, 0, 2.27, 2.51, 3.37, 0.61, 0.12)
  for (const side of sides) rack.oval(gold, side * 3.86, 2.25, 2.28, 0.21, 0.21, 0.13, 0, 6)
}

export function nadia(scene, p, scale) {
  const hair = 0x302129,
    shirt = 0x4c2732
  const { root, body, head, limbs, part, fixture, pose, finish } = figure(scene, p, scale, {
    yaw: -0.51,
    shirt,
    hair,
    skin: 0xb36d4f,
    mouth: 0x843635,
    browSize: 0.64,
    pants: ink,
    shoe: ink,
    build: 0.92,
    trim: gold,
  })
  jacket(body, shirt)
  lapels(body, 0x7b3b41, ivory)
  receptionWelt(body)
  receptionCollar(body)
  snaps(body, gold)
  hairline(head, hair, 5.2)
  fingerWaves(head, hair)
  pillbox(head)
  for (const s of sides)
    earring(head, s * 7.22, 1.67, 1.28, () => {
      head.oval(gold, s * 7.22, 1.64, 1.28, 0.53, 0.62, 0.48, 0, 8)
      head.oval(ivory, s * 7.22, 0.63, 1.28, 0.83, 1.21, 0.82, 0, 9)
      head.oval(0xfffbea, s * 7.46, 0.86, 2.03, 0.24, 0.31, 0.18, 0, 6)
    })
  const keys = part(root, 'Room keys')
  const swing = roomKeys(part, keys)
  const marks = [
    [401, 238, -0.51, 5.7],
    [382, 245, 0.48, 4.1],
    [424, 223, 0, 3.35],
  ]
  const visit = stations(root, 0.362, marks, [0, 2, 1, 0, 1, 2, 0, 2, 1, 2, 0, 1, 0, 2, 1])
  const desk = fixture(marks[2], 'Desk bell')
  const base = part(desk, 'Walnut foot', -1, 42.4, 37)
  const button = part(base, 'Bell plunger')
  // Palm down, forearm crossing the desk towards the bell. Keep the
  // pressing hand aligned to the plunger even as the shoulders breathe.
  const across = new Vector3(0.48, 0, 0.88).normalize()
  const along = new Vector3(across.z, 0, -across.x)
  const inward = across.clone().multiplyScalar(-0.38)
  inward.y = -Math.sqrt(1 - 0.38 ** 2)
  const tap = new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(inward, new Vector3().crossVectors(along, inward), along),
  )
  const indexPad = new Vector3(4.93, -2.67, 3.18).applyQuaternion(tap.clone().invert())
  serviceBell(base, button)
  letterRack(part(desk, 'Letter rack', 7.74, 40.32, 26.66))
  const book = part(fixture(marks[1], 'Guest ledger'), 'Guest list', -4, 50, 33)
  const pageHeight = register(book)
  const write = fountainPen(part, book, tap)
  const light = counterLight(scene, base, book, limbs[0].hand)
  const greet = settle(0.69)
  let attention = 0, delay = 0, canPause = false
  const update = finish((t, g, r) => {
    const { at, foot, bob, sweep, shift, leadTurn, visit: round } = visit(t - delay)
    const fetch = windowed(at(0), 0.2, 1.1, 3.88, 5.16)
    const show = windowed(at(0), 1.39, 2.16, 3.26, 4.18)
    const read = windowed(at(1), 0, 0.8, 3.37, 4.07)
    const row = windowed(at(1), 1.31, 2.62, 2.77, 3.29)
    canPause = (at(1) >= 1.26 && at(1) <= 2.74) || show === 1
    const eyes = ease(attention, 0, 0.33)
    const chin = ease(attention, 0.12, 0.85)
    const rise = ease(attention, 0.28, 1)
    const reach = windowed(at(2), 0.18, 1, 2.39, 3.08)
    const ring = (u) => windowed(u, -0.23, 0, 0.047, 0.23)
    const press = ring(at(2) - 1.34) + (round % 3 ? ring(at(2) - 1.98) : 0)
    const land = (u) => windowed(u, -0.32, -0.23, 0.23, 0.32)
    const touch = land(at(2) - 1.34) + (round % 3 ? land(at(2) - 1.98) : 0)
    button.position.y = -1.39 * press
    const hello = r.hello * (1 - reach) * (1 - read) * (1 - eyes)
    const confirm = round % 2 ? windowed(at(0), 2.12, 2.48, 2.89, 3.45) : 0
    r.focus = 1 - 0.84 * read - 0.71 * reach - 0.67 * confirm
    body.position.set(shift, 51 + bob - 2 * read * (1 - rise), 2 * read)
    body.rotation.set(0.09 + 0.27 * read * (1 - rise) + 0.32 * reach, 0.09 * fetch + 0.12 * g + 0.18 * reach, 0.04 * reach)
    head.rotation.set(
      0.17 + 0.38 * read + 0.14 * reach - 0.22 * show,
      -0.28 * read + 0.26 * row + 0.34 * confirm,
      0.08 * hello,
    )
    // Carry the keys above the ledger. Tuck the elbow in before passing
    // the green lamp, which sits between the bell and the end of the desk.
    const tuck = Math.max(0, Math.min(1, (root.position.x + 512 - 402) / 15))
    keys.position.set(
      15 - 8 * show - 17 * tuck,
      68 + 11 * fetch + 3 * sweep,
      15 + 16 * show - 4 * sweep + 6 * tuck,
    )
    keys.rotation.set(
      0.23 * sweep + 0.14 * sin(t * 3.11),
      -0.23 * leadTurn + 0.66 * confirm,
      0.29 * sin(5.4 * t) * fetch,
    )
    swing(t, sweep, leadTurn, fetch, show)
    const pen = write(at(1), pageHeight, row, chin)
    let palm = blend([-17.65, 56, 11 + 6 * sweep], pen.palm, read)
    // Open a path around the standing barrel before closing the grip.
    const arc = sin(PI * read)
    palm[0] -= 4.3 * arc
    palm[1] += 3.2 * arc
    palm[2] += 5.4 * arc
    palm = blend(palm, [-0.8, 60.5, 27], show)
    palm = blend(palm, [-5.58, 55.11 - 2 * touch + button.position.y, 33.8], reach)
    palm = blend(palm, [-21 + 3 * sin(t * 10), 96, 18], hello)
    palm[2] += 10 * sin(PI * hello)
    pose(-1, foot(-1), palm, [-1, -1, -0.59])
    limbs[0].hand.quaternion.slerp(tap, reach).slerp(pen.writing, read)
    pose(1, foot(1), keys.position.toArray())
    // Meet the guest's eyes before straightening away from the page.
    head.rotation.x = lerp(head.rotation.x, -body.rotation.x - 0.065, chin)
    head.rotation.y = lerp(head.rotation.y, r.aim - body.rotation.y, chin)
    head.rotation.z += 0.074 * rise
    r.face = {
      smile: lerp(0.56 * show, 0.76, rise),
      brow: 0.49 * fetch + 0.23 * press + 0.48 * eyes * (1 - rise),
      effort: 0.65 * read * (1 - eyes),
      y: lerp(-read - 0.78 * reach, 0.12, eyes),
      x: lerp(read * (row - 0.52), r.aim * (1 - chin), eyes),
    }
    r.hands = [
      {
        curl: 0.27 - 0.2 * hello - 0.21 * reach + 0.22 * read,
        pinch: 0.58 * read,
        point: 0.12 * reach,
        spread: 0.91 * hello + 0.32 * reach,
        roll: 0.32 * hello + 0.76 * show,
        bend: 0.13 * hello * sin(9 * t),
        notes: [-0.12 * reach, -0.13 * reach, -0.17 * reach, 0],
        targets: reach > 0.98 ? [null, null, null, indexPad] : undefined,
      },
      { curl: 0.76 - 0.23 * show, pinch: 0.47 + 0.37 * show, roll: 0.13 * show },
    ]
  })
  return (time, dt, player, active, facts, reduced) => {
    attention = greet(active, dt, reduced)
    // Hold the line or the offered keys. Let the bell finish its stroke
    // and the feet complete the walk between stations.
    if (reduced) delay = 0
    else if (canPause && (active || attention > 0)) delay += dt
    const response = update(time, dt, player, active, facts, reduced)
    light()
    return response
  }
}
export function pearl(scene, p, scale) {
  const hair = 0x462520,
    shirt = 0x544e52
  const { root, body, head, limbs, part, pose, finish } = figure(scene, p, scale, {
    yaw: 0,
    hair,
    shirt,
    skin: 0xd79977,
    mouth: 0xa84940,
    browSize: 0.66,
    pants: 0x444445,
    short: true,
    trim: ivory,
    build: 1.04,
    shoe: 0xc3a88a,
    rest: 2,
  })
  jacket(body, shirt, -12, 1.05)
  stripe(body, 0x423d3a, -10.3, 13, 10, .7)
  stripe(body, 0xc3af91, -9.3, 13, 10, .32)
  // Repeat the mark woven into the bath sheets on each sleeve.
  for (const { upper, s } of limbs) {
    const thread = (u, y, lift) => {
      const a = s * PI / 2 + u / 5
      const r = 5.19 + .09 * (y + 5) + .15 * cos(4 * a + s) + .09 * sin(7 * a) + lift
      return [r * .97 * sin(a), y, r * cos(a)]
    }
    for (const side of sides) {
      const wing = (color, rows, lift) => upper.panel(color, rows.map(([x, y, h]) =>
        [thread(side * x, y, lift), thread(side * x, y + h, lift)]))
      wing(0xd55438, [[.1, -6, 1], [1.4, -5.85, 2.15], [2.26, -5.31, 2.24], [3.33, -3.32, .33]], .16)
      wing(0xc73e33, [[.16, -6.3, .38], [1.2, -8.1, 2.2], [1.94, -7.87, 1.98], [2.44, -6.25, .49]], .16)
      upper.stroke(0xf5bc66, [
        thread(0, -4.8, .24), thread(side * .32, -4.08, .25), thread(side * .94, -3.49, .24),
      ], .108)
      wing(0xffc770, [[.76, -5.13, .2], [1.82, -5.16, 1.08], [2.62, -4.21, .22]], .29)
      wing(0xf8d9a1, [[.67, -6.67, .15], [1.37, -7.54, 1.11], [1.88, -7.08, .23]], .29)
    }
    upper.stroke(0xffcd72, [thread(0, -7.21, .27), thread(0, -5.74, .31), thread(0, -4.59, .29)], .27)
    stripe(upper, 0xa82e28, -12.39, 4.88, 4.96, .46)
  }
  laundryBib(body)
  stripe(body, ivory, 9, 11.56, 8.58, 2.02)
  apron(body, ivory, 0xcdaf82, 11, -16, 8)
  curls(head, hair, 13, 6.36, 9, 1.79)
  const scarf = kerchief(head, hair, part)
  const ties = apronDetails(body, part)
  const stack = part(root, 'Fresh linen')
  for (let i = 0; i < 4; i++) bathSheet(part(stack, 'Folded bath sheet'), i)
  const route = stations(
    root,
    0.42,
    [
      [354, 319, -2.3, 3],
      [459, 336, 2.78, 3.71],
      [442, 281, 2.14, 3.32],
      [396, 296, -2.34, 2.91],
    ],
    [0, 1, 2, 3, 1, 0, 3, 2, 1, 3, 0, 1, 2, 3],
  )
  // Finish a crossing before answering. At a work station she can leave
  // the linen half folded and pick up at the very same crease afterwards.
  const answer = settle(1.36)
  const lowerEyes = settle(0.53)
  let counting = 0
  let planted = false, turn = 0, bearing = 0, phrase = 0
  let visitor, workTime, previous
  const update = finish((t, g, r) => {
    const { foot, at, shift, bob, leadTurn, lag, sweep, away: arrived, back } = route(workTime)
    planted = arrived >= 0.9 && back <= -1.2
    if (visitor) {
      const direction = Math.atan2(visitor.x - 512 - root.position.x, depth(visitor) - root.position.z)
      const delta = direction - root.rotation.y
      bearing = Math.atan2(sin(delta), cos(delta))
    }
    const gaze = ease(turn, 0, 0.47)
    const down = counting * gaze
    const lift = ease(turn, 0.08, 0.66)
    const arc = 0.56 * bearing
    const beats = Math.abs(arc) > 1.15 ? 4 : 2
    const pace = clamp((turn - 0.14) / 0.84, 0, 1)
    const pivot = arc * ease(pace, 0, 1)
    const twist = 0.16 * bearing * ease(turn, 0.08, 0.76)
    const side = Math.sign(bearing)
    const transfer = sin(beats * PI * pace) * side
    root.rotation.y += pivot
    // The nearer shoe opens first. Cancel the moving pelvis under the
    // planted shoe, then bring it through once the first foot takes weight.
    function step(s) {
      const shoe = foot(s)
      if (!turn) return shoe
      const [heading, height] = pivotFoot(s, pace, arc, beats)
      const local = heading - pivot
      const [x, , z] = shoe
      shoe[0] = x * cos(local) + z * sin(local)
      shoe[1] += 0.84 * height
      shoe[4] += 0.034 * height
      shoe[2] = z * cos(local) - x * sin(local)
      shoe[3] += local
      return shoe
    }
    const away = at(1),
      stop = at(0)
    const count = windowed(at(2), 0.19, 0.87, 2.31, 3.21)
    const peek = windowed(at(3), 0.1, 0.91, 1.75, 2.81)
    const adjust = windowed(away, 0.19, 1.21, 2.43, 3.31) + windowed(stop, 0.61, 1.22, 1.78, 2.93)
    const tug = windowed(away, 1.32, 1.61, 1.69, 2.12) + count * (0.5 + 0.48 * sin(t * 7.1))
    const brace = windowed(away, 0.03, 0.96, 2.65, 3.3)
    r.focus = (1 - gaze) * (1 - 0.83 * Math.max(brace, count))
    body.position.set(shift - 1.41 * brace, 51 + bob - 2.3 * brace + 1.08 * tug - 5 * peek, 2.4 * brace)
    body.rotation.set(0.094 + 0.211 * adjust - 0.072 * tug + 0.19 * peek, -0.112 * brace, 0.058 * brace)
    body.position.x -= 1.35 * transfer
    body.position.y += (2.3 * brace + 5 * peek) * lift - 0.9 * transfer ** 2
    body.rotation.x = lerp(body.rotation.x, 0.06, lift)
    body.rotation.y += twist
    head.rotation.set(
      0.035 + 0.29 * adjust - 0.086 * tug + 0.3 * count - 0.24 * peek,
      0.16 * sin(1.37 * t) - 0.21 * brace,
      -0.064 * brace,
    )
    stack.position.set(
      0.71 * shift - 1.2 * brace,
      59 + 0.66 * bob - 7 * adjust + 2.22 * tug + 6 * count - 4 * peek + 2 * r.hello,
      19 + 10 * adjust - 3.62 * tug,
    )
    stack.rotation.set(-0.04 + 0.077 * adjust, -0.22 * leadTurn + 0.042 * lag, 0.022 * shift + 0.073 * tug)
    // Draw the stack close before swinging it across. The upper sheets
    // lag behind the hands just as they do on the walk between machines.
    const sway = side * sin(PI * ease(turn, 0.22, 0.97))
    const hold = 0.91 * twist - 0.12 * sway
    // The top fold is level with her chest. Clear the bib even when
    // she bends to count or peers over the load at the third washer.
    const apronEdge = body.position.z + 20 * sin(body.rotation.x) + 20.2
    const reach = Math.max(apronEdge, lerp(stack.position.z, 22, lift))
    stack.position.x += sin(hold) * reach - 1.35 * transfer
    stack.position.z = cos(hold) * reach
    stack.position.y = lerp(stack.position.y, 62 + 0.45 * sin(t * 1.67), lift) - 1.2 * sway ** 2
    stack.position.y += down * (1.7 + 0.56 * sin(6.4 * t))
    stack.rotation.y += hold
    stack.rotation.z += 0.046 * sway
    settleLinen(stack, t, leadTurn + sway, lag, tug, count, bob)
    ties(lag, sweep, leadTurn + sway, adjust, tug)
    scarf(lag, sweep, leadTurn + sway, tug)
    for (const s of sides) pose(s, step(s), grip(stack, s * 11.94, 0.7, 1.6), [s * 0.86, -1, -0.62], 0.81 * s)
    // The shared pose solver has added its walking and proximity cues.
    // Let the eyes lead, then give the shoulders time to catch up.
    if (gaze) {
      const look = clamp(bearing - pivot - body.rotation.y, -1.13, 1.13)
      // At the first count she turns with the load but keeps her eyes
      // on its edge. The white dinner jacket is the exception.
      head.rotation.y = lerp(head.rotation.y, lerp(look, 0.09 * side, counting), gaze)
      head.rotation.x = lerp(head.rotation.x, -0.12 + 0.07 * phrase, gaze) + 0.62 * down
      head.rotation.z += 0.088 * side * gaze
    }
    r.face = {
      effort: 0.69 * brace + 0.43 * count,
      brow: 0.8 * peek + 0.42 * gaze,
      tilt: 0.45 * peek,
      y: (-0.83 * adjust + 0.6 * peek) * (1 - gaze) - 0.86 * down,
      jaw: 0.22 * tug * (1 - gaze) + 0.57 * phrase,
    }
    r.hands = [
      { curl: 0.46 + 0.18 * brace, spread: 0.37, roll: 0.1 * adjust },
      { curl: 0.49 - 0.22 * tug, pinch: 0.76 * tug, spread: 0.3 * (1 - adjust), bend: 0.14 * tug },
    ]
  })
  return (time, dt, player, active, facts, reduced, speech) => {
    const holding = active && (planted || reduced)
    if (reduced) workTime = 2
    else if (previous === undefined) workTime = time
    else if (!holding && !turn) workTime += time - previous
    previous = time
    visitor = holding && (!turn || reduced) ? player : null
    turn = answer(holding, dt, reduced)
    const sheets = (speech?.beat === 'hello' && !speech.dinnerJacket) || speech?.beat === 'hub'
    counting = ease(lowerEyes(active && sheets, dt, reduced), 0, 1)
    phrase = 0
    if (!reduced && speech?.span > 0) {
      const { clock, span } = speech
      const voice = ease(clock, 0, 0.1) * ease(span - clock, 0, 0.18)
      phrase = voice * (0.49 + 0.32 * sin(16 * clock) + 0.18 * sin(24.7 * clock))
    }
    return update(time, dt, player, active, facts, reduced)
  }
}
export function otto(scene, p, scale) {
  const hair = 0xb5a693,
    shirt = 0x56626b
  const { body, head, root, limbs, part, pose, finish } = figure(scene, p, scale, {
    yaw: -1.37,
    carryingHand: benchGrip,
    shirt,
    hair,
    skin: 0xe2a77a,
    trim: 0x877462,
    short: true,
    pants: 0x2f3442,
    shoe: ink,
    build: 1.12,
    browSize: 1.1,
    jaw: 6.12,
    shoulder: 14,
    nape: { top: 9.3, spread: 1.5 },
  })
  jacket(body, shirt, -6, 1.12)
  benchApron(body)
  for (const { foot, s } of limbs) {
    workBoot(foot)
    shopBoot(foot, s)
  }
  silverLocks(head)
  readers(head)
  const vertical = new Vector3(0, 1, 0)
  const file = part(root, 'Edge file')
  // A turned handle, a brass ferrule and a flat file cut with teeth.
  file.stroke(
    0xa66943,
    [
      [0, 0, -7.6, 0.6],
      [0, 0, -6, 1.05],
      [0, 0, -2, 1],
      [0, 0, 1.8, 0.78],
      [0, 0, 3, 0.7],
    ],
    1.7,
  )
  file.stroke(
    gold,
    [
      [0, 0, 2.4],
      [0, 0, 3.8],
    ],
    1.28,
  )
  for (const z of [-5.3, -1.4]) file.oval(0x7d4a2b, 0, 0, z, 1.86, 1.86, 0.2)
  // The steel narrows to a tang at the ferrule and tapers toward the
  // tip. Both faces are double cut: fine diagonals crossed by a second,
  // shallower set, in place of ten rungs.
  file.stroke(
    0xb4bdbd,
    [
      [0, 0, 2.6, 0.45],
      [0, 0, 4.4, 0.6],
      [0, 0, 6.2, 0.95],
    ],
    1.05,
    [0, 1, 0],
    0.4,
    8,
  )
  box(file, 0xb4bdbd, 0, 0, 13.3, 2, 0.84, 15)
  box(file, 0xb4bdbd, 0, 0, 22, 1.7, 0.8, 2.6)
  box(file, 0xb4bdbd, 0, 0, 24, 1.3, 0.74, 1.6)
  // A straight tooth needs only its two end rings. Keep the hexagonal
  // section that sets the contact height against the skate.
  for (const y of [-0.43, 0.43])
    for (let i = 0; i < 20; i++) {
      const z = 5.9 + 0.72 * i
      file.stroke(
        0x6f797a,
        [
          [-0.98, y, z],
          [0.98, y, z + 1.1],
        ],
        0.075, undefined, 1, 6, 1,
      )
      if (i % 2)
        file.stroke(
          0x8d9798,
          [
            [0.98, y, z - 0.2],
            [-0.98, y, z + 0.6],
          ],
          0.06, undefined, 1, 6, 1,
        )
    }
  // Fine cold chips leave the runner on the working stroke. Keep them
  // together in one mesh and collapse each curl as it leaves the light.
  const filings = part(root, 'Steel filings', 3, 51.48, 31)
  const cuts = []
  for (let i = 0; i < 7; i++) {
    const first = filings.vertices.length / 3
    filings.stroke(i % 2 ? 0xc5e3f5 : 0xfff5da, [
      [-0.26, 0.67, 0, 0.4], [0, 0, 0.11], [0.16, -0.71, 0, 0.47],
    ], 0.29, [0, 0, 1], 0.78, 4, 3)
    cuts.push([first, filings.vertices.length / 3])
  }
  const curls = new Float32Array(filings.vertices)
  let pressure = 0
  function shave(phase, load) {
    pressure = load * (0.5 + 0.5 * cos(phase))
    const turn = (phase + 1) % (2 * PI)
    filings.visible = load > 0.96 && turn < 4.35
    if (!filings.visible) return
    const strength = ease(load, 0.96, 1)
    const points = filings.geometry.attributes.position
    for (let i = 0; i < cuts.length; i++) {
      const [first, end] = cuts[i]
      const age = clamp((turn - 0.27 * i) / 9.4, 0, 0.28)
      const size = strength * ease(age, 0, 0.025) * (1 - ease(age, 0.16, 0.28))
      const spin = 30 * age + i
      const c = cos(spin), s = sin(spin)
      const x = 23 * age * sin(i * 7.5)
      const y = age * (8 * sin(i * 5) - 281 * age)
      const z = 0.56 + (31 + 11 * cos(i * 4)) * age
      for (let j = first; j < end; j++) {
        const a = curls[3 * j] * size, b = curls[3 * j + 1] * size
        points.setXYZ(j, x + a, y + b * c, z + b * s + curls[3 * j + 2] * size)
      }
    }
    points.needsUpdate = true
    filings.geometry.computeVertexNormals()
    filings.geometry.computeBoundingSphere()
  }
  // He holds the skate's runner edge up: a flat steel strip whose toe
  // curls back toward the two stanchions and their sole plates.
  const blade = part(root, 'Steel runner', -4, 50, 31)
  blade.stroke(
    0x657e94,
    [
      [-14.6, -3.4, 0, 0.45],
      [-14, -1.2, 0, 0.8],
      [-12, 0, 0],
      [10, 0, 0],
      [13.2, -0.5, 0, 0.75],
    ],
    1.5,
    [0, 0, 1],
    0.32,
    8,
  )
  // Dark hollow and a fine polished bevel below the actual contact line.
  for (const s of sides) {
    const bevel = (height, depth) => [
      [-14.1, -1.68 + height, s * depth * 0.78, 0.1],
      [-12, height, s * depth],
      [10, height, s * depth],
      [13.06, -0.47 + height, s * depth * 0.75, 0.25],
    ]
    blade.stroke(0x647a82, bevel(-0.42, 0.46), 0.33)
    blade.stroke(0xe2f7fd, bevel(0.92, 0.36), 0.32)
  }
  blade.stroke(
    0x8f9495,
    [
      [-8.4, -3.3, 0],
      [7.4, -3.3, 0],
    ],
    0.5,
  )
  for (const [x, w] of [
    [-8, 6.4],
    [7, 4.6],
  ]) {
    box(blade, 0x536374, x, -3.3, 0, 1.7, 4.2, 1.1)
    box(blade, 0xb1b7b7, x, -5.7, 0, w, 0.6, 3.6)
    for (const k of [-1, 1]) blade.oval(0x6d7374, x + k * (w / 2 - 0.9), -6.05, 0, 0.42, 0.2, 0.42, 0, 6)
  }
  return finish((t, g, r) => {
    const u = t % 8.44,
      action = windowed(u, 0.5, 1.41, 5.35, 6.11),
      verify = windowed(u, 6.2, 6.91, 7.61, 8.42)
    const sight = windowed(t % 25.32, 9, 10.73, 12.09, 13.89)
    // Pause between filing passes and tip the steel into the light.
    const test = Math.floor(t / 8.44) % 3 === 2 ? windowed(u, 2.32, 2.96, 3.51, 4.19) : 0
    const stroke = filePass(file, t, u, action, sight, test, shave)
    r.focus = 1 - 0.84 * Math.max(action, verify, sight)
    // Face the bench for the cut. Turn at the waist to look along the
    // steel under the lamp, leaving both boot soles at their marks.
    const turn = 0.42 * verify + 0.66 * sight + 0.47 * test
    body.rotation.set(0.18 + 0.29 * action * (1 - sight) + 0.023 * stroke, turn - 0.047 * stroke, -0.019 * stroke, 'YXZ')
    head.rotation.set(0.38 - 0.19 * action - 0.26 * verify, 0.1 * sin(1.6 * t) - 0.16 * sight, -0.19 * test)
    blade.position.set(-4, 50 + 23 * verify + 32 * sight + 11 * test, 31 - 13 * verify - 7 * sight)
    blade.rotation.set(0.54 * test, 0.31 * sight, 0.27 * sight * sin(3 * t), 'YXZ')
    blade.position.applyAxisAngle(vertical, turn)
    blade.rotateOnWorldAxis(vertical, turn)
    file.position.applyAxisAngle(vertical, turn)
    file.rotateOnWorldAxis(vertical, turn)
    // Set the wrists behind the palms, then anchor the fingers to the
    // tools. The supporting wrist rolls under the steel as he raises it.
    const lift = Math.max(verify, sight, test)
    pose(-1, [-8, 5.6, 2], grip(blade, -9.6, 1.31 - 3.16 * lift, -2.54))
    pose(1, [9, 5.6, -6], grip(file, 2.42, 1.28 + 0.88 * (1 - action + sight + test), -1.75))
    limbs[0].hand.position.fromArray(grip(blade, -9, 0, 0))
    limbs[1].hand.position.copy(file.position)
    r.face = {
      effort: 0.6 * action + 0.4 * sight,
      wink: 0.83 * sight,
      tilt: 0.55 * sight,
      y: -0.81 * action * (1 - sight),
      x: 0.23 * stroke,
    }
    r.hands = [
      { tool: blade, load: 0.35 * lift + 0.68 * pressure },
      { tool: file, load: pressure },
    ]
  })
}
