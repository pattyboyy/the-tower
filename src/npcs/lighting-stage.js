import { box, ease, blend, grip, windowed, sin, cos, PI, lerp } from './workshop.js'

// Set the trunk behind the heels and below the pelvis. Her feet stay
// on the original mark throughout the transfer to the case.
export function roadCase(root, part, pad) {
  const shade = pad.clone()
  shade.material = pad.material.clone()
  shade.material.opacity = 0.89
  shade.scale.set(1.54, 1.12, 1)
  shade.position.set(-1, 1.31, -30.1)
  shade.rotation.z = 0
  root.add(shade)
  const casework = part(root, 'Lighting case', 0, 0, -31)
  const rim = 0xab9671, steel = 0x393035, brass = 0xd09b52, field = 0x395149
  const metal = [0.38, 0.42, 0.23]
  // The lid and end panels share a twelve-point outline. Step each corner
  // through 90 degrees so light rolls over the metal lips.
  function corner(i, w, h, r) {
    const quadrant = Math.floor(i / 3)
    const a = (quadrant + (i % 3) / 2) * PI / 2
    return [
      (quadrant === 1 || quadrant === 2 ? r - w : w - r) + r * cos(a),
      (quadrant >= 2 ? r - h : h - r) + r * sin(a),
    ]
  }

  // Set the end walls back to leave a well for each folded handle.
  box(casework, field, 0, 10.5, 0, 46.6, 19, 29)
  for (const s of [-1, 1]) box(casework, field, 0, 10.5, s * 14, 49, 19, 1)
  box(casework, 0x465a4c, 0, 22.5, 0, 49, 4, 29)
  casework.fabric = metal
  box(casework, rim, 0, 2, 0, 49.8, 1.14, 29.9)
  box(casework, steel, 0, 20, 0, 49.8, 1.28, 29.9)
  box(casework, rim, 0, 20.64, 0, 49.75, 0.44, 29.85)

  // Keep the load-bearing face level at the original seat height.
  const lid = [
    [23.94, 24.86, 14.91, 0x62513f],
    [24.86, 24.91, 14.96, rim],
    [25.16, 24.52, 14.57, 0xd5bb88],
    [25.16, 23.54, 13.6, rim],
    [25.06, 23.33, 13.39, 0x493c32],
    [25.17, 23.02, 13.08, 0x46605a],
  ]
  casework.grid(lid.length, 12, (row, i) => {
    const [y, w, d, c] = lid[row]
    const [x, z] = corner(i, w, d, 1.25)
    casework.fabric = row === lid.length - 1 ? null : metal
    return casework.vertex(c, x, y, -z)
  }, true, true)

  // Half width, half height, distance from centre and finish. The inner
  // bevel returns into the shadow of the dish, behind the brass pivots.
  const end = [
    [14.45, 9.5, 24.49, field],
    [9.54, 6.53, 24.49, field],
    [9.2, 6.2, 24.52, 0x1b2825],
    [8.95, 5.92, 24.81, rim],
    [8.34, 5.32, 24.85, 0xd0ad76],
    [7.96, 5, 24.78, steel],
    [7.17, 4.35, 23.48, 0x232024],
    [6.88, 4.06, 23.45, 0x473936],
  ]
  for (const s of [-1, 1]) {
    casework.grid(end.length, 12, (row, i) => {
      const [w, h, x, c] = end[row]
      const [z, y] = corner(i, w, h, row ? 1.58 : 0.82)
      casework.fabric = row < 2 ? null : metal
      return casework.vertex(c, s * x, 11 + y, -s * z, 1 + 0.024 * y)
    })
    box(casework, 0x34282a, s * 23.36, 11, 0, 0.12, 8.5, 14.12)
    for (const t of [-1, 1]) {
      const z = 5.48 * t
      box(casework, brass, s * 24, 13.4, z, 1.24, 2.54, 2.45)
      casework.oval(rim, s * 24.7, 13.4, z, 0.56, 0.83, 0.83, 0, 7)
      casework.stroke(rim, [[s * 24.66, 8.85, t * 3.83], [s * 24.66, 8.85, t * 4.48]], 0.8)
      casework.stroke(brass, [[s * 24.5, 13.5, z], [s * 24.8, 9.1, z], [s * 24.8, 8.83, z * 0.61]], 0.49)
    }
    casework.stroke(steel, [[s * 24.75, 8.84, -4.18], [s * 24.75, 8.84, 4.18]], 0.73)

    for (const z of [-14, 14]) {
      box(casework, steel, s * 23, 0.96, z, 4, 1.9, 3)
      box(casework, rim, s * 24, 12.9, z, 1.4, 22, 1.56)
      for (const h of [3.5, 23.5]) {
        const x = s * 23.18, depth = z * 0.95
        casework.grid(4, 12, (row, i) => {
          const size = row === 0 || row === 3 ? 1.54 : 1.94
          const [u, w] = corner(i, size, size, 0.86)
          const y = h + [-1.7, -1.34, 1.3, 1.7][row]
          return casework.vertex(0xc39e6b, x + u, y, depth - w, [0.57, 0.88, 1, 1.26][row])
        }, true, true)
        casework.oval(steel, s * 25.1, h, depth, 0.22, 0.48, 0.48, 0, 6)
      }
    }
    // Back hinge and the folded draw catch on the front rail.
    const x = s * 15
    casework.stroke(rim, [[x - 3.2, 20, -14.85], [x + 3.2, 20, -14.85]], 0.61)
    box(casework, steel, x, 19, 14.82, 4.7, 7.4, 0.92)
    box(casework, brass, x, 21.92, 15.45, 4.1, 1.42, 0.72)
    box(casework, brass, x, 17.42, 15.45, 3.2, 2.8, 0.86)
    box(casework, steel, x, 17.55, 15.9, 1.72, 0.49, 0.08)
    casework.stroke(rim, [[x - 1.48, 17.5, 15.55], [x - 1.5, 21.3, 15.55],
      [x + 1.5, 21.3, 15.55], [x + 1.48, 17.5, 15.55]], 0.35)
  }
  casework.fabric = null
}

export function settleSitter(age, body, head, r) {
  const lower = ease(age, 0.46, 2.17)
  const release = ease(age, 0.11, 1.23)
  const sit = ease(age, 1.62, 2.98)
  const lean = windowed(age, 1.12, 2.28, 2.36, 3.08)
  const exhale = windowed(age, 2.35, 3.79, 4.68, 5.92)
  const rub = ease(age, 5.1, 6.55)
  const bounce = windowed(age, 2.62, 2.94, 3.02, 3.47)
  r.focus = lerp(r.focus, 0.08 + 0.26 * rub, release)
  body.position.lerp({ x: 0, y: 51.9 - 20.5 * sit - 1.2 * bounce, z: -20.4 * sit }, release)
  body.rotation.set(
    lerp(body.rotation.x, 0.055 + 0.32 * lean + 0.09 * sit + 0.29 * exhale, release),
    lerp(body.rotation.y, -0.127 * rub, release),
    lerp(body.rotation.z, -0.041 * rub, release),
  )
  head.rotation.set(
    lerp(head.rotation.x, 0.13 + 0.16 * lower + 0.18 * exhale - 0.21 * rub, release),
    lerp(head.rotation.y, -0.16 * rub, release),
    lerp(head.rotation.z, 0.135 * rub, release),
  )
  head.userData.blink = lerp(
    head.userData.blink,
    exhale * 0.78 + 0.34 * windowed(age, 0.52, 0.89, 0.99, 1.22),
    release,
  )
  body.userData.caseSit = sit
  return { lower, release, sit, exhale, rub }
}

export function restHands(elapsed, motion, body, head, brim, palm, pose, r, t) {
  const { release, lower, sit, exhale, rub } = motion
  const veil = windowed(elapsed, 2.79, 3.69, 4.84, 5.91)
  const left = grip(body, ...grip(head, -5.34, 2.68, 8.56))
  const right = grip(body, ...grip(head, 5.54, 2.76, 8.42))
  const neck = grip(body, -7.3, 34.7 + 1.26 * sin(t * 3.67), 2.01)
  const fall = grip(body, -17, 2, 10)
  fall[2] += 13 * sin(PI * lower)
  const near = blend(blend(fall, [-9.4, 42.24, 2], sit), left, veil)
  const far = blend(blend(grip(body, 16, 4, 8), [8.2, 41.86, 1.3], sit), right, veil)
  const gather = windowed(elapsed, 1.57, 2.21, 2.25, 2.86)
  near[1] += 7.67 * gather
  far[1] += 6.48 * gather
  near[2] += 5.6 * gather + 11 * sin(PI * veil)
  far[2] += 4.8 * gather
  far[2] += 12 * sin(PI * veil)
  const hand = blend(near, neck, rub)
  hand[0] -= 9 * sin(PI * rub)
  pose(-1, [-7, 5.6, 8], blend(brim, hand, lower), [-1, -0.88, -0.43])
  pose(1, [7, 5.6, -4], blend(palm, far, release), [1, -0.87, -0.43])
  r.face.smile = lerp(r.face.smile, -0.29, ease(elapsed, 0.36, 1.62))
  r.face.brow = lerp(r.face.brow, 0.28 + 0.36 * exhale, release)
  r.face.jaw = lerp(r.face.jaw, 0.13 + 0.32 * exhale, release)
  r.face.x *= 1 - release
  r.face.tilt *= 1 - release
  r.hands[1].bend *= 1 - release
  r.hands[1].roll *= 1 - release
  r.hands[1].spread *= 1 - release
  r.hands[0].roll *= 1 - lower
  r.hands[0].pinch *= 1 - lower
  r.hands[0].curl = lerp(r.hands[0].curl, 0.28 - 0.18 * veil, release)
  r.hands[1].curl = lerp(r.hands[1].curl, 0.27 - 0.14 * veil, release)
}

// Keep the contact feet of the existing walk until both soles are planted.
// If the return turn has already started, finish the step onto the next mark.
export function finishTake(route) {
  let stopAt
  return (t, start) => {
    if (start == null) {
      stopAt = undefined
      return route.run(t)
    }
    if (stopAt === undefined) {
      if (start === -Infinity) stopAt = route.trip + 3.15
      else {
        const { local, extra } = route.visitAt(start)
        const turn = route.trip + route.wait
        const home = turn + 0.98 + route.trip
        const finalTurn = home + 2.5 + extra
        const mark =
          local < turn ? route.trip + 0.64 : local < finalTurn ? home + 0.64 : finalTurn + 0.98 + route.trip + 0.64
        stopAt = start + Math.max(0, mark - local)
      }
    }
    return route.run(start === -Infinity ? stopAt : Math.min(t, stopAt))
  }
}
