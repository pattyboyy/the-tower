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

// Hang from the iron lip of the landing, independently of Frida's route.
export function hangingBasket(part, support, scale) {
  const bowl = part(support, 'Hanging basket', 0, 86 / scale, 0)
  const brass = 0xa1834e
  bowl.fabric = [0.39, 0.35, 0.18]
  bowl.stroke(brass, [[0, 1, 0], [-1.5, -1, 0], [0, -3, 0], [1.6, -2, 0], [1, -1, 0]], 0.49)
  for (let j = 0; j < 3; j++) {
    const a = j * 2 * PI / 3 + 0.4
    const end = [14.1 * sin(a), -35, 14.1 * cos(a)]
    bowl.stroke(0x786340, [[0, -3, 0], end], 0.38)
    bowl.oval(brass, ...end, 1, 1, 1, 0, 6)
  }
  bowl.loft(brass, [[-37, 14.36, 14.36], [-36, 14.52, 14.52]], 32)
  bowl.fabric = [0.64, 0, 0.15]
  bowl.loft(0x8b4b34, [
    [-49, 4, 4, 0, 0.4], [-48, 6, 6, 0, 0.54], [-44, 11, 11, 0, 0.67],
    [-39, 13, 13, 0, 0.75], [-38.5, 14.3, 14.3, 0, 0.52], [-34.6, 14.5, 14.5],
    [-34, 13.9, 13.9, 0, 1.36], [-34, 12.8, 12.8], [-35, 12.6, 12.6, 0, 0.45],
  ], 32, (v, a) => { v[3] *= 0.88 + 0.16 * cos(16 * a) })
  bowl.loft(0x332822, [[-35, 12.6, 12.6], [-33, 7, 7]], 16)

  // Fold each blade at its light midrib, turning the tips down to catch
  // the light from the windows on alternating sides of the stem.
  const greens = [0x526939, 0x305038, 0x4a673c, 0x283b22, 0x768447]
  function blade(m, [x, y, z], a, size, fall, seed) {
    m.grid(6, 5, (i, j) => {
      const t = i / 5, side = (j - 2) / 2
      const w = side * size * [0.04, 0.34, 0.4, 0.34, 0.23, 0.01][i]
      const d = size * t
      const h = d * (0.76 - fall - t * 0.78) + 0.29 * Math.abs(w) + 0.16 * sin(12 * t + j + seed) + 0.33 * w * sin(seed)
      return m.vertex(greens[seed % 5], x + sin(a) * d + cos(a) * w, y + h,
        z + cos(a) * d - sin(a) * w, (0.49 + t * 0.67) * (j === 2 ? 1.65 : 1))
    }, false)
  }
  for (let i = 0; i < 22; i++) {
    const a = 2.4 * i, d = i < 13 ? 11 : 4
    const tip = [sin(a) * d, -31 + 2.5 * cos(i * 7) + (i < 13 ? 0 : 4.5), cos(a) * d]
    bowl.stroke(0x627234, [[tip[0] / 2, -35, tip[2] / 2], tip], 0.42)
    blade(bowl, tip, a, 9 + sin(i) * 2, 0.42 * sin(i * 5), i)
  }

  const trails = [[-15, 4, 26], [14, 9, 17], [-5, 15, 13], [9, -12, 18]].map(([x, z, length], i) => {
    const vine = part(bowl, 'Trailing fuchsia', x, -32, z)
    const side = Math.sign(x)
    const stem = t => [side * (5 * t + 1.5 * sin(t * 5)), -length * t, 1.8 * sin(t * 4)]
    vine.stroke(0x617737, [[-x / 2, -2, -z / 2], ...[0, 0.25, 0.5, 0.75, 1].map(stem)], 0.4)
    for (let j = 0; j < 5; j++) {
      const angle = side * (j % 2 ? 1.87 : -1.1) + sin(j + i) * 0.6
      blade(vine, stem(0.06 + j * 0.18), angle, 8.5 - j * 0.89, 0.6, j + i)
    }
    for (const t of [0.4 + 0.09 * sin(i * 4), 1]) {
      const [u, y, w] = stem(t)
      const dx = u + side * (t === 1 ? -2 : 5)
      vine.stroke(0x984533, [[u, y, w], [dx, y - 1, w + 1], [dx, y - 4, w + 2]], 0.3)
      const open = t === 1 || i === 2
      const size = open ? 1 + 0.14 * cos(4 * i) : 0.71
      const bell = (h, r, shade) => [y - 4 - h * size, r * size, r * size, w + 2, shade, dx + side * h * 0.15]
      vine.loft(open ? 0xc44550 : 0xce6253, [bell(4, 1.65, 0.82), bell(2, 1.44, 1.16), bell(0, 0.43, 0.69)], 8)
      if (!open) continue
      vine.loft(i % 2 ? 0xda7364 : 0xb54b5b, [bell(6, 1.8, 1.12), bell(4, 2.13, 0.89), bell(2, 0.86, 0.64)], 8)
      for (let k = 0; k < 4; k++) {
        const a = k * PI / 2 + i
        vine.grid(4, 3, (r, c) => {
          const d = [0.87, 1.64, 2.75, 3.82][r] * size
          const l = (c - 1) * [0.48, 1.29, 0.93, 0.03][r] * size
          return vine.vertex(0xd35048, dx + side * 0.58 + d * sin(a) + l * cos(a),
            y - 4 - size * [1.1, 2.8, 3.7, 3.2][r] + 0.35 * l * l,
            w + 2 + d * cos(a) - l * sin(a), 0.69 + 0.31 * r)
        }, false)
      }
      const tip = [dx + side * size * 1.65, y - 4 - size * 8.8, w + 2]
      vine.stroke(0xefa261, [[dx + side * size, y - 4 - size * 5, w + 2], tip], 0.21)
      vine.oval(0xffc364, ...tip, 0.55, 0.68, 0.55, 0, 5)
    }
    return vine
  })
  return (time, reduced) => {
    const t = reduced ? 0 : time
    bowl.rotation.z = 0.033 * sin(1.47 * t) + 0.011 * sin(2.13 * t)
    trails.forEach((vine, i) => {
      vine.rotation.z = 0.056 * sin(1.47 * t - 0.8 - i * 0.15) + 0.022 * sin(t * 2.73 + i)
    })
  }
}
