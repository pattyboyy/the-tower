import { Vector3 } from 'three'
import { hairline, sides } from './workshop.js'
import { moustache } from './rounds.js'

export function photographer(head, hair) {
  hairline(head, hair, 4.4, -1, 1.046)
  head.oval(hair, 0, 10.66, -0.57, 7.23, 4.8, 7.37, 0, 20)
  moustache(head, 0x44342e)

  // The silver grows from the temples and follows the comb back above the ears.
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const u = i / 4
      head.stroke(
        [0x74665f, 0xb3a296, 0x897b73, 0xaea197, 0x514542][i],
        [
          [s * 6.87, 4.48 + 5.1 * u, 3.17 + u, 0.09],
          [s * 6.84, 7.23 + 3.36 * u, 3.66, 0.85],
          [s * 7.59, 7.94 + 3.92 * u, 1.74],
          [s * 7.84, 8.3 + 3.68 * u, -1.46],
          [s * 6.95, 8.24 + 3.67 * u, -4.07, 0.7],
          [s * 5.05, 6.6 + 4.15 * u, -6.35, 0.05],
        ],
        0.69, [0, 1, 0], 0.71,
      )
    }
  }
  // An off-centre wave falling back across the forehead.
  for (let i = 0; i < 7; i++) {
    const u = i / 6
    head.stroke(
      [0x54443c, 0x77655a, 0xb3a091, 0x89786e, 0x51453f, 0x302624, 0x453732][i],
      [
        [5.9, 11.42, -4.72, 0.09],
        [5.67 - 2.2 * u, 12.87, -1.1, 0.95],
        [5.84 - 2.63 * u, 13.74 + u, 2.54, 1.41],
        [4.65 - 2.8 * u, 14.78 + u, 5.08, 1.44],
        [2.57 - 3.1 * u, 14.2 + 0.85 * u, 7.31, 1.32],
        [0.82 - 2.91 * u, 12.18 + 1.36 * u, 8.36 - u, 0.96],
        [1.2 - 2.47 * u, 9.63 + 1.55 * u, 8.47, 0.47],
        [0.23 - 2.72 * u, 8.62 + 1.92 * u, 8.34, 0.05],
      ],
      0.9,
    )
  }

  for (let i = 0; i < 4; i++) {
    head.stroke(i === 2 ? 0x63524a : hair, [
      [-1.47, 13.9, 6.13, 0.24], [-2.95, 13.43 + 0.67 * i, 6.5 - 0.82 * i],
      [-5.38, 11.77 + 0.71 * i, 5.12 - 0.72 * i], [-7.12, 10.7 + 0.62 * i, 2.32 - i],
      [-7.12, 8.76 + 0.7 * i, -2.17 - i, 0.16],
    ], 1.02)
  }

  // Rectangular reading glasses, low enough to see the eyes over the wire.
  const wire = 0x302427
  for (const s of sides) {
    const lens = [
      [0.6, 5.42, 8.56], [1.1, 5.98, 8.55], [4.85, 6.08, 7.79], [5.84, 5.86, 7.03],
      [5.9, 4.27, 6.98], [5.52, 3.48, 7.23], [1.64, 3.24, 8.4],
      [0.84, 3.68, 8.59], [0.6, 5.42, 8.56],
    ]
    head.stroke(wire, lens.map(([x, y, z]) => [x * s, y, z]), 0.19)
    head.stroke(wire, [[s * 5.81, 5.62, 7.05], [s * 7, 6.27, 4.27], [s * 7.16, 6.47, -0.75]], 0.18)
    head.stroke(0xefd2a0, [[s * 2.35, 3.33, 8.44, 0.12], [s * 4.72, 3.48, 7.99], [s * 5.42, 3.56, 7.41, 0.12]], 0.105)
  }
  head.stroke(wire, [[-0.69, 5.35, 8.59], [0, 5.62, 8.89], [0.69, 5.35, 8.59]], 0.24)
}

export function fieldJacket(body) {
  const on = (x, y, lift) => [x, y, body.chest(x, y) + lift]
  // The back stands up around the neck, dipping under the lapels.
  body.loft(0x535b42, [
    [31.72, 7.64, 6.43, 0.35], [35.53, 6.61, 6.64, 0.5],
    [36.63, 6.34, 6.03, 0.83], [36.78, 5.45, 5.24, 0.87, 0.6],
  ], 32, (v, a) => {
    v[1] -= Math.max(0, Math.cos(a)) ** 4 * 3.9
  })
  const rows = [[18.4, 0.25], [22, 1.4], [26, 2.83], [30, 3.51], [33.8, 3.05]]
  body.panel(0x292735, rows.map(([y, x]) => [on(-x, y, 0.42), on(0, y, 0.42), on(x, y, 0.42)]))
  for (const s of sides) {
    const fold = [[19, 0.42, 0.64], [24, 2.1, 4], [26.1, 2.86, 7.68], [31, 3.52, 8.31], [34.5, 3.01, 5.32]]
    body.panel(0x5e694e, fold.map(([y, x, w]) => [on(s * x, y, 1.02), on(s * w, y, 1.57)]))
    const flap = [[27, 6.37, 6.47], [30.7, 3.7, 8.91], [34.2, 3.22, 6.35], [35.71, 4.7, 5.61]]
    body.panel(0x757556, flap.map(([y, x, w]) => [on(s * x, y, 1.85), on(s * w, y, 1.99)]))
    body.stroke(0x35372b, fold.map(([y, , w]) => on(s * w, y, 1.38)), 0.32)
    body.stroke(0x968861, fold.map(([y, x]) => on(s * x, y, 1.22)), 0.18)
  }
  // A pencil and the folded lip of a film wallet.
  body.stroke(0xd49436, [[7.8, 16, 9.2], [9.1, 24.5, 9.2]], 0.53)
  body.stroke(0xb7ada0, [[9, 23.38, 9.22], [9.09, 24.1, 9.21]], 0.59)
  body.oval(0x922e2d, 9.1, 24.6, 9.2, 0.56, 0.77, 0.54)
  body.stroke(0x89623b, [[4.01, 16.9, 9.57], [7.2, 17.34, 9.8], [10.34, 17.72, 9.35]], 0.51)
}

// Two leather tails, each paid out between the collar and a lug at the
// back of the camera. The bend stays out in front of the lapels as
// the lens comes up. The flash and the fingers have their own timing.
export function cameraStrap(root, body, cam, part) {
  const leather = part(root, 'Camera strap')
  const rows = 26
  const seam = [
    [-1, 0, 0x301d19], [-0.87, 0.26, 0xaa7242], [-0.71, 0.3, 0x583229],
    [0.71, 0.3, 0x583229], [0.87, 0.26, 0x97623d], [1, 0, 0x291919],
    [0.76, -0.22, 0x381f1c], [-0.76, -0.22, 0x381f1c],
  ]
  leather.fabric = [0.54, 0.08, 0.28]
  for (const side of sides) {
    body.stroke(0x392420, [
      [side * 5.8, 34, -3.1, 0.6], [side * 7.13, 34.1, 1.4],
      [side * 8.36, 32, 6.7], [side * 8.65, 29.31, 8.68],
    ], 1.24, [0, 0.36, 1], 0.48)
    cam.oval(0xb0894c, side * 5.72, 4.62, -3.64, 1.21, 1.56, 0.46, 0, 10)
    cam.oval(0x342019, side * 5.72, 4.62, -4, 0.79, 1.02, 0.37, 0, 9)
    leather.grid(rows, seam.length, (i, j) => {
      const [x, z, color] = seam[j]
      const brass = i === rows - 4 || i === rows - 6
      return leather.vertex(brass ? 0xd19e57 : color, side * 8 + x, 30 - i, z)
    })
  }
  const start = new Vector3(), end = new Vector3(), bend = new Vector3()
  const point = new Vector3(), tangent = new Vector3(), normal = new Vector3(), width = new Vector3()
  const axis = new Vector3(), local = new Vector3()
  const cameraSpace = cam.quaternion.clone()
  return (swing) => {
    cameraSpace.copy(cam.quaternion).invert()
    axis.set(0, 0, 1).applyQuaternion(cam.quaternion)
    const pos = leather.geometry.attributes.position
    let vertex = 0
    for (const side of sides) {
      start.set(side * 8.53, 30.34, 8.24).multiply(body.scale).applyQuaternion(body.quaternion).add(body.position)
      end.set(side * 5.72, 4.62, -4.11).applyQuaternion(cam.quaternion).add(cam.position)
      const slack = Math.sqrt(Math.max(0, 27 ** 2 - start.distanceToSquared(end)))
      bend.lerpVectors(start, end, 0.5)
      bend.x += side * (0.7 - 0.22 * slack) + 0.83 * swing
      bend.y -= 0.92 * slack
      bend.z = Math.max(bend.z + 1.1, start.z + 7.6)
      // As the body rolls in his hands, guide the slack behind the
      // back plate and under the winding hand.
      const clearance = cam.position.dot(axis) - bend.dot(axis)
      if (clearance < 7.4) bend.addScaledVector(axis, clearance - 7.4)
      for (let i = 0; i < rows; i++) {
        const u = i / (rows - 1), v = 1 - u
        point.copy(start).multiplyScalar(v * v).addScaledVector(bend, 2 * u * v).addScaledVector(end, u * u)
        tangent.copy(bend).sub(start).multiplyScalar(v).addScaledVector(end, u).addScaledVector(bend, -u).normalize()
        width.set(1, 0, -side * 0.12)
        normal.crossVectors(tangent, width).normalize()
        width.crossVectors(normal, tangent)
        const w = (1.05 - 0.23 * u) * (i === rows - 4 || i === rows - 6 ? 1.18 : 1)
        for (const [x, z] of seam) {
          local.copy(point).addScaledVector(width, x * w).addScaledVector(normal, z)
          local.sub(cam.position).applyQuaternion(cameraSpace)
          const edge = Math.max(0, Math.abs(local.x) - 6.8, Math.abs(local.y) - 7.2)
          local.z = Math.min(local.z, -3.86 + edge * edge * 0.38)
          local.applyQuaternion(cam.quaternion).add(cam.position)
          pos.setXYZ(vertex++, local.x, local.y, local.z)
        }
      }
    }
    pos.needsUpdate = true
    leather.geometry.computeVertexNormals()
    leather.geometry.boundingSphere = null
  }
}
