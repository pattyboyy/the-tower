import {
  PlaneGeometry,
  Mesh,
  MeshBasicMaterial,
  CanvasTexture,
  SRGBColorSpace,
  Group,
  ShaderMaterial,
  DoubleSide,
  ReplaceStencilOp,
} from 'three'
import { handStraps } from './hand-straps.js'
import { pigmentMap } from './porter-mesh.js'
import { point, world } from './navigation.js'
import { Tailored, costume } from './npcs/atelier.js'
import { box, hoop } from './npcs/workshop.js'

const brass = 0xcb9148,
  worn = 0xffda87,
  bronze = 0x754422,
  mahogany = 0x582b20,
  black = 0x211820
const metal = [0.3, 0.62, 0.34]
const { sin, cos } = Math

// Polished edges reflect the two long openings in the side of the car.
// The varnish and iron inlay take only the diffuse light.
function hardware(clock, map, straps = false) {
  // The fittings never leave their mounts. Use the two fixed openings
  // as area lights without running the full character lighting pass.
  const material = new ShaderMaterial({
    defines: straps ? { STRAPS: 1 } : {},
    vertexColors: true,
    side: DoubleSide,
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: ReplaceStencilOp,
    uniforms: { carTime: clock, brush: { value: map } },
    vertexShader: `
      uniform float carTime;
      attribute vec3 finishKind;
      varying vec3 N,base;
      varying vec2 tex;
      varying float metallic;
      void main(){
        N=normalMatrix*normal;
        base=color;
        #ifdef STRAPS
          // The same passing headlight that glances off the painted rail.
          float x=(modelMatrix[3].x+280.)/284.;
          float beam=(x*1.15+.2-1.68*fract(carTime/9.))*6.;
          float rim=smoothstep(0.,.85,N.x+.4*N.z);
          base*=1.+(.49+1.48*exp(-beam*beam))*(.33+1.8*rim);
        #endif
        tex=uv;
        metallic=finishKind.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float carTime;
      uniform sampler2D brush;
      varying vec3 N,base;
      varying vec2 tex;
      varying float metallic;
      float bell(float d){return exp(-d*d);}
      void main(){
        vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
        float aged=texture2D(brush,tex*1.7).r;
        float warm=max(dot(n,vec3(-.64,.65,.39)),0.);
        float cool=max(dot(n,vec3(.69,.68,-.24)),0.);
        vec3 light=vec3(.15,.124,.11)+vec3(.88,.75,.55)*warm+vec3(.41,.51,.64)*cool;
        vec3 paint=base*light*(.53+.45*aged)*(1.-.36*metallic);
        float u=2.*n.z*(n.x+.22*n.y)+.018*(aged-.65);
        float band=bell((u+.68)*11.)+.48*bell((u-.39)*17.);
        float glint=bell((u+.64+.12*sin(carTime*1.6))*37.);
        vec3 sheen=vec3(.68,.85,1.)*band+vec3(1.,.81,.46)*glint;
        paint+=base*sheen*metallic*(.4+1.35*aged);
        gl_FragColor=vec4(paint,1.);
        #include <colorspace_fragment>
      }`,
  })
  material.map = map
  material.finishes = new Map()
  return material
}

function insignia(m) {
  // Two pairs of pressed wings with rolled rims, eye spots and a raised vein.
  for (const s of [-1, 1]) {
    for (const lower of [false, true]) {
      const edge = lower
        ? [
            [2, 26],
            [9, 27],
            [12, 23],
            [10, 20],
            [8, 20.5],
            [6, 19],
            [2, 22],
          ]
        : [
            [1, 27],
            [6, 31],
            [14, 34],
            [16, 33],
            [15, 29],
            [13, 26],
            [9, 25],
            [2, 25],
          ]
      const outside = edge.map(([x, y]) => [s * x, y, 11.3])
      const peak = [s * 6, lower ? 24 : 28, 13.1]
      m.panel(brass, [outside, outside.map(() => peak)])
      m.stroke(worn, outside, 0.38)
      m.stroke(bronze, [[s * 2, 26, 12.5], peak, outside[2]], 0.28)
      m.oval(black, s * (lower ? 8 : 12), lower ? 22.5 : 29.5, 12.2, 1.1, 1.25, 0.38, 0, 7)
    }
    m.stroke(
      worn,
      [
        [s * 0.4, 29, 12],
        [s * 2, 32, 12],
        [s * 4, 33, 12, 0.4],
      ],
      0.3,
    )
  }
  m.oval(worn, 0, 25, 13, 1.8, 5, 1.4)
  m.oval(brass, 0, 29.4, 13, 1.6, 1.6, 1.6)
}

function quadrant(m) {
  // Concentric sweeps share the pivot. The dog rests against the right stop.
  function arc(color, r0, r1, z0, z1, shade = 1) {
    m.grid(
      2,
      33,
      (row, i) => {
        const a = (i / 16 - 1) * 1.55,
          r = row ? r1 : r0
        return m.vertex(color, r * sin(a), 51 + r * cos(a), row ? z1 : z0, row ? shade : 0.84)
      },
      false,
    )
  }
  m.fabric = metal
  arc(bronze, 21, 21, -6, 6)
  arc(brass, 21.3, 21.3, -6, -5)
  arc(black, 21.1, 21.1, -3.8, -2.9)
  arc(black, 21.1, 21.1, 3.7, 4.5)
  arc(worn, 21, 19.7, 6, 7.2)
  arc(brass, 19.7, 0, 7.2, 7.2)
  arc(black, 18.8, 13.5, 7.4, 7.4)
  arc(bronze, 13.5, 12.5, 7.4, 8.4)
  arc(black, 12.5, 4, 8.4, 8.4)
  for (let i = -8; i <= 8; i++) {
    const a = i * 0.168,
      r = i % 4 ? 16.7 : 14.15
    m.panel(
      i === 4 ? 0xfc4c28 : worn,
      [r, 18.3].map((d) =>
        [-1, 1].map((side) => {
          const u = a + side * (i % 4 ? 0.019 : 0.052)
          return [d * sin(u), 51 + d * cos(u), 7.7]
        }),
      ),
    )
  }
  m.oval(bronze, 0, 51, 9, 6.5, 6.5, 3)
  hoop(m, worn, 0, 51, 11, 5, 0.7)
  m.oval(brass, 0, 51, 12, 3.7, 3.7, 2.6)
}

// Rotation about the spindle leaves the raised arc and the stop marks fixed.
function lever(m) {
  m.fabric = metal
  m.stroke(
    brass,
    [
      [0, 0, 11, 1.5],
      [0, 13, 12, 0.83],
      [0, 22.4, 13],
      [0, 22.4, 17, 1.2],
    ],
    2.45,
  )
  m.stroke(
    worn,
    [
      [-1, 4, 13.3],
      [-1, 15, 14],
      [-1, 22.4, 14.5],
    ],
    0.57,
  )
  m.oval(brass, 0, 22.4, 16, 4.1, 4.1, 2)
  m.fabric = [0.29, 0.06, 0.37]
  m.stroke(
    0x98251d,
    [
      [0, 22.4, 17, 0.78],
      [0, 22.4, 20, 1.06],
      [0, 22.4, 24, 0.87],
      [0, 22.4, 28, 1.12],
    ],
    3.7,
    undefined,
    1,
    12,
  )
  m.fabric = metal
  m.oval(brass, 0, 22.4, 28, 4.4, 4.4, 1.5)
  m.oval(black, 0, 22.4, 29, 2.8, 2.8, 1.2)
  m.finish()
}

export function conductor(scene) {
  const root = new Group()
  scene.add(root)
  root.position.set(...world(point(685, 298)))
  root.rotation.y = 0.21
  const clock = { value: 0 }
  const finish = hardware(clock, pigmentMap())
  const m = new Tailored(root, finish, 'Conductor’s quadrant')
  m.position.y = 13
  m.fabric = [0.48, 0.04, 0.68]
  box(m, mahogany, 0, 24, 0, 37, 47, 18)
  box(m, black, 0, 25, 9, 32, 34, 2)
  box(m, 0x311b19, 0, 25, 10, 30, 32, 1)
  for (const [y, w, h, d, color] of [
    [-11, 45, 4, 26, black],
    [-8, 44, 1, 25, bronze],
    [-3, 39, 10, 21, mahogany],
    [1, 42, 2, 23, black],
    [2, 44, 1, 25, bronze],
    [6, 40, 5, 22, mahogany],
    [9, 40, 1, 22, bronze],
    [43, 41, 4, 22, black],
    [47, 45, 5, 25, mahogany],
    [50, 46, 1.6, 26, brass],
  ])
    box(m, color, 0, y, 0, w, h, d)
  m.fabric = metal
  for (const s of [-1, 1]) {
    box(m, bronze, s * 17, 26, 9, 2.3, 33, 2.4)
    box(m, brass, s * 17, 26, 10, 1.1, 31, 1.2)
    for (const y of [13, 39]) m.oval(brass, s * 13, y, 10.6, 1, 1, 0.8, 0, 7)
  }
  insignia(m)
  quadrant(m)
  m.finish()
  const order = new Tailored(root, finish, 'Running order', 11, 75, -7)
  order.rotation.z = -0.18
  box(order, 0xe7cfa6, 0, 0, 0, 17, 32, 0.4)
  order.finish()
  const handle = new Tailored(root, finish, 'STOP · HOTEL · QUAY', 0, 64, 0)
  lever(handle)

  // The bell itself belongs to the painting. Suspend the pull from its lip.
  const pull = new Tailored(scene, finish, 'Bell pull', ...world(point(549.4, 191, 58)))
  pull.fabric = metal
  pull.stroke(
    bronze,
    [
      [0, 0, 0],
      [0, -21, 0],
    ],
    0.7,
  )
  pull.oval(brass, 0, -3, 0, 2.8, 3.2, 2.8)
  hoop(pull, brass, 0, -25, 0, 3.2, 0.84, 4.6)
  pull.finish()
  labels(root, order)
  const swing = handStraps(scene, hardware(clock, finish.map, true))
  const moveLever = carryLever(handle, order, pull, clock)
  return (seconds, facts, reduced) => {
    const age = moveLever(seconds, facts, reduced)
    swing(seconds, age, reduced)
    return age
  }
}

// Lettering is painted once, in the local planes of the printed sheet
// and the enamel arc. It stays behind the real brass handle.
function lettering(parent, label, width, height, x, y, z, draw) {
  if (typeof document === 'undefined') return
  const board = document.createElement('canvas')
  board.width = 512
  board.height = 256
  const g = board.getContext?.('2d')
  if (!g?.fillText) return
  draw(g)
  const map = new CanvasTexture(board)
  map.colorSpace = SRGBColorSpace
  const face = new Mesh(
    new PlaneGeometry(width, height),
    new MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  )
  face.position.set(x, y, z)
  face.name = label
  face.renderOrder = 1
  parent.add(face)
}

function labels(root, order) {
  lettering(root, 'Enamel stops', 30, 15, 0, 71.5, 8.56, (g) => {
    g.translate(256, 256)
    g.textAlign = 'center'
    g.font = 'bold 49px Georgia'
    for (const [word, a, color] of [
      ['QUAY', -1.06, '#c8b57c'],
      ['HOTEL', -0.07, '#fce5b1'],
      ['STOP', 1.21, '#fac294'],
    ]) {
      g.save()
      g.rotate(a)
      g.fillStyle = color
      g.fillText(word, 0, -141, 134)
      g.restore()
    }
  })
  lettering(order, 'Quay station', 16.8, 8.4, 0, 11.6, 0.47, (g) => {
    const paper = g.createLinearGradient(0, 0, 25, 256)
    paper.addColorStop(0, '#edd8aa')
    paper.addColorStop(1, '#c4a57a')
    g.fillStyle = paper
    g.fillRect(0, 0, 512, 256)
    g.fillStyle = '#8f3823'
    g.fillRect(13, 12, 486, 8)
    g.textAlign = 'center'
    g.font = 'bold 96px Georgia'
    g.fillText('OUT 23:30', 256, 112, 480)
    g.fillStyle = '#33241b'
    g.font = 'bold 72px Georgia'
    g.fillText('QUAY STATION', 256, 191, 471)
    g.fillRect(16, 219, 480, 5)
  })
}

// Take up the slack at STOP. Feel the intermediate notch, then coast
// onto the end stop with a small recoil.
function carryLever(handle, order, pull, clock) {
  // A first frame or a stopped clock displays a saved decision at rest.
  let last, started
  return (seconds, facts, reduced = false) => {
    const travel = facts.night === 'roofs'
    if (!travel) started = undefined
    else if (reduced || last === undefined || seconds < last) started = -Infinity
    else if (started === undefined) started = seconds === last ? -Infinity : seconds
    last = seconds
    const age = travel ? Math.min(7, seconds - started) : 0
    const step = (a, b) => {
      const v = Math.min(1, Math.max(0, (age - a) / (b - a)))
      return v * v * (3 - 2 * v)
    }
    const kick = Math.max(0, age - 1.09)
    const release =
      age >= 2.6
        ? 1.34
        : -0.672 -
          0.038 * step(0, 0.09) +
          0.762 * step(0.09, 0.54) +
          1.288 * step(0.53, 1.09) -
          0.085 * sin(21 * kick) * Math.exp(-6 * kick)
    handle.rotation.z = release
    clock.value = seconds
    order.visible = facts.car === 'running'
    const tug = age < 5 ? Math.max(0, age - 1.06) : 0
    order.rotation.z = -0.18 + 0.066 * Math.exp(-1.85 * tug) * sin(12 * tug)
    const t = seconds % 18
    const ring = (u) => (u > 0 ? Math.exp(-3.3 * u) * sin(15 * u) : 0)
    pull.rotation.z =
      0.029 * sin(3.1 * seconds) +
      0.54 * ring(t - 2.93) -
      0.45 * ring(t - 3.53) +
      0.19 * ring(t - 7) +
      0.38 * Math.exp(-1.86 * tug) * sin(8 * tug)
    // Atmospheric light follows the same departure clock.
    return age
  }
}

// End of the small transverse roller, underneath the main cable drum.
// The dog takes one tooth per knock. The red rim overshoots by a fraction
// and settles back against the pawl. Accumulate whole turns across cycles.
export function windingGear(scene) {
  const bearing = new Group()
  bearing.position.set(...world(point(390, 355, 41)))
  bearing.rotation.y = 0.88
  scene.add(bearing)
  const wheel = new Tailored(bearing, costume({}), 'Roller', 0, 0, 3.6)
  const iron = 0x3d4849,
    paint = 0x963a28
  wheel.fabric = [0.38, 0.33, 0.41]
  hoop(wheel, paint, 0, 0, 0, 19.5, 2.5)
  hoop(wheel, iron, 0, 0, 1.5, 18.5, 0.85)
  hoop(wheel, 0xb2794a, 0, 0, 1.9, 20.4, 0.55)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    const v = (r, da, z, w) => [r * cos(a + da), r * sin(a + da), z, w]
    wheel.stroke(iron, [v(4, 0, 0, 1.65), v(12, 0.18, -0.7, 0.95), v(19, 0.09, 0, 1.33)], 1.75)
    wheel.stroke(0x849591, [v(5, 0, 1.85, 0.62), v(12, 0.18, 0.9, 1), v(18, 0.12, 2, 0.52)], 0.49)
    wheel.oval(i === 0 ? worn : bronze, ...v(19.4, 0.1, 2.1, 1.3), 1.3, 1.1, 0, 7)
  }
  wheel.oval(iron, 0, 0, -1, 6, 6, 6)
  hoop(wheel, brass, 0, 0, 2, 5.2, 0.76)
  wheel.oval(0x778684, 0, 0, 4, 3.9, 3.9, 1.4, 0, 6)
  box(wheel, black, 0, 0, 5.35, 4, 0.72, 0.25)
  wheel.stroke(
    0xe2bd78,
    [
      [12, 1.8, 1],
      [15, 1.7, 1.7],
      [18, 1.68, 1.75],
    ],
    1.4,
  )
  // Each flank follows the tip of the pawl as the roller pulls through
  // a sixth of a turn. The short return drops it into a flat seat deep
  // enough to accommodate the rebound without lifting it a second time.
  const pitch = Math.PI / 3
  const rise = (u) => 0.23 * Math.min(1, Math.max(0, (u - 0.09) / 0.69))
    * Math.min(1, Math.max(0, (0.96 - u) / 0.12))
  const steps = [0, 0.09, 0.21, 0.36, 0.51, 0.66, 0.78, 0.84, 0.88, 0.92, 0.96]
  const pinX = -16, pinY = 22.5
  const track = steps.map((u) => {
    const beta = rise(u)
    const x = pinX + 16 * cos(beta) + 6 * sin(beta)
    const y = pinY + 16 * sin(beta) - 6 * cos(beta)
    return [Math.atan2(y, x) + pitch * u, Math.hypot(x, y) - 0.31]
  })
  const finish = [black, iron, worn, brass, bronze, black]
  const depth = [1.4, 1.4, 5.18, 5.5, 5.5, 4.93]
  wheel.grid(depth.length, 6 * steps.length, (row, j) => {
    const [offset, r] = track[j % steps.length]
    const a = offset + pitch * Math.floor(j / steps.length)
    const radius = [14.1, r, r, r - 0.34, 14.52, 14.1][row]
    return wheel.vertex(finish[row], radius * cos(a), radius * sin(a), depth[row])
  })
  for (let i = 0; i < 6; i++) {
    const a = pitch * (i + 0.22)
    wheel.oval(black, 16.5 * cos(a), 16.5 * sin(a), 5.47, 1.23, 1.23, 0.23, 0, 7)
    wheel.oval(worn, 16.5 * cos(a), 16.5 * sin(a), 5.68, 0.84, 0.84, 0.28, 0, 6)
  }

  // Carry the pin back through the cheek of the painted bearing.
  const dog = new Tailored(bearing, wheel.material, 'Ratchet pawl', pinX, pinY, 7.78)
  dog.fabric = [0.39, 0.56, 0.35]
  dog.stroke(iron, [[0, 0, -17], [0, 0, -1.91], [0, 0, 1.61]], 3.63, null, 1, 16, 4)
  hoop(dog, bronze, 0, 0, -14.13, 3.86, 0.94)
  hoop(dog, brass, 0, 0, -1.91, 3.64, 0.56)
  dog.stroke(iron, [[0, 0, 0], [6, 0, 0], [13, -1.5, 0], [16, -6, 0, 0.15]], 2.34, [0, 0, 1], 0.59)
  dog.stroke(worn, [[0, 0.61, 1.45], [6, 0.54, 1.52], [13, -1.21, 1.42], [15.87, -5.67, 0.33, 0.42]], 0.56)
  hoop(dog, brass, 0, 0, 1.54, 2.86, 0.71)
  dog.oval(worn, 0, 0, 1.87, 1.89, 1.89, 0.72, 0, 6)
  box(dog, black, 0, 0, 2.51, 2.68, 0.56, 0.21)
  dog.finish()
  wheel.finish()
  return (seconds) => {
    const turn = (seconds + 0.28) / 3.2
    const age = (turn % 1) * 3.2
    const stroke = Math.min(age / 0.29, 1)
    const recoil = Math.max(0, age - 0.29)
    wheel.rotation.z =
      (-Math.PI / 3) *
      (Math.floor(turn) + stroke * stroke * (3 - 2 * stroke) + 0.075 * sin(recoil * 26) * Math.exp(-recoil * 10))
    const index = -wheel.rotation.z / pitch
    dog.rotation.z = rise(index - Math.floor(index))
  }
}
