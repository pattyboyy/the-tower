import { Quaternion, Vector3 } from 'three'
import { medallion } from './millinery.js'
import { box, ink, ivory, gold, sides, sin, cos, PI, windowed } from './workshop.js'

const brass = [0.32, 0.57, 0.21],
  leather = [0.49, 0.05, 0.61],
  copper = 0xb87439,
  highlight = 0xffdc90
// Fit the velvet, welt and hotel badge in one frame, then tilt them
// together. Leave the wave above the left eyebrow in the light.
export function pillbox(head) {
  // The raised side reveals the roots above the finger wave. Sweep
  // those strands back under the lining before setting the hat.
  const hair = head.material.hair
  head.loft(hair, [
    [8.4, 7.21, 7.71, -0.48], [10.16, 7.46, 8.14, -0.37],
    [11.98, 7.32, 7.62, -0.6], [13.58, 6.49, 7.1, -0.86],
    [14.91, 5.26, 5.43, -0.84], [15.66, 3.86, 4.36, -0.86],
  ], 38)
  for (let i = 0; i < 4; i++) {
    head.stroke(hair, [
      [-0.64, 10.24, 7.03, 0.16],
      [-2.87, 10.24 + i * 0.63, 7.01 - i * 0.39],
      [-5.93 + i * 0.22, 9.91 + i * 0.88, 5.21 - i * 0.33],
      [-7.33 + i * 0.31, 9.27 + i * 0.98, 1.53],
      [-6.92 + i * 0.27, 8.31 + i * 0.91, -2.64],
      [-5.64 + i * 0.23, 7.5 + i * 0.81, -5.46, 0.19],
    ], 0.92, [-1, 0.26, 0.5], 0.66, 8)
  }
  const first = head.vertices.length
  const velvet = 0x6f1c2b
  head.fabric = [0.82, 0.02, 0.95]
  head.loft(velvet, [
    [11.14, 7.24, 7.85, 0, 0.53],
    [11.52, 7.88, 8.45, 0, 0.68],
    [13.5, 8.23, 8.61, 0, 0.88],
    [15.71, 8.41, 8.72, 0, 1.17],
    [16.4, 8.33, 8.65, 0, 1.05],
    [16.85, 7.94, 8.34, 0, 0.78],
    [17.06, 7.41, 7.87, 0, 1.29],
    [17.16, 7.01, 7.47],
    [16.93, 6.64, 7.16, 0, 0.66],
    [17.48, 6.36, 6.83], [18.09, 5.37, 5.85], [18.33, 3.75, 4.12],
    [18.34, 2.18, 2.35], [18.18, 1.27, 1.35, 0, 0.71],
    [17.96, 0.72, 0.74, 0, 0.49],
  ], 48, (v, a, row) => {
    if (row >= 9) {
      // Eight curved seams gather the velvet under the covered button.
      const radius = Math.hypot(v[0], v[2])
      const tuck = (0.5 + 0.5 * cos(8 * a + 0.26 * radius + 0.32 * sin(3 * a))) ** 3
      const lift = sin(PI * (radius - 0.7) / 6.51)
      v[1] += lift * (0.14 - 0.41 * tuck)
      v[3] *= 1.03 - 0.4 * tuck
      return
    }
    const pinch = sin(11 * a + 0.36 * row + 1.6 * cos(3 * a)) + 0.6 * cos(7 * a - 0.31 * row)
    const edge = row >= 7 ? 0.68 : 0.16
    v[1] += 0.11 * pinch * edge
    v[3] *= 1 + 0.16 * pinch * edge
  })
  head.loft(0x822934, [
    [17.94, 0.76, 0.76, 0, 0.41], [18.41, 1.05, 1.05, 0, 0.78],
    [18.72, 1.01, 1.01], [18.9, 0.73, 0.73, 0, 1.13], [18.96, 0.38, 0.38],
  ], 16)
  head.loft(0x351825, [[11.46, 8.01, 8.56], [13.15, 8.3, 8.74]], 36)
  head.fabric = brass
  for (const [y, w, d] of [[11.53, 8.07, 8.62], [13.03, 8.33, 8.78], [16.33, 8.42, 8.77]]) {
    head.loft(y < 12 ? copper : gold, [
      [y, w, d, 0, 0.61],
      [y + 0.15, w + 0.09, d + 0.09, 0, 1.21],
      [y + 0.29, w, d],
    ], 36)
  }
  // Gilt moth with a dark second layer inside the wings.
  for (const s of sides) {
    head.panel(copper, [
      [[s * 0.16, 12.51, 8.93], [s * 1.56, 13.44, 8.81], [s * 3.24, 13.72, 8.28]],
      [[s * 0.11, 12.24, 9.07], [s * 1.37, 12.78, 8.97], [s * 2.86, 12.87, 8.48]],
      [[s * 0.21, 12.06, 8.98], [s * 1.09, 12.1, 8.91], [s * 1.74, 12.02, 8.76]],
    ])
    head.stroke(gold, [[s * 0.24, 12.53, 9], [s * 1.52, 13.41, 8.92], [s * 3.24, 13.72, 8.35, 0.32]], 0.26)
    head.oval(gold, s * 1.03, 11.84, 8.98, 0.56, 1.13, 0.29, s * 0.88, 8)
  }
  head.oval(highlight, 0, 12.43, 9.11, 0.49, 1.57, 0.39, 0, 8)
  // Seat the rosette against the side of the band, facing outwards.
  const badge = head.vertices.length
  medallion(head, 0, 14.27, 0)
  const azimuth = 0.91
  for (let i = badge; i < head.vertices.length; i += 3) {
    const x = head.vertices[i], z = head.vertices[i + 2]
    head.vertices[i] = (8.32 + z) * sin(azimuth) + x * cos(azimuth)
    head.vertices[i + 2] = (8.72 + z) * cos(azimuth) - x * sin(azimuth)
  }
  head.fabric = null
  const angle = 0.31, c = cos(angle), s = sin(angle)
  const v = head.vertices
  for (let i = first; i < v.length; i += 3) {
    const x = v[i], y = v[i + 1] - 11.4
    v[i] = 1.14 + x * c + y * s
    v[i + 1] = 12.08 + y * c - x * s + 0.014 * v[i + 2]
    v[i + 2] -= 0.53
  }
}

// Small rings have a regular cross section. Sample directly so each
// link doesn't need a spline with dozens of segments and two end caps.
function ring(m, color, x, y, z, rx, gauge, ry = rx) {
  const steps = rx > 2 ? 18 : 12
  m.grid(steps + 1, 5, (j, i, a) => {
    const t = (2 * PI * j) / steps
    const rim = gauge * cos(a)
    return m.vertex(color, x + (rx + rim) * cos(t), y + (ry + rim) * sin(t), z + gauge * sin(a))
  })
}

export function roomKeys(part, keys) {
  keys.fabric = brass
  ring(keys, gold, 0, -3, 0, 3.35, 0.49)
  const teeth = sides.concat(0).map((i) => {
    const key = part(keys, 'Brass key', 2.45 * i, -3 - Math.sqrt(3.35 ** 2 - (2.45 * i) ** 2), -0.34)
    key.fabric = brass
    ring(key, gold, 0, -0.93, 0, 1.21, 0.39, 1.58)
    const end = -10.2 + 0.92 * i
    key.loft(
      i === 0 ? 0xceb995 : gold,
      [
        [end, 0.62, 0.62],
        [end + 0.48, 0.55, 0.55],
        [end + 0.6, 0.4, 0.4],
        [-4.4, 0.47, 0.47],
        [-4, 0.77, 0.77],
        [-3.4, 0.77, 0.77],
        [-3.21, 0.47, 0.47],
        [-2.32, 0.46, 0.46],
      ],
      8,
    )
    for (const [j, width] of [1.74, 1.21 + 0.33 * i, 1.49].entries())
      box(key, j === 1 ? copper : gold, 0.83, end + 0.71 + j * 0.84, 0, width, 0.58, 0.76)
    return key
  })
  const tag = part(keys, 'Enamel fob', 1.1, -6.05, 0.69)
  tag.fabric = brass
  ring(tag, highlight, 0, -0.5, 0, 0.88, 0.31, 1.32)
  tag.loft(
    copper,
    [
      [-10.9, 1.11, 0.53],
      [-10.15, 2.77, 0.78],
      [-4.21, 3.29, 0.8],
      [-1.26, 1.19, 0.53],
    ],
    10,
  )
  tag.fabric = leather
  tag.loft(
    0x9c2030,
    [
      [-10.39, 1.12, 0.65],
      [-9.88, 2.53, 0.92],
      [-4.32, 3.06, 0.99],
      [-1.71, 1.13, 0.63],
    ],
    10,
  )
  tag.fabric = brass
  for (const s of sides) tag.oval(gold, s * 0.9, -5.43, 0.94, 0.56, 1.47, 0.27, -s * 0.74, 7)
  box(tag, ivory, 0, -8.14, 0.94, 2.68, 0.63, 0.21)
  return (t, sweep, turn, fetch, show) => {
    const wind = 0.23 * sweep + 0.085 * turn
    for (let j = 0; j < 3; j++) {
      const i = [-1, 1, 0][j]
      const lag = sin(5.4 * t - 0.58 - 0.38 * j)
      teeth[j].rotation.set(
        -wind + 0.095 * lag * fetch - 0.11 * j,
        0.8 * i + 0.22 * turn,
        i * (0.17 + 0.19 * show) - 0.23 * lag * fetch + 0.1 * sweep,
      )
    }
    tag.rotation.set(
      -wind - 0.2 + 0.17 * sin(t * 5.4 - 1.4) * fetch,
      0.14 + 0.18 * sin(3 * t),
      0.09 + 0.22 * show - 0.21 * fetch * sin(t * 5.4 - 1.23),
    )
  }
}

export function serviceBell(m, button) {
  m.fabric = leather
  m.loft(
    0x432124,
    [
      [-1.73, 7.63, 7.63],
      [-1.19, 7.75, 7.75],
      [-0.46, 7.59, 7.59],
      [0.05, 6.55, 6.55],
    ],
    26,
  )
  m.fabric = brass
  m.loft(
    gold,
    [
      [-1.21, 7.84, 7.84],
      [-0.94, 7.9, 7.9],
    ],
    26,
  )
  // Alternating cool and warm reflections of the dark wall and desk lamp.
  m.loft(
    0xc28239,
    [
      [0.04, 6.21, 6.21, 0, 0.38],
      [0.55, 6.57, 6.57, 0, 0.54],
      [0.98, 6.46, 6.46, 0, 0.98],
      [1.21, 6.07, 6.07, 0, 0.42],
      [2.5, 5.98, 5.98, 0, 0.78],
      [3.68, 5.23, 5.23, 0, 0.74],
      [4.5, 4.02, 4.02, 0, 1.65],
      [4.99, 2.61, 2.61],
      [5.18, 1.4, 1.4, 0, 0.68],
    ],
    52,
    (v, a) => {
      const x = sin(a)
      v[3] *=
        0.18 +
        0.43 * (1 + x) +
        2.53 * Math.exp(-((x + 0.38) ** 2) * 57) +
        1.93 * Math.exp(-((x - 0.74) ** 2) * 85) -
        0.43 * Math.exp(-((x - 0.19) ** 2) * 35)
    },
  )
  // Fine turned lips catch the banker's light at the skirt and shoulder.
  for (const [y, r] of [[0.89, 6.55], [1.47, 6.14], [4.94, 2.92]]) {
    m.loft(highlight, [[y, r, r, 0, 0.61], [y + 0.12, r, r, 0, 1.34]], 36)
  }
  m.loft(
    ink,
    [
      [5.12, 1.65, 1.65],
      [5.48, 1.56, 1.56],
    ],
    16,
  )
  button.fabric = brass
  button.loft(
    copper,
    [
      [3.8, 0.86, 0.86],
      [6.2, 0.86, 0.86],
      [6.46, 1.97, 1.97],
      [6.83, 2.26, 2.26],
    ],
    14,
  )
  button.oval(ivory, 0, 7, 0, 2.2, 0.69, 2.2, 0, 16)
}

// Book coordinates put the nib at the origin of the pen. The socket
// is part of the stationary ledger mesh. Only the barrel needs to move.
export function fountainPen(part, book, tap) {
  const x = -14.16, z = 2.25
  const enamel = 0x154745
  book.fabric = leather
  book.loft(0x37232a, [[-0.97, 3.01, 2.65, z, 0.32, x - 0.31], [-0.76, 2.68, 2.54, z, 0.75, x]], 16)
  book.fabric = brass
  book.loft(gold, [
    [-0.81, 2.51, 2.51, z, 0.52, x],
    [-0.24, 2.54, 2.54, z, 0.9, x],
    [0.37, 2.16, 2.16, z, 1.28, x],
    [0.65, 1.64, 1.64, z, 0.68, x],
  ], 16)
  book.loft(enamel, [
    [0.47, 1.76, 1.76, z, 0.79, x],
    [1.95, 2.01, 2.01, z, 1.3, x],
    [2.79, 1.3, 1.3, z, 0.94, x],
  ], 12)
  book.loft(gold, [[2.68, 1.42, 1.42, z, 0.66, x], [3.09, 1.49, 1.49, z, 1.3, x]], 14)
  book.loft(ink, [[3.1, 1.16, 1.16, z, 1, x], [3.16, 1.16, 1.16, z, 1, x]], 14)
  const pen = part(book, 'Fountain pen')
  pen.fabric = [0.22, 0.12, 0]
  pen.loft(gold, [
    [0, 0.097, 0.09, 0, 0.36],
    [1.15, 0.61, 0.19, 0, 1.52],
    [2.38, 0.46, 0.29, 0, 0.88],
  ], 8)
  pen.loft(enamel, [
    [2.15, 0.54, 0.54], [2.83, 0.61, 0.61], [5.9, 0.54, 0.54],
    [7.03, 0.77, 0.77], [13.67, 0.78, 0.78], [15.17, 0.58, 0.58], [15.48, 0.19, 0.19],
  ], 12)
  for (const [y, radius] of [[2.31, 0.66], [6.9, 0.82], [12.31, 0.85], [14.57, 0.76]])
    pen.loft(gold, [[y, radius, radius, 0, 0.75], [y + 0.37, radius, radius, 0, 1.42]], 12)
  pen.stroke(highlight, [[0, 14.58, 0.69], [0, 14.25, 0.91], [0, 10.74, 0.92]], 0.16)

  const upright = new Vector3(0, 1, 0)
  const axis = new Vector3(-0.74, 0.5, 0.45).normalize().applyQuaternion(tap)
  const grip = new Vector3(2.04, -2.75, 2.61).applyQuaternion(tap)
  const direction = new Vector3(), wrist = new Vector3(), offset = new Vector3()
  const roll = new Quaternion(), writing = new Quaternion()
  const pose = { palm: [0, 0, 0], writing }
  return (readTime, pageHeight, row, attention) => {
    const take = windowed(readTime, 0.85, 1.26, 2.74, 3.33)
    const pageX = -8 + 16 * row
    const cross = Math.exp(-0.18 * pageX ** 2)
    const lift = 4.6 * sin(PI * take) + (1.96 * cross + 2.87 * attention) * take
    pen.position.set(
      x + (pageX - x) * take,
      2.35 + (pageHeight(pageX) + 0.12 - 2.35) * take + lift,
      z + (2.23 * row - 1.56 - z) * take,
    )
    direction.copy(axis)
    direction.x += take * (0.17 * row + 0.11 * attention)
    direction.z += take * (0.19 * row - 0.09 * attention)
    direction.normalize()
    pen.quaternion.setFromUnitVectors(upright, direction)
    // Roll the hand with the shaft, keeping the grip between index and thumb.
    roll.setFromUnitVectors(axis, direction)
    writing.copy(roll).multiply(tap)
    wrist.copy(book.position).add(pen.position).addScaledVector(direction, 4.67)
    wrist.sub(offset.copy(grip).applyQuaternion(roll)).toArray(pose.palm)
    return pose
  }
}

export function register(book) {
  book.fabric = leather
  box(book, 0x591d22, 0, 0, 0, 25, 1.6, 16.6)
  const height = (x) => 0.96 + 0.99 * sin(Math.abs(x) * 0.254)
  const page = (x, z, lift = 0) => [x, height(x) + lift, z, 0.73 + 0.24 * sin(Math.abs(x) * 0.23)]
  for (const s of sides) {
    box(book, 0xc9a979, 5.97 * s, 0.85, 0, 11.32, 0.61, 15.43)
    book.panel(
      ivory,
      [-7.72, 7.72].map((z) => Array.from({ length: 13 }, (_, i) => page(i * s, z))),
    )
    const line = (color, x1, x2, z, w) =>
      book.panel(
        color,
        [z, z + w].map((y) =>
          Array.from({ length: 7 }, (_, i) => page(s * (x1 + ((x2 - x1) * i) / 6), y, 0.067)),
        ),
      )
    for (let j = 0; j < 6; j++) {
      const z = j * 2.23 - 6.21
      line(0x9b6852, 1, 11, z + 0.72, 0.08)
      line(0x432e32, 1.67, 5.9 + 2 * sin(j * 8 + s), z, 0.22)
      line(0x432e32, 8.32, 9.8 + 0.32 * sin(j), z, 0.23)
    }
    book.panel(
      0xa45742,
      [-7, 7].map((z) => [page(7.73 * s, z, 0.085), page(7.85 * s, z, 0.085)]),
    )
  }
  book.stroke(
    0x8f1836,
    [
      [0.5, 1.18, -7],
      [0.69, 1.38, 2],
      [0.79, 1.35, 7],
      [1.01, 0.72, 10.6],
    ],
    0.49,
    [0, 1, 0],
    0.21,
  )
  return height
}

// One continuous cross section from the rounded fold around the two
// overlapping hems. The woven border follows the cloth around both ends.
export function bathSheet(m, layer) {
  const cloth = [0xe4cdab, 0x9abbb2, 0xf4e2bd, 0xffefd1][layer]
  const stripe = layer === 1 ? 0x415d65 : 0x9f372c
  m.fabric = [0.89, 0, 0.93]
  const seam = [
    [-6.6, -2, 0.62],
    [0, -2.18, 0.63],
    [6.2, -2, 0.65],
    [7.98, -1.84, 0.72],
    [8.63, -1.27, 0.87],
    [8.69, -0.72, 0.83],
    [8.25, -0.24, 0.54],
    [6.66, -0.12, 0.35],
    [5.42, -0.09, 0.21],
    [6.88, 0.17, 0.23],
    [7.94, 0.34, 0.52],
    [8.25, 0.83, 0.86],
    [8.12, 1.48, 1.06],
    [7.22, 1.96, 1.04],
    [4, 2.04, 1],
    [-1, 2.18, 0.95],
    [-5.8, 2.15, 1],
    [-7.5, 1.92, 0.92],
    [-8.49, 1.19, 0.86],
    [-8.82, 0.11, 0.88],
    [-8.48, -1.12, 0.76],
    [-7.77, -1.84, 0.62],
  ]
  // Keep the full border at the top, thinning the hidden folds underneath.
  const half =
    layer === 3
      ? [0, 2.6, 5.4, 7.8, 7.96, 8.17, 8.3, 8.72, 8.89, 9.65, 9.82, 10.83, 11.86, 12.66, 13.1]
      : [0, 3.6, 6.8, 8.44, 8.89, 9.65, 10, 11.86, 12.66, 13.1]
  const width = half
    .slice(1)
    .reverse()
    .concat(half.map((x) => -x))
  m.grid(
    width.length,
    seam.length,
    (j, i) => {
      const x = width[j],
        u = Math.abs(x),
        k = Math.max(0, (u - 11.86) / 1.24)
      const [z, y, shade] = seam[i]
      const dye = u >= 8.89 && u <= 9.65 ? stripe : u >= 7.96 && u <= 8.17 ? 0xb47350 : cloth
      const lip = Math.max(0, z - 5.4) / 3.4
      const wave = 0.192 * sin(x * 0.43 + z * 0.21 + layer * 1.19) + 0.117 * sin(x * 0.92 + z * 0.57)
      const roll = 1 - 0.51 * k * k
      return m.vertex(
        dye,
        x + 0.16 * sin(z * 0.48 + layer) + 0.18 * k * sin(z * 0.8),
        1.44 + y * roll + wave * (0.54 + lip) + 0.32 * (u / 13) ** 2 - 0.37 * k,
        z * (1 - 0.082 * k * k) + 0.22 * sin(x * 0.57 + layer) + lip * 0.17 * cos(x * 1.51),
        shade * (1 + 0.39 * wave - 0.18 * k),
      )
    },
    true,
    true,
  )
  if (layer === 3) towelMark(m, width, seam)
  // Piping on the exposed folded ends, tucked under the selvedge.
  for (const side of sides) {
    // The short woven tab turns over the piping at the fold.
    const loopZ = 3.37 - layer * 1.96
    const stitches = [
      [12.39, 1.01, cloth], [13.18, 0.73, stripe], [13.52, 0.89, stripe],
      [13.83, 1.17, cloth], [13.97, 1.53, cloth], [13.88, 1.9, stripe],
      [13.65, 2.16, stripe], [13.15, 2.37, cloth], [12.16, 2.52, cloth],
    ]
    m.grid(stitches.length, 6, (j, i) => {
      const [x, y, dye] = stitches[j]
      const f = i / 5
      return m.vertex(dye, side * (x + 0.15 * sin(f * PI)), y + 0.12 * f,
        loopZ + (f - 0.5) * 3.56, i === 0 || i === 5 ? 0.42 : 1.21)
    }, false)
    m.grid(8, 5, (j, i, a) => {
      const z = j * 1.92 - 6.62
      const r = 0.206 + 0.129 * sin((j * PI) / 7)
      return m.vertex(
        layer === 1 ? 0x345967 : 0xa47759,
        side * 13.11 + 0.16 * sin(z * 0.48 + layer) + 0.18 * sin(z * 0.8) + r * sin(a),
        1.41 + 0.13 * sin(z * 0.63 + side) + r * cos(a),
        z,
      )
    })
  }
}

// The same moth as the hotel badge, worked in satin stitch.
// Lay each stitch on the triangle of terry underneath it.
function towelMark(m, width, seam) {
  const terry = m.fabric
  m.fabric = [0.68, 0, 0.79]
  // Row 13 starts the top fold. Interpolate along the same diagonals
  // as the sheet grid to keep both wings on its rippled surface.
  const point = (x, z, lift) => {
    const j = width.findIndex((w) => w < x)
    const i = seam.findIndex(([d], k) => k >= 14 && d < z)
    const u = (width[j - 1] - x) / (width[j - 1] - width[j])
    const v = (seam[i - 1][0] - z) / (seam[i - 1][0] - seam[i][0])
    const a = ((j - 1) * seam.length + i - 1) * 3
    const b = a + (seam.length + 1) * 3
    const c = a + (u > v ? seam.length : 1) * 3
    const at = (axis) => m.vertices[a + axis] * (1 - Math.max(u, v))
      + m.vertices[b + axis] * Math.min(u, v) + m.vertices[c + axis] * Math.abs(u - v)
    return [at(0), at(1) + lift, at(2)]
  }
  const wing = 0x842423, body = 0x492f30, gold = 0xda8e3f
  const satin = (color, s, rows, lift = 0.079) => {
    m.grid(rows.length, 4, (r, i) => {
      const [x, z, w, d] = rows[r]
      const f = i / 3
      return m.vertex(color, ...point(s * (x + w * f), z + d * f, lift + 0.04 * sin(f * PI)),
        [0.52, 1.24, 0.97, 0.68][i])
    }, false)
  }
  for (const s of sides) {
    satin(wing, s, [
      [0.27, -1.26, 0, 2], [1.1, -2.32, 0, 2.59], [2.1, -3.21, 0, 3.52],
      [3.2, -3.74, 0, 3.74], [4.42, -4.04, 0, 3.09], [5.17, -4.09, 0, 2.2], [5.82, -4.28, 0, 0.27],
    ])
    satin(wing, s, [
      [0.31, 0.33, 0, 0.66], [0.88, 0.33, 0, 2.14], [1.61, 0.38, 0, 3.06],
      [2.31, 0.4, 0, 3.52], [3.14, 0.18, 0, 2.88], [3.83, 0.03, 0, 1.29], [4, 0, 0, 0.18],
    ])
    satin(gold, s, [[2.1, -1.45, 0, 0.18], [3.21, -2.67, 0, 1.76], [4.37, -3.12, 0, 0.31]], 0.17)
    satin(gold, s, [[1.52, 1.52, 0, 0.11], [2.33, 1.19, 0, 1.84], [3.08, 1.53, 0, 0.13]], 0.17)
    satin(body, s, [[0.03, -1.66, 0.29, 0], [0.67, -3.11, 0.38, 0], [1.56, -3.96, 0.38, 0]], 0.14)
  }
  satin(body, 1, [[-0.28, -2.18, 0.56, 0], [-0.64, -1, 1.28, 0], [-0.53, 0.51, 1.06, 0],
    [-0.37, 2.2, 0.74, 0], [-0.05, 3.24, 0.1, 0]], 0.17)
  m.fabric = terry
}

// Cup the lowest bath sheet. The palms share the load's axes so an
// elbow swing can't drive the fingertips through the terry.
export function linenGrip(hand, skin, s) {
  const starts = hand.userData.digits = []
  const tips = hand.userData.tips = []
  const palm = [
    // Reach, outward offset, rise, width and depth of each cross section.
    [-2.92, 0.89, 0.35, 0.82, 0.91],
    [-2.22, 0.73, 0.21, 1.65, 1.63],
    [-1.14, 0.38, 0.08, 2.08, 2.01],
    [0, 0, -0.12, 2.29, 1.94],
    [1.34, -0.41, -0.47, 2.39, 1.48],
    [2.83, -0.92, -0.76, 2.38, 1.21],
    [4.08, -1.29, -0.87, 2.12, 0.96],
    [4.99, -1.42, -0.88, 1.33, 0.73],
    [5.36, -1.53, -0.94, 0.55, 0.33],
  ]
  hand.grid(palm.length, 16, (i, j, a) => {
    const [z, x, y, w, h] = palm[i]
    const u = -sin(a)
    return hand.vertex(skin, s * x + w * u, y + h * cos(a) + 0.36 * s * u,
      z - 0.33 * s * u, 0.88 + 0.16 * s * u)
  }, true, true)

  for (let i = 0; i < 4; i++) {
    const z = 0.85 + 1.26 * i
    const length = [5.21, 6.12, 6.48, 5.96][i]
    const end = z + 0.73 + 0.34 * i
    const r = [0.58, 0.66, 0.7, 0.64][i]
    // The hem curls a little higher on her left. Fan the pads up
    // to the underside, with the middle pair taking most of the weight.
    const rise = [0.49, 0.43, 0.41, 0.49][i] - s * 0.074
    starts.push(hand.vertices.length / 3)
    hand.oval(0xefac88, -s * (length - 0.61), -1.41 + rise, end - 0.06, 0.49, 0.14, 0.38, 0.22 * s, 8)
    hand.stroke(skin, [
      [-s * 0.53, -0.69, z - 0.63, 1.27],
      [-s * 2.24, -1.05, z, 1.16],
      [-s * 3.71, -1.22 + rise * 0.86, z + 0.53, 0.96],
      [-s * (length - 0.69), -0.97 + rise, end - 0.09, 0.86],
      [-s * length, -0.74 + rise, end, 0.3],
    ], r, undefined, 1, 9)
    tips.push(hand.vertices.length / 3 - 9)
  }

  // The thumb rises outside the woven tab. Rock it about its base
  // when she squares the stack, keeping the supporting pads in contact.
  const thumb = hand.vertices.length / 3
  starts.push(thumb)
  hand.stroke(skin, [
    [s * 0.33, -0.48, 0.34, 1.6],
    [s * 0.64, 0.62, 1.59, 1.65],
    [s * 1.12, 2.06, 2.68, 1.02],
    [s * 1.04, 3.19, 3.78, 0.98],
    [s * 0.48, 4.04, 4.83, 0.84],
    [s * 0.08, 4.29, 5.22, 0.33],
  ], 0.99, undefined, 1, 12, 18)
  hand.oval(0xf3a482, s * 1.18, 4.17, 4.68, 0.24, 0.53, 0.48, s * 0.61, 9)
  for (const h of [0, 0.24]) hand.stroke(0x9d553e, [
    [s * 1.74, 2.57 + h, 3.86, 0.1],
    [s * 2.03, 2.64 + h, 3.36],
    [s * 1.89, 2.91 + h, 2.94, 0.1],
  ], 0.068)
  let rest, normals, previous
  return (_, { stack, press }) => {
    hand.quaternion.copy(stack.quaternion)
    if (press === previous) return
    previous = press
    const { position, normal } = hand.geometry.attributes
    rest ??= position.array.slice()
    normals ??= normal.array.slice()
    // Draw the fingertips back along the underside as the thumb
    // presses down. Pivot at the knuckles in the plane of the sheet.
    for (let digit = 0; digit < 4; digit++) {
      const z0 = 0.85 + 1.26 * digit
      const curl = -s * (0.11 - 0.012 * digit) * press
      const c = cos(curl), d = sin(curl)
      for (let i = starts[digit]; i < starts[digit + 1]; i++) {
        const k = i * 3
        const x = rest[k] + 2.24 * s, z = rest[k + 2] - z0
        position.setX(i, c * x + d * z - 2.24 * s)
        position.setZ(i, c * z - d * x + z0)
        normal.setX(i, c * normals[k] + d * normals[k + 2])
        normal.setZ(i, c * normals[k + 2] - d * normals[k])
      }
    }
    const angle = 0.25 * press
    const c = cos(angle), d = sin(angle)
    for (let i = thumb; i < position.count; i++) {
      const k = i * 3
      const y = rest[k + 1], z = rest[k + 2]
      position.setY(i, c * y - d * z)
      position.setZ(i, d * y + c * z)
      normal.setY(i, c * normals[k + 1] - d * normals[k + 2])
      normal.setZ(i, d * normals[k + 1] + c * normals[k + 2])
    }
    position.needsUpdate = normal.needsUpdate = true
  }
}

export function settleLinen(stack, t, leadTurn, lag, tug, count, bob) {
  for (const [i, sheet] of stack.children.entries()) {
    // The bottom one stays on the palms. Each extra layer gives a little
    // further as she leans, and settles a little later after a footfall.
    const sway = i * (0.24 * leadTurn + 0.091 * lag - 0.26 * tug)
    const lift = 0.033 * count * sin(7 * t - i * 0.29)
    sheet.position.set(
      0.46 * sin(4.9 * i) + sway,
      i * (4.14 - 0.091 * tug + 0.033 * bob),
      0.41 * sin(i * 4.1) - i * 0.18 * lag,
    )
    sheet.rotation.set(
      i * (0.009 * lag + 0.005 * bob),
      0.082 * sin(i * 7) + i * 0.016 * leadTurn,
      i * 0.006 * lag + lift * i * 0.32,
    )
    sheet.scale.y = 1 - 0.022 * tug + 0.008 * bob
  }
}

export function kerchief(head, hair, part) {
  // Wrap on the bias. The selvedge clears the brow, sweeps past one
  // temple and dives into the knot behind the left ear. Bend the print
  // with the cloth so the spots flatten across each crease.
  head.fabric = [0.71, 0, 0.84]
  const cotton = (a, v, lift = 0) => {
    const side = sin(a), front = cos(a)
    const gather = .5 - .5 * cos(a - .51)
    const hem = -.205 + .535 * front + .219 * side + .045 * sin(3 * a + .67)
    const t = hem + (PI / 2 - hem) * v
    const r = cos(t), h = sin(t)
    // Broad diagonal folds narrow into the tie. Keep the crown smooth
    // and pull the excess to one side.
    const bias = 4.2 * h + r * (2.9 * side - 1.73 * front)
    const ripple = sin(2.24 * bias) + .34 * sin(4.48 * bias + .6)
    const pleat = (.13 + .285 * gather) * ripple * r
    const turn = v - .065 * sin(a + .3)
    const roll = .42 * sin(PI * Math.min(1, 5 * v)) + .4 * Math.exp(-380 * (turn - .294) ** 2)
    const width = 8.61 + .63 * gather + pleat + roll + lift
    return [
      width * r * side - .68 * h - .32 * gather * r,
      11.2 + (6.22 + lift) * h + r * (.49 * side + .44 * pleat) + .26 * roll,
      (width + .65) * r * front - 1.94 - .98 * gather * r - 1.12 * h,
      .76 + .17 * h + .59 * pleat + .12 * side * r + .52 * roll,
    ]
  }
  const rows = [0, .025, .04, .065, .11, .165, .2, .25, .32, .4, .48, .56, .64, .72, .8, .88, .94, 1]
  const count = 56
  const cloth = []
  head.grid(rows.length, count, (i, j, a) => {
    const dye = i === 0 ? 0x521715 : i === 2 ? 0xe38f59 : i === 6 ? 0x761e1d : 0x8c211c
    cloth.push(cotton(a, rows[i], .105))
    return head.vertex(dye, ...cotton(a, rows[i]))
  }, true, true)
  // Interpolate on the same diagonal as the cloth triangles. Evaluating
  // the continuous curve here can put the print inside a tight fold.
  const print = (a, v) => {
    const u = count * (1 + a / (2 * PI))
    const i = Math.floor(u), j = rows.findIndex(edge => edge > v) - 1
    const x = u - i, y = (v - rows[j]) / (rows[j + 1] - rows[j])
    const left = j * count + i % count, right = j * count + (i + 1) % count
    const corner = cloth[x > y ? right : left + count]
    return cloth[left].map((p, k) => (1 - Math.max(x, y)) * p +
      Math.abs(x - y) * corner[k] + Math.min(x, y) * cloth[right + count][k])
  }
  for (const [row, n] of [17, 16, 13, 10, 6].entries()) {
    const v = .114 + row * .177
    for (let j = 0; j < n; j++) {
      const a = (j + row * .47) * PI * 2 / n
      const spread = .77 / n
      head.grid(2, 8, (i, k, angle) =>
        head.vertex(0xffdfa7, ...print(a + i * spread * sin(angle), v + i * .031 * cos(angle))))
    }
  }
  // One end wraps across the bunched cotton before passing under it.
  head.oval(0x76191a, -4.45, 6.51, -9.42, 3.04, 2.31, 2.46, .33)
  const wrap = (u, t, lift = 0) => {
    const a = (t - .5) * 3.96
    const r = 2.48 + .23 * cos(u * 5 + t) + lift
    return [-4.45 + 1.87 * u + 1.04 * sin(a), 6.51 + r * sin(a) - .62 * u,
      -9.42 - r * cos(a) + .34 * u * u, .9 + .21 * cos(u * 5 + t)]
  }
  head.grid(11, 9, (i, j) => head.vertex(0xb83328, ...wrap(j / 4 - 1, i / 10)), false)
  head.grid(11, 2, (i, j) => head.vertex(0xf5b079, ...wrap(.67 + j * .13, i / 10, .12)), false)
  head.fabric = null
  // Tuck a curl into the open corner above each ear. Its upper edge
  // disappears inside the fold before it rejoins the cheek ringlets.
  for (const s of sides) {
    const temple = [
      [5.47, 12.14, 4.43, .42], [6.95, 11.36, 3.52, .89],
      [7.46, 10.54, 2.25, 1.14], [7.55, 9.76, .58, 1.16],
      [7.12, 8.56, -.05, .95], [7.48, 7.83, .77, .76],
      [7.29, 7.99, 1.95, .45], [6.89, 8.61, 1.36, .08],
    ].map(([x, y, z, w]) => [s * x, y + .66 * s, z, w])
    head.stroke(hair, temple, 1.04, [s, .1, 0], .84, 9)
    head.stroke(0x885137, temple.map(([x, y, z, w]) => [x + .87 * s * w, y, z + .28 * w, w]), .125)
    // Damp ringlets escape along both cheeks and the nape.
    for (let j = 0; j < 4; j++) {
      const path = Array.from({ length: 11 }, (_, i) => {
        const t = i / 10, a = 12.57 * t + .82 * j + .45 * s
        const x = 3.44 + 3.73 * sin(t * 1.89) + .72 * sin(a) + .16 * j
        return [s * x, 12.55 - t * (9.87 + j * .57 - s * .48),
          6.62 - 3.54 * t - j * 1.98 + 1.04 * cos(a), .16 + .91 * sin(PI * (t * .88 + .11))]
      })
      head.stroke(hair, path, .93, [s, .11, .66], .73, 8)
      head.stroke(0x865335, path.map(([x, y, z, w]) => [x + s * .54 * w, y, z + .55 * w, w]), .11)
    }
  }
  const front = [
    [2.64, 13.52, 6.21, .31], [1.72, 12.56, 7.72], [-.39, 12.21, 8.09],
    [-1.66, 10.26, 8.01], [-4.53, 10.07, 6.92], [-5.91, 8, 5.09, .81],
    [-5.51, 6.18, 4.63, .57], [-6.36, 4.21, 3.99, .07],
  ]
  head.stroke(hair, front, 1.16, [0, 0, 1], .95, 9)
  head.stroke(0x80533f, front.map(([x,y,z,w=1]) => [x, y+.29*w, z+.97*w, w]), .144)
  // The nape rolls up from the collar and tucks beneath the scarf.
  head.oval(hair, -.54, 3.29, -6.61, 5.88, 3.88, 3.19)
  for (let j = -3; j <= 3; j++) {
    const lock = Array.from({ length: 11 }, (_, i) => {
      const a = -2.2 + .42 * i
      const r = 1 - j * j * .044
      const x = 1.63 * j * (.57 + .43 * cos(a)) + .47 * sin(2.1 * a + j) - .58 - 1.12 * sin(a)
      return [x, 3.71 + 3.45 * r * sin(a), -6.52 - 2.99 * r * cos(a), .39 + .67 * sin(PI * i / 10)]
    })
    head.stroke(j % 2 ? 0x522720 : hair, lock, 1.32, [1, 0, 0], .81, 8)
    head.stroke(0x743d2a, lock.map(([x, y, z, w], i) =>
      [x + .53 * w, y + .97 * w * sin(-2.2 + .42 * i), z - .97 * w * cos(-2.2 + .42 * i), w]), .12)
  }
  const ends = part(head, 'Kerchief tails', -4.45, 6.51, -9.42)
  const short = part(ends, 'Short kerchief end')
  for (const s of sides) {
    const cloth = s < 0 ? short : ends
    cloth.fabric = [0.71, 0, 0.86]
    const hem = (u, t, lift = 0) => {
      const fold = cos(4.3 * u + 2.5 * t)
      const w = .46 + 2.65 * sin(PI * t)
      return [(s * 3.79 - 2.23) * t + u * w + .84 * s * sin(PI * t),
        -t * (10.9 + s * 1.88) - u * s * 1.04 * t,
        -3.44 * t - 1.28 * sin(PI * t) - .64 * fold - lift, .82 + .31 * fold]
    }
    cloth.grid(13, 9, (i, j) => cloth.vertex(0xad3023, ...hem(j / 4 - 1, i / 12)), false)
    cloth.grid(13, 2, (i, j) => cloth.vertex(0xf7ae73, ...hem(s * (.68 + .096 * j), i / 12, .13)), false)
    for (let i = 0; i < 5; i++) {
      const u = i % 2 ? .32 : -.31
      const t = .26 + i * .139
      cloth.grid(2, 8, (k, j, a) => cloth.vertex(0xffdfa7,
        ...hem(u + .15 * k * cos(a), t + .042 * k * sin(a), .13)))
    }
  }
  return (lag, sweep, turn, tug) => {
    ends.rotation.set(-.03 + .08 * sweep + .07 * tug, -.1 - .21 * turn, -.04 + .17 * lag - .24 * turn)
    short.rotation.set(.12 * sweep - .11 * tug, .18 * turn, .19 * turn - .11 * lag)
  }
}

// A rolled collar tucked inside the crossed apron tapes.
function laundryCollar(body) {
  const cut = [
    // Inside and outside edges, from the nape to the point.
    [[0, 36.4, -3.7], [0, 32, -7.92]],
    [[2.13, 36.51, -3.34], [3.62, 32.47, -7.07]],
    [[3.85, 36.48, -2], [5.31, 33.28, -5.44]],
    [[4.47, 36.25, .61], [5.84, 34.04, -.66]],
    [[4.01, 35.83, 3.17], [5.58, 33.44, 4.38]],
    [[2.91, 35.39, 5.39], [5.13, 32.47, 7.96]],
    [[1.34, 34.17, 6.67], [4.98, 31.71, 8.22]],
    [[.19, 32.23, 8.08], [4.69, 31.39, 8.42]],
  ]
  body.fabric = [.83, 0, .74]
  for (const s of sides) {
    const seam = (u, lift = 0) => cut.map(([a, b], i) => {
      const [x, y, z] = a.map((v, k) => v + u * (b[k] - v))
      const rise = .38 * sin(PI * u) + lift
      return [s * x, y + rise, z + (i < 3 ? -rise : rise)]
    })
    body.panel(0x6e666b, [seam(0), seam(.26), seam(.73), seam(1)])
    body.panel(0x352f3b, [seam(1), seam(1, -.39)])
    body.stroke(0xab9380, seam(.88, .068), .068)
  }
  body.oval(0x332c33, 0, 30.63, 8.29, .89, .91, .28)
  body.oval(0x8b7970, 0, 30.63, 8.44, .69, .76, .22)
  for (const s of sides) body.oval(ink, .28 * s, 30.63, 8.65, .12, .12, .063, 0, 6)
  body.fabric = null
}

// Cotton straps follow the two sides of the overalls. Raise one strap
// at the crossing so the stitch line passes over its counterpart.
export function laundryBib(body) {
  laundryCollar(body)
  const linen = 0xecdcb8, binding = 0x9f4838
  const surface = (x, y, offset) => [x, y, body.chest(x, y) + offset]
  const panel = (color, levels, z) => body.panel(color, levels.map(([y, width]) =>
    Array.from({ length: 15 }, (_, i) => {
      const u = (i - 7) / 7
      return surface(width * u, y, z + .15 * cos(11 * u))
    })))
  panel(linen, [[24, 6.9], [22, 6.3], [19, 6.5], [15, 7.2], [11, 8], [10, 8.1]], .84)
  panel(binding, [[22.7, 6.5], [22.1, 6.32]], 1.05)
  panel(0xbd7450, [[21.6, 6.25], [21.37, 6.25]], 1.05)
  for (const s of sides) {
    const h = s === 1 ? .32 : 0
    const path = [
      surface(-s * 5.6, 23, 1.02), [-s * 6.3, 27, 8.6],
      [-s * 6.8, 30.3, 7.3], [-s * 7.1, 32.9, 3.9],
      [-s * 7.1, 34, -.9], [-s * 6.4, 32.36, -5.65],
      [-s * 5.4, 29.1, -8.1], [-s * 3.8, 25.6, -8.91],
      [-s * 1.63, 22, -9.08 - h], [s * .4, 19.9, -9.27 - h],
      [s * 3.76, 16.2, -8.61], [s * 6.81, 13.1, -6.93],
      [s * 8.47, 10, -5.3],
    ]
    body.stroke(linen, path, 1.33, [0, 0, 1], .23)
    const trim = path.slice(6).map(([x, y, z]) => [x + .7 * s, y, z - .27])
    body.stroke(0x934736, trim, .157)
    const [x, y, z] = path[0]
    body.oval(0x744232, x, y, z + .28, .74, .74, .17)
    body.oval(gold, x, y, z + .47, .53, .53, .2)
  }
  // A bound reinforcement patch over the join at the shoulder blades.
  body.panel(0xaa4735, [
    [[-1.95, 20.18, -9.72], [-.12, 22.14, -9.81], [1.86, 20.18, -9.7]],
    [[-1.95, 20.15, -9.72], [-.12, 18.21, -9.88], [1.86, 20.15, -9.7]],
  ])
  body.oval(0xe8c487, -.11, 20.15, -9.94, .63, .63, .16)
}

export function apronDetails(body, part) {
  // Follow the apron cut from rounds.js, including its raised hem.
  const at = (u, y, offset) => {
    const x = u * (8 + (3 * (11 - y)) / 27)
    const t = Math.max(0, -y / 16)
    return [x, y, body.chest(x, y) + 1.04 + t * t * (3 - 2 * t) * 2.18 + offset]
  }
  const band = (color, y, width, from, to, z) =>
    body.panel(
      color,
      [y, y + width].map((h) =>
        Array.from({ length: 15 }, (_, j) => at(from + ((to - from) * j) / 14, h, z)),
      ),
    )
  band(0xa33f2f, -14.31, 0.66, -0.98, 0.98, 0.14)
  band(0xbd7753, -12.91, 0.26, -0.98, 0.98, 0.14)
  band(0xd6bfa0, -9.1, 12.6, -0.84, -0.06, 0.1)
  band(0xf8e4c0, -8.81, 11.59, -0.81, -0.09, 0.27)
  band(0xa33f2f, 2.43, 0.62, -0.82, -0.08, 0.37)
  const ends = []
  // Two folded loops and a single pair of moving tails. The back of the
  // waistband is fitted with the dress, the tails sit in joint coordinates.
  const across = [-1, -.8, -.55, -.36, 0, .36, .55, .8, 1]
  const tape = j => j === 1 || j === 7 ? 0x8f3423 : j === 0 || j === 8 ? 0xe9b68b : ivory
  for (const s of sides) {
    body.grid(15, across.length, (i, j) => {
      const u = across[j], a = PI * i / 14
      const reach = sin(a)
      const x = .46 + (5.73 + .38 * s + .32 * u) * reach
      const y = 9.68 + (2.02 - .67 * s) * reach + u * (.65 + 1.52 * reach)
      const pinch = cos(u * 5 + .57 * a) * (.3 - .15 * reach)
      const z = -11.01 + .033 * x * x + 1.17 * cos(a) + pinch
      return body.vertex(tape(j), s * x, y, z, .76 - .32 * cos(a) - pinch)
    }, false)
    const tail = part(body, 'Apron tie', 0, 9.42, -10.62)
    ends.push(tail)
    tail.grid(12, across.length, (i, j) => {
      const t = i / 11, u = across[j]
      const x = .47 + (4.18 + .38 * s) * t + .91 * sin(PI * t) + (.84 + .93 * t) * u
      const y = -(12.46 - 1.64 * s) * t + (.45 * u - 1.14 * Math.abs(u)) * t
      const fold = .24 * cos(4.5 * u + 4 * t + s)
      const z = -2.05 * t + .62 * u * t * s + fold
      return tail.vertex(tape(j), x * s, y, z, .77 + .24 * sin(PI * t) - fold)
    }, false)
  }
  // Roll the binding around both roots so the loose ends can pivot inside.
  body.grid(across.length, 12, (j, i, a) => {
    const u = across[j]
    const x = 1.44 * u
    const y = 9.58 + 1.78 * sin(a) + .22 * u
    const z = -10.82 + (1.84 + .15 * cos(5 * u)) * cos(a) + .14 * u
    return body.vertex(tape(j), x, y, z, .83 + .14 * sin(a) + .1 * cos(6 * u))
  }, true, true)
  return (lag, sweep, turn, lean, tug) => {
    for (const [i, end] of ends.entries()) {
      const weight = i === 0 ? 1 : 0.71
      const sway = (i === 0 ? lag : sweep) * 0.18 - 0.35 * turn
      end.rotation.set(
        0.026 + 0.11 * Math.abs(sway) + 0.069 * lean + 0.04 * tug,
        weight * 0.18 * turn,
        weight * sway,
      )
    }
  }
}
