import * as T from 'three'
import { Section, pigmentMap } from './porter-mesh.js'
import { makeShadow } from './porter.js'
import { world, clamp } from './navigation.js'

// +Z along the nose. Ground contacts and the shoulders are independent,
// so the spine can tilt when the cat folds its hind legs under itself.
export function catModel(scene, scale, ginger) {
  const coat = ginger ? 0xad592e : 0x353341
  const dark = ginger ? 0x5f2814 : 0x130f18
  const bib = 0xd7cab3
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    map: pigmentMap(),
    roughness: 0.93,
    side: T.DoubleSide,
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: T.ReplaceStencilOp,
  })
  const root = new T.Group()
  root.name = ginger ? 'The library tabby' : 'The cat of 4B'
  scene.add(root)
  root.scale.setScalar(scale)
  const joint = (parent, name, ...p) => new Section(parent, material, name, ...p)
  const body = joint(root, 'Spine')
  body.stroke(
    coat,
    [
      [0, 0, -9, 0.6],
      [0, 0, -6, 1.06],
      [0, -0.35, 0, 0.92],
      [0, 0.12, 5, 1],
      [0, 1.3, 8, 0.71],
    ],
    4.63,
    [1, 0, 0],
    0.84,
    ginger ? 28 : 16,
    ginger ? 48 : 12,
  )
  body.oval(coat, 0, 0.25, -7.15, 4.07, 4.38, 3.94, 0, 22)
  if (ginger) {
    // Follow the shoulders around the flanks. Dye the stripes into the
    // same surface so the profile stays smooth when the spine bows.
    const { smoothstep } = T.MathUtils
    for (let i = 0; i < body.vertices.length; i += 3) {
      const x = body.vertices[i], y = body.vertices[i + 1], z = body.vertices[i + 2]
      const fall = Math.atan2(Math.abs(x), y + 0.14)
      const rake = z - 0.67 * fall * fall + 0.13 * x + 0.19 * Math.sin(z * 1.6 + 3 * fall)
      const edge = Math.sin(2.22 * rake) + 0.38 * Math.sin(4.4 * rake - fall)
      const stripe = smoothstep(edge, -0.33, 0.69)
      const tips = 1 - smoothstep(fall + 0.22 * Math.cos(2.58 * z + x), 1.08, 2.22)
      const ridge = 1 - smoothstep(fall, 0, 0.52)
      const fleck = Math.sin(x * 11.24 + 4.6 * z + y)
      const gingerLight = 1.23 + 0.15 * fleck + 0.38 * smoothstep(fall, 1.26, 2.86)
      const glow = gingerLight * (1 - 0.73 * stripe * tips) * (1 - 0.46 * ridge)
      body.pigment[i] *= glow
      body.pigment[i + 1] *= glow * (1 + 0.28 * tips)
      body.pigment[i + 2] *= glow
    }
  } else {
    // Break up the dark coat with strokes along the shoulder blades.
    for (let i = 0; i < body.vertices.length; i += 3) {
      const x = Math.abs(body.vertices[i]), y = body.vertices[i + 1], z = body.vertices[i + 2]
      const sweep = z + 2.4 * x
      const streak = Math.max(0, Math.sin(sweep * 1.45 + y * 0.71)) ** 3
      const sheen = clamp((y + 1.6) / 5, 0, 1) * (0.34 + 0.6 * streak)
      body.pigment[i] *= 0.88 + sheen
      body.pigment[i + 1] *= 0.86 + sheen
      body.pigment[i + 2] *= 0.9 + 1.22 * sheen
    }
  }
  body.oval(bib, 0, -1.32, 6.41, 2.86, 3.78, 2.41)
  body.stroke(
    coat,
    [
      // The neck starts inside the chest and swells as it leaves it. It
      // began wider than the body, and its rim stood out as a hard band
      // round the chest under the collar.
      [0, -0.5, 5.4, 0.8],
      [0, 0.6, 6.7, 0.98],
      [0, 2.64, 8],
      [0, 4.4, 9.71, 0.78],
    ],
    3.39,
    undefined,
    1,
    16,
  )

  // Overlap the chest with tapered locks that follow the neck into a bow.
  const guard = ginger ? 0xe5904b : 0x65586b
  const cream = 0xffe5bb
  for (const s of [-1, 1]) {
    body.stroke(bib, [
      [0.72 * s, 0.76, 10.31, 0.6],
      [1.03 * s, -1.01, 9.46],
      [1.19 * s, -2.45, 8.29, 0.85],
      [s > 0 ? 1.37 : -0.81, -4.94, 7.1, 0.04],
    ], 1.46, [0, -0.58, 1], 0.58, 8)
    body.stroke(cream, [
      [s * 1.52, 0.26, 10.03, 0.22],
      [s * 2.03, -0.77, 9.28],
      [s * 2.95, -2.76, 7.42, 0.02],
    ], 0.73, [0.4 * s, -0.61, 1], 0.46)
    body.stroke(guard, [
      [s * 2.36, 1.36, 9.45, 0.08],
      [s * 2.92, 0.1, 8.24],
      [s * 3.68, -1.73, 6.8, 0.05],
    ], 0.64, [s, 0, 0.48], 0.47)
  }
  body.stroke(cream, [
    [0, 0.57, 10.8, 0.55],
    [0.13, -1.16, 9.9],
    [-0.24, -3.32, 8.13, 0.8],
    [-0.54, -5.19, 6.45, 0.03],
  ], 1.15, [0, -0.62, 1], 0.5, 8)
  // The collar circles the neck at the neck's own slant, joined at the
  // nape, with the tag hanging from its lowest point under the chin.
  body.stroke(
    0x8f3220,
    Array.from({ length: 19 }, (_, n) => {
      const a = Math.PI / 2 + (n / 16) * 2 * Math.PI
      return [3.42 * Math.cos(a), 3.07 + 2.38 * Math.sin(a), 8.26 - 2.45 * Math.sin(a)]
    }),
    0.5,
    undefined,
    1,
    8,
  )
  const tag = joint(body, 'Collar tag', 0, 0.64, 10.93)
  tag.stroke(0xe8a648, [[0, 0.18, 0], [0, -0.33, 0.28], [0, -1.07, 0.31]], 0.19)
  tag.oval(0x703723, 0, -1.38, 0.32, 0.91, 0.95, 0.24, 0, 10)
  tag.oval(0xf3bb51, 0, -1.36, 0.43, 0.80, 0.82, 0.25, 0, 10)
  tag.oval(0xffefab, -0.23, -0.99, 0.64, 0.43, 0.23, 0.08, 0.34, 8)

  const head = joint(body, 'Head', 0, 4.55, 9.86)
  const eyes = joint(head, 'Blink', 0, 0.52, 0)
  const look = catEyes(eyes, ginger)
  head.oval(coat, 0, 0.29, 0, 4.22, 3.73, 3.87, 0, 20)
  head.oval(bib, 0, -1.86, 2.35, 1.66, 1.01, 1.68)
  const ears = []
  for (const side of [-1, 1]) {
    const ear = joint(head, 'Ear', side * 2.5, 2.44, 0.12)
    ear.loft(
      coat,
      [
        [-0.9, 1.97, 1.41],
        [0.52, 1.87, 1.19],
        [3.84, 0.15, 0.25, -0.52, 1.4, side * 1.09],
      ],
      10,
    )
    // The ear lining and guard hairs fold with the ear under a raised paw.
    ear.panel(ginger ? 0xcd6c59 : 0xbe7367, [
      [[-1.26, 0.38, 1.06], [0, 0.13, 1.38, 0.45], [1.26, 0.38, 1.06]],
      [[side * 0.4 - 0.84, 1.82, 0.65], [side * 0.42, 1.73, 0.81, 0.77], [side * 0.4 + 0.84, 1.82, 0.65]],
      [[side * 0.88 - 0.09, 3.25, 0.02], [side * 0.88, 3.26, 0.06], [side * 0.88 + 0.09, 3.25, 0.02]],
    ])
    ear.stroke(guard, [
      [-1.51 * side, 0.17, 0.95, 0.33],
      [-0.46 * side, 1.68, 0.74],
      [1.09 * side, 3.91, -0.49, 0.02],
    ], 0.28)
    for (const i of [0, 1])
      ear.stroke(ginger ? cream : 0xbca893, [
        [side * (0.95 - 0.36 * i), 0.07, 1.11, 0.21],
        [side * (0.78 - 0.43 * i), 0.64, 1.26],
        [side * (0.37 - 0.78 * i), 1.83 - 0.58 * i, 1.05, 0.02],
      ], 0.22)
    for (const i of [0, 1])
      head.stroke(i ? coat : guard, [
        [side * 2.58, 0.3 - i, 2.52, 0.28],
        [side * 3.43, -0.58 - 0.66 * i, 1.92],
        [side * (4.61 - 0.25 * i), -0.81 - 1.08 * i, 0.29, 0.035],
      ], 0.83, [side, 0, 0.7], 0.56)
    ears.push(ear)
    head.oval(coat, side * 2.05, -0.69, 1.67, 1.98, 1.72, 1.72)
    head.oval(bib, side * 0.84, -1.2, 3.45, 1.31, 1.02, 1.19)
    for (const [x, y, z] of [[1.14, -0.99, 4.57], [1.28, -1.43, 4.51], [1.59, -1.19, 4.41]])
      head.oval(0x604232, side * x, y, z, 0.104, 0.087, 0.091, 0, 5)
    for (let i = -1; i <= 1; i++)
      head.stroke(
        0xe2c5a6,
        [
          [1.47 * side, -1.31 + i * 0.25, 4.12],
          [3.8 * side, -1.03 + i * 0.61, 4],
          [6.55 * side, -1.56 + i * 0.95, 3, 0.05],
        ],
        0.099,
      )
  }
  // Let the forehead bars follow the dome all the way to the nape.
  // The pale blaze on the apartment cat narrows between the eyes.
  const brow = (side, path, color, radius) => {
    const points = path.map(([x, a, width]) => {
      const f = Math.sqrt(1 - (x / 4.22) ** 2)
      return [
        side * x,
        0.29 + (ginger ? 3.53 : 3.65) * f * Math.sin(a),
        (ginger ? 3.67 : 3.82) * f * Math.cos(a),
        width,
      ]
    })
    head.stroke(color, points, radius, undefined, 1, 5)
  }
  for (const side of [-1, 1]) {
    if (ginger) {
      brow(
        side,
        [
          [0.02, 0.63, 0.85],
          [0.58, 0.44, 0.84],
          [0.76, 0.76, 1.15],
          [0.68, 1.13, 1.18],
          [0.55, 1.59, 0.91],
          [0.37, 2.02, 0.84],
          [0.35, 2.46, 0.26],
        ],
        0x783219,
        0.33,
      )
      brow(
        side,
        [
          [1.34, 0.36, 0.1],
          [1.92, 0.56, 1.06],
          [2.23, 1.04, 0.24],
        ],
        0x73341a,
        0.32,
      )
    } else {
      brow(
        side,
        [
          [0.44, -0.15, 1],
          [0.24, 0.15, 0.91],
          [0.02, 0.57, 0.06],
        ],
        bib,
        0.37,
      )
      brow(
        side,
        [
          [1.1, 0.44, 0.09],
          [1.92, 0.62, 0.91],
          [2.69, 0.66, 0.12],
        ],
        0x574959,
        0.24,
      )
    }
    for (const y of [-0.32, -0.93]) {
      head.stroke(
        ginger ? dark : 0x514654,
        [
          [2.38 * side, y, 3.26, 0.08],
          [3.35 * side, y - 0.17, 2.86, 1],
          [3.99 * side, y + 0.04, 1.81, 0.13],
        ],
        0.22,
        undefined,
        1,
        5,
      )
    }
    head.stroke(
      dark,
      [
        [0, -0.74, 4.62],
        [0, -1.19, 4.46],
        [0.47 * side, -1.52, 4.54, 0.27],
      ],
      0.085,
    )
  }
  head.loft(
    ginger ? 0xb2564a : 0xa65e56,
    [
      [-0.98, 0.13, 0.13, 4.69],
      [-0.45, 0.66, 0.33, 4.57],
      [-0.34, 0.54, 0.24, 4.53],
    ],
    10,
  )
  const tongue = joint(head, 'Grooming tongue', 0, -1.66, 4.13)
  tongue.loft(
    0xf19385,
    [
      [-1.7, 0.21, 0.13, 0.73],
      [-1.45, 0.49, 0.22, 0.69],
      [-0.58, 0.55, 0.22, 0.57],
      [0, 0.36, 0.23, 0],
    ],
    8,
  )
  // Follow the original chain with one skin. Adjacent bends share a ring
  // halfway between their orientations, including at the tight seated curl.
  const plume = joint(body, 'Tail', 0, 1.3, -9.48)
  const bends = Array.from({ length: 9 }, () => new T.Euler())
  const sections = 10
  const rings = Array.from({ length: 19 }, (_, i) => [1.1 * i, 1.32 - 0.028 * i])
  rings.push([20.45, 0.65], [21.03, 0.4], [21.28, 0.06])
  const circles = []
  plume.grid(
    rings.length,
    sections,
    (i, j, angle) => {
      const [h, radius] = rings[i]
      const r = radius * (1 + 0.053 * Math.cos(3 * angle + h * 0.68))
      const x = r * Math.sin(angle),
        z = r * Math.cos(angle)
      const band = ginger && (i % 6 === 3 || i % 6 === 4 || i >= 18)
      circles.push(new T.Vector3(x, 0, z))
      return plume.vertex(band ? dark : coat, x, h, z, 1 + 0.16 * Math.sin(4 * angle + h * 0.34))
    },
    true,
    true,
  )
  // The undeformed mesh points up. Include every direction of the curl.
  plume.geometry.boundingSphere = new T.Sphere(new T.Vector3(), 22)
  const centre = new T.Vector3(),
    offset = new T.Vector3()
  const facing = new T.Quaternion(),
    ring = new T.Quaternion(),
    delta = new T.Quaternion()
  function bendTail() {
    const geo = plume.geometry
    const p = geo.attributes.position
    centre.set(0, 0, 0)
    facing.identity()
    for (let i = 0; i < rings.length; i++) {
      if (i > 0) centre.add(offset.set(0, rings[i][0] - rings[i - 1][0], 0).applyQuaternion(facing))
      ring.copy(facing)
      if (i % 2 === 0 && i < bends.length * 2) {
        facing.multiply(delta.setFromEuler(bends[i / 2]))
        ring.slerp(facing, i === 0 ? 1 : 0.5)
      }
      for (let j = 0; j < sections; j++) {
        const k = i * sections + j
        offset.copy(circles[k]).applyQuaternion(ring).add(centre)
        p.setXYZ(k, offset.x, offset.y, offset.z)
      }
    }
    p.needsUpdate = true
    geo.computeVertexNormals()
  }
  const [pad, cast] = makeShadow(root)
  pad.scale.set(0.34, 0.72, 1)
  pad.material.opacity = 0.79
  cast.scale.set(0.36, 0.87, 1)
  cast.position.set(-3, 0.62, 4)
  cast.material.opacity = 0.42
  const legs = []
  for (const front of [false, true])
    for (const side of [-1, 1]) {
      const upper = joint(root, front ? 'Shoulder' : 'Haunch')
      const lower = joint(root, 'Shin')
      const paw = joint(root, 'Sock')
      // Round enough that the rump and thigh show no facets in outline.
      upper.oval(coat, 0, -0.43, 0, front ? 1.54 : 2.13, 0.75, front ? 1.93 : 3.21, 0, 20)
      // The shin swells to a rounded joint under the upper leg and
      // narrows to a slim ankle above the paw. It was a plain tube whose
      // open top showed as a cut rim.
      const shin = [
        [-1, 0.74, 0.82],
        [-0.8, 0.8, 0.9],
        [-0.45, 0.98, 1.12],
        [-0.1, 1.24, 1.42],
        [0.05, 1.3, 1.46],
        [0.13, 0.95, 1.05],
        [0.17, 0.3, 0.32],
      ]
      lower.loft(coat, shin, 14)
      if (ginger)
        for (const y of [-0.68, -0.4]) {
          const k = shin.findIndex((v) => v[0] > y),
            u = (y - shin[k - 1][0]) / (shin[k][0] - shin[k - 1][0])
          const w = shin[k - 1][1] + (shin[k][1] - shin[k - 1][1]) * u + 0.035,
            d = shin[k - 1][2] + (shin[k][2] - shin[k - 1][2]) * u + 0.035
          lower.loft(
            dark,
            [
              [y - 0.05, w - 0.06, d - 0.06],
              [y - 0.03, w, d],
              [y + 0.03, w, d],
              [y + 0.05, w - 0.06, d - 0.06],
            ],
            14,
          )
        }
      paw.oval(bib, 0, 0.96, 0.28, 1.17, 0.81, 1.65)
      paw.oval(bib, 0, 1.63, -0.2, 0.99, 1.36, 1.06)
      // The middle toes reach past the outer pair. The soles turn out during grooming.
      const leather = ginger ? 0xc57465 : 0x754758
      const sole = (x, z, w, d) =>
        paw.loft(
          leather,
          [
            [0.03, 0.01, 0.01, z, 0.91, x],
            [0.07, w * 0.82, d * 0.82, z, 0.97, x],
            [0.18, w, d, z, 1, x],
            [0.36, 0.01, 0.01, z, 1, x],
          ],
          8,
        )
      sole(0, 0.29, 0.66, 0.64)
      for (const sign of [-1, 1]) {
        sole(sign * 0.41, -0.11, 0.38, 0.43)
        paw.oval(bib, sign * 0.305, 0.76, 1.49, 0.436, 0.646, 0.83, 0, 10)
        paw.oval(bib, sign * 0.797, 0.72, 1.23, 0.39, 0.58, 0.737, 0, 10)
        sole(sign * 0.315, 1.6, 0.245, 0.37)
        sole(sign * 0.81, 1.29, 0.224, 0.32)
      }
      const contact = pad.clone()
      contact.material = pad.material.clone()
      contact.scale.set(0.085, 0.131, 1)
      root.add(contact)
      legs.push({ front, side, upper, lower, paw, contact })
    }
  root.traverse((m) => {
    if (m instanceof Section) m.finish()
  })
  // A bone hangs along its own -y. Only the washing forearm leaves the
  // plane of its leg, to bring the paw in under the chin.
  function bone(part, x, y, z, dy, dz, dx = 0) {
    const length = Math.hypot(dx, dy, dz)
    part.position.set(x, y, z)
    part.rotation.x = Math.atan2(-dz, -dy)
    part.rotation.z = Math.asin(dx / length)
    part.scale.y = length
  }
  const pulse = (u) => (u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 2 : 0)
  return ({ position, yaw, stride, pace, sit, gaze, attention, time: t, wash = 0, washTime = 0, washSide = 1, stretch = 0 }) => {
    root.position.set(...world(position))
    root.rotation.y = yaw
    // Washing: a run of licks at the lifted forepaw, then two passes of
    // the paw over the cheek with the head pressed into each one.
    const lick = wash * clamp(washTime / 0.3, 0, 1) * clamp((2.3 - washTime) / 0.3, 0, 1) * Math.sin(washTime * 11.4)
    tongue.visible = lick > 0.08 && wash > 0.86
    tongue.scale.y = 0.08 + 0.52 * Math.max(0, lick)
    tongue.rotation.z = 0.53 * washSide
    const wipe = wash * (pulse((washTime - 2.45) / 0.8) + pulse((washTime - 3.3) / 0.8))
    // The bow: forepaws walked out in front, chest to the floor, rump and
    // tail left high.
    const bow = stretch * stretch * (3 - 2 * stretch)
    body.position.set(
      0.32 * pace * Math.sin(stride) - 0.34 * wash * washSide,
      12.26 - 3.36 * sit - 1.5 * bow + 0.43 * pace * Math.cos(2 * stride) + 0.13 * Math.sin(t * 2.54),
      0,
    )
    body.rotation.x = -0.47 * sit + 0.4 * bow + 0.033 * pace * Math.cos(stride)
    body.scale.z = 1 + 0.05 * bow
    body.rotation.y = 0.046 * Math.sin(stride) * pace
    // Swing behind each stride, hanging farther forward in a stretch.
    // The washing paw nudges the disc to the opposite side.
    tag.rotation.set(
      -0.14 - 0.34 * bow - 0.09 * pace * Math.cos(2 * stride - 0.87),
      0.18 * gaze - 0.41 * wash * washSide + 0.18 * pace * Math.cos(stride),
      0.47 * pace * Math.sin(stride - 0.68) - 0.96 * wash * washSide + 0.06 * lick,
    )
    head.rotation.set(
      -body.rotation.x + (0.077 * Math.sin(t * 2.36) - 0.36 * attention) * (1 - wash) + 0.26 * pace,
      gaze * (1 - wash),
      (0.057 * Math.sin(t * 1.31) + 0.14 * attention * Math.sin(2 * t)) * (1 - wash),
    )
    head.rotation.x += 0.5 * wash + 0.07 * lick + 0.12 * wipe - 0.22 * bow
    head.rotation.y += washSide * (0.14 * wash + 0.2 * wipe)
    head.rotation.z -= washSide * (0.1 * wash + 0.3 * wipe)
    look(t, gaze * (1 - wash), attention, sit, wash, wipe, bow, washSide)
    // Draw the ears forward on a call. Only the ear under the passing
    // paw folds away, returning a little later than the cheek.
    ears.forEach((ear, i) => {
      const side = i ? 1 : -1
      const twitch = Math.exp(-1 * ((((t + 0.18 * i) % 3.87) - 1.6) / 0.16) ** 2)
      const fold = side === washSide ? wash * (pulse((washTime - 2.51) / 0.84) + pulse((washTime - 3.36) / 0.84)) : 0
      const listen = attention * (1 - wash)
      ear.rotation.set(
        0.22 * listen - 0.42 * fold - 0.18 * twitch,
        side * (0.28 + 0.81 * twitch - 0.25 * listen + 0.4 * fold) + 0.3 * gaze * listen,
        side * (0.13 * listen - 0.51 * fold - 0.17 * bow - 0.15 * twitch)
      )
    })
    // Seated, the tail drops to the floor behind the haunch, levels out
    // over its first joints and then curls round the flank, with only
    // its tip flicking now and then. The pitch comes first and the curl
    // after, so the curl stays in the plane of the floor.
    const still = 1 - 0.8 * sit
    const flick = sit * Math.max(0, Math.sin(t * 1.3)) ** 6
    bends.forEach((turn, i) => {
      turn.x = i
        ? 0.079 * (1 - sit) +
          0.147 * still * Math.sin(t * 2 - i * 0.41) +
          (i < 4 ? 0.34 * sit : 0) +
          (i > 6 ? 0.3 * flick : 0)
        : -0.92 + 0.48 * attention * (1 - sit) - 1.2 * sit + 0.55 * bow
      turn.z = i
        ? 0.144 * still * Math.sin(t * 2.14 - i * 0.44) + sit * (i < 3 ? 0 : i < 6 ? 0.9 : 0.1)
        : 0.56 * (1 - sit) * Math.sin(t * 1.79)
    })
    bendTail()
    for (const { front, side, upper, lower, paw, contact } of legs) {
      // Four-beat lateral walk. Recover the lifted paw faster than stance.
      const cycle = (stride / (2 * Math.PI) + (side > 0 ? 0.5 : 0) + (front ? 0.78 : 0)) % 1
      const swing = clamp((cycle - 0.59) / 0.41, 0, 1)
      const reach = cycle < 0.59 ? 0.5 - cycle / 0.59 : -0.5 + swing * swing * (3 - 2 * swing)
      // The toes trail the wrist at lift-off and extend before touchdown.
      const arc = Math.sin(Math.PI * swing)
      const ankle = pace * 3.05 * arc ** 1.5
      const roll = pace * arc * (front ? 0.43 : 0.34) * Math.cos(Math.PI * swing)
      // Seated, the forepaws stand under the shoulders with the legs
      // nearly straight, rather than braced out in front.
      const z = (front ? 6.8 : -7) + pace * 13.5 * reach + sit * (front ? -1.1 : 3.42) + bow * (front ? 3.6 : -0.6)
      const x = side * (front ? 2.05 : 2.58)
      const y = body.position.y + (front ? 3.5 : -3.5) * sit + (front ? -2.3 : 2.3) * bow
      const hip = front ? 5.9 : -6.6
      const knee = (z + hip) * 0.5 + (front ? -1 : 1) * (1.7 + ankle * 0.57 + sit * (front ? -0.8 : 0.96))
      const jointY = ankle + 1.44 + 0.48 * (y - ankle - 1.44)
      // One forepaw washes. Its elbow stays by the chest
      // while the forearm folds up, and the paw turns sole to the face.
      const lift = front && side === washSide ? wash : 0
      const mix = (a, b) => a + (b - a) * lift
      const turn = mix(roll, -2.2 - 0.35 * wipe)
      const px = mix(x, side * (0.75 + 1.75 * wipe)),
        py = mix(ankle, 12.5 + 0.28 * lick + 2.5 * wipe),
        pz = mix(z, 11.5 - 0.1 * lick - 0.5 * wipe)
      const ey = mix(jointY, 8.4),
        ez = mix(knee, 8.2)
      bone(upper, x, y, hip, ey - y, ez - hip)
      bone(lower, x, ey, ez, py + 1.32 * Math.cos(turn) - ey, pz + 1.32 * Math.sin(turn) - ez, px - x)
      paw.position.set(px, py, pz)
      paw.rotation.x = turn
      const rise = ankle / 3.05
      contact.position.set(x, 0.23, z + 0.42)
      contact.visible = lift < 0.99
      contact.material.opacity = 0.79 * (1 - lift) * (1 - 0.81 * rise)
      contact.scale.set(0.085 + 0.036 * rise, 0.131 + 0.045 * rise, 1)
    }
  }
}

// Two curved eyes share one mesh. Move the lids over the iris while the
// pupil and the reflected point of light keep their shape beneath it.
function catEyes(eyes, ginger) {
  const { smoothstep } = T.MathUtils
  const ink = new T.Color(0x181019)
  const iris = new T.Color(ginger ? 0xc5ed94 : 0xffc345)
  const glint = new T.Color(0xfff7dd).multiplyScalar(2.15)
  const tint = new T.Color()
  const rows = 13, cols = 23
  const samples = []
  for (const side of [-1, 1]) {
    eyes.grid(rows, cols, (i, j) => {
      const x = (2 * j / (cols - 1) - 1) * 1.06
      const v = (i - 1) / (rows - 3)
      const arch = Math.max(0, 1 - (x / 1.06) ** 2) ** 0.59
      const z = 4.14 - 0.41 * x * x - 0.29 * side * x
      const edge = j === 0 || j === cols - 1
      const rim = i === 0 || i === rows - 1
      const socket = edge || rim
      const index = eyes.vertex(ink, side * 1.78 + x, v - 0.5, z)
      samples.push({ index, x, side, v, z, arch, socket, rim })
      return index
    }, false)
  }
  eyes.geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 3.7), 3.6)
  return (t, gaze, attention, sit, wash, wipe, bow, washSide) => {
    const cycle = t % 4.38 - 2.57
    // A soft, lingering blink for the porter. The lower lid only rises
    // a little. During a wash, close the near eye as the paw passes.
    const linger = attention * sit
    const width = (cycle < 0 ? 0.105 : 0.16) + (cycle < 0 ? 0.10 : 0.19) * linger
    const blink = Math.exp(-((cycle / width) ** 2))
    const pupilWidth = 0.385 + 0.13 * attention
    const open = (1 - blink) * (1 - 0.56 * wash - 0.46 * bow)
    const { position, color } = eyes.geometry.attributes
    for (const { index, x, side, v, z, arch, socket, rim } of samples) {
      const cover = wipe * (side === washSide ? 1 : 0.62)
      const close = -0.16 + 0.13 * arch
      const gap = arch * (0.035 + 1.4 * open * (1 - cover))
      const y = close + gap * (v - 0.42) + (rim ? (v < 0 ? -0.13 : 0.22) : 0)
      position.setXYZ(index, side * 1.78 + x, y + 0.055 * x * side, z - 0.44 * y * y - (socket ? 0.38 : 0))
      tint.copy(ink)
      if (!socket) {
        const dx = (x + 0.045 * side - gaze * 0.16) / pupilWidth
        const dy = (y - 0.08 * attention) / 0.84
        const outside = smoothstep(dx * dx + dy * dy, 0.78, 1.33)
        const shine = (x - 0.17) ** 2 + (y - 0.26) ** 2
        tint.lerp(iris, outside).multiplyScalar(1.54 - 0.89 * y)
        tint.lerp(glint, 1 - smoothstep(shine, 0.012, 0.079))
        tint.lerp(ink, 1 - smoothstep(gap, 0.045, 0.20) * smoothstep(v, 0, 0.08) * (1 - smoothstep(v, 0.93, 1)))
      }
      color.setXYZ(index, tint.r, tint.g, tint.b)
    }
    position.needsUpdate = color.needsUpdate = true
    eyes.geometry.computeVertexNormals()
  }
}
