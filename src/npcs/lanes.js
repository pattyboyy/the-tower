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

function sidePart(head, hair) {
  hairline(head, hair, 1.19)
  // The curl over the brow rises from the short side and folds under
  // at his left temple. Comb the crest back into the crown.
  for (let i = 0; i < 7; i++) {
    const t = i / 6, rise = 3.35 * t, curl = sin(i * 2.37)
    const path = [
      [5.12, 10.2 + .49 * rise, 4.53 - 3.68 * t, .1],
      [3.29, 12.75 + .91 * rise, 6.54 - 3.3 * t, .81],
      [.47 - .91 * t, 13.32 + .91 * rise, 7.51 - 5.26 * t],
      [-2.82 + .36 * curl, 12.4 + 1.15 * rise + .48 * curl, 7.94 - 6.49 * t],
      [-4.93 + .35 * curl, 10.19 + 1.41 * rise + .32 * curl, 7.58 - 7.86 * t, .89],
      [-6.58, 10.14 + 1.18 * rise + .57 * curl, 6.64 - 8.38 * t, .56],
      [-6.67, 10.48 + .59 * rise + .34 * curl, 4.29 - 8.64 * t, .05],
    ]
    head.stroke([hair, 0x503126, 0x2c1d19, 0x40251a][i % 4], path, 1.21 + .34 * curl, [0, 1, .67], .86)
    if (i % 2 === 0) {
      const ridge = path.map(([x, y, z, w]) => [x, y + .75, z + .88, w])
      head.stroke(0x9b633c, ridge, .126, undefined, 1, 4)
    }
  }
  for (const s of sides) {
    for (let j = 0; j < 4; j++) {
      const y = 8.01 + 1.07 * j
      head.stroke(j === 0 ? 0x45362d : hair, [
        [s * 5.67, y + .14, 4.41, .14], [s * 7.21, y + .33, 2.83],
        [s * 7.24, y + .51, -1.07], [s * 5.87, y + .18, -4.91],
        [s * 2.41, y - 1.41, -7.36, .1],
      ], 1.07, [s, 0, -1], .5)
    }
  }
  // The long side is brushed diagonally from the part, through the crown
  // and down into the short back. Turn each tip toward the next wave.
  for (let i = 0; i < 11; i++) {
    const u = (i - 5) / 5
    const root = 4.43 * u + .21 * sin(1.81 * i)
    const radius = Math.sqrt(1 - .63 * u * u)
    const wave = sin(2.23 * i)
    const path = [
      [root + 1.8, 13.23 - 1.49 * u, 3.72, .21],
      [root + .36, 16.32 - 3.48 * u * u + .26 * wave, 1.78, .88],
      [root * 1.36 - 1.68, 10.24 + 6.21 * radius + .34 * wave - 1.52 * Math.max(0, -u), -1.31, 1],
      [root * 1.57 - 1.61 + .33 * wave, 9.26 + 6.0 * radius + .46 * wave, -4.71 * radius, 1],
      [root * 1.67 - .14, 8.55 + 4.37 * radius + .21 * wave, -7.11 * radius, .84],
      [root * 1.63 + 1.02, 7.79 + 2.32 * radius, -8.26 * radius, .55],
      [root * 1.32 + 1.11, 7.17 + .63 * wave, -7.71 * radius, .04],
    ]
    const start = head.vertices.length
    head.stroke([0x4c2e1f, hair, 0x301a17][i % 3], path, 1.07 + .18 * wave, [u, 1, -.5], .72, 6, 14)
    // Break up the sheen as each section turns away from the lane lights.
    const light = Array.from({ length: 15 }, (_, j) => {
      const k = start + 3 * (6 * j + 3)
      const blend = .33 + .29 * sin(i * 1.41 + j * .52)
      const at = n => lerp(head.vertices[k + n], head.vertices[k + n + 3], blend)
      const width = sin(PI * j / 14) * (.62 + .37 * cos(.88 * j + i))
      return [at(0), at(1), at(2), .025 + width]
    })
    head.stroke(i % 3 ? 0x885433 : 0x6e412c, light, .151, undefined, 1, 4, 14)
  }
  // A darker roll at the nape breaks up the straight comb marks.
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const h = 1.69 * i + .47 * s
      head.stroke(i === 1 ? 0x3e2923 : hair, [
        [s * 6.61, 7.1 + h, -2.18, .18], [s * 5.88, 7.06 + h, -4.9],
        [s * 3.31, 5.74 + h, -7.47], [s * .71, 4.91 + h, -7.91, .83],
        [-s * 1.72, 4.27 + h, -7.73, .11],
      ], 1.12, [s, 0, -1], .49, 5)
    }
  }
}

// Lennart bowls right handed. Phase zero is shared with the lane sound and
// the relay light above the pins. All coordinates are in his stance frame.
export function len(scene, person, scale) {
  const shirt = 0x11616a,
    skin = 0xc58c6b,
    hair = 0x34221d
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
    cheek: 7.44,
    jaw: 6.96,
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
  // Roll the collar around the nape, leaving a notch at the throat.
  const band = (y, w, d) => Array.from({ length: 25 }, (_, i) => {
    const a = .78 + (2 * PI - 1.56) * i / 24
    return [w * sin(a), y, .54 + d * cos(a)]
  })
  body.panel(0x104953, [
    band(31.27, 7.43, 6.54), band(33.18, 6.87, 6.18), band(35.29, 5.51, 5.61),
    band(35.36, 5.12, 5.37), band(34.15, 3.96, 4.13),
  ])
  body.stroke(0xd9ab68, band(34.62, 6.02, 5.91), .205, undefined, 1, 4)
  const opening = (y, width, lift) => [-width, 0, width].map(x => [x, y, body.chest(x, y) + lift])
  body.panel(skin, [
    opening(24.61, .17, .35), opening(27.51, 1.66, .42), opening(30.71, 3.17, .52),
    opening(33.21, 4.17, .53), [[-4.27, 34.44, 4.88], [0, 35.08, 5.4], [4.27, 34.44, 4.88]],
  ])
  for (const s of sides) {
    // Roll the collar over the curved shirt and lift the points off it.
    const at = (x, y, h) => [s * x, y, body.chest(s * x, y) + h]
    // The dark facing folds back under the cream point.
    body.panel(0x13505a, [
      [at(.12, 21.46, .44), at(.63, 21.73, .41), at(.95, 21.98, .28)],
      [at(1.26, 26, .87), at(3.23, 25.46, .86), at(5.34, 25.74, .53)],
      [at(2.81, 30.72, 1.2), at(5.14, 29.29, .91), at(7.06, 28.46, .93)],
      [at(3.69, 33.12, 1.19), at(6.31, 32.19, 1.12), at(7.29, 31.67, 1.03)],
    ])
    body.stroke(0x0c3039, [at(.19, 21.46, .46), at(1.26, 26, .91), at(2.81, 30.72, 1.22)], .19)
    const edge = [at(3.28, 28.25, 1.42), at(6.59, 27.1, 1.64), at(10.68, 24.35, 1.74)]
    body.panel(ivory, [
      edge,
      [at(3.93, 29.5, 1.64), at(6.31, 28.68, 1.48), at(10.24, 27.11, 1.24)],
      [at(4.36, 31.51, 1.32), at(6.67, 31.09, 1.45), at(9.87, 29.89, 1.09)],
      [[s * 4.56, 34.71, 5.8], [s * 6.27, 33.68, 4.82], [s * 8.94, 31.91, 4.67]],
    ])
    body.stroke(0xf3bb58, edge, .21)
  }
  sidePart(head, hair)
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
    // Two bands of vermilion worked around each neck.
    for (const dy of [6.13, 7.21]) {
      body.loft(0xb73527, [[y + dy, .98, .86, -9.14], [y + dy + .59, .92, .82, -9.14]], 12,
        (v) => (v[0] += x))
    }
  }
  // A couched gold thread around the felt, a raised running stitch
  // inside the border and three dark eyelets in the nap.
  body.oval(0x12334c, 0, 12, -9.6, 4, 4, 1.8, 0, 22)
  const disc = (x, y, lift) => [x, y + 12, -9.6 - 1.8 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / 16)) - lift]
  const hem = (r, t, h) => disc(r * cos(t), r * sin(t), h)
  body.stroke(0xe6b665, Array.from({ length: 29 }, (_, i) => hem(3.9, i * PI / 14, .34)), .24, undefined, 1, 5, 32)
  for (let i = 0; i < 26; i++) {
    const a = i * PI / 13
    body.panel(0xc3dbb9, [[hem(3.26, a, .08), hem(3.66, a + .07, .09)], [hem(3.26, a + .08, .08), hem(3.66, a + .15, .09)]])
  }
  for (const [x, y] of [[-.91, 1.31], [.94, 1.45], [.43, -.11]]) {
    body.oval(0x8db9c8, ...disc(x, y, .08), .64, .59, .2, 0, 8)
    body.oval(0x0d1724, ...disc(x, y, .24), .44, .43, .17, 0, 8)
  }
  body.stroke(0x2b8696, [
    disc(-2.94, -.54, .14), disc(-1.6, -1.12, .17), disc(.65, -1.3, .17), disc(2.59, -.9, .14),
  ], .34, [0, 0, 1], .46)
  body.stroke(0x79d6cd, [
    disc(-2.82, -.52, .21), disc(-2.7, .81, .23), disc(-1.92, 1.88, .22),
  ], .23)
  for (const s of sides) {
    const star = (x, y) => [s * (3.8 + x), 23.15 + y, -9.5]
    body.panel(0xffcb69, [
      [star(-.21, .07), star(.19, -.07)],
      [star(.27, 1.28), star(.82, 1.23)],
      [star(1.52, 2.21), star(1.64, 2.21)],
    ])
    body.stroke(ivory, [star(.95, -.27), star(1.59, .19), star(2.16, .62)], .17)
  }
  for (const { upper, lower, s } of limbs) {
    stripe(upper, 0xf6b142, -10, 5.75, 5.3, 0.67)
    if (s < 0) {
      // Two leather straps fasten over the moulded wrist stay.
      lower.loft(ink, [
        [-15.65, 2.91, 3.02], [-15.22, 3.55, 3.66], [-13, 3.84, 3.93],
        [-8.18, 4.22, 4.32], [-7.75, 3.74, 3.84],
      ], 24)
      for (const [y, r] of [[-14.67, 3.99], [-10.71, 4.38]]) {
        stripe(lower, 0x8c4829, y, r, r + .08, 1.93)
        stripe(lower, 0xd8873e, y + 1.53, r + .05, r + .13, .24)
        const edge = (a, h) => [(r + .21) * sin(a), y + h, (r + .29) * cos(a)]
        lower.stroke(0xffc361, [
          edge(2.21, .1), edge(2.68, .1), edge(2.68, 2.06), edge(2.21, 2.06), edge(2.21, .1),
        ], .21, undefined, 1, 5, 12)
        lower.oval(0xffcd78, ...edge(2.45, 1.03), .39, .38, .39, 0, 8)
      }
    }
  }
  const score = scoreCard(part, root, body)
  const ball = part(root, 'Sea glass • drilled resin')
  const radius = 7.59
  ball.grid(27, 48, (j, i, a) => {
    const b = PI * (j + 0.01) / 26.02
    const w = radius * sin(b)
    return ball.vertex(0x08748a, w * sin(a), -radius * cos(b), w * cos(a))
  }, true, true)
  drill(ball)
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
