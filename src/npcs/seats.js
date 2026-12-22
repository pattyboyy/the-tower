import { Quaternion, Vector3 } from 'three'
import { point, world } from '../navigation.js'
import { hushed } from '../cues.js'
import { brimmedHat } from './millinery.js'
import { enamel, geranium, reservoir } from './geranium.js'
import { repaint } from './repaint.js'
import {
  figure,
  grip,
  box,
  keys,
  lerp,
  ink,
  ivory,
  gold,
  sides,
  hoop,
  earring,
  stripe,
  hairline,
  cap,
  lapels,
  spectacles,
  windowed,
  sin,
  cos,
  PI,
  blend,
  ease,
  once,
} from './workshop.js'
import { stations, apron, jacket, tie, cuff, braid } from './rounds.js'

const wool = 0x8d1f2a
// A child's, flat on its back: the fingers along z, the cuff behind them.
function mitten(m, thumb, darned) {
  m.oval(wool, 0, 0, 1.6, 3.7, 1.25, 5.2)
  m.stroke(
    wool,
    [
      [thumb * 2, 0, -2.6, 0.9],
      [thumb * 4.3, 0.1, -0.7, 1.1],
      [thumb * 5.1, 0.1, 1.9, 0.9],
    ],
    1.35,
  )
  if (darned) m.oval(0xd97a2c, thumb * 5.15, 0.42, 2.1, 0.94, 1.02, 1.15)
  for (let i = -3; i <= 3; i++)
    m.stroke(
      i % 2 ? 0x74171f : 0x9a2630,
      [
        [i * 0.98, 0.1, -7.6],
        [i * 1.02, 0.25, -5.2],
        [i * 0.98, 0.1, -2.6],
      ],
      0.72,
    )
}
function hymnal(m) {
  const cloth = 0x1d3a34
  box(m, cloth, 0, 1.12, 0, 8.4, 0.34, 11.6)
  box(m, cloth, 0, -1.12, 0, 8.4, 0.34, 11.6)
  box(m, cloth, -4.05, 0, 0, 0.36, 2.5, 11.6)
  box(m, 0xe6d6ae, 0.05, 0, 0, 7.7, 1.92, 10.9)
  box(m, gold, 0.2, 1.32, 0.6, 0.62, 0.1, 5.4)
  box(m, gold, 0.2, 1.32, 1.7, 3.2, 0.1, 0.62)
}
// Where things lie, in her own frame. The one that holds the key is on her
// left, the other over the edge of the manuals in front of her.
const held = [17.6, 47.6, 31.9],
  spare = [-13.6, 48.6, 26.4],
  psalms = [21.4, 50.1, 30.2]
// Her hands: [when, x, y, z, how loosely it hangs, curl, pinch].
const lap = { 1: [7, 38.5, 13.5, 0.35, 0.34, 0], [-1]: [-6, 38, 14.5, 0.35, 0.34, 0] }
const flat = [20.4, 53.4, 24.2, 0, 0.12, 0]
const at = (...rows) => rows
// She puts the book beside her, takes the mitten, and then the other.
const lifted = {
  1: at(
    [0, ...flat],
    [0.35, ...flat.slice(0, 5), 0.5],
    [1.05, 21.5, 59, 22, 0.1, 0.3, 0.6],
    [1.75, 27, 49, 6, 0.3, 0.3, 0.6],
    [2.5, 20.8, 32.4, -7.4, 0.12, 0.3, 0.6],
    [2.85, 20.8, 33.6, -8, 0.12, 0.1, 0],
    [3.6, 21, 50, 10, 0.2, 0.2, 0.2],
    [4.25, 10.2, 53.2, 27.2, 0, 0.3, 0.7],
    [4.55, 10.2, 53, 27.2, 0, 0.42, 1],
    [5.3, 10, 58.5, 24, 0.3, 0.42, 1],
    [6.3, 0.6, 44.5, 17.5, 0.4, 0.42, 1],
    [6.7, 1, 44.5, 17, 0.4, 0.2, 0.3],
    [7.6, ...lap[1]],
  ),
  [-1]: at(
    [0, ...lap[-1]],
    [3.6, ...lap[-1]],
    [4.6, -12.6, 54, 19.4, 0, 0.3, 0.7],
    [4.9, -12.6, 53.8, 19.4, 0, 0.42, 1],
    [5.6, -11, 57, 18, 0.3, 0.42, 1],
    [6.3, -4.6, 45.5, 17, 0.4, 0.42, 1],
    [6.8, -4.6, 45.5, 17, 0.4, 0.42, 1],
    [7.5, -21, 44, 2, 0.4, 0.42, 1],
    [8.15, -20.6, 32.2, -9.8, 0.12, 0.42, 1],
    [8.5, -20.6, 33.4, -10, 0.12, 0.12, 0],
    [9.4, ...lap[-1]],
  ),
}
// Or she raises the book by the thickness of the wool, and lets it down again.
const loosed = {
  1: at(
    [0, ...flat],
    [0.4, ...flat.slice(0, 5), 0.5],
    [1.5, 20.4, 54.9, 24.2, 0, 0.26, 0.6],
    [3, 20.4, 54.9, 24.2, 0, 0.26, 0.6],
    [3.7, 20.4, 52, 24.2, 0, 0.2, 0.4],
    [4.3, 20.4, 52, 24.2, 0, 0.1, 0],
    [7.9, 20.4, 52, 24.2, 0, 0.1, 0],
  ),
  [-1]: at(
    [0, ...lap[-1]],
    [0.5, ...lap[-1]],
    [1.5, 8, 53, 26.6, 0, 0.3, 0.7],
    [1.8, 8, 52.8, 26.6, 0, 0.42, 1],
    [2.4, 1.6, 53.8, 25.4, 0.7, 0.42, 1],
    [2.8, -4, 54.5, 24, 1, 0.42, 1],
    [3.6, -21, 46, 4, 0.7, 0.42, 1],
    [4.3, -20.6, 32.2, -9.8, 0.12, 0.42, 1],
    [4.6, -20.6, 33.4, -10, 0.12, 0.12, 0],
    [5.6, -12.6, 54, 19.4, 0, 0.3, 0.7],
    [5.9, -12.6, 53.8, 19.4, 0, 0.42, 1],
    [6.7, -21, 46, 4, 0.4, 0.42, 1],
    [7.3, -19.8, 33.2, -9.8, 0.12, 0.42, 1],
    [7.6, -19.8, 34.4, -10, 0.12, 0.12, 0],
    [7.9, -20, 42, -2, 0.2, 0.12, 0],
  ),
}
// One inside the other at the cuff, and out behind her without looking round.
const given = at(
  [0, -14, 44, 6, 0.3, 0.2, 0],
  [0.7, -20.4, 33.2, -9.9, 0.12, 0.3, 0.7],
  [1, -20.4, 32.8, -9.9, 0.12, 0.42, 1],
  [1.45, -22.6, 38, -10.4, 1, 0.42, 1],
  [1.9, -25, 44, -12, 1, 0.42, 1],
  [2.5, -24, 47, -20.5, 1, 0.42, 1],
  [4.5, -24, 47, -20.5, 1, 0.42, 1],
  [4.8, -24, 47, -20.5, 1, 0.16, 0.1],
  [5.5, -21, 45.5, -7, 1, 0.24, 0],
  [6.1, -14, 44, 6, 0.3, 0.24, 0],
)
// When each is picked up and put down, the key comes up, and it is all done.
const quietly = { book: [0.35, 2.7], held: [4.55, 8.35], spare: [4.9, 8.35], up: 4.7, done: 9.4 }
const openly = { book: [0.4, 3.9], held: [1.8, 4.45], spare: [5.9, 7.45], up: Infinity, done: 7.9 }

function seatedJacket(body, shirt) {
  // The knit spreads on the bench behind the hips and rides up over
  // the thighs in front. Keep the folds below the stitched waistband.
  const firstLoop = body.vertices.length
  jacket(body, shirt, -9.1)
  for (let i = firstLoop; i < body.vertices.length; i += 3) {
    const x = body.vertices[i],
      y = body.vertices[i + 1],
      z = body.vertices[i + 2]
    if (y >= 7) continue
    const a = Math.atan2(x, z)
    const w = 1 - ease(y, -9.1, 5.5)
    const gather = 0.67 * sin(7 * a + 0.21 * y) + 0.35 * cos(11 * a - 0.32 * y)
    const sag = 1 - ease(y, -8.9, -3.4)
    body.vertices[i] += sin(a) * w * (gather + 1.02 * sag)
    body.vertices[i + 1] += w * (4.64 * ease(z, -7.5, 6.9) + 0.29 * sin(a * 4))
    body.vertices[i + 2] += cos(a) * w * (gather + 1.41 * sag)
  }
}

function pinnedBun(head) {
  // Two interleaved locks wrap around the knot. The highlights spiral
  // inwards with them, leaving a darker hollow under the crossed pins.
  head.oval(0x927f6b, 0, 9.7, -8.45, 5.48, 5.18, 4.49)
  for (const s of sides) {
    const lock = (edge) =>
      Array.from({ length: 21 }, (_, i) => {
        const u = i / 20
        const angle = (s * PI) / 2 + 8.15 * u
        const radius = 5.27 - 4.15 * u + edge * 0.26
        return [
          radius * cos(angle) + 0.46 * sin(3 * angle - 0.45),
          9.62 + radius * sin(angle) + 0.25 * cos(2 * angle),
          -8.6 - 4.93 * sin(1.7 * u) - edge * 1.33,
          0.38 + 0.62 * sin(PI * u) ** 0.54,
        ]
      })
    head.stroke(s < 0 ? 0xbba992 : 0xd5c1a5, lock(0), 1.57, [0, 0, 1], 0.95, 8)
    head.stroke(s < 0 ? 0xf3e3c8 : 0xf8ead5, lock(1), 0.24, [0, 0, 1], 0.77, 5)
    head.stroke(
      0xb97b35,
      [
        [s * 5.7, 14.2, -11.8],
        [s * 3.2, 12.7, -13.6],
        [-s * 2.4, 7.8, -14],
        [-s * 4.6, 6.2, -11.73, 0.28],
      ],
      0.36,
    )
    head.oval(0xefbe6c, s * 5.7, 14.2, -11.8, 0.93, 0.96, 0.92, 0, 9)
    head.oval(s < 0 ? 0xa53047 : ivory, s * 5.95, 14.44, -12.28, 0.69, 0.69, 0.64, 0, 9)
    head.oval(0xffefcc, s * 6.07, 14.69, -12.82, 0.17, 0.22, 0.17, 0, 6)
  }
}

export function edith(scene, p, scale) {
  const shirt = 0x633048,
    hair = 0xd5c4a9
  const { root, body, head, limbs, part, pose, finish, seatShadow } = figure(scene, p, scale, {
    yaw: -2.37,
    hip: 32,
    shirt,
    hair,
    skin: 0xe8b584,
    trim: ivory,
    pants: 0x3c2835,
    shoe: ink,
    build: 0.96,
  })
  seatedJacket(body, shirt)
  // The painted bench is a depth mask at world height 30. Place all
  // bench shadows just above its surface in Edith's local coordinates.
  const bench = 30.18 / scale
  seatShadow.position.set(0, bench, -5.7)
  seatShadow.scale.set(0.86, 0.54, 1)
  seatShadow.material.opacity = 0.9
  function onBench(x, z, width, length, yaw) {
    const shadow = seatShadow.clone()
    shadow.material = seatShadow.material.clone()
    shadow.position.set(x, bench, z)
    shadow.rotation.z = yaw
    shadow.scale.set(width, length, 1)
    root.add(shadow)
    return (weight) => {
      shadow.visible = weight > 0
      shadow.material.opacity = 0.84 * weight
    }
  }
  const manuals = limbs.map(() => {
    const shade = seatShadow.clone()
    shade.material = seatShadow.material.clone()
    shade.name = 'Shadow on the manual'
    root.add(shade)
    return { shade, pad: new Vector3(), inverse: new Quaternion() }
  })
  const bookShadow = onBench(20.45, -2.8, 0.28, 0.37, 0.5)
  const woolShadow = onBench(-20.4, -5.6, 0.27, 0.41, 0.23)
  stripe(body, 0xe3ac59, 7, 11.44, 8.76, 1.4)
  hairline(head, hair, 6)
  pinnedBun(head)
  for (const s of sides) {
    earring(head, s * 7.27, 2, 0.77, () => head.oval(ivory, s * 7.27, 1, 0.77, 0.97, 1.36, 0.91))
    body.stroke(
      0xad714f,
      [
        [s * 7, 25, 9],
        [s * 8, 31, 5],
        [s * 7, 31, -5],
        [0, 25, -9],
        [0, 18, -9],
      ],
      0.75,
    )
  }
  // A garnet clasp where the two braid ends meet.
  body.oval(0x412133, 0, 24.6, -9.52, 1.54, 1.9, 0.69)
  body.oval(0xd79c57, 0, 24.6, -9.94, 1.24, 1.57, 0.59)
  body.oval(0x903246, 0, 24.6, -10.28, 0.81, 1.05, 0.46)
  body.oval(0xffdb92, 0.25, 25.01, -10.69, 0.18, 0.25, 0.11, 0, 6)
  spectacles(head, gold, 2.32)
  for (const { lower } of limbs) cuff(lower, gold)
  const book = part(root, 'Hymn book', ...psalms),
    first = part(root, 'The mitten on the key', ...held),
    second = part(root, 'The other mitten', ...spare)
  hymnal(book)
  mitten(first, -1, true)
  mitten(second, 1, false)
  // Both mittens belong to the painting until she takes hold of them.
  const bare = [
    repaint(scene, 'Bare keys, on the left', [5376, 3584], -0.435, [
      [2066, 2136, 2149, 2245, 135],
      [2133, 2203, 2120, 2216, 75],
    ]),
    repaint(scene, 'Bare keys, on the right', [5376, 3584], -0.435, [
      [2282, 2362, 2010, 2216, -83],
      [2359, 2434, 1977, 2196, -158],
      [2358, 2434, 2182, 2197, 85],
    ]),
  ]
  const turn = new Vector3()
  // By the cuff, the fingers hanging.
  function carry(m, hand, s, u, [from, to], lying, resting) {
    const swing = 0.13 * sin(5.1 * u) * windowed(u, from, from + 0.4, to - 0.4, to)
    const up = ease(u, from, from + 0.42),
      down = ease(u, to - 0.42, to)
    m.rotation.set(1.42 + swing, s * 0.5, 0, 'YXZ')
    turn.set(0, 0, 6.4).applyEuler(m.rotation)
    const hanging = grip(hand, 0, -5.6, 0).map((v, i) => v + turn.getComponent(i))
    const [a, b, c, ...before] = lying,
      [d, e, f, ...after] = resting
    m.position.set(...blend(blend([a, b, c], hanging, up), [d, e, f], down))
    const hang = [1.42 + swing, s * 0.5, 0]
    m.rotation.set(...blend(blend(before, hang, up), after, down), 'YXZ')
  }
  let facts = null,
    plain = false
  const began = { stop: null, lift: null, give: null }
  let last = null
  function since(name, on, time, wait = 0) {
    if (!on) began[name] = null
    // With motion reduced the clock stands still, and it is all over.
    else if (plain) began[name] = time - 60
    else began[name] ??= last === null ? time - 60 : time + wait
    return began[name] === null ? null : time - began[name]
  }
  // The bass foot alternates pedals while the right hand jumps a manual.
  const update = finish((t, g, r) => {
    const loft = facts?.loft
    const [plan, moves] = loft === 'open' ? [openly, loosed] : [quietly, lifted]
    // Once she has been told, she stops. She has to have stopped before she
    // can lift anything, and have put it down before she can give it away.
    const stopped = since('stop', !!loft || facts?.edith === 'stopped', t)
    const u = since('lift', !!loft, t, stopped !== null && stopped < 1 ? 1 : 0)
    const left = u === null ? 0.7 : Math.max(0.7, plan.done - u)
    const gone = since('give', !!facts?.mittens, t, left)
    last = t
    const lifting = u ?? 0
    const again = loft === 'open' ? ease(lifting, plan.done, plan.done + 1) : 0
    const rest = stopped === null ? 0 : ease(stopped, 0, 0.9) * (1 - again)
    const giving = gone === null ? 0 : windowed(gone, -0.7, 0, 5.6, 6.6)
    if (rest > 0.4) hushed.add('organ')
    else hushed.delete('organ')
    if (loft === 'quiet' && lifting > plan.up) hushed.add('low C')
    else hushed.delete('low C')
    const beat = t * 2.35 + 0.087 * sin(t * 1.86) + 0.052 * sin(t * 0.69),
      phrase = beat % 16
    const bar = Math.floor(beat / 16) % 4
    const high = bar === 2 ? windowed(phrase, 0.6, 2, 6, 7.83) : windowed(phrase, 4.1, 4.68, 11.2, 12.2)
    const draw = bar === 3 ? windowed(phrase, 7.61, 9.34, 11.24, 13.45) : 0
    // What she is about, while she is not playing: over the keys, then beside
    // her, and in the end the window.
    const over = u === null ? 0.7 : windowed(lifting, -1, 0, plan.held[0] + 0.3, plan.held[0] + 1.4)
    const aside =
      u === null
        ? 0
        : windowed(lifting, plan.book[0] + 0.6, 2.2, 2.7, 3.3) * (loft === 'quiet' ? 1 : 0) -
          windowed(lifting, plan.held[1] - 1.1, plan.held[1] - 0.4, plan.held[1], plan.held[1] + 0.8)
    const gaze = loft === 'quiet' ? ease(lifting, plan.done - 0.9, plan.done + 0.7) * (1 - 0.2 * giving) : 0
    const playing = [0.21 + 0.041 * sin(beat * PI), 0.09 * sin(beat * 0.785), 0.054 * cos(beat * 0.785)]
    const still = [0.07 + 0.13 * over, 0.16 * over + 0.12 * aside - 0.52 * gaze, 0]
    body.rotation.set(...blend(playing, still, rest))
    head.rotation.set(
      ...blend(
        [0.37 - 0.24 * high, 0.22 * sin(beat * 0.785), 0],
        [
          0.24 + 0.2 * over + 0.12 * Math.abs(aside) - 0.2 * gaze,
          0.3 * over + 0.55 * aside - 1.06 * gaze,
          0.05 * gaze,
        ],
        rest,
      ),
    )
    // She looks round at him until she starts, and then she has the ice to
    // listen to. What she gives him she holds out without looking.
    r.focus = lerp(0.27, u === null ? 0.42 : 0.12, rest) * (1 - 0.85 * giving)
    r.hands = []
    for (const s of sides) {
      const notes =
        s > 0
          ? [1, 4, 7, 5, 8, 4, 3, 2, 1, 5, 3, 6, 5, 2, 4, 1]
          : [-6, -6, -4, -4, -3, -3, -8, -8, -5, -5, -2, -2, -6, -6, -8, -8]
      const i = Math.floor(phrase),
        f = phrase - i
      const note = (k) => notes[bar % 2 ? (16 - k) % 16 : k % 16]
      // Change fingers during the wrist lift, press on the downbeat.
      const stop = s < 0 ? draw : 0
      const strike = (1 - stop) * (1 - ease(Math.min(f, 1 - f), 0.05, 0.39))
      const finger = (k) => Math.abs(note(k % 16)) % 4
      const digit = finger(i + (f > 0.5 ? 1 : 0))
      const row = s > 0 ? high : 0
      // Waiting, she has one hand flat on the book. After it, both in her lap.
      const reach = s < 0 ? giving : 0
      const task = u === null ? (s > 0 ? flat : lap[s]) : keys(lifting, moves[s])
      const [px, py, pz, loose, curl, pinch] = reach ? blend(task, keys(gone, given), reach) : task
      const busy = Math.max(rest, reach)
      r.hands.push({
        curl: lerp(0.19 + 0.36 * stop, curl, busy),
        spread: 0.72 * (1 - stop) * (1 - busy),
        pinch: lerp(0.66 * stop, pinch, busy),
        roll: 0,
        notes: [0, 1, 2, 3].map((j) => (1 - busy) * strike * (j === digit ? 0.5 : 0.06)),
      })
      const interval = note(i + 1) - note(i)
      // Move the wrist by the difference between the intervals and the
      // fingers' own reach. The hand has to clear the red mitten at low C.
      const move = ease(f, 0.31, 0.9)
      const lateral = (j) => s * (1.5 - j) * 1.61
      const span = lerp(lateral(finger(i)), lateral(finger(i + 1)), move)
      const x = (s < 0 ? 2.8 : 7) + 1.41 * (note(i) + interval * move)
      // Let the wrist lead the fingers into a leap. Repeated bass
      // notes stay low while the other hand changes manuals.
      const jump = ease(Math.abs(interval), 0, 5)
      const lift = sin(PI * f) ** 2 * (0.95 + 1.93 * jump) + 6 * row * (1 - row)
      const lead = interval * windowed(f, 0.12, 0.51, 0.58, 1)
      const pedal = blend(
        [s * 6, 8 + (s < 0 ? 2 * sin((PI * beat) / 2) ** 2 : 0), 20 + 2 * s],
        [s * 5.4, 8, 15],
        rest,
      )
      const music = blend(
        [x - span, 55.51 + lift + 7.26 * row - 0.29 * strike, 32.85 + 5.45 * row],
        [-24, 74, 29 - 6 * windowed(phrase, 9.34, 10.55, 11.51, 12.88)],
        s < 0 ? draw : 0,
      )
      // Off the keys her elbow stays out at her side, wherever the hand goes.
      pose(s, pedal, blend(music, [px, py, pz], busy), blend([s * 0.75, -1, -0.64], [s, -0.2, -0.5], busy))
      const hand = limbs[s < 0 ? 0 : 1].hand
      const free = hand.quaternion.clone()
      hand.rotation.set(-1.45 + 0.14 * strike * (1 - busy), (-s * PI) / 2, 0.08 * s)
      hand.rotateX(0.038 * lead * (1 - busy))
      hand.quaternion.slerp(free, lerp(stop, loose, busy))

      // At the bottom of the stroke the finger pad touches the ivory.
      // Release it before moving sideways or reaching for a stop.
      const { shade, inverse, pad } = manuals[s < 0 ? 0 : 1]
      const onKeys = (1 - busy) * (1 - stop)
      const pressure = strike * ease(onKeys, 0.94, 1) * (1 - 4 * row * (1 - row))
      if (pressure > 0) {
        pad.set(x, 51.87 + 7.26 * row, 36.6 + 5.45 * row)
        pad.sub(hand.position).applyQuaternion(inverse.copy(hand.quaternion).invert())
        const fingers = r.hands[s < 0 ? 0 : 1]
        fingers.targets = []
        fingers.targets[digit] = pad
        fingers.targetWeight = pressure
      }
      shade.position.set(x - span - 0.5, 51.46 + 7.26 * row, 34.6 + 5.45 * row)
      shade.scale.set(0.34 + 0.019 * lift, 0.44 + 0.022 * lift, 1)
      shade.material.opacity = (0.83 - 0.1 * lift + 0.13 * strike) * onKeys ** 2
      shade.visible = shade.material.opacity > 0.001
    }
    const [near, far] = limbs.map((l) => l.hand)
    // The book goes to the bench beside her, or back where it was, square.
    const [taken, down] = plan.book
    const inHand = u === null ? 0 : windowed(lifting, taken, taken + 0.2, down - 0.2, down)
    const placed = u === null ? 0 : ease(lifting, taken, down)
    const place = loft === 'quiet' ? [20.8, bench + 1.39, -2.6] : [21.4, 48.4, 30.2]
    const under = grip(far, 0, -5.4, 0)
    book.position.set(
      ...blend(blend(psalms, place, placed), [under[0] + 0.6, under[1] - 2.2, under[2] + 0.8], inHand),
    )
    book.rotation.set(0.02 - 0.08 * inHand, lerp(0.16, loft === 'quiet' ? 0.5 : 0, placed), 0.05 * (1 - placed))
    bookShadow(loft === 'quiet' ? ease(lifting, down - 0.36, down) : 0)
    woolShadow(ease(lifting, plan.held[1] - 0.31, plan.held[1]) * (1 - ease(gone ?? 0, 1, 1.4)))
    const pick = [plan.held, plan.spare]
    ;[first, second].forEach((m, i) => {
      const hidden = u === null || lifting < pick[i][0] || (gone !== null && gone > 4.75)
      m.visible = !hidden
      bare[i](u === null ? 0 : ease(lifting, pick[i][0], pick[i][0] + 0.16))
      if (hidden) return
      // The second is laid on the first, a little across it.
      const resting = [-20.9 + 1.4 * i, bench + 2.25 + 2.14 * i, -5.4 - 0.7 * i, 0.04, 0.42 - 0.5 * i, 0.05 * i]
      const lying = i ? [...spare, 0.7, 0.3, 0] : [...held, 0.05, 1.86, 0]
      const bearer = i || loft === 'open' ? near : lifting < 6.5 ? far : near
      carry(m, bearer, bearer === near ? -1 : 1, lifting, pick[i], lying, resting)
      if (!i && loft === 'quiet') {
        // From one hand to the other, in her lap.
        const pass = ease(lifting, 6.2, 6.75)
        if (pass > 0 && pass < 1) {
          const a = grip(far, 0, -5.6, 0),
            b = grip(near, 0, -5.6, 0)
          const change =
            lifting < 6.5 ? b.map((v, k) => (v - a[k]) * pass) : a.map((v, k) => (v - b[k]) * (1 - pass))
          m.position.set(...m.position.toArray().map((v, k) => v + change[k]))
        }
      }
      if (gone !== null) {
        const out = m.position.toArray(),
          lies = [m.rotation.x, m.rotation.y, m.rotation.z]
        carry(m, near, -1, gone, [1, 60], [...out, ...lies], [...out, ...lies])
        m.position.x += 0.9 * i * ease(gone, 1, 1.4)
      }
    })
    r.face = {
      smile: lerp(0.45 * high, 0.5 * gaze + 0.2 * giving, rest),
      effort: 0.48 * (1 - high) * (1 - rest),
      brow: lerp(0.46 * draw, 0.42 * gaze + 0.2, rest),
      y: lerp(-0.87 + 0.59 * high, -0.7 + 0.7 * gaze, rest),
      x: lerp(-0.89 * draw + 0.36 * sin(beat * 0.785), -0.5 * gaze, rest),
    }
  })
  return (time, dt, player, active, known, reduced) => {
    facts = known
    plain = !!reduced
    return update(time, dt, player, active, known, reduced)
  }
}

export function dell(scene, p, scale) {
  const shirt = 0x273c4b,
    hair = 0x2f2222
  const { root, body, head, limbs, part, pose, settleBody, finish } = figure(scene, p, scale, {
    yaw: -2.52,
    hip: 35,
    hair,
    shirt,
    skin: 0xdda589,
    pants: 0x21313a,
    shoe: ink,
    build: 1.13,
    shoulder: 14,
    jaw: 5.9,
  })
  jacket(body, shirt, -2, 1.12)
  // The tie sat on a closed jacket front and read as a lever. It now
  // lies on a pale shirt between the lapels.
  lapels(body, 0x35506a, 0xcfd9de)
  tie(body, ink)
  cap(head, 0x1d2f40, ink, 8.06)
  stripe(head, 0xb99854, 10.26, 8.12, 8.74, 0.61)
  head.oval(hair, 0, 6, -5.15, 7.53, 5.72, 3.42)
  for (const { upper, s } of limbs) {
    // The woven shield is sewn round the curved upper sleeve.
    const badge = (x, y, z) => [s * (5.73 + x - 0.091 * z * z - 0.017 * (y + 5) ** 2), y, z]
    const edge = [
      [-2.2, 1.95],
      [-3.5, 2.43],
      [-5.56, 2.21],
      [-7.25, 1.23],
      [-8, 0.15],
    ]
    const layer = (c, gap, shrink) =>
      upper.panel(
        c,
        edge.map(([y, w]) => [-1, -0.5, 0, 0.5, 1].map((a) => badge(gap, -5 + (y + 5) * shrink, a * w * shrink))),
      )
    layer(0x101d2c, 0.26, 1.18)
    layer(0xd3a35c, 0.38, 1)
    layer(0x243754, 0.49, 0.82)
    for (const k of sides) {
      upper.stroke(
        0xffd586,
        [badge(0.63, -5.45, 0), badge(0.63, -5.15, 0.82 * k), badge(0.63, -4.51, 1.48 * k)],
        0.24,
      )
      upper.stroke(0xe7b161, [badge(0.64, -4.11, 0), badge(0.64, -5, 0.59 * k), badge(0.64, -6.31, 0)], 0.19)
    }
    body.stroke(
      0x182331,
      [
        [s * 7, 30, 5],
        [s * 8, 32, -3],
        [s * 8, 24, -8],
      ],
      1.47,
    )
  }
  const receiver = part(head, 'Monitor headset')
  // A flat sprung band over the cap, hard cups on felt cushions hung
  // from wire yokes, and a gooseneck microphone in a foam shield.
  receiver.stroke(
    0x24262b,
    [
      [-8.6, 7, 0],
      [-8.8, 12, 0],
      [-5.5, 16.4, 0],
      [0, 17.6, 0],
      [5.5, 16.4, 0],
      [8.8, 12, 0],
      [8.6, 7, 0],
    ],
    0.55,
    [0, 0, 1],
    2.6,
    8,
  )
  for (const s of sides) {
    receiver.oval(0x30353c, s * 8, 5, 0, 1.5, 4.6, 4.3)
    receiver.oval(ink, s * 9.2, 5, 0, 1.6, 4, 3.7)
    receiver.oval(0xb99854, s * 10.7, 5, 0, 0.25, 1.3, 1.3)
    for (const f of sides)
      receiver.stroke(
        0x878d92,
        [
          [s * 8.7, 9.3, 0],
          [s * 9.7, 8.5, f * 2.3],
          [s * 10.1, 6.7, f * 3.5],
          [s * 9.8, 5, f * 3.6],
        ],
        0.3,
      )
    receiver.oval(0x878d92, s * 8.7, 9.1, 0, 0.7, 0.9, 0.9)
  }
  receiver.oval(0x878d92, 10.2, 3.6, 1.6, 0.6, 0.8, 0.8)
  receiver.stroke(
    0x15171a,
    [
      [10.2, 3.6, 1.6],
      [11, 2.9, 4.4],
      [10, 2, 7.6],
      [7.4, 1.3, 9.6],
      [5.4, 1, 10],
    ],
    0.36,
  )
  receiver.oval(0x878d92, 5.9, 1.05, 9.95, 0.5, 0.62, 0.62)
  receiver.oval(0x23262b, 4, 1, 10, 2, 1.3, 1.3)
  const torch = part(root, 'Inspection torch')
  // A ribbed black barrel with a brass tail ring and a red slide switch,
  // flaring to a brass head round the lens.
  torch.loft(
    ink,
    [
      [-6.3, 1.9, 1.9, 0, 0.7],
      [-6, 2.42, 2.42],
      [2.6, 2.42, 2.42],
      [3.5, 2.75, 2.75],
    ],
    16,
  )
  stripe(torch, 0xb99854, -5.5, 2.5, 2.5, 0.5)
  for (const y of [-3.4, -2.2, -1, 0.2]) stripe(torch, 0x30353c, y, 2.54, 2.54, 0.55)
  torch.oval(0x9a2f2a, 0, 1.9, 2.45, 0.6, 0.95, 0.4)
  torch.loft(
    0xb99854,
    [
      [3.4, 2.7, 2.7, 0, 0.85],
      [4.2, 3.1, 3.1],
      [6, 3.2, 3.2],
      [6.35, 3, 3, 0, 0.85],
    ],
    16,
  )
  torch.oval(ivory, 0, 6.3, 0, 2.7, 0.35, 2.7)
  torch.oval(0xfff4c2, 0, 6.5, 0, 1.5, 0.3, 1.5)
  // The brass lamp lies beside the keyboard throughout the shift.
  // Close the hand before lifting and keep it on the grip until the
  // barrel touches the desk again. The lens points along its local Y.
  const rest = [25, 57.7, 39]
  const axisX = new Vector3(1, 0, 0)
  const axisY = new Vector3(0, 1, 0)
  const wrists = sides.map((s) =>
    new Quaternion()
      .setFromAxisAngle(axisY, -0.14 * s)
      .multiply(new Quaternion().setFromAxisAngle(axisX, -1.44))
      .multiply(new Quaternion().setFromAxisAngle(axisY, (-s * PI) / 2)),
  )
  const up = new Quaternion().setFromAxisAngle(axisX, -2.96)
  const gripAngle = new Quaternion()
    .setFromAxisAngle(axisY, 0.55)
    .multiply(new Quaternion().setFromAxisAngle(axisX, -PI / 2))
  const turn = new Quaternion()
  return finish((t, g, r) => {
    const phase = t % 41.4
    const check = windowed(phase, 15, 16.45, 21.2, 22.37)
    const sweep = windowed(phase, 16.56, 18.57, 19.18, 21.42)
    const reach = windowed(phase, 14.93, 15.55, 22.03, 22.69)
    const grasp = windowed(phase, 15.43, 15.74, 21.91, 22.19)
    const lift = windowed(phase, 15.72, 16.5, 21.23, 21.92)
    const salute = r.hello * (1 - reach)
    const flag = windowed(phase, 28.85, 29.62, 30.96, 31.74) * (1 - salute)
    r.focus = 1 - 0.93 * reach - 0.74 * flag
    const u = t % 13.8,
      radio = windowed(u, 5.1, 6.26, 8.81, 10.32) * (1 - reach) * (1 - salute),
      scan = windowed(u, 0.7, 2.2, 4.25, 5.59) - windowed(u, 8, 9.83, 11.3, 13.6)
    // His eyes find the switch, then lead the beam to the second set.
    const follow = windowed(phase, 16.36, 18.31, 19.06, 21.1)
    const down = reach - lift
    body.rotation.set(
      0.23 - 0.22 * radio + 0.16 * flag + 0.085 * down - 0.064 * lift,
      0.17 * scan + 0.14 * follow - 0.18 * down,
      -0.047 * down,
    )
    head.rotation.set(
      -0.41 + 0.63 * radio + 0.54 * down + 0.14 * lift,
      0.39 * scan * (1 - reach) + 0.48 * follow - 0.19 * lift + 0.26 * down,
      0.13 * radio - 0.04 * follow,
    )
    settleBody()
    const cup = grip(body, ...grip(head, 12.54, 4.46, -1.68))
    const tap = (offset) => {
      const beat = (u + offset) % 4.6
      return windowed(beat, 0.03, 0.28, 1.24, 1.48) + windowed(beat, 2.1, 2.37, 3.86, 4.19)
    }
    const left = tap(0),
      right = tap(1.14)
    const other = [-12 + 3 * sin(1.8 * t), 60.67 + 0.34 * left * sin(14 * t), 41.5 + 1.1 * left]
    pose(-1, [-9, 6, 23], blend(other, [-4, 81, 42], flag))
    const typing = [6.4 + 2.7 * sin(2.45 * t), 60.72 + 0.39 * right * sin(16 * t), 42.1 + right]
    const travel = sin(PI * lift)
    const lamp = blend(rest, [6 + 17 * sweep, 68 + 0.45 * sin(4 * sweep), 32], lift)
    lamp[1] += 3.3 * travel
    lamp[2] -= 3.2 * travel
    torch.position.set(...lamp)
    torch.rotation.set(lerp(1.57, 1.36, lift), lerp(-0.12, 0.68 * sweep - 0.23, lift), 0, 'YXZ')
    torch.userData.glow = ease(lift, 0.49, 0.91)
    torch.userData.lift = lift
    const hold = grip(torch, 3.56, -0.85, -3.65)
    const hand = blend(blend(blend(typing, cup, radio), [10, 79, 13], salute), hold, reach)
    hand[1] += 3.6 * sin(PI * reach) + 2.4 * sin(PI * radio)
    hand[0] += 3 * sin(PI * radio)
    pose(1, [6, 5.6, 25], hand, [1, -1, 0.16])
    // Rest with the palms down. Turn each wrist independently on
    // the way to the switch, the headset or the monitor.
    limbs[0].hand.quaternion.slerp(wrists[0], 1 - flag)
    const typingWeight = (1 - salute) * (1 - reach) * (1 - radio)
    const wrist = limbs[1].hand.quaternion
    wrist.copy(wrists[1])
    if (radio) wrist.slerp(turn.copy(body.quaternion).multiply(head.quaternion).multiply(up), radio)
    if (salute) wrist.slerp(up, salute)
    if (reach) wrist.slerp(turn.copy(torch.quaternion).multiply(gripAngle), reach)
    r.face = {
      smile: 0.39 * salute,
      effort: 0.53 * check,
      brow: 0.67 * radio + 0.26 * flag,
      x: lift * (1.54 * follow - 0.77) + 0.42 * down,
      y: -0.71 * (1 - radio) + flag + 0.57 * down,
    }
    r.hands = [
      { curl: 0.25, point: flag, notes: [0, 0, 0.145 * left * sin(13 * t), -0.13 * left * sin(13 * t)] },
      {
        curl: 0.25 + 0.17 * radio - 0.22 * salute + 0.64 * grasp,
        spread: 0.44 * salute + 0.13 * radio,
        pinch: 0.27 * grasp,
        roll: 0.16 * salute,
        notes: [0, 0, 0.13 * right * sin(16 * t) * typingWeight, -0.13 * right * sin(16 * t) * typingWeight],
      },
    ]
  })
}

export function maris(scene, p, scale) {
  const shirt = 0x174375,
    hair = 0x56281d
  const { body, head, root, part, limbs, pose, settleBody, finish } = figure(scene, p, scale, {
    yaw: 0.69,
    hip: 31,
    shirt,
    hair,
    skin: 0xf5c3aa,
    pants: 0x26384e,
    shoe: ivory,
    lace: 0x568e9c,
    build: 0.94,
    trim: ivory,
  })
  jacket(body, shirt, -3)
  for (const { s, upper, lower } of limbs) {
    upper.stroke(
      ivory,
      [
        [s * 1.61, 2, 0],
        [s * 4.29, -4, 0],
        [s * 4.32, -12, 0],
        [s * 3.93, -18, 0],
      ],
      0.72,
    )
    cuff(lower)
  }
  head.loft(
    0xf06b2b,
    [
      [6, 7.59, 6.88, -1],
      [9.2, 8.15, 8.29],
      [11, 8.15, 8.49],
      [13, 7.57, 7.73],
      [15, 6.12, 6.34],
      [16.44, 4.15, 4.3],
      [17.25, 2.12, 2.38],
      [17.51, 0.32, 0.39],
    ],
    48,
    (v, a, i) => {
      v[1] -= Math.max(0, 3 - i) * 0.64 * (1 - cos(a))
      v[3] *= 0.91 + 0.087 * cos(12 * a)
    },
  )
  head.loft(
    0xffb455,
    [
      [8.97, 8.33, 8.56],
      [9.26, 8.53, 8.79],
      [10.11, 8.49, 8.81],
    ],
    36,
    (v, a) => (v[1] -= 1.16 * (1 - cos(a))),
  )
  for (const s of sides) head.oval(0xee7135, s * 6.38, 5.21, -1.67, 1.86, 4.71, 4.02)
  // Two moulded seams follow the crown and pick up the poolside lamps.
  for (const side of sides) {
    const ridge = [
      [4.33, 6.53, -5.94],
      [4.4, 9.83, -6.88],
      [3.94, 13.57, -6.05],
      [3.48, 15.89, -3.71],
      [3.24, 16.94, 0],
      [3.45, 15.92, 3.64],
      [3.94, 13.58, 6.09],
      [4.39, 11.03, 7.24],
      [4.4, 9.88, 7.03],
    ].map(([x, y, z]) => [x * side, y, z])
    head.stroke(0xb43a19, ridge, 0.33)
    head.stroke(
      0xffbc62,
      ridge.map(([x, y, z]) => [x + side * 0.18, y + 0.12, z]),
      0.21,
    )
    // A small wave in the rubber over the ear.
    head.oval(0xffe6ae, side * 7.99, 11.43, 1.16, 0.42, 1.96, 2.27)
    head.oval(0x134359, side * 8.12, 11.43, 1.16, 0.42, 1.7, 2.02)
    for (const y of [11.1, 11.97])
      head.stroke(
        0xa5eee7,
        [
          [side * 8.46, y, -0.36],
          [side * 8.6, y + 0.17, 0.39],
          [side * 8.6, y - 0.16, 1.5],
          [side * 8.4, y + 0.08, 2.64],
        ],
        0.157,
      )
  }
  for (const { foot } of limbs) {
    foot.loft(0x164159, [
      [-5.61, 4.54, 9.65, 3.66],
      [-5.22, 4.82, 9.97, 3.72],
      [-4.99, 4.86, 10.05, 3.77],
    ])
    for (const side of sides) {
      for (const shift of [-1.41, 1.18])
        foot.stroke(
          0x1e727d,
          [
            [side * 4.57, -3.98, 0.86 + shift],
            [side * 4.57, -2.56, 1.92 + shift],
            [side * 4.28, -0.74, 3.61 + shift],
            [side * 3.65, 0.79, 4.77 + shift],
          ],
          0.68,
          [0, 0, 1],
          0.61,
        )
    }
    for (let i = 0; i < 3; i++) {
      for (const side of sides)
        foot.stroke(
          0x347685,
          [
            [side * 2.24, 2.01 - i * 0.84, 5.83 + i * 1.47],
            [0, 2.49 - i * 0.87, 6.46 + i * 1.47],
            [-side * 2.16, 1.36 - i * 0.82, 6.98 + i * 1.47],
          ],
          0.21,
        )
    }
  }
  const goggles = part(root, 'Swim goggles')
  const strap = part(goggles, 'Goggle strap')
  const gleam = part(goggles, 'Pool light')
  const fitAngle = goggles.quaternion.clone()
  const fitPoint = goggles.position.clone()
  for (const s of sides) {
    // A deep cup behind each tinted lens, a soft gasket, a glint, a
    // lug at the temple and a flat strap in place of a cord.
    goggles.oval(0x14606c, s * 3.48, 0, -0.75, 3.3, 2.3, 1.3)
    goggles.oval(0x2397a7, s * 3.48, 0, 0, 3.57, 2.51, 1.2)
    hoop(goggles, ink, s * 3.43, 0, 0.66, 3.51, 0.48, 2.42)
    hoop(goggles, 0x1b7f8d, s * 3.43, 0, -1.3, 3.2, 0.5, 2.2)
    gleam.oval(0xf4ffff, s * 3.48 - 1.1, 0.85, 1.14, 0.94, 0.32, 0.17, 0.46)
    gleam.oval(0x9fdedc, s * 3.48 + 0.28, 1.25, 1.05, 0.28, 0.24, 0.17)
    goggles.stroke(
      0x85e5d9,
      [
        [s * 3.48 - 2, -1.22, 0.94, 0.3],
        [s * 3.48, -1.64, 0.96],
        [s * 3.48 + 2, -1.08, 0.91, 0.3],
      ],
      0.22,
    )
    goggles.oval(ink, s * 7.05, 0, 0.1, 0.75, 1, 0.7)
    strap.stroke(
      0x1d2a31,
      [
        [s * 7.2, 0, 0],
        [s * 9, -2, -1],
        [s * 8, -7, 0.6],
        [s * 4, -11, 1.4],
        [0, -12, 1.6],
      ],
      0.62,
      [0, 0, 1],
      0.36,
      6,
    )
  }
  goggles.stroke(
    0xe6eef0,
    [
      [-0.75, 0.35, 0.55],
      [0, 0.95, 0.95],
      [0.75, 0.35, 0.55],
    ],
    0.3,
  )
  strap.oval(0xb9c6ca, 0, -12, 1.6, 1.25, 0.8, 0.4)
  for (const s of sides) strap.oval(0x1d2a31, s * 0.45, -12, 1.93, 0.16, 0.48, 0.14)
  let blendTime = 0,
    greetingTime = 0,
    weight = 0
  const perform = finish((t, g, r) => {
    // Finish one wipe and tip the lenses towards the light before
    // meeting the visitor's eyes. Keep the independent idle underneath.
    const look = weight * ease(greetingTime, 2.5, 3.38)
    const raised = windowed(greetingTime, 1.12, 2.03, 2.53, 3.5)
    const fit = (1 - weight) * windowed(t % 29.1, 11.23, 12.29, 15.47, 16.56)
    const u = t % 9.7,
      polish = lerp(windowed(u, 0.4, 1.3, 3.99, 4.7), 1 - ease(greetingTime, 0.9, 1.35), weight) * (1 - fit),
      check = lerp(windowed(u, 4.92, 6.15, 7.76, 9.5), raised, weight) * (1 - fit) + fit
    body.rotation.x = 0.39 - 0.28 * check - 0.19 * look
    head.rotation.set(
      0.53 - 0.77 * check - 0.78 * look,
      (1 - fit) * 0.16 * sin(2 * t) * (1 - 0.8 * look),
      0.15 * check * (1 - fit),
    )
    // Locate the bridge only after the gaze and shoulders have settled.
    r.focus = (1 - 0.91 * fit) * (1 - weight + look)
    settleBody()
    fitAngle.multiplyQuaternions(body.quaternion, head.quaternion)
    fitPoint.set(...grip(body, ...grip(head, 0, 6.3, 9.17)))
    goggles.position.set(0, 48 + 30 * check + 1.53 * polish, 31 - 7 * check + 3 * r.hello).lerp(fitPoint, fit)
    const inspect = lerp(
      windowed(t % 29.1, 24.61, 25.5, 26.38, 27.74),
      windowed(greetingTime, 1.67, 2.21, 2.42, 2.91),
      weight,
    )
    goggles.rotation.set(
      (0.38 + 0.074 * polish * sin(t * 11 - 0.5)) * (1 - check),
      0.43 * inspect - 0.17 * polish,
      -0.19 * inspect + 0.087 * polish * cos(t * 11),
    )
    goggles.quaternion.slerp(fitAngle, fit)
    // Hinge the loose strap at its two lugs. As the frame lifts,
    // the buckle stays below the bridge and trails the hands.
    const tug = windowed(u, 4.94, 5.77, 6.06, 6.72) - windowed(u, 7.81, 8.45, 8.88, 9.53)
    strap.rotation.x = -0.85 * goggles.rotation.x - 0.12 - 0.26 * tug - 0.065 * polish * sin(t * 11 - 1.1)

    strap.scale.y = 1 + 0.059 * tug + 0.024 * polish * cos(t * 11 - 0.4)
    gleam.position.x = 0.68 * sin(goggles.rotation.y * 2.6) + 0.42 * (1 - check)
    gleam.position.y = -0.56 * goggles.rotation.x
    gleam.scale.y = 0.7 + 0.3 * check
    // The inside of the right lens travels over the striped cuff.
    for (const s of sides)
      pose(
        s,
        [s * 7, 5.6, 27 + s * 4],
        grip(
          goggles,
          s * (8.15 + 1.46 * check) - (s === 1 ? polish * (7.9 + 1.43 * sin(t * 11)) : 0),
          0.23 - 2.05 * fit + (s === 1 ? polish * (3.96 + 0.46 * cos(t * 11)) : 0),
          s === 1 ? -4.36 * polish : 0,
        ),
      )
    r.face = {
      effort: 0.52 * polish + 0.27 * fit,
      brow: 0.56 * check + 0.4 * look,
      y: -0.9 + 0.92 * check + 0.95 * look,
      tilt: 0.44 * (check - fit),
    }
    r.hands = sides.map((s) => ({
      curl: 0.53 + 0.14 * fit + (s === 1 ? 0.29 * polish : 0),
      pinch: 0.69 + 0.24 * polish,
      roll: (s === 1 ? 0.57 * polish : 0) + 0.08 * polish * sin(13 * t) * s,
      bend: 0.17 * fit + (s === 1 ? 0.24 * polish : 0),
    }))
  })
  return (time, dt, visitor, active, facts, reduced) => {
    // Reverse a partial blend if the panel reopens while the goggles
    // are still returning to the idle pose. Freeze the cue on dismissal.
    if (reduced) blendTime = greetingTime = 0
    else if (active) {
      greetingTime = Math.min(4, greetingTime + dt)
      blendTime = Math.min(1, blendTime + dt / 0.55)
    } else {
      blendTime = Math.max(0, blendTime - dt / 0.72)
      if (!blendTime) greetingTime = 0
    }
    weight = ease(blendTime, 0, 1)
    const response = perform(time, dt, visitor, active, facts, reduced)
    for (const { contact } of limbs) {
      contact.scale.set(0.39, 0.79, 1)
      contact.material.opacity = 0.98
    }
    return response
  }
}

// The last one out. It comes down off the lamp on to her hat, and opens and
// shuts its wings there for as long as anybody cares to look.
function silkMoth(part, hat) {
  const moth = part(hat, 'The twentieth moth')
  moth.oval(0xe9dfc9, 0, 0.7, 0.3, 0.85, 0.75, 2.1)
  moth.oval(0xf3ecdc, 0, 0.95, -1.5, 0.95, 0.85, 0.95)
  const wings = sides.map((s) => {
    moth.stroke(
      0x9c8560,
      [
        [s * 0.3, 1.2, -2.2],
        [s * 1.1, 1.7, -3.2],
        [s * 2, 1.6, -3.7, 0.4],
      ],
      0.2,
    )
    const wing = part(moth, 'Moth wing', s * 0.5, 0.8, 0)
    wing.oval(0xf4eee0, s * 3.1, 0.02, -0.9, 3.3, 0.16, 2, s * 0.02)
    wing.oval(0xe6dcc6, s * 2.2, -0.04, 1.7, 2.3, 0.14, 1.8)
    wing.oval(0xb79f78, s * 3.7, 0.17, -0.9, 0.62, 0.06, 0.62)
    return { s, wing }
  })
  const cue = once()
  return (time, happened, reduced) => {
    const u = cue(time, happened, reduced)
    moth.visible = u !== null && u > 5
    if (!moth.visible) return
    const landed = ease(u, 7.4, 7.9)
    const [x, y, z] = keys(u, [
      [5, 27, 13, 20],
      [5.9, 22, 31, 4],
      [6.8, 9, 28, -7],
      [7.7, 1.5, 17.9, 1.5],
    ])
    const flutter = 1 - landed
    moth.position.set(x, y + 0.8 * flutter * sin(17 * u), z)
    moth.rotation.set(0.2 * flutter, 0.7 + 1.8 * flutter, 0)
    moth.scale.setScalar(lerp(0.5, 1, ease(u, 5, 6)))
    const beat = flutter * (0.35 + 0.75 * sin(31 * u)) + landed * (0.16 + 0.5 * windowed(time % 7.3, 1.2, 2.4, 2.8, 4.6))
    for (const { s, wing } of wings) wing.rotation.z = s * beat
  }
}
// Frida Östman, among the pots and, later on, at the end of her own bed. The hat
// is on her head, or a thing of its own when she is going to take it off.
export function ostman(scene, p, scale, o) {
  const hair = 0x462623,
    shirt = 0x63814b
  const made = figure(scene, p, scale, {
    shirt,
    hair,
    skin: 0xe7b492,
    pants: 0x4f472a,
    shoe: 0x773928,
    trim: 0xd7bc79,
    ...o,
  })
  const { root, head, body, part } = made
  jacket(body, shirt, -8)
  apron(body, 0x854129, 0xd49c67, 24, -10, 8)
  hairline(head, hair, 7)
  braid(head, hair, 0, 6, -7, 7, 0.41)
  const hat = o.loose ? part(root, 'Straw hat') : head
  hat.userData.profile = p.profile
  brimmedHat(hat, 0xe6b464, 0x824134, 0xd59254, 14.21, 8.64, 10.78, 7.06)
  return { ...made, hat, moth: silkMoth(part, hat) }
}
export function fern(scene, p, scale) {
  const { root, head, body, hat, moth, part, fixture, pose, settleBody, finish } = ostman(scene, p, scale, {
    yaw: 0.22,
    loose: true,
  })
  const can = part(root, 'Long-spout watering can')
  can.rotation.order = 'YXZ'
  can.fabric = [0.32, 0.26, 0.21]
  // A galvanised can painted teal: an open mouth with water standing in
  // it, a hood over the spout half, two pressed hoops, a braced spout
  // and a brass rose drilled with holes.
  const teal = 0x358b86
  can.loft(
    teal,
    [
      [-9, 8.1, 8.1, 0, 0.72],
      [-8.5, 8.7, 8.7, 0, 0.88],
      [8, 8.7, 8.7],
      [8.7, 8.9, 8.9],
      [8.6, 8.3, 8.3, 0, 0.6],
      [7.8, 8.15, 8.15, 0, 0.49],
      [-8.3, 8.15, 8.15, 0, 0.21],
    ],
    28,
  )
  const level = reservoir(part, can)
  can.loft(
    0x2f7b77,
    [
      [8.5, 8.8, 8.8, 0, 0.9],
      [9.1, 8.7, 8.7],
    ],
    28,
    (v) => {
      v[0] = Math.max(0, v[0])
    },
  )
  for (const y of [-5.6, 3.4])
    can.stroke(
      0x2a6f6c,
      Array.from({ length: 25 }, (_, i) => [8.75 * sin((i * PI) / 12), y, 8.75 * cos((i * PI) / 12)]),
      0.5,
    )
  can.stroke(
    gold,
    Array.from({ length: 25 }, (_, i) => [8.85 * sin((i * PI) / 12), 8.75, 8.85 * cos((i * PI) / 12)]),
    0.42,
  )
  can.stroke(
    0x335958,
    [
      [-8.4, 7, 0],
      [-7.7, 11.6, 0],
      [-4, 14.2, 0],
      [0, 15, 0],
      [4, 14.2, 0],
      [7.7, 11.6, 0],
      [8.4, 7, 0],
    ],
    0.95,
    [0, 0, 1],
    0.75,
    8,
  )
  can.stroke(
    teal,
    [
      [6.5, -5.4, 0, 1.25],
      [11, -4, 0, 1.1],
      [16, 0.8, 0, 0.8],
      [20.6, 5.6, 0, 0.6],
    ],
    2.1,
  )
  can.stroke(
    0x2a6f6c,
    [
      [8.4, 6.4, 0],
      [12, 3.4, 0],
      [15.2, 0.4, 0],
    ],
    0.45,
  )
  can.stroke(
    gold,
    [
      [19.6, 4.6, 0, 0.5],
      [20.8, 5.8, 0, 0.75],
      [21.9, 6.9, 0, 1.1],
    ],
    2.6,
  )
  can.oval(gold, 22.1, 7.1, 0, 3.1, 0.55, 3.1, -0.79)
  for (let k = 0; k < 7; k++) {
    const rho = k ? 1.7 : 0,
      turn = (k * PI) / 3
    can.oval(
      0x5e3d1c,
      22.6 + 0.71 * rho * cos(turn),
      7.6 - 0.71 * rho * cos(turn),
      rho * sin(turn),
      0.34,
      0.34,
      0.34,
      0,
      6,
    )
  }
  enamel(can)
  const drops = Array.from({ length: 18 }, (_, i) => {
    const bead = part(root, 'Droplet')
    bead.fabric = [0.16, 0.09, 0.03]
    bead.loft(i % 3 ? 0x5aa3aa : 0xe6f7f1, [
      [-1.1, 0.04, 0.04], [-0.6, 0.38, 0.38], [0.32, 0.32, 0.32], [1.2, 0.03, 0.03],
    ], 6)
    return bead
  })
  // Evaluate the spout at emission so the drops already in flight
  // keep falling independently of Frida's hands.
  const marks = [
    [435, 542, 0.27, 8.1],
    [431, 517, -1.16, 2.64],
    [391, 510, 0.19, 3.01],
    [360, 513, -1.89, 8.1],
  ]
  const route = stations(root, 0.362, marks, [0, 1, 2, 3, 2, 1, 2, 1, 0, 1, 2, 3, 2, 3, 2, 1])
  const plants = [0, 3].map((idx) => geranium(part, fixture(marks[idx], 'Planter'), idx === 3))
  const direction = new Vector3(), vertical = new Vector3(0, 1, 0)
  function pour(u, near) {
    const lift = windowed(u, 0.61, 2.07, 5.69, 7.76)
    const tilt = windowed(u, 1.29, 2.49, 5.32, 6.68)
    const sweep = windowed(u, 2.7, 4.87, 5.59, 7.1)
    return {
      lift,
      tilt,
      sweep,
      x: -6 + 2 * lift + 4 * sweep,
      y: 48 + 6 * lift - 2 * sweep,
      z: 21 + 5 * lift - 2 * sweep,
      angle: -0.92 * tilt - 0.04 * lift,
      yaw: near ? -0.69 * tilt : 0,
    }
  }
  // Down the bee ladder, by way of the back of the fountain. Wherever she is when
  // she hears it, she finishes the pot she is on first.
  const way = [[1, 3], [3], [3], []]
  const leave = (k) =>
    stations(
      root,
      0.4,
      [
        [...marks[k].slice(0, 3), 0.2],
        ...way[k].map((i) => [marks[i][0], marks[i][1], i === 1 ? -1.55 : -0.42, 0]),
        [316, 580, -0.42, 0],
      ],
      way[k].map((_, i) => i).concat(way[k].length, way[k].length + 1),
    )
  let wanted = false,
    settled = false,
    busy = false,
    // The moment on her round she stopped at, and the way from there.
    held = null,
    exit = null,
    stopped = 0,
    left = null
  function round(t) {
    const step = route(t)
    if (!wanted) {
      held = exit = left = null
      return step
    }
    if (held === null) {
      const u = step.away - 0.9
      if (!settled && !(u >= 0 && step.turn === 0 && (u < 0.06 || u >= marks[step.station][3]))) return step
      held = t
      stopped = settled ? t - 600 : t
      if (!settled) exit = leave(step.station)
    }
    const u = t - stopped
    if (settled || !exit) return { ...step, gone: true, over: u }
    const before = route(held),
      stood = { ...root.userData.gait }
    if (left === null && u > 6.2 && !busy) left = t
    const walk = left === null ? 0 : Math.min(t - left, 30)
    const next = exit(walk),
      k = ease(u, 0, 1.2)
    const last = way[before.station].length + 1
    const gone = walk > 1 && next.station === last && next.away >= 0
    if (gone) settled = true
    if (k === 1) return { ...next, at: () => -100, over: u, gone }
    const gait = root.userData.gait
    for (const key of Object.keys(gait)) gait[key] = lerp(stood[key], gait[key], k)
    return {
      ...next,
      at: before.at,
      visit: before.visit,
      shift: lerp(before.shift, next.shift, k),
      bob: lerp(before.bob, next.bob, k),
      lag: lerp(before.lag, next.lag, k),
      leadTurn: lerp(before.leadTurn, next.leadTurn, k),
      foot: (s) => blend(before.foot(s), next.foot(s), k),
      over: u,
    }
  }
  const onHead = new Quaternion(),
    inHand = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.95),
    seat = new Vector3()
  const update = finish((t, g, r) => {
    const { at, shift, bob, foot, lag, leadTurn, visit, sweep: stride = 0, over: d = -1, gone = false } = round(t)
    root.visible = !gone
    // She looks at the hat, and puts it back on, and then the can goes down.
    const off = windowed(d, 1.25, 2.1, 3.1, 3.95),
      stoop = windowed(d, 4.1, 5.1, 5.3, 6.1),
      free = ease(d, 0.3, 1.1)
    const u = Math.max(at(0), at(3))
    const near = at(0) >= 0
    const { lift, tilt, sweep, x, y, z, angle, yaw } = pour(u, near)
    const check = windowed(at(1), 0.07, 0.8, 1.57, 2.48)
    const dip = windowed(at(2), 0.06, 1, 1.89, 2.87)
    const look = windowed(u, 0.22, 1.43, 6.68, 7.72)
    const sniff = check * (visit % 4 === 1 ? 1 : 0.3)
    r.focus = (1 - 0.74 * tilt) * (1 - 0.9 * Math.max(off, stoop))
    body.position.set(shift * (1 - lift) + 2.4 * sweep, 51 + bob - 9 * dip - 11 * stoop, 2 * dip)
    body.rotation.set(0.12 + 0.32 * lift + 0.32 * dip + 0.62 * stoop, 0.12 * sweep - 0.22 * check - 0.12 * stoop, -0.059 * tilt)
    head.rotation.set(
      0.18 + 0.15 * look - 0.17 * lift + 0.27 * dip + 0.3 * off - 0.2 * stoop - 0.19 * tilt,
      -0.37 * sniff + 0.36 * look + 0.14 * sweep + 0.12 * off - 0.2 * stoop,
      -0.084 * tilt + 0.07 * off,
    )
    settleBody()
    const spot = [-15, 9.4, 22]
    const down = ease(d, 4.1, 5.15)
    if (d < 5.2 || gone !== true) {
      if (d >= 5.2) {
        // It stays where she put it.
        if (can.parent === root) {
          can.position.set(...spot)
          can.rotation.set(0, 0, 0)
          root.updateMatrixWorld()
          scene.attach(can)
        }
      } else {
        if (can.parent !== root) {
          root.add(can)
          can.scale.setScalar(1)
        }
        can.position.set(
          ...blend(
            [
              x + (1 - lift) * shift * 0.5,
              y + (1 - lift) * (5 + bob) - 19 * dip + 6 * check,
              z + lag + 12 * dip,
            ],
            spot,
            down,
          ),
        )
        can.rotation.set(0.037 * lag * (1 - down), (yaw - 0.18 * leadTurn) * (1 - down), (angle + 0.32 * dip) * (1 - down))
      }
    } else if (can.parent === root) {
      scene.add(can)
      can.position.set(...world(point(352, 522)))
      can.position.y += 9.4 * scale
      can.rotation.set(0, 0.5, 0)
      can.scale.setScalar(scale)
    }
    level()
    // The hat, on her head or in her hand.
    onHead.copy(body.quaternion).multiply(head.quaternion)
    seat.copy(head.position).multiply(body.scale).applyQuaternion(body.quaternion).add(body.position)
    hat.quaternion.copy(onHead).slerp(inHand, off)
    const brim = new Vector3(0, 10.8, 0)
    const worn = brim.clone().applyQuaternion(onHead).add(seat).toArray()
    const centre = blend(worn, [5, 60, 24], off)
    centre[2] += 10 * sin(PI * off)
    hat.position.set(...centre).sub(brim.applyQuaternion(hat.quaternion))
    const idle = (s) => [s * 13.6, 42.5 + bob, 3 + s * 7 * stride]
    const held2 = can.parent === root ? grip(can, -4, 14, 0) : [spot[0] - 4, spot[1] + 14, spot[2]]
    // Offset the footprint in the floor frame. Both its weight and
    // direction must stay fixed while the pelvis turns above it.
    const leftFoot = foot(-1)
    const facing = root.rotation.y
    const ankleX = root.position.x + 512 + scale * (cos(facing) * leftFoot[0] + sin(facing) * leftFoot[2])
    const edge = ease(ankleX, 428, 432.2) * ease(cos(facing + leftFoot[3] - 0.18), 0.45, 0.98)
    const relative = marks[0][2] - facing
    leftFoot[0] += edge * (2.6 * cos(relative) - 6.9 * sin(relative))
    leftFoot[2] -= edge * (6.9 * cos(relative) + 2.6 * sin(relative))
    pose(-1, leftFoot, blend(held2, idle(-1), ease(d, 5.2, 6)))
    let hand = blend(can.parent === root ? grip(can, 7, -3, 0) : idle(1), [13, 86, 11], sniff)
    hand[2] += 9 * sin(PI * sniff)
    hand = blend(hand, idle(1), free)
    hand = blend(hand, grip(hat, 9.6, 10.4, 9), windowed(d, 0.45, 1.2, 4, 4.7))
    pose(1, foot(1), hand, blend([0.75, -1, -0.64], [1.1, -0.7, 0], windowed(d, 0.45, 1.2, 4, 4.7)))
    const [tx, ty, tz] = plants[near ? 0 : 1].soil
    for (const [i, plant] of plants.entries()) {
      const age = at(i === 0 ? 0 : 3)
      const weight = windowed(age, 2.33, 2.86, 6.04, 6.83)
      plant.stems.rotation.z = -weight * (0.057 + 0.021 * sin(22 * age) - 0.043 * sweep)
      plant.stems.rotation.x = weight * (0.082 + 0.025 * sin(17 * age))
    }
    for (const [i, drop] of drops.entries()) {
      drop.visible = !gone && u > 1.92 && u < 6.47
      if (!drop.visible) continue
      const f = (i / drops.length + t * 2.57) % 1
      const source = pour(u - f / 2.57, near)
      const flow = ease(source.tilt, 0.73, 0.97)
      drop.visible = flow > 0.02
      if (!drop.visible) continue
      const a = source.angle
      const along = 22.6 * cos(a) - 7.6 * sin(a)
      const hole = 1.45 * sin(i * 17)
      const sx = source.x + along * cos(source.yaw) + hole * sin(source.yaw)
      const sy = source.y + 22.6 * sin(a) + 7.6 * cos(a)
      const sz = source.z - along * sin(source.yaw) + hole * cos(source.yaw)
      const dx = tx - sx + 4.3 * (source.sweep - 0.5) + 2.4 * sin(i * 17)
      const dz = tz - sz + 2.8 * cos(i * 7)
      const fall = sy - ty - 5
      drop.position.set(sx + dx * f, sy - (5 + fall * f) * f, sz + dz * f)
      drop.quaternion.setFromUnitVectors(vertical, direction.set(-dx, 5 + 2 * fall * f, -dz).normalize())
      drop.scale.set(flow, flow * (1.08 + 0.82 * f) * (i % 4 ? 1 : 0.53), flow)
    }
    r.face = {
      smile: 0.77 * sniff + 0.27 * check,
      brow: 0.46 * check,
      blink: 0.75 * sniff,
      effort: 0.47 * tilt,
      y: -0.89 * look - 0.55 * dip - 0.8 * off,
      x: 0.4 * look * sweep,
    }
    r.hands = [
      { curl: 0.75 + 0.15 * lift - 0.4 * ease(d, 5.2, 6), bend: 0.14 * tilt },
      { curl: 0.24 + 0.17 * lift, pinch: 0.72 * sniff, spread: 0.63 * lift, roll: 0.27 * sniff - 0.2 * tilt },
    ]
  })
  // Anybody who comes up later finds the can, and the moths to mind.
  const told = once()
  return (time, dt, player, active, facts, reduced) => {
    const since = told(time, facts?.frida === 'down', reduced)
    wanted = since !== null
    if (!wanted) settled = false
    else if (since > 500 && !active) settled = true
    moth(time, facts?.moth === 'out', reduced)
    busy = active
    return update(time, dt, player, active, facts, reduced)
  }
}
