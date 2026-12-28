import { Quaternion, Vector3, Euler } from 'three'
import { ease, grip, sin, cos, gold, ink, PI, hoop, stripe, sides, lerp, windowed } from './workshop.js'

export function livery(head, body, hair) {
  // A raised velvet crown with a narrow cord, divided into six gores.
  const wine = 0x531727,
    braid = 0xc78440,
    midnight = 0x351726
  const crown = head.vertices.length
  const padding = [0, 0, 0.19, 0.32, 0.37, 0.48, 0.83, 1, 0.82, 0.54, 0.3]
  head.loft(
    wine,
    [
      [9.9, 7.6, 8.63],
      [10.45, 8.18, 8.96],
      [11.05, 8.17, 8.83],
      [15.25, 8.71, 9.36],
      [16.15, 8.64, 9.21],
      [16.48, 8.19, 8.74],
      [16.64, 7.04, 7.51],
      [16.81, 5.36, 5.72],
      [16.92, 3.18, 3.4],
      [16.76, 1.51, 1.6],
      [16.52, 0.86, 0.92],
    ],
    48,
    (v, a, row) => {
      // Press six seams into the velvet. The padding rounds up between
      // them and draws back down under the brass button.
      const seam = (0.5 - 0.5 * cos(6 * a)) ** 6
      const fullness = padding[row]
      v[3] *= 1 + fullness * (0.22 * cos(6 * a) - 0.35 * seam)
      if (row >= 5) v[1] += fullness * (0.14 - 0.36 * seam)
      if (row >= 9) v[3] *= 0.64
    },
  )
  stripe(head, midnight, 10.11, 8.25, 9.02, 1.67)
  stripe(head, gold, 10, 8.26, 9.07, 0.38)
  stripe(head, braid, 11.7, 8.41, 9.09, 0.24)
  stripe(head, gold, 15.62, 8.78, 9.42, 0.53)
  head.oval(midnight, 0, 16.87, 0, 1.52, 0.36, 1.52)
  head.oval(braid, 0, 17.12, 0, 1.31, 0.39, 1.31)
  head.oval(gold, 0, 17.36, 0, 0.92, 0.38, 0.92)
  // A double cord slung between the two studs below the badge.
  for (const s of sides) {
    const path = Array.from({ length: 35 }, (_, i) => {
      const a = (i - 17) * 0.05
      const coil = 0.125 * s
      return [
        8.48 * sin(a),
        10.91 + 1.08 * a * a + coil * cos(i * 2.16),
        (9.29 + coil * sin(i * 2.16)) * cos(a),
      ]
    })
    head.stroke(s < 0 ? braid : gold, path, 0.14, undefined, 1, 5, 48)
  }
  head.oval(midnight, 0, 13.42, 9.17, 2.26, 2.05, 0.47)
  hoop(head, gold, 0, 13.37, 9.63, 1.78, 0.2, 1.78)
  head.stroke(
    gold,
    [
      [-1.11, 13.47, 9.76],
      [0, 14.3, 9.8],
      [1.1, 13.5, 9.76],
    ],
    0.27,
  )
  head.oval(gold, 0, 12.95, 9.81, 0.43, 0.7, 0.25)
  for (const s of sides) head.oval(gold, s * 6.21, 11.68, 5.99, 0.54, 0.65, 0.49, 0, 8)
  // Lift the whole front edge above the forelock. The six seams and the
  // badge must follow the velvet when he bends over the pad.
  for (let j = crown; j < head.vertices.length; j += 3) {
    const x = head.vertices[j],
      z = head.vertices[j + 2]
    head.vertices[j + 1] += 1.05 + 0.221 * z - 0.054 * x
  }
  forelock(head, hair)
  collar(body, wine, midnight, braid)
  waistClasp(body, wine, midnight, braid)
  for (const s of sides) {
    shoulderStrap(body, s, wine, midnight, braid)
    body.stroke(
      braid,
      Array.from({ length: 10 }, (_, i) => {
        const y = 6.2 + i * 2.71,
          x = s * (5.91 + 0.78 * ease(y, 12, 28))
        return [x, y, body.chest(x, y) + 0.09]
      }),
      0.154,
    )
  }
}

function waistClasp(body, wine, midnight, braid) {
  const at = (x, y, lift) => [x, y, body.chest(x, y) + lift]
  // The double-breasted panel laps over the centre seam down to the piping.
  const rows = Array.from({ length: 14 }, (_, j) => {
    const y = 4.24 - 0.935 * j
    const x = 0.11 + j * j * 0.0028
    return [at(x - 0.58, y, 0.04), at(x - 0.23, y, 0.21), at(x, y, 0.22), at(x + 0.45, y, 0.03)]
  })
  body.panel(0x6a1b2a, rows.reverse())
  body.stroke(0x401724, rows.map(row => row[2]), 0.16, undefined, 1, 5, 14)
  for (const s of sides) {
    // Angle the welt towards the side seam.
    const pocket = Array.from({ length: 10 }, (_, i) => {
      const x = s * (5.17 + i * 0.68), y = -1.8 + i * 0.24
      return [at(x, y - 0.5, 0.15), at(x, y - 0.33, 0.28), at(x, y + 0.42, 0.32), at(x, y + 0.5, 0.09)]
    })
    body.panel(wine, s < 0 ? pocket : pocket.reverse())
    body.stroke(midnight, pocket.map(row => row[3]), 0.28, undefined, 1, 5, 10)
    body.stroke(braid, pocket.map(row => row[1]), 0.14, undefined, 1, 5, 10)
    const keeper = [3.69, 4.15, 5.3, 6.1, 6.39].map(y => at(6.4 * s, y, 0.21))
    body.stroke(wine, keeper, 0.68, [0, 0, 1], 0.44)
    body.oval(braid, ...at(6.4 * s, 5.1, 0.49), 0.35, 0.35, 0.19, 0, 7)
  }
  // Curve the clasp over the actual folds. Its enamel carries the cap badge.
  const layers = [
    [1.12, -0.19, midnight], [1.12, 0.24, midnight],
    [1, 0.41, braid], [0.92, 0.58, gold], [0.77, 0.58, gold],
    [0.72, 0.44, midnight], [0.36, 0.49, midnight],
  ]
  const round = x => Math.sign(x) * Math.abs(x) ** 0.47
  body.grid(layers.length, 24, (j, i, a) => {
    const [r, lift, colour] = layers[j]
    return body.vertex(colour, ...at(2.6 * r * round(-sin(a)), 5 + 1.65 * r * round(cos(a)), lift))
  }, true, true)
  body.stroke(gold, [at(-1.18, 5.03, 0.61), at(0, 5.86, 0.63), at(1.18, 5.03, 0.61)], 0.23)
  body.oval(gold, ...at(0, 4.66, 0.61), 0.39, 0.55, 0.2, 0, 7)
}

function shoulderStrap(body, s, wine, midnight, braid) {
  // The velvet strap falls from the collar over the head of the sleeve.
  // The receiver arm stays raised, bunching the cloth towards the neck.
  const raised = s > 0
  const top = (x) => raised ? 34.82 - 0.049 * (x - 6) : 34.35 - 0.235 * (x - 6) - 0.043 * Math.max(0, x - 13) ** 2
  const corner = (v) => Math.sign(v) * Math.abs(v) ** 0.55
  const edge = (a, size) => {
    const x = 6.12 + (raised ? 4.46 : 5.34) * (1 + size * corner(sin(a)))
    const z = (3.39 + 0.105 * (x - 11)) * size * corner(cos(a))
    return [s * x, top(x) - 0.023 * z * z, z]
  }
  const layers = [
    [0.93, raised ? -2.48 : -1.61, midnight],
    [1, -1.14, midnight],
    [1, -0.49, wine],
    [0.98, 0, wine],
    [0.8, 0.04, wine],
  ]
  const count = 32
  body.grid(
    layers.length,
    count,
    (j, i, a) => {
      const [size, dy, colour] = layers[j]
      const [x, y, z] = edge(s * a, size)
      return body.vertex(colour, x, y + dy, z)
    },
    true,
    true,
  )
  body.stroke(gold, Array.from({ length: count + 1 }, (_, i) => edge((2 * PI * i) / count, 0.96)), 0.265)
  const x = 9.72
  const y = top(x)
  body.oval(midnight, s * x, y + 0.08, 0, 1.53, 0.32, 1.51, -s * 0.23)
  body.oval(braid, s * x, y + 0.29, 0, 1.38, 0.4, 1.38, -s * 0.23)
  body.oval(gold, s * x, y + 0.51, 0, 1.14, 0.22, 1.14, -s * 0.23)
  body.oval(braid, s * x, y + 0.65, 0, 0.79, 0.18, 0.79, -s * 0.23)
  body.oval(gold, s * x, y + 0.78, 0, 0.43, 0.17, 0.43, -s * 0.23, 7)
}

function forelock(head, hair) {
  // A soft roll between the forehead and the gold cord, combed back over the ears.
  for (let i = 0; i < 6; i++) {
    const u = i / 5
    head.stroke(
      i % 3 === 1 ? 0x614232 : hair,
      [
        [-5.52 + 0.64 * u, 8.57 + 1.63 * u, 3.86, 0.22],
        [-4.6 + 0.91 * u, 9.85 + 1.7 * u, 5.54, 0.85],
        [-2.34 + 1.78 * u, 10.22 + 2.54 * u, 7.13, 1.14],
        [0.75 + 1.3 * u, 9.86 + 2.28 * u, 7.65, 1.17],
        [3.54 + 0.64 * u, 9.57 + 2.17 * u, 6.48, 0.98],
        [5.88 + 0.15 * u, 8.71 + 1.29 * u, 4.63, 0.6],
        [6.2, 7.43, 3, 0.13],
      ],
      0.69,
      [0, 0, 1],
      1.06,
      5,
    )
  }
  for (const s of sides) {
    head.stroke(
      hair,
      [
        [s * 5.2, 10, 4.8, 0.3],
        [s * 6.2, 9.4, 4.21],
        [s * 6.54, 8.66, 3.41],
        [s * 6.4, 6.08, 2.23, 0.13],
      ],
      0.81,
    )
    head.stroke(
      0x6c5744,
      [
        [s * 5.02, 9.21, 5.41, 0.32],
        [s * 6.3, 8.87, 4.45],
        [s * 6.82, 7.9, 3.36, 0.6],
        [s * 6.49, 6, 2.4, 0.08],
      ],
      0.19,
    )
  }
}

function collar(body, wine, midnight, braid) {
  body.loft(
    midnight,
    [
      [30.7, 6.75, 6.35],
      [31.48, 7.42, 7.28],
      [35.37, 6.6, 6.15],
      [35.61, 6.28, 5.82],
      [35.72, 4.12, 4.73, 0, 0.41],
    ],
    18,
  )
  const trim = Array.from({ length: 17 }, (_, i) => {
    const a = 0.62 + (i * (2 * PI - 1.24)) / 16
    return [6.62 * sin(a), 35.31, 6.16 * cos(a)]
  })
  body.stroke(gold, trim, 0.21, [0, 1, 0], 1, 5)
  // Round the shirtfront above the two folded points.
  const bib = [
    [35.81, 3.43, 6.55],
    [33.5, 3.64, 7.53],
    [31.3, 3.24, 8.39],
    [30.61, 2.99, 8.79],
    [28.91, 0.24, 9.17],
  ]
  body.panel(
    0xc09670,
    bib.map(([y, w, z]) => [-1, -0.5, 0, 0.5, 1].map((u) => [u * w, y, z - 0.56 * u * u, 1 - 0.34 * u * u])),
  )
  body.panel(
    0x331628,
    [
      [34.45, 0.92, 7.56],
      [32.45, 0.82, 8.34],
      [30.1, 1.25, 9.08],
      [28.91, 0.14, 9.53],
    ].map(([y, w, z]) => [-1, 0, 1].map((u) => [u * w, y, z - 0.19 * u * u, 1.2 - 0.52 * u * u])),
  )
  body.oval(wine, 0, 33.65, 7.86, 1.18, 1.13, 0.53, 0, 8)
  body.stroke(
    0x8d4954,
    [
      [-0.86, 34, 8.24, 0.24],
      [0, 34.22, 8.33],
      [0.85, 34, 8.23, 0.24],
    ],
    0.14,
  )
  for (const s of sides) {
    body.panel(
      0xe8ceb0,
      [
        [35.71, 0.21, 3.6, 6.97],
        [34.36, 1.39, 3.53, 7.69],
        [32.5, 1.81, 3.21, 8.41],
        [31.51, 2.43, 2.54, 8.73],
      ].map(([y, a, b, z]) => [0, 0.6, 1].map((u) => [s * lerp(a, b, u), y, z - 0.43 * u * u, 1.03 - 0.36 * u])),
    )
    const edge = bib.map(([y, w, z]) => [s * w, y, z + 0.06])
    body.stroke(midnight, edge, 0.45)
    body.stroke(
      braid,
      edge.map(([x, y, z]) => [x, y, z + 0.39]),
      0.157,
    )
    body.stroke(
      gold,
      [
        [s * 3.47, 35.81, 6.61],
        [s * 5.62, 35.46, 3.37],
        [s * 6.53, 35.31, 1.31],
      ],
      0.21,
    )
    const curve = Array.from({ length: 10 }, (_, j) => {
      const x = s * (3.49 + j * 0.95),
        y = 28.94 + 0.44 * j
      return [x, y, body.chest(x, Math.min(29.55, y)) + 0.22 - j * 0.29]
    })
    body.stroke(0x361322, curve, 0.16, [0, 0, 1], 1, 4)
  }
  // Let the seam meet the top of the belt without running over it.
  body.stroke(
    0x401724,
    [29, 26, 23, 20, 17, 14, 11, 8, 6.2].map((y) => [0, y, body.chest(0, y) + 0.09]),
    0.15,
    [0, 0, 1],
    1,
    5,
  )
}

// He keeps a sharpened pencil above the free ear. The pen and pad
// remain on the counter while he removes it to discuss the recording.
export function deskPencil(root, part, body, head) {
  const pencil = part(root, 'Yellow pencil')
  const edge = (a, b, c, r) =>
    pencil.stroke(
      c,
      [
        [0, 0.32 * (a - 3), a - 3],
        [0, 0.32 * (b - 3), b - 3],
      ],
      r,
    )
  edge(-7.9, 7.86, 0xe69929, 0.51)
  edge(-8.8, -7.87, gold, 0.57)
  edge(-9.8, -8.83, 0xcb5746, 0.51)
  pencil.stroke(
    0xffdda6,
    [
      [0, 1.55, 4.84],
      [0, 2.09, 6.53, 0.23],
    ],
    0.52,
  )
  edge(9.51, 10.02, ink, 0.14)
  const rest = new Quaternion().setFromEuler(new Euler(Math.atan(0.32), PI / 2 - 0.05, 0, 'YXZ'))
  const desk = new Vector3(-7, 43.94, 24)
  const hand = new Vector3()
  return (time, wrist) => {
    const reach = ease(time, 0, 0.69),
      drop = ease(time, 0.71, 1.66)
    const arc = sin(drop * PI)
    pencil.position.set(...grip(body, ...grip(head, -7.38, 7.38, 3)))
    pencil.quaternion.multiplyQuaternions(body.quaternion, head.quaternion)
    if (!reach) return wrist
    pencil.quaternion.slerp(rest, drop)
    pencil.position.lerp(desk, drop)
    pencil.position.x -= 10.56 * arc
    pencil.position.z += 6.71 * arc
    pencil.position.y += 3.78 * arc
    hand.set(-3.63 + 2.11 * drop, -1.89 + 5.86 * drop, 1.52 - 2.97 * drop).add(pencil.position)
    hand.x -= 5.2 * sin(PI * reach)
    hand.z += 4.1 * sin(PI * reach)
    return hand.lerp(new Vector3(...wrist), 1 - reach).toArray()
  }
}

export function callSlip(root, part) {
  // The two ink runs and the square share the same deforming surface.
  const note = part(root, 'Telephone slip')
  const row = (x, z, h, w) => note.grid(2, 2, (j, i) => note.vertex(0xaf593d, x + i * w, 0.063, z + j * h), false)
  note.grid(
    15,
    21,
    (j, i) =>
      note.vertex(
        0xffe8b1,
        (i - 10) * 0.9,
        0,
        (j - 7) * 0.765 + (j === 0 ? 0.107 * sin(i * 21) : 0),
        0.98 + 0.035 * sin(j * 4),
      ),
    false,
  )
  row(-8, -4.46, 0.26, 16)
  row(-8, 4.12, 0.13, 16)
  row(-7.68, -4.45, 8.57, 0.18)
  row(6.3, -4.43, 8.57, 0.17)
  const blank = note.triangles.length
  const runs = [
    [0.81, 2.09, 160],
    [2.31, 2.84, 48],
    [3.21, 4.61, 160],
  ]
  function trace(index, u) {
    if (index === 1) {
      const k = Math.min(3, Math.floor(u * 4)),
        s = u * 4 - k
      return [
        lerp([-1.24, 1.24, 1.24, -1.24][k], [1.24, 1.24, -1.24, -1.24][k], s),
        lerp([-1.01, -1.01, 1.01, 1.01][k], [-1.01, 1.01, 1.01, -1.01][k], s),
      ]
    }
    const a = u * 75 + 1.2 * sin(17 * u) + 3 * index + 2.7 * cos(41 * u + index)
    return [
      -6.55 + 12.1 * u + 0.23 * sin(a),
      (index === 0 ? -2.78 : 2.64) +
        (0.43 + 0.25 * sin(19 * u + index)) * cos(a) +
        0.25 * cos(2.62 * a) +
        0.12 * sin(15 * u),
    ]
  }
  for (const [i, [, , n]] of runs.entries())
    note.grid(
      n + 1,
      2,
      (j, s) => {
        const [x, z] = trace(i, j / n),
          [x2, z2] = trace(i, Math.min((j + 0.05) / n, 1))
        const dir = Math.atan2(z2 - z, x2 - x)
        const w = (s === 0 ? -1 : 1) * (0.169 + 0.051 * sin(j))
        return note.vertex(0x21244a, x - w * sin(dir), 0.108, z + w * cos(dir))
      },
      false,
    )
  let flat, lastBend
  return function page(time, amount, turn, spring) {
    note.visible = time >= 0
    if (!note.visible) return null
    let count = 0,
      tip,
      raised = 1
    for (const [idx, [a, b, n]] of runs.entries()) {
      const f = Math.max(0, Math.min(1, (time - a) / (b - a)))
      count += Math.round(n * f)
      const [x, z] = trace(idx, f)
      if (!tip) tip = [x, z]
      else {
        const go = ease(time, runs[idx - 1][1], a)
        tip = [lerp(tip[0], x, go), lerp(tip[1], z, go)]
      }
      raised -= windowed(time, a - 0.114, a, b, b + 0.114)
    }
    note.geometry.setDrawRange(0, blank + count * 6)
    note.rotation.set(0.58 * turn, 0.25 * turn, -0.034 * turn + 0.08 * spring, 'YXZ')
    note.position.set(-10 + 4.5 * turn, 43.19 + 6.7 * amount + 11.68 * turn + 1.4 * spring, 25 + 6.6 * turn)
    const p = note.geometry.attributes.position
    flat ??= p.array.slice()
    const bend = 0.67 * amount + 0.84 * spring
    if (lastBend !== bend) {
      lastBend = bend
      for (let i = 0; i < p.count; i++) {
        const x = flat[3 * i] / 9,
          z = flat[3 * i + 2] / 5.4
        p.setY(i, flat[3 * i + 1] + bend * (0.56 * x * x - 1.54 * z * z - 0.41 * x * z + 0.18 * x))
      }
      p.needsUpdate = true
      note.geometry.computeVertexNormals()
    }
    return {
      tip: grip(note, tip[0], 0.11 + raised * 2.74, tip[1]),
      pinch: grip(note, -7.47, -0.24, -4.24),
      hold: grip(note, -9, -3.69, -5.15),
      square: grip(note, 0, 0.12, 0),
    }
  }
}
