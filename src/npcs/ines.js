import { Color, Matrix4, Vector3 } from 'three'
import { capVisor, cos, gold, ink, PI, sides, sin, stripe } from './workshop.js'

// Pin the hair low at the nape and let the ends at the temples trail
// the turn towards the lamp. The roots stay inside the leather band.
function pinnedHair(head, hair) {
  head.oval(hair, 0, 4, -7, 4.62, 4.57, 4.48, 0, 10)
  head.userData.tendrils = []
  for (const s of sides) {
    const start = head.vertices.length / 3
    const loose = (path, radius, color) => head.stroke(
      color, path.map(([x, y, z, w]) => [s * x, y, z, w]), radius, [s * 0.65, 0, 0.78], 0.74,
    )
    loose([
      [3.19, 10, 6.2], [5.53, 8.31, 5.23], [6.31, 6.04, 3.65],
      [6.1, 4.33 + 0.5 * s, 4.33, 0.58], [6.48, 2.03 + s * 0.83, 3.84, 0.03],
    ], 0.42, hair)
    loose([
      [5.75, 9.7, 3], [6.36, 7.44, 3.55], [6.66, 5.75, 2.38, 0.7],
      [6.88, 4.51 - 0.47 * s, 2.67, 0.04],
    ], 0.27, 0x513329)
    head.userData.tendrils.push([start, head.vertices.length / 3])
    for (let j = 0; j < 3; j++) {
      const x = s * (2.21 + 1.14 * sin(0.84 * j))
      head.oval(j === 1 ? 0x422924 : hair, x, 1.51 + 0.7 * j, -7.32 + j, 2.38, 3.29, 3.05, s * (0.43 - 0.32 * j), 8)
    }
    head.stroke(0x55382a, [
      [s * 4.68, 8, -4.9], [s * 5.42, 5.77, -4.56], [s * 5.21, 2.53, -6.21],
      [s * 3.1, 0.48, -8.17], [s * 1.3, -0.14, -8.9, 0.1],
    ], 0.58, [s, 0, -0.4], 0.67)
  }
}

// Sparse pools on the oilskin. A dark foot, a ridge of reflected sky
// and a narrow catchlight all move with the same piece of cloth.
function rainBead(part, x, y, z, r, slope = 0) {
  part.fabric = [0.2, 0.08, 0.03]
  part.loft(0x89d0db, [
    [-0.24, 1.58, 1.83, 0, 0.12],
    [0.07, 1.04, 1.34, 0, 0.15],
    [0.39, 0.65, 0.8, 0, 0.56],
    [0.58, 0.3, 0.37, 0, 1.48],
  ], 6, (v, a) => {
    v[1] = y + r * (v[1] + slope * v[0])
    v[0] = x + r * v[0]
    v[2] = z + r * v[2] * (1 + 0.32 * sin(2 * z))
    v[3] *= (0.87 + 0.24 * sin(1.9 * x + z)) * (1 + 0.71 * cos(a - 0.48))
  })
  part.fabric = null
}

export function ferryCap(head, cloth, hair) {
  pinnedHair(head, hair)
  const start = head.vertices.length / 3
  // Pitch the crown up above the winged wheel. The dip in the cloth
  // falls away towards the centre so the top closes without a crease.
  const tilt = [0, 0, 0.58, 1.55, 1.66, 1.7, 1.14, 0.25]
  const rise = (a, row) => tilt[row] * cos(a) +
    Math.min(1, tilt[row]) * (0.21 * sin(3 * a + 0.54) - 0.43 * sin(a))
  head.fabric = [0.27, 0.08, 0.4]
  head.loft(cloth, [
    [9.35, 7.4, 8.1], [10.8, 7.73, 8.27], [13.74, 8.08, 8.66],
    [15.32, 9.3, 10.17, 0.58], [15.92, 9.33, 10.31, 0.66],
    [16.39, 8.92, 9.83, 0.61], [16.64, 6.11, 6.75, 0.49], [16.54, 1.41, 1.53, 0.41],
  ], 32, (v, a, row) => { v[1] += rise(a, row) })
  head.fabric = null
  const piping = Array.from({ length: 25 }, (_, i) => {
    const a = i * PI / 12
    return [9.33 * sin(a), 15.92 + rise(a, 4), 10.31 * cos(a) + 0.66]
  })
  head.stroke(0x9c7343, piping, 0.16, undefined, 1, 5)
  capVisor(head, ink, 8.31, 10.85)
  stripe(head, 0xc18e46, 10.05, 8.08, 8.68, 0.89)
  for (const s of sides) head.oval(gold, s * 7.72, 10.33, 1.91, 0.54, 0.76, 0.73, 0, 8)
  head.oval(gold, 0, 12.8, 8.54, 1.69, 1.69, 0.61)
  // On the raised edge, follow the tilt and the dip of the crown.
  for (const [i, r, f] of [
    [-11, .36, .82], [-9, .20, .57], [-8, .63, .35], [-7, .26, .52],
    [-5, .28, .88], [-4, .55, .48], [-3, .19, .56], [-3, .31, .93], [-4, .18, .09], [-9, .26, .92],
    [1, .17, .6], [5, .52, .35], [6, .21, .66], [5, .23, .79], [12, .48, .36], [14, .25, .5],
  ]) {
    const a = i * PI / 16
    const y = 16.39 + rise(a, 5) + f * (0.25 + rise(a, 6) - rise(a, 5))
    rainBead(head, (8.92 - 2.81 * f) * sin(a), y, (9.83 - 3.08 * f) * cos(a) + .61 - .12 * f, r)
  }
  head.userData.headband = [start, head.vertices.length / 3]
}

export function rainCollar(body) {
  // Buttoned rain tabs curve over the shoulder seam and turn down
  // at the sleeve head. Keep them on the moving coat with the collar.
  for (const s of sides) {
    const rows = [[7.64, 33.35, 1.1], [8.28, 33.65, 2.46], [10.2, 33.31, 2.75],
      [12.8, 32.68, 2.86], [14.4, 31.43, 2.8], [15.53, 30.14, 2.62], [15.77, 28.45, 2.52]]
    const edge = ([x, y, w], u) => [s * x, y - .51 * u * u, .76 + w * u]
    for (const [i, u, r, slope] of [[2, .56, .2, -.18], [3, -.48, .56, -.45],
      [3, -.06, .21, -.45], [4, .57, .5, -.85], [4, -.14, .17, -.85]]) {
      const [x, y, z] = edge(rows[i], u * s)
      rainBead(body, x, y, z, r, slope * s)
    }
    const rim = (u) => rows.map(row => edge(row, u))
    // Pad the cap of the sleeve beneath the tab during the lift.
    body.loft(0x213f4a, [
      [26.5, 3.39, 3.94, .54, .76, s * 12.02],
      [29.2, 3.86, 4.21, .54, .94, s * 11.89],
      [30.54, 3.61, 3.65, .54, 1, s * 11.01],
      [32.12, 2.59, 2.65, .45, 1, s * 10.13],
    ], 16)
    const panels = rows.map(row => [-1, -.62, 0, .62, 1].map(u => edge(row, u)))
    const lining = ([x, y, z]) => [x * .92, y - 1.69, z * .88]
    body.panel(0x17444c, panels)
    body.panel(ink, panels.map(row => row.map(lining)))
    for (const end of [panels[0], panels.at(-1)]) body.panel(ink, [end, end.map(lining)])
    for (const side of sides) {
      const seam = rim(side)
      body.panel(0x102c35, [seam, seam.map(lining)])
      body.stroke(0x0d202a, seam, .22, undefined, 1, 5, 9)
      body.stroke(0x66807c, rim(.83 * side), .11, undefined, 1, 4, 9)
    }
    body.stroke(ink, [rim(-1)[0], rim(0)[0], rim(1)[0]], .23)
    body.oval(ink, s * 9.57, 33.56, 1, 1.28, .34, 1.28, 0, 8)
    body.oval(gold, s * 9.57, 33.9, 1, 1.1, .4, 1.1, 0, 9)
  }
  // Cut away the front of the standing collar for the shirt and tie.
  const rim = (y, w, d, turn) => Array.from({ length: 25 }, (_, i) => {
    const a = turn + (2 * PI - 2 * turn) * i / 24
    return [w * sin(a), y - 0.75 * cos(a), d * cos(a) + 0.46]
  })
  const top = rim(36.36, 6.52, 6.27, 0.68)
  body.panel(0x173741, [rim(31.27, 8.79, 7.04, 0.57), rim(34.3, 7.74, 6.98, 0.72), top])
  body.stroke(0x3f5e60, top, 0.14, undefined, 1, 5)
  body.loft(0xe7d6b5, [[33.12, 5.72, 5.92, 1], [35.74, 5.47, 5.5, 0.77]])
  const bib = [[33.4, 4.82], [31, 5.18], [29, 5.01], [26, 4.38], [23, 3.68], [20, 2.95], [16, 1.67], [13, 0.4]]
  body.panel(0xe3d1a9, bib.map(([y, w]) =>
    [-1, -0.5, 0, 0.5, 1].map(u => [u * w, y, body.chest(u * w, y) + 0.31]),
  ))
  // Keep the knot between the two folded points. The blade lies flat
  // against the bib and disappears under the overlapping lapels.
  const tie = 0x872e21
  const blade = [[30.6, 1.31], [28, 1.49], [24, 1.79], [21, 2], [18, 2.18], [14, 2.35], [12, 0.14]]
  body.panel(tie, blade.map(([y, w]) =>
    [-1, -0.6, -0.18, 0.34, 0.74, 1].map(u => {
      const x = u * w
      const fold = cos(5.1 * u + 0.19 * y)
      return [x, y, body.chest(x, y) + 1.17 - 0.31 * u * u + 0.18 * fold, 0.92 + 0.34 * fold]
    }),
  ))
  body.loft(tie, [
    [29.43, 0.88, 0.48, body.chest(0, 29.43) + 0.87, 0.71],
    [30.17, 1.32, 0.83, body.chest(0, 30.17) + 1.02],
    [31.69, 1.93, 0.98, body.chest(0, 31.69) + 1.27],
    [33.07, 1.45, 0.63, body.chest(0, 33.07) + 1.16, 0.76],
  ], 10)
  const facing = [
    [33.75, 3.95, 5.87], [31.79, 4.52, 8.52], [29.4, 4.95, 10.63], [28.15, 4.53, 7.46],
    [27.67, 4.39, 7.31], [26.95, 4.08, 10.4], [23, 3.11, 7.63],
    [19, 2.06, 5.33], [16, 1.03, 3.7], [12.8, 0, 1.16],
  ]
  for (const s of sides) {
    const at = (x, y, h) => [s * x, y, body.chest(s * x, y) + h]
    body.panel(0xe3d1a9, [
      [[s * 0.18, 35.23, 7.44], [s * 3.15, 35.57, 6.05], [s * 5.08, 35.88, 3.72]],
      [at(0.65, 32.33, 1.48), at(3.55, 32.64, 1.01), at(5.26, 33.19, 0.46)],
      [at(1.44, 30.2, 1.53), at(3.81, 30, 1.51), at(5.06, 30.8, 1.12)],
      [at(3.87, 27.6, 1.32), at(4.04, 27.17, 1.21), at(4.28, 27.71, 1.02)],
    ])
    // The weather side of each lapel rolls over the shirt. Leave the
    // two peaks clear of the top buttons.
    const roll = (y, start, end, u) => {
      const x = start + u * (end - start)
      const lift = 1.31 + 0.71 * sin(PI * u) - 0.51 * u
      return [s * x, y, body.chest(s * x, y) + lift, 1.16 - 0.53 * u]
    }
    body.panel(0x25525b, facing.map(row => [0, 0.21, 0.55, 0.83, 1].map(u => roll(...row, u))))
    body.stroke(0x58747a, facing.map(row => roll(...row, 0.06)), 0.19, undefined, 1, 5)
    body.stroke(0x172c34, facing.map(row => roll(...row, 1)), 0.18, undefined, 1, 5)
    body.stroke(0xae9163, [[s * 0.18, 35.23, 7.44], at(0.65, 32.33, 1.58), at(1.44, 30.2, 1.6)], 0.095)
    body.stroke(0xa18252, [at(1.44, 30.2, 1.57), at(4.02, 27.18, 1.28), at(5.06, 30.8, 1.13)], 0.094)
  }
}

// Both grips are centred on the padded part of the handle. In this
// frame +Z runs along the grip, towards the index finger. The palm
// turns about that axis when the signal swings above the elbow.
export function carryingHand(hand, skin, side, forearm) {
  const lamp = side > 0
  const radius = lamp ? 0.82 : 1.02
  const starts = (hand.userData.digits = [])
  const tips = (hand.userData.tips = [])
  const crease = new Color(skin).multiplyScalar(0.54)
  const nail = new Color(skin).lerp(new Color(0xffdac4), 0.38)
  hand.loft(skin, [
    [radius, 0.68, 1.96],
    [radius + 0.27, 1.53, 2.48],
    [1.94, 1.89, 2.64],
    [2.57, 1.8, 2.51],
    [3.34, 1.47, 2.11],
    [4.27, 1.28, 1.78],
  ], 18)
  for (let i = 0; i < 4; i++) {
    starts.push(hand.vertices.length / 3)
    const z = [-1.88, -0.69, 0.64, 1.98][i]
    const size = [0.565, 0.648, 0.689, 0.655][i]
    const arc = radius + size
    const finger = []
    const end = [2.28, 2.63, 2.8, 2.64][i]
    for (let j = 0; j <= 9; j++) {
      const a = -1.14 + j * (end + 1.14) / 9
      const r = arc + (j < 3 ? 0.52 * (1 - j / 3) : 0) + (j === 3 ? 0.064 : 0)
      const fan = z * (1 + 0.051 * sin(a)) - 0.1 * sin(a)
      finger.push([side * r * cos(a), -r * sin(a), fan, j === 9 ? 0.36 : j === 8 ? 0.87 : 1])
    }
    // A narrow crescent at the nail and a crease between the joints.
    const a = end - 0.38
    hand.oval(nail, side * (arc + size * 0.86) * cos(a), -(arc + size * 0.86) * sin(a), z, 0.11, 0.38, 0.33, -side * a, 8)
    hand.oval(crease, side * (arc + size * 0.95), -0.28, z, 0.048, 0.057, 0.39, 0, 7)
    hand.stroke(skin, finger, size, [0, 0, 1], 0.94, 9)
    tips.push(hand.vertices.length / 3 - 9)
  }
  starts.push(hand.vertices.length / 3)
  hand.stroke(skin, [
    [-side * 0.65, 2.54, 0.83, 1.17],
    [-side * 1.36, 1.73, 1.65, 1.15],
    [-side * 1.86, 0.67, 2.16],
    [-side * 1.87, -0.43, 2.04, 0.87],
    [-side * 1.41, -1.21, 1.64, 0.71],
    [-side * 1.16, -1.48, 1.32, 0.27],
  ], 0.86)
  hand.oval(nail, -side * 2.24, -0.9, 1.94, 0.14, 0.47, 0.36, -side * 0.53, 9)

  const along = new Vector3(), up = new Vector3(), across = new Vector3()
  const basis = new Matrix4()
  let rest, normals
  return (phase, { handle, load }) => {
    along.set(lamp ? 1 : 0, 0, lamp ? 0 : 1).applyQuaternion(handle.quaternion)
    across.subVectors(forearm.position, hand.position).cross(along).normalize()
    up.crossVectors(along, across)
    hand.quaternion.setFromRotationMatrix(basis.makeBasis(across, up, along))
    // Let the pads tighten around the leather. The centreline and the
    // wrist don't move, even on the quick return of the second signal.
    const { position, normal } = hand.geometry.attributes
    rest ??= position.array.slice()
    normals ??= normal.array.slice()
    for (let i = 0; i < 4; i++) {
      const angle = side * (0.076 * (1 - load) + 0.022 * sin(phase - 0.6 * i) + 0.048 * (1.5 - i))
      const c = cos(angle), s = sin(angle)
      for (let j = starts[i]; j < starts[i + 1]; j++) {
        const k = 3 * j
        position.setXY(j, c * rest[k] - s * rest[k + 1], s * rest[k] + c * rest[k + 1])
        normal.setXY(j, c * normals[k] - s * normals[k + 1], s * normals[k] + c * normals[k + 1])
      }
    }
    position.needsUpdate = normal.needsUpdate = true
  }
}

// A damp flag wound around an ash staff. The case arm holds the
// narrow centre, leaving the hem free behind the rear tie.
export function signalFlag(roll) {
  const green = 0x238453, moss = 0x124a36
  roll.loft(0x8c4320, [
    [-31, 0.4, 0.4], [-30.6, 1.06, 1.06], [23.8, 1.06, 1.06],
  ], 10)
  roll.loft(gold, [[22.1, 1.31, 1.31], [24, 1.34, 1.34], [24.6, 0.38, 0.38]], 10)
  const cloth = [
    [-27.8, 1.51, 0.44], [-27.4, 3.28, 1.23], [-25, 3.39, 1.1],
    [-22, 3.21, 0.96], [-20.1, 2.74, 0.48], [-18, 3.01, 1.21],
    [-15, 2.83, 1], [-6, 2.16, 0.86], [1, 2, 0.75],
    [7, 2.33, 0.94], [10, 2.92, 1.24], [11.8, 2.51, 0.58],
    [13, 2.81, 1.12], [16.7, 2.94, 1], [17.7, 2.84, 0.53],
    [18.3, 3.03, 1.41], [18.7, 1.3, 0.47],
  ]
  // Stitch the light selvage into the surface itself. The turned
  // edge spirals away from the hand as the cloth is rolled up.
  const lip = [0, 0.095, 0.19]
  roll.grid(cloth.length, 26, (row, i) => {
    const [y, w, shade] = cloth[row]
    const a = (lip[i] ?? (i - 2) * PI / 12) + y * 0.049 - 1.06
    const pleat = cos(5 * a + y * 0.11)
    const radius = w * (1 + 0.065 * pleat) + (i === 1 ? 0.18 : 0)
    const edge = i === 1 ? 0xa7cc8c : i === 0 ? moss : green
    const value = shade * (0.98 + 0.3 * pleat + 0.13 * sin(9 * a - y * 0.12))
    return roll.vertex(edge, radius * sin(a), y + 0.23 * sin(3 * a), 1.08 * radius * cos(a), value)
  }, true, true)
  for (const [y, w, slope] of [[-20.2, 3.19, 0.52], [11.7, 2.97, -0.32]]) {
    // A faded stripe and a brass keeper on the outside of each tie.
    roll.grid(6, 18, (j, i, a) => {
      const r = w + [0, 0.11, 0.09, 0.05, 0.11, 0][j]
      const h = y + slope * sin(a) + [-1.17, -0.95, -0.57, 0.38, 0.89, 1.07][j]
      return roll.vertex(j === 2 ? 0xd4bf82 : j === 3 ? 0x90754d : moss, r * sin(a), h, 1.08 * r * cos(a))
    })
    const h = y - slope
    roll.stroke(gold, [
      [-w + 0.29, h + 0.22, -1.87], [-w - 0.19, h, 0], [-w + 0.29, h - 0.22, 1.87],
    ], 0.22)
    roll.oval(0x845832, -w - 0.23, h, -0.65, 0.29, 0.72, 0.58, 0, 6)
    roll.oval(gold, -w - 0.44, h, -0.65, 0.21, 0.38, 0.34, 0, 6)
  }

  // The last corner turns out from the roll, with a doubled hem and
  // a narrow shadow down the inside of the fold.
  const start = roll.vertices.length / 3
  roll.grid(13, 11, (i, j) => {
    const u = i / 12, v = j / 10
    const pleat = sin(11 * u - 2.5 * v)
    const x = -3.39 - 0.83 * pleat * v + 0.58 * v * v + 0.88 * Math.exp(-18 * v)
    const y = -27.35 + 6.63 * u - 2.65 * v * (1 - u)
    const z = -1.67 + v * (11.62 - 7.65 * u + 0.54 * pleat)
    const edge = i === 0 || j === 10
    return roll.vertex(edge ? 0x9aba73 : green, x, y, z, (0.86 + 0.39 * pleat) * (j === 9 ? 0.46 : 1))
  }, false)
  // A few unravelled ends on the wet edge share its bend.
  for (let i = 0; i < 4; i++) {
    const k = 3 * (start + 11 * i + 10)
    const [x, y, z] = roll.vertices.slice(k, k + 3)
    const length = [1.57, 0.83, 1.06, 0.58][i]
    roll.stroke(i % 2 ? green : 0x709d56, [
      [x, y, z - 0.24], [x - 0.17, y - 0.2, z + 0.55 * length], [x + 0.1, y - 0.17, z + length, 0.2],
    ], 0.13, undefined, 1, 4, 4)
  }
  const rest = roll.vertices.slice(3 * start)
  let last
  return (t, pull) => {
    if (last === t) return
    last = t
    const wind = 0.54 * sin(3.6 * t) + 0.32 * sin(6.7 * t) + 1.7 * pull
    const p = roll.geometry.attributes.position
    for (let k = 0; k < rest.length; k += 3) {
      if (rest[k + 1] >= -21 || rest[k + 2] <= 2.66) continue
      const reach = rest[k + 2] - 2.66
      // Bend away from the pole without stretching the free threads.
      const angle = reach * (wind + 0.29 * sin(9 * t - reach * 0.73)) * 0.025
      const bend = reach * sin(angle)
      p.setXYZ(start + k / 3, rest[k] - 0.6 * bend, rest[k + 1] - 0.8 * bend, rest[k + 2] + reach * (cos(angle) - 1))
    }
    p.needsUpdate = true
    roll.geometry.computeVertexNormals()
  }
}
