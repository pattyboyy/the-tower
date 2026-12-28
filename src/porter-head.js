import { Color, MathUtils } from 'three'

// A curved aperture with a dark upper lash and a strip of skin on either
// side. Use the same joint and material for both eyes. The iris stays round
// as the upper lid rolls down over it.
function aperture(eyes, side) {
  const start = eyes.vertices.length / 3
  const rows = 17, cols = 29
  eyes.grid(rows, cols, (j, i) => {
    const u = side * (i / 14 - 1), arc = 1 - u * u
    const v = (j - 8) / 6
    const x = side * (2.56 + 1.65 * u)
    const y = 0.10 * u + arc * (v > 0 ? 0.52 : 0.39) * v
    const z = 6.52 - 0.70 * u + arc * (0.43 - 0.18 * v * v)
    const ink = j === 15 ? 0x26161b : j === 16 ? 0x874838 : j < 2 ? 0x99513e : 0xcfa584
    return eyes.vertex(ink, x, y, z, 1 - 0.29 * u * u - 0.2 * Math.max(0, v))
  }, false)
  return { start, rows, cols }
}

export function animateEyes(eyes) {
  const { position, color } = eyes.geometry.attributes
  const rest = position.array.slice(), white = color.array.slice()
  const paint = new Color(), iris = new Color(0x71402b), ink = new Color(0x190f14)
  const glint = new Color(0xffebbd)
  const { smoothstep } = MathUtils
  let previousX, previousY, previousLid
  return (dx, dy, lid) => {
    if (dx === previousX && dy === previousY && lid === previousLid) return
    previousX = dx
    previousY = dy
    previousLid = lid
    for (const { start, rows, cols } of eyes.userData.patches) {
      for (let j = 1; j < rows - 1; j++) {
        for (let i = 0; i < cols; i++) {
          const k = start + j * cols + i, a = 3 * k
          const x = rest[a], u = (Math.abs(x) - 2.56) / 1.65
          const arc = 1 - u * u
          const seam = 0.10 * u - 0.23 * arc
          const y = MathUtils.lerp(rest[a + 1] + dy * 0.46 * arc, seam, lid * 0.97)
          position.setY(k, y)
          if (j < 2 || j > 14) continue
          const h = x - Math.sign(x) * 2.67 - dx, v = y - dy - 0.14
          const r = h * h + v * v
          paint.fromArray(white, a).lerp(iris, 1 - smoothstep(r, 0.33, 0.50))
          paint.lerp(ink, 1 - smoothstep(r, 0.12, 0.24))
          const d = (h - 0.17) ** 2 + (v - 0.12) ** 2
          paint.lerp(glint, 1 - smoothstep(d, 0.005, 0.043))
          color.setXYZ(k, paint.r, paint.g, paint.b)
        }
      }
    }
    position.needsUpdate = color.needsUpdate = true
  }
}

// Several simulation steps can run between draws. Keep any pending
// changes to the other parts of this mesh until the renderer consumes them.
function dirty(position, start, count) {
  if (!position.updateRanges.some((range) => range.start === start)) position.addUpdateRange(start, count)
}

// A damped spring sampled at the actual frame interval. The ends continue
// past their mark a little when the porter plants a foot to stop.
function spring() {
  const damping = 13, frequency = 18, stiffness = damping ** 2 + frequency ** 2
  let x = 0, velocity = 0
  return (target, dt, still) => {
    if (still || dt >= 0.25) {
      x = velocity = 0
      return 0
    }
    const offset = x - target
    const decay = Math.exp(-damping * dt)
    const c = Math.cos(frequency * dt), s = Math.sin(frequency * dt) / frequency
    x = target + decay * (offset * c + (velocity + damping * offset) * s)
    velocity = decay * (velocity * c - (damping * velocity + stiffness * offset) * s)
    return Math.abs(x) < 0.006 ? 0 : x
  }
}

function sweptHair(head, start) {
  // Weight by position so a painted streak bends with the lock under it.
  // Pin the part and sideburns and leave the face entirely out of the slice.
  const rest = new Float32Array(head.vertices.slice(start))
  const weight = new Float32Array(rest.length)
  const { smoothstep } = MathUtils
  for (let i = 0; i < rest.length; i += 3) {
    const y = rest[i + 1], z = rest[i + 2]
    const crown = smoothstep(y, 12, 19)
    const ends = smoothstep(-z, 2.5, 7) * (1 - smoothstep(y, 0, 12))
    weight[i] = 2.35 * ends + 0.75 * crown
    weight[i + 1] = 1.15 * ends + 1.12 * crown
    weight[i + 2] = 2.52 * ends + 1.37 * crown
  }
  const sweep = spring(), lift = spring()
  let lastSide = 0, lastRise = 0
  return (dt, turn, wind, still) => {
    const side = sweep(turn, dt, still), rise = lift(wind, dt, still)
    if (side === lastSide && rise === lastRise) return
    lastSide = side
    lastRise = rise
    const { position } = head.geometry.attributes
    for (let i = 0; i < rest.length; i += 3) {
      position.array[start + i] = rest[i] + side * weight[i]
      position.array[start + i + 1] = rest[i + 1] + rise * weight[i + 1]
      position.array[start + i + 2] = rest[i + 2] - rise * weight[i + 2]
    }
    dirty(position, start, rest.length)
    position.needsUpdate = true
  }
}

// The mouth, moustache and brows are part of the same mesh. Save only
// these rows before finishing the head and pose them from rest each time.
function expression(head, features) {
  let lastLift = 0, lastTilt = 0, lastSmile = 0
  const settle = (x) => Math.abs(x) < 0.0001 ? 0 : x
  return (lift, tilt, smile) => {
    lift = settle(lift)
    tilt = settle(tilt)
    smile = settle(smile)
    if (lift === lastLift && tilt === lastTilt && smile === lastSmile) return
    lastLift = lift
    lastTilt = tilt
    lastSmile = smile
    const { position } = head.geometry.attributes
    for (const { start, rest, brow } of features) {
      for (let i = 0; i < rest.length; i += 3) {
        const x = rest[i], y = rest[i + 1], z = rest[i + 2]
        const side = Math.sign(x)
        const t = Math.min(1, Math.abs(x) / (brow ? 5.4 : 2.26))
        if (brow) {
          const rise = (lift + tilt * side) * (1 - 0.86 * t ** 2)
          position.setXYZ((start + i) / 3, x + 0.19 * rise * side, y + rise, z + 0.074 * rise)
        } else {
          const pull = smile * (1 + 0.29 * side)
          const rise = pull * (1.07 * t ** 2 - 0.09)
          position.setXYZ((start + i) / 3, x + 0.34 * t * side * pull, y + rise, z - 0.086 * rise)
        }
      }
      dirty(position, start, rest.length)
    }
    position.needsUpdate = true
  }
}

// Elias's face is sculpted around the eye sockets and cheekbones. The
// darker planes under the cheek and across the jaw suggest beard shadow.
export function portrait(head, eyes) {
  eyes.userData.patches = []
  const skin = 0xe39970,
    blush = 0xb46651,
    shadow = 0x613e3c,
    hair = 0x211820
  const jawStart = head.vertices.length
  head.loft(
    skin,
    [
      [-1.1, 2.2, 2.6, 3.5, 0.26],
      [-0.65, 3.5, 4.55, 2.6, 0.48],
      [0.24, 4.05, 5.4, 2, 0.93],
      [1.3, 4.85, 5.9, 1.14, 0.69],
      [2.35, 5.26, 6.24, 0.94, 0.87],
      [3.47, 5.51, 6.53, 0.55, 0.93],
      [4.5, 5.93, 6.72, 0.2, 1],
      [5.36, 6.19, 6.78, 0.08, 1.08],
      [6.5, 6, 6.33, 0.02, 0.65],
      [7.32, 5.97, 6.47, 0.06, 0.82],
      [8.1, 6.14, 7.11, 0.07, 1],
      [9.3, 6.09, 7.12, 0, 1.08],
      [11.2, 6.29, 7, -0.25, 0.96],
      [13.5, 5.69, 6.12, -0.34, 0.67],
      [15.4, 3.58, 4.5, -0.48, 0.51],
      [16, 1.6, 2, -0.5, 0.46],
    ],
    48,
    (v, a, r) => {
      const f = Math.max(0, Math.cos(a)),
        x = Math.abs(v[0])
      v[1] += (1 - f) * Math.max(0, 3 - r * 0.64)
      v[2] += f * (1 - f) * 3.4
      // Cut a plane below the cheekbone and turn the jaw under the ear.
      // Keep the muzzle clear of the moving mouth and the eye sockets.
      const cheek = Math.sin(2 * a) ** 2 * f
      const side = MathUtils.smoothstep(x, 2.2, 5.1)
      if (r === 7) v[2] += 0.48 * cheek
      if (r === 8 || r === 9) {
        v[2] -= 0.65 * cheek
        v[3] *= 0.42 - 0.28 * cheek
      }
      if (r === 7) v[3] *= 0.75 - 0.44 * cheek
      if (r === 6) v[3] *= 1 - 0.18 * cheek
      if (r === 4 || r === 5) {
        v[2] -= 0.69 * side * f
        v[3] *= 1 - (r === 4 ? 0.5 : 0.64) * cheek
      }
      if (r < 5) {
        v[1] -= 0.63 * f * (1 - MathUtils.smoothstep(r, 1, 4))
        v[0] *= 1 + 0.09 * (1 - f) * (1 - MathUtils.smoothstep(r, 2, 4))
      }
    },
  )
  // Cool violet through the stubble. Take the colour up to the
  // sideburn but leave a warm plane below the lip.
  const pigment = new Color()
  const whiskers = new Color(0x382733)
  for (let r = 0; r < 8; r++) {
    for (let i = 0; i < 48; i++) {
      const k = jawStart + (r * 48 + i) * 3
      const x = Math.abs(head.vertices[k])
      const hairline = 2.04 + 0.105 * x * x + 0.38 * Math.cos(x * 1.62)
      const density = 0.9 - 0.09 * Math.cos(i * 7.26 + r * 8.1)
      const shade = density * (1 - MathUtils.smoothstep(r - hairline, -1.8, 1.91))
      pigment.fromArray(head.pigment, k).lerp(whiskers, shade).toArray(head.pigment, k)
    }
  }
  // Short, irregular stipples follow the sculpted jaw, even in profile.
  const surface = (row, i, t) => {
    const a = jawStart + (row * 48 + i) * 3,
      b = a + 48 * 3
    return [0, 1, 2].map((k) => head.vertices[a + k] * (1 - t) + head.vertices[b + k] * t)
  }
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24
    if (Math.cos(a) < 0) continue
    const side = Math.abs(Math.sin(a))
    for (let r = 0; r < 2 + 5 * side; r++) {
      const [x, y, z] = surface(Math.floor(r * 0.7), i, 0.39 + 0.32 * Math.sin(i * 18 + r * 3.2))
      const dx = 0.075 * Math.sin(a),
        dz = 0.075 * Math.cos(a)
      const base = head.vertex(0x412936, x + dx, y, z + dz)
      head.vertex(0x34232b, x + dx * 2 + dz * 1.43, y, z + dz * 2 - dx * 1.43)
      head.vertex(0x623936, x + dx * 3, y + 0.34 + 0.16 * Math.cos(i + r * 9), z + dz * 3)
      head.triangles.push(base, base + 1, base + 2)
    }
  }
  head.loft(
    0xe4966b,
    [
      [3.16, 0.64, 0.64, 7.76, 0.53],
      [3.68, 1.23, 1.22, 7.75, 0.82],
      [4.23, 1, 1.72, 7.76, 1.12],
      [5.23, 0.77, 1.34, 7.23, 1.14],
      [7.1, 0.7, 0.94, 6.71, 1],
      [8.48, 1.23, 0.76, 6.36, 0.82],
    ],
    18,
  )
  const features = []
  const remember = (start, brow = false) =>
    features.push({ start, rest: new Float32Array(head.vertices.slice(start)), brow })
  const lips = head.vertices.length
  head.stroke(
    0x854837,
    [
      [-2.22, 1.65, 6.87, 0.1],
      [-1.13, 2.05, 7.14],
      [0, 2.02, 7.32],
      [1.2, 2.12, 7.11],
      [2.25, 1.84, 6.82, 0.1],
    ],
    0.28,
  )
  head.oval(0xc3795c, 0, 1.63, 7.24, 1.42, 0.29, 0.24)
  head.stroke(
    0x402126,
    [
      [-2.2, 1.58, 6.93, 0.2],
      [-1, 1.88, 7.32],
      [0.2, 1.82, 7.48],
      [1.42, 1.92, 7.25],
      [2.16, 1.72, 6.98, 0.2],
    ],
    0.118,
  )
  remember(lips)
  for (const s of [-1, 1]) {
    const trace = (color, pts, r) =>
      head.stroke(
        color,
        pts.map(([x, ...rest]) => [x * s, ...rest]),
        r,
      )
    head.oval(blush, 6.12 * s, 5.42, -0.1, 1.03, 1.97, 1.25, -s * 0.22)
    head.oval(0x894738, 6.66 * s, 5.43, 0.61, 0.49, 1.16, 0.62, -s * 0.24)
    trace(
      skin,
      [
        [6.7, 4.8, 1, 0.12],
        [7, 6.15, 0.9],
        [6.42, 7.19, 0.27],
        [6.69, 6.8, -0.83, 0.15],
      ],
      0.26,
    )
    head.oval(0xca755a, s * 0.98, 3.99, 7.45, 0.65, 0.46, 0.7)
    head.oval(shadow, s * 0.9, 3.73, 8.02, 0.43, 0.2, 0.24, s * 0.21)
    // Recessed eyes share a pivot at lid height for blinking.
    trace(
      0x824637,
      [
        [3.55, 5.86, 5.94, 0.23],
        [4.47, 6.13, 5.28],
        [5.3, 6.32, 4.38, 0.08],
      ],
      0.11,
    )
    trace(
      0x744139,
      [
        [0.89, 6.18, 6.32, 0.1],
        [2.55, 5.49, 6.48],
        [4.72, 6.14, 4.97, 0.1],
      ],
      0.26,
    )
    trace(
      shadow,
      [
        [0.94, 6.5, 6.54, 0.17],
        [2.62, 6.87, 6.13],
        [4.79, 6.77, 4.81, 0.12],
      ],
      0.68,
    )
    eyes.userData.patches.push(aperture(eyes, s))
    const brow = head.vertices.length
    trace(
      hair,
      [
        [0.55, 8.02, 7.19, 0.35],
        [1.56, 8.08, 7.15],
        [3.64, 8.53 - 0.16 * s, 6.43, 0.82],
        [4.74, 8.28 - 0.12 * s, 5.61, 0.55],
        [5.42, 7.8, 4.45, 0.08],
      ],
      0.47,
    )
    remember(brow, true)
    trace(
      0xae624c,
      [
        [1.32, 4.45, 7.28, 0.1],
        [1.8, 3.68, 7.13],
        [2.44, 2.4, 6.84, 0.12],
      ],
      0.13,
    )
    const moustache = head.vertices.length
    trace(
      0x563333,
      [
        [0.09, 2.88, 7.25, 0.48],
        [1.32, 2.79, 7.29],
        [2.45, 2.16, 6.73, 0.11],
      ],
      0.41,
    )
    remember(moustache)
  }

  // Swept-back waves with an off-centre part, temple curls and flyaways.
  head.loft(
    hair,
    [
      [0.5, 3.3, 2.4, -3.62, 0.44],
      [3.2, 5.27, 4.52, -3.49, 0.65],
      [7.3, 6.58, 5.99, -2.26, 0.8],
      [11.33, 6.84, 7.26, -0.97],
      [13.83, 6.66, 7.46, -0.67],
      [16.39, 4.88, 5.64, -0.59],
      [17.57, 1.53, 2, -0.36],
    ],
    32,
  )
  const hairStart = head.vertices.length
  // Low overlapping locks break up the hairline at the nape.
  for (let i = -4; i <= 4; i++) {
    const x = i * 1.39,
      k = Math.abs(i),
      sag = Math.sin(2.3 * i)
    head.stroke(
      i % 3 ? 0x231922 : 0x331f28,
      [
        [x * 0.56, 15, -4, 0.53],
        [x * 0.91 + 1, 10.8, -7.3 + k * 0.37],
        [x - 0.7, 7.13, -8.12 + k * 0.31],
        [x, 3.52 + sag, -6.91 + k * 0.34, 0.87],
        [x + 1.33, 0.14 + 0.34 * k + sag, -6.72, 0.045],
      ],
      1.81,
      [0, 0, -1],
      0.56,
      10,
    )
    // Glints on the outward curve above each tapered point.
    if (i % 2) head.stroke(
      0x603947,
      [
        [x * 0.91 + 1, 10.8, -8.21 + k * 0.37, 0.04],
        [x - 0.44, 7.13, -9.1 + k * 0.31],
        [x + 0.2, 3.52 + sag, -7.76 + k * 0.34, 0.55],
        [x + 1.33, 0.14 + 0.34 * k + sag, -6.72, 0.03],
      ],
      0.19,
    )
  }
  for (const s of [-1, 1]) {
    const locks = [
      [
        [5.9, 9, 2.33, 0.45],
        [6.4, 6.98, -1],
        [6.2, 4, -3.89],
        [5.6, 2.45, -6.28],
        [4.52, 3, -8, 0.04],
      ],
      [
        [5.42, 11.92, 3.2, 0.28],
        [6.89, 9.15, 0.8],
        [6.64, 7.9, -3.5],
        [7, 4.27, -5.64],
        [5.17, 2.73, -7.33, 0.05],
      ],
      [
        [5.27, 13.64, 3.84, 0.24],
        [6.71, 10.86, 1.75],
        [6.48, 9.49, -1.68],
        [7.02, 9.34, -5.57, 0.77],
        [5.89, 6.32, -7.13, 0.03],
      ],
      [
        [4.38, 14.13, 4.52],
        [6.53, 13.4, 1.4],
        [6.37, 11.52, -2.24],
        [5.75, 11.1, -6],
        [6.11, 8.53, -7.63, 0.02],
      ],
    ]
    locks.forEach((pts, j) =>
      head.stroke(
        j % 2 ? 0x251920 : 0x301e2b,
        pts.map(([x, y, z, w]) => [s * x, y + s * (j % 2) * 0.51, z, w]),
        1.85,
        [s, 0.13, -0.16],
        0.57,
        10,
      ),
    )
    head.stroke(
      hair,
      [
        [5.59 * s, 11.5, 2.9],
        [6.32 * s, 8.8, 2.44],
        [5.99 * s, 5.2, 2.79, 0.18],
      ],
      1.5,
      [s, 0, 0.3],
      0.56,
    )
  }
  const locks = [
    [
      [1, 14, 1, 0.5],
      [-2.6, 16.26, -1],
      [-5, 14.51, -5],
      [-3.8, 10.7, -7.92],
      [-1.2, 10.36, -8.24, 0.04],
    ],
    [
      [4.24, 14, 2],
      [2.76, 17.24, -0.7],
      [0.2, 16.78, -4.31],
      [-0.84, 12.87, -7.61],
      [-3.1, 10.69, -8.07, 0.03],
    ],
    [
      [1.2, 14, 1],
      [-1.3, 17.66, 1.45],
      [-5.1, 16.27, -1.8],
      [-6.66, 13.72, -4.13],
      [-5.4, 11.23, -7.29, 0.06],
    ],
    [
      [2.6, 13, 5.54, 0.48],
      [4.6, 15.89, 3.18],
      [5.69, 15, -0.72],
      [4.8, 13.99, -4.35],
      [6, 11.54, -6.17, 0.04],
    ],
    [
      [2.22, 13.61, 5.92, 0.4],
      [5.44, 14.8, 4.44],
      [6.6, 12.75, 3.11],
      [6.57, 11.04, 0.25],
      [7.81, 11.4, -2.21, 0.06],
    ],
    [
      [2.68, 12.52, 6, 0.4],
      [0.4, 16.56, 4.86],
      [-3.64, 16.38, 3.49],
      [-6.41, 13.57, 0.6],
      [-7.65, 14.32, -2.16, 0.03],
    ],
    [
      [2.27, 12.82, 6.5, 0.42],
      [-0.86, 14.65, 6.36],
      [-4.37, 12.31, 5.17],
      [-6.57, 11.57, 2.5],
      [-7.85, 12.28, 0.49, 0.03],
    ],
    [
      [1.53, 13.54, 6.51, 0.32],
      [-1.54, 12.34, 7.02],
      [-3.83, 10.31, 6.54],
      [-5.69, 10.33, 4.86, 0.78],
      [-7.12, 12.76, 3.2, 0.03],
    ],
  ]
  locks.forEach((pts, i) => {
    const f = i < 3 ? -0.7 : i < 6 ? 0.55 : 1
    head.stroke(
      [0x2a1924, 0x1c151d, 0x321e29][i % 3],
      pts,
      i === 7 ? 1.14 : 2.04,
      [0, 1, f],
      i === 7 ? 0.58 : 0.7,
      12,
    )
    for (let j = 0; j < 2; j++)
      head.stroke(
        j ? 0x422937 : 0x150e18,
        pts.map(([x, y, z], k) => [
          x + j * 0.33,
          y + (i === 7 ? 0.44 : 1.09) + 0.31 * j,
          z + f * (i === 7 ? 0.56 : 1),
          k === 0 || k === 4 ? 0.04 : 1,
        ]),
        0.146,
      )
  })
  head.stroke(
    0x251924,
    [
      [-1.6, 12.71, 7.31],
      [-1.38, 10.33, 7.66, 0.67],
      [-2.68, 9.23, 6.96, 0.05],
    ],
    0.43,
  )
  head.stroke(
    0x271723,
    [
      [3.1, 13.7, 5.82],
      [5, 11.8, 5.42, 0.79],
      [5.63, 9.46, 4.3, 0.01],
    ],
    0.74,
  )
  // A few long hooked ends catch the rim light against his collar.
  for (const s of [-1, 1]) {
    head.stroke(
      0x432737,
      [
        [5.9 * s, 10, -2.7, 0.3],
        [6.62 * s, 7.2, -5.15],
        [6.79 * s, 4.86, -7.21, 0.84],
        [7.11 * s, 3.34, -8.02, 0.63],
        [8.42 * s, 3.22 + s * 0.34, -8.86, 0.03],
      ],
      0.97,
      [s, 0, -0.3],
      0.59,
    )
  }
  head.stroke(
    0x392333,
    [
      [3.52, 14.19, 2.7, 0.23],
      [0.5, 17.78, 2.39],
      [-3.4, 18.98, 0.46, 0.74],
      [-5.38, 18.02, -2.49, 0.46],
      [-6.26, 17.96, -4.18, 0.03],
    ],
    0.91,
    [0, 1, 0.68],
    0.64,
  )
  return { express: expression(head, features), ruffle: sweptHair(head, hairStart) }
}
