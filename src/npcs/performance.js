import { Float32BufferAttribute, MathUtils } from 'three'

const { smoothstep: smooth, clamp } = MathUtils
const unit = (x) => clamp(x, 0, 1)

// Each finger has its own rest lengths. Carry the nail, creases and normals
// around both joints from the bind pose, even when sampling time out of order.
export function handMotion(hand, side) {
  const { position: p, normal: n } = hand.geometry.attributes
  const rest = p.array.slice(),
    normals = n.array.slice()
  const starts = hand.userData.digits
  const joints = [2.48, 3.09, 3.48, 3.19].map((length) => -2.08 - 0.56 * length)
  const weights = new Float32Array(p.count)
  for (let i = starts[0]; i < p.count; i++)
    weights[i] = i < starts[4] ? smooth(-p.getY(i), 0.94, 2.22) : smooth(-p.getY(i), -0.8, 2.18)
  return (
    phase,
    {
      curl = 0.23, spread = 0, point = 0, pinch = 0, roll = 0, bend = 0,
      notes, spacing, targets, targetWeight = 1, flatGrip = 0,
    } = {},
  ) => {
    hand.rotateY(side * roll)
    hand.rotateX(bend)
    for (let digit = 0; digit < 4; digit++) {
      const index = digit === 3
      // The little and ring fingers lead a resting curl. Firm grips
      // damp the secondary motion while an open hand relaxes in sequence.
      const ease = 0.066 * Math.sin(phase - 0.41 * digit) + 0.024 * Math.sin(phase * 0.61 + digit)

      const grip = unit(curl + (2 - digit) * 0.045 + ease * (1 - curl) + (notes?.[digit] ?? 0))
      let close = unit(grip + (index ? -grip * point + 0.28 * pinch : 0.41 * point))
      // The little finger falls behind the short edge and can still flex.
      if (flatGrip && digit > 0) close += flatGrip * (0.24 - close)
      const a = -side * 0.82 * close,
        b = -side * (1.08 + 0.055 * (3 - digit)) * close * (0.86 + 0.14 * close)
      const c = Math.cos(a),
        s = Math.sin(a),
        d = Math.cos(b),
        f = Math.sin(b)
      const joint = joints[digit],
        pivot = -side * (0.115 + 0.04 * (3 - digit)) * 0.59
      const fan = (digit - 1.5) * (spacing ?? 0.56 * spread + 0.09 * (1 - close)) - (index ? 0.24 * pinch : 0)
      for (let i = starts[digit]; i < starts[digit + 1]; i++) {
        const k = i * 3,
          w = weights[i]
        let x = rest[k],
          y = rest[k + 1],
          nx = normals[k],
          ny = normals[k + 1]
        const dist = y - joint
        if (dist < 0.4) {
          const flex = smooth(0.4 - dist, 0, 0.8)
          const offset = x - pivot
          x += flex * ((d - 1) * offset - f * dist)
          y += flex * (f * offset + (d - 1) * dist)
          const u = nx
          nx += flex * ((d - 1) * nx - f * ny)
          ny += flex * (f * u + (d - 1) * ny)
        }
        const z = rest[k + 2] + fan * unit((-rest[k + 1] - 1.94) / 3)
        p.setXYZ(i, x + w * ((c - 1) * x - s * (y + 1.96)), y + w * (s * x + (c - 1) * (y + 1.96)), z)
        n.setXYZ(i, c * nx - s * ny, s * nx + c * ny, normals[k + 2])
      }
      // Keep the contact pad on a moving surface. Spread the small
      // correction along the finger so the knuckle stays planted. A key
      // stroke can release gradually before the next note.
      const target = targets?.[digit]
      if (target) {
        const tip = hand.userData.tips[digit]
        let x = 0,
          y = 0,
          z = 0
        for (let i = tip; i < tip + 9; i++) {
          x += p.getX(i) / 9
          y += p.getY(i) / 9
          z += p.getZ(i) / 9
        }
        for (let i = starts[digit]; i < starts[digit + 1]; i++) {
          const w = targetWeight * smooth(-rest[3 * i + 1], 1.96, -rest[3 * tip + 1] - 0.32)
          p.setXYZ(
            i,
            p.getX(i) + w * (target.x - x),
            p.getY(i) + w * (target.y - y),
            p.getZ(i) + w * (target.z - z),
          )
        }
      }
    }
    const opposition = unit(0.75 * curl + 0.4 * point + 0.52 * pinch)
    // Rotate the thumb around its saddle joint before bending the tip
    // toward the index pad. Transform the nail and normals with it.
    const angle = 0.63 * opposition - 0.49 * spread
    const c = Math.cos(angle),
      s = side * Math.sin(angle)
    const flex = 0.54 * pinch + 0.23 * opposition
    const cf = Math.cos(flex),
      sf = side * Math.sin(flex)
    for (let i = starts[4]; i < p.count; i++) {
      const k = i * 3,
        w = weights[i]
      const x = rest[k] + side * 1.12,
        z = rest[k + 2] - 1.87
      const tip = smooth(-rest[k + 1], 0.36, 1.84)
      const u = rest[k + 1] + 0.62
      const dx = rest[k] + side * 1.99
      const turn = x + tip * ((cf - 1) * dx - sf * u)
      p.setXYZ(
        i,
        rest[k] + w * (c * turn - s * z - x + 0.18 * side * pinch),
        rest[k + 1] + tip * (sf * dx + (cf - 1) * u) - w * (1.16 * pinch + 0.28 * spread),
        rest[k + 2] + w * (s * turn + (c - 1) * z + 0.76 * spread - 0.68 * opposition + 0.49 * pinch),
      )
      // Arch the thumb over a thin edge while the fingers stay below it.
      if (flatGrip) {
        const arch = smooth(-rest[k + 1], -1.45, 0.61)
        p.setX(i, p.getX(i) - side * flatGrip * arch * (1.56 - 0.87 * tip))
        p.setY(i, p.getY(i) - 0.84 * flatGrip * tip)
      }
      const nx = normals[k],
        ny = normals[k + 1],
        nz = normals[k + 2]
      const tx = nx + tip * ((cf - 1) * nx - sf * ny)
      n.setXYZ(
        i,
        nx + w * (c * tx - s * nz - nx),
        ny + tip * (sf * nx + (cf - 1) * ny),
        nz + w * (s * tx + (c - 1) * nz),
      )
    }
    p.needsUpdate = n.needsUpdate = true
  }
}

// The face, loose hair and jewellery share one draw call. Keep the
// expression shapes out of the accessories and the hair roots fixed.
export function expressionMotion(head, phase) {
  const { faceCount, mouthWidth, lips: lipRange } = head.userData
  const geo = head.geometry,
    p = geo.attributes.position
  const shapes = ['smile', 'raise', 'knit', 'asymmetry', 'jaw', 'puff', 'sway', 'trail'].map((name) => {
    const shape = new Float32BufferAttribute(new Float32Array(p.count * 3), 3)
    shape.name = name
    return shape
  })
  const [smile, raise, knit, asym, jaw, puff] = shapes
  for (let i = 0; i < faceCount; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      a = Math.abs(x),
      s = Math.sign(x)
    const front = smooth(z, 2.3, 5.4)
    if (!front || y > 10.7) continue
    const brow = front * smooth(y, 6.98, 7.59) * (1 - smooth(y, 8.69, 10.7)) * (1 - smooth(a, 4.9, 6.21))
    const inner = 1 - smooth(a, 1.5, 4.72)
    const cheek = front * Math.exp(-(((a - 3.86) / 1.95) ** 2 + ((y - 3.76) / 1.42) ** 2))
    const lips = front * (1 - smooth(a, mouthWidth, 3.8)) * (1 - smooth(Math.abs(y - 1.53), 0.52, 1.67))
    const corner = lips * smooth(a, 0.1, mouthWidth)
    const chin = front * (1 - smooth(y, 0.73, 2.48))
    smile.setXYZ(
      i,
      s * (0.37 * corner + 0.15 * cheek),
      0.64 * corner + 0.32 * cheek - 0.018 * lips,
      0.12 * cheek - 0.067 * corner,
    )
    raise.setXYZ(i, 0, brow * (0.63 + 0.2 * inner), -0.045 * brow)
    knit.setXYZ(
      i,
      -s * (0.28 * brow * inner + 0.16 * corner),
      -0.51 * brow * inner - 0.27 * corner,
      0.12 * lips,
    )
    asym.setXYZ(i, 0.1 * lips, s * (0.43 * brow + 0.24 * corner), 0)
    let opening = 0
    if (i >= lipRange.upper && i < lipRange.end) {
      const lower = i >= lipRange.lower && i < lipRange.inside + 27
      opening = (lower ? -0.63 : 0.19) * unit(1 - (x / mouthWidth) ** 2)
    }
    jaw.setXYZ(i, 0.089 * chin, -0.77 * chin + opening, -0.14 * chin + 0.12 * Math.abs(opening))
    puff.setXYZ(i, s * (0.59 * cheek - 0.26 * corner), 0, 0.51 * cheek + 0.32 * lips)
  }
  const sway = shapes[6],
    trail = shapes[7]
  for (let i = faceCount; i < p.count; i++) {
    const y = p.getY(i),
      z = p.getZ(i)
    // Let the ribbons follow the plaits, including their highlights.
    const free = smooth(-z, 3.1, 6.8) * smooth(-y, -7, 12)
    sway.setX(i, 2.05 * free)
    trail.setZ(i, 1.21 * free)
  }
  // Gustav's loose crown follows a turn and lifts with the catch.
  if (head.userData.crown !== undefined) {
    for (let i = head.userData.crown; i < head.userData.fringe; i++) {
      const free = Math.max(smooth(Math.abs(p.getX(i)), 7, 11), smooth(p.getY(i), 16, 20))
      sway.setX(i, 0.86 * free)
      trail.setXYZ(i, 0, -1.14 * free, -0.49 * free)
    }
  }
  // The tips over Gustav's brow lift as his head dips on a catch.
  if (head.userData.fringe !== undefined) {
    for (let i = head.userData.fringe; i < p.count; i++) {
      const loose = 1 - smooth(p.getY(i), 7, 13)
      sway.setX(i, 0.73 * loose)
      trail.setXYZ(i, 0, -0.87 * loose, -0.37 * loose)
    }
  }
  // The silk holds fast while the hair underneath moves.
  if (head.userData.headband) {
    const [start, end] = head.userData.headband
    for (let i = start; i < end; i++) {
      sway.setX(i, 0)
      trail.setZ(i, 0)
    }
  }
  // The two silk ends lag a turn, pinned where they leave the knot.
  for (const [start, end] of head.userData.silkEnds ?? []) {
    for (let i = start; i < end; i++) {
      const free = smooth(-p.getZ(i) - 0.43 * p.getY(i), 6.45, 13.5)
      sway.setXYZ(i, 2.5 * free, -1.36 * free, 0)
      trail.setXYZ(i, 0, 2.86 * free, -1.36 * free)
    }
  }
  // Let loose curls lag a turn. The roots stay pinned six units above
  // the free tips, lower at the nape than at the temples.
  for (const [start, end, tipY = 4.5] of head.userData.tendrils ?? []) {
    for (let i = start; i < end; i++) {
      const free = 1 - smooth(p.getY(i), tipY, tipY + 6)
      sway.setX(i, 0.55 * free)
      trail.setZ(i, 0.54 * free)
    }
  }
  // A nod carries the knot with the chin, but the points have to
  // slide over the blouse. Counter the pitch only below the pin.
  const drape = head.userData.kerchief && new Float32BufferAttribute(new Float32Array(p.count * 3), 3)
  if (drape) {
    drape.name = 'drape'
    shapes.push(drape)
    for (const [start, end] of head.userData.kerchief) {
      for (let i = start; i < end; i++) {
        const length = -p.getY(i)
        const loose = smooth(length, 4.65, 7.82)
        const free = smooth(length, 5.9, 12.5)
        drape.setXYZ(i, 0, 5.4 * loose, (length + 3.7) * loose)
        sway.setX(i, 1.14 * free)
        trail.setXYZ(i, 0, 0.27 * free, 0.61 * free)
      }
    }
  }
  // Tom's waves curl back over the ears. Leave the roots and the wire
  // spring pinned, with less play on the side pressed to his watch.
  if (head.userData.templeWaves) {
    const [start, end] = head.userData.templeWaves
    for (let i = start; i < end; i++) {
      const free = smooth(-p.getZ(i), 2.2, 5.45) * (p.getX(i) < 0 ? 0.28 : 1)
      sway.setX(i, 0.74 * free)
      trail.setXYZ(i, 0, -0.83 * free, 0.31 * free)
    }
  }
  for (const [start, end] of head.userData.drops ?? []) {
    for (let i = start; i < end; i++) {
      const arm = Math.max(0, 2.98 - p.getY(i))
      sway.setX(i, 0.18 * arm)
      trail.setZ(i, 0.22 * arm)
    }
  }
  if (head.userData.templeLock) {
    const [start, end] = head.userData.templeLock
    for (let i = start; i < end; i++) {
      const free = 1 - smooth(p.getY(i), 3.8, 8.6)
      sway.setX(i, 0.64 * free)
      trail.setXYZ(i, 0, -0.31 * free, 0.64 * free)
    }
  }
  geo.morphTargetsRelative = true
  geo.morphAttributes.position = shapes
  head.updateMorphTargets()
  const w = head.morphTargetInfluences
  let previous = -1,
    yaw = 0,
    pitch = 0,
    swing = 0,
    drag = 0,
    word = 9,
    greeted = false
  const syllable = (u, a, b, c, d) => smooth(u, a, b) * (1 - smooth(u, c, d))
  return (t, cue, attention, reduced) => {
    // Frame-rate independent lag, including turns across +/- pi.
    const dt = t - previous
    const body = head.parent,
      turn = head.rotation.y + body.rotation.y + body.parent.rotation.y
    const dip = head.rotation.x + body.rotation.x
    if (reduced || dt <= 0 || dt > 0.25 || previous < 0) {
      swing = drag = 0
    } else {
      const damping = Math.exp(-dt * (7.6 + 0.87 * Math.sin(phase)))
      const gain = (1 - damping) / dt
      swing = damping * swing + 0.19 * gain * Math.sin(turn - yaw)
      drag = damping * drag + 0.31 * gain * Math.sin(dip - pitch)
    }
    previous = t
    yaw = turn
    pitch = dip
    w[6] = reduced ? 0 : Math.tanh(swing - 2.9 * (head.rotation.z + body.rotation.z))
    w[7] = reduced ? 0 : Math.tanh(drag - 2 * dip)
    if (drape) w[8] = Math.max(0, head.rotation.x + 0.025)
    const { hello = 0, linger = 0, focus = 1, watch = 0, nod = 0 } = attention
    const notice = focus * (hello + 0.54 * linger)
    // The greeting is said aloud: two syllables as the hello begins.
    word = reduced || dt <= 0 || dt > 0.25 ? 9 : word + dt
    if (focus * hello < 0.05) greeted = false
    else if (!greeted && focus * hello > 0.2 && !reduced) {
      greeted = true
      word = 0
    }
    const said = focus * (0.62 * syllable(word, 0.03, 0.12, 0.19, 0.3) + 0.46 * syllable(word, 0.31, 0.4, 0.5, 0.72))
    const engaged = 1 - focus * watch
    const breath = Math.sin(1.61 * t + phase + 0.32 * Math.sin(t * 0.83))
    w[0] = clamp((cue.smile ?? 0) + 0.55 * notice + 0.054 * breath, -0.62, 1)
    w[1] = clamp(
      (cue.brow ?? 0) + focus * (0.56 * watch - 0.24 * hello) + 0.075 * Math.cos(t * 2.11 + phase),
      -0.6,
      1,
    )
    w[2] = unit((cue.effort ?? 0) * engaged)
    w[3] = clamp(
      (cue.tilt ?? 0) +
        Math.cos(phase * 3) * (0.58 * notice + 0.24 * w[0]) +
        0.1 * Math.sin(0.84 * t + phase),
      -1,
      1,
    )
    w[4] = unit((cue.jaw ?? 0) + 0.09 * (1 + breath) + 0.09 * nod * focus + said)
    w[5] = unit(cue.puff ?? 0)
    return clamp(1 + 0.16 * w[1] - 0.21 * w[2] - 0.13 * w[0], 0.55, 1.21)
  }
}
