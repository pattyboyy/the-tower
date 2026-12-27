import { Quaternion, Vector3 } from 'three'
import { PI, sin, cos, windowed, gold, ink, ivory, sides, box } from './workshop.js'

// The hair is attached at the nape, but the lower lengths hang against
// the jacket. Solve in torso space so a nod doesn't lift the ribbon.
export function postalBraid(body, head, part, hair) {
  const length = 6.7
  const locks = Array.from({ length: 3 }, (_, i) => {
    const piece = part(body, 'Plait ' + (i + 1))
    piece.fabric = [0.58, -0.28, 0.48]
    for (let band = 0; band < 3; band++) {
      // Weave the three strands directly. Bake the copper glint into
      // the outer ridge instead of adding a second tube to each lock.
      piece.grid(17, 8, (j, k, angle) => {
        const f = j / 16,
          t = i + f,
          a = 2 * PI * (t + band / 3)
        const size = 1.12 - 0.128 * t
        return piece.vertex(
          [hair, 0x672f1b, 0x4f2219][band],
          (1.46 * sin(a) - 1.39 * sin(angle)) * size,
          -f * length,
          (0.89 * sin(2 * a) + 1.25 * cos(angle)) * size,
          k === 4 ? 1.56 : 0.93,
        )
      })
    }
    return piece
  })
  const last = locks[2]
  last.fabric = null
  last.loft(
    0x8c2226,
    [
      [-7.9, 1.57, 1.61],
      [-6.6, 2.11, 1.87],
      [-5.5, 1.96, 1.87],
    ],
    12,
  )
  for (const s of sides) {
    last.stroke(
      0xdf5833,
      [
        [0, -6, -1],
        [s * 2.4, -5.2, -1.8],
        [s * 3.4, -6, -2],
        [s * 2, -7, -2],
        [0, -6.7, -1.4],
      ],
      0.53,
    )
    last.stroke(
      0xb43a2a,
      [
        [0, -6, -1],
        [s * 1.8, -8, -2],
        [s * 2.7, -9.9 + 0.62 * s, -1.7, 0.51],
      ],
      0.72,
      [0, 0, 1],
      0.36,
    )
    last.stroke(
      hair,
      [
        [0, -7, 0],
        [s * 0.61, -8.6, 0],
        [s * 1.53, -10.94 + 0.4 * s, -0.36, 0.09],
      ],
      1.1,
    )
  }
  const nape = new Vector3(),
    down = new Vector3(0, -1, 0),
    vertical = new Vector3()
  const delta = new Vector3(),
    inverse = new Quaternion()
  return (time, away, working, folded) => {
    nape.set(3.34, 4.7, -6.37).applyQuaternion(head.quaternion).add(head.position)
    vertical.copy(down).applyQuaternion(inverse.copy(body.quaternion).invert())
    const motion =
      working * (windowed(away, 2.23, 2.48, 2.57, 2.85) - 0.42 * windowed(away, 2.65, 2.92, 3, 3.39))
    for (const [i, piece] of locks.entries()) {
      piece.position.copy(nape)
      const sway = 0.22 * sin(time * 2.1 - i * 0.6) + 0.41 * motion
      const dx = Math.max(-2.8, Math.min(2.8, (4.4 - nape.x) * 0.42 + length * vertical.x + sway))
      // Keep the plait clear of the collar, then let the tail follow
      // gravity as the shoulders rotate over the ledger.
      const back = [-7.31, -10.37, -11.21][i] - 0.78 * motion - 0.21 * folded
      const dz = Math.max(-5.22, Math.min(length * vertical.z - 0.24, back - nape.z))
      delta.set(dx, -Math.sqrt(length * length - dx * dx - dz * dz), dz)
      nape.add(delta)
      piece.quaternion.setFromUnitVectors(down, delta.normalize())
    }
  }
}

export function feltBeret(head) {
  const rows = [
    [9.42, 7.68, 8.22, 0, 0.59, 0],
    [10.7, 8.15, 8.7, 0, 0.87, -0.22],
    [11.02, 9.68, 9.48, 0.2, 0.78, -1.23],
    [12.9, 10.33, 9.95, 0.29, 1, -1.92],
    [14.41, 9.67, 9.23, 0.1, 1.08, -2.04],
    [16.14, 6.32, 6.46, 0, 1, -1.96],
    [16.81, 3.3, 3.44, 0, 0.93, -1.52],
    [17, 0.76, 0.86, 0, 1, -1.4],
  ]
  // Press two long hollows into the crown. Roll the fuller side over
  // the band, leaving the forehead flat for the brass post horn.
  const hollow = (x) => Math.exp(-x * x)
  const gathered = [0, 0, 0.28, 0.74, 1, 0.87, 0.45, 0]
  const seam = (v, a, j) => {
    const fold = sin(5 * a + 0.4 * j)
    v[1] += v[0] * (j < 2 ? 0.04 : 0.16) + 0.18 * fold
    const left = (1 - sin(a)) * 0.5
    const pull = gathered[j] * Math.min(1, Math.max(0, (9.2 - v[2]) / 3.4))
    const d = v[0] + 0.57 * v[2] + 1.46
    const crease = hollow((d - 4.1) / 2.06) + hollow((d + 4.7) / 1.88)
    v[0] -= pull * 2.23 * left
    v[1] += pull * (0.94 - 1.41 * crease - 1.89 * left)
    v[3] *= (1 + 0.06 * fold) * (1 + pull * (0.26 - 0.77 * crease))
  }
  head.loft(0x1e362f, rows, 54, seam)
  head.loft(
    0x32232a,
    [
      [9.18, 7.87, 8.46],
      [10.05, 7.98, 8.64],
    ],
    30,
    seam,
  )
  for (let i = 0; i < 6; i++) {
    const a = PI * (i / 3 + 0.11)
    const path = rows.map(([y, w, d, z, , x], j) => {
      const v = [w * sin(a) + x, y, z + d * cos(a), 1]
      seam(v, a, j)
      return v
    })
    head.stroke(0x344939, path.slice(3), 0.095)
  }
  head.oval(0x2a3b3b, -1.42, 16.97, 0, 0.86, 0.76, 0.94)
  head.stroke(
    0x455e59,
    [
      [-1.42, 17, 0],
      [-1.62, 18.1, 0],
      [-1.22, 18.96, 0, 0.59],
    ],
    0.48,
  )
}

export function stampTrim(stamp) {
  // Scallop the lacquer around the grip. The eight flutes die into a turned
  // brass lip at the top and a narrower band above the thumb.
  stamp.fabric = [0.22, 0.24, 0.18]
  stamp.loft(
    0x8a141a,
    [
      [1.52, 1.52, 1.52],
      [2.05, 2.08, 2.08],
      [2.39, 2.44, 2.44],
      [3.01, 2.87, 2.87],
      [4.01, 3.08, 3.08],
      [4.92, 2.99, 2.99],
      [5.5, 2.68, 2.68],
      [6.04, 2.15, 2.15],
      [6.36, 1.51, 1.51],
    ],
    32,
    (v, a, i) => {
      const flute = 0.5 + 0.5 * cos(a * 8)
      const depth = Math.min(1, i / 3, (8 - i) / 2) * flute ** 2
      v[0] *= 1 - depth * 0.076
      v[2] *= 1 - depth * 0.076
      v[3] *= 1.42 - 0.91 * depth
    },
  )
  stamp.fabric = [0.3, 0.52, 0.14]
  const ring = (color, profile) => stamp.loft(color, profile.map(([y, r]) => [y, r, r]), 24)
  ring(0x572221, [[1.53, 1.62], [2.03, 2.18]])
  ring(0xc98b42, [[1.95, 2.12], [2.06, 2.29], [2.27, 2.38]])
  ring(0x632722, [[5.69, 2.63], [5.84, 2.53], [6.21, 2.01]])
  ring(0xbf813b, [[5.86, 2.48], [5.98, 2.36], [6.12, 2.18], [6.39, 1.81]])
  ring(gold, [[6.34, 1.82], [6.49, 1.79], [6.54, 1.43]])
  stamp.oval(ink, 0, 6.49, 0, 1.43, 0.13, 1.43, 0, 8)
  stamp.oval(gold, 0, 6.62, 0, 0.61, 0.08, 0.61, 0, 7)
  for (const y of [-3.38, 1.28])
    stamp.loft(
      0xb78744,
      [
        [y, 1.76, 1.76],
        [y + 0.36, 1.76, 1.76],
      ],
      16,
    )
  for (let i = 0; i < 16; i++) {
    const a = (PI * i) / 8
    box(stamp, 0x503229, 4.06 * sin(a), -5.14, 4.06 * cos(a), 0.32, 0.46, 0.32)
  }
  stamp.fabric = null
}

// Each exposed end has folded triangles. The binding runs just above the
// paper so the same model can flatten with the parcel after the handoff.
export function wrapping(m) {
  const string = 0xe8bb7d
  m.fabric = [0.76, 0, 0.51]
  m.loft(
    0xbd7945,
    [
      [-7, 10.54, 7.09, 0, 0.64],
      [-6.56, 11, 7.5, 0, 0.83],
      [5.9, 11, 7.5],
      [6.68, 10.97, 7.44, 0, 1.04],
      [7, 10.55, 7, 0, 1.22],
    ],
    16,
    (v, a) => {
      const u = sin(a),
        w = cos(a)
      v[0] /= Math.max(0.45, Math.abs(u) ** 0.935)
      v[2] /= Math.max(0.45, Math.abs(w) ** 0.935)
    },
  )
  for (const s of sides) {
    for (const end of sides) {
      m.panel(end < 0 ? 0xa5643d : 0xc18251, [
        [
          [10.79 * s, -6.38, 6.83 * end],
          [10.79 * s, 6.38, 6.83 * end],
        ],
        [
          [11.06 * s, -0.75, 0.62 * end],
          [11.06 * s, 0.75, 0.62 * end],
        ],
      ])
      for (const z of sides)
        m.stroke(
          0x693821,
          [
            [10.89 * s, end * 6.29, z * 6.86],
            [11.05 * s, end * 3.06, z * 3.87],
            [11.1 * s, 0, z * 0.3, 0.6],
          ],
          0.15,
        )
    }
    for (const z of sides) {
      box(m, 0x95572f, s * 6, 0, 7.46 * z, 1.38, 13.36, 0.15)
      box(m, string, s * 6, 0, 7.52 * z, 0.68, 13.74, 0.46)
      box(m, string, s * 6, z * 7, 0, 0.68, 0.5, 15.2)
    }
    box(m, string, 11.08 * s, 0, 0, 0.39, 13.82, 0.69)
    m.oval(0xbc8742, 6 * s, 7.44, 0, 0.81, 0.62, 0.93, 0, 7)
    m.stroke(
      string,
      [
        [6 * s, 7.6, 0],
        [7.9 * s, 8.14, -0.76],
        [8.14 * s, 8.02, 0.58],
        [6 * s, 7.7, 0],
        [6.65 * s, 8.1, 2.1, 0.42],
      ],
      0.27,
    )
  }
  box(m, string, 0, 7.13, 0, 22.28, 0.45, 0.7)
  box(m, string, 0, -7.04, 0, 22.28, 0.36, 0.7)
  box(m, 0x8c492e, 0, 7.26, 0, 10.42, 0.23, 11.64)
  box(m, 0xf2dcac, 0, 7.4, 0, 10.14, 0.24, 11.29)
  box(m, 0xa74833, 0, 7.56, -4.46, 8.72, 0.1, 0.43)
  for (const [y, w] of [
    [-2.29, 5.44],
    [-1, 3.52],
    [1.71, 6.52],
    [3.18, 4.77],
  ])
    box(m, 0x665141, 0.85 - w * 0.22, 7.56, y, w, 0.1, 0.29)
  for (const [c, z] of [
    [0x9a3b32, -5],
    [0x2f6d6a, -1.9],
  ]) {
    box(m, ivory, 8.49, 7.07, z, 3.12, 0.24, 2.86)
    box(m, c, 8.49, 7.21, z, 2.56, 0.16, 2.36)
  }
  for (const s of sides) {
    box(m, 0x95291f, 0, 0, 7.54 * s, 8.4, 4.3, 0.15)
    box(m, ivory, 0, 0.55, 7.64 * s, 5.2, 0.58, 0.12)
    box(m, ivory, -0.74, -0.66, 7.64 * s, 3.72, 0.32, 0.12)
  }
  m.fabric = null
}

export function impression(seal) {
  for (const r of [2.26, 3.12])
    seal.grid(2, 32, (j, i, a) => {
      const d = r + j * (r > 3 ? 0.54 : 0.29)
      return seal.vertex(0x9b2019, d * sin(a), 0, d * cos(a), 0.88 + 0.14 * cos(i * 5))
    })
  for (const s of sides) box(seal, 0xa4221b, 0, 0, s * 0.67, 3.96, 0.09, 0.55)
}

export function envelopes(bundle, letter) {
  // Show one flap above the binding. A few unfolded corners peep
  // around the sheet in his other hand.
  for (const s of sides) {
    bundle.stroke(
      0x966b4c,
      [
        [s * 7, 4.5, 2.18],
        [s * 2.9, 1.2, 2.21],
        [0, -1, 2.23],
      ],
      0.13,
    )
    letter.stroke(
      0xc4aa7a,
      [
        [s * 6.85, 4.41, -0.36],
        [s * 3, 1, -0.38],
        [0, -0.44, -0.36],
      ],
      0.13,
    )
  }
  box(bundle, 0x9f4639, 0, 0, 2.29, 1.29, 10.61, 0.22)
  box(bundle, 0xa43830, 0, 1, 2.45, 2.37, 0.71, 0.45)
  box(bundle, 0x426858, 5, 2.86, 2.18, 2.1, 2.47, 0.18)
  box(letter, 0xe6a658, 4.8, 2.4, 0.37, 1.5, 1.39, 0.1)
  letter.grid(2, 16, (j, i, a) => {
    const r = 1 + j * 0.24
    return letter.vertex(0x3e3d43, 3.32 + r * sin(a), 1.87 + r * cos(a), 0.46)
  })
  for (const k of [0, 1]) box(letter, 0x5e5752, 1.04, 1.58 + 0.65 * k, 0.43, 2.5, 0.19, 0.1)
}

export function fittings(frame, drawer, x, z) {
  for (const s of sides) {
    for (const q of sides) {
      const u = x + s * 9,
        v = z + q * 13
      frame.fabric = [0.49, 0.12, 0.23]
      frame.loft(
        0x382d28,
        [
          [3, 1.15, 1.15, v, 0.69, u],
          [5.29, 1.35, 1.35, v, 1, u],
        ],
        8,
      )
      frame.loft(
        ink,
        [
          [-1.11, 2.12, 2.12],
          [-0.79, 2.36, 2.36],
          [0.79, 2.36, 2.36],
          [1.11, 2.12, 2.12],
        ],
        12,
        (p) => {
          const a = p[1]
          p[1] = 2.39 + p[0]
          p[0] = u + a
          p[2] += v
        },
      )
      frame.fabric = [0.38, 0.52, 0.21]
      frame.oval(0xc9965c, u + 1.12 * s, 2.37, v, 0.25, 1.16, 1.16, 0, 7)
      box(frame, 0x756143, x + s * 10.51, 28, z + q * 14.81, 0.6, 44, 0.72)
      box(frame, 0xb17c48, x + s * 11.81, 52.52, z + q * 16.18, 1.51, 3.12, 1.72)
    }
    frame.fabric = null
    box(frame, 0x1a3835, x + 9.1 * s, 29, z + 15.21, 1.27, 41.9, 0.83)
    box(frame, 0x5a8175, x + 8.82 * s, 29, z + 15.67, 0.43, 41.74, 0.22)
    box(frame, 0xb57b47, x + 12.36 * s, 53.42, z, 0.47, 0.58, 33.72)
    box(frame, 0x623c29, x + 12.36 * s, 51.7, z, 0.53, 0.41, 33.68)
    box(frame, 0x27403c, x + 11.23, 22.49 + 14.43 * s, z, 0.31, 0.5, 25)
  }
  for (const y of [8.67, 32.57, 34.14, 47.29]) box(frame, 0x234038, x, y, z + 15.58, 16, 0.65, 0.38)
  for (let j = 0; j < 4; j++) {
    box(frame, 0x1f3734, x, 25 - j * 2.35, z + 15.44, 11, 0.77, 0.62)
    box(frame, 0x5c8372, x, 25.5 - j * 2.35, z + 15.69, 11.4, 0.44, 0.61)
  }
  frame.fabric = [0.44, 0.46, 0.26]
  box(frame, 0x94663c, x, 41, z + 15.5, 9.4, 4.92, 0.68)
  box(frame, 0x322c23, x, 41, z + 15.87, 8.11, 3.94, 0.17)
  box(frame, 0xd4bb82, x, 41, z + 16, 7.55, 2.95, 0.16)
  box(frame, 0x735037, x, 41, z + 16.17, 3.83, 0.52, 0.19)
  frame.fabric = null
  // A brass label pull on each filing drawer. Fold the hood out over
  // the recess, with a dark underside and a narrow worn lip.
  for (const y of [15, 30]) {
    const face = x + 11.28
    box(frame, 0x193530, face - 0.21, y, z, 0.39, 6.29, 13.31)
    box(frame, 0x805132, face, y, z, 0.41, 5.33, 12.72)
    box(frame, 0x392a23, face + 0.26, y, z, 0.17, 4.21, 9.45)
    box(frame, y === 15 ? 0xe6c386 : 0xe2d4ae, face + 0.38, y - 0.54, z, 0.13, 1.98, 8.57)
    box(frame, 0x735442, face + 0.49, y - 0.57, z - 0.68, 0.11, 0.31, 4.44)
    for (const side of sides)
      frame.oval(0xedbe75, face + 0.2, y, z + 5.49 * side, 0.24, 0.41, 0.41, 0, 6)
    frame.fabric = [0.32, 0.46, 0.22]
    const lip = [[0.14, 2.62, 0.82], [1.22, 2.36, 1.23], [1.94, 1.6, 1],
      [2.02, 0.66, 0.68], [1.8, 0.53, 0.45], [0.27, 1.41, 0.34]]
    frame.grid(lip.length, 9, (row, i) => {
      const [depth, height, shade] = lip[row]
      const v = (i - 4) / 4
      return frame.vertex(0xaf7c42, face + depth * (1 - v ** 4), y + height - 0.55 * v * v,
        z + 5.06 * v, shade)
    }, false)
    frame.fabric = null
  }
  drawer.fabric = [0.32, 0.43, 0.18]
  for (const s of sides) drawer.oval(0x9a6643, x + 12, 46.1, z + 2 + 3.64 * s, 0.62, 1.35, 1.35, 0, 7)
  drawer.stroke(
    gold,
    [
      [x + 12, 46.1, z - 1.65],
      [x + 13.4, 46.4, z - 1.3],
      [x + 13.4, 46.4, z + 5.3],
      [x + 12, 46.1, z + 5.65],
    ],
    0.54,
  )
  drawer.fabric = null
}

export function ledger(book) {
  box(book, 0x54222a, 0, -0.14, 0, 14.2, 0.65, 16.45)
  for (const s of sides) {
    const arch = (f) => 0.92 + 0.55 * sin(PI * f) - 0.28 * (1 - f)
    // Ink follows the curved paper as a flat strip.
    const line = (color, stops, z, width, jitter) =>
      book.grid(
        2,
        stops.length,
        (edge, i) => {
          const f = stops[i]
          return book.vertex(color, s * 6.42 * f, arch(f) + 0.085, z + width * edge + jitter(i))
        },
        false,
      )
    box(book, 0xd3af76, 3.29 * s, 0.32, 0, 6.52, 0.81, 15.68)
    book.grid(
      2,
      10,
      (j, i) => {
        const f = i / 9
        return book.vertex(0xf4dfb6, s * (0.06 + 6.42 * f), arch(f), j ? 7.81 : -7.81, 0.78 + 0.22 * f)
      },
      false,
    )
    for (let j = 0; j < 7; j++) {
      const z = j * 1.91 - 5.85
      const end = 0.59 + 0.19 * cos(17 * j * s)
      line(j ? 0x777673 : 0xa24d3c, [0.12, 0.3, 0.5, 0.75, 0.96], z, 0.16, () => 0)
      if (j && j < 5) line(0x424146, [0.17, 0.26, 0.35, end], z - 0.62, 0.27, (k) => 0.19 * sin(k * 4 + j))
    }
  }
  book.stroke(
    0x2e2426,
    [
      [5.21, 1.73, -5.2],
      [4.31, 1.86, 0.5],
      [3.38, 1.91, 5.24],
    ],
    0.38,
  )
  book.stroke(
    gold,
    [
      [3.38, 1.91, 5.24],
      [3.18, 1.9, 6.39, 0.08],
    ],
    0.36,
  )
}
