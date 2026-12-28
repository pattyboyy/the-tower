import { Color } from 'three'

const { sin, cos, PI } = Math
const garnet = 0x941e30
const silk = [0.39, 0, 0.78]
const gold = 0xf4bd62

// The ruched band is on the upper arm, free to turn under the strap
// when Alva lifts her hand into the arch.
export function danceSleeve(arm, side, skin) {
  arm.fabric = null
  arm.loft(skin, [
    [-12.94, 3.08, 3.55], [-10.3, 3.16, 3.64], [-7, 3.28, 3.78], [-4, 3.65, 4.06],
    [-1, 4.12, 4.44], [1, 4, 4.16, 0, 1, -side * 0.33],
    [3.16, 3.18, 3.42, 0, 0.91, -side * 1.06], [4.44, 1.3, 1.7, 0, 0.78, -side * 1.85],
  ], 24)
  // The folds fall away from one gathered point on the outside seam.
  arm.fabric = silk
  const rolls = [
    [-13.1, 3.44, 0.47], [-12.8, 4.28, 1.16], [-11.6, 4.61, 0.87],
    [-10.7, 4.16, 0.38], [-10.2, 4.97, 1.23], [-8.8, 5.32, 0.91],
    [-7.6, 4.72, 0.44], [-7.2, 5.21, 0.94], [-5.8, 5.49, 1.23],
    [-3.9, 4.97, 0.78], [-3.8, 3.63, 0.44],
  ]
  arm.grid(rolls.length, 36, (i, j, a) => {
    const [h, r, tone] = rolls[i]
    const pull = side * sin(a)
    const gather = Math.exp(5.6 * (pull - 1))
    const billow = cos(a) * (0.87 + 0.14 * (h + 8))
    const fold = cos(6 * a + 0.3 * h)
    const height = (h + 8.42) * (1 - 0.41 * gather) - 8.42 + 1.62 * pull
      + 0.59 * cos(a * 2) + billow + 0.24 * fold
    const radius = r * (1 - 0.045 * pull + 0.051 * fold - 0.099 * gather + 0.053 * cos(a))
    return arm.vertex(garnet, radius * sin(a), height, radius * cos(a), tone + 0.25 * fold)
  })
  // Two pleated silk fans meet beneath the pearl.
  for (const direction of [-1, 1]) {
    arm.grid(8, 11, (i, j) => {
      const u = i / 7, v = side * direction * (j / 5 - 1)
      const z = direction * (0.29 + (3.97 - 0.85 * v * v) * u)
      const y = -7.42 + v * (0.58 + 2.45 * u) + direction * 0.93 * u
      const fold = cos(3 * PI * v + 1.61 * u)
      const r = 4.69 + 0.63 * sin(PI * u) - 1.77 * u * u + 0.34 * fold * u
      return arm.vertex(v === -1 ? 0xe04e40 : garnet, side * r, y, z, 0.96 + 0.5 * fold)
    }, false)
  }
  arm.fabric = null
  arm.oval(gold, side * 4.86, -7.42, 0, 0.46, 1.31, 1.03, 0, 9)
  arm.oval(0xffebc1, side * 5.24, -7.42, 0, 0.46, 0.8, 0.65, 0, 9)
}

export function danceBodice(body, skin) {
  // Use the fitted surface itself for skin above the cut. This preserves
  // the moving shoulder seam and keeps the sunburst on the back panel.
  // Include the duplicated vertices on the top cap at the neck.
  const { start, grid, cols } = body.bandSurface
  const colour = new Color(skin)
  const finish = body.material.finishes.get(skin)
  const first = start + 3 * cols * grid.findIndex(([y]) => y >= 19)
  for (let k = first; k < body.vertices.length; k += 3) {
    const x = Math.abs(body.vertices[k])
    const y = body.vertices[k + 1]
    const z = body.vertices[k + 2]
    const cut = z > 0 ? 20.4 + 0.43 * x : 28.3 - 0.24 * x
    if (y < cut) continue
    const ridge = (y - 28.2 - 0.23 * x) / 0.69
    const collarbone = z > 0 ? Math.exp(-(((x - 4) / 3.8) ** 2)) * Math.exp(-ridge * ridge) : 0
    const light = 0.89 - 0.24 * Math.exp(-((x / 5) ** 2)) - 0.16 * Math.exp(cut - y) + 0.17 * collarbone
    colour.toArray(body.pigment, k)
    for (let i = 0; i < 3; i++) {
      body.pigment[k + i] *= light
      body.surfaces[k + i] = finish[i]
    }
  }
  // Trace the back edge on the same pleated mesh. The binding follows
  // the shoulder lift without crossing the embroidered rays below it.
  const binding = []
  for (let j = cols / 4; j <= 3 * cols / 4; j++) {
    const x = 12 * sin(2 * PI * j / cols)
    const y = 28.3 - 0.24 * Math.abs(x)
    const row = grid.findIndex(([h]) => h >= y)
    const k = start + 3 * (row * cols + j)
    const f = (grid[row][0] - y) / (grid[row][0] - grid[row - 1][0])
    const at = (i) => body.vertices[k + i] * (1 - f) + body.vertices[k + i - 3 * cols] * f
    binding.push([at(0), y, at(2)])
  }
  body.fabric = silk
  body.grid(5, binding.length, (i, j) => {
    const [x, y, z] = binding[j]
    const lift = [0.15, 0.52, 0.6, 0.51, 0.15][i]
    return body.vertex(i === 3 ? 0xe49851 : 0x86132a, x * (1 + lift / 12), y - 1.02 + 0.47 * i, z * (1 + lift / 9))
  }, false)
  // A double fan of folded satin sweeps diagonally into the waist.
  const rolls = [0.28, 1.17, 1.32, 0.48, 0.21, 1.06, 1.34, 0.68, 0.22, 0.95, 1.22, 0.45]
  for (const side of [-1, 1]) {
    body.grid(15, rolls.length, (i, j) => {
      const u = i / 14
      const v = j / (rolls.length - 1)
      const x = side * (-7.5 + 17.5 * u + v * (1.2 + u * (1 - u) * 10))
      const y = 10 + 15.6 * u + 4 * sin(PI * u) - v * (7.7 * u + 1.2)
      const z = body.chest(x, y) + 0.16 + rolls[j] * (0.52 + 0.38 * sin(PI * u)) + (side > 0 ? 0.75 : 0)
      return body.vertex(j === 0 ? 0x531628 : garnet, x, y, z, 0.44 + rolls[j] * 0.68)
    }, false)
    const strap = [
      [6.8, 23.6, 9.6], [8.11, 26, 7.42], [8.4, 28.3, 6.3],
      [8.4, 30.42, 4.74], [8.37, 31.47, 2.1], [8.33, 31.89, 0],
      [8.31, 31.51, -2.33], [8.3, 29.87, -5.22], [8.1, 27.6, -6.76], [7.8, 25.4, -7.6],
    ]
    body.stroke(0x731b29, strap.map(([x, y, z]) => [side * x, y, z]), 0.75)
    body.stroke(0xca4841, strap.map(([x, y, z]) => [side * (x - 0.47), y + 0.48, z]), 0.22)
  }
  body.fabric = null
  // A small pearl spray pins the two folds together.
  const z = body.chest(-4.7, 15) + 1.9
  for (let j = 0; j < 6; j++) {
    const a = j * PI / 3
    body.oval(0xffe5b4, -4.7 + 1.42 * sin(a), 15 + 1.42 * cos(a), z, 0.5, 0.57, 0.42, a, 7)
  }
  body.oval(gold, -4.7, 15, z, 1.1, 1.19, 0.61, 0, 9)
  body.oval(0x80152c, -4.7, 15, z + 0.42, 0.73, 0.78, 0.46, 0, 9)
}
