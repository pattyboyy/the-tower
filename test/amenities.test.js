import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Scene } from 'three'
import { amenities } from '../src/room.js'
import { point, mix, world, sin, cos } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import {
  gallery,
  galleryBoundary,
  reading,
  readingBoundary,
  locker,
  lockerBoundary,
  bowling,
  bowlingBoundary,
  library,
  ladderTop,
  ladderFoot,
} from '../src/amenities.js'

test('All corners of the new floors are connected around their obstacles', () => {
  for (const [surface, vertices] of [
    [locker, lockerBoundary],
    [reading, readingBoundary],
    [gallery, galleryBoundary],
    [bowling, bowlingBoundary],
  ]) {
    for (const a of vertices)
      for (const b of vertices) {
        const route = surface.route(a, b)
        assert.deepEqual(route.at(-1), b)
        let start = a
        for (const end of route) {
          for (let i = 0; i <= 40; i++) assert.ok(surface.walkable(mix(start, end, i / 40)))
          start = end
        }
      }
  }
})
test('Lockers, bag, benches, tables, bowling equipment, lanes and seating block movement', () => {
  for (const [surface, blocked] of [
    [
      locker,
      [
        [414, 655],
        [530, 513],
        [808, 695],
        [946, 582],
        [622, 389],
      ],
    ],
    [
      library,
      [
        [402, 764],
        [667, 840],
        [801, 685],
        [180, 387],
        [610, 675],
      ],
    ],
    [
      bowling,
      [
        [785, 583],
        [708, 662],
        [568, 611],
        [340, 647],
        [411, 506],
        [186, 649],
        [691, 523],
      ],
    ],
  ]) {
    for (const [x, y] of blocked) assert.equal(surface.targetAt(x, y), null, [x, y].join(','))
  }
})
test('The locker room shower, bowling lounge, service aisle and reading floor are accessible', () => {
  for (const [name, spots] of [
    [
      'locker',
      [
        [110, 710],
        [555, 802],
        [285, 691],
      ],
    ],
    [
      'library',
      [
        [700, 746],
        [500, 775],
        [500, 873],
      ],
    ],
    [
      'bowling',
      [
        [476, 699],
        [604, 666],
        [397, 447],
        [860, 636],
      ],
    ],
  ]) {
    const room = locations[name]
    for (const [x, y] of spots) {
      const dest = point(x, y)
      assert.deepEqual(room.navigation.targetAt(x, y), dest)
      for (const door of room.exits)
        assert.deepEqual(room.navigation.route(door.arrival, dest).at(-1), dest)
    }
  }
})
test('The library route uses the ladder in both directions, including mid-climb reversals', () => {
  const a = locations.library.exits[0].arrival,
    b = library.targetAt(493, 395)
  assert.equal(b.h, ladderTop.h)
  const up = library.route(a, b)
  assert.deepEqual(up.slice(up.indexOf(ladderFoot), up.indexOf(ladderFoot) + 2), [ladderFoot, ladderTop])
  const middle = library.targetAt(183, 708)
  assert.ok(middle.h > 0 && middle.h < b.h)
  assert.deepEqual(library.route(middle, a)[0], ladderFoot)
  assert.deepEqual(library.route(middle, b)[0], ladderTop)
  assert.deepEqual(library.route(b, a).at(-1), a)
})

test('The bowling lounge keeps the rug and the aisle clear right up to the seats and rail', () => {
  const scene = new Scene()
  amenities(scene, null, 'bowling')
  const room = scene.children.find(mesh => mesh.name.endsWith('projected architecture'))
  const ray = new Raycaster()
  ray.ray.direction.set(0, -sin, -cos)
  function height(x, y) {
    ray.ray.origin.fromArray(world(point(x, y, 160)))
    return ray.intersectObject(room)[0].point.y
  }
  for (const [x, y] of [[730, 614], [753, 617], [778, 621], [800, 618], [832, 633], [873, 635]]) {
    assert.ok(Math.abs(height(x, y)) < 0.01, `clear carpet at ${x}, ${y}`)
  }
  for (const [x, y] of [[730, 624], [762, 629], [800, 627], [827, 646], [872, 645]]) {
    assert.ok(height(x, y) > 12, `foreground at ${x}, ${y}`)
  }
})
