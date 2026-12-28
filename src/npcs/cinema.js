import * as T from 'three'
import { ivory, gold, sin, cos, PI, sides, windowed, grip, keys, ease, lerp, box, hoop } from './workshop.js'

// The red jacket in Vera's portrait has a doubled shoulder over the sleeve.
// Draw the hem to a point at the centre back and turn it under at the edge.
export function yoke(body) {
  const wool = 0xa52925, edge = 0x571720
  const rows = [
    [23.8, 16.3, 11.3, edge, 0.54],
    [24.1, 17.3, 11.92, edge, 0.88],
    [24.55, 17.54, 12.08, wool],
    [25.08, 17.5, 12.04, 0xd85d37],
    [25.35, 17.42, 12.01, wool],
    [28.02, 17.07, 11.45, wool],
    [30.35, 15.99, 10.38, wool],
    [32.7, 12.7, 8.62, wool],
    [33.33, 8.4, 7.24, edge, 0.92],
    [33.9, 7.25, 6.88, wool],
    [35.16, 6.75, 6.61, wool],
    [35.7, 5.2, 5.86, edge, 0.66],
  ]
  body.fabric = [0.82, 0, 0.88]
  body.grid(
    rows.length,
    64,
    (j, i, a) => {
      const [y, w, d, c, shade = 1] = rows[j]
      const drop = Math.max(0, -cos(a)) * (1 - Math.abs(sin(a))) * Math.max(0, (32 - y) / 8)
      const rise = 0.37 * sin(2 * a) + 0.51 * cos(a) + 1.04 * sin(a) ** 4
      const fold = 0.23 * cos(9 * a + 0.25 * j) + 0.12 * sin(15 * a)
      return body.vertex(
        c,
        (w + fold) * sin(a),
        y + rise - 3.9 * drop,
        (d + fold) * cos(a) + 0.26,
        shade * (0.95 + 0.43 * fold - (i === 32 ? 0.26 : 0)),
      )
    },
    true,
    true,
  )

  // Overlap the sleeve heads with the two layers of the shoulder tabs.
  for (const s of sides) {
    const tab = [
      [17.96, 27.71, 4.56, edge],
      [18.19, 28.26, 4.68, wool],
      [17.51, 30.66, 4.66, 0xd04430],
      [15.13, 33.17, 4.32, wool],
      [11.42, 34.56, 3.56, wool],
      [8.74, 34.55, 2.92, 0xc93a29],
      [7.24, 34.05, 1.55, edge],
    ]
    body.grid(tab.length, 13, (j, i) => {
      const [x, y, radius, c] = tab[j]
      const v = i / 6 - 1
      return body.vertex(
        Math.abs(v) === 1 ? edge : i === 1 || i === 11 ? 0xd56939 : c,
        s * (x - 0.99 * v * v),
        y - 0.86 * v * v,
        -0.29 + radius * v,
        i === 2 || i === 10 ? 0.66 : 1,
      )
    }, false)
    body.fabric = [0.34, 0.53, 0.22]
    body.oval(0x4a1d1c, s * 10.46, 34.56, -0.5, 1.39, 0.32, 1.36)
    body.oval(gold, s * 10.46, 34.9, -0.5, 1.09, 0.49, 1.09)
    body.fabric = [0.82, 0, 0.88]
  }
  halfBelt(body)
  body.fabric = null
}

// The back half-belt dips at centre and turns under at the side seams.
function halfBelt(body) {
  const rows = [
    [8.65, -0.3, 0x471524],
    [8.9, 0.56, 0x51101d],
    [9.34, 0.81, 0x771b20],
    [9.65, 0.86, 0xdb693d],
    [10.04, 0.89, 0x811b20],
    [12.54, 0.89, 0x9c1f1b],
    [12.96, 0.86, 0xe57847],
    [13.24, 0.72, 0x84191d],
    [13.36, -0.34, 0x68141c],
  ]
  body.grid(rows.length, 37, (j, i) => {
    const [height, lift, color] = rows[j]
    const a = (1 - i / 18) * 1.62
    const y = height + 0.78 * sin(a) ** 2
    const r = lift - (i === 0 || i === 36 ? 1.32 : 0)
    return body.vertex(color, (11.54 + r + 0.1 * (y - 9)) * sin(a), y, -(8.2 + r + 0.2 * (y - 9)) * cos(a))
  }, false)
  body.fabric = [0.35, 0.52, 0.22]
  for (const s of sides) {
    body.oval(0x491720, s * 6.62, 11.22, -8.1, 1.43, 1.46, 0.82, 0, 10)
    body.oval(0xe9ad58, s * 6.8, 11.36, -8.45, 1.09, 1.12, 0.8, 0, 10)
  }
}

export function ponytail(head, part, hair) {
  const tail = part(head, 'Ponytail', 0, 10, -10.62)
  // Locks fan out below the ribbon and curl back into separate tips.
  const colors = [hair, 0x402338, 0x562d3d, 0x321526]
  const locks = []
  for (let j = -3; j <= 3; j++) {
    const first = tail.vertices.length / 3
    const f = j / 3
    const length = 23.5 - 3.96 * f * f + 1.49 * sin(j * 4.17)
    const path = Array.from({ length: 8 }, (_, k) => {
      const t = k / 7
      const w = sin(t * PI)
      const x = f * (2.42 + 3.42 * w) + 1.74 * sin(5 * t + 0.46 * f) + 1.89 * f * t
      const z =
        -5.3 * t -
        2.61 * w +
        1.41 * f * f -
        1.03 * (j % 2 === 0 ? 1 : 0) * w +
        1.64 * sin(7 * t + j * 0.53) * t
      const curl = t * t * sin(11 * t + j * 1.82)
      return [x + 2.04 * curl, -length * t, z - 1.74 * curl, 0.14 + 0.86 * sin(0.43 + 2.68 * t)]
    })
    tail.stroke(colors[Math.abs(j)], path, 2.08, [0, 0, 1], 0.87, 8)
    tail.stroke(
      j % 2 ? 0x854657 : 0x77455b,
      path.map(([x, y, z, w], k) => [x + 1.34 * w * sin(0.76 * k - f), y, z - 1.84 * w, w]),
      0.218,
    )
    if (Math.abs(j) === 3) {
      // A loose curl slips around the edge of the bundle.
      tail.stroke(
        0x672e42,
        path.map(([x, y, z, w], k) => [
          x + f * (2.13 + 1.39 * sin(k * 1.36)) * w,
          y - 0.056 * k * k,
          z - 1.67 * sin(1.21 * k) - f * 0.058 * k * k * cos(2.22 * k),
          w,
        ]),
        0.51,
      )
    }
    locks.push({ first, end: tail.vertices.length / 3, f })
  }
  // Bend each lock from its original shape. Keep the knot still and
  // give the finer outside strands another beat to settle.
  // Turn the ends out above the back of the doubled shoulder yoke.
  for (let i = 2; i < tail.vertices.length; i += 3) {
    tail.vertices[i] -= 3.54 * T.MathUtils.smoothstep(-tail.vertices[i - 1], 12, 22)
  }
  const rest = new Float32Array(tail.vertices)
  const weight = new Float32Array(rest.length / 3)
  for (let i = 0; i < weight.length; i++) weight[i] = (Math.max(0, -rest[3 * i + 1] - 5) / 19) ** 2
  tail.geometry.boundingSphere = new T.Sphere(new T.Vector3(0, -12, -4), 24)
  let flexed = false
  function bend(u, laugh) {
    const active = u > 6.2 && u < 8.74
    if (!active && !flexed) return
    flexed = active
    const p = tail.geometry.attributes.position
    for (const { first, end, f } of locks) {
      const beat = u - 0.107 * f * f - 0.024 * f
      const flick = windowed(beat, 6.23, 6.49, 6.52, 6.92) - 0.87 * windowed(beat, 6.64, 6.93, 7.02, 7.49)
      const fall = windowed(beat, 6.43, 6.8, 6.87, 7.39)
      const wave = laugh * sin(13 * beat - 2.12)
      const dx = -3.61 * flick + 0.93 * wave + f * 1.54 * fall
      const dz = -2.87 * fall + 0.7 * wave
      const lift = 0.04 * (dx * dx + dz * dz)
      for (let i = first; i < end; i++) {
        const w = weight[i]
        p.setXYZ(i, rest[3 * i] + w * dx, rest[3 * i + 1] + w * lift, rest[3 * i + 2] + w * dz)
      }
    }
    p.needsUpdate = true
    tail.geometry.computeVertexNormals()
  }
  // Fold both loops back through the knot. Narrow the silk at the
  // gathers and roll the two selvedges towards the light.
  const edges = [-1, -0.91, -0.82, -0.56, -0.27, 0, 0.27, 0.56, 0.82, 0.91, 1]
  const satin = [0.42, 0, 0.74]
  const hem = (v) => (Math.abs(v) === 0.91 ? 0xffad68 : 0xc63223)
  head.fabric = satin
  const ribbons = sides.map((s) => {
    head.grid(21, edges.length, (j, i) => {
      const t = j / 20
      const v = edges[i]
      const arc = sin(PI * t)
      const pleat = cos(2 * PI * v + 0.52 * s)
      const fold = sin(2 * PI * t)
      const width = 1.13 + (1.56 + 0.17 * s) * arc
      return head.vertex(
        hem(v),
        s * (0.6 + (6.68 - 0.28 * s) * arc + 1.08 * arc * v),
        11.08 + (1.72 + 0.41 * s) * arc + v * width + (0.86 + 0.38 * s) * fold,
        -13.14 + 1.81 * fold + (0.45 - 0.23 * arc) * pleat - 0.53 * v * arc,
        0.83 + 0.26 * arc - 0.24 * fold - 0.23 * pleat,
      )
    }, false)

    const end = part(head, 'Ribbon end', 0, 11.08, -13.35)
    end.fabric = satin
    end.grid(11, edges.length, (j, i) => {
      const t = j / 10
      const v = edges[i]
      const notch = Math.max(0, 1 - Math.abs(v)) * t ** 7
      const curl = sin(4.34 * t + 0.4 * s)
      return end.vertex(
        hem(v),
        s * (0.47 + 4.79 * t + (1.07 + 0.46 * s) * sin(PI * t) + v * (0.82 + 0.91 * t)),
        -(8.42 - 0.96 * s) * t + 1.77 * notch + 0.69 * v * t,
        -5.36 * t - 0.91 * sin(PI * t) + 0.74 * v * curl + 0.46 * cos(PI * v + 2 * t),
        0.83 - 0.26 * cos(PI * v + 2 * t) + 0.23 * curl,
      )
    }, false)
    end.fabric = null
    return end
  })
  head.oval(0xe04525, 0, 11.08, -13.47, 1.56, 2.02, 1.51, -0.23, 12)
  head.stroke(0xff9454, [
    [-0.1, 12.81, -14.12],
    [-0.41, 12.12, -14.71],
    [-0.68, 10.98, -14.85],
    [-0.79, 9.65, -14.23],
  ], 0.104)
  head.fabric = null
  return (body, t, jump, laugh) => {
    const u = t % 38.4
    // The tips follow the startle late, overshoot once, then pick up
    // the small repeated movement of her shoulders during the laugh.
    bend(u, laugh)
    const after = windowed(u, 6.28, 6.57, 6.72, 7.35)
    const swing = windowed(u, 6.54, 6.88, 6.96, 7.52)
    tail.rotation.set(
      -0.88 * head.rotation.x -
        0.71 * body.rotation.x +
        0.08 * jump -
        0.23 * after +
        0.22 * swing +
        0.067 * laugh * sin(t * 13 - 0.87),
      -0.33 * head.rotation.y,
      0.07 * sin(1.21 * t - 0.45) -
        0.13 * head.rotation.y +
        0.23 * after -
        0.16 * swing +
        0.04 * laugh * sin(t * 13 - 1.49),
    )
    // When Vera bends to pass the key, the raised shoulder takes the
    // weight of the hair. Let it slide out as she turns over that arm.
    const turn = T.MathUtils.clamp((Math.abs(head.rotation.y) - 0.15) / 0.69, 0, 1)
    const bow = T.MathUtils.clamp((head.rotation.x - 0.045) / 0.18, 0, 1)
    const support = -0.058 + 0.34 * turn + 0.34 * bow
    tail.rotation.x = Math.max(tail.rotation.x, support - head.rotation.x)
    for (const [i, end] of ribbons.entries()) {
      const beat = sin(t * 13 - 1.95 - 0.33 * i)
      end.rotation.set(
        0.84 * tail.rotation.x + 0.13 * after - 0.16 * swing + 0.07 * laugh * beat,
        0.57 * tail.rotation.y,
        0.69 * tail.rotation.z + sides[i] * (0.18 * after - 0.09 * swing + 0.04 * laugh * beat),
      )
    }
  }
}

function kernel(m, x, y, z, size, seed) {
  // The hull splits at the top, with three or four uneven petals.
  // Bake the toasted seams and reflected red from the paper into the folds.
  const turns = 3 + (seed % 2)
  const butter = [0xffcf6c, 0xfff4dc, 0xffedbd, 0xfff7e0, 0xffeeb9][seed % 5]
  m.grid(8, 14, (j, i, a) => {
    const b = (j / 7 - 0.5) * PI
    const twist = turns * a + 1.69 * seed + 0.85 * b
    const bloom = (0.5 + 0.5 * cos(twist)) ** 0.68
    const top = sin(b)
    const cut = (1 - bloom) * cos(b) ** 2
    const r = size * cos(b) * (0.63 + 0.64 * bloom + 0.095 * sin(5 * a - seed + b))
    const core = j === 7 || (j === 6 && bloom < 0.16)
    const hue = core ? 0xa94716 : cut > 0.74 ? 0xc77331 : j < 3 ? 0xe09a5d : butter
    const lift = (0.47 * bloom + 0.14 * cos(a + seed)) * cos(b)
    return m.vertex(
      hue,
      x + r * sin(a),
      y + size * (0.94 * top + lift - (j === 7 ? 0.32 : 0)),
      z + r * cos(a),
      0.73 + 0.54 * top + 0.25 * bloom - 0.28 * cut,
    )
  })
}

// The same reel as Vera's pin. Several narrow rings keep the foil
// against the tapered wall, following the paper between the stripes.
function paperRadius(y, a) {
  return 5.16 + (y - 0.72) * 2.98 / 12.92 + 0.089 * cos(8 * a)
}

function cartonPrint(tub) {
  const burgundy = 0x731d20
  const foil = 0xffc65d
  function print(dx, dy, rings, count) {
    tub.grid(rings.length, count, (j, i, angle) => {
      const [size, c, offset] = rings[j]
      const y = 8.84 + dy + size * cos(angle)
      const a = -2.17 + (dx + size * sin(angle)) / 7
      const r = paperRadius(y, a) + offset
      return tub.vertex(c, r * sin(a), y + 0.12 * sin(3 * a), r * cos(a))
    })
  }
  // Foil wings, each set along the cylinder rather than a flat badge.
  for (const side of sides) {
    for (let row = -1; row <= 1; row++) {
      tub.grid(4, 8, (j, i) => {
        const h = 8.84 + 1.08 * row + [-0.45, -0.26, 0.26, 0.45][j]
        const dx = 2.97 + i * (row === 0 ? 0.71 : 0.54)
        const a = -2.17 + side * dx / 7
        const r = paperRadius(h, a) + 0.096
        const dye = j === 0 || j === 3 || i === 7 ? burgundy : j === 1 ? 0xdc8131 : foil
        return tub.vertex(dye, r * sin(a), h + 0.12 * sin(3 * a), r * cos(a))
      }, false)
    }
  }
  print(0, 0, [
    [0, burgundy, 0.13], [0.46, burgundy, 0.13], [0.54, foil, 0.13],
    [1.72, ivory, 0.13], [2.59, foil, 0.13], [2.66, burgundy, 0.13],
    [2.94, burgundy, 0.13], [3.04, foil, 0.13], [3.23, foil, 0.13], [3.32, burgundy, 0.13],
  ], 22)
  for (let i = 0; i < 5; i++) {
    const a = i * 2 * PI / 5
    print(1.66 * sin(a), 1.66 * cos(a), [[0, burgundy, 0.23], [0.71, burgundy, 0.23]], 9)
  }
}

export function popcorn(tub, corn, part) {
  const red = 0xbd201d
  const rim = [
    [0, 5.12, 0.64],
    [0.52, 5.22, 1],
    [0.72, 5.16, 0.7],
    [13.64, 8.14, 1],
    [13.85, 8.29, 0.81],
    [14.02, 8.53, 1],
    [14.43, 8.5, 1.1],
    [14.62, 8.19, 1],
    [14.32, 7.94, 0.8],
    [12.6, 7.58, 0.64],
    [11.2, 7.23, 0.31],
  ]
  tub.fabric = [0.78, 0, 0.58]
  tub.grid(
    rim.length,
    48,
    (j, i, a) => {
      const [y, r, shade] = rim[j]
      const stripe = j > 0 && j < 5 && i % 6 < 3
      const radius = r + (j < 5 ? 0.089 * cos(8 * a) : 0)
      return tub.vertex(stripe ? red : ivory, radius * sin(a), y + 0.12 * sin(3 * a), radius * cos(a), shade)
    },
    true,
    true,
  )
  tub.loft(
    gold,
    [
      [1.32, 5.47, 5.47],
      [1.69, 5.54, 5.54],
    ],
    24,
  )
  // A pinstripe printed just below the rolled lip. Sample the paper
  // in the same angular steps so it holds against the eight creases.
  const border = [0x6d1e22, 0xe8a247, 0xffdb87, 0xaa2620, 0x791826, 0xffdd8b]
  const heights = [12.21, 12.37, 12.54, 12.65, 13.29, 13.52]
  tub.grid(heights.length, 48, (j, i, a) => {
    const h = heights[j]
    const r = paperRadius(h, a) + 0.056
    return tub.vertex(border[j], r * sin(a), h + 0.12 * sin(3 * a), r * cos(a))
  })
  cartonPrint(tub)
  tub.fabric = [0.94, 0, 0.43]
  const loose = []
  // Outer pieces leave the heap a little later and travel less far.
  const toss = new Map([
    [0, { delay: 0, flight: 0.36, drift: 0.03 }],
    [5, { delay: 0.02, flight: 0.29, drift: 0.22 }],
    [11, { delay: 0.045, flight: 0.24, drift: -0.51 }],
  ])
  for (let i = 0; i < 31; i++) {
    const a = i * 2.39996
    const r = 6.53 * Math.sqrt(i / 30)
    const x = r * sin(a), z = r * cos(a)
    const y = 15.77 - 0.053 * r * r + 0.75 * sin(i * 3.78)
    const size = 1.54 + 0.32 * cos(7 * i)
    if (toss.has(i)) {
      const piece = part(tub, 'Loose popcorn', x, y, z)
      piece.fabric = tub.fabric
      kernel(piece, 0, 0, 0, size * 0.88, i)
      kernel(piece, size * 0.57, size * 0.32, -0.44 * size, size * 0.62, i + 2)
      kernel(piece, -size * 0.51, size * 0.54, -0.36 * size, size * 0.56, i + 3)
      loose.push({ piece, rest: piece.position.clone(), ...toss.get(i) })
    } else kernel(tub, x, y, z, size, i)
  }
  kernel(corn, 0, 0, 0, 1.04, 2)
  // The top layer leaves the rim just as the carton stops rising.
  // Use the same clock as the cut so dropped frames cannot shift the landing.
  return (time, strength) => {
    const elapsed = time % 38.4 - 6.39
    for (const { piece, rest, delay, flight, drift } of loose) {
      const age = elapsed - delay
      const bounce = age > flight
      const duration = bounce ? flight * 0.41 : flight
      const t = T.MathUtils.clamp(bounce ? age - flight : age, 0, duration)
      // Half the acceleration of gravity in the figure's local units.
      const rise = 271 * t * (duration - t) * strength
      piece.position.copy(rest)
      if (!rise) {
        piece.rotation.set(0, 0, 0)
        continue
      }
      piece.position.y += rise
      piece.position.z += drift * rise
      // Tilt over a different edge on the way down. The two arcs
      // meet at the resting orientation even if an offer cuts the jump short.
      const turn = 2 * PI * (t / duration)
      const roll = (bounce ? -0.26 : 1) * strength * sin(turn)
      piece.rotation.set(0.22 * rise, (0.94 + drift) * roll, drift * rise + 0.51 * roll)
    }
  }
}

// The string runs through the top of the bow. Bend both strands in the
// same coordinates as the pinching hand, so the eye never leaves the key.
export function boothKey(root, part, body) {
  const rest = part(root, 'Cinema armrest', 26, 40, -2)
  const walnut = 0x58212a,
    patina = 0xc48541
  box(rest, 0x391b25, 0, -18.1, -4, 5, 35, 8)
  box(rest, 0x3e1820, 0, -0.1, 0, 8, 3.1, 29)
  box(rest, patina, 0, 1.36, 0, 8.2, 0.42, 29.15)
  rest.loft(
    walnut,
    [
      [1.56, 4.35, 15],
      [2.82, 4.29, 14.91],
      [3.35, 3.86, 14.41],
      [3.47, 2.4, 13.04],
    ],
    28,
  )
  for (const s of sides) {
    rest.stroke(
      0xb86740,
      [
        [-3.8 * s, 2.84, -6],
        [-4.27 * s, 2.84, 0],
        [-3.8 * s, 2.84, 6],
      ],
      0.14,
    )
    rest.oval(gold, 0, 1.34, 14.64 * s, 0.66, 0.56, 0.28)
  }
  const key = part(root, 'Booth key')
  key.fabric = [0.26, 0.4, 0.12]
  hoop(key, patina, 0, -2.34, 0, 2.38, 0.67, 2.16)
  hoop(key, gold, 0, -2.34, 0.23, 2.36, 0.43, 2.16)
  key.stroke(
    gold,
    [
      [0, -4.21, 0],
      [0, -8, 0],
      [0, -12, 0],
    ],
    0.61,
  )
  for (const y of [-4.96, -5.75, -9.28]) key.oval(gold, 0, y, 0, 1.01, 0.43, 0.83)
  box(key, patina, 0.91, -10.81, 0, 1.95, 2.46, 0.79)
  for (const y of [-10, -11.73]) box(key, gold, 1.65, y, 0, 2.36, 0.67, 1.14)
  key.fabric = null
  const cord = part(root, 'Booth key cord')
  const steps = 40
  cord.grid(steps + 1, 5, (j, i, a) => cord.vertex(i === 0 ? 0xffdda0 : 0xa45825, 0.32 * cos(a), j, 0.32 * sin(a)))
  cord.frustumCulled = false
  const guide = Array.from({ length: 9 }, () => new T.Vector3())
  const path = new T.CatmullRomCurve3(guide)
  const points = Array.from({ length: steps + 1 }, () => new T.Vector3())
  const dir = new T.Vector3(),
    right = new T.Vector3(),
    up = new T.Vector3()
  function lay() {
    const { position, normal } = cord.geometry.attributes
    for (let j = 0; j <= steps; j++) path.getPoint(j / steps, points[j])
    right.set(1, 0, 0)
    for (let j = 0; j <= steps; j++) {
      dir.subVectors(points[Math.min(steps, j + 1)], points[Math.max(0, j - 1)]).normalize()
      if (Math.abs(dir.dot(right)) > 0.985) right.set(0, 1, 0)
      up.crossVectors(dir, right).normalize()
      right.crossVectors(up, dir)
      for (let i = 0; i < 5; i++) {
        const k = j * 5 + i,
          a = (i * PI * 2) / 5,
          x = cos(a),
          y = sin(a),
          p = points[j]
        const u = x * right.x + y * up.x,
          v = x * right.y + y * up.y,
          w = x * right.z + y * up.z
        position.setXYZ(k, p.x + 0.32 * u, p.y + 0.32 * v, p.z + 0.32 * w)
        normal.setXYZ(k, u, v, w)
      }
    }
    position.needsUpdate = normal.needsUpdate = true
  }
  const wrist = new T.Quaternion(),
    pad = new T.Vector3(-2.25, -4.54, 1.65)
  const resting = { grasp: 0, palm: [0, 0, 0], wrist }
  let settled = false
  return (t, u) => {
    if (settled && u === 5) return resting
    settled = u === 5
    const lift = windowed(u, 0.77, 1.68, 2.88, 3.44)
    const free = ease(u, 0.76, 1.4)
    const laid = ease(u, 3.33, 3.66)
    const grasp = windowed(u, 0.02, 0.71, 3.74, 4.46)
    const pin = keys(u, [
      [0, 0, 68, -8],
      [0.76, 0, 68, -8],
      [1.21, 0, 87, -10],
      [1.59, 4, 96, 1],
      [1.96, 22, 91, 3],
      [2.26, 33, 82, -10],
      [2.49, 34, 80, -14],
      [2.84, 33, 80, -12],
      [3.19, 30, 66, -6],
      [3.65, 26, 45.8, 9],
    ])
    const at = keys(u, [
      [0, 0, 55, 13.4],
      [0.76, 0, 55, 13.4],
      [1.23, 1, 65, 16],
      [1.61, 6, 73, 18],
      [2.03, 23, 69, 8],
      [2.32, 33, 63, -5],
      [2.61, 37, 61, -16],
      [2.92, 33, 59, -12],
      [3.12, 28, 57, -6],
      [3.33, 26, 56.2, -1.8],
    ])
    const ride = new T.Vector3(...grip(body, 0, 23, 13.6))
    key.position.copy(ride).lerp(new T.Vector3(...at), free)
    key.rotation.set(
      PI * 0.5 * laid,
      0.38 * lift + 0.08 * (1 - laid),
      0.21 * lift * sin((u - 1.76) * 7.4) + 0.035 * (1 - free) * sin(t * 2.5),
    )
    if (u >= 3.33) key.position.y = 44.2 + 12 * cos(PI * 0.5 * laid)
    const nape = new T.Vector3(...grip(body, 0, 36, -8))
    const hand = nape.lerp(new T.Vector3(...pin), free)
    guide[0].copy(key.position)
    guide[4].copy(hand)
    guide[8].copy(key.position)
    const rise = windowed(u, 0.76, 1.23, 1.52, 1.88)
    for (const s of sides) {
      const start = s > 0 ? 0 : 8
      for (let j = 1; j <= 3; j++) {
        const f = j / 4
        const [dx, dy, dz] = [
          [6.2, 29, 10.9],
          [9.1, 34, 4.3],
          [7, 36, -4.7],
        ][j - 1]
        const point = guide[start + j * s].set(...grip(body, s * dx, dy, dz))
        const hanging = new T.Vector3().lerpVectors(key.position, hand, f)
        const arc = sin(f * PI)
        hanging.x += s * arc * (0.86 + 12.7 * rise)
        hanging.z += arc * (rise * 3.7 + 1.8 * sin(5 * u) * lift)
        hanging.y += rise * 5 * arc
        point
          .lerp(hanging, free)
          .lerp(new T.Vector3(26 + 2.45 * arc * s, 43.94, lerp(-1.8, 9, f) + 1.4 * arc), laid)
      }
    }
    lay()
    const high = windowed(u, 0.33, 1.23, 2.9, 3.61)
    wrist.setFromEuler(new T.Euler(-1.17 - 1.79 * high, -0.52 * high, 0.31 - 0.56 * high, 'YXZ'))
    const palm = hand.clone().sub(pad.clone().applyQuaternion(wrist))
    return { grasp, palm: palm.toArray(), wrist }
  }
}
