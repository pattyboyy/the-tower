import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, ShaderMaterial, MathUtils, Matrix4, Vector3 } from 'three'
import { apron } from './rounds.js'
import { ease, PI, sides, gold, ink, stripe, windowed } from './workshop.js'

const { sin, cos } = Math
const { lerp, smoothstep } = MathUtils
const hide = 0x683522
const edge = 0x301d1a
const welt = 0xad6937
const stitch = 0xdfab68

// These pieces share the tailor's shoulder and hem deformation. Run
// the straps across the back and fasten both ends to the waist belt.
export function benchApron(body) {
  body.fabric = [0.48, 0, 0.37]
  // Open collar above the bib.
  for (const s of sides) {
    body.panel(0x475467, [
      [[0, 29, 9.45], [s * 2.8, 34.1, 5.37], [s * 5.3, 35.8, 1.1]],
      [[s * 4.8, 26.69, 9.6], [s * 5.72, 30.02, 7.96], [s * 5.8, 33.55, 3.33]],
    ])
    body.stroke(0x8d9393, [[0, 29, 9.55], [s * 4.8, 26.69, 9.69], [s * 5.72, 30.02, 8]], 0.15)
  }
  apron(body, hide, welt, 23, -8, 8.7)
  const belt = (y, h, w, d, c) => {
    body.loft(
      c,
      [
        [y, w, d],
        [y + h, w, d],
      ],
      36,
    )
  }
  belt(-0.56, 4.28, 13.81, 9.83, edge)
  belt(-0.34, 3.82, 13.95, 9.94, hide)
  for (const y of [0.04, 3.06]) belt(y, 0.21, 14, 10, welt)
  const leather = [edge, hide, stitch, hide, 0x89482c, hide, stitch, hide, edge]
  const widths = [-1.66, -1.45, -1.27, -1.14, 0, 1.14, 1.27, 1.45, 1.66]
  for (const s of sides) {
    const rows = [
      [7.3, 22.1, body.chest(s * 7.3, 22.1) + 1.34, 0, -0.36],
      [7.6, 24.7, body.chest(s * 7.6, 24.7) + 0.65, 0, -0.37],
      [8, 28.4, body.chest(s * 8, 28.4) + 0.48, -0.1, -0.38],
      [8.51, 30.44, 6.49, -0.42, -0.35],
      [8.7, 32.43, 3.47, -0.43, -0.25],
      [8.7, 33.1, 0, -0.49, 0],
      [8.7, 32.41, -3.7, -0.46, 0.28],
      [8.5, 30.65, -6.02, -0.4, 0.38],
      [8.1, 27.91, -7.92, -0.38, 0.35],
      [6.71, 25, -8.63, -0.54, 0.27],
      [4.58, 21.88, -9.02, -0.66, 0.17],
      [2.43, 18.45, -9.08, -0.66, 0.09],
      [0, 14.64, -9.12, -0.61, 0],
      [-2.45, 10.7, -8.73, -0.58, -0.12],
      [-4.59, 6.81, -8.66, -0.48, -0.2],
      [-6.52, 3.41, -8.77, -0.42, -0.29],
      [-6.94, 2.46, -8.92, -0.2, -0.3],
    ]
    body.grid(
      rows.length,
      widths.length,
      (j, i) => {
        const [x, y, z, slope, tilt] = rows[j]
        const w = widths[i]
        const bend = 0.23 - 0.084 * w * w
        const f = MathUtils.clamp(z / 3.8, -1, 1)
        return body.vertex(
          leather[i],
          s * (x + w),
          y + w * slope + bend * (1 - Math.abs(f)),
          z + w * tilt + f * bend,
        )
      },
      false,
    )
    // Square brass slides and a doubled tab under the rivet.
    const slide = (u, v) => [s * (6.73 + u + v * 0.56), 24.9 + v - 0.56 * u, -9.07 + 0.28 * u + 0.22 * v]
    body.stroke(
      gold,
      [
        [-1.74, 1.2],
        [1.74, 1.2],
        [1.74, -1.2],
        [-1.74, -1.2],
        [-1.74, 1.2],
      ].map(([u, v]) => slide(u, v)),
      0.28,
    )
    body.stroke(welt, [slide(-1.58, 0), slide(1.58, 0)], 0.33)
    body.oval(edge, s * 7, 2, -8.83, 2.07, 2.54, 0.78, -s * 0.36, 10)
    body.oval(0x82422c, s * 7, 2, -9.16, 1.78, 2.28, 0.66, -s * 0.36, 10)
    body.oval(gold, s * 7, 1.5, -9.82, 0.58, 0.58, 0.27, 0, 8)
    const tab = (u, y, depth = 0) => {
      const x = s * (7.08 + u)
      return [x, y, body.chest(x, y) + 1.85 + depth]
    }
    body.stroke(gold, [
      tab(-1.71, 25), tab(-1.71, 23.39), tab(1.71, 23.39), tab(1.71, 25), tab(-1.71, 25),
    ], 0.31)
    body.panel(0x85432c, [23.64, 21.2, 19.42].map((y) => [-1.43, 0, 1.43].map((u) => tab(u, y, 0.18))))
    for (const y of [22.54, 20.57]) body.oval(gold, ...tab(0, y, 0.52), 0.63, 0.63, 0.37, 0, 8)
  }
  // The diamond takes the wear where the two straps cross.
  body.grid(
    3,
    4,
    (j, i, a) =>
      body.vertex(
        [edge, welt, hide][j],
        [3.23, 2.86, 2.46][j] * sin(a),
        14.64 + [4.24, 3.91, 3.37][j] * cos(a),
        -9.39 - 0.25 * j,
      ),
    true,
    true,
  )
  body.oval(gold, 0, 14.64, -9.94, 0.86, 0.86, 0.28, 0, 8)
  body.fabric = null
}

export function silverLocks(head) {
  // Dark roots between the pale waves. The high hairline rises towards
  // the centre, where just a few strands comb back over the crown.
  head.oval(0x53463d, 0, 10.7, -2.46, 6.85, 4.89, 6.31, 0, 18)
  head.fabric = [0.57, 0, 0.53]
  for (const s of sides) {
    for (let i = 0; i < 9; i++) {
      const u = i / 8, bend = sin(2.3 * i + s)
      const x = 7.12 - 6.55 * u ** 2
      const y = 8.22 + 6.85 * u - 0.36 * u ** 4 + 0.29 * bend
      const curl = 0.63 * sin(i * 1.74 + s)
      // The crown rolls over the occiput while the lower waves turn
      // towards the nape. Comb the part across the centre instead of up.
      const crown = ease(u, 0.42, 0.97)
      const comb = s * crown
      const root = 0.46 * cos(2.65 * i - s)
      const wave = [
        [0.7 * x + 1.32 * comb, y - 1.63 + 1.25 * curl, 4.16 - 1.12 * u + root, 0.13],
        [0.88 * x + 1.15 * comb, y - 0.58 + 0.7 * curl, 3.56 - 1.42 * u + 0.61 * root, 0.59],
        [x + 0.36 * comb, y + 0.14 + 0.16 * root, 2.11 - 1.49 * u, 0.94],
        [x + 0.51 - 0.58 * comb, y + 0.37 + 0.43 * bend, -1.1, 1.12],
        [x + 0.62 - 1.1 * comb, y - 0.16 - 0.24 * bend, -3.62, 1.06],
        [0.91 * x + 0.42 - 1.1 * comb, y - 0.86 + 0.46 * curl, -6.31, 0.95],
        [0.79 * x + 0.84 - 0.84 * comb, y - 1.25 + 0.84 * curl, -7.82 - 0.41 * bend, 0.88],
        [0.69 * x + 0.89 - 0.72 * comb, y - 1.81 + 1.22 * curl, -9.12 - 0.59 * bend, 0.65],
        [0.57 * x + 1.21 - 0.45 * comb, y - 2.73 + 1.54 * curl, -9.86 - 0.72 * bend, 0.44],
        [0.46 * x + 1.26, y - 3.93 + 1.84 * curl, -10.21 - 0.99 * bend, 0.17],
        [0.38 * x + 1.13, y - 4.92 + 2.01 * curl, -9.83 - 1.11 * bend, 0.015],
      ]
      const angle = u * 1.46
      const nx = cos(angle), ny = sin(angle)
      const ridge = (rise, drift) => wave.map(([a, b, z, w], j) => {
        // A highlight narrows at the turn and fades back into the roots.
        const d = drift * (0.87 + 0.59 * sin(j + bend)) * Math.sqrt(w)
        return [s * (a + nx * w * rise - ny * d), b + ny * w * rise + nx * d, z, rise ? w * (0.84 + 0.3 * sin(j * 1.24 + i)) : w]
      })
      head.stroke([0x74665c, 0x94877c, 0x695c55][i % 3], ridge(0, 0), 1.41, [s * nx, ny, 0], 0.94, 6, 17)
      head.stroke(i % 2 ? 0xe6d9c3 : 0xb0a292, ridge(1.33, 0.24 * bend), 0.23, undefined, 1, 4, 15)
      if (i % 3 !== 2) head.stroke(i % 2 ? 0xb6a898 : 0xdbcdb6, ridge(1.36, -0.44 * bend), 0.13, undefined, 1, 4, 15)
      if (i % 2) head.stroke(0x564a44, ridge(1.32, -0.56), 0.16, undefined, 1, 3, 10)
    }
    head.stroke(0x74655a, [
      [s * 6.49, 8.5, 2.26], [s * 6.51, 5.74, 1.93, 0.87], [s * 6.21, 2.28, 1.61, 0.12],
    ], 0.89)
  }
  head.fabric = null
}

// Small brass readers ride below the brows, with a dark lower rim.
export function readers(head) {
  const brass = 0xb47f47
  head.fabric = [0.24, 0.53, 0.13]
  for (const s of sides) {
    const rim = (a, lift = 0) => [s * (3.13 + 2.61 * cos(a)), 5.12 + 2.24 * sin(a), 8.82 - 0.45 * cos(a) + lift]
    const arc = (a, b, lift = 0) => Array.from({ length: 9 }, (_, i) => rim(lerp(a, b, i / 8), lift))
    head.stroke(0x442c24, arc(-PI, 0), 0.29, undefined, 1, 7, 19)
    head.stroke(brass, arc(0, PI), 0.27, undefined, 1, 7, 19)
    head.stroke(0xd4a565, arc(-2.77, -0.21, 0.22), 0.095, undefined, 1, 5, 13)
    head.stroke(0xf8d597, arc(0.37, 1.68, 0.14), 0.15, undefined, 1, 6, 12)
    // Turn the arms out around the temples and tuck the dark tips
    // behind the ear. The hinge barrel sits outside the glass.
    head.stroke(0x4c3026, [rim(0), [s * 6.41, 5.47, 7.69], [s * 7.21, 6.45, 4.43],
      [s * 7.62, 7.08, 1.29], [s * 7.55, 6.87, -0.65], [s * 7.19, 5.39, -1.65, 0.61]], 0.29)
    head.stroke(brass, [[s * 6.11, 5.53, 8.29], [s * 6.62, 5.88, 7.74],
      [s * 7.42, 6.57, 4.48], [s * 7.81, 7.22, 1.42, 0.32]], 0.168)
    head.oval(brass, s * 5.95, 5.31, 8.4, 0.5, 0.63, 0.44, 0, 9)
    head.oval(0xffdda1, s * 6.27, 5.46, 8.56, 0.25, 0.24, 0.26, 0, 7)
  }
  head.stroke(brass, [[-0.76, 5.4, 9.24], [0, 6.1, 9.45], [0.76, 5.4, 9.24]], 0.24)
  head.fabric = null

  // Both panes catch the same strip of work light. Keep it low in
  // the readers so the inspection wink stays visible over the rims.
  const xyz = [], uv = [], indices = []
  for (const s of sides) {
    const start = xyz.length / 3
    xyz.push(s * 3.13, 5.12, 8.85)
    uv.push(0, 0)
    for (let i = 0; i < 20; i++) {
      const a = PI * i / 10
      const x = cos(a), y = sin(a)
      xyz.push(s * (3.13 + 2.39 * x), 5.12 + 1.99 * y, 8.85 - 0.412 * x)
      uv.push(s * x, y)
      indices.push(start, start + i + 1, start + (i + 1) % 20 + 1)
    }
  }
  const glass = new BufferGeometry()
  glass.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  glass.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  glass.setIndex(indices)
  const lenses = new Mesh(glass, new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    vertexShader: `
      varying vec2 pane;
      varying float facing;
      void main(){
        pane=uv;
        vec3 n=normalize(normalMatrix*vec3(.17*sign(position.x),0.,1.));
        facing=n.z;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 pane;
      varying float facing;
      void main(){
        float side=smoothstep(.03,.54,facing);
        float edge=1.-smoothstep(.68,1.,length(pane));
        float h=pane.y+.74-.49*side-.35*pane.x-.21*pane.x*pane.x;
        float streak=1.-smoothstep(.035,.11+min(.21,fwidth(h)),abs(h));
        float light=streak*edge*side*(1.-.47*smoothstep(.37,.59,facing));
        gl_FragColor=vec4(mix(vec3(.4,.59,.63),vec3(1.,.92,.78),streak),
          .075*edge*side+.56*light);
      }`,
  }))
  lenses.name = 'Bench reflection'
  lenses.material.forceSinglePass = true
  head.add(lenses)
}

export function shopBoot(foot, s) {
  foot.fabric = [0.45, 0.03, 0.32]
  foot.loft(0x3a2521, [
    [3.8, 4.63, 5.66],
    [5.1, 4.86, 5.88],
    [6.26, 4.92, 5.89],
    [6.58, 4.74, 5.79],
  ])
  stripe(foot, welt, 4.32, 4.88, 5.91, 0.39)
  stripe(foot, ink, 6.28, 4.99, 5.96, 0.48)
  foot.stroke(
    hide,
    [
      [0, 0.65, -5.58],
      [0, 4.8, -5.86],
      [0, 8.53, -6.3],
      [0, 8.31, -4.89],
      [0, 5.92, -4.74],
    ],
    0.92,
    [0, 0, 1],
    0.38,
  )
  foot.oval(gold, s * 4.88, 5.36, -0.32, 0.26, 0.51, 0.51, 0, 7)
  foot.fabric = null
}

// The teeth occupy z=5.9..20.7 on the file. Travel along the middle of
// that face, compensating for its rake at the fixed height of the steel.
export function filePass(file, t, u, action, sight, test, shave) {
  const phase = 9.4 * t + 0.37 * sin(4 * t)
  // Clear the tip before either inspection starts. The file approaches
  // from above after the edge is horizontal again.
  const aside = Math.max(
    windowed(t % 25.32, 8.55, 9, 13.89, 14.39),
    Math.floor(t / 8.44) % 3 === 2 ? windowed(u, 1.86, 2.32, 4.19, 4.65) : 0,
  )
  const load = action * (1 - aside)
  shave(phase, load)
  const stroke = sin(phase) * load
  const rise = smoothstep(-cos(phase), 0, 0.87)
  const z = 15 + 2.52 * load + 4.85 * stroke
  const y = 52.18 + (31 - z) * Math.tan(0.052) + 0.63 * rise
  file.position.set(16 - 13 * load + sight + 3 * test, lerp(55, y, load), z)
  file.rotation.set(0.052, 0, -0.048 * load)
  return stroke
}

// Seat the hand on the working axis. A broad file handle needs an open
// fist, while the other hand closes around the much thinner skate.
export function benchGrip(hand, skin, side, arm) {
  const filing = side > 0
  const radius = filing ? 1.73 : 1.29
  const heel = filing ? -1.13 : 0
  const starts = hand.userData.digits = []
  const tips = hand.userData.tips = []
  hand.loft(skin, [
    [radius - 0.1, 0.78, 1.97, heel],
    [radius + 0.28, 1.81, 2.75, heel],
    [radius + 1.02, 2.01, 2.95, heel],
    [radius + 1.88, 1.77, 2.41, heel - 0.37],
    [radius + 2.57, 1.41, 1.92, heel - 0.8],
    [radius + 2.95, 0.83, 1.26, heel - 0.95],
  ], 16)
  for (let i = 0; i < 4; i++) {
    const z = heel + (i - 1.5) * 1.38
    const r = [0.61, 0.68, 0.74, 0.67][i]
    const arc = radius + r - (filing ? 0.09 * i : 0)
    const end = [1.82, 2.18, 2.34, 2.12][i] + (filing ? 0 : 0.31)
    const path = []
    starts.push(hand.vertices.length / 3)
    for (let j = 0; j <= 10; j++) {
      const a = -1.1 + (end + 1.1) * j / 10
      const reach = arc + (j < 3 ? 0.62 * (1 - j / 3) : 0)
      path.push([side * reach * cos(a), -reach * sin(a), z, j === 10 ? 0.31 : j === 9 ? 0.84 : 1])
    }
    const nail = end - 0.28
    hand.oval(0xefa681, side * (arc + 0.52) * cos(nail), -(arc + 0.52) * sin(nail), z, 0.15, 0.41, 0.39, -side * nail, 8)
    hand.oval(0x935641, side * (arc + r * 0.94), 0, z, 0.063, 0.068, 0.42, 0, 7)
    hand.stroke(skin, path, r, [0, 0, 1], 0.97, 9, 14)
    tips.push(hand.vertices.length / 3 - 9)
  }
  starts.push(hand.vertices.length / 3)
  const x = -side * (radius + (filing ? 0.41 : 0.71))
  hand.stroke(skin, [
    [-side * 0.8, radius + 1.38, heel + 0.12, 1.34],
    [x * 0.72, radius + 0.67, heel + 1.37, 1.22],
    [x, radius * 0.53, heel + 2.12],
    [x * 1.04, 0.17, heel + 2.91, 0.9],
    [x * 0.91, -0.58, heel + 3.47, 0.68],
    [x * 0.78, -0.86, heel + 3.66, 0.31],
  ], 0.93)
  hand.oval(0xf0b28f, x * 1.01 - side * 0.67, -0.18, heel + 3.14, 0.17, 0.46, 0.53, -side * 0.32, 9)

  // Paired folds across the heel of the thumb.
  for (const offset of [0, 0.24]) {
    hand.stroke(0x9e5f46, [
      [x - side * 0.73, 0.89 + offset, heel + 2.58, 0.1],
      [x - side * 0.91, 0.69 + offset, heel + 2.37],
      [x - side * 0.73, 0.39 + offset, heel + 2.15, 0.1],
    ], 0.069)
  }
  // Shade the webs, leaving a warm ridge over each knuckle.
  for (let i = starts[0]; i < starts[4]; i++) {
    const k = 3 * i
    const web = cos(PI * (hand.vertices[k + 2] - heel) / 1.38) ** 4
    const heat = Math.exp(-0.94 * hand.vertices[k + 1] ** 2)
    const shade = 1.04 - 0.52 * web
    hand.pigment[k] *= shade
    hand.pigment[k + 1] *= shade * (1 - 0.27 * heat)
    hand.pigment[k + 2] *= shade * (1 - 0.33 * heat)
  }
  const along = new Vector3(), across = new Vector3(), palm = new Vector3()
  const basis = new Matrix4()
  let rest, normals
  return (phase, { tool, load }) => {
    along.set(filing ? 0 : 1, 0, filing ? 1 : 0).applyQuaternion(tool.quaternion)
    across.subVectors(arm.position, hand.position).cross(along).normalize()
    palm.crossVectors(along, across)
    hand.quaternion.setFromRotationMatrix(basis.makeBasis(across, palm, along))
    const { position, normal } = hand.geometry.attributes
    rest ??= position.array.slice()
    normals ??= normal.array.slice()
    // Close from the little finger through to the index on the push.
    for (let i = 0; i < 4; i++) {
      const a = side * (0.15 - 0.19 * ease(load, 0.08 * i, 0.87 + i * 0.04) + 0.023 * sin(phase - 0.6 * i))
      const c = cos(a), s = sin(a)
      for (let v = starts[i]; v < starts[i + 1]; v++) {
        const k = 3 * v
        position.setXY(v, c * rest[k] - s * rest[k + 1], s * rest[k] + c * rest[k + 1])
        normal.setXY(v, c * normals[k] - s * normals[k + 1], s * normals[k] + c * normals[k + 1])
      }
    }
    position.needsUpdate = normal.needsUpdate = true
  }
}
