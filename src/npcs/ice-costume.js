import { shoulderPoint } from './tailoring.js'
import { MathUtils, Vector3, Quaternion } from 'three'

const { lerp } = MathUtils
const { sin, cos, PI } = Math

// Pearl sprays from the portrait, sewn above the elbow on the rigid
// part of each sleeve. Keep the bead normals out of the bending cloth.
export function pearlSpray(trim, side) {
  function vine(points, radius) {
    const path = points.map(([drop, a]) => {
      const angle = side * (PI / 2 - a)
      const [x, y, z] = shoulderPoint(trim.parent, drop, angle)
      return [x + 0.1 * sin(angle), y, z + 0.1 * cos(angle)]
    })
    trim.stroke(0xcc9b69, path, 0.135, undefined, 1, 3)
    for (const [i, point] of path.entries()) {
      const r = radius * (points[i][2] ?? 1)
      // Only the crown projects out of the velvet. Roll its base
      // slightly into the seam to hide the open back on grazing views.
      const angle = side * (PI / 2 - points[i][1])
      const nx = sin(angle), nz = cos(angle)
      trim.grid(3, 6, (row, j, a) => {
        const radius = row === 0 ? r : row === 1 ? r * 0.82 : 0.02
        const h = row === 0 ? -0.19 : row === 1 ? r * 0.51 : r
        const u = radius * cos(a)
        return trim.vertex(0xffedce, point[0] + nx * h + nz * u, point[1] + radius * sin(a),
          point[2] + nz * h - nx * u, 0.77 + 0.2 * row)
      })
    }
  }
  for (const s of [-1, 1]) {
    vine([
      [1.4, s * 1.42], [1.8, s * 1.15], [2.1, s * 0.91], [2.5, s * 0.69],
      [3.1, s * 0.51], [4, s * 0.4], [5, s * 0.39], [5.9, s * 0.5], [6.3, s * 0.7, 1.6],
    ], 0.34)
    vine([
      [4.6, s * 1.28, 1.8], [4.5, s * 1.02], [4.8, s * 0.81],
      [5.6, s * 0.66], [6.8, s * 0.54], [7.9, s * 0.42], [8.8, s * 0.23],
    ], 0.26)
  }
  vine([[2.8, 0, 1.5], [3.8, 0], [5.1, 0], [6.5, 0], [8, 0], [9.5, 0, 1.6], [10.8, 0]], 0.39)
}

// The combed strands run from the temples and the narrow nape up into
// the knot. The ivory band sits on a smooth section between the turns.
export function iceHair(head, hair) {
  const umber = 0x59291c, copper = 0x91482a
  const crown = (a) => 10.41 - 0.83 * cos(a) + 0.19 * sin(2 * a)
  head.fabric = [0.57, 0, 0.53]
  head.grid(17, 72, (j, i, a) => {
    const u = j / 16
    const wave = 16 * a + 1.11 * sin(3 * a)
    const edge = 6.22 + 4.28 * cos(a) + 0.65 * sin(a * 5) + 0.23 * cos(wave)
    const y = lerp(edge, 16.53, sin(u * PI / 2))
    const t = MathUtils.clamp((y - crown(a)) / 6, -1, 1)
    const radius = (1 - 0.48 * Math.min(0, t) ** 2) * Math.sqrt(Math.max(0.002, 1 - Math.max(0, t) ** 2))
    const turn = a + t * t * (0.34 * sin(a) + 0.24)
    const roll = 1 + 0.034 * cos(wave) + 0.035 * sin(6 * a - u)
    return head.vertex(i % 9 === 2 ? 0x783820 : hair,
      7.44 * radius * roll * sin(turn) + u * 0.74,
      y, 8.1 * radius * roll * cos(turn) - 0.26 - 3.66 * u * u,
      0.88 + 0.16 * cos(wave) + 0.11 * u)
  })
  // A loose twist with copper edges, gathered asymmetrically behind the crown.
  head.grid(14, 56, (j, i, a) => {
    const u = (j + 0.01) / 13.02
    const ridge = cos(8 * a + 0.7 * sin(3 * a))
    const w = sin(PI * u) * (4.98 + 0.42 * ridge + 0.38 * sin(3 * a))
    const t = a + 2.37 * u
    return head.vertex(i % 7 === 1 ? copper : hair,
      1.43 + w * sin(t), 14.82 - 4.78 * cos(PI * u) + 0.23 * w * sin(t),
      -6.56 + 1.06 * w * cos(t), 0.97 + 0.18 * ridge)
  }, true, true)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const u = i / 2
      head.stroke(i === 0 ? umber : hair, [
        [-2.14 + s * 0.32 + 0.79 * u, 10.42 + 1.01 * u, 7.61 - 0.39 * u, 0.38],
        [s * 2.88 - 1.12 - u, 11.48 + 2.45 * u - 0.28 * s, 7.23 + 0.55 * s - 0.78 * u],
        [s * (5.25 - 1.58 * u) - 0.56, 11.42 + 3.21 * u + 0.57 * s, 5.73 + 0.56 * s - 1.24 * u],
        [s * (6.88 - 1.96 * u), 11.9 + 3.17 * u, 2.34 - 1.51 * u, 0.89],
        [s * (6.14 - 2.05 * u), 12.22 + 3.25 * u, -3.25, 0.06],
      ], 1.19 - 0.14 * i, [0, 0, 1], 0.62)
    }
    // Tuck over the ears, leaving a loose curl beside the cheek.
    head.stroke(hair, [
      [s * 6.66, 11.42, 3.54], [s * 5.88, 8.73, 4.8, 0.9],
      [s * 6.34, 7.2, 4.26, 0.72], [s * 6.85, 5.66, 3.73, 0.51],
      [s * 6.39, 3.92, 4.54, 0.28], [s * 6.65, 2.18 + 0.91 * s, 4.2, 0.05],
    ], 0.69)
    head.stroke(umber, [
      [s * 6.93, 9.28, -2.16], [s * 6.6, 6.43, -2.88, 1.27],
      [s * 6.44, 3.89, -1.78, 0.67], [s * 7.28, 2.31, -2.18, 0.39],
      [s * 6.83, 0.66, -2.92, 0.1],
    ], 0.72)
    for (let i = 0; i < 4; i++) {
      const a = 0.13 + i * 0.27
      head.stroke(i === 1 ? 0x73311d : hair, [
        [s * sin(a) * 5.23, 0.48 + 3.75 * a * a, -4.31 * cos(a), 0.11],
        [s * sin(a) * 6.84, 3.54 + 2.74 * a, -6.39 * cos(a), 0.91],
        [s * sin(a) * 7.82, 7.41 + 0.97 * a, -8.07 * cos(a)],
        [s * sin(a) * 7.12, 10.81, -8.16 * cos(a), 0.28],
      ], 0.91, [0, 0, 1], 0.65)
    }
  }
  const band = (a) => 9.42 + 0.26 * cos(a) + 0.17 * sin(2 * a) - 1.11 * Math.max(0, -cos(a))
  head.fabric = [0.49, 0, 0.48]
  head.grid(5, 64, (j, i, a) => {
    const edge = [0.03, 0.46, 0.54, 0.46, 0.03][j]
    const w = edge + 0.46 * Math.max(0, -cos(a)) + 0.09 * sin(6 * a)
    return head.vertex(j === 1 ? 0xe0b87c : 0xffefce,
      (7.84 + w) * sin(a), band(a) + (j - 2) * 0.31, (8.32 + w) * cos(a) - 0.72,
      j === 0 ? 0.54 : 1)
  })
  head.fabric = null
  for (let i = -1; i <= 1; i++) {
    const a = 0.59 + i * 0.105
    head.oval(i ? 0x4985aa : 0xf4bd62, 8.33 * sin(a), band(a), 8.79 * cos(a) - 0.61, 0.46, 0.46, 0.38, 0, 7)
  }
  head.stroke(umber, [
    [1.81, 13.16, 7.15], [2.19, 11.11, 8.29, 0.82], [3.57, 9.85, 7.61, 0.72],
    [4.38, 8.77, 6.53, 0.4], [4.28, 7.75, 6.14, 0.04],
  ], 0.32)
}

// Tie the narrow ivory band behind the bun. Both loops and both ends
// share a single mesh so the turn costs one draw at any distance.
export function iceRibbon(silk) {
  const ivory = 0xffedc9, blue = 0x70aabe
  silk.oval(0xdba568, 0, 0, 0, 1.56, 1.21, .94, 0, 8)
  silk.oval(ivory, 0, 0, -.37, 1.31, 1.4, 1.08, -.31, 9)
  const ends = []
  const rows = 13, cols = 7
  for (const s of [-1, 1]) {
    silk.grid(15, cols, (j, i) => {
      const t = j * PI / 14, u = i / 3 - 1
      const puff = sin(t)
      return silk.vertex(i === 1 ? blue : ivory,
        s * (.37 + 5.73 * puff + .47 * u),
        puff * (1.31 + 1.77 * cos(t) + 1.25 * u) + .41 * u,
        -.4 - 1.38 * sin(2 * t) - .92 * puff + .42 * u * u,
        .88 - .18 * cos(t) - .17 * u * u)
    }, false)
    const start = silk.vertices.length / 3
    silk.grid(rows, cols, (j, i) => silk.vertex(
      i === 1 || j === rows - 2 ? blue : ivory,
      s * .52 + .52 * (i / 3 - 1), -.21 - j, -.36 - .12 * j, .93 + .12 * cos(i * 1.2),
    ), false)
    ends.push({ start, s })
  }

  // Integrate a fixed length of cloth out from each side of the knot.
  // A late change of direction travels down the folds to the forked tips.
  return (now, lag, phase) => {
    const { position } = silk.geometry.attributes
    for (const { start, s } of ends) {
      let x = s * .52, y = -.21, z = -.36
      const step = (14.6 + s * 1.32) / (rows - 1)
      for (let j = 1; j < rows; j++) {
        const u = j / (rows - 1)
        const gust = sin(phase + s * .52 - 5.8 * u)
        const flare = lerp(now.spin, lag.spin, u)
        const speed = lerp(now.speed, lag.speed, u) / 137
        const lift = .27 + .49 * speed + 1.07 * flare + .1 * gust
        const yaw = s * (.56 - .28 * u) + .36 * lerp(now.bank, lag.bank, u) + .49 * flare + .14 * gust
        const dx = sin(yaw), dz = cos(yaw), up = sin(lift), down = cos(lift)
        x += step * up * dx
        y -= step * down
        z -= step * up * dz
        const roll = .19 * s + u * (.85 * gust + .18 * s)
        const width = .56 + 1.21 * sin(u * 1.9)
        const acrossWidth = width * cos(roll), acrossDepth = width * sin(roll)
        for (let i = 0; i < cols; i++) {
          const v = i / 3 - 1
          const across = v * acrossWidth
          const fold = v * acrossDepth + .5 * v * v
          const cut = j === rows - 1 ? .68 * (1 - Math.abs(v)) : 0
          const reach = fold * down - cut * up
          position.setXYZ(start + j * cols + i,
            x + across * dz + reach * dx, y + fold * up + cut * down, z + across * dx - reach * dz)
        }
      }
    }
    position.needsUpdate = true
    silk.geometry.computeVertexNormals()
    silk.geometry.boundingSphere = null
  }
}

// The turned collar is part of the bodice mesh, so its edge and the
// graduated pearls share the same shoulder and breathing deformation.
export function iceCollar(body) {
  const ivory = 0xf4dbb8
  const fold = (a, u) => {
    const front = Math.max(0, cos(a))
    const split = Math.max(0, 1 - Math.abs(sin(a)) * 3.8) * front
    const y = 30.7 + 2.56 * sin(a) ** 2 - 2.29 * front + 2.22 * split ** 2
    const roll = sin(u * PI)
    return [
      (lerp(8.44, 4.44, u) + 0.54 * roll) * sin(a),
      lerp(y, 35.4 - 0.92 * front, u) + 0.09 * cos(6 * a + u),
      (lerp(8.31 + 0.95 * front, 4.83, u) + 0.98 * roll) * cos(a) + u * (0.68 + 0.79 * Math.min(0, cos(a))),
    ]
  }
  body.fabric = [0.56, 0, 0.68]
  body.grid(7, 64, (j, i, a) => {
    const [x, y, z] = fold(a, [0, 0, 0.09, 0.27, 0.55, 0.87, 1][j])
    const inset = j === 0 ? 0.81 : j === 6 ? 0.65 : 1
    return body.vertex(j === 2 ? 0xf3c384 : ivory, x * inset, j === 0 ? y - 0.48 : y, z * inset, [0.42, 0.73, 1, 1.16, 0.94, 1, 0.56][j])
  })
  body.fabric = null
  for (let i = 0; i < 32; i++) {
    const a = i * PI / 16
    const [x, y, z] = fold(a, 0.04)
    const size = i % 4 ? 0.28 : 0.41
    body.grid(4, 5, (j, k, arc) => {
      const r = size * (j === 0 || j === 3 ? 0.03 : 1)
      return body.vertex(0xfffcdf, x + r * sin(arc), y + size * (j - 1.5) * 0.7, z + r * cos(arc), 0.5 + 0.28 * j)
    })
  }
}

// Two fans of satin stitch follow the front panel. Mount each pearl
// in the seam itself so it moves with both the shoulder and the ribs.
export function iceYoke(body) {
  const at = (x, y, h = 0.08) => [x, y, body.chest(x, y) + h]
  const thread = (c, path, width) => body.stroke(
    c, path.map(([x, y, w = 1]) => [...at(x, y), w]), width, [0, 0, 1], 0.65,
  )
  const white = 0xfff4dc
  const ice = 0x99dff3
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = s * (2 + j * 1.92)
      const y = 21.62 + j * 1.23
      thread(j % 2 ? white : ice, [
        [x * 0.56, y - 2.83, 0.12], [x, y - 1.26, 0.74],
        [x * 0.82 + s * 1.82, y + 0.52], [x * 0.73 + s * 4.33, y + 2.15, 0.09],
      ], 0.68)
    }
    thread(0xb3e8f4, [[0, 17], [s * 3, 18.56], [s * 6, 20.44], [s * 8, 22], [s * 10.6, 24.68, 0.35]], 0.32)
    thread(0x80b6d4, [[s * 4.3, 7.9], [s * 5.37, 11.62], [s * 8.4, 17.7], [s * 10.54, 21, 0.25]], 0.24)
  }
  for (let j = -3; j <= 3; j++) {
    const x = 2.52 * j
    const y = 22.86 + Math.abs(j) * 1.36
    body.oval(0x223b59, ...at(x, y, 0), 0.78, 0.78, 0.27, 0, 8)
    body.oval(white, ...at(x, y, 0.15), 0.59, 0.59, 0.5, 0, 8)
  }
  body.oval(0xf4bd62, ...at(0, 18.23), 1.38, 1.95, 0.48)
  body.oval(0x2166a8, ...at(0, 18.22, 0.4), 1.04, 1.52, 0.46)
  body.oval(0xfffcdf, ...at(-0.3, 18.76, 0.83), 0.32, 0.34, 0.11, 0, 6)
}

// The opening is padded and turned in around the ankle. Blue piping
// follows the backstay down to the welt, clear of the blade mounts.
export function skateBoot(foot, side, leather) {
  const dark = 0x443449
  const trim = 0x427292
  const brass = 0xe1b579
  foot.loft(leather, [
    [0.84, 4.09, 5.86, 0.86],
    [2.3, 4.18, 5.67, 0.49],
    [3.8, 4.02, 5.31, 0.27],
    [6.3, 3.98, 5.12, 0.14],
    [7.3, 4.18, 5.1, 0.19],
    [7.76, 4.02, 5.04, 0.16],
  ], 24, (v, a, i) => {
    if (i > 2) v[1] += 0.56 * Math.cos(a)
  })
  foot.loft(0xc28f66, [
    [6.73, 4.09, 5.17, 0.15],
    [7.49, 4.37, 5.29, 0.15],
    [7.91, 4.23, 5.16, 0.15],
    [7.95, 3.68, 4.81, 0.15],
  ], 24, (v, a) => { v[1] += 0.56 * Math.cos(a) })
  foot.loft(dark, [[7.98, 3.72, 4.81, 0.15], [8.04, 3.58, 4.63, 0.15]], 24,
    (v, a) => { v[1] += 0.56 * Math.cos(a) })
  // Trace the tongue over the curved vamp, with a cross between
  // each pair of eyelets and a double turn at the top hooks.
  const rows = [[-0.5, 10.87], [0.53, 9.17], [1.66, 7.48], [2.86, 6.12], [4.3, 5.63], [5.86, 5.39], [7.27, 5.37]]
  const at = (i, s, rise = 0) => [s * (i < 3 ? 1.72 : 1.57), rows[i][0], rows[i][1] - 0.48 * s * s + rise]
  for (const s of [-1, 1]) {
    foot.stroke(0xb99576, rows.map((_, i) => at(i, s)), 0.27)
    for (let i = 0; i < rows.length; i++) {
      foot.oval(i < 4 ? dark : brass, ...at(i, s, 0.06), 0.36, 0.35, 0.31, 0, 6)
      if (!i) continue
      foot.stroke(0x846045, [
        at(i - 1, s, 0.14),
        [0, (rows[i][0] + rows[i - 1][0]) / 2, (rows[i][1] + rows[i - 1][1]) / 2 + 0.17 + s * 0.12],
        at(i, -s, 0.14),
      ], 0.158, undefined, 1, 5)
    }
    foot.stroke(trim, [
      [s * 3.45, 6.75, -2.39], [s * 3.85, 3.4, -1.26], [s * 4.14, 0.87, 0.25],
      [s * 4.42, -1.67, 2.83], [s * 4.55, -3.72, 5.64, 0.37],
    ], 0.32)
  }
  foot.stroke(0xa07656, [[0, 6.88, -4.97], [0, 2.85, -5.22], [0, 0, -5.78], [0, -3.86, -6.24]], 0.46)
  foot.oval(trim, side * 4.08, 4.66, 0.19, 0.23, 1.15, 1.14, 0, 8)
  foot.oval(brass, side * 4.29, 4.66, 0.19, 0.22, 0.58, 0.59, 0, 7)
}

// Flex the quarters with the shin, leaving the sole, rocker and toe pick
// exactly where the skating programme put them. Always use the bind mesh.
export function bootFlex({ foot, calf }) {
  const p = foot.geometry.attributes.position
  const n = foot.geometry.attributes.normal
  const from = p.array.slice()
  const normals = n.array.slice()
  const moving = []
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    if (y > 0) moving.push([i, MathUtils.smoothstep(y, 0, 7.8)])
  }
  const up = new Vector3(0, 1, 0)
  const axis = new Vector3()
  const v = new Vector3()
  const normal = new Vector3()
  const inverse = new Quaternion()
  const tilt = new Quaternion()
  const last = new Vector3()
  const previous = new Quaternion(0, 0, 0, 0)
  // Rotation about the ankle cannot leave a sphere centred at its pivot.
  foot.geometry.computeBoundingSphere()
  const bounds = foot.geometry.boundingSphere
  bounds.radius += bounds.center.length()
  bounds.center.setScalar(0)
  return () => {
    inverse.copy(foot.quaternion).invert()
    if (calf) {
      // The skaters' feet and calves are siblings in the rig.
      axis.subVectors(calf.position, foot.position).normalize().applyQuaternion(inverse)
      if (last.distanceToSquared(axis) < 1e-14) return
      last.copy(axis)
      tilt.setFromUnitVectors(up, axis)
    } else {
      // Elias's ankle is a child of the calf. Cancel its local turn at
      // the cuff so the outside seam follows the shin, even on stairs.
      if (previous.equals(inverse)) return
      previous.copy(inverse)
      tilt.copy(inverse)
    }
    for (let j = 0; j < moving.length; j++) {
      const i = moving[j][0], t = moving[j][1]
      const k = i * 3
      v.fromArray(from, k).applyQuaternion(tilt)
      p.setXYZ(i, lerp(from[k], v.x, t), lerp(from[k + 1], v.y, t), lerp(from[k + 2], v.z, t))
      normal.fromArray(normals, k)
      v.copy(normal).applyQuaternion(tilt)
      normal.lerp(v, t).normalize()
      n.setXYZ(i, normal.x, normal.y, normal.z)
    }
    p.needsUpdate = n.needsUpdate = true
  }
}
