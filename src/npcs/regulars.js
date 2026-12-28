import { cinemaPortrait } from './vera.js'
import { ferryCap, rainCollar, carryingHand } from './ines.js'
import { graderCap, whiskers, gradingShirt, gradingSleeve, breakfastShirt } from './granlund.js'
import { workClothes, paintingTools } from './colourist.js'
import * as T from 'three'
import { yoke, ponytail, popcorn, boothKey } from './cinema.js'
import {
  figure,
  blend,
  grip,
  curve,
  ease,
  fold,
  stripe,
  hoop,
  hairline,
  box,
  sides,
  ivory,
  ink,
  gold,
  PI,
  cos,
  sin,
  windowed,
  keys,
  lerp,
  once,
} from './workshop.js'
import { makeShadow } from '../porter.js'
import { repaint, falloff } from './repaint.js'
import { stations } from './rounds.js'
import { gradingApron, apronFold, packingCase, orchardPear, pearStamp } from './orchard.js'

export function kit(scene, person, scale) {
  const skin = 0xf0ae84,
    shirt = 0xe8d7ac,
    hair = 0x983a1d
  const { body, root, head, limbs, pose, part, finish, settleBody } = figure(scene, person, scale, {
    hip: 38,
    yaw: -1.94,
    shirt,
    skin,
    hair,
    shoulder: 12,
    short: true,
    pants: 0x384c55,
    trim: 0x194958,
    shoe: 0x3c2b24,
    jaw: 4.68,
    light: 0xf3fffb,
  })
  body.loft(
    shirt,
    [
      [-2, 11, 8],
      [6, 11.6, 7.83],
      [14, 10.31, 7.54],
      [22, 12.61, 9.2],
      [29, 14, 8.71],
      [33, 5.4, 5.32],
    ],
    22,
    fold,
  )
  const drape = workClothes(body, limbs, head, hair)
  const paint = paintingTools(part, root)
  const turn = new T.Euler()
  const target = new T.Quaternion()
  let listening = 0, answering = 0
  const update = finish((t, g, r) => {
    const cycle = t % 32
    const check = windowed(t % 8, 4.3, 5.15, 6.8, 8)
    const match = windowed(cycle, 21.37, 21.98, 22.39, 23.16)
    const wash = windowed(cycle, 9.61, 10.62, 12.17, 13.42)
    const wipe = windowed(cycle, 22.75, 23.28, 23.56, 24.24)
    const shake = windowed(cycle, 22.28, 22.43, 22.96, 23.31) * sin(13 * (cycle - 22.28))
    r.focus = 1 - 0.88 * Math.max(match, wash, wipe)
    body.rotation.set(
      0.18 - 0.19 * check + 0.13 * match,
      0.12 * sin(t) + 0.18 * wash - 0.17 * match,
      0.054 * check - 0.12 * wipe,
    )
    head.rotation.set(
      0.39 - 0.56 * check - 0.21 * match + 0.19 * wipe,
      0.12 * sin(2 * t) + 0.29 * check - 0.32 * match + 0.29 * shake + 0.47 * wipe,
      -0.18 * check,
    )
    settleBody()
    // Look back between strokes. Let the brush take her attention before
    // the rinse, the comparison at the tiles and the wipe on the apron.
    const busy = Math.max(windowed(cycle, 9.04, 9.57, 13.43, 14.2), windowed(cycle, 20.4, 21.2, 24.5, 25.1))
    const glance = answering * (1 - busy) * (1 - 0.92 * check) * (1 - windowed(t % 8, 2.44, 3.1, 3.43, 4.19))
    const yaw = T.MathUtils.clamp(r.bearing - body.rotation.y, -1.12, 1.12)
    turn.set(-0.23 + 0.048 * sin(3.1 * t), yaw, -0.095 + 0.08 * sin(1.96 * t), 'YXZ')
    head.quaternion.slerp(target.setFromEuler(turn), glance)
    paint(t, r, body, pose, check, wash, match, wipe)
    drape()
    r.face.x = lerp(r.face.x, 0.73 * yaw, glance)
    r.face.y = lerp(r.face.y, 0.48, glance)
    r.face.brow += 0.31 * glance
  })
  return (time, dt, player, active, facts, reduced) => {
    const easeIn = 1 - Math.exp(-T.MathUtils.clamp(dt, 0, 0.15) * 7.2)
    listening = reduced ? 0 : lerp(listening, active ? 1 : 0, easeIn)
    answering = reduced ? 0 : lerp(answering, listening, easeIn)
    return update(time, dt, player, active, facts, reduced)
  }
}

// Vera's glasses reflect a flicker from the projection booth while her
// hand searches for the last kernels at the bottom of the carton.
export function vera(scene, person, scale) {
  const skin = 0xf1c1a4,
    shirt = 0xa13632,
    hair = 0x271827
  const { body, head, root, limbs, settleBody, pose, part, finish } = figure(scene, person, scale, {
    hip: 32,
    yaw: 2.24,
    shirt,
    skin,
    hair,
    build: 0.9,
    shoulder: 11.6,
    pants: 0x352737,
    trim: 0xedae6e,
    jaw: 4.37,
  })
  body.loft(
    shirt,
    [
      [-5, 12.5, 8.8],
      [9, 11.42, 8.04],
      [22, 13, 10.61],
      [28, 14.7, 8.71],
      [32, 8, 7.1],
    ],
    24,
    fold,
  )
  yoke(body)
  const reflect = cinemaPortrait(head, body, hair)
  const follow = ponytail(head, part, hair)
  const tub = part(root, 'Striped carton', -4, 39, 17)
  const corn = part(root, 'Kernel')
  const scatter = popcorn(tub, corn, part)
  const keyMove = boothKey(root, part, body)
  // Seat the palm on the tapered wall. Keep the wrist in the carton's
  // frame through the lift so the fingers stay wrapped around the side.
  const support = new T.Quaternion().setFromEuler(new T.Euler(-1.7, -0.042, 0.447, 'ZXY'))
  return finish((t, g, r) => {
    const start = scene.userData.boothKeyAt
    const elapsed = start == null ? 0 : Math.min(5, t - start)
    const offer = ease(scene.userData.offer ?? 0, 0, 1)
    const reach = windowed(elapsed, 0, 0.5, 4.15, 4.76)
    const busy = Math.max(offer, reach)
    const u = t % 9.6
    const quiet = windowed(t % 28.8, 10.12, 11.36, 14.49, 15.82) * (1 - busy)
    const idleShare =
      Math.max(r.linger, windowed(t % 38.4, 24.87, 25.53, 26.83, 27.94)) * (1 - windowed(u, 0.16, 1.76, 4.59, 5.8))
    const share = lerp(idleShare, 1, offer) * (1 - 0.88 * reach)
    const [x, y, z] = keys(u, [
      [0, 11, 42, 15],
      [2, 1, 57, 18],
      [2.53, 0, 54, 18],
      [3.06, 5, 62, 17],
      [3.96, 2, 72, 11],
      [4.37, 2, 72, 11],
      [5.52, 11, 42, 15],
    ])
    // A sudden cut on screen, then a delayed laugh.
    const jump = windowed(t % 38.4, 6.14, 6.36, 6.49, 7.24) * (1 - busy)
    const laugh = windowed(t % 38.4, 6.61, 7.03, 7.87, 8.73) * (1 - busy)
    body.rotation.x = -0.04 - 0.14 * jump + 0.052 * laugh * sin(t * 13)
    head.rotation.set(-0.14 - 0.14 * jump + 0.21 * windowed(u, 1, 2, 2.64, 3.56), 0.16 * sin(0.62 * t), 0.07)
    const catchUp = windowed(t % 38.4, 6.24, 6.47, 6.64, 7.34) * (1 - busy)
    tub.position.set(
      -4 + 4 * share - 0.61 * jump,
      39 + 15 * share + 2.14 * catchUp + 0.43 * laugh * sin(t * 13 - 0.74),
      17 + 13 * share + 1.2 * jump,
    )
    scatter(t, 1 - busy)
    tub.rotation.set(0.09 * jump - 0.06 * catchUp, -0.12 * share, 0.066 * catchUp)
    const bow = windowed(elapsed, 0.62, 1.29, 1.51, 2.12)
    const look = windowed(elapsed, 1.63, 2.46, 3.79, 4.46)
    r.focus *= 1 - busy
    body.rotation.x += 0.145 * bow
    body.rotation.z -= 0.11 * look
    head.rotation.x += 0.44 * bow + 0.32 * look
    head.rotation.y += 1.03 * look
    settleBody()
    reflect(t)
    follow(body, t, jump, laugh)
    const transfer = keyMove(t, elapsed)
    // Carry the kernel between the index and thumb. Near the mouth the
    // target follows the turning head, including when a visitor approaches.
    const pickup = windowed(u, 1.65, 2.46, 4.17, 5.32) * (1 - quiet) * (1 - busy)
    const near = windowed(u, 3.01, 3.96, 4.17, 5.31) * (1 - quiet)
    const lip = grip(body, ...grip(head, 0.15, 1.16, 8.44))
    const target = blend([x, y, z], lip, near)
    const upright = new T.Quaternion().setFromEuler(new T.Euler(-PI, -1.41, -0.1, 'YXZ'))
    const dip = windowed(u, 1.67, 2.35, 2.66, 3.21)
    const grasp = new T.Quaternion().setFromEuler(
      new T.Euler(-1.62 + 0.84 * dip - 1.16 * near, -1.08 * near, 0.3, 'YXZ'),
    )
    const offset = new T.Vector3(-2.25, -4.54, 1.65).applyQuaternion(grasp)
    const pinchAt = target.map((n, i) => n - offset.getComponent(i))
    const hush = new T.Vector3(0.05, -4.16, 1.76).applyQuaternion(upright)
    const finger = lip.map((n, i) => n - hush.getComponent(i))
    const palm = blend(blend([x, y, z], pinchAt, pickup), finger, quiet)
    // Clear the rolled lip on the way in and out. Lower only the
    // fingertips into the corn during the pinch.
    const approach = windowed(u, 0.25, 0.77, 1.02, 1.63)
    const withdraw = windowed(u, 4.64, 5.07, 5.17, 5.58)
    palm[0] += 3.27 * approach + 2.31 * withdraw + 18 * quiet * (1 - quiet)
    palm[1] += (1 - quiet) * (8.14 * windowed(u, 0.36, 0.96, 1.07, 1.86) + 1.98 * withdraw)
    corn.visible = u > 2.53 && u < 4.06 && !quiet && reach < 0.04 && offer < 0.08
    const offerPalm = blend(palm, [12.5, 48, 15], busy)
    const carry = blend(offerPalm, transfer.palm, transfer.grasp)
    carry[0] += 54 * transfer.grasp * (1 - transfer.grasp)
    pose(1, [7, 5.6, 25], carry, [0.75 + 0.25 * transfer.grasp, -1, -0.64])
    const hand = limbs[1].hand
    // Rest across the lap, then lift from the wrist as the elbow folds.
    hand.rotation.set(-1.38 + 0.054 * sin(t * 1.6), 0.18, -0.76, 'YXZ')
    hand.quaternion.slerp(grasp, pickup).slerp(upright, quiet)
    hand.quaternion.slerp(transfer.wrist, transfer.grasp)
    corn.position.set(-2.25, -4.54, 1.65).applyQuaternion(hand.quaternion).add(hand.position)
    pose(-1, [-4, 5.6, 29], grip(tub, -8.34, 6.1, 1.32))
    limbs[0].hand.quaternion.copy(tub.quaternion).multiply(support)
    const bite = windowed(u, 3.73, 4.03, 4.14, 4.47) * (1 - quiet) * (1 - busy)
    const chew = windowed(u, 4.21, 4.47, 5.27, 6.06) * (1 - quiet) * (1 - busy)
    r.face = {
      smile: 0.65 * share + 0.84 * laugh,
      brow: 0.56 * quiet + 0.9 * jump,
      effort: 0.36 * quiet,
      puff: 0.59 * quiet + 0.32 * chew,
      jaw: 0.53 * laugh + 0.84 * bite + chew * (0.35 + 0.34 * sin(13 * u)),
      y: -0.82 * windowed(u, 1.24, 1.84, 2.53, 3.12) * (1 - quiet),
    }
    r.hands = [
      { curl: 0.92, spread: 0.196, pinch: 0.445 },
      {
        curl: 0.26,
        point: quiet,
        pinch: Math.max(transfer.grasp, windowed(u, 2.25, 2.54, 4.03, 4.39) * (1 - quiet) * (1 - busy)),
      },
    ]
  })
}

// Bengt Granlund, at his bench and, later on, at somebody's table.
export function granlund(scene, person, scale, o) {
  const { shirt, hair } = o
  const made = figure(scene, person, scale, {
    skin: 0xdaa283,
    pants: 0x393831,
    trim: o.washed ? 0xb1ad91 : ivory,
    shoe: 0x452820,
    build: 1.18,
    shoulder: 15,
    jaw: 6.53,
    browSize: 0.93,
    nape: { burn: 3.94, spread: 2.04 },
    cheek: 7.51,
    nose: 1.52,
    ...o,
  })
  const { body, limbs, head } = made
  body.loft(
    shirt,
    [
      [-6, 14.66, 10.54],
      [7, 16, 13, 2],
      [16, 16.08, 12.96, 2],
      [23, 16.2, 11, 1],
      [29, 17, 9.8],
      [34, 6, 6],
    ],
    24,
    fold,
  )
  if (o.washed) breakfastShirt(body)
  else gradingShirt(body)
  if (o.short) {
    for (const { upper } of limbs) stripe(upper, 0xb49759, -12.54, 5.46, 4.94, 0.34)
  }
  whiskers(head, hair, o.washed)
  // Wet, and with a comb through it.
  if (o.washed) hairline(head, hair, 7, 1, 1.129)
  return made
}
export { graderCap }

// The empty floor of the lift, once there is no pear going up.
const liftLight = falloff([1130, 120], [2430, 90], [[-1.168, -0.444, 0.889, 0.109, 0.286, -0.347], [-1.464, -0.513, 1.027, 0.133, 0.284, -0.405], [-2.213, -0.635, 1.265, 0.159, 0.282, -0.502]])
const emptyLift = (scene) => {
  const print = [6144, 3072]
  // Turn back inside the strip of clean stone left of the saucer.
  // Stagger the grain across the joins while keeping the old falloff.
  const stone = (x, y) => {
    const u = 1013 + Math.abs(((x - 897) % 76) - 38)
    const v = 2423 + 0.94 * (y - 2382) + 0.08 * (x - 1130) + 3 * Math.sin(x * 0.056 + y * 0.073)
    return [u, v]
  }
  const covers = [
    repaint(scene, 'Lift floor', print, 0.425, [
      [1058, 1209, 2379.5, 2479, stone],
    ], { feather: 14, steps: 12, endSlope: 0, light: liftLight }),
    repaint(scene, 'Skirting', print, 0.425, [
      [1096, 1167, 2316, 2382.5, -77],
    ], { feather: 11 }),
  ]
  return (amount) => covers.forEach((cover) => cover(amount))
}

export function basil(scene, person, scale) {
  const made = granlund(scene, person, scale, {
    yaw: 0.84, shirt: 0x4e683f, trim: 0x283d2b, hair: 0x48271c,
    short: true, sleeveCap: gradingSleeve,
  })
  const { root, body, head, part, fixture, pose, settleBody, finish } = made
  graderCap(head)
  // The apron comes off, so it is a thing of its own: the one he has on, and the
  // same one in his hands, hinged where he folds it.
  const worn = part(body, 'Apron')
  gradingApron(worn)
  const apron = part(root, 'Folded apron')
  const leaves = sides.map((s) => {
    const half = part(apron, 'Apron half'),
      skirt = part(half, 'Apron skirt', 0, -13, 0)
    const drape = apronFold(half, s, false)
    const hem = apronFold(skirt, s, true)
    return { s, half, skirt, drape, hem }
  })
  // A pear crate beside him, for putting things on.
  const near = [-4, 31]
  const turn = 0.84
  const crate = fixture(
    [
      person.look.x + scale * (near[0] * cos(turn) + near[1] * sin(turn)),
      person.look.y + 0.425 * scale * (near[1] * cos(turn) - near[0] * sin(turn)),
      turn,
    ],
    'Pear crate',
  )
  const slats = part(crate, 'Crate slats')
  packingCase(slats)
  // Stencilled on the end that faces the lamps.
  pearStamp(slats, -4, 10.4, 10.57, 0x33261a)
  for (const [x, w] of [
    [2.6, 7],
    [2, 5.8],
  ])
    box(slats, 0x33261a, x, w > 6 ? 11.6 : 9, 10.57, w, 0.9, 0.08)
  const [pad, cast] = makeShadow(crate)
  pad.position.set(0, 1.1, 0)
  pad.scale.set(1.12, 0.79, 1)
  cast.position.set(-4, 1, 8)
  cast.scale.set(0.86, 0.72, 1)
  cast.material.opacity = 0.48
  const contact = (x, width) => {
    const shade = pad.clone()
    shade.material = pad.material.clone()
    shade.position.set(x, 22.06, 0.25)
    shade.scale.set(width, 0.34, 1)
    crate.add(shade)
    return (weight) => {
      shade.visible = weight > 0
      shade.material.opacity = 0.78 * weight
    }
  }
  const underSack = contact(-7.4, 0.35)
  const underSaucer = contact(8.6, 0.29)
  // Something set down on it stays there when he goes.
  const onCrate = (m, x, y, z) => {
    if (m.parent !== crate) crate.add(m)
    m.position.set(x, y, z)
    m.rotation.set(0, 0, 0)
  }
  const inHand = (m) => m.parent !== root && root.add(m)
  const fromCrate = (x, y, z) => [x + near[0], y, z + near[1]]
  const saucer = part(root, 'Saucer')
  saucer.loft(
    0xe9e2d0,
    [
      [-0.9, 2.6, 2.6, 0, 0.7],
      [-0.5, 3.4, 3.4, 0, 0.86],
      [0.5, 6.6, 6.6],
      [0.8, 6.9, 6.9],
      [0.6, 6.4, 6.4, 0, 0.92],
      [-0.1, 3.2, 3.2, 0, 0.86],
      [-0.15, 0.2, 0.2, 0, 0.86],
    ],
    30,
  )
  const plaster = part(saucer, 'Sticking plaster', 0, 0.9, 3.6)
  plaster.rotation.x = 0.3
  box(plaster, 0xe3c39a, 0, 0, 0, 9.6, 0.24, 2.9)
  const lettering = part(plaster, 'Pencilled name')
  for (let i = 0; i < 11; i++)
    if (i !== 3 && i !== 5) box(lettering, 0x3c3530, -4.1 + 0.82 * i, 0.16, 0.2 * sin(5 * i), 0.44, 0.1, 1.2 + 0.3 * cos(3 * i))
  // Behind his ear. On a good night there is a stalk there as well.
  const pencil = (m) => {
    m.stroke(
      0xe49926,
      [
        [0, 0, -4.4],
        [0, 0, 3.6],
      ],
      0.42,
    )
    m.stroke(
      0xe6c793,
      [
        [0, 0, 3.6],
        [0, 0, 4.5, 0.29],
      ],
      0.4,
    )
    m.stroke(0x302622, [[0, 0, 4.39], [0, 0, 4.8, 0.22]], 0.14)
  }
  const behind = part(head, 'Pencil behind his ear', 8.05, 7.47, 0.4)
  behind.rotation.set(-0.28, -0.18, 0)
  pencil(behind)
  const writing = part(root, 'Pencil')
  pencil(writing)
  const lead = new T.Vector3(-0.44, -0.83, -0.34).normalize()
  const heldPencil = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), lead)
  const unitScale = new T.Vector3(1, 1, 1)
  const stalk = part(head, 'Stalk behind his ear', 9, 7.9, 0.8)
  stalk.stroke(
    0x613720,
    [
      [0, -0.4, -2.6],
      [0.3, 0.2, 0],
      [0.1, 1.1, 2.7],
    ],
    0.42,
  )
  const pear = part(root, 'One bruised pear')
  const bites = orchardPear(pear, part)
  const sack = part(root, 'Kraft sack', -12, 53, 16)
  // A square-bottomed paper bag: flat faces with creased side gussets,
  // a pinked rim turned in on a dark mouth, and the day's pears on top.
  const paper = (v, a, r) => {
    const square = (k) => Math.max(1e-3, Math.abs(k)) ** -0.55
    v[0] *= square(sin(a)) * (1 - 0.1 * Math.exp(-((cos(a) / 0.3) ** 2)) * ease(v[1], -8, 9))
    v[2] *= square(cos(a))
    v[3] *= 0.95 + 0.12 * cos(4 * a + 0.9 * r) + 0.13 * sin(9 * a + 0.46 * r) - 0.26 * cos(2 * a) ** 18
    if (r > 3 && r < 6) v[1] += 0.3 * cos(12 * a)
  }
  sack.loft(
    0xc79553,
    [
      [-8, 5.3, 4.3, 0, 0.72],
      [-7.5, 5.8, 4.8, 0, 0.86],
      [-1, 6.2, 5.1],
      [5, 6.7, 5.5],
      [9, 6.6, 5.4, 0, 1.06],
      [9.1, 6.2, 5, 0, 0.6],
      [7.4, 6, 4.8, 0, 0.3],
    ],
    32,
    paper,
  )
  for (const [x, y, z, lean, c] of [
    [-3.35, 8.6, 1.5, 0.4, 0xd89834],
    [3.35, 8.9, -0.7, -0.21, 0xc8962c],
    [-1, 8.5, -2.4, 0.14, 0x9c9a36],
    [0.6, 9.6, 2.4, -0.1, 0xe7c754],
  ]) {
    sack.loft(c, [
      [-2.5, 1, 1, z, 0.44], [-1.5, 2.31, 2.31, z, 0.58], [0, 2.36, 2.36, z, 0.8],
      [1.6, 1.46, 1.46, z, 1.1], [2.5, 1.08, 1.08, z], [2.9, 0.31, 0.31, z],
    ], 12, (v) => {
      const [dx, dy] = v
      v[0] = x + dx * cos(lean) - dy * sin(lean)
      v[1] = y + dy * cos(lean) + dx * sin(lean)
    })
    sack.stroke(
      0x613720,
      [
        [x - 2.6 * sin(lean), y + 2.6 * cos(lean), z],
        [x - 4.5 * sin(lean), y + 3.54 * cos(lean), z + 0.3],
      ],
      0.3,
    )
  }
  // The grocer's stamp: a pear and a leaf printed on the front.
  pearStamp(sack, 0, -1, 5.33, 0x693c21, 0x55692e)
  // Out by the green doors. He stops in front of them first.
  const route = stations(
    root,
    0.42,
    [
      [person.look.x, person.look.y, turn, 0.2],
      [324, 312, -2.6, 0.5],
      [309, 299, -2.6, 0],
    ],
    [0, 1, 2],
  )
  const rest = route(0).bob
  const bare = emptyLift(scene)
  const eats = once(),
    writes = once(),
    goes = once()
  let since = {},
    busy = false,
    left = null,
    first = true
  const update = finish((t, g, r) => {
    const { eating: E, naming: W, going: G, leaving: L } = since
    const step = route(Math.max(0, L ?? 0))
    root.visible = !(step.station === 2 && step.away >= 0 && L > 1)
    const cycle = Math.floor(t / 8.6)
    const u = t % 8.6
    const load = windowed(u, 1.65, 2.19, 2.21, 2.51)
    const toss = Math.max(0, Math.min(1, (u - 2.51) / 0.75))
    const arc = 4 * toss * (1 - toss)
    const inspect = cycle % 3 ? 0 : windowed(u, 3.95, 5.06, 6.29, 7.35)
    const catchDip = cycle % 3 ? 0 : windowed(u, 3.16, 3.53, 3.59, 4.15)
    const aim = cycle % 3 ? 0 : windowed(u, 2.24, 2.87, 3, 3.43)
    const speed = (4 * 23) / 0.75
    let y = 63 - 6 * load + 17 * inspect
    if (u >= 2.21 && u < 2.51) y = curve(u - 2.21, 0.3, 57, 72, 0, speed)
    else if (u >= 2.51 && u < 3.26) y = 72 + 23 * arc
    else if (u >= 3.26 && u < 3.54) y = curve(u - 3.26, 0.28, 72, 59, -speed, 0)
    else if (u >= 3.54) y -= 4 * (1 - ease(u, 3.54, 3.92))
    let palm = u >= 2.51 && u < 3.26 ? 72 + 23 * arc - 26 * arc ** 2 : y
    const pack = cycle % 3 === 1 ? windowed(u, 0.82, 2.29, 4.2, 5.61) : 0
    const present = cycle % 3 === 2 ? windowed(u, 0.68, 2.26, 3.83, 5.11) : 0
    if (cycle % 3) {
      y = 63 + 16 * present + 16 * sin(PI * pack) + 3 * pack + 17 * inspect
      palm = y
    }
    // Three things he does once, over the top of the usual: he eats a good
    // one, he writes her name down, and he takes his apron off.
    const e = E ?? 99,
      w = W ?? 99,
      o = G ?? -1
    const eating = windowed(e, 0, 0.7, 7.9, 8.6)
    const down = Math.max(windowed(w, 0.9, 1.9, 11.7, 12.6), ease(o, 0.9, 1.9))
    const stowed = Math.max(windowed(w, 0, 0.6, 12.5, 13.1), ease(o, 0, 0.6))
    const dropped = Math.max(windowed(w, 0.55, 0.85, 12.2, 12.5), ease(o, 0.55, 0.85))
    const bend =
      windowed(w, 0.9, 1.75, 1.95, 2.4) +
      1.65 * windowed(w, 2, 2.85, 2.95, 3.8) +
      1.65 * windowed(w, 9.7, 10.7, 11, 11.5) +
      windowed(w, 11.35, 11.75, 11.85, 12.5) +
      windowed(o, 0.9, 1.75, 1.95, 2.7) +
      windowed(o, 5.8, 6.6, 6.9, 7.6)
    const loose = Math.max(eating, windowed(w, 0, 0.6, 12.6, 13.2), ease(o, 0, 0.6))
    const own = 1 - loose
    r.focus = (cycle % 3 ? 1 : 1 - aim) * own + 0.5 * windowed(w, 8.4, 8.9, 9.4, 9.9)
    const sway = 0.9 * sin(0.63 * t) * (1 - ease(L ?? 0, 0, 0.3))
    body.position.set(
      1.45 * catchDip * own + step.shift + sway,
      52 - (2 * load + 2.48 * catchDip) * own - 5.4 * bend + step.bob - rest,
      1.5 * bend,
    )
    body.rotation.set(
      0.052 + 0.074 * catchDip * own + 0.52 * bend,
      (0.12 - 0.18 * inspect) * own + 0.12 * windowed(w, 8.2, 9, 9.7, 10.2),
      -0.067 * aim * own,
    )
    // Where he is looking, while his hands are at something.
    const lamp = windowed(e, 6.2, 6.7, 7.3, 7.8)
    const hands = windowed(o, 7.7, 8.4, 10, 10.8)
    const gaze = [
      0.3 - 0.75 * lamp + 0.26 * windowed(w, 4.4, 5, 8.2, 8.8) - 0.24 * bend + 0.24 * hands - 0.25 * ease(L ?? 0, 0, 1),
      0.28 * lamp - 0.16 * windowed(w, 4.4, 5, 8.2, 8.8) + 0.2 * windowed(e, 0, 0.7, 5.6, 6.2),
      -0.12 * lamp - 0.14 * windowed(w, 8.4, 9, 9.6, 10.1),
    ]
    head.rotation.set(
      ...blend(
        [
          0.31 - 0.56 * aim + 0.53 * pack - 0.12 * inspect + 0.08 * catchDip,
          0.49 - 0.37 * inspect - 0.89 * pack + 0.25 * g,
          -0.18 * inspect,
        ],
        gaze,
        loose,
      ),
    )
    settleBody()
    const onHead = (x, y, z) =>
      new T.Vector3(x, y, z)
        .applyEuler(head.rotation)
        .add(head.position)
        .applyEuler(body.rotation)
        .add(body.position)
        .toArray()
    // The sack, in the crook of his arm or down on the crate.
    const set = fromCrate(-7, 30, 0)
    if (o >= 1.95) onCrate(sack, -7, 30, 0)
    else {
      inHand(sack)
      sack.position.set(...blend([-12 + 5 * pack * own, 53 + 5 * pack * own, 22], set, down))
      sack.rotation.set(0, 0, (0.067 * sin(t * 1.7) - 0.093 * catchDip * own) * (1 - down))
    }
    const mouth = down > 0.99 ? [set[0], set[1] + 15, set[2]] : grip(sack, 0, 15, 0)
    // The pear.
    let at = [
      19 - 12 * inspect - 26 * pack - 11 * present,
      y,
      18 + 4 * inspect + 14 * present + 4 * pack + 6 * sin(PI * pack),
    ]
    let reach = [at[0], palm - 4, at[2]]
    const lip = onHead(1, -0.6, 13)
    const held = keys(e, [
      [0, 9, 63, 21],
      [1.5, 9, 64, 21],
      [2.15, ...lip],
      [2.4, ...lip],
      [3.1, 10, 65, 20],
      [4.7, 10, 64, 20],
      [5.3, ...lip],
      [5.55, ...lip],
      [6.4, 14, 88, 17],
      [7.2, 14, 89, 17],
      [7.75, ...mouth],
      [8, mouth[0], mouth[1] - 8, mouth[2]],
      [8.3, ...mouth],
      [8.6, 12, 63, 20],
    ])
    at = blend(at, held, eating)
    reach = blend(reach, [held[0], held[1] - 4, held[2]], eating)
    at = blend(at, mouth, stowed)
    reach = blend(reach, [mouth[0] + 1, mouth[1] - 1, mouth[2]], stowed)
    pear.position.set(at[0], at[1] - 10 * dropped, at[2])
    pear.visible = dropped < 0.98 && root.visible
    pear.rotation.y = (1.42 * inspect + 0.48 * present) * own
    // Match angular velocity into and out of flight. A settled pear has no
    // residual full turn to unwind when he switches to another action.
    const spin = (2 * PI) / 0.75
    const turnInHand = curve(u - 2.21, 0.3, 0, 0, 0, spin) + curve(u - 3.26, 0.28, 0, 0, spin, 0)
    pear.rotation.z = ((cycle % 3 === 0 ? turnInHand : 0.51 * present) + 0.54 * inspect) * own
    if (cycle % 3 === 0 && toss > 0 && toss < 1) {
      // A conversation can start mid-flight. Commit to a whole turn if
      // the fruit was free at release, even as the arm changes targets.
      const elapsed = u - 2.51
      const freeAtRelease = (start, duration) => start < elapsed || start > elapsed + duration
      if (freeAtRelease(e, 8.25) && freeAtRelease(w, 12.9) && o < elapsed)
        pear.rotation.z += 2 * PI * toss
    }
    bites[0](e > 2.3 && e < 7.98)
    bites[1](e > 5.45 && e < 7.98)
    stalk.visible = E !== null && e > 7.98
    // The saucer comes out from behind the crate, and ends up on top of it.
    const shown = fromCrate(9, 23, 0)
    saucer.visible = W !== null && w > 2.88
    if (w >= 11 || o >= 0) onCrate(saucer, 9, 23, 0)
    else {
      inHand(saucer)
      saucer.position.set(
        ...keys(w, [
          [2.88, 7, 13, 20],
          [3.9, 0, 62, 22],
          [8.4, 0, 62, 22],
          [9, -3, 72, 31],
          [9.6, -3, 72, 31],
          [10.75, ...shown],
        ]),
      )
      saucer.rotation.x = 0.55 * windowed(w, 3.1, 3.9, 9.7, 10.6)
    }
    underSack(ease(down, 0.77, 1))
    underSaucer(saucer.visible ? ease(w, 10.47, 10.75) : 0)
    lettering.visible = w > 5.1
    lettering.scale.x = Math.max(0.02, Math.min(1, (w - 5.1) / 3.1))
    lettering.position.x = -4.4 * (1 - lettering.scale.x)
    const penned = w > 4.45 && w < 9.55
    behind.visible = !penned
    writing.visible = penned
    // The apron. Undone at the back, folded in four, and put on the pears.
    const off = o >= 3.4
    worn.visible = !off
    apron.visible = off
    const [once2, twice, laid] = [ease(o, 4.2, 4.95), ease(o, 5, 5.7), ease(o, 5.8, 6.7)]
    const crown = 43.42
    if (o >= 6.95) onCrate(apron, -1, crown, -6.5)
    else {
      inHand(apron)
      apron.position.set(...blend(blend([0, 60, 15.4], [0, 68, 23], ease(o, 3.4, 4.1)), fromCrate(-1, crown, -6.5), laid))
      apron.rotation.set(0, 0, 0)
    }
    apron.rotation.x = -0.5 * PI * laid
    for (const { s, half, skirt, drape, hem } of leaves) {
      drape(ease(o, 6.52, 7.04))
      hem(ease(o, 6.52, 7.04))
      skirt.rotation.x = -PI * once2
      skirt.position.z = 0.57 * once2
      if (s > 0) half.rotation.y = -PI * twice
      if (s > 0) half.position.z = 1.72 * twice
    }
    const sheet = o >= 6.95 ? null : (x, y2) => grip(apron, x, y2, 0.4)
    const corner = 12 * cos(PI * twice)
    // Left hand: the sack, then the saucer, then the strings and the apron.
    const swing = 7 * step.sweep
    const idle = (s) => [s * 16.4 + step.shift * 0.5, 44 + step.bob - rest, 4 + s * swing]
    const wring = windowed(o, 7.7, 8.4, 9.9, 10.7) + windowed(o, 12.2, 12.9, 15, 15.8)
    const together = (s) => [s * 2.6, 57 + 1.4 * sin(3.1 * t + s), 18]
    const back = (s) => [s * 6, 49, -13.5]
    const untying = windowed(o, 1.95, 2.7, 3, 3.6)
    const holding = windowed(o, 3.05, 3.65, 6.8, 7.5)
    const letGo = Math.max(windowed(w, 1.9, 2.5, 11.2, 11.7), ease(o, 1.95, 2.5))
    const grasp = [-7.65, -2.8 + 9.8 * down, 0.6]
    let lh = sack.parent === crate ? set.map((v, i) => v + grasp[i]) : grip(sack, ...grasp)
    lh = blend(lh, idle(-1), letGo)
    const plate = w < 11 ? grip(saucer, -6.6, 0, 0) : [shown[0] - 6.6, shown[1], shown[2]]
    lh = blend(lh, w < 2.9 ? [0.4, 13, 20] : plate, windowed(w, 2.1, 2.85, 10.8, 11.3))
    lh = blend(lh, back(-1), untying)
    if (sheet) lh = blend(lh, sheet(-11, -1), holding)
    else if (holding > 0) lh = blend(lh, fromCrate(-12, crown + 0.4, -5.5), holding)
    lh = blend(lh, together(-1), wring)
    // Right hand: the pear, the pencil, and the other corner.
    let rh = blend(reach, idle(1), Math.max(windowed(w, 0.85, 1.6, 11.6, 12.3), ease(o, 0.85, 1.6)))
    const ear = onHead(10.4, 6.4, 4)
    rh = blend(rh, ear, windowed(w, 3.6, 4.35, 4.5, 5.05))
    if (penned) {
      // The point traces the strip of plaster in saucer space. The pinch
      // sits part way up the shaft, with the thumb clear of the lettering.
      const u2 = Math.max(0, Math.min(1, (w - 5.1) / 3.1))
      const point = grip(saucer, ...grip(plaster, -4.4 + 8.5 * u2, 0.22, 0.51 * sin(26 * w)))
      const nib = new T.Vector3(...point).addScaledVector(lead, -3.2).toArray()
      rh = blend(rh, nib, windowed(w, 4.5, 5.05, 8.2, 8.7))
    }
    rh = blend(rh, ear, windowed(w, 8.8, 9.45, 9.6, 10.2))
    rh = blend(rh, back(1), untying)
    if (sheet) rh = blend(rh, sheet(lerp(corner - Math.sign(corner), -1, ease(o, 5.45, 5.8)), lerp(-1, -7, ease(o, 5.45, 5.8))), holding)
    else if (holding > 0) rh = blend(rh, fromCrate(-2, crown + 0.4, 0.5), holding)
    rh = blend(rh, together(1), wring)
    if (penned) {
      // Match both ends of the pencil when the pencil leaves or returns to his ear.
      const lifted = windowed(w, 4.45, 4.95, 9.05, 9.55)
      const parked = behind.position.clone().multiply(head.scale)
      writing.position.set(...onHead(...parked.toArray()))
      writing.position.lerp(new T.Vector3(...rh).addScaledVector(lead, -1.6), lifted)
      writing.quaternion.copy(body.quaternion).multiply(head.quaternion).multiply(behind.quaternion)
      writing.quaternion.slerp(heldPencil, lifted)
      writing.scale.copy(head.scale).lerp(unitScale, lifted)
    }
    const elbow = (s) => blend([s * 0.75, -1, -0.64], [s * 1.2, -0.1, -0.9], untying)
    pose(-1, step.foot(-1), lh, elbow(-1))
    const raised = windowed(w, 3.5, 4.2, 4.6, 5.1) + windowed(w, 8.7, 9.3, 9.7, 10.3)
    pose(1, step.foot(1), rh, blend(elbow(1), [1.3, -0.7, 0.25], raised))
    const release = (cycle % 3 ? 0 : windowed(u, 2.42, 2.58, 3.23, 3.39)) * own
    const chew = windowed(e, 2.6, 2.9, 4.3, 4.7) + windowed(e, 5.7, 5.9, 7.6, 8)
    r.face = {
      smile:
        (0.72 * present + 0.39 * catchDip) * own + 0.8 * windowed(e, 3.6, 4.3, 7.6, 8.4) + 0.75 * windowed(w, 8.4, 9, 10, 10.8),
      brow: 0.67 * aim * own + 0.5 * windowed(e, 0.2, 0.7, 1.7, 2.1) + 0.55 * hands,
      effort: 0.61 * inspect * own + 0.5 * windowed(w, 4.8, 5.2, 8, 8.4),
      y: (0.92 * aim - 0.84 * pack - 0.61 * catchDip) * own - 0.7 * loose + 1.4 * lamp,
      tilt: 0.58 * inspect * own,
      jaw:
        0.62 * (windowed(e, 1.7, 2.15, 2.35, 2.6) + windowed(e, 4.9, 5.3, 5.5, 5.75)) +
        0.16 * chew * (1 + sin(9.2 * e)),
    }
    const pinch = windowed(w, 4.3, 4.6, 9.4, 9.8)
    r.hands = [
      { curl: 0.56 - 0.16 * pack * own, spread: 0.62 * pack * own },
      {
        curl: 0.46 - 0.41 * release + 0.21 * catchDip * own,
        spread: (0.36 + 0.58 * release) * (1 - pinch),
        bend: (0.29 * catchDip - 0.31 * release) * own,
        roll: 0.21 * inspect * own,
        pinch: 0.8 * pinch,
      },
    ]
  })
  return (time, dt, player, active, facts, reduced) => {
    busy = active
    const eating = eats(time, facts?.best === 'bengt', reduced),
      naming = writes(time, facts?.saucer === 'lindholm', reduced)
    const free = (eating === null || eating > 8.6) && (naming === null || naming > 13.2)
    const going = goes(time, facts?.bengt === 'gone', reduced, free)
    // He goes when he has finished, and has been let by.
    if (going === null) left = null
    else if (left === null && going > 8 && !busy) left = first || reduced ? time - 600 : time
    first = false
    since = { eating, naming, going, leaving: left === null ? null : Math.min(time - left, 12) }
    bare(['struck', 'relief', 'roof'].includes(facts?.pear) ? 1 : 0)
    return update(time, dt, player, active, facts, reduced)
  }
}

export function ines(scene, person, scale) {
  const shirt = 0x244751,
    hair = 0x302428,
    skin = 0xeab5a0
  const { body, root, head, pose, part, limbs, finish } = figure(scene, person, scale, {
    carryingHand,
    yaw: 0.9,
    skin,
    hair,
    shirt,
    pants: 0x243441,
    trim: gold,
    build: 0.99,
    shoulder: 12.83,
    cheek: 6.22,
    jaw: 4.46,
    browSize: 0.64,
  })
  body.loft(
    shirt,
    [
      [-19.9, 16.5, 13.33, 0, 0.72],
      [-19.1, 16.51, 13.34],
      [-10, 15.18, 11.59],
      [0, 13.48, 9.69],
      [8, 10.56, 7.42],
      [21, 13.56, 10.3],
      [28, 15.4, 8.83],
      [32, 9, 6.8],
      [34, 5, 5.31],
    ],
    22,
    (v, a, row) => {
      fold(v, a, row)
      // Keep the button stand flat. Release the cloth at the side seams
      // so the weight of the wet hem opens out below the pocket.
      const y = v[1], side = Math.abs(sin(a))
      const flare = ease(-y, -6, 12) * ease(0.98 - cos(a), 0.05, 0.32)
      const crease = 10 * a + 0.054 * y + 0.67 * sin(4 * a)
      const valley = (0.5 + 0.5 * cos(crease)) ** 3
      const fall = flare * (0.64 - 1.59 * valley + 0.29 * sin(16 * a - y * 0.09))
      v[0] += sin(a) * fall
      v[2] += cos(a) * fall
      v[1] += 0.51 * fall
      const pull = sin(y * 1.41 + 5 * side + sin(3 * a))
      const tuck = ease(y, 0, 6) * (1 - ease(y, 8, 17)) * side
      const lip = ease(-y, 17.6, 18.9) * (1 - ease(-y, 19.25, 19.7))
      v[3] *= 1 + 1.25 * lip
      v[3] *= (1 + flare * (0.61 - 1.34 * valley) + 0.47 * pull * tuck) * (1 - 0.44 * ease(-y, 16, 19))
    },
  )
  stripe(body, ink, 6, 12, 9, 3)
  rainCollar(body)
  hairline(head, hair, 3)
  ferryCap(head, shirt, hair)
  for (const { s, lower } of limbs) {
    stripe(lower, gold, -12.8, 3.66, 3.86, 0.9)
    // Splay the rows of buttons around the rolled edges of the coat.
    for (const [y, width] of [[11, 4.42], [15, 5.24], [19, 6.87], [23, 9.24]]) {
      const x = s * width
      body.oval(gold, x, y, body.chest(x, y) + 0.28, 0.74, 0.77, 0.52, 0, 10)
    }
  }
  // Fit the rain flap and lower buttons to the swinging coat panels.
  const placket = [6, 3, 0, -3, -6, -9, -12, -15, -18.9].map((y) => {
    const x = 5.16 - 0.05 * y
    return [x, y, body.chest(x, y) + 0.12]
  })
  body.stroke(0x101d29, placket, 0.28)
  for (const s of sides) {
    for (const y of [2.3, -4, -10.6]) {
      const x = (4.55 - 0.047 * y) * s
      body.oval(gold, x, y, body.chest(x, y) + 0.18, 0.68, 0.73, 0.44, 0, 8)
    }
    // Sloping storm flaps, sewn into the existing welts.
    const flap = (u, h, lift) => {
      const w = 8 + u * 4.2
      const y = 0.83 * w - 11.2 - h * (2.37 + 1.32 * sin(PI * u))
      const x = s * (w + 0.56 * h)
      return [x, y, body.chest(x, y) + lift + 0.46 * h]
    }
    const lip = (h, lift) => Array.from({ length: 9 }, (_, i) => flap(i / 8, h, lift))
    body.panel(0x0d1821, [lip(0, 0.12), lip(1.14, 0.08)])
    body.panel(0x325e68, [lip(0, 0.28), lip(0.44, 0.41), lip(1, 0.33)])
    body.stroke(0x132834, lip(1, 0.32), 0.19)
    body.stroke(0x607d7c, lip(0.88, 0.4), 0.093)
    for (const edge of [0, 1]) {
      body.stroke(0x162a36, [flap(edge, 0, 0.26), flap(edge, 0.44, 0.39), flap(edge, 1, 0.33)], 0.16)
    }
    body.oval(gold, ...flap(0.5, 0.51, 0.47), 0.54, 0.54, 0.4, 0, 8)
    const welt = [8, 9.6, 11.3, 12.2].map((w) => {
      const y = 0.83 * w - 11.2
      return [s * w, y, body.chest(s * w, y) + 0.16]
    })
    body.stroke(0x142734, welt, 0.71)
    body.stroke(0x41616a, welt.map(([x, y, z]) => [x, y + 0.31, z + 0.16]), 0.46)
  }
  box(body, gold, 0, 7.5, body.chest(0, 7.5) + 0.25, 4.2, 2.52, 0.6)
  box(body, ink, 0, 7.5, body.chest(0, 7.5) + 0.51, 3, 1.44, 0.48)
  // The rolled green flag stays under the case arm through both signals.
  const roll = part(body, 'Rolled green flag', -14.05, 10.9, 0)
  const green = 0x238453, moss = 0x165c41
  roll.loft(0x8c4320, [
    [-31, 0.4, 0.4], [-30.6, 1.06, 1.06], [23.8, 1.06, 1.06],
  ], 10)
  roll.loft(green, [
    [-27.8, 1.51, 1.51], [-27.4, 3.17, 3.21], [-24, 3.13, 3.34],
    [-20, 2.74, 2.95], [-15, 2.83, 3.1], [-6, 2.16, 2.53],
    [1, 2, 2.33], [7, 2.21, 2.64], [14, 2.69, 3.21],
    [18.3, 2.78, 3.1], [18.7, 1.3, 1.38],
  ], 16, (v, a) => {
    const crease = cos(5 * a + v[1] * 0.11)
    // The free corner sags below the last binding.
    const loose = ease(-v[1], 21, 28)
    const corner = loose * Math.max(0, cos(a + 0.46)) ** 3
    v[0] *= 1 + 0.047 * crease
    v[2] += 4.7 * corner
    v[1] -= 2.64 * corner + loose * sin(3 * a)
    v[3] *= 0.96 + 0.14 * crease
  })
  // Folded selvage, two binding tapes and a ferrule.
  roll.stroke(0x82bc76, [
    [-1.4, -27.3, -2.61], [-2.02, -24, -2.32], [-2.23, -20, -1.63],
    [-2.72, -15, -0.74], [-2.19, -6, 0.69], [-1.62, 1, 1.52],
    [-0.89, 7, 2.4], [-0.35, 14, 3.09], [0.1, 18.3, 3.09],
  ], 0.24, undefined, 1, 5)
  for (const y of [-21, 11]) {
    const w = y < 0 ? 3.02 : 2.62
    roll.loft(moss, [[y, w, 3.27], [y + 1.6, w, 3.27]], 14)
    roll.loft(0xc2b16b, [[y + 0.45, w + 0.08, 3.32], [y + 1, w + 0.08, 3.32]], 14)
  }
  roll.loft(gold, [[22.1, 1.31, 1.31], [24, 1.34, 1.34], [24.6, 0.38, 0.38]], 10)
  const near = limbs[0].upper
  // Service bar in gold thread on dark serge.
  box(near, 0x14232b, -4.04, -10, 0, 1.02, 2.94, 6.18)
  box(near, gold, -4.65, -10, 0, 0.34, 1.65, 5.83)
  for (let i = 0; i < 4; i++) box(near, ivory, -4.86, -10, -2.1 + i * 1.4, 0.14, 1.77, 0.39)
  const lantern = part(root, 'Departure signal')
  // A guard's hand lamp: an enamelled drum on a brass foot, a vented
  // cowl, a bullseye lens in a brass bezel and a wire bail to carry it by.
  const enamel = 0x22343a
  lantern.loft(
    enamel,
    [
      [-10.4, 5.3, 5.3, 0, 0.7],
      [-9.7, 5.6, 5.6],
      [-8.9, 5.3, 5.3],
      [-8.5, 4.8, 4.8, 0, 0.8],
      [2.4, 4.8, 4.8],
      [2.9, 5.2, 5.2],
      [3.4, 4.9, 4.9, 0, 0.85],
      [4.8, 2.9, 2.9, 0, 0.8],
    ],
    24,
  )
  lantern.loft(
    ink,
    [
      [4.6, 2.5, 2.5],
      [6.2, 2.5, 2.5, 0, 0.8],
      [6.3, 3.7, 3.7],
      [6.9, 3.5, 3.5],
      [8, 1.3, 1.3],
      [8.3, 0.3, 0.3],
    ],
    18,
  )
  for (const y of [-9.3, 2.9]) stripe(lantern, gold, y, y < 0 ? 5.62 : 5.24, y < 0 ? 5.62 : 5.24, 0.5)
  for (let i = 0; i < 6; i++)
    lantern.oval(0x0c0f11, 2.56 * sin((i * PI) / 3), 5.4, 2.56 * cos((i * PI) / 3), 0.42, 0.56, 0.42, 0, 6)
  hoop(lantern, gold, 0, -3, 4.75, 3.7, 0.52)
  lantern.oval(0xffb13a, 0, -3, 4.2, 3.5, 3.5, 1.9)
  lantern.oval(0xfff9cb, 0, -3, 5.35, 2.3, 2.3, 0.95)
  // Coloured side glasses for the stop and proceed signals.
  for (const s of sides) {
    lantern.oval(s > 0 ? 0xc0392b : 0x2f9a6a, s * 4.55, -3, 0, 0.75, 2.05, 2.05)
    lantern.stroke(
      gold,
      Array.from({ length: 13 }, (_, i) => [s * 4.9, -3 + 2.2 * sin((i * PI) / 6), 2.2 * cos((i * PI) / 6)]),
      0.3,
    )
    lantern.oval(gold, s * 4.9, 3.6, 0, 0.62, 0.62, 0.62)
  }
  // A rolled rain hood shades the bullseye without masking the coloured panes.
  const hood = (u, r) => Array.from({ length: 19 }, (_, i) => {
    const a = (i - 9) * .158
    return [r * sin(a), -3 + r * cos(a), 4.38 + u * (1.21 + 1.29 * cos(a))]
  })
  lantern.panel(0x10262e, [hood(0, 4.42), hood(.59, 4.37), hood(1, 4.25)])
  lantern.panel(ink, [hood(1, 3.99), hood(0, 4.12)])
  lantern.stroke(0x483529, hood(1, 4.13), .29, undefined, 1, 6)
  lantern.stroke(gold, hood(.73, 4.38), .14, undefined, 1, 5)
  for (const s of sides) {
    lantern.stroke(0x83502a, [
      [s * 3.94, 1.73, 2.83], [s * 4.28, .82, 2.91],
      [s * 4.31, -6.47, 2.82], [s * 3.87, -7.87, 2.91],
    ], .29)
    const edge = s < 0 ? 0 : 18
    lantern.stroke(ink, [hood(0, 4.26)[edge], hood(1, 4.13)[edge]], .29)
    lantern.stroke(0x986334, [[s * 3.88, -7.87, -3.16], [s * 3.88, 1.66, -3.16]], .41)
    for (const y of [-7.68, 1.48])
      lantern.oval(gold, s * 3.88, y, -3.16, .63, .67, .63, 0, 7)
    lantern.oval(0xffebc4, s * 5.23, -2.23, .51, .16, .47, .31, 0, 6)
  }
  stripe(lantern, 0x9c6b35, 6.52, 3.74, 3.74, .52)
  // The wire turns at the two side pivots. A straight leather sleeve
  // between the shoulders of the bail carries the weight across the palm.
  lantern.stroke(gold, [
    [-4.95, 3.6, 0], [-5.24, 8.3, 0], [-4.78, 11.56, 0],
    [-3.4, 12, 0], [3.4, 12, 0], [4.78, 11.56, 0],
    [5.24, 8.3, 0], [4.95, 3.6, 0],
  ], 0.39)
  lantern.stroke(0x422519, [[-3.63, 12, 0], [3.63, 12, 0]], 0.81, undefined, 1, 12)
  for (const s of sides)
    lantern.stroke(gold, [[3.34 * s, 12, 0], [3.72 * s, 12, 0]], 0.93, undefined, 1, 12)
  const casework = part(root, 'Leather inspection case', -18, 31, 1)
  box(casework, 0x673420, 0, 0, 0, 9, 17, 25)
  // The lid seam, dark leather corner patches with a brass rivet each on
  // the outer face, and four studs underneath.
  box(casework, 0x3f1d12, 0, 3.4, 0, 9.22, 0.45, 25.22)
  for (const x of sides)
    for (const z of sides) {
      for (const y of sides) box(casework, 0x40200f, x * 3.6, y * 7.6, z * 11.6, 2.1, 2.1, 2.2)
      casework.oval(0xa98344, x * 2.6, -8.6, z * 9.4, 0.75, 0.5, 0.75)
    }
  for (const y of sides) for (const z of sides) casework.oval(gold, -4.68, y * 7.6, z * 11.6, 0.2, 0.36, 0.36)
  for (const s of sides) {
    box(casework, 0xb66b36, 0, 0, s * 8, 9.5, 17.6, 2)
    // Each strap buckles below the seam and leaves a short tail.
    box(casework, gold, -4.8, 0.6, s * 8, 0.5, 3.4, 3)
    box(casework, 0xb66b36, -4.86, 0.6, s * 8, 0.5, 2.1, 1.8)
    box(casework, 0x2a1c16, -4.98, 0.6, s * 8, 0.4, 0.45, 2.5)
    box(casework, 0x8f5027, -4.84, -3.2, s * 8, 0.4, 0.9, 2.3)
  }
  // A brass lock plate with its keyhole, and the company's enamel tag.
  box(casework, gold, -4.62, 2.5, 0, 0.4, 3, 3.4)
  casework.oval(ink, -4.84, 2.9, 0, 0.14, 0.45, 0.45)
  box(casework, ink, -4.84, 2.1, 0, 0.14, 1, 0.34)
  box(casework, ivory, -4.58, -3.6, 0, 0.3, 3, 6.4)
  box(casework, 0x862c2a, -4.62, -2.7, 0, 0.3, 0.5, 5.4)
  for (const y of [-3.7, -4.5]) box(casework, ink, -4.62, y, 0, 0.3, 0.22, 4.2)
  // Darken the leather below the raised grip. The mounting plates sit
  // on separate pads that also catch the two outer ends of the shadow.
  casework.oval(0x532818, 0.24, 8.47, 0, 2.03, 0.08, 6.41)
  casework.oval(0x391d16, 0.22, 8.51, 0, 1.24, 0.07, 5.13)
  for (const s of sides) {
    box(casework, 0x341c16, 0, 8.53, 5.23 * s, 3.56, 0.16, 2.78)
    for (const edge of sides) {
      const z = s * 8 + edge * 0.73
      box(casework, 0xcd8c4c, -4.78, 5.46, z, 0.08, 6.1, 0.1)
      box(casework, 0xd9964f, 0, 8.82, z, 9.49, 0.06, 0.1)
    }
    for (let j = 0; j < 3; j++)
      casework.oval(0x482217, -4.8, 3.23 + 1.5 * j, s * 8, 0.09, 0.21, 0.17, 0, 6)
  }
  // The loops hinge above the lid, clear of the knuckles and straps.
  casework.stroke(0x3a2018, [[0, 12, -4.22], [0, 12, 4.22]], 1, undefined, 1, 12)
  for (const s of sides) {
    box(casework, gold, 0, 8.62, s * 5.23, 2.96, 0.45, 2.32)
    casework.stroke(gold, [
      [-1.1, 8.67, s * 5.36], [-1.08, 10.98, s * 5.17],
      [-0.71, 12, s * 4.96], [0, 12.28, s * 4.78],
      [0.71, 12, s * 4.96], [1.08, 10.98, s * 5.17], [1.1, 8.67, s * 5.36],
    ], 0.29)
    casework.stroke(0x7d422a, [[0, 12, s * 3.43], [0, 12, s * 4.81]], 0.83, undefined, 1, 10)
    casework.stroke(gold, [[0, 12, s * 3.38], [0, 12, s * 3.68]], 1.07, undefined, 1, 12)
  }
  const light = new T.PointLight(0xff962c, 170, 48, 1.6)
  lantern.add(light)
  light.position.set(0, -2, 8)
  const animate = finish((t, g, r) => {
    const flag = r.hello * (1 - windowed(t % 18, 2, 2.7, 7.5, 8.25))
    const u = t % 18,
      answer = windowed(u, 2.74, 4, 6, 7.23)
    const watch = windowed(u, 2.16, 2.79, 7.41, 8.67)
    const signal = windowed(u, 3.73, 4.31, 4.37, 4.91) + 0.78 * windowed(u, 4.99, 5.46, 5.54, 6.11)
    const swing = windowed(u, 3.95, 4.52, 4.62, 5.15) + 0.78 * windowed(u, 5.2, 5.68, 5.8, 6.36)
    const peer = windowed(t % 36, 27.69, 28.62, 30.21, 31.58)
    r.focus = 1 - 0.83 * answer - 0.69 * peer
    const x = 19 + 10 * answer + 6 * signal,
      y = 45 + 39 * answer + 4 * signal + 27 * Math.max(flag, peer),
      z = 8 + 12 * answer + 6 * sin(PI * answer) + 15 * peer
    body.position.x += 1.84 * answer
    body.rotation.set(-0.053 * answer, 0.24 * answer, -0.062 * signal)
    head.rotation.set(
      0.04 - 0.16 * watch + 0.27 * peer,
      0.54 * watch + 0.41 * peer + 0.6 * g,
      -0.06 + 0.065 * signal,
    )
    lantern.rotation.z = 0.05 * sin(2 * t) + 0.44 * (signal - swing) + 0.14 * sin(PI * answer)
    lantern.position.set(x + 12 * sin(lantern.rotation.z), y - 12 * cos(lantern.rotation.z), z)
    light.intensity = 170 + 105 * signal + 78 * flag
    roll.rotation.set(1.72 - 0.082 * answer + 0.03 * (swing - signal), 0.09, -0.018 * answer)
    casework.position.x = -21.25 - 0.14 * answer
    casework.position.y = 31 + 0.36 * sin(t * 2) + 1.12 * answer
    casework.rotation.set(0.049 * sin(2 * t - 0.46) + 0.087 * (signal - swing), 0.08 * answer, -0.074 * answer)
    pose(1, [9, 5.6, -4], grip(lantern, 0, 12, 0))
    // Brace the elbow against the roll when she turns toward the line.
    pose(-1, [-7, 5.6, 5], grip(casework, 0, 12, 0), [-1.04, -0.76, -0.68 + 0.29 * answer])
    r.face = {
      smile: 0.31 * answer,
      brow: 0.47 * signal,
      effort: 0.36 * watch,
      x: 0.61 * watch,
      y: 0.28 * answer,
    }
    r.hands = [
      { handle: casework, load: 0.32 + 0.64 * answer },
      { handle: lantern, load: 0.18 + 0.32 * answer + 0.45 * signal + 0.54 * flag },
    ]
  })
  // Press the hem against the moving case after the tailor has swung it
  // with the legs. Only the lower panel on the carrying side can reach it.
  const cloth = body.geometry.attributes.position
  const panel = []
  for (let i = 0; i < cloth.count; i++) {
    if (cloth.getY(i) < -4 && cloth.getX(i) < -7) panel.push(i)
  }
  const intoCase = new T.Matrix4(), fromCase = new T.Matrix4(), p = new T.Vector3()
  return (...args) => {
    const result = animate(...args)
    body.updateMatrix()
    casework.updateMatrix()
    intoCase.copy(casework.matrix).invert().multiply(body.matrix)
    fromCase.copy(intoCase).invert()
    for (const i of panel) {
      p.fromBufferAttribute(cloth, i).applyMatrix4(intoCase)
      // The straps stand proud of the leather. Round the fold as it
      // releases above the lid, leaving a little room for the stitching.
      if (p.x >= 6.35 || p.y >= 16) continue
      const depth = Math.max(0, p.x - 3.55)
      const press = 4.95 + depth * depth / 5.6
      p.x += (press - p.x) * (1 - ease(p.y, 9.5, 16))
      p.applyMatrix4(fromCase)
      cloth.setXYZ(i, p.x, p.y, p.z)
    }
    return result
  }
}
