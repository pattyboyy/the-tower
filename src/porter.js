import { bladeCuts } from './blade-cuts.js'
import { balance, onIce } from './glide.js'
import * as T from 'three'
import { landingHeight } from './pool.js'
import { galleryHeight, ladderFoot, ladderTop } from './amenities.js'
import { world, depth, upper, clamp, sin } from './navigation.js'

import { climbingPose, ladderBeat, ladderBlend } from './ladder.js'
import { railPose } from './rail-pose.js'
import { beekeepersVeil } from './porter-veil.js'
import { serviceWatch } from './porter-watch.js'
import { lapel } from './lapel.js'
import { orchardBoot, rinkSkate, trouserFit } from './footwear.js'
import { bootFlex } from './npcs/ice-costume.js'
import { gaitCycle } from './gait.js'
import { Section, pigmentMap } from './porter-mesh.js'
import { portrait, animateEyes } from './porter-head.js'
import { overcoat, coatPanel, keyring, keyMotion, scarfEnd } from './porter-coat.js'
import { dinnerJacket, dinnerPanel } from './porter-gala.js'
import { flesh, workShirt, rolledSleeve, trouserTop } from './porter-shirt.js'
import { sleeve, fingers, trousers, boot } from './porter-limbs.js'

const { lerp, smoothstep } = T.MathUtils
// Standing still is a sequence of held poses, not a pendulum. Each table
// is read with a short eased change at the end of its interval.
const stances = [1, -1, -0.5, 1, 0.55, -1]
const views = [0, 0.44, 0, 0, -0.36, -0.36, 0, 0.14, 0, -0.5, 0, 0]
const blinks = [1.2, 4.1, 6, 9.7, 9.98, 12.2]
const blink = (d) => smoothstep(d, -0.075, -0.012) * (1 - smoothstep(d, 0.023, 0.154))
function held(time, span, from, to, value) {
  if (time <= 0) return 0
  const k = Math.floor(time / span),
    u = time / span - k
  return lerp(value(k), value(k + 1), smoothstep(u, from + 0.07 * Math.sin(k * 2.3), to))
}
const weightAt = (time) => held(time, 6.4, 0.75, 0.94, (k) => (k ? stances[(k - 1) % 6] : 0))
const lookAt = (time) => held(time, 3.7, 0.8, 0.93, (k) => views[k % 12])
// Listening: the head tips to one side for a while, and now and then nods
// once or twice. Times are seconds into a 21.7 second round.
const tips = [0.7, -0.5, 1, 0.2, -0.8]
// Right arm with the fist under the chin, for looking something over.
const POSE = { arm: [-1.127, 0.8, -0.05], forearm: [-2.11, 0, 0], hand: [-0.2, 0.4, 0] }
// Right arm held out to a lift button at chest height.
const HALL_PRESS = { arm: [-1.181, 0.13, 0.163], forearm: [-0.99, 0.055, 0], hand: [0.023, 0.061, 0] }
const PRESS = { arm: [-1.12, 0.12, -0.04], forearm: [-0.82, 0, 0], hand: [0.16, 0, 0] }
// The two quick taps and the longer third share the sound cue.
const raps = [0.55, 0.74, 1.33]
const nods = [2.4, 6.1, 6.66, 10.9, 15.3, 18.2, 18.74]
const tipAt = (time) => held(time, 5.3, 0.82, 0.96, (k) => tips[k % 5])
function nodAt(time) {
  let nod = 0
  for (const at of nods) {
    const d = Math.abs((time % 21.7) - at) / 0.28
    if (d < 1) nod = Math.max(nod, 0.5 + 0.5 * Math.cos(Math.PI * d))
  }
  return nod
}

export function makeShadow(g) {
  const ctx = document.createElement('canvas').getContext('2d')
  ctx.canvas.width = ctx.canvas.height = 128
  const fill = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  fill.addColorStop(0, '#100909f5')
  fill.addColorStop(0.38, '#0c0707bb')
  fill.addColorStop(1, '#09060900')
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, 128, 128)
  const texture = new T.CanvasTexture(ctx.canvas)
  texture.colorSpace = T.SRGBColorSpace
  const m = new T.Mesh(
    new T.PlaneGeometry(61, 54),
    new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.y = 1.3
  g.add(m)
  const long = m.clone()
  long.scale.set(1, 2, 1)
  long.material = m.material.clone()
  long.material.opacity = 0.53
  long.position.set(-9, 1, 21)
  long.rotation.z = -0.43
  g.add(long)
  return [m, long]
}

// Roughness, metalness and textile coverage. Keep a single draw per joint
// while distinguishing the buttons and belt from the cloth underneath.
const wool = [0.86, 0, 1],
  hide = [0.43, 0, 0],
  brass = [0.29, 0.68, 0],
  silk = [0.49, 0, 1],
  skin = [0.68, 0, 0]
const finishes = new Map([
  [flesh, skin],
  ...[0xf32b27, 0x781825, 0xba1421, 0xfff2c4].map((c) => [c, [0.25, 0.08, 0]]),
  [0xc2d4d7, [0.24, 0.47, 0]],
  [0xe3ddc4, [0.56, 0, 0]],
  ...[0xe9b967, 0xeab566, 0xedb86a, 0xffcf75, 0x96653b].map((c) => [c, brass]),
  ...[0x492b23, 0x452825, 0x472d26, 0x77432e].map((c) => [c, hide]),
  ...[0x1b2130, 0x454557, 0x100f19, 0xad251a, 0xf04718, 0xde3916, 0xdd3415, 0x7e1716].map((c) => [c, silk]),
])
const defaults = new Map([
  ['Elias', skin],
  ['Hand', skin],
  ['Eyes', skin],
  ['Boot', hide],
  ['Scarf', silk],
  ['Porter keys', brass],
])
class PorterPart extends Section {
  begin() {
    super.begin()
    this.finishes = []
  }
  vertex(c, ...args) {
    this.finishes.push(...(finishes.get(c) ?? defaults.get(this.name) ?? wool))
    return super.vertex(c, ...args)
  }
  finish() {
    this.geometry.setAttribute('finishKind', new T.Float32BufferAttribute(this.finishes, 3))
    this.finishes = null
    super.finish()
  }
}

// Work from the collar to the hem, then carry each tassel with the last row.
// The grid is built once. Only positions and normals change during a step.
function scarfMotion(silk, { count, stride, at, sew }) {
  sew()
  const fringe = silk.geometry.attributes.position
  const restingScarf = fringe.array.slice()
  let bow = 0,
    hem = 0,
    trail = 0,
    twist = 0
  // Follow the crease down the centre, then lay out each adjacent stitch
  // at its original distances from the row above and its inner neighbour.
  const tufts = (fringe.count - at) / stride
  const centre = Math.floor(stride / 2)
  const spans = new Float32Array(count * stride)
  const lengths = new Float32Array(count * stride)
  const base = new T.Vector3(),
    axis = new T.Vector3(),
    radial = new T.Vector3()
  for (let i = 0; i < lengths.length; i++) {
    base.fromArray(restingScarf, i * 3)
    lengths[i] = base.distanceTo(axis.fromArray(restingScarf, (i + stride) * 3))
    const j = i % stride < centre ? i + 1 : i - 1
    spans[i] = base.distanceTo(axis.fromArray(restingScarf, j * 3))
  }
  // Intersect the two spheres of feasible positions and choose the point
  // nearest the bent cloth. If the edges cannot meet, favour the long seam.
  function weave(i, j) {
    base.fromBufferAttribute(fringe, i + stride)
    axis.fromBufferAttribute(fringe, j).sub(base)
    const d = axis.length(),
      length = lengths[i],
      width = spans[i]
    if (d < 1e-6) return
    axis.multiplyScalar(1 / d)
    const along = clamp((d * d + length * length - width * width) / (2 * d), -length, length)
    radial.fromBufferAttribute(fringe, i).sub(base)
    radial
      .addScaledVector(axis, -radial.dot(axis))
      .setLength(Math.sqrt(Math.max(0, length * length - along * along)))
    base.addScaledVector(axis, along).add(radial)
    fringe.setXYZ(i, base.x, base.y, base.z)
  }
  function rotateRow(from, to, parent, free, phase) {
    const ripple = 2 * phase - 6.9 * free
    // The loose end catches up after the first step and stays in flight
    // briefly when the shoulder stops. Keep the fold at the collar fixed.
    const flow = lerp(bow, hem, free * free)
    const lift = free * (flow * (1.86 + 0.86 * Math.sin(ripple)) + 0.12 * Math.abs(twist))
    // As the cloth streams out, let the airflow check its sideways swing.
    const drift = free * ((0.25 - 0.12 * bow) * twist + 0.39 * flow * Math.sin(phase - 2.9 * free))
    const cp = Math.cos(lift),
      sp = Math.sin(lift),
      cs = Math.cos(drift),
      ss = Math.sin(drift)
    for (let i = from; i < to; i++) {
      const k = parent + (from < at ? i - from : 0)
      const x = restingScarf[i * 3] - restingScarf[k * 3]
      const y = restingScarf[i * 3 + 1] - restingScarf[k * 3 + 1]
      const z = restingScarf[i * 3 + 2] - restingScarf[k * 3 + 2]
      const drop = y * cp - z * sp
      fringe.setXYZ(
        i,
        fringe.getX(k) + x * cs - drop * ss,
        fringe.getY(k) + x * ss + drop * cs,
        fringe.getZ(k) + y * sp + z * cp,
      )
    }
  }

  const freedom = Array.from({ length: count }, (_, r) => {
    const mid = r * stride + centre
    const y = (restingScarf[mid * 3 + 1] + restingScarf[(mid + stride) * 3 + 1]) / 2
    return clamp((-y - 7.4) / 24, 0, 1)
  })
  let resting = true
  return (phase, amount, sprint, turned, dt, still, ladder) => {
    const wind = ladder ? 0 : amount * (0.21 + 0.58 * sprint)
    if (still || dt >= 0.25) {
      hem = bow = 0
      trail = twist = 0
    } else {
      const slip = ladder ? 0 : clamp(turned / Math.max(7.5 * dt, 0.001), -1, 1)
      bow += (wind - bow) * (1 - Math.exp(-dt * (ladder ? 12 : wind > bow ? 10 : 6)))
      hem += (bow - hem) * (1 - Math.exp(-dt * (ladder ? 13 : 5.8)))
      trail += (slip - trail) * (1 - Math.exp(-dt * 10))
      twist += (trail - twist) * (1 - Math.exp(-dt * 7))
    }
    if (bow + hem + Math.abs(trail) + Math.abs(twist) < 0.0001) {
      if (resting) return
      fringe.array.set(restingScarf)
      resting = true
    } else {
      resting = false
      for (let r = count - 1; r >= 0; r--) {
        const start = r * stride,
          mid = start + centre
        rotateRow(start, start + stride, start + stride, freedom[r], phase)
        for (let j = 1; j <= centre; j++) {
          weave(mid + j, mid + j - 1)
          weave(mid - j, mid - j + 1)
        }
      }
      // The fringe trails the hem, with a small travelling wave along the
      // diagonal edge. A tuft rotates as a unit, preserving its full length.
      for (let i = 0; i < stride; i++) {
        const delay = .32 + .14 * Math.sin(i * .62)
        rotateRow(at + i * tufts, at + (i + 1) * tufts, i, 1, phase - delay)
      }
    }
    fringe.needsUpdate = true
    silk.geometry.computeVertexNormals()
    sew()
  }
}

// Swap the glove for the hand at the wrist so the watch stays under the knit.
function foleyGlove(joint, hand) {
  const glove = joint(hand.parent, 'Foley glove', 0, -18, 0)
  glove.visible = false
  const bend = fingers(glove, 1)
  glove.scale.set(1.24, 1.09, 1.17)
  const yarn = new T.Color(0x447986)
  for (let i = 0; i < glove.pigment.length; i += 3) {
    const shade = glove.pigment[i] * (i % 2 ? 1.49 : 2.03)
    glove.pigment[i] = yarn.r * shade
    glove.pigment[i + 1] = yarn.g * shade
    glove.pigment[i + 2] = yarn.b * shade
  }
  // Ribbed wrist with two narrow bands of undyed yarn.
  const rows = [
    [-1.91, 2.18, 3.03, 0x25404c], [-1.56, 2.64, 3.32, 0x538492],
    [-1.24, 2.61, 3.26, 0x264d5a], [-0.92, 2.64, 3.31, 0xe3be7d],
    [-0.48, 2.67, 3.32, 0xf5e0b5], [-0.19, 2.67, 3.32, 0x25404c],
    [0.39, 2.74, 3.39, 0x346478], [0.61, 2.77, 3.43, 0xe3be7d],
    [0.91, 2.83, 3.46, 0xecd2a1], [1.23, 2.86, 3.47, 0x386074],
    [2.38, 2.91, 3.5, 0x25404c],
  ]
  glove.grid(rows.length, 32, (r, i, a) => {
    const [y, x, z, color] = rows[r]
    const rib = i % 2 ? 0.13 : 0
    return glove.vertex(color, (x + rib) * Math.sin(a), y, (z + rib) * Math.cos(a), rib ? 1.34 : 0.62)
  })
  return (on, closed, pull) => {
    glove.visible = on
    hand.visible = !on
    if (!on) return
    // Let the cuff clear the wrist before the last blow.
    glove.quaternion.copy(hand.quaternion)
    glove.scale.y = 1.09 - 0.76 * pull
    glove.position.set(0, -5.4 * pull, 0).applyQuaternion(hand.quaternion).add(hand.position)
    bend(closed, 0, 0.14)
  }
}

export function porter(scene, room, scale, navigation) {
  const root = new T.Group(),
    actor = new T.Group()
  scene.add(root)
  root.add(actor)
  root.name = 'Elias • night porter'
  root.scale.setScalar(scale)
  const shadows = makeShadow(root)
  const rimWhite = new T.Color(0xffebc8)
  const keyLight = { direction: new T.Vector2(), density: 0 }
  // Scenery writes depth first. Effects read this stencil so rain, steam
  // and light shafts don't paint over exposed portions of the player.
  const material = new T.MeshStandardMaterial({
    map: pigmentMap(),
    vertexColors: true,
    roughness: 0.91,
    side: T.DoubleSide,
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: T.ReplaceStencilOp,
  })
  material.userData.actorFinish = 'porter'
  const joint = (parent, name, x, y, z) => new PorterPart(parent, material, name, x, y, z)
  const body = joint(actor, 'Overcoat', 0, 56, 0)
  const head = joint(body, 'Elias', 0, 41.15, 2.63)
  head.userData.castsOnClothes = true
  let veil
  const eyes = joint(head, 'Eyes', 0, 6.45, 0)
  const keys = joint(body, 'Porter keys', -9.72, 4.27, 5.46)
  const silk = joint(body, 'Scarf', 4.36, 42.39, -6.95)
  const weave = scarfEnd(silk, joint(silk, 'Scarf embroidery', 0, 0, 0))
  const { express, ruffle } = portrait(head, eyes)
  overcoat(body)
  let fasten = lapel(body)
  let pin = 'badge'
  const blades = keyring(keys)
  let wearingWatch = false
  let wearGlove
  let wetGlove = false
  let fastenWatch
  const limbs = [-1, 1].map((s) => {
    const arm = joint(body, 'Sleeve', 14.28 * s, 29.57, 0.3)
    const forearm = joint(arm, 'Cuff', 0, -19, 0)
    const hand = joint(forearm, 'Hand', 0, -18, 0)
    if (s > 0) fastenWatch = serviceWatch(hand)
    const flex = fingers(hand, s)
    if (room === 'foley' && s > 0) wearGlove = foleyGlove(joint, hand)
    const hip = joint(actor, 'Thigh', 5.74 * s, 56, 0)
    const knee = joint(hip, 'Calf', 0, -26, 0)
    const foot = joint(knee, 'Boot', 0, -24, 0)
    const tail = joint(body, 'Vent', 0, 0, 0)
    sleeve(arm, forearm, s)
    trousers(hip, knee, s)
    boot(foot)
    coatPanel(tail, s)
    const contact = shadows[0].clone()
    contact.material = contact.material.clone()
    contact.scale.set(0.32, 0.62, 1)
    contact.rotation.z = s * 0.14
    // Keep the floor shadow under the boot, outside the joint hierarchy.
    return { s, arm, forearm, hand, flex, hip, knee, foot, tail, contact }
  })
  actor.traverse((part) => {
    if (part.isMesh) {
      part.finish()
      part.layers.enable(1)
    }
  })
  fasten(pin)
  for (const leg of limbs) {
    leg.flex(0, 0, 0.1)
    leg.cloth = trouserFit(leg.knee, leg.foot)
  }
  const swingKeys = keyMotion(keys, blades)
  const focusEyes = animateEyes(eyes)
  shadows[0].material.opacity = 0.63
  for (const leg of limbs) actor.add(leg.contact)
  // Blend each vertex from the belted waist to the moving thigh. Keep
  // the rear folds loose where they need to drape over a flexed knee.
  for (const leg of limbs) fitHem(leg)
  function fitHem(leg) {
    const geo = leg.tail.geometry
    const original = geo.attributes.position.array.slice()
    const hem = geo.attributes.position
    const point = new T.Vector3()
    const inverse = new T.Quaternion()
    const rotation = new T.Quaternion()
    const axis = new T.Vector3(1, 0, 0)
    let trail = 0, rate = 0
    leg.drape = (lift, incline, onFoot, dt, amount, sprint, turned) => {
      inverse.copy(body.quaternion).invert()
      const gather = smoothstep(incline, 0.05, 0.4) * smoothstep(-leg.hip.rotation.x, 0.38, 1.04)
      rotation.setFromAxisAngle(axis, Math.max(-1.02 - 0.21 * gather, leg.hip.rotation.x + 0.04 + 0.05 * lift))
      const offset = leg.hip.position.y - body.position.y
      const side = leg.hip.position.x - body.position.x - 5.74 * leg.s
      const forward = leg.hip.position.z - body.position.z
      // A high trailing heel catches the back panel on the upswing.
      // Swing the cloth around the hip so the woven edge keeps its length.
      const kick = cut === 'greatcoat' && onFoot
        ? 0.35 * smoothstep(leg.height - leg.hip.position.y, -40, -29) * smoothstep(-leg.reach, 5, 19)
        : 0
      // Let the heavy vent follow each stride and fall after the heel
      // has left it. Solve a critically damped hinge over the frame.
      if (calm || !onFoot || dt >= .25) {
        trail = rate = 0
      } else if (dt > 0 && cut === 'greatcoat') {
        // Positive yaw carries the left hip farther forward.
        const outside = clamp(-leg.s * turned / dt, 0, 8)
        const pull = amount * (.035 + .16 * sprint) + .38 * kick + .031 * outside
        const delta = trail - pull
        const decay = Math.exp(-16 * dt)
        const step = (rate + 16 * delta) * dt
        trail = pull + (delta + step) * decay
        rate = (rate - 16 * step) * decay
        if (Math.abs(trail) < .0004 && Math.abs(rate) < .007) trail = rate = 0
      }
      const flare = Math.max(kick, .42 * kick + trail)
      for (let i = 0; i < hem.count; i++) {
        const j = 3 * i,
          x = original[j],
          y = original[j + 1],
          z = original[j + 2]
        const weight = T.MathUtils.smoothstep(-y, cut === 'dinner-jacket' ? 0 : -1.85, 12)
        point.set(x, y, z)
        point.applyQuaternion(rotation)
        if (z < 0) {
          // Both halves hang from the same centre seam. At rest the back
          // falls almost vertically even with one boot set well behind.
          // In motion a bent knee lifts the fabric and opens the vent.
          const back = smoothstep(-z, 1, 12)
          const folds = Math.max(0, -y / 30) * back
          const loose = back * (0.93 - 0.38 * lift)
          point.z = lerp(point.z, z, loose) - Math.min(10, leg.knee.rotation.x * 5) * folds
          point.y = lerp(point.y, y, loose)
          if (flare && y < -5) {
            const angle = flare * smoothstep(-y, 3, 27) * smoothstep(-z, 0, 10)
            const c = Math.cos(angle), s = Math.sin(angle)
            const down = point.y
            point.y = c * down - s * point.z
            point.z = s * down + c * point.z
          }
        }
        if (gather) {
          // On a steep step the knee pushes up the front facing. The
          // outer seam still hangs down, gathering along the thigh.
          const fold = gather * smoothstep(-y, 9, 30) * smoothstep(Math.abs(x), 10.5, 17.5)
          point.y = lerp(point.y, y, 0.6 * fold)
          point.z = lerp(point.z, z, 0.52 * fold)
        }
        // Draw the facing inward over the rising knee, rolling the
        // bottom of the panel back under it as the tread gets steeper.
        if (gather && room === 'stairs' && z > 0 && y < -7) {
          const wrap = gather * smoothstep(-y, 7, 26) * smoothstep(z, 0, 7)
          const edge = 1 - smoothstep(Math.abs(x), 4, 13)
          const curl = smoothstep(-y, 17, 32)
          const round = Math.sin(Math.PI * curl)
          point.x -= leg.s * 4.5 * wrap * edge
          point.y -= wrap * (6.1 * curl * curl + 0.7 * edge - 0.95 * round)
          point.z += wrap * (1.8 + 1.4 * curl + 1.2 * round + 0.4 * edge)
        }
        point.x += side + leg.side * Math.max(0, -y / 54)
        point.z += forward
        point.y += offset
        point.applyQuaternion(inverse)
        hem.setXYZ(i, x + weight * (point.x - x), y + weight * (point.y - y), z + weight * (point.z - z))
      }
      hem.needsUpdate = true
      geo.computeVertexNormals()
    }
  }
  // Refit the existing joints only when the cut changes. This keeps the
  // pose, hand targets, shadow receivers and key ownership intact.
  let cut = 'greatcoat'
  function coat(id) {
    const next = id === 'dinner-jacket' || id === 'shirtsleeves' ? id : 'greatcoat'
    if (cut === next) return
    cut = next
    const formal = cut === 'dinner-jacket'
    const shirt = cut === 'shirtsleeves'
    silk.visible = cut === 'greatcoat'
    keys.position.set(shirt ? -8.42 : -9.72, 4.27, formal ? 6.3 : 5.46)
    const pieces = [body, ...limbs.flatMap(({ arm, forearm, tail }) => [arm, forearm, tail])]
    for (const piece of pieces) {
      piece.geometry.dispose()
      piece.geometry = new T.BufferGeometry()
      piece.begin()
    }
    if (shirt) workShirt(body)
    else if (formal) dinnerJacket(body)
    else overcoat(body)
    fasten = lapel(body, shirt ? 1.14 : 0)
    for (const { arm, forearm, tail, hip, s } of limbs) {
      if (shirt) {
        rolledSleeve(arm, forearm, s)
        // Reuse the two vent draws for the upper trouser legs.
        hip.add(tail)
        trouserTop(tail)
      } else {
        sleeve(arm, forearm, s, formal)
        if (tail.parent !== body) body.add(tail)
        if (formal) dinnerPanel(tail, s)
        else coatPanel(tail, s)
      }
    }
    for (const piece of pieces) piece.finish()
    for (const leg of limbs) {
      if (shirt) leg.drape = null
      else fitHem(leg)
    }
    fasten(pin)
  }
  actor.rotation.y = 0.78
  const fill = new T.HemisphereLight(0xffe8cf, 0xa4717c, 1.05)
  const light = new T.DirectionalLight(0xffdc9d, 2.3)
  light.position.set(4, 7, 4)
  const rim = new T.DirectionalLight(0xff7634, 3.3)
  rim.position.set(-2, 4, -5)
  scene.add(fill, light, rim)
  // The gait, waterline and shadows all hold the original ankle nodes.
  // Refit only their geometry when the player changes shoes.
  let pair = boot
  function footwear(id) {
    const next = id === 'orchard-boots' ? orchardBoot : id === 'skates' ? rinkSkate : boot
    if (pair === next) return
    pair = next
    for (const leg of limbs) {
      const { foot, s } = leg
      foot.geometry.dispose()
      foot.geometry = new T.BufferGeometry()
      foot.begin()
      pair(foot, s)
      foot.finish()
      leg.cloth.tuck(pair !== boot)
      leg.bendBoot = pair === boot ? null : bootFlex(leg)
      leg.bendBoot?.()
    }
  }
  const trace = room === 'rink' ? bladeCuts(scene, scale) : null
  const cycle = gaitCycle(limbs)
  const clearance = railPose(room, scale)
  const drapeScarf = scarfMotion(silk, weave)
  let walkingYaw = actor.rotation.y,
    stepCount = 0
  let idle = 0,
    moving = 0,
    weight = 0,
    carry = 0,
    look = 0,
    gesture = 0,
    heard = 0,
    heed = 0,
    bench = 0,
    tip = 0,
    hailed = 0,
    hailX = 0,
    hailZ = 0,
    replied = 10,
    returning = 0,
    reply = 0,
    toward = 0,
    pivot = 0,
    pivotFoot = 1,
    hop = 0,
    calm = false,
    engaged = false,
    examining = false,
    focus = 0,
    ponder = 0,
    handLag = 0,
    pushed = 9,
    rapped = 9,
    rap = null
  const stance = { x: 0, tilt: 0, sink: 0 }
  let bank = 0,
    effort = 0,
    lastSpeed = 0,
    gaze = 0,
    lastH,
    footfall,
    yaw = actor.rotation.y
  function update(p, target, dist, run, time, dt, travel) {
    root.position.set(...world(p))
    if (target) yaw = Math.atan2(target.x - p.x, depth(target) - depth(p)) + (travel?.turn ?? 0)
    const ladder = room === 'library' && p.h > 0 && p.h < galleryHeight
    if (ladder) yaw = Math.atan2(ladderTop.x - ladderFoot.x, depth(ladderTop) - depth(ladderFoot))
    for (const shadow of shadows) shadow.visible = !ladder
    actor.position.set(0, 0, 0)
    actor.rotation.y = walkingYaw
    const diff = yaw - actor.rotation.y
    const angle = Math.atan2(Math.sin(diff), Math.cos(diff))
    // Turning on the spot is a little slower than steering a walk, and
    // takes a step for each quarter turn instead of swivelling on both soles.
    const planted = moving < 0.05 && !dist
    const spin = planted ? 7.5 : 10
    const turned = dt >= 0.25 ? angle : clamp(angle * (1 - Math.exp(-dt * 13)), -dt * spin, dt * spin)
    actor.rotation.y += turned
    walkingYaw = actor.rotation.y
    if (!planted || dt >= 0.25) pivot = 0
    else {
      if (!pivot && Math.abs(angle) > 0.5) {
        pivotFoot = angle > 0 ? 1 : -1
        pivot = 1e-4
      }
      if (pivot) {
        pivot += Math.max(Math.abs(turned) / 1.57, dt * 3.4)
        if (pivot >= 1) {
          const more = Math.abs(angle - turned) > 0.5
          pivot = more ? pivot - 1 : 0
          if (more) pivotFoot = -pivotFoot
        }
      }
    }
    // Smoothed, so a boot caught mid-step by the start of a walk comes down gently.
    hop += (Math.sin(Math.PI * pivot) ** 2 - hop) * (dt >= 0.25 ? 1 : 1 - Math.exp(-dt * 32))
    const pool = room === 'pool'
    const climbing = navigation?.floors
      ? !navigation.level(p)
      : room === 'library'
        ? ladder
        : p.h > 0 && p.h < (pool ? landingHeight : upper)
    const grade = climbing && dist > 0 && lastH !== undefined ? clamp((p.h - lastH) / dist, -0.54, 0.54) : 0
    const previousH = lastH
    lastH = p.h
    const rail = ladder ? undefined : clearance?.(p, actor.rotation.y)
    const avoid = rail ? rail.right - rail.left : 0
    // Time spent standing. The hips settle onto one leg first and the
    // shoulders follow. Starting to walk releases every held pose.
    idle = moving < 0.02 && !climbing ? idle + dt : 0
    const ease = (rate) => (dt >= 0.25 ? 1 : 1 - Math.exp(-dt * rate))
    const space = rail ? 1 - Math.max(rail.left, rail.right) : 1
    weight += (space * weightAt(idle) - weight) * ease(9)
    carry += (space * weightAt(idle - 0.22) - carry) * ease(9)
    const wander = calm || engaged || examining ? 0 : 1
    // Eyes, arm, then wrist. Integrate three successive eases at the same
    // rate so closing the panel mid-reach preserves momentum at any FPS.
    const study = examining ? 1 : 0
    if (calm || dt >= 0.25) {
      focus = ponder = handLag = calm ? 0 : study
    } else if (focus !== study || handLag !== study || ponder !== study) {
      const step = 9.6 * dt
      const decay = Math.exp(-step)
      const lead = (focus - study) * step
      handLag = study + (handLag - study + (ponder - study + 0.5 * lead) * step) * decay
      ponder = study + (ponder - study + lead) * decay
      focus = study + (focus - study) * decay
      if (Math.abs(handLag - study) + Math.abs(ponder - study) + Math.abs(focus - study) < 1e-6) {
        focus = ponder = handLag = study
      }
    }
    look += (wander * lookAt(idle - 1.3) - look) * ease(11)
    const since = (idle - 13) % 38
    const checking =
      wearingWatch && wander && !rap && rapped > 3.6 && since > 0 ? smoothstep(since, 0, 0.75) * (1 - smoothstep(since, 2.7, 3.4)) : 0
    gesture += (checking - gesture) * ease(checking ? 30 : 9)
    heard = engaged && !calm && idle > 0 ? heard + dt : 0
    heed += ((heard > 0 ? 1 : 0) - heed) * ease(4)
    tip += ((heard > 0 ? tipAt(heard) : 0) - tip) * ease(4)
    // At the watch bench the two faces line up in projection. Settle over
    // the right boot first, then let the shoulders follow the weight.
    const atBench = room === 'watch' && engaged && !target && Math.cos(yaw) < -0.98
    bench = calm ? +atBench : clamp(bench + (atBench ? 1 : -1) * dt * 1.55, 0, 1)
    const brace = smoothstep(bench, 0, 0.8)
    const loadSide = lerp(weight, -1.56 + 0.15 * weight, brace)
    stance.x = 1.9 * loadSide - 1.3 * pivotFoot * hop
    stance.lift = 3.1 * hop
    stance.foot = pivotFoot
    stance.tilt = 0.8 * lerp(weight, -1, brace)
    stance.sink = 0.3 * Math.abs(loadSide)
    const ice = trace && pair === rinkSkate && onIce(p)
    const { phase, amount, sprint, slope, shift, load, lateral, height, landing, skating } = cycle(
      dist / scale,
      run,
      climbing,
      grade,
      dt,
      travel?.remaining,
      rail,
      stance,
      !!ice,
    )
    moving = amount
    const rest = (ladder ? 1 - ladderBlend(ladderBeat(p.h)) : 1) * (1 - amount)
    const breathe = Math.sin(time * 2.5)
    const listenRight = rest * smoothstep(bench, 0.17, 1)
    const lean = rest * carry * (1 - brace)
    // Follow the wrist instead of scanning the room mid-glance. The
    // eyes find the dial before the chin drops and leave a little early.
    const watch = rest * gesture
    const read = smoothstep(watch, 0.07, 0.88)
    const glance = rest * look * (1 - read)
    const settle = watch * smoothstep(since, 0.56, 1.21) * (1 - smoothstep(since, 2.23, 2.77))
    const reachAcross = 4 * watch * (1 - watch)
    // Answer a resident's greeting with a look and a nod, once per greeting,
    // whether standing or walking past.
    replied += dt
    if (hailed > 0.3 && replied > 2.6 && !engaged && !calm && !climbing) replied = 0
    const offset = Math.atan2(hailX - root.position.x, hailZ - root.position.z) - actor.rotation.y
    const bearing = Math.atan2(Math.sin(offset), Math.cos(offset))
    const inView = replied < 1.45 && Math.abs(bearing) < 2.1
    if (inView) toward += (clamp(bearing, -1.05, 1.05) - toward) * ease(10)
    reply += ((inView ? 1 - gesture : 0) - reply) * ease(inView ? 8 : 5)
    const nodBack = reply * smoothstep(replied, 0.32, 0.56) * (1 - smoothstep(replied, 0.62, 0.98))
    // A passing nod becomes a raised palm only if he has stopped in
    // open space. If he turns or sets off, let the arm fall smoothly.
    const free =
      !engaged && !examining && !climbing && !target && !dist && !rap &&
      rapped > 4.92 && pushed > 1.2 && space > 0.95 && idle > 0.12 && gesture < 0.02
    if (replied === 0) returning = free && inView ? 1 : 0
    if (calm || replied >= 1.35) returning = 0
    else if (!free || !inView || returning < 1) returning = Math.max(0, returning - dt / 0.48)
    const salute = smoothstep(returning, 0, 1)
    const listen = rest * heed
    // Looking something over: he bends to it with a hand at his chin.
    const think = rest * ponder
    // Calling the lift: the right hand goes out to the button, presses and
    // comes back.
    pushed += dt
    const reach = rest * smoothstep(pushed, 0, 0.36) * (1 - smoothstep(pushed, 0.78, 1.2))
    // At the fourth-floor call plate he turns from the waist. Keep
    // the elbow on the near side of the painted doors through the press.
    const panel = room === 'hall' && Math.abs(p.x - 1273 / 1.5) < 0.1 && Math.abs(p.y - 361 / 1.5) < 0.1
    const jab = reach * smoothstep(pushed, 0.3, 0.42) * (1 - smoothstep(pushed, 0.52, 0.7))
    // Knocking at a door. If he is still on his way to it, he gets there first.
    if (rap && moving < 0.05 && Math.abs(angle) < 0.2) {
      wetGlove = rap.wet
      rap.sound?.(raps[0])
      rap = null
      rapped = 0
    }
    rapped += dt
    const fist = rest * smoothstep(rapped, 0, 0.42) * (1 - smoothstep(rapped, 1.72, 2.3))
    const blow = Math.max(
      ...raps.map((at) => smoothstep(rapped, at - 0.1, at) * (1 - smoothstep(rapped, at, at + 0.13))),
    )
    const nod = listen * nodAt(heard)
    const drive = Math.cos(phase + 0.14) * amount
    const bounce = amount * Math.sin(2 * phase - 0.81)
    const turn = dt >= 0.25 ? 0 : clamp(angle, -1, 1)
    gaze += (turn - gaze) * (1 - Math.exp(-dt * 19))
    bank += (gaze - bank) * (1 - Math.exp(-dt * 9))
    const surge = clamp((dist / scale / Math.max(dt, 0.001) - lastSpeed) / Math.max(dt * 850, 1), -1, 1)
    lastSpeed = dist / scale / Math.max(dt, 0.001)
    effort += (surge - effort) * (1 - Math.exp(-dt * 10))

    // Load the support side and let the shoulders counter-rotate against
    // the hips. Catch the impact in the torso while keeping the gaze steady.
    body.position.set(
      lateral + rest * (1.55 * loadSide + 0.2 * Math.sin(time * 0.91)) - 2.1 * avoid,
      height + 0.34 * breathe * rest + 0.33 * bounce,
      0.52 * amount * load,
    )
    body.rotation.set(
      0.047 +
        amount * (0.031 + 0.134 * sprint + 0.12 * Math.max(0, slope) + 0.024 * load) +
        0.083 * effort +
        0.009 * breathe +
        0.024 * listen +
        0.07 * think,
      (0.116 + 0.047 * sprint) * drive + 0.16 * glance + 0.17 * bank - 0.05 * lean,
      -0.026 * shift * amount - 0.034 * lean - 0.008 * rest - bank * amount * (0.075 + 0.12 * sprint),
      'YXZ',
    )
    head.rotation.set(
      -0.084 +
        0.045 * breathe * rest -
        amount * (0.024 + 0.074 * sprint + 0.032 * bounce) +
        0.14 * Math.abs(slope) -
        0.059 * effort,
      rest * (0.035 * Math.sin(time * 0.76) + 0.84 * glance) - 0.103 * drive + 0.38 * gaze + 0.24 * watch,
      -0.02 * rest + 0.03 * lean + 0.024 * shift * amount + 0.048 * bank,
    )
    // Dip the reading shoulder as the elbow comes forward. Keep the
    // other arm hanging free while the dial turns into the light.
    body.rotation.y -= 0.117 * watch
    body.rotation.x += 0.075 * watch + 0.033 * settle
    body.rotation.z -= 0.041 * watch
    head.rotation.z += 0.057 * watch
    head.rotation.y += 0.062 * watch
    // Keep the eyes on Tom. The broad straw brim needs extra clearance.
    if (listenRight) {
      body.rotation.z += (veil?.visible ? 0.214 : 0.133) * listenRight
      body.rotation.y += 0.105 * listenRight
      head.rotation.z -= 0.114 * listenRight
      head.rotation.y += 0.102 * listenRight
    }
    if (skating) {
      const rock = calm ? 0.044 : 0.105
      body.rotation.x = lerp(body.rotation.x, 0.195 + 0.17 * sprint + 0.046 * load, skating)
      body.rotation.z -= skating * (rock * shift + 0.12 * bank)
      body.rotation.y += skating * 0.097 * Math.cos(phase - 0.28)
      head.rotation.x -= skating * (0.115 + 0.04 * sprint)
      head.rotation.z += skating * rock * shift * 0.68
    }
    head.rotation.x += 0.405 * watch - 0.03 * Math.abs(glance) + 0.03 * listen + 0.19 * nod
    head.rotation.z += 0.09 * listen * tip + think * (0.05 + 0.03 * Math.sin(time * 0.43))
    head.rotation.x += think * (0.2 + 0.03 * Math.sin(time * 0.31 + 1))
    head.rotation.y -= 0.1 * think
    head.rotation.x += 0.13 * reach
    body.rotation.y += 0.05 * reach
    body.rotation.x += 0.041 * jab
    // From the microphone the right wrist disappears behind his head.
    // Lead with the left elbow and draw farther back for the third blow.
    // Listen at the door after the last knock. Keep both soles planted.
    const ear = rest * smoothstep(rapped, 1.65, 2.65) * (1 - smoothstep(rapped, 3.46, 4.92))
    const drawBack = smoothstep(rapped, 0.76, 0.99) * (1 - smoothstep(rapped, 1.12, 1.31))
    const bite = wetGlove && wearGlove && !veil?.visible ? rest * drawBack : 0
    head.rotation.x += 0.125 * bite
    head.rotation.y += 0.136 * bite
    const push = fist * (0.42 + 0.58 * blow - 0.52 * drawBack)
    body.rotation.y -= 0.045 * push + 0.23 * ear
    body.rotation.x += 0.097 * push + 0.24 * ear
    body.rotation.z += 0.11 * push - 0.06 * ear
    head.rotation.z -= 0.102 * fist + 0.32 * ear
    head.rotation.y += 0.31 * fist + 0.52 * ear
    head.rotation.x -= 0.063 * push + 0.089 * ear
    head.rotation.y -= 0.12 * reach
    if (panel && reach > 0) {
      const turn = 1.63 - actor.rotation.y
      const twist = Math.atan2(Math.sin(turn), Math.cos(turn))
      const lead = rest * smoothstep(pushed, 0, 0.29) * (1 - smoothstep(pushed, 0.84, 1.2))
      body.rotation.y = lerp(body.rotation.y, twist, lead)
      body.rotation.x = lerp(body.rotation.x, 0.15 + 0.108 * jab, lead)
      head.rotation.y = lerp(head.rotation.y, -0.24, reach)
    }
    head.rotation.y += reply * ((0.72 - 0.2 * amount) * toward - 0.84 * glance)
    head.rotation.x += 0.17 * nodBack
    body.rotation.y += 0.1 * rest * reply * toward
    // Uneven intervals with one double blink, and a blink on each glance.
    const beat = Math.max(0, idle - 1.3) / 3.7,
      nth = Math.floor(beat)
    let lid =
      wander && views[nth % 12] !== views[(nth + 1) % 12] ? blink((beat - nth - 0.83) * 3.7) : 0
    for (const at of blinks) lid = Math.max(lid, blink((time % 13.1) - at))
    if (inView) lid = Math.max(lid, blink(replied - 0.12))
    // Find the new mark a fraction before the head catches up. Settle
    // on the speaker between glances and lower the gaze to the wrist.
    const lead = rest * wander * (1 - read) * (lookAt(idle - 1.07) - look)
    const check = heard % 4.8
    const scan = listen * (smoothstep(check, 1.3, 1.4) - smoothstep(check, 1.95, 2.1))
    focusEyes(
      calm ? 0 : clamp(lead + 0.37 * gaze + 0.22 * reply * toward + 0.24 * read - 0.13 * scan, -0.45, 0.45),
      calm ? 0 : 0.09 * listen - 0.23 * scan - 0.32 * read - 0.17 * rest * focus,
      calm ? 0 : lid,
    )
    // The eyebrows lead his answering nod. Let the smile arrive a
    // fraction later and fade before he turns away from the speaker.
    const greeting = reply * smoothstep(replied, 0.03, 0.27) * (1 - smoothstep(replied, 0.37, 0.89))
    const smile = reply * smoothstep(replied, 0.14, 0.51) * (1 - smoothstep(replied, 0.86, 1.44))
    express(
      calm ? 0 : 0.78 * greeting + 0.59 * listen - 0.23 * scan + 0.32 * nod - 0.07 * think,
      calm ? 0 : 0.16 * greeting + 0.38 * scan - 0.67 * think - 0.33 * listen,
      calm ? 0 : 0.69 * smile + 0.22 * listen + 0.12 * nod - 0.13 * think,
    )
    const slip = clamp(turned / Math.max(8 * dt, 0.001), -1, 1)
    const wind = amount * (0.24 + 0.68 * sprint) * (1 - 0.27 * bounce)
    ruffle(dt, slip + 0.17 * drive, wind, calm || ladder || veil?.visible)
    silk.rotation.set(
      0.012 +
        (0.085 + 0.18 * sprint) * amount +
        0.049 * amount * Math.cos(phase * 2 - 0.77) +
        0.021 * Math.sin(time * 1.8) +
        0.048 * effort,
      -0.16 * drive + 0.23 * bank,
      0.09 * lean + 0.112 * amount * Math.sin(phase - 1.3) + 0.23 * bank,
    )
    if (cut === 'greatcoat') drapeScarf(phase, amount, sprint, turned, dt, calm, ladder)
    swingKeys(dt, phase, amount, sprint, turned, calm || ladder)
    keys.rotation.set(
      -0.14 - 0.094 * amount * (1 + load),
      0.1,
      0.118 * Math.sin(phase - 0.63) * amount + 0.021 * lean + 0.24 * bank,
    )
    const climb = ladder ? climbingPose(p, actor, body, head, scale, slope, time) : null
    for (const leg of limbs) {
      const { s, arm, forearm, hand, hip } = leg
      // The elbow folds on the forward stroke and opens on the backswing.
      // The hand trails the shoulder and sweeps across the shirt on a run.
      const pump = s * Math.cos(phase - 0.14)
      const forward = (1 - pump) * 0.5
      const lag = s * Math.cos(phase - 0.49)
      arm.position.y = 29.57 + amount * (0.57 * s * shift + 0.43 * sprint * forward)
      arm.rotation.set(
        0.1 +
          rest * (s * 0.09 - 0.025 * lean) +
          amount * (0.087 + 0.13 * sprint + (0.35 + 0.42 * sprint) * pump + 0.037 * s * Math.sin(phase * 2)),
        -s * amount * (0.09 + 0.18 * sprint) * forward,
        s * (0.114 + 0.021 * Math.cos(time * 2) + amount * (0.036 + 0.097 * sprint - 0.035 * pump)),
        'ZXY',
      )
      arm.rotation.z -= (s < 0 ? 0.104 : 0.036) * listenRight
      forearm.rotation.set(
        -0.22 - 0.11 * (rest + s * lean) - amount * (0.19 + 0.83 * sprint - (0.16 + 0.14 * sprint) * lag),
        -s * (0.07 + amount * (0.16 + 0.1 * sprint) * forward),
        -s * amount * (0.055 + 0.065 * forward),
      )
      hand.rotation.set(
        0.052 * rest + amount * (0.14 * lag - 0.09 * sprint),
        -s * (0.085 + 0.18 * sprint * forward),
        s * (0.05 + 0.11 * amount * Math.sin(phase - 0.57) * s),
      )
      let palm = 0
      if (s > 0 && salute > 0) {
        // The elbow leads the wrist. Unroll the palm as his chin dips.
        const lift = salute * smoothstep(replied, 0.11, 0.55) * (1 - smoothstep(replied, 0.78, 1.34))
        const fold = salute * smoothstep(replied, 0.07, 0.5) * (1 - smoothstep(replied, 0.86, 1.28))
        palm = salute * smoothstep(replied, 0.24, 0.59) * (1 - smoothstep(replied, 0.8, 1.16))
        arm.position.y += 0.58 * lift
        arm.rotation.x = lerp(arm.rotation.x, -0.83, lift)
        arm.rotation.z = lerp(arm.rotation.z, 0.27, lift)
        arm.rotation.y += 0.24 * lift
        forearm.rotation.z += 0.29 * fold
        forearm.rotation.x = lerp(forearm.rotation.x, -2.18, fold)
        forearm.rotation.y = lerp(forearm.rotation.y, 0.21, fold)
        hand.rotation.y = lerp(hand.rotation.y, -1.72, palm)
        hand.rotation.x -= 0.22 * palm
        hand.rotation.z += palm * (0.24 * Math.cos(10 * (replied - 0.52)) - 0.08)
      }
      if (skating) balance(leg, phase, sprint, skating, bank, calm)
      // Bring the near elbow in against the coat on narrow landings.
      if (rail) {
        const tuck = s > 0 ? rail.right : rail.left
        arm.rotation.z = T.MathUtils.lerp(arm.rotation.z, s * 0.048, tuck)
        arm.rotation.x *= 1 - 0.65 * tuck
        forearm.rotation.x = T.MathUtils.lerp(forearm.rotation.x, -0.29, tuck)
        forearm.rotation.z = T.MathUtils.lerp(forearm.rotation.z, -s * 0.09, tuck)
      }
      if (s < 0) {
        arm.rotation.x += 0.088 * watch
        arm.rotation.z -= 0.051 * watch
        forearm.rotation.x -= 0.08 * settle
      }
      // Now and then the night porter turns his left wrist to read the time.
      if (s > 0 && watch > 0.001) {
        // A small turn towards his eyes as the elbow settles.
        const roll = smoothstep(since, 0.64, 1.32) * (1 - smoothstep(since, 2.4, 2.96))
        arm.rotation.x = lerp(arm.rotation.x, -0.679, watch) - 0.063 * settle
        arm.rotation.y = lerp(arm.rotation.y, -0.85, watch)
        arm.rotation.z = lerp(arm.rotation.z, 0.22, watch) + 0.15 * reachAcross
        forearm.rotation.set(
          lerp(forearm.rotation.x, -1.85, watch) + 0.07 * reachAcross,
          lerp(forearm.rotation.y, -0.42 - 0.16 * roll, watch),
          lerp(forearm.rotation.z, 0, watch),
        )
        hand.rotation.set(lerp(hand.rotation.x, -0.2, watch) + 0.145 * reachAcross, lerp(hand.rotation.y, -0.13, watch), hand.rotation.z)
      }
      if (s < 0 && think > 0.001) {
        // Fold the elbow first on the way up. On the way down the elbow
        // swings wider and the palm rolls open. Both arcs meet at the chin.
        const arc = 4 * think * (1 - ponder)
        const sweep = 1.3 * arc * (ponder - handLag)
        arm.rotation.x = lerp(arm.rotation.x, POSE.arm[0], think) + 0.14 * arc + 0.26 * sweep
        arm.rotation.y = lerp(arm.rotation.y, POSE.arm[1], think) + 0.25 * sweep
        arm.rotation.z = lerp(arm.rotation.z, POSE.arm[2], think) - 0.18 * arc + 0.29 * sweep
        forearm.rotation.set(
          // Keep the knuckles outside the net while studying an object.
          lerp(forearm.rotation.x, POSE.forearm[0] + (veil?.visible ? 0.33 : 0), think) - 0.19 * arc - 0.32 * sweep,
          lerp(forearm.rotation.y, POSE.forearm[1], think),
          lerp(forearm.rotation.z, POSE.forearm[2], think),
        )
        hand.rotation.set(
          lerp(hand.rotation.x, POSE.hand[0], think) + 0.38 * sweep,
          lerp(hand.rotation.y, POSE.hand[1], think) - 0.91 * sweep,
          lerp(hand.rotation.z, POSE.hand[2], think) - 0.13 * arc,
        )
      }
      if (s < 0 && reach > 0.001) {
        const press = panel ? HALL_PRESS : PRESS
        arm.rotation.x = lerp(arm.rotation.x, press.arm[0] - 0.14 * jab, reach)
        arm.rotation.y = lerp(arm.rotation.y, press.arm[1], reach)
        arm.rotation.z = lerp(arm.rotation.z, press.arm[2], reach)
        forearm.rotation.set(
          lerp(forearm.rotation.x, press.forearm[0] + (panel ? 0.247 : 0.42) * jab, reach),
          lerp(forearm.rotation.y, press.forearm[1], reach),
          lerp(forearm.rotation.z, press.forearm[2], reach),
        )
        hand.rotation.set(
          lerp(hand.rotation.x, press.hand[0], reach),
          lerp(hand.rotation.y, press.hand[1], reach),
          lerp(hand.rotation.z, press.hand[2], reach),
        )
      }
      if (s > 0 && fist > 0.001) {
        arm.rotation.x = lerp(arm.rotation.x, -1.04 - 0.16 * blow + 0.035 * drawBack, fist)
        arm.rotation.y = lerp(arm.rotation.y, 0.17 + 0.27 * blow - 0.18 * drawBack, fist)
        arm.rotation.z = lerp(arm.rotation.z, 0.36 - 0.12 * blow + 0.22 * drawBack, fist)
        forearm.rotation.set(
          lerp(forearm.rotation.x, -1.63 + 0.61 * blow - 0.22 * drawBack, fist),
          lerp(forearm.rotation.y, -0.045, fist),
          lerp(forearm.rotation.z, 0.025, fist),
        )
        hand.rotation.set(
          lerp(hand.rotation.x, -0.19 + 0.35 * blow, fist),
          lerp(hand.rotation.y, 0.16, fist),
          lerp(hand.rotation.z, -0.16, fist),
        )
      }
      if (s > 0 && wearGlove) {
        if (bite > 0) {
          arm.rotation.x = lerp(arm.rotation.x, -1.186, bite)
          arm.rotation.y = lerp(arm.rotation.y, -0.208, bite)
          arm.rotation.z = lerp(arm.rotation.z, 0.131, bite)
          forearm.rotation.x = lerp(forearm.rotation.x, -2.29, bite)
          forearm.rotation.y = lerp(forearm.rotation.y, -0.103, bite)
          forearm.rotation.z = lerp(forearm.rotation.z, -0.008, bite)
          hand.rotation.x = lerp(hand.rotation.x, -0.12, bite)
          hand.rotation.y = lerp(hand.rotation.y, -0.308, bite)
          hand.rotation.z = lerp(hand.rotation.z, -0.584, bite)
        }
        wearGlove(rapped < (wetGlove ? 1.12 : 2.3) && !calm, fist, wetGlove ? smoothstep(rapped, 1, 1.12) : 0)
      }
      if (s < 0) {
        arm.rotation.x += 0.21 * push + 0.24 * ear
        forearm.rotation.x -= 0.1 * push + 0.13 * ear
      }
      const closed = s < 0 ? Math.max(reach, think * (0.61 + 0.68 * (ponder - handLag))) : fist
      const point = s < 0 ? Math.max(reach * (1 - 0.11 * jab), 0.47 * think) : 0
      leg.flex(closed, point, 0.1 + 0.31 * amount + 0.22 * sprint * amount + 0.52 * (s > 0 ? watch : 0), palm)
      climb?.(leg)
      leg.cloth.bend()
      leg.bendBoot?.()
      // A stair has a separate support height under each boot. Allow
      // the rear shadow to fade with the toe roll and clear the riser.
      const step = climbing && !ladder && Math.abs(slope) > 0.035
      const tread = step ? leg.reach * slope * amount : 0
      leg.contact.visible = !climbing || step
      leg.contact.position.set(leg.track, 0.65 + tread, leg.reach + 3.7)
      if (step && room === 'stairs') leg.contact.scale.set(0.38, 0.68, 1)
      else leg.contact.scale.set(step ? 0.29 : 0.32, step ? 0.48 : 0.62, 1)
      leg.contact.rotation.z = leg.toeOut
      leg.contact.material.opacity = 0.93 * clamp(1 - (leg.height - tread - 6) / (step ? 6 : 11), 0, 1)
      leg.drape?.(amount * (0.5 - 0.5 * load), ladder ? 0 : slope, !climbing && !skating, dt, amount, sprint, turned)
      if (s === -1) keys.rotation.x += Math.min(0, hip.rotation.x + 0.2)
    }
    if (ladder && previousH !== undefined && p.h !== previousH) {
      const mark = p.h > previousH ? Math.floor : Math.ceil
      const index = (h) => mark(clamp(ladderBeat(h), 0, 21))
      const steps = Math.abs(index(p.h) - index(previousH))
      // He can start on the ladder itself, before either boot has touched a floor.
      if (steps) footfall = { x: p.x, y: p.y, h: p.h, yaw: actor.rotation.y }
      stepCount += steps
    } else if (landing && !ladder) {
      stepCount++
      const x = landing.track * scale,
        z = (landing.reach + 2) * scale
      const c = Math.cos(actor.rotation.y),
        s = Math.sin(actor.rotation.y)
      footfall = { x: p.x + c * x + s * z, y: p.y + sin * (c * z - s * x), h: p.h, yaw: actor.rotation.y }
    }
    trace?.(time, root.position, actor.rotation.y, limbs, dist && ice ? skating : 0, calm)
    return stepCount
  }
  return {
    update,
    footwear,
    coat,
    headwear(id) {
      if (id === 'veil' && !veil) veil = beekeepersVeil(joint(head, 'Straw hat', 0, 0, 0))
      if (veil) veil.visible = id === 'veil'
    },
    wrist(id) {
      wearingWatch = id === 'service-watch'
      fastenWatch(wearingWatch)
    },
    lapel(id) {
      pin = id
      fasten(pin)
    },
    keyLight,
    setFacts(facts) {
      keys.visible = !facts.nightKeys || facts.nightKeys === 'elias'
    },
    // Reduced motion and conversations keep the breathing and the weight
    // shifts but drop the wandering glances and the look at the watch.
    // In a conversation he leans in, tips his head and nods instead.
    reduceMotion(value) {
      calm = value
    },
    attend(value) {
      engaged = value
    },
    // An object is being examined: stop glancing about and study it.
    study(value) {
      examining = value
    },
    // He has stopped at a lift and calls it.
    press() {
      if (!calm) pushed = 0
    },
    // He knocks. The sound is told how long the first one is in coming.
    knock(sound, wet = false) {
      if (calm) sound?.(0)
      else rap = { sound, wet }
    },
    // A resident is greeting him from this spot in the room.
    acknowledge(sign) {
      hailed = sign?.hello ?? 0
      if (sign) {
        hailX = sign.x
        hailZ = sign.z
      }
    },
    // Called after the walk pose, only during the minute's release.
    receiveCup(weight, contact) {
      const { arm, forearm, hand } = limbs[1]
      const bend = (part, x, y, z) => {
        part.rotation.x = lerp(part.rotation.x, x, weight)
        part.rotation.y = lerp(part.rotation.y, y, weight)
        part.rotation.z = lerp(part.rotation.z, z, weight)
      }
      bend(arm, 0.08, -0.06, 0.27)
      bend(forearm, -0.93, 0.04, 0.32)
      bend(hand, -0.53, -1.36, 0.18)
      hand.localToWorld(contact.set(0, -4.6, 0))
      contact.y += 2.1 * scale
    },
    get footfall() {
      return footfall
    },
    illuminate(color, energy, dx, dy) {
      const cool = color.b > color.r
      fill.color.set(0xf5eadf).lerp(color, 0.38)
      fill.groundColor.set(cool ? 0x558796 : 0xac7051).lerp(color, 0.21)
      const side = clamp(dx * 1.88, -0.91, 0.91)
      const back = clamp(0.38 - dy * 0.93, -0.5, 0.85)
      keyLight.direction.set(-side, back).clampLength(0, 0.99)
      keyLight.density = 0.39 + 0.28 * energy
      fill.intensity = 0.72 + energy * 0.55
      light.color.set(0xffe8d3).lerp(color, 0.66)
      light.intensity = 1.94 + energy * 2.78
      light.position.set(side * 9, 8, -back * 7)
      rim.color.copy(color).lerp(rimWhite, 0.14)
      rim.intensity = 2.23 + energy * 4.1
      rim.position.set(-side * 6 - 1, 3, -5)
      shadows[1].material.opacity = 0.11
      shadows[1].position.set(-side * 11, 0.6, back * 15)
      shadows[0].material.opacity = 0.48
    },
    face(p, t) {
      yaw = Math.atan2(t.x - p.x, depth(t) - depth(p))
    },
  }
}
