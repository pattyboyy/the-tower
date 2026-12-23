import * as T from 'three'
import { galleryHeight, ladderTop } from './amenities.js'
import { world, clamp } from './navigation.js'

const { smoothstep, lerp } = T.MathUtils
const up = new T.Vector3(0, 1, 0)
const down = new T.Vector3(0, -1, 0)
const axis = new T.Vector3(1, 0, 0)
const facing = -2.53
const rise = galleryHeight / 18
// The lower fourteen tread centres follow the print. The last four
// straighten into the opening. Above the lip the stiles become handholds.
function rung(i) {
  const n = Math.min(i, 18)
  const h = n * rise
  const x = 201 - 3 * n + Math.max(0, n - 14) * 2.55
  const y = 848 - 14 * n
  const p = new T.Vector3(...world({ x, y, h }))
  p.y = i * rise
  return p
}
const rungs = Array.from({ length: 23 }, (_, i) => rung(i))
function along(i) {
  const j = clamp(Math.floor(i), 0, 21)
  return rungs[j].clone().lerp(rungs[j + 1], clamp(i - j, 0, 1))
}
const heading = (i) => lerp(facing, -Math.PI, smoothstep(i, 13, 18))
const lateral = (i, x) => new T.Vector3(x, 0, 0).applyAxisAngle(up, heading(i))
const forward = (i, z) => new T.Vector3(0, 0, z).applyAxisAngle(up, heading(i))
const span = (i) => lerp(11.6, 20.5, smoothstep(i, 14, 18))
const rail = (i, s) => along(i).add(lateral(i, s * span(i)))

// Carry the ladder up the dark fascia. Build one vertex-coloured mesh so
// the hands can pass in front of the posts and the soles can rest on top.
export function ladderExtension(scene) {
  const points = [],
    colors = []
  function timber(a, b, width, depth, color) {
    const d = b.clone().sub(a)
    const g = new T.BoxGeometry(width, d.length(), depth).toNonIndexed()
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, d.normalize()))
    g.translate(...a.clone().lerp(b, 0.5).toArray())
    const { position, normal } = g.attributes
    points.push(...position.array)
    const c = new T.Color(color)
    for (let j = 0; j < position.count; j++) {
      const l = 0.45 + 1.14 * Math.max(0, normal.getY(j)) + 0.34 * normal.getZ(j) + 0.28 * normal.getX(j)
      colors.push(c.r * l, c.g * l, c.b * l)
    }
  }
  // Only the front and top faces of a tread are visible from the fixed camera.
  // Keep the worn bands on the timber so they share its depth at every zoom.
  function panel(a, b, c, d, tone) {
    const color = new T.Color(tone)
    for (const p of [a, b, c, a, c, d]) {
      points.push(p.x, p.y, p.z)
      colors.push(color.r, color.g, color.b)
    }
  }

  function brass(p, r) {
    const pin = r < 1
    const g = new T.SphereGeometry(1, pin ? 5 : 8, pin ? 3 : 5).toNonIndexed()
    g.scale(r, r * 0.87, pin ? r * 0.66 : r * 1.12)
    g.translate(p.x, p.y, p.z)
    const { position, normal } = g.attributes
    points.push(...position.array)
    const c = new T.Color(pin ? 0xd8a85e : 0xa77740)
    for (let j = 0; j < position.count; j++) {
      const light = Math.max(0, 0.69 * normal.getY(j) + 0.46 * normal.getX(j) + 0.54 * normal.getZ(j))
      const shine = 0.67 * Math.pow(light, 12)
      const v = 0.14 + 0.9 * light
      colors.push(c.r * v + shine, c.g * v + 0.78 * shine, c.b * v + 0.38 * shine)
    }
  }

  function grip(s) {
    const p = rail(18, s)
    const at = (h) => p.clone().addScaledVector(up, h)
    // Oxblood leather, with a raised seam catching light on the right.
    timber(at(5), at(48), 2.74, 3.66, 0x4b251b)
    const edge = (x, y) => at(y).add(new T.Vector3(x, 0, 1.9))
    for (let i = 0; i < 9; i++) {
      const h = 5 + i * 4.75
      panel(edge(-1.37, h), edge(1.37, h + 0.7), edge(1.37, h + 1.16), edge(-1.37, h + 0.46), 0x29140d)
      panel(edge(0.37, h + 0.95), edge(0.83, h + 1.1), edge(0.78, h + 4.76), edge(0.45, h + 4.68), 0x835038)
    }
    for (const h of [0, 4.3, 47.55, 51.5, 54.4]) {
      timber(at(h), at(h + 1.4), 3.12, 4.04, 0xb58446)
    }
    brass(at(56.35), 2.03)
  }

  function tread(i) {
    const a = rail(i, -1),
      b = rail(i, 1)
    const offset = forward(i, -1)
    const at = (u, h, z) => a.clone().lerp(b, u).addScaledVector(up, h).addScaledVector(offset, z)
    const top = (u, v, z, w, color, h = 0.02) =>
      panel(at(u, h, z), at(v, h, z), at(v, h, z + w), at(u, h, z + w), color)
    const front = (u, v, h, w, color, z = 2.76) =>
      panel(at(u, h, z), at(v, h, z), at(v, h - w, z), at(u, h - w, z), color)
    top(0, 1, -2.7, 5.4, 0x67412a, 0)
    front(0, 1, 0, 2, 0x482916, 2.7)
    front(0, 1, -1.74, 0.36, 0x28150c)
    front(0.04, 0.96, -0.15, 0.38, 0x896342)
    top(0.06, 0.94, 1.72, 0.95, 0x865736)
    top(0.25, 0.73, 1.78, 0.54, 0xab7e50, 0.06)
    // The right ends of the worn nosings face the amber window.
    top(0.04, 0.36 + (18 - i) * 0.07, 2.11, 0.51, 0xd59e5e, 0.08)
    for (let k = 0; k < 5; k++) {
      const u = 0.096 + ((i * 11 + k * 7) % 13) * 0.034
      top(u, u + 0.23 + k * 0.036, -2.26 + k * 0.78, 0.23, k % 2 ? 0x805337 : 0x442817)
      front(u, u + 0.21, -0.65 - k * 0.21, 0.12, k % 2 ? 0x6a4426 : 0x351809)
    }
    for (const u of [0.06, 0.94]) {
      const foot = at(u, -5.1, 1.45),
        brace = at(u < 0.5 ? 0.22 : 0.78, -1.98, 1.45)
      timber(foot, brace, 1, 1.36, 0x794821)
      front(u - 0.022, u + 0.022, 0, 2, 0x352115, 2.81)
      brass(at(u, -1, 2.94), 0.84)
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 14; i < 18; i++) {
      const a = rail(i, s),
        b = rail(i + 1, s)
      timber(a, b, 2.25, 3.25, 0x422717)
      const edge = new T.Vector3(0.63, 0, 1.64)
      timber(a.clone().add(edge), b.clone().add(edge), 0.38, 0.22, 0xb4824c)
      timber(b.clone().addScaledVector(up, -2.86), b.clone().addScaledVector(up, 0.36), 2.84, 3.82, 0x794519)
    }
    timber(rail(18, s), rail(22, s), 2.25, 3.25, 0x422717)
    grip(s)
  }
  for (let i = 15; i <= 18; i++) tread(i)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const extension = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true }))
  extension.name = 'Gallery ladder • upper treads and grips'
  scene.add(extension)
}

// A contact belongs to the ladder, independent of time, stride blend
// and direction of travel. Reversing midway retraces the same arc.
function stroke(t, odd) {
  const from = 2 * Math.floor((t + (odd ? 1 : 0)) / 2) - (odd ? 1 : 0)
  const u = smoothstep(t - from, 1.04, 1.96)
  return { from, to: from + 2, u, lift: Math.sin(Math.PI * u) }
}

const exit = new T.Vector3(...world(ladderTop))
function sole(i, s, scale) {
  const n = clamp(i, 0, 21)
  const pos = along(Math.min(n, 18))
  if (n > 18) pos.lerp(exit, (n - 18) / 3)
  else pos.add(forward(n, -7 * scale))
  return pos.add(lateral(n, s * 5.4 * scale))
}

// One beat to mount, eighteen climbs, three steps through the
// threshold and a final transfer to the walking gait.
export const ladderBeat = (h) => (h / galleryHeight) * 23 - 1
export const ladderBlend = (t) => smoothstep(t, -1, 0) * (1 - smoothstep(t, 21, 22))
export function climbingPose(p, actor, body, head, scale, grade, time) {
  const t = ladderBeat(p.h)
  const weight = ladderBlend(t)
  const finish = smoothstep(t, 17.7, 20.5)
  const beat = Math.PI * t
  const shift = Math.sin(beat)
  const breath = 0.28 * Math.sin(time * 2.34)
  const step = clamp(t - 0.48 - 0.08 * Math.sin(2 * beat), 0, 18)
  // Draw closer before reaching across the flare at the gallery.
  const tuck = 2.6 * smoothstep(t, 10, 12) * (1 - smoothstep(t, 13, 15))
  const center = along(step).add(forward(step, (tuck - 20) * scale))
  center.lerp(exit, clamp((t - 18.45) / 3, 0, 1))
  const height = lerp(42.4, 52.5, finish) + 1.08 * shift * shift
  const sway = 1.68 * shift
  const lean = lerp(0.37, 0.06, smoothstep(t, 13, 19))
  const yaw = heading(step)
  actor.rotation.y += weight * Math.atan2(Math.sin(yaw - actor.rotation.y), Math.cos(yaw - actor.rotation.y))
  actor.position
    .copy(center)
    .sub(new T.Vector3(...world(p)))
    .multiplyScalar(weight / scale)
  const local = (pos) => pos.sub(center).applyAxisAngle(up, -yaw).divideScalar(scale)
  const torso = new T.Vector3(sway, height + breath, 0)
  const tilt = new T.Quaternion().setFromEuler(
    new T.Euler(lean + 0.025 * Math.cos(beat * 2), -0.09 * Math.cos(beat), -0.046 * shift, 'YXZ'),
  )
  body.position.lerp(torso, weight)
  body.quaternion.slerp(tilt, weight)
  head.quaternion.slerp(
    new T.Quaternion().setFromEuler(new T.Euler(-lean - 0.21 - 0.37 * grade, 0.105 * shift, 0.032 * shift)),
    weight,
  )

  return (leg) => {
    const { hip, knee, foot, s, arm, forearm, hand } = leg
    const stride = stroke(t, s < 0)
    const ankle = local(sole(stride.from, s, scale).lerp(sole(stride.to, s, scale), stride.u))
    const toe = 0.22 * stride.lift * (1 - finish)
    const footYaw = lerp(heading(stride.from), heading(stride.to), stride.u) - yaw
    ankle.y += 6 + (2.6 + finish * 2) * stride.lift
    ankle.z -= 8.2 * stride.lift * (1 - finish)
    const socket = new T.Vector3(s * 5.74 + sway, height + 0.47 * s * shift, 0)
    const delta = ankle.sub(socket)
    const angle = Math.acos(clamp((delta.lengthSq() - 26 * 26 - 24 * 24) / (2 * 26 * 24), -1, 1))
    const pitch =
      -Math.atan2(delta.z, Math.hypot(delta.x, delta.y)) -
      Math.atan2(24 * Math.sin(angle), 26 + 24 * Math.cos(angle))
    const thigh = new T.Quaternion().setFromEuler(new T.Euler(pitch, 0, Math.atan2(delta.x, -delta.y), 'ZXY'))
    const shin = new T.Quaternion().setFromAxisAngle(axis, angle)
    hip.position.lerp(socket, weight)
    hip.quaternion.slerp(thigh, weight)
    knee.quaternion.slerp(shin, weight)
    foot.quaternion.slerp(
      thigh
        .multiply(shin)
        .invert()
        .multiply(new T.Quaternion().setFromAxisAngle(up, footYaw))
        .multiply(new T.Quaternion().setFromAxisAngle(axis, toe)),
      weight,
    )
    leg.side = lerp(leg.side, delta.x, weight)

    // The opposite hand leads the lifting boot. Pull the palm off the
    // stile, slide up two spacings, then close around the same post.
    const reach = stroke(t + 0.24, s > 0)
    const a = Math.min(22, reach.from + 5),
      b = Math.min(22, reach.to + 5)
    const grip = local(rail(a, s).lerp(rail(b, s), reach.u))
    const lift = a === b ? 0 : reach.lift
    const wristYaw = lerp(heading(a), heading(b), reach.u) - yaw
    const release = 1 - smoothstep(t, 18.35 + s * 0.25, 20.05 + s * 0.25)
    const hold = weight * release
    const bend = new T.Quaternion()
      .setFromAxisAngle(up, wristYaw)
      .multiply(new T.Quaternion().setFromAxisAngle(axis, -1.86 - 0.2 * lift))
    grip.z -= 4.4 * lift
    grip.x += s * (2.4 * lift + 10 * (1 - release))
    grip.add(new T.Vector3(s * 1.9, 0, -1.25).applyAxisAngle(up, wristYaw))
    grip.sub(new T.Vector3(0, -5, 0).applyQuaternion(bend))
    const shoulder = new T.Vector3(s * (14.28 + 3.3 * (1 - release)), 29.57 + 1.1 * lift, 0.3)
    grip.sub(torso).applyQuaternion(tilt.clone().invert()).sub(shoulder)
    // The shoulder follows the reach before the elbow locks.
    const reachOut = clamp(grip.length() - 34, 0, 4.5)
    shoulder.addScaledVector(grip, reachOut / grip.length())
    const length = clamp(grip.length() - reachOut, 1.01, 36.96)
    const line = grip.normalize()
    const alongArm = (length * length + 19 * 19 - 18 * 18) / (2 * length)
    const elbow = new T.Vector3(s * 0.73, -1, -0.37)
    elbow
      .addScaledVector(line, -elbow.dot(line))
      .setLength(Math.sqrt(19 * 19 - alongArm * alongArm))
      .addScaledVector(line, alongArm)
    const lower = line.multiplyScalar(length).sub(elbow).normalize()
    const upper = new T.Quaternion().setFromUnitVectors(down, elbow.normalize())
    const cuff = new T.Quaternion().setFromUnitVectors(down, lower)
    arm.position.lerp(shoulder, hold)
    // Bring each elbow around its post before dropping the arm.
    arm.rotation.z += s * 0.45 * smoothstep(t, 18.4, 19.3) * (1 - smoothstep(t, 19.65, 20.5))
    arm.quaternion.slerp(upper, hold)
    forearm.quaternion.slerp(upper.invert().multiply(cuff), hold)
    hand.quaternion.slerp(tilt.clone().multiply(cuff).invert().multiply(bend), hold)
  }
}
