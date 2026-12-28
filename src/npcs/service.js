import * as T from 'three'
import { choux, copperUrn, thread, transfer, crema, cocoaSteam } from './cocoa.js'
import {
  figure,
  blend,
  grip,
  ink,
  ivory,
  gold,
  hoop,
  hairline,
  lapels,
  spectacles,
  stripe,
  sides,
  PI,
  sin,
  cos,
  windowed,
} from './workshop.js'
import { saraApron } from './sara-apron.js'
import { jacket, stations, cuff } from './rounds.js'

// The cloth rests across the forearm, clear of the tray. The top
// follows the sleeve. Two unequal tails hang on either side of it.
function tableLinen(root, part, arm) {
  const towel = part(root, 'Folded linen')
  const section = [
    [3.6, -13.4], [3.7, -12.9], [4.3, -7], [4.3, 0], [3.7, 2.6],
    [2.1, 4.2], [0, 4.55], [-2.4, 4.24], [-4.26, 2.5], [-4.94, 0],
    [-4.98, -3.3], [-4.64, -9], [-4.76, -14.5], [-4.84, -16.8],
    [-4.88, -17.3], [-4.9, -17.7], [-5, -18.6], [-5, -19],
    [-5, -20.1], [-5, -20.5], [-5, -21.7], [-5, -22.2],
  ]
  const count = 25
  towel.grid(section.length, count, (row, col) => {
    const [x, y] = section[row]
    const u = col / (count - 1)
    const fall = Math.max(0, -y / 22)
    const pleat = cos(5.2 * PI * u + 1.5 * fall + 0.48 * sin(2 * PI * u))
    const scallop = fall * (3.2 * u - 1.6 + 0.86 * cos(5 * PI * u))
    const wine = row === 14 || row === 17 || row === 18
    const color = wine ? 0x912b33 : row === 20 || col === 0 || col === count - 1 ? 0xba9c75 : 0xfff6d9
    return towel.vertex(
      color,
      x + (0.17 + 1.21 * fall) * pleat - 2.5 * fall,
      y + scallop + 0.45 * u,
      (u - 0.5) * (12 + fall * 4.3) - 0.3 * fall,
      0.91 + (0.13 + 0.17 * fall) * pleat - 0.12 * fall,
    )
  }, false)
  // Leave the fabric across the sleeve pinned. Farther down, the hem
  // follows the previous part of the stride and fans out on the turn.
  const rest = new Float32Array(towel.vertices)
  let previous
  return (sweep, lag, bow, turn) => {
    towel.position.copy(arm.lower.position).lerp(arm.hand.position, 0.24)
    const dx = arm.hand.position.x - arm.lower.position.x
    const dz = arm.hand.position.z - arm.lower.position.z
    towel.rotation.set(-0.1 * sweep + 0.09 * bow, Math.atan2(dx, dz) - 0.44, 0.04 * sweep + 0.07 * lag, 'YXZ')
    const pull = 2.4 * lag - 1.5 * sweep - 1.46 * bow + 3.6 * turn
    if (previous === pull) return
    previous = pull
    const cloth = towel.geometry.attributes.position
    for (let i = 0; i < cloth.count; i++) {
      const x = rest[i * 3], y = rest[i * 3 + 1], z = rest[i * 3 + 2]
      if (y >= 0) continue
      const fall = -y / 22
      const drift = pull * fall * fall
      const curl = drift * (0.79 + 0.065 * z)
      cloth.setXYZ(i, x - curl, y + (drift * drift + curl * curl) / (-2 * y), z + drift)
    }
    cloth.needsUpdate = true
    towel.geometry.computeVertexNormals()
  }
}

// Orient the palm to the silver instead of inheriting the forearm's
// uphill angle when the cups pass in front of the jacket.
function balanceTray(arm, tray) {
  const across = new T.Vector3(), up = new T.Vector3(), back = new T.Vector3()
  const basis = new T.Matrix4()
  return () => {
    up.set(0, 1, 0).applyQuaternion(tray.quaternion)
    back.subVectors(arm.lower.position, arm.hand.position).projectOnPlane(up).normalize()
    across.crossVectors(up, back)
    arm.hand.quaternion.setFromRotationMatrix(basis.makeBasis(up, back, across))
  }
}

// A folded silk bow. Cut each wing from the knot out to the rolled
// hem so the two pleats fan apart over the starched shirt.
// The stiff shirt opens at the knot. Its pointed wings turn outward
// over the wine band, with fine tucks either side of the gold studs.
function dressShirt(body) {
  body.grid(5, 36, (i, j, a) => {
    const r = [6.72, 6.21, 5.82, 5.72, 5.27][i]
    const y = [31.9, 33.2, 35.32, 35.51, 35.08][i]
    const front = Math.max(0, cos(a))
    return body.vertex(ivory, r * sin(a), y - 3.55 * front ** 3,
      0.42 + r * cos(a) + 1.22 * front ** 3, i === 3 ? 1.21 : 0.88)
  })
  const start = body.vertices.length / 3
  for (const s of sides) {
    const tip = [[0.04, 32.04, 8.65], [2.92, 33.48, 7.49], [5.56, 35.18, 3.31]]
    const base = [[1.24, 31.05, 8.87], [3.68, 30.73, 9.06], [6.12, 32.77, 6.06]]
    const side = row => row.map(([x, y, z]) => [s * x, y, z])
    body.panel(0xfff1ce, [side(base), side(tip)])
    body.stroke(0xab8b62, side(base), 0.15)
    body.stroke(0xfff6e2, side(tip), 0.1)
  }
  body.userData.collarWings = [start, body.vertices.length / 3]
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const x = s * (1.01 + i * 1.13)
      const low = 15.96 + i * 1.86
      body.grid(12, 4, (j, k) => {
        const y = low + (29.52 - low) * j / 11
        const u = x + s * k * 0.27
        return body.vertex(ivory, u, y, body.chest(u, y) + [0.2, 0.44, 0.39, 0.16][k],
          [0.75, 1.13, 1.02, 0.71][k])
      }, false)
    }
  }
}

function dinnerBow(body) {
  const neck = body.chest(0, 30)
  body.fabric = [0.39, 0.09, 0.31]
  for (const s of sides) {
    const wing = (u, v) => {
      const hem = 2.72 + s * v * 0.15
      const rise = 0.98 + (hem - 0.98) * u
      const rib = cos(2.72 * PI * v + 0.38 * s)
      return [s * (0.72 + u * (5.5 - 0.44 * v * v)), 30.89 + 0.34 * u + v * rise,
        neck + 2.24 - u * 0.52 + (0.21 + u * 0.25) * rib + s * u * 0.11,
        0.84 + 0.22 * rib + 0.15 * v]
    }
    body.oval(0x5b121b, s * 3.59, 31.05, neck + 0.98, 2.83, 2.58, 0.69, s * 0.09, 16)
    body.grid(17, 7, (j, i) => body.vertex(0x9c2125, ...wing(i / 6, j / 8 - 1)), false)
    body.stroke(0x70131d, Array.from({ length: 13 }, (_, i) => wing(1, i / 6 - 1)), 0.21)
    for (const v of [-0.93, 0.98]) {
      body.stroke(v > 0 ? 0xc44330 : 0x5c1219, [0, 0.32, 0.71, 1].map((u) => wing(u, v)), 0.12)
    }
  }
  body.loft(0x7e131e, [[29.37, 1.52, 0.94, neck + 2.21], [30.64, 1.32, 1.24, neck + 2.36],
    [32.17, 1.55, 1.1, neck + 2.28], [32.5, 1.31, 0.73, neck + 2.11]], 16)
  body.stroke(0xb03529, [[-0.48, 29.46, neck + 3.04], [-0.61, 30.83, neck + 3.44],
    [-0.51, 32.34, neck + 3.09]], 0.14)
  body.fabric = [0.26, 0.76, 0.16]
  for (const y of [19.5, 23.38, 27.36]) {
    const z = body.chest(0, y)
    body.oval(0x452a24, 0, y - 0.08, z + 0.31, 0.66, 0.72, 0.3)
    body.oval(0xe6a549, 0, y, z + 0.55, 0.54, 0.57, 0.44)
  }
  body.fabric = null
}

// The central well stays dark under the china. Two narrow reflections
// travel around the rolled edge as Rolf turns between the tables.
function silverRim(tray) {
  const roll = [
    [14.15, 0.32, 0.16], [14.93, 0.76, 0.32], [15.19, 1.59, 0.55],
    [15.14, 2.11, 1.05], [14.67, 2.41, 1.28], [14.28, 2.26, 0.43], [14, 1.75, 0.2],
  ]
  const first = tray.vertices.length / 3
  const count = 64
  tray.fabric = [0.25, 0.51, 0.06]
  tray.grid(roll.length, count, (i, j, a) => {
    const [radius, y] = roll[i]
    return tray.vertex(0x98a3a9, radius * sin(a), y, radius * cos(a))
  })
  tray.fabric = null
  let last
  return (yaw) => {
    if (yaw === last) return
    last = yaw
    const { color } = tray.geometry.attributes
    for (let j = 0; j < count; j++) {
      const angle = yaw + j * 2 * PI / count
      const skylight = 1 / (1 + 48 * (1 - cos(angle + 0.91)))
      const lamp = 1 / (1 + 95 * (1 - cos(angle - 0.58)))
      const sheen = 0.23 + 0.14 * sin(4 * angle) + 0.07 * cos(7 * angle)
      for (let i = 0; i < roll.length; i++) {
        const k = roll[i][2]
        color.setXYZ(first + i * count + j,
          k * (sheen + 0.76 * skylight + 1.58 * lamp),
          k * (sheen + 0.09 + 1.27 * skylight + 0.83 * lamp),
          k * (sheen + 0.12 + 1.51 * skylight + 0.21 * lamp))
      }
    }
    color.clearUpdateRanges()
    color.addUpdateRange(3 * first, 3 * roll.length * count)
    color.needsUpdate = true
  }
}

// A shallow pressed bowl and a flared handle, laid clear of the saucers.
function teaspoon(tray, side) {
  const z = side > 0 ? 9.35 : -7.84
  const x = side * 4.77
  const silver = 0xd2e4e0
  const shadow = 0x30434b
  tray.oval(shadow, x + 0.19, 1.82, z + 0.28, 2.66, 0.05, 1.61, 0, 9)
  tray.stroke(shadow, [[x, 1.84, z + 0.27], [-6.71 * side, 1.84, z + 0.27]], 0.54, [0, 1, 0], 0.11)
  tray.fabric = [0.21, 0.52, 0.08]
  tray.grid(4, 14, (i, j, a) => {
    const r = [0.03, 0.61, 0.91, 1][i]
    const c = i === 3 ? 0xffeace : cos(a) > 0 ? 0x62747b : silver
    return tray.vertex(c, x + 2.43 * r * sin(a), 1.88 + 0.64 * r * r, z + 1.48 * r * cos(a))
  })
  tray.stroke(silver, [[2.5 * side, 2.36, z], [-3.42 * side, 2.08, z, 0.77],
    [-6.11 * side, 2.22, z, 1.61], [-6.83 * side, 2.18, z, 0.22]], 0.47, [0, 1, 0], 0.44)
  tray.oval(gold, -5.81 * side, 2.54, z, 0.59, 0.11, 0.41, 0, 6)
  tray.fabric = null
}

// Cut the back seams and the sash fastener on the actual folded linen.
function dinnerBack(body) {
  const { grid, cols, start } = body.bandSurface
  function back(u, y, lift = 0.17) {
    const row = grid.findIndex(([h]) => h >= y)
    const t = (y - grid[row - 1][0]) / (grid[row][0] - grid[row - 1][0])
    const col = (0.5 - u / (2 * PI)) * cols
    const i = start + 3 * (row * cols + Math.floor(col))
    const sample = (k) => T.MathUtils.lerp(body.vertices[k], body.vertices[k + 3], col % 1)
    const at = (axis) => T.MathUtils.lerp(sample(i + axis - 3 * cols), sample(i + axis), t)
    return [at(0) + lift * sin(u), at(1), at(2) - lift * cos(u)]
  }
  const wine = 0x621b2a, brass = 0xdf9f47, edge = 0xffdfa3
  for (const s of sides) {
    const dart = [[.46, 5], [.42, 10], [.49, 16], [.64, 21], [.88, 25], [1.13, 27.4]]
    body.stroke(0x907558, dart.map(([a, y]) => back(s * a, y)), .14)
    body.stroke(ivory, dart.map(([a, y]) => back(s * (a + .031), y)), .17)
    // Three folds narrow into a brass loop at the small of his back.
    const band = [0, .14, .27, .47, .71, .97, 1.23, 1.51]
    for (let j = -1; j <= 1; j++) {
      const seam = band.map(u => back(s * u, 3 + j * (.83 + .51 * sin(u)), .39))
      body.stroke(j === 1 ? brass : 0xc34038, seam, .18, [0, 1, 0], .87, 6, 14)
    }
    // End each pleat under a narrow keeper at the side seam.
    const keeper = [1, 2.3, 3.8, 5].map(y => back(s * 1.51, y, .52))
    body.stroke(wine, keeper, .66, [s, 0, 0], .78)
    body.oval(brass, ...back(s * 1.51, 3.6, 1.05), .37, .46, .46)
    const loop = [[.03, 1.85], [.18, 1.67], [.22, 2.26], [.22, 3.83], [.17, 4.37],
      [.03, 4.2], [.01, 3.1], [.03, 1.85]]
    body.stroke(brass, loop.map(([u, y]) => back(s * u, y, .65)), .28)
    body.stroke(wine, [1.47, 2.43, 3.48, 4.57].map(y => back(s * .31, y, .37)), .45)
    body.oval(edge, ...back(s * .17, 3.76, .93), .26, .4, .21)
  }
  body.stroke(0x83664e, [5, 9, 12, 16, 20, 23, 27, 30, 32].map(y => back(0, y)), .18)
  body.stroke(0x75513a, [-5.86, -4, -1, 1].map(y => back(-.04, y)), .24)
  body.oval(0x9e5c27, ...back(0, 3, .79), .71, .76, .33)
  body.oval(edge, ...back(0, 3.14, 1.04), .49, .51, .22)
}

export function raoul(scene, p, scale) {
  const shirt = 0xeee1c4,
    hair = 0x302524
  const { root, body, head, part, limbs, pose, finish } = figure(scene, p, scale, {
    yaw: 0,
    shirt,
    hair,
    skin: 0xd69870,
    pants: 0x282332,
    shoe: ink,
    trim: 0xa22431,
    browSize: 0.73,
    rest: 3,
  })
  jacket(body, shirt, -6)
  lapels(body, 0x1b1c28, ivory)
  dinnerBow(body)
  dinnerBack(body)
  stripe(body, 0x862130, 1, 12.25, 8.95, 4)
  for (const s of sides)
    for (let k = 0; k < 3; k++) body.oval(ink, s * 4.2, 8 + k * 4, 8.1 + 0.36 * k, 0.66, 0.76, 0.61)
  // Silk facings, a folded pocket square and three rows of the sash.
  const wine = 0x792332
  const brass = 0xd79850
  for (const s of sides) {
    const facing = [[32, 5.4], [29, 9.2], [27.8, 6.6], [26.9, 9.2], [22, 6.25], [18, 3.7], [13, 0.45]]
    body.stroke(brass, facing.map(([y, x]) => [s * x, y, body.chest(s * x, y) + 0.85]), 0.19, [0, 0, 1], 1, 5)
  }
  for (const y of [1.12, 2.32, 3.53, 4.6]) stripe(body, y === 4.6 ? brass : 0xae3440, y, 12.2, 9.1, 0.24)
  dressShirt(body)
  // Shape the band over the collar and drop its centre behind the knot.
  body.grid(3, 44, (i, j, a) => {
    const front = Math.max(0, cos(a))
    return body.vertex(wine, (7.07 - i * 0.24) * sin(a), 32.8 + i * 0.68 - 2.32 * front ** 2,
      0.5 + (6.46 - i * 0.16) * cos(a) + 1.52 * front ** 6, i === 0 ? 0.58 : 1)
  })
  const folds = [[6, 19], [6.8, 21.8], [7.97, 20], [9.25, 22.19], [10.1, 19.6]]
  body.panel(wine, [0, 1].map((top) => folds.map(([x, y]) => [x, top ? y : 18.8, body.chest(x, top ? y : 18.8) + 0.82])))
  body.stroke(brass, [5.7, 7.5, 9.4, 10.7].map((x) => [x, 18.82, body.chest(x, 18.82) + 0.97]), 0.21)
  hairline(head, hair, 4)
  for (const { lower } of limbs) cuff(lower, 0xa59769)
  const tray = part(root, 'Silver tray')
  // The rolled silver edge picks up the blue of the floor and a warm
  // line from the table lamps. Keep the china in the same rigid mesh.
  function rim(color, x, y, z, radius, wire, from = 0, arc = 2 * PI) {
    // Section.stroke already interpolates three spans per control point.
    const n = Math.max(3, Math.ceil(arc * (radius > 10 ? 2 : 1.15)))
    tray.stroke(color, Array.from({ length: n + 1 }, (_, i) => {
      const a = from + arc * i / n
      return [x + radius * sin(a), y, z + radius * cos(a)]
    }), wire, [0, 1, 0], 1, 4)
  }
  stripe(tray, 0x415056, 0, 14.6, 14.6, 1)
  stripe(tray, 0x5e7c83, 1, 14.6, 14.6, 0.77)
  const reflect = silverRim(tray)
  for (const side of sides) teaspoon(tray, side)
  rim(0x465e68, 0, 1.81, 0, 13.34, 0.23)
  for (const x of [-6, 6]) {
    tray.loft(0x33494c, [[1.8, 5.87, 5.96, 1.36, 1, x + 0.24], [2, 5.54, 5.6, 1.36, 1, x + 0.24]], 15)
    tray.oval(0xeee1bf, x, 2.35, 1, 5.8, 0.56, 5.81)
    rim(0x254f5d, x, 2.59, 1, 5.39, 0.29)
    tray.loft(0x8f7f65, [[2.85, 3.01, 3.19, 1.26, 1, x], [3, 2.6, 2.7, 1.26, 1, x]], 12)
    tray.loft(ivory, [
      [2.8, 2.31, 2.31, 1, 1, x],
      [3.51, 2.33, 2.33, 1, 1, x],
      [4.27, 3.24, 3.24, 1, 1, x],
      [6.9, 4.02, 4.02, 1, 1, x],
      [8, 4.12, 4.12, 1, 1, x],
      [8, 3.77, 3.77, 1, 1, x],
      [7.35, 3.69, 3.69, 1, 0.92, x],
      [4.2, 2.52, 2.52, 1, 0.62, x],
    ])
    // A narrow enamel band and gilded lozenges repeat on both cups.
    tray.fabric = [0.32, 0.07, 0.1]
    // Leave the band open so it never closes the empty cup.
    tray.grid(2, 32, (i, j, a) => {
      const r = i ? 4.12 : 3.72
      return tray.vertex(0x244b58, x + r * sin(a), i ? 6.87 : 5.45, 1 + r * cos(a))
    })
    for (let j = 0; j < 9; j++) {
      const a = 2 * PI * j / 9
      const dot = (angle, y) => {
        const r = 4.01 + 0.26 * (y - 6)
        return [x + r * sin(angle), y, 1 + r * cos(angle)]
      }
      tray.panel(gold, [
        [dot(a - 0.15, 6.15), dot(a, 5.63)],
        [dot(a, 6.63), dot(a + 0.15, 6.15)],
      ])
    }
    tray.fabric = null
    rim(0xe1ad59, x, 6.95, 1, 4.02, 0.15)
    rim(0xb37b37, x, 5.45, 1, 3.72, 0.14)
    rim(0xcf9847, x, 8, 1, 4.03, 0.2)
    if (x < 0) {
      rim(0x995328, x, 7.17, 1, 3.63, 0.16, -2.2, 3.1)
      tray.oval(0x763919, x + 0.17, 4.29, 1, 1.74, 0.12, 1.63, 0, 8)
    } else {
      // The second cup has gone cold. A wrinkled skin clings to the tea.
      tray.oval(0x542717, x, 7.55, 1, 3.67, 0.14, 3.67)
      tray.loft(0xbb7942, [[7.7, 3.24, 3.15, 0.93, 0.81, x], [7.76, 3.14, 3.07, 0.93, 1, x]], 18,
        (v, a) => {
          v[0] += 0.22 * sin(5 * a)
          v[3] *= 0.89 + 0.16 * sin(4 * a)
        },
      )
      rim(0xc78541, x, 7.79, 1, 3.14, 0.14, 0.88, 1.54)
      tray.oval(0xffdeb1, x - 1.7, 7.82, 0.02, 0.75, 0.08, 0.28, 0, 6)
    }
    hoop(tray, ivory, x * 1.68, 5.62, 1, 1.95, 0.54, 1.74)
  }
  const towel = tableLinen(root, part, limbs[0])
  const back = new T.Vector3()
  const balance = balanceTray(limbs[0], tray)
  const pads = [null, new T.Vector3(), new T.Vector3()]
  const route = stations(
    root,
    0.316,
    [
      [320, 234, -0.49, 2.54],
      [586, 314, 2.14, 3.71],
      [454, 233, 2.48, 3.34],
      [350, 203, -2.6, 3.74],
    ],
    [0, 1, 2, 3, 0, 2, 1, 3, 2, 1, 0, 3, 2, 0, 1, 2],
  )
  return finish((t, g, r) => {
    const { foot, bob, shift, sweep, at, leadTurn, lag, visit } = route(t)
    const away = Math.max(at(1), at(3)),
      stop = at(0)
    const reset = windowed(at(2), 0.27, 1.23, 2.12, 3.14)
    const greet = r.hello * (1 - reset)
    const serve = windowed(away, 0.37, 1.21, 2.37, 3.21)
    // A glance at the cups precedes the bow. Look up while the
    // shoulders are still coming back, with the tray held level.
    const survey = windowed(away, .08, .56, .86, 1.33) * (1 - greet)
    const nod = (.28 * survey + .13 * windowed(away, 1.08, 1.36, 1.54, 1.82)
      - .17 * windowed(away, 1.99, 2.24, 2.36, 2.74)) * (1 - greet)
    const tuck = windowed(away, .06, 1.27, 2.47, 3.61)
    const bow = windowed(away, 1.29, 1.84, 1.97, 2.57) * (1 - greet) + 0.59 * greet
    const steady = windowed(away, -0.19, 0.71, 2.78, 3.51)
    const scan = windowed(stop, 0.31, 0.84, 1.51, 2.31)
    // Indicate the table with an open palm, then glance back at the tray.
    const direct = visit % 3 ? scan * (1 - greet) : 0
    const glance = windowed(stop, 1.54, 1.94, 2.07, 2.49)
    r.focus = 1 - 0.82 * reset - 0.57 * glance
    body.position.set(shift - 0.96 * serve, 51 + bob - 1.04 * bow, 2.7 * serve)
    body.rotation.set(0.055 + 0.295 * bow, 0.14 * serve, -0.038 * steady)
    head.rotation.set(
      -0.077 + 0.34 * bow - 0.09 * steady + nod + 0.38 * reset + 0.19 * glance,
      -0.204 * serve - .31 * survey + 0.53 * scan - 0.35 * reset - 0.41 * glance,
      -0.073 * steady,
    )
    // Keep the tea level. The wrist compensates for most of the stride.
    tray.position.set(
      -25 + 18 * serve + 0.38 * shift + 17 * reset,
      76 + 0.23 * bob - 13 * serve + 1.68 * sin(serve * PI),
      20 + 13 * serve + 1.54 * lag + 10 * reset + 3 * bow,
    )
    tray.rotation.set(-0.013 * sweep, -0.26 * leadTurn + 0.054 * lag, 0.007 * shift)
    reflect(root.rotation.y + tray.rotation.y)
    const depth = 3.64 + 1.45 * serve
    pose(
      -1,
      foot(-1),
      grip(tray, -0.8 - 2.5 * serve, -depth, -1.2 - 7.1 * serve),
      [-0.69 + 0.44 * serve, -1.58, -0.47 + 0.51 * serve],
    )
    balance()
    // As he lowers the tray, slide the wrist back. Keep the middle and
    // ring finger pads against the underside through the change of angle.
    const angle = 0.485 + 0.2 * serve
    limbs[0].hand.rotateZ(angle)
    for (const i of [1, 2]) {
      const y = (i === 1 ? -5.08 : -5.52) + 0.59 * serve
      const x = (depth - 0.45 + y * sin(angle)) / cos(angle)
      pads[i].set(x, y, (i - 1.5) * (1.6 + 0.16 * steady))
    }
    towel(sweep, lag, bow, leadTurn)
    let free = [
      17 + 0.63 * shift - 6 * bow,
      50 + 0.86 * bob + 11 * bow + 2 * sweep * sweep,
      6 - 11 * sweep + 8 * serve + 4 * bow,
    ]
    free = blend(free, [32, 70, 23], direct)
    free[1] += 4 * sin(PI * direct)
    free = blend(free, [7, 76, 17.6], greet * (1 - steady))
    free = blend(free, grip(tray, 15.8, 5, 1.8), reset)
    free[0] += 4 * sin(PI * reset)
    free[1] += 10 * sin(PI * reset)
    free[2] += 5 * sin(PI * greet) * (1 - steady)
    // Sweep the wrist round the hip before folding it behind the sash.
    if (tuck > 0) {
      back.set(2.2, 9.8, -14.1).applyQuaternion(body.quaternion).add(body.position)
      const arc = sin(PI * tuck)
      free[0] += (back.x - free[0]) * tuck + 11.3 * arc
      free[1] += (back.y - free[1]) * tuck - 5 * arc
      free[2] += (back.z - free[2]) * tuck - 6.3 * arc
    }
    pose(1, foot(1), free, [1 + .4 * tuck, -1, -.8 - .96 * tuck], -.31 * bow + .26 * tuck)
    r.face = {
      smile: 0.69 * serve + 0.31 * bow,
      brow: 0.32 * scan + 0.28 * greet,
      tilt: 0.24 * scan - 0.44 * glance,
      y: -0.68 * reset + 0.29 * bow - 0.53 * glance,
      x: -0.45 * scan - 0.32 * glance,
    }
    r.hands = [
      { curl: 0.035 + 0.36 * serve, spread: 0.65 + 0.29 * steady, targets: pads },
      {
        curl: 0.37 - 0.29 * bow - 0.15 * direct,
        spread: 0.19 * bow + 0.18 * serve + 0.6 * direct,
        pinch: 0.68 * reset,
        roll: 0.48 * serve - .34 * tuck + 0.84 * direct + 0.75 * greet,
        bend: 0.14 * greet,
      },
    ]
  })
}

// A rolled chignon pinned low behind Sara's ear. Each turn
// starts inside the roll and comes back under the preceding section.
function pinnedHair(head, hair, part) {
  head.fabric = [0.78, -0.64, 0.44]
  head.oval(hair, 3, 8, -8, 5.06, 5.38, 4.88, -0.3, 18)
  for (let j = 0; j < 7; j++) {
    const path = Array.from({ length: 6 }, (_, i) => {
      const t = i / 5
      const a = 2 * PI * j / 7 + (1.42 + 0.37 * sin(j * 2)) * t
      const arc = -0.51 + 2.25 * t
      const r = (4.64 + 0.94 * sin(j * 4)) * cos(arc)
      const x = r * cos(a), z = -4.45 * sin(arc)
      const width = 0.18 + (1 + 0.18 * cos(3 * j)) * sin(PI * t)
      return [3 + 0.89 * x - 0.46 * z, 8 + 1.08 * r * sin(a), -8 + 0.46 * x + 0.89 * z, width]
    })
    head.stroke(j % 2 ? hair : 0x332633, path, 2.15, undefined, 1, 11, 22)
    // Broken streaks of reflected light and a few stray hairs.
    const strand = (offset) => path.map(([x, y, z, w]) => {
      const r = (2.12 + offset) * w / Math.hypot(x - 3, y - 8, z + 8)
      return [x + r * (x - 3) + offset * w, y + r * (y - 8), z + r * (z + 8), w]
    })
    if (j % 3) head.stroke(j % 2 ? 0x573a32 : 0x503949, strand(0), 0.14, undefined, 1, 3)
    if (j % 2) head.stroke(hair, strand(0.68), 0.12, undefined, 1, 3)
  }
  head.fabric = null
  const bow = part(head, 'Tied silk ribbon', 6.22, 12.88, 6.36)
  bow.fabric = [0.29, 0.04, 0.72]
  // Double the ribbon back through the knot. Give the inside a dark
  // lining and roll each edge into the light as it comes forward.
  for (const s of sides) {
    const loop = s > 0 ? 4.74 : 3.92
    bow.grid(25, 11, (row, col) => {
      const t = row / 24, u = col / 5 - 1
      const bend = sin(PI * t)
      const across = 0.49 + 1.13 * bend
      const x = s * (loop * bend + 0.23 * u * sin(PI * 2 * t))
      const y = (1.02 + 0.32 * s) * bend + across * u + 0.27 * sin(2 * PI * t)
      const fold = (0.26 * cos(PI * u) - 0.13 * cos(2 * PI * u)) * bend
      const z = 0.41 + 0.68 * bend - 1.18 * sin(2 * PI * t) + fold + s * u * (t - 0.5)
      const shade = (0.47 + 0.61 * bend) * (0.87 + 0.17 * cos(PI * u))
      const silk = t < 0.44 ? 0x81222a : 0xdf4334
      return bow.vertex(Math.abs(u) === 1 ? 0xffad74 : silk, x, y, z, shade)
    }, false)
    // Two short ends finish in a diagonal cut under the loop.
    bow.grid(10, 7, (row, col) => {
      const u = col / 3 - 1, t = row / 9
      const x = s * t * (3.55 + 0.78 * s + 0.67 * u)
      const y = -(1.32 + 0.29 * s) * t + u * (0.48 + 0.45 * t)
      const z = 0.11 + t * (0.38 + 0.27 * sin(2 * PI * t) + 0.26 * u)
      return bow.vertex(col === 6 ? 0xf88555 : 0xb82e29, x, y, z, 0.69 + 0.31 * t)
    }, false)
    head.oval(gold, s * 6.82, 3.32, 0.76, 0.59, 0.59, 0.53, 0, 6)
    head.oval(ivory, s * 6.95, 3.52, 1.15, 0.18, 0.16, 0.13, 0, 6)
  }
  bow.loft(0xd34939, [
    [-1.26, 0.7, 0.61, 0.47, 0.5],
    [-0.89, 1.13, 1.02, 0.48],
    [0.21, 0.97, 1.31, 0.54, 1.14],
    [1.05, 1.06, 0.98, 0.41],
    [1.25, 0.59, 0.66, 0.39, 0.7],
  ], 14, (v) => { v[0] -= 0.16 * v[1] })
  const wisp = part(head, 'Loose temple curl', 7.58, 9.84, 2.64)
  wisp.stroke(hair, [
    [-0.67, 0.3, 0], [-0.02, -1.23, 0.53], [0.6, -3.36, 0.82, 0.69],
    [-0.23, -5.28, 1.26, 0.45], [0.25, -7.12, 1.53, 0.24], [1.19, -7.74, 1, 0.03],
  ], 0.7, [1, 0, 0], 0.53, 5)
  return { curl: wisp, bow }
}

// The apron sits over a gathered cotton blouse. Let out most of the
// cloth on the outer arm so the pleats clear the straps as she pours.
function blouse(arm, side, shirt) {
  const pattern = [
    // height, half width, depth, inward offset, fullness, tone
    [-13.22, 3.94, 4.03, 0, 0, .54], [-13.34, 4.57, 4.98, 0, 0, .74],
    [-13.05, 4.73, 5.12, 0, 0, 1], [-12.63, 4.76, 5.16, 0, 0, 1.12],
    [-11.5, 4.79, 5.22, 0, .04, .93], [-11.21, 4.78, 5.19, 0, 0, .67],
    [-10.74, 5.09, 5.48, 0, .48, .84], [-9.63, 5.39, 5.76, 0, .83, .92],
    [-7.31, 5.53, 6.04, 0, .97, 1], [-4.12, 5.68, 6.09, 0, .88, .97],
    [-1.04, 5.94, 6.18, .37, .91, 1], [1.82, 5.72, 6.03, 1.21, 1, 1.04],
    [3.94, 4.69, 5.17, 2.03, .86, 1], [4.86, 3.34, 3.93, 2.46, .63, .88],
    [4.77, 1.98, 2.57, 2.52, .18, .74], [4.14, .76, 1.11, 2.53, 0, .7],
  ]
  arm.fabric = [.78, 0, .86]
  arm.grid(pattern.length, 48, (i, j, a) => {
    const [y, w, depth, inset, fullness, tone] = pattern[i]
    const out = side * sin(a)
    const fold = cos(9 * a + side * (.22 * y + .64 * sin(3 * a) + .53 * cos(.47 * y))) + .28 * sin(13 * a + side)
    const puff = fullness * (.59 + .41 * out)
    const rise = puff * (.77 + .61 * fold)
    const cloth = i === 2 ? 0x964b31 : i === 3 ? 0xffe1a3 : shirt
    return arm.vertex(cloth, (w + rise) * sin(a) - side * inset,
      y + puff * (.34 * fold + .44 * out), (depth + .89 * rise) * cos(a),
      tone * (1 + .33 * fold * fullness))
  }, true, true)
  arm.fabric = null
}

export function sora(scene, p, scale) {
  const hair = 0x251d24,
    shirt = 0xf1cb87
  const { root, body, head, part, fixture, limbs, pose, finish } = figure(scene, p, scale, {
    yaw: 0.48,
    shirt,
    hair,
    skin: 0xe9aa85,
    pants: ink,
    shoe: ink,
    trim: 0x8b3325,
    build: 0.97,
  })
  jacket(body, shirt)
  saraApron(body)
  for (const { upper, s } of limbs) blouse(upper, s, shirt)
  hairline(head, hair, 6, -1)
  // Cover the temple beneath the swept fringe as she leans over the jug.
  head.fabric = [0.78, -0.64, 0.44]
  head.oval(hair, 0.3, 10.65, -0.12, 7.02, 4.72, 7.24, 0, 22)
  head.fabric = null
  for (let j = 0; j < 6; j++) {
    const lock = Array.from({ length: 6 }, (_, i) => {
      const t = i / 5
      const a = 0.51 + j * 0.13 + t * 0.28
      const arc = 1.39 - t * 1.12
      return [0.3 + 7.05 * sin(a) * cos(arc), 10.65 + 4.75 * sin(arc),
        -0.12 + 7.29 * cos(a) * cos(arc), 0.2 + 0.7 * sin(PI * t)]
    })
    head.stroke(j % 2 ? 0x412831 : hair, lock, 0.29, [0, 1, 0.25], 0.53)
  }
  head.loft(0xbc3e35, [[9.82, 8.27, 8.39], [10.38, 8.51, 8.61],
    [11.72, 8.22, 8.41], [12.29, 7.91, 8.04]], 32, (v, a) => {
    v[1] += 0.68 * sin(a) + 0.46 * cos(2 * a)
    v[3] *= 0.83 + 0.13 * sin(a * 6)
  })
  const { curl, bow } = pinnedHair(head, hair, part)
  spectacles(head, ink)
  const jug = part(root, 'Enamel milk jug')
  // A bellied enamel jug. The rim is drawn out into a pouring lip on the
  // side she tips it toward and turned in over the milk inside.
  const lipped = (v, a, r) => {
    const pull = Math.max(0, -sin(a)) ** 8 * [0, 0, 0, 0, 0.25, 0.7, 1, 0.9, 0.4][r]
    v[0] -= 2.5 * pull
    v[1] += 0.5 * pull
  }
  jug.fabric = [0.28, 0.08, 0.18]
  jug.loft(
    0xa33223,
    [
      [-6, 4.2, 4.2, 0, 0.75],
      [-5.5, 4.9, 4.9, 0, 0.9],
      [-2.2, 5.6, 5.6],
      [1.6, 5.3, 5.3],
      [4.6, 4.3, 4.3],
      [6, 4.2, 4.2],
      [6.9, 4.6, 4.6],
      [6.8, 4.1, 4.1, 0, 0.6],
      [4.4, 3.8, 3.8, 0, 0.36],
    ],
    28,
    lipped,
  )
  jug.stroke(
    ivory,
    Array.from({ length: 29 }, (_, i) => {
      const v = [4.6 * sin((i * PI) / 14), 6.9, 4.6 * cos((i * PI) / 14)]
      lipped(v, (i * PI) / 14, 6)
      return v
    }),
    0.34,
  )
  jug.oval(ivory, 0, 4.6, 0, 3.75, 0.25, 3.75)
  jug.stroke(
    ink,
    [
      [4.3, 5.1, 0, 1.2],
      [7.4, 5.2, 0],
      [9, 2.4, 0],
      [8.2, -1.6, 0],
      [5.3, -3.3, 0, 1.1],
    ],
    0.8,
    [0, 0, 1],
    0.8,
    8,
  )
  transfer(jug, ivory, 0.39, -0.14, 1.35, y =>
    y < 1.6 ? 5.3 + (1.6 - y) * 0.3 / 3.8 : 5.3 - (y - 1.6) / 3)
  stripe(jug, gold, -5.12, 5.07, 5.07, 0.37)
  // The foot faces the room when Sara tips the jug. A rolled brass
  // edge frames a flower stamped into the recessed underside.
  const brass = 0xd59852
  jug.fabric = [0.34, 0.32, 0.12]
  jug.loft(0x60222a, [
    [-6.12, 3.25, 3.25], [-6.56, 3.68, 3.68], [-6.54, 4.15, 4.15],
    [-6.02, 4.5, 4.5], [-5.44, 4.75, 4.75],
  ], 28)
  // A narrow bead on the foot and a scalloped shoulder above the swan.
  const bead = [[-6.54, 4.16], [-6.37, 4.41], [-6.18, 4.43]]
  jug.grid(bead.length, 28, (row, i, a) => {
    const [y, r] = bead[row]
    return jug.vertex(brass, r * sin(a), y, r * cos(a))
  })
  jug.grid(3, 64, (row, i, a) => {
    const y = 3.98 + 0.37 * cos(8 * a) + (row - 1) * 0.19
    const r = 5.3 - (y - 1.6) / 3 + (row === 1 ? 0.17 : 0.04)
    return jug.vertex(brass, r * sin(a), y, r * cos(a), 0.68 + row * 0.27)
  })
  jug.grid(2, 28, (row, i, a) => {
    const r = 2.87 + row * 0.24
    return jug.vertex(gold, r * sin(a), -6.16, r * cos(a))
  })
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4
    jug.stroke(brass, [0.56, 1.73, 2.56].map((r, j) =>
      [r * sin(a), -6.18, r * cos(a), j === 1 ? 1 : 0.14]), 0.47, [0, 1, 0], 0.45, 5, 3)
  }
  jug.oval(gold, 0, -6.21, 0, 0.49, 0.18, 0.49, 0, 8)
  jug.oval(brass, 4.7, 5.1, 0, 1.1, 1.03, 1.15, 0, 8)
  // A stoneware mug with a turned foot, a banded waist and a rolled rim,
  // filled to just under the brim with a swirl of foam.
  const mug = part(root, 'Cocoa mug', -6, 47, 23)
  mug.fabric = [0.34, 0, 0.13]
  mug.loft(
    ivory,
    [
      [-4.7, 3.9, 3.9, 0, 0.78],
      [-4.2, 4.5, 4.5, 0, 0.9],
      [-1, 4.85, 4.85],
      [4.2, 4.95, 4.95],
      [4.9, 5.12, 5.12],
      [4.85, 4.6, 4.6, 0, 0.75],
      [4.1, 4.45, 4.45, 0, 0.55],
    ],
    28,
  )
  stripe(mug, 0xbc3e35, -2.6, 4.82, 4.82, 0.55)
  stripe(mug, 0xbc3e35, -1.5, 4.92, 4.92, 0.28)
  mug.oval(0x532813, 0, 4.2, 0, 4.45, 0.25, 4.45)
  transfer(mug, 0x912f24, 0.39, 1.27, 1, y => 4.85 + (y + 1) * 0.1 / 5.2)
  // Leave the rim open around the drink.
  mug.grid(2, 28, (j, i, a) => mug.vertex(gold, 5.12 * sin(a), 4.28 + j * 0.31, 5.12 * cos(a)))
  const foam = part(mug, 'Milk foam', 0, 4.46, 0)
  crema(foam)
  const steam = cocoaSteam(mug)
  mug.stroke(
    ivory,
    [
      [-4.5, 3, 0, 1.2],
      [-7.3, 3, 0],
      [-8.1, 0, 0],
      [-7, -2.7, 0],
      [-4.4, -3, 0, 1.1],
    ],
    0.78,
    [0, 0, 1],
    0.8,
    8,
  )
  const milk = part(root, 'Milk stream')
  milk.fabric = [0.23, 0, 0.12]
  // The column narrows as it accelerates, then flares into a small foot.
  milk.loft(ivory, [
    [-1, 0.68, 0.68], [-0.94, 0.36, 0.36, 0, 0.83, -0.03],
    [-0.61, 0.39, 0.39, 0, 1, -0.15], [-0.28, 0.48, 0.48, 0, 1, -0.23],
    [-0.09, 0.56, 0.56, 0, 1, -0.18], [0, 0.71, 0.71],
  ], 9)
  const eddy = part(mug, 'Milk eddy')
  eddy.fabric = milk.fabric
  eddy.loft(0xeab988, [
    [-0.07, 1.56, 1.56], [0.18, 1.21, 1.21], [0.29, 0.91, 0.91], [0, 0.61, 0.61],
  ], 16, (v, a) => {
    v[1] *= 1 + 0.63 * sin(5 * a)
  })
  for (let i = 0; i < 5; i++) {
    const a = 1.27 * i
    eddy.oval(ivory, 1.56 * sin(a), 0.16, 1.56 * cos(a), 0.19, 0.16, 0.19, 0, 5)
  }
  const stop = 4.15
  const pitch = (u) => 1.53 * windowed(u, 1.37, 2.34, 4.12, 4.82)
  const spout = new T.Vector3(-7.1, 7.4, 0)
  // At release the jug is still at full height. Keep the falling tail
  // and the eddy independent of her wrist as she brings the jug back.
  const lastDrop = spout.clone().applyAxisAngle(new T.Vector3(0, 0, 1), pitch(stop))
  lastDrop.add(new T.Vector3(3, 69, 23))
  const lip = new T.Vector3()
  // Keep the whole trip on the straight stretch between the two counters.
  // Serve just beyond the cutlery, pour before the pastry tray, and turn
  // toward the back worktop for milk instead of entering the wall recess.
  const marks = [
    [441, 318, -0.54, 5.68],
    [410, 306, 0.06, 3.65],
    [483, 334, 2.94, 3.52],
  ]
  const route = stations(root, 0.35, marks, [0, 1, 2, 0, 1, 0, 1, 2, 0, 1, 2, 0, 1, 0, 1, 2])
  const dispenser = part(fixture(marks[2], 'Milk station'), 'Copper urn', 16, 64, 41)
  choux(fixture, part)
  const needle = copperUrn(dispenser, part)
  const refill = part(dispenser, 'Milk tap')
  stripe(refill, ivory, -1, 0.52, 0.52, 1)
  return finish((t, g, r) => {
    const { foot, at, bob, shift, sweep, travel, leadTurn, visit, station, away } = route(t)
    const fill = windowed(at(2), 0.12, 0.93, 2.45, 3.4)
    const u = at(0),
      pour = windowed(u, 0.8, 2.29, 4.3, 5.42),
      offer = windowed(at(1), 0.09, 0.91, 2.34, 3.52)
    const follow = windowed(u, 0.45, 1.61, 4.48, 5.63)
    // Check the foam before extending the cup. Keep it level in her hand.
    const check = visit % 3 ? windowed(at(1), 0.07, 0.56, 0.81, 1.38) : 0
    const nod = windowed(at(1), 1.45, 1.72, 1.79, 2.14)
    // Keep her knees under her apron during the turn in the narrow aisle.
    body.position.set(shift - 1.38 * follow, 51 + bob + 1.53 * (1 - travel), 0)
    body.rotation.set(
      0.11 + 0.094 * offer + 0.086 * follow + 0.08 * fill,
      -0.172 * follow + 0.087 * offer,
      0.046 * follow,
    )
    head.rotation.set(
      0.08 + 0.5 * follow - 0.16 * offer + 0.21 * fill + 0.47 * check + 0.18 * nod,
      g * offer + 0.091 * sin(t) - 0.13 * follow + 0.39 * fill,
      0,
    )
    // Fall forward over the jug, trailing her turn back to the urn.
    curl.rotation.x = -0.44 * head.rotation.x + 0.21 * leadTurn - 0.094 * sweep
    // A dip toward the milk draws the loops forward. They swing
    // back over her temple on the way to the urn.
    bow.rotation.set(-0.2 * follow + 0.09 * nod, 0.77 + 0.15 * leadTurn, 0.28 - 0.14 * sweep - 0.15 * follow, 'YXZ')
    mug.position.set(
      -9 + 3 * follow + 6 * offer,
      57 - 10 * follow + 9 * offer + 4 * check + 0.42 * bob * (1 - follow) + 4 * r.hello * (1 - follow),
      18 + 5 * follow + 12 * offer + 3 * sweep - 4 * check,
    )
    jug.position.set(
      14 - 11 * pour + 2 * fill,
      55 + 14 * pour + 4.36 * sin(PI * pour) + travel * 4 + fill * 1.4,
      14 + 9 * pour - 2 * sweep + 14 * fill,
    )
    // A small wrist movement fans out the milk while she pours.
    jug.position.x += windowed(u, 2.04, 2.41, 3.82, 4.13) * (-0.43 + 0.65 * sin(u * 11.4))
    jug.rotation.y = -0.13 * leadTurn
    jug.rotation.z = pitch(u)
    if (u > stop) lip.copy(lastDrop)
    else lip.copy(spout).applyQuaternion(jug.quaternion).add(jug.position)
    milk.position.copy(lip)
    // Follow the falling thread in cup space. The foam only breaks the
    // surface once the leading edge has crossed the gap.
    const reach = 0.94
    thread(milk, u, 2.09, stop, 0.18, lip.y - mug.position.y - 4.39, reach)
    const splash = windowed(u, 2.27, 2.42, 4.31, 4.58)
    eddy.visible = splash > 0
    if (eddy.visible) {
      eddy.position.set(lip.x - reach - mug.position.x, 4.51, lip.z - mug.position.z)
      eddy.rotation.y = -4.9 * u
      eddy.scale.setScalar(splash * (0.93 + 0.12 * sin(u * 21)))
    }
    // Pressure eases off as the valve opens and recovers after shutoff.
    needle.rotation.z = -0.66 + 0.13 * sin(2.3 * t) + 1.6 * windowed(at(2), 0.93, 1.61, 2.36, 3.49)
    refill.position.set(0, 2, -13)
    thread(refill, at(2), 0.93, 2.36, 0.13, 5.1)
    // The foam subsides on the way back to the pouring mark.
    const spread = station === 0 && away < 0.9 ? 1 - T.MathUtils.smoothstep(away, -0.75, 0.9)
      : u < 0 ? 1 : T.MathUtils.smoothstep(u, 2.27, 3.95)
    const froth = 0.05 + 0.95 * spread
    foam.scale.set(froth, 1, froth)
    foam.position.x = 0.35 * (1 - spread)
    foam.rotation.y = 1.58 * (1 - spread) - 0.08
    steam(t, sweep, travel)
    r.focus = 1 - 0.87 * pour - 0.83 * check - 0.76 * fill
    pose(1, foot(1), grip(jug, 9.58, 0.73, 0), [1, -1, -0.41], -0.68 * pour)
    pose(-1, foot(-1), grip(mug, -9.38, 0.12, 0))

    r.face = {
      effort: 0.69 * pour,
      brow: 0.5 * fill,
      y: -0.96 * follow - 0.72 * fill,
      x: -0.47 * pour,
      smile: 0.32 * (follow - pour) + 0.46 * offer,
    }
    r.hands = [
      { curl: 0.65 + 0.18 * pour, roll: 0.12 * follow },
      { curl: 0.73 + 0.18 * pour, bend: 0.12 * pour, spread: 0.17 * fill },
    ]
  })
}
