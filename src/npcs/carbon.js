import { Euler, Quaternion, Vector3 } from 'three'
import { box, ease, gold, ink, lerp, PI, sides, sin, windowed } from './workshop.js'

// A shallow expanding compartment on the inside face of the sample case.
// The handle stays fixed to the spine while the hinged panel swings clear.
function portfolio(bag, part) {
  const flap = part(bag, 'Dispatch pocket', 5.6, -22, 0)
  box(flap, 0x492320, 0, 7.26, 0, 0.66, 14.65, 24.7)
  box(flap, 0x75381f, 0.36, 6.9, 0, 0.3, 12.88, 23.4)
  for (const side of sides) {
    box(flap, 0xbb7740, 0.56, 7, 11.27 * side, 0.12, 12, 0.2)
    box(flap, gold, 0.48, 0.25, side * 8.5, 0.95, 1.1, 2.6)
  }
  box(flap, 0x2f1510, 0.41, 13, 0, 0.48, 2.7, 23.9)
  box(flap, gold, 0.68, 12.9, 0, 0.39, 2.54, 3.2)
  box(flap, ink, 0.91, 12.86, 0, 0.2, 0.96, 1.62)
  const clasp = part(bag, 'Dispatch clasp', 6.4, -5.6, 0)
  box(clasp, 0x492118, 0, -1.46, 0, 0.74, 3.8, 2.2)
  box(clasp, gold, 0.17, -3.46, 0, 0.69, 1.2, 1.5)
  const folds = part(bag, 'Case gussets', 5.6, -22, 0)
  for (const s of sides) {
    const a = folds.vertex(0x211518, 0, 0, s * 12)
    folds.vertex(0x592f23, 0, 14.5, s * 12)
    folds.vertex(0x2c1918, 7.1, 13, s * 11.36)
    folds.vertex(0x93522e, 14.5, 14.5, s * 12)
    folds.triangles.push(a, a + 1, a + 2, a, a + 2, a + 3)
  }
  return (unlock, open) => {
    clasp.rotation.z = 2.27 * unlock
    const angle = 0.77 * open
    flap.rotation.z = -angle
    folds.visible = open > 0
    folds.scale.set(Math.max(0.001, sin(angle)), Math.cos(angle), 1)
  }
}

// Two creased panels, the carbon showing faintly through the reverse.
function carbonCopy(sheet) {
  sheet.fabric = [0.95, 0, 0.3]
  for (const s of sides) {
    const x = 5.35 * s
    box(sheet, s < 0 ? 0xc9ccd0 : 0xb6c3ca, x, 0, 0, 10.7, 15.1, 0.15)
    for (const face of sides) {
      const dye = face === 1 ? 0x69717c : 0x494452
      for (let i = 0; i < 7; i++) {
        const width = i === 6 || (s === 1 && i === 2) ? 5.1 : 8.8
        box(sheet, dye, x + (width - 8.8) / 2, 2.8 - i * 1.16, face * 0.087, width, 0.27, 0.04)
      }
      box(sheet, 0x3d3a47, x - 0.84, 5.08, face * 0.087, 7, 0.75, 0.04)
    }
  }
  box(sheet, 0xe5e3d7, 0, 0, 0, 0.24, 15.12, 0.27)
  box(sheet, 0x923f2c, 6.2, -5.74, 0, 5.4, 1.42, 0.27)
  // Keep both faces and their print on the same shallow fold.
  for (let i = 0; i < sheet.vertices.length; i += 3) {
    const x = sheet.vertices[i]
    sheet.vertices[i + 2] += 0.082 * (Math.abs(x) - 9.2)
  }
}

export function dispatchPocket(root, bag, ticket, part) {
  const openCase = portfolio(bag, part)
  const sheet = part(root, 'Settlement carbon')
  carbonCopy(sheet)
  const turn = new Quaternion()
  const tilt = new Euler()
  const palm = new Vector3()
  const wrist = new Quaternion()
  const catchPoint = new Vector3()
  const corner = new Vector3()
  const pinch = new Quaternion().setFromEuler(new Euler(1.31, 0, -1.18))
  // Support the ticket from its long edge. The same grip guides
  // the corner into the coat before the hand reaches for the case.
  const hold = new Quaternion().setFromEuler(new Euler(0, 0, -1.56))
  function holdTicket() {
    palm.set(5.59, -1.96, -5.38).applyQuaternion(ticket.quaternion).add(ticket.position)
    wrist.copy(ticket.quaternion).multiply(hold)
  }
  let phase = 0
  let held = 0
  let returning = false
  let requested = false
  let quiet = false
  let elapsed = 0
  function cue(active, dt, reduced) {
    requested = active
    quiet = reduced
    elapsed = dt
    if (!requested) {
      held = 0
      returning = false
    }
  }
  function move(t, away, bob, body, head, r) {
    // The pages share a single gesture. Give him time to read, then put
    // the paper back even if the player stays on this answer for a lap.
    if (phase === 3 && requested) held += elapsed
    const punching = away >= 0 && away < 4.1
    if (requested && phase && (held >= 7 || (away >= -2.1 && away < 4.1))) returning = true
    if (quiet || punching) phase = 0
    else if (!requested || returning) phase = Math.max(0, phase - elapsed * 1.45)
    else if (phase || away < -4.1 || away >= 4.1) phase = Math.min(3, phase + elapsed)
    const still = quiet && requested
    const lift = still ? 1 : windowed(phase, 0.15, 1.01, 2.16, 2.94)
    const touch = ease(phase, 0.5, 1.02)
    const open = still ? 0.82 : windowed(phase, 1.02, 1.41, 2.06, 2.45)
    openCase(still ? 1 : windowed(phase, 0.89, 1.09, 2.4, 2.63), open)
    sheet.visible = still || phase > 1.19
    ticket.visible = phase < 0.66
    if (!phase && !still) {
      holdTicket()
      return 0
    }

    // Keep the case down while he reads, even on the longer inspection
    // stops. In the still pose the paper rests in the open pocket.
    bag.position.lerp(palm.set(-21, 46.6 + bob, 2), touch)
    bag.position.lerp(still ? palm.set(-20, 59, 16) : palm.set(-9.6, 65.7 + bob, 18.7), lift)
    bag.rotation.set(
      lerp(bag.rotation.x, -0.07, lift),
      lerp(bag.rotation.y * (1 - touch), still ? -0.18 : -1.51, lift),
      lerp(bag.rotation.z, 0.04, lift),
    )
    const read = ease(phase, 2, 2.84)
    const angle = 0.385 * open
    sheet.quaternion.copy(bag.quaternion).multiply(turn.setFromEuler(tilt.set(0, PI / 2, -angle, 'ZYX')))
    if (sheet.visible) {
      // Slide along the bisector of the pocket until the bottom edge clears.
      const rise = still ? 12.6 : 18.9 * ease(phase, 1.43, 2.11)
      sheet.position.set(6.34 + (8.1 + rise) * sin(angle), -22 + (8.1 + rise) * Math.cos(angle), 0)
      sheet.position.applyQuaternion(bag.quaternion).add(bag.position)
      const take = ease(phase, 1.99, 2.78)
      sheet.position.lerp(palm.set(13.8 + 0.61 * sin(1.56 * t), 74.1 + 0.64 * bob, 20.2), take)
      turn.setFromEuler(tilt.set(0.33 + 0.06 * sin(t * 2.2), -0.64, -0.14 + 0.04 * sin(t * 3.5), 'YXZ'))
      sheet.quaternion.slerp(turn, take)
    }
    if (still) {
      holdTicket()
      return 0
    }

    // Slip the ticket inside the coat, flick the catch, pinch the top edge.
    const tuck = ease(phase, 0.07, 0.62)
    ticket.position.lerp(palm.set(7.6, 62.7, 6.4), tuck)
    ticket.rotation.set(lerp(ticket.rotation.x, 1.47, tuck), ticket.rotation.y * (1 - tuck), ticket.rotation.z * (1 - tuck))
    holdTicket()
    catchPoint.set(8.9, -7.3, -0.6).applyQuaternion(bag.quaternion).add(bag.position)
    if (sheet.visible) {
      corner.set(9.2, 4.91, 0.85).applyQuaternion(sheet.quaternion).add(sheet.position)
      catchPoint.lerp(corner, ease(phase, 1.19, 1.43))
    }
    palm.lerp(catchPoint, touch)
    wrist.slerp(turn.copy(sheet.quaternion).multiply(pinch), ease(phase, 0.69, 1.41))
    body.rotation.y = lerp(body.rotation.y, -0.29, lift)
    const focus = Math.max(lift, touch)
    r.focus *= 1 - focus
    head.rotation.x = lerp(head.rotation.x, 0.74 - 0.38 * read, focus)
    head.rotation.y = lerp(head.rotation.y, -0.31 + (0.83 + 0.055 * sin(t * 3.1)) * read, focus)
    head.rotation.z -= read * 0.083
    return focus
  }
  return { cue, move, palm, wrist }
}
