import { Quaternion, Vector3, Euler } from 'three'
import { ease, grip, sin, cos, gold, ink, PI, hoop, stripe, sides, lerp, windowed } from './workshop.js'

export function livery(head, body, hair) {
  // A raised velvet crown with a narrow cord, divided into six gores.
  const wine = 0x711328,
    braid = 0xc78440,
    midnight = 0x351726
  head.loft(
    wine,
    [
      [9.9, 7.6, 8.63],
      [10.45, 8.18, 8.96],
      [11.05, 8.17, 8.83],
      [15.25, 8.71, 9.36],
      [16.15, 8.64, 9.21],
      [16.48, 8.19, 8.74],
      [16.67, 5, 5.7],
      [16.94, 1.51, 1.6],
    ],
    32,
  )
  stripe(head, midnight, 10.11, 8.25, 9.02, 1.67)
  stripe(head, gold, 10, 8.26, 9.07, 0.38)
  stripe(head, braid, 11.7, 8.29, 9.01, 0.27)
  stripe(head, gold, 15.62, 8.78, 9.42, 0.53)
  for (let i = 0; i < 6; i++) {
    const x = sin(((i + 0.5) * PI) / 3),
      z = cos(((i + 0.5) * PI) / 3)
    head.stroke(
      0x4b1325,
      [
        [x * 8.38, 11.95, z * 9.14],
        [x * 8.76, 15.35, z * 9.37],
        [x * 8.12, 16.51, z * 8.75],
        [x * 4, 16.8, z * 4.35],
        [0, 17, 0],
      ],
      0.115,
    )
  }
  head.oval(gold, 0, 16.98, 0, 1.09, 0.37, 1.09)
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
  for (const s of sides) {
    const at = s * 12.51
    body.oval(midnight, at, 30.89, 0, 5.68, 1.64, 5.68)
    body.oval(wine, at, 31.51, 0, 5.74, 1.33, 5.79)
    body.stroke(
      gold,
      Array.from({ length: 18 }, (_, i) => [at + 5.37 * sin((i * 2 * PI) / 17), 31.8, 5.46 * cos((i * 2 * PI) / 17)]),
      0.36,
    )
    for (let i = 0; i < 10; i++) {
      const a = -0.34 + 0.249 * i,
        x = at + s * 5.48 * sin(a),
        z = 5.48 * cos(a)
      body.stroke(
        i % 2 ? braid : gold,
        [
          [x, 31.45, z],
          [x + 0.36 * s, 30.22, z + 0.32],
          [x + 0.59 * s, 28.94 + 0.22 * cos(a), z + 0.42, 0.49],
        ],
        0.46,
      )
    }
    body.oval(gold, at, 32.87, 0, 1.34, 0.36, 1.36)
    head.stroke(
      hair,
      [
        [s * 0.3, 2.54, 7.86, 0.38],
        [s * 2.23, 2.32, 7.81],
        [s * 4.21, 1.48, 7.37, 0.68],
        [s * 5.08, 2.28, 6.54, 0.04],
      ],
      0.84,
      [0, 0, 1],
      0.92,
    )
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
