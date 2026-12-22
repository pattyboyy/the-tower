import { Vector3, Sphere } from 'three'
import { gold, sides, ivory } from './workshop.js'

const { sin, cos, PI } = Math

// A round waxed cord, with a small brass aglet. Deform its centreline
// in boot coordinates, keeping the section perpendicular to the draw.
export function waxedLace(thread, eye) {
  const steps = 14,
    facets = 6
  const start = new Vector3(...eye)
  const end = new Vector3(),
    rest = new Vector3(),
    point = new Vector3()
  const tangent = new Vector3(),
    normal = new Vector3(),
    across = new Vector3()
  const around = Array.from({ length: facets }, (_, i) => [
    sin((i * 2 * PI) / facets),
    cos((i * 2 * PI) / facets),
  ])
  thread.grid(steps + 1, facets, (j, i, a) =>
    thread.vertex(j >= steps - 1 ? gold : ivory, 0.26 * sin(a), j, 0.26 * cos(a), i < 3 ? 1 : 0.82),
  )
  thread.geometry.boundingSphere = new Sphere(new Vector3(7, 17, 2), 18)
  return (t, pull, release, lag) => {
    const pos = thread.geometry.attributes.position,
      normals = thread.geometry.attributes.normal
    // With the hand under the toe, the free end falls across the outside quarter.
    rest.set(0.85 + lag * 0.24, 7.4, 4.68)
    end.set(4.55 + 11 * pull, 15.18 + 10 * pull, 2.34).lerp(rest, release)
    const sag = (1 - pull) * (1.86 - release * 1.53)
    const sway = (1 - pull) * (0.5 + 0.19 * sin(3.46 * t) + 0.18 * lag + 0.72 * release)
    for (let j = 0; j <= steps; j++) {
      const u = j / steps,
        arch = 4 * u * (1 - u),
        slope = 4 - 8 * u
      point.copy(start).lerp(end, u)
      point.x += arch * 0.45
      point.y -= arch * sag
      point.z += arch * sway
      tangent.subVectors(end, start)
      tangent.x += slope * 0.45
      tangent.y -= slope * sag
      tangent.z += slope * sway
      tangent.normalize()
      across.set(tangent.y, -tangent.x, 0).normalize()
      normal.crossVectors(across, tangent)
      const radius = j >= steps - 1 ? 0.3 : 0.245
      for (let i = 0; i < facets; i++) {
        const [s, c] = around[i],
          k = j * facets + i
        const x = s * across.x + c * normal.x,
          y = s * across.y + c * normal.y,
          z = c * normal.z
        pos.setXYZ(k, point.x + radius * x, point.y + radius * y, point.z + radius * z)
        normals.setXYZ(k, x, y, z)
      }
    }
    pos.needsUpdate = normals.needsUpdate = true
  }
}

// The top of the loop rests on the upward-curving brass hook. Solve the
// boot offset from the loop itself, including the tilt of the hung boot.
export function hireLoop(loop, droop) {
  const tip = new Vector3(-8.45, 24.68, 0)
  for (const s of sides) {
    loop.stroke(
      ivory,
      [
        [-0.64, 15.6, s * 2.56],
        [-1.92, 17.82, s * 2.25],
        [-5.18, 21.45, s * 1.32],
        [-8.02, 24.44, s * 0.58],
        tip.toArray(),
      ],
      0.244,
    )
  }
  loop.oval(0xd2b994, ...tip.toArray(), 0.6, 0.46, 0.63, 0, 8)
  return new Vector3(0, 0.88, 2.64).sub(tip.applyEuler(droop))
}

export function skateLeather(boot) {
  // Cordovan welt and narrow gold edge above the steel. The heel stamp
  // follows the curve of the leather just above the stacked heel.
  boot.fabric = [0.38, 0, 0.31]
  boot.loft(
    0xa47246,
    [
      [4.02, 10.36, 4.14, 0, 0.84, 0.4],
      [4.31, 10.39, 4.16, 0, 1, 0.4],
    ],
    26,
  )
  const two = [
    [-0.72, 0.52],
    [-0.4, 0.99],
    [0.35, 0.96],
    [0.58, 0.47],
    [-0.67, -0.98],
    [0.67, -0.98],
  ]
  const six = [
    [0.52, 0.93],
    [0.05, 0.84],
    [-0.57, 0.18],
    [-0.62, -0.58],
    [-0.2, -1],
    [0.47, -0.81],
    [0.56, -0.2],
    [-0.09, 0.07],
    [-0.62, -0.2],
  ]
  for (const s of sides) {
    const edge = (x, y) => {
      const w = y > 9 ? 5.33 - (y - 9) * 0.135 : 5.33 + (9 - y) * 2.25
      const cx = y > 9 ? -4.21 - (y - 9) * 0.149 : -4.21 + (9 - y) * 1.96
      return s * ((3.78 + (y - 9) * 0.024) * Math.sqrt(Math.max(0.03, 1 - ((x - cx) / w) ** 2)) + 0.13)
    }
    for (const [path, offset] of [
      [two, -0.96],
      [six, 0.96],
    ]) {
      boot.stroke(
        0x58342c,
        path.map(([u, v]) => {
          const x = -5.32 + s * (offset + u),
            y = 12.77 + v * 1.2
          return [x, y, edge(x, y)]
        }),
        0.174,
      )
    }
    boot.stroke(
      0xc59a7d,
      [
        [-9.95, 5, s],
        [-7.6, 6, s * 3.14],
        [-4, 7.28, s * 3.78],
        [-2.7, 9, s * 3.62],
        [-2.66, 12, s * 3.6],
        [-2.5, 15.65, s * 3.71],
      ],
      0.124,
    )
    boot.stroke(
      0xd1b599,
      [
        [-9.4, 5.1, s * 1.95],
        [-5.25, 5.07, s * 3.52],
        [0, 4.99, s * 4.14],
        [5.78, 5.05, s * 3.49],
        [9.85, 5.08, s * 1.26],
      ],
      0.114,
    )
    boot.stroke(
      0xe4c2a2,
      [
        [2.8, 8.7, s * 1.2],
        [4.17, 8.47, s * 2.18],
        [5.48, 7.35, s * 2.83],
        [6.23, 5.27, s * 3.39],
      ],
      0.14,
    )
  }
  boot.fabric = null
}

const teal = 0x356778,
  facing = 0x284e63,
  tape = 0x629398,
  piping = 0xe3c5a4

// A winter pinafore over the patterned jumper. Cut the bib from the
// fitted chest and leave sufficient ease over the back of the knitwear.
export function hireApron(body) {
  body.fabric = [0.68, 0, 0.73]
  const rows = [
    [-24, 16.9, 13, 0.5, 0.68],
    [-17, 16.3, 12.7, 0.36, 0.83],
    [-9, 14.53, 11.81, 0, 0.91],
    [-4, 13.51, 10.66, 0, 0.95],
    [0, 12.61, 10.22],
    [5, 11.96, 9.92],
    [9, 11.84, 9.76],
    [11, 11.98, 9.81],
  ]
  body.loft(teal, rows, 48, (v, a, j) => {
    const depth = (1 - j / 8) * (0.38 * sin(8 * a + 0.26 * j) + 0.24 * sin(14 * a))
    v[0] += sin(a) * depth
    v[2] += cos(a) * depth
    v[3] *= 0.94 + 0.12 * depth
  })
  const seam = (c, y, h, w, d) =>
    body.loft(
      c,
      [
        [y, w, d],
        [y + h, w, d],
      ],
      40,
    )
  seam(facing, 7.44, 3.85, 12.37, 10.08)
  seam(teal, 7.64, 3.36, 12.43, 10.16)
  for (const y of [7.87, 10.53]) seam(tape, y, 0.23, 12.47, 10.22)
  const bib = [
    [10.3, 10.12],
    [13, 9.57],
    [17, 9.06],
    [20, 8.72],
    [22, 8.45],
    [25, 7.98],
    [27, 7.62],
    [29, 7.31],
  ]
  const place = (j, u, d = 0) => {
    const [y, w] = bib[j],
      x = w * u
    return [x, y, body.chest(x, y) + 0.81 + d + 0.09 * cos(3 * PI * u)]
  }
  body.panel(
    teal,
    bib.map((_, j) => Array.from({ length: 15 }, (_, i) => place(j, i / 7 - 1))),
  )
  for (const y of [27.84, 28.54]) {
    body.stroke(
      y > 28 ? tape : piping,
      Array.from({ length: 9 }, (_, i) => {
        const x = 7.32 * (i / 4 - 1)
        return [x, y, body.chest(x, y) + 1.06]
      }),
      y > 28 ? 0.34 : 0.123,
    )
  }
  for (const s of sides) {
    body.stroke(
      tape,
      bib.slice(1).map((_, j) => place(j + 1, s, 0.08)),
      0.26,
    )
    const strap = [
      [5.82, 26.34, body.chest(5.82 * s, 26.34) + 1.44, -0.37],
      [6.7, 29.18, 8.14, -0.33],
      [7.72, 31.63, 5.52, -0.28],
      [8.16, 33.1, 1.64, -0.14],
      [8.04, 32.83, -2.31, 0.12],
      [7.55, 31.29, -5.55, 0.28],
      [6.66, 28, -7.84, 0.29],
      [5.7, 24.4, -8.61, 0.26],
      [4.16, 19, -9.14, 0.2],
      [2.52, 14.77, -9.39, 0.14],
      [1.46, 10.57, -9.89, 0.08],
    ]
    const widths = [-1.55, -1.31, -1.1, 0, 1.1, 1.31, 1.55]
    body.grid(
      strap.length,
      widths.length,
      (j, i) => {
        const [x, y, z, slope] = strap[j],
          u = widths[i],
          curve = 0.19 - 0.08 * u * u
        return body.vertex(
          [facing, tape, teal, teal, teal, tape, facing][i],
          s * (x + u),
          y - 0.23 * u + curve,
          z + slope * u + curve * Math.sign(z),
        )
      },
      false,
    )
    body.oval(gold, s * 5.93, 27.08, body.chest(5.93 * s, 27.08) + 1.75, 0.83, 0.83, 0.47, 0, 8)
    // Pressed loops and short ends from the same waist tape.
    body.stroke(
      tape,
      [
        [0, 9.5, -10.3],
        [s * 3.36, 11.68, -10.8],
        [s * 5.25, 10.95, -10.54],
        [s * 4.66, 9.13, -10.88],
        [s * 2.76, 8.92, -11.37],
        [0, 9.49, -11.48],
      ],
      0.59,
      [0, 0, 1],
      1.8,
    )
    body.stroke(
      teal,
      [
        [0, 9.3, -10.86],
        [s * 1.68, 6.52, -11.14],
        [s * 2.23, 3.4, -10.86],
        [s * 3.6, 0.61 + s * 1.02, -10.54],
      ],
      1.31,
      [0, 0, 1],
      0.28,
    )
  }
  body.oval(teal, 0, 9.61, -11.42, 1.92, 1.59, 1.03, -0.21)
  body.fabric = null
}

export function coil(head, hair) {
  // Roll individual locks around the bun, tucking the ends under the ribbon.
  head.oval(hair, -1.55, 14.3, -5.24, 5.58, 4.83, 5.95)
  for (let j = 0; j < 9; j++) {
    const path = []
    for (let i = 0; i <= 8; i++) {
      const t = i / 8,
        a = (j * 2 * PI) / 9 + (1.46 + 0.12 * sin(j * 2.3)) * t,
        r = sin(PI * (0.06 + 0.9 * t))
      path.push([
        -1.55 + 5.13 * r * sin(a),
        14.3 + 4.65 * cos(PI * t),
        -5.24 + 5.5 * r * cos(a),
        0.2 + 0.91 * r,
      ])
    }
    head.stroke(j % 3 ? hair : 0x53283b, path, 1.79, [0, 1, 0], 0.48, 8)
  }
  const silk = 0xf18394
  head.fabric = [0.42, 0, 0.27]
  const ribbon = [
    [-7.18, 8.64, 1.4],
    [-7.24, 12.01, 3.66],
    [-5.32, 14.07, 5.61],
    [-2.34, 15.11, 6.26],
    [1.33, 15.31, 6.08],
    [4.62, 14.71, 5.45],
    [6.91, 12.26, 3.69],
    [7.29, 8.15, 1.32],
  ]
  head.stroke(silk, ribbon, 1.43, [0, 0, 1], 0.45, 8)
  head.stroke(
    0xffbea2,
    ribbon.map(([x, y, z]) => [x, y + 0.69, z + 0.56]),
    0.139,
  )
  for (const s of sides) {
    head.stroke(
      silk,
      [
        [2.68, 15.75, 6.19],
        [2.68 + s * 2.01, 17.68, 5.75],
        [2.68 + s * 3.77, 17.91, 4.81],
        [2.68 + s * 3.29, 16.24, 5.76],
        [2.68 + s * 1.6, 15.76, 6.38],
        [2.68, 15.71, 6.42],
      ],
      0.59,
      [0, 0, 1],
      1.43,
    )
  }
  head.oval(0xd74f6e, 2.68, 15.92, 6.56, 1.24, 1.39, 0.91, -0.23)
  head.fabric = null
}
