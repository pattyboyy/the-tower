import { Vector3 } from 'three'
import { sin, cos, PI, ease, windowed, lerp, gold } from './workshop.js'

const canvas = 0xb36739,
  edge = 0x74372a,
  thread = 0xffcd83,
  teal = 0x459da0,
  red = 0x972d3b,
  cream = 0xffe9c3

// Ragged, flat paint dragged across cloth, in the coordinates of the cut.
function stain(m, surface, colour, u, v, w, h, slant = 0) {
  m.grid(
    5,
    7,
    (i, j) => {
      const a = j / 3 - 1,
        b = i / 2 - 1
      const y = v + h * (b * (0.88 + 0.17 * sin(j * 7.5 + v)) + 0.12 * cos(5 * j))
      const x = u + slant * b + w * a * (1 - 0.34 * b * b + 0.11 * sin(7 * i))
      return m.vertex(colour, ...surface(x, y), 0.93 + 0.22 * cos(5 * j + v) - 0.12 * b)
    },
    false,
  )
}

// A russet heel counter over the dark upper. Sample the same last for
// the larger splashes of paint that missed the apron.
function paintShoes(foot, side) {
  const rows = [
    [-3.98, 4.63, 9.96, 3.72],
    [-3.36, 4.73, 9.91, 3.78],
    [-2.2, 4.61, 9.67, 3.62],
    [-1.39, 4.44, 9.13, 3.34],
    [-0.78, 4.23, 8.52, 2.96],
    [0.72, 4.03, 7.04, 1.86],
    [2.25, 3.91, 5.3, 1.31],
    [4.4, 3.2, 3.5, 1],
  ]
  const surface = (a, row, lift = 0.23) => {
    const i = Math.min(6, Math.floor(row))
    const at = (k) => lerp(rows[i][k], rows[i + 1][k], row - i)
    const w = at(1) * (0.948 + 0.07 * Math.max(0, cos(a)))
    return [(w + lift) * sin(a), at(0), at(3) + (at(2) + lift) * cos(a)]
  }
  const shade = [0.55, 0.75, 0.94, 1, 1.05, 1, 0.82, 0.6]
  foot.grid(rows.length, 19, (j, i) => {
    const a = PI + (i / 9 - 1) * (1.11 + 0.084 * j)
    const colour = i === 0 || i === 18 ? thread : i === 9 ? edge : 0x964735
    return foot.vertex(colour, ...surface(a, j, 0.13), shade[j])
  }, false)
  // A strip of binding around the heel and an off-centre splash of ochre.
  foot.stroke(0xe09c53, rows.slice(0, 7).map((_, j) => surface(PI, j, 0.19)), 0.21)
  stain(foot, surface, 0xf7b54c, 2.68 + 0.18 * side, 3.62 - 0.37 * side, 0.13, 1.08, 0.09 * side)
  stain(foot, surface, cream, 2.38 + 0.18 * side, 2.97 + 0.4 * side, 0.08, 0.54)
  const offset = side * 0.2
  stain(foot, surface, cream, side * 1.39, 2.9 + offset, 0.125, 1.07, 0.08)
  stain(foot, surface, teal, side * (1.23 + offset), 1.48, 0.096, 0.65)
  stain(foot, surface, 0xe9a84d, side * 1.71, 2 - offset, 0.08, 0.78)
}

// A folded strip of paint rag on the working wrist, clear of the brush hand.
function wristRag(arm) {
  const first = arm.vertices.length
  const navy = 0x23465c
  const folds = [
    [-18.67, 2.03, 2.38, 0, 0.55],
    [-18.38, 2.56, 2.88],
    [-17.77, 2.61, 2.96, 0, 1.2],
    [-17.43, 2.39, 2.76, 0, 0.68],
    [-16.51, 2.76, 3.09, 0, 1.18],
    [-15.23, 2.82, 3.18],
    [-14.91, 2.73, 3.05, 0, 0.67],
    [-14.44, 2.97, 3.29, 0, 1.2],
    [-13.65, 2.99, 3.22],
    [-13.4, 2.56, 2.74, 0, 0.51],
  ]
  const rise = (a, y) => 0.45 * sin(a + y * 0.47) + 0.18 * cos(3 * a)
  arm.loft(navy, folds, 28, (v, a) => {
    v[1] += rise(a, v[1])
    v[3] *= 0.96 + 0.17 * sin(a * 8)
  })
  for (const j of [2, 7]) {
    const [y, w, d] = folds[j]
    arm.grid(2, 28, (i, k, a) =>
      arm.vertex(cream, (w + 0.05) * sin(a), y + rise(a, y) + (i - 0.5) * 0.32, (d + 0.05) * cos(a)))
  }
  arm.oval(navy, -2.75, -16.1, 0.85, 1.33, 1.65, 1.51, 0.28)
  const cloth = (a, y) => [2.91 * sin(a), y, 3.26 * cos(a)]
  stain(arm, cloth, thread, -0.54, -16.3, 0.16, 1.15, 0.24)
  stain(arm, cloth, teal, 0.17, -15.7, 0.22, 0.83, 0.09)
  stain(arm, cloth, cream, -0.88, -15.2, 0.08, 0.53)

  // Let the two loose corners fall under gravity as she turns the brush.
  const start = arm.vertices.length / 3
  const weights = []
  for (const side of [-1, 1]) {
    arm.grid(9, 7, (i, j) => {
      const u = i / 8, v = j / 3 - 1
      const length = u * (4.23 - side * 0.92 + v * side * 0.64)
      const x = -3.03 - 2.58 * sin(u * 1.84) - 0.34 * cos(v * 4)
      const y = -16 + length * 0.76 + 0.73 * v
      const z = 0.68 + side * length * 0.59 + v * (0.87 + u * 0.51)
      weights.push(u * u * (1 - side * 0.21))
      const colour = i === 7 ? thread : j === 1 ? 0x3e858e : navy
      return arm.vertex(colour, x, y, z, 0.93 + 0.25 * cos(v * 5 - u * 3))
    }, false)
  }
  // Seat the wrap above the wrist bones, where the arm widens.
  for (let i = first; i < arm.vertices.length; i += 3) {
    arm.vertices[i] *= 1.18
    arm.vertices[i + 1] += 2.92
    arm.vertices[i + 2] *= 1.14
  }
  const rest = arm.vertices.slice(start * 3)
  const down = new Vector3()
  const inverse = arm.quaternion.clone()
  return () => {
    down.set(0, -1, 0).applyQuaternion(inverse.copy(arm.quaternion).invert())
    const { position } = arm.geometry.attributes
    for (let i = 0; i < weights.length; i++) {
      const w = weights[i]
      position.setXYZ(
        start + i,
        rest[i * 3] + w * down.x,
        rest[i * 3 + 1] + 2.4 * w * down.y,
        rest[i * 3 + 2] + 1.86 * w * down.z,
      )
    }
    position.needsUpdate = true
    arm.geometry.computeVertexNormals()
  }
}

export function workClothes(body, limbs, head, hair) {
  // Flat woven braces meet at the back. The tails fall over the waist seam.
  for (const { s, upper, foot } of limbs) {
    paintShoes(foot, s)
    const path = [
      [5 * s, 21, 9.55],
      [6.4 * s, 27, 8.71],
      [7 * s, 30, 7.2],
      [7.3 * s, 32.36, 1.2],
      [7.1 * s, 31.46, -4.82],
      [6.4 * s, 28.45, -8.38],
      [0.4 * s, 19, -9.95 - 0.43 * s],
      [-5.6 * s, 10.6, -8.54],
    ]
    body.stroke(canvas, path, 1.56, [0, 0, 1], 0.27, 8)
    body.stroke(
      thread,
      path.map(([x, y, z]) => [x + s * 0.93, y + 0.22, z + 0.34 * Math.sign(z)]),
      0.105,
    )
    // Fit the specks to the actual folds of the turned short sleeves.
    const cuff = (a, y) => {
      const t = ease(-y, -2, 12)
      const k = 1.019 + t * (0.03 * cos(4 * a + s) + 0.018 * sin(7 * a))
      return [(5.15 + 0.084 * y) * sin(a) * k, y, (5.56 + 0.094 * y) * cos(a) * k]
    }
    for (const [c, a, y, w, h, k] of [
      [teal, 1.66, -6, 0.19, 2.83, 0.14],
      [cream, 1.32, -7, 0.09, 1.37, -0.04],
      [red, 1.92, -3.5, 0.13, 1.23, 0.12],
      [teal, 1.41, -2.5, 0.08, 0.68, 0],
      [0xe98331, 1.87, -9, 0.16, 1, 0.09],
      [red, 1.19, -4.5, 0.057, 0.65, 0],
    ])
      stain(upper, cuff, c, a * s, y, w, h, k * s)
    // She tests the brush on the sleeve. Follow the turned cotton around
    // the arm, splitting into individual bristle marks at the dry end.
    const [dark, mid, light] = s > 0 ? [0xa53020, 0xe05326, 0xffb24a] : [0x203c66, 0x20578d, 0x51a4ba]
    const dry = (a, y, lift) => {
      const [x, h, z] = cuff(a * s, y)
      return [x + s * lift * sin(a), h, z + lift * cos(a)]
    }
    const brush = (a, y) => dry(a, y, .04)
    stain(upper, brush, dark, 2.25, -4.34, .32, 3.26, .18)
    stain(upper, brush, mid, 2.74, -5.16, .098, 1.28, .16)
    stain(upper, brush, light, 2.73, -3.44, .062, .51)
    stain(upper, brush, dark, 2.38, -8.56, .057, .49)
    stain(upper, brush, mid, 1.46, -1.82, .105, .69, -.08)
    stain(upper, brush, cream, 2.67, -7.47, .073, .54)
    // Lift the bristles in small groups instead of ending the swipe in a line.
    const bristle = (a, y) => dry(a, y, .105)
    for (const [a, y, w, h, k, pigment] of [
      [2.04, -4.36, .087, 1.85, .26, mid],
      [2.31, -3.81, .13, 2.63, .24, mid],
      [2.19, -5.32, .059, 1.34, .18, mid],
      [2.46, -3.61, .054, 2.14, .11, light],
      [2.41, -6.32, .053, .65, .07, mid],
      [1.93, -3.48, .042, .62, .04, light],
    ]) stain(upper, bristle, pigment, a, y, w, h, k)
  }
  body.grid(
    8,
    13,
    (r, j) => {
      const y = 9 + 2 * r,
        x = (j / 6 - 1) * (10.3 - 0.52 * r)
      return body.vertex(
        j === 0 || j === 12 ? edge : canvas,
        x,
        y,
        body.chest(x, y) + 0.49 + 0.12 * cos(x * 2),
      )
    },
    false,
  )
  for (const s of [-1, 1]) body.oval(gold, 5.48 * s, 22, 9.68, 0.71, 0.73, 0.36)
  const wrap = (a, y, lift = 0) => {
    const fold = 0.35 * cos(7 * a + 0.08 * y) + 0.19 * sin(11 * a - 0.2 * y)
    const r = ease(y, -4, 11)
    const wave = fold * (1 - 0.85 * r)
    return [(13.66 - 1.35 * r + wave + lift) * sin(a), y, (10.82 - 1.78 * r + wave + lift) * cos(a)]
  }
  body.grid(12, 48, (r, j, a) => {
    const y = [-4.35, -4, -3.65, -3.42, -1, 2, 5.4, 8, 8.26, 10.6, 10.92, 11.2][r]
    const [x, h, z] = wrap(a, y, r >= 7 ? 0.39 : 0)
    return body.vertex(
      [0, 7, 11].includes(r) ? edge : r === 2 || r === 9 ? thread : canvas,
      x,
      h - 0.64 * cos(4 * a) * ease(-y, 0, 4),
      z,
      0.93 + 0.15 * cos(7 * a + y * 0.08),
    )
  })
  const cloth = (a, y) => wrap(a, y, 0.19)
  for (const [c, a, y, w, h, k] of [
    [0x223f56, 1.36, 2.6, 0.145, 3.4, -0.14],
    [teal, 1.31, 2.82, 0.113, 2.7, -0.14],
    [cream, 1.09, 4.6, 0.044, 1.21, 0.03],
    [cream, 1.48, -0.36, 0.06, 1.2, -0.05],
    [red, 1.78, 4.5, 0.092, 2.1, 0.1],
    [teal, 1.87, 2.4, 0.038, 0.6, 0],
    [thread, 1.64, 1.5, 0.03, 0.56, 0],
    [cream, 2.04, 6.4, 0.055, 0.79, 0],
    [0x384c55, 2.56, 0.63, 0.077, 1.39, 0.08],
  ])
    stain(body, cloth, c, a, y, w, h, k)
  apronBow(body)
  copperBob(head, hair)
  beret(head)
  return wristRag(limbs[1].lower)
}

// The two faces of each canvas loop double back into the knot. The
// longer end follows the left hip and stops just above the stool.
export function apronBow(body) {
  const binding = 0xffbe68
  const cloth = (j) => (j === 0 || j === 8 ? edge : j === 1 || j === 7 ? binding : 0xb65b30)
  const across = [-1, -0.81, -0.61, -0.4, 0, 0.4, 0.61, 0.81, 1]
  for (const s of [-1, 1]) {
    body.grid(19, 9, (i, j) => {
      const a = PI * i / 18
      const out = sin(a)
      const u = across[j]
      const x = 0.62 + (6.38 + 0.58 * s) * out + 0.32 * u * out
      const y = 9.47 + (1.16 - 0.48 * s) * out + u * (0.86 + 1.32 * out)
      const fold = cos(2 * PI * u + 0.82 * a) * (0.12 + 0.15 * (1 - out))
      const z = -11.9 + 0.027 * x * x + (1.13 + 0.44 * out) * cos(a) + fold
      return body.vertex(cloth(j), s * x, y, z, 0.79 - 0.28 * cos(a) + 0.12 * u - fold)
    }, false)
    body.grid(13, 9, (i, j) => {
      const t = i / 12
      const u = across[j]
      const x = 0.88 + (4.77 + 0.7 * s) * t + 0.66 * sin(PI * t) + u * (0.91 + 1.02 * t)
      const y = 9.4 - (10.13 + 1.44 * s) * t + 0.53 * u - 0.7 * Math.abs(u) * t
      const fold = 0.19 * cos(4 * u + 5 * t + s)
      // Turn the far end out around the hip, keeping its edge visible.
      const twist = s < 0 ? t * (0.38 - 0.94 * u) : 0.27 * u
      const z = -11.65 - 0.86 * t + 0.025 * x * x + fold + twist
      return body.vertex(cloth(j), x * s, y, z, 0.68 + 0.31 * sin(PI * t) - fold)
    }, false)
  }
  body.oval(edge, 0, 9.43, -11.78, 1.79, 1.81, 1.47)
  body.oval(canvas, 0.09, 9.53, -12.3, 1.41, 1.84, 1.28, 0.24)
}

// A short broken bob. The front edge follows the brow, with the heavier
// ends turning under at the neck. Keep the crown inside the felt.
function copperBob(head, hair) {
  head.fabric = [0.57, 0, 0.53]
  const cut = (a, t) => {
    const front = ease(cos(a), 0.39, 0.78)
    const w = 0.47 * sin(7 * a + 1.2) + 0.36 * cos(13 * a) + 0.21 * sin(19 * a)
    const end = lerp(-2.16 - cos(a) + w, 9.74 + 0.5 * sin(4 * a) + 0.48 * w, front)
    const y = lerp(end, 12.43, t)
    const twist = a - 0.13 * sin(a) * sin(PI * t) + 0.06 * sin(6 * a + 7 * t)
    const ridge = 0.28 * sin(13 * a + 5 * t) + 0.17 * sin(21 * a - 4 * t)
    const r = 7.76 + ridge + 0.8 * sin(PI * t) - 1.36 * t * t - 0.71 * front
    return [r * sin(twist), y, (r + 1) * cos(twist) - 0.56 - 0.74 * (1 - front) * (1 - t)]
  }
  head.grid(14, 88, (j, i, a) => {
    const [x, y, z] = cut(a, j / 13)
    const tone = 0.88 + 0.15 * sin(13 * a + j * 0.4) + 0.1 * cos(18 * a)
    return head.vertex(i % 11 === 2 ? 0x883419 : hair, x, y, z, tone)
  })
  for (let i = 0; i < 23; i++) {
    const a = 1.02 + i * (2 * PI - 2.04) / 22
    const strand = [0.91, 0.7, 0.46, 0.22, 0.08, 0].map((t, j) => {
      const [x, y, z] = cut(a + 0.07 * sin(6 * t + i), t)
      const flare = 0.51 + 0.62 * cos(6 * a + 6 * t)
      return [x + flare * sin(a), y - (j === 5 ? 0.8 + sin(i * 4) : 0),
        z + flare * cos(a), [0.14, 0.79, 1, 0.82, 0.54, 0.06][j]]
    })
    head.stroke([hair, 0xa0461d, 0x81341b, 0xbf5520][i % 4], strand, 0.85 + 0.23 * cos(i))
  }
  // Bangs part just above the right eye.
  for (let i = -4; i <= 4; i++) {
    const s = i / 4
    const x = 5.45 * s
    const z = 7.71 - 2.49 * s * s
    head.stroke(i % 2 ? hair : 0xab4924, [
      [2 + x * 0.45, 12.4, z - 1.82, 0.36],
      [0.92 + x * 0.88, 11.61, z - 0.55],
      [x + 0.09, 10.38 + 0.23 * sin(i), z + 0.1, 0.85],
      [x - 0.78 + 0.52 * s, 9.18 + 0.51 * cos(2 * i) - 0.53 * s * s, z - 0.11, 0.05],
    ], 0.95, [0, 0, 1], 0.62)
  }
  for (const side of [-1, 1]) {
    head.stroke(0xb45126, [
      [5.75 * side, 11, 4.45, 0.38], [6.7 * side, 8.96, 5.18],
      [6.32 * side, 6.92, 4.52], [6.42 * side, 4.97, 4.61, 0.87],
      [6.98 * side, 3.12, 5.43, 0.46], [6.64 * side, 1.33, 5.11, 0.06],
    ], 0.67)
  }
  head.fabric = null
  head.stroke(gold, [
    [7.14, 8.15, 5.65], [8.21, 7.93, 4.06], [9.14, 7.59, 2.8],
    [9.68, 7.37, 1.85], [9.39, 6.86, 0],
  ], 0.3)
  head.oval(gold, 7.14, 8.15, 5.65, 0.45, 0.45, 0.4, 0, 8)
}

// Lift the leather band off the eyebrows and pull the felt back over
// the left ear. The crown and its paint flecks share the same tilt.
function beret(head) {
  const rake = (a) => 1.24 * cos(a) + 0.57 * sin(a)
  head.loft(0x632027, [
    [9.87, 7.62, 8.32, -0.69, 0.52],
    [10.24, 7.95, 8.64, -0.68],
    [11.47, 7.68, 8.41, -0.65],
  ], 48, (v, a) => { v[1] += rake(a) })
  const crown = head.vertices.length
  const segments = 64
  head.loft(0xb0222c, [
    [10.78, 7.93, 8.52, -0.75, 0.58],
    [10.98, 9.43, 9.38, -1.54, 0.66, -1.08],
    [11.82, 10.63, 10.17, -2.43, 0.91, -1.79],
    [13.12, 10.76, 10.43, -2.71, 1.02, -1.86],
    [14.7, 9.93, 9.93, -2.65, 1.04, -1.66],
    [16.22, 8.04, 8.31, -2.42, 1.11, -1.18],
    [17.4, 4.95, 5.33, -2.38, 1.06, -0.83],
    [17.88, 1.1, 1.2, -2.39, 0.85, -0.62],
  ], segments, (v, a, i) => {
    const ridge = cos(8 * a + 0.32 * i + 0.94 * sin(3 * a))
    const fold = sin(PI * i / 7)
    v[1] += (1 - i / 7) * rake(a) + fold * (1.62 * sin(a) + 0.63 * cos(a) + 0.34 * ridge)
    v[0] += 0.32 * sin(a) * fold * ridge
    v[2] += 0.32 * cos(a) * fold * ridge
    v[3] *= 1 + 0.095 * ridge * fold
  })
  // Pin the raised seams to the same rippling rings as the felt.
  const felt = (row, sector, lift) => {
    const k = crown + 3 * (row * segments + sector)
    const a = 2 * PI * sector / segments
    const up = ease(row, 2, 6)
    return [
      head.vertices[k] + lift * (1 - up) * sin(a),
      head.vertices[k + 1] + lift * up,
      head.vertices[k + 2] + lift * (1 - up) * cos(a),
    ]
  }
  for (let sector = 5; sector < segments; sector += 16) {
    head.grid(6, 4, (i, j) => {
      const row = i + 2
      const line = felt(row, sector, j === 2 ? 0.12 : 0.062)
      const next = felt(row, sector + (j < 2 ? -1 : 1), 0.05)
      const w = [0.35, 0.1, 0.05, 0.32][j]
      return head.vertex([0x96222d, 0x651522, 0xe84337, 0xad2732][j], ...line.map((p, k) => lerp(p, next[k], w)))
    }, false)
  }
  // The piping follows the roll of the crown all the way around.
  head.grid(3, segments, (i, j) => {
    const edge = felt(2, j, [0.05, 0.15, 0.07][i])
    const next = felt(3, j, 0.07)
    return head.vertex([0x621328, 0xe4523e, 0x841526][i], ...edge.map((p, k) => lerp(p, next[k], i * 0.22)))
  })
  head.oval(0x832231, -0.51, 18.15, -2.47, 0.61, 1.14, 0.69, -0.38)
  // Seat the splashes directly on the folds of the last full ring.
  for (const [sector, c, size] of [[9, 0xf0bd32, 0.76], [11, teal, 0.52], [12, cream, 0.37], [14, cream, 0.2]]) {
    const k = crown + 3 * (6 * segments + sector)
    const [x, y, z] = head.vertices.slice(k, k + 3)
    head.oval(c, x, y + 0.06, z, size, 0.19, size * 0.61, -0.1, 7)
  }
}

export function paintingTools(part, root) {
  const dish = part(root, 'Porcelain mixing dish', -4, 53, 25)
  dish.loft(
    0xf5e1bf,
    [
      [-1.35, 6.28, 4.6, 0, 0.6],
      [-1.1, 8, 5.4],
      [0.84, 10.63, 8],
      [1.22, 10.55, 7.9],
      [1.29, 9.79, 7.19],
      [0.45, 8.94, 6.44, 0, 0.8],
      [0.23, 5, 3.68],
    ],
    32,
  )
  // A cobalt rim and a broken ochre stripe on the outside of the porcelain.
  dish.grid(2, 48, (i, j, a) => {
    const width = i ? 0.4 : -0.28 + 0.13 * cos(18 * a)
    return dish.vertex(0x1d496b, (10.1 + width) * sin(a), 1.34 - 0.06 * i, (7.51 + width) * cos(a))
  })
  dish.grid(2, 32, (i, j, a) =>
    dish.vertex(j % 4 ? gold : 0x2f7089, (10.29 + 0.39 * i) * sin(a), 0.49 + 0.31 * i, (7.69 + 0.39 * i) * cos(a)),
  )
  const paints = [0x164358, 0xffaa26, 0x761733, 0xd84724, 0x6a932e, 0xf7e199]
  dish.fabric = [0.23, 0.02, 0.17]
  for (const [i, paint] of paints.entries()) {
    const angle = i * PI / 3 + 0.09 * sin(i * 5)
    const x = 6.97 * cos(angle)
    const z = 4.98 * sin(angle)
    const pull = angle + 0.64 + 0.57 * sin(i * 2.4)
    // A palette knife leaves a scalloped foot and a hooked peak.
    dish.loft(paint, [
      [0.37, 2.23, 1.72], [0.78, 2.1, 1.64], [1.19, 1.68, 1.08],
      [1.57, 0.86, 0.53], [1.9 + 0.23 * cos(4 * i), 0.13, 0.1],
    ], 13, (v, a, row) => {
      const ridge = 1 + 0.13 * sin(3 * a + i) + 0.07 * cos(5 * a + row)
      v[0] = x + v[0] * ridge - 0.058 * row * row * cos(pull)
      v[1] += 0.13 * sin(2 * a + i)
      v[2] = z + v[2] * ridge - 0.048 * row * row * sin(pull)
      v[3] *= 0.82 + 0.19 * sin(4 * a - row) + 0.08 * row
    })
    dish.stroke(cream, [
      [x - 1, 1.22, z - 0.62, 0.06], [x - 0.64, 1.46, z - 0.48],
      [x - 0.41 * cos(pull), 1.74, z - 0.37 * sin(pull), 0.11],
    ], 0.19, [0, 1, 0], 0.68, 5)
    dish.oval(paint, 8.71 * cos(angle - 0.18), 0.98, 6.35 * sin(angle - 0.18), 0.42, 0.17, 0.35, 0, 5)
  }
  dish.loft(
    teal,
    [
      [0.26, 3.88, 2.81],
      [0.58, 3.64, 2.65],
    ],
    24,
    (v, a) => {
      v[0] += 0.25 * sin(4 * a)
    },
  )
  dish.stroke(
    0x98cfc1,
    [
      [-3, 0.59, -0.85, 0.1],
      [-2.46, 0.61, -1.51],
      [-0.57, 0.61, -2.16],
      [1.9, 0.6, -1.83, 0.1],
    ],
    0.17,
  )
  // A crescent of unmixed cream follows the brush around the blue well.
  const swirl = part(dish, 'Pigment swirl')
  swirl.fabric = dish.fabric
  swirl.matrixAutoUpdate = false
  for (const [c, start, width, radius] of [
    [0x226878, 0, 0.48, 2.47],
    [0xe8f9cc, -0.25, 0.38, 2.21],
    [0x9de1cb, -1.7, 0.41, 1.74],
  ]) {
    const trail = Array.from({ length: 9 }, (_, i) => {
      const f = i / 8, a = start - 3.72 * f
      const r = radius - 0.98 * f
      return [r * sin(a), 0.69 + 0.09 * (1 - f), r * cos(a), 0.09 + sin(PI * f)]
    })
    swirl.stroke(c, trail, width, [0, 1, 0], 0.52, 5, 15)
  }
  swirl.oval(0x75c6bd, 0, 0.69, 2.31, 0.76, 0.23, 0.68, 0, 8)
  const brush = part(root, 'Sable brush')
  brush.loft(
    0x9e301e,
    [
      [-6.4, 0.74, 0.74],
      [1.4, 0.71, 0.71],
      [9.05, 0.38, 0.32],
      [9.45, 0.16, 0.16],
    ],
    10,
  )
  brush.loft(
    gold,
    [
      [-9.37, 0.86, 0.84],
      [-8.86, 0.96, 0.94],
      [-6.65, 0.84, 0.84],
      [-6.4, 0.93, 0.93],
      [-6.04, 0.86, 0.86],
    ],
    12,
  )
  brush.loft(
    0x462624,
    [
      [-11.77, 0.06, 0.07],
      [-10.79, 0.77, 0.7],
      [-10.16, 0.91, 0.89],
      [-9.25, 0.79, 0.76],
    ],
    12,
  )
  const bristles = part(brush, 'Wet pigment')
  bristles.loft(
    teal,
    [
      [-11.79, 0.084, 0.07],
      [-11.44, 0.47, 0.41],
      [-10.73, 0.87, 0.79],
      [-10.27, 0.97, 0.93],
    ],
    12,
    (p, a, i) => {
      if (i === 3) p[1] += 0.32 * sin(3 * a)
    },
  )
  const rinse = part(root, 'Blue rinse jar', 9, 65, 32)
  // Turn the rolled lip back down to the water. The window catches a
  // narrow strip of enamel and breaks at the edges of the paper band.
  rinse.fabric = [0.24, 0.13, 0.06]
  const enamel = 0x24516e
  const rows = [
    [-5, 3.56, 0.35], [-4.83, 3.93, 0.57], [-4.51, 4.04, 1.24],
    [-4.24, 3.96, 0.8], [-2.31, 4, 1], [0.46, 4, 1], [3.54, 4, 1.09],
    [3.84, 4.06, 0.58], [4.05, 4.32, 0.69, 0x9e5224], [4.36, 4.42, 1.09, gold],
    [4.59, 4.23, 1.28, 0xffdf94], [4.61, 3.97, 1.16, gold],
    [4.36, 3.8, 0.51], [3.35, 3.71, 0.6], [3.19, 3.68, 0.43],
  ]
  rinse.grid(rows.length, 48, (i, j, a) => {
    const [y, r, shade, colour] = rows[i]
    const reflection = Math.exp(-43 * (a - 1.49 - 0.026 * y) ** 2)
    const tone = shade * (0.84 + 0.25 * sin(4 * a) + 0.93 * reflection)
    const fleck = (j === 11 && i === 9) || (j === 20 && i === 10)
    return rinse.vertex(fleck ? edge : colour ?? enamel, r * sin(a), y, r * cos(a), tone)
  })
  const band = [-2.22, -2.1, -1.25, -1.14, -0.81, -0.72, 0.29, 0.38]
  rinse.grid(band.length, 48, (i, j, a) => {
    const nick = j === 14 || j === 15 ? 0.27 * (i === 7 ? -1 : i === 0 ? 1 : 0) : 0
    const y = band[i] + nick + 0.1 * sin(3 * a)
    return rinse.vertex(i === 3 || i === 4 ? red : cream, 4.04 * sin(a), y, 4.04 * cos(a),
      (i === 0 || i === 7 ? 0.5 : 0.85) + 0.23 * cos(3 * a + 1.26))
  })
  // Paint trails cling to the outside and end in a thicker bead.
  for (const [a, low, colour, w] of [
    [1.27, 1.64, cream, 0.22], [2.27, -2.69, 0xee9a32, 0.31], [2.58, 1.48, teal, 0.39],
  ]) {
    const trail = [[4.57, 4.23, 1.51], [4.33, 4.39, 1.67], [3.83, 4.13, 1.22],
      [3.4, 4.03, 1.1], [2.8, 4.03, 0.62], [low + 0.43, 4.07, 0.48], [low, 4.07, 0.8]]
    rinse.grid(trail.length, 7, (i, j) => {
      const [y, r, width] = trail[i]
      const u = j / 3 - 1
      const b = a + 0.043 * sin(y * 1.38 + a) + u * width * w / r
      const d = r + 0.15 * (1 - u * u)
      return rinse.vertex(colour, d * sin(b), y, d * cos(b), 0.97 - 0.32 * u)
    }, false)
    const end = a + 0.043 * sin(low * 1.38 + a)
    rinse.oval(colour, 4.08 * sin(end), low, 4.08 * cos(end), w, w * 1.32, w, 0, 8)
  }
  rinse.oval(0x477785, 0, 3.29, 0, 3.76, 0.16, 3.76, 0, 22)
  rinse.oval(0x91bdb7, -1.61, 3.41, 1.33, 0.92, 0.06, 0.45, 0, 10)
  const ripple = part(root, 'Water ring', 9, 68.52, 32)
  ripple.grid(3, 28, (i, j, a) => {
    const r = [2.09, 1.96, 1.69][i]
    return ripple.vertex(i === 1 ? 0xeafae1 : 0x54918f, r * sin(a), i === 1 ? 0.07 : 0, r * cos(a))
  })
  const wake = part(root, 'Rinse pigment', 9, 68.49, 32)
  wake.grid(5, 42, (i, j) => {
    const t = j / 41, a = -6.1 * t
    const r = 0.96 + 2.16 * t + (i / 2 - 1) * (0.15 + 0.52 * sin(PI * t))
    return wake.vertex([0x629c99, 0x7edac5, 0x187c87, 0x15536e, 0x559a9b][i],
      r * sin(a), 0.025 * sin(PI * t), r * cos(a))
  }, false)
  const down = new Vector3(0, -1, 0),
    axis = new Vector3(),
    contact = new Vector3(),
    wipePoint = new Vector3(),
    hand = new Vector3()
  return function paint(t, r, body, pose, check, wash, match, wipe) {
    const cycle = t % 32,
      u = t % 8
    const dip = windowed(cycle, 10.58, 10.98, 11.74, 12.19)
    const drag = ease(cycle, 23.28, 23.56)
    const stir = 1 - Math.max(wash, check, wipe)
    const angle = t * 4 + 0.31 * sin(t * 3)
    const lift = windowed(cycle, 9.61, 10.15, 12.51, 13.42)
    // Work from tip to palm. Lift clear before crossing the lip of the jar.
    contact.set(-4 + 2.31 * sin(angle), 53.56 + 22.84 * lift - 8.82 * dip, 25 + 1.64 * cos(angle))
    const over = windowed(cycle, 9.98, 10.63, 12.16, 12.94)
    contact.x = lerp(contact.x, 9 + 0.96 * sin(t * 11), over)
    contact.z = lerp(contact.z, 32 + 0.92 * cos(t * 11), over)
    // Reach forward as the handle comes up, clear of the chin and brim.
    contact.z += 6.5 * windowed(cycle, 9.61, 9.96, 10.13, 10.58)
    const sight = windowed(u, 4.32, 5.31, 6.74, 7.93)
    contact.lerp(wipePoint.set(7 + sin(t * 3), 82.5 + 0.61 * sin(t * 4), 33.7), sight)
    contact.lerp(wipePoint.set(-2, 103.15 + 0.34 * sin(t * 5), 38), match)
    const rising = windowed(cycle, 22.75, 23.03, 23.77, 24.24)
    // The mark on the side panel travels with the sitter as she breathes.
    wipePoint
      .set(11.6 + 2.12 * drag, 6.8 - 6.9 * drag, 5.67 - 3.69 * drag)
      .multiply(body.scale)
      .applyQuaternion(body.quaternion)
      .add(body.position)
    contact.lerp(wipePoint, wipe)
    contact.x += 8 * (rising - wipe)
    contact.y += 10 * windowed(cycle, 23.56, 23.97, 24.04, 24.47)
    contact.z += 6.2 * windowed(cycle, 23.6, 23.92, 24.02, 24.41)
    contact.y += 3.56 * r.hello * stir
    // Flatten after rotation so the leading edge follows the same oval as the tip.
    const pressing = 1 - ease(contact.y, 53.57, 56.2)
    // Wiping the smock also takes the tip below the lip, well outside the dish.
    swirl.visible = pressing > 0 && Math.hypot(contact.x - dish.position.x, contact.z - dish.position.z) < 3.5
    if (swirl.visible) {
      const c = cos(angle), s = sin(angle), k = 1.64 / 2.31
      swirl.matrix.set(c, 0, s, 0, 0, 1, 0, 0.53 * (pressing - 1), -k * s, 0, k * c, 0, 0, 0, 0, 1)
      swirl.matrixWorldNeedsUpdate = true
    }
    // Turn the handle across the palm as the point rises past the wrist.
    const turn = 1.08 - 1.28 * sight + 0.34 * lift
    const pitch = lerp(-0.84, 0.35, sight) + 0.038 * sin(t * 5)
    axis.set(-sin(turn) * cos(pitch), sin(pitch), cos(turn) * cos(pitch))
    axis
      .lerp(wipePoint.set(-0.04, -0.92, 0.37), wash)
      .lerp(wipePoint.set(0.6, 0.76, 0.8), match)
      .lerp(wipePoint.set(-0.49, -0.74, -0.46), wipe)
      .normalize()
    hand.copy(contact).addScaledVector(axis, -11.77)
    brush.position.copy(hand)
    brush.quaternion.setFromUnitVectors(down, axis)
    const wet =
      1 -
      0.9 * windowed(cycle, 10.91, 11.34, 13.36, 13.72) -
      0.76 * windowed(cycle, 23.28, 23.56, 24.19, 24.53)
    bristles.scale.set(wet, 1, wet)
    ripple.visible = contact.y < 68.32 && dip > 0.3
    if (ripple.visible) ripple.position.set(contact.x, 68.52, contact.z)
    ripple.scale.setScalar(0.84 + 0.15 * sin(t * 12))
    // The tip runs clockwise. The pigment coasts to a stop and sinks.
    const tail = Math.max(0, cycle - 11.82)
    const cloud = windowed(cycle, 10.9, 11.16, 11.83, 12.63)
    wake.visible = cloud > 0
    if (wake.visible) {
      wake.rotation.y = 11 * (t - tail + 0.21 * (1 - Math.exp(-tail / 0.21)))
      wake.scale.setScalar(0.38 + 0.62 * cloud)
      wake.position.y = 68.34 + 0.15 * cloud
    }
    pose(
      1,
      [8, 5.6, 25, 0.18],
      hand.toArray(),
      [0.91 + 0.3 * wipe, -1 + 1.53 * wipe, -0.43 - 0.96 * wipe],
      0.21 * check,
    )
    // The free ankle follows a circular arc about the knee. Swing out
    // on the lift, settle during the rinse, and answer the colour check.
    const reach = windowed(cycle, 9.67, 10.48, 10.6, 11.43)
    const returnSwing = windowed(cycle, 11.59, 12.32, 12.39, 13.14)
    const swing = 0.39 * reach + 0.22 * returnSwing + 0.33 * match
    const drop = 22 * cos(swing) + 9.48 * sin(swing)
    const forward = 22 * sin(swing) - 9.48 * cos(swing)
    pose(-1, [-7, 31.74 - drop, 23.98 + forward, -0.25, 0.15 - 0.47 * swing], [-11.4, 52.1, 24.5])
    r.face = {
      effort: 0.41 * stir,
      brow: 0.58 * check,
      y: -0.77 * stir + 0.51 * match,
      tilt: 0.5 * check,
      x: 0.34 * wash,
    }
    r.hands = [
      { curl: 0.42, spread: 0.37, roll: 0.1 * check },
      {
        curl: 0.74,
        pinch: 0.81 + 0.14 * dip,
        roll: 0.18 * wash * sin(8 * t),
        bend: 0.11 * stir * sin(6 * t),
      },
    ]
  }
}
