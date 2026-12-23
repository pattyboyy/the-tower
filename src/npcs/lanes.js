import * as T from 'three'
import {
  figure,
  sides,
  fold,
  ink,
  stripe,
  ivory,
  hairline,
  keys,
  ease,
  windowed,
  blend,
  sin,
  cos,
  PI,
  lerp,
  curtain,
} from './workshop.js'
import { makeShadow } from '../porter.js'
import { scoreCard } from './score-card.js'
import { lanesClosed } from '../cues.js'
import { bowlingGrip, drill } from './bowling-grip.js'

// He waits for his ball to come back up before he leaves it there.
const stop = 4.9
// The end of the divider between the lanes, for a man with his back to them.
const kerb = new T.Vector3(25.4, 13.8, -9.4)

// Lennart bowls right handed. Phase zero is shared with the lane sound and
// the relay light above the pins. All coordinates are in his stance frame.
export function len(scene, person, scale) {
  const shirt = 0x1b8893,
    skin = 0xdcaa8a,
    hair = 0x342127
  const { body, head, part, limbs, root, pose, finish } = figure(scene, person, scale, {
    pivot: true,
    yaw: -2.46,
    build: 1.08,
    shoulder: 14,
    short: true,
    shirt,
    skin,
    hair,
    trim: ivory,
    pants: 0x302939,
    shoe: 0xa33d28,
    lace: ivory,
    cheek: 7,
    jaw: 6.26,
    browSize: 0.9,
    rest: 8,
  })
  body.loft(
    shirt,
    [
      [-5, 13.6, 9.1],
      [0, 13.7, 9.7],
      [3, 12.6, 9, 0, 0.61],
      [7, 13.36, 9.31],
      [18, 14, 9.05],
      [27, 16, 8.74],
      [30, 15, 7.73],
      [34, 5, 5.2],
    ],
    144,
    fold,
  )
  body.loft(ivory, [
    [31.5, 7.4, 6.5, 0.62], [33.2, 6.83, 6.16, 0.57], [35.4, 5.63, 5.82, 0.5],
  ])
  for (const s of sides) {
    // Roll the collar over the curved shirt and lift the points off it.
    const at = (x, y, h) => [s * x, y, body.chest(s * x, y) + h]
    const edge = [at(1.18, 27.5, 0.88), at(5.2, 26.1, 1.38), at(9, 23.3, 1.79)]
    body.panel(ivory, [
      edge,
      [at(2.2, 29, 0.96), at(5.3, 28.5, 1.45), at(8.86, 27, 1.25)],
      [at(3.31, 31.24, 0.89), at(6, 31, 1.24), at(9.42, 30, 1.08)],
      [[s * 3, 35, 5.8], [s * 5.9, 33.85, 4.7], [s * 8.9, 31.9, 4.6]],
    ])
    body.stroke(0xf3bb58, edge, 0.29)
    head.oval(hair, s * 1.74, 2.36, 7.49, 2.35, 0.94, 0.86, -s * 0.3)
  }
  hairline(head, hair, 3)
  // A pompadour combed up off the forehead and back over the crown, highest
  // in the middle and leaning a little to his left.
  for (let j = 0; j < 11; j++) {
    const u = j / 10 - 0.5,
      x = 10.6 * u,
      mid = 1 - 4 * u * u,
      round = Math.sqrt(1 - (x / 7.6) ** 2)
    head.stroke(
      j % 3 === 1 ? 0x4a2a25 : hair,
      [
        [x * 1.02, 10.2 + 0.5 * mid, 7.5 * round + 0.2, 0.4],
        [x, 12.3 + 0.7 * mid, (7.9 + 1 * mid) * round + 0.4],
        [x * 0.97 + 0.3, 14.7 + 1.3 * mid, (7.3 + 0.9 * mid) * round + 0.4],
        [x * 0.92 + 0.6, 15.7 + 0.9 * mid, 4.3],
        [x * 0.85 + 0.8, 15.6 + 0.3 * mid, 0.8, 0.3],
      ],
      1.22 + 0.13 * Math.cos(j * 2.3),
      undefined,
      1,
      8,
    )
  }
  for (let j = 0; j < 5; j++) body.oval(ivory, 0, 2 + 5.4 * j, 9.46, 0.47, 0.53, 0.47)
  // Three embroidered pins on the back, a turned cuff and two-tone shoes.
  for (const x of [-4, 0, 4]) {
    const y = 11 + (x ? 0 : 3)
    body.loft(
      ivory,
      [
        [y, 1.1, 1, -9],
        [y + 3, 1.84, 1.6, -9],
        [y + 7, 0.7, 0.7, -9],
        [y + 9, 1, 1, -9],
        [y + 10, 0.44, 0.5, -9],
      ],
      10,
      (v) => (v[0] += x),
    )
    body.oval(0xb43021, x, y + 6.7, -9.6, 0.86, 0.74, 0.46)
  }
  body.oval(ink, 1, 12, -9.6, 4, 4, 2)
  // The emblem's ball is drilled with three holes and catches a glint.
  for (const [x, y] of [
    [0.2, 13.3],
    [1.9, 13.5],
    [1.3, 11.9],
  ]) {
    const d = ((x - 1) ** 2 + (y - 12) ** 2) / 16
    body.oval(0x4d535c, x, y, -9.6 - 2 * Math.sqrt(1 - d) + 0.06, 0.52, 0.52, 0.16)
  }
  body.oval(0x6a7480, -1.1, 14, -10.75, 0.85, 0.3, 0.2, 0.7)
  for (const { foot, upper, lower, s } of limbs) {
    foot.oval(ivory, 0, -1.86, 8.88, 4.33, 2.57, 4.48)
    stripe(upper, 0xf6b142, -10, 5.75, 5.3, 0.67)
    if (s < 0) stripe(lower, ink, -16, 3.7, 3.66, 5)
  }
  const score = scoreCard(part, root, body)
  const ball = part(root, 'Sea glass • drilled resin')
  const radius = 7.59
  ball.oval(0x08748a, 0, 0, 0, radius, radius, radius, 0, 36)
  for (let j = 0; j < 8; j++) {
    const path = []
    for (let i = 0; i <= 18; i++) {
      const a = i * 0.35,
        lat = (j - 3.5) * 0.31 + 0.13 * sin(3 * a + j * 0.49)
      path.push([
        7.48 * sin(a) * cos(lat),
        7.48 * sin(lat),
        7.48 * cos(a) * cos(lat),
        0.52 + 0.48 * sin(i * 0.57) ** 2,
      ])
    }
    ball.stroke(j % 2 ? 0x224b72 : 0x58bcb9, path, 0.46)
  }
  drill(ball,ink)
  const [contact, long] = makeShadow(root)
  long.visible = false
  const release = [-15, 7.7, 24]
  const releasePalm = bowlingGrip(12).offset.add(new T.Vector3(...release)).toArray()
  const hold = [-6, 64, -1]
  const cradle = [2, 24, -52]
  // A pair of guide rails brings the ball level with the top of the return.
  const rack = part(root, 'Return cradle')
  for (const s of sides) {
    rack.stroke(
      0x38353a,
      [
        [s * 5 + 2, 0, -52],
        [s * 5 + 2, 17, -52],
        [s * 5 + 2, 18, -58],
        [s * 5 + 2, 17, -74],
      ],
      1.25,
    )
    rack.stroke(
      0xca9152,
      [
        [s * 5 + 2, 21, -46],
        [s * 5 + 2, 17, -50],
        [s * 5 + 2, 18, -67],
      ],
      0.76,
    )
  }
  // Fix the slide foot before release. Uncross the trailing leg first,
  // then step around the ball return in short alternating placements.
  // Entries are lift time, plant time, x, z, heading and ankle pitch.
  const crossed = [16, -16, -0.27, 0.5]
  const planted = [7, 19, 0.08, 0]
  const marks = [
    [
      [0, 0, ...crossed],
      [0.76, 1.54, -8, -4, -0.08, 0],
      [3.25, 3.76, -6, -12, -0.79, 0],
      [4.17, 4.61, 6, -21, -2.65, 0],
      [4.98, 5.28, 8, -19, -3.06, 0],
      [7.16, 7.58, -2, -26, -1.46, 0],
      [7.99, 8.49, -8, -20, -0.08, 0],
      [10.14, 10.68, -9, -10, -0.24, 0],
      [11.29, 11.96, ...crossed],
    ],
    [
      [0, 0, ...planted],
      [1.56, 2.2, 8, 2, 0.08, 0],
      [3.77, 4.16, 1, 0, -1.42, 0],
      [4.62, 4.97, -8, -17, -2.9, 0],
      [6.67, 7.15, -5, -11, -2.11, 0],
      [7.59, 7.98, 6, -14, -0.55, 0],
      [8.5, 8.78, 8, -20, 0.08, 0],
      [10.73, 11.28, ...planted],
    ],
  ]
  function footprint(u, steps) {
    let at = steps[0].slice(2),
      rise = 0
    for (const [lift, land, ...target] of steps.slice(1)) {
      if (u < lift) break
      const f = ease(u, lift, land)
      at = blend(at, target, f)
      rise = sin(PI * f)
    }
    const [x, z, heading, pitch] = at
    return [x, 5.6 * cos(pitch) + 13.18 * sin(pitch) + 5.6 * rise, z, heading, pitch]
  }
  let over = false,
    plain = false
  const since = curtain('bowling', 12, stop)
  const update = finish((t, g, r) => {
    // The frame he is on when it ends is bowled out.
    const ended = since(t, over, plain)
    const done = ended !== null
    const rested = ended ?? 0
    const u = done ? stop : t % 12
    ball.userData.deliveryTime = u
    const grip = bowlingGrip(u)
    const round = Math.floor(t / 12) % 3
    r.focus = windowed(u, 1.08, 1.77, 3.32, 4.04) + windowed(u, 8.21, 8.71, 9.57, 10.16)
    const retrieve = windowed(u, 3.3, 5.1, 6.6, 8.48)
    const drive = windowed(u, 10.85, 11.98, 12, 12.1) + 1 - ease(u, 0.68, 2.51)
    // On the quiet delivery he starts back early, making time to
    // mark the card. Advance his foot placements with his shoulders.
    const writing = !done && round === 0 && u > 2.09 && u < stop
    const stride = writing ? keys(u, [
      [2.09, 2.09], [2.46, 2.64], [3.4, 4.23], [3.96, 4.81], [stop, stop],
    ])[0] : u
    const [offset, height, lean, turn] = keys(stride, [
      [0, 6, 34, 1.12, 0],
      [0.62, 7, 38, 0.88, 0.25],
      [2.3, 0, 53, 0.12, 0.12],
      [3.2, -1, 53, 0.07, 0],
      [5.1, -18, 51, 0.22, -2.97],
      [5.96, -18, 39, 0.81, -2.98],
      [6.27, -18, 39, 0.81, -2.98],
      [6.99, -18, 51, 0.22, -2.56],
      [8.6, -20, 53, 0.1, 0],
      [10, -20, 52, 0.14, 0],
      [11.12, -12, 47, 0.48, -0.29],
      [12, 6, 34, 1.12, 0],
    ])
    body.position.set(3 * drive, height + 0.21 * sin(u * PI), offset)
    body.rotation.set(lean, turn, -0.2 * drive, 'YXZ')
    const anticipate = windowed(stride, 2.94, 3.72, 4.09, 4.98)
    const lane = windowed(u, 6.62, 7.37, 7.79, 8.54)
    body.position.y -= 1.5 * (anticipate + lane)
    head.rotation.set(
      -0.79 * lean + 0.26 * retrieve + 0.12 * anticipate,
      0.14 * sin((u * PI) / 3) - 0.51 * anticipate + 0.53 * lane,
      0.12 * drive,
    )
    let pos = hold
    if (u < 3) {
      const k = u / 3
      pos = [-15 + 4 * sin(k * PI), 7.7, 24 + 390 * k]
    } else if (u < 6.22) pos = [2, 16 + 8 * ease(u, 4.93, 5.52), -73 + 21 * ease(u, 4.93, 5.67)]
    else if (u < 8.6)
      pos = keys(u, [
        [6.22, ...cradle],
        [6.9, -13, 54, -41],
        [7.63, -24, 61, -15],
        [8.6, ...hold],
      ])
    else if (u > 9.74)
      pos = keys(u, [
        [9.74, ...hold],
        [10.35, -20, 53, 6],
        [10.99, -24, 45, -37],
        [11.36, -22, 33, -32],
        [11.73, -19, 14, 1],
        [12, ...release],
      ])
    // Match the forward speed of the lane roll at release.
    if (u > 11.73) {
      const f = (u - 11.73) / 0.27
      // The inbound spline arrives at 86 units/s. Carry that slope
      // through the last arc, leaving the hand at 130 units/s.
      pos[2] = 1 + 23 * f * f * (3 - 2 * f) + 0.27 * f * (1 - f) * (86 * (1 - f) - 130 * f)
    }
    // Keep the grip within reach as the shoulder dips into the swing.
    if (u > 10.3) {
      const socket = new T.Vector3(-14, 29, 0).applyQuaternion(body.quaternion).add(body.position)
      pos = new T.Vector3(...pos).add(grip.offset).sub(socket).clampLength(0, 39.9).add(socket).sub(grip.offset).toArray()
    }
    if (done) pos = [2, 16 + 8 * ease(stop + rested, 4.93, 5.52), -73 + 21 * ease(stop + rested, 4.93, 5.67)]
    ball.visible = u < 3 || u + rested > 4.98
    ball.position.set(...pos)
    grip.spin(ball,radius)
    contact.visible = ball.visible && pos[1] < 32
    contact.position.set(pos[0], 0.82, pos[2])
    contact.scale.setScalar(0.33)
    contact.material.opacity = 0.85 * (1 - ease(pos[1], 9, 32))
    const right =
      u < 6.22
        ? keys(u, [
            [0, ...releasePalm],
            [.11,-16.6,19.6,29.8],
            [0.51, -15, 62, 58],
            [1.41, -19, 47, 37],
            [2.71, -18, 45, 3],
            [4.6, 12, 47, -21],
            [5.97, 0.7, 30, -55.2],
            [6.22, 0.7, 30, -55.2],
          ])
        : pos
    const left = keys(u, [
      [0, 48, 60, 8],
      [1, 42, 61, 7],
      [2.81, 17, 45, 2],
      [5, -21, 46, -17],
      [5.96, -5, 24, -51],
      [6.22, -5, 24, -51],
      [6.96, -20, 53, -41],
      [7.68, -21, 61, -11],
      [8.6, 1, 62, -1],
      [10, 1, 62, -1],
      [10.92, 38, 61, -14],
      [12, 48, 60, 8],
    ])
    // Keep the release tied to the sound, vary the response to the pins.
    const cheer = windowed(u, 1.9, 2.33, 2.58, 3.34) * Math.max(r.hello, round === 1 ? 1 : 0)
    const wince = round === 2 ? windowed(u, 2.08, 2.51, 2.76, 3.43) : 0
    // On a quiet frame Lennart tries to steer the ball with his free
    // hand, following it with his shoulders before the pins fall.
    const coax = round === 0 ? windowed(u, 0.71, 1.19, 1.74, 2.39) : 0
    left[0] += coax * (6 * sin(u * 8) - 9)
    left[1] += 13 * coax
    left[2] += 21 * coax
    body.rotation.z -= 0.095 * coax
    left[0] += cheer * 9 + 2.56 * windowed(u, 2.52, 3.04, 3.27, 3.9)
    left[1] += cheer * 41
    left[2] += cheer * 12
    head.rotation.x += 0.31 * wince - 0.15 * cheer
    head.rotation.z += 0.23 * wince
    const yaw = turn * 0.99
    // Two steps across to the kerb, and down. After that he has nothing to do
    // but rub the arm he bowled with, and look round now and then at the pins.
    const across = ease(rested, 0.1, 1.7),
      down = ease(rested, 1.2, 2.9)
    const idle = rested % 15.4
    const rub = down * windowed(idle, 6.2, 7.3, 10.1, 11.2)
    const glance = down * windowed(idle, 12, 12.9, 13.9, 14.8)
    root.userData.turned = -PI * across
    if (done) {
      const height = lerp(body.position.y, kerb.y, down)
      body.position.lerp(kerb, across)
      body.position.y = height
      body.rotation.set(lerp(lean, 0.3, down) + 0.34 * windowed(rested, 1, 1.7, 2.1, 3), lerp(turn, -PI, across), 0, 'YXZ')
      body.rotation.y += 0.32 * glance
      head.rotation.set(
        lerp(head.rotation.x, 0.05 + 0.11 * rub - 0.1 * glance, down),
        0.06 * sin(0.5 * rested) * (1 - glance) + 1.02 * glance + 0.24 * rub,
        0.03 * sin(0.37 * rested),
      )
      r.focus = down * (1 - glance)
    }
    const card = score(writing ? u : 0, r, head)
    for (const s of sides) {
      const foot = footprint(stride, marks[s < 0 ? 0 : 1])
      const hand = s < 0 ? right : left
      const bend = [
        s * cos(yaw),
        -0.8,
        -0.55 - s * sin(yaw) - (s > 0 ? 1.24 * windowed(u, 9.34, 10.4, 11.13, 11.91) : 0),
      ]
      if (!done) {
        const palm = limbs[s < 0 ? 0 : 1].hand
        if (card) {
          const elbow = new T.Vector3(s, -1, -0.6).applyQuaternion(body.quaternion)
          pose(s, foot, blend(hand, card.point(s), card.reach), blend(bend, elbow.toArray(), card.reach))
          card.turn(s, palm)
        } else {
          pose(s, foot, grip.aim(s, hand, pos), bend)
          grip.turn(s, palm)
        }
        continue
      }
      const step = ease(rested, s < 0 ? 0 : 0.75, s < 0 ? 0.85 : 1.6)
      const plant = blend([...foot, 0, 0].slice(0, 5), [25.4 - s * 8.6, 5.6, -37 - s, -PI - s * 0.16, 0], step)
      plant[1] += 5 * sin(PI * step)
      // Forearms on his knees, hands loose between them.
      const rest = [25.4 - s * 4.6, 29.5 + 0.3 * sin(0.9 * rested + s), -35.5]
      if (s > 0) for (const [i, x] of [39.5 + sin(5.1 * rested), 36, -15].entries()) rest[i] = lerp(rest[i], x, rub)
      pose(s, plant, blend(hand, rest, ease(rested, 0.6, 2.7)), blend(bend, [-s, -0.7, s > 0 ? -0.5 * rub : 0.1], down))
    }
    const gripBall = windowed(u, 5.96, 6.23, 11.86, 12)
    const follow = 1 - ease(u, 0.54, 1.36) + ease(u, 11.81, 12)
    r.face = {
      smile: 0.96 * cheer - 0.51 * wince,
      blink: 0.68 * wince,
      effort: 0.76 * gripBall + 0.39 * follow,
      brow: 0.76 * cheer - 0.31 * wince,
      y: -0.88 * retrieve - 0.39 * follow,
      x: 0.52 * lane,
      jaw: 0.74 * cheer,
    }
    r.hands = [
      {
        curl: 0.24 + 0.44 * gripBall - 0.19 * follow,
        spread: 0.44 * gripBall + 0.82 * follow,
        notes: [-0.26 * gripBall, 0.16 * gripBall, 0.17 * gripBall, -0.24 * gripBall],
        bend: -0.26 * follow * windowed(u,0,.25,1.3,1.5),
      },
      {
        curl: 0.22 + 0.64 * cheer,
        spread: 0.56 * drive + 0.38 * wince,
        point: 0.82 * coax,
        roll: 0.21 * anticipate + 0.34 * coax,
      },
    ]
    if (card) {
      const w = card.reach
      r.face.y = lerp(r.face.y, -0.69, w)
      r.face.effort += 0.38 * w
      r.hands[0].curl += 0.39 * w
      r.hands[0].pinch = w
      r.hands[1].curl += 0.17 * w
      r.hands[1].pinch = 0.73 * w
    }
    grip.fingers(r.hands)
    if (done) {
      r.face = { y: -0.34 * down * (1 - glance), effort: 0.2 * rub, smile: 0.16 * down }
      r.hands = [{ curl: 0.42 }, { curl: 0.42 + 0.12 * rub }]
    }
  })
  return (time, dt, player, active, facts, reduced) => {
    over = lanesClosed(facts)
    plain = reduced
    return update(time, dt, player, active, facts, reduced)
  }
}
