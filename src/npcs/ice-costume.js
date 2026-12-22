import { MathUtils, Vector3, Quaternion } from 'three'

const { lerp } = MathUtils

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
