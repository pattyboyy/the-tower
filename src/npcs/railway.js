import { box, gold, ink, ivory, PI, sin, cos, sides, windowed } from './workshop.js'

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

// A wound chignon below a peaked service cap. Use the same centre line
// for the gold pin and the ridges that wrap around the outer twist.
export function serviceCap(head, hair) {
  head.fabric = [0.58, -0.4, 0.48]
  head.oval(hair, 0, 5.52, -9.11, 5.36, 5.27, 4.53, 0, 16)
  for (let j = 0; j < 3; j++) {
    head.grid(21, 7, (r, k, a) => {
      const t = (2 * PI * r) / 20,
        f = t + (2 * PI * j) / 3,
        radius = 3.54 + 0.58 * sin(t * 3)
      const u = radius + 1.52 * sin(a)
      return head.vertex(
        [0x392429, 0x2e2027, 0x462b2c][j],
        u * sin(f),
        5.58 + 0.91 * u * cos(f),
        -11.53 + 1.42 * cos(a) - 0.47 * cos(t * 3),
        k === 3 ? 1.26 : 0.9,
      )
    })
    head.stroke(
      0x513039,
      [
        [0, 9.4, -7.8],
        [2.96 * sin(j * 2.1), 6.25, -13.33],
        [2.22 * cos(j * 2.1), 2.44, -10.47],
      ],
      0.44,
    )
  }
  head.fabric = null
  head.stroke(
    gold,
    [
      [-4.23, 3.2, -12.38],
      [0, 5.62, -13.72],
      [4.61, 8.08, -12.35],
    ],
    0.32,
  )
  head.oval(0xd75b38, 3.85, 7.79, -12.75, 0.98, 0.97, 0.8, 0, 7)
  head.loft(
    0x23465d,
    [
      [10.98, 8.03, 8.59],
      [12.26, 9.04, 9.02, 0.51, 0.77],
      [14.46, 9.94, 10.07, 1, 1.09],
      [15.16, 9.63, 9.91, 1],
      [16.71, 6.61, 6.88, 0.72],
      [17.37, 0.75, 0.89],
    ],
    32,
    (p, a, j) => {
      p[1] += 0.63 * cos(a) * Math.min(j / 2, 1)
      p[3] *= 1 + 0.053 * sin(5 * a)
    },
  )
  head.loft(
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
  head.loft(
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
  for (const s of sides) head.oval(gold, s * 8.22, 11.27, 1.4, 0.56, 0.84, 0.85, 0, 8)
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
