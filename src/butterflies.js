import * as T from 'three'
import { Section } from './porter-mesh.js'
import { world, point, clamp } from './navigation.js'
import { makeShadow } from './porter.js'

// Each waypoint is a ground position and a height above it. Perch clusters
// are local to the planting beds, sunny windows and the nursery mural.
const gardens = {
  greenhouse: [
    [250, 604, 54],
    [319, 605, 32],
    [392, 596, 48],
    [450, 566, 44],
    [470, 511, 60],
    [517, 466, 30],
  ],
  beekeeper: [
    [193, 365, 52],
    [251, 382, 42],
    [338, 397, 37],
  ],
  pears: [
    [124, 240, 50],
    [183, 267, 57],
    [244, 300, 42],
    [295, 314, 47],
  ],
  daycare: [
    [274, 483, 35],
    [355, 501, 51],
    [428, 489, 30],
    [512, 496, 54],
    [592, 495, 67],
  ],
  chapel: [
    [333, 571, 46],
    [415, 533, 48],
    [496, 479, 62],
  ],
}
const patterns = [0xf39232, 0xeecd87, 0x74c9da, 0xeeb95b, 0x96bacd, 0xe56e28]
const rim = 0x281a19
function insect(scene, scale, pigment) {
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.72,
    side: T.DoubleSide,
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: T.ReplaceStencilOp,
  })
  const root = new T.Group()
  root.scale.setScalar(scale)
  root.name = 'Butterfly'
  scene.add(root)
  const body = new Section(root, material, 'Thorax')
  body.oval(rim, 0, 0, 0, 0.48, 0.51, 3.08)
  const wings = []
  for (const side of [-1, 1]) {
    body.stroke(
      rim,
      [
        [0.21 * side, 0, 1.77],
        [0.6 * side, 0.2, 2.75],
        [1.52 * side, 0.55, 3.93],
      ],
      0.079,
    )
    const wing = new Section(body, material, 'Wing')
    wings.push(wing)
    for (const points of [
      [
        [0.1, -0.47],
        [4.95, -0.18],
        [5.9, -1.24],
        [5.69, -2.62],
        [4.99, -3.67],
        [3.45, -4.13],
        [2.36, -4.37],
        [1.41, -3.53],
        [0.38, -1.4],
      ],
      [
        [0.12, 0.15],
        [0.48, 1.44],
        [2.83, 3.55],
        [5.44, 4.85],
        [7.81, 5.06],
        [7.16, 2.64],
        [6.56, 0.79],
        [5.96, -0.64],
        [4.65, -1.13],
        [2.21, -0.66],
      ],
    ]) {
      const base = points[0]
      const at = ([x, z], k, h = 0) => [
        side * (base[0] + (x - base[0]) * k),
        0.11 * x + 0.04 * z + h,
        base[1] + (z - base[1]) * k,
      ]
      for (let i = 1; i < points.length - 1; i++) {
        const a = points[i],
          b = points[i + 1],
          f = a.map((v, j) => 0.94 * v + 0.06 * b[j]),
          g = b.map((v, j) => 0.94 * v + 0.06 * a[j])
        const edge = (p) => [...at(p, 1), 0.8]
        wing.panel(rim, [
          [at(a, 0.01), at(b, 0.01)],
          [edge(a), edge(b)],
        ])
        for (const h of [-0.09, 0.09]) {
          const tile = (p, k, shade) => [...at(p, k, h), shade]
          wing.panel(pigment, [
            [tile(f, 0.12, 0.63), tile(g, 0.13, 0.71)],
            [tile(f, 0.81, 1.64), tile(g, 0.88, 1.21)],
          ])
        }
        if (i !== 1) wing.oval(0xffe0ae, ...at(a, 0.89, 0.11), 0.19, 0.08, 0.24, 0, 6)
      }
    }
    wing.finish()
  }
  body.finish()
  const [shadow, long] = makeShadow(root)
  long.visible = false
  shadow.scale.set(0.34, 0.19, 1)
  return (x, y, h, yaw, bank, wing) => {
    root.position.set(...world(point(x, y)))
    body.position.y = h
    body.rotation.set(0.11, yaw, bank, 'YXZ')
    wings[0].rotation.z = -wing
    wings[1].rotation.z = wing
    shadow.material.opacity = 0.32 * Math.exp(-h / 57)
    shadow.position.x = 0.24 * h
    shadow.position.z = 0.19 * h
    shadow.rotation.z = yaw
  }
}
export function butterflies(scene, name, room) {
  const perches = gardens[name]
  if (!perches) return
  const s = room.playerScale
  const flyers = perches.map(([x, y, h], i) => {
    const pigment = name === 'chapel' || name === 'pears' ? 0xf4ddaa : patterns[i]
    const size = s * (0.83 + 0.17 * Math.sin(i * 51 + 2))
    return { x, y, h, i, size, pose: insect(scene, size, pigment), rise: 0, lateral: 0, phase: i * 11.27 }
  })
  let t = 0,
    initialized = false
  return (dt, p, reduced) => {
    if (initialized && reduced) return
    initialized = true
    t += reduced ? 0 : dt
    for (const f of flyers) {
      const { x, y, h, i, size } = f
      const u = t * (0.82 + 0.12 * Math.cos(i * 9)) + 3.76 * i
      const flutter = 0.5 + 0.5 * Math.sin(u * 0.74)
      const rest = clamp(1.75 * (flutter - 0.19), 0, 1)
      const dx = (x - p.x) / s,
        dz = (y - p.y) / (0.425 * s)
      const range = p.h === 0 ? Math.hypot(dx, dz) : Infinity
      const startle = clamp((98 - range) / 48, 0, 1)
      const k = reduced ? 0 : 1 - Math.exp(-(startle > f.rise ? 4.6 : 0.74) * dt)
      f.rise += (startle - f.rise) * k
      f.lateral += (Math.tanh(0.042 * dx) * startle - f.lateral) * k
      const flying = rest + f.rise * (1 - rest)
      const px = x + s * (36 * f.lateral + flying * (22 * Math.sin(u) + 12 * Math.sin(1.86 * u)))
      const py = y + s * flying * (12 * Math.sin(1.26 * u) + 4 * Math.sin(u * 3.37))
      const height = h + 61 * f.rise + flying * (18 * Math.sin(1.75 * u) + 5 * Math.cos(u * 5.54))
      if (!reduced) f.phase += dt * (6 + flying * (28 + 5 * Math.cos(i * 12) + 6 * Math.sin(u * 2)))
      const beat = Math.sin(f.phase)
      const yaw = u + 0.57 * Math.sin(u * 2.1)
      f.pose(
        px,
        py,
        (height * s) / size,
        yaw,
        0.42 * Math.sin(2.31 * u),
        1.15 - 0.68 * flying + (0.11 + 0.64 * flying) * beat,
      )
    }
  }
}
