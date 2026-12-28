import { pinnedCurls, readingGlasses, atlasTie } from './mira.js'
import { bracelet, earDrop, fingerWaves, necklace } from './selma.js'
import { Vector3, Quaternion, Euler, Float32BufferAttribute } from 'three'
import {
  figure,
  grip,
  blend,
  fold,
  stripe,
  earring,
  hairline,
  lapels,
  box,
  sides,
  ivory,
  ink,
  gold,
  PI,
  cos,
  sin,
  ease,
  windowed,
  lerp,
  once,
  settle,
} from './workshop.js'
import { depth, point } from '../navigation.js'
import { municipalAtlas } from './atlas.js'
import { studioChannel, studioWaves, monitorDetails, monitorMotion } from './broadcast.js'
import { ivoryFan } from './ivory-fan.js'
import { stageFedora } from './millinery.js'

// At the end of the reading table. The leaf hinges at the sewn spine.
// Mira lets the plate fall away once it passes the vertical.
export function mira(scene, person, scale) {
  const skin = 0xeab091,
    hair = 0x291c1c,
    shirt = 0x983922
  const { body, head, part, root, limbs, pose, finish } = figure(scene, person, scale, {
    hip: 32,
    yaw: 1.04,
    rest: 24.94,
    skin,
    hair,
    shirt,
    pants: 0x333d4c,
    trim: 0xeda550,
    shoulder: 12,
    build: 0.94,
    shoe: 0x702922,
    nose: 1.32,
    jaw: 4.28,
    browSize: 0.55,
    mouth: 0xa13f3e,
  })
  body.loft(
    shirt,
    [
      [-3, 12, 9],
      [2, 11.8, 8],
      [4, 11, 8, 0, 0.74],
      [12, 10, 7],
      [21, 13.2, 10.34, 1],
      [29, 14, 8.52],
      [33, 5.4, 5.9],
    ],
    24,
    fold,
  )
  for (let j = 0; j < 3; j++) stripe(body, 0xefac51, 4 + j * 1.32, 11.64, 8.63, 0.62)
  // A folded rib knit collar. Roll the last row back into the neckline.
  body.loft(
    0xa53821,
    [
      [29.6, 6.44, 7, 0.38, 0.64],
      [31, 7.73, 7.52, 0.41, 1.03],
      [34.6, 7.08, 7.26, 0.5, 1.07],
      [35.8, 6.44, 6.68, 0.56, 1.26],
      [36, 5.94, 6.27, 0.64, 0.83],
      [35.4, 4.76, 5.07, 0.68, 0.48],
    ],
    80,
    (v, a) => {
      v[1] += 0.49 * sin(2 * a + 0.3) - 0.37 * cos(a)
      v[3] *= 0.93 + 0.36 * cos(40 * a)
    },
  )
  atlasTie(body)
  pinnedCurls(head, hair)
  // Cut the braid and its embroidery on the same pleats. Give the silk
  // extra room over the high sweep opposite the knot.
  const bandPoint = (a, v, lift = 0) => {
    const height = cos(a)
    const roll = 0.49 * Math.exp(-(((a - 0.83) / 0.47) ** 2))
    const r = 9.94 + 0.19 * cos(v * 5.9 + a * 0.7) + 0.12 * sin(5 * a)
      - 2.68 * (1 - ease(height, -0.18, 0.45)) + roll + lift
    return [
      r * sin(a),
      8.46 + (r + 0.62) * height,
      2.68 - 4.26 * height + v * (1.22 + 1.46 * height) + 0.32 * sin(3 * a),
      0.9 + 0.21 * cos(v * 6.2 + 0.7 * a),
    ]
  }
  const band = (v, inset) =>
    Array.from({ length: 49 }, (_, i) => bandPoint((i / 48 - 0.5) * PI, v, inset))
  const ribbon = head.vertices.length / 3
  const pleats = [-1, -0.84, -0.55, -0.24, 0, 0.24, 0.55, 0.84, 1].map((v) => band(v, 0))
  head.panel(0xe3942d, pleats)
  head.userData.ribbon = [ribbon, head.vertices.length / 3]
  for (const s of sides) {
    head.panel(0x95401e, [band(s, -0.42), band(s, 0)])
    head.stroke(0x9e461c, band(s * 0.74), 0.21)
    head.stroke(0xffde86, band(s * 0.89), 0.18)
  }
  // Repeat the diamond in her sweater with a tiny turquoise centre.
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.282
    const diamond = (tone, width, span, lift) => {
      head.grid(5, 3, (i, k) => {
        const t = (i - 2) / 2
        const x = (k - 1) * width * (1 - 0.96 * Math.abs(t))
        return head.vertex(tone, ...bandPoint(a + x, span * t, lift))
      }, false)
    }
    diamond(0x92401c, 0.123, 0.66, 0.078)
    diamond(0xffdf91, 0.087, 0.46, 0.117)
    diamond(0x22645d, 0.044, 0.25, 0.16)
  }
  for (const s of sides)
    head.stroke(
      0xe79b38,
      [
        [-8.52, 11.66, 1.86, 0.43],
        [-9.62, 11.72 + s * 1.66, 1.86 - s * 1.09],
        [-9.8, 11.4 + s * 2.44, 1.68 - s * 2.03, 0.61],
        [-9.2, 11.4 + s * 1.31, 1.92 - s * 1.95, 0.31],
      ],
      1.26,
      [1, 0, 0],
      0.56,
    )
  head.oval(0xf3ac49, -9.41, 11.41, 1.67, 1.16, 1.08, 1.27)
  head.oval(0x532533, -9.85, 11.6, 2.41, 1.09, 1.19, 0.63)
  head.oval(0x5dc1b1, -10.04, 11.72, 2.74, 0.8, 0.87, 0.5)
  head.oval(ivory, -10.14, 12.04, 3.12, 0.22, 0.21, 0.18)
  readingGlasses(head)
  for (const s of sides)
    earring(head, s * 7.16, 2.66, 1.1, () => {
      // A turned wire catches the reading lamp on its outer edge. Set the
      // turquoise into the bottom of the hoop, clear of the ear.
      const x = s * 7.16
      const arc = (a, b, r, steps = 22) => Array.from({ length: steps + 1 }, (_, i) => {
        const u = a + (b - a) * i / steps
        return [x + 1.57 * cos(u), 0.3 + 2.36 * sin(u), 1.1 + s * 0.52 * cos(u) + r]
      })
      head.stroke(0x8e4620, arc(0, 2 * PI, 0), 0.265)
      head.stroke(gold, arc(0, 2 * PI, 0.14), 0.18)
      head.stroke(ivory, arc(0.21, 1.2, 0.29, 5), 0.073)
      head.stroke(0xffcf78, arc(2.68, 4.19, 0.29, 7), 0.088)
      head.oval(0xb36924, x, -1.49, 1.14, 0.96, 1.19, 0.58, 0, 9)
      head.oval(0x124744, x, -1.41, 1.38, 0.86, 1.06, 0.59, 0, 9)
      head.oval(0x44b7ac, x, -1.31, 1.55, 0.69, 0.89, 0.53, 0, 9)
      head.oval(0xffedc6, x - 0.17, -0.93, 2, 0.2, 0.19, 0.13, 0, 6)
    })
  // The reading lamp falls across the back of the pointing hand. Keep the
  // palm in the shadow of the book, with warm light along each knuckle.
  for (const { hand, s } of limbs) {
    const { vertices, pigment, userData: { digits } } = hand
    for (let i = 0; i < vertices.length; i += 3) {
      const x = s * vertices[i], y = vertices[i + 1], z = vertices[i + 2]
      const finger = i >= 3 * digits[0] && i < 3 * digits[4]
      const joint = Math.exp(-1.7 * (y + 1.46) ** 2)
      const web = finger ? cos(PI * z / 1.19) ** 4 : 0
      const cuff = ease(y, 1, 3.1)
      const back = ease(x, 0.28, 1.42)
      const ridge = sin(PI * z / (1.19 - 0.12 * ease(y, -1.2, 2.8))) ** 2
      const palm = (1 - back) * (s < 0 ? 0.23 : 0.16)
      const bone = back * (0.33 * ridge - 0.17)
      const shadow = (1 - palm) * (1 - 0.45 * cuff) * (1 - 0.46 * web)
      const warm = 0.39 * joint + 0.21 * ease(-y, 1, 4.9) + 0.16 * cuff
      const pad = ease(-y, 3.32, 4.86) * (s < 0 ? 0.07 : 0.13)
      const value = (0.96 + bone) * shadow + pad
      pigment[i] *= value
      pigment[i + 1] *= value * (1 - 0.48 * warm)
      pigment[i + 2] *= value * (1 - 0.77 * warm)
    }
  }
  const { book, page, leaf, shade } = municipalAtlas(part, root, limbs[1].hand)
  const support = sides.map((s) =>
    new Quaternion()
      .setFromEuler(new Euler(-0.1, 0, -s * 0.43, 'ZYX'))
      .multiply(new Quaternion(-0.5, -s * 0.5, -s * 0.5, 0.5)),
  )
  const catchPage = new Quaternion()
    .setFromEuler(new Euler(-0.16, 0.05, 0, 'ZYX'))
    .multiply(new Quaternion(-0.5, -0.5, -0.5, 0.5))
  const notes = [-0.2, -0.16, -0.1, -0.06]
  const finger = new Quaternion().setFromEuler(new Euler(-0.53, 0, -1.17, 'ZXY'))
  const pad = new Vector3(-1.3, -5, 1.65).applyQuaternion(finger)
  // The reader sits facing across the table, with the usual approach
  // behind her shoulder. Let the shoulders carry the end of that look.
  const vertical = new Vector3(0, 1, 0)
  const carry = new Quaternion()
  let bearing = 0,
    approach = 0,
    target = 0,
    answering = false,
    elapsed = 0
  const animate = finish((t, g, r) => {
    const u = t % 10.7,
      turn = ease(u, 6.3, 7.57),
      lift = sin(PI * turn)
    const cycle = t % 32.1
    const rest = windowed(cycle, 11, 12.76, 14.59, 15.88)
    // Pause over the far shore, then retrace the route more slowly
    // after the next two page turns.
    const trace = windowed(cycle, 1.22, 2.13, 5.12, 5.93) + windowed(cycle, 23.52, 24.6, 26.87, 27.29)
    const retrace = windowed(cycle, 2.81, 3.54, 3.8, 4.96) + windowed(cycle, 24.64, 25.43, 26.01, 27.03)
    const peek = rest + windowed(u, 8.1, 8.8, 9.57, 10.66)
    const read = windowed(u, 0.54, 2.61, 2.79, 3.14) + windowed(u, 3.24, 5.58, 6.31, 7.42)
    const pinch = windowed(u, 6.01, 6.58, 7.05, 8.05)
    const behind = ease(Math.abs(bearing), 1.28, 2.44)
    const welcome = Math.min(1, 3.55 * r.hello + 1.72 * r.linger)
    const desire = behind * (answering ? 1 : welcome)
    // The eyes move first. Let the binding catch up with the shoulders.
    target = lerp(target, (bearing < 0 ? -1 : 1) * desire, 1 - Math.exp(-elapsed * 6.55))
    approach = lerp(approach, target, 1 - Math.exp(-elapsed * 6.55))
    // Look down before the finger finds the route, and stay with the
    // paper through the following turn instead of glancing up in the gap.
    const studying = windowed(cycle, 0.72, 1.96, 7.19, 8.36) + windowed(cycle, 23.03, 24.31, 28.61, 29.76)
    const turning = windowed(u, 5.21, 6.39, 7.18, 8.33)
    const glance = approach * (1 - Math.max(0.86 * studying, turning))
    const weight = Math.abs(glance)
    const pivot = 0.79 * glance
    const side = glance < 0 ? -1 : 1
    r.focus = 1 - 0.91 * pinch - 0.71 * retrace
    r.aim = lerp(r.aim, 2.39 * side, weight)
    r.watch = Math.max(r.watch, weight)
    r.eyes = lerp(r.eyes, side, weight)
    body.rotation.set(
      0.19 - 0.12 * peek + 0.064 * lift - 0.15 * weight,
      -0.109 * lift + pivot,
      0.035 * read + 0.043 * glance,
    )
    head.rotation.set(
      0.5 - 0.62 * peek + 0.08 * read,
      0.19 * read - 0.35 * retrace - 0.142 * lift + g * peek,
      -0.11 + 0.066 * lift,
    )
    leaf(u, turn, lift)
    // Open the elbows and carry the binding away from the pullover as
    // the loose page sweeps back toward Mira's chest.
    book.position.z = 25.8 + 7.3 * lift - 1.2 * peek + 1.6 * pinch
    book.position.y = 51 + 0.34 * sin(1.61 * t) - 1.2 * pinch - 1.47 * peek
    book.rotation.set(1.43 - 0.36 * lift - 0.47 * peek, 0.041 * read, -0.06 * pinch)
    // Carry the binding with her, keeping all the grips in book space.
    carry.setFromAxisAngle(vertical, 0.56 * pivot)
    book.position.x = 0
    book.position.applyQuaternion(carry)
    book.quaternion.premultiply(carry)
    const reach = pinch + trace
    pose(-1, [-6, 5.6, 21, -0.16], grip(book, -14.99, -4.6, 2.18 + 0.04 * reach))
    head.rotation.y += 0.145 * glance
    head.rotateX(-0.192 * weight)
    limbs[0].hand.quaternion.multiplyQuaternions(book.quaternion, support[0])
    const release = ease(u, 6.98, 7.12)
    const sweep = new Quaternion().setFromEuler(new Euler(0, Math.min(page.rotation.y, 1.99), 0))
    const edge = new Vector3(14.34 - 0.38 * lift * lift + 1.34 * release, 0.9, 1.12 + 0.8 * lift)
      .applyQuaternion(sweep)
      .add(page.position)
    const line = new Vector3(9 - 15 * retrace, 0.33, -2.62).sub(pad)
    // Slide out from under the cover before crossing its edge. On the
    // return the wrist travels around the board in the reverse order.
    const far = ease(reach, 0.24, 1)
    const goal = trace ? line : edge
    const outside = windowed(reach, 0, 0.27, release || trace ? 0.6 : 0.89, 1)
    const palm = grip(
      book,
      lerp(14.99, goal.x, far) + 5.3 * outside,
      lerp(-4.6, goal.y, reach),
      lerp(2.18, goal.z, ease(reach, 0.23, 0.71)) + 0.32 * outside - 1.39 * sin(PI * far) * trace,
    )
    pose(1, [5, 5.6, 23, 0.14], palm, [1, -0.75 + 0.85 * trace + 0.24 * pinch, -0.65])
    limbs[1].hand.quaternion
      .copy(support[1])
      .slerp(trace ? finger : sweep.multiply(catchPage), far)
      .premultiply(book.quaternion)
    r.face = {
      brow: 0.43 * peek,
      smile: 0.33 * rest,
      effort: 0.39 * read,
      x: (1 - peek) * (1.32 * read - 0.64),
      y: -0.68 * (1 - peek),
    }
    r.hands = [
      // Fan the supporting fingers under the cover as the other hand
      // leaves it. Keep the index pad just beneath the front board.
      { curl: 0, pinch: 0.2, notes, spacing: 0.08 + 0.22 * reach - 0.05 * peek },
      {
        point: trace,
        curl: 0.39 * trace,
        pinch: 0.2 * (1 - trace) + 0.08 * pinch,
        notes: trace ? notes.map((n) => n * (1 - trace)) : notes,
      },
    ]
  })
  return (time, dt, p, active, facts, reduced) => {
    const dx = p.x - 512 - root.position.x
    const dz = depth(p) - root.position.z
    const angle = Math.atan2(dx, dz) - root.rotation.y
    bearing = Math.atan2(sin(angle), cos(angle))
    answering = active && !reduced
    elapsed = Math.min(dt, 0.15)
    if (reduced) approach = target = 0
    const result = animate(time, dt, p, active, facts, reduced)
    shade()
    return result
  }
}

// The second microphone, at the end of the desk, and where a man stands to it.
// Nobody has spoken into it in her time. `facts.air` is 'mark' while she holds
// him there with a hand up and watches the clock, and 'live' once she has
// dropped it. Then she rides the fader, and looks at him and not at the needles.
const announcer = point(546, 432),
  spare = point(604, 392)
const onAir = (facts) => facts?.air === 'mark' || facts?.air === 'live'
export function oona(scene, person, scale) {
  const skin = 0xe2aa87,
    hair = 0x2b191a,
    shirt = 0x243754
  const { root, seatShadow, body, head, part, limbs, pose, settleBody, finish } = figure(scene, person, scale, {
    hip: 36,
    yaw: 2.32,
    skin,
    hair,
    shirt,
    pants: 0x722e27,
    build: 0.96,
    trim: 0xc38c48,
    shoe: ivory,
    lace: ink,
    jaw: 4.88,
    brow: 0x301915,
    mouth: 0x933e3b,
    nose: 1.06,
    cheek: 6.16,
  })
  body.loft(
    shirt,
    [
      [-3, 12.9, 8.92],
      [1, 13.1, 8.6],
      [4, 11, 7.9],
      [6, 12.93, 9.5],
      [9, 12.6, 8.6, 0, 0.7],
      [20, 13.5, 10.3, 1],
      [27, 15.46, 8.8],
      [31, 12, 7.41],
      [33, 5.61, 5.21],
    ],
    24,
    fold,
  )
  const phones = part(body, 'Monitor set')
  const hang = settle(1.37)
  let position = 0
  stripe(body, 0xce9a56, 2, 13.29, 9.28, 1.42)
  for (const { s, upper } of limbs) {
    for (const y of [-13, -10]) stripe(upper, 0xd19850, y, 4.65, 5.35, 1.2)
    phones.oval(ink, s * 7.24, 5, 0, 2.95, 5.2, 4.34)
    phones.oval(0x24222a, s * 9.04, 5, 0.14, 1.98, 4.22, 3.8)
  }
  hairline(head, hair, 9)
  const curl = studioWaves(head, part, hair)
  // A split steel spring carries the stitched pad. Both sliders ride
  // with the yokes as the cups turn from her ears to her collar.
  for (const f of sides) {
    const z = f * 1.03
    phones.stroke(0xd4af74, [
      [-9.36, 9.16, z + 0.17], [-9.28, 12.7, z], [-6.09, 15.98, z],
      [0, 17.15, z], [6.09, 15.98, z], [9.28, 12.7, z], [9.36, 9.16, z + 0.17],
    ], 0.21, undefined, 1, 6, 30)
  }
  const arch = [
    [-7.15, 15.2, 0, 0.55], [-5.5, 16.25, 0, 0.88], [-2.5, 16.97, 0],
    [0, 17.13, 0], [2.5, 16.97, 0], [5.5, 16.25, 0, 0.88], [7.15, 15.2, 0, 0.55],
  ]
  phones.stroke(0x523027, arch, 0.95, [0, 0, 1], 2.18, 10, 32)
  for (const s of sides) {
    phones.stroke(0xd59b57, arch.map(([x, y, , k = 1]) => [x, y + 0.49 * k, s * 1.63 * k, k]), 0.15)
    phones.oval(0x202127, s * 9.21, 11.12, 0.1, 0.74, 1.35, 1.68, 0, 8)
    phones.oval(0xe1b472, s * 9.88, 11.12, 0.1, 0.32, 0.58, 0.62, 0, 6)
    for (let i = 0; i < 8; i++) {
      const x = (i + 0.42) * 0.74
      const y = 17.979 - 0.032 * x * x
      phones.stroke(0xd4a666, [[s * x, y, 0.93], [s * (x + 0.39), y - 0.028 * x, 0.93]],
        0.11, undefined, 1, 5, 1)
    }
  }
  for (const s of sides) {
    for (const f of [-1, 1])
      phones.stroke(
        0x94724c,
        [
          [s * 9.4, 9.6, 0.2],
          [s * 10.6, 9, 0.2 + f * 2.3],
          [s * 11.1, 7.2, 0.2 + f * 3.5],
          [s * 10.7, 5.2, 0.2 + f * 3.7],
        ],
        0.32,
      )
    phones.oval(0x94724c, s * 9.4, 9.5, 0.2, 0.75, 0.95, 0.95)
  }
  head.oval(hair, 0, 9, -8, 4, 4, 5)
  // The ponytail is a gathered bundle: tight where it leaves the knot,
  // fullest a hand below the tie and tapering to a soft, uneven point.
  // Five fat tubes in a row read as a flat striped slab.
  const tail = part(head, 'Ponytail', 0, 8.1, -12.15)
  const fall = [
    [10, -9.5, 1.2, 0.5],
    [7.5, -12.6, 2.3, 1],
    [2, -13.2, 2.9, 1],
    [-4, -12.3, 2.3, 0.85],
    [-9.6, -12.7, 0.7, 0.18],
  ]
  for (let j = 0; j < 17; j++) {
    const outer = j < 12,
      a = outer ? (j / 12) * 2 * PI : ((j - 12) / 5) * 2 * PI + 0.4,
      r = outer ? 1 : 0.42
    tail.stroke(
      j % 4 === 1 ? 0x442321 : hair,
      fall.map(([y, z, w, size], i) => [
        r * w * sin(a),
        y - tail.position.y + (i === 4 ? 1.1 * cos(j * 2.7) : 0),
        z - tail.position.z + 0.62 * r * w * cos(a),
        size,
      ]),
      0.98,
      undefined,
      1,
      7,
    )
  }
  // Looser locks turn back on themselves below the orange tie.
  for (let j = 0; j < 8; j++) {
    const a = j * PI / 4
    const x = sin(a), z = cos(a)
    const path = [[x, 0, z, 0.28], [3.1 * x, -3, 3.3 * z - 2],
      [3.72 * x, -6, 3.1 * z - 2.9], [2.36 * x, -10, 2.74 * z - 1.1],
      [2.6 * x, -14, 2.27 * z - 2.3, 0.76], [1.43 * x, -18 + z, 2.1 * z - 1.17, 0.48],
      [1.72 * x, -21 + 2.5 * x, z - 2.86, 0.05]]
    tail.stroke(j % 3 ? hair : 0x462620, path, 1.15, [x, 0, z], 0.72, 7)
    if (j % 2) tail.stroke(0x784734, path.map(([u, y, v, w = 1]) => [u + 0.82 * w * x, y, v + 0.82 * w * z, w]), 0.092)
  }
  // Gather the sweep of hair into the band, fixed to the scalp above
  // the point where the loose bundle can swing.
  for (let j = 0; j < 22; j++) {
    const a = j * PI / 11 + 0.047 * sin(4.35 * j)
    const x = cos(a), y = sin(a)
    const strand = [
      [6.16 * cos(a + 0.41), 8.8 + 5.28 * sin(a + 0.41), -4.1, 0.43],
      [4.41 * cos(a + 0.27), 9.2 + 4.12 * sin(a + 0.27), -6.24, 0.62],
      [3.83 * x, 9.23 + 3.68 * y, -8.89 + 0.29 * sin(j * 4.2)],
      [2.96 * x, 8.71 + 2.6 * y, -10.71 - 0.64 * y, 0.84],
      [1.97 * x, 8.08 + 1.22 * y, -12.21 - 1.05 * y, 0.32],
    ]
    head.stroke(j % 4 ? hair : 0x382020, strand, 0.76 + 0.11 * sin(j * 3.1), [x, y, 0], 0.69, 6, 8)
    if (j % 3 === 1) head.stroke(0x643627, strand.map(([u, v, w, s = 1]) =>
      [u + 0.48 * x * s, v + 0.48 * y * s, w - 0.24 * s, s]), 0.084)
  }
  // Folded silk with a narrow woven selvedge.
  const wrap = (offset, radius) => Array.from({ length: 25 }, (_, j) => {
    const a = j * PI / 12
    const k = radius + 0.14 * sin(7 * a)
    return [k * cos(a), 8.1 + 0.78 * k * sin(a) + offset * 0.62, -12.15 - 0.62 * k * sin(a) + offset * 0.78]
  })
  head.stroke(0xa7381c, wrap(0, 2.76), 0.96, undefined, 1, 7, 32)
  head.stroke(0xe46224, wrap(0.55, 3.05), 0.61, undefined, 1, 7, 32)
  head.stroke(0xf6b34c, wrap(-0.56, 3.43), 0.19, undefined, 1, 5, 32)
  head.oval(0xc94a19, -3.42, 8.55, -12.11, 1.53, 1.47, 1.61)
  for (const s of sides) {
    const ribbon = [[-3.4, 8.41, -12.12, 0.62], [-4.72, 8.7 + s, -12.83],
      [-5.93, 8.57 + 1.66 * s, -13.46, 1.29], [-6.74, 8.87 + 2.14 * s, -13.74, 0.24]]
    head.stroke(s > 0 ? 0xef762d : 0xba411c, ribbon, 1.08, [0, 0, 1], 0.39, 8)
    head.stroke(0xffbd55, ribbon.map(([x, y, z, r = 1]) => [x, y, z - 0.38 * r, r]), 0.12)
  }
  const cord = part(body, 'Coiled monitor lead')
  cord.stroke(
    ink,
    Array.from({ length: 53 }, (_, i) => [
      -8 - 6 * sin(i * 0.08) + 0.64 * cos(2 * i),
      40 - i * 0.88,
      -4 - 0.17 * i + 0.65 * sin(2 * i),
    ]),
    0.27,
  )
  // Stretch about the fixed end under the desk as the set moves.
  const lead = (i) =>
    new Vector3(-8 - 6 * sin(i * 0.08) + 0.64 * cos(2 * i), 40 - i * 0.88, -4 - 0.17 * i + 0.65 * sin(2 * i))
  const foot = lead(52),
    span = lead(0).sub(foot),
    slack = span.length()
  span.normalize()
  const reach = new Vector3(),
    swing = new Quaternion()
  const timer = studioTimer(limbs[0].lower, part)
  monitorDetails(phones, limbs)
  const headset = monitorMotion(body, head, phones, limbs[0].hand)
  const channel = studioChannel(root, part, limbs[1].hand, seatShadow)
  // The knot stays under the tie while the ends lag each head turn.
  let lastYaw,
    lastTime,
    sway = 0
  const turnTo = settle(0.9),
    dropped = once()
  let air,
    turned = 0,
    thrown = null,
    before = null
  // The painted swivel chair faces the right bank of the mixing board.
  const update = finish((t, g, r) => {
    timer(t)
    // Her own round of the desk stops for as long as somebody is on the air.
    const down = ease(position, 0.25, 0.78)
    const talking = ease(position, 0, 0.32)
    const free = (1 - ease(turned, 0, 0.5)) * (1 - talking),
      there = ease(turned, 0.15, 1)
    const monitor = windowed(t % 27, 12.3, 13.75, 16.7, 17.92)
    const beat = windowed(t % 9, 1.3, 2.12, 4.15, 5.14)
    const listen = free * monitor
    const cue = free * beat,
      ride = free * windowed(t % 6, 1, 2, 3.8, 5.14)
    const trim = free * windowed(t % 27, 19.33, 20.13, 21.47, 22.48)
    // The hand goes back, comes down at him, and stays out while he breathes in.
    const since = thrown ?? 0,
      back = windowed(since, 0, 0.16, 0.18, 0.4),
      aim = ease(since, 0.16, 0.42),
      gone = ease(since, 1.5, 2.5)
    // She looks at the clock until then, and at him afterwards.
    const clock = there * (1 - ease(since, 0.05, 0.4)),
      him = there * ease(since, 0.05, 0.4)
    r.focus = (1 - 0.9 * listen - 0.78 * trim) * (1 - there)
    body.rotation.set(
      0.23 + 0.22 * ride - 0.065 * there - 0.06 * down,
      -0.18 + 0.12 * sin(t) * (1 - 0.8 * there) - 0.3 * there - 0.165 * down,
      0.04,
    )
    head.rotation.set(
      0.18 - 0.29 * down + 0.06 * cos(6 * t) * free - 0.42 * clock - 0.12 * him,
      -0.19 + 0.57 * cue + g * 0.19 - 0.28 * trim + 0.12 * clock - 0.68 * him - 0.48 * down,
      -0.15 * cue + 0.05 * him,
    )
    settleBody()
    const yaw = head.rotation.y + body.rotation.y
    const elapsed = t - lastTime
    const moving = elapsed > 0 && elapsed <= 0.12
    sway = moving
      ? Math.max(-0.32, Math.min(0.32, sway * Math.exp(-elapsed * 6.1) - 0.49 * (yaw - lastYaw)))
      : 0
    lastTime = t
    lastYaw = yaw
    // Keep the ends behind the shoulders when she leans into the desk.
    // Turning side-on brings the far shoulder up beneath the knot.
    const pitch = 0.08 - head.rotation.x + 0.105 * head.rotation.y ** 2
    tail.rotation.set(pitch, 0.29 * sway, sway - 0.57 * head.rotation.z)
    // The passing cushion brushes the loose strand towards her cheek.
    const brush = windowed(down, 0.19, 0.59, 0.78, 1)
    curl.rotation.set(-0.18 * sway - 0.275 * brush, 0.32 * sway, 0.39 * sway - 0.22 * head.rotation.z)
    curl.scale.y = 1 - 0.24 * brush
    const tap = cue * (1 - listen)
    const earCup = headset.place(down, tap, reach)
    reach.sub(foot)
    const stretch = reach.length() / slack
    swing.setFromUnitVectors(span, reach.normalize())
    cord.quaternion.copy(swing)
    cord.scale.setScalar(stretch)
    cord.position.copy(foot).multiplyScalar(-stretch).applyQuaternion(swing).add(foot)
    // Keep her hand up when a cue interrupts the headphone check.
    // Blend the complete gestures to avoid dipping through the lap.
    const check = monitor + (1 - monitor) * beat
    const contact = lerp(check, 1, ease(position, 0, 0.25)) * (1 - ease(position, 0.78, 1))
    const palm = blend([-11.2, 36.66, 24.36], earCup, contact)
    palm[0] -= 5.6 * sin(PI * contact)
    // Up, with the palm to him: wait. Then a finger: you.
    const direct = there * (1 - ease(position, 0.02, 0.29))
    const signal = direct * (1 - gone)
    const held = [
      lerp(-25, -41, aim) + 2 * back,
      lerp(83 + 0.5 * sin(1.7 * t), 65, aim) + 5 * back,
      lerp(17, 18, aim) - 5 * back,
    ]
    const directing = blend(held, earCup, gone)
    const raised = lerp(contact, 1, direct)
    const rest = 1 - ease(raised, 0, 0.65)
    const elbow = blend([-0.68, -0.7, -0.05], [-0.49, -0.83, -0.34], rest)
    // Four small heel lifts while she listens. The sole turns about its
    // front edge, so the toe stays on the same spot on the studio rug.
    const beatTime = t % 9 - 1.53
    const beatIndex = Math.floor(beatTime / 0.62)
    const pulse = beatIndex >= 0 && beatIndex < 4 ? windowed(beatTime % 0.62, 0, 0.27, 0.32, 0.54) : 0
    const accent = beatIndex % 2 ? 0.58 : 1
    const angle = 0.24 * cue * (1 - monitor) * pulse * accent
    const turn = -0.17
    const toe = 13.18
    const lift = 5.6 * cos(angle) + toe * sin(angle)
    const shift = toe * (1 - cos(angle)) + 5.6 * sin(angle)
    pose(-1, [-8 + shift * sin(turn), lift, 27 + shift * cos(turn), turn, angle], blend(palm, directing, direct), elbow)
    headset.wrist(raised, signal, aim)
    const adjust = channel(pose, t, ride, trim, there, since, free, air)
    r.face = {
      effort: 0.57 * listen,
      brow: 0.37 * cue + 0.34 * there,
      y: -0.81 * ride + 0.5 * clock,
      x: 0.62 * cue - 0.55 * him - 0.21 * down,
      tilt: 0.57 * listen,
      smile: 0.31 * listen + 0.14 * down,
    }
    r.hands = [
      {
        curl: 0.28 + 0.11 * listen - 0.16 * signal * (1 - aim),
        spread: 0.68 * listen + 0.5 * signal * (1 - aim),
        roll: 0.26 * listen,
        point: Math.max(0.67 * cue * (1 - listen), signal * aim),
      },
      adjust,
    ]
  })
  let stood = false
  return (time, dt, player, active, facts, reduced) => {
    const jump = before === null || reduced
    const step = jump ? 0 : Math.min(Math.max(time - before, 0), 0.1)
    before = time
    air = facts?.air
    const want = onAir(facts)
    position = hang(active && !want, step, jump)
    turned = turnTo(want, step, jump)
    // The hand is not thrown again on the way back to the desk.
    const cued = dropped(time, facts?.air === 'live', reduced)
    if (want || turned === 0) thrown = cued
    // He is stood at the other microphone, and let go of when it is over.
    stood ||= want
    person.stand = want ? announcer : stood ? person.spot : null
    person.facing = want ? spare : null
    return update(time, dt, player, active, facts, reduced)
  }
}

// A sweep hand for timing a cue. Build the leather strap and bezel in
// the forearm mesh, leaving only the needle free to turn.
function studioTimer(arm, part) {
  const y = -15.49, angle = 1.82
  const sn = sin(angle), cs = cos(angle)
  const strap = 0x723020
  arm.loft(strap, [
    [y - 1.34, 3.45, 3.88, 0, 0.62], [y - 1.21, 3.63, 4.02],
    [y + 1.21, 3.77, 4.11], [y + 1.34, 3.57, 3.93, 0, 0.72],
  ], 28)
  for (const s of sides) {
    const edge = Array.from({ length: 25 }, (_, i) => {
      const a = i * PI / 12
      return [(3.72 + s * 0.07) * sin(a), y + s * 0.96, (4.09 + s * 0.04) * cos(a)]
    })
    arm.stroke(0xc48a54, edge, 0.095, undefined, 1, 5, 24)
  }
  const dial = (x, h, depth) => [cs * x + sn * depth, y + h, cs * depth - sn * x]
  const caseRing = (color, rows) => arm.loft(color, rows, 24, (v) => {
    const [x, h, z] = dial(v[0], -v[2], v[1])
    v[0] = x
    v[1] = h
    v[2] = z
  })
  caseRing(0x482823, [[3.04, 2.03, 2.03], [3.94, 2.24, 2.24]])
  caseRing(gold, [[3.83, 2.31, 2.31], [4.22, 2.29, 2.29], [4.47, 2.15, 2.15]])
  caseRing(0x1b3743, [[4.41, 1.93, 1.93], [4.57, 1.91, 1.91]])
  for (let i = 0; i < 12; i++) {
    const a = i * PI / 6
    const tick = (r) => dial(sin(a) * r, cos(a) * r, 4.62)
    arm.stroke(ivory, [tick(i % 3 ? 1.54 : 1.23), tick(1.79)], i % 3 ? 0.085 : 0.14, undefined, 1, 5, 1)
  }
  arm.oval(gold, ...dial(0, 2.39, 3.96), 0.36, 0.36, 0.39, 0, 7)
  // The brass tongue and keeper show when she turns her palm to the visitor.
  for (const x of [-0.91, 0.91]) {
    arm.stroke(gold, [dial(x, -1.35, -3.61), dial(x, 1.35, -3.73)], 0.18, undefined, 1, 6, 1)
  }
  for (const s of sides) {
    arm.stroke(gold, [dial(-0.91, s * 1.31, -3.62), dial(0.91, s * 1.31, -3.69)], 0.17, undefined, 1, 6, 1)
  }
  arm.stroke(gold, [dial(-0.94, 0, -3.71), dial(1.06, 0, -3.83)], 0.13, undefined, 1, 6, 1)
  const hand = part(arm, 'Cue timer', ...dial(0, 0, 4.78))
  hand.rotation.set(0, angle, 0, 'YXZ')
  hand.stroke(0xff5328, [[0, -0.68, 0], [0, 1.61, 0, 0.6]], 0.18, undefined, 1, 6, 1)
  hand.oval(gold, 0, 0, 0.08, 0.29, 0.29, 0.16, 0, 7)
  return (t) => { hand.rotation.z = -t * PI / 30 }
}

// The satin facing turns back over a pleated dress shirt. Each pleat
// disappears under the lapel as the jacket closes.
function dinnerShirt(body) {
  const first = body.vertices.length / 3
  const satin = 0x282431, linen = 0xf2dbaf
  body.material.finishes.set(satin, [0.38, 0, 0.79])
  lapels(body, satin, linen, 12.9)
  const edge = (x, y, lift, shade = 1) => [x, y, body.chest(x, y) + lift, shade]
  body.fabric = [0.64, 0, 0.83]
  // A standing band wraps the nape. Its open centre dips into the knot.
  body.grid(5, 40, (j, i, a) => {
    const front = Math.max(0, cos(a)) ** 4
    const r = [5.61, 5.35, 5.12, 4.97, 4.42][j]
    const y = [32.83, 33.56, 35.74, 35.96, 35.81][j] - front * 0.77
    return body.vertex(linen, r * sin(a), y, 0.64 + r * cos(a), [0.49, 0.65, 1, 1.3, 0.58][j])
  })
  for (const side of sides) {
    // Take the dark facing up to the stand, just under the shirt points.
    body.panel(satin, [
      [[4.3, 35.3, 3.51], [5, 35.1, 2.35], [5.55, 34.51, 0.01]],
      [[4.45, 33.69, 5.07], [6.14, 33.3, 4.71], [7.88, 32.86, 3.52]],
      [[4.1, 32.16, 7.22], [5.65, 31.93, 6.65], [8.2, 31.58, 5.58]],
      [[4.5, 30.39, 7.1], [5.57, 30.12, 6.95], [8.04, 29.98, 6.1]],
    ].map(row => row.map(([x, y, z], j) => [side * x, y, z, 1.32 - 0.33 * j])))
    for (let i = 0; i < 4; i++) {
      const x = 0.76 + 0.72 * i
      const hem = 15.64 + 2.68 * i
      body.panel(linen, [0, 0.26, 0.54, 0.77, 1].map(t => {
        const y = lerp(hem, 29.9, t)
        return [[0, 0.39, 0.43], [0.16, 0.62, 1.35], [0.64, 0.42, 0.82]]
          .map(([u, z, b]) => edge(side * (x + u), y, z, b))
      }))
    }
    // High points, with the broad end tucked beneath the bow.
    body.panel(linen, [
      [35.51, 1.36, 4.24, 5.11, 3.55],
      [34.1, 0.54, 5.39, 5.95, 4.14],
      [32.4, 1.47, 5.61, 6.59, 5.56],
      [30.2, 3.47, 5.62, 7.87, 7.26],
      [28.32, 4.9, 5.14, 8.71, 8.52],
    ].map(([y, l, r, z, w]) => [0, 0.23, 0.78, 1].map(t =>
      [side * lerp(l, r, t), y, lerp(z, w, t) + 0.18 * sin(t * PI), 1.33 - t * 0.72])))
  }
  body.panel(linen, [13.8, 16, 20, 23, 26, 29.6].map(y =>
    [-1, -0.79, 0.79, 1].map(k => edge(k * Math.min(0.81, (y - 13) * 0.28), y,
      Math.abs(k) === 1 ? 0.43 : 0.66, k === 1 ? 0.49 : 1))))
  body.fabric = null
  for (const y of [17, 20.55, 24.1, 27.65]) {
    const z = body.chest(0, y)
    body.oval(gold, 0, y, z + 0.7, 0.55, 0.55, 0.21, 0, 8)
    body.oval(ink, 0, y, z + 0.88, 0.4, 0.41, 0.16, 0, 8)
  }
  body.userData.shirtFront = [first, body.vertices.length / 3]
}

export function ivo(scene, person, scale) {
  const shirt = 0xeed5a3,
    skin = 0xdfab8a,
    hair = 0x24191c
  const { body, head, limbs, pose, part, settleBody, finish } = figure(scene, person, scale, {
    yaw: -0.86,
    skin,
    hair,
    shirt,
    pants: ink,
    trim: ink,
    build: 0.96,
    shoe: 0x241619,
    nose: 1.46,
    browSize: 0.84,
    jaw: 5.54,
  })
  body.loft(
    shirt,
    [
      [-7.2, 13.5, 10.36, 0.54],
      [1.8, 11.76, 9.37],
      [11, 10.55, 7.8],
      [22, 13.86, 8.29],
      [29, 16.62, 8.1],
      [31, 14, 7],
      [34, 4.32, 5],
    ],
    24,
    fold,
  )
  dinnerShirt(body)
  // The loops pinch at the knot and turn back at the selvage. Keep the
  // folds shallow enough for the valve hand to cross the shirt front.
  const silk = 0xbc2130
  const at = (x, y, lift, shade = 1) => [x, y, body.chest(x, y) + lift, shade]
  body.material.finishes.set(silk, [0.42, 0, 0.72])
  for (const s of sides) {
    body.panel(
      silk,
      [
        [0.56, 0.88, 1.07, 0.8],
        [1.55, 1.05, 1.21, 1],
        [3.72, 2.15, 1.3, 1.08],
        [4.41, 2.06, 1.11, 0.89],
        [4.51, 1.69, 0.68, 0.55],
      ].map(([x, w, z, light]) =>
        [
          [-1, 0, 0.6],
          [-0.56, 0.48, 1],
          [0, 0.06, 0.35],
          [0.57, 0.56, 1.37],
          [1, 0.1, 0.84],
        ].map(([v, dz, value]) => at(s * x, 30.9 + v * w + 0.105 * s * x, z + dz + 0.31, light * value)),
      ),
    )
    // Slanted waist pockets cut into the flared skirt.
    body.panel(
      0xbd8b56,
      [
        [0.65, 0.13, 0.87],
        [0.38, 0.42, 1.58],
        [-0.12, 0.44, 1.18],
        [-0.21, 0.23, 0.28],
        [-0.55, 0.14, 0.57],
      ].map(([dy, lift, shade]) =>
        [4.7, 6.2, 7.8, 9.2, 10.6].map((x) => at(s * x, 5.8 + dy - (x - 5) * 0.26, lift, shade)),
      ),
    )
  }
  body.oval(silk, 0, 30.9, body.chest(0, 30.9) + 1.64, 1.16, 1.38, 0.94, -0.12)
  // Roll the overlapping front away below the last button.
  body.panel(
    0xc08c5f,
    [12, 9, 6, 3, 0, -2, -4.4, -5.7, -6.95].map((y) => {
      const x = -1 + 0.066 * Math.min(0, y - 0.5) ** 2
      return [
        at(x - 0.42, y, 0.15, 0.92),
        at(x, y, 0.18, 0.45),
        at(x + 0.18, y, 0.33, 1.4),
        at(x + 0.64, y, 0.12, 1.63),
      ]
    }),
  )
  for (let j = 0; j < 3; j++) {
    const y = 3 + 4 * j,
      z = body.chest(0.2, y)
    body.oval(ink, 0.2, y, z, 0.72, 0.72, 0.5)
    body.oval(gold, 0.05, y + 0.21, z + 0.43, 0.32, 0.22, 0.1)
  }
  // Two points of matching silk tucked behind the breast welt.
  body.panel(silk, [
    [at(-10, 24.2, 0.68, 0.6), at(-8.8, 26.4, 1.04), at(-6, 23.1, 0.92, 0.62)],
    [at(-9.6, 22.9, 0.34), at(-8.2, 22.7, 0.41, 0.72), at(-6, 22.4, 0.38, 0.5)],
  ])
  body.panel(silk, [
    [at(-9, 23.7, 1.17), at(-6.9, 25.2, 1.24, 1.25), at(-5.7, 23, 1.07)],
    [at(-9, 22.8, 0.47, 0.54), at(-7, 22.5, 0.65), at(-5.4, 22.2, 0.51, 0.71)],
  ])
  stageFedora(head, hair)
  const horn = part(head, 'B flat • brass and nickel', 0, 1.62, 8.34)
  horn.stroke(
    gold,
    [
      [0, 0, 0],
      [0, 0, 27],
      [0, -2, 30],
      [0, -5, 28],
      [0, -5, 9],
      [0, -1, 6],
      [2, 1, 9],
      [3, 1, 27],
    ],
    0.85,
  )
  // A nickel mouthpiece with a cup and shank, ferrules where the slide
  // joins, braces to the bell tube, a finger hook and a water key.
  const nickel = 0xcfd3d6
  const cup = part(horn, 'Mouthpiece')
  cup.rotation.x = PI / 2
  cup.loft(
    nickel,
    [
      [0.5, 0.7, 0.7, 0, 0.55],
      [0, 0.95, 0.95, 0, 0.8],
      [0, 1.25, 1.25],
      [0.6, 1.3, 1.3],
      [1.7, 0.85, 0.85],
      [2.4, 0.55, 0.55],
      [4.6, 0.66, 0.66],
    ],
    14,
  )
  for (const [y, z] of [
    [0, 5.2],
    [0, 24.6],
    [-5, 24.6],
    [-5, 10.4],
  ])
    horn.oval(nickel, 0, y, z, 1.06, 1.06, 0.55)
  for (const z of [10.6, 22.4])
    horn.stroke(
      nickel,
      [
        [0.3, 0.1, z],
        [2.6, 0.9, z],
      ],
      0.3,
    )
  horn.stroke(
    nickel,
    [
      [0, 0.7, 21.4],
      [-0.5, 2.1, 21.6],
      [-0.3, 2.6, 22.6],
    ],
    0.26,
  )
  horn.oval(nickel, 0, -3.6, 30.4, 0.5, 0.5, 0.5)
  horn.stroke(
    nickel,
    [
      [0, -3.6, 30.6],
      [0, -5.3, 29.4],
      [0, -6, 27.4],
    ],
    0.2,
  )
  // The first valve's tuning loop, on the side away from the left hand.
  horn.stroke(
    gold,
    [
      [-1, -1.6, 13],
      [-3.4, -1.6, 13],
      [-4, -2.9, 13],
      [-3.4, -4.2, 13],
      [-1, -4.2, 13],
    ],
    0.5,
  )
  const bell = part(horn, 'Flare', 3, 1, 26)
  bell.rotation.x = PI / 2
  const bore = []
  const segments = 36
  // The flare opens gradually and rolls back into a dark throat, in
  // place of a painted disc.
  bell.loft(
    gold,
    [
      [0, 0.92, 0.92],
      [3, 1.2, 1.2],
      [5.5, 1.9, 1.9],
      [7.4, 3.1, 3.1],
      [8.6, 4.6, 4.6],
      [9.2, 5.75, 5.75],
      [9.21, 6.05, 6.05],
      [9.36, 6.19, 6.19],
      [9.54, 6.13, 6.13],
      [9.6, 5.85, 5.85],
      [9.3, 5.5, 5.5, 0, 0.9],
      [8.5, 4.2, 4.2, 0, 0.72],
      [7.3, 2.8, 2.8, 0, 0.5],
      [5.5, 1.6, 1.6, 0, 0.3],
      [4, 1, 1, 0, 0.16],
    ],
    segments,
    ([, y], a, ring) => bore.push(ring < 10 ? 0 : ease(9.7 - y, 0, 5.55)),
  )
  // Loft ends duplicate their rings for flat normals.
  for (let i = 0; i < segments * 2; i++) bore.push(i < segments ? 0 : 1)
  bell.geometry.setAttribute('bore', new Float32BufferAttribute(bore, 1))
  const valves = []
  for (let i = 0; i < 3; i++) {
    const z = 13 + i * 2.76
    horn.loft(gold, [
      [-7, 1.15, 1.15, z],
      [2, 1.25, 1.25, z],
    ])
    stripe(horn, nickel, 1.7, 1.4, 1.4, 0.5, z)
    stripe(horn, nickel, -7.5, 1.36, 1.36, 0.7, z)
    horn.oval(nickel, 0, -7.6, z, 0.6, 0.4, 0.6)
    const key = part(horn, 'Piston', 0, 3, z)
    key.loft(nickel, [
      [-2, 0.42, 0.42],
      [0.12, 0.44, 0.44],
      [0.17, 1.16, 1.16],
      [0.61, 1.16, 1.16],
    ])
    key.oval(0xfff6e2, 0, 0.64, 0, 0.92, 0.2, 0.92)
    valves.push(key)
  }
  const conversation = settle(0.57)
  const recognition = settle(0.62)
  let talking = 0,
    button = 0
  const update = finish((t, g, r) => {
    const phrase = t % 30
    const play = 1 - talking
    const solo = windowed(phrase, 14, 15.61, 17.21, 19.1) * play
    const beat = t * PI * 3.2 + 0.68 * sin(t * 1.84)
    const up = windowed(t % 10, 2, 3.7, 6, 8.9)
    // A quick intake between choruses, a longer one to answer Selma's fan.
    const answer = windowed(phrase, 18.64, 19.07, 19.21, 19.79) * play
    const pause = windowed(phrase, 18.04, 18.73, 19.56, 20.25)
    const catchBreath = windowed(phrase, 8.52, 8.87, 9.07, 9.51)
    const rest = (pause + 0.46 * catchBreath) * play
    const restNotes =
      windowed(phrase, 17.95, 18.24, 20.11, 20.4) + windowed(phrase, 8.44, 8.68, 9.39, 9.62)
    const release = lerp(restNotes, 1, ease(talking, 0, 0.36))
    const air =
      (windowed(phrase, 18.43, 19.17, 19.58, 20.55) + 0.5 * windowed(phrase, 8.68, 9.07, 9.26, 9.8)) * play
    r.focus = 0.09 + 0.78 * talking
    const sway = 1 - 0.84 * talking
    body.rotation.set(
      0.045 * sin(beat * 0.5) * sway - 0.055 * air,
      0.15 * sin(beat * 0.25) * sway + 0.38 * solo - 0.19 * talking,
      0.07 * cos(beat * 0.5) * sway,
    )
    // Follow the diagonal between his planted shoes,
    // sinking into the knees to take the weight before the bell rises.
    const transfer = sin(0.25 * beat) * (1 - 0.58 * solo)
    const dip = windowed(phrase, 13.42, 14.16, 14.51, 15.73)
    const drive = windowed(phrase, 14.43, 15.72, 16.94, 18.62)
    const load = play * (1 - 0.88 * rest)
    const step = load * (2.61 * transfer - 2.03 * dip + 3.6 * drive)
    body.position.x += step
    body.position.z += 0.72 * step
    body.position.y -= load * (1.34 * transfer ** 2 + 2.81 * dip + 0.64 * drive)
    body.rotation.x += load * (0.074 * dip - 0.024 * drive)
    // Keep the shoulders behind the forward knee until the weight lands.
    body.rotation.z += 0.022 * step - 0.049 * drive * load
    body.scale.y += 0.028 * air
    head.rotation.x = (0.16 - 0.39 * up + 0.024 * cos(beat)) * play - 0.25 * solo + 0.18 * answer - 0.12 * rest
    head.rotation.y = -0.26 * windowed(phrase, 18.3, 18.8, 19.51, 20.3) * play - 0.13 * talking
    settleBody()
    // Break the seal before the bell swings down. Once free of his lips
    // the instrument rests in his hands, independent of the nod.
    const free = rest + talking
    const drop = 0.56 * rest + button
    const away = ease(free, 0, 0.46)
    horn.position.set(0, 1.62, 8.34)
    horn.rotation.set(0.12, 0, 0)
    if (away > 0) {
      const inv = head.quaternion.clone().invert()
      const cradle = new Vector3(2.4 * talking, 40.62 - 2.2 * free - 12 * drop, 13 + 2 * drop)
      horn.position.lerp(cradle.sub(head.position).applyQuaternion(inv).divide(head.scale), away)
      const pitch = 0.19 + 0.22 * free + 0.66 * drop
      // Swing the bell across his chest to clear the visitor in front of him.
      const yaw = 0.7 * talking - 0.12 * rest
      const angle = new Quaternion().setFromEuler(new Euler(pitch, yaw, 0, 'YXZ'))
      horn.quaternion.slerp(inv.multiply(angle), free)
    }
    for (const [j, key] of valves.entries())
      key.position.y = 3.55 - 1.05 * (1 - release) * ease(sin(beat * (1 + 0.5 * j)), 0.06, 0.79)
    for (const s of sides) {
      const palm = grip(
        body,
        ...grip(head, ...grip(horn, s < 0 ? -4.14 : 3.3, s < 0 ? 5.69 : -3, s < 0 ? 17.03 : 18)),
      )
      pose(s, [s * 8, 5.6, s * 6], palm, [s, -0.46, -0.22])
    }
    // Palm down across the valve bank. The index is nearest the mouthpiece.
    const top = limbs[0].hand
    top.rotation.set(0, PI, PI / 2, 'ZYX')
    top.quaternion.premultiply(horn.quaternion).premultiply(head.quaternion).premultiply(body.quaternion)
    const inverse = top.quaternion.clone().invert()
    const targets = valves.map((key) => {
      const pad = grip(horn, ...grip(key, 0, 0.94, 0))
      return new Vector3(...grip(body, ...grip(head, ...pad))).sub(top.position).applyQuaternion(inverse)
    })
    const pressure = valves.map((key) => (3.55 - key.position.y) / 1.05)
    r.face = {
      puff: (0.61 + 0.24 * solo + 0.14 * sin(0.5 * beat)) * (1 - release),
      jaw: 0.48 * air,
      smile: 0.42 * button,
      effort: (0.5 + 0.38 * solo) * (1 - release),
      brow: 0.53 * up * play + 0.3 * button,
      blink: 0.72 * windowed(t % 30, 15.9, 16.38, 16.72, 17.4),
      y: -0.39 * (1 - up) * play,
    }
    r.hands = [
      {
        curl: 0.26,
        notes: [
          0.12,
          ...pressure
            .slice()
            .reverse()
            .map((v) => 0.27 * v),
        ],
        spread: 0.48,
        spacing: 1.52,
        targets: [null, ...targets.reverse()],
      },
      { curl: 0.62 + 0.13 * solo, roll: 0.12 * up },
    ]
  })
  return (time, dt, player, active, facts, reduced, speech) => {
    talking = ease(conversation(active, dt, reduced), 0, 1)
    button = ease(recognition(active && speech?.committee, dt, reduced), 0, 1)
    return update(time, dt, player, active, facts, reduced)
  }
}

// Three overlapping bias-cut tiers. Gather the inner edges at the
// underarm so the fan can rise without the silk cutting into the bodice.
function eveningSleeve(arm, side) {
  const green = 0x195f44, deep = 0x0b392f
  arm.fabric = [.38, 0, .78]
  arm.loft(deep, [
    [-13.5, 3.46, 4.11], [-12, 3.57, 4.2], [-6, 3.89, 4.46], [-1, 4.01, 4.74],
    [1.7, 4.03, 4.48], [3.54, 3.48, 3.87, 0, 1, -side * 1.12],
    [4.53, 1.45, 1.67, 0, .89, -side * 2.31],
  ], 24)
  for (let k = 0; k < 3; k++) {
    const seam = -13.3 + 4.61 * k
    const rows = [
      [.4, .12, .46], [0, .94, .8], [.18, 1, 1.04], [.52, .98, 1],
      [.74, .93, .82], [2.38, .67, 1], [4.63, .35, .76], [k === 2 ? 7.94 : 6.61, 0, .6],
    ]
    arm.grid(rows.length, 44, (i, j, a) => {
      const [rise, spread, tone] = rows[i]
      const out = side * sin(a)
      const roll = cos(7 * a - side * (.24 * rise + .36 * k))
      const drape = .6 + .4 * out
      const gather = k === 2 && i === rows.length - 1
      const r = gather ? 2.71 : 4.16 + k * .29 + (2.57 * spread + .67 * roll * (.26 + spread)) * drape
      const fall = (.2 + .8 * spread) * (.72 * roll - 1.21 * out - 1.34 * cos(a))
      const y = seam + rise + fall
      const stitch = i === 2 || i === 3
      const shade = tone * (1 + .4 * roll) * (.76 + .24 * drape)
      return arm.vertex(stitch ? 0xd69a45 : i < 2 ? deep : green,
        .9 * r * sin(a) - side * Math.max(0, y - 1) * .58, y, r * cos(a), shade)
    })
  }
  arm.fabric = null
}

// The comb on Selma's shoes echoes her folding fan. Build the heel
// separately so there is daylight under the arch as she taps her toes.
function fanShoe(foot) {
  const jade = 0x105448, dark = 0x092d2c
  // Depth, half width, bottom of sole, crown and satin facing.
  const last = [
    [13.45, 0.29, -4.96, -3.58, dark],
    [13.23, 1.32, -5.16, -2.83, jade],
    [12.54, 2.46, -5.36, -2.08, jade],
    [11.36, 3.4, -5.55, -1.46, jade],
    [10.92, 3.63, -5.6, -1.25, dark],
    [10.67, 3.72, -5.6, -1.16, ivory],
    [10.42, 3.78, -5.6, -1.06, gold],
    [8.4, 4.03, -5.6, -0.37, gold],
    [6.1, 3.89, -5.52, 0.83, gold],
    [4.35, 3.57, -5.07, 1.79, gold],
    [2.58, 3.26, -4.06, 3.33, jade],
    [0.48, 3.21, -3.08, 5.48, dark],
    [-1.64, 3.22, -2.67, 5.88, jade],
    [-3.69, 2.91, -2.72, 4.27, jade],
    [-5.05, 2.23, -2.84, 2.74, jade],
    [-5.96, 1.13, -2.81, 1.85, dark],
    [-6.11, 0.31, -2.72, 1.35, dark],
  ]
  const edge = [[1, 0.86], [1.03, 0.6], [0.94, 0.13], [0.6, 0], [0, 0]]
  const start = foot.vertices.length
  foot.fabric = [0.28, 0.12, 0.19]
  foot.grid(last.length, 24, (row, i, a) => {
    const [z, width, sole, top, cloth] = last[row]
    const j = Math.min(i, 24 - i)
    if (j >= 8) {
      const [w, h] = edge[j - 8]
      return foot.vertex(j === 8 ? gold : 0x2b1518, Math.sign(sin(a)) * width * w, sole + h, z, 0.77)
    }
    const arc = (1 - cos(PI * j / 8)) / 2
    const scallop = (0.66 * cos(j * 1.6) - 0.21) * ease(z, 7, 10.4) * (1 - ease(z, 11, 13))
    const shine = 0.77 + 0.43 * cos(a) + 0.29 * cos(4 * a + z * 0.71)
    return foot.vertex(cloth, width * sin(a), lerp(top, sole + 0.86, arc), z + scallop, shine)
  }, true, true)
  foot.fabric = null
  foot.loft(dark, [
    [-5.6, 1.86, 1.75, -4.25],
    [-5.11, 1.89, 1.77, -4.21],
    [-3.62, 1.99, 1.92, -3.89],
    [-2.39, 2.78, 2.33, -3.3],
  ], 16)
  foot.loft(gold, [[-5.2, 1.93, 1.81, -4.21], [-4.81, 1.96, 1.84, -4.16]], 16)
  for (const s of sides) {
    // Lay each end of the band directly on the curved instep.
    const strap = Array.from({ length: 9 }, (_, i) => {
      const row = 7 + i * 0.25
      const k = start + 3 * (24 * Math.floor(row) + (24 + s * i) % 24)
      const at = axis => lerp(foot.vertices[k + axis], foot.vertices[k + axis + 72], row % 1)
      return [at(0) + 0.13 * s * sin(PI * i / 12), at(1) + 0.13 * cos(PI * i / 9), at(2)]
    })
    foot.stroke(dark, strap, 0.49, [0, 0, 1], 0.68)
    foot.stroke(0xfde1a1, strap.map(([x, y, z]) => [x, y + 0.19, z + 0.39]), 0.11)
    foot.oval(jade, s * 1.41, -0.17, 8.48, 1.79, 0.71, 1.18, s * 0.19, 9)
    foot.oval(gold, s * 1.67, 0.26, 8.64, 1.31, 0.25, 0.83, s * 0.19, 7)
  }
  foot.oval(dark, 0, 0.11, 8.78, 0.99, 0.76, 0.92, 0, 8)
  foot.oval(ivory, 0, 0.61, 8.93, 0.71, 0.64, 0.71, 0, 8)
}

export function selma(scene, person, scale) {
  const skin = 0xe1a579,
    shirt = 0x145c4b,
    hair = 0x993e1e
  const { body, head, part, root, limbs, pose, finish, seatShadow } = figure(scene, person, scale, {
    hip: 30,
    yaw: 0.88,
    skin,
    hair,
    shirt,
    pants: shirt,
    build: 0.86,
    shoulder: 11,
    short: true,
    trim: gold,
    sleeveCap: eveningSleeve,
    footwear: fanShoe,
    jaw: 4.16,
    mouth: 0xa70e18,
  })
  seatShadow.position.set(0, 24.2, 4.8)
  seatShadow.scale.set(0.85, 0.62, 1)
  seatShadow.material.opacity = 0.91
  body.loft(
    shirt,
    [
      [-5, 12.82, 8.5],
      [3, 10, 7],
      [10, 8.7, 7],
      [22, 12, 10, 1],
      [26, 12.5, 9.3],
      [31, 11, 6],
      [32, 6, 5],
    ],
    26,
    fold,
  )
  stripe(body, gold, 8, 9.82, 7.69, 1.36)
  necklace(body, ivory, gold)
  bracelet(limbs[0].lower, gold, ivory)
  fingerWaves(head, hair)
  head.oval(0x572d21, -3.96, 4.15, 5.96, 0.26, 0.24, 0.19, 0, 8)
  for (const s of sides) {
    earring(head, s * 7.48, 2.5, 1.64, () => earDrop(head, s, gold, ivory))
  }
  // A crescent of pearls follows the roll over her left ear.
  for (let i = -2; i <= 2; i++) {
    const x = -9.53 + 0.21 * i * i
    const y = 10.26 + 0.69 * i
    const z = 0.34 - 1.36 * i
    head.oval(gold, x, y, z, 0.67, 0.85, 0.89)
    head.oval(ivory, x - 0.38, y + 0.22, z, 0.56, 0.59, 0.6)
  }
  const { fan, open, hang } = ivoryFan(root, part)
  const pin = new Vector3()
  return finish((t, g, r) => {
    const salute = Math.max(r.hello, windowed(t % 30, 17.4, 18.31, 18.9, 19.91))
    const rest = windowed(t % 8, 4, 5, 6.8, 8)
    const beat = t * PI * 3.2 + 0.68 * sin(t * 1.84)
    const listen = windowed(t % 30, 13.7, 14.72, 16.38, 17.91)
    body.rotation.x = -0.07 + 0.18 * listen
    // Let the eyes lead her back into the room after his answering nod.
    const glance = (u) =>
      windowed(u % 30, 19.36, 20.54, 22.13, 23.84) + 0.82 * windowed(u % 30, 2.2, 3.42, 4.91, 6.41)
    const turn = glance(t)
    head.rotation.set(
      -0.12 + 0.065 * sin(beat * 0.5 - 0.34) + 0.14 * turn,
      0.58 + 0.13 * sin(t * 0.81) - 1.02 * turn,
      0.17 - 0.22 * turn,
    )
    open(t, listen, salute, beat)
    fan.position.set(11 + 10 * salute, 49 - 6 * rest + 31 * salute, 17)
    fan.rotation.set(
      -0.4 + 0.45 * cos(beat * 0.5) * (1 - rest) * (1 - listen),
      0.26,
      -0.36 + 0.36 * salute * sin(t * 8),
    )
    pose(1, [5.6, 5.6, 20.5, 0.08], fan.position.toArray())
    const hand = limbs[1].hand
    hand.rotateY(0.1 * (1 - rest) * sin(6 * t))
    hand.rotateX(0.13 * salute)
    fan.position.add(pin.set(-1.81, -2.59, 1.21).applyQuaternion(hand.quaternion))
    hang(t, beat, rest, listen, salute)
    const tap = (1 - cos(beat - 0.44)) * 0.5
    // Her heel stays on the carpet. Rotate the ankle about the back of
    // the sole so the toe lifts between beats and settles as she listens.
    const lift = 0.157 * tap ** 1.62 * (1 - listen)
    const height = 5.6 * cos(lift) + 6 * sin(lift)
    const reach = 6 * (cos(lift) - 1) - 5.6 * sin(lift)
    pose(
      -1,
      [-7.8 + reach * sin(-0.21), height, 25 + reach * cos(-0.21), -0.21, -lift],
      [-12, 35 + 3.6 * tap, 17],
    )
    const enjoy = windowed(t % 30, 14.52, 16.77, 18.83, 20.14)
    r.face = {
      smile: 0.59 * enjoy + 0.32 * salute + 0.39 * turn,
      brow: 0.57 * salute,
      tilt: 0.34 * enjoy,
      y: 0.56 * enjoy,
      x: -0.49 * enjoy - 0.63 * (glance(t + 0.31) - turn),
    }
    r.hands = [
      {
        curl: 0.2 + 0.12 * rest,
        spread: 0.19 * salute,
        notes: [0.24 * tap, 0.16 * tap, 0.07 * tap, -0.12 * tap],
      },
      { curl: 0.46, pinch: 0.65 },
    ]
  })
}
