import { astaBodice } from './asta-gown.js'
import { insignia } from './millinery.js'
import { Color } from 'three'
const brass = 0xf4bd62,
  cream = 0xffedcf,
  ink = 0x211b26
const { cos, sin, PI } = Math
// Fold the navy cloth over the ivory stand. The ends slope down into
// the lapel notches and leave the silk bow clear as she turns.
function conductorCollar(body) {
  const navy = 0x14263e, welt = 0x0a1425
  const rows = [
    [31.34, 7.33, welt, 0.62], [31.71, 7.98, welt, 0.91],
    [32.13, 7.91, navy, 0.92], [32.77, 7.56, navy, 1.16],
    [33.58, 7.05, navy, 1.18], [34.04, 6.88, welt, 0.83],
    [34.26, 6.84, 0x945832, 0.97], [34.52, 6.81, 0xf2b861, 1.05],
    [34.79, 6.69, 0x96663c, 1], [35.07, 6.46, navy, 0.9], [35.54, 6.07, navy, 1.21],
    [35.76, 5.58, navy, 1],
    [35.54, 5.17, welt, 0.71], [34.12, 4.77, welt, 0.67],
  ]
  body.grid(rows.length, 45, (i, j) => {
    const [y, r, colour, light] = rows[i]
    const edge = 0.85 - (y - 32) * 0.066
    const a = edge + (2 * PI - 2 * edge) * j / 44
    const side = sin(a), front = cos(a)
    const dip = Math.max(0, front + 0.21) ** 2
    const taper = Math.min(j, 44 - j)
    const width = r - 0.41 * side ** 2
    const shade = taper === 0 ? 0.66 : 1 - 0.11 * cos(6 * a)
    return body.vertex(colour, width * side, y - dip * (0.36 + 0.24 * (y - 32)),
      0.51 + r * front, light * shade)
  }, false)
}

// Marit's folded track collar opens at the zip, with the binding
// turning down the two free ends instead of crossing her throat.
function poolCollar(body) {
  const rows = [
    [30.24, 8.28, 0x10182d], [31.75, 7.98, 0x16325d], [32.11, 7.34, 0x28568b],
    [33.37, 6.81, 0x123568], [35.72, 7.06, 0x1c4175], [36.6, 7.17, 0x254f89],
    [37.02, 7.04, 0x92b5bc], [36.67, 6.76, 0x163061], [36.1, 6.53, 0x0d2043],
    [32, 5.28, 0x0c142a],
  ]
  const edge = []
  body.grid(rows.length, 41, (i, j) => {
    const [y, r, colour] = rows[i]
    const rise = Math.max(0, (y - 31) / 6)
    const open = 0.095 + 0.67 * rise
    const a = open + (2 * PI - 2 * open) * j / 40
    const turn = Math.max(0, 1 - Math.min(j, 40 - j) / 6) ** 2 * rise
    const x = (r + 1.36 * turn) * sin(a)
    const z = r * cos(a) + 0.52 + 1.92 * turn
    const h = y - 0.94 * Math.max(0, cos(a)) ** 2
    if (i < 7 && j === 0) edge.push([x, h, z])
    return body.vertex(colour, x, h, z, 0.95 + 0.14 * sin(7 * a) + 0.35 * turn)
  }, false)
  for (const side of [-1, 1])
    body.stroke(0xffdd94, edge.map(([x, y, z]) => [side * x, y, z]), 0.28)
}

// Dress the outer layer after the room-specific pieces have been cut.
// Coordinates for embroidery and trim follow the garment's front surface.
export function details(body, head, limbs, { shirt, skin, build = 1, washed }) {
  const name = head.userData.profile
  insignia(head)
  const shade = new Color(shirt).multiplyScalar(0.47)
  const thread = new Color(shirt).lerp(new Color(cream), 0.13)
  const at = (x, y, depth = 0.32) => [x, y, body.chest(x, y) + depth]
  const seam = (c, path, r = 0.17, h = 0.09) =>
    body.stroke(
      c,
      path.map(([x, y]) => at(x, y, h)),
      r,
    )
  const pin = (x, y, c = brass, r = 0.68) => body.oval(c, ...at(x, y, 0.56), r, r, 0.49)
  const collar = (c, edging) => {
    body.loft(c, [
      [31.7, 7.4, 6.79, 0.34, 0.58],
      [33.64, 6.42, 6.36, 0.51],
      [35.56, 5.44, 5.7, 0.72],
    ])
    body.loft(edging, [
      [35.08, 5.83, 5.99, 0.73],
      [35.59, 5.65, 5.89, 0.73],
    ])
  }
  const welt = (s, y, c = thread) => {
    const row = [
      [3.9 * s, y - 0.67],
      [6.82 * s, y - 0.26],
      [9.55 * s, y + 0.23],
    ]
    seam(shade, row, 0.62)
    seam(
      c,
      row.map(([x, y]) => [x, y + 0.47]),
      0.39,
      0.58,
    )
  }
  function watch(side, band, metal) {
    const m = limbs[side > 0 ? 1 : 0].lower
    m.loft(band, [
      [-16.48, 2.55 * build, 2.74],
      [-14.49, 2.78 * build, 2.92],
    ])
    m.oval(metal, side * 2.62 * build, -15.41, 0, 0.48, 1.7, 1.72)
    m.oval(cream, side * 3 * build, -15.41, 0, 0.23, 1.31, 1.32)
    m.stroke(
      ink,
      [
        [side * 3.27 * build, -16.23, 0],
        [side * 3.27 * build, -15.39, 0],
        [side * 3.27 * build, -15.12, 0.78],
      ],
      0.127,
    )
  }
  function flower(x, y, c) {
    for (let j = 0; j < 6; j++) {
      const a = (j * PI) / 3
      body.oval(c, ...at(x + 1.03 * cos(a), y + 1.03 * sin(a), 0.85), 1.09, 0.62, 0.49, a)
    }
    body.oval(brass, ...at(x, y, 1.26), 0.79, 0.81, 0.51)
  }
  const epaulettes = (c) => {
    for (const s of [-1, 1]) {
      body.oval(c, s * 10.63, 31.52, 0, 4.77, 1.15, 2.56, -s * 0.24)
      body.oval(brass, s * 7.71, 32.79, 0.69, 0.74, 0.48, 0.72)
    }
  }
  function piping(c) {
    seam(
      c,
      [
        [-10.5, 29],
        [-7.5, 27.47],
        [-4, 26.6],
        [0, 26.25],
        [4, 26.6],
        [7.5, 27.47],
        [10.5, 29],
      ],
      0.32,
    )
  }
  function placket(c, bottom, top) {
    const path = []
    for (let y = bottom; y <= top; y += 2) path.push([-0.91, y])
    seam(shade, path, 0.175)
    for (let y = bottom + 1; y < top; y += 4.39) pin(0.26, y, c, 0.49)
  }
  function braid(c, s) {
    const m = limbs[s > 0 ? 1 : 0].upper
    for (let j = 0; j < 2; j++) {
      const h = -6 - j * 2.29
      m.stroke(
        c,
        [
          [s * 4.14 * build, h, 2.98],
          [s * 4.91 * build, h - 1.44, 0],
          [s * 4.14 * build, h, -2.93],
        ],
        0.53,
      )
    }
  }
  // Combed grey sideburns on the watchmakers and split, brushed beards.
  // The strands lie flat and side by side in front of the ear, from under
  // the side tuft down to the lobe. Crossed over one another they read as
  // a bow tied above the ear.
  if (['Otto', 'Tom'].includes(name)) {
    const c = { Otto: 0xb5a693, Tom: 0xc1b7a3 }[name]
    // Narrower through the cheek on the slighter of the two.
    const k = head.userData.lobe - 6.35
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const u = i / 5,
          end = 4.5 + 0.5 * cos(i * 2.3) + 0.8 * u
        const at = (w, y, z) => [s * w * Math.sqrt(1 - (z / 8.2) ** 2), y, z]
        head.stroke(
          new Color(c).multiplyScalar(0.84 + 0.16 * cos(i * 7.3)),
          [
            [...at(6.3, 10.3, -1.3 + 1.3 * u), 0.3],
            at(7.12 + 0.5 * k, 8.7, 0.1 + 1.8 * u),
            at(7.62 + k, 6.7, 1.5 + 1.5 * u),
            [...at(7.6 + k, end + 0.9, 1.75 + 1.25 * u), 0.7],
            [...at(7.45 + k, end, 1.9 + 1.1 * u), 0.1],
          ],
          0.52,
          [s, 0, 0.25],
          0.42,
        )
      }
  }
  switch (name) {
    case 'Nadia':
      welt(1, 10)
      welt(-1, 10)
      flower(8.3, 24.17, 0xc94242)
      break
    case 'Pearl':
      collar(shirt, shade)
      for (const s of [-1, 1]) {
        body.panel(shade, [
          [[0.09, 32, 7.27], [2.31, 34.22, 6.43], [4.97, 35.25, 4.59]],
          [[2.22, 30.15, 10.25], [4.65, 31.2, 9.17], [6.23, 33.12, 5.33]],
          [[5.61, 27.55, 9.91], [6.01, 28.34, 9.56], [6.63, 31.28, 6.62]],
        ].map(row => row.map(([x, y, z]) => [s * x, y, z])))
        body.stroke(thread, [[s * .14, 32, 7.39], [s * 2.24, 30.14, 10.34], [s * 5.6, 27.5, 10]], .12)
      }
      body.oval(ink, 0, 28.51, 9.98, 1.21, 1.21, .53)
      body.oval(0xbba480, 0, 28.68, 10.32, .91, .91, .37)
      watch(-1, 0x523129, brass)
      break
    case 'Otto':
      collar(shirt, 0x917359)
      placket(0x9c7543, 11, 30)
      watch(1, 0x502e22, 0xb1a18f)
      break
    case 'Ada':
      collar(0xa76321, 0x752e1b)
      placket(0x77452a, 13, 22)
      // A narrow cream shirt is visible between the cushions. Roll the
      // jacket back to the shoulder, with a fine rust binding along the fold.
      for (const s of [-1, 1]) {
        const rows = [[22.5, 0.8, 1], [26.8, 1.45, 4.08], [29.55, 1.93, 5.65],
          [31.2, 2.32, 5.16], [30.62, 2.32, 7.5], [32.28, 3.22, 7.06], [34.49, 4.29, 5.41]]
        const hem = []
        body.grid(rows.length, 7, (i, j) => {
          const [y, u, v] = rows[i]
          const f = j / 6
          const x = s * (u + (v - u) * f)
          const h = y + (i === 3 ? -0.6 * f : 0)
          const p = at(x, h, 0.67 + 0.43 * sin(PI * f) + 0.17 * f)
          if (j === 6) hem.push(p)
          return body.vertex(j < 2 ? 0xd49236 : shirt, ...p, 0.83 + 0.26 * sin(PI * f))
        }, false)
        body.stroke(0x702d1b, hem, 0.38)
        body.grid(5, 6, (i, j) => {
          const y = 23.4 + 2.27 * i
          const x = s * j * (0.18 + 0.127 * i)
          return body.vertex(cream, ...at(x, y, 0.34), 0.66 + 0.15 * sin(j * 2))
        }, false)
      }
      seam(0xa07b50, [[0, 23.9], [0, 29], [0, 32.48]], 0.11, 0.52)
      pin(0.39, 29.3, cream, 0.49)
      break
    case 'Leon':
      collar(0x471624, 0x35141c)
      for (let i = 0; i < 42; i++) {
        const a = i * PI / 21
        body.stroke(i % 3 ? shirt : 0x682438, [
          [7.42 * sin(a), 31.74, 0.34 + 6.84 * cos(a), 0.32],
          [6.58 * sin(a), 33.62, 0.51 + 6.46 * cos(a)],
          [5.64 * sin(a), 35.42, 0.73 + 5.88 * cos(a), 0.73],
        ], 0.31, [sin(a), 0, cos(a)], 0.72, 5)
      }
      break
    case 'Edith':
      collar(0x532032, brass)
      flower(7.3, 23, 0xe8bb89)
      break
    case 'Dell':
      epaulettes(ink)
      welt(1, 19)
      pin(6.24, 21.18)
      break
    case 'Maris': {
      poolCollar(body)
      // Trace the old wave in cord, clear of the opening at the centre.
      for (const s of [-1, 1]) {
        const path = Array.from({ length: 11 }, (_, i) => {
          const x = s * (1.01 + i)
          return [x, 22.45 - 1.61 * sin(0.51 * x)]
        })
        seam(cream, path, 0.66, 0.22)
        seam(0x6bb8c1, path.map(([x, y]) => [x, y - 1.18]), 0.23, 0.22)
      }
      const zip = Array.from({ length: 16 }, (_, i) => [0, 1.85 + 2 * i])
      seam(ink, zip, 0.72, 0.21)
      seam(0xbdb9a1, zip, 0.24, 0.87)
      for (const s of [-1, 1]) {
        seam(cream, [[s, 31.5], [s * 4, 29.48], [s * 8, 28.78], [s * 10.6, 29.4]], 0.29, 0.34)
        welt(s, 8.1)
      }
      pin(0, 30.55, brass, 0.81)
      seam(brass, [[0, 30.5], [-0.47, 29.31], [-0.49, 28.22]], 0.41, 1.08)
      break
    }
    case 'Fern':
      collar(shirt, 0xc8b47b)
      flower(6.5, 24.28, 0xe07a3e)
      break
    case 'Olaf':
      collar(0x642618, 0x571f17)
      placket(brass, 7, 30)
      break
    case 'Raoul':
      welt(-1, 21, 0xcbb296)
      seam(
        0x942628,
        [
          [5.84, 4],
          [6, 12],
          [6.4, 18],
          [8.3, 25],
        ],
        0.16,
      )
      break
    case 'Sora':
      pin(9.46, 27.53, 0xb94134, 1.1)
      break
    case 'Arden':
      astaBodice(body, skin)
      break
    case 'Frank':
      placket(0xb19a7a, 6, 17)
      for (const s of [-1, 1]) welt(s, 17, 0xa07244)
      break
    case 'Nini':
      collar(cream, 0xb62b1e)
      piping(cream)
      watch(1, cream, 0xc66a2e)
      break
    case 'Gus':
      collar(cream, 0xa73a1b)
      watch(-1, ink, brass)
      break
    case 'Lucian':
      welt(1, 9)
      welt(-1, 9)
      pin(0, 10)
      pin(0, 5)
      break
    case 'Alba':
      flower(7.21, 10.25, 0xf07b3b)
      watch(1, brass, brass)
      break
    case 'Kat':
      collar(0xe4c296, 0xb48a58)
      for (const s of [-1, 1]) welt(s, 6, 0x64272b)
      break
    case 'Milo':
      collar(0xc9a77f, 0xdfc39e)
      // Fold the silk back into the welt. The narrow top rows form the three peaks.
      for (const [x, y, left, right, c, lift] of [
        [-9.48, 22.8, -9.24, -6.54, 0x20564e, 0.39],
        [-7.85, 23.67, -9.03, -5.01, 0x317362, 0.62],
        [-6.42, 22.53, -8.02, -4.44, 0x174839, 0.95],
      ]) {
        const fold = (u, v) => {
          const across = left + u * (right - left)
          const base = 19.13 - 0.16 * across
          const depth = 0.31 + v * (lift - 0.31) + 0.37 * sin(PI * u) * sin(PI * v)
          return at(across + (x + 0.23 * (u - 0.5) - across) * v, base + (y - base) * v, depth)
        }
        const rows = [1, 0.7, 0.42, 0].map(v => [0, 0.5, 1].map(u => fold(u, v)))
        body.panel(c, rows)
        body.stroke(0xe4bd69, rows.map(row => row[0]), 0.103)
      }
      for (const side of [-1, 1]) {
        seam(
          0xc69761,
          [[9.5 * side, 26.7], [7.61 * side, 24], [5.49 * side, 21], [2.61 * side, 16], [0.21 * side, 12.2]],
          0.11,
          0.55,
        )
        // Slanted coat pockets follow the waist dart down to the skirt.
        const lip = (offset, depth) => [0, 0.25, 0.5, 0.75, 1].map(t =>
          at(side * (10.28 - 4.36 * t + offset), 4.12 - 6.21 * t - 0.53 * offset, depth))
        body.stroke(0x38241b, lip(-0.64, 0.14), 0.39)
        body.panel(0x885737, [lip(-0.53, 0.52), lip(0.16, 0.73), lip(1.1, 0.25)])
        body.stroke(0xc48f5d, lip(-0.39, 0.63), 0.12)
        body.stroke(0x4c3020, lip(1.05, 0.2), 0.19)
      }
      for (const y of [7, 1]) {
        pin(0.15, y, 0x351e16, 0.94)
        body.oval(0x996336, ...at(0.15, y, 1), 0.65, 0.65, 0.17)
        body.stroke(cream, [at(-0.06, y - 0.15, 1.18), at(0.34, y + 0.15, 1.18)], 0.11)
      }
      welt(-1, 20)
      break
    case 'Sylvie':
      conductorCollar(body)
      // The shirt collar peeks out above the wine bow. Leave the notch
      // open where the two runs of braid meet the shoulder facing.
      body.loft(0xf2dfc4, [
        [32.9, 6.17, 5.85, 0.51, 0.72],
        [34.73, 5.05, 5.16, 0.7],
      ])
      for (const s of [-1, 1]) {
        seam(0xba8948, [[5 * s, 33.8], [7.8 * s, 31], [9.74 * s, 29], [7.23 * s, 27.8]], 0.21, 0.58)
        seam(0xb78648, [[8 * s, 27.2], [9.82 * s, 26.87], [7.79 * s, 24], [5.71 * s, 21], [2.83 * s, 16]], 0.17, 0.57)
        // A rolled edge on both sides of the shoulder strap.
        const rows = [[5.93, 33.63, 0.31], [7.72, 33.78, 2.45], [12, 32.19, 2.79], [15.48, 30.16, 2.53]]
        const edge = ([x, y, w], u) => [s * x, y - 0.42 * u * u, w * u, 1 - 0.21 * u * u]
        body.panel(0x111f36, rows.map(row => [-1, -0.8, 0, 0.8, 1].map(u => edge(row, u))))
        for (const u of [-1, 1]) {
          body.stroke(0x111724, rows.map(row => edge(row, u)), 0.48)
          body.stroke(0xb38a47, rows.map(row => edge(row, 0.79 * u)), 0.19)
        }
        body.oval(0x392623, s * 8.23, 33.47, 0.42, 1.32, 0.51, 1.31, -s * 0.34)
        body.oval(0xc28537, s * 8.23, 33.82, 0.42, 1.17, 0.49, 1.15, -s * 0.34)
        body.oval(brass, s * 8.23, 34.11, 0.51, 0.77, 0.31, 0.74, -s * 0.34)
        braid(brass, s)
      }
      break
    case 'Kit':
      watch(-1, 0x49271d, 0x73969b)
      break
    case 'Basil':
      if (washed) collar(0x3a4731, 0xb69a51)
      else collar(0x34482e, 0x647044)
      watch(1, 0x5d3925, brass)
      break
    case 'Ines':
      epaulettes(0x314451)
      braid(brass, 1)
      pin(7.63, 21.5, brass, 1.09)
      break
    case 'Petra':
      flower(-4.32, 25.23, 0xf67594)
      break
    case 'Marcel':
      braid(brass, -1)
      welt(-1, 18, 0xe6a14e)
      break
    case 'Noor':
      for (const s of [-1, 1]) welt(s, 4, 0x65402e)
      pin(-6.3, 23.18, 0x336859, 1.14)
      break
    case 'Tom':
      watch(-1, 0x422520, brass)
      break
    case 'Len':
      watch(1, ink, 0xe7ae51)
      welt(1, 20, 0xe9b04b)
      break
    case 'Mira':
      collar(shirt, brass)
      flower(7, 24, 0xe4a852)
      break
    case 'Oona':
      collar(shirt, 0xfbc758)
      welt(1, 20, 0xfbc758)
      break
    case 'Ivo':
      welt(-1, 22, 0xbb7b43)
      break
    case 'Selma':
      flower(-7, 24.6, 0xd54e37)
      break
  }
}
