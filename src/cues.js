// Shared scenery time, in seconds. Cues stay in phase across door changes.
// Entries are [period, offset, source x, sound, optional pitch].
export const ident = [
  [0, 659.25],
  [0.31, 659.25],
  [0.66, 493.88],
]
export const lettersPerSecond = 0.67
// The pneumatic receivers share one fifteen-second cycle with the
// pre-charge lamps and release valves. The sound cues repeat every five.
export const mailTubes = [
  { x: 604, y: 282.6, w: 22, h: 39.2, lampY: 278, phase: 0, leather: 0x9b4931, opacity: 0.89 },
  { x: 629, y: 281.9, w: 13, h: 24.8, lampY: 280, phase: 5, leather: 0x914032, opacity: 0.79 },
  { x: 525, y: 216.8, w: 15, h: 39.6, lampY: 214, phase: 10, leather: 0x825035, opacity: 0.77 },
]
// Bathhouse traps in the painted room: x, outlet y, puddle y, seconds per drop.
export const drops = [
  [520.8, 245.3, 275.5, 3.7],
  [555.2, 257.6, 291, 5.1],
  [587.4, 269.6, 300, 2.6],
]
export const ringTimes = [1, 1.54, 9, 9.54]

// Seconds after the hall goes quiet, in the same order as the painted doors.
export const neighbors = {
  hall: [
    [151, 2.3],
    [459, 14.7],
    [630, 7.9],
  ],
  residential: [
    [104, 12.3],
    [339, 6.5],
    [455, 20.4],
    [575, 1.8],
  ],
  postal: [[650, 13]],
}
const behindDoors = (room) =>
  neighbors[room].flatMap(([x, start]) =>
    [0, 0.51, 1.04, 1.55].map((dt, i) => [27, start + dt, x + i * 9, 'neighbor', i % 2 ? 91 : 79]),
  )
const broadcast = ident.map(([at, pitch]) => [12, at, 486, 'ident', pitch])
// One phrase in triple time carries from the pipes to the rink below.
const waltz = (x) =>
  [293.66, 349.23, 440, 523.25, 493.88, 440, 392, 329.63, 349.23, 293.66].map((hz, i) => [
    18,
    [0, 0.75, 1.5, 2.25, 3.75, 4.5, 6, 6.75, 7.5, 9][i],
    x,
    'pipe',
    hz,
  ])
export const score = {
  hall: behindDoors('hall'),
  residential: behindDoors('residential'),
  apartment: [[22, 5.6, 197, 'thunder']],
  penthouse: [[22, 5.6, 297, 'thunder']],
  library: [[17, 0, 390, 'paper']],
  bowling: [
    [12, 0, 540, 'roller'],
    [12, 3, 259, 'impact'],
    [12, 3.14, 251, 'impact'],
  ],
  locker: [[3.6, 0, 770, 'drop', 444]],
  laundry: [[4.8, 0, 505, 'drop', 562]],
  collector: [[13, 0, 275, 'paper']],
  junction: [[3.3, 0, 513, 'drop', 374]],
  storage: [[4.1, 0, 444, 'drop', 296]],
  boiler: [[7, 1, 637, 'arc']],
  harvest: [[18, 3, 151, 'bell', 659.25]],
  pears: [[13, 8, 523, 'impact']],
  cider: [[1 / 1.2, 0, 318, 'drop', 415]],
  barrels: [
    [6, 1, 456, 'drop', 349],
    [13, 4, 247, 'drop', 523],
  ],
  skates: [[17, 5, 302, 'bell', 932]],
  blade: [
    [11, 3, 556, 'roller'],
    [11, 3.5, 555, 'release'],
  ],
  rink: waltz(669),
  organ: waltz(312),
  cocoa: [[19, 7, 501, 'release']],
  claims: [
    [1, 0, 365, 'tick'],
    [16, 6, 422, 'paper'],
  ],
  watch: [
    [1, 0, 348, 'tick'],
    [0.5, 0.23, 501, 'tick'],
  ],
  pendulum: [
    [2, 0, 451, 'tock', 126],
    [2, 1, 451, 'tock', 158],
  ],
  twelve: [
    [1, 0, 507, 'tock', 170],
    [60, 0, 507, 'bell', 293.66],
  ],
  clocking: [
    [1, 0, 244, 'tick'],
    [16, 1, 243, 'switch'],
    [16, 1.32, 225, 'paper'],
  ],
  colour: [
    [4.3, 1, 531, 'drop', 710],
    [13, 7, 514, 'drop', 569],
  ],
  backdrop: [
    [23, 5, 208, 'roller'],
    [23, 5.85, 207, 'roller'],
    [23, 6.53, 207, 'impact'],
  ],
  horizon: [
    [6, 0, 229, 'surf'],
    [10, 2.5, 459, 'switch'],
  ],
  lighting: [
    [16, 1, 255, 'arc'],
    [16, 1.49, 255, 'switch'],
    [16, 13.8, 375, 'switch'],
  ],
  rotunda: [
    [14, 2, 286, 'type'],
    [14, 2.65, 286, 'paper'],
  ],
  luggage: [[16, 5, 263, 'paper']],
  winding: [
    [3.2, 0, 382, 'roller'],
    [12.8, 4.3, 556, 'vent'],
  ],
  platform: [
    [18, 3, 552, 'bell', 698],
    [18, 3.6, 552, 'bell', 523],
  ],
  gondola: [
    [18, 3, 549, 'bell', 698],
    [18, 3.6, 549, 'bell', 523],
    [18, 7, 329, 'impact'],
  ],
  reception: [
    [21, 6.2, 376, 'switch'],
    [21, 6.4, 376, 'bell', 1244],
  ],
  cloakroom: [[19, 4, 262, 'paper']],
  linen: [
    [2.8, 1, 269, 'drop', 488],
    [11.2, 6, 392, 'release'],
  ],
  ballroom: [196, 293.66, 349.23, 392, 293.66, 233.08].map((hz, i) => [
    23,
    2 + [0, 0.72, 1.44, 2.16, 3.6, 4.32][i],
    532,
    'piano',
    hz,
  ]),
  suite: [[29, 13, 387, 'thunder']],
  postal: [...behindDoors('postal'), [1, 0, 538, 'tick'], [10, 1.8, 271, 'mail'], [10, 2.03, 304, 'mail']],
  archive: [
    [14, 1.8, 377, 'type'],
    [14, 2.2, 377, 'type'],
    [14, 3.25, 377, 'carriage'],
    [14, 4.2, 415, 'paper'],
  ],
  sorting: [
    [1 / lettersPerSecond, 0.28, 281, 'roller'],
    [7, 3.36, 357, 'paper'],
  ],
  dispatch: [
    [5, 0.38, 559, 'vent'],
    [5, 0.79, 559, 'impact'],
    [5, 2.89, 560, 'release'],
  ],
  promenade: [
    [17, 1, 380, 'chimes'],
    [17, 9, 509, 'chimes'],
  ],
  beach: [[6, 0, 406, 'surf']],
  restaurant: [[244 / 9, 11, 371, 'horn']],
  bathhouse: drops.map(([x, , , period], i) => [period, 0, x, 'drop', 520 + i * 113]),
  radio: ringTimes.map((at, i) => [18, at, i < 2 ? 225 : 468, 'ring', i < 2 ? 690 : 610]),
  studio: [...broadcast, [12, 9.3, 367, 'switch']],
  transmitter: [...broadcast, [12, 0.59, 357, 'arc'], [12, 1.19, 357, 'arc'], [19, 8.3, 286, 'thunder']],
  foley: [
    [9, 0, 511, 'bell', 877],
    [9, 0.44, 596, 'bell', 1316],
    ...[505, 528, 548, 578].map((x, i) => [9, 3 + i * 0.61, x, 'gravel']),
  ],
}
// Rooms whose one repeated gesture has come to its end. Whoever was making it
// says so, so the last sound still matches the last movement.
export const hushed = new Set()
// Order 2 has ended when the committee closes the lanes, or the pencil does.
export const lanesClosed = (facts) => ['won', 'struck'].includes(facts?.lanes)
export function playCues(name, previous, time, emit) {
  if (time <= previous || time - previous > 0.25 || hushed.has(name)) return
  for (const [period, at, x, kind, pitch] of score[name] ?? []) {
    if (Math.floor((time - at) / period) > Math.floor((previous - at) / period)) emit(x, kind, pitch)
  }
}
export const sand = (p) => p && p.h === 0 && p.x < 641 && p.y < 731 - 0.49 * p.x

export function pulse(time, at, duration) {
  const d = time - at
  return d >= 0 && d < duration ? Math.sin((Math.PI * d) / duration) ** 2 : 0
}
export function signal(time) {
  const t = time % 12
  let level = 0.19 + 0.09 * Math.sin(7.4 * time) + 0.06 * Math.sin(3.7 * time)
  for (const [start] of ident) level += 0.74 * pulse(t, start, start === 0.66 ? 0.64 : 0.29)
  if (t > 2 && t < 9) level += 0.48 * Math.sin(((t - 2) * Math.PI) / 7) * (0.65 + 0.35 * Math.sin(t * 12.1))
  return level
}
