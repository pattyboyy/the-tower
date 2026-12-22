import { Euler, Quaternion, Vector3 } from 'three'
import { box, grip, sides, gold, ivory, ink, sin, PI, lerp, windowed, ease } from './workshop.js'

// Single channel on the lip of the desk, underneath the right hand.
export function studioChannel(root, part, hand, seatShadow) {
  const deck = part(root, 'Announcer channel', -0.84, 53.37, 53.08)
  const shade = seatShadow.clone()
  shade.name = 'Channel shadow'
  shade.position.set(0, -3.05, -0.14)
  shade.scale.set(0.41, 0.44, 1)
  deck.add(shade)
  const knob = part(deck, 'Ride', 0, 0, 0)
  const trimPot = part(deck, 'Trim', -4.58, 1.28, -1.4)
  box(deck, 0x41302c, 0, -1.38, 0, 12.8, 2.65, 15.71)
  box(deck, 0x34504e, 0, -0.16, 0, 11.8, 0.73, 15.58)
  for (const s of sides) {
    box(deck, 0xb66b3b, s * 6.21, -0.72, 0, 0.92, 2.76, 15.8)
    for (const edge of sides) deck.oval(0xc19865, s * 5.14, 0.25, edge * 7.53, 0.31, 0.11, 0.31)
  }
  box(deck, ink, 0, 0.24, 0, 1.1, 0.18, 13.81)
  for (let i = -6; i <= 6; i++) {
    box(deck, ivory, 2.03, 0.27, i, i % 3 === 0 ? 1.78 : 0.88, 0.11, 0.125)
    if (i % 2 === 0) box(deck, gold, -1.53, 0.27, i, 0.54, 0.11, 0.13)
  }
  const tally = part(deck, 'On air', -3.8, 0.56, 4.42)
  box(deck, ink, -3.8, 0.36, 4.42, 2.62, 0.31, 4.24)
  box(deck, 0x963126, -3.8, 0.52, 4.42, 2.13, 0.11, 3.74)
  box(tally, 0xff4516, 0, 0.12, 0, 2.14, 0.29, 3.77)
  box(tally, 0xffd288, 0, 0.29, 0, 1.29, 0.1, 2.73)
  trimPot.loft(
    ink,
    [
      [-0.96, 1.42, 1.42],
      [0.65, 1.34, 1.34],
      [0.97, 1.16, 1.16],
    ],
    18,
  )
  box(trimPot, ivory, 0, 1.04, 0.59, 0.28, 0.16, 1.12)
  box(knob, ink, 0, 0.75, 0, 1.04, 1.33, 0.9)
  box(knob, 0xbb3621, 0, 1.56, 0, 4.5, 1.24, 2.24)
  box(knob, ivory, 0, 2.21, 0, 4.21, 0.16, 0.25)

  box(deck, 0x1a1c22, 0, -2.75, 0, 12.24, 0.51, 15.67)
  for (const s of sides) {
    deck.stroke(
      gold,
      [
        [s * 6.25, 0.7, -7.74],
        [s * 6.25, 0.7, -0.67],
        [s * 6.25, 0.7, 7.74],
      ],
      0.092,
    )
    // Stereo plugs with brass collars and black strain reliefs.
    const x = s * 4.3
    deck.stroke(
      gold,
      [
        [x, -1, 7.66],
        [x, -1, 8.73],
      ],
      0.68,
    )
    deck.stroke(
      ink,
      [
        [x, -1, 8.66],
        [x, -1, 10.55],
        [x, -1.18, 11.4, 0.74],
      ],
      0.58,
    )
    deck.stroke(
      ink,
      [
        [x, -1.18, 11.29],
        [x, -1.63, 12.22],
        [x + 1, -2.69, 14.65],
        [x + 1.14, -2.87, 16.08],
        [x * 0.42, -2.87, 19.4],
        [x * 0.14, -2.76, 21.1],
      ],
      0.23,
    )
  }
  deck.stroke(
    ink,
    [
      [0, -2.83, 20.67],
      [0, -2.63, 22.41],
      [0.46, -2.2, 24.6],
    ],
    0.91,
  )
  deck.stroke(
    gold,
    [
      [0.46, -2.2, 24.53],
      [1.2, -1.9, 26.3],
    ],
    0.49,
  )
  const aim = new Quaternion(),
    axis = new Vector3(0, 1, 0)
  const wrist = new Quaternion().setFromEuler(new Euler(-1.26, -1.635, 0))
  const finger = new Vector3(),
    middle = new Vector3(),
    inv = new Quaternion()
  const pressure = [null, null, middle, finger]
  const pad = new Vector3(),
    offset = new Vector3()
  let last
  return (pose, t, ride, trim, there, since, free, air) => {
    tally.visible = air === 'live' || air === 'mark'
    tally.scale.z = air === 'live' ? 1 : 0.43
    // Hold the level while the fingers are on the other control. Rebuild
    // the value at departure so a seek produces exactly the same pose.
    const phase = t % 27
    const leave = t - phase + 19.33
    const held = 7.2 * windowed(leave % 6, 1, 2, 3.8, 5.14) + 0.82 * sin(leave * 3)
    const live = 7.2 * ride + 0.82 * free * sin(t * 3)
    const move = lerp(live, free * held, windowed(phase, 19.11, 19.33, 22.48, 22.84))
    // A call can interrupt her while the hand is away. Keep the cap
    // in place until her finger returns, then limit the catch-up speed.
    const goal = -3.6 + move + 7.4 * there * ease(since, 0.3, 1.1)
    const dt = t - last
    last = t
    const travel = trim > 0 ? 0 : dt * 21
    const z =
      dt > 0 && dt <= 0.5 ? Math.max(knob.position.z - travel, Math.min(knob.position.z + travel, goal)) : goal
    knob.position.z = z
    const turn = ease(trim, 0.96, 1) * windowed(phase, 20.13, 20.37, 21.24, 21.47) * sin(6 * t)
    trimPot.rotation.y = 0.76 * turn
    const lift = 2.53 * sin(PI * trim)
    pad.set(-4.58 * trim, 2.65 + lift, lerp(z, -1.4, trim)).add(deck.position)
    pose(1, [5, 5.6, 32, 0.08], [pad.x + 2.77, pad.y + 2.65, pad.z - 4.02], [0.6, -1, -0.5])
    hand.quaternion.copy(aim.setFromAxisAngle(axis, -0.22 + 0.19 * turn)).multiply(wrist)
    inv.copy(hand.quaternion).invert()
    finger.copy(pad).sub(hand.position).applyQuaternion(inv)
    middle
      .copy(pad)
      .add(offset.set(1.35, -0.07, 0.16).applyAxisAngle(axis, 0.36 * turn))
      .sub(hand.position)
      .applyQuaternion(inv)
    return { curl: 0.26 + 0.051 * trim, pinch: 0.26 * trim, targets: pressure }
  }
}

// Covers and vent holes follow the existing wire yokes. Retain the
// dimensions of the pad so her listening pose still meets the ear.
export function monitorDetails(head, limbs) {
  for (const { s, foot } of limbs) {
    head.oval(0x341d20, s * 10.85, 5, 0.14, 0.51, 3.26, 3.12)
    head.oval(0xe99135, s * 11.13, 5, 0.14, 0.31, 3.04, 2.93)
    head.oval(0x813624, s * 11.29, 5, 0.14, 0.24, 2.38, 2.37)
    head.oval(0x1d2633, s * 11.39, 5, 0.14, 0.21, 2.15, 2.15)
    for (let i = -2; i <= 2; i++) {
      const r = Math.sqrt(3.03 - 0.47 * i * i)
      head.stroke(
        0xae9984,
        [
          [s * 11.51, 5 + 0.67 * i, 0.14 - r],
          [s * 11.61, 5 + 0.67 * i, 0.14],
          [s * 11.51, 5 + 0.67 * i, 0.14 + r],
        ],
        0.13,
      )
    }
    for (const sign of sides) head.oval(gold, s * 10.79, 5.2, 0.2 + sign * 3.74, 0.47, 0.47, 0.47)
    for (const sign of sides)
      for (const shift of [-1.4, 1.4]) {
        foot.stroke(
          shift > 0 ? 0xc66026 : 0x304968,
          [
            [sign * 4.47, -3.87, 0.62 + shift],
            [sign * 4.52, -2.1, 2.11 + shift],
            [sign * 4.21, -0.64, 3.52 + shift],
            [sign * 3.46, 0.72, 4.6 + shift, 0.67],
          ],
          0.76,
          [0, 0, 1],
          0.37,
          7,
        )
      }
    foot.loft(0x34435b, [
      [-4.36, 4.85, 10.05, 3.74],
      [-3.99, 4.84, 10.04, 3.74],
    ])
    foot.stroke(
      0xb8512b,
      [
        [0, -3.86, -6.21],
        [0, -1.24, -5.86],
        [0, 1, -5.26],
      ],
      0.85,
    )
  }
}

// Both cups rotate around their shared centre. The band opens slightly
// to clear her hair, then closes on the jacket as the hand lets go.
export function monitorMotion(body, head, phones, hand) {
  const collar = new Vector3(0, 35.14, 6.19)
  const center = new Vector3()
  const lowered = new Quaternion().setFromEuler(new Euler(-PI / 2, 0.016, 0.075))
  const swivel = new Quaternion()
  const across = new Vector3(1, 0, 0)
  const pad = new Vector3()
  const lap = new Quaternion().setFromEuler(new Euler(-1.22, 1.56, 0))
  const lift = new Quaternion(-0.62, 0.44, 0.2, 0.61).normalize()
  const press = new Quaternion(0.09, 0.25, 0.88, 0.39).normalize()
  const wait = new Quaternion(-0.84, -0.01, 0.48, 0.25).normalize()
  const point = wait.clone().invert().multiply(new Quaternion(-0.68, -0.01, -0.53, 0.51).normalize())
  const turn = new Quaternion()
  const hold = new Quaternion()
  // Brass socket and strain relief. The lead leaves at the end of the boot.
  phones.stroke(gold, [[-9.66, 2.33, -1.1], [-9.71, 1.36, -1.49]], 0.61)
  phones.stroke(ink, [[-9.71, 1.36, -1.49], [-9.74, 0.41, -1.75], [-9.74, 0.06, -1.81, 0.68]], 0.48)
  return {
    place(down, tap, plug) {
      center.set(0, 5, 0).multiply(head.scale).applyQuaternion(head.quaternion).add(head.position)
      center.lerp(collar, down)
      const clearance = sin(PI * down)
      center.z -= 4.3 * clearance
      center.y += 2.25 * clearance
      phones.scale.copy(head.scale)
      phones.scale.x *= 1 + 0.11 * clearance
      phones.quaternion.copy(head.quaternion).slerp(lowered, down)
      phones.position.set(0, -5, 0).multiply(phones.scale).applyQuaternion(phones.quaternion).add(center)
      plug.set(-9.74, 0.06, -1.81).multiply(phones.scale).applyQuaternion(phones.quaternion).add(phones.position)
      // Roll the yoke inside her palm, keeping her wrist below the cup.
      swivel.setFromAxisAngle(across, (PI / 2) * down)
      pad.set(-15.18 + 0.48 * tap, -2.42 - 0.62 * tap, 0.75 + 1.5 * tap).applyQuaternion(swivel)
      return grip(body, ...grip(phones, pad.x, 5 + pad.y, pad.z))
    },
    wrist(reach, signal, aim) {
      // Turn through a thumb-up pose. Taking the shortest rotation from
      // lap to cup can reverse direction halfway through a head turn.
      hold.multiplyQuaternions(body.quaternion, phones.quaternion).multiply(swivel).multiply(press)
      hold.slerp(lift, 1 - reach)
      hand.quaternion.copy(lap).slerp(lift, reach).slerp(hold, reach).slerp(wait, signal)
      hand.quaternion.multiply(turn.identity().slerp(point, signal * aim))
    },
  }
}
