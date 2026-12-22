import { makeShadow } from '../porter.js'
import { cos, ease, lerp, sin } from './workshop.js'

// The edges of a bite are shared by crust, crumb and pear. Adjacent
// sections meet exactly until the next bite leaves a scalloped edge.
function toastSection(m, index) {
  const lo = [-11, -5.5, 0][index],
    hi = [-5.5, 0, 11][index]
  const w = (v) => 10.72 + 0.33 * cos(0.4 * v) + 0.17 * sin(0.82 * v)
  function edge(i, u) {
    const corner = u ** 8
    if (i === 0) return -11 + 2.26 * corner + 0.25 * cos(4 * u)
    if (i === 3) return 11 - 2.47 * corner - 0.22 * cos(5 * u)
    const tooth = 0.43 * cos(14 * u + 0.79 * i) + 0.21 * sin(26 * u)
    return (i === 1 ? -4.97 : 0.5) - 2.8 * u * u + tooth
  }
  function point(x, v) {
    const u = x / w(v)
    const z = lerp(edge(index, u), edge(index + 1, u), (v - lo) / (hi - lo))
    return [x, z]
  }
  function height(x, z) {
    return 1.38 + 0.12 * cos(0.68 * x + 0.41 * z) + 0.055 * sin(1.9 * x - 1.71 * z)
  }
  function bread(u, v) {
    const [x, z] = point(u * w(v), v)
    const rim = Math.min(10.7 * (1 - Math.abs(u)), 11 - Math.abs(v))
    return [x, height(x, z) - 0.37 * (1 - ease(rim, 0, 1.25)), z]
  }
  const n = 21,
    depth = index === 2 ? 11 : 6
  m.grid(
    depth + 1,
    n,
    (j, i) => {
      const u = i / 10 - 1,
        v = lerp(hi, lo, j / depth)
      const [x, y, z] = bread(u, v)
      const rim = Math.min(10.7 * (1 - Math.abs(u)), 11 - Math.abs(v))
      const fleck = 0.51 + 0.28 * sin(14.5 * x + 3.85 * z) + 0.21 * cos(9 * z - 4 * x)
      const color = rim < 0.7 ? 0x632914 : rim < 1.65 ? 0x994314 : fleck < 0.25 ? 0x813c16 : 0xa55e23
      return m.vertex(color, x, y, z, 0.69 + 0.48 * fleck)
    },
    false,
  )
  // Top and bottom have opposite winding. The pale cut faces are
  // covered by the preceding section until he bites through the toast.
  m.grid(
    2,
    n,
    (j, i) => {
      const [x, , z] = bread(i / 10 - 1, j ? hi : lo)
      return m.vertex(0x64321a, x, -1.47, z)
    },
    false,
  )
  function crust(count, at, cut) {
    m.grid(
      4,
      count,
      (j, i) => {
        const [x, y, z] = at(i / (count - 1))
        const tint = cut ? (j === 0 ? 0x844125 : 0xd5964f) : [0x4d2311, 0x703315, 0x924020, 0x643013][j]
        const rough = 0.81 + 0.15 * cos(2.69 * x + 1.83 * z) + 0.13 * sin(4.05 * x - 1.7 * z)
        const f = cut ? 1 : [1, 1.02, 1.025, 1][j]
        return m.vertex(tint, x * f, [-1.47, -0.95, y - 0.48, y][j], z * f, rough)
      },
      false,
    )
  }
  crust(n, (r) => bread(2 * r - 1, hi), index < 2)
  crust(n, (r) => bread(1 - 2 * r, lo), index > 0)
  crust(depth + 1, (r) => bread(-1, lerp(lo, hi, r)), false)
  crust(depth + 1, (r) => bread(1, lerp(hi, lo, r)), false)

  // A thin curved slice of Conference pear with a strip of skin.
  const start = Math.max(lo, -9.47),
    end = Math.min(hi, 8.88)
  const shape = (v) => {
    const crown = Math.sqrt(Math.max(0, 1 - ((v + 5.3) / 4.2) ** 2))
    const cheek = Math.sqrt(Math.max(0, 1 - ((v - 2.87) / 6.05) ** 2))
    return 0.09 + Math.max(3.16 * crown, 6.06 * cheek)
  }
  const sections = index === 2 ? 11 : 7
  m.grid(
    sections + 1,
    15,
    (j, i) => {
      const v = lerp(end, start, j / sections),
        u = i / 7 - 1
      const x = u * shape(v) + 0.28 * sin(0.6 * v) - 0.04 * v
      const [, z] = point(x, v)
      const rim = Math.min(1 - Math.abs(u), v + 9.47, 8.88 - v)
      const roll = ease(rim, 0, 0.23)
      const y = height(x, z) + 0.08 + 0.61 * roll + 0.12 * cos(1.5 * x)
      const color = rim < 0.06 ? 0xa05319 : rim < 0.24 ? 0xe7b258 : 0xfff2ca
      return m.vertex(color, x, y, z, 0.93 + 0.07 * cos(3.1 * x + z))
    },
    false,
  )
  if (index === 2) {
    for (const s of [-1, 1]) {
      m.oval(0x9c6135, s * 1.18, 2.2, 3.12, 0.85, 0.13, 1.53, s * 0.18, 8)
      m.oval(0x40271b, s * 1.19, 2.35, 3.18, 0.49, 0.19, 1.01, s * 0.18, 8)
    }
  }
}
export function pearToast(part, root) {
  const toast = part(root, 'Pear on toast')
  const rows = [0, 1, 2].map((i) => {
    const row = part(toast, 'Toast, row ' + (i + 1))
    toastSection(row, i)
    return row
  })
  const stalk = part(toast, 'The stalk')
  stalk.stroke(
    0x52321a,
    [
      [0.42, 1.94, -8.42],
      [0.1, 2.19, -9.82],
      [-0.93, 2.73, -11.15],
      [-1.24, 2.92, -11.96],
    ],
    0.38,
  )
  return { toast, rows, stalk }
}

export function secondMug(part, table) {
  const mug = part(table, 'Mug')

  // The lip is a ring. Closing it with a flat cap hides the coffee.
  const wall = [
    [0, 3.37, 0x443628],
    [0.3, 3.75, 0x2d221b],
    [0.78, 3.89, 0x635140],
    [1.1, 3.94, 0x766444],
    [1.36, 3.92, 0x604d34],
    [8.8, 4.02, 0x584731],
    [9.28, 4.05, 0x96733c],
    [9.64, 4.04, 0x4f3d27],
    [10.2, 4.15, 0xc7a262],
    [10.49, 4.05, 0xffdf96],
    [10.4, 3.65, 0xd3b67c],
    [10.15, 3.5, 0x796046],
    [8.3, 3.42, 0x361a11],
  ]
  mug.grid(wall.length, 24, (i, j, a) => {
    const [h, r, c] = wall[i]
    const k = 0.81 + 0.16 * cos(a + 1.8) + 0.31 * Math.exp(-((sin(a + 0.32) * 6) ** 2))
    return mug.vertex(c, r * sin(a), h, r * cos(a), k)
  })
  mug.oval(0x2e1209, 0, 9.18, 0, 3.57, 0.18, 3.57)
  mug.oval(0xe6aa65, 1.5, 9.37, 0.82, 0.86, 0.04, 0.27, 0, 8)
  mug.oval(0xfce2ad, 2.32, 9.37, 0.11, 0.24, 0.06, 0.17, 0, 8)
  mug.rotation.y = 3.57

  mug.stroke(
    0x4d4534,
    [
      [3.9, 8.2, 0],
      [6.2, 7.6, 0],
      [6.6, 5.2, 0],
      [5.8, 3, 0],
      [3.8, 2.4, 0],
    ],
    0.62,
  )
  // Keep the two shadows on the table, under the foot of the cup.
  // The lamp casts the longer one towards the edge of the plate.
  const [pad, cast] = makeShadow(table)
  pad.scale.set(0.2, 0.23, 1)
  cast.rotation.z = 0.68
  cast.scale.set(0.205, 0.46, 1)
  for (const piece of [pad, cast]) piece.renderOrder = 0.2
  return (poured) => {
    mug.visible = pad.visible = cast.visible = poured !== null
    if (poured === null) return
    const held = 1 - ease(poured, 0, 0.42)
    const fall = 1 - ease(poured, 0, 0.33)
    mug.position.set(-3.2 * held, 5.1 * fall, 4.1 * held)
    mug.rotation.y = 3.57 + 0.22 * held
    pad.position.set(mug.position.x, 0.03, mug.position.z)
    cast.position.set(mug.position.x + 4.85, 0.02, mug.position.z + 5.66)
    pad.material.opacity = 0.85 - 0.67 * fall
    cast.material.opacity = 0.67 - 0.38 * fall
  }
}
