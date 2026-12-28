import { copperCrop } from './ada.js'
import * as T from 'three'
import { gravelTray } from './gravel.js'
import { point, world } from '../navigation.js'
import {
  figure,
  gold,
  earring,
  grip,
  ink,
  sides,
  windowed,
  ease,
  lerp,
  sin,
  cos,
  PI,
  blend,
  once,
  settle,
} from './workshop.js'
import { jacket, stations, cuff } from './rounds.js'

// The Foley Room. Two people make the building sound lived in. They stop for
// one thing: a man who wants a knock, and has to make it himself.
// A door hung in a frame with no wall round it, and where he stands to it.
const door = point(240, 316),
  threshold = point(250, 343)
const knocking = (facts) => !!facts?.door && !facts.knock

// The recordist counts in, listens for the last pair of beats, then
// raises a thumb. The effects artist waits for that sign before resetting.
const take = (t) => ({
  cue: windowed(t, 0, 0.55, 1.15, 1.66),
  play: windowed(t, 1.25, 1.86, 6.58, 7.28),
  approve: windowed(t, 7.55, 8.3, 9.3, 10),
})

// Ada keeps her own listening set around her collar. The metal backs face
// out and slightly forward, with the leather pads resting against the wool.
function listeningSet(m) {
  const strap = [
    [-7.6, 31, 8.8], [-8.3, 33.8, 5.3], [-7.8, 35, 0], [-5.7, 35.4, -5.5],
    [0, 35.6, -7], [5.7, 35.4, -5.5], [7.8, 35, 0], [8.3, 33.8, 5.3], [7.6, 31, 8.8],
  ]
  m.stroke(0x39231c, strap, 0.67, [0, 1, 0], 2.15)
  m.stroke(0xba7343, strap.map(([x, y, z]) => [x, y + 1.36, z]), 0.2)
  for (const s of sides) {
    const cup = (color, profile) => m.loft(color, profile.map(([h, r, shade]) => [h, r, r, 0, shade]), 20, (v) => {
      const [x, h, z] = v
      v[0] = s * (6.45 + 0.94 * h - 0.34 * z)
      v[1] = 29.1 - s * x
      v[2] = 9.2 + 0.34 * h + 0.94 * z
    })
    cup(0x281c21, [[-2.8, 3.7, 0.52], [-2.2, 4.6, 0.92], [-0.88, 4.84, 1], [-0.35, 4.44, 0.65]])
    cup(0x70422e, [[-0.5, 4.37, 1], [0.2, 4.39, 1], [0.72, 4.17, 0.58]])
    cup(ink, [[0.65, 4.26, 1], [1.36, 4.22, 1]])
    cup(0xc39256, [[1.28, 4.14, 0.65], [1.66, 4.19, 1.3], [2.17, 3.78, 1], [2.32, 3.24, 0.65], [2.48, 3, 1]])
    cup(0x664025, [[2.42, 2.7, 0.72], [2.74, 2.48, 1], [2.77, 2.24, 1.27], [2.78, 1.9, 0.64]])
    cup(gold, [[2.7, 0.67, 0.8], [2.96, 0.51, 1.08]])
    // The worn brass plate is held to the leather by three screws.
    for (let i = 0; i < 3; i++) {
      const a = i * 2 * PI / 3 + 0.14
      const x = s * (8.86 - 1.11 * sin(a))
      const y = 29.1 + 3.26 * cos(a)
      const z = 10.06 + 3.06 * sin(a)
      m.oval(0x361e18, x, y, z, 0.32, 0.52, 0.52, 0, 8)
      m.oval(gold, x + s * 0.22, y + 0.09, z, 0.26, 0.31, 0.31, 0, 8)
    }
    m.stroke(0x49312b, [[s * 8.1, 34.1, 4.2], [s * 9.1, 32, 5.3], [s * 9.58, 29.6, 6.7]], 0.56)
    m.oval(gold, s * 9.66, 29.6, 6.7, 0.68, 0.74, 0.74)
  }
  const cable = [[-9, 26.42, 10.52], [-7.5, 22, 10.68], [-4.37, 16.33, 10.4],
    [-3.6, 7.33, 9.13], [-5.73, 3.59, 8.52], [-8.87, 4.3, 6.6], [-9.4, 7.9, 3.48]]
  m.stroke(ink, cable, 0.31)
  m.stroke(0x855532, cable.slice(0, 2), 0.57)
  m.stroke(gold, [[-7.94, 23.11, 10.6], [-7.72, 22.58, 10.66]], 0.61)
}

// Trace the broken white lip and the fibrous outer skin in one continuous mesh.
function coconut(shell, side) {
  const husk = side < 0 ? 0x693519 : 0x86452b
  const rows = [
    [-4.8, 0.1, 0x45241c], [-5.2, 4.21, 0xab7449], [-5.55, 4.7, 0xffe4ae],
    [-5.37, 5.26, 0xfff1cf], [-4.7, 5.56, 0xffda99], [-4.48, 5.71, 0x42201a],
    [-3.9, 5.82, husk], [-2.3, 5.92, husk], [-0.4, 5.34, husk],
    [1.42, 3.86, husk], [2.53, 2, husk], [2.98, 0.1, husk],
  ]
  // Split coir follows the curve from the crown, ending above the cut.
  // The contact ring, finger positions and shell dimensions stay fixed.
  const ridges = (i, a) => sin(19 * a + 0.22 * i + side) + 0.6 * cos(8 * a - 0.18 * i)
  const surface = (i, a, extra = 0) => {
    const [y, radius] = rows[i]
    const grain = ridges(i, a)
    const r = radius * (1 + 0.036 * sin(3 * a + side) + 0.018 * grain) + extra
    const nick = (0.21 * sin(5 * a + side) + 0.11 * grain) * (1 - ease(i, 4, 8))
    return [r * sin(a), y + nick, r * cos(a) * (1 + 0.046 * side)]
  }
  shell.grid(rows.length, 48, (i, j, a) => {
    const fleck = sin(j * 71 + side + i * 3.1)
    const grain = ridges(i, a)
    const value = i < 5 ? 1 + 0.09 * grain : 0.74 + 0.15 * grain + 0.19 * sin(3 * a - side) + 0.15 * fleck
    return shell.vertex(rows[i][2], ...surface(i, a), value)
  }, true, true)
  for (let k = 0; k < 56; k++) {
    const angle = k * 2.39996 + side
    const tint = [0xc38549, 0x3f2018, 0xe3ae70, 0x602818, 0x341917][k % 5]
    const bottom = 5 + k % 3, end = 8 + k % 2
    const spread = 0.033 + 0.018 * cos(angle * 3)
    shell.grid(end - bottom + 1, 2, (j, i) => {
      const row = j + bottom
      const u = j / (end - bottom)
      const a = angle + 0.16 * sin(j * 0.63 + angle * 3) + i * spread * (1.2 - u)
      return shell.vertex(tint, ...surface(row, a, 0.055 + 0.09 * (1 - u)), 0.92 - u * 0.3)
    }, false)
  }
  // Only one half has the three eyes. Nest their worn bevels
  // against the shoulder between the two outer rings of the husk.
  if (side < 0) {
    const edge = [0.04, 0.52, 0.71, 0.86, 1]
    const colors = [0x130e0d, 0x241310, 0x4a2413, 0x9a5c2a, 0x68371c]
    for (const [angle, height, radius] of [[-1.53, 0.97, 0.57], [-1.23, 0.34, 0.69], [-1.59, -0.61, 0.51]]) {
      shell.grid(edge.length, 12, (j, i, a) => {
        const r = edge[j] * radius * (1 + 0.06 * cos(3 * a))
        const y = height + 0.7 * r * cos(a)
        const u = angle + r * sin(a) / 4.9
        const row = y < -0.4 ? 7 : 8
        const f = (y - rows[row][0]) / (rows[row + 1][0] - rows[row][0])
        const rise = j === 3 ? 0.23 : 0.14
        const [x, , z] = surface(row, u, rise)
        const [px, , pz] = surface(row + 1, u, rise)
        return shell.vertex(colors[j], x + f * (px - x), y, z + f * (pz - z), 0.92 - 0.22 * cos(a))
      })
    }
  }
}

export function ada(scene, p, scale) {
  const shirt = 0xc28229,
    hair = 0x632b1f
  const { root, body, head, part, limbs, pose, finish } = figure(scene, p, scale, {
    yaw: 1.14,
    shirt,
    hair,
    skin: 0xeaad86,
    brow: 0x45221e,
    browSize: 0.63,
    pants: 0x204951,
    shoe: ink,
    build: 0.94,
    trim: 0x693724,
  })
  jacket(body, shirt)
  listeningSet(part(body, 'Ada’s headphones'))
  copperCrop(head, hair)
  for (const s of sides) {
    earring(head, s * 7.26, 2.6, 0.84, () => {
      const ring = Array.from({ length: 17 }, (_, i) => {
        const a = i * PI / 8
        return [s * (7.26 + 0.69 * sin(a)), 1.08 + 1.58 * cos(a), 0.84 + 1.12 * sin(a)]
      })
      head.stroke(gold, ring, 0.24)
      if (s < 0) {
        const smaller = ring.map(([x, y, z]) => [x + 0.62, 1.51 + y * 0.68, z * 0.68 - 1.05])
        head.stroke(gold, smaller, 0.19)
      }
    })
  }
  for (const { lower } of limbs) cuff(lower)
  const table = part(root, 'Gravel tray', 0, 45, 23)
  const moveStones = gravelTray(table)
  const strokes = sides.map(() => ({ pressure: 0, phase: 0, strength: 0 }))
  table.userData.strokes = strokes
  const halves = sides.map((side) => {
    const shell = part(root, 'Coconut half')
    coconut(shell, side)
    return shell
  })
  // The shells go down for a knock, and for good when the order is struck.
  // Afterwards she waits until Leon has walked back with the microphone.
  const down = settle(1.1)
  let rest = 0,
    turned = 0,
    waiting = 0,
    before = null
  const aside = settle(0.9)
  const update = finish((t, g, r) => {
    const live = 1 - ease(rest, 0, 0.45)
    const u = t % 11,
      taking = take(u)
    const cue = taking.cue * live,
      play = taking.play * live
    const glance = live * (windowed(u, 0.12, 0.63, 1.15, 1.75) + windowed(u, 7.23, 7.99, 9.37, 10.55))
    const retake = Math.floor(t / 11) % 3 === 2
    const nod = live * (windowed(u, 8.49, 8.74, 8.8, 9.18) + (retake ? 0.81 * windowed(u, 9.1, 9.32, 9.4, 9.72) : 0))
    const look = ease(turned, 0, 1)
    const takeNo = Math.floor(t / 11) % 3
    const beat = [1.68, 1.14, 2.14][takeNo] * u + 0.09 * sin(2.18 * u)
    const solo = takeNo === 1 ? windowed(u, 2.16, 2.62, 4.16, 4.71) : 0
    body.position.x = 1.36 * play * sin(PI * 2 * beat - 0.55)
    body.rotation.set(0.096 + 0.167 * play, 0.044 * play * cos(2 * PI * beat) - 0.34 * look, -0.061 * glance)
    head.rotation.set(
      0.13 + 0.03 * play - 0.18 * glance + 0.17 * nod - 0.13 * rest,
      0.1 * glance - play * (0.18 + 0.11 * cos(beat * PI * 2)) - 0.72 * look,
      -0.1 * cue + 0.09 * look,
    )
    r.focus = (1 - 0.86 * play - 0.63 * glance) * (1 - 0.9 * look)
    r.hands = []
    for (const [i, s] of sides.entries()) {
      const k = (beat + 0.77 * i) % 1,
        shell = halves[i]
      const weight = play * (i ? 1 - solo : 1)
      const impact = windowed(k, 0.12, 0.42, 0.47, 0.85) * weight
      // Short hops follow the contact. Nothing moves beneath the raised hand in the solo.
      strokes[i].phase = k
      strokes[i].strength = ease(weight, 0.86, 1)
      strokes[i].pressure = ease(impact, 0.83, 1)
      const laid = ease(rest, 0.1, 0.62)
      shell.position.set(
        s * (8 + 0.87 * play * sin(PI * k) ** 2 - 0.6 * laid),
        63 - 10.85 * impact + 0.75 * play * sin(2 * PI * k) - 11.4 * laid,
        22 + 1.86 * play * cos(2 * PI * k),
      )
      shell.rotation.set(0.27 * play * sin(PI * 2 * (k - 0.03)), 0.13 * s * play * cos(PI * 2 * k), -s * 0.22 * (1 - impact) * (1 - laid))
      // Then her hands are on the rim of the tray, with nothing in them.
      const off = ease(rest, 0.62, 1)
      const palm = blend(grip(shell, 0, 4.61, -0.11), [s * 13.5, 49.6, 14.6], off)
      palm[1] += 5 * sin(PI * off)
      r.hands.push({ curl: lerp(0.64 + 0.09 * impact, 0.44, off), spread: 0.58 - 0.32 * off })
      pose(s, [s * 7, 5.6, -s * 4], palm)
      // Seat each palm on the dome. The fingers curl over the cut while
      // the wrist follows the rocking shell, then releases towards the rim.
      const hand = limbs[i].hand
      const free = hand.quaternion.clone()
      hand.quaternion.copy(shell.quaternion)
      hand.rotateX(-1.49)
      hand.rotateY(-s * PI / 2)
      hand.quaternion.slerp(free, off)
    }
    moveStones(halves, strokes)
    // Wait for Leon’s verdict before breaking into a smile.
    const reply = live * windowed(u, 8.12, 8.77, 9.26, 10.52)
    r.face = {
      smile: 0.86 * reply + 0.24 * solo,
      brow: 0.6 * glance - 0.24 * reply,
      effort: 0.54 * play,
      y: 0.4 * glance - 0.93 * play,
      tilt: 0.26 * cue + 0.3 * look,
    }
  })
  return (time, dt, player, active, facts, reduced) => {
    const jump = before === null || reduced
    const step = jump ? 0 : Math.min(Math.max(time - before, 0), 0.1)
    before = time
    waiting = knocking(facts) ? 6.5 : jump ? 0 : Math.max(0, waiting - step)
    rest = down(waiting > 0 || facts?.occupancy === 'struck', step, jump)
    turned = aside(knocking(facts), step, jump)
    return update(time, dt, player, active, facts, reduced)
  }
}
// The braided lead feeds down the back of the jumper. Work in torso
// coordinates so the jack stays on the cup as he lifts it over his face.
function headphoneCord(lead, body, cans) {
  const rows = 41, sides = 6
  const socket = new T.Vector3(10.58, 4.25, -3.34)
  cans.oval(0xc99552, socket.x, socket.y, socket.z, 0.77, 0.65, 0.83)
  // A short leather keeper folded over the hem, with a brass snap.
  body.stroke(0x311d1b, [[7, -4.7, -7.4], [6.74, -2.1, -8.97],
    [6.56, 0.2, -8.56], [6.48, 1.16, -7.4]], 1.76, [0, 0, 1], 0.32)
  body.oval(0xc99250, 6.7, -2.2, -9.49, 0.72, 0.72, 0.25)
  const path = Array.from({ length: 9 }, () => new T.Vector3())
  const curve = new T.CatmullRomCurve3(path)
  const inverse = new T.Matrix4()
  const rings = Array.from({ length: rows }, () => new T.Vector3())
  const tangent = new T.Vector3()
  const x = new T.Vector3(), z = new T.Vector3(), v = new T.Vector3()
  lead.grid(rows, sides, (j, i, a) => {
    const c = j === 2 || j === rows - 4 ? 0xd69d52 : i === 1 ? 0x744432 : 0x191c24
    return lead.vertex(c, 8 + 0.4 * sin(a), 42 - j, -9 - 0.4 * cos(a))
  }) // Both open ends are buried in their fittings.
  return (k, shift, lag, t) => {
    const { position } = lead.geometry.attributes
    inverse.copy(body.matrix).invert()
    cans.updateMatrix()
    const start = path[0].copy(socket).applyMatrix4(cans.matrix).applyMatrix4(inverse)
    const lift = sin(PI * k)
    path[1].copy(start).add(v.set(0.53, -2.6 + 5.25 * k, -2.3))
    path[2].set(10.8 + lift, 35.26 + 1.32 * lift, -4.32 + 3.8 * lift)
    path[3].set(9.7, 30.3, -7.69)
    const swing = 0.7 * (lag - shift) + 0.31 * sin(t * 1.6) - 1.3 * lift
    path[4].set(8.1 + 0.45 * swing, 23, -9.48)
    path[5].set(6.4 + swing, 15, -10.53)
    path[6].set(5.85 + swing, 7.6, -10.94)
    path[7].set(6.2, 2.5, -10.44)
    path[8].set(6.6, -1.4, -7.85)
    // Parallel transport along the slack curve to keep the braid from flipping.
    for (let j = 0; j < rows; j++) curve.getPoint(j / (rows - 1), rings[j])
    x.set(1, 0, 0)
    for (let j = 0; j < rows; j++) {
      const p = rings[j]
      tangent.subVectors(rings[j + 1] ?? p, rings[j - 1] ?? p).normalize()
      z.crossVectors(x, tangent).normalize()
      x.crossVectors(tangent, z).normalize()
      const r = j <= 2 || j >= rows - 3 ? 0.59 : 0.395
      for (let i = 0; i < sides; i++) {
        const a = 2 * PI * i / sides
        v.copy(p).addScaledVector(x, r * sin(a)).addScaledVector(z, r * cos(a))
        position.setXYZ(j * sides + i, v.x, v.y, v.z)
      }
    }
    position.needsUpdate = true
    lead.geometry.computeVertexNormals()
  }
}

export function leon(scene, p, scale) {
  const hair = 0x1b1519,
    shirt = 0x581c2a
  const { root, body, head, part, pose, settleBody, finish } = figure(scene, p, scale, {
    yaw: -2,
    shirt,
    hair,
    skin: 0x6e3522,
    browSize: 0.89,
    pants: 0x363047,
    shoe: 0x6c3b28,
    build: 1.06,
  })
  jacket(body, shirt, -5, 1.07)
  const unpress = studioCrop(head, hair)
  // Studio headphones: a flat sprung band with a padded crown, wire yokes
  // and hard cups on thick felt cushions. They come off for one thing.
  const cans = part(root, 'Headphones'),
    lead = part(body, 'Headphone lead')
  // Where they hang once he has had enough of them: round his neck, the band
  // at the back. They are placed by hand each frame, on his head or off it.
  const slung = { at: new T.Vector3(0, 29.6, 11.4), turn: new T.Quaternion().setFromEuler(new T.Euler(-1.35, 0, 0)) }
  const skull = new T.Matrix4(),
    size = new T.Vector3(),
    neck = new T.Vector3(),
    collar = new T.Quaternion()
  function wear(k) {
    body.updateMatrix()
    head.updateMatrix()
    skull.multiplyMatrices(body.matrix, head.matrix).decompose(cans.position, cans.quaternion, size)
    if (!k) return
    neck.copy(slung.at).applyMatrix4(body.matrix)
    collar.copy(body.quaternion).multiply(slung.turn)
    // Up and forward over his face, and down.
    cans.position.lerp(neck, k)
    cans.position.z += 7 * sin(PI * k)
    cans.quaternion.slerp(collar, k)
  }
  cans.stroke(
    0xb49260,
    [
      [-9.9, 9.6, 0],
      [-9.6, 14.6, 0],
      [-5.6, 18, 0],
      [0, 19, 0],
      [5.6, 18, 0],
      [9.6, 14.6, 0],
      [9.9, 9.6, 0],
    ],
    0.5,
    [0, 0, 1],
    1.09,
    8,
  )
  cans.stroke(
    0x3f2926,
    [
      [-5.2, 17.9, 0, 0.7],
      [-2.7, 18.6, 0],
      [0, 18.8, 0],
      [2.7, 18.6, 0],
      [5.2, 17.9, 0, 0.7],
    ],
    1.08,
    [0, 0, 1],
    1.88,
    8,
  )
  for (const s of sides) {
    cans.oval(0x663c2c, s * 8.72, 6, 0, 1.94, 5, 4.8)
    cans.oval(0x211e24, s * 10.2, 6, 0, 1.9, 4.2, 4)
    cans.oval(0xb9a06a, s * 11.95, 6, 0, 0.35, 1.5, 1.5)
    // Champagne trim and radiating slots in a dark bakelite grille.
    cans.fabric = [0.32, 0.61, 0.11]
    const hoop = (x, radius, metal, gauge) =>
      cans.stroke(
        metal,
        Array.from({ length: 25 }, (_, j) => {
          const a = (j * PI) / 12
          return [s * x, 6 + radius * sin(a), radius * cos(a)]
        }),
        gauge,
        undefined,
        1,
        6,
      )
    hoop(11.28, 3.49, 0xa27749, 0.19)
    hoop(11.41, 3.1, 0x101822, 0.23)
    hoop(11.95, 1.68, 0x64422c, 0.14)
    cans.oval(0x382724, s * 12.27, 6, 0, 0.14, 1.18, 1.18)
    cans.stroke(
      0xe1bd80,
      [
        [s * 12.42, 5.78, -0.56],
        [s * 12.42, 6.22, 0.56],
      ],
      0.18,
    )
    cans.fabric = null
    for (let j = 0; j < 16; j++) {
      const a = (j * PI) / 8
      cans.stroke(
        0x14111b,
        [
          [s * 11.96, 6 + 1.94 * sin(a), 1.94 * cos(a)],
          [s * 11.71, 6 + 2.79 * sin(a), 2.79 * cos(a)],
        ],
        0.142,
        undefined,
        1,
        5,
      )
    }
    for (const f of [-1, 1])
      cans.stroke(
        0xcba474,
        [
          [s * 9.9, 10.4, 0],
          [s * 10.9, 9.6, f * 2.6],
          [s * 11.3, 7.6, f * 4],
          [s * 10.9, 6, f * 4.1],
        ],
        0.34,
      )
    cans.oval(0xcba474, s * 9.9, 10.2, 0, 0.75, 0.95, 0.95)
  }
  const drapeLead = headphoneCord(lead, body, cans)
  const boom = part(root, 'Boom pole')
  // A telescopic pole: a foam grip, two narrower sections with locking
  // collars and the cable wound up its length.
  for (const [from, to, r, c] of [
    [-3.5, 19, 1.2, ink],
    [18, 41, 0.92, 0x3d4147],
    [40, 62.5, 0.7, 0x5a5f66],
  ])
    boom.stroke(
      c,
      [
        [0, 0, from],
        [0, 0, to],
      ],
      r,
      undefined,
      1,
      8,
    )
  for (const [z, r] of [
    [19, 1.5],
    [41, 1.2],
  ])
    boom.stroke(
      0xb9a06a,
      [
        [0, 0, z - 0.9],
        [0, 0, z + 0.9],
      ],
      r,
      undefined,
      1,
      8,
    )
  boom.oval(ink, 0, 0, -3.6, 1.45, 1.45, 0.7)
  boom.stroke(
    0x15171a,
    Array.from({ length: 49 }, (_, i) => {
      const z = 21 + (i * 40) / 48,
        r = z < 41 ? 1.08 : 0.86
      return [r * sin(i * 0.42), r * cos(i * 0.42), z]
    }),
    0.2,
    undefined,
    1,
    4,
  )
  // The microphone hangs in a sprung cradle under a shaggy windshield.
  boom.oval(0xb9a06a, 0, 0, 62.4, 1.1, 1.1, 1.1)
  boom.stroke(
    ink,
    [
      [0, 0, 62.4],
      [0, -5.4, 62.4],
    ],
    0.55,
  )
  boom.stroke(
    ink,
    Array.from({ length: 17 }, (_, i) => [4.3 * sin((i * PI) / 8), -7.2, 62.4 + 4.3 * cos((i * PI) / 8)]),
    0.38,
  )
  // Warm metal spokes suspend the cooler pile. Taper each tuft towards
  // the end of the mic, leaving a broken silhouette against Ada's sleeves.
  boom.fabric = [0.37, 0.57, 0.12]
  for (const s of sides) {
    boom.stroke(0xb09563, [[0, -2.7, 62.4], [s * 4.22, -7.18, 62.4]], 0.29)
    boom.stroke(0xb09563, [[0, -2.7, 62.4], [0, -7.18, 62.4 + s * 4.22]], 0.29)
  }
  boom.fabric = [0.92, 0, 0.91]
  boom.oval(0x434550, 0, -14, 62.4, 3.72, 8.6, 3.72)
  const comb = dressWindshield(boom)
  boom.fabric = null
  // For the knock he takes the microphone round the front of the tray to the
  // door, and afterwards he brings it back the same way.
  const beside = point(285, 371)
  const [dx, , dz] = world(threshold).map((v, i) => v - world(beside)[i])
  const route = stations(
    root,
    0.42,
    [
      [p.look.x, p.look.y, -2, 0.1],
      [313, 387, -2, 0],
      [beside.x, beside.y, Math.atan2(dx, dz), 0.1],
    ],
    [0, 1, 2, 1],
  )
  const reaches = (station, s) => {
    while (route(s).at(station) < 0) s += 0.02
    return s
  }
  const there = reaches(2, 0),
    back = reaches(0, there)
  // Listen for the visitor to come to a stop, without dropping the pole.
  const finger = settle(0.51)
  const introduction = once()
  let greeting = 0
  const raise = settle(0.8),
    slip = settle(2.8),
    resume = settle(0.6)
  const rapped = once(),
    taken = once()
  let s = 0,
    up = 0,
    off = 0,
    work = 0,
    before = null,
    stood = false,
    rap = null,
    took = null
  const update = finish((t, g, r) => {
    const { foot, bob, sweep, lag, shift } = route(s)
    const at = s === there
    const carried = ease(up, 0, 1)
    const live = ease(work, 0, 1)
    const u = t % 11,
      taking = take(u)
    const cue = lerp(taking.cue * live, 1, greeting),
      play = taking.play * live,
      approve = taking.approve * live * (1 - greeting)
    const adjust = (1 - greeting) * live * (Math.floor(t / 11) % 3 === 1 ? windowed(u, 2.19, 2.88, 4.47, 5.47) : 0)
    // At the door he gives the sign, then holds up the flat of his hand until
    // he has what he came for.
    const go = at && rap !== null ? windowed(rap, 0, 0.35, 0.8, 1.2) : 0
    const wait = at && rap !== null ? ease(rap, 1.9, 2.4) * (took === null ? 1 : 1 - ease(took, 0, 0.5)) : 0
    const got = at && took !== null ? windowed(took, 0.7, 1.2, 3.1, 3.8) : 0
    const hush = ease(off, 0.7, 1)
    const listen = live * windowed(u, 3.46, 4.23, 6.59, 7.2) + 0.8 * wait + 0.55 * hush
    const signal = Math.min(1, cue + approve + go + wait + got)
    const again = (1 - greeting) * live * (Math.floor(t / 11) % 3 === 2 ? windowed(u, 7.71, 8.07, 8.62, 9.18) : 0)
    const nod = live * windowed(u, 7.68, 7.95, 7.99, 8.28) + windowed(got, 0.4, 0.8, 1.6, 2)
    r.focus = (1 - 0.69 * play - 0.84 * (cue + approve)) * (1 - 0.7 * carried) * (1 - 0.45 * hush)
    body.position.x = shift - 1.29 * signal
    body.position.y += bob - 1.42
    body.rotation.set(0.08 + 0.073 * play - 0.05 * carried, -0.1 * signal, 0.044 * listen)
    head.rotation.set(
      0.08 + 0.31 * play + 0.17 * nod - 0.076 * signal + 0.09 * greeting + 0.13 * wait,
      0.12 * signal + hush * 0.34 * sin(0.23 * t),
      -0.16 * listen,
    )
    settleBody()
    const lowered = ease(off, 0.34, 0.66)
    wear(lowered)
    unpress(lowered)
    drapeLead(lowered, shift, lag, t)

    // The pole is angled in so the microphone hangs midway between Ada's
    // hands, and it dips only as far as the top of the shells: lower, it
    // passed straight through the nearer shell and the hand holding it.
    const drift = 0.51 * sin(1.29 * t)
    const held = at
      ? [5, 89 + 0.6 * drift, 15, -0.41, 0.03]
      : [6, 77 - 1.5 * play + drift, 17, -0.398 + 0.025 * play, -0.089 + 0.015 * play * sin(2.18 * u)]
    // Upright to walk with, and stood on its end when there is nothing to hold it over.
    const upright = [-14 + 0.6 * shift, 17 + bob, 10.5 + 1.8 * lag, -1.47, -0.02 * shift]
    const grounded = [-17, 4.4, 27, -1.6, 0.07]
    const pole = blend(blend(held, upright, carried), grounded, ease(off, 0, 0.32))
    boom.position.set(...pole.slice(0, 3))
    boom.rotation.set(pole[3], pole[4], 0)

    const wave = blend(grip(boom, 2, 0, 0), [22 - 4 * approve, 101 - 4 * approve, 20 + 5 * greeting], signal * (1 - carried))
    wave[2] += 10.6 * sin(PI * signal)
    wave[0] += 5 * again * sin(u * 8)
    wave[1] += 4 * again * cos(u * 8)
    const palm = blend(wave, grip(cans, 14.97, 4.95, 1.35), adjust)
    palm[2] += 10 * sin(PI * adjust)
    // One hand is free on the way over. It is also the one that takes the
    // headphones off, and sees them down to his collar.
    const free = [16.8 + 0.63 * shift, 47 + 0.86 * bob, 5 - 9 * sweep]
    const cup = grip(cans, 12.6, 4.4, 1)
    const right = blend(
      blend(blend(palm, free, carried), cup, ease(off, 0.06, 0.3)),
      free,
      ease(off, 0.7, 1),
    )
    right[2] += 6 * sin(PI * ease(off, 0.06, 0.3))
    pose(-1, foot(-1), grip(boom, 0, 0, lerp(lerp(13, 35, carried), 51, ease(off, 0, 0.32))))
    pose(1, foot(1), right, [1, -0.87, -0.52], (0.72 + 0.09 * greeting) * signal * (1 - carried))

    const flat = wait * (1 - got)
    r.face = {
      smile: 0.78 * approve + 0.24 * hush,
      brow: 0.82 * cue + 0.4 * approve + 0.5 * wait - 0.3 * got,
      effort: 0.61 * listen,
      y: -0.76 * play,
      tilt: -0.5 * listen,
    }
    const open = Math.max(carried, ease(off, 0.7, 1))
    r.hands = [
      { curl: 0.78 + 0.12 * signal },
      {
        curl: lerp(0.81 - 0.68 * signal - 0.52 * adjust + 0.52 * greeting, 0.42, open) + 0.1 * flat,
        spread: 0.71 * (approve + got) + 0.46 * adjust + 0.2 * flat,
        point: 0.92 * (cue + go),
        bend: 0.22 * nod,
        roll: 0.21 * adjust,
      },
    ]
  })
  return (time, dt, player, active, facts, reduced, speech) => {
    const want = knocking(facts),
      struck = facts?.occupancy === 'struck'
    const jump = before === null || reduced
    const step = jump ? 0 : Math.min(Math.max(time - before, 0), 0.1)
    before = time
    if (jump) s = want ? there : 0
    const hello = active && speech?.beat === 'hello' && !want && !struck && s === 0 && off === 0
    const listening = introduction(time, hello, reduced)
    greeting = ease(finger(listening !== null && listening < 2.12, step, jump), 0, 1)
    // They go back on before he goes anywhere.
    off = slip(struck && !want && s === 0 && up === 0, step, jump)
    const moving = want ? s !== there : s !== 0
    up = raise(moving && off === 0, step, jump)
    if (moving && up === 1) {
      const was = s
      // He does not dawdle at the corner of the tray.
      s += step * (route(s).station === 1 && route(s).away > 0 ? 2.6 : 1)
      if (want && was < there && s >= there) s = there
      if (s >= back) s = 0
    }
    work = resume(!want && !struck && s === 0 && off === 0, step, jump)
    const arrived = s === there && up === 0
    rap = rapped(time, ['rapped', 'taken'].includes(facts?.door), reduced, arrived)
    took = taken(time, facts?.door === 'taken', reduced, arrived && rap > 2.2)
    // His visitor goes with him, and is the one in front of the door.
    stood ||= want
    p.stand = want ? threshold : stood ? p.spot : null
    p.facing = want ? door : null
    const result = update(time, dt, player, active, facts, reduced)
    comb(step, jump)
    return result
  }
}

// Short, irregular curls grow out of a close crop. Keep the temples
// tight under the cups and carry the texture down behind the ears.
function studioCrop(head, hair) {
  const start = head.vertices.length
  head.fabric = [0.55, 0, 0.64]
  head.oval(hair, 0, 11.48, -0.51, 7.03, 5.29, 7.13, 0, 24)
  const tones = [hair, 0x271c1c, 0x191419, 0x241b1e]
  for (let i = 0; i < 118; i++) {
    const a = 2.4 * i + 0.079 * sin(i * 36.3)
    const v = (i + 0.5) / 118
    const y = v - (1 - v) * (0.47 - 0.56 * cos(a)) + 0.029 * sin(i * 17.41) * (1 - v)
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const x = sin(a) * r, z = cos(a) * r
    const size = 1.17 + 0.23 * sin(i * 6.91)
    const cx = 6.68 * x, cy = 11.4 + 5.04 * y, cz = 7.11 * z - 0.51
    const tone = tones[i % 4]
    head.oval(tone, cx, cy, cz, size, 1.11 * size, size, a, 6)
    // Taper the exposed crescent back into the next curl.
    const lock = Array.from({ length: 6 }, (_, j) => {
      const t = i * 9.18 + j * (0.71 + 0.23 * sin(i)), arc = sin(j * PI / 5)
      const u = cos(t) * 0.83, w = sin(t) * 0.58, d = 0.44 + 0.49 * arc
      return [
        cx + size * (d * x + u * cos(a) - w * sin(a) * y),
        cy + size * (d * y + w * r),
        cz + size * (d * z - u * sin(a) - w * cos(a) * y),
        0.21 + arc,
      ]
    })
    head.stroke(i % 3 ? tone : 0x362224, lock, size * 0.38, [x, y, z], 0.79, 5, 8)
  }
  // Below the crown the barber has cut the curls close to the grain.
  // Stagger the smaller hooks and stop short of the ear cushions.
  for (let row = 0; row < 5; row++) {
    const count = 15 - row
    for (let j = 0; j < count; j++) {
      const u = j / (count - 1)
      const a = PI + (u - 0.5) * (2.32 - 0.11 * row) + 0.061 * sin(7.1 * j + 4 * row)
      const y = 8.35 - 1.31 * row + 0.23 * cos(9 * j + row)
      const radius = 7.29 - 0.61 * cos(a) - 0.059 * row * row
      const twist = sin(5.1 * j + 3.8 * row)
      const points = [-1, -0.33, 0.33, 1].map((v) => {
        const t = a + 0.113 * v
        const d = radius + 0.22 * cos(v * PI) - 0.15
        return [d * sin(t), y + 0.48 * twist * v + 0.36 * v * v, d * cos(t), 1.1 - 0.85 * v * v]
      })
      head.stroke(tones[(j + row) % 4], points, 0.61 - row * 0.041, [sin(a), 0, cos(a)], 0.84, 4, 5)
    }
  }
  head.fabric = null

  // The band is in unscaled head space. Store just the compressed
  // heights so the curls can lift after the padding leaves the crown.
  const v = head.vertices
  const pressed = []
  for (let i = start; i < v.length; i += 3) {
    const x = v[i] * head.scale.x
    const roof = 18.16 - 0.034 * x * x
    const rise = v[i + 1] * head.scale.y - roof
    const pressure = 1 - ease(Math.abs(v[i + 2]), 1.55, 3.58)
    if (rise <= 0 || !pressure) continue
    const lift = pressure * rise * 0.86 / head.scale.y
    v[i + 1] -= lift
    pressed.push(i / 3, v[i + 1], lift)
  }
  let previous = 0
  return (lowered) => {
    const free = ease(lowered, 0.17, 0.78)
    if (free === previous) return
    previous = free
    const p = head.geometry.attributes.position
    for (let i = 0; i < pressed.length; i += 3)
      p.setY(pressed[i], pressed[i + 1] + free * pressed[i + 2])
    p.needsUpdate = true
    head.geometry.boundingSphere = null
  }
}

// Wind the nap around the microphone in uneven locks. The anchored
// rings follow the capsule, only the ends droop as the pole stands up.
function dressWindshield(boom) {
  const start = boom.vertices.length
  const fur = [0x777983, 0x595c66, 0x828183, 0x676873, 0x484957]
  const weights = []
  for (let i = 0; i < 176; i++) {
    const h = -.97 + 1.91 * (i + .5) / 176
    const a = i * 2.4 + .13 * sin(i * 4.3)
    const r = Math.sqrt(1 - h * h)
    const twist = .11 * sin(2.72 * i) + .24 + .12 * sin(h * 7 + a * 3)
    const length = .55 + .45 * sin(8.11 * i)
    const width = .5 + .13 * cos(i * .91)
    const path = [0, .49, 1].map(u => {
      const radius = r * (3.46 + (1.43 + .76 * length) * u + .41 * sin(PI * u))
      const y = -14 + 8.3 * h - (2.16 + 1.16 * length) * u
      return [radius * sin(a + twist * u), y, 62.4 + radius * cos(a + twist * u), 1 - .96 * u * u]
    })
    boom.stroke(fur[i % 5], path, width, undefined, 1, 4, 3)
    for (let j = 0; j <= 3; j++) weights.push((.55 + .45 * length) * (j / 3) ** 2)
  }
  const rest = new Float32Array(boom.vertices.slice(start))
  let settled = 0, last = 0
  return (dt, jump) => {
    const tilt = ease(-boom.rotation.x, .43, 1.53)
    settled = jump ? tilt : lerp(settled, tilt, 1 - Math.exp(-10 * dt))
    if (Math.abs(settled - tilt) < .001) settled = tilt
    const pull = 2.32 * tilt - 5.5 * (tilt - settled)
    if (pull === last) return
    last = pull
    // Each stroke has four vertices per ring. Leave the roots on the capsule.
    const p = boom.geometry.attributes.position
    for (let i = 0; i < weights.length; i++) {
      const shift = pull * weights[i]
      for (let j = 0; j < 4; j++) {
        const k = i * 12 + j * 3
        p.array[start + k + 1] = rest[k + 1] + .38 * shift
        p.array[start + k + 2] = rest[k + 2] - shift
      }
    }
    p.needsUpdate = true
  }
}
