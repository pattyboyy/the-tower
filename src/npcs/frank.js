import { Vector3 } from 'three'
import { hairline, sides } from './workshop.js'
import { moustache } from './rounds.js'

export function photographer(head, hair) {
  hairline(head, hair, 4.4, -1, 1.046)
  head.oval(hair, 0, 10.66, -0.57, 7.23, 4.8, 7.37, 0, 20)
  moustache(head, 0x44342e)

  // Silver at the temples curls over the ear, then breaks into
  // shorter wisps across the darker hair at the nape.
  head.fabric = [0.57, 0, 0.53]
  for (const s of sides) {
    const grey = [0x67544a, 0xaa9585, 0xe4cbb2, 0x9d8a79, 0xc5b4a1, 0x7c6b61, 0x564441]
    for (let i = 0; i < grey.length; i++) {
      const u = i / 6
      const wave = Math.sin(i * 2.37 + s * 0.47)
      const rise = 0.55 * wave + 0.24 * s
      head.stroke(grey[i], [
        [s * 6.04, 4.35 + 6.98 * u, 4.56, 0.06],
        [s * (7.14 + 0.22 * wave), 6.85 + 5.35 * u, 3.82 - u, 0.62],
        [s * (8.21 + 0.21 * wave), 6.75 + 4.89 * u + rise, 1.58 - 0.85 * u, 1.15],
        [s * (8.13 - 0.24 * wave), 7.38 + 4.47 * u + rise, -1.91 - u, 0.92],
        [s * (7.12 - u), 7.58 + 3.91 * u + 1.16 * wave, -4.71, 0.58],
        [s * (5.74 - 1.3 * wave), 6.42 + 3.76 * u + wave, -6.71, 0.05],
      ], 0.74 + 0.19 * wave, [s, 0, 0.13], 0.56)
    }
    head.stroke(0xc7b7a6, [
      [s * 6.15, 8.26, 4.23, 0.05], [s * 7.72, 8.75, 3.19],
      [s * 8.53, 8.58, 1.22, 0.91], [s * 8.45, 9.28, -1.18, 0.84],
      [s * 7.65, 10.39, -3.16, 0.04],
    ], 0.23, [s, 0, 0], 0.63)
    // Short ends of the side part turn down behind each ear.
    for (let i = 0; i < 5; i++) {
      const wave = Math.sin(i * 4.4 + s)
      const u = i / 4
      head.stroke([0x66574f, 0x493b38, 0x837269, 0x534540, 0x6c5a51][i], [
        [s * 6.35, 5.39 + 8.51 * u, 0.42, 0.04],
        [s * (7.48 - 1.51 * u), 6.04 + 6.71 * u, -3.65 - u, 0.71],
        [s * (6.27 - 2.96 * u), 5.93 + 5.05 * u + wave, -5.29 - 2.35 * u, 1.08],
        [s * (5.51 - 3.52 * u + 0.68 * wave), 4.27 + 3.33 * u, -6.47 - 2.12 * u, 0.58],
        [s * (4.35 - 3.81 * u), 2.77 + 1.59 * u + wave, -6.52 - 1.57 * u, 0.04],
      ], 0.79 + wave * 0.22, [0.62 * s, 0, -1], 0.51)
    }
  }
  head.fabric = null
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
  // Carry both ends around the high collar. A broad leather pad over
  // the nape narrows to the strap as it rolls forward on each shoulder.
  const facing = [
    [-1, -0.21, 0x2f1917], [-0.91, 0.11, 0x61321e], [-0.8, 0.17, 0xd09655],
    [-0.66, 0.24, 0x6b3522], [0.47, 0.32, 0x713a25], [0.73, 0.19, 0x663826],
    [0.83, 0.16, 0xbf8853], [1, -0.06, 0x45231c], [0.72, -0.41, 0x39221c],
    [-0.8, -0.48, 0x321b13],
  ]
  const hide = [0.48, 0.04, 0.26]
  body.fabric = hide
  body.grid(41, facing.length, (i, j) => {
    const a = (i / 20 - 1) * 1.79
    const [u, rise, color] = facing[j]
    const back = Math.max(0, Math.cos(a))
    const width = 0.91 + 1.12 * back
    const y = 34.1 - 0.78 * back + width * u
    const radial = rise - 0.35 * u
    return body.vertex(color, (7.44 + radial) * Math.sin(a), y, -(7.19 + radial) * Math.cos(a))
  }, true, true)
  // Doubled leather and a pair of brass studs at the strap returns.
  for (const side of sides) {
    const loop = (u, dy, lift) => {
      const a = side * (1.04 + u)
      return [(7.44 + lift) * Math.sin(a), 33.71 + dy, -(7.19 + lift) * Math.cos(a)]
    }
    body.panel(0x4c251c, [-1.24, -0.87, 0.72, 1.32].map(h =>
      [-0.19, -0.14, 0.08, 0.16].map((u, i) =>
        [...loop(u, h, 0.45 - 0.24 * h), [0.49, 1.27, 1, 0.66][i]]),
    ))
    body.fabric = [0.3, 0.54, 0.08]
    for (const u of [-0.1, 0.075]) body.oval(0xe7b05f, ...loop(u, 0.01, 0.51), 0.36, 0.39, 0.36, 0, 6)
    body.fabric = hide
  }

  const rows = 26
  const seam = [
    [-1, 0, 0x301d19], [-0.87, 0.26, 0xaa7242], [-0.71, 0.3, 0x583229],
    [0.71, 0.3, 0x583229], [0.87, 0.26, 0x97623d], [1, 0, 0x291919],
    [0.76, -0.22, 0x381f1c], [-0.76, -0.22, 0x381f1c],
  ]
  leather.fabric = [0.54, 0.08, 0.28]
  for (const side of sides) {
    body.stroke(0x643627, [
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
  body.fabric = null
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
