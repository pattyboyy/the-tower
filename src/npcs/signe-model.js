import { handMotion } from './performance.js'
import { sleeve, fingers, shoulderMotion } from './tailoring.js'
import * as T from 'three'
import { world, depth, clamp } from '../navigation.js'
import { makeShadow } from '../porter.js'
import { Tailored as Section, costume } from './atelier.js'
import { portrait, eyeMotion } from './portrait.js'
import { keyring } from '../porter-coat.js'
import { boot } from '../porter-limbs.js'

const navy = 0x233751,
  lapel = 0x384d64,
  seam = 0x101c2c,
  silk = 0xffba29,
  gold = 0xf4c573,
  hair = 0xd2a764,
  flax = 0xffdf9d,
  skin = 0xe7a580

function sculptHead(head, eyes) {
  portrait(head, eyes, { skin, hair, brow: 0x5d3724, mouth: 0xa75748 })
  for (const s of [-1, 1]) head.oval(gold, s * 6.48, 2.61, 0.8, 0.5, 0.55, 0.5)
  head.oval(0xa77f46, 0, 6.85, -2.15, 7.29, 7.44, 6.62)
  // Hair combed back from under the cap and gathered into the bun.
  const shades = [hair, 0xb18a50, 0xe9c684, hair, 0xc3995a]
  for (let k = -5; k <= 5; k++) {
    const side = 0.29 * k + 0.04 * Math.sin(k * 2.3)
    head.stroke(
      shades[(k + 5) % 5],
      [0, 0.34, 0.68, 1].map((t, n) => {
        const y = 11.5 - 8.1 * t + 0.5 * Math.cos(k * 1.7) * t,
          turn = side * (1 - 0.72 * t * t),
          r = 1.025 * Math.sqrt(1 - ((y - 6.85) / 7.44) ** 2)
        return [7.29 * r * Math.sin(turn), y, -2.15 - 6.62 * r * Math.cos(turn), n === 3 ? 0.45 : 1]
      }),
      1.02,
      [Math.sin(side), 0.25, -Math.cos(side)],
      0.3,
    )
  }
  // Turn the plait around a darker coil. The three locks trade places
  // six times, catching the hall light on the ridges of the twist.
  const { sin, cos, PI } = Math
  const plait = [0xa27751, 0xe3c28d, 0xb6845b]
  head.fabric = [.57, 0, .53]
  head.oval(0x805238, 0, 2.65, -9.11, 5.19, 4.28, 3.57)
  for (let k = 0; k < 3; k++) {
    head.grid(73, 7, (i, j, b) => {
      const a = 2 * PI * (i % 72) / 72
      const twist = 6 * a + k * 2 * PI / 3 + .29 * sin(3 * a)
      const radius = 1.3 + .18 * cos(4 * a + k)
      const w = cos(twist) * .91 + radius * sin(b)
      const lift = sin(twist) * 1.1 + radius * cos(b)
      const x = (4.36 + w) * sin(a) - .32
      const y = 2.94 + (3.08 + w) * cos(a) - .17 * x
      const z = -10.32 - lift - .24 * x + .92 * cos(a)
      return head.vertex(plait[k], x, y, z, .93 + .19 * cos(b) + .09 * sin(4 * b + twist))
    })
  }
  // Fold the hair over the ear in two sweeps. The darker one tucks
  // under the braid while the outer one lifts off the temple, then
  // turns back on itself. Keep the high side tucked beneath the cap.
  for (const s of [-1, 1]) {
    const tucked = s > 0
    const sweep = (colour, points, width, thickness) => {
      const path = points.map(([x, y, z, r]) =>
        tucked ? [.926 * x, y + .98 * r, z - .37 * r, .85 * r] : [-x, y, z, r])
      head.stroke(colour, path, width, [s, .24, .72], thickness)
    }
    sweep(0x785039, [
      [1.41, 10.71, 6.46, .28], [4.25, 9.06, 6.08, .91],
      [6.63, 7.75, 3.14, 1.02], [7.09, 7.23, -.56, 1.16],
      [6.78, 6.88, -3.51, 1.28], [5.63, 4.37, -6.62, 1.05],
      [2.43, 2.98, -9.18, .26],
    ], 1.56, .56)
    sweep(0x98683f, [
      [1.26, 10.72, 6.53, .31], [4.74, 9.24, 6.29, .96],
      [6.92, 8.71, 3.84, 1.08], [7.3, 8.26, -.53, 1.04],
      [6.96, 6.06, -3.41, .71], [5.13, 4.41, -6.19, .62],
      [3.18, 5.04, -8.42, .05],
    ], 1.28, .67)
    sweep(0x96603b, [
      [2.84, 9.73, 6.25, .31], [5.92, 8.83, 4.65, .83],
      [7.53, 7.29, 1.72, .95], [7.63, 6.7, -1.54, .88],
      [7.12, 5.62, -3.63, .73], [6.19, 3.51, -5.66, .85],
      [4.55, 3.89, -8.56, .17],
    ], .93, .65)
    sweep(0xc59a64, [
      [1.83, 10.64, 6.58, .15], [4.18, 9.61, 6.54, .71],
      [6.61, 8.46, 5.03, .84], [7.87, 7.65, 2.06, .94],
      [8.37, 7.71, -.38, .82], [7.69, 7.55, -3.53, .87],
      [6.52, 5.28, -5.91, .72], [5.08, 4.96, -7.98, .07],
    ], .91, .67)
    // A narrow loop breaks away at the crown and rejoins the coil.
    sweep(0xf1ce96, [
      [5.04, 9.02, 6.46, .12], [7.54, 8.23, 4.35, .85],
      [8.62, 7.89, 1.66, .99], [8.65, 7.42, -1.57, .66],
      [7.94, 6.29, -3.89, .85], [6.93, 5.02, -5.19, .08],
    ], .23, .84)
    sweep(0xc89163, [
      [6.56, 8.12, 3.31, .27], [7.85, 6.93, .78, .86],
      [8.08, 6.56, -2.06, .72], [7.43, 5.74, -4.38, 1],
      [7.21, 3.62, -6.43, .63], [6.42, 3.07, -8.29, .09],
    ], .44, .81)
  }
  // Pick up the light in short sections as the hair twists away.
  head.stroke(0xf5d7a2, [
    [-3.85, 9.83, 6.57, .08], [-5.78, 8.85, 6.01, .87],
    [-7.31, 7.94, 4.56, .77], [-8.21, 7.65, 2.81],
    [-8.46, 7.83, 1.52, .09],
  ], .19, [-1, .11, .59], .72)
  head.stroke(0xdab07a, [
    [-7.87, 7.22, 1.38, .17], [-8.27, 6.68, -.61, .83],
    [-7.91, 6.19, -3.34], [-7.52, 4.8, -5.08, .73],
    [-6.7, 3.29, -6.85, .47], [-5.68, 3.21, -8.59, .04],
  ], .32, [-1, .3, .18], .68)
  // A broken S-shaped lock in front of the near ear. Let the core
  // roll into shadow as the light strand crosses to the cheek side.
  const curl = [
    [-3.34, 9.91, 6.53, .13], [-6.09, 8.39, 5.54, .81],
    [-7.84, 6.59, 3.94, .88], [-8.06, 5.04, 3.41, .92],
    [-7.29, 3.62, 4.17, .79], [-6.82, 2.61, 5.11, .71],
    [-7.36, 1.46, 5.47, .46], [-7.78, .67, 5.08, .22],
    [-7.48, .11, 4.44, .04],
  ]
  head.stroke(0x996544, curl, .79, [-1, 0, .42], .76)
  head.stroke(0xe7bd83, [
    [-4.11, 9.47, 6.64, .15], [-6.74, 7.91, 5.42, .85],
    [-8.06, 6.49, 4.23, 1], [-8.4, 5.05, 3.9, .82],
    [-7.43, 3.23, 4.78, .62], [-7.03, 2.41, 5.48, .48],
    [-7.83, 1.12, 5.4, .26], [-7.86, .47, 4.92, .06],
  ], .44, [-1, .17, .55], .72)
  head.stroke(flax, [
    [-4.95, 8.96, 6.42, .13], [-7.51, 7.82, 5.28],
    [-8.85, 5.8, 4.22, .88], [-8.29, 4.13, 4.29, .62],
    [-7.26, 3.39, 4.58, .09],
  ], .14)
  head.fabric = null
  // A soft navy side cap. The crown folds in on itself lengthwise,
  // above the turned edge, with the near side falling lower over her ear.
  function pitch(v, a) {
    v[1] += 0.18 * v[0] + 0.34 * Math.cos(a) + 0.14 * Math.sin(3 * a)
    v[3] *= 1 + 0.065 * Math.cos(6 * a + v[1] * 0.65)
  }
  head.loft(0x182943, [
    [10.06, 7.22, 7.66, -0.33, 0.55],
    [10.46, 8.12, 8.41, -0.47, 0.81],
    [11.05, 8.24, 8.58, -0.62],
    [13.92, 8.12, 8.91, -0.81],
    [14.21, 8.06, 8.91, -0.81, 1.09],
    [14.31, 7.82, 8.73, -0.81, 0.58],
    [14.23, 7.36, 8.63, -0.84, 0.58],
  ], 48, pitch)
  head.loft(0xe5b15b, [
    [13.91, 8.21, 9.02, -0.81, 0.69],
    [14.04, 8.25, 9.03, -0.81, 1.17],
    [14.22, 8.13, 9.02, -0.81],
  ], 48, pitch)
  head.loft(0x172944, [
    [12.4, 7.71, 8.59, -0.86, 0.64],
    [14.55, 7.52, 8.64, -0.92, 0.89],
    [15.54, 6.48, 8.01, -1.09, 1.09, -0.15],
    [16.26, 4.81, 7.44, -1.17, 1.13, -0.42],
    [16.42, 3.27, 6.68, -1.24, 1.05, -0.63],
    [16.23, 2.19, 6.08, -1.25, 0.87, -0.67],
    [15.98, 1.15, 5.12, -1.16, 0.63, -0.62],
    [15.71, 0.45, 4.45, -1.08, 0.43, -0.58],
    [15.61, 0.01, 0.04, -1, 0.4, -0.58],
  ], 44, (v, a, row) => {
    pitch(v, a)
    const fold = Math.min(1, row / 3)
    v[1] += fold * (0.33 * Math.cos(2 * a) + 0.26 * Math.sin(3 * a + 0.7))
    // Ease the two ridges into a shallow crease above the hair.
    if (row > 3) {
      const blend = (row - 3) / 5
      v[1] = T.MathUtils.lerp(v[1], 15.62 + 0.18 * v[0] + 0.08 * v[2], blend * blend)
    }
    v[0] += fold * (0.13 * Math.sin(v[2]) - 0.37)
  })
  // Cast brass anchor. Seat the pin on the curve of the band.
  const pin = (u, v, r = 1) => {
    const x = u - 1.12
    return [x, 12.24 + v + 0.18 * x + 0.34, 8.37 - 0.067 * x * x + v * 0.044, r]
  }
  head.stroke(gold, [pin(0, 0.94), pin(0, -1.46, 1.18)], 0.22)
  head.stroke(gold, [pin(-0.89, 0.54), pin(0, 0.54), pin(0.89, 0.54)], 0.16)
  head.stroke(gold, Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI * 2 / 9
    return pin(0.34 * Math.cos(a), 1.18 + 0.34 * Math.sin(a))
  }), 0.13)
  for (const s of [-1, 1]) {
    head.stroke(gold, [pin(0, -1.36), pin(s * 1.03, -1.01), pin(s * 1.46, -0.5, 1.55), pin(s * 1.58, -0.08, 0.11)], 0.21)
  }
}

const cut = [
  [-18, 14.3, 10.03, 0, 0.65],
  [-17, 14.34, 10.03],
  [-6, 12.6, 9.31],
  [4, 10.6, 8.1],
  [10, 10.3, 7.95],
  [18, 11.45, 9.21, 0.58],
  [22, 12.8, 10.18, 0.51],
  [28, 13.79, 8.24],
  [31, 12.75, 7.18],
  [34, 5.68, 5.4],
]
// Depth of the coat front under a point, for pieces sewn onto it.
function front(x, y) {
  const i = Math.max(
    1,
    Math.min(
      cut.length - 1,
      cut.findIndex((r) => r[0] >= y),
    ),
  )
  const a = cut[i - 1],
    b = cut[i],
    u = T.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1)
  const w = T.MathUtils.lerp(a[1], b[1], u),
    d = T.MathUtils.lerp(a[2], b[2], u)
  return T.MathUtils.lerp(a[3] ?? 0, b[3] ?? 0, u) + d * Math.sqrt(Math.max(0.06, 1 - (x / w) ** 2))
}

function jacket(coat) {
  coat.loft(navy, cut, 32, (v, a, i) => {
    v[3] *= 0.93 + 0.07 * Math.cos(a * 9 + i * 0.24)
  })
  coat.loft(skin, [
    [31, 4.3, 4.6, 1],
    [41, 3.75, 3.94, 1, 0.71],
  ])
  coat.loft(seam, [
    [4.24, 10.85, 8.45],
    [7.53, 10.97, 8.49],
  ])
  coat.oval(gold, 0, 5.83, 8.47, 2.26, 1.44, 0.32)
  coat.oval(seam, 0, 5.83, 8.78, 1.73, 1.09, 0.23)
  coat.stroke(
    seam,
    [
      [4.1, -17, 9.82],
      [4, 3, 7.82],
      [4, 16, 9.08],
      [4, 19, 9.87],
    ],
    0.26,
  )
  for (const s of [-1, 1]) {
    // Peaked lapels rolled back from the double-breasted front, with a
    // collar leaf lying on the shoulders. Both follow the coat beneath.
    const outline = [
      [32.4, 4.3, 7.2],
      [31.2, 4.55, 8.7],
      [29.6, 4.3, 10.7],
      [28.7, 4.05, 11.5],
      [28.1, 3.85, 8.9],
      [25.5, 3.1, 7.5],
      [22.5, 2.3, 6],
      [19.5, 1.6, 4.2],
      [17, 1, 2.6],
    ]
    const row = (y, a, b, u) => {
      const x = s * T.MathUtils.lerp(a, b, u)
      return [x, y, front(x, y) + 0.34 + 0.5 * (1 - u) + 0.24 * Math.sin(Math.PI * u), 1.06 - 0.24 * u]
    }
    coat.panel(
      lapel,
      outline.map((r) => [0, 0.2, 0.5, 0.8, 1].map((u) => row(...r, u))),
    )
    coat.stroke(
      0x5c7184,
      outline.map((r) => row(...r, 0.97)),
      0.13,
    )
    const leaf = []
    for (let k = 0; k <= 12; k++) {
      const t = T.MathUtils.lerp(0.62, Math.PI, k / 12)
      leaf.push(
        [0, 0.3, 0.65, 1].map((u) => [
          s * T.MathUtils.lerp(5.5, 9.3, u) * Math.sin(t),
          T.MathUtils.lerp(35.1, 32.55, u) + 0.5 * Math.sin(Math.PI * u),
          0.8 + T.MathUtils.lerp(5.4, 7.3, u) * Math.cos(t),
          1.1 - 0.2 * u,
        ]),
      )
    }
    coat.panel(0x3f546b, leaf)
    coat.stroke(
      0x5c7184,
      leaf.map((r) => r[3].slice(0, 3)),
      0.13,
    )
    for (const [y, z] of [
      [-9, 9.17],
      [0.3, 8.16],
      [12.3, 8.19],
      [19.6, 9.62],
    ])
      coat.oval(gold, s * 4.44, y, z, 0.94, 0.96, 0.57)
    // Slanted pocket welt, laid on the coat so its end does not stand
    // off the hip when she is seen from behind.
    coat.stroke(
      seam,
      [0, 0.35, 0.7, 1].map((u) => {
        const x = s * T.MathUtils.lerp(7.43, 10.9, u),
          y = T.MathUtils.lerp(-10, -4, u)
        return [x, y, front(x, y) + 0.12, u % 1 ? 1 : 0.6]
      }),
      0.7,
      [s * 0.6, 0, 1],
      0.4,
    )
    coat.stroke(
      0x101c2c,
      [
        [s * 5, 12.33, 7.94],
        [s * 6.49, 17.76, 8.35],
        [s * 7.93, 23.3, 8.61],
      ],
      0.18,
    )
    // Fold a bound shoulder tab over the crown of each sleeve.
    // Keep it on the coat so the button rises with the shoulder.
    const tab = (t, u, lift = 0) => {
      const x = 6.68 + 9.96 * t + 0.82 * Math.abs(u) * (1 - t)
      const y = 33.92 - 0.16 * (x - 7) + 1.04 * Math.sin(Math.PI * t) - 2.12 * t ** 5
      return [s * x, y - 0.54 * u * u + lift, 0.84 + u * (1.98 + 1.12 * t) - 0.74 * t]
    }
    const trim = [navy, seam, gold, navy, lapel, navy, gold, seam, navy]
    const widths = [-0.87, -1, -0.89, -0.78, 0, 0.78, 0.89, 1, 0.87]
    coat.grid(13, widths.length, (i, j) => {
      const t = i / 12
      const fold = j === 0 || j === widths.length - 1
      return coat.vertex(trim[j], ...tab(t, widths[j], fold ? -2.1 : 0), 0.92 + 0.14 * Math.sin(7 * t))
    }, false)
    for (const edge of [-1, 1])
      coat.stroke(gold, Array.from({ length: 13 }, (_, i) => tab(i / 12, edge * 0.92)), 0.145)
    coat.grid(2, 5, (i, j) => coat.vertex(seam, ...tab(1 - i * 0.13, j / 2 - 1, -2.7 * i)), false)
    coat.stroke(seam, [-1, 0, 1].map((u) => tab(0.99, u)), 0.34)
    coat.oval(seam, ...tab(0.19, 0, 0.06), 1.15, 0.31, 1.17)
    coat.oval(gold, ...tab(0.19, 0, 0.26), 0.96, 0.41, 1)
    coat.oval(0xffe4a2, ...tab(0.19, -0.12, 0.61), 0.54, 0.13, 0.5)
  }
  coat.loft(silk, [
    [25, 1.3, 1.4, 9.41],
    [29, 4.91, 4.7, 5.35, 0.8],
    [32, 6.25, 6.76, 2.73],
    [35.32, 6.45, 6.63, 1.41, 0.81],
    [36.41, 5.41, 5.36, 1.55],
  ])
  for (const y of [32, 34])
    coat.stroke(
      0xffdb86,
      [
        [-6.1, y + 0.35, 4.17, 0.16],
        [-3, y, 8.96],
        [0.5, y - 0.91, 9.72],
        [4, y + 0.14, 7.78],
        [6.28, y + 1.14, 3.08, 0.21],
      ],
      0.23,
    )
  coat.oval(silk, -4.12, 31.72, 8.75, 3, 2.64, 2.38, 0.5)
  // Roll the edge under the knot.
  coat.stroke(
    0xc2691d,
    [
      [-6.18, 34.92, 4.04, 0.2],
      [-5.36, 34.19, 6.29],
      [-4, 33.59, 8.23],
      [-1.9, 33.37, 9.55],
      [2.1, 33.71, 8.81, 0.22],
    ],
    0.37,
  )
  coat.stroke(
    0xffdf89,
    [
      [-6.34, 35.42, 3.44, 0.2],
      [-5.62, 34.98, 5.41],
      [-4.15, 34.49, 7.67],
      [-2.18, 34.12, 8.92],
      [1.7, 34.23, 8.64, 0.28],
    ],
    0.37,
  )
  coat.stroke(
    0xcd701d,
    [
      [-6.9, 31.27, 9.61, 0.18],
      [-5.26, 31.46, 11.07],
      [-3.6, 32.58, 10.98],
      [-2.82, 33.64, 10.04, 0.16],
    ],
    0.42,
  )
  coat.stroke(
    0xffdc76,
    [
      [-6.97, 32.36, 9.42, 0.2],
      [-5.76, 32.45, 10.79],
      [-4.38, 33.28, 10.61],
      [-3.46, 34.16, 9.19, 0.22],
    ],
    0.42,
  )
  return scarfEnds(coat)
}

// A long outer end and a shorter fold tucked underneath. Carry the two
// stripes through the pleats so they follow the bias cut at the ends.
function scarfEnds(coat) {
  const rows = [0, 0.12, 0.23, 0.35, 0.47, 0.56, 0.64, 0.67, 0.71, 0.73, 0.76, 0.79, 0.82, 0.9, 1]
  const offsets = [1, 0.83, 0.65, 0.5, 0.24, 0, -0.32, -0.57, -0.7, -0.83, -1]
  const tails = []
  coat.fabric = [0.42, 0, 0.74]
  for (const outer of [false, true]) {
    const start = coat.vertices.length / 3
    const length = outer ? 12.95 : 9.7
    coat.grid(rows.length, offsets.length, (i, j) => {
      const t = rows[i],
        u = offsets[j]
      const flare = Math.sin(2.54 * t)
      const width = (outer ? 1.86 : 1.52) * (0.62 + 0.61 * flare)
      const x = -4.38 + (outer ? -4.63 : 1.83) * t - 0.74 * flare + u * width
      const y = 31.43 - length * t + (outer ? 1 : -1) * u * 1.54 * t
      const pleat = Math.sin(5.6 * u + t * 2.8)
      const z = outer
        ? 10.15 + 2.21 * flare - 1.23 * t * t + 0.27 * pleat + 0.36 * u * flare
        : 9.7 + 1.62 * flare + 0.21 * pleat + 1.03 * t * t + 0.28 * u * flare
      const stripe = t >= 0.67 && t <= 0.71
      const trim = (t >= 0.76 && t <= 0.79) || Math.abs(u) === 0.83
      const dye = stripe ? 0x285b6a : trim ? 0xffefac : outer ? silk : 0xf28b19
      return coat.vertex(dye, x, y, z, 0.93 + 0.19 * pleat - 0.18 * u * u)
    }, false)
    tails.push({ start, outer })
  }
  coat.fabric = null

  // shoulderMotion restores the fitted cloth first. Lag behind the
  // turn, with the shorter fold settling against the coat sooner.
  return (dt, reduced, head) => {
    const p = coat.geometry.attributes.position
    const angle = coat.rotation.y + coat.position.x * 0.069 + head.rotation.y * 0.12
    for (const tail of tails) {
      if (reduced || tail.follow === undefined) tail.follow = angle
      const drag = clamp(tail.follow - angle, -0.15, 0.15)
      tail.follow += (angle - tail.follow) * (1 - Math.exp(-(tail.outer ? 4 : 7) * dt))
      const sway = (tail.outer ? 9 : 6) * drag
      const lift = Math.abs(sway) * 0.35 + coat.rotation.x * (tail.outer ? 9 : 5)
      let k = tail.start
      for (const t of rows) {
        const weight = t * t
        for (let j = 0; j < offsets.length; j++, k++) {
          p.setX(k, p.getX(k) + weight * sway)
          p.setZ(k, p.getZ(k) + weight * lift)
        }
      }
    }
  }
}

// Work in coat space so the pinch follows the strap through a weight shift.
// Solve both segments before the sleeve fabric is fitted over the elbow.
function keyReach({ arm, cuff, hand }, ring) {
  const down = new T.Vector3(0, -1, 0)
  const wrist = new T.Vector3(),
    ray = new T.Vector3(),
    elbow = new T.Vector3()
  const upper = new T.Quaternion(),
    fore = new T.Quaternion(),
    local = new T.Quaternion()
  const palm = new T.Quaternion().setFromEuler(new T.Euler(-0.51, 0.18, 0.91, 'YXZ'))
  // Midpoint of the curled index pad and thumb, relative to the wrist.
  const pinch = new T.Vector3(1.57, -3.82, 1.7).multiply(hand.scale).applyQuaternion(palm)
  const a = -cuff.position.y,
    b = -hand.position.y
  return (amount) => {
    if (!amount) return
    wrist.set(-2.07, -4.74, 1.86).applyQuaternion(ring.quaternion).add(ring.position).sub(pinch)
    ray.subVectors(wrist, arm.position)
    const d = ray.length(),
      along = (a * a - b * b + d * d) / (2 * d)
    ray.normalize()
    elbow.set(-1, 0, -0.84)
    elbow
      .addScaledVector(ray, -elbow.dot(ray))
      .setLength(Math.sqrt(Math.max(0, a * a - along * along)))
      .addScaledVector(ray, along)
    fore.setFromUnitVectors(down, wrist.sub(arm.position).sub(elbow).normalize())
    upper.setFromUnitVectors(down, elbow.normalize())
    arm.quaternion.slerp(upper, amount)
    cuff.quaternion.slerp(local.copy(upper).invert().multiply(fore), amount)
    hand.quaternion.slerp(local.copy(fore).invert().multiply(palm), amount)
  }
}

// The anchor echoes her cap. Turn this side toward her when she reads.
// The ruled back is visible to a visitor walking past her.
function appointmentCard(card) {
  card.rotation.set(0.33, -1.02, 0.15)
  card.position.set(1.86, -5.46, 2.97).applyQuaternion(card.quaternion)
  const cream = 0xffde9c, ink = 0x344055, claret = 0x912f28
  card.loft(0xc29354, [
    [-6, 5.02, 0.1], [-5.74, 5.28, 0.1], [3.74, 5.28, 0.1], [4, 5.02, 0.1],
  ], 8, (v, angle) => {
    const reach = Math.max(Math.abs(Math.sin(angle)), Math.abs(Math.cos(angle)))
    v[0] /= reach
    v[2] /= reach
  })
  function print(color, x, y, w, h, z) {
    card.panel(color, [
      [[x, y, z], [x + w, y, z]],
      [[x, y + h, z], [x + w, y + h, z]],
    ])
  }
  for (const side of [-1, 1]) {
    print(cream, -5.04, -5.8, 10.08, 9.6, side * 0.11)
    print(ink, -5.04, 1.55, 10.08, 1.52, side * 0.13)
    print(gold, -4.59, 2.12, 6.64, 0.28, side * 0.15)
    print(claret, -4.58, -5.26, 8.97, 0.22, side * 0.13)
  }
  for (let i = 0; i < 4; i++) print(ink, -3.35 + (i % 2), 0.45 - 1.49 * i, 7.27 - (i % 2), 0.25, -0.13)
  print(ink, -0.45, -0.47, 3.18, 0.39, 0.13)
  print(ink, -0.45, -1.62, 2.34, 0.29, 0.13)
  print(ink, -0.45, -2.58, 2.97, 0.27, 0.13)
  print(claret, -0.45, -3.65, 2.96, 0.48, 0.13)
  // A vermilion seal stamped with the ferry anchor.
  card.oval(claret, -2.78, -1.96, 0.13, 1.84, 1.84, 0.07)
  card.oval(gold, -2.78, -1.03, 0.23, 0.38, 0.38, 0.08)
  card.stroke(cream, [[-2.78, -1.2, 0.25], [-2.78, -3.07, 0.25]], 0.17)
  card.stroke(cream, [[-3.88, -2.13, 0.26], [-2.78, -3.02, 0.26], [-1.68, -2.13, 0.26]], 0.17)
  // Clip wraps over the stock. The pen rests against the printed face.
  const barrel = (color, bottom, top, radius) =>
    card.stroke(color, [[3.86, bottom, 0.72], [3.86, top, 0.72]], radius)
  barrel(0x311e20, -4.34, 5.12, 0.53)
  barrel(claret, -3.79, 1.28, 0.55)
  barrel(navy, 1.28, 5.08, 0.61)
  for (const y of [-4.04, 1.29, 4.7]) barrel(gold, y, y + 0.37, 0.64)
  card.oval(gold, 3.86, 5.07, 0.72, 0.57, 0.25, 0.57)
  card.stroke(gold, [[3.86, 4.76, 1.29], [3.86, 1.94, 1.37]], 0.16)
  card.stroke(gold, [[3.86, 4.67, 0.31], [3.86, 4.31, -0.37], [3.86, 1.84, -0.29]], 0.16)
}

function holdCard(hand, card) {
  // Bring the thumb over the top edge
  // onto the front while the index rests on the reverse.
  const move = handMotion(hand, 1)
  move(0, { curl: 0.12, pinch: 0.44 })
  const { position } = hand.geometry.attributes
  const axis = new T.Vector3(0, 0, 1).applyQuaternion(card.quaternion)
  const up = new T.Vector3(0, 1, 0).applyQuaternion(card.quaternion)
  const v = new T.Vector3()
  for (let i = hand.userData.digits[4]; i < position.count; i++) {
    v.fromBufferAttribute(position, i)
    v.addScaledVector(axis, 0.76 * T.MathUtils.smoothstep(-v.dot(up), -0.28, 1.28))
    position.setXYZ(i, v.x, v.y, v.z)
  }
  // Keep the pinch in card space while the three free fingers flex
  // behind the paper and fan out in greeting.
  const { normal } = hand.geometry.attributes
  const start = 3 * hand.userData.digits[3]
  const grip = position.array.slice(start)
  const normals = normal.array.slice(start)
  return (t, raise, greet) => {
    move(t * 1.57 + 1, { curl: 0.13 + 0.08 * raise, spread: 0.44 * greet })
    position.array.set(grip, start)
    normal.array.set(normals, start)
  }
}

export function createSigne(scene, person, scale) {
  const root = new T.Group()
  root.name = person.name
  root.userData.profile = 'Signe'
  root.position.set(...world(person.look))
  root.scale.setScalar(scale)
  // Out along the hall, or out from the wall the lift is in.
  const facing = person.yaw ?? 0.83
  root.rotation.y = facing
  scene.add(root)
  const mat = costume({ skin, hair, light: 0xffffff })
  const part = (parent, name, ...pos) => new Section(parent, mat, name, ...pos)
  const coat = part(root, 'Peacoat', 0, 53, 0)
  const scarf = jacket(coat)
  const head = part(coat, 'Signe', 0, 39, 1.5)
  head.userData.castsOnClothes = true
  head.userData.profile = root.userData.profile
  const eyes = part(head, 'Eyes', 0, 6.31, 0)
  sculptHead(head, eyes)
  const ring = part(coat, 'Porter keys', -8.43, 6.77, 5.42)
  const keys = []
  keyring(ring, (x, y, z) => {
    const blade = part(ring, 'Brass key', x, y, z)
    keys.push(blade)
    return blade
  })
  const arms = []
  for (const s of [-1, 1]) {
    const leg = part(root, 'Slacks', s * 5.58, 6, s * 2.4)
    leg.rotation.y = s * 0.17
    leg.loft(0x202938, [
      [2, 4.15, 4],
      [5.15, 4.75, 4.48],
      [6.28, 4.54, 4.6, 0, 0.6],
      [8, 4.21, 4],
      [20, 4.4, 5.08, 1.3],
      [22, 4.73, 5, 1.05, 0.69],
      [24, 4.42, 4.93, 1.43],
      // Slim under the coat, so a shift of her weight never pushes the
      // top of a leg out through its skirt.
      [37, 5.3, 6.1, -s * 1.6],
      [44, 4.2, 5, -s * 2],
    ])
    boot(leg)
    const arm = part(coat, 'Sleeve', s * 13.1, 27.87, 0.1)
    arm.rotation.z = s * 0.14
    const cuff = part(arm, 'Braid', 0, -18, 0)
    const bend = sleeve(arm, cuff, s, { shirt: navy, skin, button: gold }, true)
    const hand = part(cuff, 'Hand', 0, -18.6, 0)
    fingers(hand, skin, s)
    hand.scale.setScalar(0.88)
    arms.push({ arm, cuff, bend, hand, s })
    if (s === 1) appointmentCard(part(hand, 'Appointment card'))
  }
  root.traverse((p) => {
    if (p instanceof Section) p.finish()
  })
  makeShadow(root)
  const freeHand = handMotion(arms[0].hand, -1)
  const cardHand = holdCard(arms[1].hand, arms[1].hand.getObjectByName('Appointment card'))
  const reach = keyReach(arms[0], ring)
  const upperCloth = shoulderMotion(coat)
  const left = new T.Vector3(),
    right = new T.Vector3()
  const gaze = eyeMotion(eyes, 2.91)
  let talking = 0,
    nearby = 0,
    approach = 0
  return (time, dt, p, active, facts, reduced, speech) => {
    ring.visible = facts.nightKeys === person.id
    root.visible = !person.away?.(facts)
    const t = reduced ? 0 : time
    talking += (Number(active) - talking) * (reduced ? 1 : 1 - Math.exp(-7 * dt))
    const distance = Math.hypot(p.x - person.look.x, depth(p) - depth(person.look)) / scale
    if (reduced || distance > 159) approach = 0
    else if (distance < 128 || approach > 0) approach += dt
    nearby = reduced ? 0 : nearby + ((distance < 118 ? 1 : 0) - nearby) * (1 - Math.exp(-dt * 4))
    const target = Math.atan2(p.x - person.look.x, depth(p) - depth(person.look))
    const angle = target - facing
    const look = clamp(Math.atan2(Math.sin(angle), Math.cos(angle)), -0.78, 0.78)
    const beat = (clock, a, b, c, d) =>
      T.MathUtils.smoothstep(clock, a, b) * (1 - T.MathUtils.smoothstep(clock, c, d))
    // She says hello to him once, in the hall. After that she is at work.
    const greet = person.yaw != null ? 0 : (1 - talking) * nearby * beat(approach, 0.14, 0.67, 1.36, 2.08)
    // Break off the corridor check as soon as the player gets close.
    const listen = (1 - talking) * (1 - nearby) * beat(t % 26, 18.12, 18.72, 20.17, 21.01)
    const turn = (1 - talking) * (1 - nearby) * beat(t % 26, 18.46, 19.41, 20.38, 21.39)
    const checkKeys = ring.visible ? (1 - talking) * (1 - nearby) * beat(t % 26, 12.46, 13.57, 14.92, 16.09) : 0
    const shift = beat(t % 12, 0.64, 1.87, 4.17, 5.63) - 0.92 * beat(t % 12, 6.26, 7.48, 10.65, 11.98)
    const nod =
      talking *
      (beat(t % 7.8, 0.83, 1.06, 1.12, 1.44) +
        0.63 * beat(t % 7.8, 1.49, 1.65, 1.69, 1.97) +
        0.81 * beat(t % 7.8, 5.74, 5.99, 6.04, 6.49))
    const offer = talking * beat(t % 9.2, 2.74, 3.56, 4.16, 5.12)
    // Her lips move through each line she says: syllables gathered into
    // phrases, starting once she has turned to Elias.
    const said = speech && !reduced ? speech.clock - 0.3 : -1
    const voiced = said > 0 ? talking * beat(said, 0, 0.1, speech.span - 0.22, speech.span) : 0
    const phrase = voiced * clamp(0.62 + 0.5 * Math.sin(said * 2.3 + 0.9 * Math.sin(said * 0.83)), 0, 1)
    const syllable = phrase * (0.2 + 0.8 * Math.abs(Math.sin(said * 13.4 + 1.2 * Math.sin(said * 4.1))))
    const breath = Math.sin(1.57 * t + 0.37 * Math.sin(t * 0.48))
    const reading = ring.visible ? 1 - beat(t % 26, 12.18, 12.78, 15.25, 16.18) : 1
    const glance =
      reading *
      (1 - talking) *
      (1 - nearby) *
      T.MathUtils.smoothstep(t % 8.7, 4.1, 4.67) *
      (1 - T.MathUtils.smoothstep(t % 8.7, 5.6, 6.33))
    const raise =
      reading *
      (1 - talking) *
      (1 - nearby) *
      T.MathUtils.smoothstep(t % 8.7, 3.92, 4.93) *
      (1 - T.MathUtils.smoothstep(t % 8.7, 5.72, 6.64))
    coat.position.set(1.19 * shift, 53 + 0.24 * breath - 0.22 * shift ** 2, 0.74 * offer)
    coat.rotation.z = -0.029 * shift - 0.044 * offer
    coat.rotation.x = 0.012 * breath + 0.056 * offer + 0.042 * glance
    // Hold the hoop before lifting. Counter-rotate the blades so they
    // stay plumb, with each bow trailing the movement by a few frames.
    const lift = checkKeys * beat(t % 26, 13.58, 14.01, 14.55, 14.91)
    const sway = 0.082 * Math.sin(t * 1.11 - 0.46)
    ring.rotation.set(-0.84 * lift, 0, sway - 0.41 * lift)
    for (let i = 0; i < keys.length; i++) {
      const lag = 0.047 + i * 0.021
      const drag = checkKeys * beat((t % 26) - lag, 13.58, 14.01, 14.55, 14.91) - lift
      keys[i].rotation.set(0.84 * lift - 0.34 * drag, 0, 0.41 * lift + 0.86 * drag, 'ZYX')
    }
    coat.rotation.y = 0.13 * look - 0.23 * turn + 0.032 * Math.sin(t * 1.52)
    if (reduced) head.rotation.y = look * 0.66
    else
      head.rotation.y +=
        (look * 0.66 * (1 - checkKeys) * (1 - glance) * (1 - listen) -
          0.54 * listen -
          0.35 * checkKeys +
          0.24 * glance -
          head.rotation.y) *
        (1 - Math.exp(-6 * dt))
    head.rotation.x =
      -0.058 + 0.47 * glance + breath * 0.022 + 0.144 * nod - 0.087 * offer + 0.29 * checkKeys + 0.17 * greet
    head.rotation.z = 0.045 + 0.044 * shift - 0.112 * offer + 0.11 * listen
    gaze(t, look + 0.4 * glance, reduced, {
      smile: 0.74 * greet + 0.28 * talking + 0.39 * offer - 0.12 * phrase,
      brow: 0.54 * greet + 0.35 * nod + 0.36 * listen + 0.14 * phrase,
      // "God kväll" as she greets him.
      jaw:
        0.85 * syllable +
        (1 - talking) *
          nearby *
          (0.6 * beat(approach, 0.3, 0.39, 0.46, 0.57) +
            0.66 * beat(approach, 0.62, 0.71, 0.8, 0.92) +
            0.4 * beat(approach, 0.94, 1.02, 1.1, 1.3)),
      effort: 0.54 * checkKeys + 0.3 * glance,
      y: -checkKeys - 0.7 * glance,
      x: -0.65 * checkKeys - 0.59 * listen,
      tilt: 0.38 * offer,
    })
    arms[0].arm.rotation.set(-0.033 * breath - 0.055 * nod, 0, -0.14)
    arms[0].cuff.rotation.set(-0.28 - 0.25 * talking, 0, 0)
    arms[1].arm.rotation.x =
      -0.12 - 0.17 * talking - 0.29 * offer - 0.42 * raise - 0.41 * greet + 0.04 * Math.sin(t * 1.64 - 0.37)
    arms[1].cuff.rotation.x = -0.55 - 1.09 * raise - 1.19 * greet - talking * 0.76 - 0.14 * nod + 0.25 * offer
    arms[1].cuff.rotation.z = -0.19 - 0.46 * raise + 0.16 * greet * Math.sin(8 * t) - talking * 0.4 + 0.26 * offer
    left.set(0.34 * checkKeys, 0.27 * breath + 0.47 * checkKeys, 0.81 * checkKeys - 0.33 * offer)
    right.set(
      -0.46 * offer,
      0.31 * breath + 0.85 * raise + 0.73 * greet + 0.44 * offer,
      1.47 * offer + 0.84 * greet + 0.49 * talking,
    )
    upperCloth(breath, left, right)
    scarf(dt, reduced, head)
    for (const a of arms) {
      a.arm.position.set(a.s * 13.1, 27.87, 0.1).add(a.s < 0 ? left : right)
      a.hand.rotation.set(0, 0, 0)
      if (a.s < 0) {
        freeHand(t * 1.57 - 1, {
          curl: 0.26 + 0.29 * checkKeys, pinch: checkKeys, roll: 0.3 * checkKeys, spread: 0.44 * offer,
        })
        reach(T.MathUtils.smoothstep(checkKeys, 0, 0.87))
      } else {
        cardHand(t, raise, greet)
        a.hand.rotateY(0.72 * raise + 0.27 * offer + 0.14 * greet * Math.sin(approach * 10))
        a.hand.rotateX(0.54 * raise + 0.31 * greet + 0.18 * talking)
      }
      a.bend()
    }
  }
}
