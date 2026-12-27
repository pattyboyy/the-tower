import * as T from 'three'
import { world, point, sin, cos } from './navigation.js'

// The crease and the free edge of each paper on the folding table.
// The left sheet already hangs over the edge. The right one lies almost flat.
const leaves = [
  [
    [340.9, 466.5, 345.3, 487.6], [344.2, 468.1, 348.5, 486.6],
    [349.9, 469.4, 354.5, 485.3], [355.3, 468.1, 359.8, 484.3],
    [361.7, 460.7, 366.9, 482.6], [372.6, 453.9, 373.5, 482.8],
    [381.9, 452.5, 382.3, 483], [392.5, 452.2, 392.9, 483.2],
    [401.7, 451.8, 402.2, 483.2],
  ],
  [
    [436.2, 483.8, 440.5, 518.1], [441.6, 483.6, 445.9, 517.9],
    [448.6, 484.7, 451.9, 517.1], [454.2, 484.9, 457.1, 515.6],
    [458.5, 485.7, 463.5, 512.5], [464.9, 486.5, 470.7, 509],
    [469.2, 487.5, 477.7, 505.3],
  ],
]

const vertex = `
  attribute vec2 printPoint;
  attribute vec3 restNormal;
  attribute float rise;
  varying vec2 p, q;
  varying vec2 fold;
  void main(){
    p=uv;
    q=printPoint;
    fold=vec2(rise,dot(normal-restNormal,vec3(-.7,.4,.56)));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`

export const newsprint = `
    float lifted=abs(fold.x);
    float activeFold=smoothstep(.02,.9,lifted);
    float margin=bell((p.y-.986)*68.);
    if(param>=4.){
      vec3 ink = paint(q);
      if(fold.x<0.){
        // The page underneath is shaded at the crease.
        rgb = mix(ink,paint(q+vec2(1.6,-2.)),.66)*(.34+.49*p.y);
        if(param>=6.)rgb*=.57+.43*smoothstep(.63,1.,p.y);
      }else{
        vec3 light = param<5. ? vec3(.58,.84,1.) : vec3(1.,.73,.46);
        float roll = clamp(-fold.y,0.,1.);
        if(param>=6.){
          // At the lift the free corner turns up into the sconce.
          float arc=smoothstep(.2,12.,lifted);
          float edgeLight=arc*(.34+.59*p.y)+.21*roll;
          rgb=expose(ink,light,edgeLight,.17)+(.07+.19*arc)*margin*light;
        }else rgb=expose(ink,light,1.21*roll,.09)+.084*margin*light;
      }
    }else if(param>=2. && fold.x<0.){
      vec3 glue=paint(q+vec2(-4.,2.));
      rgb=glue*(.28+.38*p.y);
    }else if(fold.x<0.){
      // A second leaf stays on the pile. The opening darkens at the hinge.
      float gap=(1.-p.y)*mix(24.,33.,param);
      float shade=smoothstep(.0,1.,gap/max(lifted,.1));
      vec2 column=q+mix(vec2(15.,-10.),vec2(-16.,-7.),param);
      vec3 under=paint(column);
      float paper=.7+.3*lum(under);
      float inkLine=.07*smoothstep(.2,.8,cos(5.*column.y-1.4*column.x));
      rgb=(.23+.77*under)*vec3(.82,.78,.68)*(.99-.51*shade);
      rgb+=.08*margin-paper*inkLine;
    }else{
      vec3 ink=paint(q);
      float turn=clamp(fold.y,-.4,.4);
      rgb=ink*(1.+.72*turn)+vec3(.155,.133,.083)*margin;
      rgb+=vec3(.96,.93,.7)*.064*smoothstep(.05,.3,turn);
    }
    a=activeFold;`

function paperMesh(patch, outline, index) {
  const rows = 12, cols = (outline.length - 1) * 3, stride = cols + 1
  const count = (rows + 1) * stride
  const geometry = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(6 * count), 3)
  const uv = new T.BufferAttribute(new Float32Array(4 * count), 2)
  const print = new T.BufferAttribute(new Float32Array(4 * count), 2)
  const rise = new T.BufferAttribute(new Float32Array(2 * count), 1)
  const faces = []
  // Draw the sheet beneath first, then the turning paper in the same call.
  for (const base of [0, count]) {
    for (let j = 0; j <= cols; j++) {
      const left = outline[Math.floor(j / 3)], right = outline[Math.ceil(j / 3)]
      const [x, y, u, v] = left.map((a, k) => T.MathUtils.lerp(a, right[k], (j % 3) / 3))
      for (let i = 0; i <= rows; i++) {
        const f = i / rows, k = base + i * stride + j
        const px = T.MathUtils.lerp(x, u, f), py = T.MathUtils.lerp(y, v, f)
        // Rows descend vertically on the partition and almost flat on the table.
        const height = index >= 4 ? 0 : index >= 2 ? 122 - (py - y) / cos : 49 - (py - y) * (index ? .12 : .58)
        positions.setXYZ(k, ...world(point(px, py, height)))
        uv.setXY(k, j / cols, f)
        print.setXY(k, px, py)
        if (i && j) faces.push(k - stride - 1, k - 1, k - stride, k - stride, k - 1, k)
      }
    }
  }
  geometry.setIndex(faces)
  geometry.setAttribute('position', positions.setUsage(T.DynamicDrawUsage))
  geometry.setAttribute('rise', rise.setUsage(T.DynamicDrawUsage))
  geometry.setAttribute('uv', uv)
  geometry.setAttribute('printPoint', print)
  geometry.computeVertexNormals()
  geometry.setAttribute('restNormal', geometry.attributes.normal.clone())
  const mesh = patch('newsprint', [0, 0, 1, 0, 1, 1, 0, 1], 0xffffff, 1, 1, index, 0)
  mesh.geometry.dispose()
  mesh.geometry = geometry
  mesh.frustumCulled = false
  mesh.material.vertexShader = vertex

  return { mesh, rows, cols, stride, count, positions, rise }
}

// Clippings on the partition catch the same draught that carries the
// loose slip across the aisle. Only the exposed corners can peel away.
export function clippings({ patch }) {
  const sheets = [
    [[352.9, 400.1, 352.9, 426.8], [359, 396.6, 359, 423.4],
      [365.9, 392.7, 365.9, 419.2], [373, 388.5, 373, 415.6]],
    [[319.7, 375.4, 319.7, 397.4], [325.8, 378.8, 325.8, 400.3],
      [331.4, 381.9, 331.4, 404.2], [335.6, 384.2, 335.6, 406.5]],
  ].map((outline, i) => {
    const sheet = paperMesh(patch, outline, 2 + i)
    const axis = new T.Vector3(1, 0, (i ? .55 : -.57) / sin).normalize()
    const strip = new T.Vector3()
    const { mesh, rows, cols, stride, count, positions, rise } = sheet
    return (age, reduced) => {
      const t = age - (i ? .05 : .31)
      mesh.visible = !reduced && t > 0 && t < 3.4
      if (!mesh.visible) return
      for (let j = 0; j <= cols; j++) {
        const free = i ? j / cols : 1 - j / cols
        for (let row = 1; row <= rows; row++) {
          const v = row / rows, k = row * stride + j, prev = k - stride
          const u = Math.max(0, t - .17 * v - .26 * (1 - free))
          const gust = Math.sin(3.28 * u) ** 2 * Math.exp(-1.12 * u)
          const curl = v * (.15 + 1.27 * free * free) * gust * (1 - T.MathUtils.smoothstep(t, 2.7, 3.4))
          // Rotate down each column about the pasted edge, preserving length.
          strip.set(0, positions.getY(k) - positions.getY(prev), 0).applyAxisAngle(axis, -curl)
          const x = positions.getX(count + prev) + strip.x
          const y = positions.getY(count + prev) + strip.y
          const z = positions.getZ(count + prev) + strip.z
          positions.setXYZ(count + k, x, y, z)
          const lift = Math.hypot(x - positions.getX(k), z - positions.getZ(k))
          rise.setX(k, -lift)
          rise.setX(count + k, lift)
        }
      }
      positions.needsUpdate = rise.needsUpdate = true
      mesh.geometry.computeVertexNormals()
    }
  })
  return (time, _contact, reduced) => {
    for (const sheet of sheets) sheet(time % 13, reduced)
  }
}

function page(patch, outline, index) {
  const { mesh, rows, cols, stride, count, positions, rise } = paperMesh(patch, outline, index)
  return (time, wake, reduced) => {
    const cycle = Math.floor(time / 7.4)
    const strength = .78 + .22 * Math.cos(2.4 * cycle + .9 * index)
    const age = time - cycle * 7.4 - index * (.38 + .16 * Math.sin(cycle * 1.8))
    const passing = time - wake
    mesh.visible = !reduced && ((age >= 0 && age < 3.6) || (passing >= 0 && passing < 1.75))
    if (!mesh.visible) return
    for (let j = 0; j <= cols; j++) {
      const free = index ? j / cols : 1 - j / cols
      const exposure = T.MathUtils.smoothstep(free, .12, 1)
      for (let i = 1; i <= rows; i++) {
        const v = i / rows, k = i * stride + j, prev = k - stride
        // The draught runs outwards from the fold, with a smaller second lift.
        const t = Math.max(0, age - .17 * v - .18 * (1 - free))
        const gust = t < 3.2 ? Math.sin((2.26 + .36 * index) * t) ** 2 * Math.exp(-.84 * t)
          * (1 - T.MathUtils.smoothstep(t, 2.4, 3.2)) : 0
        const w = T.MathUtils.clamp((passing - .12 * v) / 1.6, 0, 1)
        const flutter = .41 * Math.sin(Math.PI * w) ** 2 * (1 + .21 * Math.sin(11 * w))
        const liftAmount = strength * gust + flutter * (1 - gust * 1.52)
        const angle = (index ? .64 : 1.39) * exposure * v * liftAmount
        const c = Math.cos(angle), s = Math.sin(angle)
        // Rotate each segment from its original tangent. Integrating from
        // the pinned row keeps the printed columns from stretching.
        const dy = positions.getY(k) - positions.getY(prev)
        const dz = positions.getZ(k) - positions.getZ(prev)
        const y = positions.getY(count + prev) + dy * c + dz * s
        const z = positions.getZ(count + prev) + dz * c - dy * s
        positions.setY(count + k, y)
        positions.setZ(count + k, z)
        const lift = cos * (y - positions.getY(k)) - sin * (z - positions.getZ(k))
        rise.setX(k, -lift)
        rise.setX(count + k, lift)
      }
    }
    positions.needsUpdate = rise.needsUpdate = true
    mesh.geometry.computeVertexNormals()
  }
}

export function foldingTable({ patch }) {
  const pages = leaves.map((outline, i) => page(patch, outline, i))
  // A porter passing close to the long side disturbs the nearer sheet first.
  let last, near = false, first = 0, wake = -10
  return (time, contact, reduced, player) => {
    const distance = Math.hypot(player.x - 420, (player.y - 504) / sin)
    if (reduced) wake = -10
    else if (!near && distance < 90 && last !== undefined && time > last && time - last < 1) {
      first = player.x < 420 ? 0 : 1
      wake = time
    }
    near = distance < (near ? 111 : 90)
    last = time
    pages[first](time, wake, reduced)
    pages[1 - first](time, wake + .36, reduced)
  }
}

// The hallway papers lie on the parquet. The east sheet curls towards
// the window, the other pivots on the far edge of the western pile.
function hallwayPiles() {
  return [
    [[795.5, 224.4, 776, 235.25], [802.4, 227.45, 782.6, 238.16],
      [809.3, 230.54, 789.8, 241.1], [816.1, 233.33, 796.3, 243.74], [822.72, 236.35, 803.42, 246.52]],
    [[102.6, 558.54, 92.29, 579.4], [109.85, 559.38, 98.69, 580.5],
      [116.9, 560.32, 105.11, 581.04], [124.34, 561.41, 111.74, 581.98], [131.7, 562.45, 117.88, 582.6]],
  ]
}

// Eighth floor. Two different folds lie just past the end of the runner.
// Follow the printed columns from their pinned edge to each loose corner.
function landingPiles() {
  return [
    [[623.6, 437.5, 601.9, 456.1], [630.9, 439.7, 608.7, 458.9],
      [637.9, 441.7, 615.5, 461.6], [644.6, 443.7, 622, 464.5], [651.1, 445.7, 628.6, 467.1]],
    [[662.7, 420.3, 658.1, 438.6], [668.8, 421.1, 664.2, 439.3],
      [675.1, 421.7, 670.7, 439.8], [681.2, 422.2, 676.9, 440.2], [687.3, 422.7, 682.9, 440.5]],
  ]
}

export function hallPapers({ patch }, room) {
  const landing = room === 'landing'
  const stacks = landing ? landingPiles() : hallwayPiles()
  const motion = landing
    ? [[627, 452, .91, .88], [672, 431, 1.32, 1.45]]
    : [[803, 236, 1.62, .32], [116, 572, 1.14, 1.54]]
  const sheets = stacks.map((outline, index) => {
    const { mesh, rows, cols, stride, count, positions, rise } = paperMesh(patch, outline, (landing ? 6 : 4) + index)
    const [x, y, curl, delayTime] = motion[index]
    let near = false, wake = -10, last
    return (time, p, reduced) => {
      const distance = Math.hypot(p.x - x, (p.y - y) / sin)
      if (reduced || time < last) wake = -10
      else if (!near && distance < 79 && time > last && time - last < 1) wake = time
      near = distance < (near ? 93 : 79)
      last = time
      const gust = .87 + .13 * Math.cos(2.38 * Math.floor(time / 10.5))
      const clearance = T.MathUtils.smoothstep(distance, 23, 53)
      const age = time % 10.5 - delayTime
      const passing = time - wake
      mesh.visible = !reduced && clearance > 0 && ((age >= 0 && age < 3.46) || (passing >= 0 && passing < 1.85))
      if (!mesh.visible) return
      for (let j = 0; j <= cols; j++) {
        const end = index ? j / cols : 1 - j / cols
        const exposure = .08 + .92 * T.MathUtils.smoothstep(end, .06, 1)
        for (let i = 1; i <= rows; i++) {
          const k = i * stride + j, prev = k - stride, f = i / rows
          const delay = .18 * f + .16 * (1 - end)
          const t = T.MathUtils.clamp(age - delay, 0, 3.1)
          const breeze = gust * .79 * Math.sin(t * 2.35) ** 2 * Math.exp(-.87 * t)
            * (1 - T.MathUtils.smoothstep(t, 2.41, 3.1))
          const w = T.MathUtils.clamp((passing - delay) / 1.5, 0, 1)
          const foot = .41 * Math.sin(w * Math.PI) ** 2
          const angle = exposure * (breeze + foot * (1 - 1.8 * breeze)) * f * curl * clearance
          // Roll each strip out from its pinned edge, preserving the
          // distance between successive samples of the printed columns.
          const dx = positions.getX(k) - positions.getX(prev)
          const dz = positions.getZ(k) - positions.getZ(prev)
          const c = Math.cos(angle)
          const height = positions.getY(count + prev) + Math.hypot(dx, dz) * Math.sin(angle)
          positions.setXYZ(count + k, positions.getX(count + prev) + dx * c, height,
            positions.getZ(count + prev) + dz * c)
          rise.setX(k, -height)
          rise.setX(count + k, height)
        }
      }
      positions.needsUpdate = rise.needsUpdate = true
      mesh.geometry.computeVertexNormals()
    }
  })
  return (time, p, reduced) => {
    for (const sheet of sheets) sheet(time, p, reduced)
  }
}
