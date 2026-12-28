const wool = 0xc48a4a,
  leather = 0x492b23,
  brass = 0xeab566,
  blue = 0x30434a
// Slant the ridges and darken the valleys where the fabric bunches.
function crease(v, a, i) {
  v[1] += 0.6 * Math.sin(2 * a + i * 0.76)
  v[3] *= 0.94 + 0.12 * Math.cos(5 * a + 0.66 * i) + 0.07 * Math.sin(7 * a - i)
}

export function sleeve(arm, wrist, s, formal = false) {
  const cloth = formal ? 0xfff4de : wool
  arm.loft(
    cloth,
    [
      [-21, 3.72, 4.2, -0.35, 0.57],
      [-19, 4.85, 5.02, -0.25, 0.81],
      [-17.56, 5.24, 5.37, -0.44, 1.1],
      [-15.6, 4.66, 4.55, -0.37, 0.67],
      [-14, 4.94, 5.08, -0.34],
      [-12, 4.65, 4.93, -0.18, 0.76],
      [-8, 5.26, 5.6, 0, 0.92],
      [-4, 5.33, 6.23],
      [-1, 5.4, 6.42],
      [1.5, 4.86, 5.62, 0, 1.1],
      [3.7, 3.54, 4.31, 0, 1.1, -0.83 * s],
      [4.6, 1.26, 2, 0, 0.92, -1.4 * s],
    ],
    24,
    crease,
  )
  arm.stroke(
    formal ? 0xc3aa8c : 0x976039,
    [
      [s * 4.5, -17, -2.29, 0.1],
      [s * 4.8, -11, -2.41],
      [s * 4.97, -4, -2.46],
      [s * 4.63, 1, -2.45, 0.25],
    ],
    0.19,
  )
  wrist.loft(
    cloth,
    [
      [-17.2, 3.57, 4, 0, 0.53],
      [-16.53, 3.89, 4.1],
      [-13, 4.05, 4.36, 0, 0.65],
      [-11, 4.28, 4.66, 0, 1.14],
      [-7.42, 4.36, 4.83],
      [-5.36, 4.65, 5.09, 0, 1.15],
      [-3.91, 4.56, 4.64, 0, 0.67],
      [-2.51, 5.09, 5.1],
      [0.1, 4.52, 4.78, 0, 0.88],
      [2.68, 3.73, 4.09, 0, 0.62],
    ],
    24,
    crease,
  )
  if (formal) {
    wrist.loft(0xfffffa, [[-18.35, 3.13, 3.56], [-16.47, 3.4, 3.76]])
    for (let i = 0; i < 3; i++) {
      wrist.oval(0x1b2130, s * (3.62 + 0.12 * i), -15.35 + 1.6 * i, -1.42, 0.43, 0.61, 0.66, 0, 7)
    }
    return
  }
  // Turn the pointed end of the leather strap over the outside of the sleeve.
  wrist.loft(0x945830, [
    [-16.08, 4.1, 4.39, 0, 0.51],
    [-15.77, 4.23, 4.53],
    [-12.97, 4.42, 4.81, 0, 1.12],
    [-12.66, 4.38, 4.73, 0, 1.7],
  ])
  const tab = (angle, height, lift) => [
    s * (4.36 + height * 0.06 + lift) * Math.cos(angle),
    -14.35 + height,
    (4.7 + height * 0.09 + lift) * Math.sin(angle),
  ]
  const edge = (h) => 0.65 - 0.19 * Math.abs(h)
  const rows = [-1.64, -1.41, 0, 1.41, 1.64]
  wrist.grid(rows.length, 13, (r, i) => {
    const h = rows[r]
    const u = s > 0 ? 12 - i : i
    const angle = -1.88 + (edge(h) + 1.88) * Math.min(1, u / 11)
    const fold = u === 12 || u === 0 || Math.abs(h) > 1.5
    return wrist.vertex(fold ? leather : 0x77432e, ...tab(angle, h, fold ? 0 : 0.26), fold ? 0.8 : 1.42)
  }, false)
  for (const sign of [-1, 1]) {
    const h = sign * 1.16
    const line = [-1.54, -1.12, -0.72, -0.34, 0, 0.32].map((a) => tab(a, h, 0.31))
    line.push(tab(0.55, 0, 0.29))
    wrist.stroke(0xdfa363, line, 0.078, undefined, 1, 4, 12)
  }

  // A dished brass stud and its darker socket share the coat material.
  const stud = [
    [4.45, 1.10, leather],
    [4.74, 1.07, 0x452825],
    [4.81, 0.98, 0x96653b],
    [4.99, 0.93, 0xffcf75],
    [4.99, 0.73, brass],
    [4.91, 0.64, 0x96653b],
    [4.95, 0.49, brass],
  ]
  wrist.grid(stud.length, 14, (r, i, a) => {
    const [x, radius, color] = stud[r]
    return wrist.vertex(color, s * x, -14.35 + radius * Math.cos(a), s * radius * Math.sin(a))
  }, true, true)
  wrist.loft(0x1b3036, [
    [-18.24, 2.91, 3.42],
    [-15.73, 3, 3.57],
  ])
}

// Work in the palm frame. Each finger bends through three joints and
// keeps its own segment lengths as the wrist turns. One mesh per hand.
export function fingers(hand, s) {
  hand.loft(0xbf7656, [
    [-4.93, 1.39, 2.69, 0, 0.74],
    [-4.25, 1.85, 3.06, 0.02],
    [-3.35, 2.07, 3.22, 0.06],
    [-1.86, 1.92, 2.97, 0.21, 1.14],
    [0, 1.84, 2.55, 0, 0.72],
    [2, 2, 2.44, 0, 0.58],
  ])
  // Reuse the existing hand buffer, including on the ladder and cup handoff.
  const cols = 8
  const profile = [0.94, 1, 0.92, 0.86, 0.94, 0.88, 0.8, 0.82, 0.76, 0.72, 0.57, 0.19]
  const roots = []
  for (let f = 0; f < 5; f++) {
    roots.push(hand.vertices.length / 3)
    hand.grid(
      profile.length,
      cols,
      (j, i, a) => {
        const shade = (0.91 + 0.11 * Math.cos(a)) * (j === 5 || j === 8 ? 0.83 : 1)
        return hand.vertex(f === 4 ? 0xd78a64 : 0xce805e, s * Math.cos(a), -j, s * Math.sin(a), shade)
      },
      true,
      true,
    )
  }
  const cosine = [],
    sine = []
  for (let i = 0; i < cols; i++) {
    cosine.push(Math.cos((2 * Math.PI * i) / cols))
    sine.push(Math.sin((2 * Math.PI * i) / cols))
  }
  let previousGrip, previousPoint, previousRest, previousSpread
  return (grip, point, rest, spread = 0) => {
    if (previousGrip === grip && previousPoint === point && previousRest === rest && previousSpread === spread) return
    previousGrip = grip
    previousPoint = point
    previousRest = rest
    previousSpread = spread
    const { position } = hand.geometry.attributes
    for (let f = 0; f < 5; f++) {
      const thumb = f === 4
      const length = [1, 1.045, 0.975, 0.82, 0.86][f]
      const width = [0.78, 0.82, 0.773, 0.677, 1.06][f]
      // The little finger keeps a softer curl as the palm opens.
      const aim = Math.max(f === 0 ? point : 0, thumb ? 0 : spread * (1 - 0.065 * f))
      const fan = spread * (thumb ? 0.74 : (1.4 - f) * 0.076)
      const along = Math.sqrt(1 - fan * fan)
      const bend = grip * (1 - aim)
      // The outer fingers curl farther. The index can straighten independently.
      const curl = bend + (1 - bend) * (1 - aim) * rest
      const a = thumb ? 0.62 - 0.42 * curl : 0.09 + 0.067 * f + 0.56 * curl - 0.21 * aim
      const b = thumb ? 0.16 + 0.11 * curl : 0.57 + 0.07 * f + 1.39 * curl - 0.54 * aim
      const c = thumb ? -0.18 + 0.12 * curl : 1.06 + 0.084 * f + 2.16 * curl - 0.96 * aim
      let x = thumb ? -0.43 : 1.02
      const baseY = thumb ? -1.41 : -3.73 + 0.11 * Math.abs(f - 1)
      const baseZ = thumb ? 1.91 : 2.14 - 1.427 * f
      let y = baseY, z = baseZ, angle = a
      for (let j = 0; j < profile.length; j++) {
        const next = j < 4 ? a : j === 4 ? (a + b) * 0.5 : j < 7 ? b : j === 7 ? (b + c) * 0.5 : c
        if (j) {
          const arc = (angle + next) * 0.5
          const step = length * (j <= 4 ? 0.657 : j <= 7 ? 0.534 : j <= 9 ? 0.5 : j === 10 ? 0.36 : 0.28)
          x -= step * Math.sin(arc)
          y -= step * Math.cos(arc)
          z += thumb ? (j <= 4 ? 0.19 : -(0.107 + 0.204 * curl)) : (1.44 - f) * 0.036 * (1 - curl) + 0.044 * aim
        }
        angle = next
        const size = width * profile[j]
        const dx = Math.cos(angle) * size,
          dy = -Math.sin(angle) * size
        // Rotate the whole digit about the knuckle without stretching the tip.
        for (let i = 0; i < cols; i++) {
          const u = y + cosine[i] * dy - baseY
          const v = z + s * sine[i] * size - baseZ
          position.setXYZ(
            roots[f] + j * cols + i,
            s * (x + cosine[i] * dx),
            baseY + u * along + v * fan,
            baseZ + v * along - u * fan,
          )
        }
      }
    }
    position.needsUpdate = true
    hand.geometry.computeVertexNormals()
  }
}

export function trousers(hip, knee, s) {
  hip.loft(
    blue,
    [
      [-28, 4.13, 4.49],
      [-25, 4.67, 5.12],
      [-21, 4.81, 5.44, 0, 0.82],
      [-15, 5.12, 5.46, 0, 0.74],
      [-10, 4.08, 4.43, 0, 0.52],
      [-6, 2.71, 2.73, 0, 0.43],
      [-1, 2.3, 2.47, 0, 0.37],
    ],
    20,
    crease,
  )
  // The wool breaks over the back of the shoe, then turns up into a
  // pressed edge. The folds above it rise across the outside of the leg.
  // Height, radii, forward offset, value and slope of the fold.
  const rows = [
    [-25.4, 2.68, 2.54, 0, 0.38, 0],
    [-23.2, 3.48, 3.74, 0, 0.48, 0.15],
    [-21.84, 4.84, 5.05, 0, 0.61, 0.28],
    [-21.54, 4.94, 5.08, 0, 1.34, 0.28],
    [-19.66, 4.89, 4.91, 0, 0.94, 0.37],
    [-19.39, 4.94, 4.97, 0, 1.26, 0.38],
    [-19.2, 4.47, 4.72, 0, 0.43, 0.38],
    [-18.3, 4.28, 4.55, 0.14, 0.62, 0.51],
    [-16.84, 4.87, 5.22, 0.08, 1.48, 1.65],
    [-15.42, 4.31, 4.56, -0.17, 0.47, 0.86],
    [-13.14, 4.72, 5.05, -0.45, 1.22, -0.92],
    [-11.8, 4.32, 4.81, -0.56, 0.83, -0.4],
    [-8, 4.71, 5.11, -0.75, 1, 0.18],
    [-5.31, 4.57, 4.67, -0.28, 0.79, -0.84],
    [-3.67, 4.86, 5.02, 0.2, 1.05, -0.51],
    [-1.64, 4.53, 5.11, 0.32, 0.81, 0.4],
    [0.64, 4.77, 5.12, 0.18, 1, 0.66],
    [3, 4.38, 4.2, 0, 1, 0],
  ]
  // Pack four extra columns along the outseam so it can't lift away
  // when the ankle bends or the cloth tucks into a taller boot.
  const seam = [-0.16, -0.07, 0, 0.055, 0.14]
  knee.grid(rows.length, 24, (r, i) => {
    const [y, w, d, z, shade, slope] = rows[r]
    const j = i - 12
    const a = s * Math.PI / 2 + (seam[j + 2] ?? (j - 2 * Math.sign(j)) * Math.PI / 10)
    const side = s * Math.sin(a)
    const front = Math.cos(a)
    const fold = slope * (0.49 * side + 0.84 * front) + 0.32 * Math.sin(3 * a + 0.21 * y)
    // Front and back creases lie a quarter turn from the seam.
    const press = Math.abs(j) === 7 ? 1 : 0
    const ridge = j === 0 ? -0.16 : j === s ? 0.12 : 0
    const nap = 1 + 0.38 * press + 0.14 * Math.sin(5 * a + 0.66 * r) + 0.09 * Math.sin(7 * a - r)
    const seamLight = j === 0 ? 0.29 : j === s ? 1.5 : 1
    const pinch = r === 8 ? 0.29 * Math.sin(3 * a + s) : 0
    const x = (w + ridge + pinch) * Math.sin(a)
    return knee.vertex(blue, x, y + fold, z + (d + 0.25 * press) * front, shade * nap * seamLight)
  }, true, true)
}

export function boot(foot) {
  // A recessed rubber sole with worn chevrons. The peripheral edges
  // and the raised ribs both meet the floor at the original height.
  for (const [z, w, d, top, ribs] of [
    [-1.71, 4.01, 4.31, [-4.54, 4.11, 4.56, -1.71], 4],
    [8.14, 4.43, 5.22, [-4.37, 4.52, 5.61, 8.14], 5],
  ]) {
    foot.loft(0x211b1c, [
      [-5.74, w - 0.67, d - 0.64, z, 0.34],
      [-6, w - 0.54, d - 0.5, z, 1.67],
      [-6, w, d, z, 1.25],
      top,
    ])
    for (let i = 0; i < ribs; i++) {
      const offset = (i - (ribs - 1) / 2) * 1.46
      const reach = (w - 0.77) * Math.sqrt(1 - ((Math.abs(offset) + 0.87) / (d - 0.48)) ** 2)
      foot.grid(4, 7, (row, col) => {
        const u = col / 3 - 1
        const edge = row === 0 || row === 3 || col === 0 || col === 6
        const along = (row - 1.5) * 0.36 + 0.64 * (0.5 - Math.abs(u))
        return foot.vertex(edge ? 0x261b1b : 0x564036, reach * u, edge ? -5.69 : -6, z + offset + along)
      }, false)
    }
  }
  foot.loft(
    0x24191a,
    [
      [-5.21, 4.47, 9.74, 3.86, 0.48],
      [-4.19, 4.78, 10.07, 3.93],
      [-3.72, 4.81, 10.1, 3.94, 1.6],
    ],
    28,
  )
  foot.loft(
    0x835334,
    [
      [-3.87, 4.82, 10.14, 3.94],
      [-3.26, 4.77, 10.12, 3.95],
    ],
    28,
  )
  foot.loft(
    leather,
    [
      [-3.53, 4.48, 9.86, 3.91, 0.78],
      [-2.31, 4.61, 9.79, 3.94],
      [-0.72, 4.43, 9.05, 3.78, 1.28],
      [0.11, 4.19, 7.44, 2.59, 1.32],
      [0.46, 4, 6.04, 1, 1.1],
      [2.6, 3.94, 5.19, -0.26],
      [3.49, 3.91, 4.38, -0.24, 0.77],
      [4.75, 2.91, 3.44, -0.18, 0.68],
    ],
    28,
    (v) => {
      // The lightly waxed toe catches a wider reflection above the welt.
      if (v[2] > 8.8) v[3] *= 1.34 + 0.15 * Math.sin(v[0] * 1.6)
      else if (v[1] < 0) v[3] *= 0.85
    },
  )
  // Bound leather heel counter above the welt. Use the same last as the
  // upper and wrap the patch around the back of the ankle.
  const counter = [
    [-3.25, 4.57, 9.94, 3.92, 0.47],
    [-2.97, 4.67, 9.94, 3.93, 0.96],
    [-2.31, 4.74, 9.91, 3.94, 0.8],
    [-0.72, 4.57, 9.17, 3.78, 1.12],
    [0.11, 4.31, 7.58, 2.59, 1.23],
    [0.46, 4.12, 6.2, 1, 1.17],
    [2.6, 4.05, 5.32, -0.26, 1.09],
    [2.92, 4.03, 5.12, -0.25, 0.53],
  ]
  const back = (i, u) => {
    const [y, w, d, z] = counter[i]
    // End each strip on the same sloping line as the last narrows.
    const edge = 0.11 - 1.12 * y
    const a = u * Math.acos((z - edge) / d)
    return [w * Math.sin(a), y, z - d * Math.cos(a)]
  }
  foot.grid(counter.length, 25, (i, j) => {
    const u = 1 - j / 12
    const bound = j === 0 || j === 24 || i === 7
    return foot.vertex(bound ? 0x311c1d : 0x77402a, ...back(i, u), counter[i][4] * (1.2 - 0.55 * u * u))
  }, false)
  for (const s of [-1, 1]) {
    foot.stroke(0xc28955, counter.map((_, i) => back(i, 0.925 * s)), 0.088, undefined, 1, 4, 11)
  }
  // Reinforce the seam over the Achilles and catch the lamplight at the top.
  foot.stroke(0x3e241c, counter.map((_, i) => back(i, 0)), 0.58, [0, 0, 1], 0.31, 7, 13)
  foot.oval(0xc08a49, 0, 2.03, -5.71, 0.35, 0.35, 0.18, 0, 7)
  const seam = [
    [-3.97, -3, 9.52],
    [-3.16, -0.54, 9],
    [0, 0.32, 8.74],
    [3.16, -0.54, 9],
    [3.97, -3, 9.52],
  ]
  foot.stroke(0x291a1b, seam, 0.23)
  foot.stroke(0x99603d, seam.map(([x, y, z]) => [x, y - 0.03, z + 0.45]), 0.12)

  // Seat the eyelets on the sloping instep. Stagger the two cords in
  // depth so the same strand passes over at each crossing.
  const throat = [[0.5, 6.18], [1.66, 5.07], [2.85, 3.99]]
  for (const s of [-1, 1]) {
    const holes = throat.map(([y, z]) => [s * 2.06, y, z])
    foot.stroke(0x241919, holes, 0.51, [0, 1, 1], 0.51)
    for (const [x, y, z] of holes) {
      foot.grid(3, 9, (j, i, a) => {
        const r = [0.51, 0.41, 0.23][j]
        const h = Math.sin(a) * r * 0.71
        return foot.vertex(j === 2 ? 0x241919 : 0x96653b, x + Math.cos(a) * r, y + h + 0.13, z - h + 0.13)
      }, true, true)
    }
    for (const i of [0, 1]) {
      const [x, y, z] = holes[i]
      const [, h, d] = holes[i + 1]
      const over = s > 0 ? 0.3 : 0
      foot.stroke(0x9e7048, [
        [x, y + 0.14, z + 0.1, 0.69],
        [0.76 * s, y + 0.56 + over, z + 0.55 + over],
        [-0.83 * s, h - 0.11 + over, d + 0.96 + over],
        [-x, h + 0.14, d + 0.1, 0.69],
      ], 0.215, undefined, 1, 5, 6)
    }
  }
}
