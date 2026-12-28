import test from 'node:test'
import assert from 'node:assert/strict'
import { shadowPass } from '../src/receivers.js'
import { tower } from '../src/tower.js'
import { locations } from '../src/locations.js'
import { towerRoom, apartment, poolRoom, amenities } from '../src/room.js'
import { point, mix, world, sin, cos, ground, inside } from '../src/navigation.js'
import * as T from 'three'
// Cast through the actual projected meshes from the game camera. The distance
// limit stops at the actor, ignoring objects on the far side of the walker.
function probe(name, architecture = false) {
  const scene = new T.Scene()
  if (name === 'apartment') apartment(scene, new T.Texture())
  else if (name === 'pool') poolRoom(scene, new T.Texture())
  else if (name === 'library') amenities(scene, new T.Texture(), name)
  else towerRoom(scene, new T.Texture(), name, tower[name])
  scene.updateMatrixWorld(true)
  const pieces = scene.children.filter((obj) =>
    architecture || name === 'library'
      ? obj.name.endsWith('• projected architecture')
      : ['apartment', 'pool'].includes(name)
        ? obj.name.endsWith('• foreground')
        : obj.name,
  )
  const ray = new T.Raycaster()
  return (x, y, h) => {
    ray.set(new T.Vector3(...world(point(x, y, 640))), new T.Vector3(0, -sin, -cos))
    ray.far = (640 - h) / sin
    const opacity = ({ object, face }) => {
      const { material } = object
      return Array.isArray(material) ? material[face.materialIndex].opacity : material.opacity
    }
    return Math.max(0, ...ray.intersectObjects(pieces).map(opacity))
  }
}

test('The two parapets leave the Executive Hall marble clear at shoe height', () => {
  const mask = probe('executive')
  for (const [x, y] of [
    [296, 327],
    [335, 310],
    [362, 295],
    [377, 294],
    [501, 254],
    [555, 235],
    [606, 205],
    [670, 188],
  ]) {
    for (let i = 0; i <= 60; i += 2) assert.equal(mask(x, y - i * cos, i), 0, `hall at ${x},${y}`)
  }
  assert.equal(mask(362, 320, 13), 1)
  assert.equal(mask(501, 280, 8), 1)
})

test('The penthouse railing has solid caps, transparent panes and a stair opening', () => {
  const mask = probe('penthouse')
  for (const [x, y, h] of [
    [353, 388.6, 133],
    [510, 411, 140],
    [681, 417.3, 136],
  ]) {
    assert.equal(mask(x, y, h), 1)
    const pane = mask(x, y + 10, h - 10)
    assert.ok(pane > 0 && pane < 1)
    assert.equal(mask(x, y - 10, h + 10), 0)
  }
  for (let i = 0; i < 65; i++) assert.equal(mask(709, 450 - i * cos, 118 + i), 0)
})

test('Height separates the boiler deck from the path beneath it and the cinema aisle from the stage', () => {
  const steel = probe('boiler')
  for (const [x, y] of [
    [372, 541],
    [329, 569],
  ]) {
    assert.equal(steel(x, y, 5), 1)
    assert.equal(steel(x, y, 82), 0)
  }
  const cinema = probe('cinema')
  for (let i = 0; i < 65; i++) assert.equal(cinema(522, 507 - i * cos, i), 0)
})

test('Lobby stair clicks follow the treads and the upper turn passes behind the brass rail', () => {
  const n = tower.lobby.navigation
  const { points } = n.flights[0]
  const landing = points.at(-1)
  const mask = probe('lobby')
  // Sample the painting independently of the rail definitions, including the old landing.
  for (const [x, y] of [
    [205, 490],
    [261, 409],
    [270, 470],
    [282, 333],
    [298, 307],
    [308, 295],
    [318, 285],
    [321, 281],
    [337, 289],
    [369, 296],
  ]) {
    assert.equal(n.targetAt(x, y), null, `picked railing at ${x},${y}`)
    assert.ok(!n.floors[1].walkable({ x, y }))
  }
  for (const p of points) assert.deepEqual(n.targetAt(p.x, p.y), p)
  assert.ok(landing.x >= 315 && landing.y >= 298 && landing.y <= 310)
  assert.equal(mask(295, 311, 185), 1)
  assert.equal(mask(303, 301, 186), 1)
  assert.equal(mask(318, 285, 205), 1)
  assert.equal(mask(320, 268, 225), 0)
})

test('Postal routes keep the sliding gate clear and pass in front of the pump column', () => {
  const gate = probe('sorting')
  assert.equal(gate(216, 383, 28), 1)
  assert.equal(gate(216, 392, 10), 0)
  assert.equal(gate(207, 399, 10), 1)
  const column = probe('dispatch')
  assert.equal(column(479, 440, 0), 1)
  assert.equal(column(479, 440, 33), 0)
  const vault = probe('archive')
  assert.equal(vault(550, 390, 10), 1)
  assert.equal(vault(550, 328, 80), 0)
  const glass = vault(603, 410, 55)
  assert.ok(glass > 0 && glass < 1)
})

test('Rink boards have two clear openings and the café rail leaves the balcony visible', () => {
  const boards = probe('rink')
  assert.equal(boards(315, 375, 8), 1)
  assert.equal(boards(195, 355, 8), 0)
  assert.equal(boards(459, 337, 8), 0)
  const cafe = probe('cocoa')
  assert.equal(cafe(202, 160, 172), 1)
  assert.equal(cafe(210, 179, 162), 0)
  assert.equal(cafe(229, 410, 20), 1)
  const cart = probe('blade')
  assert.equal(cart(503, 375, 15), 1)
})

test('All tower arrivals, thresholds and stairs keep the porter visible', () => {
  for (const [name, room] of Object.entries(tower)) {
    const mask = probe(name)
    const scale = room.playerScale
    function visible(p, limit) {
      let count = 0,
        total = 0
      for (let x = -9; x <= 9; x += 3) {
        for (let k = 0; k <= 100; k += 5) {
          const h = k * scale
          if (mask(p.x + x * scale, p.y - h * cos, p.h + h) === 1) count++
          total++
        }
      }
      assert.ok(count / total < limit, `${name} at ${JSON.stringify(p)} obscured ${count}/${total}`)
    }
    for (const door of locations[name].doors) {
      visible(door.spot, 0.18)
      visible(door.arrival, 0.18)
    }
    // The return flight in the stairwell passes in front of the lower one.
    for (const run of room.navigation.flights)
      for (let j = 1; j < run.points.length; j++) {
        for (let i = 0; i <= 20; i++)
          visible(mix(run.points[j - 1], run.points[j], i / 20), name === 'stairs' ? 0.65 : 0.4)
      }
  }
})

test('The cat and porter can cross the lit rug right up to the sloping TV case', () => {
  const mask = probe('apartment', true)
  // Sample the painted edge independently. Check paws on the floor as
  // well as the hem, then make sure both disappear behind the casing.
  for (const [x, y] of [[344, 801], [350, 804], [360, 809], [370, 814], [379, 819]]) {
    for (const h of [1, 14, 32]) {
      assert.equal(mask(x, y - 1, h), 0, `clear above the TV at ${x}, ${h}`)
      assert.equal(mask(x, y + 1, h), 1, `behind the TV at ${x}, ${h}`)
    }
  }
  // There is a narrow ledge to the right of the set.
  assert.equal(mask(382, 830, 1), 0)
  assert.equal(mask(390, 861, 1), 0)
  assert.equal(mask(390, 865, 1), 1)
  assert.equal(mask(390, 865, 45), 0)
})

test('The kitchen island hides the porter at its painted edge and leaves the aisle to the stove clear', () => {
  const mask = probe('apartment', true)
  for (const [x, y] of [[765, 721.5], [781, 714], [815, 698.5], [824, 695], [837, 702], [850, 709]]) {
    // At the far corner the stove itself occupies the floor behind the island.
    for (const h of [10, 16, 22, 30]) {
      assert.equal(mask(x, y - 1, h), 0, `above the counter at ${x}, ${h}`)
      assert.equal(mask(x, y + 1, h), 1, `behind the counter at ${x}, ${h}`)
    }
  }
  // The jug and pot both break the back edge.
  for (const [x, y] of [[752, 713.5], [800, 705]]) {
    assert.equal(mask(x, y - 1, 2), 0)
    assert.equal(mask(x, y + 1, 2), 1)
  }
})

test('the apartment window rail stays behind the stair approach and in front of the gallery', () => {
  const mask = probe('apartment')
  const y = 479 - ((331 - 113) * 99) / 226
  assert.equal(mask(331, y, 355), 0)
  assert.equal(mask(331, y, 300), 1)
})

test('lower approaches pass in front of the rail at eye level', () => {
  // Each point is a pixel on the painted cap and the corresponding
  // elevation on the near side. Deck paths under a higher flight can
  // still be screened by that flight.
  for (const [room, x, y, h] of [
    ['pool', 843, 562, 88],
    ['lobby', 270, 470, 89],
    ['lobby', 207, 502, 83],
    ['cocoa', 201, 339, 119],
    ['cinema', 135, 377, 164],
    ['stairs', 451, 416, 432],
    ['stairs', 436, 615, 203],
    ['twelve', 643, 299, 70],
    ['lighting', 658, 280, 101],
    ['restaurant', 461, 371, 65],
    ['storage', 645, 458, 105],
    ['boiler', 171, 460, 178],
  ])
    assert.equal(probe(room)(x, y, h), 0, room + ' at ' + x + ',' + y)
})

test('Chair frames cover the seated figure only at their painted edges', () => {
  for (const [room, x, y, behind, inFront, gapX, gapY] of [
    // Pad above the open arm frame, curved back, bench apron and cinema row.
    ['studio', 425, 320, 66, 92, 425, 329],
    ['security', 359, 441, 55, 86, 349, 441],
    ['organ', 353, 371, 22, 40, 353, 382],
    ['cinema', 414, 507, 76, 100, 414, 499],
  ]) {
    const mask = probe(room)
    assert.equal(mask(x, y, behind), 1, room + ' furniture in front')
    assert.equal(mask(x, y, inFront), 0, room + ' nearer actor')
    assert.equal(mask(gapX, gapY, behind), 0, room + ' opening')
  }
})

test('Table edges cover knees while books, hands and the gaps below stay visible', () => {
  const library = probe('library')
  assert.equal(library(631, 830, 32), 1)
  assert.equal(library(631, 830, 44), 0)
  assert.equal(library(631, 846, 17), 0)
  assert.equal(library(618, 849, 16), 1)
  assert.equal(library(629, 860, 12), 1)
  const jazz = probe('jazz')
  assert.equal(jazz(453, 449, 38), 1)
  assert.equal(jazz(453, 449, 55), 0)
  assert.equal(jazz(453, 465, 24), 0)
})

test('The archive green glass and brass hide the coat and leave the front aisle and frame open', () => {
  const mask = probe('archive')
  for (const [x, y] of [[376, 286], [378.02, 293], [385.82, 288], [377, 299]]) {
    assert.equal(mask(x, y, (338 - y) / cos), 1)
    assert.equal(mask(x, y, (380 - y) / cos), 0)
  }
  for (const x of [375, 381, 386.7]) assert.equal(mask(x, 293, (338 - 293) / cos), 0)
})

test('The path in front of the storage columns stays clear at coat and eye height', () => {
  const mask = probe('storage')
  for (const [x, y, behind, ahead] of [
    [565, 598, 614, 646],
    [425, 515, 528, 561],
  ]) {
    assert.equal(mask(x, y, (behind - y) / cos), 1)
    assert.equal(mask(x, y, (ahead - y) / cos), 0)
  }
  assert.equal(mask(412, 618, (648 - 618) / cos), 1)
})

test('The open trunk clears the porter at both corners and hides him behind the lid', () => {
  const mask = probe('luggage')
  for (const [x, y] of [
    [456, 344.64],
    [468, 349.92],
    [486, 357.84],
    [524, 374.56],
    [551, 361.38],
    [562, 355.62],
  ]) {
    for (let h = 0; h < 75; h += 2) assert.equal(mask(x, y - h * cos, h), 0, `trunk at ${x},${y},${h}`)
  }
  for (const [x, y] of [[463, 324], [506, 292], [524, 285], [555, 319]]) {
    assert.equal(mask(x, y, 6), 1, String([x, y]))
  }
})

test('The chair and its lead land inside the original dining room obstacle', () => {
  const scene = new T.Scene()
  towerRoom(scene, new T.Texture(), 'penthouse', tower.penthouse)
  scene.updateMatrixWorld(true)
  const table = tower.penthouse.navigation.floors[0].obstacles[0].flatMap(({ x, y }) => [x, y])
  for (const name of ['Walnut and oxblood', 'Telephone lead', 'House telephone']) {
    const mesh = scene.getObjectByName(name)
    const { position, normal } = mesh.geometry.attributes
    assert.ok(normal.array.every(Number.isFinite))
    const v = new T.Vector3()
    let bottom = Infinity
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld)
      assert.ok(Number.isFinite(v.lengthSq()))
      bottom = Math.min(bottom, v.y)
      const p = ground(v)
      if (v.y < 30) assert.ok(inside(table, p.x, p.y + cos * p.h), name)
    }
    if (name !== 'House telephone') assert.ok(Math.abs(bottom) < 0.2, name)
  }
})

test('The chair stays put while the dial comes into the light, including on a saved return', () => {
  const scene = new T.Scene()
  towerRoom(scene, new T.Texture(), 'penthouse', tower.penthouse)
  scene.updateMatrixWorld(true)
  const shell = scene.getObjectByName('Walnut and oxblood')
  const pose = shell.matrixWorld.clone()
  const phone = scene.getObjectByName('House telephone')
  const dial = phone.material.color
  const fill = scene.userData.chairLight
  fill(false, 0, false)
  assert.equal(dial.r, 0)
  fill(true, 0.64, false)
  const halfway = dial.r
  fill(true, 0.65, false)
  const seen = dial.r
  assert.ok(halfway > 0 && halfway < seen)
  const dye = shell.geometry.attributes.color
  const version = dye.version
  fill(true, 1, false)
  assert.equal(dye.version, version)
  fill(false, 0, true)
  assert.equal(dial.r, 0)
  fill(true, 0, true)
  assert.equal(dial.r, seen)
  scene.updateMatrixWorld(true)
  assert.ok(shell.matrixWorld.equals(pose))
  const loaded = new T.Scene()
  towerRoom(loaded, new T.Texture(), 'penthouse', tower.penthouse)
  loaded.userData.chairLight(true, 0, false)
  assert.equal(loaded.getObjectByName('House telephone').material.color.r, seen)
})

test('The stool and newspapers screen boots at the stacks while the aisle stays open', () => {
  const mask = probe('collector')
  assert.equal(mask(288, 392, 0), 1)
  // Same projected pixel on the far and near sides of the paper edge.
  assert.equal(mask(298, 411, 2), 1)
  assert.equal(mask(298, 411, 20), 0)
  assert.equal(mask(288, 360, 34), 0)
  assert.equal(mask(276, 440, 0), 1)
  assert.equal(mask(276, 440, 56), 0)
  assert.equal(mask(268, 476, 0), 1)
  assert.equal(mask(277, 472, 0), 0)
  assert.equal(mask(247, 453, 0), 0)
  assert.equal(mask(257, 501, 0), 0)
})

test('The Foley tripod masks the walker only at its hoops, hub, crank and legs', () => {
  const mask = probe('foley')
  for (const [x, y] of [[611, 341], [616, 343], [628, 325], [632, 322], [630, 335], [621, 366], [627, 369]]) {
    assert.equal(mask(x, y, (356 - y) / cos), 0, 'open gap at ' + [x, y])
  }
  for (const [x, y] of [[606.3, 338], [635.9, 325], [616.5, 324], [622, 332], [624, 352], [619, 366], [623.3, 365], [630, 366]]) {
    assert.equal(mask(x, y, (378 - y) / cos), 1, 'metal at ' + [x, y])
    assert.equal(mask(x, y, (389 - y) / cos), 0, 'in front of stand at ' + [x, y])
  }
})

test('The sorting carts hide the coat behind parcels and wire but leave the handle open', () => {
  const mask = probe('sorting')
  // The approach from the conveyor crosses the clear floor and the gap
  // below the handle before passing behind the parcel stack.
  for (const [x, y] of [[297, 370], [300, 366], [305, 366], [304, 373], [309, 360], [346, 371]]) {
    assert.equal(mask(x, y, 6), 0, 'clear at ' + [x, y])
  }
  for (const [x, y] of [[302.6, 376], [308.05, 358.9], [297, 384], [309, 370], [345, 387]]) {
    assert.equal(mask(x, y, 6), 1, 'load or rail at ' + [x, y])
    assert.equal(mask(x, y, 60), 0, 'on the near side at ' + [x, y])
  }
})

test('The sheet in the archive roller hides the legs and leaves the space above it clear', () => {
  const mask = probe('archive')
  assert.equal(mask(361, 303, 26), 1)
  assert.equal(mask(368, 300, 26), 1)
  assert.equal(mask(368, 300, 72), 0)
  assert.equal(mask(361, 300, 26), 0)
  assert.equal(mask(368, 297, 26), 0)
})

test('The porter passes behind the seats on the way from the Suite to the ballroom floor', () => {
  const mask = probe('ballroom')
  for (const [x, y] of [[644, 349], [616, 334], [584, 345], [565, 366], [536, 381], [508, 397]]) {
    assert.equal(mask(x, y, 7), 1, 'seat at ' + x)
    assert.equal(mask(x, y, 36), 0, 'in front at ' + x)
    assert.equal(mask(x, y - 8, 11), 0, 'above seat at ' + x)
    assert.equal(mask(x - 4, y + 13, 2), 0, 'between legs at ' + x)
  }
  // A sleeve stays visible inside the curved loop. The near and far
  // uprights pass in front of the sleeve as the porter moves along.
  assert.equal(mask(539, 369, 22), 1)
  assert.equal(mask(542.5, 372, 18), 1)
  assert.equal(mask(544, 369, 22), 0)
  assert.equal(mask(549, 369, 22), 1)
  assert.equal(mask(611, 331, 6), 1)
  assert.equal(mask(607, 330, 6), 0)
  assert.equal(mask(626, 346, 3), 1)
  assert.equal(mask(616, 346, 3), 0)
  assert.equal(mask(670, 362, 0), 0)
  assert.equal(mask(490, 385, 0), 0)
})

test('The ballroom seats interrupt the floor stencil and the moving shadow', () => {
  const scene = new T.Scene()
  shadowPass({})(scene, locations.ballroom, 'ballroom')
  for (const name of ['Floor coverage', 'Light-space shadow'])
    assert.equal(scene.getObjectByName(name).material.depthTest, true)
})
