import { beachShadow } from '../shore.js'
import { handMotion } from './performance.js'
import { details } from './wardrobe.js'
import { sleeve, slacks, oxford, fingers, hemMotion, shoulderMotion, neckMotion } from './tailoring.js'
import * as T from 'three'
import { Tailored as Section, costume } from './atelier.js'
import { portrait, eyeMotion } from './portrait.js'
import { world, ground, depth, clamp } from '../navigation.js'
import { makeShadow } from '../porter.js'
import { hushed } from '../cues.js'

export const { sin, cos, PI } = Math
export const { lerp } = T.MathUtils
export const ease = (t, a, b) => T.MathUtils.smoothstep(t, a, b)
export const windowed = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d))
export const sides = [-1, 1]
export const gold = 0xf4bd62,
  ink = 0x211b26,
  ivory = 0xffedcf
// Local grip points travel with the prop even when it rocks or turns.
// Keep them in the root frame used by the arm solver.
export function grip(part, x = 0, y = 0, z = 0) {
  return new T.Vector3(x, y, z)
    .multiply(part.scale)
    .applyQuaternion(part.quaternion)
    .add(part.position)
    .toArray()
}
// Cubic Hermite segment with endpoint velocities in model units per second.
export function curve(time, duration, a, b, startSpeed = 0, endSpeed = 0) {
  const k = clamp(time / duration, 0, 1)
  return lerp(a, b, ease(k, 0, 1)) + duration * k * (1 - k) * ((1 - k) * startSpeed - k * endSpeed)
}
// A loop that has come to its end finishes the turn it is on. `at` is where
// in the period it can be left. Gives the seconds since then, or null while it
// is still going round, and says so to whatever sounds with it. In a room where
// it was already over, or with motion reduced, it has been over for some time.
export function curtain(room, period, at) {
  let last = null,
    since = null
  return (t, over, reduced) => {
    if (!over) since = null
    else if (since === null) {
      if (last === null || reduced) since = t - 60
      else if (Math.floor((t - at) / period) > Math.floor((last - at) / period)) since = t
    }
    last = t
    if (since === null) hushed.delete(room)
    else hushed.add(room)
    return since === null ? null : t - since
  }
}
// Goes to 1 or back to 0 in so many seconds, and is there already when the
// room is entered or motion is reduced.
export function settle(seconds) {
  let level = null
  return (on, dt, jump) => {
    const to = on ? 1 : 0
    level = level === null || jump ? to : level + Math.max(-dt / seconds, Math.min(dt / seconds, to - level))
    return level
  }
}

// Something that is done once, when it happens. Gives the seconds since, or null
// before it. In a room where it had already happened when he came in, or with
// motion reduced, it was done long ago. `ready` holds it back until the hands
// are free.
export function once() {
  let start = null,
    fresh = true
  return (time, happened, reduced, ready = true) => {
    if (!happened) start = null
    else if (fresh || reduced) start = time - 600
    else if (start === null && ready) start = time
    fresh = false
    return start === null ? null : time - start
  }
}
export function blend(a, b, u) {
  return a.map((x, i) => lerp(x, b[i], u))
}
export function keys(t, frames) {
  for (let i = 1; i < frames.length; i++) {
    const [start, ...a] = frames[i - 1],
      [end, ...b] = frames[i]
    if (t <= end) {
      // Shape-preserving cubic. Preserve holds and changes of direction
      // but carry velocity through consecutive poses of the same swing.
      const span = end - start,
        u = clamp((t - start) / span, 0, 1)
      const slope = (a, b) => (a * b > 0 ? (2 * a * b) / (a + b) : 0)
      const prev = frames[i - 2],
        next = frames[i + 1]
      return a.map((v, j) => {
        const speed = (b[j] - v) / span
        const enter = prev ? slope((v - prev[j + 1]) / (start - prev[0]), speed) : 0
        const leave = next ? slope(speed, (next[j + 1] - b[j]) / (next[0] - end)) : 0
        return lerp(v, b[j], u * u * (3 - 2 * u)) + span * u * (1 - u) * ((1 - u) * enter - u * leave)
      })
    }
  }
  return frames.at(-1).slice(1)
}
export function box(part, c, x, y, z, w, h, d) {
  part.loft(
    c,
    [
      [y - h / 2, w / 2, d / 2, z, 0.81, x],
      [y + h / 2, w / 2, d / 2, z, 1, x],
    ],
    4,
    (v, a) => {
      v[0] = x + ((sin(a + 0.785) > 0 ? 1 : -1) * w) / 2
      v[2] = z + ((cos(a + 0.785) > 0 ? 1 : -1) * d) / 2
    },
  )
}
export function hoop(m, c, x, y, z, r, w, ry = r) {
  m.stroke(
    c,
    Array.from({ length: 17 }, (_, i) => [x + r * cos((i * PI) / 8), y + ry * sin((i * PI) / 8), z]),
    w,
  )
}
// The post sits in the lobe. Only the hook and the drop swing.
export function earring(head, x, y, z, makeDrop) {
  const pin = Math.sign(x) * head.userData.lobe
  head.oval(gold, pin, 2.98, 0.62, 0.47, 0.48, 0.43)
  const start = head.vertices.length / 3
  head.stroke(
    gold,
    [
      [pin, 2.98, 0.62],
      [x, (2.98 + y) / 2, z],
      [x, y, z],
    ],
    0.17,
  )
  makeDrop()
  ;(head.userData.drops ??= []).push([start, head.vertices.length / 3])
}
export function stripe(m, c, y, w, d, h = 0.6, z = 0) {
  if (m.bandSurface && y > m.bandSurface.grid[0][0] && y + h < Math.min(30, m.bandSurface.grid.at(-1)[0])) {
    const { start, cols, grid } = m.bandSurface
    const n = Math.ceil(h / 0.47)
    const rows = Array.from({ length: n + 1 }, (_, i) => {
      const height = y + (h * i) / n
      const r = grid.findIndex((row) => row[0] >= height)
      return [r, (height - grid[r - 1][0]) / (grid[r][0] - grid[r - 1][0])]
    })
    m.grid(n + 3, cols, (i, j, a) => {
      const [r, f] = rows[clamp(i - 1, 0, n)]
      const k = start + 3 * (cols * r + j)
      const at = (axis) => lerp(m.vertices[k + axis - 3 * cols], m.vertices[k + axis], f)
      const seam = i === 0 || i === n + 2
      const lift = seam ? -0.06 : 0.15
      return m.vertex(c, at(0) + lift * sin(a), at(1), at(2) + lift * cos(a), seam ? 0.66 : 1)
    })
    return
  }
  m.loft(c, [
    [y, w, d, z],
    [y + h, w, d, z],
  ])
}
export function fold(v, a, r) {
  v[3] *= 0.95 + 0.09 * cos(6 * a + 0.47 * r) + 0.052 * sin(11 * a + 0.31 * r)
  v[1] += 0.36 * sin(3 * a + r * 0.68)
}
export function lapels(m, c, shirt, w = 12) {
  const edge = new T.Color(c).lerp(new T.Color(ivory), 0.18)
  const bib = [
    [33.4, 4.54],
    [31, 5.24],
    [29, 4.94],
    [26, 4.04],
    [23, 3.25],
    [20, 2.5],
    [16, 1.34],
    [13, 0.2],
  ]
  m.panel(
    shirt,
    bib.map(([y, r]) => [-1, -0.5, 0, 0.5, 1].map((u) => [u * r, y, m.chest(u * r, y) + 0.24])),
  )
  for (const s of sides) {
    const outline = [
      [33.84, 3.48, 5.11],
      [31, 4.9, 7.8],
      [29, 4.58, w - 2.26],
      [27.8, 4.1, 7.23],
      [27.41, 3.96, 7.16],
      [26.87, 3.82, 9.82],
      [24, 3, 7.79],
      [21, 2.17, 5.71],
      [16, 1, 2.83],
      [12, 0, 0.27],
    ]
    const row = (y, a, b, u) => {
      const x = s * lerp(a, b, u)
      return [x, y, m.chest(x, y) + 0.41 + 0.47 * (1 - u) + 0.19 * sin(PI * u), 1.02 - 0.27 * u]
    }
    m.panel(
      c,
      outline.map((r) => [0, 0.22, 0.56, 0.83, 1].map((u) => row(...r, u))),
    )
    m.stroke(
      edge,
      outline.map((r) => row(...r, 0.06)),
      0.126,
    )
    m.panel(
      shirt,
      [
        [33.89, 1.44, 4.37],
        [31.55, 0.41, 5.04],
        [29.83, 2.56, 4.52],
        [28.44, 3.99, 4.24],
      ].map((r) =>
        [0, 0.5, 1].map((u) => {
          const [x, y, z] = row(...r, u)
          return [x, y, z + 0.32]
        }),
      ),
    )
  }
}
export function spectacles(head, c = gold, r = 2.58) {
  for (const s of sides) {
    hoop(head, c, 3.05 * s, 6.45, 7.98, r, 0.24, r * 0.84)
    head.stroke(
      c,
      [
        [s * 5.6, 6.9, 7.9],
        [s * 6.9, 7, 4],
        [s * 7, 6.4, -0.4],
      ],
      0.19,
    )
    head.stroke(
      ivory,
      [
        [s * 3 - 1.8, 7, 8, 0.1],
        [s * 3 - 0.7, 7.94, 8, 0.88],
        [s * 3 + 0.2, 8, 8, 0.1],
      ],
      0.18,
    )
  }
  head.stroke(
    c,
    [
      [-0.72, 6.7, 8],
      [0, 7.1, 8.5],
      [0.72, 6.7, 8],
    ],
    0.25,
  )
}
export function cap(head, c, band, brim = 9) {
  head.loft(
    c,
    [
      [9.45, 7.36, 7.95],
      [10.92, 7.99, 8.38],
      [12.16, 8.06, 8.65],
      [13.45, 7.62, 8.17],
      [14.92, 6.23, 7],
      [16.1, 4.34, 4.74],
      [16.74, 2.06, 2.19],
      [16.88, 0.73, 0.81],
    ],
    32,
  )
  capVisor(head, band, brim)
  head.oval(band, 0, 16.85, 0, 0.92, 0.46, 0.87)
  for (let j = 0; j < 6; j++) {
    const a = (PI * j) / 3
    head.stroke(
      c,
      [
        [7.94 * sin(a), 10.6, 8.62 * cos(a)],
        [7.6 * sin(a), 13.5, 8.22 * cos(a)],
        [5.47 * sin(a), 15.56, 5.94 * cos(a)],
        [0, 16.8, 0],
      ],
      0.13,
    )
  }
}

export function capVisor(head, band, brim, seam = 10.52) {
  stripe(head, band, 9.3, 7.86, 8.48, 1.34)
  const piping = new T.Color(band).lerp(new T.Color(ivory), 0.14)
  stripe(head, piping, seam, 7.96, 8.53, 0.21)
  const edge = (a, f) => {
    const x = sin(a),
      z = cos(a)
    return [x * (7.14 + 0.87 * f), 9.88 - 0.92 * x * x + 0.26 * f, 3.22 + z * (4.52 + brim * 0.52 * f)]
  }
  const arc = Array.from({ length: 23 }, (_, i) => PI * (i / 22 - 0.5))
  head.panel(
    band,
    [0, 0.5, 1].map((f) => arc.map((a) => edge(a, f))),
  )
  head.stroke(
    band,
    arc.filter((_, i) => i % 2 === 0).map((a) => edge(a, 1)),
    0.23,
  )
  head.stroke(
    piping,
    arc.filter((_, i) => i % 2 === 0).map((a) => edge(a, 0.85)),
    0.073,
  )
}

export function curls(m, c, count = 14, r = 6.4, y = 10, size = 2.5) {
  const fitted = ['Benji', 'Sylvie', 'Arden'].includes(m.userData.profile)
  const wrapped = m.userData.profile === 'Pearl'
  if (fitted) {
    size *= 0.71
    r *= 0.91
  }
  const glint = new T.Color(c).lerp(new T.Color(0xf5c58e), 0.087)
  if (r > 5) {
    m.oval(c, 0, 9.61, -0.67, 7.18, 6.42, 7.74, 0, 24)
    if (!fitted && !wrapped) {
      for (let j = 0; j < 11; j++) {
        const a = (j * PI * 2) / 11
        m.stroke(
          c,
          [
            [1.3 * sin(a), 15.56, 1.54 * cos(a), 0.23],
            [4.33 * sin(a + 0.43), 15.38 + 0.39 * sin(j * 9), 4.51 * cos(a + 0.43)],
            [6.38 * sin(a + 0.73), 12.55, 6.89 * cos(a + 0.73), 0.56],
          ],
          1.73,
          [0, 1, 0.1],
          0.61,
        )
      }
    }
  }
  for (let j = 0; j < count; j++) {
    const a = (2 * PI * j) / count,
      x = sin(a),
      z = cos(a)
    const radius = size * (0.84 + 0.17 * cos(7.6 * j) + 0.09 * sin(j * 4.6))
    const height =
      Math.max(y + 0.83 * sin(3 * a) + cos(2 * a) + 1.7 * Math.max(0, z), 7.34 + 4.51 * z) -
      (fitted ? 1.82 : 0)
    const u = x * r,
      v = z * r
    m.oval(c, u, height, v, radius * 1.12, radius * 1.36, radius, 0.69 * sin(j), 14)
    const path = Array.from({ length: 10 }, (_, i) => {
      const t = i / 9,
        b = t * PI * (1.52 + 0.29 * sin(j * 19)) + j * 1.49,
        offset = radius * (1.18 - t),
        d = radius * (0.41 + 0.67 * Math.sqrt(t))
      return [
        u + z * cos(b) * offset + x * d,
        height + sin(b) * offset * 1.23,
        v - x * cos(b) * offset + z * d,
        0.08 + sin(t * PI),
      ]
    })
    m.stroke(c, path, 0.34 * radius, [x, 0, z], 0.68, 8)
    // The kerchief wraps over these curls. Keep the silhouette and
    // spiral of each lock without the minute strands beneath the wrap.
    if (wrapped) continue
    // Fine winding strands trail the curl. Alternate the parting so
    // neighboring curls have different edges and spring.
    for (const sign of [-1, 1]) {
      const thread = new T.Color(c).multiplyScalar(sign < 0 ? 0.54 : 1.41)
      m.stroke(
        thread,
        path.map(([p, h, q, w], i) => {
          const bend = i * 0.57 + j * 1.49
          const offset = sign * radius * w * 0.18
          return [
            p + offset * z * cos(bend) + x * radius * w * 0.226,
            h + offset * sin(bend),
            q - offset * x * cos(bend) + z * radius * w * 0.226,
            w,
          ]
        }),
        0.056,
        undefined,
        1,
        4,
      )
    }
    m.stroke(
      glint,
      path.map(([u, h, v, w]) => [
        u + x * 0.286 * radius * w,
        h + 0.095 * radius * w,
        v + z * 0.286 * radius * w,
        w,
      ]),
      0.047 * radius,
    )
  }
}
export function hairline(m, c, length, part = 1, temple = 1) {
  const start = m.vertices.length
  // Sweep from a side part across the forehead and tuck behind the ears.
  const up = ['Lune', 'Alba', 'Oona', 'Sora', 'Petra', 'Kat', 'Edith', 'Torsten'].includes(m.userData.profile)
  if (up) length = 0.9
  const cropped = ['Basil', 'Len', 'Raoul', 'Lucian', 'Marcel', 'Frank', 'Ines', 'Nini'].includes(m.userData.profile)
  const hat = ['Ines', 'Nini', 'Marcel', 'Nadia'].includes(m.userData.profile)
  if (cropped) length *= 0.51
  // A barbered cut: the hem sits higher, hugs the skull and leaves the
  // short hair of the nape showing below it, instead of ending in a bob.
  const trim = cropped && !hat
  const shine = new T.Color(c).lerp(new T.Color(0xefbd85), 0.076)
  const name = m.userData.profile
  const wave =
    {
      Lucian: 0.02,
      Raoul: -0.07,
      Marcel: 0.03,
      Nadia: -0.16,
      Petra: 0.15,
      Sora: -0.1,
      Len: -0.11,
      Kit: 0.08,
    }[name] ?? 0
  const washed = name === 'Basil'
  // The bowler's skull is broader than most and showed through at the temples.
  const girth = { Len: 1.06, Torsten: 1.07 }[name] ?? temple
  const shell = (a, t) => {
    const d = cos(a),
      side = sin(a),
      back = (1 - d) * 0.5
    const end =
      10.38 + (washed ? 1.64 * back * back : 0) -
      (up ? 2.78 : cropped ? 2.3 : 4.24) * side * side -
      (up ? 6.39 : trim ? 5.5 : 6.95) * back -
      length * back * back +
      0.86 * part * side +
      wave * 8 * side +
      0.51 * sin(5 * a) +
      (name === 'Raoul' ? 1.62 : name === 'Lucian' ? 1.92 : 0) * Math.max(0, d)
    const sweep = part * (0.43 + wave) * (1 - t) * (1 - t) * Math.max(0, d)
    const theta = t * (1.17 + 1.13 * (1 - d) + 0.61 * side * side)
    const r =
      (washed ? 1 - 0.103 * back * t ** 3 : 1) *
      (hat ? 0.936 : 1) *
      sin(Math.min(1.64, theta)) *
      (1 + 0.016 * cos(18 * a + 3 * t) + 0.02 * sin(9 * a + t))
    const y = 15.56 + (end - 15.56) * (1 - cos((t * PI) / 2))
    const taper = 1 - (trim ? 0.22 : 0.167) * back * ease(t, trim ? 0.55 : 0.81, 1)
    const roll = 0.38 * part * back * t * (up ? 1 : 0.29)
    // Bengt has combed his hair for breakfast. Roll the short back
    // towards the ears and carry the part across the crown.
    if (washed) {
      const curl = 0.24 * sin(PI * t) * back
      const b = a + sweep + roll - curl + 0.08 * sin(2 * a + 1.7 * t) * t
      const lift = 0.46 * sin(PI * t) * cos(3 * a + 2.7 * t)
      return [
        7.54 * girth * r * taper * sin(b) + 1.69 * part * (1 - t),
        y + lift,
        8.26 * r * taper * cos(b) - 0.24 - 0.77 * back * t * t - 2.3 * (1 - t) ** 2,
      ]
    }
    return [
      7.47 * girth * r * taper * sin(a + sweep + roll) + 1.69 * part * (1 - t),
      y,
      // The whorl sits behind the top of the head, so from above the
      // strands run forward from the crown rather than out of a button.
      8.24 * r * taper * cos(a + sweep + roll) - 0.24 - (trim ? 0.85 : 1.32) * back * t * t - 2.3 * (1 - t) ** 2,
    ]
  }
  m.grid(
    18,
    84,
    (j, i, a) => {
      const t = 1 - j / 17
      const v = shell(a, t)
      return m.vertex(c, ...v, 0.91 + 0.08 * cos(18 * a + 3 * t) - 0.29 * t * t)
    },
    true,
    true,
  )
  // Narrow locks of uneven width and length. Every third one reaches the
  // whorl and the rest start a little way out, so they do not pile up into
  // ribs. A quarter turn at the crown gives the whorl its direction.
  const locks = 41
  for (let j = 0; j < locks; j++) {
    const a = (j * PI * 2) / locks + 0.05 * sin(j * 4.3)
    const from = j % 3 ? 0.17 + 0.07 * cos(j * 3.1) : 0.05
    if (washed && cos(a) < 0.45) {
      const glint = new T.Color(0x754529)
      const shade = new T.Color(c).multiplyScalar(0.93 + 0.28 * sin(j * 2.6))
      const lock = [from, .35, .53, .68, .78, .89, 1].map((t, i) => {
        const b = a + .13 * (1 - t) - (.39 + .115 * sin(j * 1.34)) * sin(PI * t)
        const [x, y, z] = shell(b, t)
        const w = [.05, .58, .93, 1, .78, .44, .04][i]
        return [x + .09 * w * sin(b), y + .16 * w - (i === 6 ? 1.18 + .89 * cos(5 * j) : 0), z + .14 * w * cos(b), w]
      })
      m.stroke(shade, lock, .87 + .23 * sin(3.7 * j), [sin(a), 0, cos(a)], .46, 7)
      if (sin(j * 1.58) > -.6) m.stroke(glint, lock.map(([x, y, z, w]) =>
        [x + .36 * w * sin(a), y + .12, z + .41 * w * cos(a), w]), .1 + .052 * cos(3.4 * j), undefined, 1, 4)
      continue
    }
    const path = [from, 0.36, 0.62, 0.84, 1].map((t, i) => {
      const [x, y, z] = shell(a + part * (0.21 * (1 - t) + 0.7 * (1 - t) ** 3), t)
      return [x, y + (i === 4 ? -0.61 * cos(j * 17) : 0.14), z, [0.13, 0.78, 1, 0.86, 0.05][i]]
    })
    // The crown of Nadia's pillbox covers the whorl. Keep the anchor
    // below the lining and all the loose tips along the hairline.
    if (name === 'Nadia') path.shift()
    m.stroke(c, path, 0.62 + 0.17 * cos(j * 6.7), [0, 1, 0.22], 0.4)
    if (j % 3 === 1) {
      const fine = new T.Color(c).multiplyScalar(1.42)
      const strand = path.map(([x, y, z, w], i) => {
        const tip = i === path.length - 1
        const offset = 0.33 * w + 0.24 * (tip ? 1 : 0)
        return [x + offset * sin(a), y + 0.12 * w - (tip ? 0.64 : 0), z + offset * cos(a), w]
      })
      m.stroke(fine, strand, 0.076, undefined, 1, 5)
    }
    if (j % 2 === 0)
      m.stroke(
        shine,
        path.map(([x, y, z, t]) => [x + 0.3 * t * sin(a), y + 0.15 * t, z + 0.3 * t * cos(a), t]),
        0.098,
      )
  }
  if (hat) {
    // Follow the hat lining above the brim, including the offset of the
    // part. Scaling the radius alone leaves strands poking out on one side.
    for (let k = start; k < m.vertices.length; k += 3) {
      const y = m.vertices[k + 1]
      const tuck = ease(y, 7.2, 10.1),
        crown = ease(y, 10.5, 16)
      const ratio = Math.hypot(m.vertices[k] / 7.08, m.vertices[k + 2] / 7.63)
      const scale = lerp(1, Math.min(1, (1 - 0.58 * crown) / Math.max(0.001, ratio)), tuck)
      m.vertices[k] *= scale
      m.vertices[k + 2] *= scale
    }
    return
  }
  // His side part is dressed while wet. The broad wave sweeps off the
  // forehead and doubles back at his right temple.
  if (name === 'Lucian') {
    for (let j = 0; j < 6; j++) {
      const u = j / 5
      const lock = [
        [4.25, 12.54 + 1.7 * u, 5.15 - 2 * u, 0.14],
        [2.35, 12.82 + 2.63 * u + 0.36 * sin(PI * u), 6.32 - 3.63 * u],
        [-0.72, 13.44 + 2.36 * u + 0.45 * sin(PI * u), 6.89 - 3.33 * u],
        [-3.45 - u, 12.01 + 2.98 * u, 6.83 - 3.62 * u],
        [-4.82 - u, 10.27 + 2.67 * u, 6.42 - 2.93 * u],
        [-6.36 - u, 10.61 + 1.32 * u, 4.87 - 2.74 * u, 0.89],
        [-7.16, 11.11, 2.83 - 2.33 * u, 0.14],
      ]
      m.stroke(c, lock, 1.25, [0, 0.73, 0.72], 0.84, 10)
      if (j % 2 === 0) {
        m.stroke(shine, lock.map(([x, y, z, w = 1]) =>
          [x - 0.24 * w, y + 0.88 * w, z + 0.64 * w, w]), 0.087)
      }
    }
    for (const s of sides) {
      for (let i = 0; i < 4; i++) {
        const u = i / 3
        const roll = [
          [s * 5.04, 12.52 + u, 5.13 - 1.4 * u, 0.12],
          [s * 6.66, 10.1 + u, 3.69 - u],
          [s * 7.58, 8.94 + 1.46 * u, 1.08 - u],
          [s * 7.96, 9.5 + 1.58 * u, -1.02 - u],
          [s * 7.15, 8.78 + 1.85 * u, -3.42 - u],
          [s * 5.22, 6.21 + 2.7 * u, -5.3 - u, 0.17],
        ]
        m.stroke(c, roll, 0.94, [s, 0.2, 0], 0.78, 9)
        m.stroke(shine, roll.map(([x, y, z, w = 1]) => [x + s * w * 0.71, y + 0.29, z, w]), 0.085)
      }
    }
    return
  }
  if (name === 'Raoul') {
    // Sweep the hair from the high part over the brow and tuck the ends behind the temple.
    for (let j = 0; j < 8; j++) {
      const u = j / 7
      const rise = sin(u * PI)
      const wave = cos(2.82 * j)
      const curl = [
        [4.78 - 1.93 * u, 11.64 + 3.42 * u, 5.46 - 5.74 * u, 0.14],
        [3.48 - 0.78 * u, 12.28 + 2.64 * u, 6.12 - 5.44 * u, 0.86],
        [0.76 - 1.26 * u, 12.99 + 2.32 * u + 0.43 * rise, 6.97 + 0.15 * wave - 5.76 * u + 0.47 * rise],
        [-2.13 - 1.12 * u, 12.66 + 2.76 * u + 0.68 * rise + 0.17 * wave, 7.07 + 0.16 * wave - 5.45 * u + 0.23 * rise],
        [-4.53 - 0.58 * u, 11.27 + 3.19 * u + 0.26 * wave, 6.15 - 5.04 * u],
        [-6.08 - 0.34 * u, 9.69 + 2.93 * u + 0.29 * wave, 4.66 - 4.6 * u, 0.93],
        [-7.22, 8.83 + 2.49 * u, 2.12 - 4.44 * u, 0.57],
        [-6.8, 8.04 + 1.18 * u, -1.59 - 3.69 * u, 0.05],
      ]
      const ridge = 0.82 + 0.15 * wave
      m.stroke(j % 3 ? c : 0x211a1c, curl, ridge, [0, 0.68, 0.73], 0.98, 8)
      if (j === 2 || j === 3 || j === 6) m.stroke(shine, curl.map(([x, y, z, w = 1]) =>
        [x - 0.19 * w, y + 0.67 * ridge * w, z + 0.69 * ridge * w, w]), 0.078, undefined, 1, 5)
    }
    for (const s of sides) {
      // A little silver shows in the short hair above the ears.
      for (let j = 0; j < 6; j++) {
        const u = j / 5
        const lock = [
          [s * 5.05, 10.87 + 1.79 * u, 4.99 - 0.53 * u, 0.17],
          [s * 6.64, 8.52 + 2.66 * u, 3.67 - 0.44 * u],
          [s * 7.37, 7.57 + 2.82 * u + 0.14 * cos(j * 2.53), 1.63 - 0.82 * u],
          [s * 7.51, 7.58 + 3.17 * u, -1.21 - 0.71 * u],
          [s * 6.66, 7.19 + 2.51 * u, -3.65 - 0.38 * u, 0.86],
          [s * 4.32, 4.22 + 2.48 * u, -6.61, 0.08],
        ]
        m.stroke(j < 2 ? 0x4b413c : c, lock, 0.87, [s, 0, 0.19], 0.78, 6)
        m.stroke([0x887766, 0xb8a28b, 0x6d6154, shine, c, shine][j], lock.map(([x, y, z, w = 1]) =>
          [x + s * 0.69 * w, y + 0.11 * sin(j + z), z + 0.22 * w, w * (0.7 + 0.3 * sin(j + z))]), j < 3 ? 0.13 : 0.069, undefined, 1, 4)
      }
    }
    return
  }
  if (name === 'Marcel') {
    for (let i = 0; i < 8; i++) {
      const u = i / 7
      const row = [
        [6.4, 9 + u, 2.4, 0.11],
        [4.28, 10.51 + 3 * u, 5.58],
        [1.32, 10.17 + 4.5 * u, 7.25 + 0.89 * sin(u * PI)],
        [-2.61, 10.53 + u * 4.5 + 0.53, 7.32 - u * 1.15],
        [-5.96, 9.72 + 2.39 * u, 4.5, 0.75],
        [-6.81, 6.41 + 1.55 * u, 2.4, 0.06],
      ]
      for (const p of row) p[1] -= 0.98 * u
      m.stroke(c, row, 1.05, [0, 0, 1], 0.69, 9)
      if (i % 2)
        m.stroke(
          shine,
          row.map(([x, y, z, w = 1]) => [x, y + 0.28 * w, z + 0.62 * w, w]),
          0.092,
        )
    }
    return
  }
  // The Collector wears a square cut. Oona has her own swept wave.
  if (name === 'Torsten' || name === 'Oona') return
  for (let i = 0; i < 3; i++) {
    const path = [
      [part * 3.91, 12.9 + i * 0.52, 5.09, 0.23],
      [part * 1.62, 11.11 + i * 1.11, 7.56],
      [part * -2.59, (cropped ? 11.05 : 10.39) + i * 0.87, 7.34],
      [part * -5.42, 10 + i * 0.34, 5.26, 0.84],
      [part * -6.84, (cropped ? 9 : 7.42) - i * 0.32, 2.86, 0.04],
    ]
    m.stroke(c, path, 1.29, [0, 0, 1], 0.61, 10)
    m.stroke(
      shine,
      path.map(([x, y, z, w = 1]) => [x, y + 0.31 * w, z + 0.74 * w, w]),
      0.069,
    )
  }
}
const axis = new T.Vector3(0, -1, 0)
const vec = (...p) => new T.Vector3(...p)
function link(m, a, b, length) {
  const delta = b.clone().sub(a)
  m.position.copy(a)
  m.scale.y = delta.length() / length
  m.quaternion.setFromUnitVectors(axis, delta.normalize())
}
// The elbow or knee lies on a circle about the line from the socket to
// the contact point. The pole picks the bend without moving the contact.
function reach(a, b, pole, l1, l2, upper, lower) {
  const ray = b.clone().sub(a),
    d = Math.max(0.001, ray.length())
  ray.normalize()
  const k = clamp((d * d + l1 * l1 - l2 * l2) / (2 * d), 0, d)
  const joint = a.clone().addScaledVector(ray, k)
  pole.addScaledVector(ray, -pole.dot(ray)).normalize()
  joint.addScaledVector(pole, Math.sqrt(Math.max(0.04, l1 * l1 - k * k)))
  link(upper, a, joint, l1)
  link(lower, joint, b, l2)
}
export function reachArm(socket, wrist, pole, upper, lower) {
  reach(socket, wrist, pole, 19.7, 20.8, upper, lower)
}
// One greeting per encounter. Let passers-by draw the eyes first, then
// the chin. A visitor who stays gets a second, more deliberate response.
function noticePlayer(root, scale, seed) {
  let inside = false,
    age = 0,
    absence = 5,
    watch = 0,
    eyes = 0,
    follow = 0,
    aim = 0,
    encounter = 0,
    strength = 0,
    side = 1
  const response = { watch: 0, hello: 0, linger: 0, nod: 0, aim: 0, side: 1, focus: 1 }
  const delay = 0.11 + 0.09 * (1 + sin(seed * 4))
  return (p, dt, reduced) => {
    const dx = p.x - 512 - root.position.x,
      dz = depth(p) - root.position.z
    const separation = Math.hypot(dx, dz) / scale
    // Somebody who has sat down facing the other way sees from there.
    const angle = Math.atan2(dx, dz) - root.rotation.y - (root.userData.turned ?? 0)
    const bearing = Math.atan2(sin(angle), cos(angle))
    const range = 140 + 23 * sin(3 * seed)
    const seen =
      !reduced && Math.abs(p.h - root.position.y) < scale * 47 && separation < (inside ? range + 32 : range)
    const elapsed = clamp(dt, 0, 0.15)
    if (reduced) {
      age = watch = eyes = follow = aim = strength = encounter = 0
      absence = 5
      inside = false
    }
    if (seen && !inside && absence > 2.4) {
      age = 0
      encounter++
      side = bearing < 0 ? -1 : 1
    }
    inside = seen
    absence = seen ? 0 : absence + elapsed
    age += reduced ? 0 : elapsed
    const front = 1 - ease(Math.abs(bearing), 1.62, 2.91)
    const interest = seen ? (0.22 + 0.78 * front) * (1 - ease(separation, range - 35, range + 31)) : 0
    strength = lerp(strength, interest, 1 - Math.exp(-elapsed * (seen ? 7 : 3.1)))
    const u = age - delay
    // A familiar visitor gets a shorter acknowledgement on the next pass.
    const familiar = encounter > 1 && encounter % 3 !== 1
    const hello = familiar ? windowed(u, 0.1, 0.5, 0.79, 1.71) : windowed(u, 0.12, 0.68, 1.28, 2.23)
    const linger = windowed(u, 3.42, 4.26, 5.57, 6.55)
    // Eyes acquire the visitor first. The shoulders only follow if the
    // visitor stays. After the greeting, crossing the field of view can
    // draw another glance without triggering another wave.
    const crossing = ease(Math.abs(bearing - aim), 0.09, 0.43) * (1 - ease(Math.abs(bearing), 1.1, 1.7))
    const lookBack = windowed((age + seed) % (12 + 1.8 * sin(seed)), 8.32, 8.99, 9.76, 10.19) * ease(u, 6, 7)
    const first = windowed(u, 0, 0.21, familiar ? 0.97 : 1.56 + 0.34 * sin(seed), familiar ? 1.86 : 2.53)
    const look = Math.max(first, 0.8 * linger, 0.53 * lookBack, crossing * ease(u, 1.4, 2.7))
    eyes = lerp(eyes, strength * look, 1 - Math.exp(-elapsed * 23))
    watch = lerp(watch, eyes, 1 - Math.exp(-elapsed * 7.2))
    follow = lerp(follow, watch * aim, 1 - Math.exp(-elapsed * 4.3))
    response.follow = follow
    response.eyes = eyes * (Math.abs(bearing) < 1.8 ? clamp(bearing, -1.13, 1.13) : aim)
    if (Math.abs(bearing) < 2.65 || Math.abs(aim) < 0.01)
      aim = lerp(aim, clamp(bearing, -1.13, 1.13), 1 - Math.exp(-elapsed * 6.7))
    response.watch = watch
    response.bearing = bearing
    response.aim = aim
    response.side = side
    response.hello = hello * strength
    response.linger = linger * strength
    response.nod =
      strength *
      (windowed(u, 0.42, 0.65, 0.72, 1.08) + (encounter % 2 ? 0.53 * windowed(u, 1.09, 1.25, 1.29, 1.58) : 0))
    response.focus = 1
    return response
  }
}
export function figure(scene, person, scale, o) {
  const { skin, shirt, pants, shoe = 0x45252a, shoulder = 13, build = 1, hip = 53 } = o
  const root = new T.Group()
  scene.add(root)
  root.name = person.name
  root.userData.profile = person.profile
  root.position.set(...world(person.look))
  root.rotation.y = o.yaw
  root.scale.setScalar(scale * (o.size ?? 1))
  const mat = costume(o)
  const part = (parent, name, ...pos) => new Section(parent, mat, name, ...pos)
  // Station props belong to the room. Their local coordinates are the
  // same ones used by the hand targets at that mark.
  const fixtures = []
  function fixture([x, y, yaw], name) {
    const group = new T.Group()
    group.name = name
    group.position.set(...world({ x, y, h: person.look.h }))
    group.rotation.y = yaw
    group.scale.copy(root.scale)
    fixtures.push(group)
    scene.add(group)
    return group
  }
  const body = part(root, 'Torso', 0, hip, 0),
    head = part(body, person.name, 0, 39, 1.25)
  head.userData.castsOnClothes = true
  head.userData.profile = person.profile
  const eyes = part(head, 'Eyelids', 0, 6.31, 0)
  portrait(head, eyes, o)
  // The neck is its own piece so that it can bend. Its root stays in the
  // collar and the top ring travels with the skull.
  const neck = part(body, 'Neck')
  neck.loft(skin, [
    [29, 4.9, 4.9, 0, 0.5],
    [32, 4.68, 4.54, 0.45, 0.72],
    [33.1, 4.43, 4.3, 0.58, 0.79],
    [34.2, 4.16, 4.08, 0.69, 0.83],
    [35.1, 3.92, 3.95, 0.79, 0.77],
    [36, 3.74, 3.87, 0.88, 0.69],
    [37, 3.76, 3.89, 0.9, 0.59],
    [38, 3.83, 3.96, 0.9, 0.51],
    [39.5, 3.98, 4.18, 0.95, 0.47],
    [41, 4.16, 4.43, 1, 0.46],
  ])
  body.loft(pants, [
    [-6.6, 6.2, 4.1],
    [-5, 8.67, 5.32],
    [-2, 9.89 * build, 6.24],
    [1, 9.9 * build, 6.7],
  ])
  const limbs = []
  for (const s of sides) {
    const thigh = part(root, 'Thigh'),
      calf = part(root, 'Shin'),
      foot = part(root, 'Shoe')
    const upper = part(root, 'Shoulder'),
      lower = part(root, 'Forearm'),
      hand = part(root, 'Fingers')
    const w = (o.legWidth ?? 1) * build
    const bendLeg = slacks(thigh, calf, pants, w, s)
    const bendArm = sleeve(upper, lower, s, o)
    if (o.footwear) o.footwear(foot, s)
    else oxford(foot, shoe, o.lace)
    const articulate = o.carryingHand?.(hand, skin, s, lower)
    if (!articulate) fingers(hand, skin, s)
    limbs.push({ s, thigh, calf, foot, upper, lower, hand, bendLeg, bendArm, articulate })
  }
  const [pad, cast] = makeShadow(root)
  pad.scale.set(0.85, 0.76, 1)
  cast.scale.set(0.59, 0.72, 1)
  cast.material.opacity = 0.33
  // The ballroom chandelier hangs almost directly above the floor mark.
  // The penumbra travels outwards from that mark, not with the turn.
  const ballroom = person.room === 'ballroom'
  const beach = person.room === 'beach'
  const volleyShadow = beach ? beachShadow(cast, body, head, limbs) : null
  if (beach) pad.material.opacity = 0.24
  const fixtureCenter = ballroom && vec(...world({ x: 414, y: 358, h: 0 }))
  if (ballroom) {
    pad.material.opacity = person.profile === 'Alba' ? 0.46 : 0.39
    cast.material.opacity = 0.35
  }
  if (o.skating) {
    pad.material.opacity = 0.34
    cast.material.opacity = 0.14
  }
  if (hip < 50) {
    // Use the spare floor shadow at the seat contact instead. Keep it
    // just under the pelvis, behind the frame and in front of the cushion.
    cast.position.set(0, hip - 5.8, 1)
    cast.rotation.z = 0
    cast.scale.set(0.58, 0.45, 1)
    cast.material.opacity = 0.61
    pad.position.z = 21
    pad.scale.set(0.68, 0.39, 1)
  }
  let prepare,
    breath = 0,
    wrist = 0
  // Resolve the torso and gaze first for contacts in head space.
  function settleBody() {
    if (prepare) {
      prepare()
      prepare = null
    }
  }
  const clavicles = [vec(0, 0, 0), vec(0, 0, 0)]
  const inverse = new T.Quaternion()
  function pose(s, at, palm, elbow = [s * 0.75, -1, -0.64], twist = 0, turnout = o.skating ? 0.23 : 0.11) {
    settleBody()
    const { thigh, calf, foot, upper, lower, hand } = limbs[s > 0 ? 1 : 0]
    foot.position.set(...at.slice(0, 3))
    foot.rotation.set(at[4] ?? 0, at[3] ?? s * 0.13, at[5] ?? 0, 'YXZ')
    const stride = o.pivot ? body.rotation.y : (root.userData.gait?.hip ?? 0)
    const pivot = vec(0, 1, 0)
    reach(
      body.position.clone().add(vec(s * 5.65, 0, 0).applyAxisAngle(pivot, stride)),
      foot.position,
      vec(turnout * s, at[6] ?? 0, 1).applyAxisAngle(
        pivot,
        o.skating
          ? 0.64 * foot.rotation.y
          : root.userData.gait
            ? 0.58 * foot.rotation.y + 0.27 * stride
            : stride,
      ),
      24.9,
      24,
      thigh,
      calf,
    )
    const target = vec(...palm)
    const shoulderPoint = vec(s * (shoulder - (o.pivot ? 0 : 0.71)), o.pivot ? 29 : 28.25, 0)
    // Protract on a forward reach and lift the clavicle on a high one.
    // Solve the elbow from the displaced shoulder so the grip stays fixed.
    const socket = clavicles[s > 0 ? 1 : 0]
    socket
      .copy(target)
      .sub(body.position)
      .applyQuaternion(inverse.copy(body.quaternion).invert())
      .sub(shoulderPoint)
    const lift = ease(socket.y, -26, 18)
    const reachOut = ease(socket.length(), 26, 42)
    socket.set(
      0.033 * socket.x * (0.43 + 0.57 * reachOut),
      0.31 * breath + lift * (0.87 + 0.74 * reachOut) + 0.027 * socket.y * reachOut,
      socket.z * (0.026 + 0.036 * reachOut) - 0.12 * breath,
    )
    shoulderPoint.add(socket).applyQuaternion(body.quaternion).add(body.position)
    reachArm(shoulderPoint, target, vec(...elbow), upper, lower)
    hand.position.copy(target)
    hand.quaternion.copy(lower.quaternion)
    hand.rotateY(twist + wrist * s)
    hand.rotateX(0.038 * breath)
  }
  function finish(animate) {
    details(body, head, limbs, o)
    for (const group of [root, ...fixtures])
      group.traverse((m) => {
        if (m instanceof Section) m.finish()
      })
    for (const limb of limbs) {
      limb.articulate ??= handMotion(limb.hand, limb.s)
      const shadow = pad.clone()
      shadow.material = pad.material.clone()
      if (beach) shadow.name = 'Shore contact'
      root.add(shadow)
      limb.contact = shadow
    }
    const upperCloth = shoulderMotion(body, o.pivot)
    const bendNeck = neckMotion(neck, head)
    const drape = hemMotion(body, limbs, hip, o.pivot)
    const seed = person.seed / 113
    const look = eyeMotion(eyes, seed)
    const headRest = head.rotation.clone(),
      bodyRest = body.rotation.clone()
    const notice = noticePlayer(root, scale, seed)
    // Reported back to the room so the visitor can answer a greeting.
    const hail = { hello: 0, x: 0, z: 0 }

    return (time, dt, p, active, facts, reduced) => {
      const t = reduced ? (o.rest ?? 0) : time
      const reaction = notice(p, dt, reduced)
      reaction.face = reaction.hands = undefined
      const attention = reaction.aim * reaction.watch
      // Let weight come to rest between transfers. Breath and gaze
      // follow different clocks so the cast can hold a pose without freezing.
      const cycle = t * (1.53 + 0.24 * sin(seed)) + seed + 0.34 * sin(0.57 * t + seed)
      const weight = (t * (0.88 + 0.16 * cos(seed)) + seed) % 9.7
      const glanceTime = (t + seed) % (9.7 + 0.67 * sin(seed))
      const refocus = windowed(glanceTime, 1, 1.41, 2.28, 2.81) - windowed(glanceTime, 4.78, 5.11, 5.54, 5.98)
      breath =
        (0.83 * sin(cycle) + 0.17 * sin(2 * cycle + 0.47)) *
        (0.91 + 0.16 * sin(t * 0.41 + seed) + 0.08 * cos(0.67 * t - seed))
      // Shift the supporting hip first. The neck balances a fraction later.
      const balance = (u) => windowed(u, 0.45, 1.84, 4.59, 5.54) - 0.83 * windowed(u, 5.71, 6.88, 8.45, 9.68)
      const support = balance(weight)
      const settle = support + 0.17 * sin(cycle - 0.91)
      const lag = balance(weight - 0.16 - 0.06 * cos(seed)) + 0.17 * sin(cycle - 1.16)
      wrist = 0.056 * sin(cycle - 0.36) + 0.032 * settle
      body.rotation.copy(bodyRest)
      head.rotation.copy(headRest)
      body.position.set(0, hip + 0.16 * breath, 0)
      body.scale.y = 1 + 0.006 * breath
      function turnHead() {
        const weightOfLook = reaction.watch * reaction.focus
        const lift = hip < 47 ? -0.23 : -0.043
        head.rotation.y = lerp(
          head.rotation.y,
          clamp(reaction.aim - body.rotation.y + (root.userData.turned ?? 0), -1.08, 1.08),
          weightOfLook,
        )
        head.rotation.x = lerp(head.rotation.x, lift, weightOfLook) + 0.201 * reaction.nod * reaction.focus
        head.rotation.z += 0.076 * reaction.side * weightOfLook
        head.rotation.x += 0.017 * sin(cycle - 0.42) - 0.015 * breath
        head.rotation.z -= 0.038 * lag - 0.014 * settle
        head.rotation.y +=
          ((0.074 + 0.018 * cos(seed)) * refocus + 0.013 * sin(cycle - 0.96)) * (1 - 0.93 * weightOfLook)
        head.rotation.x += 0.024 * Math.abs(refocus) * (1 - weightOfLook) + 0.029 * (lag - settle)
      }
      prepare = () => {
        if (o.pivot || o.skating) return turnHead()
        const gait = root.userData.gait
        if (!gait) {
          body.position.x += (hip > 48 ? 1.12 : 0.38) * settle
          body.position.y -= 0.36 * support ** 2
        }
        body.rotation.x += 0.012 * breath + (gait?.lean ?? 0)
        body.rotation.z += 0.014 * settle + (gait?.roll ?? -0.018 * body.position.x)
        body.rotation.y += 0.026 * sin(cycle - 0.41) + (gait?.shoulders ?? 0)
        body.rotation.y += reaction.follow * reaction.focus * (gait ? 0.055 : hip > 48 ? 0.14 : 0.087)
        if (gait) {
          head.rotation.y += gait.look
          head.rotation.x += gait.nod - 0.55 * gait.lean
          head.rotation.z -= 0.68 * gait.roll
        }
        turnHead()
      }
      animate(t, attention, reaction)
      look(t, reaction.eyes * reaction.focus, reduced, reaction.face, reaction)
      for (const { s, articulate, bendArm, bendLeg, contact, foot } of limbs) {
        articulate(cycle + s * 0.68, reaction.hands?.[s < 0 ? 0 : 1])
        bendArm()
        bendLeg()
        const rise = Math.max(0, foot.position.y - (person.room === 'rink' ? 9.8 : 5.6))
        const turn = foot.rotation.y
        contact.position.set(foot.position.x + 3.7 * sin(turn), beach ? 0.16 : 1.48, foot.position.z + 3.7 * cos(turn))
        contact.rotation.z = turn
        if (o.skating) {
          contact.scale.set(0.13 + rise * 0.03, 0.58, 1)
          contact.material.opacity = 0.86 * (1 - ease(rise, 0, 4.5))
        } else if (beach) {
          // Keep the print just above the sand, visible under the rubber rim.
          contact.scale.set(0.29, 0.58, 1)
          contact.material.opacity = 0.89 * (1 - ease(rise, 0, 7))
        } else if (ballroom) {
          contact.scale.set(0.34 + 0.018 * rise, 0.69 + 0.02 * rise, 1)
          contact.material.opacity = 0.95 * (1 - ease(rise, 0, 6.4))
        } else {
          contact.scale.set(0.264 + rise * 0.011, 0.53 + 0.009 * rise, 1)
          contact.material.opacity = 0.89 * (1 - ease(rise, 0, 11))
        }
      }
      if (ballroom) {
        const x = (root.position.x - fixtureCenter.x) / scale
        const z = (root.position.z - fixtureCenter.z) / scale
        const yaw = root.rotation.y
        const u = x * cos(yaw) - z * sin(yaw)
        const v = x * sin(yaw) + z * cos(yaw)
        cast.rotation.z = Math.atan2(u, v)
        cast.position.set(0.38 * u, 1, 0.38 * v)
        cast.scale.set(0.56, 0.34 + 0.009 * Math.hypot(u, v), 1)
      }
      volleyShadow?.()
      drape(t)
      upperCloth(breath, clavicles[0], clavicles[1])
      bendNeck()
      if (o.pivot) {
        pad.position.z = cast.position.z = (limbs[0].foot.position.z + limbs[1].foot.position.z) / 2
        // Off his mark altogether, he takes his shadow with him.
        pad.position.x = cast.position.x = root.userData.turned ? body.position.x : 0
      }
      hail.hello = reaction.hello * reaction.focus
      hail.x = root.position.x
      hail.z = root.position.z
      // Anyone on a round is found where the round has got to.
      if (root.userData.walks) person.now = ground(root.position)
      // The photographer and the ticket runner leave their conversation
      // marks. Let the label follow them without moving the talk target.
      if (root.userData.gait && !root.userData.walks) person.labelAt = ground(root.position)
      if (root.userData.sweep !== undefined) person.sweep = root.userData.sweep
      return hail
    }
  }
  return { root, body, head, limbs, part, fixture, pose, settleBody, finish, seatShadow: cast }
}
