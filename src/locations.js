import { doorway } from './doorways.js'
import { crossings } from './crossings.js'
import { surfaces } from './room-floors.js'
import { floorProfile, playerScaleFor } from './framing.js'
import { tower } from './tower.js'
import { inside, point, route, targetAt, upper } from './navigation.js'
import { hallway, hallPoint, passages, hallSize } from './hallway.js'
import { pool, landingHeight } from './pool.js'
import { locker, library, bowling, galleryHeight } from './amenities.js'

// Each exit carries its own approach and return position. A room can have
// several connections without sharing a spawn point between them.
const hallLift = {
  spot: hallPoint(1273, 361),
  arrival: hallPoint(1237, 375),
  look: hallPoint(1120, 437),
}
const poolLift = {
  spot: point(753, 412, landingHeight),
  arrival: point(760, 424, landingHeight),
  look: point(793, 453, landingHeight),
}
function door(to, label, spot, arrival, look) {
  return {
    to,
    label,
    spot: point(...spot),
    arrival: point(...arrival),
    look: point(...look),
  }
}
const hallLibrary = door('library', 'Library', [177, 521], [205, 532], [293, 500])
const poolLocker = door('locker', 'Locker Room', [754, 536], [725, 550], [672, 545])
// Sizes are relative to the authored coordinates in the room painting.
export const locations = {
  ...Object.fromEntries(Object.entries(tower).map(([name, room]) => [name, { ...room, exits: [] }])),
  apartment: {
    title: 'Apartment 4B',
    level: (p) => (p.h === upper ? 'Upper floor' : p.h === 0 ? 'Lower floor' : 'Stairwell'),
    exits: [passages.apartment],
    navigation: { route, targetAt },
    playerScale: playerScaleFor(104),
    camera: { center: [512, 520], extent: [535, 524] },
  },
  hall: {
    title: 'Hallway',
    level: () => 'Fourth floor',
    exits: [passages.hall, hallLibrary],
    navigation: hallway,
    playerScale: playerScaleFor(110),
    camera: { center: [hallSize.width / 2, hallSize.height / 2], extent: [510, 350] },
  },
  pool: {
    title: 'Indoor Pool',
    level: (p) => (p.h === landingHeight ? 'Elevator landing' : p.h === 0 ? 'Pool deck' : 'Stairwell'),
    exits: [poolLocker],
    navigation: pool,
    playerScale: playerScaleFor(88),
    camera: { center: [512, 520], extent: [535, 524] },
  },
  locker: {
    title: 'Locker Room',
    level: () => 'Changing area',
    exits: [
      door('pool', 'Indoor Pool', [759, 454], [720, 493], [623, 554]),
      door('bowling', 'Bowling Alley', [297, 650], [321, 686], [450, 672]),
    ],
    navigation: locker,
    playerScale: playerScaleFor(106),
    camera: { center: [512, 530], extent: [522, 391] },
  },
  library: {
    title: 'Library',
    level: (p) => (p.h === galleryHeight ? 'Upper gallery' : p.h === 0 ? 'Reading room' : 'Gallery ladder'),
    exits: [door('hall', 'Hallway', [366, 743], [358, 783], [518, 804])],
    navigation: library,
    playerScale: playerScaleFor(100),
    camera: { center: [512, 524], extent: [528, 508] },
  },
  bowling: {
    title: 'Bowling Alley',
    level: () => 'Recreation floor',
    exits: [door('locker', 'Locker Room', [654, 772], [616, 719], [555, 664])],
    navigation: bowling,
    playerScale: playerScaleFor(90),
    camera: { center: [512, 523], extent: [524, 368] },
  },
}

// Threshold, return position and optional floor height are specific to each
// side of a doorway. Aim into the room on arrival, away from the door.
function gate(from, to, spot, arrival, h = 0) {
  const [x, y] = arrival
  const label = to ? locations[to].title : 'Elevator'
  const exit = door(to, label, [...spot, h], [x, y, h], [2 * x - spot[0], 2 * y - spot[1], h])
  if (to) locations[from].exits.push(exit)
  return exit
}
gate('hall', 'collector', [485, 366], [514, 388])
gate('collector', 'hall', [222, 481], [258, 501])
gate('hall', 'utility', [651, 288], [677, 307])
gate('utility', 'hall', [133, 327], [161, 349])
gate('utility', 'laundry', [578, 207], [558, 233])
gate('laundry', 'utility', [601, 621], [550, 596])
gate('library', 'passage', [490, 397], [451, 424], galleryHeight)
gate('passage', 'library', [131, 489], [202, 480])
gate('passage', 'chapel', [646, 266], [598, 298])
gate('chapel', 'passage', [260, 607], [304, 598])

gate('landing', 'corner', [368, 265], [376, 314])
gate('corner', 'landing', [619, 412], [579, 375])
gate('corner', 'residential', [208, 478], [247, 438])
gate('residential', 'corner', [102, 358], [152, 356])
gate('residential', 'daycare', [239, 314], [266, 321])
gate('daycare', 'residential', [166, 501], [189, 515])
gate('landing', 'stairs', [240, 371], [284, 381])
gate('stairs', 'landing', [221, 475], [264, 477], 234)
gate('stairs', 'greenhouse', [237, 222], [275, 231], 466)
gate('greenhouse', 'stairs', [246, 454], [285, 425], 93)
gate('stairs', 'gallery', [222, 717], [262, 710])
gate('gallery', 'stairs', [395, 249], [418, 266])
gate('executive', 'penthouse', [678, 171], [640, 188])
gate('penthouse', 'executive', [704, 585], [654, 599])

gate('lobby', 'gallery', [563, 687], [524, 654])
gate('gallery', 'lobby', [151, 211], [186, 208])
gate('gallery', 'security', [231, 186], [255, 214])
gate('security', 'gallery', [571, 674], [523, 627])
gate('gallery', 'neon', [646, 334], [597, 339])
gate('neon', 'gallery', [89, 382], [108, 378])
gate('neon', 'jazz', [245, 204], [278, 203], 87)
gate('jazz', 'neon', [385, 316], [414, 350], 62)
gate('neon', 'cinema', [606, 265], [558, 286], 87)
gate('cinema', 'neon', [366, 470], [389, 473])
gate('neon', 'bowling', [658, 382], [630, 341], 87)
gate('bowling', 'neon', [465, 787], [471, 750])

gate('tunnel', 'junction', [226, 329], [271, 329])
gate('junction', 'tunnel', [120, 420], [162, 409])
gate('junction', 'boiler', [649, 165], [639, 191])
gate('boiler', 'junction', [251, 562], [270, 566])
gate('junction', 'storage', [589, 440], [566, 419])
gate('storage', 'junction', [627, 281], [591, 274], 147)

// Two routes from the public concourse meet in the pneumatic plant.
gate('postal', 'archive', [548, 250], [518, 267])
gate('archive', 'postal', [603, 465], [644, 420])
gate('postal', 'sorting', [677, 316], [650, 326])
gate('sorting', 'postal', [61, 373], [87, 383])
gate('sorting', 'dispatch', [450, 258], [460, 281])
gate('dispatch', 'sorting', [72, 296], [103, 319])
gate('dispatch', 'archive', [715, 401], [679, 422])
gate('archive', 'dispatch', [149, 412], [180, 425])

// The three exits along the promenade also meet around the indoor shore.
gate('promenade', 'beach', [249, 258], [225, 273])
gate('beach', 'promenade', [778, 514], [736, 501])
gate('promenade', 'restaurant', [646, 414], [620, 431])
gate('restaurant', 'promenade', [630, 438], [600, 411])
gate('promenade', 'bathhouse', [731, 426], [694, 445])
gate('bathhouse', 'promenade', [718, 330], [685, 346])
gate('beach', 'bathhouse', [135, 312], [161, 329], 12)
gate('bathhouse', 'beach', [94, 174], [127, 183])
gate('beach', 'restaurant', [684, 406], [655, 426])
gate('restaurant', 'beach', [117, 226], [153, 224])

// The steel door opens onto the gallery. The lower service exit loops
// back through the sound effects stage.
gate('radio', 'studio', [283, 207], [247, 218])
gate('studio', 'radio', [119, 406], [190, 426])
gate('radio', 'foley', [514, 279], [486, 289])
gate('foley', 'radio', [130, 361], [177, 378])
gate('radio', 'transmitter', [748, 346], [698, 354])
gate('transmitter', 'radio', [715, 311], [682, 320], 78)
gate('foley', 'transmitter', [448, 235], [430, 268])
gate('transmitter', 'foley', [99, 353], [136, 370])

// Follow the winding gear up to the station, or take the direct arch.
gate('rotunda', 'luggage', [635, 294], [610, 327])
gate('luggage', 'rotunda', [158, 359], [191, 360])
gate('luggage', 'winding', [633, 358], [592, 383])
gate('winding', 'luggage', [181, 421], [215, 422])
gate('winding', 'platform', [698, 216], [660, 218], 132)
gate('platform', 'winding', [182, 169], [205, 196])
gate('platform', 'rotunda', [110, 164], [137, 188])
gate('rotunda', 'platform', [735, 284], [702, 315])

// Pair each boarding step with its own threshold inside the car.
gate('platform', 'gondola', [561, 281], [535, 310])
gate('gondola', 'platform', [160, 446], [210, 467])
const rearStep = gate('platform', 'gondola', [650, 315], [619, 337])
const rearDoor = gate('gondola', 'platform', [468, 301], [508, 324])
for (const door of [rearStep, rearDoor]) {
  door.pair = 'rear'
  door.label += ' · Rear'
}

gate('reception', 'cloakroom', [310, 300], [349, 319])
gate('cloakroom', 'reception', [137, 395], [188, 421])
gate('cloakroom', 'linen', [658, 351], [614, 381])
gate('linen', 'cloakroom', [145, 379], [179, 401])
gate('linen', 'ballroom', [670, 418], [620, 432])
gate('ballroom', 'linen', [331, 244], [365, 233])
gate('ballroom', 'reception', [112, 342], [119, 372])
gate('reception', 'ballroom', [656, 225], [616, 247])
gate('ballroom', 'suite', [687, 337], [670, 362])
gate('suite', 'ballroom', [102, 357], [149, 380])

// The two staircases climb to the tank hatch and the white stage door.
gate('clocking', 'colour', [407, 247], [377, 270])
gate('colour', 'clocking', [145, 387], [193, 410])
gate('colour', 'backdrop', [614, 382], [569, 400])
gate('backdrop', 'colour', [193, 469], [233, 487])
gate('backdrop', 'horizon', [656, 194], [621, 202], 136)
gate('horizon', 'backdrop', [103, 217], [138, 235])
gate('horizon', 'lighting', [661, 302], [619, 313])
gate('lighting', 'horizon', [273, 396], [315, 382])
gate('lighting', 'clocking', [439, 121], [473, 137], 136)
gate('clocking', 'lighting', [694, 170], [656, 184])

gate('harvest', 'pears', [308, 298], [342, 319])
gate('pears', 'harvest', [88, 223], [125, 248])
gate('pears', 'beekeeper', [292, 274], [258, 300])
gate('beekeeper', 'pears', [212, 326], [260, 369])
gate('pears', 'cider', [696, 399], [662, 425])
gate('cider', 'pears', [220, 273], [262, 304])
gate('cider', 'barrels', [684, 392], [638, 415])
gate('barrels', 'cider', [84, 329], [130, 354])
gate('barrels', 'harvest', [687, 136], [651, 165])
gate('harvest', 'barrels', [682, 193], [639, 205])

gate('skates', 'blade', [511, 329], [478, 356])
gate('blade', 'skates', [115, 438], [157, 457])
gate('blade', 'rink', [647, 274], [598, 300])
gate('rink', 'blade', [66, 338], [109, 353])
gate('rink', 'organ', [712, 186], [706, 193], 85)
gate('organ', 'rink', [188, 431], [249, 447])
gate('organ', 'cocoa', [656, 380], [598, 404])
gate('cocoa', 'organ', [158, 180], [193, 194], 145)
gate('cocoa', 'skates', [684, 451], [622, 471])
gate('skates', 'cocoa', [698, 341], [646, 369])

gate('claims', 'watch', [149, 180], [186, 207])
gate('watch', 'claims', [211, 327], [261, 352])
gate('watch', 'pendulum', [584, 295], [536, 321])
gate('pendulum', 'watch', [103, 439], [159, 457])
gate('pendulum', 'twelve', [699, 251], [670, 255], 133)
gate('twelve', 'pendulum', [84, 172], [125, 192])
gate('twelve', 'minute', [273, 191], [232, 214])
gate('minute', 'twelve', [173, 366], [220, 389])
gate('twelve', 'claims', [721, 338], [681, 354])
gate('claims', 'twelve', [723, 306], [673, 333])

// Each lift has one shared return point for its floor, regardless of origin.
export const stops = [
  ['1440', 'claims', 'The Bureau of Borrowed Time', gate('claims', null, [74, 215], [115, 232])],
  ['1001', 'clocking', 'The Dawn Works · Film stages', gate('clocking', null, [93, 336], [138, 354])],
  [
    '318',
    'reception',
    'The Imperial Moth Hotel · Ballroom · Ivory Suite',
    gate('reception', null, [108, 328], [148, 343]),
  ],
  [
    '87',
    'rotunda',
    'The Crosswind Line · Platform Nine · Glass Car',
    gate('rotunda', null, [89, 193], [128, 213]),
  ],
  ['54', 'skates', 'The Black Swan Ice Palace', gate('skates', null, [86, 247], [129, 267])],
  ['12', 'executive', 'Penthouse', gate('executive', null, [112, 356], [158, 354])],
  [
    '10',
    'radio',
    'Broadcast Studio · Foley Room · Transmission Hall',
    gate('radio', null, [63, 178], [110, 181]),
  ],
  ['8', 'landing', 'Daycare · Rooftop stairs', gate('landing', null, [660, 383], [602, 398])],
  [
    '6',
    'promenade',
    'Indoor Beach · Bathhouse · Panorama Restaurant',
    gate('promenade', null, [83, 213], [114, 224]),
  ],
  ['4', 'hall', 'Apartments · Library · Laundry', hallLift],
  ['3', 'postal', 'Sorting Hall · Dead Letter Archive', gate('postal', null, [84, 136], [116, 143])],
  ['2', 'pool', 'Lockers · Bowling alley', poolLift],
  ['G', 'lobby', 'Security · Neon Passage', gate('lobby', null, [606, 345], [546, 332], 186)],
  ['B1', 'tunnel', 'Boiler room · Flooded storage', gate('tunnel', null, [701, 163], [655, 175])],
  ['B7', 'harvest', 'The Midnight Orchard', gate('harvest', null, [160, 341], [201, 355])],
]
for (const [, name, , lift] of stops) {
  const room = locations[name]
  const doors = room.exits
  room.doors = [...doors, { ...lift, to: null, label: 'Elevator', elevator: true }]
  room.exits = [
    ...stops
      .filter(([, to]) => to !== name)
      .map(([, to]) => ({ ...lift, to, label: locations[to].title, elevator: true })),
    ...doors,
  ]
}
const westLift = gate('landing', null, [148, 350], [190, 373])
locations.landing.doors.push({ ...westLift, elevator: true, secondary: true })
for (const room of Object.values(locations)) room.doors ??= room.exits

// Assign floor numbers before linking the levels. The original tower already
// has stairs and club entrances between G, 2 and 8, so expand all stops at once.
const queue = stops.map(([floor, name]) => {
  locations[name].floor = floor
  return name
})
for (const name of queue) {
  for (const door of locations[name].doors) {
    if (door.elevator || locations[door.to].floor) continue
    locations[door.to].floor = locations[name].floor
    queue.push(door.to)
  }
}
for (const link of crossings) {
  for (const [here, there] of [
    [link.a, link.b],
    [link.b, link.a],
  ]) {
    const [from, x, y, sx, sy, ax, ay, h = 0] = here
    const to = there[0]
    const room = locations[from]
    const exit = door(to, locations[to].title, [sx, sy, h], [ax, ay, h], [2 * ax - sx, 2 * ay - sy, h])
    exit.mark = [x, y]
    exit.link = link
    exit.pair = link.id
    room.doors.push(exit)
    if (room.doors !== room.exits) room.exits.push(exit)
  }
}

// Only physical doors have a hit area. All destinations of a lift share one.
for (const [name, room] of Object.entries(locations)) {
  for (const door of room.doors) {
    door.area = doorway(name, door)
    door.inside = (x, y) => inside(door.area.points, x, y)
  }
  room.camera.coverage = [
    ...room.doors.map((door) => door.area),
    ...floorProfile(room.camera, surfaces(name, room)),
  ]
}
