import * as T from 'three'
import { inspectionGlobe } from '../lantern.js'
import { point } from '../navigation.js'
import { cellarCap, nape, braces, cellarBoot, firkinShadow } from './cooper.js'
import {
  figure,
  blend,
  ease,
  lerp,
  grip,
  keys,
  once,
  ink,
  gold,
  stripe,
  sides,
  PI,
  sin,
  cos,
  windowed,
} from './workshop.js'
import { jacket, stations } from './rounds.js'

const { sqrt } = Math

// Keep the liquid horizontal in the tapered tumbler. Measured from the
// cone's apex, the height of an equal-volume oblique cut contracts by
// sqrt(1 - (taper * slope)^2). Stop just shy of the rim for the meniscus.
const base = 2.28,
  taper = 0.068,
  apex = base / taper
function sipAngle(level) {
  const ratio = (apex + 6.8 * level) / (apex + 7.97)
  return Math.atan((1 - ratio * ratio) / (taper * (1 + ratio * ratio)))
}

function fillCider(cider) {
  const count = 20
  const sides = Array.from({ length: count }, (_, i) => {
    const a = (i * 2 * PI) / count
    return [sin(a), cos(a)]
  })
  // Amber deepens at the foot. Leave a narrow light-catching lip
  // around the darker centre of the surface, all in the same mesh.
  const colours = [0x8d350d, 0xd5690d, 0xffa019, 0xffcf62, 0xffedb8, 0xffb932, 0xf09312]
  cider.fabric = [0.25, 0, 0.06]
  cider.grid(
    colours.length,
    count,
    (row, i, a) => cider.vertex(colours[row], base * sin(a), row, base * cos(a), 1.35 + 0.42 * cos(3 * a) ** 4),
    true,
    true,
  )
  cider.visible = false
  let previous, angle, ripple
  return (level, foam = 0) => {
    cider.visible = level > 0.02
    const tilt = -cider.parent.rotation.x
    if (!cider.visible || (level === previous && angle === tilt && ripple === foam)) return
    previous = level
    angle = tilt
    ripple = foam
    const slope = Math.tan(tilt)
    const h = (apex + 6.8 * level) * sqrt(1 - (taper * slope) ** 2) - apex
    const edge = Math.min(1, 2 * h)
    const geometry = cider.geometry
    const vertices = geometry.attributes.position
    const wall = (i, row, y) => {
      const r = base + taper * y
      vertices.setXYZ(row * count + i, r * sides[i][0], y, r * sides[i][1])
    }
    const surface = (i, row, r, lift) => {
      const z = sides[i][1] * r
      vertices.setXYZ(row * count + i, sides[i][0] * r, h - slope * z + lift, z)
    }
    for (let i = 0; i < count; i++) {
      const z = sides[i][1]
      // Intersect each generator of the sloping wall with the waterline.
      const top = (h - base * slope * z) / (1 + taper * slope * z)
      const cap = Math.min(edge, 2 * top)
      wall(i, 1, top * 0.32)
      wall(i, 2, top * 0.86)
      wall(i, 3, top)
      wall(i, 4, top + 0.12 * cap)
      const radius = base + taper * top
      surface(i, 5, 0.86 * radius, edge * (0.03 + 0.13 * foam))
      surface(i, 6, 0.35 * radius, -edge * 0.19 * foam)
      // The hard cap has separate normals from the curved sides.
      vertices.copyAt(vertices.count - count + i, vertices, 6 * count + i)
    }
    vertices.needsUpdate = true
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
  }
}

// The Barrel Vault. He goes along the row knocking until he is told how the
// strike ended, and then he has one barrel to open.
export function olaf(scene, p, scale) {
  const hair = 0x9e8166,
    shirt = 0x772e21
  const { root, body, head, part, fixture, pose, settleBody, finish } = figure(scene, p, scale, {
    yaw: 0,
    skin: 0xce8762,
    hair,
    shirt,
    pants: 0x3c423c,
    footwear: cellarBoot,
    build: 1.13,
    shoulder: 14,
    trim: 0xb98a4b,
    jaw: 6.71,
    rest: 5,
  })
  jacket(body, shirt, -6, 1.13)
  cellarCap(head)
  nape(head, hair)
  braces(body)
  const lamp = part(root, 'Caged inspection lamp')
  // A wire bail with a turned wooden grip, hung from two brass ears.
  lamp.stroke(
    ink,
    [
      [-5.3, -9.8, 0],
      [-5.5, -5.4, 0],
      [-3.7, -0.7, 0],
      [0, 1, 0],
      [3.7, -0.7, 0],
      [5.5, -5.4, 0],
      [5.3, -9.8, 0],
    ],
    0.42,
  )
  lamp.stroke(
    0x8a5a34,
    [
      [-2.5, 0.35, 0, 0.7],
      [-1.4, 0.82, 0],
      [0, 1, 0, 1.08],
      [1.4, 0.82, 0],
      [2.5, 0.35, 0, 0.7],
    ],
    0.85,
    undefined,
    1,
    8,
  )
  for (const s of sides) lamp.oval(gold, s * 5.45, -9.8, 0, 0.8, 0.8, 0.6)
  // Font and burner collar under the glass.
  lamp.loft(
    ink,
    [
      [-23, 6, 6, 0, 0.7],
      [-22.6, 6.8, 6.8],
      [-21.7, 6.8, 6.8],
      [-21.2, 5.5, 5.5],
      [-20.8, 4.6, 4.6],
    ],
    20,
  )
  lamp.stroke(
    gold,
    Array.from({ length: 17 }, (_, i) => [6.85 * cos((i * PI) / 8), -22.15, 6.85 * sin((i * PI) / 8)]),
    0.24,
  )
  // The wick wheel sits between two cage wires at the front.
  lamp.stroke(
    0x8f7a4a,
    [
      [0, -21.9, 5],
      [0, -21.9, 7.3],
    ],
    0.28,
  )
  lamp.oval(gold, 0, -21.9, 7.5, 0.8, 0.8, 0.32)
  // Rolled brass lip under the shade, just above the guard wires.
  lamp.stroke(
    gold,
    Array.from({ length: 21 }, (_, i) => [6.74 * cos((i * PI) / 10), -10.64, 6.74 * sin((i * PI) / 10)]),
    0.22,
  )
  // Hood, then a pierced chimney under a rain cap.
  lamp.loft(
    0x6b4127,
    [
      [-11, 6.2, 6.2, 0, 0.75],
      [-10.4, 6.9, 6.9],
      [-9.7, 6.7, 6.7],
      [-8.7, 4.9, 4.9],
      [-7.8, 3.3, 3.3],
      [-7.2, 2.6, 2.6, 0, 0.9],
    ],
    20,
  )
  lamp.loft(
    0x2b2622,
    [
      [-7.4, 2.4, 2.4],
      [-5.6, 2.4, 2.4, 0, 0.85],
      [-5.3, 3.5, 3.5],
      [-4.8, 3.4, 3.4],
      [-4.1, 1.5, 1.5],
    ],
    16,
  )
  for (let k = 0; k < 6; k++) {
    const a = (k * PI) / 3 + PI / 6
    lamp.oval(0xffd27a, 2.42 * cos(a), -6.5, 2.42 * sin(a), 0.42, 0.55, 0.42)
  }
  // Split the inspection lamp's copper shade into six flutes. Each
  // raised fold lands above a guard wire. The slots open over the glass.
  for (let i = 0; i < 6; i++) {
    const a = i * PI / 3
    const ridge = [[6.82, -9.67], [4.99, -8.61], [3.38, -7.72], [2.67, -7.15]]
    lamp.grid(4, 4, (k, j) => {
      const [r, y] = ridge[k]
      const b = a + (j - 1.5) * 0.069
      return lamp.vertex([0x42251e, 0x9c5c30, 0xfab85f, 0x85401d][j],
        r * cos(b), y + (j === 2 ? 0.18 : 0), r * sin(b))
    }, false)
    lamp.oval(0xe7a353, 6.85 * cos(a), -9.94, 6.85 * sin(a), 0.32, 0.34, 0.32, 0, 6)
    lamp.grid(5, 7, (k, j) => {
      const b = a + PI / 6 + (j - 3) * 0.095
      const y = -8.97 + (k - 2) * (0.22 - 0.014 * (j - 3) ** 2)
      const r = 4.94 - 1.78 * (y + 8.7)
      return lamp.vertex([0xb46834, 0x2c180e, 0xffdf88, 0x401d13, 0x8e4f23][k],
        r * cos(b), y, r * sin(b))
    }, false)
  }
  // Six bowed guard wires and two hoops round the glass.
  for (let k = 0; k < 6; k++) {
    const x = cos((k * PI) / 3),
      z = sin((k * PI) / 3)
    lamp.stroke(
      ink,
      [
        [5.7 * x, -21.4, 5.7 * z],
        [6.15 * x, -16.2, 6.15 * z],
        [5.7 * x, -10.8, 5.7 * z],
      ],
      0.36,
    )
  }
  for (const [y, r] of [
    [-18.6, 6.05],
    [-13.6, 6.02],
  ])
    lamp.stroke(
      ink,
      Array.from({ length: 17 }, (_, i) => [r * cos((i * PI) / 8), y, r * sin((i * PI) / 8)]),
      0.26,
    )
  const glow = new T.PointLight(0xffab41, 246, 71 * scale, 1.5)
  glow.name = 'Inspection flame'
  glow.position.set(0, -16.1, 0)
  lamp.add(glow)
  const burn = inspectionGlobe(lamp, glow)
  const mallet = part(root, 'Cooper’s mallet')
  // An ash handle that swells toward the butt, wedged through a
  // barrel-turned head bound with two iron rings.
  mallet.stroke(
    0xbf8249,
    [
      [0, -6, 0, 1.12],
      [0, -4.4, 0, 1.2],
      [0, 1.5, 0, 0.92],
      [0, 9, 0, 0.88],
      [0, 14, 0, 1],
    ],
    1.05,
    undefined,
    1,
    8,
  )
  stripe(mallet, 0x6f4526, -5.2, 1.3, 1.3, 0.5)
  const striker = part(mallet, 'Mallet head', 0, 15, 0)
  striker.rotation.x = PI / 2
  striker.loft(
    0x5c3620,
    [
      [-5.6, 2.2, 2.5, 0, 0.72],
      [-5.2, 2.6, 2.95],
      [-3, 2.8, 3.2],
      [0, 2.9, 3.3],
      [3, 2.8, 3.2],
      [5.2, 2.6, 2.95],
      [5.6, 2.2, 2.5, 0, 0.72],
    ],
    20,
  )
  for (const y of [-4.5, 3.5])
    striker.loft(
      0x2b2622,
      [
        [y, 2.84, 3.22, 0, 0.85],
        [y + 1, 2.9, 3.3],
      ],
      20,
    )
  for (const s of sides) striker.oval(0x8a5a3a, 0, s * 5.62, 0, 1.7, 0.16, 2)
  mallet.oval(0xd9a066, 0, 18.3, 0, 0.95, 0.3, 0.95)
  mallet.rotation.order = 'YXZ'
  const marks = [
    [325, 305, -2.36, 2.97],
    [588, 186, 2.99, 4.36],
    [451, 247, -2.58, 4.49],
    [370, 283, -2.39, 3.21],
  ]
  const route = stations(root, 0.381, marks, [0, 2, 1, 3, 2, 3, 0, 1, 2, 1, 2, 0, 3, 1, 2])

  // The strike barrel. He stands to the right of it, side on, with the brass
  // peg at (-12, 65, 22) from where he is and the face of the barrel running
  // away from him. `out` is the way it faces.
  const cask = [621.4, 153.4, -1.6],
    booth = [230.7, 329.8, -1.6],
    rest = [258, 335, 0.52]
  const out = [0.664, 0, -0.748]
  const from = (p, d, y = 0) => [p[0] + out[0] * d, p[1] + y, p[2] + out[2] * d]
  const peg = [-12, 64.8, 22]
  const vault = fixture(cask, 'The strike barrel')
  // Three glasses upside down on a firkin. They have been there since that night.
  const firkin = part(vault, 'Firkin', 23, 0, 21)
  firkinShadow(firkin)
  firkin.loft(
    0x6d472b,
    [
      [0.2, 9.6, 9.6, 0, 0.62],
      [1.4, 10.2, 10.2],
      [9, 11.6, 11.6],
      [18, 12.1, 12.1, 0, 1.06],
      [27, 11.6, 11.6],
      [34.6, 10.2, 10.2],
      [36, 9.9, 9.9, 0, 0.8],
    ],
    24,
  )
  for (const [y, r] of [
    [3.4, 10.75],
    [10.6, 11.9],
    [24.2, 11.98],
    [31.4, 10.95],
  ])
    firkin.loft(
      0x2b2622,
      [
        [y - 0.9, r, r, 0, 0.85],
        [y + 0.9, r, r],
      ],
      24,
    )
  firkin.oval(0x9a6d41, 0, 35.7, 0, 9.3, 0.42, 9.3)
  for (const x of [-4.6, 0, 4.6])
    firkin.stroke(
      0x5b3a22,
      [
        [x, 36.05, -sqrt(80 - x * x)],
        [x, 36.05, sqrt(80 - x * x)],
      ],
      0.13,
    )
  const top = 36.1
  const spots = [
    [25, top, 29],
    [31, top, 23],
    [28, top, 14.6],
  ]
  const clear = new T.MeshBasicMaterial({
    color: 0xd6e6d4,
    transparent: true,
    opacity: 0.075,
    depthWrite: false,
    side: T.DoubleSide,
  })
  function tumbler(parent, name) {
    const glass = part(parent, name)
    glass.loft(
      0x8fa598,
      [
        [0, 2.2, 2.2, 0, 0.8],
        [0.75, 2.4, 2.4],
      ],
      16,
    )
    const ring = (y, r, w, c) =>
      glass.stroke(
        c,
        Array.from({ length: 17 }, (_, i) => [r * cos((i * PI) / 8), y, r * sin((i * PI) / 8)]),
        w,
      )
    ring(9, 3, 0.19, 0xe9f0dc)
    ring(0.9, 2.42, 0.16, 0xc3d2c2)
    for (const a of [0.5, 2.3, 3.9])
      glass.stroke(
        0xdfe8d6,
        [
          [2.5 * cos(a), 1.2, 2.5 * sin(a)],
          [3 * cos(a), 8.7, 3 * sin(a)],
        ],
        0.12,
      )
    const wall = new T.Mesh(new T.CylinderGeometry(3, 2.42, 8.2, 20, 1, true), clear)
    wall.position.y = 4.9
    glass.add(wall)
    glass.fill = fillCider(part(glass, 'Strike cider', 0, 0.8, 0))
    return glass
  }
  const waiting = spots.map((spot, i) => {
    const glass = tumbler(vault, 'Glass on the firkin ' + (i + 1))
    glass.position.set(spot[0], spot[1] + 9.2, spot[2])
    glass.rotation.x = PI
    return glass
  })
  // His visitor’s, the one for the booth, and his own.
  const poured = [1, 2, 3].map((i) => tumbler(root, 'Glass of strike cider ' + i))
  // On the painted table in the tasting booth, next to the one that is there.
  const setting = [-17, 49.3, 22.5]
  const table = fixture(booth, 'The tasting booth')
  const second = tumbler(table, 'Second glass in the booth')
  second.position.set(...setting)
  const spigot = part(vault, 'Spigot')
  spigot.rotation.order = 'YXZ'
  spigot.stroke(
    0xc08a50,
    [
      [0, 0, -3, 0.62],
      [0, 0, 1, 1],
      [0, 0, 5.4, 1.12],
      [0, 0, 6.6, 1],
    ],
    1.24,
    undefined,
    1,
    10,
  )
  spigot.stroke(
    0xa36f3c,
    [
      [0, -0.6, 4.6, 0.9],
      [0, -2.7, 4.8, 0.7],
    ],
    0.95,
  )
  const key = part(spigot, 'Spigot key', 0, 1.1, 3.4)
  key.stroke(
    0x7a4d2a,
    [
      [0, 0, 0],
      [0, 2.1, 0],
    ],
    0.62,
  )
  key.oval(0x8f5e34, 0, 2.9, 0, 1.9, 0.9, 0.55)
  // Straight down out of the spout, and whatever comes out round the blow.
  const spout = from(peg, 4.8, -3.2)
  const stream = part(vault, 'Cider running', ...spout)
  stream.stroke(
    0xf6b64c,
    [
      [0, 0, 0, 0.8],
      [0, -3, 0, 1],
      [0, -11, 0, 0.7],
    ],
    0.42,
  )
  const drops = Array.from({ length: 9 }, (_, i) => {
    const drop = part(vault, 'Splash')
    drop.oval(0xf6b64c, 0, 0, 0, 0.42 + 0.09 * (i % 3), 0.5, 0.42)
    return drop
  })

  // Once the strike is won he finishes at the barrel he is on, goes down to the
  // last one, and stays there until the glasses are poured. Then he goes along
  // to the booth, and has nothing else to do.
  // His visitor goes with him: to the left of the barrel, then across from the booth.
  const beside = [point(580, 214), point(292, 364)]
  p.stand = null
  const errands = marks.map((mark) =>
    stations(root, 0.381, [[...mark.slice(0, 3), 0.1], [...cask, 0.1], [...booth, 4.3], [...rest, 1]], [0, 1, 2, 3]),
  )
  const there = (exit, station) => {
    let s = 0
    for (;;) {
      const step = exit(s)
      if (step.station === station && step.at(station) >= 0.05) return s
      s += 0.05
    }
  }
  const told = once(),
    filled = once()
  let open = null,
    full = null,
    exit = null,
    held = null,
    walked = 0,
    last = null,
    arrived = null,
    put = null,
    sat = null
  const none = { b: -1, q: -1, d: -1, e: -1, at: () => -100 }
  function round(t) {
    const dt = last === null ? 0 : Math.min(Math.max(t - last, 0), 0.1)
    last = t
    if (open === null) {
      exit = held = arrived = put = sat = p.stand = null
      walked = 0
      const step = route(t)
      return { ...none, ...step }
    }
    const before = open > 500 || full > 500
    if (!exit) {
      const step = route(t)
      if (before) {
        exit = errands[0]
        walked = there(exit, full > 500 ? 3 : 1)
        arrived = t - 600
        if (full > 500) put = sat = t - 600
        held = t - 600
      } else {
        const u = step.away - 0.9
        if (!(u >= 0 && step.turn === 0 && (u < 0.06 || u >= marks[step.station][3]))) return { ...none, ...step }
        exit = errands[step.station]
        held = t
      }
    }
    const k = ease(t - held, 0, 1.2)
    const old = k < 1 ? route(held) : null,
      stood = k < 1 ? { ...root.userData.gait } : null
    let next = exit(walked)
    p.stand = beside[next.station < 2 ? 0 : 1]
    const here = next.at(next.station)
    const done = full !== null && full > pouring
    if (next.station === 1 && here >= 0 && arrived === null) arrived = t
    if (next.station === 2 && here >= 0 && put === null) put = t
    if (next.station === 3 && here >= 0 && sat === null) sat = t
    const waits = (next.station === 1 && here >= 0 && !done) || (next.station === 3 && here >= 0)
    if (!waits) next = exit((walked += dt))
    const since = (moment) => (moment === null ? -1 : t - moment)
    const state = {
      ...next,
      at: () => -100,
      b: since(arrived),
      q: full ?? -1,
      d: since(put),
      e: since(sat),
    }
    if (!old) return state
    const gait = root.userData.gait
    for (const name of Object.keys(gait)) gait[name] = lerp(stood[name], gait[name], k)
    return {
      ...state,
      shift: lerp(old.shift, next.shift, k),
      bob: lerp(old.bob, next.bob, k),
      lag: lerp(old.lag, next.lag, k),
      sweep: lerp(old.sweep, next.sweep, k),
      leadTurn: lerp(old.leadTurn, next.leadTurn, k),
      foot: (s) => blend(old.foot(s), next.foot(s), k),
    }
  }
  // Seconds from the first glass: when the hand reaches each one, when it is
  // under the spout, when it is full, and when all three are seen to.
  const fills = [
    [1.5, 2.35, 3.3],
    [6, 6.75, 7.65],
    [8.75, 9.5, 10.4],
  ]
  const pouring = 11.2
  const under = [spout[0], spout[1] - 11.6, spout[2]]
  const hold = [3.3, 4.6, -0.9]
  const add = (a, b) => a.map((v, i) => v + b[i])
  const update = finish((t, g, r) => {
    const { foot, bob, sweep, lag, shift, at, leadTurn, station, visit, b, q, d, e } = round(t)
    const away = Math.max(at(1), at(2)),
      stop = at(0)
    const search = windowed(at(3), 0.12, 0.9, 2.17, 3.12)
    const arc = windowed(at(3), 0.83, 1.82, 2.01, 2.82)
    const check = windowed(away, 0.1, 0.86, 3.56, 4.26)
    const listen = windowed(away, 1.44, 1.75, 1.95, 2.21) + windowed(away, 2.42, 2.8, 3.35, 3.77)
    const read = windowed(stop, 0.3, 0.86, 1.95, 2.71)
    // Draw back, strike and let the weight of the mallet spring back.
    const knock = (u) =>
      -0.37 * windowed(u, -0.4, -0.18, -0.15, -0.034) +
      windowed(u, -0.137, 0, 0.031, 0.24) +
      0.17 * windowed(u, 0.18, 0.27, 0.29, 0.45)
    const tap =
      knock(away - 1.46) +
      (visit % 3 === 1 ? 0 : 0.91 * knock(away - 2.39)) +
      (station === 2 ? 0.7 * knock(away - 2.93) : 0)
    // At the last barrel: the lamp down, a hand flat on the wood, one blow.
    const stoop = windowed(b, 0.05, 0.95, 1.4, 2.2)
    const palm = windowed(b, 1.9, 2.7, 3.6, 4.2)
    const drive = windowed(b, 4.2, 4.8, 5.7, 6.4)
    const swing = windowed(b, 4.8, 5.15, 5.2, 5.38)
    const thud = windowed(b, 5.33, 5.37, 5.4, 5.75)
    const picks = fills.map(([a]) => windowed(q, a - 0.55, a - 0.05, a + 0.1, a + 0.65))
    const pick = Math.max(...picks)
    const watching = Math.max(...fills.map(([, a, z]) => windowed(q, a - 0.5, a, z, z + 0.4)))
    const offer = windowed(q, 4.35, 4.95, 5.45, 5.9)
    const place = windowed(d, 0.25, 1.35, 1.75, 2.6)
    const salute = windowed(d, 2.35, 3.05, 3.4, 4.2)
    const sipping = e < 5 ? windowed(e, 0.7, 1.9, 3.3, 4.5) : windowed((e - 5) % 17, 10.2, 11.3, 12.1, 13.2)
    const admire = e < 5 ? 0 : windowed((e - 5) % 17, 3.1, 4.3, 6.2, 7.4)
    const doing = Math.max(windowed(b, 0, 0.5, 6, 6.6), q >= 0 && q < pouring ? 1 - 0.9 * offer : 0)
    r.focus = 1 - 0.87 * Math.max(check, search, read, doing, place, salute, 0.9 * sipping, 0.8 * admire)
    body.position.set(
      shift + 1.56 * check + 1.5 * stoop,
      50.7 + bob - 0.98 * listen - 7.4 * search - 2.6 * stoop - 3.4 * pick - 1.2 * place,
      check * 2.13 + 2 * stoop + 3 * pick + 1.5 * place + 1.4 * thud,
    )
    body.rotation.set(
      0.105 + 0.14 * check + 0.046 * tap + 0.28 * search + 0.17 * stoop + 0.06 * palm + 0.1 * drive + 0.05 * thud + 0.27 * pick + 0.2 * place + 0.07 * salute - 0.09 * sipping,
      -0.13 * check + 0.56 * stoop - 0.2 * palm - 0.24 * drive + 0.34 * swing + 0.3 * pick - 0.12 * watching - 0.2 * place - 0.14 * salute,
      0.078 * listen,
    )
    head.rotation.set(
      0.084 - 0.25 * check + 0.32 * read + 0.22 * stoop + 0.34 * palm + 0.08 * drive + 0.2 * pick + 0.24 * watching + 0.16 * place + 0.24 * salute - 0.24 * sipping + 0.06 * admire,
      0.21 * check - 0.31 * read - 0.13 * listen + 0.2 * stoop - 0.18 * palm - 0.34 * drive + 0.2 * pick - 0.36 * watching - 0.3 * place - 0.36 * salute + 0.3 * admire,
      -0.21 * listen + 0.12 * arc,
    )
    settleBody()

    // The mallet: in his hand, then through his belt.
    // Carry the head low between barrels. At the stave his wrist
    // straightens so the end grain, clear of both hoops, strikes first.
    const swung = [
      21 + 0.62 * shift + check - 7 * tap,
      51 + 0.75 * bob + 17 * check + 1.3 * tap,
      8 - 10 * sweep + 12 * check + 12.2 * tap,
    ]
    const turned = [1.24 - 1.55 * check + tap * 0.44 + 0.13 * lag, 0, -0.13 * check]
    striker.userData.contact = ease(tap, 0.24, 0.91)
    const butt = from(peg, 6.9)
    const hit = [butt[0] + 5.7 * out[0], butt[1] - 15, butt[2] + 5.7 * out[2]]
    const after = [19, 47, 12, 1.05, 0, 0]
    const work =
      b < 3.6
        ? [...swung, ...turned]
        : keys(Math.min(b, 7), [
            [3.6, ...swung, ...turned],
            [4.45, hit[0] + 2.4, hit[1], hit[2] - 2.7, -0.08, -0.726, 0],
            [4.78, hit[0] + 2.4, hit[1], hit[2] - 2.7, -0.08, -0.726, 0],
            [5.14, 13, 58, -1.5, -1.12, -0.726, 0],
            [5.2, 13, 58, -1.5, -1.14, -0.726, 0],
            [5.37, ...hit, 0, -0.726, 0],
            [5.4, ...hit, 0, -0.726, 0],
            [5.62, hit[0] + 3, hit[1] + 1, hit[2] - 2, -0.24, -0.66, 0],
            [6.5, ...after],
          ])
    const belt = ease(q, 0.1, 0.95)
    const hip = [14.9 + 0.8 * shift, 36.4 + bob, 1.6 + 1.2 * sweep, 0.05, 0, -0.07]
    const mal = blend(work, hip, belt)
    mal[0] += 5 * sin(PI * belt)
    mallet.position.set(...mal.slice(0, 3))
    mallet.rotation.set(...mal.slice(3))

    // The lamp: in his hand, then on the firkin, where it stays.
    const down = ease(b, 0.3, 1.3)
    const spot = [17.4, top + 23.1, 20.4]
    const inspect = read + check
    burn(t, inspect)
    const swingLamp = [
      -20 + 0.61 * shift - 16 * read - 11 * check + 16 * arc,
      53 + 0.71 * bob + 23 * check + 28 * read - 12 * search + 12 * r.hello * (1 - check) * (1 - read) * (1 - doing),
      8 + 8.42 * sweep + 6 * (check + read) + 15 * search,
    ]
    const bail = blend(swingLamp, spot, down)
    bail[1] += 7 * sin(PI * down)
    bail[2] += 9 * sin(PI * down)
    const home = down === 1 ? vault : root
    if (lamp.parent !== home) home.add(lamp)
    lamp.position.set(...bail)
    lamp.rotation.set(
      (-0.18 * lag + 0.056 * sin(3.22 * t)) * (1 - down),
      -0.24 * leadTurn * (1 - down),
      (-0.059 * shift - 0.092 * leadTurn) * (1 - down),
    )

    // The spigot comes out of his pocket, and goes in.
    const pocket = [-13.5, 47, 3]
    const offered = from(peg, 2.6)
    const seated = from(peg, 2.6 * (1 - ease(b, 5.33, 5.39)))
    spigot.visible = b > 4.2
    spigot.position.set(...(b < 4.85 ? blend(pocket, offered, ease(b, 4.2, 4.85)) : seated))
    spigot.rotation.set(0, Math.atan2(out[0], out[2]), 0)
    const flow = fills.map(([, a, z]) => windowed(q, a - 0.03, a + 0.05, z - 0.05, z + 0.03))
    const running = Math.max(...flow)
    key.rotation.y = 1.5 * running
    stream.visible = running > 0.1
    for (const [i, drop] of drops.entries()) {
      const f = (b - 5.35) / 0.62
      drop.visible = f > 0 && f < 1
      const side = (i - 4) * 1.5
      drop.position.set(...from(peg, 1 + 15 * f * (0.5 + 0.11 * (i % 4))))
      drop.position.y += (5 + (i % 3) * 3) * f - 30 * f * f
      drop.position.x += side * f * 0.75
      drop.position.z += side * f * 0.66
    }

    // Three glasses.
    const hand = [18.5 + 0.63 * shift, 50 + 0.8 * bob, 9 - 6 * sweep]
    const level = fills.map(([, a, z]) => 0.9 * ease(q, a + 0.02, z))
    if (stream.visible) {
      const filling = flow.indexOf(running)
      const width = 0.63 + 0.37 * running + 0.05 * sin(28 * q)
      stream.scale.set(width, (10.95 - 6.8 * level[filling]) / 11, width)
    }
    for (const [i, glass] of waiting.entries()) glass.visible = q < fills[i][0]
    const lift = (i) => {
      const [a, z] = fills[i]
      return ease(q, a, z - 0.05)
    }
    const raised = (i) => {
      const u = lift(i)
      const p = blend(add(spots[i], [0, 0.1, 0]), under, u)
      p[1] += 7 * sin(PI * u)
      p[2] += 4 * sin(PI * u)
      return p
    }
    const flip = (i) => PI * (1 - ease(q, fills[i][0] + 0.05, fills[i][1] - 0.15))
    const carried = (s) => [s * 11.5 + 0.6 * shift, 56 + 0.6 * bob, 18.5]
    // One for him, held to the lamp and then held out.
    const first =
      q < fills[0][2]
        ? raised(0)
        : keys(Math.min(q, 6), [
            [fills[0][2], ...under],
            [3.95, 10, 64, 25],
            [4.35, 10, 64.6, 25],
            [4.95, 19, 60, 31],
            [5.55, 19, 60, 31],
            [6, 19, 58, 28],
          ])
    poured[0].visible = q >= fills[0][0] && q < 5.55
    // One for the booth, which he gives to his other hand.
    const swap = [-3, 58, 22]
    const kept = carried(-1)
    const near = [-14, 61, 14.5]
    const other =
      q < fills[1][2]
        ? raised(1)
        : q < pouring
          ? keys(q, [
              [fills[1][2], ...under],
              [8.2, ...swap],
              [8.35, ...swap],
              [9.2, ...near],
              [10.45, ...near],
              [pouring, ...kept],
            ])
          : blend(kept, add(setting, [0, 0.4 * (1 - ease(d, 1.3, 1.5)), 0]), ease(d, 0.3, 1.4))
    const set = d >= 1.5
    if (!set) other[1] += 6 * sin(PI * ease(d, 0.3, 1.4))
    poured[1].visible = q >= fills[1][0] && !set
    second.visible = set
    // And his.
    let own = q < fills[2][2] ? raised(2) : blend(under, carried(1), ease(q, fills[2][2] + 0.05, pouring - 0.1))
    own = blend(own, [0, 63, 23], salute)
    own = blend(own, [9, 66, 21], admire)
    poured[2].visible = q >= fills[2][0]
    const drunk = e < 0 ? 0 : 0.34 * ease(e, 2, 3.3)
    const tilt = sipping ? sipping * sipAngle(level[2] - drunk) : 0
    if (sipping) {
      // Follow the lower lip through the nod. Pivot about the near rim
      // as the glass empties, then take the same arc away from his face.
      const lip = mouth.clone().multiply(head.scale).applyQuaternion(head.quaternion).add(head.position)
      lip.applyQuaternion(body.quaternion).add(body.position)
      own = blend(own, [
        lip.x,
        lip.y - 9 * cos(tilt) + 3 * sin(tilt),
        lip.z + 9 * sin(tilt) + 3 * cos(tilt),
      ], sipping)
      own[2] += 5 * sin(PI * sipping)
    }
    for (const [i, p] of [first, other, own].entries()) {
      const glass = poured[i]
      if (!glass.visible) continue
      const f = flip(i)
      // Turned over about its middle, so that it leaves the wood where it stood.
      glass.position.set(p[0], p[1] + 4.6 - 4.6 * cos(f), p[2] - 4.6 * sin(f))
      glass.rotation.set(f - (i === 2 ? tilt : 0), 0, 0)
      const [, start, end] = fills[i]
      const foam = windowed(q, start, start + 0.12, end, end + 0.36) * (0.76 + 0.24 * sin(24 * q))
      glass.fill(level[i] - (i === 2 ? drunk : 0), foam)
    }

    // The hand with the mallet, and then with the glasses.
    const reach = (i) => add(i === 0 ? first : i === 1 ? other : own, hold)
    let right = grip(mallet)
    if (q > 0.95) {
      const free = [
        [0.95, ...hip.slice(0, 3)],
        [fills[0][0], ...add(add(spots[0], [0, 0.1, 0]), hold)],
      ]
      if (q < fills[0][0]) right = keys(q, free)
      else if (q < 5.55) right = reach(0)
      else if (q < fills[1][0]) right = blend(add([19, 60, 31], hold), add(add(spots[1], [0, 0.1, 0]), hold), ease(q, 5.55, fills[1][0]))
      else if (q < 8.3) right = reach(1)
      else if (q < fills[2][0]) right = blend(add(swap, hold), add(add(spots[2], [0, 0.1, 0]), hold), ease(q, 8.3, fills[2][0]))
      else right = add(own, [
        hold[0],
        hold[1] * cos(tilt) + hold[2] * sin(tilt),
        hold[2] * cos(tilt) - hold[1] * sin(tilt),
      ])
    }
    pose(1, foot(1), right, [1, -1, -0.72], 0.29 * tap)

    const flat = from([-18.4, 70, 16.4], 1.5)
    const onKey = from(peg, 4.2, 4.4)
    const idle = [-16.5 + 0.63 * shift, 47 + 0.86 * bob, 5 + 9 * sweep]
    const left = [-3.3, 4.6, -0.9]
    let hold2
    if (b < 1.35) hold2 = grip(lamp)
    else if (b < 6.6)
      hold2 = keys(b, [
        [1.35, ...spot],
        [1.8, 8, 68, 22],
        [2.7, ...flat],
        [3.6, ...flat],
        [4.15, ...pocket],
        [4.25, ...pocket],
        [4.85, ...add(offered, [1.2, -0.6, -1.6])],
        [5.3, ...add(offered, [1.2, -0.6, -1.6])],
        [5.42, ...from(peg, 4, 1)],
        [5.8, ...from(peg, 4, 1)],
        [6.6, ...onKey],
      ])
    else hold2 = onKey
    if (q > 7.6) hold2 = q < 8.2 ? blend(onKey, add(swap, left), ease(q, 7.6, 8.2)) : add(other, left)
    if (set) hold2 = blend(add(setting, left), idle, ease(d, 1.6, 2.6))
    // Tuck his elbow in as he lifts the lamp clear of his sleeve.
    pose(-1, foot(-1), hold2, [-1 + 1.12 * inspect, -1, -0.91 + 1.27 * inspect])
    r.face = {
      brow: 0.65 * listen + 0.4 * watching + 0.5 * admire,
      effort: 0.6 * read + 0.46 * check + 0.7 * swing + 0.4 * thud,
      blink: Math.max(0.92 * palm, 0.95 * windowed(sipping, 0.5, 0.9, 2, 3)),
      smile: 0.55 * offer + 0.35 * salute + 0.3 * windowed(e, 4, 5.2, 900, 901),
      x: search * (arc * 1.45 - 0.76),
      y: -0.81 * read - 0.6 * watching - 0.7 * pick,
      tilt: 0.52 * listen,
    }
    const glassed = q > 8.2 && !set ? 1 : 0
    r.hands = [
      { curl: 0.72 - 0.62 * palm + 0.06 * ease(b, 6, 6.6) + 0.04 * glassed, roll: 0.12 * arc, spread: 0.5 * palm },
      { curl: 0.66 + 0.23 * tap, bend: 0.2 * tap - 0.08 * listen },
    ]
  })
  const mouth = new T.Vector3().fromBufferAttribute(
    head.geometry.attributes.position,
    head.userData.lips.inside + 13,
  )
  second.fill(0.86)
  let quietStage
  return (time, dt, player, active, facts, reduced) => {
    // Under reduced motion the rig clock stands still. Resolve each
    // newly completed stage as on load and rebase time when motion resumes.
    const stage = reduced ? facts?.barrel : undefined
    if (stage !== quietStage) exit = null
    quietStage = stage
    open = told(time, facts?.barrel === 'broached' || facts?.barrel === 'poured', reduced)
    full = filled(time, facts?.barrel === 'poured', reduced, arrived !== null && time - arrived > 6.8)
    if (full !== null && full > 500 && open !== null) open = 600
    return update(time, dt, player, active, facts, reduced)
  }
}
