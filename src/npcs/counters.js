import { whiskers, temples, workCoat } from './watchmaker.js'
import { callSlip, livery, deskPencil } from './dictation.js'
import { waxedLace, polishingCloth, hireLoop, skateLeather, hireApron, coil } from './rental.js'
import { Color, Vector3, Quaternion, Euler } from 'three'
import { deskLight } from './desk-light.js'
import { stations } from './rounds.js'
import {
  figure,
  blend,
  lerp,
  PI,
  grip,
  fold,
  stripe,
  hoop,
  hairline,
  lapels,
  box,
  sides,
  ivory,
  ink,
  gold,
  cos,
  sin,
  ease,
  windowed,
} from './workshop.js'

// Petra draws the slack out of a skate, tests it and works back to the toe.
export function petra(scene, person, scale) {
  const shirt = 0x59243f,
    hair = 0x40211b,
    skin = 0xf2baa7
  const { root, head, body, pose, part, fixture, finish } = figure(scene, person, scale, {
    shirt,
    skin,
    hair,
    yaw: -0.25,
    pants: ink,
    trim: 0x9c4a60,
    build: 0.92,
    shoulder: 12,
    jaw: 4.32,
    nose: 0.86,
    light: 0xffcede,
  })
  body.loft(
    shirt,
    [
      [-4, 12, 8.51],
      [4, 10.34, 8.2],
      [17, 11.4, 9],
      [22, 13, 10.03, 1],
      [29, 14, 8.37],
      [32, 7.5, 6.3],
      [35, 5, 5],
    ],
    22,
    fold,
  )
  hireApron(body)
  for (const s of sides) {
    const x = s * head.userData.lobe
    head.oval(gold, x, 2.94, 0.6, 0.86, 0.84, 0.68, 0, 8)
    head.oval(ivory, x + s * 0.24, 2.91, 1.04, 0.74, 0.74, 0.69, 0, 9)
  }
  hairline(head, hair, 3, -1)
  const looseLock = coil(head, hair, part)
  const boot = part(root, 'Rental no. 26', 0, 54, 21)
  boot.rotation.y = 0.18
  // Rockered steel with a hollow-ground edge. The two bright bevels
  // catch the window at different angles as she rolls the boot.
  const rocker = [
    [-11.1, 1.21, 0.66], [-10.6, 0.81, 0.81], [-9.03, 0.17, 1],
    [-6, -0.06, 1], [-3, -0.14, 1], [0, -0.16, 1], [3, -0.13, 1],
    [6, -0.05, 1], [8.3, 0.16, 1], [9.6, 0.61, 1], [10.43, 1.19, 1], [11.12, 2.42, 0.54],
  ]
  const section = [
    [-0.29, 0, 1.86], [-0.3, 0.41, 1.53], [-0.28, 0.53, 0.64], [-0.27, 1.13, 0.93],
    [0, 1.23, 1.54], [0.27, 1.13, 0.93], [0.28, 0.53, 0.64], [0.3, 0.41, 1.53],
    [0.29, 0, 1.86], [0, 0.14, 0.52],
  ]
  boot.fabric = [0.22, 0.18, 0.09]
  boot.grid(rocker.length, section.length, (i, j) => {
    const [x, y, scale] = rocker[i], [z, h, light] = section[j]
    const colour = h < 0.5 ? 0xf4ffff : 0x94b7cf
    return boot.vertex(colour, x, y + h * scale, z, light * (i === 4 || i === 9 ? 1.55 : 1))
  }, true, true)
  for (let i = 0; i < 3; i++) {
    const x = 9.97 + i * 0.47, y = 0.93 + i * 0.55
    boot.stroke(0xe4f7ff, [[x, y, 0], [x + 0.5, y - 0.46, 0, 0.17]], 0.33)
  }
  for (const [x, y, width] of [[5.6, 3, 7.4], [-6.2, 2, 4.6]]) {
    box(boot, 0xc8dae6, x, y - 0.13, 0, width, 0.28, 4.21)
    boot.loft(0xaccde4, [
      [0.81, 1.82, 0.34, 0, 0.76, x], [1.19, 1.17, 0.32, 0, 1.38, x],
      [y - 0.54, 1.17, 0.34, 0, 0.66, x], [y - 0.19, 1.91, 0.73, 0, 1.31, x],
    ], 12)
  }
  boot.fabric = null
  boot.loft(0x3a262b, [
    [2, 3.3, 3.2, 0, 0.85, -6.3],
    [3.1, 3.7, 3.8, 0, 1, -6.1],
  ])
  boot.loft(0x483035, [
    [3, 10, 4, 0, 1, 0.4],
    [4.31, 10.3, 4.1, 0, 1, 0.4],
  ])
  boot.loft(ivory, [
    [4, 10, 4],
    [6, 10.32, 4.11],
    [7.3, 9.1, 3.89, 0, 1, -0.87],
    [9, 5.33, 3.78, 0, 1, -4.21],
    [14.31, 4.61, 3.91, 0, 1, -5],
    [16.6, 5.11, 4.46, 0, 1, -5],
    [16.9, 4.7, 4.05, 0, 0.9, -5],
    [16.6, 4.3, 3.7, 0, 0.55, -5],
    [14.2, 4, 3.4, 0, 0.24, -5],
  ], 48, (v, a, row) => {
    // A polished band around the toe, a soft crease over the instep
    // and a dark turn under the collar. Keep the cloth contact unchanged.
    const side = Math.abs(cos(a))
    const toe = ease(sin(a), 0.26, 0.79)
    const highlight = Math.exp(-80 * (side - 0.71) ** 2)
    const polish = [0.68, 1.27, 1.04, 0.64][row]
    if (row < 4) v[3] *= lerp(1, polish + (row === 1 ? 0.85 * highlight : 0), toe)
    if (row === 5) v[3] *= 1.34
  })
  // Roll the scalloped facing around both sides of the ankle.
  const seam = [
    [-9.08, 7.89, 1.76], [-8.09, 8.44, 2.63], [-6.04, 8.93, 3.7],
    [-4.71, 8.51, 3.84], [-3.44, 8.8, 3.91], [-2.24, 10.13, 3.6],
    [-2.18, 12.13, 3.44], [-2.22, 14.35, 3.26], [-2.36, 15.62, 3.69],
  ]
  for (const s of sides) {
    boot.stroke(0x895449, seam.map(([x, y, z]) => [x, y, s * z]), 0.19)
    boot.stroke(0xffe9ae, seam.map(([x, y, z]) => [x, y + 0.17, s * (z + 0.06)]), 0.105)
  }
  // The leather turns in over a shadowed lining, in place of a flat
  // lid, under a padded collar.
  boot.stroke(
    0xe8a9a6,
    Array.from({ length: 9 }, (_, i) => [-5 + 4.95 * sin((i * PI) / 4), 16.95, 4.3 * cos((i * PI) / 4)]),
    0.5,
  )
  // The tongue stands above the collar, and the laces cross between
  // brass eyelets that sit on the leather.
  const shaft = [
    [9, 5.33, 3.78, -4.21],
    [14.31, 4.61, 3.91, -5],
    [16.6, 5.11, 4.46, -5],
  ]
  const front = (y, z, out = 0.2) => {
    const i = y < 14.31 ? 0 : 1,
      a = shaft[i],
      b = shaft[i + 1],
      k = (y - a[0]) / (b[0] - a[0])
    const at = (j) => a[j] + (b[j] - a[j]) * k
    return [at(3) + at(1) * Math.sqrt(1 - (z / at(2)) ** 2) + out, y, z]
  }
  boot.stroke(
    0xf3e3d2,
    [front(9.6, 0, 0.1), front(12, 0, 0.1), front(14.4, 0, 0.1), front(16.4, 0, 0.15), [1.1, 18, 0]],
    0.3,
    [0, 0, 1],
    5.4,
    8,
  )
  const rows = [15.6, 14, 12.4, 10.8]
  for (const [i, y] of rows.entries()) {
    for (const s of sides) {
      boot.oval(0xb99854, ...front(y, s * 2.5, 0.08), 0.3, 0.42, 0.42)
      if (i < 3)
        boot.stroke(
          0xa2937d,
          [front(y, s * 2.5, 0.3), front(y - 0.8, 0, 0.62), front(rows[i + 1], -s * 2.5, 0.3)],
          0.22,
        )
    }
  }
  boot.stroke(0xa2937d, [front(15.6, 2.5, 0.3), front(15.6, 0, 0.62), front(15.6, -2.5, 0.3)], 0.22)
  skateLeather(boot)
  const thread = part(boot, 'Waxed lace')
  const drawLace = waxedLace(thread, front(15.6, 2.5, 0.36))
  const loop = part(boot, 'Laces in a loop')
  const route = stations(
    root,
    0.36,
    [
      [306, 241, -0.42, 5.43],
      [367, 262, -0.51, 3.88],
      [229, 212, -0.67, 4.11],
    ],
    [0, 1, 2, 1, 0, 2, 0, 1, 2, 0, 2, 1, 2, 0, 1],
  )
  // Its hook, empty, by the others, within reach of the middle of the counter.
  const wall = fixture([394, 254, -PI / 4], 'The hire hooks')
  const hook = part(wall, 'The hook for no. 26', 0, 97, 0)
  box(hook, 0x9d7a3c, 0, 0.6, 0.3, 4.6, 3.4, 0.5)
  hook.stroke(
    gold,
    [
      [0, 0.8, 0.4],
      [0, 0, 2.6],
      [0, 0.5, 4],
      [0, 2, 4.4],
    ],
    0.48,
  )
  for (const s of sides) hook.oval(ink, s * 1.7, 0.6, 0.62, 0.3, 0.3, 0.16)
  const droop = new Euler(0.1, 0, -0.42),
    seated = hireLoop(loop, droop),
    there = new Vector3(),
    hung = new Quaternion(),
    turned = new Quaternion()
  let hire,
    plain = false,
    before = null,
    ahead = 0,
    stood = null,
    closing = null
  // Seconds into putting it away. She finishes what she is doing, goes to the
  // middle of the counter if she is not there already, and turns to the wall.
  const away = 5.4
  function putAway(t) {
    if (!['struck', 'liv'].includes(hire)) {
      closing = stood = null
    } else if (plain) {
      // Reduced motion sets the pose clock to zero. Finish the handoff
      // even when the visitor switches it on during or after the lift.
      ahead = 0
      stood = null
      closing = -away
    } else if (closing === null) {
      if (before === null) closing = -away
      else {
        const { station, away: since, work } = route(t + ahead)
        if (since >= 0.88 && work <= 0.09) {
          if (station === 1) {
            closing = t
            stood = t + ahead
          } else if (since < 1) ahead += route.divert(t + ahead, 1)
        }
      }
    }
    before = t
    if (closing === null) return null
    if (stood === null) return away
    const u = t - closing
    if (u >= away) {
      ahead = stood - closing - away
      return away
    }
    return u
  }
  const rag = part(boot, 'Suede polishing cloth')
  const polishBoot = polishingCloth(rag)
  const update = finish((t, g, r) => {
    const gone = putAway(t)
    if (gone !== null) return withoutIt(t, r, gone)
    loop.visible = false
    thread.visible = true
    const { at, foot, shift, bob, lag, leadTurn } = route(t + ahead)
    const u = at(0),
      pull = windowed(u, 1, 1.55, 2.13, 3) + windowed(u, 3.18, 3.75, 4.1, 5.29)
    const show = windowed(at(1), 0.09, 1.04, 2.54, 3.81)
    const polish = windowed(at(2), 0.28, 0.94, 3.1, 3.91)
    const lift = r.hello * (1 - pull) * (1 - polish) * (1 - show)
    const examine = windowed(at(1), 1.27, 1.83, 2.16, 2.84)
    // Her greeting is spoken over the laces. Only the raised skate
    // brings her eyes up, and she turns back to inspect the blade.
    r.focus = 0.86 * show * (1 - examine)
    const stroke = 10 * t + 0.6 * sin(4.2 * t)
    const rub = polishBoot(polish, stroke)
    head.rotation.set(
      0.236 - 0.306 * show + 0.1 * polish - 0.074 * pull,
      0.046 + 0.24 * pull + 0.12 * rub - 0.24 * examine,
      -0.09 * pull + 0.08 * examine,
    )
    looseLock(head.rotation.x, head.rotation.y, 0.094 * polish * sin(stroke - 1.17) - 0.068 * lag)
    body.position.set(shift, 51 + bob, 0)
    body.rotation.set(0.145 + 0.08 * polish, -0.13 * pull, 0.06 * pull)
    boot.position.set(0.42 * shift, 55 + 0.49 * bob + 14 * show + 5 * lift, 23 + 5 * show + lag)
    boot.rotation.set(-0.21 * polish, 0.18 + 0.59 * show - 0.13 * leadTurn - 0.79 * examine, 0.05 * lag)
    drawLace(t, pull, ease(show + polish, 0.03, 0.55), lag)
    const palm = grip(
      boot,
      4.5 + 11 * pull + 4 * rub,
      15 + 10 * pull - 9 * polish - 12 * show,
      2 + 4.6 * polish,
    )
    pose(-1, foot(-1), grip(boot, -7, 9, 1))
    pose(1, foot(1), palm, [1, -1, 0])
    r.face = {
      smile: 0.61 * show,
      effort: 0.72 * pull + 0.42 * polish,
      brow: 0.46 * lift,
      y: -0.8 + 0.48 * show + 0.14 * pull,
      x: 0.43 * pull + 0.2 * rub - 0.33 * examine,
    }
    r.hands = [
      { curl: 0.64 + 0.16 * pull, roll: 0.12 * show },
      {
        curl: 0.34 + 0.19 * pull - 0.18 * polish,
        pinch: 0.96 * pull,
        spread: 0.07 * polish,
        roll: 0.17 * rub - 1.36 * polish,
        bend: -0.23 * pull,
      },
    ]
  })
  // No. 26 goes on its hook with the others, and she is left with her hands.
  function withoutIt(t, r, u) {
    const busy = u < away
    const { at, foot, shift, bob, lag, leadTurn, travel } = route(busy ? stood : t + ahead)
    const round = windowed(u, 0, 0.95, away - 0.95, away)
    root.rotation.y += 2.87 * round
    const up = ease(u, 0.75, 1.7),
      hang = ease(u, 1.75, 2.15),
      letGo = ease(u, 2.2, 2.9)
    // At the counter she puts them down on it, looks at them, and takes them
    // back. By the register she looks along to the line in the book.
    const down = windowed(at(0), 0.4, 1.1, 4.1, 4.9) + windowed(at(2), 0.3, 0.9, 1.6, 2.3)
    const palms = windowed(at(0), 1.7, 2.3, 3.1, 3.8)
    const line = windowed(at(1), 0.2, 0.9, 2.9, 3.7) * (hire === 'liv' ? 1 : 0)
    const back = windowed(at(1), 0.2, 0.9, 2.9, 3.7) * (hire === 'liv' ? 0 : 1)
    r.focus = 1 - 0.8 * Math.max(palms, line, back, busy ? round : 0)
    head.rotation.set(
      0.12 + 0.32 * palms + 0.1 * line - 0.24 * up * (busy ? round : 0),
      0.86 * line - 0.7 * back + 0.05 * sin(t * 0.7),
      0.06 * back,
    )
    body.position.set(shift, 51 + bob, 0)
    body.rotation.set(0.05 + 0.07 * down + 0.05 * round, 0.42 * line - 0.36 * back, 0)
    looseLock(head.rotation.x, head.rotation.y, -0.058 * lag + 0.081 * round)
    // The boot, in her hands until it is on the hook, and then on the hook.
    root.updateMatrixWorld(true)
    hook.updateWorldMatrix(true, false)
    there.copy(seated)
    root.worldToLocal(hook.localToWorld(there))
    hung.setFromEuler(droop).premultiply(wall.quaternion).premultiply(turned.copy(root.quaternion).invert())
    boot.position.set(0.42 * shift, 55 + 0.49 * bob, 23 + lag)
    boot.rotation.set(0, 0.18 - 0.13 * leadTurn, 0.05 * lag)
    // She lifts it over the end of the hook and lets it down.
    there.y += 5 * (1 - hang)
    there.z -= (busy ? 3 : 0) * (1 - hang)
    boot.position.lerp(there, up)
    boot.quaternion.slerp(hung, up)
    loop.visible = up > 0.15
    thread.visible = false
    rag.visible = false
    const heel = grip(boot, -7, 9, 1),
      collar = grip(boot, lerp(4.5, -1.5, ease(u, 0, 0.7)), 15, 2)
    const fidget = 0.5 * sin(t * 1.3) + 0.3 * sin(t * 2.9)
    for (const s of sides) {
      const free = [
        s * (3.4 + 6.2 * down - 1.2 * palms) + 0.5 * fidget * (1 - down),
        57.5 + 0.4 * bob - 4.6 * down + 6.4 * palms + 0.4 * s * fidget * (1 - down),
        13 + 9.5 * down - 5 * palms + 1.2 * travel * s * lag,
      ]
      const side = s < 0 ? heel : collar
      pose(s, foot(s), busy ? blend(side, free, letGo) : free, [s < 0 ? -0.75 : 1, -1, s < 0 ? -0.64 : 0], s * 1.1 * palms)
    }
    r.face = {
      smile: 0.16 * line,
      effort: 0.3 * hang * (1 - letGo),
      brow: 0.5 * Math.max(palms, line, back) + 0.2,
      y: -0.7 * palms - 0.2 * line + 0.3 * up * (1 - letGo),
      x: 0.5 * line - 0.4 * back,
    }
    const idle = 1 - down
    r.hands = sides.map((s) => ({
      curl: lerp(0.62, 0.1 + 0.32 * idle, busy ? letGo : 1),
      pinch: busy ? 0.5 * (1 - letGo) : 0,
      spread: 0.3 * down,
      bend: 0.05 * s * fidget * idle,
    }))
  }
  return (time, dt, player, active, facts, reduced) => {
    hire = facts?.call === 'open' ? 'open' : facts?.hire
    plain = !!reduced
    return update(time, dt, player, active, facts, reduced)
  }
}

export function marcel(scene, person, scale) {
  const shirt = 0x601b2a,
    skin = 0xe4b29a,
    hair = 0x261f22
  const { root, head, body, limbs, pose, part, finish, settleBody } = figure(scene, person, scale, {
    shirt,
    skin,
    hair,
    yaw: -0.54,
    pants: ink,
    trim: gold,
    build: 1.02,
    cheek: 6.22,
    jaw: 5.82,
    browSize: 0.82,
    mouth: 0x9a5047,
  })
  body.loft(
    shirt,
    [
      [-9, 15.16, 12.13, 2],
      [0, 12.87, 9.36],
      [5, 11.62, 8.21],
      [12, 11.6, 7.98],
      [24, 14.42, 9.1],
      [30, 16, 8.29],
      [34, 5.4, 5.33],
    ],
    24,
    fold,
  )

  for (const { s, upper } of limbs) {
    for (let j = 0; j < 6; j++) {
      const x = s * 4.53,
        y = 7 + 3.9 * j,
        z = body.chest(x, y) + 0.2
      body.oval(0x441b25, x, y, z, 0.93, 0.96, 0.43, 0, 6)
      body.oval(gold, x, y, z + 0.36, 0.71, 0.71, 0.37, 0, 7)
    }
    stripe(upper, 0x481a2a, -13, 4.93, 4.74, 1.81)
  }
  hairline(head, hair, 2)
  livery(head, body, hair)
  // Warm the knuckles and put shadow in the webs before the hands curl.
  for (const { hand, s } of limbs) {
    const { vertices, pigment, userData: { digits } } = hand
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i] * s, y = vertices[i + 1], z = vertices[i + 2]
      const finger = i >= digits[0] * 3 && i < digits[4] * 3
      const web = finger ? cos(PI * z / 1.19) ** 4 : 0
      const joint = Math.exp(-1.41 * (y + 1.68) ** 2)
      const palm = ease(1.7 - x, 0, 3.2)
      const shade = (s > 0 ? 0.88 : 0.93) * (1 - 0.31 * palm - 0.67 * web)
      const heat = 0.53 * joint + 0.32 * ease(-y, 0, 4)
      const back = ease(x, 0.42, 1.35)
      const tendon = sin(PI * z / 1.19) ** 2
      const relief = 1 + back * (0.37 * tendon - 0.25) * ease(3.35 - y, 0, 2)
      // Raise the ridges only on the back. Keep the contact pads and
      // fingertips on the grip solver's original surface.
      const lift = back * ease(y, -2.25, -1) * ease(3.74 - y, 0, 2.4)
      vertices[i] += s * lift * (0.26 * tendon - 0.09)
      pigment[i] *= shade * relief
      pigment[i + 1] *= shade * relief * (1 - 0.36 * heat)
      pigment[i + 2] *= shade * relief * (1 - 0.45 * heat)
    }
  }
  const receiver = part(root, 'Bakelite handset')
  // A bowed grip, slightly flattened, between two turned cups that face
  // the head: a shallow earpiece above and a flared mouthpiece below.
  receiver.stroke(
    ink,
    [
      [0, -5.2, 0.4],
      [0, -3.6, -1.3],
      [0, 2, -2.1],
      [0, 7.6, -1.3],
      [0, 9.2, 0.4],
    ],
    1.55,
    [1, 0, 0],
    0.76,
    8,
  )
  const ring = (cup, y, r) =>
    cup.stroke(
      0xb9944a,
      Array.from({ length: 17 }, (_, i) => [r * cos((i * PI) / 8), y, r * sin((i * PI) / 8)]),
      0.16,
    )
  const earpiece = part(receiver, 'Earpiece', 0, 9, -0.2)
  earpiece.rotation.x = PI / 2
  earpiece.loft(
    ink,
    [
      [0, 1.4, 1.4, 0, 0.8],
      [1, 2, 2],
      [2.4, 2.85, 2.85],
      [3.5, 3, 3],
      [3.95, 2.6, 2.6, 0, 1.25],
      [3.8, 1.2, 1.2, 0, 0.7],
    ],
    18,
  )
  ring(earpiece, 2.5, 2.92)
  // A shallow disc of perforated brass is pressed into each recessed cup.
  const grille = (cup, y, width) => {
    cup.fabric = [0.34, 0.43, 0.08]
    cup.loft(0x785032, [[y - 0.16, width, width], [y, width, width]], 24)
    cup.fabric = null
    cup.oval(0x20191a, 0, y, 0, 0.22, 0.05, 0.22, 0, 6)
    for (let i = 0; i < 8; i++) {
      const a = i * PI / 4
      cup.oval(0x09080a, width * 0.65 * cos(a), y, width * 0.65 * sin(a), 0.215, 0.06, 0.215, 0, 6)
    }
  }
  grille(earpiece, 3.83, 1.35)
  const mouthpiece = part(receiver, 'Mouthpiece', 0, -5, -0.2)
  mouthpiece.rotation.x = PI / 2
  mouthpiece.loft(
    ink,
    [
      [0, 1.4, 1.4, 0, 0.8],
      [1, 1.95, 1.95],
      [2.2, 2.4, 2.4],
      [3, 2.2, 2.2],
      [3.5, 2.55, 2.55],
      [4.3, 3.1, 3.1, 0, 1.25],
      [4.2, 2.6, 2.6, 0, 0.75],
      [3.3, 1.6, 1.6, 0, 0.45],
    ],
    18,
  )
  ring(mouthpiece, 2.25, 2.46)
  grille(mouthpiece, 3.46, 1.75)
  ring(mouthpiece, 4.18, 3.02)
  // The handset belongs to a telephone on the desk at his left hand, its
  // dial turned to his writing hand. The cord used to be a rigid coil that swung
  // with the handset and ended in mid-air.
  const phone = part(root, 'Desk telephone', 16, 42.7, 29.5)
  phone.rotation.y = -1
  phone.scale.setScalar(1.25)
  // A stepped Bakelite foot, a brass bead and the slots over the bell.
  // Keep the original footprint, dial boss and cradle sockets.
  const shell = [
    [0, 5.2, 4.3, 0, ink],
    [0.38, 5.4, 4.5, 0, ink],
    [0.63, 5.43, 4.53, 0, 0x886235],
    [0.81, 5.39, 4.49, 0, 0xf8c675],
    [0.96, 5.26, 4.38, 0, 0x463634],
    [1.1, 5.05, 4.16, 0, ink],
    [1.31, 4.94, 4.08, 0, 0x514548],
    [1.55, 4.89, 4.05, 0, 0x382e31],
    [3, 3.9, 3.3, -0.3, ink],
    [4.17, 3.38, 2.81, -0.48, 0x59433a],
    [4.43, 3.18, 2.72, -0.5, ink],
    [5, 2.6, 2.2, -0.5, 0x392c32],
    [5.1, 1.2, 1, -0.5, ink],
  ]
  phone.grid(shell.length, 48, (i, j, a) => {
    const [y, w, d, z, color] = shell[i]
    const sheen = Math.pow(Math.max(0, cos(a - 0.74)), 72)
    const shine = Math.pow(Math.max(0, cos(a - 1.9)), 48)
    return phone.vertex(color, w * sin(a), y, z + d * cos(a), 0.89 + 1.7 * sheen + 1.66 * shine)
  }, true, true)
  for (const s of [-1, 1]) {
    for (let j = -2; j <= 2; j++) {
      const a = s * (1.37 + 0.2 * j)
      const top = 3.95 - j * j * 0.17
      const t = (top - 3) / 0.95
      const path = [
        [1.76, 4.83, 3.99, -0.04],
        [3, 3.98, 3.38, -0.3],
        [top, 3.98 - 0.44 * t, 3.38 - 0.42 * t, -0.3 - 0.15 * t],
      ]
      phone.stroke(0x0e0b11, path.map(([y, w, d, z]) => [w * sin(a), y, z + d * cos(a)]), 0.16)
    }
  }
  for (const s of [-1, 1]) {
    // The empty cradle: a saddle with two horns, and the hook switch.
    phone.oval(ink, s * 2.5, 5.3, -0.5, 0.95, 0.8, 1.9)
    for (const z of [-2, 1]) phone.oval(ink, s * 2.5, 6.2, z, 0.5, 0.85, 0.45)
    phone.oval(0xb9944a, s * 2.5, 6, -0.5, 0.42, 0.34, 0.42)
  }
  phone.oval(ink, -5, 0.9, 0, 0.8, 0.6, 0.6)
  const dial = part(phone, 'Dial', 0, 2.5, 3.2)
  dial.rotation.x = 0.9
  dial.loft(
    0xb9944a,
    [
      [0, 2.5, 2.5],
      [0.3, 2.5, 2.5],
      [0.46, 2.15, 2.15],
    ],
    18,
  )
  dial.oval(ivory, 0, 0.46, 0, 2.05, 0.1, 2.05)
  for (let j = 0; j < 10; j++)
    dial.oval(ink, 1.48 * cos(0.9 + j * 0.56), 0.55, 1.48 * sin(0.9 + j * 0.56), 0.27, 0.07, 0.27)
  dial.oval(0xd8c9a0, 0, 0.56, 0, 0.72, 0.07, 0.72)
  dial.oval(0xb9944a, 1.9, 0.6, 0.9, 0.2, 0.2, 0.42)
  // The coiled cord runs along the part's own z from the handset to the
  // telephone and sags below that line; each frame aims and stretches it.
  const cable = part(root, 'Phone cord')
  cable.rotation.order = 'YXZ'
  cable.stroke(
    ink,
    Array.from({ length: 96 }, (_, j) => {
      const r = 0.62 * Math.min(1, j / 3, (95 - j) / 3)
      return [r * cos(j * 1.61), r * sin(j * 1.61) - 3.5 * sin((j * PI) / 95), (40 * j) / 95]
    }),
    0.33,
  )
  const socket = grip(phone, -5.3, 0.9, 0)
  const pad = part(root, 'Message pad', -10, 42.7, 25)
  box(pad, 0x532e20, 0, -0.35, 0, 20, 0.84, 15)
  box(pad, ivory, 0, 0.13, 0, 18, 0.21, 14)
  for (let j = -2; j <= 2; j++) box(pad, 0xa6744b, -1, 0.25, j * 2, 11, 0.09, 0.14)
  // A printed head and margin rule, and a sprung brass clip at the top,
  // which is the edge away from him.
  box(pad, 0xb23a3a, 0, 0.25, 5.2, 16, 0.09, 0.22)
  box(pad, 0xb23a3a, 7.6, 0.25, -0.4, 0.16, 0.09, 11)
  box(pad, gold, 0, 0.5, 6.5, 7, 0.5, 1.5)
  box(pad, 0xa98344, 0, 0.86, 6.8, 3, 0.4, 0.8)
  // The wrist and the ink take the same path, with a gap when he looks
  // up. Bake both gestures once so skipped frames never skip a stroke.
  const nib = (u) => {
    const phase = 21 * u + 0.68 * sin(7.2 * u)
    const line = 0.53 * windowed(u, 2.72, 3.86, 6.49, 7.53) + 0.47 * windowed(u, 4.64, 6, 6.49, 7.53)
    return [10 * line + 0.49 * sin(phase), 0.83 * cos(phase) + 0.24 * cos(2.7 * phase), line]
  }
  const start = pad.triangles.length
  const firstInk = pad.vertices.length / 3
  const paperTint = new Color(ivory),
    fresh = new Color(0x293052),
    shade = new Color()
  let previousInk = 1
  const samples = 72
  const runs = [
    [2.72, 3.86],
    [4.64, 6],
  ]
  for (const [from, to] of runs) {
    pad.grid(
      samples + 1,
      2,
      (j, side) => {
        const u = lerp(from, to, j / samples)
        const [x, z] = nib(u),
          [nextX, nextZ] = nib(u + 0.001)
        const angle = Math.atan2(nextZ - z, nextX - x)
        const width = (side ? 1 : -1) * (0.19 + 0.056 * cos(u * 21))
        return pad.vertex(0x293052, x - 5 - width * sin(angle), 0.335, z + width * cos(angle))
      },
      false,
    )
  }
  // A dark barrel with a gold nib, cap band and end jewel.
  const pen = part(root, 'Fountain pen')
  // Hammered nib on the original paper contact. The barrel leans
  // into the palm and the clip faces the lobby.
  pen.loft(gold, [
    [-5, 0.04, 0.04, 1],
    [-4.47, 0.36, 0.19, 0.93],
    [-4.02, 0.43, 0.23, 0.87],
    [-3.73, 0.3, 0.32, 0.82],
  ], 9)
  pen.loft(ink, [
    [-3.87, 0.45, 0.44, 0.85],
    [-3.55, 0.5, 0.5, 0.79],
    [1.89, 0.52, 0.52, -0.28],
    [2.36, 0.68, 0.68, -0.37],
  ], 10)
  const barrel = [
    [2.18, 0.72], [2.61, 0.77], [3.31, 0.74], [4.65, 0.74],
    [6.24, 0.73], [7.08, 0.72], [8.53, 0.7], [8.94, 0.6],
  ]
  pen.grid(barrel.length, 12, (i, j, a) => {
    const [y, r] = barrel[i]
    const glint = sin(4 * a + 1.7 * i)
    const colour = glint < -0.31 ? 0x10323f : glint > 0.88 ? 0x488b82 : 0x23585a
    return pen.vertex(colour, r * sin(a), y, 0.09 - 0.2 * y + r * cos(a), 1 + 0.26 * cos(a))
  }, true, true)
  for (const [y, h, r] of [[2.33, 0.61, 0.83], [3.15, 0.24, 0.79], [8.51, 0.41, 0.77]]) {
    pen.loft(gold, [-1, 1].map(k => [y + k * h / 2, r, r, 0.09 - y * 0.2]), 12)
  }
  pen.oval(ink, 0, 8.86, -1.68, 0.65, 0.46, 0.65, 0, 8)
  pen.stroke(gold, [[0.35, 8.55, -1.15], [0.6, 8.21, -0.87], [0.58, 4.66, -0.19]], 0.19, [1, 0, 0], 0.8, 6)
  pen.oval(gold, 0.58, 4.66, -0.19, 0.27, 0.33, 0.26, 0, 7)
  const page = callSlip(root, part)
  const pencil = deskPencil(root, part, body, head)
  const shadeDesk = deskLight(root, pen, root.getObjectByName('Yellow pencil'), root.getObjectByName('Telephone slip'))
  let cue,
    since = 0,
    offerStart = 0,
    quiet = false,
    delay = 0,
    reset = false
  let lift = 0,
    facing = 0,
    flutter = 0,
    closing = false,
    drop = 0,
    pickup = 0,
    pencilTime = 0
  const entry = { lift: 0, facing: 0, flutter: 0, drop: 0, pickup: 0, pencil: 0 }
  const fromPen = new Vector3(),
    fromAngle = new Quaternion(),
    firstWrist = new Vector3(),
    secondWrist = new Vector3()
  const holdReceiver = new Quaternion().setFromEuler(new Euler(-2.248, -1.621, 0.578, 'YXZ'))
  const gripAngle = new Quaternion(), fromGrip = new Quaternion()
  let pointing = 0, fromPoint = 0, arc = 0
  const lastHead = new Quaternion(), lastBody = new Quaternion()
  let lastCue = -Infinity, lastHeight = 52, lastFocus = 0
  const update = finish((t, g, r) => {
    const dt = quiet ? 99 : Math.max(0, t - since)
    const writing = cue === 'wait'
    const taking = cue === 'slip' || cue === 'square'
    const recording = cue === 'recording'
    const tapNote = cue === 'square'
    const giving = taking ? (quiet ? 99 : t - offerStart) : 0
    const beatTime = dt - delay
    // The next choice can arrive halfway through a reach. Fold from the
    // actual angle, keeping the grip and the page on the same clock.
    const folding = closing && dt < 0.74
    lift = folding ? entry.lift * (1 - ease(dt, 0.05, 0.73)) : ease(giving, 0.68, 1.12)
    facing = folding ? entry.facing * (1 - ease(dt, 0, 0.64)) : ease(giving, 0.84, 1.52)
    flutter = folding
      ? entry.flutter * (1 - ease(dt, 0, 0.22))
      : windowed(giving, 0.73, 0.93, 1.05, 1.36) - 0.39 * windowed(giving, 1.13, 1.43, 1.5, 1.76)
    const lifting = lift,
      turn = facing
    const mark = tapNote ? windowed(beatTime, 0.17, 0.61, 1.26, 1.78) : 0
    pencilTime = recording ? Math.min(1.66, Math.max(0, dt - 0.64)) : Math.max(0, entry.pencil - dt)
    const returnAt = closing ? 0.73 : entry.pencil
    const returning = !recording && !taking && returnAt > 0 && dt < returnAt + 0.48
    const active = !!cue || returning || folding
    const show = taking || recording || folding || returning
    const seconds = writing ? dt : show ? 6 : -1
    const paper = page(seconds, lifting, turn, flutter)
    drop = taking ? ease(giving, 0, 0.42) : recording ? 1 : returning ? 1 - ease(dt, returnAt, returnAt + 0.48) : 0
    pickup = taking ? ease(giving, 0.38, 0.71) : closing ? entry.pickup * (1 - ease(dt, 0.66, 1.13)) : 0
    const listenDown = active ? (show ? 1 - turn : +(writing || cue === 'hello' || cue === 'desk')) : 0
    const yes = writing ? windowed(dt, 0.16, 0.31, 0.38, 0.55) + windowed(dt, 2.54, 2.74, 2.86, 3.08) : 0
    const u = active ? 1.28 : t % 11,
      listen = windowed(u, 0.67, 1.24, 1.54, 2.26) + windowed(u, 7.19, 7.84, 8.9, 9.74)
    const read = windowed(u, 1.7, 2.42, 6.39, 7.26)
    const tap = active ? 0 : windowed(t % 33, 12.83, 13.77, 16.95, 17.82)
    const write = windowed(u, 2, 2.72, 6, 6.65) * (1 - tap)
    const pause = windowed(u, 3.86, 4.09, 4.36, 4.64)
    const nod = windowed(u, 7.54, 7.74, 7.79, 8) + 0.64 * windowed(u, 8.05, 8.22, 8.26, 8.52)
    const repeat = active ? 0 : windowed(t % 33, 29.26, 29.82, 30.53, 31.01)
    r.focus = active ? 0.78 * (1 - listenDown) * (1 - mark) : 1 - 0.84 * read - 0.11 * listen
    body.position.y = 52 - 1.7 * write
    body.rotation.set(0.133 + 0.189 * write, -0.12 * read, -0.048 * listen)
    head.rotation.set(
      -0.09 + 0.386 * read - 0.19 * pause + 0.145 * nod,
      -0.142 * read + 0.1 * listen,
      -0.14 - 0.096 * listen,
    )
    if (active) {
      body.rotation.set(0.12 + 0.12 * listenDown + 0.15 * lifting, -0.09 * listenDown, 0.042 * turn - 0.074 * mark)
      body.position.y = 52 - 0.96 * listenDown
      head.rotation.set(
        -0.096 + 0.237 * listenDown + 0.145 * yes + 0.13 * mark,
        -0.083 * listenDown + 0.2 * turn,
        -0.12 - 0.14 * mark,
      )
      // Keep the last listening pose before breath and gaze are applied.
      // The idle clock may be halfway through a bow when the slip folds away.
      lastHead.copy(head.quaternion)
      lastBody.copy(body.quaternion)
      lastHeight = body.position.y
      lastFocus = r.focus
      lastCue = quiet ? -Infinity : t
    } else if (!quiet && t - lastCue < 0.42) {
      const weight = 1 - ease(t - lastCue, 0, 0.42)
      head.quaternion.slerp(lastHead, weight)
      body.quaternion.slerp(lastBody, weight)
      body.position.y = lerp(body.position.y, lastHeight, weight)
      r.focus = lerp(r.focus, lastFocus, weight)
    }
    const strokes = write * (1 - pause),
      phase = 21 * u + 0.68 * sin(7.2 * u)
    const [dx, dz, line] = nib(u)
    // Keep the note through his pause and the next pen-tapping beat.
    // Let it recede between calls so the next line never pops into view.
    const cycle = t % 33
    const elapsed = cycle >= 22 ? cycle - 22 : cycle
    const strength = 1 - ease(elapsed, cycle >= 22 ? 9.1 : 20.1, cycle >= 22 ? 10.95 : 21.95)
    if (strength !== previousInk) {
      const pigment = pad.geometry.attributes.color
      shade.lerpColors(paperTint, fresh, strength)
      for (let j = firstInk; j < pigment.count; j++) pigment.setXYZ(j, shade.r, shade.g, shade.b)
      pigment.needsUpdate = true
      previousInk = strength
    }
    let drawn = 0
    for (const [from, to] of runs)
      drawn += Math.floor(samples * Math.max(0, Math.min(1, (elapsed - from) / (to - from))))
    pad.geometry.setDrawRange(0, start + 6 * drawn)
    const raise = 3.61 * (1 - write) + 1.48 * pause + tap * (8 - 4 * cos(8 * u)) + 17 * repeat
    const tipX = -15 + lerp(10 * line, dx, strokes) - 8 * repeat
    const tipZ = 25 + dz * strokes
    pen.rotation.set(-0.15 * write, 0, 0.49 * tap + write * (-0.23 + 0.09 * sin(phase - 0.59)))
    pen.position.set(0, 0, 0)
    const tip = grip(pen, 0, -5, 1)
    pen.position.set(tipX - tip[0], 43.04 + raise - tip[1], tipZ - tip[2])
    settleBody()
    let wrist = pen.position.toArray()
    if (active) {
      const [x, y, z] = writing ? paper.tip : [-16, 47.61, 24]
      pen.rotation.set(lerp(-0.17, 0, drop), -0.11, -0.26 - 1.255 * drop)
      pen.position.set(0, 0, 0)
      const contact = grip(pen, 0, -5, 1)
      pen.position.set(
        lerp(x - contact[0], -13, drop),
        lerp(y - contact[1], 42.72, drop) + 3 * sin(PI * drop),
        lerp(z - contact[2], 34.68, drop),
      )
      wrist = pen.position
        .toArray()
        .map((v, i) =>
          lerp(
            v + [0, 4.06 * drop, -0.96 * drop][i],
            !paper ? v : lerp(paper.pinch[i] + [-0.46, 4.12, -1.56][i], paper.hold[i], turn),
            pickup,
          ),
        )
      wrist[1] += 2.97 * sin(PI * pickup)
      pad.geometry.setDrawRange(0, start)
    }
    const transition = taking ? giving : dt
    if (reset && transition < 0.36) {
      const weight = 1 - ease(transition, 0, 0.36)
      pen.position.lerp(fromPen, weight)
      pen.quaternion.slerp(fromAngle, weight)
      wrist = wrist.map((v, i) => lerp(v, firstWrist.getComponent(i), weight))
    }
    wrist = pencil(pencilTime, wrist)
    shadeDesk(wrist)
    pose(-1, [-7, 5.6, 0], wrist)
    let bearing
    if (turn > 0.81) {
      const hand = limbs[0].hand
      const target = new Vector3(...paper.pinch).sub(hand.position).applyQuaternion(hand.quaternion.clone().invert())
      bearing = [null, null, null, target]
    }
    // Locate the top earpiece after the chest has shifted under the head.
    // Keep the earpiece planted. Pivot the mouthpiece forward when
    // Magnus turns toward a visitor so it clears the raised shoulder.
    const ear = grip(body, ...grip(head, 10.28, 5, 1))
    receiver.rotation.set(-0.73 + 0.15 * read, -0.41, 0.19 - 0.1 * listen)
    receiver.position.set(0, 0, 0)
    const cup = grip(receiver, 0, 9, 1.57)
    receiver.position.set(...ear.map((n, i) => n - cup[i]))
    const plug = grip(receiver, 0, -5.6, 0.5),
      run = socket.map((n, i) => n - plug[i]),
      reach = Math.hypot(...run)
    cable.position.set(...plug)
    cable.rotation.set(Math.asin(-run[1] / reach), Math.atan2(run[0], run[2]), 0)
    cable.scale.z = reach / 40
    const tapHeight =
      2.8 - 2.78 * (windowed(beatTime, 0.56, 0.69, 0.728, 0.856) + windowed(beatTime, 0.88, 1.02, 1.063, 1.19))
    const aiming =
      mark > 0 ? [paper.square[0] + 3.21, paper.square[1] + 3.3 + tapHeight, paper.square[2] - 1.27] : null
    const phoneGrip = grip(receiver, 2.97, -0.19, 0.27)
    const phoneWrist = aiming ? phoneGrip.map((v, i) => lerp(v, aiming[i], mark)) : phoneGrip
    if (reset && dt < 0.39)
      for (let i = 0; i < 3; i++) phoneWrist[i] = lerp(secondWrist.getComponent(i), phoneWrist[i], ease(dt, 0, 0.39))
    // Take the fingers around the mouthpiece even if the tap was interrupted.
    pointing = reset ? lerp(fromPoint, mark, ease(dt, 0, 0.39)) : mark
    arc = 5.7 * sin(PI * Math.sqrt(pointing)) * (1 - pointing)
    phoneWrist[0] += arc
    phoneWrist[2] += 0.37 * arc
    pose(1, [7, 5.6, 0], phoneWrist, [1, -1, 0.07])
    gripAngle.copy(receiver.quaternion).multiply(holdReceiver)
    const palm = limbs[1].hand.quaternion
    palm.slerp(gripAngle, 1 - ease(mark, 0, 0.8))
    if (reset && dt < 0.39) palm.slerp(fromGrip, 1 - ease(dt, 0, 0.39))
    let targets
    if (mark > 0.97) {
      const hand = limbs[1].hand
      targets = [
        null,
        null,
        null,
        new Vector3(...paper.square)
          .add(new Vector3(0, tapHeight, 0.41))
          .sub(hand.position)
          .applyQuaternion(hand.quaternion.clone().invert()),
      ]
    }
    r.face = {
      smile: 0.48 * nod,
      jaw: 0.67 * yes + repeat * (0.42 + 0.32 * sin(18 * u)),
      brow: 0.68 * pause + 0.35 * listen,
      effort: 0.54 * write,
      x: write * (line - 0.52),
      y: active ? -0.79 * listenDown - 0.76 * mark : -0.83 * read + 0.58 * pause,
      tilt: 0.43 * listen,
    }
    r.hands = [
      {
        curl: 0.4,
        targets: bearing,
        pinch: 0.84 + 0.16 * write,
        bend: 0.073 * strokes * sin(phase) + 0.104 * tap * cos(8 * u),
      },
      { curl: lerp(0.785 + 0.014 * listen, 0.71 + 0.12 * listen, mark), roll: 0.03 * nod, point: mark, targets },
    ]
  })
  return (t, dt, player, active, facts, reduced, speech) => {
    const next = active ? speech?.beat : null
    if (next !== cue) {
      const continuing = next === 'square' && cue === 'slip'
      if (next === 'slip' || (next === 'square' && !continuing)) offerStart = t
      delay = next === 'square' ? Math.max(0, 1.46 - (t - offerStart)) : 0
      if (!continuing) reset = cue !== undefined
      closing = next !== 'slip' && next !== 'square' && (lift > 0 || pickup > 0)
      Object.assign(entry, { lift, facing, flutter, drop, pickup, pencil: pencilTime })
      if (!continuing) {
        fromPen.copy(pen.position)
        fromAngle.copy(pen.quaternion)
        firstWrist.copy(limbs[0].hand.position)
      }
      secondWrist.copy(limbs[1].hand.position)
      fromGrip.copy(limbs[1].hand.quaternion)
      fromPoint = pointing
      secondWrist.x -= arc
      secondWrist.z -= 0.37 * arc
      cue = next
      since = t
    }
    quiet = reduced
    return update(t, dt, player, active, facts, reduced)
  }
}

export function noor(scene, person, scale) {
  const skin = 0xeebfa3,
    hair = 0x362326,
    shirt = 0x9e5b32
  const { root, body, head, limbs, part, fixture, pose, finish } = figure(scene, person, scale, {
    skin,
    shirt,
    hair,
    trim: ink,
    pants: 0x454039,
    shoulder: 11.69,
    jaw: 4.27,
    build: 0.91,
    yaw: 0.56,
    size: 0.95,
  })
  body.loft(
    shirt,
    [
      [-11, 15, 9.79],
      [4, 11, 8],
      [11, 10.29, 8],
      [22, 12, 9.7, 1],
      [28, 14, 8.9],
      [32, 9.7, 6],
      [34, 4.7, 5],
    ],
    24,
    fold,
  )
  stripe(body, 0x472835, 6, 11.48, 8.66, 3.7)
  // Cut the yoke, pleat and belt keepers from the back of the coat.
  // Follow the original seam rows so they turn with the shoulders.
  const { grid, cols, start } = body.bandSurface
  function back(j, y, lift) {
    const row = grid.findIndex(([h]) => h >= y)
    const f = (y - grid[row - 1][0]) / (grid[row][0] - grid[row - 1][0])
    const k = start + 3 * (cols * row + cols / 2 + j)
    const at = (axis) => lerp(body.vertices[k - 3 * cols + axis], body.vertices[k + axis], f)
    return [at(0), y, at(2) - lift]
  }
  const across = Array.from({ length: 31 }, (_, i) => i - 15)
  const hem = (j) => 19.4 + 5.1 * (j / 15) ** 2
  body.fabric = [0.64, 0, 0.53]
  body.grid(11, across.length, (r, i) => {
    const j = across[i], y = lerp(hem(j), 31.4, r / 10)
    const light = r === 0 ? 0.54 : r === 1 ? 1.12 : 0.96
    return body.vertex(0x824129, ...back(j, y, 0.68 - 0.023 * r), light)
  }, false)
  body.stroke(0xe3a567, across.map(j => back(j, hem(j) + 0.72, 0.76)), 0.17)
  body.stroke(0x4a2524, across.map(j => back(j, hem(j), 0.53)), 0.31)
  for (const s of sides) {
    for (const [a, b] of [[-10.81, 6], [9.65, 19.6]]) {
      body.grid(13, 5, (r, j) => {
        const y = lerp(a, b, r / 12)
        const height = 0.22 + (a < 0 ? (1 - r / 12) : r / 12) * 1.13
        const lift = 0.12 + [0, 0.71, 1, 0.45, 0][j] * height
        return body.vertex(shirt, ...back(s * j, y, lift), [0.24, 1.46, 1.13, 0.92, 1][j])
      }, false)
    }
    const dart = [9.4, 12, 14, 16, 18, 21.1].map(y => back(s * 8, y, 0.23))
    body.stroke(0x683525, dart, 0.19)
    const tab = [5.12, 6.3, 7.8, 9.48, 10.6].map(y => back(s * 10, y, 0.53))
    body.stroke(0x5e3123, tab, 0.94)
    body.stroke(0xb96635, tab, 0.72)
    body.oval(gold, ...back(s * 10, 7.81, 1.21), 0.62, 0.62, 0.42)
  }
  body.fabric = null
  body.oval(gold, 0, 7.8, 8.81, 2.4, 1.48, 0.58)
  lapels(body, 0xc07a43, 0xf1d5a4)
  // Follow the fitted chest between the collar points, including the dart.
  body.panel(0xf1d5a4, Array.from({ length: 18 }, (_, i) => {
    const y = 31 - i
    return [-1, -0.5, 0, 0.5, 1].map((u) => {
      const x = u * (y - 13) * 0.269
      return [x, y, body.chest(x, y) + 0.53]
    })
  }))
  for (const y of [16, 21, 26]) body.oval(0xa47740, 0, y, body.chest(0, y) + 0.81, 0.52, 0.52, 0.24)

  // A side part and a deep wave left loose under the kerchief. Keep the
  // inside of each curl dark at the cheek, with a fine lit outer edge.
  const wave = [
    [5.4, 11.7, 3.9, 0.68],
    [3.2, 13.68, 5.72, 1.09],
    [-0.48, 13.1, 6.93, 1.19],
    [-3.62, 11.61, 7.06, 0.98],
    [-6.15, 10.37, 6.37, 0.72],
    [-7.01, 11.31, 3.8, 0.14],
  ]
  head.stroke(0x4b2a20, wave, 2.39)
  for (const offset of [-0.87, 0, 0.79]) {
    head.stroke(
      offset ? 0x75422a : 0x9c6036,
      wave.map(([x, y, z, w]) => [x, y + offset * w, z + w * (2.39 - 0.34 * Math.abs(offset)), w]),
      0.15,
    )
  }
  for (const s of sides) {
    head.oval(hair, 5.94 * s, 9.9, 3.64, 2.44, 3.95, 2.84, s * 0.34)
    const curl = [
      [s * 4.5, 12.4, 4.9, 0.86],
      [s * 6.45, 10.1, 5.4, 1.2],
      [s * 7.66, 7.7, 5.23],
      [s * 6.4, 5.3, 4.97, 0.69],
      [s * 5.67, 3.08, 5.57, 0.61],
      [s * 6.46, 1.33 + s, 6.05, 0.38],
      [s * 5.08, 0.58 + s, 5.86, 0.06],
    ]
    head.stroke(0x49261c, curl, 1.32)
    head.stroke(0x99532b, curl.map(([x, y, z, w = 1]) => [x, y, z + 1.28 * w, w]), 0.14)
    // A turned-under wave at the nape, with loose ends below the scarf.
    head.fabric = [0.57, 0, 0.53]
    for (let i = 0; i < 3; i++) {
      const x = 6.56 - i * 2.36
      const z = -7.57 - i
      const y = -3.3 - i * 0.43 + s * 0.24
      head.oval(hair, x * s, y, z, 3.05, 4.19, 3.35, -s * 0.31)
      const lock = [
        [s * (x + 0.7), y + 4.46, z - 1.61, 0.35],
        [s * (x + 1.3), y + 2.23, z - 2.7, 1.04],
        [s * (x + 0.48), y - 0.25, z - 3.31, 1.17],
        [s * (x - 0.39), y - 2.28, z - 2.62, 0.92],
        [s * (x + 0.05), y - 3.71, z - 1.28, 0.64],
        [s * (x + 1.51), y - 3.47, z - 0.81, 0.06],
      ]
      head.stroke(i === 1 ? 0x48241c : 0x512f24, lock, 1.55, [0, 0, 1], 0.72, 8)
      head.stroke(0x865036, lock.map(([a, b, c, w]) => [a + 0.37 * s, b, c - 1.07 * w, w]), 0.16)
    }
    head.stroke(0x48241c, [[7.1 * s, 0.5, -7.7, 0.64], [9.04 * s, -2.51, -8.57],
      [9.4 * s, -4.39, -7.24], [8.24 * s, -6.39, -6.36, 0.62], [6.87 * s, -6.4, -6.13, 0.07]], 1.12)
    // Loose waves escape the kerchief at the nape. Keep a thin curl
    // in front of the turned hem and another across the coat shoulder.
    const first = head.vertices.length / 3
    const nape = [
      [s * 7.1, 1.34, -6.28, 0.39],
      [s * 9.69, -0.73, -5.68, 1.12],
      [s * (10.72 + 0.58 * s), -3.2, -5.8, 1.08],
      [s * 9.44, -5.29, -6.89, 0.94],
      [s * 8.37, -7.26, -7.26, 0.68],
      [s * 9.27, -8.83 + s, -7.36, 0.35],
      [s * 11.1, -8.09 + s, -6.38, 0.04],
    ]
    head.stroke(0x492719, nape, 1.41, [s, 0, -1], 0.71, 8)
    head.stroke(0x985531, nape.map(([x, y, z, w]) => [x + 0.69 * s * w, y, z - 0.74 * w, w]), 0.19)
    const wisp = [
      [s * 8.7, -1.02, -7.55, 0.26],
      [s * 9.43, -3.89, -8.72, 0.86],
      [s * 7.38, -5.63, -10.41, 1.16],
      [s * 5.31, -7.05, -10.67, 0.78],
      [s * 5.82, -8.58 - 0.61 * s, -9.81, 0.46],
      [s * 7.33, -8.36 - 0.74 * s, -8.72, 0.04],
    ]
    head.stroke(0x3c201b, wisp, 0.62, [0, 0, 1], 0.83)
    head.stroke(0x96512e, wisp.map(([x, y, z, w]) => [x, y + 0.23 * w, z - 0.49 * w, w]), 0.11)
    const split = head.vertices.length / 3
    const cheek = [
      [s * 5.91, 10.92, 4.97, 0.13],
      [s * 6.94, 8.23, 5.64, 0.84],
      [s * 6.49, 5.83, 5.91, 1.04],
      [s * 5.74, 3.76, 6.47, 0.79],
      [s * 6.34, 1.73, 6.46, 0.69],
      [s * 6.17, 0.12 + s, 6.79, 0.47],
      [s * 4.36, -0.86 + s, 6.42, 0.07],
    ]
    head.stroke(0x3e211c, cheek, 0.89, [0, 0, 1], 0.79)
    head.stroke(0x8c5031, cheek.map(([x, y, z, w]) => [x + w * s * 0.18, y, z + w * 0.68, w]), 0.16)
    head.userData.tendrils ??= []
    head.userData.tendrils.push([first, split, -7.5], [split, head.vertices.length / 3])
    head.fabric = null
    // Halfway down the bridge so she can look over the wire.
    hoop(head, ink, 3.07 * s, 5.19, 8.06, 2.47, 0.185, 1.72)
    head.stroke(ink, [[5.46 * s, 5.71, 8.06], [6.94 * s, 6.28, 4.8], [7.26 * s, 6.83, 0.3]], 0.16)
    head.oval(gold, 5.55 * s, 5.7, 8.13, 0.27, 0.24, 0.2)
    head.stroke(0xedc481, [[s * 3.98, 3.56, 8.2, 0.2], [s * 4.73, 3.94, 8.22], [s * 5.32, 4.56, 8.18, 0.1]], 0.12)
  }
  head.stroke(ink, [[-0.68, 5.64, 8.16], [0, 6, 8.68], [0.68, 5.64, 8.16]], 0.22)
  // Raised brass label holders catch the desk lamp along the upper lip.
  function label(piece, y, z, side, width) {
    const layer = (c, x, h, depth, w, height) => box(piece, c, x, y + h, z + side * depth, w, height, 0.14)
    layer(0x271710, 0, -0.12, 0.08, width + 0.85, 3.48)
    layer(0x98632e, 0, 0, 0.2, width, 3.12)
    layer(0x573621, 0, -0.02, 0.3, width - 1, 2.48)
    layer(0xe4c487, 0, -0.1, 0.4, width - 1.62, 1.88)
    layer(0xffdb89, 0, 1.39, 0.36, width, 0.31)
    layer(0x39251f, 0.21, 0.04, 0.52, width * 0.51, 0.42)
    for (const s of sides) piece.oval(gold, s * (width / 2 - 0.33), y, z + side * 0.46, 0.23, 0.23, 0.14)
  }
  const cards = part(root, 'Index tray', 0, 62, 17)
  box(cards, 0x3a211d, 0, -0.18, 0, 23, 5.68, 12)
  box(cards, 0x67402a, 0, -0.02, 6, 22.9, 4.79, 0.29)
  box(cards, 0xa36637, 0, 2.54, 5.88, 23, 0.46, 0.71)
  box(cards, 0x352019, 0, 2.68, 0, 21, 0.13, 10.94)
  label(cards, -0.15, 6.13, 1, 8.42)
  for (const s of sides) {
    box(cards, 0x94602f, s * 10.54, -0.18, 6.2, 0.83, 5.55, 0.29)
    box(cards, 0xdeaa61, s * 10.54, 2.43, 6.25, 1.28, 0.5, 0.41)
  }
  const guides = [0x943326, 0x395d50, 0xb18136]
  for (let i = 0; i < 12; i++) {
    if (i === 7) continue // Leave one slot free for the loose card.
    const h = 5.12 + 0.137 * i + 0.17 * sin(8.35 * i),
      z = -5 + 0.87 * i
    box(cards, i % 4 ? 0xebd099 : 0xb98445, 0, h - 1.5, z, 20, 3, 0.55)
    if (i % 2 === 1) box(cards, guides[((i - 1) / 2) % 3], ((i % 3) - 1) * 6, h + 0.39, z, 4.54, 1.02, 0.52)
  }
  // Shade the webs between fingers and warm the knuckles. The bare
  // palms pick up less of the archive lamp under the wooden file.
  for (const { hand, s } of limbs) {
    const start = hand.userData.digits[0], thumb = hand.userData.digits[4]
    for (let i = 0; i < hand.vertices.length; i += 3) {
      const y = hand.vertices[i + 1], z = hand.vertices[i + 2]
      const web = i >= 3 * start && i < 3 * thumb ? sin(z * PI / 1.19) ** 2 : 1
      const light = (s < 0 ? 0.71 : 0.91) * (0.38 + 0.62 * web)
      const blush = ease(-y, 0.5, 3)
      hand.pigment[i] *= light
      hand.pigment[i + 1] *= light * (1 - 0.32 * blush)
      hand.pigment[i + 2] *= light * (1 - 0.4 * blush)
    }
  }
  const slip = part(root, 'Misfiled index card')
  box(slip, 0xd5aa6d, 0, 0, 0, 15, 8, 0.41)
  box(slip, ivory, 0, 0, 0.22, 14.92, 7.89, 0.1)
  box(slip, 0xa34631, 0, 1.97, 0.29, 14.84, 0.23, 0.06)
  box(slip, 0x77332a, -3.86, 2.8, 0.33, 5.25, 0.57, 0.08)
  // Faded ruling, clusters of type and a worn edge.
  box(slip, 0xbd7856, -5.4, -0.94, 0.29, 0.16, 5.71, 0.04)
  box(slip, 0xb38352, -7.19, 0.32, 0.28, 0.27, 6.58, 0.03)
  for (const [i, row] of [[3.7, 1.3, 2.1], [1.4, 3.3, 2.8], [2, 2.4], [3.4]].entries()) {
    const y = 0.96 - i * 1.12
    box(slip, 0xaf9580, 0, y - 0.43, 0.29, 14.66, 0.12, 0.06)
    let x = -4.87
    for (const w of row) {
      box(slip, 0x503933, x + w / 2, y, 0.34, w, 0.32, 0.06)
      x += w + 0.46
    }
  }
  hoop(slip, 0xa13b27, 4.36, -1.7, 0.37, 1.53, 0.23)
  box(slip, 0xa13b27, 4.36, -1.7, 0.4, 3.89, 0.5, 0.08)
  const marks = [
    [365, 327, 0.56, 5.68],
    [388, 319, -0.5, 3.31],
    [352, 330, -2.38, 4.26],
  ]
  const route = stations(root, 0.391, marks, [0, 2, 1, 2, 0, 1, 0, 2, 1, 2, 0, 2, 1, 0, 1])
  const cabinet = fixture(marks[2], 'Card catalogue')
  // The painted cabinet front is at the back of the bevel. Expose
  // only the part of the card file that clears it during the pull.
  const frame = part(cabinet, 'Catalogue opening', 6, 64, 28.2)
  box(frame, 0x2a1e16, 0, 4, 0.62, 22, 12.72, 1.22)
  box(frame, 0x140f0e, 0, 4, 0, 20.6, 10.7, 0.31)
  for (const s of sides) {
    box(frame, 0x684126, 0, 4 + 5.96 * s, -0.36, 22.36, 0.87, 0.91)
    box(frame, 0x865336, s * 10.76, 4, -0.32, 0.55, 11.86, 0.81)
  }
  const drawer = part(cabinet, 'Sliding card drawer', 6, 64, 32)
  box(drawer, 0x452717, 0, 4, -10, 20, 10, 1.62)
  box(drawer, 0x644330, 0, 4, -10.79, 19.56, 9.46, 0.41)
  box(drawer, 0x513321, 0, 4, -11.02, 18.3, 8.03, 0.3)
  box(drawer, 0xb67d4e, 0, 8.6, -10.96, 19.46, 0.43, 0.36)
  for (const s of sides) {
    box(drawer, 0x261814, 0, 4 + s * 3.94, -11.2, 18.4, 0.33, 0.18)
    box(drawer, 0x9e673c, s * 9.17, 4, -11.1, 0.28, 8.28, 0.24)
    box(drawer, 0x795037, s * 6.76, 2.63, -11.19, 3.31, 0.28, 0.17)
  }
  label(drawer, 5.96, -11.18, -1, 10.2)
  drawer.stroke(
    0xa8763f,
    [
      [-3.86, 3.62, -11.23],
      [-4.32, 3.31, -12.92],
      [-3.17, 1.68, -13.34],
      [3.17, 1.68, -13.34],
      [4.32, 3.31, -12.92],
      [3.86, 3.62, -11.23],
    ],
    0.56,
  )
  for (const s of sides) drawer.oval(gold, s * 3.86, 3.62, -11.24, 0.9, 0.86, 0.32)
  const files = part(drawer, 'Cards inside drawer', 0, 0, -9.2)
  box(files, 0x241612, 0, 0, 4, 19.56, 1.7, 8)
  for (const s of sides) box(files, 0x754429, s * 9.07, 3.21, 4, 1.34, 6.66, 8)
  for (let i = 0; i < 6; i++) {
    box(files, i % 3 ? 0xe8cb95 : 0xb89a6c, 0, 4.53, 1.28 * i + 0.67, 16.53, 7.12, 0.81)
    box(files, guides[i % 3], 5.1 * ((i % 3) - 1), 8.39, 1.28 * i + 0.67, 3.28, 1.38, 0.74)
  }
  // Local finger axes run down the hand (-Y). Turn one palm up
  // under the wooden file, the other across the face of the slip.
  const cradle = new Quaternion(-0.5, -0.5, 0.5, 0.5)
  const grasp = new Quaternion(-0.5, -0.5, -0.5, 0.5)
  const pads = [-4.15, -4.97, -5.44, -5.08].map((y, i) => new Vector3(-0.59, y, (i - 1.5) * 1.39))
  const wrist = new Quaternion(), tilt = new Euler()
  let listening = 0
  const update = finish((t, g, r) => {
    const { at, foot, shift, bob, lag, leadTurn } = route(t)
    const read = windowed(at(0), 1.16, 2.13, 4.29, 5.43)
    const show = windowed(at(1), 0.1, 0.89, 2.14, 3.2)
    const reach = windowed(at(2), 0.16, 0.9, 3.36, 4.14)
    const open = windowed(at(2), 0.92, 1.62, 2.51, 3.31)
    r.focus = 1 - 0.88 * Math.max(read, reach)
    const compare = windowed(at(0), 2.4, 2.95, 3.36, 4.01)
    // Her eyes leave the card a beat before she raises her chin. Only
    // glance across the rims when someone is close enough to notice.
    const attention = Math.max(r.watch, listening)
    const glance = windowed(at(0), 2.64, 2.86, 3.57, 3.84) * attention
    const liftChin = windowed(at(0), 2.82, 3.17, 3.57, 4.12) * attention
    drawer.position.z = 37 - 7.7 * open
    files.scale.z = 0.05 + 0.95 * open
    const sort = windowed(at(2), 1.64, 1.99, 2.16, 2.48)
    body.position.set(shift, 51 + bob, 0)
    body.rotation.set(0.15 - 0.11 * read + 0.18 * reach, 0.09 * lag + 0.13 * reach, 0.038 * show)
    head.rotation.set(
      0.19 + 0.16 * reach - 0.15 * show - 0.26 * liftChin,
      lerp(-0.22 + 0.46 * read - 0.14 * compare, r.aim, 0.82 * liftChin),
      0.12 * read - 0.17 * liftChin,
    )
    // Carry the file above the lamp when reading at the desk. Keep the
    // raised slip at eye level while the supporting elbow draws in.
    const lift = 8.9 * windowed(at(0), 0, 0.89, 4.8, 5.68) - 3.92 * read + 4.7 * windowed(at(1), 0, 0.66, 2.64, 3.31)
    cards.position.set(-6 * reach + 0.48 * shift - 0.28 * lift - 5 * read, 62 + 0.54 * bob - 5 * reach + lift, 20 + lag)
    cards.rotation.y = -0.17 * leadTurn
    // Pull the paper vertically past the tabs before angling it towards
    // the lamp. Bring it upright again before it goes back into the tray.
    const clear = ease(read, 0.38, 1)
    const offer = ease(show, 0.59, 1)
    const cant = sin(PI * clear)
    slip.position.set(
      ...grip(
        cards,
        1 + 11 * clear + 4 * offer,
        4 + 19 * read + 12 * show - lift * (0.9 * clear + 0.39 * offer),
        1 + 9 * offer + 1.36 * cant,
      ),
    )
    slip.rotation.set(
      -0.41 * clear - 0.1 * offer + 0.12 * cant,
      cards.rotation.y * (1 - clear - offer) + 0.38 * offer - 0.36 * compare,
      0.23 * clear - 0.43 * compare + 0.08 * cant - 0.08 * offer,
    )
    const hold = 1 - ease(reach, 0, 0.58)
    // Slide off the top edge to free the drawer hand. Come back
    // across the paper only once the hand clears the tray's tabs.
    const liftGrip = 1 - ease(Math.max(read, show), 0, 0.41)
    const palm = blend(
      grip(slip, 10.03, 1.61 + 1.89 * liftGrip, 1.31),
      [6 + 3 * sort, 69 + 7 * sort, drawer.position.z - 11 + 8 * sort],
      reach,
    )
    palm[1] += 5 * sin(PI * reach)
    pose(-1, foot(-1), grip(cards, -10.5, -4.77, 1.18))
    pose(1, foot(1), palm)
    limbs[0].hand.quaternion.multiplyQuaternions(cards.quaternion, cradle)
    wrist.setFromEuler(tilt.set(0, 0, 0.095 - 0.075 * liftGrip + 0.023 * compare))
    wrist.premultiply(slip.quaternion).multiply(grasp)
    limbs[1].hand.quaternion.slerp(wrist, hold)
    r.face = {
      smile: 0.46 * show,
      brow: 0.46 * open + 0.49 * glance,
      effort: 0.67 * read - 0.36 * glance,
      y: -0.8 * read - 0.76 * sort + 1.43 * glance,
      x: 0.46 * reach + lerp(0.38 * read - 0.26 * compare, r.aim, glance),
    }
    r.hands = [
      { curl: 0.1, spread: 0.3 },
      {
        targets: pads,
        targetWeight: hold,
        curl: 0.11 + 0.54 * open,
        spread: 0.16,
        pinch: 0.84 * sort + 0.36 * hold,
        roll: 0.25 * open,
        bend: 0.14 * sort,
      },
    ]
  })
  return (time, dt, p, active, facts, reduced) => {
    listening = reduced ? 0 : lerp(listening, active ? 1 : 0, 1 - Math.exp(-8 * dt))
    return update(time, dt, p, active, facts, reduced)
  }
}

export function tom(scene, person, scale) {
  const skin = 0xd09471,
    hair = 0xc1b7a3,
    shirt = 0x356964
  const { body, head, part, root, pose, finish, limbs, settleBody } = figure(scene, person, scale, {
    hip: 33,
    yaw: -1.02,
    skin,
    hair,
    nape: { top: 9.6, spread: 1.5 },
    shirt,
    brow: 0x635043,
    browSize: 0.84,
    short: true,
    trim: 0xddd4bc,
    pants: 0x493b33,
    shoulder: 14,
    build: 1.08,
    jaw: 5.62,
    nose: 1.62,
  })
  body.loft(
    0x245550,
    [
      [-2, 13, 9.28],
      [6, 13.64, 10.7, 1],
      [13, 13.72, 11.41, 1],
      [23, 15.49, 9.65, 1],
      [30, 15.18, 7.83],
      [33, 5, 5.1],
    ],
    24,
    fold,
  )
  // Turned stool under the existing seat shadow.
  const stool = part(root, 'Watchmaker stool')
  stool.fabric = [0.46, 0.06, 0.24]
  // Compress the front edge beneath the thighs. The rear welt
  // retains its height where the coat hangs over it.
  const compression = (x, z) => {
    const distance = (Math.abs(x) - 7.5) / 5.8
    return Math.exp(-distance * distance) * ease(z, -2, 9)
  }
  stool.loft(0x4d261e, [
    [21.92, 14.6, 14.6, 0, 0.52], [22.47, 15.8, 15.8, 0, 0.85],
    [24.42, 16.1, 16.1], [24.67, 15.93, 15.93, 0, 0.6],
    [24.92, 16.16, 16.16, 0, 1.32], [25.9, 16.18, 16.18],
    [26.76, 15.76, 15.76], [27.04, 14.9, 14.9],
    [27.04, 12, 12], [27.04, 9, 9], [27.04, 6, 6], [27.04, 2, 2],
  ], 28, (v) => {
    const weight = compression(v[0], v[2])
    v[1] -= weight * (v[1] - 21.92) * 0.55
    v[3] *= 1 - 0.38 * weight
  })
  stool.fabric = [0.51, 0.19, 0.16]
  stool.loft(0x291f1c, [
    [0, 10.72, 10.72, 0, 0.44], [1.3, 10.96, 10.96], [2.3, 10.24, 10.24],
    [3, 8.31, 8.31], [4.73, 6.03, 6.03], [5.65, 5.96, 5.96],
    [6.41, 4.29, 4.29], [11.75, 3.57, 3.57], [15.4, 4.17, 4.17],
    [17.7, 5.46, 5.46], [18.5, 4.16, 4.16], [20.1, 4.34, 4.34],
    [21.4, 11.18, 11.18], [22.1, 14.7, 14.7],
  ], 20)
  stool.fabric = [0.34, 0.49, 0.08]
  stripe(stool, 0x986033, 1.31, 11.02, 11.02, 0.39)
  stripe(stool, 0xaf7136, 5.08, 6.12, 6.12, 0.57)
  stripe(stool, 0x9a6231, 21.85, 14.9, 14.9, 0.64)
  for (let i = 0; i < 26; i++) {
    const a = 2 * PI * i / 26
    const x = 15.94 * cos(a), z = 15.94 * sin(a)
    const y = 23.6 - compression(x, z) * 0.92
    stool.loft(0xba8249, [
      [y - 0.4, 0.17, 0.17, z, 0.68, x], [y, 0.42, 0.42, z, 1, x], [y + 0.4, 0.17, 0.17, z, 1.18, x],
    ], 5)
  }
  stool.loft(0x211916, [[0, 11.47, 11.47], [0.39, 11.27, 11.27]], 22)
  stool.fabric = null
  workCoat(body)
  whiskers(head, hair)
  temples(head, hair)
  for (const { upper, s } of limbs) {
    // Rolled linen below the leather garter. The troughs fall at an
    // angle and narrow where the little brass clasp presses them flat.
    const teal = 0x174a46
    upper.loft(0xd6c89e, [
      [-13.91, 4.02, 4.23, 0, 0.61], [-13.82, 4.64, 4.68, 0, 0.84],
      [-13.44, 4.99, 4.98], [-12.93, 5.14, 5.07, 0, 1.15],
      [-12.46, 4.92, 4.9, 0, 0.65], [-12.17, 5.25, 5.23, 0, 0.88],
      [-11.53, 5.39, 5.42, 0, 1.14], [-10.88, 5.17, 5.17],
      [-10.38, 4.82, 4.81, 0, 0.75],
    ], 28, (v, a, i) => {
      const pinch = 1 - 0.71 * Math.max(0, s * sin(a))
      v[1] += pinch * (0.52 * sin(2 * a + 0.26 * i) + 0.22 * s * cos(a))
      v[3] *= 1 + 0.11 * sin(4 * a + 0.57 * i)
    })
    stripe(upper, 0x412420, -10.9, 5.19, 5.22, 3.06)
    stripe(upper, 0xc99655, -10.69, 5.32, 5.38, 0.29)
    stripe(upper, 0xd39751, -8.31, 5.22, 5.27, 0.3)
    upper.oval(teal, s * 5.1, -9.27, 0, 0.54, 2.17, 2.04)
    const ring = Array.from({ length: 25 }, (_, i) => {
      const a = PI * i / 12
      const r = i % 3 ? 1.25 : 1.81
      return [s * 5.59, -9.27 + r * sin(a), r * cos(a)]
    })
    upper.stroke(gold, ring, 0.28, undefined, 1, 5, 24)
    upper.oval(gold, s * 5.67, -9.27, 0, 0.28, 0.62, 0.62, 0, 8)
  }
  // Wire spring behind the ear, double brass rivet on the temple.
  const hinge = new Vector3(7.44, 8.25, 2.3)
  head.stroke(
    0x412d23,
    [[6.42, 5.65, -2.93, 0.44], [7.97, 7.64, -2.6], [8.14, 8.41, -1], [7.85, 8.42, 0.56], hinge.toArray()],
    0.39,
  )
  head.oval(0x432c1d, 7.44, 8.25, 2.3, 0.62, 1.03, 1.03)
  head.oval(gold, 7.92, 8.25, 2.3, 0.48, 0.68, 0.68)
  head.oval(0x462514, 8.34, 8.25, 2.3, 0.21, 0.22, 0.22)
  const loupe = part(head, 'Eye loupe', 3, 6.3, 7.4)
  // Local point on the wire that stays on the temple rivet as the cup rises.
  const spindle = new Vector3(4.44, -5.1, -1.95)
  loupe.stroke(0xbc8b4c, [spindle.toArray(), [4.53, -2.14, -1.41], [3.9, 0.26, -0.42], [2.24, 1.7, 0]], 0.32)
  loupe.oval(gold, 2.2, 1.64, 0, 0.52, 0.64, 0.68)
  loupe.rotation.x = PI / 2
  loupe.loft(
    ink,
    [
      [0, 1.85, 1.85, 0, 0.8],
      [1.3, 2.05, 2.05],
      [2.7, 2.5, 2.5],
      [3.05, 2.6, 2.6, 0, 1.1],
      [2.95, 2.1, 2.1, 0, 0.6],
      [1.7, 1.8, 1.8, 0, 0.35],
    ],
    20,
  )
  loupe.stroke(
    gold,
    Array.from({ length: 17 }, (_, i) => [2.6 * sin((i * PI) / 8), 3.05, 2.6 * cos((i * PI) / 8)]),
    0.3,
  )
  loupe.oval(0x2a5354, 0, 1.9, 0, 1.85, 0.3, 1.85)
  loupe.oval(0xe8f4fb, -0.68, 2.18, -0.68, 0.65, 0.12, 0.26)
  loupe.oval(0x90b7a8, 0.62, 2.16, 0.18, 0.29, 0.13, 0.26)
  // In the palm, the open movement faces up. As the case turns
  // towards the ear, the visitor sees the enamel on the other side.
  const watch = part(root, 'Open escapement', 0, 56, 23)
  watch.oval(gold, 0, 0, 0, 5.54, 5.54, 1.17)
  watch.oval(0x4a3a2c, 0, 0, -0.95, 4.75, 4.75, 0.5)
  hoop(watch, 0xf7d58c, 0, 0, -1, 5.05, 0.36)
  // Both wheels use the same tooth spacing. Narrow the tips and
  // recess the roots so the bevels clear each other as they turn.
  const gear = (name, x, y, teeth, metal) => {
    const cog = part(watch, name, x, y, -1.56)
    const pitch = teeth * 0.13
    cog.fabric = [0.36, 0.47, 0.26]
    cog.grid(5, teeth * 4, (row, j, a) => {
      const tip = j % 4 === 1 || j % 4 === 2
      const outer = pitch + (tip ? 0.13 : -0.21)
      const angle = a + [0.04, 0.06, -0.06, -0.04][j % 4] * PI / teeth
      const radius = [pitch - 0.61, pitch - 0.52, outer - 0.09, outer, outer][row]
      const z = [0.04, -0.075, -0.075, 0.02, 0.15][row]
      const shade = [0.53, 1.24, 1, 0.86, 0.4][row]
      return cog.vertex(metal, radius * cos(angle), radius * sin(angle), z, shade)
    })
    for (let j = 0; j < 3; j++) {
      const a = j * PI / 3
      const dx = (pitch - 0.36) * cos(a), dy = (pitch - 0.36) * sin(a)
      cog.stroke(metal, [[-dx, -dy, 0], [dx, dy, 0]], 0.105, undefined, 1, 5, 1)
    }
    cog.oval(0xffdd91, 0, 0, -0.08, 0.46, 0.46, 0.15, 0, 10)
    cog.fabric = null
    cog.oval(0xc1203a, 0, 0, -0.22, 0.32, 0.32, 0.15, 0, 8)
    cog.oval(0xffe2bb, -0.09, 0.12, -0.35, 0.11, 0.07, 0.04, 0, 6)
    return cog
  }
  const barrel = gear('Barrel wheel', -1.74, 1.67, 15, 0xd9893f)
  const winding = gear('Winding wheel', 1.72, 1.08, 12, 0xffd88e)
  const line = Math.atan2(winding.position.y - barrel.position.y, winding.position.x - barrel.position.x)
  hoop(watch, 0xc78537, 0.3, -2, -1.97, 2.05, 0.23)
  watch.stroke(
    0x1c1d21,
    Array.from({ length: 25 }, (_, i) => {
      const r = 0.25 + 0.055 * i
      return [0.3 + r * cos(i * 0.7), -2 + r * sin(i * 0.7), -1.72]
    }),
    0.07,
    undefined,
    1,
    4,
  )
  watch.oval(gold, 0, 6.05, 0, 0.95, 0.75, 0.85)
  hoop(watch, gold, 0, 7.35, 0, 1.07, 0.36)
  // An enamel sunburst faces the visitor when Tom listens.
  watch.oval(0x222c32, 0, 0, 1.02, 4.81, 4.81, 0.42)
  hoop(watch, 0xf4c573, 0, 0, 1.06, 4.91, 0.41)
  hoop(watch, 0xa96832, 0, 0, 1.39, 3.68, 0.22)
  for (let i = 0; i < 12; i++) {
    const angle = (i * PI) / 6
    const d = i % 2 ? 2.71 : 3.72
    watch.stroke(
      0xf4c573,
      [
        [0.86 * cos(angle), 0.86 * sin(angle), 1.51],
        [d * cos(angle), d * sin(angle), 1.45, 0.4],
      ],
      0.28,
    )
  }
  watch.oval(0xf4bd62, 0, 0, 1.48, 1.26, 1.26, 0.24)
  const wheel = part(watch, 'Balance', 0.3, -2, -1.97)
  for (let i = 0; i < 3; i++) {
    const a = (i * PI) / 3
    wheel.stroke(
      0xf4c573,
      [
        [-1.85 * cos(a), -1.85 * sin(a), 0],
        [1.85 * cos(a), 1.85 * sin(a), 0],
      ],
      0.14,
    )
  }
  wheel.oval(0xbc3021, 0, 0, -0.19, 0.38, 0.38, 0.21)
  const earAngle = watch.quaternion.clone()
  const upright = watch.quaternion.clone()
  const tool = part(root, 'Pin vise')
  // A steel pin held in a brass collet, on a knurled nickel barrel with a
  // swivel cap for the fingertip.
  tool.stroke(
    0xbfc3c6,
    [
      [0, -6, 0, 0.12],
      [0, -2.3, 0, 0.5],
    ],
    0.55,
  )
  tool.stroke(
    gold,
    [
      [0, -2.5, 0, 0.6],
      [0, -1.6, 0, 1],
      [0, -0.9, 0, 1],
    ],
    0.82,
    undefined,
    1,
    8,
  )
  tool.stroke(
    0xb9b6a6,
    [
      [0, -1, 0],
      [0, 5.9, 0],
    ],
    0.62,
    undefined,
    1,
    8,
  )
  for (const y of [0.4, 1.3, 2.2, 3.1]) stripe(tool, 0x8d8b7e, y, 0.66, 0.66, 0.3)
  stripe(tool, 0xb23a3a, 4.6, 0.67, 0.67, 0.5)
  tool.oval(gold, 0, 6.5, 0, 1, 0.5, 1)
  // Blend the conversation into the 27 second bench routine in stages.
  // First park the tool, then tip the loupe up and finally raise the watch.
  const landing = new Vector3()
  let welcome = 0
  const update = finish((t, g, r) => {
    const timed = windowed(t % 27, 10.48, 11.84, 13.94, 15.29)
    const greeting = ease(welcome, 0.28, 1)
    const listen = timed + (1 - timed) * greeting
    const up = windowed(t % 9, 5, 6.14, 7.34, 9) * (1 - listen)
    const wind = windowed(t % 9, 0.35, 1.05, 3.71, 4.83) * (1 - listen)
    const lift = ease(welcome, 0.06, 0.74)
    const turn = lift + (1 - lift) * windowed(t % 27, 9.92, 11.52, 14.36, 15.95)
    const release = ease(welcome, 0, 0.28)
    const withdraw = release + (1 - release) * windowed(t % 27, 9.66, 10.46, 15.33, 16.19)
    loupe.rotation.x = PI / 2 - 1.24 * turn
    loupe.position.copy(spindle).applyQuaternion(loupe.quaternion).negate().add(hinge)
    const show = welcome * (1 - turn)
    r.focus = (0.46 + 0.48 * up) * (1 - 0.94 * listen - 0.4 * wind) + 0.6 * show
    // Incline towards the listening ear as the loupe clears. The case
    // and fingers below follow the final position of the ear.
    const count = listen * windowed(t % 4.9, 1.08, 1.61, 1.92, 2.58)
    body.rotation.set(
      0.32 - 0.16 * up - 0.18 * turn - 0.14 * show + 0.052 * lift,
      0.13 + 0.49 * turn + 0.24 * show,
      -0.036 - 0.048 * turn + 0.203 * lift,
    )
    head.rotation.set(
      0.39 - 0.41 * up - 0.59 * turn - 0.57 * show - 0.066 * lift + 0.079 * count,
      0.035 + 0.32 * turn + 0.17 * lift,
      0.055 + 0.24 * listen - 0.164 * lift,
    )
    settleBody()
    // Once the torso and head have settled, swing wide of the loupe,
    // then bring the case in alongside Tom's left ear.
    const ear = grip(body, ...grip(head, -10.85, 4.2, 0.2))
    const arc = sin(PI * listen)
    watch.position.set(...blend([-4 + 2 * show, 53.4 + 8 * up + 1.2 * show, 28.5 + 1.56 * up], ear, listen))
    watch.position.x -= 9 * arc
    watch.position.z += 6 * arc
    earAngle.multiplyQuaternions(body.quaternion, head.quaternion)
    watch.rotation.set((1.97 + 0.26 * up + 0.34 * show) * (1 - listen), PI * 0.365 * listen, -0.42 * (1 - listen))
    watch.quaternion.premultiply(upright.identity().slerp(earAngle, listen))
    wheel.rotation.z = 1.29 * sin(15.7 * t)
    const aside = withdraw + (1 - withdraw) * Math.max(up, 0.68 * show)
    // Solve from the tip so the pin remains seated as the barrel turns.
    const approach = grip(watch, 1.72, 1.08, -1.93)
    const twist = sin(7 * t) * wind * (1 - aside)
    // At rest a tooth on the barrel faces a gap in the winding wheel.
    const drive = 0.97 * twist * ease(wind * (1 - aside), 0.91, 1)
    winding.rotation.z = line + PI / 48 + drive
    barrel.rotation.z = line - PI / 20 - drive * 12 / 15
    tool.rotation.set(-0.29 + 0.44 * aside, 0.97 * twist, -0.85 + 0.14 * twist - 0.17 * aside)

    const tip = blend(approach, [18, 42, 21], aside)
    tip[1] += (1 - wind) * (1 - aside) * 3.6 + 4 * sin(PI * aside)
    tool.position
      .set(0, 6, 0)
      .applyQuaternion(tool.quaternion)
      .add(landing.set(...tip))
    pose(1, [9, 5.6, 16, 0.18], tool.position.toArray())
    pose(-1, [-7, 5.6, 24, -0.12], grip(watch, -4.9, -0.66 * listen, -2.38 * listen))
    r.face = {
      effort: 0.7 * (1 - listen) + 0.55 * count,
      wink: 0.61 * up,
      tilt: -0.61 * listen,
      brow: 0.24 * listen - 0.34 * count,
      jaw: 0.14 * listen * (1 - count),
      y: -0.88 + 0.78 * up + 0.81 * listen + 0.74 * show,
      smile: 0.39 * show,
      blink: 0.87 * count,
    }
    r.hands = [
      { curl: 0.38, pinch: 0.75 + 0.19 * listen, roll: 0.18 * listen },
      { curl: 0.37, pinch: 0.89, bend: 0.084 * sin(t * 8) * (1 - listen) },
    ]
  })
  return (time, dt, p, active, facts, reduced) => {
    welcome = reduced ? 0 : Math.max(0, Math.min(1, welcome + ((active ? 1 : -1) * dt) / 1.68))
    return update(time, dt, p, active, facts, reduced)
  }
}
