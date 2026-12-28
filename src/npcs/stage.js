import { fitCoat } from './patterns.js'
import { photographer, fieldJacket, cameraStrap } from './frank.js'
import { roadCase, settleSitter, restHands, finishTake } from './lighting-stage.js'
import { brimmedHat, plume } from './millinery.js'
import * as T from 'three'
import {
  figure,
  grip,
  curve,
  ink,
  ivory,
  gold,
  box,
  earring,
  hairline,
  curls,
  stripe,
  sides,
  PI,
  sin,
  cos,
  windowed,
  ease,
  lerp,
  blend,
  fold,
} from './workshop.js'
import { jacket, pairedWalk, braid } from './rounds.js'

// The model holds each pose until the shutter has closed. The return
// walk is spent winding the film on to the next frame.
function flashReaction(u) {
  return windowed(u, 1.43, 1.51, 1.54, 1.78) + windowed(u, 3.73, 3.81, 3.84, 4.08)
}
function plumeSpring(elapsed) {
  if (elapsed <= 0 || elapsed >= 1.18) return 0
  return sin(15 * elapsed) * Math.exp(-3.9 * elapsed) * (1 - ease(elapsed, 0.89, 1.18))
}
const studio = pairedWalk([486, 399], [435, 378], 0.42, 4.9, 2.5)
// Broad rolls lie across the nape. The last lock escapes the hat and
// turns back on itself over the cheek, as in the painted portrait.
function marcelWave(head, hair) {
  head.fabric = [0.57, 0, 0.53]
  head.oval(0x401820, 0, 4.66, -4.89, 6.78, 4.28, 4.01, 0, 16)
  for (let i = 0; i < 6; i++) {
    const a = 1.94 + 0.47 * i
    const path = Array.from({ length: 12 }, (_, j) => {
      const t = j / 11
      const u = a + 0.29 * sin(5.6 * t + 0.32 * i)
      const radius = 6.51 + 1.73 * sin(PI * t) - 1.98 * t * t
      return [radius * sin(u), 8.4 - 7.75 * t + 0.46 * cos(3 * i + t),
        radius * cos(u) - 0.9, 0.19 + sin(PI * t) ** 0.54]
    })
    const axis = [sin(a), 0, cos(a)]
    head.stroke(i % 2 ? hair : 0x461822, path, 1.73, axis, 0.72, 8, 20)
    head.stroke(0x8d4031, path.map(([x, y, z, w]) =>
      [x + 1.26 * w * sin(a), y, z + 1.26 * w * cos(a), w]), 0.16, axis, 0.6, 5, 20)
  }
  const first = head.vertices.length / 3
  const sweep = [
    [-4.68, 10.67, 5.19, 0.37], [-6.22, 9.68, 5.49, 1.08],
    [-7.55, 8.15, 5.17, 1.08], [-7.64, 6.91, 5.02, 0.98],
    [-6.84, 5.99, 5.64, 0.73], [-6.32, 5.03, 6.01, 0.48],
    [-6.91, 4.17, 6.24, 0.24], [-7.69, 4.17, 5.97, 0.12],
    [-8.05, 4.46, 5.73, 0.02],
  ]
  const axis = [-0.62, 0, 0.78]
  head.stroke(0x702622, sweep, 1.1, axis, 0.76, 10, 32)
  for (const side of [-1, 0, 1]) {
    const line = sweep.map(([x, y, z, w], i) => {
      const twist = 0.54 * side + 0.34 * sin(i * 1.41)
      return [x + w * (twist - 0.54), y + 0.26 * side * w, z + w * (0.72 + twist * 0.64), w]
    })
    head.stroke([0x361620, 0xc4653d, 0x8e3727][side + 1], line, 0.126, axis, 0.7, 5, 30)
  }
  head.userData.templeLock = [first, head.vertices.length / 3]
  head.fabric = null
}

// A narrow hinge and a burnished lower edge on each swinging hoop.
function stageHoop(head, side) {
  earring(head, side * 7, 2.78, 1, () => {
    head.grid(33, 8, (i, j, b) => {
      const a = i * PI / 16
      const width = 0.41 - 0.13 * cos(a)
      const trim = width * cos(b)
      const x = side * 7 + (1.56 + trim) * sin(a)
      const y = 0.04 + (2.77 + trim) * cos(a)
      const z = 1 + width * sin(b)
      const shade = 0.86 + 0.28 * cos(5 * a + b) + 0.21 * sin(11 * a - b)
      return head.vertex(j === 2 ? 0xffe1a4 : j === 4 ? 0x8b4120 : gold, x, y, z, shade)
    })
  })
}

export function arden(scene, p, scale) {
  const cue = studio(scale)
  const shirt = 0xb63827,
    hair = 0x552226
  const { root, part, seatShadow, body, head, limbs, pose, settleBody, finish } = figure(scene, p, scale, {
    yaw: 0.79,
    skin: 0xecb897,
    shirt,
    hair,
    pants: 0x692136,
    shoe: ink,
    short: true,
    trim: 0xffb455,
    build: 0.89,
    rest: 4.5,
  })
  roadCase(root, part, seatShadow)
  body.loft(
    shirt,
    [
      [-28, 21.7, 21.9, 0.6],
      [-27.5, 21.42, 21.6, 0.6, 0.72],
      [-25, 21, 21.38, 0.5],
      [-14, 17.91, 16.51, 0.31],
      [-5, 13, 11.9],
      [8, 9.6, 7.7],
      [22, 12.3, 10.5, 1],
      [29, 12.4, 9.1],
      [33, 6, 5],
    ],
    28,
    fold,
  )
  body.loft(
    ink,
    [
      [10, 10.56, 8.59, 0.34],
      [11.9, 10.88, 9.03, 0.41],
      [13, 11.19, 9.42, 0.5],
    ],
    36,
  )
  box(body, gold, 0, 11.5, 9.63, 4, 3, 0.85)
  curls(head, hair, 17, 6.6, 8, 2.76)
  marcelWave(head, hair)
  brimmedHat(head, 0x601f29, 0x211823, 0x694947, 14.43, 9.4, 11.3, 6.46)
  const feather = plume(head, part)
  for (const { lower, s } of limbs) {
    stageHoop(head, s)
    lower.loft(ink, [
      [-17.1, 3.08, 3.3],
      [-16.6, 3.31, 3.47],
      [-14.6, 3.51, 3.66],
      [-10.1, 3.79, 3.94],
      [-8.4, 3.96, 4.1],
      [-8, 3.84, 3.91],
    ])
    stripe(lower, gold, -16.69, 3.41, 3.58, 0.47)
    stripe(lower, 0xbc7437, -9.38, 4.01, 4.14, 0.37)
    stripe(lower, gold, -8.68, 4.06, 4.21, 0.42)
  }
  return finish((t, g, r) => {
    const start = scene.userData.portraitStart
    const age = start == null ? null : t - start
    const { away: u, visit, stop } = cue.run(age == null ? t : start === -Infinity ? cue.trip + 3.15 : start)
    const profile = visit % 3 === 1 ? windowed(u, 0.47, 1.18, 3.96, 4.8) : 0
    const wave = r.hello * (1 - windowed(u, -1, 0.31, 4.3, 5.3))
    const smooth = windowed(stop, 0.22, 0.89, 1.63, 2.32)
    const laugh = visit % 3 === 2 ? windowed(u, 2.05, 2.41, 2.6, 3.21) : 0
    const ready = windowed(u, -1, 0.72, 4.42, 5.35),
      tip = (1 - profile) * windowed(u, 1.95, 2.75, 4.22, 5)
    r.focus = 1 - 0.94 * ready
    const shift = windowed(u, 1.79, 2.55, 4.36, 5.14)
    const flinch = flashReaction(u)
    const meet = windowed(u, 1.76, 2.07, 2.25, 2.57)
    body.position.set(-2.6 * ready + 4.8 * shift, 51.9 - 1.9 * meet - 0.6 * flinch, 0)
    body.rotation.set(
      0.027 + 0.063 * meet - 0.041 * flinch,
      0.38 * shift - 0.19 * ready + 0.36 * profile,
      0.097 * ready - 0.19 * shift,
    )
    head.rotation.set(
      0.12 - 0.27 * ready - 0.17 * laugh + 0.14 * meet + 0.084 * flinch,
      -body.rotation.y + 0.13 * tip + 0.87 * profile,
      0.066 * ready - 0.212 * tip,
    )
    head.userData.blink = flinch
    if (age == null) body.userData.caseSit = 0
    const motion = age == null ? null : settleSitter(age, body, head, r)
    // Let the free end trail her hat tip and rebound after the shutter.
    const nod = plumeSpring(u - 1.47) + plumeSpring(u - 3.77)
    const sweep = windowed(u, 1.96, 2.32, 2.36, 2.8) - windowed(u, 4.23, 4.59, 4.68, 5.11)
    const take = (1 - profile) * sweep
    const hold = 1 - (motion?.release ?? 0)
    const settle = motion ? 5.62 * plumeSpring(age - 2.95) + 2.51 * plumeSpring(age - 1.86) : 0
    feather(hold * (4.86 * nod - 3.44 * take) + settle, hold * (2.32 * take + 1.17 * nod))
    settleBody()
    // Follow the rolled edge through the head tilt and the blink. The
    // index and middle fingertips extend about four units past the palm.
    const edge = grip(body, ...grip(head, -15.6, 8.55, 4.35))
    const brim = blend([-18, 49, 6], edge, tip)
    brim[2] += 16.8 * sin(PI * tip)
    brim[0] -= 3 * sin(PI * tip)
    if (!motion) pose(-1, [-7, 5.6, 8], brim, [-1, -0.82, -0.36])
    const free = blend([19, 51, 5], grip(body, 12.55, 6, 7.67), ready)
    const wrist = blend(blend(free, [10, 84, 16], profile), [14, 45, 16], smooth)
    const palm = blend(wrist, [24 + 4 * sin(9 * t), 97, 17], wave)
    palm[2] += 11 * sin(PI * wave)
    if (!motion) pose(1, [7, 5.6, -4], palm, [1, -0.7, -0.44])
    r.face = {
      smile: 0.84 * ready - 0.48 * flinch + 0.16 * meet,
      brow: 0.46 * ready - 0.72 * flinch,
      tilt: 0.52 * profile,
      jaw: 0.39 * flinch + 0.69 * laugh,
      x: -0.38 * profile,
    }
    r.hands = [
      { curl: 0.31, pinch: 0.96 * tip, roll: 0.29 * tip },
      {
        curl: 0.32 - 0.25 * wave - 0.17 * smooth,
        spread: 0.93 * wave + 0.4 * smooth,
        bend: wave * 0.21 * sin(9 * t),
        roll: 0.25 * profile,
      },
    ]
    if (motion) restHands(age, motion, body, head, brim, palm, pose, r, t)
  })
}
export function frank(scene, p, scale) {
  const hair = 0x443937,
    shirt = 0x54634f
  const { root, body, head, part, limbs, pose, finish } = figure(scene, p, scale, {
    yaw: 0,
    hair,
    skin: 0xe3b198,
    shirt,
    trim: 0x9a653a,
    pants: 0x393435,
    shoe: 0x65382c,
    build: 1.07,
    rest: 4.5,
  })
  jacket(body, shirt, -8, 1.08)
  fieldJacket(body)
  for (const s of sides) box(body, 0x785135, s * 7, 13, 7.86, 7.2, 7.6, 2)
  photographer(head, hair)
  const cam = part(root, 'Twin lens camera')
  // A leather-covered box with nickel plates top and bottom, a folded
  // focusing hood and a raised lens board.
  const nickel = 0xb9b6a6
  box(cam, ink, 0, 0, 0, 13, 14, 7)
  box(cam, nickel, 0, 6.7, 0, 13.4, 0.8, 7.4)
  box(cam, 0x8d8b7e, 0, -6.8, 0, 13.4, 0.6, 7.4)
  box(cam, 0x26272c, 0, 7.8, -0.2, 10.6, 1.4, 6)
  // Bevelled rim, inset leather panel and the catch on the folded hood.
  cam.fabric = [0.37, 0.51, 0.06]
  box(cam, 0xad986e, 0, 8.44, -0.2, 9.76, 0.23, 5.31)
  box(cam, 0x43322c, 0, 8.56, -0.2, 9.27, 0.19, 4.81)
  box(cam, 0x211d23, 0, 8.67, -0.3, 7.98, 0.1, 3.71)
  box(cam, nickel, 0, 8.76, 1.69, 2.37, 0.25, 1.54)
  box(cam, 0x322621, 0, 8.9, 1.5, 1.73, 0.09, 0.55)
  cam.fabric = null
  cam.oval(nickel, 0, 8.5, 2.2, 0.9, 0.25, 0.5)
  box(cam, 0x2a2c32, 0, -0.1, 3.8, 9.4, 12.6, 1)
  for (const s of sides) cam.oval(nickel, s * 3.7, 0.1, 4.4, 0.75, 0.75, 0.4)
  // The barrels point forward, so they are turned out of a part laid on
  // its back: its height runs out of the lens board.
  const front = part(cam, 'Lens board', 0, 0, 4.2)
  front.rotation.x = PI / 2
  for (const [z, r] of [
    [3.1, 2.95],
    [-3.2, 2.6],
  ]) {
    // The outer scallops break the edge of the black focus ring.
    front.fabric = [0.34, 0.65, 0.06]
    const barrel = [
      [0, 0.24, nickel], [0.46, 0.3, 0xcca975], [0.56, 0.21, ink],
      [0.69, 0.23, ink], [1.26, 0.23, ink], [1.4, 0.26, 0x1b1922],
      [1.58, 0.28, 0xf1cb83], [1.8, 0, nickel],
      [2.5, 0, nickel], [2.6, -0.5, 0x99917e], [1.7, -0.7, 0x554e41],
    ]
    front.grid(barrel.length, 48, (row, i, a) => {
      const [h, rim, colour] = barrel[row]
      const tooth = row === 3 || row === 4
      const radius = r + rim + (tooth && i % 2 ? 0.11 : 0)
      return front.vertex(colour, radius * sin(a), h, z + radius * cos(a), tooth && i % 2 ? 1.9 : 0.86)
    })
    front.fabric = null
    // Black enamel surrounds, brass seats and a cool reflection on convex glass.
    front.loft(0x17151a, [
      [1.9, r - 0.36, r - 0.36, z],
      [2.73, r - 0.43, r - 0.43, z],
      [2.78, r - 0.92, r - 0.92, z],
      [2.41, r - 0.96, r - 0.96, z],
    ], 28)
    front.fabric = [0.17, 0.51, 0.02]
    front.oval(0x163643, 0, 2.37, z, r - 0.79, 0.67, r - 0.79)
    front.oval(0x080f1a, 0, 2.94, z, 0.38 * r, 0.18, 0.38 * r)
    front.fabric = null
    for (let i = 0; i < 16; i++) {
      const a = i * PI / 8
      front.oval(0xdbbd85, (r - 0.67) * cos(a), 2.78, z + (r - 0.67) * sin(a), 0.1, 0.1, 0.11, 0, 5)
    }
    front.oval(0xbddfe9, -0.27 * r, 3.06, z - 0.28 * r, 0.18 * r, 0.11, 0.13 * r)
    front.oval(0x448795, 0.28 * r, 2.96, z + 0.32 * r, 0.19 * r, 0.13, 0.09 * r)
  }
  // Focusing knob and shutter release on his left, the winding crank on
  // his right, under the hand that turns it.
  const flank = part(cam, 'Camera knobs')
  flank.rotation.z = -PI / 2
  // Slotted screw through a knurled nickel wheel, just below his thumb.
  flank.fabric = [0.38, 0.6, 0.06]
  const wheel = [
    [-6.4, 2.2, nickel], [-7.48, 2.23, 0x4d4539], [-7.7, 2.21, nickel], [-8.04, 1.92, 0x917650],
    [-8.1, 1.63, 0xe6cca0], [-8.14, 1.5, 0xae9064], [-8.15, 0.81, 0xad8c5c], [-8.17, 0.65, 0x59483c],
  ]
  flank.grid(wheel.length, 40, (row, i, a) => {
    const [h, r, colour] = wheel[row]
    const ridge = row > 0 && row < 4 && i % 2
    const radius = r + (ridge ? 0.1 : 0)
    return flank.vertex(colour, 3.2 + radius * sin(a), h, radius * cos(a), ridge ? 0.42 : 1)
  })
  flank.loft(nickel, [[-8.16, 0.66, 0.66, 0, 1, 3.2], [-8.28, 0.56, 0.56, 0, 1, 3.2]], 12)
  flank.stroke(0x534338, [[2.86, -8.29, -0.24], [3.54, -8.29, 0.24]], 0.085)
  flank.fabric = null
  flank.loft(
    nickel,
    [
      [6.4, 1.9, 1.9, 0, 0.8, 0],
      [7.2, 1.9, 1.9, 0, 1, 0],
      [7.4, 1.4, 1.4, 0, 0.9, 0],
    ],
    16,
  )
  const shutter = part(cam, 'Shutter release', -6.71, 2.33, 1.92)
  shutter.oval(nickel, 0, 0, 0, 0.54, 0.58, 0.58)
  cam.stroke(
    nickel,
    [
      [7.5, 0, 0],
      [7.8, -2.5, 1.1],
    ],
    0.34,
  )
  cam.oval(0x26272c, 8.3, -2.7, 1.2, 0.8, 0.6, 0.6)
  // A flash gun on a bracket: a battery handle beside the camera with a
  // polished bowl reflector on top.
  cam.stroke(
    0x8d8b7e,
    [
      [-3, -7.5, -1],
      [12, -7.5, -1],
    ],
    1.7,
    [0, 1, 0],
    0.22,
    6,
  )
  cam.stroke(
    0x2a2c32,
    [
      [12, -7.9, -1],
      [12, 7.2, -1],
    ],
    1.45,
    undefined,
    1,
    10,
  )
  for (const y of [-7.6, 5.6])
    cam.stroke(
      nickel,
      [
        [12, y - 0.5, -1],
        [12, y + 0.5, -1],
      ],
      1.65,
      undefined,
      1,
      10,
    )
  const dish = part(cam, 'Flash reflector', 12, 12.5, -1.2)
  dish.rotation.x = PI / 2
  // Each pressed flute has a dark fold, a flat and a narrow return.
  // Keep the rear of the bowl satin and roll the lip over the silver.
  dish.fabric = [0.29, 0.71, 0.04]
  const bowl = [
    [-0.4, 1.7, 0x454042], [0.4, 3.1, 0x766e66], [1.3, 4.5, 0x676569],
    [2.3, 5.3, 0x909398], [2.51, 5.38, 0x3d3533], [2.62, 5.62, 0xa57a44],
    [2.89, 5.61, 0xffdf92], [2.97, 5.38, 0xf4e1b5], [2.87, 5.22, 0x574133],
    [2.71, 5.16, 0xe3ebeb], [2.43, 4.9, 0xb4c6cc], [1.77, 4.12, 0xf6fffd],
    [1.31, 3.46, 0x9fb3be], [0.86, 2.54, 0xf4d6ac], [0.65, 1.35, 0x675745],
  ]
  dish.grid(bowl.length, 60, (row, j, a) => {
    const [depth, radius, silver] = bowl[row]
    const fold = [0, 0.22, 1, 0.83, 0.35][j % 5]
    const light = 0.91 + 0.28 * sin(a + depth)
    const pressed = row > 0 && row < 4
    const y = depth + (row >= 9 ? 0.16 : pressed ? 0.13 : 0) * fold
    const shine = row >= 9 ? 0.44 + 1.04 * fold : pressed ? 0.61 + 0.9 * fold : 1
    return dish.vertex(silver, radius * sin(a), y, radius * cos(a), shine * light)
  })
  // Bayonet fitting, blue flashbulb and the reflected studio windows.
  dish.loft(0x282630, [[0.6, 2.28, 2.28], [1.29, 2, 2], [1.72, 1.56, 1.56]], 24)
  dish.loft(0xc99c5e, [[1.55, 1.72, 1.72], [1.88, 1.72, 1.72], [2.07, 1.34, 1.34]], 24)
  dish.fabric = [0.13, 0.44, 0.02]
  dish.oval(0x6497a9, 0, 2.84, 0, 1.55, 1.86, 1.55, 0, 14)
  dish.oval(0xc0dadd, 0.13, 4.05, -0.04, 1.08, 0.73, 1.03, 0, 12)
  dish.oval(0xf4fdff, -0.64, 4.41, -0.58, 0.49, 0.18, 0.21, 0, 8)
  dish.oval(0xfbecbd, 0.86, 4.39, 0.27, 0.21, 0.14, 0.23, 0, 6)
  // The rear contact and locking screw show as he raises the camera.
  dish.fabric = [0.36, 0.56, 0.08]
  dish.loft(0x524339, [[-0.74, 1.68, 1.68], [-0.42, 1.83, 1.83], [-0.21, 1.77, 1.77]], 20)
  dish.oval(nickel, 0, -0.71, 0, 1.26, 0.28, 1.26, 0, 10)
  dish.stroke(ink, [[-0.76, -1, -0.32], [0.76, -1, 0.32]], 0.13)
  dish.fabric = null
  const bulb = new T.PointLight(0xffefcf, 0, 180 * scale, 1.35)
  bulb.name = 'Camera flash'
  bulb.position.set(12, 12.5, 5)
  cam.add(bulb)
  const strap = cameraStrap(root, body, cam, part)
  const route = studio(scale, root)
  const take = finishTake(route)
  let beat, elapsed = 0, listening = 0, examine = 0
  const update = finish((t, g, r) => {
    const start = scene.userData.portraitStart
    const age = start == null ? null : t - start
    const { away: u, visit, stop, foot, shift, bob, lag, sweep, travel } = take(t, start)
    const working = age == null ? 1 : 1 - ease(age, 1.73, 3.54)
    const frame = working * windowed(u, -0.54, 0.67, 4.19, 4.86)
    // He keeps looking at the camera until he recognises the second
    // coat in the print. From the far mark he must look back over a
    // shoulder, leaving his feet planted where the sitting ended.
    const glance = listening * (1 - working)
    const shoulder = glance * ease(Math.abs(r.bearing), 1.13, 2.12)
    r.aim = lerp(r.aim, Math.sign(r.bearing) * 1.88, shoulder)
    r.watch = lerp(r.watch, 1, glance)
    r.eyes = lerp(r.eyes, r.aim, glance)
    r.focus = Math.max((1 - frame) * working, glance)
    const wind = working * windowed(stop, 0.09, 0.7, 1.53, 2.38)
    const check = working * windowed(u, 1.74, 2.19, 2.42, 2.98)
    // Lower the camera farther for the candid take, then nod to Asta.
    const candid = visit % 3 === 2 ? check : 0
    const aim = frame - 0.52 * check - 0.26 * candid
    const press = age != null ? 0 : windowed(u, 1.22, 1.39, 1.45, 1.71) + windowed(u, 3.51, 3.69, 3.76, 4.05)
    const fire = windowed(u, 1.34, 1.39, 1.41, 1.61) + windowed(u, 3.64, 3.69, 3.71, 3.91)
    bulb.intensity = age == null ? 1150 * fire : 0
    const peer = working * windowed(u, 1.68, 2.03, 2.51, 2.83)
    const tilt = working * windowed(u, 2.35, 3.18, 4.12, 4.76)
    const inspect = examine * (1 - working)
    body.position.set(shift - 2 * peer, 51 + bob - 2.4 * frame + 0.84 * peer, 0)
    body.rotation.set(0.088 + 0.104 * aim + 0.025 * press, 0.07 * peer + 0.44 * glance * r.aim, 0.059 * tilt)
    head.rotation.set(
      0.34 - 0.488 * frame - 0.11 * peer + 0.035 * press + 0.19 * candid,
      -0.083 * peer - 0.18 * inspect,
      -0.054 * tilt - 0.12 * inspect,
    )
    cam.position.set(
      shift + 1.1 * lag - 2.4 * tilt + 2.5 * check,
      59 + 6 * inspect + 34.5 * aim + 0.64 * bob - 0.47 * press,
      // Leave room between the folded hood and his spectacles as
      // the camera comes up. Both hands follow the camera bracket.
      19 + 1.6 * aim + 5 * sin(PI * aim) + 5.1 * ease(aim, 0.57, 1) + travel * sweep,
    )
    cam.rotation.set(
      -0.29 * (1 - aim) + 0.024 * press - 0.55 * inspect,
      0.06 * lag + 0.37 * inspect,
      (visit % 3 === 1 ? 0.83 : 0.066) * tilt + 0.037 * sweep + 0.19 * wind + 0.24 * inspect,
    )
    for (const s of sides)
      pose(
        s,
        foot(s),
        s < 0 ? grip(cam, -9.9, 1.84 - press * 0.48, 0.34) : grip(cam, 6.8, -3 + 6 * wind, wind * 2 * sin(13 * t)),
        [s * (0.56 + 0.3 * frame), -1, -0.52],
      )
    shutter.position.y = 2.33 - 0.74 * press
    // Keep the supporting palm above the focus wheel as he tilts the camera.
    const support = limbs[0].hand
    support.quaternion.copy(cam.quaternion)
    support.rotateY(0.13)
    support.rotateX(-PI / 2 + 0.08 * press)
    strap(travel * lag + 0.6 * tilt - 0.38 * peer)
    r.face = {
      wink: 0.96 * aim * (1 - check),
      effort: 0.61 * aim,
      brow: 0.73 * peer,
      smile: 0.53 * peer,
      y: -0.84 * (1 - frame),
      tilt: 0.29 * tilt,
    }
    r.hands = [
      { curl: 0.52, notes: [0.1, 0.06, 0, -0.31 * aim + 0.57 * press], bend: 0.052 * press },
      { curl: 0.58 - 0.27 * wind, pinch: 0.83 * wind, roll: 0.23 * wind * sin(13 * t) },
    ]
  })
  return (t, dt, visitor, speaking, facts, reduced, speech) => {
    const next = speaking ? speech?.beat : null
    elapsed = next === beat && !reduced ? elapsed + dt : 0
    beat = next
    const lift = beat === 'corner' ? ease(elapsed, 0.43, 1.04) : 0
    const roll = beat === 'outside' ? windowed(elapsed, 0, 0.88, 1.53, 2.61) : 0
    const follow = 1 - Math.exp(-8 * dt)
    listening = reduced ? 0 : lerp(listening, lift, follow)
    examine = reduced ? 0 : lerp(examine, roll, follow)
    return update(t, dt, visitor, speaking, facts, reduced)
  }
}

// A continuous ballistic arc with a short crouch at each catch.
const catchTime = 3.15
const throws = [0, 5, -3, -6, 4, 1, -4, 6]
const facing = Math.atan2(107, -13 / 0.425)

// Keep a single volley time for both sets of hands, the ball and its shadow.
// Only an opening line can interrupt play, and only after its speaker catches.
export function beachVolley(scene) {
  const ball = { at: 0, owner: null, mix: 0, age: 0, spin: 0 }
  scene.userData.volley = ball
  let last,
    ramp = 0
  return (t, speaker, reduced) => {
    const id = speaker?.beat === 'hello' ? speaker.id : null
    const requested = id === 'nina' || id === 'gustav' ? id : null
    const dt = last === undefined ? 0 : Math.max(0, t - last)
    if (last === undefined) ball.at = t
    last = t
    if (reduced) {
      ball.at = requested ? (requested === 'gustav' ? catchTime : 0) + 0.81 : 0
      ball.owner = requested
      ball.mix = ramp = requested ? 1 : 0
      ball.age = ball.spin = 0
      return
    }

    if (!ball.owner) {
      const next = ball.at + dt
      const pass = Math.floor(next / catchTime)
      const start = pass * catchTime
      const caught = pass % 2 ? 'gustav' : 'nina'
      if (requested === caught && next >= start + 0.81 && ball.at <= start + 1.28) {
        // Do not rewind the hands if the visitor arrives mid-gather.
        ball.at = Math.min(next, Math.max(ball.at, start + 0.81))
        ball.owner = caught
        ball.age = 0
      } else {
        ball.at = next
        return
      }
    }
    const before = ball.mix
    const entering = ball.owner === requested
    ramp = T.MathUtils.clamp(ramp + (entering ? dt / 0.86 : -dt / 0.61), 0, 1)
    ball.mix = ease(ramp, 0, 1)
    ball.age += dt
    if (ball.owner === 'gustav') {
      // Integrate the rotation of the panels about the polar axis. When the
      // ball tips back into the hands, keep the angle it actually reached.
      ball.spin = (ball.spin + 2.48 * dt * (before + ball.mix)) % (2 * PI)
    }
    if (!ramp) ball.owner = null
  }
}

function beachBall(ball) {
  // Pressed vinyl with a rolled edge at each weld. The panels share
  // the same grip radius as the original sphere.
  const colors = [0x089eb6, 0xffeac5, 0xfc6927, 0xffeac5]
  const vinyl = [0.32, 0, 0.11]
  ball.fabric = vinyl
  for (let i = 0; i < 8; i++) {
    ball.grid(15, 7, (row, col) => {
      const a = (i + col / 6) * PI / 4
      const b = (0.065 + 0.87 * row / 14) * PI
      const edge = col === 0 || col === 6
      const radius = (edge ? 10.92 : 11.2) * sin(b)
      return ball.vertex(colors[i % 4], radius * cos(a), 11.2 * cos(b), radius * sin(a), edge ? 0.67 : 1)
    }, false)
  }
  for (const s of sides) {
    ball.oval(0xffd771, 0, s * 10.96, 0, 2.57, 0.44, 2.57, 0, 12)
    ball.oval(0xae3920, 0, s * 11.27, 0, 1.51, 0.24, 1.51, 0, 10)
  }
  // A little sun over the surf, printed on opposite ivory panels. Map
  // the ink to the same sphere so the rays turn with the welded seams.
  for (const face of [3 * PI / 8, 11 * PI / 8]) {
    const ink = (color, u, v) => {
      const lon = face + u / 11.2
      const lat = (v + 2.31) / 11.2
      const r = 11.23
      return ball.vertex(color, r * cos(lat) * cos(lon), r * sin(lat), r * cos(lat) * sin(lon))
    }
    const sun = 0xf4571d
    ball.grid(4, 40, (row, col, a) => {
      const radius = row === 3 ? (col % 4 === 0 ? 3.61 : 2.36) : 0.002 + 0.78 * row
      return ink(row < 2 ? sun : 0xffad2c, radius * cos(a), 1.1 + radius * sin(a))
    })
    for (const y of [-2.94, -4.15]) {
      ball.grid(2, 18, (j, i) => {
        const u = (i / 17 - 0.5) * (y < -4 ? 5.27 : 6.92)
        return ink(0x086579, u, y + 0.31 * sin(1.98 * u) + 0.72 * j)
      }, false)
    }
  }
  ball.fabric = null

  // Align compression with the incoming arc while the vinyl spins.
  // Keep the palm-to-palm radius and volume fixed. Only the two other
  // axes yield, then spring back before either player can greet Elias.
  const compression = new T.Matrix4()
  ball.matrixAutoUpdate = false
  return (elapsed, pass) => {
    ball.updateMatrix()
    if (elapsed <= 0 || elapsed >= 0.37) return
    const squeeze = 0.087 * windowed(elapsed, 0, 0.078, 0.094, 0.185)
      - 0.017 * windowed(elapsed, 0.185, 0.23, 0.243, 0.37)
    const along = 1 - squeeze, across = 1 / along
    const y = 0.8, z = pass % 2 ? 0.6 : -0.6
    const skew = (along - across) * y * z
    compression.set(
      1, 0, 0, 0,
      0, along * y * y + across * z * z, skew, 0,
      0, skew, along * z * z + across * y * y, 0,
      0, 0, 0, 1,
    )
    ball.matrix.premultiply(compression).setPosition(ball.position)
  }
}

function play(rig, receiver, { plaits, shades } = {}) {
  const { root, pose, finish, body, head, part } = rig
  const separation = Math.hypot(107, 13 / 0.425) / root.scale.x
  const ball = receiver ? null : part(root, 'Beach ball')
  const catchBall = ball && beachBall(ball)
  const finger = new T.Vector3(0, -5.42, 1.92)
  const gripRotation = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, 0))
  const upFinger = new T.Quaternion().setFromEuler(new T.Euler(-PI, -0.44, 0))
  const offset = finger.clone().applyQuaternion(upFinger)
  const rootOfBraid = new T.Vector3(),
    toKnot = new T.Vector3(),
    clear = new T.Vector3()
  const unturn = new T.Quaternion(),
    lift = new T.Quaternion()
  return finish((t, g, r) => {
    // Both sets of hands and the one live ball sample the same arc.
    // Preserve its incoming and outgoing velocity into the arm motion.
    const release = 1.67,
      flight = catchTime - release,
      range = separation - 70
    const speed = range / flight,
      up = 240 / flight,
      down = -268 / flight
    function held(r) {
      if (r < 0.34) return [curve(r, 0.34, 76, 55, down), curve(r, 0.34, 35, 30, -speed)]
      if (r < 1.29) {
        const gather = windowed(r, 0.46, 0.95, 1.03, 1.29)
        return [55 + 6 * ease(r, 0.34, 1.29) + 5.7 * gather, 30 + 1.5 * gather]
      }
      return [curve(r - 1.29, 0.38, 61, 90, 0, up), curve(r - 1.29, 0.38, 30, 35, 0, speed)]
    }
    // Derive the owner and local time from the same quotient. At the
    // exact catch, modulo and division can round to opposite passes.
    const volley = root.parent.userData.volley
    const greeting = volley?.mix ?? 0
    const spinning = volley?.owner === 'gustav'
    const holding = greeting > 0 && spinning === receiver
    const beat = (volley?.at ?? t) / catchTime
    const pass = Math.floor(beat)
    const elapsed = (beat - pass) * catchTime
    const v = elapsed + (pass % 2 === Number(receiver) ? 0 : catchTime)
    const until = 2 * catchTime - v
    r.focus = windowed(v, 0.27, 0.48, 0.94, 1.26) + windowed(v, 2.44, 2.87, 4.09, 4.52)
    const cheer =
      windowed(v, 2.54, 3.11, 3.86, 4.56) * (Math.floor((pass + Number(receiver)) / 2) % 3 === 1 ? 1 : r.hello)
    const crouch = windowed(v, -0.23, 0.36, 0.47, 1.01)
    const load = windowed(v, 1, 1.29, 1.31, 1.64)
    const reach = windowed(v, 1.35, 1.71, 1.79, 2.48)
    const track = windowed(v, 1.36, 1.98, 2.16, 2.98) + windowed(until, 0.09, 0.64, 0.83, 1.52)
    const brace = windowed(until, 0.04, 0.41, 0.6, 1.23)
    const dip = until < 0.23 ? ease(0.23 - until, 0, 0.59) : crouch
    const side = receiver ? -1 : 1
    // Receive off centre, gather the ball across the chest, then send
    // it down a new line. The lateral transfer ends before release so
    // both players see the same free-flight position and velocity.
    const lane = throws[pass % throws.length]
    const incoming = throws[(pass + throws.length - 1) % throws.length]
    const across = incoming + (lane - incoming) * ease(elapsed, 0.32, 1.54)
    const take = 1 - windowed(v, 1.86, 2.73, 4.57, 5.98)
    const carry = side * across * take
    body.position.set(
      0.56 * carry + side * (2.3 * load - 2.1 * reach + 0.94 * dip),
      51 - 7 * dip - 5.2 * load + 1.4 * reach - 2.9 * brace,
      2.4 * reach - 1.37 * dip,
    )
    body.rotation.set(
      0.063 + 0.19 * dip + 0.12 * load + 0.06 * brace,
      0.11 * side * (load - dip),
      side * 0.047 * (reach - load) - 0.012 * carry,
    )
    head.rotation.set(
      -0.075 - 0.59 * track + 0.27 * windowed(v, 0.04, 0.32, 0.43, 0.85) - 0.16 * load,
      -0.72 * body.rotation.y,
      0.052 * side * brace,
    )
    if (greeting) {
      body.position.y = lerp(body.position.y, 50.6, greeting)
      body.rotation.x = lerp(body.rotation.x, 0.058, greeting)
      r.focus = lerp(r.focus, holding && spinning ? 0.07 : 0.92, greeting)
      head.rotation.x = lerp(head.rotation.x, holding && spinning ? -0.18 : -0.09, greeting)
      if (holding && spinning) head.rotation.y = lerp(head.rotation.y, -0.09, greeting)
    }
    if (shades) {
      // The frames hang from the folded arm. They leave the shirt a
      // beat after he bends and swing back as the ball leaves his hands.
      const gather = windowed(v, 0, 0.39, 0.47, 1.06)
      const toss = windowed(v, 1.19, 1.58, 1.64, 2.15)
      const rebound = windowed(v, 2.12, 2.29, 2.36, 2.75)
      const arc = gather + 0.67 * toss + 0.17 * rebound
      // The raised shoulder pushes the jersey forward on both sides of the catch.
      const receiving = until < 1.22 ? 1 - ease(until, 0.34, 1.22) : 1 - ease(v, 0, 0.26)
      const lift = 0.205 * arc + 0.09 * (receiving + reach)
      shades.rotation.set(-lift * (1 - greeting), 0, -0.07 * arc * (1 - greeting))
    }
    if (plaits) {
      // Resolve the glance at the visitor before fitting the ribbons to the shoulders.
      rig.settleBody()
      unturn.copy(head.quaternion).invert()
      // Reaction peaks after the knees flex and again after release.
      const bounce = windowed(v, 0.11, 0.46, 0.52, 1.01) + 0.85 * windowed(v, 1.38, 1.69, 1.77, 2.39)
      const follow = 0.11 * sin(7.3 * v - 0.62) * windowed(v, 0.02, 0.27, 1.93, 2.82)
      plaits.forEach((strand, i) => {
        const s = sides[i]
        // The soft ends trail the dip and flick up after release.
        const lag = sin(7.3 * v - 1.04 + 0.22 * s)
        strand.morphTargetInfluences[0] = lag * windowed(v, 0.09, 0.41, 1.94, 2.78)
        strand.rotation.set(
          0.12 -
            0.73 * head.rotation.x -
            0.37 * body.rotation.x +
            0.16 * bounce +
            0.085 * windowed(v, 0, 0.13, 0.19, 0.42) +
            0.71 * follow +
            0.022 * sin(4 * t + s),
          s * 0.09,
          s * (0.055 + 0.105 * bounce) + 0.047 * sin(4.4 * t + 0.47 * s) - 0.56 * body.rotation.z,
        )
        // Test the knot in torso space. When she turns her head, keep the
        // inner braid outside the shoulder without stretching the plait.
        rootOfBraid.copy(strand.position).applyQuaternion(head.quaternion).add(head.position)
        toKnot.set(0, -16.3, -2.5).applyQuaternion(strand.quaternion)
        clear.copy(toKnot).applyQuaternion(head.quaternion)
        const limit = -10.1 + 1.8 * ease(Math.abs(rootOfBraid.x + clear.x), 1, 10)
        const gap = Math.max(0, rootOfBraid.z + clear.z - limit)
        if (gap > 0) {
          const length = clear.length()
          clear.z -= gap
          const ratio = Math.sqrt(Math.max(0, length ** 2 - clear.z ** 2)) / Math.hypot(clear.x, clear.y)
          clear.x *= ratio
          clear.y *= ratio
          clear.applyQuaternion(unturn)
          lift.setFromUnitVectors(toKnot.normalize(), clear.normalize())
          strand.quaternion.premultiply(lift)
        }
      })
    }
    let y,
      z,
      width = 13.32
    if (v <= release) [y, z] = held(v)
    else if (v < release + 0.16) {
      y = curve(v - release, 0.16, 90, 99, up)
      z = curve(v - release, 0.16, 35, 36, speed)
      width = lerp(width, 14, ease(v - release, 0, 0.16))
    } else if (until < 0.14) {
      y = curve(0.14 - until, 0.14, 86, 76, 0, down)
      z = curve(0.14 - until, 0.14, 36, 35, 0, -speed)
      width = lerp(width, 14, ease(until, 0, 0.14))
    } else {
      const lower = ease(v, release + 0.16, 2.8),
        open = ease(until, 0.14, receiver ? 1.22 : 1.04)
      y = 99 - 43 * lower + 30 * (1 - open)
      z = 36 - 24 * lower * open
      width = 14 + 6 * lower - 5.4 * (1 - open)
    }
    // Mirror the grip for Gustav. The ball itself lives in Nina's frame.
    const spinHand = spinning && receiver ? greeting : 0
    const liftBall = greeting ? sin(2.71 * volley.age) : 0
    const level = spinning ? 96 + 0.8 * liftBall : 63 + 0.38 * liftBall
    const forward = spinning ? 36 : 21
    const center = spinning ? -9 : -3
    const gripWeight = until < 0.14 ? 1 - ease(until, 0, 0.14) : 1 - ease(v, release, release + 0.16)
    for (const s of sides) {
      const palm = blend([s * width + carry, y, z], [s * (4 + 6 * sin(t * 7) ** 2), 82, 22], cheer)
      if (greeting) {
        let target = [s * 16, 44, 10]
        if (holding && !spinning) target = [center + s * width, level, forward]
        if (spinHand && s < 0) target = [center - offset.x, level - 11.51 - offset.y, forward - offset.z]
        for (let i = 0; i < 3; i++) palm[i] = lerp(palm[i], target[i], greeting)
      }
      if (spinHand && s < 0) {
        // Wrap the wrist round the lower hemisphere, then uncurl the index.
        const a = (spinHand * PI) / 2
        palm[0] += width * (1 - spinHand - cos(a)) - 0.8 * sin(PI * Math.min(1, spinHand / 0.61))
        palm[1] += (11.51 + offset.y) * (spinHand - sin(a))
      }
      pose(s, [s * 10, 5.6, s * 6], palm, [s, -1, -0.29])
      const q = rig.limbs[s < 0 ? 0 : 1].hand.quaternion
      q.slerp(gripRotation, gripWeight * (1 - (s > 0 ? spinHand : 0)))
      if (spinHand && s < 0) q.slerp(upFinger, spinHand)
    }
    if (ball) {
      const r = elapsed,
        k = Math.max(0, (r - release) / flight)
      const [height, depth] = k ? [90 - 14 * k + 254 * k * (1 - k), 35 + range * k] : held(r)
      ball.position.set(across, height, pass % 2 ? separation - depth : depth)
      // Let the incoming spin settle in the palms. The last part of
      // the wind-up accelerates to the same speed as the free throw.
      const spin = (2 * PI) / flight
      const angle = k
        ? k * PI * 2
        : r < 0.24
          ? curve(r, 0.24, 0, -0.42, -spin, 0)
          : r < release - 0.24
            ? -0.42
            : curve(r - release + 0.24, 0.24, -0.42, 0, 0, spin)
      const tilt = spinning ? 1 - greeting : 1
      ball.rotation.set((pass % 2 ? -1 : 1) * angle * tilt, 0.6, 0.32 * tilt)
      if (volley?.spin) ball.rotateY(volley.spin)
      if (greeting) {
        ball.position.x = lerp(ball.position.x, spinning ? -center : center, greeting)
        ball.position.y = lerp(ball.position.y, level, greeting)
        ball.position.z = lerp(ball.position.z, spinning ? separation - forward : forward, greeting)
      }
      catchBall(elapsed, pass)
    }
    // Fingers open before impact, cup on contact and trail the release.
    const hold = windowed(v, 0, 0.14, release - 0.09, release + 0.09)
    const readyHands = windowed(until, 0, 0.16, 0.53, 1.08) + windowed(v, release - 0.2, release + 0.09, 2.03, 2.46)
    const reply = windowed(v, 2.29, 2.85, 3.48, 4.46)
    r.hands = sides.map((s) => ({
      point: s < 0 ? spinHand : 0,
      targets: spinHand && s < 0 ? [null, null, null, finger] : undefined,
      targetWeight: spinHand,
      curl: 0.23 + 0.19 * spinHand + 0.22 * hold - 0.15 * readyHands,
      spread: 0.81 * readyHands + 0.46 * hold + 0.58 * cheer,
      roll: (0.05 * hold + 0.39 * cheer) * (1 - spinHand),
      bend: (0.18 * dip - 0.29 * reach + 0.17 * cheer * sin(7 * t + s * 0.24)) * (1 - spinHand),
    }))
    r.face = {
      smile: 0.52 * reply + 0.27 * cheer + 0.35 * reach,
      brow: 0.54 * track + 0.33 * brace,
      effort: 0.66 * load + 0.42 * dip,
      y: 0.97 * track - 0.6 * dip,
      jaw: 0.45 * cheer + 0.36 * reach,
    }
    if (receiver) {
      // Follow the lateral transfer, then fix on the spinning panels.
      r.face.x = lerp(0.13 * (carry - body.position.x), -0.44, spinHand)
      r.face.y = lerp(r.face.y, -0.39 + 0.11 * liftBall, spinHand)
      r.face.tilt = 0.42 * spinHand
      r.face.smile += 0.24 * spinHand
    }
  })
}
export function nini(scene, p, scale) {
  const hair = 0x391c1b,
    shirt = 0x159894
  const rig = figure(scene, p, scale, {
    yaw: facing,
    shirt,
    hair,
    skin: 0xedb18e,
    short: true,
    pants: 0x203752,
    trim: ivory,
    shoe: ivory,
    build: 0.92,
  })
  const { head, body } = rig
  jacket(body, shirt, -2)
  for (let j = 0; j < 3; j++) stripe(body, ivory, 5 + 4 * j, 11.94, 9.29, 0.95)
  hairline(head, hair, 5)
  beachCap(head, hair)
  for (const { upper, s } of rig.limbs) jerseyTape(upper, s)
  const plaits = sides.map((s) => {
    const hairTie = rig.part(head, 'Plait', s * 6, 6, -5)
    braid(hairTie, hair, 0, 0, 0, 6, 0.47)
    // The plait loosens below the red knot. Let the individual ends
    // turn back out, with a few copper hairs catching the beach light.
    const loose = hairTie.vertices.length
    for (let j = -3; j <= 3; j++) {
      const u = j / 3
      const length = 6.76 + 1.03 * sin(4.5 * j + s)
      const path = Array.from({ length: 7 }, (_, i) => {
        const t = i / 6
        const fan = 0.83 + 1.92 * t + 0.73 * sin(t * PI)
        const curl = t * t * (1.48 + 1.07 * u) - 0.53 * sin(t * PI)
        return [u * fan + s * curl, -16.4 - length * t + 1.09 * u * u * t + 1.44 * t ** 4,
          -2.86 - 1.38 * t - 0.82 * cos(j * 2.3) * sin(PI * t) - (2.4 + 1.24 * u) * t ** 3,
          0.04 + (1 - t ** 2) * (0.92 + 0.18 * cos(j + i))]
      })
      hairTie.stroke(j % 2 ? hair : 0x542922, path, 1.01, [0, 0, 1], 0.85, 6, 9)
      if (j % 2) hairTie.stroke(0x9e512e, path.map(([x, y, z, w]) => [x, y, z - 0.7 * w, w]), 0.145, null, 1, 4, 8)
    }
    for (const k of sides) {
      hairTie.stroke(0xc32e1b, [[0, -16.1, -3.5], [k * 2.6, -17, -4.8],
        [k * 3.15, -18.8, -5.7, 0.84], [k * 3.71, -19.14, -5.89, 0.49]], 0.82, [0, 0, 1], 0.58)
      hairTie.stroke(0xe74423, [[0, -16, -3.6], [k * 2.34, -14.85, -5],
        [k * 3.22, -16.5, -4.8], [0, -16, -3.8]], 0.72, [0, 0, 1], 0.78)
    }
    hairTie.oval(0xffb638, 0, -16.3, -4.78, 1.15, 1.02, 0.82)

    // Only the ends below the knot flex. Keep the same rigid plait
    // above it so the existing shoulder clearance holds on the turn.
    const flick = new T.BufferAttribute(new Float32Array(hairTie.vertices.length), 3)
    for (let i = loose; i < hairTie.vertices.length; i += 3) {
      const free = ease(-hairTie.vertices[i + 1], 17.3, 23)
      flick.setXYZ(i / 3, 0.59 * s * free, 0.89 * free, -1.26 * free)
    }
    hairTie.geometry.morphTargetsRelative = true
    hairTie.geometry.morphAttributes.position = [flick]
    hairTie.updateMorphTargets()
    return hairTie
  })
  return play(rig, false, { plaits })
}

// Nina's yellow drill cap. Cut both red tapes from the same sections as
// the crown so they stay flush over the turn down to the peak.
function beachCap(head, hair) {
  const red = 0xb72e1d
  const crown = [
    [9.36, 7.86, 8.55, 0, 0.68], [10.12, 8.06, 8.83, 0, 0.9],
    [11.24, 8.18, 8.97, 0.12], [12.07, 8.06, 8.79, 0.17, 0.84],
    [12.58, 8.12, 8.78, 0.23], [14.73, 7.45, 8.05, 0.33],
    [16.33, 5.82, 6.46, 0.28], [17.24, 3.31, 3.78, 0.27],
    [17.51, 1.62, 1.82, 0.23], [17.59, 0.58, 0.64, 0.23],
  ]
  head.loft(0xf3aa1d, crown, 36)
  const at = (a, [y, w, d, z], lift) => [(w + lift) * sin(a), y, z + (d + lift) * cos(a)]
  for (const s of sides) {
    const tape = crown.slice(1, -1).map((row) =>
      [0.42, 1.08, 1.74].map((x) => at(s * Math.asin(x / Math.max(1.85, row[1])), row, 0.13)))
    head.panel(red, tape)
    head.panel(red, tape.map((row) => row.map(([x, y, z]) => [x, y, 0.44 - z])))
    for (const a of [0.86, 2.15, PI - 0.04]) {
      head.stroke(0xd5851c, crown.slice(1).map((row) => at(s * a, row, 0.04)), 0.12)
    }
    for (const a of [1.32, 1.73]) {
      const p = at(s * a, crown[5], 0.02)
      head.oval(0xffcf63, ...p, 0.45, 0.47, 0.43, 0, 7)
      head.oval(0x6f3019, p[0] + s * 0.23, p[1], p[2], 0.31, 0.32, 0.31, 0, 7)
    }
    // Short locks pulled loose above the ears, with tapered sunlit tips.
    head.stroke(hair, [[s * 5, 10, 6], [s * 6.7, 8, 4.1], [s * 6.9, 6.1, 3.6, 0.58],
      [s * 6.93, 5.1, 3.21, 0.34], [s * 6.49, 3.97, 3.68, 0.04]], 0.54)
    head.stroke(0x4c241d, [[s * 7.72, 9.72, 1.5], [s * 7.76, 7.5, -0.6],
      [s * 8.55, 6.8, -3.34, 0.78], [s * 8.84, 5.68, -5.86, 0.08]], 0.25)
  }
  head.oval(red, 0, 17.6, 0.22, 1.34, 0.54, 1.36)
  stripe(head, 0xc47b1e, 9.22, 8.23, 8.94, 1.16)
  stripe(head, 0xffce53, 10.17, 8.29, 9.04, 0.23)
  // Shape the rear opening and its sliding strap on the curved crown.
  const closure = head.vertices.length / 3
  const back = (angle, y, lift) => {
    const i = crown.findIndex(row => row[0] >= y)
    const lo = crown[i - 1], hi = crown[i]
    const f = (y - lo[0]) / (hi[0] - lo[0])
    return at(PI - angle, lo.slice(0, 4).map((x, j) => x + (hi[j] - x) * f), lift)
  }
  const arc = Array.from({ length: 19 }, (_, i) => {
    const a = PI * i / 18
    return [-0.67 * cos(a), 10.88 + 3.14 * sin(a)]
  })
  head.panel(hair, [0, 0.4, 0.7, 1].map(t => arc.map(([a, y]) =>
    back(a, 10.77 + t * (y - 10.77), 0.36))))
  head.stroke(0xfab132, arc.map(([a, y]) => back(a, y, 0.46)), 0.24)
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.15
    head.stroke(0x75402b, [back(a, 11, 0.46), back(a + 0.08, 12, 0.46),
      back(a + 0.03, 13.74 - 5 * a * a, 0.43)], 0.09)
  }
  head.panel(red, [9.64, 10.22, 10.97].map(y =>
    Array.from({ length: 23 }, (_, i) => back(i * 0.08 - 0.88, y, 0.51))))
  for (const side of sides) {
    const buckle = [[0.56, 9.51], [0.79, 9.51], [0.79, 11.21], [0.56, 11.21], [0.56, 9.51]]
    const edging = lift => buckle.map(([a, y]) => back(side * a, y, lift))
    head.stroke(0x672613, edging(0.54), 0.29)
    head.stroke(0xffcf78, edging(0.74), 0.19)
    head.stroke(0xffdd94, [0.53, 0.68, 0.77].map(a => back(side * a, 10.36, 0.8)), 0.135)
  }
  head.userData.capStrap = [closure, head.vertices.length / 3]
  const rim = (f) => Array.from({ length: 25 }, (_, i) => {
    const a = PI * (i / 24 - 0.5)
    const side = sin(a)
    return [(7.38 + 0.67 * f) * side, 11.18 + f * 0.74 - (0.69 + 0.94 * f) * side ** 2,
      2.1 + cos(a) * (5.75 + 4.98 * f)]
  })
  head.panel(0xf4ac20, [rim(0), rim(0.55), rim(1)])
  head.stroke(red, rim(1), 0.36)
  head.stroke(0xffdd82, rim(0.84), 0.086)
}

function jerseyTape(upper, s) {
  // Run the two bands over the cap of the moving sleeve to its knitted cuff.
  for (const z of sides) {
    upper.panel(ivory, [
      [4.37, -1.86], [3.37, 1.97], [1.26, 4.27], [-2, 4.54],
      [-6, 4.29], [-8.6, 4.15], [-11.56, 4.08],
    ].map(([y, x]) => [0.43, 1.77].map((d) => [s * (x + 0.16 - d * d * 0.11), y, z * d])))
  }
}

// Part the crown off centre. Broad waves carry the silhouette, with a
// second, narrower ribbon on the sunward edge of each turn.
function copperWaves(head, hair) {
  head.fabric = [0.57, 0, 0.53]
  head.loft(hair, [
    [9.67, 7.32, 7.4, -0.48], [11.7, 7.39, 7.03, -0.47],
    [13.9, 6.31, 6.38, -0.5], [15.51, 4.42, 4.64, -0.3],
    [16.07, 2.09, 2.4], [16.16, 0.2, 0.2],
  ], 28)
  const colors = [0x9c431f, 0xb95423, 0x87371b, 0xae4820, 0x74301a]
  function wave(i, path, axis, width) {
    const base = colors[i % colors.length]
    head.stroke(base, path, width, axis, 0.66, 8)
    const edge = path.map(([x, y, z, r = 1]) => {
      const d = r * width * 0.64
      return [x + d * axis[0], y + d * axis[1], z + d * axis[2], r]
    })
    head.stroke(i % 3 ? 0xce6a2e : 0xeb9241, edge, width * 0.114, axis, 0.62, 5)
  }
  // The nape ends in loose hooks, higher just over the ears.
  for (let i = 0; i <= 14; i++) {
    const a = 1.27 + i * (2 * PI - 2.54) / 14
    const x = sin(a), z = cos(a)
    const h = 3.35 + 4.88 * ease(z, -0.87, 0.07) + 1.26 * sin(i * 4.7)
    const turn = cos(3.64 * i) * 1.39
    const at = (r, y, u, w) => [r * x + u * z, y, r * z - u * x - 0.42, w]
    wave(i, [
      at(4.38, 13.4, -1.3, 0.65), at(7.38, 11.52, 0.27, 1),
      at(7.96, h + 0.55 * (10 - h), 0.89 + turn, 0.84), at(7.55, h, -0.58, 0.55),
      at(8.51 + 0.61 * cos(i), h - 1.12, -1.6, 0.31), at(9.01, h - 0.56, -1.76 + turn, 0.018),
    ], [x, 0, z], 1.48 + 0.23 * sin(i * 3.62))
  }
  for (const s of sides) {
    // Alternate outward sweeps and short curls which double back into
    // the part. Open a few gaps against the sky at the back of the crown.
    for (let i = 0; i < 7; i++) {
      const z = 5.48 - 1.75 * i
      const y = 16.89 - z * z * 0.094 + 0.77 * sin(i * 4.8 + s)
      const w = 7.7 - z * z * 0.052
      const fall = 3.12 + 1.29 * sin(3.7 * i + s)
      const twist = cos(2.63 * i + s)
      wave(i + 1, [
        [-1.85, y - 2.53, z, 0.42], [s * 2.3 - 1, y, z + 0.88, 1.06],
        [s * 0.72 * w, y - 0.88, z + 1.36 * twist, 1], [s * w, y - fall, z - 0.79 + 0.68 * twist, 0.83],
        [s * (w + 1.29), y - fall - 0.51, z - 2.17, 0.49],
        [s * (w + 1.93 + twist), y - fall + 0.53, z - 2.69, 0.26],
        [s * (w + 1.42 + twist), y - fall + 1.43, z - 1.77, 0.019],
      ], [s * 0.4, 0.91, 0], 1.45 + 0.46 * twist)
    }
    // Open loops over the ridge of the ear.
    for (let i = 0; i < 4; i++) {
      const z = 4.76 - 2.85 * i
      const x = 8.43 - 0.061 * z * z
      const y = 10.63 + sin(4.21 * i + s)
      wave(i + 3, [[s * (x - 2.85), y + 2, z - 1], [s * x, y + 1.35, z + 1.2],
        [s * (x + 0.56), y - 0.52, z + 0.81, 0.88], [s * x, y - 1.41, z - 1.13, 0.64],
        [s * (x + 0.51), y - 0.32, z - 1.98, 0.38], [s * (x + 0.89), y + 0.62, z - 1.04, 0.04]],
        [s, 0, 0], 0.83 + 0.21 * sin(i))
    }
  }
  // Break the part into windblown loops. The fine stroke on the
  // outer edge hooks back against the darker mass of each curl.
  head.userData.crown = head.vertices.length / 3
  wave(3, [[-3, 13, 3.8], [-1.55, 17.5, 3.4], [1.07, 18.83, 2.08],
    [4.61, 17.84, 1.35, 0.74], [6.47, 18.49, 0.92, 0.43],
    [7.49, 18.92, -0.35, 0.21], [7.11, 18.85, -1.39, 0.02]], [0, 0.73, 0.69], 1.18)
  wave(0, [[-3.4, 14.5, 2.6], [-2.6, 17.14, 3.7], [-3.8, 17.47, 4.9, 0.93],
    [-4.32, 16.49, 6.05, 0.94], [-4.2, 15.61, 6.86, 0.56],
    [-3.43, 14.6, 7.81, 0.32], [-2.1, 14.33, 8.16, 0.017]], [0, 0.78, 0.63], 0.86)
  wave(1, [[-1.83, 14.59, 4.12], [-2.61, 16.71, 4.53], [-0.28, 18.26, 4.85, 0.98],
    [2.15, 17.86, 5.46, 0.88], [2.38, 16.21, 6.72, 0.63], [1.35, 14.77, 7.63, 0.28],
    [0.26, 14.96, 8.05, 0.03]], [0, 0.49, 0.87], 0.92)
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const z = 4.52 - 3.23 * i
      const y = 12.81 + 1.55 * cos(3.61 * i + s)
      const twist = 1.26 * sin(3.67 * i - s)
      const out = 10.24 + 1.05 * sin(i * 4.82 + s)
      wave(i + 3, [
        [s * 3.5, 14.61, z, 0.71], [s * 6.88, y + 2.24, z + 0.94, 1.12],
        [s * 8.43, y, z + 0.17, 0.87], [s * out, y - 0.31 + 0.5 * twist, z - 1.18, 0.63],
        [s * (out + 0.76), y + 0.63 + twist, z - 1.98, 0.34],
        [s * (out + 0.21), y + 0.81 + 1.32 * twist, z - 2.76, 0.022],
      ], [s * 0.47, 0.88, 0], 0.93 + 0.15 * sin(i * 4.13))
    }
  }
  // The forelock and both sideburns spring back on a catch.
  head.userData.fringe = head.vertices.length / 3
  wave(3, [[-2.3, 13, 4], [-0.6, 15.18, 6.4], [2.83, 14.51, 6.8],
    [3.36, 12.72, 7.42], [1.84, 10.68, 7.78, 0.59], [2.18, 9.41, 7.76, 0.34],
    [3.52, 9.43, 7.25, 0.04]], [0, 0, 1], 1.33)
  wave(2, [[-1.44, 13, 5], [-2.69, 13.2, 7.19], [-3.37, 11.46, 7.49, 0.85],
    [-5.71, 10.08, 6.33, 0.57], [-6.83, 10.62, 5.26, 0.025]], [0, 0, 1], 1.23)
  for (const s of sides) {
    wave(1, [[s * 3, 13, 5.1], [s * 5.88, 12.68, 5.69], [s * 6.57, 10.55, 4.54],
      [s * 6.29, 8.83, 4.51, 0.64], [s * 7.17, 8.04, 3.72, 0.45],
      [s * 7.11, 6.89, 2.41, 0.025]], [s * 0.77, 0, 0.64], 1.07)
  }
  head.fabric = null
}

// Hook the folded sunglasses through the collar, clear of the sun print.
function seasideShades({ body: jersey, part }) {
  const frames = part(jersey, 'Sunglasses', 4.5, 35, 4)
  const sea = new T.Color(0x288f97)
  const sand = new T.Color(0xe5ae6c)
  const tint = new T.Color()
  const at = (x, y, lift = 0.54) => [x, y, jersey.chest(x, y) + lift + 0.77 + 0.64 * ease(y, 27, 30)]
  frames.fabric = [0.27, 0.58, 0.09]
  frames.stroke(ink, [[4.5, 35, 4], [5.64, 34.2, 5.29], at(6.21, 31.2), at(6.77, 30.69, 0.87)], 0.34)
  frames.stroke(gold, [at(7.3, 27.5), at(8.6, 25.02), at(9.05, 22.57)], 0.26)
  for (const [x, y] of [[7.18, 28.1], [9.43, 21.94]]) {
    const lens = (a, r, lift) => at(x + r * 2.19 * cos(a), y + r * (2.97 * sin(a) + 0.57 * cos(a)), lift)
    const rings = [0.001, 0.35, 0.66, 0.83, 0.93, 1]
    frames.grid(rings.length, 32, (j, i, a) => {
      const horizon = rings[j] * (sin(a) - 0.12 * cos(a))
      tint.setHex(0x112d3c).lerp(sea, ease(horizon, -0.15, 0.59))
      tint.lerp(sand, 0.52 * Math.exp(-((horizon + 0.22) ** 2) * 26))
      return frames.vertex(j === 5 ? gold : j === 4 ? ink : tint, ...lens(a, rings[j], 1.29 - 0.12 * j))
    })
    frames.stroke(gold, Array.from({ length: 23 }, (_, i) => lens(i * PI / 11, 1, 0.67)), 0.17)
    frames.stroke(0x8ddecf, [at(x - 1, y + 0.83, 1.16), at(x, y + 1.46, 1.13),
      at(x + 1.23, y + 1.79, 1.02)], 0.16)
  }
  // Fit in jersey coordinates before moving the origin to the hook.
  fitCoat(frames, 'Gus')
  const v = frames.vertices
  for (let i = 0; i < v.length; i += 3) {
    v[i] -= frames.position.x
    v[i + 1] -= frames.position.y
    v[i + 2] -= frames.position.z
  }
  return frames
}

// A single knitted tube from the turned cuff up to the shoulder. The
// cream piping goes over the cap, bending with the arm on a return.
function sunsetSleeve(arm, side) {
  const rows = [
    [-13.24, 4.16, 4.1, 0.49], [-13.36, 4.89, 4.74, 0.83],
    [-13.15, 4.98, 4.79, 1.04], [-12.62, 5, 4.82, 1], [-12.46, 5, 4.82, 1],
    [-11.67, 5, 4.82, 0.9], [-11.54, 5, 4.82, 1], [-11.14, 4.98, 4.8, 1.05],
    [-10.88, 4.74, 4.61, 0.69], [-10.14, 4.8, 4.66, 0.92],
    [-8.92, 4.88, 4.71, 1], [-7.52, 4.97, 4.82, 0.78],
    [-5.3, 5.24, 5.09, 1], [-2.4, 5.48, 5.34, 1], [1.08, 5.25, 5.14, 1],
    [2.83, 4.48, 4.6, 1, 1.02], [3.82, 3.16, 3.47, 1, 2.06],
    [4.32, 2.08, 2.4, 0.93, 2.56], [4.48, 0.68, 0.78, 0.76, 2.9],
  ]
  arm.grid(rows.length, 48, (i, j, a) => {
    const [y, width, depth, shade, tuck = 0] = rows[i]
    const cuff = i < 8
    const rib = cos(16 * a)
    const fold = cos(4 * a + side + y * 0.13) + 0.53 * sin(7 * a - y * 0.21)
    const r = 1 + (cuff ? 0.012 * rib : 0.027 * fold)
    const outside = side * sin(a)
    const seam = Math.abs(cos(a))
    const facing = i === 4 || i === 5 ? 0xb03821 : ivory
    const stripe = outside < 0 ? 0xe76522 : seam < 0.16 ? 0xb03821 : seam < 0.34 ? ivory : 0xe76522
    const tone = shade * (1 + (cuff ? 0.14 * rib : 0.13 * fold))
    return arm.vertex(cuff ? facing : stripe, r * width * sin(a) - side * tuck,
      y + 0.095 * fold, r * depth * cos(a), tone)
  }, true, true)
  arm.fabric = null
}

export function gus(scene, p, scale) {
  const hair = 0x74351e,
    shirt = 0xe76522
  const rig = figure(scene, p, scale, {
    yaw: facing + PI,
    sleeveCap: sunsetSleeve,
    shirt,
    hair,
    skin: 0xe9a67c,
    short: true,
    trim: ivory,
    pants: 0x4b593c,
    shoe: 0xc53623,
    build: 1.11,
    brow: 0x703620,
  })
  jacket(rig.body, shirt, -4, 1.12)
  const { head, body } = rig
  copperWaves(head, hair)
  const shades = seasideShades(rig)
  // Lay the rays on the fitted chest, including the fold under the collar.
  const sun = (a, r, lift) => {
    const x = cos(a) * r,
      y = 20 - sin(a) * r
    return [x, y, body.chest(x, y) + lift]
  }
  for (let i = 0; i < 12; i++) {
    const a = (PI * i) / 6
    body.panel(0xffdc78, [
      [sun(a - 0.14, 5.66, 0.21), sun(a + 0.14, 5.66, 0.21)],
      [sun(a - 0.047, 8.21, 0.25), sun(a + 0.047, 8.21, 0.25)],
    ])
  }
  const dyes = [0xffeda3, 0xffdc62, 0xffc347, 0xb4421d, 0xfcd466]
  const rings = [0.002, 2.9, 4.18, 4.55, 4.89, 5.12]
  body.grid(rings.length, 28, (j, i, a) => body.vertex(dyes[Math.max(0, j - 1)], ...sun(a, rings[j], 0.27)))
  return play(rig, true, { shades })
}
