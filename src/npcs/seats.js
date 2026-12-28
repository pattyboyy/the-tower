import { watchUniform, earPlates, radioLead, inspectionTorch } from './night-watch.js'
import { edithYoke } from './patterns.js'
import { silkMoth } from './silk-moth.js'
import { Quaternion, Vector3 } from 'three'
import { point, world } from '../navigation.js'
import { hushed } from '../cues.js'
import { brimmedHat } from './millinery.js'
import { enamel, geranium, hangingBasket, reservoir } from './geranium.js'
import { repaint } from './repaint.js'
import {
  figure,
  grip,
  box,
  keys,
  lerp,
  ink,
  ivory,
  gold,
  sides,
  hoop,
  earring,
  stripe,
  hairline,
  lapels,
  spectacles,
  windowed,
  sin,
  cos,
  PI,
  blend,
  ease,
  once,
} from './workshop.js'
import { stations, apron, jacket, tie, cuff } from './rounds.js'

const wool = 0x8d1f2a
// A child's, flat on its back: the fingers along z, the cuff behind them.
function mitten(m, thumb, darned) {
  m.oval(wool, 0, 0, 1.6, 3.7, 1.25, 5.2)
  m.stroke(
    wool,
    [
      [thumb * 2, 0, -2.6, 0.9],
      [thumb * 4.3, 0.1, -0.7, 1.1],
      [thumb * 5.1, 0.1, 1.9, 0.9],
    ],
    1.35,
  )
  // Looped edges on both faces of the cuff. One thumb has been darned.
  for (const side of sides) {
    const hem = [-3, -2, -1, 0, 1, 2, 3].map((i) => [i, 0.16 + 0.65 * side, -6.81 + 0.11 * (i % 2)])
    m.stroke(0xd16049, hem, 0.26, undefined, 1, 6)
    m.stroke(0x571128, hem.map(([x, y, z]) => [x, y, z + 0.62]), 0.21, undefined, 1, 5)
    for (const x of [-2, 0, 2]) {
      const stitch = [-1, 0, 1].map((j) => [x + 0.86 * j, side * (1.28 - 0.047 * (x + j) ** 2), 1.2 - 0.89 * Math.abs(j)])
      m.stroke(side > 0 ? 0xd67663 : 0xd76446, stitch, 0.29, undefined, 1, 6)
    }
    if (!darned) m.oval(0x230b14, thumb * 5.1, side * 1.04, 1.97, 0.65, 0.23, 0.79, 0, 7)
  }
  if (darned) {
    for (let i = 0; i < 4; i++)
      m.oval(i % 2 ? 0xffa147 : 0xdd5b17, thumb * (5.12 + i * 0.09), 0.13, 1.03 + 0.53 * i, 1.19 - 0.05 * i, 1.44, 0.38, 0.05 * i, 8)
  }
  for (let i = -3; i <= 3; i++)
    m.stroke(
      i % 2 ? 0x74171f : 0x9a2630,
      [
        [i * 0.98, 0.1, -7.6],
        [i * 1.02, 0.25, -5.2],
        [i * 0.98, 0.1, -2.6],
      ],
      0.72,
    )
}
function hymnal(m) {
  const cloth = 0x1d3a34
  box(m, cloth, 0, 1.12, 0, 8.4, 0.34, 11.6)
  box(m, cloth, 0, -1.12, 0, 8.4, 0.34, 11.6)
  box(m, cloth, -4.05, 0, 0, 0.36, 2.5, 11.6)
  box(m, 0xe6d6ae, 0.05, 0, 0, 7.7, 1.92, 10.9)
  box(m, gold, 0.2, 1.32, 0.6, 0.62, 0.1, 5.4)
  box(m, gold, 0.2, 1.32, 1.7, 3.2, 0.1, 0.62)
  // Gilt tooling inside the edges of the boards and the wear along
  // the signatures. Keep the cross proud of the stamped lines.
  m.fabric = [.32, .53, .14]
  for (const s of sides) {
    box(m, gold, s * 3.49, 1.31, 0, .2, .04, 10.4)
    box(m, gold, 0, 1.31, s * 5.12, 7, .04, .2)
    for (const end of sides) {
      box(m, gold, s * 3, 1.32, end * 4.54, .95, .065, .2)
      box(m, gold, s * 2.62, 1.32, end * 4.8, .18, .065, .54)
    }
    for (const y of [-.43, .29]) box(m, 0xb19362, .05, y, s * 5.46, 7.69, .085, .05)
  }
  for (const y of [-.43, .29]) box(m, 0xb19362, 3.91, y, 0, .05, .085, 10.9)
  m.fabric = [.74, -.32, .37]
  // The marker comes free of the keys and folds back against the bench.
  const start = m.vertices.length / 3
  const path = Array.from({ length: 9 }, () => new Vector3())
  const notch = new Vector3()
  function drape(lift, swing) {
    path[0].set(3.78, -.14, -1.68)
    for (let i = 1; i < path.length; i++) {
      const u = i / 8
      const dip = .26 + .2 * cos(6 * u) + lift * (1.13 - 1.05 * (1 - u) ** 3)
      const turn = .25 + swing * u
      path[i].set(cos(turn) * cos(dip), -sin(dip), sin(turn) * cos(dip))
        .multiplyScalar(.49).add(path[i - 1])
    }
    notch.copy(path[7]).lerp(path[8], .22)
  }
  drape(0, 0)
  const at = (i, j) => i === 8 && j === 1 ? notch : path[i]
  m.grid(9, 3, (i, j) => {
    const p = at(i, j)
    return m.vertex(0xa4232b, p.x, p.y, p.z + .68 * (j - 1), j === 1 ? 1.35 : .86)
  }, false)
  m.fabric = null
  let previous = 0, turn = 0
  return (lift, placed) => {
    const swing = lift * .58 * sin(2 * PI * placed)
    if (previous === lift && swing === turn) return
    previous = lift
    turn = swing
    drape(lift, swing)
    const pos = m.geometry.attributes.position
    for (let i = 1; i < path.length; i++) {
      for (let j = 0; j < 3; j++) {
        const p = at(i, j)
        pos.setXYZ(start + 3 * i + j, p.x, p.y, p.z + .68 * (j - 1))
      }
    }
    pos.needsUpdate = true
    m.geometry.computeVertexNormals()
  }
}
// Where things lie, in her own frame. The one that holds the key is on her
// left, the other over the edge of the manuals in front of her.
const held = [17.6, 47.6, 31.9],
  spare = [-13.6, 48.6, 26.4],
  psalms = [21.4, 50.1, 30.2]
// Her hands: [when, x, y, z, how loosely it hangs, curl, pinch].
const lap = { 1: [7, 38.5, 13.5, 0.35, 0.34, 0], [-1]: [-6, 38, 14.5, 0.35, 0.34, 0] }
const flat = [20.4, 53.4, 24.2, 0, 0.12, 0]
const at = (...rows) => rows
// She puts the book beside her, takes the mitten, and then the other.
const lifted = {
  1: at(
    [0, ...flat],
    [0.35, ...flat.slice(0, 5), 0.5],
    [1.05, 21.5, 59, 22, 0.1, 0.3, 0.6],
    [1.75, 27, 49, 6, 0.3, 0.3, 0.6],
    [2.5, 20.8, 32.4, -7.4, 0.12, 0.3, 0.6],
    [2.85, 20.8, 33.6, -8, 0.12, 0.1, 0],
    [3.6, 21, 50, 10, 0.2, 0.2, 0.2],
    [4.25, 10.2, 53.2, 27.2, 0, 0.3, 0.7],
    [4.55, 10.2, 53, 27.2, 0, 0.42, 1],
    [5.3, 10, 58.5, 24, 0.3, 0.42, 1],
    [6.3, 0.6, 44.5, 17.5, 0.4, 0.42, 1],
    [6.7, 1, 44.5, 17, 0.4, 0.2, 0.3],
    [7.6, ...lap[1]],
  ),
  [-1]: at(
    [0, ...lap[-1]],
    [3.6, ...lap[-1]],
    [4.6, -12.6, 54, 19.4, 0, 0.3, 0.7],
    [4.9, -12.6, 53.8, 19.4, 0, 0.42, 1],
    [5.6, -11, 57, 18, 0.3, 0.42, 1],
    [6.3, -4.6, 45.5, 17, 0.4, 0.42, 1],
    [6.8, -4.6, 45.5, 17, 0.4, 0.42, 1],
    [7.5, -21, 44, 2, 0.4, 0.42, 1],
    [8.15, -20.6, 32.2, -9.8, 0.12, 0.42, 1],
    [8.5, -20.6, 33.4, -10, 0.12, 0.12, 0],
    [9.4, ...lap[-1]],
  ),
}
// Or she raises the book by the thickness of the wool, and lets it down again.
const loosed = {
  1: at(
    [0, ...flat],
    [0.4, ...flat.slice(0, 5), 0.5],
    [1.5, 20.4, 54.9, 24.2, 0, 0.26, 0.6],
    [3, 20.4, 54.9, 24.2, 0, 0.26, 0.6],
    [3.7, 20.4, 52, 24.2, 0, 0.2, 0.4],
    [4.3, 20.4, 52, 24.2, 0, 0.1, 0],
    [7.9, 20.4, 52, 24.2, 0, 0.1, 0],
  ),
  [-1]: at(
    [0, ...lap[-1]],
    [0.5, ...lap[-1]],
    [1.5, 8, 53, 26.6, 0, 0.3, 0.7],
    [1.8, 8, 52.8, 26.6, 0, 0.42, 1],
    [2.4, 1.6, 53.8, 25.4, 0.7, 0.42, 1],
    [2.8, -4, 54.5, 24, 1, 0.42, 1],
    [3.6, -21, 46, 4, 0.7, 0.42, 1],
    [4.3, -20.6, 32.2, -9.8, 0.12, 0.42, 1],
    [4.6, -20.6, 33.4, -10, 0.12, 0.12, 0],
    [5.6, -12.6, 54, 19.4, 0, 0.3, 0.7],
    [5.9, -12.6, 53.8, 19.4, 0, 0.42, 1],
    [6.7, -21, 46, 4, 0.4, 0.42, 1],
    [7.3, -19.8, 33.2, -9.8, 0.12, 0.42, 1],
    [7.6, -19.8, 34.4, -10, 0.12, 0.12, 0],
    [7.9, -20, 42, -2, 0.2, 0.12, 0],
  ),
}
// One inside the other at the cuff, and out behind her without looking round.
const given = at(
  [0, -14, 44, 6, 0.3, 0.2, 0],
  [0.7, -20.4, 33.2, -9.9, 0.12, 0.3, 0.7],
  [1, -20.4, 32.8, -9.9, 0.12, 0.42, 1],
  [1.45, -22.6, 38, -10.4, 1, 0.42, 1],
  [1.9, -25, 44, -12, 1, 0.42, 1],
  [2.5, -24, 47, -20.5, 1, 0.42, 1],
  [4.5, -24, 47, -20.5, 1, 0.42, 1],
  [4.8, -24, 47, -20.5, 1, 0.16, 0.1],
  [5.5, -21, 45.5, -7, 1, 0.24, 0],
  [6.1, -14, 44, 6, 0.3, 0.24, 0],
)
// When each is picked up and put down, the key comes up, and it is all done.
const quietly = { book: [0.35, 2.7], held: [4.55, 8.35], spare: [4.9, 8.35], up: 4.7, done: 9.4 }
const openly = { book: [0.4, 3.9], held: [1.8, 4.45], spare: [5.9, 7.45], up: Infinity, done: 7.9 }

function seatedJacket(body, shirt) {
  // The knit spreads on the bench behind the hips and rides up over
  // the thighs in front. Keep the folds below the stitched waistband.
  const firstLoop = body.vertices.length
  jacket(body, shirt, -9.1)
  for (let i = firstLoop; i < body.vertices.length; i += 3) {
    const x = body.vertices[i],
      y = body.vertices[i + 1],
      z = body.vertices[i + 2]
    if (y >= 7) continue
    const a = Math.atan2(x, z)
    const w = 1 - ease(y, -9.1, 5.5)
    const gather = 0.67 * sin(7 * a + 0.21 * y) + 0.35 * cos(11 * a - 0.32 * y)
    const sag = 1 - ease(y, -8.9, -3.4)
    body.vertices[i] += sin(a) * w * (gather + 1.02 * sag)
    body.vertices[i + 1] += w * (4.64 * ease(z, -7.5, 6.9) + 0.29 * sin(a * 4))
    body.vertices[i + 2] += cos(a) * w * (gather + 1.41 * sag)
  }
}

// Trace the back of the folded knit before the final shoulder fitting.
// Column zero is the centre back, with eight columns per knitted diamond.
function embroideredYoke(body) {
  const { start, cols, grid } = body.bandSurface
  const angle = (column) => PI + 2 * PI * column / cols
  function stitch(column, height, loft) {
    const row = grid.findIndex(([h]) => h >= height)
    const low = grid[row - 1][0]
    const f = (height - low) / (grid[row][0] - low)
    const k = start + 3 * (row * cols + cols / 2 + column)
    const at = (i) => lerp(body.vertices[k + i - 3 * cols], body.vertices[k + i], f)
    const a = angle(column)
    return [at(0) + loft * sin(a), at(1), at(2) + loft * cos(a)]
  }

  // Run a gold cord up from the clasp, around each shoulder and
  // under the ivory frill. Leave a lip of velvet below the cord.
  const wrap = [[16, 32.8], [13, 33.26], [10, 33.68], [7, 34], [4, 34], [0, 34]]
  for (const side of sides) {
    const band = Array.from({ length: 18 }, (_, i) => stitch(i * side, 24.47 + .47 * i, .26))
    for (const [i, y] of wrap) band.push(stitch(i * side, y, .26))
    body.stroke(0x552135, band, .89, [0, 1, 0], .78, 5, 27)
    const cord = band.map(([x, y, z]) => [x, y + .47, z - .75])
    body.stroke(0xc18858, cord, .39, [0, 1, 0], .98, 5, 27)
    for (let i = 3; i <= 15; i += 3) {
      body.oval(0xe5b374, ...stitch(i * side, 24.38 + .47 * i, .79), .24, .26, .26, 0, 6)
    }
  }

  const thread = (i, dy) => stitch(i, edithYoke(angle(i)) + dy, .17)
  for (const dy of [-4.28, 4.28]) {
    const path = Array.from({ length: 41 }, (_, j) => thread(j - 20, dy))
    body.stroke(0xc68866, path, .24, [0, 1, 0], .88, 4, 35)
  }
  const corners = [[0, -3], [-3, 0], [0, 3], [3, 0], [0, -3]]
  for (let i = -16; i <= 16; i += 8) {
    const diamond = corners.map(([dx, dy]) => thread(i + dx, dy))
    body.stroke(0xc48766, diamond, .24, [0, 0, 1], .82, 4, 13)
    body.oval(0xf7c497, ...thread(i, 0), .46, .75, .32, 0, 7)
  }
}

function pinnedBun(head) {
  // The plait is wound round a high knot, with an inclined axis so its
  // crossings remain visible when Edith looks down at the manuals.
  head.oval(0x766457, 0, 12.17, -8.87, 5.14, 4.63, 4.52)
  const silver = [0xd7c1ab, 0x9f826a, 0xb69d8b]
  for (let strand = 0; strand < 3; strand++) {
    const wrap = (highlight) => Array.from({ length: 33 }, (_, i) => {
      const a = 2 * PI * i / 32
      const phase = 4 * a + strand * 2 * PI / 3
      const across = 1.34 * sin(phase)
      const r = 5.35 + .65 * sin(2 * phase) + highlight
      return [
        r * cos(a),
        11.86 + .82 * r * sin(a) + .57 * across,
        -8.24 + .57 * r * sin(a) - .82 * across,
      ]
    })
    head.stroke(silver[strand], wrap(0), 1.02, undefined, 1, 6, 80)
    head.stroke(0xf7e6d3, wrap(.93), .13, undefined, 1, 3, 80)
  }
  for (const s of sides) {
    const coil = (ridge) => Array.from({ length: 16 }, (_, i) => {
      const t = i / 15, a = (s * PI) / 2 + 7.84 * t
      const r = 4.91 - 3.92 * t
      const h = 4.46 * sin(1.61 * t) + ridge
      return [
        r * cos(a) + .46 * sin(3 * a),
        12.17 + .82 * r * sin(a) + .57 * h + .4 * cos(2 * a + .1),
        -8.87 + .57 * r * sin(a) - .82 * h,
        .31 + .69 * sin(PI * t),
      ]
    })
    head.stroke(s < 0 ? 0xc6ad99 : 0x927766, coil(0), 1.22, undefined, 1, 7)
    head.stroke(0xe7d5bb, coil(1.14), .18, undefined, 1, 4)
    // The silver waves sweep over the temple, then fold up under the pins.
    for (let j = 0; j < 4; j++) {
      const h = 1.16 * j, sweep = .49 * sin(j * 1.83 + s)
      const curl = [
        [s * 3.43, 11.33 + .5 * h, 6.5 - .28 * h, .18],
        [s * 5.87, 10.28 + .54 * h, 4.66 - .26 * h, .84],
        [s * 7.48, 8.33 + .83 * h, 2.13 - .62 * h],
        [s * 7.78, 7.96 + h + sweep, -.84 - .62 * h],
        [s * 6.88, 8.78 + h + .35 * sweep, -4.52 - .36 * h],
        [s * 4.29, 11.1 + .73 * h, -7.62, .08],
      ]
      head.stroke([0x9a7b6b, 0xb29b84, 0x947a69, 0xd3bfaa][j], curl, 1.09, [s, 0, .13], .66)
      const fine = curl.map(([x, y, z, width]) => [x + s * .61, y + .22, z, width])
      if (j !== 2) head.stroke(0xd9c2af, fine, .093, undefined, 1, 5)
    }
    head.stroke(0x997d70, [
      [s * 6.44, 7.6, -2.41, .32], [s * 6.39, 5.75, -5.26],
      [s * 3.54, 5.13, -7.81], [s * 1.09, 6.55, -9.12, .67],
      [s * .46, 8.63, -9.22, .05],
    ], 1.27, [s, 0, -1], .72)
    head.stroke(0xe2d2bd, [
      [s * 4.42, 10.7, 5.6, .1], [s * 5.93, 8.68, 4.83],
      [s * 6.52, 6.72, 3.74], [s * 6.18, 4.15, 3.72, .65],
      [s * 6.77, 2.7, 4.2, .5], [s * 6.67, 1.2 + s * .77, 5.3, .05],
    ], .31)
  }
  head.stroke(0xdc9f52, [[8.36, 15.46, -10.77], [4.41, 14.61, -10.58], [-5.4, 10.21, -8.08, .21]], .31)
  // Set three garnets in a spray around the head of the pin. The gold
  // edge and the facets share a rim, so the stones stay seated on a turn.
  const mount = (u, v, h) => [
    8.36 + .71 * u - .3 * v + .64 * h,
    15.46 + .91 * v + .42 * h,
    -10.77 + .71 * u + .3 * v - .64 * h,
  ]
  const setting = [
    [.08, -.31, 0x4a1b14], [1, -.16, 0x864422], [1, .07, 0xffd27f],
    [.79, .17, gold], [.74, .18, 0x470f21], [.52, .41, 0xaa203b], [.08, .52, 0x610e26],
  ]
  for (const s of [-1, 0, 1]) {
    const a = s * .94 - .54
    const length = s ? 1.38 : 1.73
    const leaf = (x, y, h) => mount(x * cos(a) + y * sin(a), y * cos(a) - x * sin(a), h)
    head.grid(setting.length, 10, (i, j, t) => {
      const [r, h, color] = setting[i]
      const x = .87 * r * sin(t) * (1 - .33 * cos(t) ** 2)
      const y = .27 + length * (1 + r * cos(t))
      return head.vertex(color, ...leaf(x, y, h), .88 + .27 * cos(t - a))
    }, true, true)
    head.oval(0xffe0bf, ...leaf(.18, length * 1.45, .49), .14, .23, .13, 0, 6)
  }
  head.oval(gold, 8.36, 15.46, -10.77, .79, .8, .78, 0, 9)
  head.oval(0xffefcc, 8.7, 15.69, -11.24, .21, .24, .19, 0, 6)
}

export function edith(scene, p, scale) {
  const shirt = 0x502436,
    hair = 0xac9786
  const { root, body, head, limbs, part, pose, finish, seatShadow } = figure(scene, p, scale, {
    yaw: -2.37,
    hip: 32,
    shirt,
    hair,
    skin: 0xe8b584,
    trim: ivory,
    pants: 0x3c2835,
    shoe: ink,
    build: 0.96,
  })
  seatedJacket(body, shirt)
  // The painted bench is a depth mask at world height 30. Place all
  // bench shadows just above its surface in Edith's local coordinates.
  const bench = 30.18 / scale
  seatShadow.position.set(0, bench, -5.7)
  seatShadow.scale.set(0.86, 0.54, 1)
  seatShadow.material.opacity = 0.9
  function onBench(x, z, width, length, yaw) {
    const shadow = seatShadow.clone()
    shadow.material = seatShadow.material.clone()
    shadow.position.set(x, bench, z)
    shadow.rotation.z = yaw
    shadow.scale.set(width, length, 1)
    root.add(shadow)
    return (weight) => {
      shadow.visible = weight > 0
      shadow.material.opacity = 0.84 * weight
    }
  }
  const manuals = limbs.map(() => {
    const shade = seatShadow.clone()
    shade.material = seatShadow.material.clone()
    shade.name = 'Shadow on the manual'
    root.add(shade)
    return { shade, pad: new Vector3(), inverse: new Quaternion() }
  })
  const bookShadow = onBench(20.45, -2.8, 0.28, 0.37, 0.5)
  const woolShadow = onBench(-20.4, -5.6, 0.27, 0.41, 0.23)
  stripe(body, 0xe3ac59, 7, 11.44, 8.76, 1.4)
  hairline(head, hair, 6)
  pinnedBun(head)
  // A gathered ivory frill just inside the gold binding.
  body.loft(0xead1ac, [
    [35.26, 5.45, 5.72, .72, .68], [35.84, 5.51, 5.79, .76],
    [36.68, 5.62, 5.71, .81], [36.51, 4.92, 4.95, .88],
  ], 72, (v, a) => {
    const fold = cos(18 * a)
    v[1] += .24 * fold
    v[3] *= 1 + .21 * fold
  })
  for (const s of sides) {
    earring(head, s * 7.27, 2, .77, () => {
      head.oval(gold, s * 7.27, .79, .77, .86, 1.36, .97, 0, 9)
      head.oval(0x771d32, s * 7.57, .79, .77, .72, 1.12, .84, 0, 9)
      head.oval(0xffbaa0, s * 8.14, 1.19, .57, .17, .24, .19, 0, 6)
    })
  }
  embroideredYoke(body)
  // A garnet clasp where the two braid ends meet.
  body.oval(0x412133, 0, 24.6, -9.52, 1.54, 1.9, 0.69)
  body.oval(0xd79c57, 0, 24.6, -9.94, 1.24, 1.57, 0.59)
  body.oval(0x903246, 0, 24.6, -10.28, 0.81, 1.05, 0.46)
  body.oval(0xffdb92, 0.25, 25.01, -10.69, 0.18, 0.25, 0.11, 0, 6)
  spectacles(head, gold, 2.32)
  const book = part(root, 'Hymn book', ...psalms),
    first = part(root, 'The mitten on the key', ...held),
    second = part(root, 'The other mitten', ...spare)
  const markPage = hymnal(book)
  mitten(first, -1, true)
  mitten(second, 1, false)
  // Both mittens belong to the painting until she takes hold of them.
  const bare = [
    repaint(scene, 'Bare keys, on the left', [5376, 3584], -0.435, [
      [2066, 2136, 2149, 2245, 135],
      [2133, 2203, 2120, 2216, 75],
    ]),
    repaint(scene, 'Bare keys, on the right', [5376, 3584], -0.435, [
      [2282, 2362, 2010, 2216, -83],
      [2359, 2434, 1977, 2196, -158],
      [2358, 2434, 2182, 2197, 85],
    ]),
  ]
  const turn = new Vector3()
  // By the cuff, the fingers hanging.
  function carry(m, hand, s, u, [from, to], lying, resting) {
    const swing = 0.13 * sin(5.1 * u) * windowed(u, from, from + 0.4, to - 0.4, to)
    const up = ease(u, from, from + 0.42),
      down = ease(u, to - 0.42, to)
    m.rotation.set(1.42 + swing, s * 0.5, 0, 'YXZ')
    turn.set(0, 0, 6.4).applyEuler(m.rotation)
    const hanging = grip(hand, 0, -5.6, 0).map((v, i) => v + turn.getComponent(i))
    const [a, b, c, ...before] = lying,
      [d, e, f, ...after] = resting
    m.position.set(...blend(blend([a, b, c], hanging, up), [d, e, f], down))
    const hang = [1.42 + swing, s * 0.5, 0]
    m.rotation.set(...blend(blend(before, hang, up), after, down), 'YXZ')
  }
  let facts = null,
    plain = false
  const began = { stop: null, lift: null, give: null }
  let last = null
  function since(name, on, time, wait = 0) {
    if (!on) began[name] = null
    // With motion reduced the clock stands still, and it is all over.
    else if (plain) began[name] = time - 60
    else began[name] ??= last === null ? time - 60 : time + wait
    return began[name] === null ? null : time - began[name]
  }
  // The bass foot alternates pedals while the right hand jumps a manual.
  const update = finish((t, g, r) => {
    const loft = facts?.loft
    const [plan, moves] = loft === 'open' ? [openly, loosed] : [quietly, lifted]
    // Once she has been told, she stops. She has to have stopped before she
    // can lift anything, and have put it down before she can give it away.
    const stopped = since('stop', !!loft || facts?.edith === 'stopped', t)
    const u = since('lift', !!loft, t, stopped !== null && stopped < 1 ? 1 : 0)
    const left = u === null ? 0.7 : Math.max(0.7, plan.done - u)
    const gone = since('give', !!facts?.mittens, t, left)
    last = t
    const lifting = u ?? 0
    const again = loft === 'open' ? ease(lifting, plan.done, plan.done + 1) : 0
    const rest = stopped === null ? 0 : ease(stopped, 0, 0.9) * (1 - again)
    const giving = gone === null ? 0 : windowed(gone, -0.7, 0, 5.6, 6.6)
    if (rest > 0.4) hushed.add('organ')
    else hushed.delete('organ')
    if (loft === 'quiet' && lifting > plan.up) hushed.add('low C')
    else hushed.delete('low C')
    const beat = t * 2.35 + 0.087 * sin(t * 1.86) + 0.052 * sin(t * 0.69),
      phrase = beat % 16
    const bar = Math.floor(beat / 16) % 4
    const high = bar === 2 ? windowed(phrase, 0.6, 2, 6, 7.83) : windowed(phrase, 4.1, 4.68, 11.2, 12.2)
    const draw = bar === 3 ? windowed(phrase, 7.61, 9.34, 11.24, 13.45) : 0
    // What she is about, while she is not playing: over the keys, then beside
    // her, and in the end the window.
    const over = u === null ? 0.7 : windowed(lifting, -1, 0, plan.held[0] + 0.3, plan.held[0] + 1.4)
    const aside =
      u === null
        ? 0
        : windowed(lifting, plan.book[0] + 0.6, 2.2, 2.7, 3.3) * (loft === 'quiet' ? 1 : 0) -
          windowed(lifting, plan.held[1] - 1.1, plan.held[1] - 0.4, plan.held[1], plan.held[1] + 0.8)
    const gaze = loft === 'quiet' ? ease(lifting, plan.done - 0.9, plan.done + 0.7) * (1 - 0.2 * giving) : 0
    const playing = [0.21 + 0.041 * sin(beat * PI), 0.09 * sin(beat * 0.785), 0.054 * cos(beat * 0.785)]
    const still = [0.07 + 0.13 * over, 0.16 * over + 0.12 * aside - 0.52 * gaze, 0]
    body.rotation.set(...blend(playing, still, rest))
    head.rotation.set(
      ...blend(
        [0.37 - 0.24 * high, 0.22 * sin(beat * 0.785), 0],
        [
          0.24 + 0.2 * over + 0.12 * Math.abs(aside) - 0.2 * gaze,
          0.3 * over + 0.55 * aside - 1.06 * gaze,
          0.05 * gaze,
        ],
        rest,
      ),
    )
    // She looks round at him until she starts, and then she has the ice to
    // listen to. What she gives him she holds out without looking.
    r.focus = lerp(0.27, u === null ? 0.42 : 0.12, rest) * (1 - 0.85 * giving)
    r.hands = []
    for (const s of sides) {
      const notes =
        s > 0
          ? [1, 4, 7, 5, 8, 4, 3, 2, 1, 5, 3, 6, 5, 2, 4, 1]
          : [-6, -6, -4, -4, -3, -3, -8, -8, -5, -5, -2, -2, -6, -6, -8, -8]
      const i = Math.floor(phrase),
        f = phrase - i
      const note = (k) => notes[bar % 2 ? (16 - k) % 16 : k % 16]
      // Change fingers during the wrist lift, press on the downbeat.
      const stop = s < 0 ? draw : 0
      const strike = (1 - stop) * (1 - ease(Math.min(f, 1 - f), 0.05, 0.39))
      const finger = (k) => Math.abs(note(k % 16)) % 4
      const digit = finger(i + (f > 0.5 ? 1 : 0))
      const row = s > 0 ? high : 0
      // Waiting, she has one hand flat on the book. After it, both in her lap.
      const reach = s < 0 ? giving : 0
      const task = u === null ? (s > 0 ? flat : lap[s]) : keys(lifting, moves[s])
      const [px, py, pz, loose, curl, pinch] = reach ? blend(task, keys(gone, given), reach) : task
      const busy = Math.max(rest, reach)
      r.hands.push({
        curl: lerp(0.19 + 0.36 * stop, curl, busy),
        spread: 0.72 * (1 - stop) * (1 - busy),
        pinch: lerp(0.66 * stop, pinch, busy),
        roll: 0,
        notes: [0, 1, 2, 3].map((j) => (1 - busy) * strike * (j === digit ? 0.5 : 0.06)),
      })
      const interval = note(i + 1) - note(i)
      // Move the wrist by the difference between the intervals and the
      // fingers' own reach. The hand has to clear the red mitten at low C.
      const move = ease(f, 0.31, 0.9)
      const lateral = (j) => s * (1.5 - j) * 1.61
      const span = lerp(lateral(finger(i)), lateral(finger(i + 1)), move)
      const x = (s < 0 ? 2.8 : 7) + 1.41 * (note(i) + interval * move)
      // Let the wrist lead the fingers into a leap. Repeated bass
      // notes stay low while the other hand changes manuals.
      const jump = ease(Math.abs(interval), 0, 5)
      const lift = sin(PI * f) ** 2 * (0.95 + 1.93 * jump) + 6 * row * (1 - row)
      const lead = interval * windowed(f, 0.12, 0.51, 0.58, 1)
      const pedal = blend(
        [s * 6, 8 + (s < 0 ? 2 * sin((PI * beat) / 2) ** 2 : 0), 20 + 2 * s],
        [s * 5.4, 8, 15],
        rest,
      )
      const music = blend(
        [x - span, 55.51 + lift + 7.26 * row - 0.29 * strike, 32.85 + 5.45 * row],
        [-24, 74, 29 - 6 * windowed(phrase, 9.34, 10.55, 11.51, 12.88)],
        s < 0 ? draw : 0,
      )
      // Off the keys her elbow stays out at her side, wherever the hand goes.
      pose(s, pedal, blend(music, [px, py, pz], busy), blend([s * 0.75, -1, -0.64], [s, -0.2, -0.5], busy))
      const hand = limbs[s < 0 ? 0 : 1].hand
      const free = hand.quaternion.clone()
      hand.rotation.set(-1.45 + 0.14 * strike * (1 - busy), (-s * PI) / 2, 0.08 * s)
      hand.rotateX(0.038 * lead * (1 - busy))
      hand.quaternion.slerp(free, lerp(stop, loose, busy))

      // At the bottom of the stroke the finger pad touches the ivory.
      // Release it before moving sideways or reaching for a stop.
      const { shade, inverse, pad } = manuals[s < 0 ? 0 : 1]
      const onKeys = (1 - busy) * (1 - stop)
      const pressure = strike * ease(onKeys, 0.94, 1) * (1 - 4 * row * (1 - row))
      if (pressure > 0) {
        pad.set(x, 51.87 + 7.26 * row, 36.6 + 5.45 * row)
        pad.sub(hand.position).applyQuaternion(inverse.copy(hand.quaternion).invert())
        const fingers = r.hands[s < 0 ? 0 : 1]
        fingers.targets = []
        fingers.targets[digit] = pad
        fingers.targetWeight = pressure
      }
      shade.position.set(x - span - 0.5, 51.46 + 7.26 * row, 34.6 + 5.45 * row)
      shade.scale.set(0.34 + 0.019 * lift, 0.44 + 0.022 * lift, 1)
      shade.material.opacity = (0.83 - 0.1 * lift + 0.13 * strike) * onKeys ** 2
      shade.visible = shade.material.opacity > 0.001
    }
    const [near, far] = limbs.map((l) => l.hand)
    // The book goes to the bench beside her, or back where it was, square.
    const [taken, down] = plan.book
    const inHand = u === null ? 0 : windowed(lifting, taken, taken + 0.2, down - 0.2, down)
    const placed = u === null ? 0 : ease(lifting, taken, down)
    const place = loft === 'quiet' ? [20.8, bench + 1.39, -2.6] : [21.4, 48.4, 30.2]
    const under = grip(far, 0, -5.4, 0)
    book.position.set(
      ...blend(blend(psalms, place, placed), [under[0] + 0.6, under[1] - 2.2, under[2] + 0.8], inHand),
    )
    book.rotation.set(0.02 - 0.08 * inHand, lerp(0.16, loft === 'quiet' ? 0.5 : 0, placed), 0.05 * (1 - placed))
    markPage(inHand, placed)
    bookShadow(loft === 'quiet' ? ease(lifting, down - 0.36, down) : 0)
    woolShadow(ease(lifting, plan.held[1] - 0.31, plan.held[1]) * (1 - ease(gone ?? 0, 1, 1.4)))
    const pick = [plan.held, plan.spare]
    ;[first, second].forEach((m, i) => {
      const hidden = u === null || lifting < pick[i][0] || (gone !== null && gone > 4.75)
      m.visible = !hidden
      bare[i](u === null ? 0 : ease(lifting, pick[i][0], pick[i][0] + 0.16))
      if (hidden) return
      // The second is laid on the first, a little across it.
      const resting = [-20.9 + 1.4 * i, bench + 2.25 + 2.14 * i, -5.4 - 0.7 * i, 0.04, 0.42 - 0.5 * i, 0.05 * i]
      const lying = i ? [...spare, 0.7, 0.3, 0] : [...held, 0.05, 1.86, 0]
      // The first mitten turns across her lap as the other hand takes its cuff.
      const pass = i || loft === 'open' ? 1 : ease(lifting, 6.2, 6.75)
      carry(m, pass === 1 ? near : far, 1 - 2 * pass, lifting, pick[i], lying, resting)
      if (pass > 0 && pass < 1) {
        const a = grip(far, 0, -5.6, 0)
        const b = grip(near, 0, -5.6, 0)
        m.position.add(turn.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).multiplyScalar(pass))
      }
      if (gone !== null) {
        const out = [...m.position.toArray(), m.rotation.x, m.rotation.y, m.rotation.z]
        carry(m, near, -1, gone, [1, 60], out, out)
      }
      // Pinch both cuffs together but let the two palms hang apart.
      const together = loft === 'quiet' ? windowed(lifting, 6.28, 6.75, 7.93, 8.35) : 0
      const spread = (i ? 1 : -1) * Math.max(together, ease(gone ?? 0, 1, 1.42))
      if (spread) {
        m.translateY(1.28 * spread)
        m.translateX(0.36 * spread)
        m.translateZ(-6.4)
        m.rotateY((0.22 + 0.041 * sin(4.7 * (together ? lifting : gone))) * spread)
        m.translateZ(6.4)
      }
    })
    r.face = {
      smile: lerp(0.45 * high, 0.5 * gaze + 0.2 * giving, rest),
      effort: 0.48 * (1 - high) * (1 - rest),
      brow: lerp(0.46 * draw, 0.42 * gaze + 0.2, rest),
      y: lerp(-0.87 + 0.59 * high, -0.7 + 0.7 * gaze, rest),
      x: lerp(-0.89 * draw + 0.36 * sin(beat * 0.785), -0.5 * gaze, rest),
    }
  })
  return (time, dt, player, active, known, reduced) => {
    facts = known
    plain = !!reduced
    return update(time, dt, player, active, known, reduced)
  }
}

export function dell(scene, p, scale) {
  const shirt = 0x273c4b,
    hair = 0x2f2222
  const { root, body, head, limbs, part, pose, settleBody, finish } = figure(scene, p, scale, {
    yaw: -2.52,
    hip: 35,
    hair,
    shirt,
    skin: 0xdda589,
    pants: 0x21313a,
    shoe: ink,
    build: 1.13,
    shoulder: 14,
    jaw: 5.9,
  })
  jacket(body, shirt, -2, 1.12)
  // The tie sat on a closed jacket front and read as a lever. It now
  // lies on a pale shirt between the lapels.
  lapels(body, 0x35506a, 0xcfd9de)
  tie(body, ink)
  watchUniform(body, head, hair)
  for (const { upper, s } of limbs) {
    // The woven shield is sewn round the curved upper sleeve.
    const badge = (x, y, z) => [s * (5.73 + x - 0.091 * z * z - 0.017 * (y + 5) ** 2), y, z]
    const edge = [
      [-2.2, 1.95],
      [-3.5, 2.43],
      [-5.56, 2.21],
      [-7.25, 1.23],
      [-8, 0.15],
    ]
    const layer = (c, gap, shrink) =>
      upper.panel(
        c,
        edge.map(([y, w]) => [-1, -0.5, 0, 0.5, 1].map((a) => badge(gap, -5 + (y + 5) * shrink, a * w * shrink))),
      )
    layer(0x101d2c, 0.26, 1.18)
    layer(0xd3a35c, 0.38, 1)
    layer(0x243754, 0.49, 0.82)
    for (const k of sides) {
      upper.stroke(
        0xffd586,
        [badge(0.63, -5.45, 0), badge(0.63, -5.15, 0.82 * k), badge(0.63, -4.51, 1.48 * k)],
        0.24,
      )
      upper.stroke(0xe7b161, [badge(0.64, -4.11, 0), badge(0.64, -5, 0.59 * k), badge(0.64, -6.31, 0)], 0.19)
    }
    body.stroke(
      0x182331,
      [
        [s * 7, 30, 5],
        [s * 8, 32, -3],
        [s * 8, 24, -8],
      ],
      1.47,
    )
  }
  const receiver = part(head, 'Monitor headset')
  // A padded spring band over the cap, hard cups on felt cushions hung
  // from wire yokes, and a gooseneck microphone in a foam shield.
  for (const s of sides) {
    receiver.oval(0x30353c, s * 8, 5, 0, 1.5, 4.6, 4.3)
    receiver.oval(ink, s * 9.2, 5, 0, 1.6, 4, 3.7)
    for (const f of sides)
      receiver.stroke(
        0x878d92,
        [
          [s * 8.7, 9.3, 0],
          [s * 9.7, 8.5, f * 2.3],
          [s * 10.1, 6.7, f * 3.5],
          [s * 9.8, 5, f * 3.6],
        ],
        0.3,
      )
    receiver.oval(0x878d92, s * 8.7, 9.1, 0, 0.7, 0.9, 0.9)
  }
  receiver.oval(0x878d92, 10.2, 3.6, 1.6, 0.6, 0.8, 0.8)
  receiver.stroke(
    0x15171a,
    [
      [10.2, 3.6, 1.6],
      [11, 2.9, 4.4],
      [10, 2, 7.6],
      [7.4, 1.3, 9.6],
      [5.4, 1, 10],
    ],
    0.36,
  )
  receiver.oval(0x878d92, 5.9, 1.05, 9.95, 0.5, 0.62, 0.62)
  receiver.oval(0x23262b, 4, 1, 10, 2, 1.3, 1.3)
  earPlates(receiver)
  const lead = radioLead(part, body, head, receiver)
  const torch = part(root, 'Inspection torch')
  const swingLoop = inspectionTorch(torch, part)
  // The brass lamp lies beside the keyboard throughout the shift.
  // Close the hand before lifting and keep it on the grip until the
  // barrel touches the desk again. The lens points along its local Y.
  const rest = [25, 57.7, 39]
  const axisX = new Vector3(1, 0, 0)
  const axisY = new Vector3(0, 1, 0)
  const wrists = sides.map((s) =>
    new Quaternion()
      .setFromAxisAngle(axisY, -0.14 * s)
      .multiply(new Quaternion().setFromAxisAngle(axisX, -1.65))
      .multiply(new Quaternion().setFromAxisAngle(axisY, (-s * PI) / 2)),
  )
  const up = new Quaternion().setFromAxisAngle(axisX, -2.96)
  const gripAngle = new Quaternion()
    .setFromAxisAngle(axisY, 0.55)
    .multiply(new Quaternion().setFromAxisAngle(axisX, -PI / 2))
  const turn = new Quaternion()
  // His right hand can be carrying the torch or cupping the receiver.
  // Use the other hand to pick out the low screen above the keyboard.
  const aim = new Quaternion().setFromAxisAngle(axisY, 0.22)
    .multiply(new Quaternion().setFromAxisAngle(axisX, -2.21))
  // Two short entries, a pause to read the screen, then a correction.
  // Move between key groups only with the fingers off the keyboard.
  const type = (t, x, z) => {
    const beat = t % 4.6
    const across = windowed(beat, 0.89, 1.29, 2.37, 2.78)
    const back = windowed(beat, 2.45, 2.86, 3.92, 4.51)
    const skip = sin(PI * across) + sin(PI * back)
    const press = (at) => windowed(beat, at - 0.09, at, at + 0.045, at + 0.18)
    const index = press(0.25) + press(0.74) + press(1.51) + press(2.21) + press(3.66)
    const middle = press(0.48) + press(1.88) + press(3.29)
    const down = index + middle
    return {
      palm: [x + 2.42 * (across - back), 63.56 + 1.29 * skip - 0.76 * down, z + 1.6 * across - 0.76 * back],
      index,
      middle,
    }
  }
  const taps = ({ index, middle }, weight) => [
    0, 0, weight * (0.34 * middle - 0.12), weight * (0.43 * index - 0.13),
  ]
  let resting = false
  let indicate = 0
  const update = finish((t, g, r) => {
    const point = ease(indicate, 0.13, 0.93)
    const look = ease(indicate, 0, 0.6)
    const phase = t % 41.4
    const check = windowed(phase, 15, 16.45, 21.2, 22.37)
    const sweep = windowed(phase, 16.56, 18.57, 19.18, 21.42)
    const reach = windowed(phase, 14.93, 15.55, 22.03, 22.69)
    const grasp = windowed(phase, 15.43, 15.74, 21.91, 22.19)
    const lift = windowed(phase, 15.72, 16.5, 21.23, 21.92)
    const salute = r.hello * (1 - reach) * (1 - look)
    const flag = windowed(phase, 28.85, 29.62, 30.96, 31.74) * (1 - salute)
    r.focus = (1 - 0.93 * reach - 0.74 * flag) * (1 - look)
    const u = t % 13.8,
      radio = windowed(u, 5.1, 6.26, 8.81, 10.32) * (1 - reach) * (1 - salute),
      scan = windowed(u, 0.7, 2.2, 4.25, 5.59) - windowed(u, 8, 9.83, 11.3, 13.6)
    // His eyes find the switch, then lead the beam to the second set.
    const follow = windowed(phase, 16.36, 18.31, 19.06, 21.1)
    const down = reach - lift
    const lean = resting ? 0 : (1 - reach) * (1 - radio) * (1 - flag)
    body.rotation.set(
      0.23 + 0.166 * lean - 0.22 * radio + 0.16 * flag + 0.085 * down - 0.064 * lift,
      0.17 * scan + 0.14 * follow - 0.18 * down,
      -0.047 * down,
    )
    body.rotation.x = lerp(body.rotation.x, 0.33, look)
    body.rotation.y = lerp(body.rotation.y, 0.16, look)
    head.rotation.set(
      -0.41 - 0.134 * lean + 0.63 * radio + 0.54 * down + 0.14 * lift,
      0.39 * scan * (1 - reach) + 0.48 * follow - 0.19 * lift + 0.26 * down,
      0.13 * radio - 0.04 * follow,
    )
    head.rotation.x = lerp(head.rotation.x, -0.56, look)
    head.rotation.y = lerp(head.rotation.y, -0.04, look)
    settleBody()
    lead()
    const cup = grip(body, ...grip(head, 12.54, 4.46, -1.68))
    const left = type(u, -14.85, 49.6)
    const right = type(u + 1.1, 1.3, 48.75)
    // Park the free hand on the case as he sits back to listen or lifts the torch.
    const pause = resting ? 1 : Math.max(reach, radio, salute)
    const restHand = blend(left.palm, [-13, 60.45, 40.8], pause)
    const finger = blend(restHand, [-4, 81, 42], flag)
    if (point) {
      finger[0] = lerp(finger[0], 0.8, point)
      finger[1] = lerp(finger[1], 84, point)
      finger[2] = lerp(finger[2], 37, point)
    }
    finger[1] += 3.2 * sin(PI * point) * (1 - flag)
    pose(-1, [-9, 6, 23], finger)
    const travel = sin(PI * lift)
    const lamp = blend(rest, [6 + 17 * sweep, 68 + 0.45 * sin(4 * sweep), 32], lift)
    lamp[1] += 3.3 * travel
    lamp[2] -= 3.2 * travel
    torch.position.set(...lamp)
    torch.rotation.set(lerp(1.57, 1.36, lift), lerp(-0.12, 0.68 * sweep - 0.23, lift), 0, 'YXZ')
    torch.userData.glow = ease(lift, 0.49, 0.91)
    torch.userData.lift = lift
    swingLoop(lift, phase, sweep)
    const hold = grip(torch, 3.56, -0.85, -3.65)
    const showing = resting ? 1 : Math.max(flag, point)
    const keyboard = blend(right.palm, [5, 60.9, 42], showing)
    const hand = blend(blend(blend(keyboard, cup, radio), [10, 79, 13], salute), hold, reach)
    hand[1] += 3.6 * sin(PI * reach) + 2.4 * sin(PI * radio)
    hand[0] += 3 * sin(PI * radio)
    pose(1, [6, 5.6, 25], hand, [1, -1, 0.16])
    // Rest with the palms down. Turn each wrist independently on
    // the way to the switch, the headset or the monitor.
    // Both gestures share a wrist target, even if he was already
    // pointing when the porter spoke. The elbow can pass vertical.
    limbs[0].hand.quaternion.copy(wrists[0]).slerp(aim, lerp(flag, 1, point))
    const typingWeight = (1 - showing) * (1 - salute) * (1 - reach) * (1 - radio)
    const wrist = limbs[1].hand.quaternion
    wrist.copy(wrists[1])
    if (radio) wrist.slerp(turn.copy(body.quaternion).multiply(head.quaternion).multiply(up), radio)
    if (salute) wrist.slerp(up, salute)
    if (reach) wrist.slerp(turn.copy(torch.quaternion).multiply(gripAngle), reach)
    r.face = {
      smile: 0.39 * salute,
      effort: 0.53 * check,
      brow: 0.67 * radio + 0.26 * flag,
      x: lift * (1.54 * follow - 0.77) + 0.42 * down,
      y: -0.71 * (1 - radio) + flag + 0.57 * down,
    }
    r.hands = [
      {
        curl: 0.25 + 0.27 * point,
        point: lerp(flag, 1, ease(indicate, 0.45, 0.94)),
        notes: taps(left, (1 - pause) * (1 - flag) * (1 - point)),
      },
      {
        curl: 0.25 + 0.17 * radio - 0.22 * salute + 0.64 * grasp,
        spread: 0.44 * salute + 0.13 * radio,
        pinch: 0.27 * grasp,
        roll: 0.16 * salute,
        notes: taps(right, typingWeight),
      },
    ]
  })
  return (t, dt, player, active, facts, reduced, speech) => {
    const show = active && speech?.beat === 'hello'
    resting = reduced
    indicate = reduced ? Number(show) : Math.max(0, Math.min(1, indicate + (show ? dt / 0.84 : -dt / 0.64)))
    return update(t, dt, player, active, facts, reduced)
  }
}

// A rolled pool sole. Everything in front of the ball of the foot
// slopes up so the tread can rock forward without cutting the tiles.
const trainerPivot = 3.64 + 9.48 * cos(3 * PI / 16)
function poolTrainer(foot) {
  const blue = 0x123f60, teal = 0x268a95
  const sole = [
    [-5.6, 4.49, 9.48, 3.64, blue], [-5.23, 4.79, 9.92, 3.73, blue],
    [-4.95, 4.87, 10.05, 3.74, teal], [-4.7, 4.88, 10.09, 3.74, ivory],
    [-4.12, 4.84, 10.06, 3.74, ivory], [-3.98, 4.78, 10.04, 3.74, 0xcc7847],
    [-3.78, 4.74, 10, 3.74, 0xb35232],
  ]
  foot.grid(sole.length, 32, (j, i, a) => {
    const [y, w, d, offset, dye] = sole[j]
    const z = offset + d * cos(a)
    return foot.vertex(dye, w * sin(a), y + .28 * Math.max(0, z - trainerPivot), z, .88 + .12 * cos(8 * a))
  }, true, true)
  const cut = [
    [-3.79, 4.68, 9.91, 3.74], [-2.76, 4.69, 9.8, 3.7],
    [-2.12, 4.6, 9.56, 3.62], [-1.37, 4.52, 9.11, 3.34],
    [-.76, 4.31, 8.51, 2.94], [.72, 4.03, 7.04, 1.86],
    [2.25, 3.91, 5.3, 1.31], [3.18, 3.67, 4.52, 1.12],
    [4.21, 3.33, 3.65, .84], [4.55, 3.31, 3.51, .76],
    [5.23, 3.08, 3.33, .49], [6.55, 2.84, 2.93, .27],
  ]
  // Sample the same surface for the toe guard, tongue and side tapes.
  function upper(r, a, lift = 0) {
    const i = Math.floor(r)
    const [y, w, d, z] = cut[i].map((v, k) => lerp(v, cut[i + 1]?.[k] ?? v, r - i))
    const toe = Math.max(0, cos(a))
    const roll = .28 * Math.max(0, z + d * cos(a) - trainerPivot) * Math.max(0, 1 - r / 3)
    return [(w * (.95 + .08 * toe) + lift) * sin(a), y + roll + lift * toe, z + (d + lift) * cos(a)]
  }
  foot.grid(cut.length, 32, (j, i, a) => {
    const dye = j > 9 ? 0x31586c : j > 7 ? blue : cos(a) < -.62 ? teal : ivory
    return foot.vertex(dye, ...upper(j, a), .87 + .13 * cos(a))
  }, true, true)
  foot.grid(5, 15, (j, i) => {
    const a = (i - 7) * .119
    return foot.vertex(j === 4 ? 0xb57b49 : 0xe6d5b2, ...upper(.12 + .6 * j - .12 * Math.abs(a), a, .14))
  }, false)
  for (const s of sides) {
    for (const start of [1.29, 1.73]) {
      foot.grid(8, 4, (j, i) => {
        const a = s * (start - .104 * j + .071 * i)
        return foot.vertex(i === 3 ? teal : blue, ...upper(.23 + .9 * j, a, .13))
      }, false)
    }
  }
  foot.grid(6, 9, (j, i) => foot.vertex(j === 5 ? 0xd85a2b : teal,
    ...upper(3.53 + .77 * j, (i - 4) * (.113 + .006 * j), .14)), false)
  for (let i = 0; i < 3; i++) {
    for (const s of sides) {
      const path = Array.from({ length: 5 }, (_, j) =>
        upper(3.66 + i + .23 * j, s * (j - 2) * .27, j === 0 || j === 4 ? .04 : .31 + .127 * s))
      foot.stroke(ivory, path, .245, undefined, 1, 5, 6)
    }
  }
}

// Rotate round the flat leading edge of the tread, compensating for
// the outward turn of the foot before asking the leg solver to bend.
function braceTrainer(side, tilt) {
  const turn = side * .13
  const advance = trainerPivot * (1 - cos(tilt)) + 5.6 * sin(tilt)
  const y = 5.6 * cos(tilt) + trainerPivot * sin(tilt)
  return [side * 7 + advance * sin(turn), y, 27 + side * 4 + advance * cos(turn), turn, tilt]
}

export function maris(scene, p, scale) {
  const shirt = 0x174375,
    hair = 0x4e221a
  const { body, head, root, part, limbs, pose, settleBody, finish } = figure(scene, p, scale, {
    yaw: 0.69,
    hip: 31,
    shirt,
    hair,
    skin: 0xf2ad8b,
    browSize: 0.74,
    mouth: 0x9c463d,
    pants: 0x26384e,
    shoe: ivory,
    footwear: poolTrainer,
    build: 0.94,
    trim: ivory,
  })
  jacket(body, shirt, -3)
  for (const { lower } of limbs) cuff(lower)
  // The rubber pulls up at the temples and bunches behind the ears.
  // Cut the hem and its rolled edge on the same line around the skull.
  const crown = head.vertices.length
  const rubber = [0.36, 0, 0.25]
  head.fabric = rubber
  const hem = (a) => 9.98 - 2.07 * (1 - cos(a)) + 0.37 * sin(2 * a) - 0.11 * sin(5 * a)
  head.loft(
    0xf95819,
    [
      [9.72, 7.04, 7.51, -0.16, 0.52],
      [10.18, 7.47, 7.87, -0.16, 0.85],
      [10.66, 7.73, 7.99, -0.18, 1.14],
      [11.05, 7.56, 7.86, -0.21, 0.76],
      [11.51, 7.74, 8.03, -0.28],
      [12.17, 7.62, 7.77, -0.41],
      [13.3, 7.16, 7.31, -0.48],
      [14.5, 6.12, 6.48, -0.51],
      [15.58, 4.71, 5.26, -0.63],
      [16.29, 3.14, 3.77, -0.79],
      [16.66, 1.54, 2.1, -0.83],
      [16.77, 0.1, 0.11, -0.87],
    ],
    48,
    (v, a, i) => {
      const folds = sin(4 * a + i * 0.63) + 0.32 * sin(9 * a - i * 0.61)
      const pull = Math.max(0, 1 - i / 9)
      v[1] += (hem(a) - 9.98) * pull + 0.19 * folds * pull
      v[0] += 0.22 * folds * pull + 0.34 * (1 - pull)
      v[3] *= 0.96 + 0.12 * folds + 0.042 * cos(21 * a)
    },
  )
  head.loft(
    0xff963b,
    [
      [9.71, 7.19, 7.61, -0.14, 0.67],
      [9.98, 7.56, 7.99, -0.14, 1.2],
      [10.29, 7.47, 7.83, -0.14],
    ],
    48,
    (v, a) => (v[1] += hem(a) - 9.98 + 0.13 * sin(4 * a)),
  )
  for (const side of sides) {
    head.fabric = rubber
    // A low welded seam rounds the crown. Follow the actual folds instead
    // of passing a smooth arc through the compressed rubber.
    const line = []
    const columns = [4, 4, 4, 4, 4, 4, 5, 7, 12]
    const sample = (row, col) => {
      const i = crown + 3 * (row * 48 + (48 + side * col) % 48)
      line.push(head.vertices.slice(i, i + 3))
    }
    for (let i = 0; i < columns.length; i++) sample(i + 1, columns[i])
    for (let i = columns.length - 2; i >= 0; i--) sample(i + 1, 24 - columns[i])
    const seam = line.map((p, i) => {
      if (!i || i === line.length - 1) return p
      // Ease over the shoulder of the crown without sinking into it.
      const [x, y, z] = p.map((q, j) => 0.46 * q + 0.27 * (line[i - 1][j] + line[i + 1][j]))
      return [x + side * 0.06, y + (y > 15 ? 0.18 : 0.04), z * 1.012]
    })
    head.stroke(0x9c2c13, seam, 0.22, undefined, 1, 5)
    head.stroke(
      0xffa748,
      seam.map(([x, y, z]) => [x + 0.15 * side, y + 0.07, z]),
      0.135,
      undefined,
      1,
      5,
    )
    head.fabric = null
    // Broken strands are tucked behind the ear, with loose tips on the neck.
    const lock = (colour, radius, path) =>
      head.stroke(
        colour,
        path.map(([x, y, z, w]) => [side * x, y, z, w]),
        radius,
        [side, 0, 0.38],
        0.61,
        5,
      )
    lock(hair, 1.22, [
      [4.45, 10.4, 5.21, 0.4],
      [5.72, 8.48, 4.39],
      [6.31, 6.88, 2.49],
      [6.39, 5.23, 1.71, 0.62],
      [6.02, 3.34, 1.92, 0.04],
    ])
    lock(0x9c4223, 0.29, [
      [4.34, 10.31, 5.63, 0.34],
      [5.79, 8.19, 4.78],
      [6.87, 6.64, 2.79],
      [6.56, 4.31, 2.18, 0.04],
    ])
    lock(0x351b1a, 0.33, [
      [5.77, 8.47, 4.27],
      [6.33, 6.93, 3.53],
      [5.97, 5.2, 3.24, 0.78],
      [5.83, 3.86 + side * 0.47, 3.65, 0.04],
    ])
    for (let j = 0; j < 3; j++) {
      const x = 6.46 - j * 0.78
      const z = -1.74 - j * 1.86
      const end = -0.07 - j * 0.97 + side * 0.42
      lock(j === 1 ? 0x72301a : hair, 1.49, [
        [x, 8.47, z, 0.42],
        [x + 0.44, 6.25, z - 0.6],
        [x - 0.08, 3.49, z],
        [x + 0.63, 1.26, z + 0.21, 0.58],
        [x - 0.23, end, z - 0.97, 0.28],
        [x - 1.27, end - 0.37, z - 0.15, 0.04],
      ])
      lock(0xb9572b, 0.22, [
        [x + 0.83, 6.28, z],
        [x + 0.86, 3.32, z + 0.28],
        [x + 1.15, 1.36, z + 0.02],
        [x, end - 0.52, z - 1, 0.04],
      ])
    }
    // The pool's wave badge sits on top of the shallow folds.
    head.oval(0xffcc78, side * 7.59, 10.84, 0.7, 0.57, 1.86, 2.07)
    head.oval(0x103c56, side * 7.79, 10.84, 0.7, 0.49, 1.56, 1.83)
    for (const y of [10.44, 11.26])
      head.stroke(
        0xaff5eb,
        [
          [side * 8.16, y, -0.67],
          [side * 8.31, y + 0.17, 0.03],
          [side * 8.31, y - 0.16, 1.22],
          [side * 8.16, y + 0.08, 2.14],
        ],
        0.157,
      )
  }
  const goggles = part(root, 'Swim goggles')
  const strap = part(goggles, 'Goggle strap')
  let restingX, flex, previousDrift
  const gleam = part(goggles, 'Pool light')
  const fitAngle = goggles.quaternion.clone()
  const fitPoint = goggles.position.clone()
  for (const s of sides) {
    // Dark, convex glass with a reflected strip of water along the bottom.
    // Build the rolled bezel in the lens plane so the inside face still
    // meets the cuff at the same depth during a wipe.
    const x = s * 3.48
    goggles.fabric = [0.19, 0, 0.04]
    goggles.oval(0x163443, x, 0, -0.75, 3.3, 2.3, 1.3)
    goggles.oval(0x112936, x, 0, 0, 3.57, 2.51, 1.2)
    goggles.fabric = [0.44, 0, 0.15]
    hoop(goggles, ink, s * 3.43, 0, 0.66, 3.51, 0.48, 2.42)
    hoop(goggles, 0x285860, s * 3.43, 0, -1.3, 3.2, 0.5, 2.2)
    goggles.fabric = [0.29, 0.43, 0.12]
    goggles.grid(4, 28, (j, i, a) => {
      const r = [3.61, 3.48, 3.24, 3.05][j]
      const z = [0.97, 1.24, 1.27, 0.87][j]
      const metal = [0x743a25, 0xe7a24d, 0xffde88, 0x703925][j]
      const highlight = 0.76 + 0.37 * sin(a) + 0.27 * cos(4 * a + 0.5 * s)
      return goggles.vertex(metal, x + r * cos(a), 0.67 * r * sin(a), z, highlight)
    })
    goggles.fabric = null
    gleam.oval(0xfffcdf, x - 1.18, 0.79, 1.14, 0.86, 0.23, 0.14, 0.51, 8)
    gleam.oval(0xbcfef0, x - 0.04, 1.21, 1.07, 0.24, 0.18, 0.16, 0, 7)
    goggles.stroke(
      0x318f97,
      [
        [x - 2.49, -0.78, 0.86, 0.06],
        [x - 1.17, -1.25, 0.98, 0.84],
        [x + 0.43, -1.32, 1.06],
        [x + 2.21, -0.89, 0.92, 0.13],
      ],
      0.36,
    )
    goggles.oval(ink, s * 7.05, 0, 0.1, 0.75, 1, 0.7)
    goggles.oval(0xe6ab56, s * 7.23, 0.09, 0.73, 0.45, 0.76, 0.29, 0, 8)
    const band = [
      [s * 7.2, 0, 0], [s * 8.7, -1.9, -1], [s * 8.25, -6.7, .54],
      [s * 4.3, -11.34, 1.34], [0, -12, 1.6],
    ]
    strap.stroke(0x113841, band, .79, [0, 0, 1], .39, 7)
    const trim = band.map(([x, y, z]) => [x, y, z + .31])
    strap.stroke(0x75c7c1, trim, .15, undefined, 1, 4, 10)
  }
  goggles.stroke(
    0xf4c573,
    [
      [-0.75, 0.35, 0.55],
      [0, 0.95, 0.95],
      [0.75, 0.35, 0.55],
    ],
    0.3,
  )
  box(strap, 0xc28b46, 0, -12, 1.73, 3.42, 2.12, .78)
  box(strap, 0xf2d7a4, 0, -11.18, 2.1, 3.4, .33, .26)
  for (const s of sides) box(strap, 0x112433, s * .76, -12, 2.15, .83, 1.36, .26)
  let blendTime = 0,
    greetingTime = 0,
    weight = 0
  const perform = finish((t, g, r) => {
    // Finish one wipe and tip the lenses towards the light before
    // meeting the visitor's eyes. Keep the independent idle underneath.
    const look = weight * ease(greetingTime, 2.5, 3.38)
    const raised = windowed(greetingTime, 1.12, 2.03, 2.53, 3.5)
    const fit = (1 - weight) * windowed(t % 29.1, 11.23, 12.29, 15.47, 16.56)
    const u = t % 9.7,
      polish = lerp(windowed(u, 0.4, 1.3, 3.99, 4.7), 1 - ease(greetingTime, 0.9, 1.35), weight) * (1 - fit),
      check = lerp(windowed(u, 4.92, 6.15, 7.76, 9.5), raised, weight) * (1 - fit) + fit
    body.rotation.x = 0.39 - 0.28 * check - 0.19 * look
    head.rotation.set(
      0.53 - 0.77 * check - 0.78 * look,
      (1 - fit) * 0.16 * sin(2 * t) * (1 - 0.8 * look),
      0.15 * check * (1 - fit),
    )
    // Locate the bridge only after the gaze and shoulders have settled.
    r.focus = (1 - 0.91 * fit) * (1 - weight + look)
    settleBody()
    fitAngle.multiplyQuaternions(body.quaternion, head.quaternion)
    fitPoint.set(...grip(body, ...grip(head, 0, 6.3, 9.17)))
    goggles.position.set(0, 48 + 30 * check + 1.53 * polish, 31 - 7 * check + 3 * r.hello).lerp(fitPoint, fit)
    const inspect = lerp(
      windowed(t % 29.1, 24.61, 25.5, 26.38, 27.74),
      windowed(greetingTime, 1.67, 2.21, 2.42, 2.91),
      weight,
    )
    goggles.rotation.set(
      (0.38 + 0.074 * polish * sin(t * 11 - 0.5)) * (1 - check),
      0.43 * inspect - 0.17 * polish,
      -0.19 * inspect + 0.087 * polish * cos(t * 11),
    )
    goggles.quaternion.slerp(fitAngle, fit)
    // Hinge the loose strap at its two lugs. As the frame lifts,
    // the buckle stays below the bridge and trails the hands.
    const tug = windowed(u, 4.94, 5.77, 6.06, 6.72) - windowed(u, 7.81, 8.45, 8.88, 9.53)
    strap.rotation.x = -0.85 * goggles.rotation.x - 0.12 - 0.26 * tug - 0.065 * polish * sin(t * 11 - 1.1)

    strap.scale.y = 1 + 0.059 * tug + 0.024 * polish * cos(t * 11 - 0.4)

    // The buckle lags behind the wipe. Weight the bend from the resting
    // strap so the lugs stay fixed and repeated wipes never stretch it.
    const band = strap.geometry.attributes.position
    if (!restingX) {
      restingX = Float32Array.from({ length: band.count }, (_, i) => band.getX(i))
      flex = Float32Array.from({ length: band.count }, (_, i) => ease(-band.getY(i), 0, 11) ** 2)
    }
    const drift = 1.25 * polish * sin(11 * t - 1.6) + 1.8 * tug + 1.19 * inspect
    if (drift !== previousDrift) {
      previousDrift = drift
      for (let i = 0; i < band.count; i++) band.setX(i, restingX[i] + drift * flex[i])
      band.needsUpdate = true
    }
    gleam.position.x = 0.68 * sin(goggles.rotation.y * 2.6) + 0.42 * (1 - check)
    gleam.position.y = -0.56 * goggles.rotation.x
    gleam.scale.y = 0.7 + 0.3 * check
    // The nearer heel lifts as the cuff bears down, then settles
    // when she raises the goggles or turns to the visitor.
    const heel = (1 - weight) * (1 - fit) * (
      .175 * windowed(u, 1.03, 1.7, 1.85, 2.28) +
      .125 * windowed(u, 2.48, 2.92, 3.19, 3.7) +
      .158 * windowed(u, 4.86, 5.5, 5.69, 6.21)
    )
    // The inside of the right lens travels over the striped cuff.
    for (const s of sides)
      pose(
        s,
        braceTrainer(s, s < 0 ? heel : 0),
        grip(
          goggles,
          s * (8.15 + 1.46 * check) - (s === 1 ? polish * (7.9 + 1.43 * sin(t * 11)) : 0),
          0.23 - 2.05 * fit + (s === 1 ? polish * (3.96 + 0.46 * cos(t * 11)) : 0),
          s === 1 ? -4.36 * polish : 0,
        ),
      )
    r.face = {
      effort: 0.52 * polish + 0.27 * fit,
      brow: 0.56 * check + 0.4 * look,
      y: -0.9 + 0.92 * check + 0.95 * look,
      tilt: 0.44 * (check - fit),
    }
    r.hands = sides.map((s) => ({
      curl: 0.53 + 0.14 * fit + (s === 1 ? 0.29 * polish : 0),
      pinch: 0.69 + 0.24 * polish,
      roll: (s === 1 ? 0.57 * polish : 0) + 0.08 * polish * sin(13 * t) * s,
      bend: 0.17 * fit + (s === 1 ? 0.24 * polish : 0),
    }))
  })
  return (time, dt, visitor, active, facts, reduced) => {
    // Reverse a partial blend if the panel reopens while the goggles
    // are still returning to the idle pose. Freeze the cue on dismissal.
    if (reduced) blendTime = greetingTime = 0
    else if (active) {
      greetingTime = Math.min(4, greetingTime + dt)
      blendTime = Math.min(1, blendTime + dt / 0.55)
    } else {
      blendTime = Math.max(0, blendTime - dt / 0.72)
      if (!blendTime) greetingTime = 0
    }
    weight = ease(blendTime, 0, 1)
    const response = perform(time, dt, visitor, active, facts, reduced)
    for (const { contact, foot } of limbs) {
      const roll = foot.rotation.x / .175
      contact.position.x += 4.8 * roll * sin(foot.rotation.y)
      contact.position.z += 4.8 * roll * cos(foot.rotation.y)
      contact.scale.set(.39, .79 - .35 * roll, 1)
      contact.material.opacity = .98 - .14 * roll
    }
    return response
  }
}

// Frida Östman, among the pots and, later on, at the end of her own bed. The hat
// is on her head, or a thing of its own when she is going to take it off.
export function ostman(scene, p, scale, o) {
  const hair = 0x462623,
    shirt = 0x63814b
  const made = figure(scene, p, scale, {
    shirt,
    hair,
    skin: 0xe7b492,
    pants: 0x4f472a,
    shoe: 0x773928,
    trim: 0xd7bc79,
    ...o,
  })
  const { root, head, body, part } = made
  jacket(body, shirt, -8)
  apron(body, 0x854129, 0xd49c67, 24, -10, 8)
  const crown = head.vertices.length
  hairline(head, hair, 7)
  // Sweep the lower locks into the braid without moving the crown under the brim.
  for (let i = crown; i < head.vertices.length; i += 3) {
    const gather = ease(-head.vertices[i + 2], 0, 5) * ease(-head.vertices[i + 1], -6, 3)
    head.vertices[i] = lerp(head.vertices[i], -3.7, 0.55 * gather)
    head.vertices[i + 1] += 1.5 * gather
  }
  for (let i = 0; i < 3; i++) {
    head.stroke(hair, [
      [5.8 - i, 7.1 + i, -5.1, 0.3], [4.4 - i, 4.5 + i, -7.8],
      [1 - i, 1.4 + i, -8.5], [-3, -0.2 + i, -8.1], [-5, -1, -5.9, 0.4],
    ], 0.84, [0, 0, 1], 0.72, 6, 12)
  }
  seedPocket(body)
  shoulderPlait(body, hair)
  const hat = o.loose ? part(root, 'Straw hat') : head
  hat.userData.profile = p.profile
  brimmedHat(hat, 0xe6b464, 0x824134, 0xd59254, 14.21, 8.64, 10.78, 7.06)
  return { ...made, hat, moth: silkMoth(part, hat) }
}

// Cut the linen to the finished blouse and the pocket to the apron beneath it.
function seedPocket(body) {
  const flax = 0xf6dfac
  const edge = 0xdba56c
  const along = (n, at) => Array.from({ length: n + 1 }, (_, i) => at(i / n))
  for (const s of [-1, 1]) {
    const collar = (u, v) => {
      const angle = 1.44 * u + 0.035
      const spread = 2.56 * v * (1 - u ** 3)
      const x = s * ((4.92 + spread) * sin(angle) + 0.62 * v)
      const y = 34.34 - v * (3.82 + 1.51 * sin(PI * u) - 2.87 * u * u)
      const z = body.chest(x, y) + 0.61 + 0.28 * sin(PI * v)
      return [x, y, z]
    }
    body.panel(flax, along(4, (v) => along(10, (u) => collar(u, v))))
    body.stroke(0xc18a56, along(10, (u) => collar(u, 1)), 0.21, undefined, 1, 5, 12)
  }
  body.oval(0x934732, 0, 29.56, body.chest(0, 29.56) + 0.23, 0.91, 0.92, 0.35)
  body.oval(gold, 0, 29.56, body.chest(0, 29.56) + 0.54, 0.66, 0.66, 0.24)
  const hem = (u) => {
    const x = 19.84 * u - 9.92
    return [x, -8, body.chest(x, -8) + 3.08]
  }
  body.stroke(edge, along(14, hem), 0.2, undefined, 1, 5, 18)
  const pouch = (u, v) => {
    const x = (2 * u - 1) * (5.28 - 0.31 * v)
    const y = 16.72 - 6.07 * v - (0.48 + 0.44 * v) * sin(PI * u)
    return [x, y, body.chest(x, y) + 1.37 + 0.24 * sin(PI * u) * (1 - v)]
  }
  body.panel(0x9c5133, along(8, (v) => along(12, (u) => pouch(u, v))))
  body.stroke(0x592c21, along(12, (u) => pouch(u, 0)), 0.28, undefined, 1, 5, 12)
  body.stroke(edge, along(12, (u) => pouch(u, 0.1)), 0.18, undefined, 1, 5, 12)
  body.stroke(edge, along(12, (u) => pouch(u, 1)), 0.14, undefined, 1, 5, 12)
  for (const u of [0, 1]) {
    body.stroke(edge, along(8, (v) => pouch(u, v)), 0.14, undefined, 1, 5, 8)
    body.oval(gold, ...pouch(u, 0.09), 0.38, 0.39, 0.22, 0, 7)
  }
  // A little sprig in chain stitch.
  const seam = (u, v) => {
    const p = pouch(u, v)
    p[2] += 0.24
    return p
  }
  body.stroke(flax, [seam(0.29, 0.89), seam(0.54, 0.56), seam(0.69, 0.22)], 0.16)
  for (const [u, v, angle] of [[0.37, 0.58, 0.4], [0.49, 0.43, 0.5], [0.57, 0.68, -1.45], [0.68, 0.51, -1.28]]) {
    body.oval(flax, ...seam(u, v), 0.41, 1.06, 0.17, angle, 6)
  }
}

// Gather the hair at the nape and carry it over the right strap. It rests on
// the shirt and moves with the shoulder, leaving the hat hand free to rise.
function shoulderPlait(body, hair) {
  const line = [
    [-2, 40.5, -5.7], [-5, 38, -4.6], [-6.8, 36.6, -0.5], [-7.3, 36.1, 3.7],
    [-6.15, 34.8, 6.65], [-4.9, 32, 8.9], [-4.23, 30, 10.1], [-3.81, 28.4, 10.92],
    [-3.27, 26.69, 11.26],
  ]
  const colours = [hair, 0x572d23, 0x392221]
  body.fabric = [0.57, -0.46, 0.51]
  for (const [strand, colour] of colours.entries()) {
    const glints = []
    const plait = Array.from({ length: 33 }, (_, i) => {
      const j = Math.min(line.length - 2, Math.floor(i / 4))
      const [x, y, z] = blend(line[j], line[j + 1], i / 4 - j)
      const w = 1 - 0.37 * i / 32
      const a = PI * (i / 4.8 + 2 * strand / 3)
      // The outward face turns from the top of the shoulder to the bib.
      const turn = ease(i, 11, 22)
      const depth = 0.91 * w * sin(2 * a)
      const u = x + 1.21 * w * sin(a), v = y + depth * (1 - turn), r = z + depth * turn
      glints.push([u + 0.28, v + 0.98 * w * (1 - turn), r + 1.07 * w * turn, w])
      return [u, v, r, w]
    })
    body.stroke(colour, plait, 1.29, [0, 1, 1], 0.95, 8, 68)
    body.stroke(0x885038, glints, 0.145, undefined, 1, 5, 57)
  }
  const tie = line.at(-1)
  body.stroke(hair, [tie, [-2.75, 25.2, 11.57], [-1.35, 24.1, 11.74, 0.15]], 1.17)
  body.stroke(0x79402c, [tie, [-3.6, 25.1, 12.1], [-2.71, 23.95, 12, 0.08]], 0.42)
  body.stroke(hair, [[-5.9, 37.7, -3], [-9, 36, 2], [-7.74, 33.6, 7], [-5.5, 32, 9, 0.1]], 0.29)
  body.fabric = null
  body.oval(0xac4232, ...tie, 1.73, 0.84, 1.57)
}

export function fern(scene, p, scale) {
  const { root, head, body, hat, moth, part, fixture, pose, settleBody, finish } = ostman(scene, p, scale, {
    yaw: 0.22,
    loose: true,
  })
  const can = part(root, 'Long-spout watering can')
  can.rotation.order = 'YXZ'
  can.fabric = [0.32, 0.26, 0.21]
  // A galvanised can painted teal: an open mouth with water standing in
  // it, a hood over the spout half, two pressed hoops, a braced spout
  // and a brass rose drilled with holes.
  const teal = 0x358b86
  can.loft(
    teal,
    [
      [-9, 8.1, 8.1, 0, 0.72],
      [-8.5, 8.7, 8.7, 0, 0.88],
      [8, 8.7, 8.7],
      [8.7, 8.9, 8.9],
      [8.6, 8.3, 8.3, 0, 0.6],
      [7.8, 8.15, 8.15, 0, 0.49],
      [-8.3, 8.15, 8.15, 0, 0.21],
    ],
    28,
  )
  const level = reservoir(part, can)
  can.loft(
    0x2f7b77,
    [
      [8.5, 8.8, 8.8, 0, 0.9],
      [9.1, 8.7, 8.7],
    ],
    28,
    (v) => {
      v[0] = Math.max(0, v[0])
    },
  )
  for (const y of [-5.6, 3.4])
    can.stroke(
      0x2a6f6c,
      Array.from({ length: 25 }, (_, i) => [8.75 * sin((i * PI) / 12), y, 8.75 * cos((i * PI) / 12)]),
      0.5,
    )
  can.stroke(
    gold,
    Array.from({ length: 25 }, (_, i) => [8.85 * sin((i * PI) / 12), 8.75, 8.85 * cos((i * PI) / 12)]),
    0.42,
  )
  can.stroke(
    0x335958,
    [
      [-8.4, 7, 0],
      [-7.7, 11.6, 0],
      [-4, 14.2, 0],
      [0, 15, 0],
      [4, 14.2, 0],
      [7.7, 11.6, 0],
      [8.4, 7, 0],
    ],
    0.95,
    [0, 0, 1],
    0.75,
    8,
  )
  can.stroke(
    teal,
    [
      [6.5, -5.4, 0, 1.25],
      [11, -4, 0, 1.1],
      [16, 0.8, 0, 0.8],
      [20.6, 5.6, 0, 0.6],
    ],
    2.1,
  )
  can.stroke(
    0x2a6f6c,
    [
      [8.4, 6.4, 0],
      [12, 3.4, 0],
      [15.2, 0.4, 0],
    ],
    0.45,
  )
  can.stroke(
    gold,
    [
      [19.6, 4.6, 0, 0.5],
      [20.8, 5.8, 0, 0.75],
      [21.9, 6.9, 0, 1.1],
    ],
    2.6,
  )
  can.oval(gold, 22.1, 7.1, 0, 3.1, 0.55, 3.1, -0.79)
  const holes = []
  for (let k = 0; k < 7; k++) {
    const rho = k ? 1.7 : 0,
      turn = (k * PI) / 3
    const opening = [22.6 + 0.71 * rho * cos(turn), 7.6 - 0.71 * rho * cos(turn), rho * sin(turn)]
    holes.push(opening)
    can.oval(0x5e3d1c, ...opening, 0.34, 0.34, 0.34, 0, 6)
  }
  enamel(can)
  const drops = Array.from({ length: 18 }, (_, i) => {
    const bead = part(root, 'Droplet')
    bead.fabric = [0.16, 0.09, 0.03]
    bead.loft(i % 3 ? 0x58a6b5 : 0xf2fff9, [
      [-0.83, 0.07, 0.07],
      [-0.48, 0.47, 0.47, 0, 0.65],
      [0.12, 0.42, 0.42, 0, 1.68],
      [1.21, 0.04, 0.04, 0, 1.28],
    ], 6)
    return bead
  })
  // Evaluate the spout at emission so the drops already in flight
  // keep falling independently of Frida's hands.
  const marks = [
    [435, 542, 0.27, 8.1],
    [431, 517, -1.16, 2.64],
    [391, 510, 0.19, 3.01],
    [360, 513, -1.89, 8.1],
  ]
  const route = stations(root, 0.362, marks, [0, 1, 2, 3, 2, 1, 2, 1, 0, 1, 2, 3, 2, 3, 2, 1])
  const sway = hangingBasket(part, fixture([330, 512, 0], 'Landing hook'), scale)
  const plants = [0, 3].map((idx) => geranium(part, fixture(marks[idx], 'Planter'), idx === 3))
  const direction = new Vector3(), vertical = new Vector3(0, 1, 0)
  function pour(u, near) {
    const lift = windowed(u, 0.61, 2.07, 5.69, 7.76)
    const tilt = windowed(u, 1.29, 2.49, 5.32, 6.68)
    const sweep = windowed(u, 2.7, 4.87, 5.59, 7.1)
    return {
      lift,
      tilt,
      sweep,
      x: -6 + 2 * lift + 4 * sweep,
      y: 48 + 6 * lift - 2 * sweep,
      z: 21 + 5 * lift - 2 * sweep,
      angle: -0.92 * tilt - 0.04 * lift,
      yaw: near ? -0.69 * tilt : 0,
    }
  }
  // Down the bee ladder, by way of the back of the fountain. Wherever she is when
  // she hears it, she finishes the pot she is on first.
  const way = [[1, 3], [3], [3], []]
  const leave = (k) =>
    stations(
      root,
      0.4,
      [
        [...marks[k].slice(0, 3), 0.2],
        ...way[k].map((i) => [marks[i][0], marks[i][1], i === 1 ? -1.55 : -0.42, 0]),
        [316, 580, -0.42, 0],
      ],
      way[k].map((_, i) => i).concat(way[k].length, way[k].length + 1),
    )
  let wanted = false,
    settled = false,
    busy = false,
    // The moment on her round she stopped at, and the way from there.
    held = null,
    exit = null,
    stopped = 0,
    left = null
  function round(t) {
    const step = route(t)
    if (!wanted) {
      held = exit = left = null
      return step
    }
    if (held === null) {
      const u = step.away - 0.9
      if (!settled && !(u >= 0 && step.turn === 0 && (u < 0.06 || u >= marks[step.station][3]))) return step
      held = t
      stopped = settled ? t - 600 : t
      if (!settled) exit = leave(step.station)
    }
    const u = t - stopped
    if (settled || !exit) return { ...step, gone: true, over: u }
    const before = route(held),
      stood = { ...root.userData.gait }
    if (left === null && u > 6.2 && !busy) left = t
    const walk = left === null ? 0 : Math.min(t - left, 30)
    const next = exit(walk),
      k = ease(u, 0, 1.2)
    const last = way[before.station].length + 1
    const gone = walk > 1 && next.station === last && next.away >= 0
    if (gone) settled = true
    if (k === 1) return { ...next, at: () => -100, over: u, gone }
    const gait = root.userData.gait
    for (const key of Object.keys(gait)) gait[key] = lerp(stood[key], gait[key], k)
    return {
      ...next,
      at: before.at,
      visit: before.visit,
      shift: lerp(before.shift, next.shift, k),
      bob: lerp(before.bob, next.bob, k),
      lag: lerp(before.lag, next.lag, k),
      leadTurn: lerp(before.leadTurn, next.leadTurn, k),
      foot: (s) => blend(before.foot(s), next.foot(s), k),
      over: u,
    }
  }
  const onHead = new Quaternion(),
    tippedBack = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.33),
    inHand = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.95),
    seat = new Vector3()
  const update = finish((t, g, r) => {
    const { at, shift, bob, foot, lag, leadTurn, visit, sweep: stride = 0, over: d = -1, gone = false } = round(t)
    root.visible = !gone
    // She looks at the hat, and puts it back on, and then the can goes down.
    const off = windowed(d, 1.25, 2.1, 3.1, 3.95),
      stoop = windowed(d, 4.1, 5.1, 5.3, 6.1),
      free = ease(d, 0.3, 1.1)
    const u = Math.max(at(0), at(3))
    const near = at(0) >= 0
    const { lift, tilt, sweep, x, y, z, angle, yaw } = pour(u, near)
    const check = windowed(at(1), 0.07, 0.8, 1.57, 2.48)
    const dip = windowed(at(2), 0.06, 1, 1.89, 2.87)
    const look = windowed(u, 0.22, 1.43, 6.68, 7.72)
    const sniff = check * (visit % 4 === 1 ? 1 : 0.3)
    r.focus = (1 - 0.74 * tilt) * (1 - 0.9 * Math.max(off, stoop))
    body.position.set(shift * (1 - lift) + 2.4 * sweep, 51 + bob - 9 * dip - 11 * stoop, 2 * dip)
    body.rotation.set(0.12 + 0.32 * lift + 0.32 * dip + 0.62 * stoop, 0.12 * sweep - 0.22 * check - 0.12 * stoop, -0.059 * tilt)
    head.rotation.set(
      0.18 + 0.15 * look - 0.17 * lift + 0.27 * dip + 0.3 * off - 0.2 * stoop - 0.19 * tilt,
      -0.37 * sniff + 0.36 * look + 0.14 * sweep + 0.12 * off - 0.2 * stoop,
      -0.084 * tilt + 0.07 * off,
    )
    settleBody()
    const spot = [-15, 9.4, 22]
    const down = ease(d, 4.1, 5.15)
    if (d < 5.2 || gone !== true) {
      if (d >= 5.2) {
        // It stays where she put it.
        if (can.parent === root) {
          can.position.set(...spot)
          can.rotation.set(0, 0, 0)
          root.updateMatrixWorld()
          scene.attach(can)
        }
      } else {
        if (can.parent !== root) {
          root.add(can)
          can.scale.setScalar(1)
        }
        can.position.set(
          ...blend(
            [
              x + (1 - lift) * shift * 0.5,
              y + (1 - lift) * (5 + bob) - 19 * dip + 6 * check,
              z + lag + 12 * dip,
            ],
            spot,
            down,
          ),
        )
        can.rotation.set(0.037 * lag * (1 - down), (yaw - 0.18 * leadTurn) * (1 - down), (angle + 0.32 * dip) * (1 - down))
      }
    } else if (can.parent === root) {
      scene.add(can)
      can.position.set(...world(point(352, 522)))
      can.position.y += 9.4 * scale
      can.rotation.set(0, 0.5, 0)
      can.scale.setScalar(scale)
    }
    level()
    // The hat, on her head or in her hand.
    onHead.copy(body.quaternion).multiply(head.quaternion)
    seat.copy(head.position).multiply(body.scale).applyQuaternion(body.quaternion).add(body.position)
    // Tip the brim about its seat, keeping the crown and moth together.
    hat.quaternion.copy(onHead).multiply(tippedBack).slerp(inHand, off)
    const brim = new Vector3(0, 10.8, 0)
    const worn = new Vector3(0, 11.92, 0).applyQuaternion(onHead).add(seat).toArray()
    const centre = blend(worn, [5, 60, 24], off)
    centre[2] += 10 * sin(PI * off)
    hat.position.set(...centre).sub(brim.applyQuaternion(hat.quaternion))
    const idle = (s) => [s * 13.6, 42.5 + bob, 3 + s * 7 * stride]
    const held2 = can.parent === root ? grip(can, -4, 14, 0) : [spot[0] - 4, spot[1] + 14, spot[2]]
    // Offset the footprint in the floor frame. Both its weight and
    // direction must stay fixed while the pelvis turns above it.
    const leftFoot = foot(-1)
    const facing = root.rotation.y
    const ankleX = root.position.x + 512 + scale * (cos(facing) * leftFoot[0] + sin(facing) * leftFoot[2])
    const edge = ease(ankleX, 428, 432.2) * ease(cos(facing + leftFoot[3] - 0.18), 0.45, 0.98)
    const relative = marks[0][2] - facing
    leftFoot[0] += edge * (2.6 * cos(relative) - 6.9 * sin(relative))
    leftFoot[2] -= edge * (6.9 * cos(relative) + 2.6 * sin(relative))
    pose(-1, leftFoot, blend(held2, idle(-1), ease(d, 5.2, 6)))
    let hand = blend(can.parent === root ? grip(can, 7, -3, 0) : idle(1), [13, 86, 11], sniff)
    hand[2] += 9 * sin(PI * sniff)
    hand = blend(hand, idle(1), free)
    hand = blend(hand, grip(hat, 9.6, 10.4, 9), windowed(d, 0.45, 1.2, 4, 4.7))
    pose(1, foot(1), hand, blend([0.75, -1, -0.64], [1.1, -0.7, 0], windowed(d, 0.45, 1.2, 4, 4.7)))
    const [tx, ty, tz] = plants[near ? 0 : 1].soil
    for (const [i, plant] of plants.entries()) {
      const age = at(i === 0 ? 0 : 3)
      const weight = windowed(age, 2.33, 2.86, 6.04, 6.83)
      plant.stems.rotation.z = -weight * (0.057 + 0.021 * sin(22 * age) - 0.043 * sweep)
      plant.stems.rotation.x = weight * (0.082 + 0.025 * sin(17 * age))
    }
    for (const [i, drop] of drops.entries()) {
      drop.visible = !gone && u > 1.92 && u < 6.47
      if (!drop.visible) continue
      const f = ((i + 0.39 * sin(i * 17)) / drops.length + t * 2.57) % 1
      const source = pour(u - f / 2.57, near)
      const flow = ease(source.tilt, 0.73, 0.97)
      drop.visible = flow > 0.02
      if (!drop.visible) continue
      const a = source.angle
      const [hx, hy, hz] = holes[i % holes.length]
      const along = hx * cos(a) - hy * sin(a)
      const sx = source.x + along * cos(source.yaw) + hz * sin(source.yaw)
      const sy = source.y + hx * sin(a) + hy * cos(a)
      const sz = source.z - along * sin(source.yaw) + hz * cos(source.yaw)
      const dx = tx - sx + 4 * (source.sweep - 0.5) + 4.4 * sin(i * 17)
      const dz = tz - sz + 4.4 * cos(i * 17)
      const fall = sy - ty - 5
      drop.position.set(sx + dx * f, sy - (5 + fall * f) * f, sz + dz * f)
      drop.quaternion.setFromUnitVectors(vertical, direction.set(-dx, 5 + 2 * fall * f, -dz).normalize())
      drop.scale.set(flow, flow * (1.02 + 0.87 * f) * (i % 3 ? 1 : 0.44), flow)
    }
    r.face = {
      smile: 0.77 * sniff + 0.27 * check,
      brow: 0.46 * check,
      blink: 0.75 * sniff,
      effort: 0.47 * tilt,
      y: -0.89 * look - 0.55 * dip - 0.8 * off,
      x: 0.4 * look * sweep,
    }
    r.hands = [
      { curl: 0.75 + 0.15 * lift - 0.4 * ease(d, 5.2, 6), bend: 0.14 * tilt },
      { curl: 0.24 + 0.17 * lift, pinch: 0.72 * sniff, spread: 0.63 * lift, roll: 0.27 * sniff - 0.2 * tilt },
    ]
  })
  // Anybody who comes up later finds the can, and the moths to mind.
  const told = once()
  return (time, dt, player, active, facts, reduced) => {
    const since = told(time, facts?.frida === 'down', reduced)
    wanted = since !== null
    if (!wanted) settled = false
    else if (since > 500 && !active) settled = true
    sway(time, reduced)
    moth(time, facts?.moth === 'out', reduced)
    busy = active
    return update(time, dt, player, active, facts, reduced)
  }
}
