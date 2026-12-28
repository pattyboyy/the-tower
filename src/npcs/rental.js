import { Vector3, Sphere } from 'three'
import { gold, sides, ivory } from './workshop.js'

const { sin, cos, PI } = Math

// Wrap the contact patch over the convex toe. The folded ends are free
// below the sole, so they trail the stroke when the fingers reverse.
export function polishingCloth(rag) {
  const rows = 33,
    cols = 29
  rag.grid(rows, cols, (j, i) => {
    const hem = Math.min(i, cols - 1 - i, j, rows - 1 - j)
    // A cream and ochre selvedge around the old red cloth. Flecks stay
    // in the weave as the creases travel under the knuckles.
    const stitch = (i + j) % 3
    const thread = hem === 1
    const colour = hem === 0 ? 0x5e1829 : thread ? (stitch ? 0xffcc73 : 0xffeed3)
      : hem === 2 ? 0x872033 : hem === 4 ? 0xef9759 : 0xc93b30
    const nap = 0.91 + 0.13 * sin(23 * i + 46.8 * j) + 0.12 * cos(0.53 * i)
    const palm = 1 - 0.45 * Math.exp(-(((i - 15) / 12) ** 2 + ((j - 20) / 6) ** 2))
    return rag.vertex(colour, (i - 14) * 0.56, (j - 16) * 0.56, 0, nap * palm)
  }, false)
  rag.geometry.boundingSphere = new Sphere(new Vector3(5, 6, 5), 19)
  return (amount, phase) => {
    const rub = amount * sin(phase)
    rag.visible = amount > 0.01
    if (!rag.visible) return rub
    const p = rag.geometry.attributes.position
    const drift = amount * cos(phase)
    const opened = Math.min(1, amount * 3)
    for (let j = 0; j < rows; j++) {
      const v = j / (rows - 1)
      const free = Math.max(0, 1 - 2.17 * v) ** 2
      // The heel of the hand leads each stroke. Successive folds reverse
      // later, with the longest lag at the loose corners below the blade.
      const tail = amount * sin(phase - 1.27 * free)
      const turn = amount * cos(phase - 1.27 * free)
      for (let i = 0; i < cols; i++) {
        const u = 2 * i / (cols - 1) - 1
        const wave = sin(7.4 * u + 2.3 * v + 0.6 * rub)
        const corner = free * (2.42 * u + 0.63 * cos(u * 5.37 + tail) + 0.51 * u * turn)
        const trailing = 1.69 * free * drift + free * (rub - tail) + 0.83 * rub * v
        const x = 4.5 + 4 * rub + opened * ((5.21 + 0.65 * free) * u - 1.16 - trailing)
        const y = 15 - 9 * amount + opened * (12.2 * v - 7.5 + corner - 1.62 * u * rub + 0.38 * wave)
        const bend = Math.min(1, Math.max(0, x / 10.32))
        const leather = 4.18 * Math.sqrt(1 - bend * bend)
        const edge = Math.abs(u) ** 3
        const ridge = sin(12.6 * u + 3.1 * v - tail) + 0.44 * cos(19 * u + turn)
        const crease = (0.17 + 0.77 * edge + 0.83 * free) * wave + (0.42 * free + 0.19 * edge) * ridge
        const slack = 1.03 * edge + (1.8 + 0.34 * drift) * free + Math.max(0, x - 9.2) * 0.44
        const fold = 2.2 + amount * (leather - 1.62) + opened * (crease + slack)
        // Keep the falling corner outside the sole as she lifts her palm.
        const sole = Math.min(1, Math.max(0, (10 - y) * 0.5))
        // A narrow ridge lifts over the waxed lace below the eyelet.
        const lace = Math.max(0, 1 - ((x - 0.94) / 2.78) ** 2)
        const lift = Math.min(1, Math.max(0, (y - 4.4) * 0.45))
        const z = Math.max(fold, (leather + 0.42) * sole, (3.88 + lace * 1.68) * lift * opened)
        p.setXYZ(j * cols + i, x, y, z)
      }
    }
    p.needsUpdate = true
    rag.geometry.computeVertexNormals()
    return rub
  }
}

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
  // Fold the ribbing back into the neck. The low front clears her
  // chin when she bends to check the work in her hands.
  body.fabric = [0.78, 0, 0.87]
  body.loft(
    0x6c2e49,
    [
      [30.7, 6, 6.5, 0.48, 0.55],
      [32.1, 8.32, 7.52, 0.71, 0.67],
      [33.27, 8.76, 7.84, 0.68],
      [35.5, 8.25, 7.21, 0.55, 0.9],
      [36.65, 7.31, 6.74, 0.61, 1.16],
      [37.12, 6.32, 5.78, 0.71],
      [36.41, 4.07, 4.32, 0.76, 0.62],
      [34.64, 3.7, 3.8, 0.72, 0.5],
    ],
    60,
    (v, a, j) => {
      const rib = cos(20 * a + 0.13 * j)
      v[0] += 0.15 * sin(a) * rib
      v[1] += 0.32 * sin(3 * a - 0.18 * j) - 1.35 * cos(a)
      v[2] += 0.15 * cos(a) * rib
      v[3] *= 0.93 + 0.25 * rib
    },
  )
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
  const pleat = (a, j) => (1 - j / 8) * (0.38 * sin(8 * a + 0.26 * j) + 0.24 * sin(14 * a))
  body.loft(teal, rows, 48, (v, a, j) => {
    const depth = pleat(a, j)
    v[0] += sin(a) * depth
    v[2] += cos(a) * depth
    v[3] *= 0.94 + 0.12 * depth
  })
  // Cut the pocket on the same folds as the apron. Give the mouth room
  // for the pencil and the short red crayon from the hire register.
  const pocket = (u, v, lift = 0) => {
    const a = 0.23 + 1.02 * u
    const y = -10.4 + 14.2 * v + 1.54 * (2 * u - 1) ** 2 - 0.68 * u
    const j = rows.findIndex(([h]) => h >= y)
    const f = (y - rows[j - 1][0]) / (rows[j][0] - rows[j - 1][0])
    const interp = (k) => rows[j - 1][k] + f * (rows[j][k] - rows[j - 1][k])
    const room = 0.32 + lift + (0.31 + 1.15 * v) * sin(PI * u)
    const depth = pleat(a, j - 1 + f) + room
    return [sin(a) * (interp(1) + depth), y, cos(a) * (interp(2) + depth)]
  }
  const levels = [0, 0.05, 0.3, 0.59, 0.81, 0.84, 0.92, 0.97, 1]
  const cloth = [facing, teal, teal, 0x498299, 0x538896, facing, teal, tape, piping]
  body.grid(levels.length, 15, (j, i) => body.vertex(cloth[j], ...pocket(i / 14, levels[j])), false)
  for (const s of [0.05, 0.95]) {
    body.stroke(tape, levels.map((v) => pocket(s, v, 0.06)), 0.14, [0, 0, 1], 1, 4, 10)
    body.oval(gold, ...pocket(s, 0.9, 0.11), 0.44, 0.44, 0.41, 0, 6)
  }
  for (const v of [0.075, 0.854]) {
    const hem = Array.from({ length: 13 }, (_, i) => pocket(0.05 + i * 0.075, v, 0.08))
    body.stroke(piping, hem, 0.13, [0, 0, 1], 1, 4, 14)
  }
  const stick = (u, lean, rings) => {
    const [x, y, z] = pocket(u, 1, -0.64)
    body.grid(rings.length, 8, (j, i, a) => {
      const [h, radius, color] = rings[j]
      return body.vertex(color, x + radius * sin(a) + h * lean, y + h, z + radius * cos(a) + h * 0.07)
    }, true, true)
  }
  stick(0.47, -0.098, [
    [-1.6, 0.46, 0x92282b], [2.43, 0.46, 0xd94833], [2.57, 0.46, ivory],
    [2.83, 0.46, ivory], [2.96, 0.44, 0xd94833], [3.94, 0.26, 0xff5344],
  ])
  stick(0.62, 0.12, [
    [-1.6, 0.39, 0xbd7432], [5.07, 0.39, 0xf3b44f], [5.18, 0.39, 0xfbe1aa],
    [6.11, 0.14, 0xd8ae7c], [6.18, 0.13, 0x282332], [6.6, 0.04, 0x292536],
  ])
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
    const webbing = [0x5d3f31, 0xd9b183, 0x9d7350, 0xb18a60, 0xa27a54, 0xe8c291, 0x5d3f31]
    const widths = [-1.55, -1.31, -1.1, 0, 1.1, 1.31, 1.55]
    body.grid(
      strap.length,
      widths.length,
      (j, i) => {
        const [x, y, z, slope] = strap[j],
          u = widths[i],
          curve = 0.19 - 0.08 * u * u
        return body.vertex(
          webbing[i],
          s * (x + u),
          y - 0.23 * u + curve,
          z + slope * u + curve * Math.sign(z),
        )
      },
      false,
    )
    // The slide follows both the cant of the straps and the slope of the chest.
    const slide = (u, v) => [s * (6.46 + u + 0.35 * v), 29.12 + v - 0.23 * u, 8.84 - 0.58 * v - 0.32 * u]
    body.stroke(
      0xb9884b,
      [slide(-1.86, 0), slide(-1.79, 1.04), slide(0, 1.14), slide(1.79, 1.04),
        slide(1.86, 0), slide(1.79, -1.04), slide(0, -1.14), slide(-1.79, -1.04), slide(-1.86, 0)],
      0.28,
    )
    body.stroke(gold, [slide(-1.87, 0), slide(1.87, 0)], 0.19)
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
  // A doubled spare lace hanging over the strap. Lay the returning
  // loop on the bib, well inside the working arm.
  const cord = (x, y, extra = 0) => [x, y, body.chest(x, y) + 1.56 + extra]
  body.stroke(
    0xf5e4c3,
    [
      [6.15, 25.21, -8.83], [7.6, 31, -6.19], [8.44, 33.35, -2.53],
      [8.5, 33.62, 1.98], [8.18, 32.08, 5.69], [6.25, 30.06, 9.06],
      cord(3.83, 27.62, 0.49), cord(1.24, 24.52), cord(1.27, 22.37),
      cord(3.14, 22.68), cord(5.58, 26.35, 1.13), [7.73, 29.29, 9.16],
      [9.32, 32.97, 3.66], [9.51, 33.42, -1.65], [8.55, 30.98, -5.87], [7.09, 26.7, -8.29],
    ],
    0.41,
  )
  body.stroke(gold, [[6.15, 25.21, -8.83], [5.73, 23.35, -9.33]], 0.39)
  body.stroke(gold, [[7.09, 26.7, -8.29], [6.82, 25.05, -8.71]], 0.39)
  body.oval(teal, 0, 9.61, -11.42, 1.92, 1.59, 1.03, -0.21)
  body.fabric = null
}

export function coil(head, hair, part) {
  // A continuous twisted coil. Pinch the turns together at the crown
  // so that individual locks never stick out of its silhouette.
  const bun = (a, t) => {
    const r = sin(PI * t)
    const turn = a + 1.96 * t
    const wave = cos(6 * a + 0.65 * sin(3 * a))
    const w = r * (5.47 + 0.62 * wave + 0.59 * cos(3 * a))
    return [
      2.18 + w * sin(turn),
      13.13 - 4.64 * cos(PI * t) + 0.52 * wave * r + 0.62 * r * sin(turn) - 0.65 * t ** 9,
      -6.29 + w * cos(turn),
      0.97 + 0.18 * wave,
    ]
  }
  // Paint the narrow copper highlights into the ridges of the coil.
  head.grid(
    13,
    45,
    (j, i, a) => head.vertex(i % 5 === 0 ? (i % 15 === 0 ? 0x6b382a : 0x593021) : hair, ...bun(a, (j + 0.01) / 12.02)),
    true,
    true,
  )
  // The part starts just inside the flower. Each roll rises from it,
  // dips over the temple and turns up again on its way to the knot.
  const roll = (u) => [
    [-4.9 + u, 10.45 + 2.27 * u, 5.4 - u, 0.14],
    [-2.97 + 1.1 * u, 12.98 + 2.03 * u, 7.01 - 2.66 * u, 0.63],
    [0.83 + 2.41 * u, 12.17 + 3.3 * u, 8.06 - 4.45 * u, 0.82],
    [3.5 + 1.5 * u, 10.5 + 3.43 * u, 7.52 - 4.08 * u, 1.16 - 0.49 * u],
    [6.34, 10.08 + 3.95 * u, 5.21 - 3.29 * u, 0.66 + 0.5 * u],
    [7.47 - 1.4 * u, 10.81 + 3.13 * u, 1.61 - 3.66 * u, 0.77],
    [6.88 - 2.77 * u, 12.21 + 1.84 * u, -3.1 - 1.27 * u, 0.18],
  ]
  for (const [u, dye, size] of [[0, 0x331816, 0.74], [0.29, hair, 1.57], [0.75, 0x512821, 1.38], [1, hair, 0.83]]) {
    const wave = roll(u)
    head.stroke(dye, wave, size, [0, 1, 0], 0.91, 9, 18)
    const glint = wave.map(([x, y, z, r = 1], i) => [
      x + 0.79 * r * size * sin(i * 0.46 - 0.75),
      y + 0.61 * r * size,
      z + 0.71 * r * size * cos(i * 0.46 - 0.75),
      r,
    ])
    head.stroke(u === 0.29 ? 0x9c5842 : 0x72402d, glint, 0.108, [0, 1, 0], 1, 4, 18)
  }
  // The backs of the curls tuck under the bun, breaking the regular
  // outline where the counter light catches the edge of her hair.
  for (const s of sides) {
    head.stroke(hair, [
      [3.78 * s, 6.2, -6.3, 0.18], [6.34 * s, 7.94, -5.21],
      [6.71 * s, 10.8, -4.28], [5.11 * s, 13.46, -4.95, 0.62],
      [3.56 * s, 14.21, -5.29, 0.21],
    ], 1.23)
  }
  for (const s of sides) {
    head.stroke(hair, [
      [5.37 * s, 11.01, 5.01], [6.31 * s, 8.92, 4.08],
      [6.03 * s, 6.96, 4.41, 0.74], [6.74 * s, 5.36, 3.49, 0.53],
      [6.54 * s, 3.11 + s, 3.65, 0.09],
    ], 0.59)
    head.stroke(0x55291b, [
      [7.04 * s, 8.3, -2.22], [7.26 * s, 5.39, -1.35],
      [6.68 * s, 2.59, -2.15, 0.71], [7.65 * s, 0.14, -1.36, 0.5],
      [7.42 * s, -1.8 - 0.66 * s, -2.03, 0.09],
    ], 0.64)
  }

  const curl = part(head, 'Loose lock by the flower', -6.22, 10.11, 5.1)
  curl.stroke(hair, [
    [0, 0, 0], [-0.57, -1.84, 0.44], [-1.02, -4.9, 0.38, 0.75],
    [0.24, -7.57, 1.08, 0.65], [0.65, -9.73, 1.32, 0.45],
    [-0.06, -11.23, 1.72, 0.24], [-0.82, -11.5, 1.39, 0.04],
  ], 0.37, [0, 0, 1], 0.76, 6, 20)
  curl.stroke(0x78432c, [
    [-0.01, 0, 0.32], [-1.36, -2.37, 0.43], [-1.53, -4.28, 0.64],
    [-0.83, -6.54, 1.05, 0.6], [0.48, -9.24, 1.41, 0.52], [0.39, -10.37, 1.63, 0.04],
  ], 0.16, [0, 0, 1], 1, 4, 16)
  // Counter the pitch of the head and let the tip trail the last
  // reversal of the polishing stroke. Sample pose time for still mode.
  return (lean, turn, drift) => {
    curl.rotation.set(-0.57 * lean, 0.16 * turn, -0.025 - 0.14 * turn + 0.72 * drift)
  }
}
