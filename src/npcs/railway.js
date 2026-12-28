import { brimmedHat } from './millinery.js'
import { box, cap, hoop, ease, grip, lerp, stripe, gold, ink, ivory, PI, sin, cos, sides, windowed } from './workshop.js'

// Both actors sample the same insertion, squeeze and withdrawal. The open
// throat slides over the ticket before the spring-loaded arm moves.
export function punchBeat(away) {
  return {
    feed: windowed(away, 1.54, 1.9, 2.085, 2.47),
    bite: windowed(away, 1.882, 1.949, 2.026, 2.151),
  }
}

export function punchTool(punch, part) {
  const brass = 0xbb7938,
    bright = 0xffd588,
    steel = 0xc8d0c9
  punch.fabric = [0.31, 0.52, 0.18]
  // Lower plate and die. Its upper surface rests against the underside
  // of the card while the pin crosses the centre of the die.
  box(punch, brass, 0, -4.34, -5.15, 3.14, 1.04, 15.14)
  box(punch, bright, 0, -3.88, -0.91, 3.21, 0.18, 6.37)
  punch.loft(
    ink,
    [
      [-3.83, 0.91, 0.91, 1],
      [-3.78, 0.91, 0.91, 1],
    ],
    12,
  )
  box(punch, ink, 0, -4.31, -9.14, 3.38, 1.51, 7.96)
  box(punch, brass, 0, -3.32, -12.24, 3.24, 3.06, 2.54)
  for (const s of sides) {
    punch.oval(bright, s * 1.69, -2.32, -12.6, 0.34, 1.17, 1.17, 0, 8)
    punch.oval(ink, s * 1.95, -2.32, -12.6, 0.21, 0.46, 0.46, 0, 6)
  }
  punch.stroke(
    steel,
    [
      [0, -3.8, -7],
      [0, -2.91, -5.35],
      [0, -1.2, -7],
    ],
    0.27,
  )
  const lever = part(punch, 'Punch lever', 0, -2.32, -12.6)
  lever.fabric = punch.fabric
  lever.stroke(
    brass,
    [
      [0, 0, 0],
      [0, 1.03, 2.13],
      [0, 1.26, 6.44],
      [0, 0.47, 10],
      [0, 0.33, 14.6],
    ],
    0.67,
    [1, 0, 0],
    2.14,
    8,
  )
  box(lever, 0x652c22, 0, 1.27, 4.36, 3.17, 1.7, 6.42)
  box(lever, bright, 0, 2.15, 4.35, 1.54, 0.18, 5.14)
  for (const z of [1.34, 7.37]) box(lever, gold, 0, 1.29, z, 3.28, 1.84, 0.43)
  box(lever, 0x81441e, 0, 0.3, 13.48, 3.47, 1.23, 3.45)
  box(lever, bright, 0, 0.92, 13.48, 3.64, 0.47, 3.56)
  const pin = part(lever, 'Steel punch pin', 0, 0, 13.6)
  pin.fabric = [0.26, 0.54, 0.22]
  pin.loft(
    steel,
    [
      [-1.18, 0.58, 0.58],
      [-1.08, 0.67, 0.67],
      [1.15, 0.67, 0.67],
    ],
    12,
  )
  pin.loft(
    ink,
    [
      [1.13, 1.46, 1.46],
      [1.64, 1.46, 1.46],
    ],
    12,
  )
  pin.loft(
    steel,
    [
      [1.64, 1.24, 1.24],
      [2.15, 1.24, 1.24],
      [2.41, 0.92, 0.92],
    ],
    12,
  )
  box(pin, ink, 0, 2.42, 0, 1.57, 0.08, 0.35)
  return (bite) => {
    lever.rotation.x = -0.167 * (1 - bite)
  }
}

export function travelCard(ticket, part) {
  // The panel around the hole has a circular inner edge and a square
  // outer one. The little disc disappears under the pin at the strike.
  const paper = 0xffdea1
  ticket.fabric = [0.72, 0, 0.32]
  box(ticket, paper, 0, 0, -2.45, 9.4, 0.42, 8.5)
  box(ticket, paper, 0, 0, 7.47, 9.4, 0.42, 2.54)
  for (const s of sides) box(ticket, paper, s * 3.45, 0, 4, 2.5, 0.42, 4.4)
  for (const side of sides)
    ticket.grid(2, 24, (row, i, a) => {
      const r = row ? 2.2 / Math.max(Math.abs(sin(a)), Math.abs(cos(a))) : 0.79
      return ticket.vertex(paper, sin(a) * r, side * 0.21, 4 + cos(a) * r)
    })
  ticket.grid(2, 24, (j, i, a) => ticket.vertex(0x6b3b25, 0.79 * sin(a), j ? 0.21 : -0.21, 4 + 0.79 * cos(a)))
  const centre = part(ticket, 'Ticket disc', 0, 0, 4)
  centre.loft(
    paper,
    [
      [-0.21, 0.8, 0.8],
      [0.21, 0.8, 0.8],
    ],
    24,
  )
  for (const side of sides) {
    const y = side * 0.25
    box(ticket, 0xaf3825, 0, y, 7.59, 9.45, 0.1, 2.17)
    box(ticket, ivory, 0, y * 1.32, 7.59, 4.81, 0.08, 0.5)
    box(ticket, 0x26565a, 0, y, -4.45, 9.45, 0.1, 1.02)
    for (const x of sides) box(ticket, 0xbf8046, x * 4.12, y, 0.55, 0.28, 0.08, 10.15)
    for (let i = -3; i <= 3; i++) box(ticket, ink, i * 1.17, y, 5.93, 0.56, 0.08, 0.21)
    for (const [z, w] of [
      [-2.75, 5.07],
      [-1.59, 6.81],
      [-0.2, 3.56],
      [0.81, 4.52],
    ])
      box(ticket, ink, -0.47, y, z, w, 0.08, 0.37)
    ticket.grid(2, 24, (row, i, a) => {
      const r = 1.4 + row * 0.36
      return ticket.vertex(0xa73324, r * sin(a), y, 4 + r * cos(a))
    })
  }
  return (away) => {
    centre.visible = away < 1.942
  }
}

// A wound chignon below a peaked service cap.
export function serviceCap(head, hat = head) {
  // Wind seven sections of hair around one centre. Let the ridges
  // sink into the crown at the roots and into the tuck under the pin.
  head.fabric = [0.58, -0.55, 0.48]
  head.grid(22, 63, (i, j, a) => {
    const v = 0.012 + (PI - 0.024) * i / 21
    const spread = sin(v)
    const twist = 7 * a + 8.9 * v
    const roll = cos(twist)
    const groove = (1 - roll) ** 3 / 8
    const surface = 1 + spread * (0.05 * roll - 0.09 * groove + 0.033 * sin(3 * a + v))
    const radius = spread * surface
    const tone = 1.09 + 0.31 * roll - 0.49 * groove + 0.16 * sin(twist * 2)
    return head.vertex(0x39242a, -5.62 * radius * sin(a), 5.5 + 5.14 * radius * cos(a),
      -9.11 - 4.39 * surface * cos(v) - 0.22 * spread * roll, tone)
  }, true, true)
  head.fabric = [0.29, 0.57, 0.24]
  head.stroke(gold, [
    [-4.35, 3.15, -11.06, 0.2], [-3.12, 3.91, -12.39],
    [0, 5.62, -13.95], [4.03, 7.86, -12.7],
  ], 0.27)
  head.oval(0x774126, 3.85, 7.79, -12.73, 1.39, 1.39, 0.72, 0, 12)
  head.oval(gold, 3.85, 7.79, -13.04, 1.22, 1.22, 0.66, 0, 12)
  head.oval(0xbb3526, 3.85, 7.79, -13.42, 0.89, 0.89, 0.57, 0, 10)
  head.oval(0xffba72, 4.12, 8.08, -13.91, 0.23, 0.21, 0.12, 0, 7)
  head.fabric = null
  // Cut the top in six panels. The front stands high over the badge,
  // while the piping at the back rolls down towards the chignon.
  const crown = [
    [10.98, 8.03, 8.59, 0, 0.66],
    [12.26, 9.04, 9.02, 0.51, 0.73],
    [14.46, 9.94, 10.07, 1, 0.86],
    [15.32, 10.04, 10.18, 1, 0.68],
    [15.68, 9.78, 9.96, 1, 1.29],
    [15.93, 9.19, 9.38, 1, 0.8],
    [16.88, 6.61, 6.88, 0.72, 1.12],
    [17.39, 3.94, 4.16, 0.46, 0.92],
    [17.62, 0.69, 0.74, 0.08, 0.78],
  ]
  const cut = (a, j) => {
    const rise = 0.63 * cos(a) * Math.min(j / 2, 1, (crown.length - j) / 3)
    return j < 5 ? rise : rise + (0.076 + 0.04 * sin(a)) * cos(6 * a)
  }
  hat.fabric = [0.74, 0, 0.75]
  hat.loft(0x162848, crown, 48, (v, a, j) => {
    v[1] += cut(a, j)
    v[3] *= 1 + 0.08 * sin(5 * a) + (j < 5 ? 0 : 0.1 * cos(6 * a))
  })
  for (let i = 0; i < 6; i++) {
    const a = (i + 0.5) * PI / 3
    const seam = crown.slice(4).map(([y, w, d, z], k) => [
      w * sin(a), y + cut(a, k + 4) + 0.04, z + d * cos(a), k ? 1 : 0.24,
    ])
    hat.stroke(0x121d35, seam, 0.11, [cos(a), 0, -sin(a)], 1, 5)
  }
  hat.oval(0x0e192d, 0, 17.69, 0, 1.17, 0.37, 1.17, 0, 12)
  hat.oval(0x314568, 0, 17.93, 0, 0.86, 0.31, 0.86, 0, 12)
  hat.fabric = null
  hat.loft(
    0x9c3423,
    [
      [13.62, 9.84, 9.99, 1],
      [14.31, 10, 10.12, 1],
    ],
    32,
    (v, a) => {
      v[1] += 0.63 * cos(a)
    },
  )
  hat.loft(
    0xf2c179,
    [
      [14.34, 10.01, 10.14, 1],
      [14.56, 10.02, 10.15, 1],
    ],
    32,
    (v, a) => {
      v[1] += 0.63 * cos(a)
    },
  )
  for (const s of sides) hat.oval(gold, s * 8.22, 11.27, 1.4, 0.56, 0.84, 0.85, 0, 8)
}

// The pin holds the bun. Only the cap comes away when Order 87 is struck.
export function conductorCap(root, head, body, part, hair, shirt) {
  const hat = part(root, 'Conductor cap')
  cap(hat, shirt, ink, 8)
  stripe(hat, gold, 10.5, 8.32, 8.76, 1)
  serviceCap(head, hat)
  // The badge belongs to the removable crown, above a plaited cord.
  hat.oval(0x754420, 0, 13.92, 11.02, 1.9, 1.9, 0.48, 0, 16)
  hat.oval(gold, 0, 13.92, 11.32, 1.64, 1.64, 0.35, 0, 16)
  for (let i = 0; i < 8; i++) {
    const a = PI * i / 4
    hat.oval(0x8c5329, 0.81 * cos(a), 13.92 + 0.81 * sin(a), 11.61, 0.59, 0.14, 0.09, a, 6)
  }
  for (const s of sides) {
    hat.stroke(
      s < 0 ? 0xb67631 : gold,
      Array.from({ length: 45 }, (_, i) => {
        const a = (i - 22) * 0.064
        const r = 8.92 + s * 0.17 * cos(2.2 * i)
        return [r * sin(a), 11.38 - 0.55 * cos(a) + s * 0.18 * sin(2.2 * i), r * cos(a)]
      }),
      0.26, [0, 1, 0], 1, 5,
    )
    // The side waves stay with her pinned hair as she lifts the cap.
    head.fabric = [0.57, -0.52, 0.49]
    for (let j = 0; j < 3; j++) {
      const curl = Array.from({ length: 17 }, (_, i) => {
        const u = i / 16
        const a = u * 2.6 * PI + 0.74 * j + 0.3 * s
        // Turn the last wave back into the bun above the collar.
        const tuck = j === 2 ? ease(u, 0.56, 1) : 0
        return [
          s * (5.8 + 2.76 * sin(PI * u) + 0.74 * sin(a) - 2.31 * tuck),
          9.75 - (7.4 + j * 1.84) * u + 0.56 * cos(a) + 4.42 * tuck ** 2,
          3.61 - j * 3.12 + 1.14 * cos(a) - u * 2.93 - 3.27 * tuck,
          0.14 + sin(PI * u) ** 0.57,
        ]
      })
      head.stroke(hair, curl, 1.34, [s, 0, 0], 0.91, 8)
      head.stroke(0x583931, curl.map(([x, y, z, w]) => [x + 0.89 * s * w, y, z + 0.81 * w, w]), 0.23)
    }
    head.fabric = null
  }
  // Rolled leather sweatband and the inside lining show as the hat turns.
  hat.loft(
    0x261a21,
    [
      [9.4, 7.8, 8.48],
      [9.1, 7.42, 8.04],
      [9.4, 6.94, 7.52],
      [13.4, 6.1, 6.7],
      [14.21, 0.1, 0.1],
    ],
    24,
  )
  for (const side of sides) {
    for (let i = 0; i < 6; i++) {
      const a = (0.14 + i * 0.46) * side
      head.stroke(
        i % 2 ? 0x392326 : 0x422d2e,
        [
          [0.7 * side, 15.98, 0.65 * cos(a), 0.34],
          [3.8 * sin(a), 14.99, 4.1 * cos(a) - 0.8],
          [5.97 * sin(a + 0.38 * side), 12.6, 6.32 * cos(a + 0.38 * side) - 0.9],
          [5.2 * sin(a + 0.58 * side), 10.6, 6 * cos(a + 0.58 * side) - 1, 0.2],
        ],
        0.69,
      )
    }
  }
  const slip = part(hat, 'Folded running order', 6.89, 10.02, -4.87)
  slip.rotation.set(0.06, 0.58, -0.08)
  box(slip, 0xeacb94, 0, 0, 0, 0.35, 4.1, 6.43)
  box(slip, 0xbd422a, 0.19, 0.92, 0, 0.06, 0.44, 5.8)
  box(slip, ink, 0.19, 0.22, -0.38, 0.06, 0.22, 4.2)
  // Keep the contact in cap space as the wrist turns. The shoulder
  // follows a shorter arc than the crown, with a small dip at the end.
  return (time, off, order, t) => {
    const lift = off ? ease(time, 0.62, 1.13) : 0
    const lower = off ? ease(time, 1.04, 2.02) : 0
    const carry = off ? ease(time, 0.82, 1.7) : 0
    const hold = off ? windowed(time, 1.62, 2.04, 2.12, 2.55) : 0
    const tip = order ? windowed(time, 0.54, 0.87, 1.11, 1.53) : 0
    const reach = off ? ease(time, 0.06, 0.58) : order ? windowed(time, 0.06, 0.58, 1.31, 2.01) : 0
    const base = grip(body, ...grip(head, 0, 11, 0))
    const target = [
      lerp(base[0], 29 + 1.4 * sin(t * 1.22), carry) + 3.7 * sin(PI * carry),
      lerp(base[1] + 9.3 * lift + 2 * tip, 52.8 + 0.7 * sin(t * 1.63), lower) - 2 * hold,
      lerp(base[2], 11.3 + 1.2 * sin(t * 0.97), carry) + 12.9 * sin(PI * carry) + 2 * tip,
    ]
    hat.quaternion.multiplyQuaternions(body.quaternion, head.quaternion)
    hat.rotateX(-0.12 * tip)
    hat.rotation.x = lerp(hat.rotation.x, -0.53, carry)
    hat.rotation.y = lerp(hat.rotation.y, -0.38, carry)
    hat.rotation.z = lerp(hat.rotation.z, 1.37 + 0.17 * hold, lower)
    hat.position.set(0, 0, 0)
    const offset = grip(hat, 0, 11, 0)
    hat.position.set(...target.map((v, i) => v - offset[i]))
    const tuck = ease(time, 0.65, 1.18)
    slip.visible = order && time > 0.54
    if (slip.visible) {
      slip.scale.setScalar(ease(time, 0.54, 0.71))
      slip.position.set(
        lerp(8.64, 6.89, tuck) + 0.62 * sin(PI * tuck),
        lerp(7.7, 10.02, tuck),
        lerp(2.6, -4.87, tuck),
      )
      slip.rotation.y = lerp(-0.27, 0.58, tuck)
    }
    return { reach, hat, contact: grip(hat, 10.4, 8.2, 2.9) }
  }
}
export function caseTrim(bag, part) {
  const hide = 0x512518,
    cord = 0xb56e39,
    brass = 0xc68542
  bag.fabric = [0.43, 0.05, 0.36]
  for (const s of sides) {
    for (const z of sides) {
      box(bag, hide, s * 4.91, -14, 15.84 * z, 0.54, 18.95, 0.62)
      box(bag, cord, s * 5.16, -14, 15.6 * z, 0.19, 17.87, 0.21)
      box(bag, cord, s * 5.15, -13.94, 8.42 * z, 0.24, 20, 0.22)
      box(bag, hide, s * 5.05, -13.9, z * 10, 0.41, 21.1, 2.18)
      box(bag, 0x9a562c, s * 5.33, -15.67, z * 10.74, 0.15, 16.4, 0.14)
      for (const y of [-5.1, -22.83]) {
        box(bag, brass, s * 4.99, y, 14.51 * z, 0.67, 2.34, 3.1)
        box(bag, brass, s * 3.69, y, 15.98 * z, 2.9, 2.34, 0.52)
        box(bag, gold, s * 5.39, y, 14.03 * z, 0.15, 0.56, 0.56)
      }
    }
    for (const y of [-4.03, -8.45, -23.74]) {
      box(bag, hide, s * 5.06, y, 0, 0.42, 0.81, 29.5)
      box(bag, cord, s * 5.29, y + 0.29, 0, 0.14, 0.19, 28.8)
    }
    box(bag, hide, 0, -14.95, s * 16.05, 7.32, 12.1, 0.2)
    box(bag, 0x844327, 0, -15.08, s * 16.24, 6.48, 10.97, 0.24)
    for (const y of [-11.04, -19.22]) box(bag, brass, 0, y, 16.48 * s, 3.36, 1.4, 0.32)
    box(bag, hide, 0, -15.24, 17 * s, 1.66, 8.66, 1.11)
    box(bag, brass, 5.23, -8.48, 7.44 * s, 0.54, 3.3, 2.58)
    box(bag, hide, 5.59, -8.48, 7.44 * s, 0.29, 1.14, 1.7)
  }
  bag.fabric = null
  // Tie the paper tag to the outer strap, free below its eyelet.
  const tag = part(bag, 'Case tag', -5.71, -7.44, -10.44)
  tag.stroke(
    0xd4af6f,
    [
      [0, 0, 0],
      [-0.42, -1, 0.44],
      [-0.52, -2.72, 0],
    ],
    0.25,
  )
  box(tag, 0xb6834b, -0.6, -6, 0, 0.36, 7.36, 4.83)
  box(tag, ivory, -0.83, -5.98, 0, 0.14, 6.93, 4.44)
  tag.oval(hide, -0.99, -3.18, 0, 0.19, 0.59, 0.58, 0, 7)
  box(tag, 0x883927, -0.98, -8.36, 0, 0.23, 1.21, 4.58)
  for (let j = 0; j < 3; j++) box(tag, ink, -0.97, -4.77 - j * 0.95, 0, 0.17, 0.26, j === 1 ? 1.8 : 3)
  return (swing, tilt, travel, check, time) => {
    tag.rotation.x = -tilt + 0.21 * swing + 0.08 * travel * sin(time * 9) + 0.27 * check
    tag.rotation.z = -0.14 - 0.07 * travel * (1 + cos(time * 12))
  }
}

export function timetable(schedule, part) {
  const leaves = []
  for (const i of [-1, 0, 1]) {
    const page = i ? part(schedule, 'Timetable fold', 2.96 * i, 0, 0) : schedule
    const x = i * 2.96
    if (i) leaves.push(page)
    page.fabric = [0.74, 0, 0.32]
    box(page, i ? 0xe7cfa6 : ivory, x, 0, 0, 5.91, 14.41, 0.26)
    box(page, 0xac3933, x, 5.76, -0.19, 5.73, 1.77, 0.11)
    box(page, ivory, x, 5.76, -0.28, 3.73, 0.42, 0.1)
    for (let j = 0; j < 7; j++) {
      box(
        page,
        j % 3 === 2 ? 0x923527 : ink,
        x - 0.97,
        3.81 - j * 1.32,
        -0.19,
        2.67 - (j % 2) * 0.6,
        0.35,
        0.11,
      )
      box(page, ink, x + 1.69, 3.81 - j * 1.32, -0.19, 1.04, 0.35, 0.11)
    }
    box(page, 0x326059, x, -5.85, -0.19, 4.94, 0.59, 0.11)
    box(page, 0xad3935, x, 0, 0.18, 0.52, 11.82, 0.11)
    for (let j = 0; j < 5; j++) {
      box(page, ink, x, 5 - j * 2.5, 0.24, 1.24, 1.23, 0.1)
      box(page, ivory, x, 5 - j * 2.5, 0.31, 0.71, 0.74, 0.1)
      box(page, ink, x + 1.74, 5 - j * 2.5, 0.25, 1.47, 0.34, 0.1)
    }
  }
  return (read) => {
    leaves[0].rotation.y = 2.95 - 2.52 * read
    leaves[1].rotation.y = 2.87 - 2.58 * read
    return leaves[1]
  }
}

// A few waves escape the hat over the arms of the glasses. The temple
// sweeps stay combed, the ends over the collar trail the turn.
function travellerHair(head, hair) {
  const ash = 0x65402c, honey = 0xb37841
  const curl = (path, radius, colour, axis) => {
    head.stroke(colour, path, radius, axis, 0.77, 9)
    const edge = path.map(([x, y, z, w], i) => {
      const offset = radius * w * 0.74
      return [x + axis[0] * offset, y + 0.1, z + axis[2] * offset, i === 0 ? 0.05 : w]
    })
    head.stroke(honey, edge, radius * 0.12, axis, 1, 5)
  }
  head.oval(ash, 0, 6.04, -4.82, 6.58, 5.14, 3.26)
  head.userData.tendrils = []
  for (const s of sides) {
    const lock = (path, size, colour) =>
      curl(path.map(([x, y, z, w]) => [s * x, y, z, w]), size, colour, [s, 0, 0])
    head.oval(ash, s * 6, 7, -2, 2.28, 4.37, 4.11)
    lock([[4.35, 10.43, 5.98, 0.55], [6.36, 9.71, 4.68, 1.06], [7.23, 8.68, 2.25, 1],
      [7.45, 8.4, -0.41, 1.08], [7.15, 8.73, -2.84, 0.8], [7.28, 9.68, -4.97, 0.08]], 1.46, hair)
    lock([[5.16, 10.51, 5.46, 0.25], [6.68, 10.67, 4.12, 0.92], [7.87, 9.51, 2.53, 1.1],
      [8.31, 9.46, 0.42, 0.83], [8.11, 10.13, -1.18, 0.07]], 0.82, 0xaa7345)
    const start = head.vertices.length / 3
    lock([[7.21, 10.38, -1.71, 0.55], [7.33, 8.46, -3.37, 1.16], [7.19, 5.72, -3.67, 1.14],
      [6.73, 3.81, -4.45, 0.96], [7.12, 2.13, -4.37, 0.51], [8.08, 1.87, -3.96, 0.06]], 1.36, hair)
    lock([[7.69, 9.41, -1.28, 0.41], [8.03, 7.64, -1.73, 0.75], [7.84, 5.66, -2.48, 1.12],
      [8.35, 4.05, -3.11, 0.56], [8.62, 4.31, -3.39, 0.06]], 0.86, 0x875639)
    for (let i = 0; i < 4; i++) {
      const x = s * (0.72 + i * 1.56), z = -7.18 + 0.114 * i * i
      const h = 0.34 * i + 0.71 * sin(2.43 * x + 1.64)
      const bend = sin(1.54 * i + 0.94 * s)
      curl([[x, 10.28, z + 0.75, 0.7], [x + 0.72 * bend, 7.61, z, 1.15], [x - 0.87 * bend, 4.5 + h, z - 0.42 - 0.38 * bend, 1],
        [x - 0.32 * bend, 2.13 + h, z - 0.21, 0.76], [x + 1.18 * bend, 0.52 + h, z - 0.29, 0.43],
        [x + 1.96 * bend, 0.98 + h, z - 0.41, 0.05]], 1.44 + 0.2 * bend, i % 2 ? hair : 0x86502c, [0, 0, -1])
    }
    head.userData.tendrils.push([start, head.vertices.length / 3])
  }
  curl([[3.61, 10.41, 6.08, 0.38], [1.47, 10.35, 7.1, 0.81], [-1.65, 9.7, 7.22, 0.94],
    [-4.87, 9.1, 6.52, 1.04], [-6.83, 9.21, 5.59, 0.62], [-7.81, 9.96, 4.36, 0.08]], 0.97, hair, [0, 0, 1])
}

// The narrow brass rims sit close to his cheeks. Keep the reflection
// at the outside corner of each lens so the eyes read during the punch.
export function travellerDetails(head, body, hair) {
  travellingTie(body)
  travellerHair(head, hair)
  const first = head.vertices.length / 3
  brimmedHat(head, 0x21373a, 0x78442e, 0xb77546, 11.81, 8.68, 11.06, 7.85)
  head.userData.hat = [first, head.vertices.length / 3]
  hatStub(head)
  const brass = 0xbf8a42
  for (const s of sides) {
    hoop(head, brass, 3.12 * s, 6.37, 7.42, 2.72, 0.168, 2.51)
    head.stroke(brass, [[s * 5.78, 6.73, 7.42], [s * 6.34, 6.73, 7.35],
      [s * 7.31, 6.43, 2.46], [s * 7.42, 6.1, -0.38]], 0.16)
    box(head, brass, s * 6.01, 6.72, 7.41, 0.73, 0.51, 0.42)
    head.oval(ivory, s * 6.1, 6.79, 7.66, 0.12, 0.12, 0.07, 0, 6)
    head.stroke(0xffe3a4, [[s * 5.68, 5.5, 7.52, 0.08], [s * 5.04, 4.59, 7.55],
      [s * 4.19, 4.03, 7.56, 0.12]], 0.105)
  }
  head.stroke(brass, [[-0.53, 7, 7.42], [-0.34, 7.29, 8.45], [0, 7.32, 8.63],
    [0.34, 7.29, 8.45], [0.53, 7, 7.42]], 0.17)
}

// The pointed collar sits over a four-in-hand. Fit the blade to the
// shirtfront and tuck its narrow end inside the buttoned waist.
function travellingTie(body) {
  const silk = 0x15453d
  const blade = (x, y) => [x, y, body.chest(x, y) + 1.03 - 0.18 * Math.abs(x)]
  body.panel(silk, [[31, 1.28], [28, 1.31], [24, 1.47], [21, 1.61], [18, 1.52],
    [15, 0.96], [12.9, 0.13]].map(([y, w]) => [-1, 0, 1].map((u) => blade(w * u, y))))
  for (let i = 0; i < 3; i++) {
    const y = 18 + 3.71 * i
    body.stroke(0x6f885a, [blade(-1.28, y), blade(0, y + 0.94), blade(1.23, y + 1.81)], 0.14)
  }
  body.loft(silk, [
    [28.74, 1.07, 0.73, 9.72, 0.72], [29.6, 1.5, 1.06, 9.61],
    [31.46, 1.92, 1.27, 9.05], [32.7, 1.82, 0.91, 8.02], [33.62, 1.39, 0.77, 7.11],
  ], 14)
  body.stroke(0x0e302b, [[-1.32, 29.75, 10], [0, 30.49, 10.65], [1.38, 31.69, 9.77]], 0.16)
  for (const s of sides) {
    const folds = [[35.38, 0.36, 4.67, 6.78], [33.62, 1.46, 5.8, 8.17],
      [31.94, 2.28, 5.61, 9.47], [29.62, 3.25, 4.75, 10.07], [28.34, 4.07, 4.23, 10.15]]
    const edge = (u) => folds.map(([y, a, b, z]) => [s * lerp(a, b, u), y, z - u * (b - a) * 0.51])
    const inner = edge(0), outer = edge(1)
    body.panel(0xe0c299, inner.map((v, i) => [v, outer[i]]))
    for (const u of [0.19, 0.44, 0.69]) body.stroke(0xbd9364, edge(u), 0.071)
    body.stroke(0xf2d3a7, inner, 0.12)
  }
}

// The clipped stub tucked in the ribbon is separate from the card
// Malte presents. Curl the paper away from the felt above the band.
function hatStub(head) {
  const start = head.vertices.length / 3
  const print = (dye, u, v, lift = 0) => {
    const a = -0.93 + (u - 0.34 * v) / 9.15
    const curl = 0.046 * v * v + 0.046 * u * v + lift
    return head.vertex(dye, (8.75 + curl) * sin(a), 14.03 + v + 0.28 * u,
      (9.22 + curl) * cos(a), 0.73 + 0.063 * v - 0.08 * sin(u * 0.94))
  }
  // Run a continuous sheet from the punch to the perimeter, leaving
  // an actual opening through which the dark crown shows.
  const rim = [[-3.2, 0], [3.2, 0], [3.2, 4.73], [2.65, 5.28], [-1.48, 5.28], [-1.72, 5.01], [-2, 5.28], [-2.9, 5.28], [-3.2, 4.98]]
  head.fabric = [0.72, 0, 0.32]
  head.grid(6, rim.length * 8, (row, i) => {
    const j = Math.floor(i / 8), t = i / 8 - j
    const [x, y] = rim[j], [r, s] = rim[(j + 1) % rim.length]
    const u = lerp(x, r, t), v = lerp(y, s, t)
    const a = Math.atan2(v - 2.79, u + 0.22)
    const f = Math.max(0, row - 1) / 4
    const radius = row ? 0.91 : 0.77
    return print(row ? 0xffdea1 : 0x945730, lerp(radius * cos(a) - 0.22, u, f), lerp(2.79 + radius * sin(a), v, f))
  })
  function line(color, left, right, bottom, top) {
    head.grid(2, 11, (j, i) => print(color, lerp(left, right, i / 10), j ? top : bottom, 0.078), false)
  }
  line(0xa73824, -3.18, 3.18, 4.01, 4.67)
  line(0x245557, -3.18, 3.18, 1.1, 1.56)
  for (const s of sides) {
    line(0xb1783e, s * 2.55, s * 2.76, 1.62, 3.83)
    for (let i = 0; i < 3; i++) {
      const y = 2 + i * 0.59
      line(ink, s * 1.29, s * 2.23, y, y + 0.21)
    }
  }
  head.fabric = null
  head.userData.hatStub = [start, head.vertices.length / 3]
}
