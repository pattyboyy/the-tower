import { pearToast, secondMug } from './pear-toast.js'
import { Quaternion, Euler, Vector3 } from 'three'
import { world } from '../navigation.js'
import { falloff, repaint } from './repaint.js'
import { granlund, graderCap } from './regulars.js'
import { ostman } from './seats.js'
import { blend, cos, ease, grip, keys, lerp, once, sin, windowed } from './workshop.js'

// The table behind the yellow door. It has been laid every morning since the
// Gala, and the toast on it is painted into the room. When she picks it up the
// table is made good, and from then on it is a thing that can be eaten.
const [slice, over] = [world({ x: 647, y: 286, h: 44 }), [112, 60, -838]]
// Seconds after somebody has said something: she takes hold of it, he has it.
const lifted = 0.9,
  given = 2.95
const passing = (u) =>
  new Vector3(
    ...keys(u, [
      [0, ...slice],
      [lifted, ...slice],
      [1.55, slice[0] - 8, slice[1] + 15, slice[2] + 12],
      [2.4, ...over],
      [given, ...over],
    ]),
  )
const lamplight = falloff([4400, 200], [1930, 150], [[-0.891, 0.145, -0.037, 0.003, -0.057, -0.244], [-1.858, -0.183, 0.381, 0.185, -0.123, -0.514], [-3.307, -0.703, 0.739, 0.354, -0.191, -0.751]])
function bareTable(scene) {
  const print = [5376, 3584]
  const covers = [
    repaint(
      scene,
      'Bare table',
      print,
      0,
      [
        [4200, 4250, 1920, 1964, [301, -18]],
        [4242, 4292, 1894, 1950, [259, 2]],
        [4242, 4292, 1940, 1992, [259, -42]],
        [4284, 4334, 1870, 1950, [217, 14]],
        [4284, 4334, 1942, 2024, [217, -59]],
        [4326, 4376, 1850, 1910, [175, 44]],
        [4326, 4376, 1902, 1970, [175, -12]],
        [4326, 4376, 1962, 2024, [175, -69]],
        [4368, 4418, 1824, 1898, [133, 63]],
        [4368, 4418, 1890, 1950, [133, 4]],
        [4368, 4418, 1942, 2000, [133, -47]],
        [4410, 4460, 1862, 1930, [91, 28]],
        [4410, 4460, 1922, 1986, [91, -30]],
        [4448, 4492, 1902, 1968, [56, -11]],
      ],
      { feather: 8, light: lamplight },
    ),
    repaint(
      scene,
      'Bare table, along the edge',
      print,
      -0.655,
      [
        [4346, 4384, 1807, 1835, 54],
        [4308, 4350, 1831, 1859, 90],
        [4270, 4312, 1856, 1884, 128],
        [4232, 4274, 1881, 1909, 166],
        [4196, 4236, 1905, 1933, 203],
      ],
      { feather: 4, light: lamplight },
    ),
  ]
  return (amount) => covers.forEach((cover) => cover(amount))
}
const turnBy = (x, y, z = 0) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))
const offerAngle = (u) => {
  const leaving = ease(u, lifted, 1.6)
  return turnBy(0.164 * (1 - leaving), lerp(0.613, 0.48, leaving))
}
const offerScale = (u) => lerp(1.42, 1, ease(u, lifted, 2.1))

// In a clean shirt, with his cap on his knee.
export function sitting(scene, person, scale) {
  const yaw = 1.75
  const { root, body, head, part, pose, settleBody, finish } = granlund(scene, person, scale, {
    yaw,
    hip: 38,
    shirt: 0xe9e0cb,
    hair: 0x4a2618,
    washed: true,
  })
  const cap = part(root, 'Cap on his knee', 7, 27.4, 20)
  cap.rotation.set(0.1, 0.35, -0.06)
  graderCap(cap)
  const { toast, rows, stalk } = pearToast(part, root)
  const bare = bareTable(scene)
  const eats = once()
  // The stalk, and then the first half. After that he makes it last.
  const bites = [5.6, 9.6, 13.6]
  const facing = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw).invert()
  let since = null
  const update = finish((t, g, r) => {
    const u = since ?? -1
    // He keeps looking at it. He has not touched it.
    const wait = 1 - ease(u, 0, 0.8)
    const turn = t % 13.7
    const looks = windowed(turn, 0.8, 1.7, 6.3, 7.2) * wait
    const checks = windowed(turn, 9.1, 9.7, 11.2, 11.9) * wait
    const late = u > 19 ? (u - 19) % 12.5 : -1
    const at = (b) => windowed(u, b - 0.85, b - 0.05, b + 0.2, b + 1)
    const raise = bites.reduce((sum, b) => sum + at(b), 0) + windowed(late, 5.4, 6.2, 6.4, 7.2)
    const chew =
      bites.reduce((sum, b) => sum + windowed(u, b + 0.4, b + 0.7, b + 2.5, b + 2.9), 0) + windowed(late, 6.8, 7.1, 9.4, 9.9)
    const reach = windowed(u, 1.3, 2.3, 2.95, 3.9)
    const own = ease(u, given, 3.9)
    r.focus = Math.max(0, 1 - 0.85 * looks - reach - raise) * (u < 0 ? 1 : 0.75)
    body.position.set(2.2 * reach, 38, 0)
    body.rotation.set(0.05 + 0.03 * checks + 0.1 * raise, 0.16 * looks + 0.72 * reach, -0.1 * reach)
    head.rotation.set(
      0.1 + 0.16 * looks + 0.2 * own * (1 - raise) - 0.1 * raise,
      0.86 * looks + 0.36 * reach - 0.3 * checks,
      0.05 * checks,
    )
    settleBody()
    const lip = new Vector3(0, -0.4, 10.4)
      .applyEuler(head.rotation)
      .add(head.position)
      .applyEuler(body.rotation)
      .add(body.position)
    // On its way to him it is where she is holding it. Then it is in his hands,
    // and the edge that is left comes up to be bitten.
    const edge = u < bites[1] + 1.5 ? 11 : u < bites[2] + 1.5 ? 5.5 : 0
    const tilt = 0.3
    const lap = [0, 55 + 0.3 * sin(1.3 * t), 22]
    const bite = [lip.x, lip.y - edge * sin(tilt) - 0.8, lip.z + edge * cos(tilt) - 1.6]
    root.updateMatrixWorld()
    const handed = root.worldToLocal(passing(u)).toArray()
    toast.position.set(...blend(handed, blend(lap, bite, raise), own))
    const lying = facing.clone().multiply(offerAngle(u))
    toast.quaternion.copy(lying).slerp(turnBy(0.12 + (tilt - 0.12) * raise, 0), own)
    toast.scale.setScalar(offerScale(u))
    toast.visible = u >= lifted
    stalk.visible = u < bites[0]
    rows[0].visible = u < bites[1]
    rows[1].visible = u < bites[2]
    bare(u < 0 ? 0 : ease(u, lifted, lifted + 0.16))
    // One hand on the cap and one on his other knee, with the elbows in.
    const palms = [
      [-7.5, 41.4, 17 + 1.2 * checks],
      [7, 37.4 + 7.9, 19.5],
    ]
    const hold = 2.5 + 3 * ease(u, bites[1], bites[2])
    const takes = [ease(u, 2.75, 3.6), ease(u, 1.3, 2.35)]
    // His right hand receives the near edge and follows the crust
    // around the corner as the slice turns into his lap.
    const [across, along] = keys(u, [
      [given, -2, 11.45],
      [3.25, 6.8, 11.25],
      [3.43, 10.2, 10.35],
      [3.61, 11.4, 7.5],
      [3.8, 11.4, 2.5],
    ])
    for (const [i, s] of [-1, 1].entries()) {
      const side = s > 0 && u < 3.8 ? grip(toast, across, -0.72, along) : grip(toast, s * 11.4, -0.72, hold)
      const target = blend(palms[i], side, takes[i])
      pose(s, [s * 5.4, 5.6, 25, s * 0.08], target, blend([s * 0.42, -1, -0.8], [s, -1, -0.3], takes[i]))
    }
    r.face = {
      smile: 0.22 * wait * checks + 0.3 * windowed(u, 2.4, 3.2, 4.6, 5.2) + 0.55 * ease(u, 16.2, 17.4) * (1 - chew),
      brow: 0.5 * looks + 0.6 * checks + 0.5 * windowed(u, 0.4, 1.2, 3, 4),
      blink: 0.5 * windowed(u, 10.4, 10.9, 12, 12.4),
      x: 0.5 * looks,
      y: -0.35 * looks - 0.7 * own * (1 - raise),
      jaw: 0.66 * raise + 0.17 * chew * (1 + sin(8.6 * t)),
    }
    r.hands = [
      { curl: 0.24 + 0.24 * takes[0], spread: 0.3 },
      { curl: 0.42 + 0.06 * takes[1], spread: 0.34 },
    ]
  })
  return (time, dt, player, active, facts, reduced) => {
    root.visible = !!facts?.bengt
    since = eats(time, facts?.table === 'sat', reduced)
    return update(time, dt, player, active, facts, reduced)
  }
}

// At the end of the bed, with her hat on.
export function hostess(scene, person, scale) {
  const { root, body, head, moth, part, fixture, pose, settleBody, finish } = ostman(scene, person, scale, { yaw: 0.62 })
  const { x, y } = person.look
  // The other mug, when there is coffee in it.
  const place = world({ x: 673.6, y: 287.5, h: 44 })
  const table = fixture([x, y, -0.5], 'Second mug')
  table.position.set(...place)
  const serve = secondMug(part, table)
  const hands = once(),
    pours = once()
  let since = null,
    poured = null
  const update = finish((t, g, r) => {
    const u = since ?? -1
    const [right, left] = [windowed(u, 0.1, 0.85, given, 3.7), windowed(u, 1.4, 2.2, given, 3.7)]
    const leans = windowed(u, 0.1, 0.9, 1, 1.9),
      offers = windowed(u, 1.5, 2.4, 2.9, 3.8)
    const turn = t % 11.9
    const smooths = windowed(turn, 2.1, 2.8, 4.1, 4.8) * (1 - ease(u, 0, 0.5))
    const glance = windowed(turn, 6.2, 6.8, 8.9, 9.6) * (1 - ease(u, 0, 0.5))
    const glad = ease(u, 6, 7.5)
    // Her eyes follow the toast to the lap, then back to his face.
    const follows = windowed(u, 2.86, 3.84, 4.76, 5.41)
    const nod = windowed(u, 5.9, 6.23, 6.32, 6.93)
    r.focus = Math.max(0, 0.8 - leans - offers) * (1 - 0.6 * ease(u, 3, 4))
    body.position.set(4.5 * leans - 1.5 * offers, 51 - 2.4 * leans - 1.6 * offers, 3.5 * offers + 1.5 * leans)
    body.rotation.set(
      0.03 + 0.34 * leans + 0.36 * offers + 0.09 * smooths,
      0.62 * leans - 0.2 * offers - 0.05 * glance,
      -0.12 * leans,
    )
    // At the toast, or at him.
    head.rotation.set(
      -0.055 + 0.32 * leans + 0.19 * glance + 0.34 * smooths + 0.08 * offers + 0.11 * follows + 0.078 * nod,
      0.5 * leans + 0.7 * glance - 0.26 * Math.max(offers, 0.8 * ease(u, 3, 4)),
      0.06 * glad,
    )
    settleBody()
    root.updateMatrixWorld()
    // Same world transform as the bread, even while the painted slice
    // is being lifted on its slant. Release before the turn to his lap.
    const edge = (side) => {
      const x = side < 0 ? -5.4 : lerp(-6, 6.1, ease(u, 0.95, 2.18))
      const local = new Vector3(x, -0.73, -11.25).multiplyScalar(scale * offerScale(u))
      return root.worldToLocal(local.applyQuaternion(offerAngle(u)).add(passing(u))).toArray()
    }
    const folded = (s) => [s * 3 + 0.6, 52 - 5 * smooths + (s > 0 ? 1.2 : 0), 14.4 + 1.2 * smooths]
    const idle = (s) => [folded(s)[0] + s * 4.4 * smooths, folded(s)[1] + 1.4 * smooths * sin(5.4 * t + s), folded(s)[2]]
    pose(-1, [-6.4, 5.6, -1.6, -0.2], blend(idle(-1), edge(-6), left))
    pose(1, [6.2, 5.6, 1.4, 0.24], blend(idle(1), edge(5), right))
    r.face = {
      smile: 0.2 * glance + 0.75 * glad,
      brow: 0.45 * offers + 0.3 * glance,
      blink: 0.4 * windowed(u, 7.4, 7.7, 8.4, 8.8),
      x: 0.35 * glance + 0.42 * follows,
      y: -0.4 * Math.max(leans, glance) - 0.35 * offers - 0.53 * follows - 0.24 * ease(u, 3, 4),
    }
    r.hands = [
      { curl: 0.5 - 0.1 * left, spread: 0.3 * left },
      { curl: 0.5 - 0.1 * right, spread: 0.3 * right },
    ]
    serve(poured)
  })
  return (time, dt, player, active, facts, reduced) => {
    root.visible = !!facts?.frida
    since = hands(time, facts?.table === 'sat', reduced)
    poured = pours(time, facts?.coffee === 'poured', reduced)
    moth(time, facts?.moth === 'out', reduced)
    return update(time, dt, player, active, facts, reduced)
  }
}
