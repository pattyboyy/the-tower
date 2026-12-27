import { Color } from 'three'

const { sin, cos, PI } = Math
const brass = 0xf4bd62,
  silk = 0xffedcf,
  dusk = 0x452231

function strawCurl(a) {
  return 1.36 * sin(2 * a - 0.42) + 0.49 * cos(3 * a + 0.8) + 0.22 * sin(5 * a) + 0.77 * Math.max(0, sin(a)) ** 3
}

// Each course follows the curl of Frida's brim. Use open strips here:
// a capped ring would put a flat disc through the dipped straw.
function plait(m, width, radius, base, height) {
  const count = 6
  m.grid(count * 2 + 1, 96, (row, _, a) => {
    const t = row / (2 * count)
    const w = (radius - 0.3) * (1 - t) + (width + 0.43) * t
    const d = (radius - 0.68) * (1 - t) + (width + 0.95) * t
    const curl = strawCurl(a) * (1 - 0.72 * t)
    const stitch = row % 2
    const twist = cos(32 * a + row * 1.58)
    const y = base + 1.06 + curl + stitch * (0.095 + 0.035 * twist)
    const tone = row === 2 || row === 3 ? 0x89411f : stitch ? 0xd9a55b : 0x955929
    return m.vertex(tone, w * sin(a), y, d * cos(a), (1 - 0.23 * t) * (0.83 + 0.16 * twist + 0.17 * sin(11 * a + row)))
  })
  // Short broken lengths of straw rise out of the rolled edge.
  for (let i = 0; i < 17; i++) {
    const start = i * 2.4
    const strand = [0, 0.37, 0.71, 1].map((t) => {
      const a = start + t * (0.16 + 0.07 * cos(9 * i))
      const r = radius - 0.42 + 1.1 * t
      const h = base + strawCurl(a) + 0.68 + t * (0.53 + 0.65 * cos(3 * i))
      return [r * sin(a), h, (r - 0.47) * cos(a), 1 - 0.96 * t * t]
    })
    m.stroke(i % 3 ? 0xf1cd89 : 0x995427, strand, 0.16, null, 1, 4, 4)
  }

  // Alternate the pale and burnt sides of the straw as it folds into
  // the crown. Leave the centre open for the moth's feet.
  const courses = [
    [0.25, -3.57], [0.17, -3.1], [0.2, -2.69], [0.26, -2.17],
    [0.32, -1.68], [0.36, -1.23], [0.45, -0.72], [0.73, -0.35],
    [1.07, -0.08], [1.46, 0.08], [1.9, 0.12], [2.34, 0.13],
    [2.77, 0.02], [3.12, -0.17], [3.61, -0.31], [4.09, -0.37],
    [4.55, -0.39], [4.93, -0.46], [5.24, -0.52],
  ]
  m.grid(courses.length, 72, (row, _, a) => {
    const [inset, rise] = courses[row]
    const twist = sin(a * 19 + row * 1.37) + 0.41 * sin(a * 9 - row)
    const reed = row % 2
    const w = width - inset + 0.029 * twist + 0.071 * reed
    const y = base + height + rise + 0.018 * twist + 0.069 * reed
    const shade = 0.77 + 0.21 * twist + 0.13 * cos(4 * a + row * 0.25)
    return m.vertex(reed ? 0xc8944c : 0x996133, w * sin(a), y, (w + 0.62) * cos(a), shade)
  })
}

// Frida ties the grosgrain on her right. Turn the loops back on
// themselves and carry the two cut ends over the rolled straw edge.
function gardenBow(m, base, width, radius) {
  const knot = 0x96351c
  const x = -width - 1.06
  const y = base + 2.74
  for (const side of [-1, 1]) {
    m.grid(15, 7, (row, col) => {
      const t = row / 14, k = (col - 3) / 3
      const flare = sin(PI * t)
      const lip = sin(2 * PI * t)
      const fold = 0.21 * cos(k * 5.2) * flare
      return m.vertex(col === 0 || col === 6 ? 0xdd7940 : 0xb94523,
        x - 2.17 * flare - 1.16 * lip - fold,
        y + (0.57 + 1.31 * flare) * k + 1.37 * flare - 0.6 * lip,
        0.45 + side * (0.53 + 3.61 * flare), 0.76 + 0.33 * lip + fold)
    }, false)
    m.grid(14, 7, (row, col) => {
      const t = row / 13, k = (col - 3) / 3
      const edge = Math.min(1, t * 2.4)
      const fall = Math.max(0, t - 0.41) / 0.59
      const fray = row === 13 ? 1.28 * (1 - Math.abs(k)) : 0
      return m.vertex(col === 0 || col === 6 ? 0xdc7043 : knot,
        x - edge * (radius + 1.4 + x) - fall * (2.53 + 1.2 * side) - 0.4 * cos(k * 3.7),
        y - 0.83 * edge + 0.31 * sin(12 * t) - (8.6 - 1.49 * side) * fall + fray,
        0.46 + side * (0.68 + 2.25 * t) + (0.77 + 0.68 * edge) * k + 0.68 * sin(8 * t),
        0.89 + 0.24 * cos(4.1 * k + 7 * t))
    }, false)
  }
  m.oval(0xc24c28, x - 0.5, y, 0.45, 1.5, 1.55, 1.22, -0.28, 12)
}

// The brim and top crease are one continuous piece, with a rolled
// edge and a separate grosgrain ribbon. +Z is the front of the hat.
export function brimmedHat(m, felt, band, edge, radius, width, base, height) {
  const straw = m.userData.profile === 'Fern'
  const asta = m.userData.profile === 'Arden'
  const traveller = m.userData.profile === 'Milo'
  // The side Malte pulls down rides low. Let the opposite side roll up,
  // keeping the lifted front clear of his glasses as he reads.
  function shapeFelt(v, a, i) {
    const side = sin(a), front = cos(a)
    if (i < 6) {
      const lip = i === 0 || i === 5 ? 0 : 1
      v[0] += lip * 1.37 * side
      v[2] += lip * 0.82 * front
      v[1] += lip * (0.92 * side + 0.37 * sin(3 * a) - 0.57 * side ** 2 + 0.75 * front + 1.45 * Math.max(0, front) ** 2)
      if (i === 3) v[3] *= 1.92
      return
    }
    // Twin finger dents at the front taper into a centre crease.
    if (i < 8) return
    const dent = Math.exp(-29 * (front - 0.73) ** 2)
    const valley = Math.exp(-0.16 * v[0] ** 2)
    v[0] *= 1 - 0.16 * dent
    v[2] *= 1 - 0.18 * dent
    v[1] += 1.12 - 0.31 * side - 0.55 * dent
    if (i >= 9) v[1] -= valley * (i < 11 ? 0.78 : 0.64)
    v[3] *= 1.14 - 0.43 * dent - (i >= 10 ? 0.27 * valley : 0)
  }
  const shape = (v, a, i) => {
    const brim = i < 6
    const curl = straw ? strawCurl(a) : 1.29 * sin(a) ** 2 - 0.61 * cos(a)
    // Turn up the leading edge where Malte looks down at the ticket.
    const lift = traveller ? 1.69 * Math.max(0, cos(a)) ** 2 : 0
    const bend = brim ? (curl + lift) * (i === 0 || i === 5 ? 0.28 : 1) : 0
    v[1] += bend + base
    if (i >= 10 && !straw) v[1] -= 0.97 * cos(a) ** 2
    if (asta && i > 0 && i < 5) {
      // Leave the edge under the fingertips intact. Sweep the opposite
      // side up in a curl and catch the flash on the rolled piping.
      const side = sin(a), front = cos(a)
      const free = Math.min(1, Math.max(0, 2 * (side + 0.76)))
      const cheek = Math.max(0, front)
      const rise = Math.max(0, side)
      v[0] += free * side * (0.74 + 1.53 * cheek)
      v[2] += free * front * (0.48 + 1.74 * cheek)
      v[1] += free * (1.64 * rise ** 2 + 0.48 * cheek - 0.84 * sin(2 * a))
      v[3] *= i === 3 ? 2.41 : i === 2 ? 1.34 : 1
    }
    if (traveller) shapeFelt(v, a, i)
    if (straw) v[3] *= 0.46 + 0.09 * cos(18 * a + i * 0.51)
  }
  m.loft(
    felt,
    [
      [0, width - 0.23, width, 0.1, 0.52],
      [0, radius - 0.54, radius - 1, 0.1, 0.58],
      [0.32, radius, radius - 0.55],
      [0.73, radius + 0.08, radius - 0.45],
      [0.99, radius - 0.27, radius - 0.68],
      [1, width + 0.43, width + 0.95],
      [1.35, width, width + 0.48, 0, 0.6],
      [height * 0.63, width - 0.06, width + 0.32],
      [height - 0.73, width - 0.48, width + 0.06],
      [height, width - 1.36, width - 0.69],
      [height + 0.06, width - 2.47, width - 1.78],
      [height - 0.46, width - 3.31, width - 2.69, 0, 0.68],
      [height - 0.54, 1.11, 2.21, 0, 0.79],
    ],
    72,
    shape,
  )
  m.loft(
    band,
    [
      [base + 1.1, width + 0.12, width + 0.61],
      [base + 1.47, width + 0.25, width + 0.72],
      [base + 3.06, width + 0.25, width + 0.67],
      [base + 3.39, width + 0.1, width + 0.53],
    ],
    40,
  )
  m.loft(
    edge,
    [
      [base + 2.81, width + 0.31, width + 0.81],
      [base + 3.13, width + 0.3, width + 0.79],
    ],
    40,
  )
  if (straw) {
    plait(m, width, radius, base, height)
    gardenBow(m, base, width, radius)
    // Pin the small spray to the outside of the ribbon.
    for (let j = 0; j < 4; j++) {
      const angle = -0.99 + (j - 1.5) * 0.146
      const x = (width + 0.85) * sin(angle),
        z = (width + 1.2) * cos(angle)
      m.oval(j % 2 ? 0x486436 : 0x789145, x, base + 2.38, z, 1.34, 0.92, 2.36, 0.37)
      flower(m, x - 0.71, base + 3.02 + (j % 2) * 1.29, z + 1.34, j % 2 ? 0xffb633 : silk, j === 2 ? 1.04 : 0.74)
    }
  }
}
function flower(m, x, y, z, c, size) {
  for (let j = 0; j < 6; j++) {
    const t = (j * PI) / 3
    m.oval(c, x + size * cos(t), y + size * sin(t), z + 0.32 * cos(t), size, 0.53 * size, 0.54 * size, t, 8)
  }
  m.oval(0xe98d33, x, y, z + 0.31, 0.7 * size, 0.7 * size, 0.63 * size)
}
export function plume(head, part) {
  const m = part(head, 'Ostrich plume')
  // Short barbs fan out from a curved rachis. A notch in the trailing
  // edge breaks up the outline at game scale.
  const curve = (t) => [-5.32 - 20.39 * t, 14.23 + 8.14 * sin(2.46 * t) + 1.29 * t, 7.58 - 6.77 * t]
  const gold = new Color(0xf6a84b),
    cream = new Color(0xffebad)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 38; i++) {
      const t = i / 38,
        p = curve(t),
        e = curve(t + 0.098 * (1 - t))
      const notch = (i === 25 && side < 0) || (i === 29 && side > 0)
      const width = side * (0.18 + 3.29 * sin(PI * t) ** 0.77) * (notch ? 0.41 : 1 + 0.063 * cos(i * 1.36))
      m.stroke(
        gold.clone().lerp(cream, 0.4 + 0.35 * t + 0.21 * sin(i * 13) + side * 0.19),
        [
          [...p, 0.36],
          [e[0] - 0.56, e[1] + 0.56 * width, e[2], 1],
          [e[0] - 1.66, e[1] + width, e[2] - 0.94 * width, 0.1],
        ],
        0.51,
        [0, 0, 1],
        0.27,
        4,
      )
    }
  }
  m.stroke(
    silk,
    Array.from({ length: 8 }, (_, i) => [...curve(i / 7), 1 - i / 9]),
    0.2,
  )
  // Pleat both loops of the black ribbon around the pinned rosette.
  for (const side of [-1, 1]) {
    head.grid(9, 14, (j, i) => {
      const v = j / 4 - 1, u = i / 13
      const a = -0.668 + side * (0.05 + u * (0.43 + 0.035 * v))
      const fold = sin(2.7 * PI * v + u + side)
      const r = 10.16 + 0.91 * sin(u * 2.83) + 0.25 * fold + 0.48 * u
      const y = 14.25 + v * (0.71 + 1.28 * u) - 0.46 * side * u
      const colour = j === 8 ? 0x765455 : i === 13 ? 0x191319 : 0x3e2a35
      return head.vertex(colour, r * sin(a), y, (r + 0.4) * cos(a), 0.91 - 0.42 * fold)
    }, false)
  }
  flower(head, -6.72, 14.43, 8.44, 0xb82733, 1.29)
  // The barbs bend with the shaft, with no movement at the pin.
  const rest = Float32Array.from(m.vertices)
  const weight = new Float32Array(rest.length / 3)
  for (let i = 0; i < weight.length; i++) {
    const u = Math.min(1, Math.max(0, (-rest[3 * i] - 5.32) / 21.1))
    weight[i] = u * u
  }
  let lastBend, lastTurn
  return (bend, turn) => {
    if (lastBend === bend && lastTurn === turn) return
    lastBend = bend
    lastTurn = turn
    const position = m.geometry.attributes.position
    for (let i = 0; i < weight.length; i++) {
      const h = weight[i] * bend
      position.setXYZ(i, rest[3 * i] - 0.19 * h, rest[3 * i + 1] + h, rest[3 * i + 2] + weight[i] * turn)
    }
    position.needsUpdate = true
    m.geometry.boundingSphere = null
  }
}
export function medallion(head, x, y, z) {
  head.oval(dusk, x, y, z, 1.49, 1.56, 0.29)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    head.oval(brass, x + 1.18 * cos(a), y + 1.18 * sin(a), z + 0.28, 0.57, 0.24, 0.27, a, 7)
  }
  head.oval(brass, x, y, z + 0.41, 0.51, 0.51, 0.29)
}

export function insignia(head) {
  const name = head.userData.profile
  switch (name) {
    case 'Kat':
      head.oval(dusk, -1.73, 17.36, 0, 0.68, 1.15, 0.68, 0.16)
      break
    case 'Ines':
    case 'Dell':
      medallion(head, 0, 12.99, 8.88)
      for (const s of [-1, 1])
        for (let j = 0; j < 2; j++)
          head.stroke(
            brass,
            [
              [s * 1.42, 12.81 + 0.57 * j, 8.86],
              [s * 3.04, 12.89 + 0.61 * j, 8.17],
              [s * (4.51 + j * 0.96), 13.27 + 0.85 * j, 7.04 - j, 0.08],
            ],
            0.24,
          )
      break
    case 'Noor': {
      // Bias folds from the temples gather into the tucked corner at
      // the nape. Keep the front shallow to leave the part in the light.
      const olive = 0x3a4025
      const wrap = [
        [-5.6, 5.39, 3.56, -4.56],
        [-2.6, 7.82, 5.12, -5.04],
        [0.8, 8.58, 6.46, -4.76],
        [3.2, 9.12, 7.54, -4.49],
        [6.4, 9.28, 8.67, -4.23],
        [9.6, 9.39, 9.18, -3.75],
        [12.4, 8.86, 8.84, -3.02],
        [14.76, 7.91, 8.31, -2.32],
        [16.12, 5.28, 6.43, -1.54],
        [16.67, 2.97, 4.12, -1.48],
        [16.96, 0.3, 0.36, -1.6],
      ]
      head.fabric = [0.63, 0, 0.81]
      head.loft(olive, wrap, 64, (v, a, i) => {
        const gather = sin(PI * i / (wrap.length - 1))
        const back = (1 - cos(a)) / 2
        const seam = 3 * a + 0.42 * i
        const ridge = cos(5 * a - 0.84 * i + sin(seam)) + 0.37 * cos(9 * a + 0.64 * i)
        const pinch = gather * (0.28 + 0.59 * back) * ridge
        v[0] += pinch * sin(a) - 0.38 * gather + 1.32 * gather * sin(a) ** 3 * back
        v[1] += (1.07 * sin(a) + 0.46 * ridge) * gather
        v[2] += pinch * cos(a)
        v[3] *= 0.94 + 0.32 * gather * ridge
      })
      for (const s of [-1, 1]) {
        const edge = [
          [0, 15.64, 5.14, 0.69],
          [4.98 * s, 14.51 + s * 0.66, 4.39],
          [7.68 * s, 11.63, 3.72],
          [8.4 * s, 7.16, 2.9, 1.24],
          [7.45 * s, 2.19, 2.7, 1.13],
          [5.35 * s, -1.21, 3.9],
          [2.86 * s, -3.54, 5.54],
          [0.58 * s, -4.55, 6.27, 0.83],
        ]
        // A turned hem above the brow. The second fold is tucked
        // farther back on the cheek so the spectacles stay clear.
        head.stroke(0x282f1a, edge, 1.47)
        const fold = edge.slice(0, 7).map(([x, y, z, w = 1], i) =>
          [x + s * 0.92 * sin(PI * i / 6), y + 1.31 - 0.31 * i, z - 1.46, w * (i === 6 ? 0.17 : 1)])
        head.stroke(0x51582e, fold, 1.32)
        head.stroke(0x777843, edge.map(([x, y, z, w = 1]) => [x, y, z + 1.33 * w, w]), 0.29)
        // Two diagonal tucks turn the lower edge around her hair.
        for (let i = 0; i < 2; i++) {
          const h = i * 2.38
          head.stroke(i ? 0x545631 : 0x646238, [
            [s * 8.46, 10 + h, 1.4, 0.08],
            [s * 9.12, 7.8 + h, -4.4, 0.7],
            [s * 8.34, 5.36 + h, -8.1, 1.12],
            [s * 6.26, 2.91 + h, -10.4],
            [s * 2.98, 0.91 + h, -11.54, 0.62],
            [-s * 1.27, -0.65 + h, -11.31, 0.12],
          ], 0.79)
        }
        // Let the two corners of the kerchief turn back on themselves.
        // The longer point lies over the blouse, the other folds outward.
        const start = head.vertices.length / 3
        const rows = [
          [0.42, -4.49, 6.7, 0.56, 0.02],
          [1.29, -5.78, 8.07, 1.22, 0.25],
          [2.24, -7.19, 9.26, 1.87, 0.57],
          [2.68, -8.71, 9.75, 1.91, 0.89],
          [3.16, -9.95, 10.1, 1.29, 1],
          [3.04, -11.06, 10.26, 0.05, 1],
        ]
        const silk = (u) => rows.map(([x, y, z, width, turn]) => [
          s * (x + width * u + turn * s * 0.29),
          y + turn * (s * 1.04 + u * 0.85),
          z + width * (0.51 * (1 - Math.abs(u - 0.19)) - u * turn * s * 0.21),
        ])
        const pleat = [-1, -0.39, 0.19, 0.84, 1].map(silk)
        for (const [i, tone] of [0x32351c, 0x626332, 0x414824, 0x79733d].entries())
          head.panel(tone, rows.map((_, j) => [pleat[i][j], pleat[i + 1][j]]))
        head.stroke(0x7f753b, pleat[2], 0.13)
        head.stroke(0x282916, pleat[0], 0.17)
        ;(head.userData.kerchief ??= []).push([start, head.vertices.length / 3])
      }
      head.oval(0x383e21, 0, -4.58, 6.64, 1.96, 1.61, 1.44)
      head.fabric = null
      medallion(head, 0.36, -4.74, 7.91)
      break
    }
    case 'Petra':
    case 'Alba':
    case 'Sora':
    case 'Edith':
      flower(head, -6.55, 11.54, 4.96, name === 'Edith' ? silk : name === 'Petra' ? 0xffafcc : 0xe0442c, 1.02)
      break
    case 'Mira':
      for (let i = -2; i <= 2; i++)
        head.stroke(
          0x563241,
          [
            [i * 1.22, 14, -2, 0.36],
            [i * 1.34, 20.3 - 0.44 * i * i, -5.28],
            [i * 1.41, 16, -9.39, 0.38],
          ],
          0.57,
        )
      break
  }
}

// Ivar's felt rolls up at the sides. Carry the binding and ribbon on the
// same surface so the fine edges stay solid when he leans into a note.
export function stageFedora(head, hair) {
  head.fabric = [0.57, 0, 0.53]
  for (const s of [-1, 1]) {
    const wave = (points, radius) => head.stroke(hair,
      points.map(([x, y, z, w]) => [s * x, y, z, w]), radius, [0, 0, 1], 0.86, 7)
    wave([[5, 10, 4, 0.8], [6.4, 8, 3.6, 1], [6, 6.2, 3.4, 0.62], [5.9, 4.1, 3.2, 0.09]], 1.39)
    wave([[3, 10.3, 6, 0.57], [4.8, 9.1, 5.6, 1], [4.07, 7.89, 6.3, 0.54], [5.26, 6.9, 5.48, 0.04]], 0.86)
    wave([[5.1, 10, -2.8, 1], [6.5, 7.3, -3.5, 1], [5.5, 5.1, -4, 0.85],
      [6, 2.9, -4.2, 0.81], [4.3, 1.6, -5.2, 0.68], [6.1, 0.9, -5.5, 0.03]], 2.14)
    wave([[3, 8, -6, 1], [4, 5, -6.6, 0.92], [2.7, 2, -6.4, 1], [3.8, -0.4, -6.2, 0.07]], 1.95)
  }
  head.fabric = null

  const first = head.vertices.length / 3
  const felt = 0x34222a, binding = 0xc27d42, wine = 0x801828
  // Height, width, depth, colour, value, brim curl, pinch.
  const rows = [
    [9.56, 7.96, 8.42, felt, 0.37],
    [9.41, 12.7, 11.68, felt, 0.44, 0.87],
    [9.67, 13.27, 12.12, felt, 0.62, 1],
    [9.81, 13.42, 12.24, binding, 0.82, 1],
    [10.04, 13.36, 12.22, binding, 1, 1],
    [10.2, 13.11, 12.01, felt, 1.2, 0.98],
    [10.35, 9, 9.24, felt, 0.61, 0.09],
    [10.56, 8.61, 8.95, wine, 0.44],
    [10.94, 8.66, 8.97, wine, 1],
    [11.36, 8.63, 8.96, wine, 0.79],
    [11.53, 8.58, 8.92, wine, 0.57],
    [11.78, 8.67, 9.02, wine, 1.34],
    [12.56, 8.52, 8.86, wine, 1.08],
    [12.77, 8.39, 8.72, 0xbe4737, 1],
    [12.91, 8.21, 8.55, felt, 0.64],
    [14.03, 8.19, 8.49, felt, 0.84, 0, 0.54],
    [15.78, 8.08, 8.45, felt, 0.94, 0, 1.34],
    [17.47, 7.86, 8.2, felt, 1.23, 0, 1.22],
    [19.08, 7.16, 7.91, felt, 1.78, 0, 0.91],
    [19.07, 6.38, 7.33, felt, 1.36, 0, 0.62],
    [17.39, 5.33, 6.92, felt, 0.41, 0, 0.41],
    [15.51, 4.52, 5.81, felt, 0.26],
    [15.62, 3.96, 4.94, felt, 0.49],
    [16.13, 2.43, 4.3, felt, 0.61],
    [16.31, 1.12, 3.21, felt, 0.78],
  ]
  head.grid(rows.length, 48, (r, i, a) => {
    const [y, w, d, color, shade, curl = 0, pinch = 0] = rows[r]
    const u = sin(a), v = cos(a)
    const crease = pinch * Math.exp(-(((v - 0.78) / 0.15) ** 2))
    const roll = 2.08 * u * u - 0.19 * v - 0.63 * u + 0.64 * sin(2 * a)
    const x = u * (w - crease - 1.84 * pinch * v)
    return head.vertex(color, x, y + 0.046 * x + curl * roll + pinch * (1.49 * v - 0.26 + 0.39 * u) - 0.55 * crease,
      (d - crease) * v, shade * (1 - 0.52 * crease))
  }, true, true)
  // The two folded ends follow the ribbon around the right temple.
  // A tight wrap hides the joins behind a small brass stud.
  head.fabric = [0.43, 0, 0.69]
  const tie = (a, rise, lift) => {
    const x = (8.59 + lift) * sin(a)
    return [x, 11.86 + 0.046 * x + rise, (8.88 + lift) * cos(a)]
  }
  const temple = 1.17
  for (const side of [-1, 1]) {
    head.grid(15, 7, (r, i) => {
      const t = r * PI / 14, across = (i - 3) / 3
      const turn = sin(t), tuck = sin(2 * t)
      const pleat = cos(across * 5) * turn
      const a = temple + side * (0.06 + 0.49 * turn)
      const rise = across * (0.57 + 1.02 * turn) + 0.76 * turn + 0.08 * side
      const lift = 0.14 + 1.03 * turn + 0.57 * tuck + 0.19 * pleat
      return head.vertex(i === 0 || i === 6 ? 0xe69556 : 0x881d30,
        ...tie(a, rise, lift), 1.06 + 0.54 * tuck + 0.29 * pleat)
    }, false)
  }
  head.grid(6, 7, (r, i) => {
    const u = (i - 3) / 3, v = r / 5
    return head.vertex(0x982634, ...tie(temple + u * 0.092, v * 2.24 - 1.04,
      0.94 - 0.38 * u * u - 0.21 * cos(v * 2 * PI)), 1.13 - 0.57 * u * u)
  }, false)
  head.fabric = null
  head.oval(0x4a1721, ...tie(temple, 0.08, 1.11), 0.52, 0.97, 0.75, 0, 10)
  head.oval(brass, ...tie(temple, 0.08, 1.47), 0.45, 0.69, 0.53, 0, 10)
  head.userData.headband = [first, head.vertices.length / 3]
}
