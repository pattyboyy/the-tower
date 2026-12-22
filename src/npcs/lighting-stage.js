import { box, ease, blend, grip, windowed, sin, PI, lerp } from './workshop.js'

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
  const rim = 0x99886c,
    steel = 0x3d3738,
    field = 0x395149
  box(casework, field, 0, 12, 0, 49, 22, 29)
  box(casework, 0x465a4c, 0, 23, 0, 49, 4, 29)
  for (const h of [2, 20, 24.6]) box(casework, h === 20 ? steel : rim, 0, h, 0, 49.8, 1.14, 29.9)
  for (const s of [-1, 1]) {
    for (const z of [-14, 14]) {
      box(casework, steel, s * 23, 0.96, z, 4, 1.9, 3)
      box(casework, rim, s * 24, 12.9, z, 1.4, 22, 1.56)
      for (const h of [3.5, 23.6]) box(casework, 0xb59c76, s * 23.36, h, z * 0.98, 3.52, 3.2, 3.1)
    }
    box(casework, steel, s * 24.55, 12, 0, 0.77, 7, 13)
    box(casework, rim, s * 25.1, 13, 0, 0.76, 1.25, 10)
    box(casework, steel, s * 15, 19, 14.82, 4.4, 7, 0.92)
    box(casework, 0xc5995a, s * 15, 19, 15.46, 3.2, 3.8, 0.96)
  }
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
