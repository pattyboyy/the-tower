import { Euler, Quaternion, Vector3 } from 'three'
import { wallPhone } from './wall-phone.js'
import { newspaper, paperDepth } from './lilja.js'
import { cleared, upstairs } from '../air.js'
import { standing } from '../lift.js'
import {
  blend,
  figure,
  box,
  cos,
  ease,
  fold,
  gold,
  grip,
  lerp,
  PI,
  sides,
  sin,
  stripe,
  windowed,
} from './workshop.js'

// Torsten Lilja on the fourth-floor landing, once his minute on 1440 is over
// (10.2). He lives next door to 4B, and the relief has the keys. The man who
// had her kept out is on the wrong side of a door, and it is hers to open.

// The stud is gone. The two collar points and the ends of the untied
// bow fall at different heights. Sew them into the same moving shirt.
function dressFront(body) {
  const ivory = 0xfff5dd
  const press = (x, y, z, light = 1) => [x, y, body.chest(x, y) + z, light]
  const levels = [3.7, 6, 10, 14, 18, 22, 26, 29, 31]
  body.fabric = [0.67, 0, 0.9]
  body.panel(0xf9efd8, levels.map((y) => [
    press(-1.04, y, 0.09, 0.62), press(-0.8, y, 0.21), press(0.78, y, 0.2), press(1, y, 0.11, 0.79),
  ]))
  for (const s of sides) {
    body.fabric = [0.67, 0, 0.9]
    // Narrow pressed pleats taper away above the high trouser waist.
    for (let i = 0; i < 3; i++) {
      const fold = levels.slice(1).map((y) => {
        const w = ease(y, 6, 16)
        const x = s * ((1.83 + i * 1.31) * (0.8 + 0.2 * w) + 0.14 * sin(y * 0.27))
        return [
          press(x - 0.55, y, 0.09, 1 - 0.27 * w),
          press(x - 0.21, y, 0.13 + 0.14 * w, 1 + 0.08 * w),
          press(x + 0.48, y, 0.09, 0.94),
        ]
      })
      body.panel(0xe8dec8, fold)
    }
    // Worn cut edges along the red webbing.
    for (const side of sides) {
      const path = [4.2, 9, 14, 19, 23, 27, 30].map((y) => {
        const x = s * (5.83 + y * 0.058 + side * 0.79)
        return [x, y, body.chest(x, y) + 0.75, y === 30 ? 0.35 : 1]
      })
      body.stroke(0xa9533c, path, 0.097, [0, 0, 1], 0.73, 4, 8)
    }
    body.fabric = [0.38, 0.04, 0.48]
    // A black silk bow tie, with a shaped blade at either end.
    const silk = [
      [2.55, 33.1, 0.62, 1.04, 0.24],
      [1.74, 30.5, 0.74, 0.95, -0.25],
      [1.94, 28.3, 0.59, 0.91, 0.12],
      [2.27, 26.1, 0.76, 1.13, 0.11],
      [2.34, 24.79 + 0.78 * s, 1.02, 1.39, -0.17],
      [2.69, 23.33 + 1.87 * s, 1.29, 1.6, -0.16],
      [2.76, 22.07 + 2.05 * s, 1.26, 1.64, -0.21],
    ]
    body.panel(0x282332, silk.map(([at, y, width, z, twist], i) =>
      [-1, -0.78, 0.25, 0.9, 1].map((u, j) => {
        const x = s * (at + width * u)
        const h = y + u * twist + (i === 6 ? 0.09 * Math.abs(u) : 0)
        return press(x, h, z + u * twist - 0.25 * u * u, [0.59, 1.72, 0.87, 1.18, 0.55][j])
      }),
    ))
    // A deeper shadow inside the open neck and two pressed wings.
    body.fabric = [0.62, 0, 0.82]
    body.panel(0xbc8065, [
      [[0, 34.8, 6], [s * 1.95, 34.6, 5.9]],
      [press(0, 31, 0.47), press(s * 1.28, 31, 0.58)],
      [press(0, 29.3, 0.46), press(s * 0.16, 29.3, 0.45)],
    ])
    const wing = [
      [[1.32, 34.78, 6.25], [4.6, 35.21, 4.84], [6.1, 34.11, 0.63]],
      [[1.5, 33.1, 7.44], [4.21, 33.6, 6.28], [7.06, 33.11, 3.91]],
      [[2.35, 31.58, 8.33], [4.36, 31.25, 7.55], [6.43, 31.93, 5.89]],
      [[3.97, 29.22 + s * 0.36, 9.28], [4.15, 29 + s * 0.36, 9.2], [4.38, 29.37 + s * 0.36, 9.05]],
    ]
    body.panel(0x997b64, wing.map((row) => row.map(([x, y, z]) => [s * (x + 0.2), y - 0.52, z - 0.43])))
    body.panel(ivory, wing.map((row) => row.map(([x, y, z], j) => [s * x, y, z, [0.91, 1.04, 0.74][j]])))
    for (const j of [0, 2]) {
      const edge = wing.map((row) => [s * row[j][0], row[j][1], row[j][2] + 0.06])
      body.stroke(j ? 0xa78b71 : ivory, edge, 0.12, [0, 0, 1], 0.8, 4)
    }
  }
  body.fabric = null
}

// Dress shirt and braces: the jacket went to the menders after the Gala. He
// feels for a key in a pocket he is not wearing. Once his door has been opened
// for him he reads, and only forgets himself now and then.
function manager(scene, person, scale, held = false) {
  const shirt = 0xe6dfcf,
    hair = 0xb9b4aa,
    black = 0x1d1c24
  const rig = figure(scene, person, scale, {
    yaw: held ? 1.18 : -0.42,
    hip: held ? 41 : 53,
    skin: 0xcd9076,
    brow: 0x776252,
    hair,
    shirt,
    pants: black,
    trim: shirt,
    shoe: 0x17151b,
    build: 0.98,
    jaw: 5.36,
    nose: 1.69,
    browSize: 1.04,
    rest: 3,
  })
  const { body, limbs } = rig
  body.loft(
    shirt,
    [
      [0, 10.4, 7.2],
      [3, 10.6, 7.5],
      [5, 10.9, 7.95],
      [11, 10.5, 7.8],
      [22, 13.2, 8.3],
      [28, 14.2, 8.1],
      [31, 11.6, 7],
      [34, 4.7, 5.1],
    ],
    24,
    fold,
  )
  dressFront(body)
  // Evening trousers, cut high for braces.
  body.loft(black, [
    [-7, 11.3, 8.3],
    [-2, 11.7, 8.9],
    [3.4, 11.6, 9],
  ])
  for (const s of sides) {
    body.stroke(
      0x6d2428,
      [
        [s * 6.1, 2.4, body.chest(s * 6.1, 2.4) + 0.5],
        [s * 6.3, 10, body.chest(s * 6.3, 10) + 0.42],
        [s * 6.9, 19, body.chest(s * 6.9, 19) + 0.42],
        [s * 7.4, 26, body.chest(s * 7.4, 26) + 0.5],
        [s * 7.3, 31, body.chest(s * 7.3, 31) + 0.9],
        [s * 7, 33.6, 2.2],
        [s * 6.8, 33.4, -2.6],
        [s * 6.2, 29, -8],
        [s * 3.4, 18, -9],
        [s * 2.4, 3, -8.9],
      ],
      1.05,
      [0, 0, 1],
      0.42,
      8,
    )
    // Brass slides and a stitched return on the red webbing.
    const x = s * 6.64
    const y = 15.8 + s * 0.8
    const z = body.chest(x, y) + 1.05
    box(body, 0x75482c, x, y, z, 2.65, 1.94, 0.37)
    box(body, 0x6d2428, x, y, z + 0.18, 1.98, 1.49, 0.23)
    for (const dy of [-0.81, 0, 0.81]) box(body, gold, x, y + dy, z + 0.33, 2.62, 0.26, 0.28)
    // A stiff collar, open since the stud went missing.
    body.panel(
      0xf4eee0,
      [
        [35.9, 5.5, 1.1, 1],
        [34.4, 5.7, 1.35, 1],
        [32.6, 5.9, 1.7, 0.94],
      ].map(([y, r, open, tone]) =>
        Array.from({ length: 9 }, (_, i) => {
          const a = lerp(open / 5.6, PI, i / 8)
          return [s * r * sin(a), y - 0.5 * (1 - i / 8), r * 1.04 * cos(a) + 0.7, tone]
        }),
      ),
    )
  }
  // The braces split into two leather button tabs over the silk waistband.
  body.fabric = [0.44, 0, 0.75]
  body.loft(0x342e39, [
    [-1.69, 11.76, 9.04, 0, 0.48],
    [-1.32, 11.93, 9.21, 0, 1.32],
    [-0.91, 11.79, 9.16, 0, 0.66],
    [2.88, 11.79, 9.19],
    [3.31, 11.78, 9.26, 0, 1.3],
    [3.57, 11.59, 8.84],
  ], 36)
  const band = (x) => 9.28 * Math.sqrt(1 - (x / 11.8) ** 2)
  for (const s of sides) {
    body.fabric = [0.46, 0, 0.25]
    const rows = [
      [5.5, 0.48, 0.48], [4.3, 0.53, 0.53], [3.25, 0.77, 0.73], [1.67, 1.78, 0.78],
      [0.57, 2.03, 0.96], [-0.32, 2.06, 0.65], [-0.61, 2.03, 0.16],
    ]
    for (const fork of sides) {
      body.panel(0x71392b, rows.map(([y, d, w]) =>
        [-1, -0.66, 0.56, 1].map((u, i) => {
          const x = s * (6.1 + fork * (d + w * u))
          const z = y > 4 ? body.chest(x, y) + 0.98 : band(x) + 0.18
          return [x, y, z - 0.1 * u * u, [y > 4 ? 1 : 0.54, 1.33, 0.95, 0.44][i]]
        }),
      ))
      const x = s * (6.1 + fork * 2.03)
      body.oval(gold, x, 0.72, band(x) + 0.39, 0.64, 0.66, 0.48)
      body.oval(0x54444a, x, 0.72, band(x) + 0.76, 0.37, 0.38, 0.16)
    }
    body.fabric = [0.27, 0.44, 0.11]
    body.panel(gold, [5, 5.29, 5.52].map((y, i) =>
      [-1.14, -0.55, 0, 0.55, 1.14].map((u) => {
        const x = s * (6.1 + u)
        return [x, y, body.chest(x, y) + 1.16, [0.52, 1.18, 0.74][i]]
      }),
    ))
  }
  body.fabric = null
  for (const y of [26, 21, 16, 11]) body.oval(black, 0, y, body.chest(0, y) + 0.42, 0.5, 0.5, 0.3)
  // Gold armbands, to keep his cuffs out of the ink.
  for (const { upper, s } of limbs) {
    upper.loft(0x60222c, [
      [-11.43, 4.29, 4.41, 0, 0.52],
      [-11.21, 4.59, 4.78],
      [-9.24, 4.67, 4.86],
      [-8.99, 4.39, 4.57],
    ], 36)
    // Mirrored expansion links on the same claret webbing as his braces.
    upper.fabric = [0.27, 0.44, 0.11]
    const link = (a, y, h, shade) => [(4.67 + h) * sin(a), y, (4.87 + h) * cos(a), shade]
    for (let i = 0; i < 24; i++) {
      const a = s * 1.05 + (PI * i) / 12
      upper.panel(0xd69d56, [-10.98, -10, -9.48].map((y, row) => {
        const b = a + s * 0.065 * (y + 10)
        const light = [0.31, 0.98, 0.62][row] * (1 + 0.27 * cos(3 * a + 0.7))
        return [link(b - 0.1, y, 0.03, light), link(b - 0.04, y, 0.16, 1.55 * light), link(b + 0.1, y, 0.03, 0.66 * light)]
      }))
    }
    // Curve the slide and its tongue to each outer arm.
    const clasp = (c, w, h, lift) => upper.panel(c, [-h, h].map(dy =>
      [-1, -0.5, 0, 0.5, 1].map(t => link(s * 1.05 + t * w, -10.2 + dy, lift, 1 + 0.3 * dy)),
    ))
    clasp(gold, 0.37, 1.2, 0.24)
    clasp(0x521c26, 0.27, 0.78, 0.31)
    clasp(gold, 0.061, 0.86, 0.39)
    upper.fabric = null
  }
  return rig
}

export function torsten(scene, person, scale) {
  const { root, body, head, part, pose, finish, limbs } = manager(scene, person, scale)
  const paper = part(root, 'The oldest newspaper', -5, 68, 21)
  const flex = newspaper(paper)
  const gripPoints = Array.from({ length: 4 }, () => new Vector3())
  const fingertips = Array.from({ length: 4 }, () => new Vector3())
  const inverse = new Quaternion()
  const flat = new Quaternion().setFromEuler(new Euler(-PI / 2, -1.69, -0.32, 'ZYX'))
  const wrist = new Quaternion()
  function contact(points, surface, hand) {
    inverse.copy(hand.quaternion).invert()
    for (const point of points) {
      point.multiply(surface.scale).applyQuaternion(surface.quaternion).add(surface.position)
      point.sub(hand.position).applyQuaternion(inverse)
    }
  }
  let home = false
  let reciting = false
  let since = 0
  let fromLift = 0, fromDrop = 0, fromLook = 0
  let raised = 0, lowered = 0, aside = 0
  const update = finish((t, g, r) => {
    const u = t % 13.6
    // He reads the report aloud, then drops it to look along the landing.
    // Keep the arm continuous if the reply is dismissed halfway through.
    const elapsed = Math.max(0, t - since)
    const change = ease(elapsed, 0, 0.56)
    const drop = ease(elapsed, 2.14, 2.99)
    raised = lerp(fromLift, reciting ? 1 - drop : 0, change)
    lowered = lerp(fromDrop, reciting ? drop : 0, change)
    aside = lerp(fromLook, reciting ? windowed(elapsed, 2.36, 2.91, 3.39, 4.16) : 0, change)
    const idle = 1 - raised - lowered
    const pat = idle * windowed(u, 7.4, 8.3, 10.2, 11.1)
    const search = pat * sin(6.2 * u)
    const read = home ? 1 - pat - lowered : 0
    paper.visible = home
    const line = sin(0.9 * t)
    r.focus = 1 - 0.5 * read - 0.41 * raised - 0.79 * aside
    body.rotation.set(0.027 + 0.075 * read + 0.049 * pat, 0.03 * line - 0.083 * pat, 0.034 * pat)
    head.rotation.set(0.24 * read + 0.1 * pat, -0.1 * read + (home ? 0.05 : 0.16) * line + 0.12 * pat - 0.27 * aside, 0.03 * pat)
    if (home) {
      const glance = windowed(u, 2.16, 2.82, 3.31, 4.08) * idle
      const shift = 0.6 * pat + lowered
      const lift = raised + 0.42 * glance
      const lag = windowed(u, 7.57, 8.47, 10.37, 11.27) * idle - pat
      const turn = 4 * raised * lowered
      paper.position.set(-5 - 2.1 * shift, 69 + 4.5 * lift - 12.8 * shift + 0.56 * line, 22 + 1.2 * lift - shift)
      paper.rotation.set(-0.32 - 0.54 * shift + 0.12 * lift, 0.05 - 0.14 * line + 0.17 * shift, 0.062 * line - 0.19 * shift)
      flex(
        0.27 + 0.1 * line + 0.17 * shift + 0.24 * turn - 0.38 * lag,
        0.08 + 0.09 * sin(2.6 * t) + 0.25 * shift - 0.21 * turn + 0.24 * lag,
      )
    }
    // With nothing to hold, a thumb goes behind his braces.
    pose(-1, [-7.6, 5.6, 1], home ? grip(paper, -7.22, -4.93, 0.95) : [-7.9, 58 + 0.4 * line, 11.6], [-0.8, -1, -0.4])
    // Turn the palm inward as the elbow lifts, then press against the
    // shirt where the inside pocket would have been.
    const pocket = 18.2 + 1.23 * search
    const palm = grip(body, 5.1, pocket, 10.72)
    const reach = blend([14.5, 47, 5], palm, pat)
    reach[2] += 3.9 * sin(PI * pat)
    pose(1, [8, 5.6, 4], reach, [0.9, -1, -0.5], -0.78 * pat)
    // Align the back of the hand with the moving shirt before placing the pads.
    wrist.multiplyQuaternions(body.quaternion, flat)
    limbs[1].hand.quaternion.slerp(wrist, ease(pat, 0.52, 0.98))
    const press = ease(pat, 0.88, 1)
    if (press) {
      for (const [i, pad] of fingertips.entries()) {
        const x = [1.31, 0.92, 0.69, 1.34][i]
        const y = pocket - 0.24 + i * 1.32
        pad.set(x, y, body.chest(x, y) + 0.44)
      }
      contact(fingertips, body, limbs[1].hand)
    }
    if (home) {
      for (const [i, pad] of gripPoints.entries()) {
        const x = [-4.02, -3.51, -3.64, -4.41][i]
        const y = -6.31 + 1.26 * i
        pad.set(x, y, paperDepth(x, y) + 0.56)
      }
      contact(gripPoints, paper, limbs[0].hand)
    }
    r.face = {
      effort: 0.43 * pat, brow: 0.41 * pat, y: -0.56 * read - 0.37 * pat,
      x: 0.24 * line * read - 0.63 * aside,
      blink: Math.max(windowed(u, 7.65, 7.74, 7.78, 7.93), reciting ? windowed(elapsed, 2.4, 2.52, 2.59, 2.72) : 0),
    }
    r.hands = [
      { curl: 0.57, pinch: 0.35, spread: 0.2, targets: home ? gripPoints : undefined },
      { curl: 0.33 - 0.16 * pat, spread: 0.18 + 0.17 * pat, targets: press ? fingertips : undefined, targetWeight: press },
    ]
  })
  return visible(root, person, (time, dt, player, active, facts, reduced, speech) => {
    home = facts?.collector === 'home'
    const reads = home && active && speech?.beat === 'reads'
    if (reduced || !home) {
      reciting = false
      fromLift = fromDrop = fromLook = raised = lowered = aside = 0
    } else if (reads !== reciting) {
      reciting = reads
      since = time
      fromLift = raised
      fromDrop = lowered
      fromLook = aside
    }
    return update(time, dt, player, active, facts, reduced)
  })
}

// He is only on the landing when his minute is over and she has the keys.
const visible = (root, person, update) => (time, dt, player, active, facts, ...rest) => {
  root.visible = !person.away?.(facts)
  const hail = update(time, dt, player, active, facts, ...rest)
  return root.visible ? hail : undefined
}

const say = (text, to, when) => ({ text, to, when })
const back = say('“One more thing.”', 'hub')
// She stands there with him until he has a key, and comes back to look at him.
const relief = (s) => standing(s.facts, 'hall', 'hall')
const outside = (s) => !!s.facts.signeOutside
const home = (s) => s.facts.collector === 'home'
const signe = (text) => [['Signe Lindholm', text]]
// It was behind his post in the lobby the whole time (the pigeonholes, G).
const point = say('“I found it tonight.” Hold it out to her.', 'door', (s) => relief(s) && s.has('collector-key'))
const search = { text: '“I’ll look now.”', leave: true, when: (s) => !s.has('collector-key') }
const sign = {
  id: 'sign',
  stat: 'morale',
  difficulty: 13,
  miss: 'unsigned',
  voice: 'Arithmetic',
  white: true,
  mods: [
    [+2, 'His sum no longer comes out', (s) => s.knows.liljaSum],
    [+1, 'You caught his cup', (s) => s.facts.minute === 'caught'],
    [+2, 'You have his book by heart', (s) => s.worn('all-correct')],
    [+1, 'He has read what the paper made of it', (s) => s.visited('reads')],
    [-1, 'You handed him the Night Book', (s) => s.visited('lend')],
  ],
}
export const landing = {
  id: 'torsten',
  name: 'Torsten Lilja',
  role: 'Fourth floor',
  title: 'Name, post and business',
  profile: 'Torsten',
  seed: 318,
  model: torsten,
  // He is not left on the landing while she is up on ten.
  away: (facts) => !facts.minute || facts.nightKeys !== 'signe' || upstairs(facts),
  start: 'hello',
  nodes: {
    hello: {
      after: 'hub',
      minutes: 1,
      entry: 'The Collector is on the fourth-floor landing in his shirtsleeves, outside his own front door. He has no key to it.',
      direction: 'A man in shirtsleeves and braces, outside the flat next to yours. He is standing very straight, and it is costing him.',
      line: (s) =>
        outside(s)
          ? '“Vale. There was a woman here with the keys. She has put them down and gone to stand in an alley.”'
          : !relief(s)
          ? '“Vale. There was a woman here with the keys. The lift came, and she has gone to hold the door of it.”'
          : s.met('lilja', 'sent')
            ? '“Vale. You told me to ask for Miss Lindholm, and I have asked for her. She has asked for my name, my post and my business on this landing.”'
            : '“Vale. Kindly tell this person who I am. She wants my name, my post and my business on this landing.”',
      others: (s) => (relief(s) ? signe('“I’ve had the name. It’s not on my sheet.”') : undefined),
      thought: ['Memory', 'Somebody outside a door, giving a name to whoever has the keys. You have stood in this before. You were on the other side of it.'],
      choices: [
        say('“This is Torsten Lilja. He was the Night Manager.”', 'was', relief),
        say('“Mr Lilja, this is the relief.”', 'late', relief),
        say('“She went round to the side door.”', 'alone', outside),
        { text: 'Leave them to it', leave: true, when: relief },
        { text: 'Leave him there', leave: true, when: (s) => !relief(s) },
      ],
    },
    was: {
      after: 'hub',
      line: '“Was,” says Mr Lilja. He tries it for size.',
      others: signe('“That’s the post, then. What’s the business?”'),
      choices: [say('“Go on. Tell her.”', 'hub')],
    },
    late: {
      after: 'hub',
      line: '“The relief.” He looks at the ferry cap, and then at the card in her breast pocket. “You were expected at twenty to midnight, Miss Lindholm.”',
      others: signe('“I was here at twenty to midnight, Mr Lilja. Ask him. He had my card in his hand.”'),
      thought: ['Composure', 'They are both looking at you. Stand as if you had expected it.'],
      choices: [say('“She was here.”', 'hub')],
    },
    alone: {
      after: 'hub',
      line: '“She says that somebody will open it.” He considers this as he would a forecast. “Is that likely?”',
      choices: [say('“Yes.”', 'likely'), say('“I don’t know.”', 'likely')],
    },
    likely: {
      after: 'hub',
      line: '“One used to be able to arrange these things.”',
      thought: ['Instinct', 'He did arrange it. Two short, one long, and nobody at the door.'],
      choices: [back],
    },
    hub: {
      line: (s) =>
        home(s)
          ? '“Page two,” says Mr Lilja, without looking up. “Do carry on, Vale.”'
          : relief(s)
            ? '“I want three things. My door, my papers and my post. I should have thought that was clear.”'
            : '“I can wait,” says Mr Lilja. “I find I am rather good at it.”',
      choices: [
        say('“Where is your key?”', 'key', (s) => relief(s) && !home(s) && !s.visited('key')),
        { ...point, when: (s) => point.when(s) && !home(s) && s.visited('key') },
        say('“What does it say?”', 'reads', (s) => home(s) && !s.visited('reads')),
        say('“He wrote the report, Signe. I only had to copy it.”', 'wrote', (s) => relief(s) && s.knows.lilja && !s.visited('wrote')),
        say('“You want your post back.”', 'post', (s) => !s.visited('post')),
        say('“Your jacket is at the Moth, Mr Lilja. Somebody began mending it, and stopped.”', 'jacket', (s) => s.knows.cupSlip && !s.visited('jacket')),
        say('“Forty-one flats are let, Mr Lilja. Your buyer went under in two years.”', 'sum', (s) => s.knows.carbon && !s.knows.liljaSum),
        {
          text: '“There is a correction. It wants your name under it.”',
          to: 'signed',
          check: sign,
          when: (s) => relief(s) && s.visited('wrote') && !s.visited('signed'),
        },
        say('“She went round to the side door.”', 'alone', (s) => outside(s) && !s.visited('alone')),
        { text: 'Leave the landing', leave: true },
      ],
    },
    key: {
      after: 'hub',
      line: '“In the lobby, behind my post. I left it where a porter would find it.”',
      others: [...signe('“Did you tell the porter?”'), ['Torsten Lilja', '“One assumed that he would look.”']],
      thought: (s) =>
        s.has('collector-key')
          ? ['Instinct', 'It is in your pocket. It took you eleven years, and you were only tidying.']
          : ['Memory', 'Every envelope in that pigeonhole went into it out of your hand. You never once looked to see what was behind them.'],
      choices: [point, say('“Let him wait.”', 'waits'), search, back],
    },
    waits: {
      after: 'hub',
      speaker: 'Signe Lindholm',
      line: (s) =>
        '“No.” She does not raise her voice. “I don’t leave people on the wrong side of a door. Not even this one. ' +
        (s.has('collector-key') ? 'You’ve got it on you, haven’t you.”' : 'Go and get it.”'),
      thought: ['Instinct', 'Eleven years on the other side of yours, and that is what she did with them.'],
      choices: [point, search, back],
    },
    door: {
      after: 'hub',
      facts: { collector: 'home' },
      take: 'collector-key',
      morale: 1,
      minutes: 2,
      entry: 'I gave Signe the Collector’s key, and she opened his door for him. She did not have to think about it.',
      direction: 'She reads the paper tag, and turns it in the lock. The door goes back on a wall of newspaper, with a path through it the width of one man.',
      line: (s) =>
        s.facts.deliveries === 'read-first'
          ? 'The oldest is face up on its stack, where you left it. He stands and looks at it. “I see. I am to start at the bottom.”'
          : s.facts.deliveries === 'struck'
            ? '“Four thousand and seventeen,” says Mr Lilja. He has not counted. “And tomorrow’s?” You tell him there is no tomorrow’s.'
            : '“Somebody has been taking them in,” says Mr Lilja. He says it quite gently. “I ought to have cancelled.”',
      others: signe('“You’ll not so much as light a pipe in there. I’ll be round to look.”'),
      thought: ['Observation', 'He does not go in. He puts one arm round the door frame and draws out the oldest paper there is.'],
      choices: [say('“Read it out.”', 'reads'), { text: 'Leave him to it', leave: true }],
    },
    reads: {
      after: 'hub',
      learns: { headline: true },
      entry: 'The Collector read me the morning after the Gala, aloud, on the landing. He thinks it will want a correction.',
      line: (s) =>
        '“‘<i>Relief no-show ends tower strike.</i> The night porter’s report, seen by this newspaper, records that the relief failed to appear.’” He lowers the paper. ' +
        (relief(s)
          ? 'The relief is standing four feet away with his key in her hand. '
          : 'He looks along the landing to where she was standing. ') +
        '“That will want a correction,” says Mr Lilja.',
      others: (s) =>
        relief(s)
          ? signe(cleared(s) ? '“It’s got one. It could do with another name on it.”' : '“It’s waiting for one that’ll stand up.”')
          : undefined,
      choices: [back],
    },
    wrote: {
      after: 'hub',
      minutes: 1,
      entry: 'I told Signe who wrote the report, with him standing there.',
      line: '“That is so.” He does not lower his voice for it. “‘Relief failed to appear.’ I had it ready before dinner. One does not leave a thing like that to the night.”',
      others: signe('“Before dinner.” She thinks about it. “I was pressing my collar before dinner.”'),
      choices: [say('“And I copied it out, and signed it. That part is mine.”', 'mine'), say('“His words. I was following an order.”', 'order')],
    },
    mine: {
      after: 'hub',
      trust: 1,
      entry: 'The wording was his and the signature was mine. I said so to Signe, in front of him.',
      speaker: 'Signe Lindholm',
      line: '“Yes. It is.” She puts the cap straight. “I wanted to see if you’d say it with him in the room.”',
      choices: [back],
    },
    order: {
      after: 'hub',
      trust: -1,
      lean: 'blotter',
      speaker: 'Signe Lindholm',
      line: '“So he only wrote it, and you only signed it.” She looks from one of you to the other. “It’s a wonder it got done.”',
      thought: ['Composure', 'You have just stood next to him. She moved you there with one sentence.'],
      choices: [back],
    },
    post: {
      after: 'hub',
      line: (s) =>
        s.knows.post
          ? '“I understand that the duties passed to you. One cannot very well have two.” He holds out his hand for the Night Book.'
          : '“I shall take the round myself tonight.” He holds out his hand for the Night Book.',
      thought: (s) =>
        s.worn('return-by-hand') ? ['Duty', 'It is not his. Do not make a scene.'] : ['Duty', 'Give it to him. Go on. You would sleep.'],
      choices: [say('Give him the book.', 'lend'), say('“No. It stays with the round.”', 'no')],
    },
    lend: {
      after: 'no',
      direction: 'He opens it at G without having to look for the page, and catches the pencil as it swings on its string.',
      line: '“‘Side door to remain shut,’” he reads. “Quite right.” He begins to initial it.',
      others: (s) => (relief(s) ? signe('“Mr Vale,” says Signe.') : undefined),
      thought: ['Instinct', 'Take it back. Take it back now.'],
      choices: [say('Take it out of his hands.', 'no')],
    },
    no: {
      after: 'hub',
      lean: 'key',
      entry: 'The Collector asked for the Night Book, and did not get it. He is a tenant now, on four.',
      direction: 'You close it, and keep your hand flat on the cover.',
      line: '“I see. Then I am a tenant.” He looks along the landing, at the lamps, the wallpaper, the shoes put out. “Who does one complain to?”',
      thought: ['Duty', 'You, sir.'],
      choices: [back],
    },
    jacket: {
      after: 'hub',
      direction: 'His hand is on its way to the inside pocket again. This time he watches it go.',
      line: '“I sent it down that night. I said there was no hurry.”',
      thought: ['Observation', 'He has been in his shirtsleeves for eleven years, in a kitchen with no fire in it. He is only now cold.'],
      choices: [back],
    },
    sum: {
      after: 'hub',
      learns: { liljaSum: true },
      direction: 'He does it on his fingers, against his braces.',
      line: '“Forty-one, from six hundred.” It takes him no time at all. “Then it does not come out. It never came out.” He looks more offended than sorry. “I was quoted something quite different.”',
      thought: ['Arithmetic', 'You checked his sum most nights for eleven years. You never once checked the figures.'],
      choices: [back],
    },
    signed: {
      after: 'hub',
      result: 'sign',
      learns: { corroborated: true },
      trust: 1,
      minutes: 2,
      entry: 'Torsten Lilja signed the correction. The man who wrote “Relief failed to appear” has put his name to the opposite.',
      direction: 'He reads it twice, the way he would read an invoice, and holds out his hand for her brass pen.',
      line: '“‘Relief appeared at 23:40.’” <i>T. Lilja</i>, small and upright. After it, from habit, he begins a title, and stops. “I can only sign as a tenant.”',
      others: signe('“A tenant’s a witness.” She blows on the ink. “That’s the man who wrote the first one. Let them say it isn’t corroborated.”'),
      choices: [back],
    },
    unsigned: {
      after: 'hub',
      result: 'sign',
      direction: 'He gets as far as taking the pen.',
      line: '“I do not put my name to a figure I have not checked, Vale. You might have picked that up.”',
      thought: (s) =>
        s.knows.liljaSum
          ? ['Arithmetic', 'He has the sum. He is a tidy man, and it takes them longer.']
          : ['Arithmetic', 'He is still setting thirty-four wages against six hundred leases. Somebody will have to show him how it came out.'],
      choices: [back],
    },
  },
}

// The kitchen is a held instant. Its existing observation still owns the
// conversation, walking destination and outcome. This is only the tableau.
export function spareMinute(scene, scale) {
  const person = {
    name: 'Torsten Lilja',
    seed: 318,
    room: 'minute',
    profile: 'Torsten',
    look: { x: 258, y: 324, h: 0 },
  }
  const { root, body, head, part, pose, fixture, finish } = manager(scene, person, scale, true)
  const minute = scene.userData.breakfastTime ??= { value: 0 }
  const ring = wallPhone(fixture, part)
  const cream = 0xfffcdf,
    cobalt = 0x123578,
    wash = 0x4278af,
    gilt = 0xda9e4c
  // Underglaze on the breakfast set. Taper the brush across the flared
  // wall, repeating the willow and arched bridge around the bowl.
  function willow(mug, centre) {
    const ink = (colour, rows) => {
      mug.panel(colour, rows.map(([y, x, width]) => {
        const r = y < 3.9 ? 3.4 + (y - 1.2) * 1.21 / 2.7 : 4.61 + (y - 3.9) * 0.31 / 2.2
        return [-1, 0, 1].map((side) => {
          const a = centre + (x + side * width) / 4.5
          return [(r + 0.055) * sin(a), y, (r + 0.055) * cos(a)]
        })
      }))
    }
    ink(cobalt, [[1.29, -2.6, 1.21], [1.84, -2.54, 0.58], [3.1, -2.1, 0.31], [4.06, -2.48, 0.15]])
    for (const offset of [-1.37, -0.53, 0.56, 1.42]) {
      const x = -2.35 + offset
      ink(Math.abs(offset) < 1 ? cobalt : wash, [
        [2.4 + 0.32 * offset, x - 0.1, 0.01],
        [3.61, x, 0.34],
        [4.14, x - 0.26 * offset, 0.39],
        [4.51, x - 0.68 * offset, 0.17],
      ])
    }
    for (const sign of [-1, 1]) {
      ink(cobalt, [
        [1.4, 1.44 + sign * 1.66, 0.61],
        [2.31, 1.44 + sign * 1.19, 0.38],
        [2.92, 1.44 + sign * 0.47, 0.59],
        [3.08, 1.44 + sign * 0.31, 0.31],
      ])
      // Raised bridge posts.
      const post = 1.44 + sign * 1.08
      ink(wash, [[2.36, post, 0.18], [3.36, post, 0.21]])
      ink(wash, [[1.31, 1.4 + sign, 0.74], [1.76, 1.32 + sign, 0.02]])
    }
  }
  function china(parent, x, y, z) {
    const mug = part(parent, 'Stoneware', x, y, z)
    mug.loft(
      cream,
      [
        [0, 2.78, 2.78],
        [0.45, 2.84, 2.84],
        [0.78, 2.7, 2.7],
        [1.2, 3.4, 3.4],
        [3.9, 4.61, 4.61],
        [6.1, 4.92, 4.92],
        [6.54, 4.95, 4.95],
      ],
      32,
    )
    for (let i = 0; i < 3; i++) willow(mug, -1.7 + i * 2 * PI / 3)
    stripe(mug, cobalt, 4.8, 4.95, 4.95, 0.85)
    // White reserves in the blue border below the gilt lip.
    for (let i = 0; i < 20; i++) {
      const mark = (x, y) => {
        const a = (i * PI) / 10 + x
        return [4.99 * sin(a), y, 4.99 * cos(a)]
      }
      mug.panel(cream, [[mark(-0.112, 5.22), mark(0, 5.55)], [mark(0, 4.89), mark(0.112, 5.22)]])
    }
    stripe(mug, wash, 5.86, 5, 5, 0.18)
    stripe(mug, gilt, 6.43, 5.02, 5.02, 0.22)
    stripe(mug, cobalt, 0.1, 2.87, 2.87, 0.22)
    const loop = Array.from({ length: 19 }, (_, i) => {
      const theta = (i / 18) * 3.7 - 0.3
      return [0, 3.85 + 1.86 * cos(theta), 4.58 + 2.7 * sin(theta)]
    })
    mug.stroke(cream, loop, 0.52, [1, 0, 0], 1, 10)
    return mug
  }
  const cup = china(root, 3.7, 60, 35.7)
  cup.rotation.set(0.39, 0.42, -0.38)
  const tea = part(root, 'Tea caught in the light', 3.7, 60, 35.7)
  tea.rotation.copy(cup.rotation)
  tea.oval(0x622b0b, 0, 6.62, 0, 4.49, 0.21, 4.49)
  tea.oval(0xfadd8a, 0, 6.79, -2.1, 2.5, 0.074, 0.54)
  const drops = part(root, 'Loose drops', 3.7, 60, 35.7)
  drops.rotation.copy(tea.rotation)
  for (const [x, y, z, r] of [
    [0, 5.4, 5.33, 0.68],
    [-0.25, 3.6, 6, 0.44],
    [0.5, -1.2, 7.8, 0.94],
    [0.1, -2.75, 8.5, 0.39],
  ])
    drops.oval(0xa94d11, x, y, z, r, 0.94 * r, r)
  const table = fixture([328, 221, 1.7], 'An empty saucer')
  const plate = part(table, 'Saucer', 0, 0, 0)
  plate.loft(cream, [
    [0, 3.5, 3.5],
    [0.37, 6, 6],
    [0.96, 7.21, 7.21],
    [1.21, 7.35, 7.35],
  ])
  stripe(plate, cobalt, 1.2, 7.3, 7.3, 0.21)
  const clean = china(table, 0, 7.94, 0)
  clean.rotation.x = PI
  const floor = fixture([547, 368, -0.7], 'Four pieces and a handle')
  const handle = part(floor, 'Broken stoneware', 9.3, 0.59, 2.35)
  handle.stroke(
    cream,
    Array.from({ length: 16 }, (_, i) => [2 * sin(i * 0.24), 0, 2.56 * cos(i * 0.24)]),
    0.58,
    [0, 1, 0],
    1,
    9,
  )
  const foot = part(floor, 'Foot ring', -4.8, 0, 4.4)
  foot.loft(cream, [[0, 3.3, 3.1], [0.63, 3.6, 3.4], [1.28, 2.8, 2.8], [1.8, 2.76, 2.76]], 18)
  stripe(foot, cobalt, 1.27, 2.83, 2.83, 0.35)
  foot.oval(0xe7decd, 0, 1.82, 0, 1.97, 0.05, 1.97)

  // Unequal arcs from the same flared wall. The gold lip and cobalt
  // band continue round the curve, ending at each fractured edge.
  for (const [x, z, angle, span, skew] of [
    [-5.4, -3.6, -0.31, 3.75, -0.7],
    [3.4, -4.8, 1.98, 3.04, 0.97],
    [2.5, 4.1, -0.16, 3.74, 0.6],
  ]) {
    const shard = part(floor, 'Rim fragment', x, 0.18, z)
    shard.rotation.y = angle
    const row = (at, lift = 0) => Array.from({ length: 9 }, (_, i) => {
      const u = (i - 4) / 4
      const w = span * u * (0.67 + at * 0.33) + skew * (1 - at)
      const y = 0.13 * w * w + 0.61 * (1 - at) ** 2 + lift
      return [w, y, 2.68 - (1 - at) * (5.25 + 0.8 * sin(i * 2.3 + angle))]
    })
    shard.panel(cream, [0, 0.37, 0.74, 1].map((t) => row(t)))
    shard.panel(0xd3bc95, [row(0, -0.16), row(0)])
    // Broken brush marks run right to the torn edge of each piece.
    const marks = [0, 0.37, 0.74].map((t) => row(t, 0.035))
    for (const i of [1, 4, 6])
      shard.panel(i === 4 ? cobalt : wash, marks.map((points) => points.slice(i, i + 2)))
    shard.stroke(cobalt, row(0.73, 0.05), 0.49, [0, 1, 0], 0.21, 6, 10)
    shard.stroke(gilt, row(1), 0.21, [0, 1, 0], 1, 6, 9)
  }

  // Tea runs out across the floor while the pieces are still in flight.
  const spill = fixture([547, 368, -0.7], 'Spilled tea')
  const pool = part(spill, 'Window in the tea', 0, 0, 0)
  const spray = part(spill, 'Splash', 0, 0, 0)
  pool.oval(0x391a0c, 0, 0.14, 0, 11, 0.12, 8.7, 0, 28)
  pool.oval(0x62310b, -1, 0.22, 0, 9, 0.11, 7.3, 0, 22)
  pool.oval(0xffefba, -2, 0.33, -3.4, 4.1, 0.05, 0.73)
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4
    const x = cos(angle), z = sin(angle)
    const reach = 11.5 + (i % 4) * 1.65
    const r = 0.48 + (i % 3) * 0.22
    pool.oval(0x692907, x * 9, 0.13, z * 7.6, r * 3.6, 0.09, r * 3, 0, 9)
    pool.oval(0x853804, x * reach, 0.13, z * reach, r, 0.09, r, 0, 7)
    spray.oval(0xda9027, x * reach, 5 + 2 * (i % 5), z * reach, r, 1.72 * r, r, -x * 0.8, 7)
  }
  let stand = 0,
    withdraw = 0
  const hold = finish((t, g, r) => {
    r.focus = 0
    body.position.set(0, 41 + 9.8 * stand, 8 * stand)
    body.rotation.set(0.43 - 0.296 * stand, -0.11, -0.08 + 0.08 * stand)
    head.rotation.set(-0.23 + 0.48 * stand, -0.39 + 0.06 * stand, 0.026)
    pose(-1, [-9, 5.6, 16], [-16, 35.7 + 9.3 * stand, 1.7 + 12 * stand], [-1, -0.72, -0.45], -0.29)
    pose(
      1,
      [9, 5.6, 4],
      [5.1 + 10.1 * withdraw, 47.9 - 5.4 * withdraw + 4 * stand, 33.1 - 15 * withdraw],
      [1, -0.74, -0.17],
      1.29 - 0.96 * withdraw,
    )
    r.hands = [
      { curl: 0.29, spread: 0.24 },
      { curl: 0.26, spread: 0.69 },
    ]
    r.face = { brow: 0.57, effort: 0.19 }
  })
  hold(0, 0, { x: 340, y: 320, h: 0 }, false, {}, true)
  const gaze = head.getObjectByName('Eyelids').userData.gaze
  let held = false,
    elapsed = 0,
    line,
    attention = 0
  const fragments = floor.children.map((piece) => ({
    piece,
    origin: piece.position.clone(),
    angle: piece.rotation.y,
  }))
  const contact = root.position.clone()
  const swept = floor.position.clone()
  const impact = root.localToWorld(cup.position.clone().set(4, 0, 39))
  return (dt, p, speaking, facts, reduced, porter, beat) => {
    const end = facts?.minute
    if (!end) held = true
    if (end && !speaking) held = false
    if (end) elapsed = reduced || !held ? 3 : Math.min(3, elapsed + dt)
    minute.value = end ? elapsed : 0
    ring(minute.value)
    const caught = end === 'caught'
    spill.visible = false
    root.visible = held
    table.visible = !held && caught
    floor.visible = !held && (end === 'broken' || end === 'let')
    if (!held) {
      floor.position.copy(swept)
      for (const { piece, origin, angle } of fragments) {
        piece.position.copy(origin)
        piece.rotation.set(0, angle, 0)
      }
      return
    }
    if (end) {
      const u = elapsed
      const drop = Math.max(0, u - 0.16)
      const take = ease(drop, 0, 0.28)
      const release = ease(u, 0, 0.39)
      withdraw = release
      stand = ease(u, 0.38, 1.46)
      if (u < 1.6 || body.position.y < 50) hold(0, 0, { x: 340, y: 320, h: 0 }, false, {}, true)
      const hit = 0.16 + Math.sqrt(60 / 420)
      if (caught) {
        porter.receiveCup(ease(u, 0, 0.32), contact)
        root.worldToLocal(contact)
        cup.position.set(3.7, 60, 35.7).lerp(contact, take)
        cup.position.y -= 1.4 * sin(PI * take)
        cup.rotation.set(0.39 * (1 - take), 0.42, -0.38 * (1 - take))
      } else {
        // Elias reaches too late on the failed check. He stays still on a deliberate release.
        if (end === 'broken' && !reduced && u < 0.95)
          porter.receiveCup(0.87 * ease(u, 0.07, 0.38) * (1 - ease(u, 0.51, 0.95)), contact)
        cup.position.set(3.7, 60 - 420 * drop * drop, 35.7 + 8 * drop)
        cup.rotation.x = 0.39 + drop * 3.5
        cup.rotation.z = -0.38 - drop * 1.6
      }
      drops.position.y = 60 - 420 * drop * drop
      drops.visible = drop < 0.35
      tea.position.copy(cup.position)
      tea.rotation.copy(cup.rotation)
      cup.visible = tea.visible = caught || u < hit
      if (!caught && u >= hit) {
        floor.visible = true
        floor.position.copy(impact)
        spill.visible = true
        spill.position.copy(impact)
        const splash = Math.min(1, (u - hit) / 0.32)
        const spread = 1 - 0.79 * (1 - splash) ** 3
        pool.scale.set(spread, 1, spread)
        spray.visible = splash > 0 && splash < 1
        const radius = 0.21 + 0.79 * splash
        spray.scale.set(radius, 4 * splash * (1 - splash), radius)
        const scatter = 1 - (1 - Math.min(1, (u - hit) / 0.39)) ** 2
        for (const [i, { piece, origin, angle }] of fragments.entries()) {
          const arc = Math.min(1, (u - hit) / (0.21 + 0.034 * i))
          const rebound = Math.max(0, Math.min(1, (u - hit - 0.21 - 0.034 * i) / 0.134))
          const bounce = (3 + i * 0.62) * 4 * arc * (1 - arc) + 2.44 * rebound * (1 - rebound)
          piece.position.set(origin.x * (0.54 + 1.28 * scatter), origin.y + bounce, origin.z * (0.54 + 1.43 * scatter))
          piece.rotation.y = angle + (i - 2) * scatter
          piece.rotation.x = (i % 2 ? 1 : -1) * 1.35 * 4 * arc * (1 - arc)
        }
      }
    }
    // The rest of the figure is still. Let his eyes alone answer the visitor.
    if (beat !== line) {
      line = beat
      attention = 0
    }
    attention += dt
    const phone = beat === 'owners' && !reduced ? windowed(attention, 0.09, 0.31, 1.16, 1.44) : 0
    const badge =
      beat === 'hello' || beat === 'time' || beat === 'again' || beat === 'slides' || beat === 'yessir' || !beat
    const lift = beat === 'long' && !reduced ? windowed(attention, 0, 0.4, 0.94, 1.42) : 0
    const dx = speaking
      ? -0.07 + 0.47 * phone
      : Math.max(-0.44, Math.min(0.44, (p.x - 330) * 0.005 - (p.y - 320) * 0.005))
    const dy = end ? -0.23 * stand : !speaking ? -0.19 : badge ? -0.12 : 0.18 + 0.16 * lift
    const rate = reduced ? 1 : 1 - Math.exp(-dt * (beat === 'look' ? 2.6 : 13))
    gaze.x += (dx - gaze.x) * rate
    gaze.y += (dy - gaze.y) * rate
  }
}
