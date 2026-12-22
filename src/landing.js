import { passages } from './hallway.js'
import { Group } from 'three'
import { point, world, clamp } from './navigation.js'
import { Tailored, costume } from './npcs/atelier.js'
import { box, hoop } from './npcs/workshop.js'

const brass = 0xc89350,
  rim = 0xfed78c,
  dark = 0x512e1d,
  ink = 0x132626

// The open door is at a different angle to the wall. Seat the knocker
// on its centre stile, with the enamel directly over the old number.
function knocker(scene) {
  const root = new Group()
  scene.add(root)
  root.name = 'Apartment 4B door plate'
  // Set the height above the projected sill so the back plate clears the wall mesh.
  root.position.set(...world(point(350.35, 316.4, 123)))
  root.rotation.y = 0.171
  const finish = costume({})
  const m = new Tailored(root, finish, 'Lettering')
  m.fabric = [0.34, 0.45, 0.46]
  box(m, dark, 0, 0, 0, 27.2, 13.5, 1.3)
  box(m, brass, 0, 0.21, 0.41, 26.8, 13.02, 1.24)
  box(m, ink, 0, 0.24, 1.16, 25, 11.36, 0.58)
  for (const side of [-1, 1]) {
    box(m, rim, 0, side * 5.81 + 0.22, 1.46, 25.6, 0.36, 0.46)
    box(m, brass, side * 13.65, 0, 0.32, 2.9, 7.2, 1.5)
    m.oval(rim, side * 13.43, 0.2, 1.23, 0.82, 0.84, 0.52)
    m.stroke(
      dark,
      [
        [side * 13.43 - 0.38, -0.1, 1.72],
        [side * 13.43 + 0.38, 0.5, 1.72],
      ],
      0.14,
    )
  }
  // Raised figures bent from round brass wire.
  const mark = (points) =>
    m.stroke(
      rim,
      points.map(([x, y]) => [x, y, 1.63]),
      0.63,
      undefined,
      1,
      8,
    )
  mark([
    [-3.1, -3.84],
    [-3.1, 4.54],
    [-3.9, 4.54],
    [-8.6, -1.18],
    [-8.6, -1.56],
    [-1.31, -1.56],
  ])
  mark([
    [1.38, 4.45],
    [1.38, -3.83],
  ])
  mark([
    [0.65, 4.45],
    [5.64, 4.45],
    [7.09, 3.68],
    [7.44, 2.51],
    [6.88, 1.1],
    [5.51, 0.51],
    [1.51, 0.51],
  ])
  mark([
    [5.22, 0.48],
    [7.14, 0.01],
    [7.98, -1.13],
    [7.61, -2.91],
    [6.06, -3.83],
    [0.72, -3.83],
  ])
  for (const side of [-1, 1]) {
    box(m, brass, side * 2.91, -7.21, 0.9, 1.88, 3.8, 1.89)
    m.oval(rim, side * 2.98, -8.7, 1.88, 1.33, 1.33, 1.46)
  }
  m.stroke(
    dark,
    [
      [-3.12, -8.73, 2.49],
      [3.12, -8.73, 2.49],
    ],
    0.93,
  )
  m.oval(dark, 0, -20.9, 0.43, 2.42, 2.42, 0.86)
  m.oval(brass, 0, -20.9, 1.22, 1.94, 1.94, 0.83)
  m.finish()
  const ring = new Tailored(root, finish, 'Brass knocker', 0, -8.73, 2.49)
  ring.fabric = [0.29, 0.58, 0.28]
  hoop(ring, brass, 0, -6.2, 0, 5.42, 0.97, 6.2)
  ring.oval(rim, 0, -12.25, 0, 2.41, 1.45, 1.18)
  ring.finish()
  return ring
}

export function landingFixtures(scene, { patch, rect }, lift) {
  const arrival = passages.hall.arrival
  const ring = knocker(scene)
  const shade = patch('doorPlateShade', rect(351, 326, 43, 39, -1.6), 0x160d0b, 0.84, 0, 0, 0)
  const gap = patch(
    'lampGap',
    [314.8, 424.85, 383.8, 418.61, 416.9, 456.61, 347.9, 462.85],
    0xffac52,
    0.93,
    0,
    0,
    0,
  )
  const door = patch(
    'brushedLift',
    [842.53, 73.87, 897.65, 102.29, 897.65, 228.47, 842.53, 203.06],
    0xb3dfff,
    0.88,
    1,
    0,
    0,
  )
  const lens = patch('liftJewel', rect(870.09, 81.62, 44, 40, 8.9), 0xff9f40, 1, 1, 0, 0)
  const button = patch('liftJewel', rect(903.25, 165.16, 21, 22, 3.2), 0xffbd65, 1, 1, 0, 1)
  let start,
    warmth = 0,
    last
  return (t, p, quiet) => {
    // Residual swing only on coming out of the apartment.
    if (start === undefined) start = Math.hypot(p.x - arrival.x, p.y - arrival.y) < 6 ? t : -Infinity
    if (quiet || t < last) start = -Infinity
    const age = t - start
    const kick = age < 2.4 ? Math.exp(-1.96 * age) * Math.abs(Math.cos(age * 6.9)) : 0
    ring.rotation.x = -0.068 - 1.39 * kick
    shade.material.uniforms.param.value = kick
    const depth = p.y - 425 + (p.x - 315) * 0.091
    const shadow = gap.material.uniforms
    shadow.param.value = (p.x - 315 - depth * 0.81) / 69
    shadow.speed.value = clamp((36 - depth) / 17, 0, 1)
    const distance = Math.hypot(p.x - lift.x, (p.y - lift.y) * 1.64)
    const target = clamp(1 - distance / 152, 0, 1)
    const dt = last === undefined ? 0 : Math.max(0, t - last)
    warmth = quiet || last === undefined ? target : warmth + (target - warmth) * (1 - Math.exp(-4.1 * dt))
    last = t
    door.material.uniforms.param.value = warmth
    lens.material.uniforms.param.value = warmth
    button.material.uniforms.param.value = warmth
  }
}
