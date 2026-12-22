import { makeShadow } from '../porter.js'
import { sin, cos, PI, ease, lerp } from './workshop.js'

// The pot beside the stair, its soil and the shadow on the wet floor
// are already on the print. Only the far plant needs a vessel.
function clay(m) {
  const [pad, shade] = makeShadow(m)
  pad.position.y = 0.24
  pad.scale.set(0.45, 0.49, 1)
  shade.position.set(-10, 0.21, -4)
  shade.rotation.z = 1.26
  shade.scale.set(0.38, 0.79, 1)
  shade.material.opacity = 0.4
  m.loft(0x9b5131, [
    [0, 5.8, 5.8, 0, 0.42], [1, 6.3, 6.3, 0, 0.56], [2, 6.3, 6.3, 0, 0.85],
    [10.7, 8.7, 8.7, 0, 0.83], [11.4, 8.8, 8.8, 0, 0.53], [11.7, 9.9, 9.9],
    [14.7, 10.1, 10.1], [15.2, 9.75, 9.75, 0, 1.46], [15.2, 8.94, 8.94],
    [13.6, 8.9, 8.9, 0, 0.44],
  ], 24, (v,a) => { v[3] *= 1 + 0.076 * sin(17 * a + v[1] * 0.4) })
  m.loft(0x34251e, [[13.6, 8.9, 8.9], [14.1, 6.7, 6.7]], 20)
  m.loft(0xc9915e, [[12.4, 10, 10], [12.95, 10.1, 10.1]], 24)
}

function leaves(m, h) {
  const greens = [0x4c703b, 0x355937, 0x537d44, 0x7b923f, 0x415d30]
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, x = sin(a), z = cos(a)
    const reach = i < 10 ? 7.1 + 1.3 * sin(i * 7) : 3.4
    const y = h + (i < 10 ? 3.1 : 6.1) + 1.6 * sin(4.8 * i)
    const droop = 1.2 + 2.3 * cos(7 * i)
    const blade = (f, k) => {
      const d = reach - 1.3 + f * 5.9
      const w = k * (3.3 + 0.5 * cos(i)) * Math.pow(sin(PI * f), 0.6)
      const ripple = 0.31 * cos(k * 9 + 3 * f)
      return [x * d + z * w, y + f * (3.2 - f * (3.1 + droop)) + k * k * 0.64 + ripple, z * d - x * w]
    }
    m.stroke(0x556a32, [[0, h - 0.42, 0], [x * 2, y - 1, z * 2], blade(0.17, 0)], 0.24)
    m.grid(7, 7, (r, c) => {
      const f = r / 6, k = (c - 3) / 3
      return m.vertex(greens[i % 5], ...blade(f, k), (0.56 + 0.71 * f) * (c === 3 ? 1.33 : 1))
    }, false)
  }
}

function flower(m, x, y, z, h, amber, seed) {
  m.stroke(0x577339, [[0, h - 1, 0], [x * 0.76, h + 5, z * 0.6], [x, y, z]], 0.36)
  const red = amber ? [0xe59231, 0xfdbf4d, 0xffd271] : [0xb93743, 0xe05858, 0xe98274]
  for (let j = 0; j < 5; j++) {
    const a = seed + j * 2.4, r = j ? 1.86 : 0
    const u = x + r * sin(a), v = y + (j ? 0.5 * cos(a) : 1.51), w = z + r * cos(a)
    for (let k = 0; k < 5; k++) {
      const b = a + k * PI * 0.4, dx = sin(b), dz = cos(b)
      const tip = 0.83 + 0.31 * sin(17 * b)
      m.grid(4, 5, (row, col) => {
        const f = row / 3, l = (col - 2) / 2, d = f * 1.63 - l * l * 0.42 * f
        const s = l * sin(2.1 * f) * 0.87
        return m.vertex(red[(k + j) % 3], u + dx * d + dz * s,
          v + tip * f + 0.35 * s * s + 0.4 * d * cos(b - a), w + dz * d - dx * s, 0.35 + 0.89 * f)
      }, false)
    }
    m.oval(0xffcc6a, u, v + 0.38, w, 0.4, 0.29, 0.4, 0, 5)
  }
}

export function geranium(part, stand, far) {
  const [x, h, z] = far ? [24, 14, 25] : [16.4, 10.8, 55.3]
  const pot = part(stand, far ? 'Terracotta' : 'Plant by the stairs', x, 0, z)
  if (far) clay(pot)
  leaves(pot, h)
  const stems = part(pot, 'Flower stems', 0, h, 0)
  for (const [i, [u, y, w]] of [[-5, 12, -1], [1, 15, -4], [5, 10, 3]].entries())
    flower(stems, u, y, w, 0, far, i * 1.34)
  return { soil: [x, h + 3.8, z], stems }
}

// The free surface is a horizontal slice through a tilted cylinder.
// Shorten the slice at the hood so it never pokes through the metal.
export function reservoir(part, can) {
  const [base, shadow] = makeShadow(can)
  base.position.set(0, -9.15, 0)
  base.scale.set(0.53, 0.53, 1)
  shadow.position.set(-4, -9.18, 4)
  shadow.scale.set(0.58, 0.72, 1)
  const water = part(can, 'Water in the can')
  water.fabric = [0.18, 0.21, 0.02]
  water.grid(21, 5, (j, i) => water.vertex(0x73aca9, 0, 0, 0, i === 0 || i === 4 ? 1.53 : 0.83), false)
  water.frustumCulled = false
  let last
  return () => {
    base.visible = shadow.visible = can.parent.isScene
    const tilt = can.rotation.z
    if (tilt === last) return
    last = tilt
    const slope = -Math.tan(tilt), level = 5.6 - 2.38 * ease(Math.abs(tilt), 0.08, 0.94)
    const limit = Math.min(8, (8.35 - level) / Math.max(0.001, Math.abs(slope)))
    const pos = water.geometry.attributes.position
    for (let j = 0; j <= 20; j++) {
      const x = lerp(slope < 0 ? -limit : -8, slope < 0 ? 8 : limit, j / 20)
      const width = Math.sqrt(Math.max(0, 64 - x * x))
      for (let i = 0; i < 5; i++)
        pos.setXYZ(j * 5 + i, x, level + slope * x, width * (i - 2) / 2)
    }
    pos.needsUpdate = true
    water.geometry.computeVertexNormals()
  }
}

export function enamel(can) {
  can.fabric = [0.33, 0.31, 0.18]
  for (const y of [-8.35, -5.14, 3.85]) {
    const r = y < -7 ? 8.85 : 8.82
    can.grid(2, 28, (j, i, a) => can.vertex(y < -7 ? 0x996f44 : 0x74b4a5,
      r * sin(a), y + j * 0.33, r * cos(a)))
  }
  for (let j = 0; j < 19; j++) {
    const a = 2 * PI * j / 19
    can.stroke(0x246461, [[8.65 * sin(a), -4.8, 8.65 * cos(a), 0.15],
      [8.69 * sin(a), -0.4, 8.69 * cos(a)], [8.65 * sin(a), 3, 8.65 * cos(a), 0.15]], 0.21)
  }
  for (const s of [-1, 1]) {
    can.oval(0x244c46, 8.68 * s, 6.7, 0, 0.49, 1.58, 1.43)
    can.oval(0xd8a159, 9.04 * s, 6.7, 0, 0.36, 0.71, 0.71)
  }
  can.stroke(0x865230, [[-5, 13.71, 0, 0.77], [-3.1, 14.57, 0], [0, 15, 0], [3.1, 14.57, 0], [5, 13.71, 0, 0.77]], 1.22)
  can.fabric = null
}
