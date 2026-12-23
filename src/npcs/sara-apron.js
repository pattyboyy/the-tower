import { MathUtils } from 'three'
import { swan } from './cocoa.js'

const { cos, sin } = Math
const { smoothstep } = MathUtils
const teal = 0x166162
const binding = 0x124247
const thread = 0x79ab96
const brass = 0xf4bd62

// A pressed collar over the blouse, with a deep fold where the points
// turn out over the placket. Follow the chest as Sara leans over the milk.
function collar(body) {
  body.loft(0xe4ad59, [
    [31.4, 7.1, 6.87, 0.52, 0.62],
    [33.2, 6.62, 6.54, 0.44],
    [35.32, 5.33, 5.42, 0.65, 1.12],
  ])
  body.panel(0xe2b265, [23, 26, 28, 30, 32].map((y) =>
    [-1.36, -1.13, 0, 1.13].map((x) => [x, y, body.chest(x, y) + 0.32, x < -1.2 ? 0.51 : 1.05]),
  ))
  for (const side of [-1, 1]) {
    const flap = [
      [[0.23, 31.8, 8.28], [2.1, 29.7, 9.46], [4.85, 27.45, 9.51], [5.26, 30.38, 7.16]],
      [[0.27, 32.1, 8.58], [2.18, 30.08, 9.75], [4.74, 27.99, 9.71], [5.43, 30.62, 7.45]],
      [[0.71, 33.6, 7.86], [2.56, 32.52, 8.57], [5.1, 31.48, 8.18], [5.67, 32, 5.38]],
      [[1.53, 35.26, 6.21], [3.48, 35.21, 5.55], [5.14, 35, 4.11], [5.65, 34, 1.16]],
    ]
    body.grid(flap.length, 4, (i, j) => {
      const [x, y, z] = flap[i][j]
      return body.vertex(0xffdc92, side * x, y, z, [0.49, 1.1, 0.91, 1.21][i])
    }, false)
  }
  body.oval(0x8c552c, 0, 27.44, 9.41, 0.98, 0.98, 0.39)
  body.oval(brass, 0, 27.44, 9.67, 0.82, 0.82, 0.34)
}

// Keep all the tape, pleats and fastenings on the existing torso mesh
// so they pick up its shoulder movement and the drape over each knee.
export function saraApron(body) {
  collar(body)
  const width = (y) => 7.4 + 2.88 * smoothstep(24 - y, 0, 15) + 1.4 * smoothstep(9 - y, 0, 15)
  function bib(x, y, lift = 0) {
    const u = x / width(y)
    const fall = smoothstep(10 - y, 0, 16)
    const fold = cos(11 * u + 0.09 * y) + 0.44 * sin(17 * u - 0.04 * y)
    const pull = cos(0.69 * y + 3 * Math.abs(u)) * u * u
    const z = body.chest(x, Math.max(-5, y)) + 0.93 + fall * 2.12
    return [x, y, z + lift + fold * (0.08 + 0.37 * fall) + 0.24 * pull]
  }
  const rows = [-7.4, -6.89, -6.52, -6.12, -5, -3, 0, 3, 5, 8, 10, 12, 15, 17, 20, 22, 24, 24.54, 24.85, 25.32]
  body.grid(rows.length, 25, (i, j) => {
    const u = (j - 12) / 12
    const y = rows[i] + 0.88 * u * u + 0.11 * sin(u * 5)
    const edge = j === 0 || j === 24
    const color = edge || i === 0 || i === rows.length - 1 ? binding : i === 2 || i === 17 ? thread : teal
    const shade = 0.98 + 0.19 * cos(11 * u + 0.09 * y) - 0.18 * u * u
    return body.vertex(color, ...bib(u * width(y), y), shade)
  }, false)

  // The swan on the crockery, worked in pale gold thread.
  swan((path, weight) => body.stroke(
    0xf9dc9a,
    path.map(([x, y, taper = 1]) => [...bib(x * 1.35, 18.14 + y * 1.35, 0.23), taper]),
    weight * 1.35, [0, 0, 1], 0.46,
  ))

  // A single continuous tape over each shoulder. The outer selvedges
  // curl under and the two inner rows carry the light.
  for (const side of [-1, 1]) {
    const stud = bib(side * 5.74, 24.23)[2]
    const strap = [
      [5.74, 23.11, stud + 0.08], [5.74, 24.23, stud + 0.19],
      [6.4, 26.42, body.chest(side * 6.4, 26.42) + 1.03],
      [7.11, 29.37, 7.84], [7.51, 32.16, 5.32], [7.63, 33.62, 2.13],
      [7.63, 33.73, -2.19], [7.41, 32.21, -5.43], [6.87, 29, -8.1],
      [6.12, 26.11, -8.85], [5.06, 22, -9.26], [3.51, 17, -9.27],
      [1.41, 10, -8.92],
    ]
    body.grid(strap.length, 7, (i, j) => {
      const [x, y, z] = strap[i]
      const u = (j - 3) / 3
      const trim = Math.abs(j - 3)
      const roll = 0.27 * u * u + 0.41 * u + (z > 5 && u < 0 ? 0.39 * u : 0)
      return body.vertex(trim === 3 ? binding : trim === 2 ? 0x347d75 : teal,
        side * (x + 1.46 * u), y - (Math.abs(z) < 6 ? roll : 0),
        z - Math.sign(z) * roll, trim === 3 ? 0.79 : 1.05)
    }, false)
    body.oval(binding, side * 5.74, 24.23, stud + 0.31, 1.34, 1.34, 0.32)
    body.oval(brass, side * 5.74, 24.23, stud + 0.52, 1.11, 1.11, 0.47)
    body.oval(0xffe9a2, side * 5.48, 24.57, stud + 0.96, 0.34, 0.31, 0.12, 0, 6)
  }

  body.loft(0x165459, [
    [8, 11.65, 9.56, 0.22, 0.6],
    [8.43, 11.92, 9.85, 0.24, 1.22],
    [9.96, 11.83, 9.78, 0.22, 0.94],
    [11.09, 11.87, 9.82, 0.21, 1.21],
    [11.43, 11.54, 9.53, 0.19, 0.62],
  ], 40)
  for (const s of [-1, 1]) {
    const tilt = s > 0 ? 1.35 : -0.6
    const loop = [
      [0, 10.1, -10.7, 0.5], [3.62 * s, 12.52 + tilt, -11.74],
      [6.53 * s, 12.08 + tilt, -10.89], [6.06 * s, 10.32 + tilt, -10.71],
      [3.62 * s, 8.93 + tilt, -10.88], [0, 9.62, -10.43, 0.55],
    ]
    body.stroke(binding, loop, 1.26, [0, 0, 1], 0.32, 8)
    body.stroke(0x30817a, loop.map(([x, y, z, r = 1]) => [x, y, z - 0.39, r]), 1, [0, 0, 1], 0.36, 8)
    body.stroke(0x247571, [
      [0, 9.87, -10.18, 0.65], [1.86 * s, 7.15, -10.86],
      [3.43 * s, 4.82, -10.37], [s * 4.96 + 0.92, 1.28 + 1.88 * s, -11.27],
    ], 1.31, [0, 0, 1], 0.26, 8)
  }
  body.oval(binding, 0, 9.85, -11.17, 1.74, 1.91, 1.13, -0.26)
  body.oval(0x267571, 0, 9.92, -11.52, 1.42, 1.8, 1.07, -0.26)
}
