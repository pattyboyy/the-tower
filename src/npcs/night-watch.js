import { Sphere, Vector3 } from 'three'
import { capVisor, stripe, ink, sin, cos, PI, sides } from './workshop.js'

// Dag's peaked service cap. A little fullness on either side of the
// headband, a crease beneath the welt and a higher crown above the bill.
export function watchUniform(body, head, hair) {
  capVisor(head, ink, 8.06)
  head.loft(0x152233, [[10.51, 7.95, 8.47], [12.47, 8.13, 8.69]], 24)
  stripe(head, 0xbb894a, 10.48, 8.12, 8.72, 0.87)
  stripe(head, 0xffd487, 11.24, 8.16, 8.78, 0.17)
  const crown = [
    [11.7, 7.91, 8.58, 0, 0.59],
    [12.57, 8.34, 8.78, 0, 0.71],
    [14.32, 9.76, 9.64, 0.26],
    [14.82, 9.93, 9.84, 0.36],
    [15.19, 9.79, 9.7, 0.38],
    [15.49, 9.23, 9.18, 0.42],
    [15.84, 6.68, 6.9, 0.56],
    [16.14, 3.6, 3.74, 0.49],
    [16.22, 0.6, 0.6],
  ]
  function seam(a) {
    return 1.46 * cos(a) + 0.19 * sin(3 * a + 0.52) + 0.12 * sin(7 * a)
  }
  head.loft(0x20364b, crown, 32, (v, a, i) => {
    const lift = i < 2 ? i * 0.32 : Math.min(1, (8 - i) / 3)
    v[1] += lift * seam(a) + (i > 4 ? 0.24 * sin(3 * a) * lift : 0)
    v[3] *= 0.96 + 0.21 * cos(8 * a + i * 0.51) + 0.06 * sin(13 * a)
  })
  head.stroke(0x4f6474, Array.from({ length: 33 }, (_, i) => {
    const a = PI * i / 16
    return [9.93 * sin(a), 14.82 + seam(a), 0.36 + 9.84 * cos(a)]
  }), 0.17, [0, 1, 0], 1, 4)
  // Short, uneven hair below the band, silver at the temples.
  head.loft(hair, [
    [-0.44, 4.3, 1.9, -4.55, 0.64],
    [1.28, 6.19, 2.9, -4.8, 0.83],
    [4.68, 7.17, 3.55, -4.8],
    [7.31, 7.29, 3.71, -4.7],
    [10.34, 6.65, 3.13, -4.62, 0.67],
  ], 24, (v, a, row) => {
    if (!row) v[1] += 0.29 * cos(9 * a) + 0.19 * sin(5 * a)
    v[3] *= 0.94 + 0.21 * sin(12 * a + row * 0.72)
  })
  // The cap presses the part flat. Lift short waves over the nape,
  // leaving a little more grey above each of the receiver cups.
  head.fabric = [.54, -1, .48]
  const rows = [
    [10.52, 6.62, 3.04, .18], [9.23, 7.08, 3.52, .86],
    [7.26, 7.39, 3.72, 1], [5.51, 7.34, 3.64, .95],
    [3.41, 6.98, 3.39, .8], [1.35, 6.28, 2.99, .56],
    [-.71, 4.62, 2.18, .06],
  ]
  for (let i = -8; i <= 8; i++) {
    const a = i * .179 + .023 * cos(i * 4.7)
    const side = sin(a)
    const axis = [side, 0, -cos(a)]
    const thickness = .87 + .155 * sin(i * 2.37)
    const wave = rows.map(([y, w, depth, width], j) => {
      const t = j / 6
      const sweep = a + .23 * sin(t * 4.53 + .74 * side + .25 * sin(i)) + .079 * cos(6.9 * t + i * .76)
      return [
        w * sin(sweep),
        y + t * t * (1.64 * side * side + .71 * cos(i * 2.25)),
        -4.77 - depth * cos(sweep),
        width,
      ]
    })
    const grey = Math.abs(i) >= 5
    head.stroke(grey ? 0x51433c : i % 3 ? hair : 0x42312a, wave, thickness, axis, .63, 6, 10)
    if (!grey && i % 3 !== 1 && i !== -2) continue
    const glint = wave.map(([x, y, z, w], j) => {
      const r = .61 * thickness * w
      return [x + r * side, y, z - r * cos(a), w * (.54 + .49 * sin(j * 1.37 + i))]
    })
    head.stroke(grey ? 0xaea390 : 0x786251, glint, .145, axis, .66, 4, 8)
  }
  head.fabric = null
  // Raised back collar. A glimpse of the shirt separates it from his hair.
  body.loft(0x97a9b4, [[33, 5.52, 5.47], [37, 4.97, 4.92, 0.56]], 18)
  body.loft(0x1b2c3e, [
    [31.55, 9.8, 7.67, 0, 0.57], [32.4, 9.16, 7.39],
    [36.23, 6.24, 6.21, 0.31], [36.13, 5.49, 5.31, 0.42],
  ], 20, (v, a, i) => {
    if (i > 1) v[1] -= 4.51 * Math.max(0, cos(a)) ** 4
  })
  body.stroke(0x455f76, Array.from({ length: 17 }, (_, j) => {
    const a = PI * (0.46 + j * 0.0675)
    return [6.8 * sin(a), 35.58, 0.31 + 6.61 * cos(a)]
  }), 0.16, [0, 1, 0], 1, 4)
}

// The spring passes under a pad of waxed leather. The pleats tighten
// towards the sliders, leaving the middle broad enough to sit on the cap.
function springBand(m) {
  const brass = 0xad763f, leather = 0x4a3026
  const dome = x => 17.37 - 0.0091 * x * x
  const xs = [-9.68, -9.4, -8.55, -8, -7.72, -7.36, -6, -5, -4.1, -3.8, -2, 0]
  xs.push(...xs.slice(0, -1).reverse().map(x => -x))
  m.fabric = [0.48, 0.04, 0.5]
  m.grid(xs.length, 12, (i, j, a) => {
    const x = xs[i]
    const tuck = Math.abs(x) === 7.72 || Math.abs(x) === 4.1
    const width = 1.97 - 0.009 * x * x
    const y = dome(x) + 0.91 * cos(a) * (tuck ? 0.71 : 1)
    return m.vertex(leather, x, y, width * sin(a), tuck ? 0.64 : 1 + 0.28 * cos(a))
  }, true, true)
  for (const s of sides) {
    const edge = x => [x, dome(x) + 0.28, s * (1.89 - 0.009 * x * x)]
    m.stroke(0x99653d, xs.map(edge), 0.14, undefined, 1, 5, 20)
    m.fabric = [0.32, 0.51, 0.1]
    for (const f of sides) {
      m.stroke(0x8695a1, [
        [8.66 * s, 8.94, 0.71 * f], [9.7 * s, 10.82, 0.85 * f],
        [10.49 * s, 14.44, 0.91 * f], [10.3 * s, 15.78, 0.98 * f], [9.17 * s, 16.61, 0.94 * f],
      ], 0.32, undefined, 1, 6, 9)
    }
    m.oval(0x20262b, 9.92 * s, 12.15, 0, 0.72, 1.55, 1.67, -0.22 * s, 7)
    m.oval(brass, 10.41 * s, 12.34, 0, 0.48, 0.94, 1.31, -0.22 * s, 7)
    m.oval(0xe7bc79, 10.84 * s, 12.34, 0, 0.14, 0.37, 0.4, 0, 5)
    m.stroke(brass, [[s * 8.65, 16.58, -1.31], [s * 8.65, 17.55, 0], [s * 8.65, 16.58, 1.31]], 0.27, undefined, 1, 5, 6)
    m.fabric = [0.48, 0.04, 0.5]
  }
  m.fabric = null
}

export function earPlates(m) {
  springBand(m)
  for (const s of sides) {
    m.fabric = [0.41, 0.48, 0.08]
    // A single stamped shell, with the same cushioned rim on both sides.
    const rings = [
      [9.97, 2.93, 0x664834], [10.34, 2.98, 0x765636],
      [10.61, 2.76, 0xb2854a], [10.94, 2.29, 0xc28f50],
      [11.03, 2.09, 0x775136], [11.19, 0.12, 0x785b41],
    ]
    m.grid(rings.length, 12, (i, j, a) => {
      const [x, radius, tone] = rings[i]
      return m.vertex(tone, s * x, 5 - s * radius * sin(a), 0.94 * radius * cos(a))
    }, true, true)
    for (const k of sides) {
      m.oval(0x17151a, s * 11.23, 5 + k * 0.56, 0, 0.12, 0.22, 1.19, 0, 6)
      m.oval(0xffdc96, s * 11.1, 5 + k * 1.68, 0, 0.24, 0.26, 0.26, 0, 7)
    }
    m.fabric = null
  }
}

// Bend the lead between the moving receiver and a fixed clip on the
// shoulder. Work in torso space so the whole run moves with his breathing.
export function radioLead(part, body, head, receiver) {
  receiver.stroke(0x161d22, [[10.2, 3.7, -1.53], [10.2, 1.4, -1.85]], 0.76)
  receiver.oval(0xc9894a, 10.2, 1.61, -1.85, 0.8, 0.41, 0.83, 0, 6)
  body.oval(ink, 7.7, 27.2, -8.35, 1.64, 2.26, 1.32, 0, 8)
  body.oval(0xd49956, 7.7, 27.2, -9.54, 1.24, 0.63, 0.39, 0, 6)
  const cord = part(body, 'Headset lead')
  const n = 76
  const profile = Array.from({ length: n + 1 }, (_, i) => {
    const edge = Math.min(i, n - i)
    // Spread the middle turns so the wire clears itself on the inside bend.
    const f = i / n - 0.055 * sin(2 * PI * i / n)
    const q = Math.max(0, Math.min(1, (edge - 8) / 8))
    const r = q * q * (3 - 2 * q)
    const a = 2 * PI * (i - 8) / 10
    return { f, u: r * cos(a), v: r * sin(a), gauge: edge < 4 ? 0.57 : 0.385 }
  })
  const ring = Array.from({ length: 6 }, (_, i) => [cos(PI * i / 3), sin(PI * i / 3)])
  cord.fabric = [0.32, 0.06, 0.18]
  cord.grid(n + 1, 6, (i) => {
    const ferrule = i === 2 || i === 3 || i === n - 2 || i === n - 3
    return cord.vertex(ferrule ? 0xc98b46 : 0x354652, 0, 0, 0)
  })
  cord.fabric = null
  cord.geometry.boundingSphere = new Sphere(new Vector3(7, 34, 0), 24)
  const start = new Vector3(), last = new Vector3()
  const end = new Vector3(7.7, 27.2, -9.12)
  const bend = new Vector3(4.93, -0.93, -4.19)
  const centres = profile.map(() => new Vector3())
  const axis = new Vector3(), normal = new Vector3(), side = new Vector3()
  const tangent = new Vector3(), radial = new Vector3()
  return () => {
    start.set(10.2, 1.41, -1.85).multiply(head.scale).applyQuaternion(head.quaternion).add(head.position)
    if (last.equals(start)) return
    last.copy(start)
    // Wind around the bowed run. Narrow the coil as the distance to the
    // clip grows, leaving a short straight tail at either ferrule.
    axis.subVectors(end, start)
    normal.crossVectors(axis, bend).normalize()
    const radius = 1.11 - 0.013 * (axis.length() - 11)
    for (let i = 0; i <= n; i++) {
      const { f, u, v } = profile[i]
      tangent.copy(axis).addScaledVector(bend, 4 - 8 * f)
      side.crossVectors(tangent, normal).normalize()
      centres[i].lerpVectors(start, end, f).addScaledVector(bend, 4 * f * (1 - f))
        .addScaledVector(normal, u * radius).addScaledVector(side, v * radius)
    }
    // Carry the tube frame along the helix to keep its gauge on turns.
    const { position, normal: normals } = cord.geometry.attributes
    for (let i = 0; i <= n; i++) {
      const p = centres[i]
      tangent.subVectors(centres[Math.min(n, i + 1)], centres[Math.max(0, i - 1)]).normalize()
      side.crossVectors(tangent, normal).normalize()
      normal.crossVectors(side, tangent)
      for (let j = 0; j < 6; j++) {
        const [x, y] = ring[j]
        radial.copy(normal).multiplyScalar(x).addScaledVector(side, y)
        const k = i * 6 + j
        normals.setXYZ(k, radial.x, radial.y, radial.z)
        radial.multiplyScalar(profile[i].gauge).add(p)
        position.setXYZ(k, radial.x, radial.y, radial.z)
      }
    }
    position.needsUpdate = normals.needsUpdate = true
  }
}

// The cap and reflector share the barrel mesh. The ring turns on a
// stud beside the battery cover, clear of the fingers on the switch.
export function inspectionTorch(torch, part) {
  const brass = 0xc2904a, rim = 0xffdb87
  torch.fabric = [.34, .58, .18]
  const rings = [
    [-6.57, .15, ink], [-6.57, .84, 0x483126], [-6.71, 1.03, rim],
    [-6.58, 1.31, 0x7a4c31], [-6.58, 1.88, ink], [-6.69, 2.06, brass],
    [-6.51, 2.47, rim], [-6.18, 2.62, brass], [-5.26, 2.62, 0x83532f],
    [-5.13, 2.57, rim], [-4.98, 2.42, ink], [2.66, 2.42, 0x25252a],
    [2.77, 2.51, brass], [3.21, 2.61, rim], [3.4, 2.72, 0x71412c],
    [4.03, 3.14, brass], [4.38, 3.17, rim], [4.52, 3.15, 0x72452c],
    [5.71, 3.19, brass], [5.88, 3.21, 0x805838], [6.24, 3.21, rim],
    [6.44, 3.07, brass], [6.44, 2.81, ink], [6.3, 2.63, 0x9db7bd],
    [6.17, 1.29, 0xf6f6df], [6.53, .82, 0xffebae], [6.6, .1, rim],
  ]
  torch.grid(rings.length, 24, (i, j, a) => {
    const [y, r, tone] = rings[i]
    const teeth = (i === 7 || i === 8 || i === 17 || i === 18) && j % 2
    return torch.vertex(tone, r * sin(a), y, r * cos(a), teeth ? .53 : 1)
  }, true, true)
  torch.fabric = [.71, .03, .4]
  for (let i = 0; i < 5; i++) {
    const y = -4.36 + i * 1.18
    torch.loft(0x374049, [[y, 2.4, 2.4], [y + .23, 2.56, 2.56], [y + .57, 2.41, 2.41]], 14)
  }
  torch.oval(0xba3828, 0, 1.9, 2.45, .6, .95, .4, 0, 8)
  torch.oval(brass, 1.81, -6.88, .32, .61, .88, .66, 0, 8)
  torch.oval(rim, 1.81, -7.51, .32, .36, .34, .38, 0, 6)
  const loop = part(torch, 'Torch wrist loop', 1.81, -7.12, .32)
  loop.fabric = [.62, .03, .51]
  const strap = Array.from({ length: 17 }, (_, i) => {
    const a = i * PI / 8, f = .5 - .5 * cos(a)
    return [8.1 * f, -2.32 * f + (1.18 + 1.59 * f) * sin(a), .11 * sin(2 * a)]
  })
  loop.stroke(0x8e4025, strap, .52, [0, 0, 1], .78, 6)
  loop.stroke(0xf5b960, strap.map(([x, y, z]) => [x, y, z - .49]), .101, [0, 0, 1], 1, 4)
  loop.oval(brass, 1.12, -.34, 0, .63, 1.39, .57, -.24, 8)
  return (lift, phase, sweep) => {
    if (!lift) {
      loop.rotation.set(0, -.306, 0)
      return
    }
    // Follow the acceleration of the lift and the reversal of the sweep.
    const kick = Math.max(0, phase - 16.4)
    const lag = .31 * sin(kick * 9) * Math.exp(-2.41 * kick) + .17 * sin(2 * PI * sweep)
    loop.rotation.set(-.64 * lift, -.306 - lift * (1.24 + lag), 0, 'YXZ')
  }
}
