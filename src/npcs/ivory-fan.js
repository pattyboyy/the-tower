import { Vector3 } from 'three'
import { gold, ivory, windowed } from './workshop.js'

// A pair of pleats between each two ivory sticks. Each half keeps its
// width as the ribs come together. Excess silk goes into the valley.
const gaps = 12
const halfWidth = 0.101
const rim = 18.4
const red = 0xb43827,
  coral = 0xe3653d,
  peacock = 0x14474a,
  teak = 0x682c24
const { sin, cos } = Math

export function ivoryFan(root, part) {
  const fan = part(root, 'Pleated ivory fan')
  const silk = part(fan, 'Painted silk')
  const ranges = []
  const panels = []
  for (let i = 0; i <= gaps; i++) {
    const guard = i === 0 || i === gaps
    const start = fan.vertices.length / 3
    fan.loft(
      guard ? teak : 0xeabd7b,
      [
        [-1.46, 0.24, 0.087],
        [0, 0.49, 0.088],
        [5, 0.3, 0.091],
        [7, 0.37, 0.103],
        [rim, 0.14, 0.095],
      ],
      6,
    )
    fan.oval(gold, 0, 6, 0.13, 0.27, 0.44, 0.12, 0, 7)
    if (guard)
      fan.stroke(
        gold,
        [
          [0, 1, 0.11],
          [0, 11, 0.12],
          [0, rim, 0.11],
        ],
        0.092,
      )
    ranges.push([start, fan.vertices.length / 3])
  }
  fan.oval(teak, 0, 0, 1.13, 1.21, 1.21, 0.29)
  fan.oval(gold, 0, 0, 1.34, 0.97, 0.97, 0.24)
  fan.oval(0x5cb5a3, 0, 0, 1.52, 0.53, 0.53, 0.2)
  // Paint one set of petals across the folds. Coordinates are distance
  // from the hinge and fraction of the way from a rib to the valley.
  function patch(i, back, c, rows) {
    const first = silk.vertices.length / 3
    silk.panel(
      c,
      rows.map(([r, a = 0, b = 1]) => [a, b].map((u) => [u, r, 0, 1 - 0.16 * u])),
    )
    panels.push([first, silk.vertices.length / 3, i, back])
  }
  for (let i = 0; i < gaps; i++)
    for (const back of [false, true]) {
      const p = (c, ...rows) => patch(i, back, c, rows)
      const cream = back ? 0xf1c896 : ivory
      const edge = i % 2 ? 17.96 : 18.28
      p(peacock, [6.45], [7.62])
      p(gold, [7.62], [8.13])
      p(cream, [8.13], [9.9, 0, 0.22], [12.25, 0, 0.07], [14.41, 0, 0.36], [15.32])
      p(
        i % 2 ? red : coral,
        [8.13, 1, 1],
        [9.9, 0.22, 1],
        [12.25, 0.07, 0.54],
        [14.41, 0.36, 1],
        [15.32, 1, 1],
      )
      p(gold, [9.9, 1, 1], [12.25, 0.54, 1], [14.41, 1, 1])
      p(gold, [15.32], [15.75])
      p(peacock, [15.75], [edge])
      p(gold, [edge], [edge + 0.46])
    }
  const ribs = new Float32Array(fan.vertices)
  const print = new Float32Array(silk.vertices)
  const edges = Array.from({ length: gaps + 1 }, () => new Vector3())
  const valleys = Array.from({ length: gaps }, () => new Vector3())
  let normals
  const bends = new Float32Array(gaps + 1)
  function open(time, listen, salute, beat) {
    const geo = fan.geometry.attributes,
      cloth = silk.geometry.attributes.position
    normals ??= geo.normal.array.slice()
    // Each rib takes up the next one on opening. The two guards lead
    // the turn by about a tenth of a second at the end of the phrase.
    for (let i = 0; i <= gaps; i++) {
      const k = i - gaps / 2
      const pause = windowed((time + Math.abs(k) * 0.023) % 8, 4, 5, 6.8, 8)
      const width =
        0.175 - 0.105 * pause - 0.037 * listen + 0.015 * salute + 0.004 * sin(0.5 * beat - 0.23 * k)
      const angle = k * width
      const x = -sin(angle),
        y = cos(angle)
      edges[i].set(x, y, 0)
      bends[i] = k * 0.151
      const [start, end] = ranges[i]
      for (let j = start; j < end; j++) {
        const a = 3 * j
        geo.position.setXYZ(
          j,
          ribs[a] * y + ribs[a + 1] * x,
          ribs[a + 1] * y - ribs[a] * x,
          ribs[a + 2] + bends[i],
        )
        geo.normal.setXYZ(
          j,
          normals[a] * y + normals[a + 1] * x,
          normals[a + 1] * y - normals[a] * x,
          normals[a + 2],
        )
      }
    }
    for (let i = 0; i < gaps; i++) {
      const d2 = edges[i].distanceToSquared(edges[i + 1]) * 0.25
      const fold = valleys[i].copy(edges[i]).lerp(edges[i + 1], 0.5)
      fold.z = -Math.sqrt(Math.max(0, halfWidth ** 2 - d2))
    }
    for (const [start, end, i, back] of panels) {
      const fold = valleys[i]
      const index = i + Number(back)
      const rib = edges[index]
      for (let j = start; j < end; j++) {
        const u = print[3 * j],
          r = print[3 * j + 1]
        cloth.setXYZ(
          j,
          r * (rib.x + u * (fold.x - rib.x)),
          r * (rib.y + u * (fold.y - rib.y)),
          r * u * fold.z + bends[index] + u * ((bends[i] + bends[i + 1]) * 0.5 - bends[index]) - 0.075,
        )
      }
    }
    geo.position.needsUpdate = geo.normal.needsUpdate = cloth.needsUpdate = true
    silk.geometry.computeVertexNormals()
  }
  // A doubled cord through the hinge with a pearl slide and silk fringe.
  const cord = part(root, 'Fan cord')
  const fringe = part(cord, 'Silk tassel', 0, -5.83, 0)
  for (const s of [-1, 1]) {
    cord.stroke(gold, [
      [0, 0, 0], [0.51 * s, -1.22, 0.42], [0.38 * s, -3.64, 0.21], [0, -5.83, 0],
    ], 0.18, [0, 0, 1], 1, 6)
  }
  cord.oval(gold, 0, -5.27, 0, 0.67, 0.91, 0.67)
  cord.oval(ivory, 0, -5.87, 0, 0.75, 0.88, 0.75)
  fringe.loft(peacock, [[-7.42, 1.55, 1.36], [-5.12, 1.37, 1.22], [-2.22, 0.78, 0.68], [-0.8, 0.42, 0.39]], 14)
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * i / 6
    const strand = (r, y, w) => [r * sin(a), y, r * cos(a), w]
    fringe.stroke(i % 3 ? 0x4ebba4 : gold, [
      strand(0.64, -1.7, 0.56), strand(1.26, -4.72, 0.88),
      strand(1.61 + 0.19 * cos(5 * a), -7.83 + 0.58 * sin(a * 5), 0.62),
    ], 0.38, [0, 0, 1], 1, 5)
  }
  fringe.oval(gold, 0, -1.7, 0, 1.14, 0.73, 1.14)
  fringe.oval(red, 0, -1.18, 0, 0.84, 0.69, 0.84)
  // Keep the drop vertical in the sitter's frame, independent of the
  // angle of the fan. The silk follows the heavier slide a beat later.
  let last, carry = 0, speed = 0
  function hang(t, beat, rest, listen, salute) {
    cord.position.set(0, -0.54, 1.53).applyQuaternion(fan.quaternion).add(fan.position)
    // Respond to both the greeting and her exchange with the band.
    // Reset on a time jump or a return to the reduced-motion pose.
    if (last == null || t <= 0 || t < last || t - last > 0.25) {
      carry = salute
      speed = 0
    } else {
      const elapsed = t - last
      const steps = Math.ceil(elapsed * 90)
      for (let i = 0; i < steps; i++) {
        const dt = elapsed / steps
        speed += dt * (81 * (salute - carry) - 9 * speed)
        carry += dt * speed
      }
    }
    last = t
    const wave = 0.96 * (carry - salute)
    const swing = (1 - rest) * (1 - listen)
    cord.rotation.x = -0.13 + 0.16 * swing * sin(beat * 0.5 - 0.73)
    // Rest the loop over her outside knuckle so the silk clears her knee.
    cord.rotation.z = 0.24 + 0.16 * rest - 0.11 * salute + wave + 0.22 * salute * sin(t * 8 - 1.25)
    fringe.rotation.x = -0.16 * swing * cos(beat * 0.5)
    fringe.rotation.z = 0.13 * sin(beat * 0.5 - 0.5) * swing - 0.31 * salute * cos(t * 8 - 1.25)
  }
  return { fan, open, hang }
}
