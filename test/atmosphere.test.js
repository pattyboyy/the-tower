import { shoreShadow, sunX, sunZ } from '../src/shore.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { playCues } from '../src/cues.js'
import { atmosphere } from '../src/atmosphere.js'
import { environments, wetFloor } from '../src/environments.js'
import { locations } from '../src/locations.js'
import { gardenLight, gardenRay } from '../src/glasshouse.js'
import { surfaces, receiver, shadowPass } from '../src/receivers.js'
import { foreground } from '../src/foreground.js'
import { sin, cos, world, point, ground } from '../src/navigation.js'

test('Shadow and reflection receivers project onto the authored floor at each elevation', () => {
  for (const [name, room] of Object.entries(locations)) {
    const floors = surfaces(name, room)
    assert.ok(floors.length, name)
    for (const floor of floors) {
      const geo = receiver(floor)
      const vertices = geo.attributes.position
      const points = [floor.boundary, ...floor.obstacles].flat()
      assert.ok(geo.index.count > 0 && geo.index.count % 3 === 0, name)
      assert.ok(
        geo.index.array.every((i) => i < points.length),
        name,
      )
      assert.equal(vertices.count, points.length, name)
      points.forEach((p, i) => {
        assert.equal(vertices.getY(i), floor.h, name)
        assert.ok(Math.abs(vertices.getX(i) + 512 - p.x) < 0.001, name)
        assert.ok(Math.abs(vertices.getZ(i) * sin + 700 - floor.h * cos - p.y) < 0.001, name)
      })
      geo.dispose()
    }
  }
})

test('All locations have moving scenery and can pause it independently of the player', () => {
  assert.deepEqual(Object.keys(environments).sort(), Object.keys(locations).sort())
  for (const [name, room] of Object.entries(locations)) {
    const scene = new T.Scene()
    const draw = atmosphere(scene, new T.Texture(), name, room)
    const dust = scene.children.find((m) => m.isPoints)
    assert.equal(dust.material.stencilFuncMask, 1, name)
    assert.equal(dust.material.stencilWriteMask, 0, name)
    const surface = scene.children.find((m) => m.isMesh && !/• (lamp|halation)$/.test(m.name))
    assert.ok(surface, name)
    // Check the modelled props separately from the flat shader layers.
    const props = { hall: 'Apartment 4B door plate', daycare: 'Daycare toys', postal: 'On the postal scales' }
    const prop = props[name] && scene.getObjectByName(props[name])
    if (props[name]) {
      assert.ok(prop?.isGroup, name)
      prop.traverse((part) => {
        if (!part.isMesh) return
        const { attributes, index } = part.geometry
        assert.ok(attributes.position.array.every(Number.isFinite), part.name)
        assert.ok(index.array.every((i) => i < attributes.position.count), part.name)
      })
    }
    const layers = scene.children.filter((m) => m !== prop)
    for (const m of layers) {
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite), name)
      if (m.isMesh) {
        const geometry = m.geometry
        // The sockets, lane monitors and windows behind the hand straps
        // each batch a set of independent quads into one draw.
        let polygons = 1
        if (name === 'claims' && ['Atmosphere • twelveSeam', 'Atmosphere • claimsLift'].includes(m.name)) polygons = 2
        if (name === 'platform' && m.name === 'Atmosphere • boardingPool') polygons = 2
        if (name === 'promenade' && m.name === 'Atmosphere • shopValance') polygons = 2
        if (name === 'harvest' && m.name === 'Atmosphere • pearShade') polygons = 2
        if (name === 'harvest' && m.name === 'Atmosphere • pearEnamel') polygons = 4
        if (name === 'pears' && m.name === 'Atmosphere • orchardBulbs') polygons = 5
        if (name === 'landing' && m.name === 'Atmosphere • liftGlobes') polygons = 2
        if (name === 'lobby' && m.name === 'Atmosphere • opalBulb') polygons = 14
        if (name === 'lobby' && m.name === 'Atmosphere • stairFans') polygons = 4
        if (name === 'gondola' && m.name === 'Atmosphere • behindStrap') polygons = 9
        if (name === 'gondola' && m.name === 'Atmosphere • carPrints') polygons = 8
        if (name === 'gondola' && m.name === 'Atmosphere • bowGlass') polygons = 4
        if (name === 'gondola' && m.name === 'Atmosphere • bowBench') polygons = 3
        if (name === 'laundry' && m.name === 'Atmosphere • drinkCase') polygons = 2
        if (name === 'laundry' && m.name === 'Atmosphere • cycleDial') polygons = 4
        if (name === 'passage' && m.name === 'Atmosphere • passageWicks') polygons = 11
        if (name === 'chapel' && m.name === 'Atmosphere • kitchenWicks') polygons = 28
        if (name === 'chapel' && m.name === 'Atmosphere • kitchenGlass') polygons = 4
        if (name === 'chapel' && m.name === 'Atmosphere • chapelPipes') polygons = 23
        if (name === 'chapel' && m.name === 'Atmosphere • naveGlass') polygons = 8
        if (name === 'reception' && m.name === 'Atmosphere • imperial') polygons = 2
        if (name === 'neon' && m.name === 'Atmosphere • posterGlass') polygons = 3
        if (name === 'dispatch' && m.name === 'Atmosphere • pressureBank') polygons = 8
        if (name === 'claims' && m.name === 'Atmosphere • claimsFans') polygons = 8
        if (name === 'bowling' && m.name === 'Atmosphere • laneScore') polygons = 4
        if (name === 'bowling' && m.name === 'Atmosphere • boothBulbs') polygons = 27
        if ((name === 'pool' || name === 'utility') && m.name === 'Atmosphere • poolPrint') polygons = 12
        if (name === 'pool' && m.name === 'Atmosphere • poolLoungers') polygons = 2
        if (name === 'pool' && m.name === 'Atmosphere • poolGlass') polygons = 8
        if (name === 'stairs' && m.name === 'Atmosphere • stairPool') polygons = 2
        if (name === 'lighting' && m.name === 'Atmosphere • stageTape') polygons = 3
        if (name === 'gallery' && m.name === 'Atmosphere • galleryHoods') polygons = 2
        if (name === 'rink' && m.name === 'Atmosphere • swanGold') polygons = 3
        if (name === 'stairs' && m.name === 'Atmosphere • stairSigns') polygons = 3
        if (name === 'boiler' && m.name === 'Atmosphere • firebed' && m.material.uniforms.param.value === 0) polygons = 2
        if (name === 'cinema' && m.name === 'Atmosphere • aisleLight') polygons = 5
        if (name === 'bathhouse' && m.name === 'Atmosphere • bathReturn') polygons = 4
        if (name === 'bathhouse' && m.name === 'Atmosphere • basinMist') polygons = 3
        if (name === 'collector' && m.name === 'Atmosphere • cabinetGlass') polygons = 4
        // Fifteen leaves with two folded panels and two matching shadow panels apiece.
        if (name === 'foley' && m.name === 'Atmosphere • dryLeaf') {
          polygons = 15 * 4
          assert.equal(geometry.attributes.position.count, polygons * 4)
        }
        let triangles =
          geometry instanceof T.PlaneGeometry
            ? 2 * geometry.parameters.widthSegments * geometry.parameters.heightSegments
            : geometry.attributes.position.count - 2 * polygons
        // Each newspaper batches a fixed sheet and a curling one. Both
        // sheets have twelve rows, with a narrower grid at the far end.
        if (['laundry', 'collector', 'hall', 'landing'].includes(name) && m.name === 'Atmosphere • newsprint') {
          const columns = { collector: 9, hall: 12, landing: 12 }[name] ?? (m.material.uniforms.param.value === 0 ? 24 : 18)
          assert.equal(geometry.attributes.position.count, 2 * 13 * (columns + 1))
          triangles = 2 * 12 * columns * 2
        }
        assert.equal(geometry.index.count, triangles * 3, m.name + ' in ' + name)
      }
    }
    const p = room.doors[0].arrival
    const player = {
      illuminate(color, power, x, y) {
        assert.ok([...color.toArray(), power, x, y].every(Number.isFinite), name)
      },
    }
    draw(1, p, player, 2, false)
    const state = () =>
      layers.map((m) => [m.material.uniforms.time.value, m.material.uniforms.amount?.value])
    const before = state()
    draw(2, p, player, 2, false)
    assert.notDeepEqual(state(), before, name)
    const paused = state()
    draw(4, p, player, 2, true)
    assert.deepEqual(state(), paused, name)
  }
})

test('The bowling lounge bulbs follow the painted cables and hold their glow on pause', () => {
  const scene = new T.Scene()
  const room = locations.bowling
  const draw = atmosphere(scene, new T.Texture(), 'bowling', room)
  const bulbs = scene.getObjectsByProperty('name', 'Atmosphere • boothBulbs')
  assert.equal(bulbs.length, 1)
  const { geometry, material } = bulbs[0]
  const { position, uv } = geometry.attributes
  assert.equal(position.count, 27 * 4)
  assert.equal(geometry.index.count, 27 * 6)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  // Check the left socket, the loop, the lowest bulb and the right end.
  // Each patch extends farther below the bulb than above it.
  for (const [index, x, y] of [[0, 754.3, 315.1], [14, 771, 385.1], [22, 848.2, 411], [26, 895.6, 394.8]]) {
    for (let i = index * 4; i < index * 4 + 4; i++) {
      assert.ok(Math.abs(position.getX(i) + 512 - x - 38 * (uv.getX(i) - 0.5)) < 0.001)
      assert.ok(Math.abs(position.getZ(i) * sin + 700 - y - 60 * (uv.getY(i) - 0.3)) < 0.001)
    }
  }
  const time = (t, reduced) => {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    return material.uniforms.time.value
  }
  assert.notEqual(time(1, false), time(2, false))
  assert.equal(time(5, true), 2)
})

test('The Hidden Passage keeps each candle on its wick and stills the shelf lights with the flames', () => {
  const scene = new T.Scene()
  const room = locations.passage
  const draw = atmosphere(scene, new T.Texture(), 'passage', room)
  const { geometry, material } = scene.getObjectByName('Atmosphere • passageWicks')
  const { position, uv } = geometry.attributes
  assert.equal(position.count, 44)
  assert.equal(geometry.index.count, 66)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilWriteMask, 0)
  // Left stand, bookcase foot, upper shelf and icon. Each centre is the
  // base of a flame, including where the floor falls away at the steps.
  for (const [index, x, y] of [[0, 185.6, 426], [1, 335.1, 393], [5, 556.2, 164.8], [10, 107.3, 441.2]]) {
    for (let i = index * 4; i < index * 4 + 4; i++) {
      assert.ok(Math.abs(position.getX(i) + 512 - x - 44 * (uv.getX(i) - 0.5)) < 0.001)
      assert.ok(Math.abs(position.getZ(i) * sin + 700 - y - 52 * (uv.getY(i) - 0.5)) < 0.001)
    }
  }
  const lamps = scene.getObjectsByProperty('name', 'Atmosphere • lamp')
  const sample = (t, reduced) => {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    return lamps.map((lamp) => lamp.material.uniforms.amount.value)
  }
  const first = sample(1, false)
  assert.ok(first.length >= 2)
  const icon = scene.getObjectByName('Atmosphere • iconLight')
  const notice = scene.getObjectByName('Atmosphere • passageNotice')
  const wick = scene.getObjectByName('Atmosphere • passageWicks')
  // Adding the notice must not rephase the existing doorway lights.
  assert.deepEqual(lamps.slice(-4).map((lamp) => lamp.material.uniforms.phase.value),
    [11, 12, 13, 14].map((index) => index * 1.73))
  assert.ok(icon.renderOrder < notice.renderOrder)
  assert.ok(notice.renderOrder < wick.renderOrder)
  assert.equal(notice.material.uniforms.time, material.uniforms.time)
  assert.equal(notice.material.stencilFuncMask, 1)
  assert.equal(notice.material.stencilRef, 0)
  assert.equal(notice.material.stencilWriteMask, 0)
  // Include the pinned corner, raised hem, and candlestick foot.
  const corners = notice.geometry.attributes.position
  const bounds = Array.from({ length: 4 }, (_, i) => ground(new T.Vector3().fromBufferAttribute(corners, i)))
  for (const [x, y] of [[149, 336], [172, 382], [185.6, 444]]) {
    assert.ok(bounds.some((p) => p.x < x && p.y < y))
    assert.ok(bounds.some((p) => p.x > x && p.y > y))
  }
  assert.equal(icon.material.stencilFuncMask, 1)
  assert.equal(icon.material.uniforms.time, material.uniforms.time)
  const heat = () => icon.material.uniforms.amount.value
  const air = 1 + (107.3 - 335) * 0.004
  const pulse = 0.87 + 0.22 * Math.sin(6.3 * air) + 0.13 * Math.sin(13.7 * air + 107.3)
  assert.ok(Math.abs(heat() - 0.22 * pulse) < 1e-6)
  const steady = heat()
  assert.deepEqual(sample(3, true), first)
  assert.equal(heat(), steady)
  assert.equal(material.uniforms.time.value, 1)
  assert.notDeepEqual(sample(4, false), first)
  assert.notEqual(heat(), steady)
  assert.equal(material.uniforms.time.value, 4)
})

test('The candle moth banks over the passage shelves and pauses with its wingbeat', () => {
  const scene = new T.Scene()
  const room = locations.passage
  const draw = atmosphere(scene, new T.Texture(), 'passage', room)
  const moth = scene.getObjectByName('Atmosphere • candleMoth')
  const wick = scene.getObjectByName('Atmosphere • passageWicks')
  const { time, param } = moth.material.uniforms
  assert.equal(time, wick.material.uniforms.time)
  assert.equal(moth.material.stencilFuncMask, 1)
  assert.equal(moth.material.stencilRef, 0)
  assert.equal(moth.material.stencilWriteMask, 0)
  moth.geometry.computeBoundingSphere()
  const sample = (t, reduced) => {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    const { x, y } = ground(moth.geometry.boundingSphere.center.clone().add(moth.position))
    return [x, y, param.value, time.value]
  }
  const flight = Array.from({ length: 120 }, (_, i) => sample(i / 10, false))
  assert.ok(flight.every(([x, y]) => x > 503 && x < 560 && y > 123 && y < 180))
  assert.ok(flight.some(([x, , bank]) => x < 520 && bank > 0))
  assert.ok(flight.some(([x, , bank]) => x > 542 && bank < 0))
  assert.deepEqual(sample(13, true), flight.at(-1))
  assert.deepEqual(sample(16, true), flight.at(-1))
  assert.notEqual(sample(17, false)[0], flight.at(-1)[0])
})

test('Night Reception carries the ballroom light onto the runner and freezes the moth with the glass', () => {
  const scene = new T.Scene()
  const room = locations.reception
  const draw = atmosphere(scene, new T.Texture(), 'reception', room)
  const { geometry, material } = scene.getObjectByName('Atmosphere • imperial')
  const { position } = geometry.attributes
  assert.equal(position.count, 8)
  assert.equal(geometry.index.count, 12)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  // The door frame ends before the first strip of light on the boards.
  const row = (i) => position.getZ(i) * sin + 700 - 0.38 * (position.getX(i) + 512 - 677)
  assert.ok(Math.abs(row(2) - row(3)) < 0.001)
  assert.ok(row(2) < row(4))
  assert.ok(Math.abs(row(4) - 232) < 0.001 && Math.abs(row(5) - 232) < 0.001)
  assert.ok(row(6) > 340 && row(7) > 340)
  const motes = scene.getObjectByName('Atmosphere • suspended particles')
  const sample = (t, reduced) => {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    assert.equal(motes.material.uniforms.time.value, material.uniforms.time.value)
    return material.uniforms.time.value
  }
  assert.equal(sample(1, false), 1)
  assert.equal(sample(3, true), 1)
  assert.equal(sample(5, false), 5)
})

test('Hotel moths share the dust draw, actor mask and paused wake as the camera zooms', () => {
  for (const [id, count] of [['suite', 2], ['ballroom', 9], ['reception', 4]]) {
    const scene = new T.Scene()
    const room = locations[id]
    const draw = atmosphere(scene, new T.Texture(), id, room)
    const clouds = scene.children.filter((item) => item.name === 'Atmosphere • suspended particles')
    assert.equal(clouds.length, 1)
    const [{ geometry, material }] = clouds
    const { position } = geometry.attributes
    const modes = Array.from({ length: position.count }, (_, i) => position.getZ(i))
    assert.equal(modes.filter((mode) => mode === 3).length, count)
    assert.ok(modes.includes(0))
    assert.equal(material.stencilFunc, T.EqualStencilFunc)
    assert.equal(material.stencilFuncMask, 1)
    assert.equal(material.stencilRef, 0)
    assert.equal(material.stencilWriteMask, 0)
    const { time, pixels, eddies } = material.uniforms
    const p = room.doors[0].arrival
    const coat = { illuminate() {} }
    draw(1, p, coat, 1, false)
    draw(1.2, { ...p, x: p.x + 22 }, coat, 1, false)
    const wake = eddies.value.map((e) => e.clone())
    assert.ok(wake[0].z > 0)
    draw(6, p, coat, 2, true)
    assert.equal(time.value, 1.2)
    assert.equal(pixels.value, 2)
    assert.deepEqual(eddies.value, wake)
  }
})

test('The route past the ice cream cart stays in front of both painted faces', () => {
  const panels = foreground('promenade').filter(({ points }) => points.some((p) => p.x === 537 && p.y === 402))
  assert.equal(panels.length, 2)
  const start = point(417, 373)
  const route = [start, ...locations.promenade.navigation.route(start, point(604, 425))]
  assert.ok(route.length > 1)
  for (const { points } of panels) {
    const edge = points.filter((p) => Math.abs(p.h) < 0.001).sort((a, b) => a.x - b.x)
    assert.equal(edge.length, 2)
    const [left, right] = edge
    const floor = (x) => left.y + (right.y - left.y) * (x - left.x) / (right.x - left.x)
    for (const p of points) assert.ok(Math.abs(p.y + cos * p.h - floor(p.x)) < 0.001)
    for (let x = left.x; x <= right.x; x++) {
      const i = route.findIndex((p) => p.x >= x)
      assert.ok(i > 0)
      const a = route[i - 1], b = route[i]
      const y = a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x)
      assert.ok(y - floor(x) >= 6, 'coat intersects the cart at x=' + x)
    }
  }
})

test('The hive window shadow follows the rug, leaves the porter clear and holds under reduced motion', () => {
  const scene = new T.Scene()
  const room = locations.beekeeper
  const draw = atmosphere(scene, new T.Texture(), 'beekeeper', room)
  const rug = scene.getObjectByName('Atmosphere • hiveRug')
  const { time } = rug.material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere • stoveKettle').material.uniforms.time)
  assert.equal(rug.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(rug.material.stencilRef, 0)
  const pos = rug.geometry.attributes.position
  assert.equal(pos.count, 4)
  // Both long edges must recede at the angle of the woven border.
  for (const [l, r] of [[0, 1], [3, 2]]) {
    const slope = sin * (pos.getZ(r) - pos.getZ(l)) / (pos.getX(r) - pos.getX(l))
    assert.ok(Math.abs(slope - 0.575) < 0.01)
  }
  for (const [t, reduced, expected] of [[2, false, 2], [6, true, 2], [9, false, 9]]) {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    assert.equal(time.value, expected)
  }
})

test('Reception light follows both edges of the cloakroom door and holds on reduced motion', () => {
  const scene = new T.Scene()
  const room = locations.cloakroom
  const draw = atmosphere(scene, new T.Texture(), 'cloakroom', room)
  const fan = scene.getObjectByName('Atmosphere • mothFan')
  const sill = scene.getObjectByName('Atmosphere • mothSill')
  const { time } = fan.material.uniforms
  for (const [mesh, centre] of [[fan, 185], [sill, 383.5]]) {
    const { uniforms, stencilFuncMask, stencilRef } = mesh.material
    assert.equal(uniforms.time, time)
    assert.equal(uniforms.phase.value, 0)
    assert.equal(uniforms.speed.value, 1)
    assert.equal(stencilFuncMask, 1)
    assert.equal(stencilRef, 0)
    const corners = mesh.geometry.attributes.position
    for (let i = 0; i < 2; i++) {
      const a = ground(new T.Vector3().fromBufferAttribute(corners, i))
      const b = ground(new T.Vector3().fromBufferAttribute(corners, 3 - i))
      assert.ok(Math.abs((a.y + b.y) / 2 - centre + 0.56 * (a.x - 130.8)) < 0.05)
    }
  }
  for (const [t, reduced, expected] of [[2, false, 2], [6, true, 2], [9, false, 9]]) {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced, { scarf: t > 2 })
    assert.equal(time.value, expected)
    assert.ok(fan.visible && sill.visible)
  }
})

test('The cloakroom moth stays on the door glass and pauses with the coat rack', () => {
  const scene = new T.Scene()
  const room = locations.cloakroom
  const draw = atmosphere(scene, new T.Texture(), 'cloakroom', room)
  const pane = scene.getObjectByName('Atmosphere • mothGlass')
  const { time } = pane.material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere • coatCheck').material.uniforms.time)
  assert.equal(pane.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(pane.material.stencilRef, 0)
  const pos = pane.geometry.attributes.position
  const corners = [[589, 191], [622, 191], [622, 233], [589, 233]]
  assert.equal(pos.count, corners.length)
  corners.forEach(([x, y], i) => {
    assert.ok(Math.abs(pos.getX(i) + 512 - x) < 0.001)
    assert.ok(Math.abs(pos.getZ(i) * sin + 700 - y) < 0.001)
  })
  for (const [t, reduced, expected] of [[2, false, 2], [6, true, 2], [9, false, 9]]) {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced, { scarf: t > 2 })
    assert.equal(time.value, expected)
  }
})

test('Cinema lettering follows the lintel and holds its reflection in reduced motion', () => {
  const scene = new T.Scene()
  const room = locations.neon
  const draw = atmosphere(scene, new T.Texture(), 'neon', room)
  const plate = scene.getObjectByName('Atmosphere • cinemaPlate')
  const { time } = plate.material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere • posterGlass').material.uniforms.time)
  assert.equal(plate.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(plate.material.stencilRef, 0)
  const pos = plate.geometry.attributes.position
  assert.equal(pos.count, 4)
  // Both long edges must recede at the angle of the painted frame.
  for (const [l, r] of [[0, 1], [3, 2]]) {
    const slope = sin * (pos.getZ(r) - pos.getZ(l)) / (pos.getX(r) - pos.getX(l))
    assert.ok(Math.abs(slope - 0.5) < 0.01)
  }
  for (const [t, reduced, expected] of [[2, false, 2], [6, true, 2], [9, false, 9]]) {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    assert.equal(time.value, expected)
  }
})

test('The steam sign stays inside the sloping board above the bathhouse entrance and pauses with the promenade', () => {
  const scene = new T.Scene()
  const room = locations.promenade
  const draw = atmosphere(scene, new T.Texture(), 'promenade', room)
  const sign = scene.getObjectByName('Atmosphere • bathSign')
  const { time } = sign.material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere • lamps').material.uniforms.time)
  assert.equal(sign.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(sign.material.stencilRef, 0)
  const corners = sign.geometry.attributes.position
  assert.equal(corners.count, 4)
  for (let i = 0; i < 4; ++i) {
    const x = corners.getX(i) + 512
    const y = corners.getZ(i) * sin + 700
    const top = 364 - .426 * (x - 729)
    assert.ok(x > 728.8 && x < 750.9 && y > top && y < top + 7.4)
  }
  for (const [t, reduced, expected] of [[3, false, 3], [6, true, 3], [8, false, 8]]) {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    assert.equal(time.value, expected)
  }
})

test('The cart glass follows the shop bulbs and freezes with them behind the porter', () => {
  const scene = new T.Scene()
  const room = locations.promenade
  const draw = atmosphere(scene, new T.Texture(), 'promenade', room)
  const glass = scene.getObjectByName('Atmosphere • cornetGlass')
  const lamps = scene.getObjectByName('Atmosphere • lamps')
  const { material, geometry } = glass
  const { time, speed, phase } = material.uniforms
  assert.equal(time, lamps.material.uniforms.time)
  assert.equal(speed.value, lamps.material.uniforms.speed.value)
  assert.equal(phase.value, lamps.material.uniforms.phase.value)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  const corners = geometry.attributes.position
  assert.equal(corners.count, 4)
  // Both glass uprights have to fit within the sloping patch.
  for (const [x, y] of [[510.5, 348.7], [540.7, 366], [506, 364], [536, 381]]) {
    const u = (x - 512 - corners.getX(0)) / (corners.getX(1) - corners.getX(0))
    const top = 700 + sin * ((1 - u) * corners.getZ(0) + u * corners.getZ(1))
    assert.ok(u > 0 && u < 1 && y > top && y < top + sin * (corners.getZ(3) - corners.getZ(0)))
  }
  const sample = (t, reduced) => {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    return time.value
  }
  assert.equal(sample(8, false), 8)
  assert.equal(sample(9, true), 8)
  assert.equal(sample(10, false), 10)
})

test('Harvest Exchange keeps both lamp rims aligned and stops the moth under reduced motion', () => {
  const scene = new T.Scene()
  const room = locations.harvest
  const draw = atmosphere(scene, new T.Texture(), 'harvest', room)
  const shades = scene.children.filter((m) => m.name === 'Atmosphere • pearShade')
  assert.equal(shades.length, 1)
  const { geometry, material } = shades[0]
  const { position, uv } = geometry.attributes
  assert.equal(position.count, 8)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  for (let i = 0; i < position.count; i++) {
    const [x, y] = i < 4 ? [433.5, 164.5] : [571.4, 113.5]
    assert.ok(Math.abs(position.getX(i) + 512 - x - (uv.getX(i) - 0.5) * 118) < 0.001)
    assert.ok(Math.abs(position.getZ(i) * sin + 700 - y - (uv.getY(i) * 106 - 17)) < 0.001)
  }
  const sample = (t, reduced) => {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    return material.uniforms.time.value
  }
  assert.equal(sample(2, false), 2)
  assert.equal(sample(4, true), 2)
  assert.equal(sample(5, false), 5)
})

test('Aquarium light holds on the parquet while the passing shoe still shades it', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'restaurant', locations.restaurant)
  const floor = scene.getObjectByName('Atmosphere • tankParquet').material
  const glass = scene.getObjectByName('Atmosphere • aquarium').material
  assert.equal(floor.stencilWrite, true)
  assert.equal(floor.stencilFunc, T.EqualStencilFunc)
  assert.equal(floor.stencilFuncMask, 1)
  assert.equal(floor.stencilRef, 0)
  assert.equal(floor.uniforms.time, glass.uniforms.time)
  const player = { illuminate() {} }
  for (const [t, x, y, reduced] of [
    [2, 647, 355, false],
    [4, 669, 342, true],
    [6, 679, 331, true],
    [8, 666, 343, false],
  ]) {
    draw(t, { x, y, h: 0 }, player, 1.4, reduced)
    assert.equal(floor.uniforms.time.value, reduced ? 2 : t)
    assert.deepEqual(floor.uniforms.contactPoint.value.toArray(), [x, y])
  }
})

test('The restaurant aquarium folds at the painted corner and holds both panes together', () => {
  const scene = new T.Scene()
  const room = locations.restaurant
  const draw = atmosphere(scene, new T.Texture(), 'restaurant', room)
  const panes = scene.children.filter((m) => m.name === 'Atmosphere • aquarium')
  assert.equal(panes.length, 1)
  const { geometry, material } = panes[0]
  const { position, uv } = geometry.attributes
  const front = new Set(), side = new Set()
  for (let i = 0; i < geometry.index.count; i += 3) {
    const indices = Array.from(geometry.index.array.slice(i, i + 3))
    const pane = indices.every((n) => uv.getX(n) <= 1) ? front : side
    if (pane === side) assert.ok(indices.every((n) => uv.getX(n) >= 1))
    indices.forEach((n) => pane.add(n))
  }
  assert.equal(front.size, 4)
  assert.equal(side.size, 4)
  const seam = [...front].filter((n) => side.has(n))
  assert.equal(seam.length, 2)
  for (const n of seam) {
    assert.equal(uv.getX(n), 1)
    assert.equal(position.getX(n) + 512, 716)
    assert.ok(Math.abs(position.getZ(n) * sin + 700 - (284 + 23 * uv.getY(n))) < 0.001)
  }
  const time = material.uniforms.time
  function sample(t, reduced) {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    return time.value
  }
  assert.equal(sample(2.14, false), 2.14)
  assert.equal(sample(7.2, true), 2.14)
  assert.equal(sample(8, false), 8)
})

test('The side door keeps its boards until he has taken them off', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'lobby', locations.lobby)
  const door = scene.children.filter((m) => m.name === 'Atmosphere • blackout')
  assert.equal(door.length, 1)
  const frame = (dressed) => draw(1, { x: 600, y: 640, h: 0 }, { illuminate() {} }, 2, true, dressed)
  const bare = () => door[0].material.uniforms.param.value
  frame()
  assert.equal(bare(), 0)
  frame({ bare: true })
  assert.equal(bare(), 1)
  // Another night, begun again from the beginning.
  frame({ bare: false })
  assert.equal(bare(), 0)
})

test('Both boarding reflections keep the lamp rhythm and freeze with Platform Nine', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'platform', locations.platform)
  const pools = scene.getObjectByName('Atmosphere • boardingPool')
  const lights = scene.getObjectsByProperty('name', 'Atmosphere • lamp')
  const u = pools.material.uniforms
  assert.equal(pools.geometry.attributes.position.count, 8)
  const indices = pools.geometry.index.array
  assert.equal(indices.length, 12)
  assert.ok(indices.slice(0, 6).every((i) => i < 4))
  assert.ok(indices.slice(6).every((i) => i >= 4 && i < 8))
  assert.equal(pools.material.stencilFuncMask, 1)
  assert.equal(pools.material.stencilRef, 0)
  assert.equal(pools.material.stencilWriteMask, 0)
  const doorLights = lights.filter((light) => {
    const x = light.geometry.attributes.position.getX(0) + 512
    return x === 534 || x === 629
  })
  assert.equal(doorLights.length, 2)
  function frame(t, expected, reduced = false) {
    draw(t, { x: 535, y: 310, h: 0 }, { illuminate() {} }, 2, reduced)
    assert.ok(Math.abs(u.param.value - expected) < 1e-6)
    for (const lamp of doorLights) {
      const lens = lamp.material.uniforms
      assert.equal(u.time, lens.time)
      assert.ok(Math.abs(lens.amount.value - 0.61 * u.param.value) < 1e-6)
    }
  }
  frame(2.8, 0)
  frame(3.18, 1)
  frame(3.48, 1, true)
  assert.equal(u.time.value, 3.18)
  frame(3.48, 0)
  frame(3.78, 1)
  frame(4.1, 0)
  frame(21.06, 0.5)
})

test('The platform signal needs its bulb while the amber hand lamp follows the guard', () => {
  const scene = new T.Scene()
  const lantern = new T.Group()
  lantern.name = 'Departure signal'
  lantern.add(new T.PointLight(0xff962c, 170))
  scene.add(lantern)
  const draw = atmosphere(scene, new T.Texture(), 'platform', locations.platform)
  const frame = (dressed) => draw(1, { x: 460, y: 265, h: 0 }, { illuminate() {} }, 2, true, dressed)
  const find = (name) => scene.getObjectByName('Atmosphere • ' + name)
  const glass = find('ferryGlass'), paving = find('ferryPaving')
  const lens = find('handSignal'), trace = find('amberTrace')
  frame()
  assert.ok(!glass.visible && !paving.visible)
  assert.ok(lens.visible && trace.visible)
  const initial = lens.position.clone(), mirrored = trace.position.clone()
  lantern.position.set(3, 14, 0)
  frame({ greenLamp: true })
  assert.ok(glass.visible && paving.visible)
  assert.equal(paving.material.stencilFuncMask, 1)
  assert.equal(lens.position.x - initial.x, 3)
  assert.equal(trace.position.x - mirrored.x, 3)
  assert.ok(Math.abs(trace.position.z - mirrored.z - 14 * cos / sin) < 1e-6)
  assert.equal(trace.position.y, 0)
  frame({ greenLamp: false })
  assert.ok(!glass.visible && !paving.visible)
  assert.ok(lens.visible && trace.visible)
})

test('Ripples follow the flood outline and stop at dry or elevated floors', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'storage', locations.storage)
  const player = { illuminate() {} }
  const count = () =>
    scene.children.filter((m) => m.material.stencilRef === 2 && m.material.stencilFuncMask === 3 && m.visible)
      .length
  const p = { x: 480, y: 575, h: 0 }
  assert.ok(wetFloor('bathhouse', { x: 496, y: 293, h: 0 }))
  assert.ok(!wetFloor('bathhouse', { x: 718, y: 330, h: 0 }))
  assert.ok(wetFloor('storage', p))
  assert.ok(!wetFloor('storage', { ...p, h: 147 }))
  assert.ok(!wetFloor('junction', { x: 150, y: 409, h: 0 }))
  assert.ok(wetFloor('junction', { x: 426, y: 315, h: 0 }))
  draw(1, p, player, 1, false)
  assert.equal(count(), 0)
  player.footfall = { ...p, y: 590 }
  draw(1.3, p, player, 1, false)
  assert.equal(count(), 1)
  draw(1.5, { ...p, y: 585 }, player, 1, false)
  assert.equal(count(), 1)
  player.footfall = { ...p, h: 147 }
  draw(1.6, p, player, 1, false)
  assert.equal(count(), 1)
  draw(2.4, { ...p, y: 590 }, player, 1, false)
  assert.equal(count(), 0)
})

test('Kitchen curtains hold at the rail, billow without stretching and pause with the room', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'minute', locations.minute)
  const panels = scene.children.filter((m) => m.name === 'Atmosphere • gingham')
  assert.equal(panels.length, 2)
  const frame = (time, paused = false) => draw(time, { x: 280, y: 364, h: 0 }, { illuminate() {} }, 2, paused)
  const a = new T.Vector3(),
    b = new T.Vector3()
  const travel = panels.map(({ geometry }) => {
    const stride = geometry.parameters.widthSegments + 1
    const pos = geometry.attributes.position
    const original = pos.clone()
    const length = (attr, i) =>
      a.fromBufferAttribute(attr, i).distanceTo(b.fromBufferAttribute(attr, i - stride))
    let min = Infinity,
      max = -Infinity
    for (let t = 0; t < 24; t += 0.25) {
      frame(t)
      for (let j = 0; j < stride; j++)
        assert.ok(a.fromBufferAttribute(pos, j).equals(b.fromBufferAttribute(original, j)))
      for (let i = stride; i < pos.count; i++) {
        assert.ok(Math.abs(length(pos, i) - length(original, i)) < 0.001)
      }
      const x = pos.getX(pos.count - stride)
      min = Math.min(x, min)
      max = Math.max(x, max)
    }
    const paused = pos.array.slice()
    frame(32, true)
    assert.deepEqual(pos.array, paused)
    return max - min
  })
  assert.ok(travel[0] > 14 && travel[0] < 30)
  assert.ok(travel[1] > 2 && travel[1] < 7)
})

function testFigure(scene, finish) {
  const root = new T.Group()
  scene.add(root)
  const material = new T.MeshStandardMaterial()
  material.userData.actorFinish = finish
  const body = new T.Mesh(new T.BufferGeometry(), material)
  root.add(body)
  const head = new T.Group()
  body.add(head)
  head.userData.castsOnClothes = true
  head.position.y = 39
  return {
    root,
    head,
    compile() {
      const shader = { ...T.ShaderLib.standard, uniforms: {} }
      material.onBeforeCompile(shader)
      assert.match(shader.fragmentShader, /reflectedLight.directDiffuse=relight/)
      assert.doesNotMatch(shader.fragmentShader, /#include <lights_fragment_begin>/)
      return shader.uniforms
    },
  }
}

test('The harbour tug crosses behind the piano, pauses with the water and resets out of view', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'penthouse', locations.penthouse)
  const layer = (name) => scene.getObjectByName('Atmosphere • ' + name)
  const tug = layer('harbourTug')
  const { phase, param, time } = tug.material.uniforms
  const at = (t, reduced = false) => {
    draw(t, { x: 305, y: 369, h: 118 }, { illuminate() {} }, 1.5, reduced)
    return phase.value
  }
  assert.equal(param, layer('harbourSky').material.uniforms.param)
  const first = at(0)
  assert.ok(tug.visible && first > 200 && first < 226)
  const channel = at(8)
  assert.ok(channel < 180 && channel > 140)
  assert.equal(at(19, true), channel)
  assert.equal(time.value, 8)
  assert.ok(at(29) < 63 && !tug.visible)
  assert.ok(at(30) > 238 && !tug.visible)
  assert.equal(at(36), first)
  assert.ok(tug.visible)
})

test('Penthouse windows share both lightning pulses and the hearth lights only the upper walkway', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const room = locations.penthouse
  const draw = atmosphere(scene, new T.Texture(), 'penthouse', room)
  const { sourceCount, sources } = porter.compile()
  const layer = (name) => scene.getObjectByName('Atmosphere • ' + name)
  const panes = layer('harbourSky')
  const piano = layer('pianoLid')
  const shade = layer('pianoLamp')
  assert.equal(shade.material.stencilFuncMask, 1)
  const floor = layer('harbourParquet')
  const rail = layer('loungeRail')
  const glow = layer('fireReturn')
  const storm = panes.material.uniforms.param
  const heat = glow.material.uniforms.param
  assert.equal(heat, layer('marbleHearth').material.uniforms.param)
  assert.equal(floor.material.stencilFuncMask, 5)
  assert.equal(floor.material.stencilRef, 4)
  for (const mesh of [rail, piano, shade, floor]) assert.equal(mesh.material.uniforms.param, storm)
  const at = (time, reduced = false, p = { x: 340, y: 367, h: 118 }) => {
    porter.root.position.set(...world(p))
    draw(time, p, { illuminate() {} }, 1.5, reduced)
    for (const mesh of [rail, floor, glow]) {
      assert.deepEqual(mesh.material.uniforms.contactPoint.value.toArray(), [p.x, p.y])
    }
    assert.ok(shade.visible)
    for (const mesh of [panes, piano]) assert.equal(mesh.visible, storm.value > 0.0001)
    const beam = {}
    for (let i = 0; i < 12 * sourceCount.value; i += 12) {
      const data = sources.value
      if (data[i + 7] === 1) beam[data[i]] = Math.max(data[i + 4], data[i + 5], data[i + 6])
    }
    return beam
  }
  const rest = at(3)[327]
  assert.equal(storm.value, 0)
  const strike = at(4.275)[327]
  assert.ok(strike > rest + 0.4)
  assert.equal(storm.value, 1)
  assert.equal(at(4.59)[327], rest)
  const echo = at(5.255)[327]
  assert.ok(echo > rest && echo < strike)
  assert.ok(Math.abs(storm.value - 0.69) < 1e-6)
  assert.equal(at(5.3, true)[327], rest)
  assert.equal(storm.value, 0)
  const table = { x: 243, y: 564, h: 0 }
  const candles = layer('diningTapers').material
  assert.equal(candles.stencilFuncMask, 1)
  const gleam = at(1.2, false, table)[262]
  assert.ok(gleam > 0)
  const pulse = candles.uniforms.param.value
  assert.equal(at(2.7, true, table)[262], gleam)
  assert.equal(candles.uniforms.param.value, pulse)
  assert.notEqual(at(2.7, false, table)[262], gleam)
  assert.notEqual(candles.uniforms.param.value, pulse)
  assert.equal(at(2.7, false, { x: 305, y: 369, h: 118 })[262] ?? 0, 0)
  const hearth = { x: 580, y: 361, h: 118 }
  const level = at(2, false, hearth)[591]
  const frozen = heat.value
  assert.equal(at(4.275, true, hearth)[591], level)
  assert.equal(heat.value, frozen)
  assert.notEqual(at(2.3, false, hearth)[591], level)
  assert.equal(at(4.275, false, { x: 362, y: 562, h: 0 })[591] ?? 0, 0)
})

test('The dining fire, its marble reflection and its halo pause together below the upper grate', () => {
  const scene = new T.Scene()
  const p = { x: 329, y: 523, h: 0 }
  const draw = atmosphere(scene, new T.Texture(), 'penthouse', locations.penthouse)
  const lower = scene.getObjectByName('Atmosphere • diningHearth').material
  const upper = scene.getObjectByName('Atmosphere • marbleHearth').material
  const lamps = scene.getObjectsByProperty('name', 'Atmosphere • lamp')
  const at = (time, reduced = false) => {
    draw(time, p, { illuminate() {} }, 1.5, reduced)
    const heat = lower.uniforms.param.value
    assert.ok(heat > 0 && lamps.some((m) => m.material.uniforms.amount.value === 0.24 * heat))
    return [heat, lower.uniforms.time.value]
  }
  assert.equal(lower.stencilFuncMask, 1)
  const start = at(1.2)
  assert.notEqual(start[0], upper.uniforms.param.value)
  assert.deepEqual(at(2.7, true), start)
  assert.notEqual(at(2.7)[0], start[0])
})

test('The equipment gallery carries the identification signal and the storm across glass, metal and coat', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'transmitter', locations.transmitter)
  const { sourceCount, sources } = porter.compile()
  const panes = scene.getObjectsByProperty('name', 'Atmosphere • rain')
  const layer = (name) => scene.getObjectByName('Atmosphere • ' + name).material
  const tubes = layer('galleryTubes')
  const tiles = layer('galleryTiles')
  assert.equal(panes.length, 3)
  for (const pane of panes) {
    assert.equal(pane.material.defines.RELAY_RAIN, 1)
    assert.equal(pane.material.uniforms.param, tubes.uniforms.lightning)
  }
  assert.equal(tubes.stencilFuncMask, 1)
  assert.equal(tiles.stencilFuncMask, 5)
  assert.equal(tiles.stencilRef, 4)
  assert.equal(tiles.uniforms.contactPoint, tubes.uniforms.contactPoint)
  const at = (time, x = 400, y = 171, reduced = false, h = 78) => {
    const p = { x, y, h }
    porter.root.position.set(...world(p))
    draw(time, p, { illuminate() {} }, 1.5, reduced)
    assert.deepEqual(tubes.uniforms.contactPoint.value.toArray(), [x, y])
    for (const material of [tubes, tiles]) {
      assert.equal(material.uniforms.param.value, layer('relayBank').uniforms.param.value)
      assert.equal(material.uniforms.phase.value, layer('relayGlass').uniforms.phase.value)
    }
    const beams = {}
    for (let i = 0; i < sourceCount.value * 12; i += 12) {
      const data = sources.value
      if (data[i + 7] === 1) beams[data[i]] = Math.max(data[i + 4], data[i + 5], data[i + 6])
    }
    return beams
  }
  const dim = at(1.65)
  assert.ok(at(0.145)[390] > dim[390] + 0.08)
  assert.ok(at(7.22)[323] > dim[323] + 0.12)
  assert.equal(tubes.uniforms.lightning.value, 1)
  const held = at(8.05, 400, 171, true)
  assert.equal(tubes.uniforms.lightning.value, 0)
  assert.equal(held[323], dim[323])
  assert.deepEqual(at(12.145, 400, 171, true), held)
  assert.ok(at(0.455, 525, 261)[531] > at(1.65, 525, 261)[531] + 0.09)
  assert.deepEqual(at(0.455, 228, 422, false, 0), {})
})

test('A nearby step dislodges plaster once, with no delayed burst after reduced motion', () => {
  function visit() {
    const scene = new T.Scene()
    const draw = atmosphere(scene, new T.Texture(), 'corner', locations.corner)
    const patch = scene.getObjectByName('Atmosphere • loosePlaster')
    const p = { x: 554, y: 367, h: 0 }
    assert.equal(patch.visible, false)
    assert.equal(patch.material.stencilFuncMask, 1)
    assert.equal(patch.material.stencilWriteMask, 0)
    return (time, footfall, reduced = false) => {
      draw(time, p, { footfall, illuminate() {} }, 1, reduced)
      return patch.visible ? patch.material.uniforms.param.value : null
    }
  }
  const at = visit()
  const near = { x: 566, y: 381, h: 0 }
  assert.equal(at(0), null)
  assert.equal(at(1, { x: 312, y: 356, h: 0 }), null)
  assert.equal(at(2, near), 0)
  assert.equal(at(2.25, near), 0.25)
  assert.equal(at(2.75, { ...near }), 0.75)
  assert.equal(at(3.5, near), 1.5)
  assert.equal(at(4.5, near), null)
  assert.equal(at(22, { ...near }), null)
  const quiet = visit()
  assert.equal(quiet(0, near, true), null)
  assert.equal(quiet(0.5, near), null)
  const cancel = visit()
  assert.equal(cancel(2, near), 0)
  assert.equal(cancel(2.4, near, true), null)
  assert.equal(cancel(2.7, near), null)
})

test('Colour Kitchen tap sheds two drops, rests between pairs and disappears with reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'colour', locations.colour)
  const tap = scene.getObjectByName('Atmosphere • rinseTap')
  const { param } = tap.material.uniforms
  assert.ok(tap.renderOrder > scene.getObjectByName('Atmosphere • stained').renderOrder)
  assert.equal(tap.material.stencilFuncMask, 1)
  assert.equal(tap.material.stencilRef, 0)
  assert.equal(tap.material.stencilWriteMask, 0)
  const at = (t, reduced = false) => {
    draw(t, { x: 504, y: 353, h: 0 }, { illuminate() {} }, 1, reduced)
    return tap.visible ? param.value : null
  }
  assert.equal(at(0), null)
  assert.ok(at(1.1) < 0)
  assert.equal(at(1.3), 0)
  assert.ok(at(1.56) > 0)
  assert.equal(at(1.56, true), null)
  assert.equal(at(3), null)
  assert.equal(at(4.6), 0)
  assert.equal(at(7.5), null)
  assert.ok(Math.abs(at(10.1) ?? 1) < 1e-6)
})

test('Skate Hire varnish follows the runner, collar and both hands in desk space', () => {
  const scene = new T.Scene()
  const petra = new T.Group()
  const boot = new T.Group()
  boot.name = 'Rental no. 26'
  const hands = [new T.Group(), new T.Group()]
  for (const hand of hands) hand.name = 'Fingers'
  scene.add(petra)
  petra.add(boot, ...hands)
  petra.position.set(...world({ x: 300, y: 214, h: 44.5 }))
  boot.position.y = 8
  hands[0].position.set(-6, 15, 0)
  hands[1].position.set(6, 19, 0)
  const draw = atmosphere(scene, new T.Texture(), 'skates', locations.skates)
  const { material } = scene.getObjectByName('Atmosphere • hireDesk')
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  const [heel, toe, collar, left, right] = material.uniforms.hirePoints.value
  const frame = (t, rest) => draw(t, { x: 305, y: 308, h: 0 }, { illuminate() {} }, 1, rest)
  frame(1, false)
  const near = (v, x, y, h) => assert.ok(v.distanceTo(new T.Vector3(x, y, h)) < 1e-6)
  near(heel, 290.4, 214, 8.75)
  near(toe, 309.8, 214, 9.1)
  near(collar, 295, 214, 23)
  near(left, 294, 214, 13)
  near(right, 306, 214, 17)
  petra.rotation.y = Math.PI / 2
  boot.position.y += 33
  hands[1].position.y -= 4
  frame(4, true)
  near(heel, 300, 214 + 9.6 * sin, 41.75)
  near(right, 300, 214 - 6 * sin, 13)
  frame(12, true)
  near(toe, 300, 214 - 9.8 * sin, 42.1)
})

test('Both landing globes light their own runner and follow the porter while the lamp clock is held', () => {
  const scene = new T.Scene()
  const tick = atmosphere(scene, new T.Texture(), 'landing', locations.landing)
  const [light, duplicate] = scene.getObjectsByProperty('name', 'Atmosphere • liftGlobes')
  assert.ok(light)
  assert.equal(duplicate, undefined)
  const { time, contactPoint } = light.material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere • directoryGlass').material.uniforms.time)
  assert.equal(light.material.stencilFuncMask, 1)
  assert.equal(light.material.stencilWriteMask, 0)
  const vertices = light.geometry.attributes.position
  assert.equal(vertices.count, 8)
  for (const [offset, x, y, footX, footY] of [[0, 69, 250, 153, 356], [4, 728, 286, 659, 385]]) {
    const bounds = new T.Box3()
    for (let i = 0; i < 4; i++) bounds.expandByPoint(new T.Vector3().fromBufferAttribute(vertices, i + offset))
    for (const pt of [point(x, y), point(footX, footY)]) {
      assert.ok(bounds.containsPoint(new T.Vector3(...world(pt))))
    }
    tick(2, point(footX, footY), { illuminate() {} }, 1, false)
    tick(6, point(footX - 5, footY + 3), { illuminate() {} }, 1, true)
    assert.equal(time.value, 2)
    assert.deepEqual(contactPoint.value, new T.Vector2(footX - 5, footY + 3))
  }
})

test('The landing shadow shares the passer’s stride and pauses on the boards with the glass', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'landing', locations.landing)
  const pane = scene.getObjectByName('Atmosphere • landingPasser')
  const shadow = scene.getObjectByName('Atmosphere • landingShadow')
  const { time, speed, phase, param } = shadow.material.uniforms
  const coat = porter.compile()
  assert.equal(coat.landingTime, time)
  assert.equal(coat.landingPhase, phase)
  assert.equal(coat.landingSpeed, speed)
  assert.equal(coat.paneRatio, param)
  assert.equal(time, pane.material.uniforms.time)
  assert.equal(phase.value, pane.material.uniforms.phase.value)
  assert.equal(speed.value, pane.material.uniforms.speed.value)
  assert.equal(param.value, pane.material.uniforms.param.value)
  assert.equal(shadow.material.stencilFuncMask, 1)
  assert.equal(shadow.material.stencilRef, 0)
  assert.equal(shadow.material.stencilWriteMask, 0)
  const crossing = (t, reduced = false) => {
    draw(t, { x: 368, y: 265, h: 0 }, { illuminate() {} }, 1, reduced)
    return shadow.visible
  }
  assert.equal(crossing(17, true), false)
  assert.equal(crossing(17), true)
  assert.equal(crossing(24, true), true)
  assert.equal(time.value, 17)
  assert.equal(crossing(24), false)
  assert.equal(crossing(34), true)
})

test('Skate Hire glass and threshold follow the rink sweep behind the porter and pause with the room', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'skates', locations.skates)
  const glass = scene.getObjectByName('Atmosphere • hireGlass')
  const passer = scene.getObjectByName('Atmosphere • passer')
  const { time, speed, phase } = glass.material.uniforms
  assert.equal(time, passer.material.uniforms.time)
  assert.ok(glass.renderOrder < passer.renderOrder)
  assert.equal(glass.material.stencilFuncMask, 1)
  assert.equal(glass.material.stencilRef, 0)
  assert.equal(glass.material.stencilWriteMask, 0)
  const beam = (t, reduced = false) => {
    draw(t, { x: 630, y: 392, h: 0 }, { illuminate() {} }, 1, reduced)
    return Math.sin(time.value * speed.value + phase.value)
  }
  assert.equal(beam(0), 0)
  assert.equal(beam(4.5), 1)
  assert.equal(beam(13.5, true), 1)
  assert.equal(beam(13.5), -1)
  assert.ok(Math.abs(beam(18)) < 1e-6)
})

test('One passer crosses both Cocoa Bar portholes and the ribbed glass below the arch', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'skates', locations.skates)
  const shadow = scene.getObjectByName('Atmosphere • passer')
  const { material, geometry } = shadow
  assert.equal(material.defines.HIRE_DOORS, 1)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(material.stencilRef, 0)
  const [top, right, , bottom] = Array.from({ length: 4 }, (_, i) =>
    ground(new T.Vector3().fromBufferAttribute(geometry.attributes.position, i)),
  )
  const width = right.x - top.x
  const height = bottom.y - top.y
  const { time, phase, param } = material.uniforms
  const visit = (t, quiet = false) => {
    draw(t, point(630, 392), { illuminate() {} }, 1, quiet)
    return shadow.visible
  }
  assert.equal(visit(17, true), false)
  for (const x of [644, 682, 724, 753]) {
    const u = (x - top.x) / width
    const age = ((u + 0.04) * param.value - 0.04) / 0.47
    const brow = top.y + u * (right.y - top.y) + height * (0.224 + 0.013 * Math.cos(10.54 * age))
    assert.ok(Math.abs(brow - (223 + 0.397 * (x - 682))) < 2)
    const t = 17 + age - phase.value
    assert.equal(visit(t), true)
    assert.equal(visit(26, true), true)
    assert.equal(time.value, t)
  }
  assert.equal(visit(26), false)
})

test('The Cocoa Bar glass, doors, urns, terrazzo and coat follow the rink light through one turn and a pause', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  porter.head.name = 'Elias'
  porter.head.parent.position.y = 53
  const p = { x: 405, y: 452, h: 0 }
  porter.root.position.set(...world(p))
  const draw = atmosphere(scene, new T.Texture(), 'cocoa', locations.cocoa)
  const glass = scene.getObjectByName('Atmosphere • cafeGlass').material
  const floor = scene.getObjectByName('Atmosphere • cafeTiles').material
  const { iceSweep } = porter.compile()
  const urns = scene.getObjectByName('Atmosphere • cafeUrns').material
  const doors = scene.getObjectByName('Atmosphere • cafeDoors').material
  assert.equal(doors.uniforms.iceSweep, iceSweep)
  assert.equal(doors.stencilFuncMask, 1)
  assert.equal(doors.stencilRef, 0)
  assert.equal(doors.stencilWriteMask, 0)
  assert.equal(iceSweep, urns.uniforms.iceSweep)
  assert.equal(urns.stencilFuncMask, 1)
  assert.equal(urns.stencilRef, 0)
  assert.equal(urns.stencilWriteMask, 0)
  assert.equal(iceSweep, glass.uniforms.iceSweep)
  assert.equal(iceSweep, floor.uniforms.iceSweep)
  assert.equal(floor.stencilRef, 4)
  assert.equal(floor.stencilFuncMask, 5)
  assert.equal(floor.stencilWriteMask, 0)
  const frame = (t, reduced = false) => {
    draw(t, p, { illuminate() {} }, 1, reduced)
    return iceSweep.value
  }
  assert.equal(frame(0), 0)
  assert.equal(frame(4.5), 1)
  assert.equal(frame(13.5, true), 1)
  assert.equal(urns.uniforms.time.value, 4.5)
  assert.equal(frame(13.5), -1)
  assert.equal(urns.uniforms.time.value, 13.5)
  assert.ok(Math.abs(frame(18)) < 1e-6)

  // Leaning moves the upper shadow while the feet and the beam hold still.
  const [feet, shoulders, crown] = floor.uniforms.cafeBody.value
  const top = crown.clone(), middle = shoulders.clone()
  assert.deepEqual(feet.toArray(), [p.x, p.y])
  assert.ok(crown.x < shoulders.x && shoulders.x < feet.x)
  assert.ok(crown.y > shoulders.y && shoulders.y > feet.y)
  porter.head.position.x += 4
  frame(18)
  assert.equal(crown.x, top.x + 4)
  assert.ok(shoulders.equals(middle))
  assert.deepEqual(feet.toArray(), [p.x, p.y])
})

test('The Organ Loft pipe light covers the reading lamp, both clips and the wash on the rack', () => {
  const scene = new T.Scene()
  atmosphere(scene, new T.Texture(), 'organ', locations.organ)
  const { geometry } = scene.getObjectByName('Atmosphere • loftPipes')
  const { index, attributes } = geometry
  const at = (i) => new T.Vector3().fromBufferAttribute(attributes.position, index.getX(i))
  const face = new T.Triangle()
  for (const [x, y] of [[282, 237], [322, 219], [297, 242], [314, 235], [282, 274], [330, 253]]) {
    const sample = new T.Vector3(...world(point(x, y)))
    let covered = false
    for (let i = 0; i < index.count; i += 3) {
      if (face.set(at(i), at(i + 1), at(i + 2)).containsPoint(sample)) covered = true
    }
    assert.ok(covered, 'rack light clipped at ' + x + ', ' + y)
  }
})

test('The Organ Loft windows, pipes, boards and clothing follow the rink and pause together', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const player = { illuminate() {} }
  const p = { x: 470, y: 385, h: 0 }
  porter.root.position.set(...world(p))
  const loft = atmosphere(scene, new T.Texture(), 'organ', locations.organ)
  const cafe = new T.Scene()
  const bar = atmosphere(cafe, new T.Texture(), 'cocoa', locations.cocoa)
  const barSweep = cafe.getObjectByName('Atmosphere • cafeGlass').material.uniforms.iceSweep
  const { iceSweep } = porter.compile()
  for (const name of ['loftGlass', 'loftPipes', 'loftBoards']) {
    const layer = scene.getObjectByName('Atmosphere • ' + name).material
    assert.equal(layer.uniforms.iceSweep, iceSweep)
    assert.equal(layer.stencilWriteMask, 0)
    assert.equal(layer.stencilFuncMask, name === 'loftBoards' ? 5 : 1)
    assert.equal(layer.stencilRef, name === 'loftBoards' ? 4 : 0)
  }
  for (const t of [0, 1.7, 4.5, 9, 13.5, 18]) {
    loft(t, p, player, 1, false)
    bar(t, p, player, 1, false)
    const phase = barSweep.value
    assert.equal(iceSweep.value, phase)
    loft(t + 3, p, player, 1, true)
    assert.equal(iceSweep.value, phase)
  }
})

test('A moving boot and a nod interrupt the gallery light independently while the sweep is paused', () => {
  const scene = new T.Scene()
  const { head, root } = testFigure(scene, 'porter')
  const p = { x: 483, y: 376, h: 0 }
  root.position.set(...world(p))
  head.name = 'Elias'
  head.parent.position.y = 53
  const boots = [-1, 1].map((side) => {
    const boot = new T.Group()
    boot.name = 'Boot'
    boot.position.set(side * 8, 3, 0)
    root.add(boot)
    return boot
  })
  const draw = atmosphere(scene, new T.Texture(), 'organ', locations.organ)
  const { loftBody, iceSweep } = scene.getObjectByName('Atmosphere • loftBoards').material.uniforms
  const frame = (t, paused) => {
    draw(t, p, { illuminate() {} }, 1, paused)
    return loftBody.value.map((sample) => sample.clone())
  }
  const rest = frame(4.5, false)
  assert.ok(rest[2].x < rest[1].x && rest[1].x < rest[0].x)
  assert.ok(rest[2].y > rest[1].y && rest[1].y > rest[0].y)
  assert.deepEqual(rest[3].toArray(), [p.x - 8, p.y])
  boots[0].position.z += 12
  head.position.x -= 7
  const moving = frame(13.5, true)
  assert.equal(iceSweep.value, 1)
  assert.equal(moving[2].x, rest[2].x - 7)
  assert.ok(Math.abs(moving[3].y - rest[3].y - 12 * sin) < 1e-6)
  for (const i of [0, 1, 4]) assert.ok(rest[i].equals(moving[i]))
})

test('Rotunda lights follow each traveller between the two ticket windows', () => {
  const scene = new T.Scene()
  const a = testFigure(scene, 'resident'), b = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'rotunda', locations.rotunda)
  const first = a.compile(), second = b.compile()
  const position = (actor, x, y) => actor.root.position.set(x - 512, 0, (y - 700) / sin)
  const sources = ({ sourceCount, sources }) => Array.from(
    { length: sourceCount.value }, (_, i) => sources.value[i * 12],
  )
  const frame = () => draw(10.13, { x: 341, y: 290, h: 0 }, { illuminate() {} }, 2, true)
  position(a, 208, 208)
  position(b, 395, 285.73)
  frame()
  const west = sources(first), east = sources(second)
  assert.ok(west.includes(321) && !west.includes(445))
  assert.ok(east.includes(445) && !east.includes(321))
  position(a, 395, 285.73)
  position(b, 208, 208)
  frame()
  assert.deepEqual(sources(first), east)
  assert.deepEqual(sources(second), west)
})

test('The flash follows the bracket, lights the cast and floor together, and clears immediately on reduced motion', () => {
  const scene = new T.Scene()
  const figure = testFigure(scene, 'porter')
  const gun = new T.Group()
  const bulb = new T.PointLight(0xffefcf, 0, 110)
  bulb.name = 'Camera flash'
  bulb.position.set(6, 4, 7)
  gun.add(bulb)
  scene.add(gun)
  const draw = atmosphere(scene, new T.Texture(), 'lighting', locations.lighting)
  const { sources, sourceCount } = figure.compile()
  const frame = (reduced = false) => draw(1, { x: 400, y: 430, h: 0 }, { illuminate() {} }, 2, reduced)
  const lens = scene.getObjectByName('Atmosphere • flashGlass')
  const pool = scene.getObjectByName('Atmosphere • flashFloor')
  frame()
  const n = sourceCount.value
  assert.ok(!lens.visible && !pool.visible)
  bulb.intensity = 1150
  frame()
  assert.equal(sourceCount.value, n + 1)
  assert.ok(lens.visible && pool.visible)
  const initial = lens.position.clone()
  const base = pool.position.clone()
  gun.position.set(13, 2, 4)
  frame()
  assert.ok(lens.position.distanceTo(initial.add(gun.position)) < 1e-5)
  assert.equal(pool.position.x - base.x, 13)
  assert.equal(pool.position.y, 0)
  gun.rotation.set(0.13, -2.35, 0.5)
  frame()
  const data = sources.value.slice(n * 12)
  assert.equal(data[7], 6)
  assert.ok(new T.Vector3().fromArray(data).distanceTo(bulb.getWorldPosition(new T.Vector3())) < 1e-5)
  assert.ok(new T.Vector3().fromArray(data, 8).distanceTo(bulb.getWorldDirection(new T.Vector3())) < 1e-5)
  frame(true)
  assert.equal(sourceCount.value, n)
  assert.ok(!lens.visible && !pool.visible)
  bulb.intensity = 0
  frame()
  assert.equal(sourceCount.value, n)
})

test('The inspection lamp lights the cast and painted vault even after the hand lets go', () => {
  const scene = new T.Scene()
  const figure = testFigure(scene, 'resident')
  const light = new T.PointLight(0xffab41, 246, 43)
  light.name = 'Inspection flame'
  light.position.set(11, 8, 2)
  figure.root.add(light)
  const head = new T.Group()
  head.name = 'Mallet head'
  scene.add(head)
  const draw = atmosphere(scene, new T.Texture(), 'barrels', locations.barrels)
  const { sources, sourceCount } = figure.compile()
  const spill = scene.getObjectByName('Atmosphere • lantern')
  const shadow = scene.getObjectByName('Atmosphere • knock')
  for (const reduced of [false, true]) {
    if (reduced) scene.attach(light)
    figure.root.position.x += 32
    head.userData.contact = reduced ? 0 : 1
    draw(2, { x: 346, y: 341, h: 0 }, { illuminate() {} }, 2, reduced)
    const p = light.getWorldPosition(new T.Vector3())
    const offset = (sourceCount.value - 1) * 12
    assert.equal(sources.value[offset + 7], 7)
    assert.ok(new T.Vector3().fromArray(sources.value, offset).distanceTo(p) < 1e-5)
    assert.ok(spill.position.distanceTo(p) < 1e-5)
    assert.equal(shadow.visible, !reduced)
    assert.equal(p.x, 43)
  }
})

test('The light on the rotunda compass stays on the inlay, behind passers-by, and pauses with the room', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'rotunda', locations.rotunda)
  const rose = scene.getObjectByName('Atmosphere • compassRose')
  const { material, geometry } = rose
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  geometry.computeBoundingBox()
  const centre = geometry.boundingBox.getCenter(new T.Vector3())
  assert.ok(Math.abs(centre.x + 512 - 291.4) < 0.01)
  assert.ok(Math.abs(centre.z * sin + 700 - 271.3) < 0.01)
  const sample = (t, still) => {
    draw(t, { x: 291, y: 271, h: 0 }, { illuminate() {} }, 2, still)
    return material.uniforms.time.value
  }
  assert.notEqual(sample(0.4, false), sample(3.2, false))
  assert.equal(sample(4, true), sample(17, true))
})

test('Drops from the duct and the puddle beside the trolley share one scenery clock', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'utility', locations.utility)
  const pool = scene.getObjectByName('Atmosphere • ductPool')
  const drip = scene.getObjectByName('Atmosphere • condensation')
  for (const m of [pool, drip]) {
    const { uniforms } = m.material
    assert.equal(m.material.stencilFuncMask, 1)
    assert.equal(m.material.stencilRef, 0)
    assert.equal(uniforms.phase.value, 0)
    assert.equal(uniforms.speed.value, 1)
  }
  const clock = pool.material.uniforms.time
  assert.equal(clock, drip.material.uniforms.time)
  const sample = (t, still) => {
    draw(t, { x: 161, y: 349, h: 0 }, { illuminate() {} }, 2, still)
    return clock.value
  }
  assert.notEqual(sample(1.9, false), sample(2.25, false))
  assert.equal(sample(4, true), sample(17, true))
})

test('The parasol covers ground marks while the actor stencil protects visitors', () => {
  const scene = new T.Scene()
  atmosphere(scene, new T.Texture(), 'beach', locations.beach)
  const shade = scene.getObjectByName('Atmosphere • parasol')
  const prints = scene.getObjectsByProperty('name', 'Atmosphere • footprint')
  assert.ok(prints.length && prints.every((m) => m.renderOrder < shade.renderOrder))
  assert.ok(shade.renderOrder > 0)
  assert.equal(shade.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(shade.material.stencilFuncMask, 1)
  assert.equal(shade.material.stencilRef, 0)
})

test('The surf covers the returning foam and wet sand behind both players and under the canopy', () => {
  const scene = new T.Scene()
  atmosphere(scene, new T.Texture(), 'beach', locations.beach)
  const surf = scene.getObjectByName('Atmosphere \u2022 wash')
  const parasol = scene.getObjectByName('Atmosphere \u2022 parasol')
  assert.ok(surf.renderOrder < parasol.renderOrder)
  assert.equal(surf.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(surf.material.stencilFuncMask, 1)
  assert.equal(surf.material.stencilRef, 0)
  assert.equal(surf.material.uniforms.time, parasol.material.uniforms.time)
  const box = new T.Box2()
  const p = surf.geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const { x, y } = ground(new T.Vector3().fromBufferAttribute(p, i))
    box.expandByPoint(new T.Vector2(x, y))
  }
  // Full retreat plus the width of the breaker, and the upper wet mark.
  for (let dx = -90; dx <= 90; dx += 5) {
    const shore = 457 - 0.00119 * dx ** 2 - 0.000000026 * dx ** 4
    for (const dy of [-18, 10]) assert.ok(box.containsPoint(new T.Vector2(405 + dx, shore + dy)))
  }
})

test('Beach light and the foam share a wave clock while shadows turn away from the sun', () => {
  const scene = new T.Scene()
  const actors = ['porter', 'resident'].map((finish) => testFigure(scene, finish))
  const draw = atmosphere(scene, new T.Texture(), 'beach', locations.beach)
  const wash = scene.getObjectByName('Atmosphere \u2022 wash').material.uniforms
  for (const actor of actors) {
    const light = actor.compile()
    assert.equal(light.surfTime, wash.time)
    assert.equal(light.surfSpeed, wash.speed)
    assert.equal(light.surfPhase, wash.phase)
  }
  const frame = (t, paused) => draw(t, { x: 432, y: 461, h: 0 }, { illuminate() {} }, 1, paused)
  frame(3, false)
  frame(7, true)
  assert.equal(wash.time.value, 3)
  frame(9, false)
  assert.equal(wash.time.value, 9)

  const deck = new T.Vector2(0.1, -0.35)
  const slope = deck.clone()
  shoreShadow({ x: 736, y: 501 }, slope)
  assert.deepEqual(slope, deck)
  shoreShadow({ x: 432, y: 461 }, slope)
  assert.ok(slope.distanceTo(new T.Vector2(sunX, sunZ)) < 1e-6)
})

test('The pier lamps illuminate the crossing and leave the actors at the waterline alone', () => {
  const scene = new T.Scene()
  const figure = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'beach', locations.beach)
  const { sources, sourceCount } = figure.compile()
  function lamps(x) {
    draw(2, { x, y: 472, h: 0 }, { illuminate() {} }, 2, true)
    const centers = []
    for (let i = 0; i < sourceCount.value * 12; i += 12) {
      if (sources.value[i + 7] === 0) centers.push(Math.round(sources.value[i]))
    }
    return centers
  }
  const shore = lamps(443)
  assert.ok(!shore.includes(692) && !shore.includes(757))
  assert.ok(shore.includes(410))
  const deck = lamps(736)
  assert.ok(deck.includes(692) && deck.includes(757))
  assert.deepEqual(lamps(443), shore)
})

test('Every room supplies finite light footprints that pause with its scenery', () => {
  for (const [name, room] of Object.entries(locations)) {
    const scene = new T.Scene()
    const figure = testFigure(scene, 'porter')
    const map = new T.Texture()
    const draw = atmosphere(scene, map, name, room)
    const { roomPrint, roomScale, sourceCount, sources } = figure.compile()
    assert.equal(roomPrint.value, map)
    assert.equal(roomScale.value, room.playerScale)
    const frame = (t, paused) => draw(t, room.doors[0].arrival, { illuminate() {} }, 1, paused)
    frame(1, false)
    const data = sources.value
    assert.ok(sourceCount.value > 0 && data.length >= 12 * sourceCount.value, name)
    assert.ok(data.every(Number.isFinite), name)
    for (let k = 0; k < sourceCount.value * 12; k += 12) {
      if (data[k + 7] === 1) assert.ok(data[k + 10] > 0, name)
      else assert.ok(data[k + 2] > 0 && data[k + 3] > 0, name)
    }
    const before = data.slice()
    frame(2, true)
    assert.deepEqual(data, before, name)
  }
})

test('The winged swan medallions stay on the boards behind both skaters and freeze with the spot', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'rink', locations.rink)
  const board = scene.getObjectByName('Atmosphere • swanRail')
  const ice = scene.getObjectByName('Atmosphere • skateLight')
  const { material, geometry } = board
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(geometry.index.count, 6)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + 512
    const y = p.getZ(i) * sin + 700 + 0.335 * (x - 300)
    assert.ok(x >= 232 && x <= 377)
    assert.ok(Math.abs(y - 244.72) < 7.51)
  }
  const { speed, phase, time } = material.uniforms
  assert.equal(time, ice.material.uniforms.time)
  assert.equal(speed.value, ice.material.uniforms.speed.value)
  assert.equal(phase.value, ice.material.uniforms.phase.value)
  draw(13.5, point(301, 284), { illuminate() {} }, 1, false)
  draw(18, point(408, 246), { illuminate() {} }, 1, true)
  assert.equal(time.value, 13.5)
})

test('The three swan panels take their sweep from the ice and pause behind the skater', () => {
  const scene = new T.Scene()
  const map = new T.Texture()
  const draw = atmosphere(scene, map, 'rink', locations.rink)
  const panels = scene.getObjectsByProperty('name', 'Atmosphere • swanGold')
  const ice = scene.getObjectByName('Atmosphere • skateLight')
  assert.equal(panels.length, 1)
  const { geometry, material } = panels[0]
  assert.equal(geometry.index.count, 18)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(material.uniforms.plate.value, map)
  const { speed, phase, time } = material.uniforms
  assert.equal(time, ice.material.uniforms.time)
  assert.equal(speed.value, ice.material.uniforms.speed.value)
  assert.equal(phase.value, ice.material.uniforms.phase.value)
  const player = { illuminate() {} }
  draw(4.5, { x: 350, y: 242, h: 0 }, player, 1, false)
  assert.equal(time.value, 4.5)
  draw(9, { x: 360, y: 315, h: 0 }, player, 1, true)
  assert.equal(time.value, 4.5)
})

test('Clothes track the ice spot and each actor’s own pose independently of player position', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const skater = testFigure(scene, 'resident')
  const draw = atmosphere(scene, new T.Texture(), 'rink', locations.rink)
  const a = porter.compile(),
    b = skater.compile()
  const frame = (time, x) => {
    porter.root.position.x = x
    draw(time, { x, y: 282, h: 0 }, { illuminate() {} }, 1, false)
  }
  frame(0, 396)
  const field = b.sources.value
  const slot = field.findIndex((v, i) => i % 12 === 7 && v === 2) - 7
  assert.ok(slot >= 0)
  assert.equal(field[slot], 396)
  assert.equal(field[slot + 1], 282)
  const before = field.slice(),
    head = b.headCenter.value.clone()
  frame(0, 100)
  assert.equal(a.actorAnchor.value.x, 100)
  assert.equal(b.actorAnchor.value.x, 0)
  assert.deepEqual(b.headCenter.value, head)
  assert.deepEqual(field, before)
  skater.head.position.x += 3
  frame(4.5, 100)
  assert.equal(b.headCenter.value.x, head.x + 3)
  assert.equal(a.headCenter.value.x, 100)
  assert.equal(field[slot], 522)
  assert.equal(a.sources.value, field)
})

test('The greenhouse path and coat share the same leaves, roof bars and paused clock', () => {
  const scene = new T.Scene()
  const coat = new T.MeshBasicMaterial()
  coat.userData.actorFinish = 'porter'
  scene.add(new T.Mesh(new T.BoxGeometry(), coat))
  const draw = atmosphere(scene, new T.Texture(), 'greenhouse', locations.greenhouse)
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: 'void main() {' }
  coat.onBeforeCompile(shader)
  const floor = scene.getObjectByName('Atmosphere • gardenFloor').material
  const { time, speed, phase } = floor.uniforms
  assert.equal(floor.stencilFuncMask, 1)
  assert.equal(floor.stencilRef, 0)
  assert.equal(floor.stencilWriteMask, 0)
  assert.equal(shader.uniforms.gardenTime, time)
  assert.equal(speed.value, 1)
  assert.equal(phase.value, 0)
  assert.ok(shader.fragmentShader.includes(gardenLight))
  assert.ok(floor.fragmentShader.includes(gardenLight))
  const frame = (t, still) => draw(t, { x: 457, y: 563, h: 0 }, { illuminate() {} }, 1, still)
  frame(3.67, false)
  frame(5.51, true)
  assert.equal(time.value, 3.67)
  frame(7.21, false)
  assert.equal(time.value, 7.21)
})

test('The shadow follows the greenhouse stairs between both landings', () => {
  const scene = new T.Scene()
  const room = locations.greenhouse
  const cast = shadowPass({
    getClearAlpha: () => 1, setClearAlpha() {}, setRenderTarget() {}, render() {},
  })(scene, room, 'greenhouse')
  const flight = scene.getObjectByName('Shadow on the flight')
  const { strength, slope } = flight.material.uniforms
  const key = { direction: new T.Vector2(0.4, 0.3), density: 0.4 }
  const points = room.navigation.flights[0].points
  for (const p of [...points, ...points.slice().reverse()]) {
    cast(p, key)
    assert.equal(flight.visible, p.h > 0 && p.h < 93)
    if (flight.visible) assert.ok(strength.value > 0)
    assert.deepEqual(slope.value.toArray(), [gardenRay.x, gardenRay.z])
    assert.deepEqual(key.direction.toArray(), [0.4, 0.3])
  }
  assert.equal(scene.overrideMaterial, null)
})

test('The greenhouse extractor stays on the glazing and pauses with the fountain', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'greenhouse', locations.greenhouse)
  const vent = scene.getObjectByName('Atmosphere • gardenVent')
  const falls = scene.getObjectByName('Atmosphere • gardenFountain')
  const { position } = vent.geometry.attributes
  const v = new T.Vector3()
  for (let i = 0; i < position.count; i++) {
    const { x, y } = ground(v.fromBufferAttribute(position, i))
    assert.equal(Math.abs(x - 294), 14)
    assert.ok(Math.abs(Math.abs(y - 305 + .54 * (x - 294)) - 18.5) < .001)
  }
  const { time } = vent.material.uniforms
  assert.equal(time, falls.material.uniforms.time)
  assert.equal(vent.material.stencilFuncMask, 1)
  assert.equal(vent.material.stencilRef, 0)
  const step = (t, reduced) => {
    draw(t, point(339, 346, 93), { illuminate() {} }, 1, reduced)
    return time.value
  }
  const first = step(1, false)
  const turning = step(1.25, false)
  assert.notEqual(first, turning)
  assert.equal(step(4, true), turning)
  assert.equal(step(10, true), turning)
  assert.notEqual(step(11, false), turning)
})

test('The seed tray spray covers the nozzle and landing points and pauses with the greenhouse fountain', () => {
  const scene = new T.Scene()
  atmosphere(scene, new T.Texture(), 'greenhouse', locations.greenhouse)
  const spray = scene.getObjectByName('Atmosphere • herbSpray')
  const falls = scene.getObjectByName('Atmosphere • gardenFountain')
  assert.equal(spray.material.uniforms.time, falls.material.uniforms.time)
  assert.equal(spray.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(spray.material.stencilFuncMask, 1)
  assert.equal(spray.material.stencilRef, 0)
  assert.equal(spray.material.stencilWriteMask, 0)
  const { position } = spray.geometry.attributes
  assert.equal(position.count, 4)
  const left = position.getX(0) + 512, right = position.getX(1) + 512
  const top = position.getZ(0) * sin + 700, bottom = position.getZ(3) * sin + 700
  // The pipe, highest arc and last landing under full pressure all fit.
  assert.ok(left < 390 && right > 448)
  assert.ok(top < 607 && bottom > 650)
})

test('The greenhouse cascade uses the scenery clock and respects the player stencil', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'greenhouse', locations.greenhouse)
  const falls = scene.getObjectByName('Atmosphere • gardenFountain')
  assert.ok(falls)
  // Allow room for the patch's 12% edge fade on all four sides.
  // Include the finial and both wakes in the existing cascade draw.
  const { position } = falls.geometry.attributes
  assert.equal(position.count, 4)
  const width = position.getX(1) - position.getX(0)
  const height = (position.getZ(3) - position.getZ(0)) * sin
  for (const [x, y] of [[400.7, 524.2], [370, 554], [434, 554], [401, 568]]) {
    const u = (x - 512 - position.getX(0)) / width
    const v = (y - 700 - position.getZ(0) * sin) / height
    assert.ok(Math.min(u, 1 - u, v, 1 - v) >= 0.12)
  }
  assert.equal(falls.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(falls.material.stencilFuncMask, 1)
  assert.equal(falls.material.stencilRef, 0)
  const tick = (t, reduced) => {
    draw(t, { x: 425, y: 589, h: 0 }, { illuminate() {} }, 2, reduced)
    return falls.material.uniforms.time.value
  }
  const initial = tick(1, false)
  const running = tick(2, false)
  assert.notEqual(initial, running)
  assert.equal(tick(3, true), running)
  assert.equal(tick(6, true), running)
  assert.notEqual(tick(7, false), running)
})

test('The storage tube dims over the plaster and the porter together, then holds under reduced motion', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'storage', locations.storage)
  const { sourceCount, sources } = porter.compile()
  const tube = scene.getObjectByName('Atmosphere • storageTube')
  assert.equal(tube.material.stencilFuncMask, 1)
  assert.equal(tube.material.stencilRef, 0)
  const landing = { x: 591, y: 274, h: 147 }
  const frame = (t, reduced = false) => {
    draw(t, landing, { illuminate() {} }, 1.38, reduced)
    const level = tube.material.uniforms.amount.value
    for (let i = 0; i < sourceCount.value * 12; i += 12) {
      if (sources.value[i] === 617 && sources.value[i + 1] === 214) {
        const tint = new T.Color(0x92ddff).toArray()
        for (const [channel, component] of tint.entries()) {
          assert.ok(Math.abs(sources.value[i + 4 + channel] - component * level) < 1e-6)
        }
        return level
      }
    }
    assert.fail('No overhead light at the storage door')
  }
  const full = frame(0)
  const falling = frame(1.8)
  const dim = frame(2.1)
  assert.ok(full > falling && falling > dim && dim > 0 && dim < .2 * full)
  assert.equal(frame(4, true), dim)
  assert.equal(frame(11, true), dim)
  assert.ok(frame(12) > .99 * full)
  assert.ok(Math.abs(frame(13.8) - dim) < 1e-6)
})

test('The lower storage landing and coat follow the upper tube through the dip and pause', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'storage', locations.storage)
  const { sourceCount, sources } = porter.compile()
  const light = scene.getObjectByName('Atmosphere • drainTube')
  const upper = scene.getObjectByName('Atmosphere • storageTube').material.uniforms
  const { time, amount } = light.material.uniforms
  assert.equal(time, upper.time)
  assert.equal(light.material.stencilFuncMask, 1)
  assert.equal(light.material.stencilRef, 0)
  const box = new T.Box3().setFromBufferAttribute(light.geometry.attributes.position)
  for (const [x, y] of [[730, 434], [705, 502]]) {
    assert.ok(box.containsPoint(new T.Vector3(...world(point(x, y)))))
  }
  const landing = locations.storage.exits.find(e => e.to === 'pool').arrival
  const frame = (t, quiet = false) => {
    draw(t, landing, { illuminate() {} }, 1.42, quiet)
    assert.ok(Math.abs(amount.value / .32 - upper.amount.value / .38) < 1e-6)
    for (let i = 0; i < sourceCount.value * 12; i += 12) {
      if (sources.value[i] === 730 && sources.value[i + 1] === 434) {
        assert.ok(Math.abs(sources.value[i + 6] - amount.value) < 1e-6)
        return amount.value
      }
    }
    assert.fail('No tube above the lower landing')
  }
  const bright = frame(1.2)
  const dim = frame(2.1)
  assert.ok(dim > 0 && dim < .2 * bright)
  assert.equal(frame(3.5, true), dim)
  assert.ok(frame(4.1) > .99 * bright)
})

test('The wet reflection breaks under each boot on the lower landing and clears on the stairs', () => {
  const scene = new T.Scene()
  const room = locations.storage
  const shoes = [new T.Group(), new T.Group()]
  const at = point(705, 502, 56)
  for (const [i, boot] of shoes.entries()) {
    boot.name = 'Boot'
    boot.position.set(...world(point(at.x + 7 * i, at.y, at.h)))
    boot.position.y += (6 + 5.5 * i) * room.playerScale
    scene.add(boot)
  }
  const draw = atmosphere(scene, new T.Texture(), 'storage', room)
  const light = scene.getObjectByName('Atmosphere • drainTube')
  const { sillBoots, time } = light.material.uniforms
  const frame = (p, quiet) => draw(quiet ? 7 : 1, p, { illuminate() {} }, 1.42, quiet)
  frame(at, false)
  const [left, right] = sillBoots.value
  assert.ok(left.distanceTo(new T.Vector3(705, 502, 1)) < 1e-5)
  assert.ok(right.distanceTo(new T.Vector3(712, 502, 0.5)) < 1e-5)
  shoes[0].position.x -= 3
  frame(at, true)
  assert.equal(time.value, 1)
  assert.equal(left.x, 702)
  frame(point(600, 302, 128), true)
  assert.ok(left.length() === 0 && right.length() === 0)
})

test('The storage beacon drives the glass, coat and flooded aisle from one held lamp', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'storage', locations.storage)
  const { sourceCount, sources } = porter.compile()
  const wall = scene.getObjectByName('Atmosphere • alarmGlass')
  const water = scene.getObjectByName('Atmosphere • water')
  const lamp = scene.getObjectByName('Atmosphere • lamp')
  const alarm = wall.material.uniforms.alarmPower
  assert.equal(alarm, lamp.material.uniforms.amount)
  assert.equal(alarm, water.material.uniforms.alarmPower)
  const ring = scene.getObjectByName('Atmosphere • lifeRing')
  assert.equal(ring.material.uniforms.param, alarm)
  assert.equal(ring.material.uniforms.amount.value, 1)
  assert.equal(ring.material.stencilFuncMask, 1)
  assert.equal(ring.material.stencilRef, 0)
  assert.equal(wall.material.stencilFuncMask, 1)
  assert.equal(wall.material.stencilRef, 0)
  assert.equal(water.material.stencilWriteMask, 2)
  const bridge = { x: 538, y: 248, h: 147 }
  const frame = (t, reduced = false) => {
    draw(t, bridge, { illuminate() {} }, 1.5, reduced)
    for (let i = 0; i < sourceCount.value * 12; i += 12) {
      if (sources.value[i] === 511 && sources.value[i + 1] === 163) {
        assert.ok(Math.abs(sources.value[i + 4] - alarm.value) < 1e-6)
        return alarm.value
      }
    }
    assert.fail('No red light on the bridge')
  }
  const period = (2 * Math.PI) / 2.8
  const peak = frame(0)
  const low = frame(period / 2)
  assert.ok(peak > low * 6)
  assert.equal(frame(period, true), low)
  assert.equal(frame(2 * period, true), low)
  assert.equal(frame(2 * period), peak)
})

test('Water carries from the duct and laundry onto dry tiles, then clears on pause or rest', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'utility', locations.utility)
  const marks = scene.getObjectByName('Atmosphere • poolPrint')
  const slots = marks.material.uniforms.impressions.value
  const step = (time, footfall, reduced = false) => {
    draw(time, footfall, { footfall, illuminate() {} }, 1, reduced)
    return marks.visible
  }
  const spill = { x: 188, y: 371, h: 0 }
  const tile = { x: 217, y: 362, h: 0 }
  const drain = { x: 577, y: 237, h: 0 }
  const exit = { x: 550, y: 247, h: 0 }
  assert.equal(step(1, tile), false)
  assert.equal(step(1.4, spill), false)
  assert.equal(step(1.8, tile), true)
  step(2, tile)
  assert.equal(slots[1].y, 0)
  step(2.2, { x: 251, y: 357, h: 0 })
  assert.ok(slots[0].y > slots[1].y && slots[1].y > 0)
  assert.equal(step(7, tile), false)
  assert.equal(step(8, drain), false)
  assert.equal(step(8.4, exit), true)
  assert.equal(step(9, exit, true), false)
  assert.ok(slots.every((mark) => mark.y === 0))
  assert.equal(step(10, { ...exit }), false)
  step(11, spill)
  assert.equal(step(11.2, spill, true), false)
  assert.equal(step(12, tile), false)
})

test('Damp soles land once, turn with the boot and dry without crossing onto the rug or gallery', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'pool', locations.pool)
  const marks = scene.getObjectByName('Atmosphere • poolPrint')
  const slots = marks.material.uniforms.impressions.value
  const { position } = marks.geometry.attributes
  assert.equal(marks.material.stencilFuncMask, 7)
  assert.equal(marks.material.stencilRef, 4)
  assert.equal(slots.length, 12)
  const step = (t, contact, reduced = false) => {
    draw(t, contact, { footfall: contact, illuminate() {} }, 1, reduced)
    return marks.visible
  }
  const sole = { x: 470, y: 548, h: 0, yaw: Math.PI / 2 }
  assert.equal(step(1, { ...sole, h: 170 }), false)
  assert.equal(step(2, { ...sole, x: 734, y: 568 }), false)
  assert.equal(step(3, sole), true)
  const scale = locations.pool.playerScale
  assert.ok(Math.abs(position.getX(0) - (sole.x - 512 - 10 * scale)) < 1e-4)
  assert.ok(Math.abs(position.getX(3) - position.getX(0) - 24 * scale) < 1e-4)
  assert.equal(step(4, sole), true)
  assert.equal(slots[0].x, 3)
  assert.equal(slots[1].y, 0)
  assert.equal(step(8, sole), false)
  for (let i = 0; i < 13; i++) step(9 + i * 0.2, { ...sole, x: 469 + i })
  assert.equal(slots[1].x, 11.4)
  const stopped = { ...sole }
  assert.equal(step(12, stopped, true), false)
  assert.equal(step(12.1, stopped), false)
  assert.ok(slots.every((mark) => mark.y === 0))
})

test('The pool taper bends with the walker, spares the gallery and holds its light on pause', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'pool', locations.pool)
  const taper = scene.getObjectByName('Atmosphere • poolCandle')
  const { candle, draft, time } = taper.material.uniforms
  assert.equal(taper.material.stencilFuncMask, 1)
  assert.equal(taper.material.stencilRef, 0)
  assert.ok(scene.getObjectsByProperty('name', 'Atmosphere • lamp')
    .some((m) => m.material.uniforms.amount === candle))
  const walk = (t, x, h = 0, reduced = false) => {
    draw(t, { x, y: 528, h }, { illuminate() {} }, 1, reduced)
    return [draft.value, candle.value, time.value]
  }
  walk(0, 455)
  walk(0.1, 464)
  const passing = walk(0.2, 473)
  assert.ok(passing[0] > 0.45)
  assert.deepEqual(walk(7, 490, 0, true), passing)
  walk(8, 490)
  assert.ok(Math.abs(draft.value) < 0.001)
  walk(8.1, 480)
  assert.ok(draft.value < -0.4)
  walk(11, 468, 170)
  walk(11.1, 482, 170)
  assert.ok(Math.abs(draft.value) < 0.001)
})

test('The pool, junction and baths keep their own water lighting', () => {
  for (const id of ['pool', 'junction', 'bathhouse']) {
    const scene = new T.Scene()
    atmosphere(scene, new T.Texture(), id, locations[id])
    const water = scene.getObjectByName('Atmosphere • water')
    assert.equal(water.material.uniforms.alarmPower, undefined)
    assert.equal(scene.getObjectByName('Atmosphere • alarmGlass'), undefined)
    assert.equal(scene.getObjectByName('Atmosphere • lifeRing'), undefined)
  }
})

test('Storage keeps the direction and depth of each splash after a turn', () => {
  const scene = new T.Scene()
  testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'storage', locations.storage)
  const wakes = scene.children.filter((m) => m.name.endsWith('• shoeWake'))
  const player = { illuminate() {} }
  function land(t, x, y, yaw, quiet = false, h = 0) {
    player.footfall = { x, y, h, yaw }
    draw(t, player.footfall, player, 2, quiet)
  }
  land(1, 484, 574, Math.PI / 2)
  const first = wakes[0].material.uniforms.floodKick.value
  assert.ok(Math.abs(first.x - 1) < 1e-6 && Math.abs(first.y) < 1e-6)
  assert.equal(first.z, 1)
  const held = first.clone()
  land(1.23, 522, 610, Math.PI)
  const second = wakes[1].material.uniforms.floodKick.value
  assert.ok(second.z > 0 && second.z < first.z)
  assert.ok(Math.abs(second.x) < 1e-6 && Math.abs(second.y + 1) < 1e-6)
  assert.deepEqual(first, held)
  assert.equal(wakes.filter((m) => m.visible).length, 2)
  land(1.45, 485, 570, 0, true)
  assert.ok(wakes.every((m) => !m.visible))
  land(3, 603, 276, 0, false, 147)
  assert.ok(wakes.every((m) => !m.visible))
})

test('Storage uses one water level for the shin, the reflection and the leading edge of a step', async () => {
  const { floorReflections } = await import('../src/reflections.js')
  const scene = new T.Scene()
  const actor = testFigure(scene, 'porter')
  const boot = new T.Group()
  boot.name = 'Boot'
  const knee = new T.Group()
  actor.root.add(knee)
  knee.add(boot)
  knee.position.set(2, 14, 0)
  boot.position.set(-2, -11, 0)
  const reflect = floorReflections({
    getClearAlpha: () => 1,
    setClearAlpha() {},
    setRenderTarget() {},
    render() {},
  })(scene, locations.storage, 'storage')
  const draw = atmosphere(scene, new T.Texture(), 'storage', locations.storage)
  const water = scene.getObjectByName('Atmosphere • water')
  const mirror = scene.getObjectByName('Porter reflection')
  const { feet, flood, time } = mirror.material.uniforms
  const { floodLevel, floodTime } = actor.compile()
  const [left, right] = water.material.uniforms.ankles.value
  const p = { x: 484, y: 574, h: 0 }
  const player = { illuminate() {}, footfall: p }
  const frame = (pt, t, reduced = false) => {
    actor.root.position.set(pt.x - 512, pt.h, (pt.y - 700 + pt.h * cos) / sin)
    draw(t, pt, player, 2, reduced)
    reflect(pt, t, reduced)
  }
  frame(p, 1)
  const h = floodLevel.value
  assert.ok(h > 7 && h < 8)
  assert.equal(floodTime.value, 1)
  assert.ok(left.x > p.x && left.x < p.x + 2 && left.z === 1)
  assert.ok(Math.abs(left.y - p.y + h * cos) < 0.01)
  assert.equal(right.z, 0)
  const wake = scene.getObjectByName('Atmosphere • shoeWake')
  assert.ok(wake.visible)
  assert.equal(wake.position.y, h)
  assert.equal(feet.value.y, p.y - 2 * cos * h)
  assert.equal(mirror.material.stencilFuncMask, 3)
  assert.equal(mirror.material.stencilRef, 2)
  assert.equal(flood.value, 1)
  frame(p, 2, true)
  assert.equal(time.value, 1)
  assert.equal(floodTime.value, 1)
  assert.ok(!wake.visible)
  boot.position.y = -2
  frame(p, 3)
  assert.equal(left.z, 0)
  assert.ok(!wake.visible)
  frame({ x: 522, y: 610, h: 0 }, 4)
  assert.ok(floodLevel.value > 0 && floodLevel.value < h)
  assert.ok(flood.value > 0 && flood.value < 1)
  assert.equal(mirror.material.stencilRef, 2)
  for (const pt of [
    { x: 603, y: 615, h: 0 },
    { ...p, h: 147 },
  ]) {
    frame(pt, 5)
    assert.equal(floodLevel.value, 0)
    assert.equal(left.z, 0)
    assert.equal(mirror.visible, pt.h === 0)
    if (mirror.visible) {
      assert.equal(flood.value, 0)
      assert.equal(mirror.material.stencilFuncMask, 1)
      assert.equal(mirror.material.stencilRef, 0)
    }
  }
  const dry = new T.Scene()
  const visitor = testFigure(dry, 'porter')
  atmosphere(dry, new T.Texture(), 'junction', locations.junction)
  assert.equal(visitor.compile().floodLevel, undefined)
  assert.equal(dry.getObjectByName('Atmosphere • water').material.uniforms.ankles, undefined)
})

test('Platform Nine lights each coat from the moving hand lamp independently of the green signal', () => {
  const scene = new T.Scene()
  const guard = testFigure(scene, 'resident')
  const elias = testFigure(scene, 'porter')
  guard.root.position.set(375 - 512, 0, (230 - 700) / sin)
  const lantern = new T.Group()
  lantern.name = 'Departure signal'
  const bulb = new T.PointLight(0xff962c, 170, 48)
  lantern.add(bulb)
  guard.root.add(lantern)
  const draw = atmosphere(scene, new T.Texture(), 'platform', locations.platform)
  const a = guard.compile(), b = elias.compile()
  const lamp = ({ sourceCount, sources }) => {
    for (let i = 0; i < sourceCount.value * 12; i += 12)
      if (sources.value[i + 7] === 7) return Array.from(sources.value.slice(i, i + 8))
  }
  const frame = (x, greenLamp) => {
    elias.root.position.copy(guard.root.position)
    elias.root.position.x = x - 512
    draw(3, { x, y: 230, h: 0 }, { illuminate() {} }, 2, false, { greenLamp })
  }
  frame(140, false)
  const down = lamp(a)
  assert.equal(down[3], 48)
  assert.equal(lamp(b), undefined)
  frame(360, true)
  assert.deepEqual(lamp(b), down)
  lantern.position.y = 17
  lantern.rotation.z = 0.39
  bulb.intensity = 275
  frame(360, false)
  const raised = lamp(a)
  const lens = lantern.localToWorld(new T.Vector3(0, -3, 6.3))
  assert.deepEqual(raised, lamp(b))
  assert.ok(lens.distanceTo(new T.Vector3(...raised)) < 0.001)
  assert.ok(raised[1] > down[1] + 16 && raised[4] > down[4])
  guard.root.visible = false
  frame(360, true)
  assert.equal(lamp(b)[4], 0)
  assert.ok(scene.getObjectByName('Atmosphere • ferryGlass').visible)
})

test('The two loads rest on the postal pans behind the porter and leave the slot free', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'postal', locations.postal)
  const mail = scene.getObjectByName('Letters and parcel')
  const shadow = scene.getObjectByName('Contact on the scale pans')
  assert.equal(shadow.material.depthWrite, false)
  assert.equal(shadow.geometry.attributes.color.itemSize, 4)
  const { position } = mail.geometry.attributes
  const planes = [
    { x: 149.37, y: 79.23, h: 10, halfWidth: 10, height: 8 },
    { x: 184, y: 91.6, h: 8, halfWidth: 14, height: 14 },
  ]
  const bottom = [Infinity, Infinity]
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) + 512, y = position.getZ(i) * sin + 700
    const j = x < 166 ? 0 : 1
    const pan = planes[j]
    const h = position.getY(i) - pan.h
    assert.ok(Math.abs(x - pan.x) < pan.halfWidth)
    assert.ok(Math.abs(y - pan.h * cos - pan.y) < 8.5)
    assert.ok(h < pan.height)
    bottom[j] = Math.min(bottom[j], h)
  }
  for (const h of bottom) assert.ok(Math.abs(h) < .35)
  const pose = mail.matrixWorld.clone()
  for (const reduced of [false, true]) {
    draw(8.7, { x: 184, y: 153, h: 0 }, { illuminate() {} }, 2, reduced)
    scene.updateMatrixWorld(true)
    assert.deepEqual(mail.matrixWorld, pose)
  }
})

test('The wooden tower and its shadows stay on the play table underneath the swinging plane', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'daycare', locations.daycare)
  const blocks = scene.getObjectByName('Beech blocks')
  const shadows = blocks.getObjectByName('Block shadows')
  assert.equal(blocks.material, scene.getObjectByName('Wooden biplane').material)
  assert.equal(shadows.material.depthWrite, false)
  assert.equal(shadows.geometry.attributes.color.itemSize, 4)
  const p = { x: 222, y: 513, h: 0 }
  const player = { illuminate() {} }
  const v = new T.Vector3()
  const table = (mesh) => {
    const pos = mesh.geometry.attributes.position
    const points = []
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld)
      if (v.y > 31.3) continue
      const x = v.x + 512, y = v.z * sin + 700 - v.y * cos
      assert.ok(x >= 230 && x <= 279 && y >= 439 + Math.abs(x - 256) * .4 && y <= 468 - Math.abs(x - 245) * .4)
      points.push([x, y])
    }
    assert.ok(points.length)
    return points
  }
  const pose = (time, reduced) => {
    draw(time, p, player, 2, reduced)
    scene.updateMatrixWorld(true)
    return [table(blocks), table(shadows)]
  }
  const start = pose(0, false)
  assert.deepEqual(pose(1.7, false), start)
  assert.deepEqual(pose(7.1, true), start)
})

test('The Daycare biplane swings between the ladder and mural with its hook fixed', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'daycare', locations.daycare)
  const toy = scene.getObjectByName('Wooden biplane')
  assert.equal(toy.parent.name, 'Over the slide')
  const prop = toy.getObjectByName('Maple propeller')
  const hook = toy.parent.getWorldPosition(new T.Vector3())
  const p = { x: 368, y: 455, h: 0 }
  const player = { illuminate() {} }
  const tip = new T.Vector3()
  const pose = (time, reduced) => {
    draw(time, p, player, 2, reduced)
    scene.updateMatrixWorld(true)
    return [toy.matrixWorld.toArray(), prop.matrixWorld.toArray()]
  }
  const start = pose(0, false)
  for (let i = 1; i <= 48; i++) {
    pose(i / 3, false)
    const pin = tip.copy(toy.position).negate().applyMatrix4(toy.matrixWorld)
    assert.ok(pin.distanceTo(hook) < .001)
    for (const mesh of [toy, prop]) {
      const { position } = mesh.geometry.attributes
      for (let j = 0; j < position.count; j++) {
        tip.fromBufferAttribute(position, j).applyMatrix4(mesh.matrixWorld)
        const x = tip.x + 512, y = tip.z * sin + 700 - tip.y * cos
        assert.ok(x > 355 && x < 412 && y > 245 && y < 331)
      }
    }
  }
  const moving = pose(2, false)
  assert.notDeepEqual(moving[0], start[0])
  const angle = prop.rotation.z
  assert.deepEqual(pose(5, true), moving)
  pose(5, false)
  assert.notEqual(prop.rotation.z, angle)
})

test('The Daycare cranes turn on separate threads above head height and pause together', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'daycare', locations.daycare)
  const bar = scene.getObjectByName('Nursery mobile')
  assert.ok(bar)
  const birds = bar.getObjectsByProperty('name', 'Paper crane')
  assert.equal(birds.length, 3)
  const anchor = bar.position.clone()
  const tip = new T.Vector3()
  const projected = scene.getObjectByName('Atmosphere • playroom').material.uniforms.crane.value
  assert.equal(projected.length, 6 * birds.length)
  // Check both wings, head, tail and body against the same window ray
  // that lights the coat, including the larger bird on the long thread.
  const folds = [[-3, 0, 0], [5, 0, 0], [-15, 9, 0], [9, 11, 0], [-5, 8, -16], [-5, 8, 16]]
  function pose(t, reduced = false) {
    draw(t, { x: 602, y: 558, h: 0 }, { illuminate() {} }, 2, reduced)
    scene.updateMatrixWorld(true)
    assert.ok(bar.position.equals(anchor))
    for (const [i, bird] of birds.entries()) {
      const scale = i === 1 ? 1.21 : 1
      for (const [j, [x, y, z]] of folds.entries()) {
        tip.set(x * scale, y * scale - [42, 71, 29][i], z * scale).applyMatrix4(bird.matrixWorld)
        const spot = projected[i * folds.length + j]
        assert.ok(Math.abs(spot.x - (tip.x + 512 - .84 * tip.y)) < .001)
        assert.ok(Math.abs(spot.y - (tip.z * sin + 700 + .21 * tip.y)) < .001)
      }
    }
    return birds.map((bird) => bird.matrixWorld.toArray())
  }
  const start = pose(0)
  const knots = birds.map((bird) => bird.position.clone())
  const twists = birds.map((bird) => bird.rotation.y)
  for (let i = 1; i <= 36; i++) {
    pose(i / 2)
    for (const [j, bird] of birds.entries()) {
      const pin = bar.localToWorld(tip.copy(knots[j]))
      assert.ok(pin.distanceTo(bird.getWorldPosition(new T.Vector3())) < .001)
      const vertices = bird.geometry.attributes.position
      for (let v = 0; v < vertices.count; v++) {
        tip.fromBufferAttribute(vertices, v).applyMatrix4(bird.matrixWorld)
        const x = tip.x + 512, y = tip.z * sin + 700 - tip.y * cos
        assert.ok(x > 545 && x < 671 && y > 335 && y < 451)
        assert.ok(tip.y > 110)
      }
    }
  }
  const turned = pose(2)
  assert.notDeepEqual(turned, start)
  for (const [j, bird] of birds.entries()) assert.notEqual(bird.rotation.y, twists[j])
  assert.deepEqual(pose(6, true), turned)
  assert.notDeepEqual(pose(6), turned)
})

test('Daycare windows and hanging label pause with the light on the coat', () => {
  const scene = new T.Scene()
  const actor = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'daycare', locations.daycare)
  const floor = scene.getObjectByName('Atmosphere • playroom').material
  const cards = scene.getObjectByName('Atmosphere • coatPegs').material
  const { playroomTime } = actor.compile()
  assert.equal(floor.stencilFuncMask, 5)
  assert.equal(floor.stencilRef, 4)
  assert.equal(cards.stencilFuncMask, 1)
  assert.equal(cards.stencilRef, 0)
  assert.equal(cards.uniforms.time, playroomTime)
  assert.equal(floor.uniforms.time, playroomTime)
  const p = { x: 399, y: 503, h: 0 }
  const player = { illuminate() {} }
  draw(1.2, p, player, 2, false)
  draw(2.4, p, player, 2, true)
  assert.equal(playroomTime.value, 1.2)
  draw(3.6, p, player, 2, false)
  assert.equal(playroomTime.value, 3.6)
  const hall = new T.Scene()
  const visitor = testFigure(hall, 'porter')
  atmosphere(hall, new T.Texture(), 'residential', locations.residential)
  assert.equal(visitor.compile().playroomTime, undefined)
  assert.equal(hall.getObjectByName('Atmosphere • coatPegs'), undefined)
})

test('The dispatch register, gauges, lamps and exhaust follow all three carriers and pause together', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'dispatch', locations.dispatch)
  const patches = (name) => scene.getObjectsByProperty('name', 'Atmosphere • ' + name)
  const [tape] = patches('dispatchTape')
  const register = tape.material.uniforms
  const banks = patches('pressureBank')
  assert.equal(banks.length, 1)
  const [{ geometry, material }] = banks
  assert.equal(material.uniforms.time, register.time)
  assert.equal(material.uniforms.phase.value, 0)
  assert.equal(material.uniforms.speed.value, 1)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(geometry.attributes.position.count, 32)
  // Each needle takes its delay from the dial's column on the print.
  // Keep all four corners within one column, even at the uneven spacing.
  const gauge = new T.Vector3()
  for (let i = 0; i < 32; i++) {
    gauge.fromBufferAttribute(geometry.attributes.position, i)
    const x = gauge.x + 512, y = gauge.z * sin + 700
    assert.equal(Math.floor((x - 369) / 9.55), Math.floor(i / 4))
    assert.ok(Math.abs(y - 317 + 0.46 * (x - 374)) < 4.2)
  }
  assert.equal(tape.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(tape.material.stencilRef, 0)
  assert.equal(tape.material.stencilWriteMask, 0)
  assert.equal(register.phase.value, 0)
  assert.equal(register.speed.value, 1)
  const carriers = patches('capsule')
  assert.equal(carriers.length, 3)
  const frame = (t, reduced = false) => draw(t, { x: 580, y: 415, h: 0 }, { illuminate() {} }, 2, reduced)
  const center = (mesh) => {
    const p = mesh.geometry.attributes.position
    return 512 + (p.getX(0) + p.getX(1)) / 2
  }
  assert.equal(center(tape), 608)
  for (const carrier of carriers) {
    const { time, phase } = carrier.material.uniforms
    assert.equal(register.time, time)
    assert.equal(register.plate.value, carrier.material.uniforms.plate.value)
    const sameTube = (mesh) => Math.abs(center(mesh) - center(carrier)) < 0.01
    const lamp = patches('lamp').find(sameTube).material.uniforms
    const vent = patches('vapor').find(sameTube).material.uniforms
    const arrival = (15 - phase.value) % 15 + 0.79
    frame(arrival)
    assert.ok(lamp.amount.value > 0.45)
    assert.equal(vent.amount.value, 0)
    assert.equal(carrier.material.stencilFuncMask, 1)
    frame(arrival + 2.8, true)
    assert.equal(time.value, arrival)
    assert.ok(lamp.amount.value > 0.45)
    frame(arrival + 2.8)
    assert.equal(lamp.amount.value, 0)
    assert.ok(vent.amount.value > 0.6)
    frame(arrival + 5)
    assert.equal(lamp.amount.value, 0)
    assert.equal(vent.amount.value, 0)
  }
  assert.deepEqual(carriers.map((mesh) => mesh.material.uniforms.phase.value).sort((a, b) => a - b), [0, 5, 10])
})

test('The tool rail stays on the sloping board behind the porter in Maintenance Junction', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'junction', locations.junction)
  const rack = scene.getObjectByName('Atmosphere • toolRail')
  assert.equal(rack.material.stencilFuncMask, 1)
  assert.equal(rack.material.stencilRef, 0)
  const corners = rack.geometry.attributes.position
  const v = new T.Vector3()
  assert.equal(corners.count, 4)
  for (let i = 0; i < corners.count; i++) {
    const { x, y } = ground(v.fromBufferAttribute(corners, i))
    assert.equal(Math.abs(x - 551), 12)
    assert.ok(Math.abs(Math.abs(y - 315 - .54 * (x - 551)) - 11) < .001)
  }
  for (const quiet of [false, true]) {
    draw(5, point(527, 377), { illuminate() {} }, 1, quiet)
    assert.ok(rack.visible)
    assert.equal(rack.material.uniforms.speed.value, 0)
  }
})

test('Furnace shadows on the junction floor share the boiler light and stop on reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'junction', locations.junction)
  const grate = scene.getObjectByName('Atmosphere • boilerGrille')
  assert.ok(grate)
  const { time, amount } = grate.material.uniforms
  const lamp = scene.children.find(m => m.name.endsWith('• lamp') && m.material.uniforms.amount === amount)
  assert.ok(lamp)
  assert.equal(lamp.material.uniforms.time, time)
  assert.notEqual(scene.getObjectByName('Atmosphere • junctionRelay').material.uniforms.amount, amount)
  assert.equal(grate.material.stencilFuncMask, 1)
  assert.equal(grate.material.stencilRef, 0)
  const step = (t, quiet) => {
    draw(t, { x: 632, y: 209, h: 0 }, { illuminate() {} }, 2, quiet)
    return [time.value, amount.value]
  }
  const start = step(0, false)
  const lit = step(.4, false)
  assert.ok(Math.abs(lit[1] - start[1]) > .05)
  assert.deepEqual(step(2, true), lit)
  assert.notDeepEqual(step(2, false), lit)
})

test('The warning light above the tunnel door and its wet reflection share one pulse', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'junction', locations.junction)
  const door = scene.getObjectByName('Atmosphere • junctionRelay')
  const { amount, time } = door.material.uniforms
  const lamp = scene.children.find((m) =>
    m.name.endsWith('• lamp') && m.material.uniforms.amount === amount)
  assert.ok(lamp)
  assert.equal(lamp.material.uniforms.time, time)
  assert.equal(door.material.stencilFuncMask, 1)
  assert.equal(door.material.stencilRef, 0)
  const step = (t, quiet) => draw(t, { x: 162, y: 409, h: 0 }, { illuminate() {} }, 1, quiet)
  step(0, false)
  const peak = amount.value
  step(Math.PI / 2.8, false)
  const dim = amount.value
  assert.ok(dim > 0 && peak > 5 * dim)
  step(14, true)
  assert.equal(amount.value, dim)
  assert.equal(time.value, Math.PI / 2.8)
  step(2 * Math.PI / 2.8, false)
  assert.ok(Math.abs(amount.value - peak) < 1e-6)
})

test('Only the west flood reflects the sloping gate, on the water clock behind the porter', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'junction', locations.junction)
  const gate = scene.getObjectByName('Atmosphere • sluiceGate')
  const pools = scene.children.filter((mesh) => mesh.name.endsWith('• water'))
  const [west, east] = pools
  for (const mesh of [gate, west]) {
    assert.equal(mesh.material.defines.GATE_LIGHT, 1)
    assert.equal(mesh.material.stencilRef & 1, 0)
    assert.equal(mesh.material.stencilFuncMask, 1)
  }
  assert.equal(west.material.stencilWriteMask, 2)
  assert.equal(east.material.defines.GATE_LIGHT, undefined)
  const corners = gate.geometry.attributes.position
  for (let i = 0; i < corners.count; i++) {
    const { x, y } = ground(new T.Vector3().fromBufferAttribute(corners, i))
    assert.ok(Math.abs(Math.abs(y - 248 + 0.57 * (x - 334)) - 36) < 0.001)
  }
  const clock = west.material.uniforms.time
  assert.equal(gate.material.uniforms.time, clock)
  assert.equal(gate.material.uniforms.speed.value, 0)
  const step = (t, quiet) => draw(t, point(339, 333), { illuminate() {} }, 1, quiet)
  step(1, false)
  step(5, true)
  assert.equal(clock.value, 1)
  step(6, false)
  assert.equal(clock.value, 6)
})

test('The junction water stops at the concrete but a hidden boot still touches water', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'junction', locations.junction)
  const water = scene.children.filter((mesh) => mesh.name.endsWith('• water'))
  assert.equal(water.length, 2)
  scene.updateMatrixWorld(true)
  const covers = (p) =>
    new T.Raycaster(
      new T.Vector3(...world({ ...p, h: 200 })),
      new T.Vector3(0, -sin, -cos),
    ).intersectObjects(water).length > 0
  const behind = { x: 381, y: 306, h: 0 }
  assert.ok(wetFloor('junction', behind))
  assert.ok(!covers(behind))
  assert.ok(covers({ x: 361, y: 306 }))
  assert.ok(covers({ x: 513, y: 386 }))
  const wakes = scene.children.filter((mesh) => mesh.name.endsWith('• shoeWake'))
  const leak = scene.children.find((mesh) => mesh.name.endsWith('• junctionDrop'))
  assert.equal(wakes.length, 4)
  const clock = leak.material.uniforms.time
  assert.equal(clock, water[0].material.uniforms.time)
  assert.equal(leak.material.uniforms.speed.value, 1 / 3.3)
  const player = { illuminate() {}, footfall: behind }
  draw(3.3, behind, player, 1, false)
  assert.ok(leak.visible)
  const wake = wakes.find((mesh) => mesh.visible)
  assert.deepEqual(wake.position.toArray(), world(behind))
  assert.equal(wake.material.stencilRef, 2)
  assert.equal(wake.material.stencilFuncMask, 3)
  player.footfall = { x: 513, y: 386, h: 0 }
  draw(3.5, behind, player, 1, true)
  assert.equal(clock.value, 3.3)
  assert.ok(!leak.visible && wakes.every((mesh) => !mesh.visible))
  draw(5.5, behind, player, 1, false)
  assert.ok(wakes.every((mesh) => !mesh.visible))
  assert.equal(clock.value, 5.5)
})

test('The Jazz Bar mirror and its pools turn together and obey the actor and floor masks', () => {
  const scene = new T.Scene()
  const room = locations.jazz
  const draw = atmosphere(scene, new T.Texture(), 'jazz', room)
  const patch = (name) => scene.children.find((part) => part.name.endsWith(' ' + name))
  const shelf = patch('bottleGlass')
  assert.equal(shelf.material.stencilFuncMask, 1)
  assert.equal(shelf.material.stencilRef, 0)
  for (const key of ['time', 'speed', 'phase']) {
    assert.equal(shelf.material.uniforms[key].value, patch('mirrorBall').material.uniforms[key].value)
  }
  assert.equal(shelf.material.uniforms.time, patch('mirrorBall').material.uniforms.time)
  const ball = patch('mirrorBall')
  const floor = patch('mirrorFloor')
  const mirror = ball.material.uniforms
  const reflected = floor.material.uniforms
  assert.equal(mirror.time, reflected.time)
  assert.equal(mirror.speed.value, reflected.speed.value)
  assert.equal(mirror.phase.value, reflected.phase.value)
  assert.ok(mirror.speed.value > 0)
  assert.equal(ball.material.stencilFuncMask, 1)
  assert.equal(ball.material.stencilRef, 0)
  assert.equal(floor.material.stencilFuncMask, 5)
  assert.equal(floor.material.stencilRef, 4)
  const origin = new T.Vector3()
  ball.geometry.computeBoundingBox()
  ball.geometry.boundingBox.getCenter(origin)
  assert.ok(Math.abs(origin.x + 512 - 413.4) < 0.01)
  assert.ok(Math.abs(origin.z * sin + 700 - 259.3) < 0.01)
  const p = room.doors[0].arrival
  const player = { illuminate() {} }
  draw(14, p, player, 1, false)
  draw(16, p, player, 1, true)
  assert.equal(reflected.time.value, 14)
  draw(17, p, player, 1, false)
  assert.equal(mirror.time.value, 17)
})

test('Runoff lands inside the pool with room for the spray and its secondary rings', () => {
  const scene = new T.Scene()
  atmosphere(scene, new T.Texture(), 'tunnel', locations.tunnel)
  const stream = scene.getObjectByName('Atmosphere • pipeFall')
  const pool = scene.getObjectByName('Atmosphere • pipeSplash')
  assert.ok(stream.renderOrder < pool.renderOrder)
  function extent(mesh) {
    const p = mesh.geometry.attributes.position
    const box = new T.Box2()
    for (let i = 0; i < p.count; i++) {
      const { x, y } = ground(new T.Vector3().fromBufferAttribute(p, i))
      box.expandByPoint(new T.Vector2(x, y))
    }
    return box
  }
  const landing = new T.Vector2(74.42, 363.4)
  assert.ok(extent(stream).containsPoint(landing))
  // The furthest bead travels ten units sideways. Its wave then
  // expands by another 4.9 along the floor, foreshortened in depth.
  const surface = extent(pool)
  for (const side of [-1, 1]) {
    const edge = landing.clone().add(new T.Vector2(side * 10, side * 1.6))
    assert.ok(surface.containsPoint(edge.clone().add(new T.Vector2(side * 4.9, 0))))
    assert.ok(surface.containsPoint(edge.clone().add(new T.Vector2(0, side * 4.9 * sin))))
    assert.ok(surface.containsPoint(edge.clone().add(new T.Vector2(0, -5.1))))
  }
})

test('The pressure dial, steam and runoff in the Service Tunnel share a clock and stop with reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'tunnel', locations.tunnel)
  const fall = scene.getObjectByName('Atmosphere • pipeFall')
  const pool = scene.getObjectByName('Atmosphere • pipeSplash')
  const dial = scene.getObjectByName('Atmosphere • pipeMeter')
  const jets = scene.getObjectByName('Atmosphere • steamJets')
  const bank = scene.getObjectByName('Atmosphere • steamBank')
  const clock = fall.material.uniforms.time
  assert.ok(dial.renderOrder < jets.renderOrder)
  assert.ok(bank.renderOrder > jets.renderOrder)
  assert.equal(scene.getObjectsByProperty('name', 'Atmosphere • vapor').length, 1)
  for (const m of [fall, pool, dial, jets, bank]) {
    const { uniforms } = m.material
    assert.equal(uniforms.time, clock)
    assert.equal(uniforms.phase.value, 0)
    assert.equal(uniforms.speed.value, 1)
    assert.equal(m.material.stencilFuncMask, 1)
    assert.equal(m.material.stencilRef, 0)
  }
  const step = (t, reduced) => draw(t, { x: 140, y: 360, h: 0 }, { illuminate() {} }, 1.5, reduced)
  step(0.75, false)
  assert.equal(clock.value, 0.75)
  step(1.3, true)
  step(3, true)
  assert.equal(clock.value, 0.75)
  step(4.2, false)
  assert.equal(clock.value, 4.2)
})

test('East Hall keeps 8C on the nine-second recording while the other neighbours walk', () => {
  const scene = new T.Scene()
  const boot = new T.Group()
  boot.name = 'Boot'
  boot.position.set(-122, 3, -440 / sin)
  scene.add(boot)
  const draw = atmosphere(scene, new T.Texture(), 'residential', locations.residential)
  const doors = scene.getObjectsByProperty('name', 'Atmosphere • eastSill')
  const glass = scene.getObjectByName('Atmosphere • eastGlass')
  assert.equal(glass.material.stencilFuncMask, 5)
  assert.equal(glass.material.stencilRef, 4)
  const lamps = doors.map(({ material }) => {
    assert.equal(material.stencilFuncMask, 1)
    assert.equal(material.stencilRef, 0)
    return material.uniforms
  })
  assert.deepEqual(lamps.map((u) => u.sill.value.toArray()), [[104, 327], [339, 246], [455, 201], [575, 154]])
  const [west, speaker] = lamps
  const at = (time, occupancy, reduced = false) => {
    draw(time, { x: 390, y: 260, h: 0 }, { illuminate() {} }, 1, reduced, {}, undefined, 0, occupancy)
    return speaker.param.value
  }
  const pulse = at(6.63)
  assert.ok(pulse > 0.9)
  assert.ok(at(7.5) < 0.001)
  assert.ok(Math.abs(at(15.63, 'kept') - pulse) < 1e-6)
  assert.equal(at(15.63, 'asked'), 0)
  assert.equal(at(15.63, 'struck'), 0)
  assert.deepEqual(lamps.map((u) => u.param.value), [-1, 0, -1, -1])
  at(12.3)
  assert.ok(Math.abs(west.steps.value.x - 0.12) < 1e-6)
  const plant = west.steps.value.clone()
  at(12.8)
  assert.ok(plant.distanceTo(west.steps.value) > 0.2)
  at(39.3)
  assert.ok(plant.distanceTo(west.steps.value) < 1e-6)
  const foot = speaker.feet.value[0]
  assert.ok(foot.distanceTo(new T.Vector2(390, 260)) < 1e-6)
  boot.position.x += 4
  at(42.63, 'kept', true)
  assert.ok(plant.distanceTo(west.steps.value) < 1e-6)
  assert.ok(speaker.param.value < 0.001)
  assert.equal(foot.x, 394)
})

test('The East Hall bike, wet panes and floor follow one sky, including reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'residential', locations.residential)
  const rain = scene.getObjectByName('Atmosphere • rain').material
  const pool = scene.getObjectByName('Atmosphere • eastGlass').material
  const cycle = scene.getObjectByName('Atmosphere • eastCycle')
  assert.equal(cycle.material.uniforms.param, rain.uniforms.param)
  assert.equal(cycle.material.uniforms.time, pool.uniforms.time)
  assert.equal(cycle.material.stencilFuncMask, 1)
  assert.equal(cycle.material.stencilRef, 0)
  assert.equal(cycle.geometry.index.count, 6)
  const rim = cycle.geometry.attributes.position
  const center = new T.Vector3()
  for (let i = 0; i < rim.count; i++) center.add(new T.Vector3().fromBufferAttribute(rim, i))
  const bike = ground(center.divideScalar(rim.count))
  assert.ok(Math.abs(bike.x - 535.5) < 0.1 && Math.abs(bike.y - 158.5) < 0.1)
  assert.equal(rain.defines.EAST_RAIN, 1)
  assert.equal(rain.stencilFuncMask, 1)
  assert.equal(rain.uniforms.param, pool.uniforms.param)
  const at = (t, reduced = false) => {
    draw(t, { x: 654, y: 168, h: 0 }, { illuminate() {} }, 1, reduced)
    return [rain.uniforms.time.value, rain.uniforms.param.value]
  }
  const sun = at(2.7)
  assert.deepEqual(at(6.4, true), sun)
  const shade = at(6.4)
  assert.ok(shade[1] < sun[1] - 0.35)
  assert.deepEqual(at(10, true), shade)
})

test('The two amber doors and the end tube cast the coat and both boots onto the tunnel floor', () => {
  const scene = new T.Scene()
  const joint = (parent, name, x, y) => {
    const node = new T.Group()
    node.name = name
    node.position.set(x, y, 0)
    parent.add(node)
    return node
  }
  const porter = joint(scene, 'Elias • night porter', 0, 0)
  const coat = joint(porter, 'Overcoat', 0, 28)
  const head = joint(coat, 'Elias', 0, 21)
  const boot = joint(porter, 'Boot', -3, 3)
  joint(porter, 'Boot', 3, 3)
  const draw = atmosphere(scene, new T.Texture(), 'tunnel', locations.tunnel)
  const lamps = scene.getObjectsByProperty('name', 'Atmosphere • sillLight')
  assert.equal(lamps.length, 3)
  // All three doors see the same joints. The end doorway is perpendicular
  // to the two amber lights, so the head falls to the other side of the feet.
  const gate = lamps.pop()
  const { threshold, tunnelBody, param } = gate.material.uniforms
  assert.deepEqual(threshold.value.toArray(), [714, 155])
  assert.equal(gate.material.stencilFuncMask, 5)
  assert.equal(gate.material.stencilRef, 4)
  const tube = scene.getObjectsByProperty('name', 'Atmosphere • lamp').find((m) => m.material.uniforms.amount === param)
  assert.ok(tube)
  const samples = lamps[0].material.uniforms.tunnelBody.value
  for (const [i, lamp] of lamps.entries()) {
    const { uniforms, stencilFuncMask, stencilRef } = lamp.material
    assert.deepEqual(uniforms.threshold.value.toArray(), i ? [432, 228] : [225, 307])
    assert.equal(stencilFuncMask, 5)
    assert.equal(stencilRef, 4)
    assert.equal(uniforms.tunnelBody.value, samples)
  }
  const at = (x, y) => {
    porter.position.set(x - 512, 0, (y - 700) / sin)
    draw(2, { x, y, h: 0 }, { illuminate() {} }, 1, true)
    return samples.map((point) => point.clone())
  }
  const first = at(228, 332)
  boot.position.x += 5
  head.position.x -= 2
  const next = at(228, 332)
  assert.deepEqual(next.map((p, i) => p.x - first[i].x), [0, 0, -2, 5, 0])
  const east = at(440, 260)
  for (const [i, p] of east.entries()) {
    assert.ok(Math.abs(p.x - next[i].x - 212) < 1e-5)
    assert.ok(Math.abs(p.y - next[i].y + 72) < 1e-5)
  }
  const walk = (time, reduced) => draw(time, { x: 683, y: 163, h: 0 }, { illuminate() {} }, 1, reduced)
  at(683, 163)
  const [hem, shoulders, crown, left, right] = tunnelBody.value
  assert.ok(crown.x < shoulders.x && shoulders.x < hem.x && hem.x < left.x)
  assert.ok(crown.y > shoulders.y && shoulders.y > hem.y && hem.y > right.y)
  assert.ok(left.equals(samples[3]) && right.equals(samples[4]))
  walk(0.2, false)
  const bright = param.value
  walk(1.73, false)
  assert.ok(param.value < bright * 0.5)
  const dim = param.value
  walk(4, true)
  assert.equal(param.value, dim)
  walk(4, false)
  assert.ok(param.value > dim)
})

test('Stove steam and reflected coals fit in one masked pass and pause together', () => {
  const scene = new T.Scene()
  const plate = new T.Texture()
  const room = locations.winding
  const draw = atmosphere(scene, plate, 'winding', room)
  const [stove, duplicate] = scene.getObjectsByProperty('name', 'Atmosphere • stove')
  assert.equal(duplicate, undefined)
  const { material, geometry } = stove
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.uniforms.plate.value, plate)
  const box = new T.Box3().setFromBufferAttribute(geometry.attributes.position).expandByScalar(0.001)
  for (const [x, y] of [[550, 270], [562, 322], [556, 359], [542, 383]]) {
    assert.ok(box.containsPoint(new T.Vector3(...world(point(x, y)))))
  }
  const sample = (t, quiet) => {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 1, quiet)
    return material.uniforms.time.value
  }
  const start = sample(2, false)
  assert.equal(sample(3, true), start)
  assert.ok(sample(4, false) > start)
})

test('Winding House gauges, oil, brass, grate and hatch lamp follow one pausable roller stroke', () => {
  const scene = new T.Scene()
  const room = locations.winding
  const draw = atmosphere(scene, new T.Texture(), 'winding', room)
  const layers = ['relay', 'sightGlass', 'feedPipe', 'oilSpill', 'galleryLamp', 'hatchLight'].map((kind) => {
    const { material } = scene.getObjectByName('Atmosphere • ' + kind)
    assert.equal(material.stencilFunc, T.EqualStencilFunc)
    assert.equal(material.stencilFuncMask, 1)
    assert.equal(material.stencilRef, 0)
    return material.uniforms
  })
  const gallery = scene.getObjectByName('Atmosphere • galleryLamp')
  const bounds = gallery.geometry.attributes.position
  const low = ground(new T.Vector3().fromBufferAttribute(bounds, 0))
  const high = ground(new T.Vector3().fromBufferAttribute(bounds, 2))
  assert.ok(low.x < 688 && low.y < 123 && high.x > 724 && high.y > 248)
  const sample = (time, reduced = false) => {
    draw(time, room.doors[0].arrival, { illuminate() {} }, 1, reduced)
    const { phase, param } = layers[0]
    for (const layer of layers) {
      assert.equal(layer.phase.value, phase.value)
      assert.equal(layer.param.value, param.value)
    }
    return [phase.value, param.value]
  }
  const rest = sample(2.9)
  assert.ok(rest[1] < 0.01)
  const impact = sample(3.22)
  assert.ok(impact[1] > 0.99)
  assert.deepEqual(sample(4.75, true), impact)
  const settled = sample(4.75)
  assert.ok(settled[1] < 0.03)
  sample(6.42).forEach((v, i) => assert.ok(Math.abs(v - impact[i]) < 1e-8))
})

test('The amber fanlight uses the Library painting and stays behind the porter as motion pauses', () => {
  const scene = new T.Scene()
  const map = new T.Texture()
  const draw = atmosphere(scene, map, 'library', locations.library)
  const crown = scene.getObjectByName('Atmosphere \u2022 amberCrown')
  const desk = scene.getObjectByName('Atmosphere \u2022 libraryDesk')
  const { time, plate } = crown.material.uniforms
  assert.equal(plate.value, map)
  assert.equal(time, desk.material.uniforms.time)
  assert.equal(crown.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(crown.material.stencilFuncMask, 1)
  assert.equal(crown.material.stencilRef, 0)
  const cross = (t, x, quiet = false) => {
    draw(t, point(x, 775, 0), { illuminate() {} }, 1.52, quiet)
    return time.value
  }
  const entering = cross(1, 438)
  const underGlass = cross(1.3, 454)
  assert.notEqual(entering, underGlass)
  assert.equal(cross(2, 496, true), underGlass)
  assert.equal(cross(3, 573, true), underGlass)
  assert.notEqual(cross(4, 630), underGlass)
})

test('The library desk follows the bulb, keeps the porter clear and holds the page under reduced motion', () => {
  const scene = new T.Scene()
  const map = new T.Texture()
  const draw = atmosphere(scene, map, 'library', locations.library)
  const { material } = scene.getObjectByName('Atmosphere \u2022 libraryDesk')
  const { time, param, plate } = material.uniforms
  assert.equal(plate.value, map)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  const lamps = scene.getObjectsByProperty('name', 'Atmosphere \u2022 lamp')
  const desk = lamps.find((mesh) => mesh.material.uniforms.amount === param)
  assert.ok(desk)
  assert.equal(desk.material.uniforms.time, time)
  const frame = (t, quiet = false) => draw(t, { x: 728, y: 751, h: 0 }, { illuminate() {} }, 1.7, quiet)
  let last
  for (let i = 0; i < 180; i++) {
    frame(i / 60)
    assert.ok(param.value > 0.20 && param.value < 0.28)
    if (i) assert.ok(Math.abs(param.value - last) < 0.001)
    last = param.value
  }
  const paused = time.value
  frame(6, true)
  frame(12, true)
  assert.equal(time.value, paused)
  assert.equal(param.value, last)
  frame(14)
  assert.equal(time.value, 14)
})

test('The library window projects the climber onto the books even when ambient motion is paused', () => {
  const scene = new T.Scene()
  function joint(parent, name, x, y) {
    const node = new T.Group()
    node.name = name
    node.position.set(x, y, 0)
    parent.add(node)
    return node
  }
  const root = joint(scene, 'Elias • night porter', 0, 0)
  const torso = joint(root, 'Overcoat', 0, 56)
  joint(torso, 'Elias', 0, 41)
  const hand = joint(torso, 'Hand', -12, 24)
  joint(torso, 'Hand', 12, 38)
  joint(root, 'Boot', -5, 4)
  const boot = joint(root, 'Boot', 5, 14)
  const draw = atmosphere(scene, new T.Texture(), 'library', locations.library)
  const { material } = scene.getObjectByName('Atmosphere • bookSpines')
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  const { reader, time } = material.uniforms
  const climb = { x: 183, y: 708, h: 123 }
  const frame = (p, t) => {
    root.position.set(...world(p))
    draw(t, p, { illuminate() {} }, 1, t > 1)
    return reader.value.map((v) => v.clone())
  }
  const initial = frame(climb, 1)
  assert.equal(initial[0].x, climb.x - 24)
  assert.ok(Math.abs(initial[0].y - (climb.y - (torso.position.y - 5) * cos + 10.3)) < 1e-5)
  hand.position.y += 9
  boot.position.x -= 4
  const reach = frame(climb, 2)
  assert.equal(time.value, 1)
  assert.ok(Math.abs(reach[3].y - initial[3].y + 9 * cos) < 1e-5)
  assert.equal(reach[6].x, initial[6].x - 4)
  for (const i of [0, 1, 2, 4, 5]) assert.deepEqual(reach[i], initial[i])
  assert.ok(frame({ x: 569, y: 851, h: 0 }, 3)[0].x < 0)
  assert.deepEqual(frame(climb, 4), reach)
})

test('The brass doors and loose clock hand share the Claims Hall tick and stay behind the porter', () => {
  const scene = new T.Scene()
  const plate = new T.Texture()
  const draw = atmosphere(scene, plate, 'claims', locations.claims)
  const seam = scene.getObjectByName('Atmosphere • twelveSeam')
  const { material, geometry } = seam
  assert.equal(geometry.attributes.position.count, 8)
  assert.equal(geometry.index.count, 12)
  assert.equal(material.uniforms.plate.value, plate)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  const { time, speed, phase } = material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere • watchPort').material.uniforms.time)
  const sample = (t, quiet) => {
    draw(t, point(664, 324), { illuminate() {} }, 1, quiet)
    return time.value * speed.value + phase.value
  }
  assert.equal(sample(1.25, false), 1.25)
  assert.equal(sample(2, true), 1.25)
  assert.equal(sample(2.5, false), 2.5)
})

test('The Watch Hospital pendulum follows the second hand in Claims Hall and holds behind the visitor', () => {
  const scene = new T.Scene()
  const plate = new T.Texture()
  const draw = atmosphere(scene, plate, 'claims', locations.claims)
  const { material } = scene.getObjectByName('Atmosphere • watchPort')
  const { plate: wall, time, speed, phase } = material.uniforms
  assert.equal(wall.value, plate)
  assert.equal(time, scene.getObjectByName('Atmosphere • clock').material.uniforms.time)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  const at = (t, reduced = false) => {
    draw(t, { x: 159, y: 219, h: 0 }, { illuminate() {} }, 1.5, reduced)
    return time.value * speed.value + phase.value
  }
  assert.equal(at(2), 2)
  assert.equal(at(3.75, true), 2)
  assert.equal(at(5), 5)
})

test('The Claims Hall draft follows the paper cue and pauses with the clock', () => {
  const scene = new T.Scene()
  const plate = new T.Texture()
  const draw = atmosphere(scene, plate, 'claims', locations.claims)
  const { material } = scene.getObjectByName('Atmosphere • claimSlip')
  const { time, speed, param, phase } = material.uniforms
  assert.equal(material.uniforms.plate.value, plate)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask & 1, 1)
  assert.equal(material.stencilRef & 1, 0)
  const frame = (t, still) => draw(t, { x: 391, y: 298, h: 0 }, { illuminate() {} }, 1, still)
  for (const at of [6, 22, 38]) {
    const sounds = []
    playCues('claims', at - 0.01, at + 0.01, (x, kind) => sounds.push(kind))
    assert.ok(sounds.includes('paper'))
    frame(at, false)
    assert.equal((time.value * speed.value + phase.value) % param.value, 0)
    frame(at + 0.4, true)
    assert.equal(time.value, at)
    frame(at + 1, false)
    assert.equal(time.value, at + 1)
  }
})

test('The magnifier and five watch spindles fit the painted bench and stop together', () => {
  const scene = new T.Scene()
  const plate = new T.Texture()
  const draw = atmosphere(scene, plate, 'watch', locations.watch)
  const lens = scene.getObjectByName('Atmosphere • magnifier')
  const cases = scene.children.filter((m) => m.name === 'Atmosphere • pocketWatch')
  assert.equal(cases.length, 5)
  const clock = lens.material.uniforms.time
  // Centers in the original 5376 × 3584 painting, including the tilt of each dial.
  const centers = [[2657, 1146], [3306, 1231], [3406, 1291], [3543, 1344], [3650, 1413], [3725, 1471]]
  for (const [i, mesh] of [lens, ...cases].entries()) {
    const { material, geometry } = mesh
    assert.equal(material.uniforms.time, clock)
    assert.equal(material.uniforms.plate.value, plate)
    assert.equal(material.stencilFunc, T.EqualStencilFunc)
    assert.equal(material.stencilFuncMask & 1, 1)
    assert.equal(material.stencilRef & 1, 0)
    geometry.computeBoundingBox()
    const center = geometry.boundingBox.getCenter(new T.Vector3())
    const [x, y] = centers[i]
    assert.ok(Math.abs((center.x + 512) * 6.72 - x) < 1)
    assert.ok(Math.abs((center.z * sin + 700) * 6.72 - y) < 1)
  }
  const frame = (time, reduced) => draw(time, { x: 395, y: 295, h: 0 }, { illuminate() {} }, 1, reduced)
  frame(1.23, false)
  frame(12, true)
  assert.equal(clock.value, 1.23)
  frame(14, false)
  assert.equal(clock.value, 14)
})

test('The case movements land on the two Watch Hospital tick cues', () => {
  const scene = new T.Scene()
  atmosphere(scene, new T.Texture(), 'watch', locations.watch)
  const cases = scene.children.filter((m) => m.name === 'Atmosphere • pocketWatch')
  for (const [time, expected] of [[1, 2], [1.23, 3], [1.5, 0], [1.73, 3], [2, 2]]) {
    const ticks = []
    playCues('watch', time - 0.01, time + 0.01, (x, kind) => ticks.push(kind))
    assert.deepEqual(ticks, expected ? ['tick'] : [])
    const hits = cases.filter(({ material }) => {
      const { speed, phase } = material.uniforms
      const beat = time * speed.value + phase.value
      return Math.abs(beat - Math.round(beat)) < 1e-6
    })
    assert.equal(hits.length, expected)
  }
})

test('Sorting Hall light reaches the coat and floor together, with moving boot shadows on a paused clock', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  porter.head.name = 'Elias'
  for (let i = 0; i < 2; i++) {
    const boot = new T.Group()
    boot.name = 'Boot'
    porter.root.add(boot)
  }
  const draw = atmosphere(scene, new T.Texture(), 'postal', locations.postal)
  const { sourceCount, sources } = porter.compile()
  const floor = scene.getObjectByName('Atmosphere • sortingLight').material
  const { sunShadow, phase, param, time } = floor.uniforms
  const threshold = scene.getObjectsByProperty('name', 'Atmosphere • strip')
    .find((mesh) => mesh.material.uniforms.param.value === 1)
  assert.equal(phase.value, threshold.material.uniforms.phase.value)
  assert.equal(time, threshold.material.uniforms.time)
  assert.equal(floor.stencilWriteMask, 0)
  const at = (t, x, reduced = false) => {
    const p = { x, y: 329, h: 0 }
    porter.root.position.set(...world(p))
    draw(t, p, { illuminate() {} }, 1, reduced)
    const data = sources.value
    for (let i = 0; i < sourceCount.value * 12; i += 12) {
      if (data[i] === 683 && data[i + 7] === 1) return data[i + 4]
    }
    assert.fail('missing doorway light')
  }
  const low = at(1, 649)
  assert.equal(param.value, 0)
  const high = at(4.5, 649)
  assert.equal(param.value, 1)
  assert.ok(high > low)
  const [head, , , left, right] = sunShadow.value
  assert.ok(head.x < left.x && head.y > left.y)
  assert.equal(left.x, 649)
  assert.equal(at(11, 665, true), high)
  assert.equal(time.value, 4.5)
  assert.equal(param.value, 1)
  assert.equal(right.x, 665)
  assert.equal(at(11, 665), low)
})

test('The postal lamp reaches the brass and stone together while the visitor crosses the paused room', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'postal', locations.postal)
  const layer = (name) => scene.getObjectByName('Atmosphere • ' + name)
  const brass = layer('boxes').material.uniforms
  const stone = layer('postalStone').material.uniforms
  const clock = layer('postalClock')
  const times = clock.material.uniforms.time
  assert.equal(brass.time, times)
  assert.equal(stone.time, times)
  assert.equal(stone.contactPoint, brass.contactPoint)
  for (const mesh of [layer('boxes'), layer('postalStone'), clock]) {
    assert.equal(mesh.material.stencilFunc, T.EqualStencilFunc)
    assert.equal(mesh.material.stencilRef & 1, 0)
    assert.equal(mesh.material.stencilFuncMask & 1, 1)
  }
  clock.geometry.computeBoundingBox()
  const spindle = clock.geometry.boundingBox.getCenter(new T.Vector3())
  assert.ok(Math.abs(spindle.x + 512 - 540) < 0.001)
  assert.ok(Math.abs(spindle.z * sin + 700 - 160) < 0.001)

  const frame = (time, x, reduced) => draw(time, { x, y: 190, h: 0 }, { illuminate() {} }, 1, reduced)
  frame(1, 280, false)
  const on = brass.param.value
  assert.ok(on > 0 && on === stone.param.value)
  frame(4, 301, true)
  assert.equal(times.value, 1)
  assert.equal(brass.param.value, on)
  assert.equal(stone.param.value, on)
  assert.deepEqual(stone.contactPoint.value.toArray(), [301, 190])
  frame(6, 319, false)
  assert.notEqual(brass.param.value, on)
  assert.equal(stone.param.value, brass.param.value)
})

test('Airmail stock and its floor shadow pause together and stay out of Sorting Hall', () => {
  for (const name of ['postal', 'sorting']) {
    const scene = new T.Scene()
    const draw = atmosphere(scene, new T.Texture(), name, locations[name])
    const pair = scene.children.filter((m) => m.name === 'Atmosphere • letter')
    assert.equal(pair.length, 2)
    const clock = pair[0].material.uniforms.time
    for (const { material } of pair) {
      assert.equal(material.defines.MAIL_SLOT, name === 'postal' ? 1 : undefined)
      assert.equal(material.uniforms.time, clock)
      assert.equal(material.stencilFuncMask & 1, 1)
      assert.equal(material.stencilRef & 1, 0)
    }
    const shadow = pair.find((m) => m.material.uniforms.param.value === 1)
    assert.equal(shadow.material.stencilRef, 4)
    const frame = (t, reduced) => draw(t, locations[name].doors[0].arrival, { illuminate() {} }, 2, reduced)
    frame(8.86, false)
    frame(9.45, true)
    assert.equal(clock.value, 8.86)
    frame(11.2, false)
    assert.equal(clock.value, 11.2)
  }
})

test('The brass flap is above the letter, follows its release and holds with the paper in reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'postal', locations.postal)
  const flap = scene.getObjectByName('Atmosphere • boxFlap')
  const { time, speed, phase } = flap.material.uniforms
  const letters = scene.children.filter((m) => m.material?.defines?.MAIL_SLOT)
  assert.equal(letters.length, 2)
  for (const sheet of letters) {
    assert.ok(flap.renderOrder > sheet.renderOrder)
    const u = sheet.material.uniforms
    assert.equal(u.time, time)
    assert.equal(u.speed.value, speed.value)
    assert.equal(u.phase.value, phase.value)
  }
  assert.equal(flap.material.stencilFuncMask, 1)
  assert.equal(flap.material.stencilRef, 0)
  const frame = (t, quiet) => draw(t, point(238, 173), { illuminate() {} }, 2.45, quiet)
  frame(8.8, false)
  frame(9.8, true)
  assert.equal(time.value, 8.8)
  frame(10, false)
  assert.equal(time.value, 10)
})

test('The postal slip and its shadow start in the open slot and keep their landing and ten-second cycle', () => {
  const scene = new T.Scene()
  atmosphere(scene, new T.Texture(), 'postal', locations.postal)
  const pair = scene.children.filter((m) => m.name === 'Atmosphere • letter')
  assert.equal(pair.length, 2)
  assert.deepEqual(pair.map((m) => m.material.uniforms.param.value).sort(), [0, 1])
  for (const { material } of pair) {
    const { origin, landing, phase, speed } = material.uniforms
    const start = origin.value
    assert.ok(Math.abs(start.x + 512 - 260.8) < 0.01)
    assert.ok(Math.abs(start.z * sin + 700 - cos * start.y - 92.7) < 0.02)
    assert.equal(landing.value.x + 512, 214)
    assert.equal(landing.value.z * sin + 700, 181)
    assert.equal(speed.value, 0.1)
    assert.equal(phase.value, 0.13)
  }
})

test('Executive Hall keeps the west windows, coat and marble on the same paused sun', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'executive', locations.executive)
  const stone = scene.getObjectByName('Atmosphere • westMarble').material
  const sky = scene.getObjectByName('Atmosphere • westGlass').material
  const { westTime, sources, sourceCount } = porter.compile()
  assert.equal(westTime, sky.uniforms.time)
  assert.equal(westTime, stone.uniforms.time)
  // The navigation stencil cuts through the marble along the foreground.
  // Only the actor silhouette should mask the light here.
  assert.equal(stone.stencilFunc, T.EqualStencilFunc)
  assert.equal(stone.stencilRef, 0)
  assert.equal(stone.stencilFuncMask, 1)
  const frame = (t, paused) => draw(t, { x: 393, y: 260, h: 0 }, { illuminate() {} }, 1, paused)
  frame(3, false)
  frame(17, true)
  assert.equal(westTime.value, 3)
  // Signe can be waiting at the lift when the porter reaches the far end.
  draw(20, { x: 628, y: 174, h: 0 }, { illuminate() {} }, 1, true)
  const lamps = Array.from({ length: sourceCount.value }, (_, i) => sources.value[i * 12])
  assert.ok(lamps.includes(103) && lamps.includes(164))
  frame(21, false)
  assert.equal(westTime.value, 21)
})

test('The executive lift and the marble sample one porter pass at each step', async () => {
  const { floorReflections } = await import('../src/reflections.js')
  const scene = new T.Scene()
  let draws = 0
  const reflect = floorReflections({
    getClearAlpha: () => 1,
    setClearAlpha() {},
    setRenderTarget() {},
    render() { draws++ },
  })(scene, locations.executive, 'executive')
  const light = atmosphere(scene, new T.Texture(), 'executive', locations.executive)
  const floor = scene.getObjectByName('Porter reflection').material.uniforms
  const lift = scene.getObjectByName('Atmosphere • westLift').material
  for (const key of ['feet', 'reflection', 'scale']) assert.equal(lift.uniforms[key], floor[key])
  assert.equal(lift.stencilRef, 0)
  assert.equal(lift.stencilWriteMask, 0)
  const frozen = lift.uniforms.time.value
  for (const [i, x] of [168, 143, 118].entries()) {
    const p = { x, y: 358, h: 0 }
    light(i, p, { illuminate() {} }, 1, true)
    reflect(p, i, true)
    assert.deepEqual(lift.uniforms.feet.value.toArray(), [x, p.y])
    assert.equal(lift.uniforms.time.value, frozen)
    assert.equal(draws, i + 1)
  }
})

test('The west window shadow follows the head and each boot independently across the inlay', () => {
  const scene = new T.Scene()
  const { root, head } = testFigure(scene, 'porter')
  head.name = 'Elias'
  const boots = [new T.Group(), new T.Group()]
  for (const boot of boots) {
    boot.name = 'Boot'
    root.add(boot)
  }
  const draw = atmosphere(scene, new T.Texture(), 'executive', locations.executive)
  const points = scene.getObjectByName('Atmosphere • westMarble').material.uniforms.sunShadow.value
  const frame = (x) => {
    const p = { x, y: 260, h: 0 }
    root.position.set(...world(p))
    draw(7, p, { illuminate() {} }, 1, true)
    return points.map((v) => v.clone())
  }
  const still = frame(393)
  assert.ok(still.every((p) => p.z > 0))
  assert.ok(still[0].x > still[1].x && still[0].y > still[1].y)
  assert.ok(Math.hypot(still[3].x - 393, still[3].y - 260) < 1e-6)
  head.position.y += 5
  boots[0].position.z += 8
  const step = frame(393)
  assert.ok(step[0].x > still[0].x && step[0].y > still[0].y)
  assert.ok(Math.abs(step[3].y - still[3].y - 8 * sin) < 1e-6)
  for (const i of [1, 2, 4]) assert.deepEqual(step[i], still[i])
  const moved = frame(405)
  const shift = new T.Vector3(12, 0, 0)
  for (const [i, p] of moved.entries()) assert.ok(p.sub(step[i]).distanceTo(shift) < 1e-6)
})

test('The three loft windows share one floor shadow that follows each boot and fades on the stairs', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  porter.head.name = 'Elias'
  const boots = [new T.Group(), new T.Group()]
  for (const boot of boots) {
    boot.name = 'Boot'
    porter.root.add(boot)
  }
  const draw = atmosphere(scene, new T.Texture(), 'backdrop', locations.backdrop)
  const pools = scene.getObjectsByProperty('name', 'Atmosphere • loftSun')
  assert.equal(pools.length, 3)
  const { sunShadow, floorWeight, time } = pools[0].material.uniforms
  assert.equal(porter.compile().gallerySunTime, time)
  for (const pool of pools) {
    assert.equal(pool.material.uniforms.sunShadow, sunShadow)
    assert.equal(pool.material.uniforms.floorWeight, floorWeight)
  }
  const step = (t, x, y, h, quiet = false) => {
    const p = { x, y, h }
    porter.root.position.set(...world(p))
    draw(t, p, { illuminate() {} }, 1, quiet)
    return sunShadow.value.map(v => v.clone())
  }
  const still = step(3, 344, 428, 0)
  assert.equal(floorWeight.value, 1)
  assert.ok(still[0].x > still[1].x && still[0].y > still[1].y)
  boots[1].position.set(3, 5, 0)
  const turn = step(5, 344, 428, 0, true)
  assert.equal(time.value, 3)
  for (let i = 0; i < 4; i++) assert.deepEqual(turn[i], still[i])
  assert.ok(Math.abs(turn[4].x - 348.55) < 1e-6 && Math.abs(turn[4].y - 429) < 1e-6)
  step(6, 510, 433, 6)
  assert.equal(floorWeight.value, 0.5)
  step(7, 621, 202, 136)
  assert.equal(floorWeight.value, 0)
})

test('The scenic gallery window follows each boot at landing height and clears the lower floor', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  porter.head.name = 'Elias'
  const boots = [new T.Group(), new T.Group()]
  for (const boot of boots) {
    boot.name = 'Boot'
    porter.root.add(boot)
  }
  const draw = atmosphere(scene, new T.Texture(), 'backdrop', locations.backdrop)
  const boards = scene.getObjectByName('Atmosphere • loftGallery').material
  const stair = scene.getObjectByName('Atmosphere • loftStair').material
  const floor = scene.getObjectsByProperty('name', 'Atmosphere • loftSun')
  assert.equal(stair.uniforms.sunShadow, floor[0].material.uniforms.sunShadow)
  assert.equal(stair.uniforms.param, floor[2].material.uniforms.param)
  assert.equal(stair.stencilFuncMask, 1)
  assert.equal(stair.stencilRef, 0)
  const { gallerySunTime } = porter.compile()
  const { time, param, sunShadow } = boards.uniforms
  assert.equal(gallerySunTime, time)
  assert.equal(boards.stencilFunc, T.EqualStencilFunc)
  assert.equal(boards.stencilFuncMask, 1)
  assert.equal(boards.stencilRef, 0)
  const step = (t, x, y, h, quiet = false) => {
    const p = { x, y, h }
    porter.root.position.set(...world(p))
    draw(t, p, { illuminate() {} }, 1, quiet)
    return sunShadow.value.map((v) => v.clone())
  }
  const still = step(2, 621, 202, 136)
  assert.equal(param.value, 1)
  assert.ok(still[0].x > still[1].x && still[0].y > still[1].y)
  for (const boot of still.slice(3)) assert.ok(Math.hypot(boot.x - 621, boot.y - 202) < 1e-6)
  boots[0].position.set(4, 2, 0)
  const walking = step(6, 621, 202, 136, true)
  assert.equal(time.value, 2)
  assert.ok(walking[3].x > 625 && walking[3].y > 202)
  for (const i of [0, 1, 2, 4]) assert.deepEqual(walking[i], still[i])
  step(6.4, 579.5, 335.5, 68, true)
  const foot = stair.uniforms.sunShadow.value[4]
  assert.ok(Math.abs(foot.x - (579.5 + 68 * .31)) < 1e-6)
  assert.equal(stair.uniforms.time.value, 2)
  step(7, 647, 242, 130)
  assert.equal(param.value, 0.5)
  step(8, 485, 425, 0)
  assert.equal(time.value, 8)
  assert.equal(param.value, 0)
})

test('The loft work light follows the roller above the stool and holds during reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'backdrop', locations.backdrop)
  const spot = scene.getObjectByName('Atmosphere • loftSpot')
  const wheel = scene.getObjectByName('Atmosphere • windlass')
  const { param, time } = spot.material.uniforms
  assert.equal(time, wheel.material.uniforms.time)
  assert.equal(spot.material.stencilFuncMask, 1)
  assert.equal(spot.material.stencilRef, 0)
  const step = (t, quiet = false) => {
    draw(t, { x: 664, y: 408, h: 0 }, { illuminate() {} }, 1, quiet)
    assert.equal(param.value, wheel.material.uniforms.param.value)
    return param.value
  }
  assert.equal(step(4.6), 0)
  const pull = step(5.77)
  assert.ok(pull > 1)
  assert.equal(step(7, true), pull)
  assert.equal(step(8), 0)
  assert.equal(step(28.77), pull)
})

test('The painted sea follows the loft clock and stays within the canvas behind the porter', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'backdrop', locations.backdrop)
  const patch = (name) => scene.getObjectByName('Atmosphere • ' + name)
  const sea = patch('loftSea')
  const mist = patch('drift')
  const birds = patch('flight')
  const { material, geometry } = sea
  const { time } = material.uniforms
  assert.equal(time, mist.material.uniforms.time)
  assert.equal(time, birds.material.uniforms.time)
  assert.ok(sea.renderOrder > birds.renderOrder && birds.renderOrder > mist.renderOrder)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  const vertices = geometry.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i) + 512
    const y = vertices.getZ(i) * sin + 700
    const depth = y + 0.52 * x
    assert.ok(x >= 302 && x <= 509 && depth > 509 && depth < 558)
  }
  const frame = (t, reduced) => draw(t, { x: 443, y: 391, h: 0 }, { illuminate() {} }, 1, reduced)
  frame(2, false)
  frame(7, true)
  assert.equal(time.value, 2)
  frame(8, false)
  assert.equal(time.value, 8)
})

test('Both Glass Car thresholds follow the boots and forget ripples on reduced motion', () => {
  const scene = new T.Scene()
  const boots = [-6, 6].map(x => {
    const foot = new T.Group()
    foot.name = 'Boot'
    foot.position.set(x, 3, -890)
    scene.add(foot)
    return foot
  })
  const draw = atmosphere(scene, new T.Texture(), 'gondola', locations.gondola)
  const sills = scene.getObjectsByProperty('name', 'Atmosphere • sill')
  assert.equal(sills.length, 2)
  const { impacts, feet } = sills[0].material.uniforms
  assert.ok(impacts && feet)
  assert.equal(sills[1].material.uniforms.impacts.value, impacts.value)
  const step = (t, footfall, quiet = false) =>
    draw(t, { x: 508, y: 324, h: 0 }, { footfall, illuminate() {} }, 1, quiet)
  const a = { x: 507, y: 321 }
  const b = { x: 515, y: 318 }
  step(1, a)
  step(1.15, a)
  step(1.3, b)
  assert.deepEqual(impacts.value.map(r => r.toArray()), [[507, 321, 1], [515, 318, 1.3]])
  boots[1].position.x += 11
  step(1.6, a, true)
  assert.equal(feet.value[1].x, 529)
  step(2.1, a)
  assert.ok(impacts.value.every(r => r.z < 0))
  step(2.3, b)
  assert.ok(impacts.value.some(r => r.z === 2.3))
})

test('The Glass Car bench and aisle share the rail clock behind passengers and below the departing tower', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'gondola', locations.gondola)
  const patch = (name) => scene.getObjectByName('Atmosphere • ' + name)
  const roofs = patch('roofRain')
  const street = patch('streetRain')
  const panes = scene.getObjectsByProperty('name', 'Atmosphere • rain')
  assert.equal(panes.length, 4)
  for (const glass of panes) assert.match(glass.material.fragmentShader, /vec2 bead/)
  for (const door of [roofs, street]) {
    assert.doesNotMatch(door.material.fragmentShader, /vec2 bead/)
    assert.equal(door.material.uniforms.time, panes[0].material.uniforms.time)
    assert.equal(door.material.stencilFuncMask, 1)
    assert.equal(door.material.stencilRef, 0)
    assert.ok(door.renderOrder < patch('lineTower').renderOrder)
  }
  assert.equal(street.geometry.attributes.position.count, 4)
  assert.ok(street.renderOrder < patch('lineTower').renderOrder)
  assert.equal(street.material.stencilFuncMask, 1)
  assert.equal(street.material.stencilRef, 0)
  const rail = patch('railLight')
  assert.equal(street.material.uniforms.time, rail.material.uniforms.time)
  const spill = patch('lineSpill')
  const { time } = rail.material.uniforms
  const bow = patch('bowGlass')
  const benchLight = patch('bowBench')
  const tower = scene.getObjectsByProperty('name', 'Atmosphere • lineTower')
  // The departing lattice and the running drops must share all four
  // window outlines and skip the posts in front of the bench.
  const windowPoints = bow.geometry.attributes.position.array
  assert.equal(windowPoints.length, 48)
  for (let i = 0; i < 4; i++) {
    assert.deepEqual(windowPoints.slice(i * 12, (i + 1) * 12), tower[i].geometry.attributes.position.array)
    assert.ok(bow.renderOrder < tower[i].renderOrder)
  }
  assert.equal(benchLight.geometry.attributes.position.count, 12)
  const rear = scene.getObjectsByProperty('name', 'Atmosphere • sill')[1]
  assert.ok(benchLight.renderOrder < rear.renderOrder)
  for (const surface of [bow, benchLight]) {
    assert.equal(surface.material.uniforms.time, time)
    assert.equal(surface.material.stencilFunc, T.EqualStencilFunc)
    assert.equal(surface.material.stencilFuncMask, 1)
    assert.equal(surface.material.stencilRef, 0)
    assert.equal(surface.material.stencilWriteMask, 0)
  }
  const prints = patch('carPrints')
  assert.equal(prints.material.uniforms.time, time)
  assert.equal(prints.material.stencilFuncMask, 1)
  assert.equal(prints.material.stencilRef, 0)
  const corners = prints.geometry.attributes.position
  const onCard = (i) => new T.Vector3().fromBufferAttribute(corners, i)
  const centres = [[297, 139], [325, 124], [352, 111], [384, 95],
    [423, 76], [453, 60], [481, 46], [505, 34]]
  for (const [i, [x, y]] of centres.entries()) {
    const k = 4 * i
    const centre = new T.Vector3(...world(point(x, y)))
    const covers = j => new T.Triangle(onCard(k), onCard(k + j), onCard(k + j + 1)).containsPoint(centre)
    assert.ok(covers(1) || covers(2), 'misaligned glass over print ' + i)
    if (k) assert.ok(onCard(k).x > onCard(k - 3).x, 'leave the frame between prints unlit')
  }
  // The umbrella shares the leather pass. The crook, both sides of the
  // folded hem and the ferrule must all lie inside its projected outline.
  const bench = patch('upholstery').geometry
  const seat = new T.Triangle()
  for (const [x, y] of [[254, 342], [273, 330], [273, 349], [350, 302]]) {
    const sample = new T.Vector3(...world(point(x, y)))
    let covered = false
    for (let i = 0; i < bench.index.count; i += 3) {
      const at = (j) => new T.Vector3().fromBufferAttribute(bench.attributes.position, bench.index.getX(i + j))
      if (seat.set(at(0), at(1), at(2)).containsPoint(sample)) covered = true
    }
    assert.ok(covered, 'umbrella clipped at ' + x + ', ' + y)
  }
  for (const surface of [patch('upholstery'), patch('saloon')]) {
    assert.equal(surface.material.uniforms.time, time)
    assert.equal(surface.material.stencilFunc, T.EqualStencilFunc)
    assert.equal(surface.material.stencilFuncMask, 1)
    assert.equal(surface.material.stencilRef, 0)
    assert.equal(surface.material.stencilWriteMask, 0)
    assert.ok(surface.renderOrder > rail.renderOrder && surface.renderOrder < spill.renderOrder)
  }
  const frame = (t, reduced, age) =>
    draw(t, { x: 319, y: 382, h: 0 }, { illuminate() {} }, 1, reduced, {}, undefined, age)
  frame(2.8, false, 0)
  assert.equal(time.value, 2.8)
  assert.equal(spill.visible, false)
  frame(4.2, false, 3)
  assert.equal(street.material.uniforms.param.value, 1)
  assert.ok(street.renderOrder > patch('lamp').renderOrder)
  assert.ok(street.renderOrder < patch('lineTower').renderOrder)
  assert.equal(spill.visible, true)
  frame(8, true, 4)
  assert.equal(street.material.uniforms.param.value, 0)
  assert.equal(time.value, 4.2)
  assert.equal(spill.visible, false)
  frame(9.1, false, 7)
  assert.equal(street.material.uniforms.param.value, 1)
  assert.equal(time.value, 9.1)
  assert.equal(spill.visible, false)
})

test('The Glass Car reveals the window behind each swinging grip in a single masked pass', () => {
  const scene = new T.Scene()
  atmosphere(scene, new T.Texture(), 'gondola', locations.gondola)
  const patches = scene.getObjectsByProperty('name', 'Atmosphere • behindStrap')
  assert.equal(patches.length, 1)
  const { material, geometry } = patches[0]
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  const { position, uv } = geometry.attributes
  assert.equal(position.count, 36)
  assert.equal(uv.count, position.count)
  assert.equal(geometry.index.count, 54)
  for (let i = 0; i < 9; i++) {
    const start = i * 4
    const quad = geometry.index.array.slice(i * 6, i * 6 + 6)
    assert.deepEqual(new Set(quad), new Set([start, start + 1, start + 2, start + 3]))
    assert.equal(uv.getX(start), 0)
    assert.equal(uv.getY(start + 2), 1)
    assert.ok(position.getX(start + 1) > position.getX(start))
    assert.ok(position.getZ(start + 2) > position.getZ(start))
  }
})

test('The three floor marks stay on the plaster behind the walker in one draw', () => {
  const scene = new T.Scene()
  const map = new T.Texture()
  const draw = atmosphere(scene, map, 'stairs', locations.stairs)
  const signs = scene.getObjectsByProperty('name', 'Atmosphere • stairSigns')
  assert.equal(signs.length, 1)
  const { geometry, material } = signs[0]
  assert.equal(material.uniforms.plate.value, map)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(geometry.index.count, 18)
  const positions = geometry.getAttribute('position')
  const original = positions.array.slice()
  for (const [row, height] of [99, 338, 563].entries()) {
    const start = 4 * row
    const top = positions.getZ(start) * sin + 700
    const bottom = positions.getZ(start + 2) * sin + 700
    assert.ok(Math.abs((top + bottom) / 2 - height) < 0.01)
    assert.ok(positions.getZ(start + 1) > positions.getZ(start))
    assert.ok(positions.getX(start) + 512 > 295)
    assert.ok(positions.getX(start + 1) + 512 < 350)
  }
  for (const exit of locations.stairs.exits) draw(3, exit.arrival, { illuminate() {} }, 1, true)
  assert.deepEqual(positions.array, original)
})

test('Stair rain pauses on both panes and landings while floor contact follows the climb', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'stairs', locations.stairs)
  const glass = scene.children.filter(m => m.name === 'Atmosphere • stairGlass')
  const turns = scene.getObjectByName('Atmosphere • stairPool')
  assert.equal(glass.length, 2)
  assert.equal(turns.geometry.index.count, 12)
  assert.equal(turns.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(turns.material.stencilFuncMask, 1)
  assert.equal(turns.material.stencilRef, 0)
  const { time, stairFoot } = turns.material.uniforms
  // Both rails of the enamel band stay within each painted pane.
  scene.updateMatrixWorld(true)
  for (const [i, pane] of glass.entries()) {
    assert.equal(pane.material.uniforms.time, time)
    assert.equal(pane.material.stencilFunc, T.EqualStencilFunc)
    assert.equal(pane.material.stencilRef, 0)
    for (const dx of [-28, 28]) {
      for (const dy of [-9, 9]) {
        const y = (i ? 545 : 198) + 0.52 * dx + dy
        const from = new T.Vector3(...world(point(456 + dx, y)))
        from.y = 1
        const ray = new T.Raycaster(from, new T.Vector3(0, -1, 0))
        assert.ok(ray.intersectObject(pane, false).length)
      }
    }
  }
  const foot = stairFoot.value
  const player = { illuminate() {} }
  draw(2, { x: 491, y: 691, h: 112 }, player, 1, false)
  assert.deepEqual(foot.toArray(), [491, 691, 112])
  draw(5, { x: 431, y: 481, h: 343 }, player, 1, true)
  assert.equal(time.value, 2)
  assert.deepEqual(foot.toArray(), [431, 481, 343])
  draw(6, { x: 262, y: 710 }, player, 1, false)
  assert.equal(time.value, 6)
  assert.deepEqual(foot.toArray(), [262, 710, 0])
})

test('The baggage scale, lamp chain and door lights follow the claim stub clock and stay behind the porter', () => {
  const scene = new T.Scene()
  const map = new T.Texture()
  const draw = atmosphere(scene, map, 'luggage', locations.luggage)
  const [scale] = scene.getObjectsByProperty('name', 'Atmosphere • luggageDial')
  const { material } = scale
  const { uniforms } = material
  const ticket = scene.getObjectByName('Atmosphere • claimStub').material.uniforms
  assert.equal(uniforms.plate.value, map)
  const lamp = scene.getObjectByName('Atmosphere • claimLamp')
  const shades = scene.getObjectsByProperty('name', 'Atmosphere • platformShade')
  assert.equal(shades.length, 2)
  assert.ok(lamp)
  for (const shade of [lamp, ...shades]) {
    assert.equal(shade.geometry.index.count, 6)
    const { material } = shade
    assert.equal(material.uniforms.plate.value, map)
    assert.equal(material.uniforms.time, ticket.time)
    assert.equal(material.stencilFunc, T.EqualStencilFunc)
    assert.equal(material.stencilRef, 0)
    assert.equal(material.stencilFuncMask, 1)
    assert.equal(material.stencilWriteMask, 0)
  }
  assert.equal(lamp.material.uniforms.speed.value, 1)
  assert.equal(lamp.material.uniforms.phase.value, 0)
  assert.equal(uniforms.time, ticket.time)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilWriteMask, 0)
  const at = (t, reduced = false) => {
    draw(t, { x: 256, y: 396, h: 0 }, { illuminate() {} }, 2, reduced)
    return uniforms.time.value
  }
  assert.equal(at(5.15), 5.15)
  assert.equal(at(5.6, true), 5.15)
  assert.equal(at(6.25), 6.25)
})

test('Vault door light follows the booth clock and stays behind visitors on the threshold', () => {
  const scene = new T.Scene()
  const plate = new T.Texture()
  const draw = atmosphere(scene, plate, 'barrels', locations.barrels)
  const patches = scene.getObjectsByProperty('name', 'Atmosphere • vaultThreshold')
  assert.equal(patches.length, 1)
  const { material } = patches[0]
  assert.equal(material.uniforms.plate.value, plate)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  const { time } = material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere • vaultWax').material.uniforms.time)
  const frame = (t, reduced = false) => {
    draw(t, { x: 85, y: 330, h: 0 }, { illuminate() {} }, 2, reduced)
    return time.value
  }
  assert.equal(frame(1.2), 1.2)
  assert.equal(frame(3.6, true), 1.2)
  assert.equal(frame(5.3), 5.3)
})

test('Vault candles share their light with the pear and freeze behind the visitor', () => {
  const scene = new T.Scene()
  const map = new T.Texture()
  const draw = atmosphere(scene, map, 'barrels', locations.barrels)
  const { material } = scene.getObjectByName('Atmosphere • vaultWax')
  const { param, time, plate } = material.uniforms
  assert.equal(plate.value, map)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  const lamps = scene.getObjectsByProperty('name', 'Atmosphere • lamp')
  assert.ok(lamps.some((m) => m.material.uniforms.amount === param && m.material.uniforms.time === time))
  const frame = (t, reduced = false) => {
    draw(t, { x: 262, y: 316, h: 0 }, { illuminate() {} }, 2, reduced)
    return [time.value, param.value]
  }
  const values = Array.from({ length: 60 }, (_, i) => frame(i / 15)[1])
  assert.ok(Math.min(...values) > 0.35)
  assert.ok(Math.max(...values) - Math.min(...values) > 0.16)
  const last = frame(4)
  assert.deepEqual(frame(7, true), last)
  assert.notEqual(frame(8)[1], last[1])
})

test('Through the laundry door the same two machines spin behind the frame and freeze on reduced motion', () => {
  const drums = (room) => {
    const scene = new T.Scene()
    const draw = atmosphere(scene, new T.Texture(), room, locations[room])
    const ports = scene.getObjectsByProperty('name', 'Atmosphere • drum')
    return { ports, draw }
  }
  const { ports, draw } = drums('utility')
  const inside = drums('laundry').ports
  assert.equal(ports.length, 2)
  for (const [i, port] of ports.entries()) {
    const { material } = port
    const { time, phase, speed } = material.uniforms
    const match = inside[i].material
    assert.equal(material.defines.THROUGH_DOOR, 1)
    assert.equal(match.defines.THROUGH_DOOR, undefined)
    assert.equal(phase.value, match.uniforms.phase.value)
    assert.equal(speed.value, match.uniforms.speed.value)
    assert.equal(time, ports[0].material.uniforms.time)
    assert.equal(material.stencilRef, 0)
    assert.equal(material.stencilFuncMask, 1)
    assert.equal(port.geometry.index.count, 6)
  }
  const read = (t, quiet) => {
    draw(t, { x: 565, y: 231, h: 0 }, { illuminate() {} }, 1, quiet)
    return ports[0].material.uniforms.time.value
  }
  const held = read(3, false)
  assert.equal(read(4, true), held)
  assert.notEqual(read(5, false), held)
})

test('Both extractors stay inside their painted grilles and stop with the corridor clock', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'utility', locations.utility)
  const fans = scene.getObjectsByProperty('name', 'Atmosphere • extractor')
  assert.equal(fans.length, 2)
  const clock = scene.getObjectByName('Atmosphere • washSpill').material.uniforms.time
  for (const [i, fan] of fans.entries()) {
    const { material, geometry } = fan
    assert.equal(material.uniforms.time, clock)
    assert.equal(material.stencilFuncMask, 1)
    assert.equal(material.stencilRef, 0)
    assert.equal(material.stencilWriteMask, 0)
    const [x, y] = i ? [720, 85] : [532, 109.1]
    const centre = geometry.getAttribute('position')
    for (const j of [0, 1]) {
      assert.ok(Math.abs((centre.getX(j) + centre.getX(j + 2)) / 2 + 512 - x) < 0.001)
      assert.ok(Math.abs((centre.getZ(j) + centre.getZ(j + 2)) * sin / 2 + 700 - y) < 0.001)
    }
  }
  const [left, right] = fans.map(fan => fan.material.uniforms.speed.value)
  assert.ok(left * right < 0 && Math.abs(left) !== Math.abs(right))
  const frame = (t, quiet) => draw(t, { x: 548, y: 240, h: 0 }, { illuminate() {} }, 1, quiet)
  frame(2, false)
  frame(4, true)
  assert.equal(clock.value, 2)
  frame(5, false)
  assert.equal(clock.value, 5)
})

test('The Laundromat sill casts one moving light over the porter and Utility Corridor tiles', () => {
  const scene = new T.Scene()
  const coat = new T.MeshBasicMaterial()
  coat.userData.actorFinish = 'porter'
  scene.add(new T.Mesh(new T.BoxGeometry(), coat))
  const plate = new T.Texture()
  const draw = atmosphere(scene, plate, 'utility', locations.utility)
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: 'void main() {' }
  coat.onBeforeCompile(shader)
  const { material } = scene.getObjectByName('Atmosphere • washSpill')
  assert.equal(material.stencilFuncMask, 5)
  assert.equal(material.stencilRef, 4)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(material.uniforms.plate.value, plate)
  const { time, contactPoint } = material.uniforms
  assert.equal(shader.uniforms.utilityTime, time)
  // Lather travels on the wet tile only, using the same reduced-motion clock.
  assert.match(material.fragmentShader, /float suds=/)
  assert.doesNotMatch(shader.fragmentShader, /float suds=/)
  for (const program of [material, shader]) {
    assert.match(program.fragmentShader, /#define UTILITY_LIGHTS/)
    assert.match(program.fragmentShader, /vec3 washBeam\(/)
  }
  const step = (x, y, t, quiet) => {
    draw(t, { x, y, h: 0 }, { illuminate() {} }, 1.5, quiet)
    assert.deepEqual(contactPoint.value.toArray(), [x, y])
  }
  step(586, 209, 1.1, false)
  step(600, 216, 1.3, true)
  assert.equal(time.value, 1.1)
  step(536, 243, 1.4, false)
  step(558, 233, 2.2, true)
  assert.equal(time.value, 1.4)
  step(545, 239, 3.1, false)
  assert.equal(time.value, 3.1)
})

test('The Blade Shop doorway lights the floor behind the porter and tracks him in reduced motion', () => {
  const scene = new T.Scene()
  const plate = new T.Texture()
  const draw = atmosphere(scene, plate, 'blade', locations.blade)
  const { material } = scene.getObjectByName('Atmosphere • skateSpill')
  assert.equal(material.stencilFuncMask, 5)
  assert.equal(material.stencilRef, 4)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(material.uniforms.plate.value, plate)
  const { time, contactPoint } = material.uniforms
  const step = (x, y, t, quiet) => {
    draw(t, { x, y, h: 0 }, { illuminate() {} }, 1.5, quiet)
    assert.deepEqual(contactPoint.value.toArray(), [x, y])
  }
  step(612, 289, 3.7, false)
  step(545, 318, 4.3, true)
  assert.equal(time.value, 3.7)
  step(410, 381, 5.2, false)
  assert.equal(time.value, 5.2)
})

test('The bandstand lamp stays aimed at the boards when the overhead spots move', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'jazz', locations.jazz)
  const { sourceCount, sources } = porter.compile()
  const { material } = scene.getObjectByName('Atmosphere • standLamp')
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  const { time, contactPoint } = material.uniforms
  const step = (x, y, t, quiet) => {
    const p = { x, y, h: 62 }
    porter.root.position.set(...world(p))
    draw(t, p, { illuminate() {} }, 1.5, quiet)
    assert.deepEqual(contactPoint.value.toArray(), [x, y])
    const data = sources.value
    for (let i = 0; i < 12 * sourceCount.value; i += 12) {
      if (data[i] !== 530 || data[i + 7] !== 1) continue
      assert.deepEqual(Array.from(data.slice(i, i + 4)), [530, 325, -16, 65])
      assert.equal(data[i + 11], 0)
      return
    }
    assert.fail('No light on the coat')
  }
  step(491, 377, 2.1, false)
  step(512, 389, 3.7, true)
  assert.equal(time.value, 2.1)
  step(525, 398, 5.4, false)
  assert.equal(time.value, 5.4)
})

test('The rotunda ticket leaves the painted slot on the rustle and shares its shadow clock', () => {
  const scene = new T.Scene()
  const room = locations.rotunda
  const draw = atmosphere(scene, new T.Texture(), 'rotunda', room)
  const layers = scene.children.filter((mesh) => mesh.name === 'Atmosphere • letter')
  assert.deepEqual(layers.map((m) => m.material.uniforms.param.value), [1, -1, 0])
  const clock = layers[0].material.uniforms.time
  for (const { material, geometry } of layers) {
    const { time, origin, landing, width, speed, phase, param } = material.uniforms
    assert.equal(material.defines.TICKET, 1)
    assert.equal(geometry.parameters.widthSegments, 16)
    assert.equal(time, clock)
    assert.equal(material.stencilFuncMask, param.value > 0 ? 5 : 1)
    assert.ok(Math.abs(origin.value.x + 512 - 282.5) < 0.1)
    assert.ok(Math.abs(origin.value.z * sin + 700 - origin.value.y * cos - 148.4) < 0.1)
    assert.equal(landing.value.x + 512, 311)
    assert.ok(Math.abs(landing.value.z * sin + 700 - 211) < 1e-6)
    assert.equal(width.value, 12.4)
    assert.equal(speed.value, 1 / 14)
    const release = -phase.value / speed.value
    const sounds = []
    for (const at of [release - 0.65, release, release + 14]) {
      playCues('rotunda', at - 0.001, at + 0.001, (x, kind) => sounds.push(kind))
    }
    assert.deepEqual(sounds, ['type', 'paper', 'paper'])
  }
  const player = { illuminate() {} }
  const visitor = { x: 264, y: 211, h: 0 }
  draw(2.35, visitor, player, 2, false)
  draw(3.6, visitor, player, 2, true)
  assert.equal(clock.value, 2.35)
  draw(4.8, visitor, player, 2, false)
  assert.equal(clock.value, 4.8)
})

test('The archive sheet and shadow share the roller, rustle cue, clock and landing', () => {
  const scene = new T.Scene()
  const room = locations.archive
  const draw = atmosphere(scene, new T.Texture(), 'archive', room)
  const pair = scene.children.filter((m) => m.name === 'Atmosphere • letter')
  assert.equal(pair.length, 2)
  const clock = pair[0].material.uniforms.time
  for (const { geometry, material } of pair) {
    const { origin, landing, speed, phase, time } = material.uniforms
    assert.equal(material.defines.TYPEWRITER, 1)
    assert.equal(geometry.parameters.heightSegments, 12)
    assert.equal(time, clock)
    const roller = { x: origin.value.x + 512, y: origin.value.z * sin + 700 - origin.value.y * cos }
    assert.ok(Math.abs(roller.x - 366.4) < 0.01)
    assert.ok(Math.abs(roller.y - 306.85) < 0.1)
    assert.equal(speed.value, 1 / 14)
    assert.ok(Math.abs(-phase.value / speed.value - 4.2) < 0.001)
    assert.equal(landing.value.x + 512, 403)
    assert.equal(landing.value.z * sin + 700, 426)
  }
  const at = room.doors[0].arrival
  draw(3.52, at, { illuminate() {} }, 2, false)
  draw(5.8, at, { illuminate() {} }, 2, true)
  assert.equal(clock.value, 3.52)
  draw(6.3, at, { illuminate() {} }, 2, false)
  assert.equal(clock.value, 6.3)
})

test('The Bathhouse arch and column catch only the shallow pool light and pause with it', () => {
  const scene = new T.Scene()
  shadowPass({})(scene, locations.bathhouse, 'bathhouse')
  assert.equal(scene.getObjectByName('Floor coverage').material.depthTest, true)
  assert.equal(scene.getObjectByName('Light-space shadow').material.depthTest, true)
  const draw = atmosphere(scene, new T.Texture(), 'bathhouse', locations.bathhouse)
  const tiles = scene.getObjectByName('Atmosphere • bathReturn')
  const [arch, ...basins] = scene.getObjectsByProperty('name', 'Atmosphere • water')
  assert.equal(arch.material.defines.BEACH_ARCH, 1)
  for (const basin of basins) assert.equal(basin.material.defines.BEACH_ARCH, undefined)
  assert.equal(tiles.geometry.index.count, 24)
  assert.equal(tiles.material.stencilFuncMask, 1)
  assert.equal(tiles.material.stencilRef, 0)
  assert.equal(tiles.material.stencilWriteMask, 0)
  const { time, phase, speed } = tiles.material.uniforms
  assert.equal(time, arch.material.uniforms.time)
  assert.equal(phase.value, arch.material.uniforms.phase.value)
  assert.equal(speed.value, arch.material.uniforms.speed.value)
  const at = (t, reduced) => draw(t, point(127, 183), { illuminate() {} }, 1.6, reduced)
  at(2.5, false)
  at(4, true)
  assert.equal(time.value, 2.5)
  at(6, false)
  assert.equal(time.value, 6)
})

test('The bath sheet stays on the front bench and shares the water clock through a pause', () => {
  const scene = new T.Scene()
  const map = new T.Texture()
  const draw = atmosphere(scene, map, 'bathhouse', locations.bathhouse)
  const sheet = scene.getObjectByName('Atmosphere \u2022 bathSheet')
  const water = scene.getObjectByName('Atmosphere \u2022 water')
  const { time, plate } = sheet.material.uniforms
  assert.equal(time, water.material.uniforms.time)
  assert.equal(plate.value, map)
  assert.equal(sheet.material.stencilFuncMask, 1)
  assert.equal(sheet.material.stencilRef, 0)
  assert.equal(sheet.material.stencilWriteMask, 0)
  const position = sheet.geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const { x, y } = ground(new T.Vector3().fromBufferAttribute(position, i))
    assert.ok(Math.abs(Math.abs(x - 398) - 28) < .001)
    assert.ok(Math.abs(Math.abs(y - 292) - 25) < .001)
  }
  const pass = (t, quiet) => {
    draw(t, point(416, 272), { illuminate() {} }, 2.1, quiet)
    return time.value
  }
  const first = pass(1, false)
  const next = pass(1.5, false)
  assert.notEqual(first, next)
  assert.equal(pass(4, true), next)
  assert.equal(pass(8, true), next)
  assert.notEqual(pass(9, false), next)
})

test('The changing room reflection follows the west tube and keeps moving boots clear during a pause', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'bathhouse', locations.bathhouse)
  const light = scene.getObjectByName('Atmosphere \u2022 changingTube')
  const { time, param, contactPoint } = light.material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere \u2022 water').material.uniforms.time)
  assert.ok(scene.children.some(m => m.name.endsWith('lamp') && m.material.uniforms.amount === param))
  assert.notEqual(param, scene.getObjectByName('Atmosphere \u2022 basinMist').material.uniforms.param)
  assert.equal(light.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(light.material.stencilFuncMask, 1)
  assert.equal(light.material.stencilRef, 0)
  const frame = (t, x, held = false) => {
    draw(t, point(x, 231), { illuminate() {} }, 1.92, held)
    assert.deepEqual(contactPoint.value.toArray(), [x, 231])
    return [time.value, param.value]
  }
  const lit = frame(0.5, 305)
  const dim = frame(1.73, 315)
  assert.ok(lit[1] > 0.24 && dim[1] < 0)
  assert.deepEqual(frame(4, 329, true), dim)
  assert.ok(frame(4, 335)[1] > 0.24)
})

test('Three misted basin mirrors follow the tubes, freeze with the water and clear the porter', () => {
  const scene = new T.Scene()
  const map = new T.Texture()
  const draw = atmosphere(scene, map, 'bathhouse', locations.bathhouse)
  const mist = scene.getObjectByName('Atmosphere • basinMist')
  const { material } = mist
  const { time, param, plate } = material.uniforms
  assert.equal(mist.geometry.index.count, 18)
  assert.equal(mist.geometry.attributes.position.count, 12)
  assert.equal(plate.value, map)
  assert.equal(time, scene.getObjectByName('Atmosphere • basinLeak').material.uniforms.time)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilWriteMask, 0)
  const at = (t, reduced = false) => {
    draw(t, { x: 550, y: 295, h: 0 }, { illuminate() {} }, 2, reduced)
    return [time.value, param.value]
  }
  const steady = at(3.5)
  const dim = at(4.185)
  assert.ok(steady[1] > 0 && dim[1] < 0)
  assert.deepEqual(at(6, true), dim)
  assert.deepEqual(at(6), [6, steady[1]])
})

test('Bathhouse grate clears between releases and stays quiet in reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'bathhouse', locations.bathhouse)
  const vent = scene.getObjectByName('Atmosphere • ventSteam')
  const leak = scene.getObjectByName('Atmosphere • basinLeak')
  const { time, param } = vent.material.uniforms
  assert.equal(time, leak.material.uniforms.time)
  assert.ok(vent.renderOrder > leak.renderOrder)
  assert.equal(vent.material.stencilFuncMask, 1)
  assert.equal(vent.material.stencilRef, 0)
  assert.equal(vent.material.stencilWriteMask, 0)
  const at = (t, reduced = false) => {
    draw(t, { x: 685, y: 346, h: 0 }, { illuminate() {} }, 1, reduced)
    return vent.visible ? param.value : null
  }
  assert.equal(at(1.5), 1.5)
  assert.equal(at(2, true), null)
  assert.equal(time.value, 1.5)
  assert.equal(at(4.7), 4.7)
  assert.equal(at(4.9), null)
  assert.equal(at(9.35), null)
  assert.ok(Math.abs(at(10.8) - 1.4) < 1e-6)
})

test('The fluorescent pair and washer tops follow the coat light through a dip and a pause', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'laundry', locations.laundry)
  const bank = scene.getObjectByName('Atmosphere • dryerLights')
  const { param } = bank.material.uniforms
  const source = scene.getObjectsByProperty('name', 'Atmosphere • lamp')
    .find(m => m.material.uniforms.amount === param)
  assert.ok(source)
  assert.equal(bank.material.stencilFuncMask, 1)
  assert.equal(bank.material.stencilRef, 0)
  const frame = (t, held = false) => {
    draw(t, { x: 414, y: 431, h: 0 }, { illuminate() {} }, 1, held)
    return param.value
  }
  const bright = frame(0.2)
  const dim = frame(1.78)
  assert.ok(dim > 0 && dim < 0.6 * bright)
  assert.equal(frame(3.3, true), dim)
  assert.equal(frame(6.1, true), dim)
  assert.ok(frame(6.1) > 0.85 * bright)
})

test('The four washer timers share the drum clock and hold their brass highlights during a pause', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'laundry', locations.laundry)
  const timers = scene.getObjectByName('Atmosphere \u2022 cycleDial')
  const drum = scene.getObjectByName('Atmosphere \u2022 drum')
  const { uniforms, stencilFuncMask, stencilRef } = timers.material
  assert.equal(timers.geometry.index.count, 24)
  assert.equal(stencilFuncMask, 1)
  assert.equal(stencilRef, 0)
  assert.equal(uniforms.param, drum.material.uniforms.param)
  assert.equal(uniforms.time, drum.material.uniforms.time)
  const frame = (t, held = false) => draw(t, { x: 414, y: 431, h: 0 }, { illuminate() {} }, 1, held)
  frame(1.78)
  const dim = uniforms.param.value
  frame(3.3, true)
  assert.equal(uniforms.time.value, 1.78)
  assert.equal(uniforms.param.value, dim)
  frame(4)
  assert.ok(uniforms.param.value > dim)
  assert.equal(uniforms.time.value, 4)
})

test('The powder carton stays on the left washer and its foil gleam pauses with the drums', () => {
  const scene = new T.Scene()
  const map = new T.Texture()
  const draw = atmosphere(scene, map, 'laundry', locations.laundry)
  const carton = scene.getObjectByName('Atmosphere \u2022 powderCarton')
  const drum = scene.getObjectByName('Atmosphere \u2022 drum')
  const { time, plate } = carton.material.uniforms
  assert.equal(time, drum.material.uniforms.time)
  assert.equal(plate.value, map)
  assert.equal(carton.material.stencilFuncMask, 1)
  assert.equal(carton.material.stencilRef, 0)
  assert.equal(carton.material.stencilWriteMask, 0)
  const position = carton.geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const { x, y } = ground(new T.Vector3().fromBufferAttribute(position, i))
    assert.ok(Math.abs(Math.abs(x - 107) - 31) < .001)
    assert.ok(Math.abs(Math.abs(y - 371) - 33.5) < .001)
  }
  const pass = (t, quiet) => {
    draw(t, point(207, 476), { illuminate() {} }, 2.1, quiet)
    return time.value
  }
  const first = pass(1, false)
  const next = pass(1.5, false)
  assert.notEqual(first, next)
  assert.equal(pass(4, true), next)
  assert.equal(pass(8, true), next)
  assert.notEqual(pass(9, false), next)
})

test('Only the five laundromat doors share the fluorescent dip, with the load and light held together', () => {
  for (const [id, rates] of [['laundry', [1.28, -1.06, 1.02, 1.33, -0.87]], ['linen', [1.31, -1.5, 1.73]]]) {
    const scene = new T.Scene()
    const draw = atmosphere(scene, new T.Texture(), id, locations[id])
    const drums = scene.getObjectsByProperty('name', 'Atmosphere • drum').map(m => m.material.uniforms)
    assert.deepEqual(drums.map(d => d.speed.value), rates)
    assert.equal(new Set(drums.map(d => d.phase.value)).size, rates.length)
    const bank = scene.getObjectByName('Atmosphere • dryerLights')
    for (const d of drums) {
      if (id === 'laundry') assert.equal(d.param, bank.material.uniforms.param)
      else assert.equal(d.param.value, 0)
    }
    const frame = (t, held = false) => {
      draw(t, { x: 414, y: 431, h: 0 }, { illuminate() {} }, 1, held)
      return drums.map(d => [d.time.value, d.param.value])
    }
    const lit = frame(0.2)
    const dip = frame(1.78)
    assert.deepEqual(frame(4.9, true), dip)
    const resumed = frame(5)
    dip.forEach(([clock, level], i) => {
      assert.ok(lit[i][0] < clock && resumed[i][0] > clock)
      if (id === 'laundry') assert.ok(level > 0 && level < lit[i][1] * 0.6)
      else assert.equal(level, 0)
    })
  }
})

test('The drink case and tile reflection dim with the lamp and leave the coin return clear', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'laundry', locations.laundry)
  const glass = scene.getObjectByName('Atmosphere • drinkCase')
  const { position } = glass.geometry.attributes
  assert.equal(position.count, 8)
  assert.equal(glass.material.stencilFuncMask, 1)
  assert.equal(glass.material.stencilRef, 0)
  for (let i = 0; i < 4; i++) assert.ok(position.getX(i) + 512 < 675)
  const lamp = scene.children.find(m => {
    if (m.name !== 'Atmosphere • lamp') return false
    const center = new T.Box3().setFromBufferAttribute(m.geometry.attributes.position).getCenter(new T.Vector3())
    return Math.abs(center.x + 512 - 631) < 0.01 && Math.abs(center.z * sin + 700 - 467) < 0.01
  })
  const { contactPoint, param } = glass.material.uniforms
  const frame = (t, x, reduced = false) => {
    draw(t, { x, y: 540, h: 0 }, { illuminate() {} }, 1, reduced)
    assert.deepEqual(contactPoint.value.toArray(), [x, 540])
    assert.ok(Math.abs(lamp.material.uniforms.amount.value - 0.24 * param.value) < 1e-5)
    return param.value
  }
  const full = frame(0, 550)
  const dim = frame(2 / 0.87, 601)
  assert.ok(dim < full * 0.6 && dim > 0)
  assert.equal(frame(12, 580, true), dim)
  assert.ok(frame(13, 593) > dim)
})

test('Rain covers the three Ivory Suite panes in one layer and pauses with the bay light', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'suite', locations.suite)
  const panes = scene.getObjectsByProperty('name', 'Atmosphere • bayRain')
  assert.equal(panes.length, 1)
  assert.equal(scene.getObjectByName('Atmosphere • rain'), undefined)
  const [{ geometry, material }] = panes
  const bounds = new T.Box3().setFromBufferAttribute(geometry.attributes.position)
  assert.equal(geometry.attributes.position.count, 4)
  for (const [x, y] of [[342, 187], [392, 75], [451, 198]]) {
    assert.ok(bounds.containsPoint(new T.Vector3(...world(point(x, y)))))
  }
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(material.stencilRef, 0)
  const { time } = material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere • bayCarpet').material.uniforms.time)
  for (const [t, quiet, expected] of [[3, false, 3], [7, true, 3], [9, false, 9]]) {
    draw(t, point(404, 328), { illuminate() {} }, 1, quiet)
    assert.equal(time.value, expected)
  }
})

test('The Ivory Suite bay shares one light across the carpet and coat and holds it in reduced motion', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'suite', locations.suite)
  const carpet = scene.getObjectByName('Atmosphere • bayCarpet')
  assert.equal(carpet.material.stencilFuncMask, 5)
  assert.equal(carpet.material.stencilRef, 4)
  const { time } = carpet.material.uniforms
  assert.equal(porter.compile().bayTime, time)
  const bounds = new T.Box3().setFromBufferAttribute(carpet.geometry.attributes.position)
  for (const [x, y, t, reduced, expected] of [
    [347, 402, 1, false, 1],
    [421, 393, 2, false, 2],
    [453, 403, 5, true, 2],
    [479, 403, 7, false, 7],
  ]) {
    const p = { x, y, h: 0 }
    porter.root.position.set(...world(p))
    assert.ok(bounds.containsPoint(porter.root.position))
    draw(t, p, { illuminate() {} }, 1, reduced)
    assert.equal(time.value, expected)
  }
})

test('Both breakfast settings sit behind the porter and the silver holds its light in reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'suite', locations.suite)
  const tray = scene.getObjectByName('Atmosphere • silverService')
  const { position } = tray.geometry.attributes
  assert.equal(position.count, 4)
  assert.equal(tray.material.stencilFuncMask, 1)
  assert.equal(tray.material.stencilRef, 0)
  const bounds = new T.Box3().setFromBufferAttribute(position)
  for (const [x, y] of [[434, 209], [452, 222], [426, 234], [435, 239]]) {
    assert.ok(bounds.containsPoint(new T.Vector3(x - 512, 0, (y - 700) / sin)))
  }
  const { time, phase } = tray.material.uniforms
  assert.equal(phase.value, 0)
  const frame = (t, reduced = false) => {
    draw(t, { x: 440, y: 320, h: 0 }, { illuminate() {} }, 1, reduced)
    return time.value
  }
  assert.equal(frame(1.5), 1.5)
  assert.equal(frame(4, true), 1.5)
  assert.equal(frame(6), 6)
})

test('The lobby letters cover the pigeonhole marker behind the actors and hold with the room', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'lobby', locations.lobby)
  const post = scene.getObjectByName('Atmosphere • collectorPost')
  const bounds = new T.Box3().setFromBufferAttribute(post.geometry.attributes.position)
  for (const [x, y] of [[588, 470], [587, 465], [574, 476]]) {
    assert.ok(bounds.containsPoint(new T.Vector3(...world({ x, y, h: 0 }))))
  }
  assert.equal(post.material.stencilFuncMask, 1)
  assert.equal(post.material.stencilRef, 0)
  const frame = (time, reduced = false) => {
    draw(time, { x: 585, y: 640, h: 0 }, { illuminate() {} }, 1, reduced)
    return post.material.uniforms.time.value
  }
  assert.equal(frame(2), 2)
  assert.equal(frame(5, true), 2)
  assert.equal(frame(7), 7)
})

test('The upstairs washbasin keeps one-second time and holds the bead and ripples together', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'apartment', locations.apartment)
  const tap = scene.getObjectByName('Atmosphere • washstand')
  const bounds = new T.Box3().setFromBufferAttribute(tap.geometry.attributes.position)
  for (const [x, y] of [[577, 281], [579.25, 282.5], [579.25, 287.56]]) {
    assert.ok(bounds.containsPoint(new T.Vector3(...world({ x, y, h: 0 }))))
  }
  assert.equal(tap.material.stencilFuncMask, 1)
  assert.equal(tap.material.stencilRef, 0)
  const { time, speed, phase } = tap.material.uniforms
  const frame = (t, reduced = false) => {
    draw(t, { x: 530, y: 396, h: 276 }, { illuminate() {} }, 1, reduced)
    return time.value * speed.value + phase.value
  }
  assert.equal(frame(0.75), 0.75)
  assert.equal(frame(1.75), 1.75)
  assert.equal(frame(2.25, true), 1.75)
  assert.equal(frame(3.25), 3.25)
})

test('The envelope slips from the green case on the paper cue and lands inside the floor mask', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'luggage', locations.luggage)
  const layers = scene.children.filter(m => m.material?.defines?.CASE_LETTER)
  assert.deepEqual(layers.map(m => m.material.uniforms.param.value), [1, -1, 0])
  const clock = scene.getObjectByName('Atmosphere • claimStub').material.uniforms.time
  for (const { material, geometry } of layers) {
    const { time, origin, landing, param, speed, phase } = material.uniforms
    assert.equal(time, clock)
    assert.equal(speed.value, 1 / 16)
    assert.equal(-phase.value / speed.value, 5)
    assert.equal(material.stencilFuncMask, param.value > 0 ? 5 : 1)
    assert.equal(material.stencilRef, param.value > 0 ? 4 : 0)
    assert.ok(geometry.parameters.heightSegments >= 8)
    const point = origin.value
    assert.ok(Math.abs(point.x + 512 - 318.7) < 0.1)
    assert.ok(Math.abs(point.z * sin + 700 - point.y * cos - 222.8) < 0.2)
    assert.equal(landing.value.x + 512, 361)
    assert.ok(Math.abs(landing.value.z * sin + 700 - 392) < 1e-6)
  }
  const sounds = []
  for (const t of [5, 21]) playCues('luggage', t - .001, t + .001, (_, kind) => sounds.push(kind))
  assert.deepEqual(sounds, ['paper', 'paper'])
  const frame = (t, reduced) => draw(t, locations.luggage.doors[0].arrival, { illuminate() {} }, 2, reduced)
  frame(6.7, false)
  frame(10, true)
  assert.equal(clock.value, 6.7)
  frame(11.5, false)
  assert.equal(clock.value, 11.5)
})

test('The torn luggage label catches the paper draft and holds at the handle in reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'luggage', locations.luggage)
  const tag = scene.getObjectByName('Atmosphere • claimStub')
  const paper = scene.getObjectByName('Atmosphere • letter')
  const box = new T.Box3().setFromBufferAttribute(tag.geometry.attributes.position)
  for (const [x, y] of [[482.45, 342.55], [470, 355], [487, 360]]) {
    assert.ok(box.containsPoint(new T.Vector3(...world({ x, y, h: 0 }))))
  }
  assert.equal(tag.material.stencilFuncMask, 1)
  assert.equal(tag.material.stencilRef, 0)
  const cycle = ({ material: { uniforms: u } }) => u.time.value * u.speed.value + u.phase.value
  const frame = (t, reduced = false) => {
    draw(t, { x: 515, y: 390, h: 0 }, { illuminate() {} }, 1, reduced)
    assert.equal(cycle(tag), cycle(paper))
    return cycle(tag)
  }
  assert.equal(frame(5), 0)
  assert.equal(frame(5.5), 1 / 32)
  assert.equal(frame(9, true), 1 / 32)
  assert.equal(frame(21), 1)
})

test('The boiler entrance lights the porter on the tiles but lets him pass overhead', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'boiler', locations.boiler)
  const { sources, sourceCount } = porter.compile()
  const tile = scene.getObjectByName('Atmosphere • boilerTile')
  const { contactPoint, time, param } = tile.material.uniforms
  assert.equal(tile.material.stencilFuncMask, 1)
  assert.equal(tile.material.stencilRef, 0)
  assert.ok(tile.renderOrder < scene.getObjectByName('Atmosphere • vapor').renderOrder)
  const frame = (t, h, quiet) => {
    porter.root.position.set(...world(point(270, 566, h)))
    draw(t, { x: 270, y: 566, h }, { illuminate() {} }, 1.2, quiet, { steam: 'struck' })
    const data = sources.value
    for (let i = 0; i < sourceCount.value * 12; i += 12) {
      if (data[i] === 274 && data[i + 1] === 450 && data[i + 7] === 1) return data[i + 4]
    }
    assert.fail('No light from the enamel shade')
  }
  const power = frame(1, 0, false)
  assert.ok(power > 0)
  assert.deepEqual(contactPoint.value.toArray(), [270, 566])
  assert.equal(param.value, 1)
  const step = frame(2, 24, true)
  assert.ok(step > 0 && step < power)
  for (const h of [82, 126, 246]) {
    assert.equal(frame(3, h, true), 0)
    assert.equal(param.value, 0)
  }
  assert.equal(time.value, 1)
  assert.equal(frame(4, 0, false), power)
  assert.equal(time.value, 4)
  const gauge = point(540, 650)
  porter.root.position.set(...world(gauge))
  draw(5, gauge, { illuminate() {} }, 1.2, false)
  assert.ok(sourceCount.value > 0)
  for (let i = 0; i < sourceCount.value * 12; i += 12) assert.notEqual(sources.value[i], 274)
})

test('Both fireboxes reflect one draft in the boiler puddle and pause with the steam', () => {
  const scene = new T.Scene()
  const plate = new T.Texture()
  const draw = atmosphere(scene, plate, 'boiler', locations.boiler)
  const [grates, pool] = scene.getObjectsByProperty('name', 'Atmosphere • firebed')
  const steam = scene.getObjectByName('Atmosphere • vapor')
  assert.equal(grates.geometry.index.count, 12)
  assert.equal(pool.geometry.index.count, 6)
  assert.equal(grates.material.stencilFuncMask, 1)
  assert.equal(pool.material.stencilFuncMask, 5)
  assert.equal(pool.material.stencilRef, 4)
  const { time } = steam.material.uniforms
  for (const mesh of [grates, pool]) {
    assert.ok(mesh.renderOrder < steam.renderOrder)
    assert.equal(mesh.material.uniforms.plate.value, plate)
    assert.equal(mesh.material.uniforms.time, time)
    assert.equal(mesh.material.uniforms.phase.value, 0)
    assert.equal(mesh.material.uniforms.speed.value, 1)
  }
  assert.equal(grates.material.uniforms.param.value, 0)
  assert.equal(pool.material.uniforms.param.value, 1)
  const frame = (t, still) => draw(t, { x: 530, y: 646, h: 0 }, { illuminate() {} }, 1.5, still)
  frame(1.2, false)
  frame(1.9, true)
  assert.equal(time.value, 1.2)
  frame(2.5, false)
  assert.equal(time.value, 2.5)
})

test('The lower fan shares the storm and holds its light on the porter with reduced motion', () => {
  const scene = new T.Scene()
  const porter = testFigure(scene, 'porter')
  const draw = atmosphere(scene, new T.Texture(), 'transmitter', locations.transmitter)
  const { sourceCount, sources } = porter.compile()
  const fan = scene.getObjectByName('Atmosphere • relayFan').material
  const glass = scene.getObjectByName('Atmosphere • relayGlass').material
  assert.equal(fan.uniforms.param, glass.uniforms.param)
  assert.equal(fan.stencilFuncMask, 1)
  assert.equal(fan.stencilRef, 0)
  const at = (time, reduced = false, x = 118) => {
    const p = { x, y: 377, h: 0 }
    porter.root.position.set(...world(p))
    draw(time, p, { illuminate() {} }, 1.5, reduced)
    const data = sources.value
    for (let i = 0; i < sourceCount.value * 12; i += 12) {
      if (data[i + 7] === 1 && data[i] === 92) return data[i + 6]
    }
    return 0
  }
  const bright = at(0.39)
  const dim = at(1.34)
  assert.ok(dim > 0 && bright > dim + 0.1)
  const t = fan.uniforms.time.value
  assert.equal(at(7.22, true), dim)
  assert.equal(fan.uniforms.time.value, t)
  assert.equal(fan.uniforms.param.value, 0)
  assert.ok(at(7.22) > dim + 0.08)
  assert.equal(fan.uniforms.param.value, 1)
  assert.equal(at(7.22, false, 486), 0)
})

test('Three shielded heaters follow the gallery signal and hold still in reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'transmitter', locations.transmitter)
  const layer = (name) => scene.getObjectByName('Atmosphere • ' + name).material
  const grilles = layer('heaterGrilles')
  assert.equal(grilles.stencilFuncMask, 1)
  assert.equal(grilles.stencilRef, 0)
  const at = (time, reduced = false) => {
    draw(time, { x: 503, y: 271, h: 78 }, { illuminate() {} }, 1.5, reduced)
    const u = grilles.uniforms
    assert.equal(u.param.value, layer('relayBank').uniforms.param.value)
    assert.equal(u.phase.value, layer('relayGlass').uniforms.phase.value)
    return [u.time.value, u.param.value, u.phase.value]
  }
  const peak = at(0.145)
  assert.ok(peak[1] > at(1.65)[1])
  assert.ok(at(0.74)[2] > 0)
  const held = at(0.78, true)
  assert.equal(held[2], 0)
  assert.deepEqual(at(7.22, true), held)
  assert.notEqual(at(7.22)[0], held[0])
})

test('The archive tags hang from the two handles behind the porter and pause with the mail', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'archive', locations.archive)
  const tags = scene.getObjectByName('Atmosphere • fileTags')
  const { time, speed, phase } = tags.material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere • archiveTwine').material.uniforms.time)
  assert.equal(speed.value, 1)
  assert.equal(phase.value, 0)
  assert.equal(tags.material.stencilFuncMask, 1)
  assert.equal(tags.material.stencilRef, 0)
  const corners = tags.geometry.attributes.position
  const box = new T.Box2()
  for (let i = 0; i < corners.count; i++) {
    const { x, y } = ground(new T.Vector3().fromBufferAttribute(corners, i))
    box.expandByPoint(new T.Vector2(x, y))
  }
  for (const [x, y] of [[274.6, 285.3], [294.9, 277]]) {
    assert.ok(box.containsPoint(new T.Vector2(x - 8, y - 1)))
    assert.ok(box.containsPoint(new T.Vector2(x + 8, y + 18)))
  }
  const at = (t, reduced) => draw(t, { x: 303, y: 405, h: 0 }, { illuminate() {} }, 1.5, reduced)
  at(4.38, false)
  at(5.42, true)
  assert.equal(time.value, 4.38)
  at(6.5, false)
  assert.equal(time.value, 6.5)
})

test('Stage tape sits under Asta and both ends of the camera walk in one static batch', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'lighting', locations.lighting)
  const tape = scene.getObjectByName('Atmosphere • stageTape')
  assert.equal(tape.material.stencilFuncMask, 1)
  assert.equal(tape.material.stencilRef, 0)
  assert.equal(tape.material.uniforms.speed.value, 0)
  const corners = tape.geometry.attributes.position
  assert.equal(corners.count, 12)
  assert.equal(tape.geometry.index.count, 18)
  for (const [i, [x, y]] of [[367, 349], [435, 378], [486, 399]].entries()) {
    const box = new T.Box2()
    for (let j = 0; j < 4; j++) {
      const p = ground(new T.Vector3().fromBufferAttribute(corners, i * 4 + j))
      box.expandByPoint(new T.Vector2(p.x, p.y))
    }
    assert.ok(box.getCenter(new T.Vector2()).distanceTo(new T.Vector2(x, y)) < 0.001)
  }
  const feet = { x: 401, y: 440, h: 0 }
  for (const reduced of [false, true, false]) {
    draw(4.9, feet, { illuminate() {} }, 1.5, reduced)
    assert.equal(tape.visible, true)
  }
})

test('The two gallery shades follow the sloping rails and pause with the sun', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'gallery', locations.gallery)
  const light = scene.getObjectByName('Atmosphere • galleryHoods')
  const { time } = light.material.uniforms
  assert.equal(light.material.stencilFuncMask, 1)
  assert.equal(light.material.stencilRef, 0)
  const corners = light.geometry.attributes.position
  assert.equal(corners.count, 8)
  for (const [i, [x, y]] of [[453.6, 129.8], [584.7, 175.5]].entries()) {
    const at = (j) => ground(new T.Vector3().fromBufferAttribute(corners, 4 * i + j))
    const a = at(0), b = at(1)
    assert.ok(Math.abs((b.y - a.y) / (b.x - a.x) - .345) < .001)
    assert.ok(Math.abs((a.x + b.x) / 2 - x) < .01)
    assert.ok((a.y + b.y) / 2 < y && at(3).y > y + 78)
  }
  const update = (t, reduced) => draw(t, { x: 418, y: 266, h: 0 }, { illuminate() {} }, 1.55, reduced)
  update(2, false)
  update(4, true)
  assert.equal(time.value, 2)
  update(6, false)
  assert.equal(time.value, 6)
})

test('The lower turn lamp covers the wire end and holds its light when motion is reduced', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'stairs', locations.stairs)
  const lamp = scene.getObjectByName('Atmosphere • turnCage')
  const { time } = lamp.material.uniforms
  assert.equal(lamp.material.stencilFuncMask, 1)
  assert.equal(lamp.material.stencilRef, 0)
  const corners = lamp.geometry.attributes.position
  const box = new T.Box2()
  for (let i = 0; i < corners.count; i++) {
    const { x, y } = ground(new T.Vector3().fromBufferAttribute(corners, i))
    box.expandByPoint(new T.Vector2(x, y))
  }
  assert.ok(box.containsPoint(new T.Vector2(558, 547)))
  assert.ok(box.containsPoint(new T.Vector2(557, 563)))
  assert.ok(box.min.y > 500 && box.max.y < 610)
  const update = (t, reduced) => draw(t, { x: 491, y: 691, h: 112 }, { illuminate() {} }, 1.72, reduced)
  update(1.4, false)
  update(2.8, true)
  assert.equal(time.value, 1.4)
  update(4.2, false)
  assert.equal(time.value, 4.2)
})

test('The concourse light holds on the tied letters during reduced motion and misses the porter', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'archive', locations.archive)
  const mail = scene.getObjectByName('Atmosphere • archiveTwine').material
  assert.equal(mail.stencilFuncMask, 1)
  assert.equal(mail.stencilRef, 0)
  const at = (time, reduced = false) => {
    draw(time, { x: 644, y: 420, h: 0 }, { illuminate() {} }, 1.5, reduced)
    return mail.uniforms.time.value
  }
  const start = at(0.23)
  assert.equal(at(2.7, true), start)
  assert.equal(at(14.1, true), start)
  assert.notEqual(at(14.2), start)
})

test('Radio Hall holds the light in the vending machine when motion is reduced', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'radio', locations.radio)
  const rack = scene.getObjectByName('Atmosphere • bottleRack')
  assert.ok(rack)
  assert.equal(rack.material.stencilFuncMask, 1)
  assert.equal(rack.material.stencilRef, 0)
  const level = (t, reduced = false) => {
    draw(t, { x: 175, y: 195, h: 0 }, { illuminate() {} }, 2, reduced)
    return rack.material.uniforms.amount.value
  }
  const on = level(0)
  const low = level(1.81)
  assert.ok(low > .45 * on && low < .7 * on)
  assert.equal(level(4, true), low)
  assert.ok(level(4) > .95 * on)
})

test('The shower tray and falling bead hold together, clear of the step and the separate pool door leak', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'locker', locations.locker)
  const tray = scene.getObjectByName('Atmosphere • showerTray')
  const glass = scene.getObjectByName('Atmosphere • lockerGlass')
  assert.ok(tray && glass)
  assert.equal(tray.material.stencilFuncMask, 1)
  assert.equal(tray.material.stencilRef, 0)
  const { attributes, index } = tray.geometry
  const vertices = Array.from({ length: attributes.position.count }, (_, i) => {
    const p = new T.Vector3().fromBufferAttribute(attributes.position, i)
    return new T.Vector3(p.x + 512, p.z * sin + 700, 0)
  })
  const covers = (x, y) => {
    for (let i = 0; i < index.count; i += 3) {
      const face = [0, 1, 2].map(k => vertices[index.getX(i + k)])
      if (new T.Triangle(...face).containsPoint(new T.Vector3(x, y, 0))) return true
    }
    return false
  }
  assert.ok(covers(162.5, 557) && covers(162.5, 619) && covers(162.5, 687))
  assert.ok(covers(113, 689) && covers(148, 709))
  for (const [x, y] of [[153, 600], [171, 590], [148, 722], [233, 689], [770, 604]]) {
    assert.equal(covers(x, y), false)
  }
  const { time, phase } = tray.material.uniforms
  assert.equal(time, glass.material.uniforms.time)
  assert.equal(phase.value, 0)
  draw(1.2, point(149, 711), { illuminate() {} }, 1, false)
  draw(1.9, point(149, 711), { illuminate() {} }, 1, true)
  assert.equal(time.value, 1.2)
  draw(2.6, point(149, 711), { illuminate() {} }, 1, false)
  assert.equal(time.value, 2.6)
})

test('Both studio meter pairs follow the relay and hold their signal while the clock is paused', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'studio', locations.studio)
  const faces = scene.getObjectsByProperty('name', 'Atmosphere • studioMeter')
  assert.equal(faces.length, 4)
  const relay = faces[0].material.uniforms.phase
  assert.ok(scene.getObjectsByProperty('name', 'Atmosphere • lamp').some(m => m.material.uniforms.amount === relay))
  for (const [i, mesh] of faces.entries()) {
    const { position } = mesh.geometry.attributes
    const x = (position.getX(0) + position.getX(2)) / 2 + 512
    const y = (position.getZ(0) + position.getZ(2)) / 2 * sin + 700
    const [cx, cy] = [[488, 219], [507, 225], [585, 240], [602, 247]][i]
    assert.ok(Math.hypot(x - cx, y - cy) < 1.5)
    assert.equal(mesh.material.uniforms.phase, relay)
    assert.equal(mesh.material.stencilRef, 0)
    assert.equal(mesh.material.stencilFuncMask, 1)
  }
  const frame = (t, state, held = false) => {
    draw(t, { x: 521, y: 410, h: 0 }, { illuminate() {} }, 1, held, {}, state)
    return faces.map(m => m.material.uniforms.param.value)
  }
  const quiet = frame(1.91)
  assert.ok(relay.value < 0)
  assert.deepEqual(frame(4, 'mark', true), quiet)
  const cue = relay.value
  assert.deepEqual(frame(8, 'live', true), quiet)
  assert.ok(cue > 0 && relay.value > cue)
  const peak = frame(5, 'live')
  assert.ok(peak.every((v, i) => v > quiet[i] && v <= 1))
  assert.deepEqual(frame(1.91), quiet)
})

test('The landing window picks up the same passing headlights as the porter and holds them on pause', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'hall', locations.hall)
  const glass = scene.getObjectByName('Atmosphere • landingRain')
  const { param, time } = glass.material.uniforms
  const lamp = scene.getObjectsByProperty('name', 'Atmosphere • lamp')
    .find(m => m.material.uniforms.amount === param)
  assert.ok(lamp && glass.renderOrder < lamp.renderOrder)
  assert.equal(glass.material.stencilRef, 0)
  assert.equal(glass.material.stencilFuncMask, 1)
  const frame = (t, held = false) => {
    draw(t, point(760, 279), { illuminate() {} }, 1, held)
    return param.value
  }
  const low = frame(0)
  const high = frame(2.86)
  assert.ok(high > low + 0.25)
  assert.equal(frame(8, true), high)
  assert.equal(time.value, 2.86)
  assert.ok(frame(8) < 0.001)
})

test('The record beside the sofa follows the headlights and stays behind the porter', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'apartment', locations.apartment)
  const layer = (name) => scene.children.find((o) => o.name.endsWith(' ' + name))
  const record = layer('loftRecord')
  const glass = layer('headlights').material.uniforms
  const wax = record.material.uniforms
  assert.equal(record.material.stencilFuncMask, 1)
  assert.equal(record.material.stencilRef, 0)
  assert.equal(wax.speed.value, glass.speed.value)
  for (const t of [0.2, 2, 3.2]) {
    draw(t, point(466, 825), { illuminate() {} }, 1, false)
    assert.equal(wax.time.value, glass.time.value)
  }
  const hold = wax.time.value
  draw(8, point(501, 846), { illuminate() {} }, 1, true)
  assert.equal(wax.time.value, hold)
})

test('The sealed letter stays on the brass postbox, behind the player, and holds in reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'postal', locations.postal)
  const letter = scene.children.find((mesh) => mesh.name.endsWith(' lastCollection'))
  letter.geometry.computeBoundingBox()
  const centre = letter.geometry.boundingBox.getCenter(new T.Vector3())
  assert.ok(Math.abs(centre.x + 512 - 580) < 0.001)
  assert.ok(Math.abs(centre.z * sin + 700 - 244) < 0.001)
  assert.equal(letter.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(letter.material.stencilRef & 1, 0)
  assert.equal(letter.material.stencilFuncMask & 1, 1)
  const time = letter.material.uniforms.time
  for (const [t, reduced, expected] of [[1, false, 1], [4, true, 1], [6, false, 6]]) {
    draw(t, point(582, 291), { illuminate() {} }, 1, reduced)
    assert.equal(time.value, expected)
  }
})

test('The wet locker tiles follow the failing lamp and still shade moving feet when the flicker is held', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'locker', locations.locker)
  const layer = (name) => scene.children.find((mesh) => mesh.name.endsWith(' ' + name))
  const tiles = layer('lockerTiles')
  const { param, contactPoint } = tiles.material.uniforms
  assert.equal(param, layer('lamp').material.uniforms.amount)
  assert.equal(tiles.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(tiles.material.stencilFuncMask & 1, 1)
  assert.equal(tiles.material.stencilRef & 1, 0)
  const step = (t, x, reduced) => draw(t, point(x, 711), { illuminate() {} }, 1, reduced)
  step(0.1, 405, false)
  const lit = param.value
  step(1.72, 451, false)
  const dim = param.value
  assert.ok(lit > 0.3 && dim < 0.05)
  step(4, 473, true)
  assert.equal(param.value, dim)
  assert.deepEqual(contactPoint.value.toArray(), [473, 711])
  step(5, 484, false)
  assert.ok(param.value > 0.3)
})

test('The dispatch fan stays under the grate and pauses with the pressure gauges', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'dispatch', locations.dispatch)
  const layer = (suffix) => scene.children.find((mesh) => mesh.name.endsWith(' ' + suffix))
  const fan = layer('dispatchFan')
  const { time, phase, speed } = fan.material.uniforms
  assert.equal(time, layer('pressureBank').material.uniforms.time)
  assert.equal(phase.value, 0)
  assert.equal(speed.value, 1)
  assert.equal(fan.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(fan.material.stencilFuncMask & 1, 1)
  assert.equal(fan.material.stencilRef & 1, 0)
  fan.geometry.computeBoundingBox()
  const centre = fan.geometry.boundingBox.getCenter(new T.Vector3())
  assert.ok(Math.abs(centre.x + 512 - 423.3) < 0.001)
  assert.ok(Math.abs(centre.z * sin + 700 - 417) < 0.001)
  for (const [t, reduced, expected] of [[0.79, false, 0.79], [3.3, true, 0.79], [5.79, false, 5.79]]) {
    draw(t, point(423, 417), { illuminate() {} }, 1, reduced)
    assert.equal(time.value, expected)
  }
})

test('The Foley wall meters follow the two shells independently and rest in reduced motion', () => {
  const scene = new T.Scene()
  const tray = new T.Group()
  tray.name = 'Gravel tray'
  const strokes = [{ phase: 0.44, strength: 0 }, { phase: 0.44, strength: 0 }]
  tray.userData.strokes = strokes
  scene.add(tray)
  const draw = atmosphere(scene, new T.Texture(), 'foley', locations.foley)
  const meters = scene.children.find((mesh) => mesh.name.endsWith(' foleyMeters'))
  const { param, phase } = meters.material.uniforms
  for (const [left, right, reduced] of [[1, 0, false], [0.3, 0.7, false], [1, 1, true], [0, 0, false]]) {
    strokes[0].strength = left
    strokes[1].strength = right
    draw(2, point(145, 367), { illuminate() {} }, 1, reduced)
    assert.equal(param.value, reduced ? 0 : left)
    assert.equal(phase.value, reduced ? 0 : right)
  }
  strokes[0].phase = 0.72
  strokes[0].strength = 1
  draw(3, point(145, 367), { illuminate() {} }, 1, false)
  assert.ok(Math.abs(param.value - 0.5) < 1e-6)
})

test('The Claims Hall grille and its projection meet on the sill and stop with the pendulum', () => {
  const scene = new T.Scene()
  const plate = new T.Texture()
  const draw = atmosphere(scene, plate, 'claims', locations.claims)
  const { material, geometry } = scene.getObjectByName('Atmosphere • claimsLift')
  const { position } = geometry.attributes
  assert.equal(position.count, 8)
  for (const [top, floor] of [[3, 4], [2, 5]]) {
    assert.equal(position.getX(top), position.getX(floor))
    assert.equal(position.getZ(top), position.getZ(floor))
  }
  assert.equal(material.stencilFuncMask & 1, 1)
  assert.equal(material.stencilRef & 1, 0)
  const { time, phase, plate: gate } = material.uniforms
  assert.equal(gate.value, plate)
  assert.equal(time, scene.getObjectByName('Atmosphere • watchPort').material.uniforms.time)
  assert.equal(phase.value, 0)
  draw(1.32, point(91, 219), { illuminate() {} }, 1, false)
  draw(2.87, point(91, 219), { illuminate() {} }, 1, true)
  assert.equal(time.value, 1.32)
})

test('The five shell lights share one masked panel and stop with the promenade clock', () => {
  const scene = new T.Scene()
  const room = locations.promenade
  const draw = atmosphere(scene, new T.Texture(), 'promenade', room)
  const lights = scene.getObjectsByProperty('name', 'Atmosphere • pearlRow')
  assert.equal(lights.length, 1)
  const [{ geometry, material }] = lights
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  const { time } = material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere • bathSign').material.uniforms.time)
  const p = geometry.attributes.position
  assert.equal(p.count, 4)
  // Each ribbed fan must fit above its bracket with room for the outer glow.
  for (const [x, y] of [[423, 213], [466, 233], [507, 256], [545, 276], [583, 296]]) {
    const u = (x - p.getX(0) - 512) / (p.getX(1) - p.getX(0))
    assert.ok(u > 0 && u < 1)
    const edge = (i, j) => 700 + sin * (p.getZ(i) * (1 - u) + p.getZ(j) * u)
    assert.ok(y - 21 > edge(0, 1) && y + 7 < edge(3, 2))
  }
  for (const [t, reduced, expected] of [[2, false, 2], [5, true, 2], [9, false, 9]]) {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    assert.equal(time.value, expected)
  }
})

test('The gilt moth stays inside the headboard panel and pauses with the bay light', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'suite', locations.suite)
  const moths = scene.getObjectsByProperty('name', 'Atmosphere • mothSilk')
  assert.equal(moths.length, 1)
  const [{ geometry, material }] = moths
  const bounds = new T.Box3().setFromBufferAttribute(geometry.attributes.position)
  const covers = (x, y) => bounds.containsPoint(new T.Vector3(x - 512, 0, (y - 700) / sin))
  for (const [x, y] of [[569, 181], [590, 165], [612, 176], [632, 214], [615, 216]])
    assert.ok(covers(x, y))
  for (const [x, y] of [[557, 187], [650, 195], [600, 233]])
    assert.ok(!covers(x, y))
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(material.stencilRef, 0)
  const { time } = material.uniforms
  assert.equal(time, scene.getObjectByName('Atmosphere • bayCarpet').material.uniforms.time)
  const tick = (t, still) => draw(t, point(576, 396), { illuminate() {} }, 1, still)
  tick(3.7, false)
  tick(8.2, true)
  assert.equal(time.value, 3.7)
  tick(8.4, false)
  assert.equal(time.value, 8.4)
})

test('The paper sun stays below the nursery plaques and holds its swing with East Hall in reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'residential', locations.residential)
  const [sun] = scene.getObjectsByProperty('name', 'Atmosphere • paperSun')
  const { material, geometry } = sun
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(geometry.index.count, 6)
  for (let i = 0; i < 4; i++) {
    const { x, y } = ground(new T.Vector3().fromBufferAttribute(geometry.attributes.position, i))
    assert.ok(x >= 225 && x <= 245 && y >= 268 && y <= 302)
  }
  const at = (t, reduced) => {
    draw(t, { x: 269, y: 306, h: 0 }, { illuminate() {} }, 1, reduced)
    return material.uniforms.time.value
  }
  assert.equal(at(1, false), 1)
  assert.equal(at(2, true), 1)
  assert.equal(at(3, false), 3)
})

test('The apartment tap drains into the left sink and its ripple holds in reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'apartment', locations.apartment)
  const sink = scene.getObjectByName('Atmosphere • loftBasin')
  assert.equal(sink.material.stencilFuncMask, 1)
  assert.equal(sink.material.stencilRef, 0)
  const corners = sink.geometry.attributes.position
  const box = new T.Box2()
  for (let i = 0; i < corners.count; i++) {
    const { x, y } = ground(new T.Vector3().fromBufferAttribute(corners, i))
    box.expandByPoint(new T.Vector2(x, y))
  }
  assert.ok(box.containsPoint(new T.Vector2(789.64, 591.34)))
  assert.ok(box.containsPoint(new T.Vector2(777.6, 601.75)))
  assert.ok(!box.containsPoint(new T.Vector2(804, 613)))
  const time = sink.material.uniforms.time
  draw(.75, point(727, 681), { illuminate() {} }, 1, false)
  assert.equal(time.value, .75)
  draw(3, point(727, 681), { illuminate() {} }, 1, true)
  assert.equal(time.value, .75)
})

test('The four enamel pears sit inside the sloped bin rails and yield to passing characters', () => {
  const scene = new T.Scene()
  atmosphere(scene, new T.Texture(), 'harvest', locations.harvest)
  const labels = scene.children.filter((m) => m.name === 'Atmosphere • pearEnamel')
  assert.equal(labels.length, 1)
  const { geometry, material } = labels[0]
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  const { position, uv } = geometry.attributes
  assert.equal(position.count, 16)
  const bins = [[412, 206.25], [475, 183], [544, 157], [605, 133]]
  for (let i = 0; i < position.count; i++) {
    const [x, y] = bins[Math.floor(i / 4)]
    const dx = position.getX(i) + 512 - x
    const dy = position.getZ(i) * sin + 700 - y
    assert.ok(Math.abs(dx - 28 * (uv.getX(i) - .5)) < .001)
    assert.ok(Math.abs(dy + dx * .37857 - 9.6 * (uv.getY(i) - .5)) < .001)
  }
})

test('The dispatch beacon is aligned to the pressure cycle and holds its sweep in reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'dispatch', locations.dispatch)
  const layer = (suffix) => scene.children.find((mesh) => mesh.name.endsWith(' ' + suffix))
  const { geometry, material } = layer('dispatchBeacon')
  const { time, phase, speed } = material.uniforms
  assert.equal(time, layer('pressureBank').material.uniforms.time)
  assert.equal(phase.value, 0)
  assert.equal(speed.value, 1)
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask & 1, 1)
  assert.equal(material.stencilRef & 1, 0)
  geometry.computeBoundingBox()
  const centre = geometry.boundingBox.getCenter(new T.Vector3())
  assert.ok(Math.abs(centre.x + 512 - 556.6) < .001)
  assert.ok(Math.abs(centre.z * sin + 700 - 350.5) < .001)
  draw(.79, point(539, 448), { illuminate() {} }, 1, false)
  draw(3.6, point(539, 448), { illuminate() {} }, 1, true)
  assert.equal(time.value, .79)
})

test('The scalloped hems follow both sloping awnings and pause with the promenade', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'promenade', locations.promenade)
  const hems = scene.children.filter((mesh) => mesh.name.endsWith(' shopValance'))
  assert.equal(hems.length, 1)
  const { geometry, material } = hems[0]
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  assert.equal(material.stencilFuncMask & 1, 1)
  assert.equal(material.stencilRef & 1, 0)
  const { position, uv } = geometry.attributes
  assert.equal(position.count, 8)
  for (let i = 0; i < position.count; i++) {
    const [x, y] = i < 4 ? [402, 264] : [474.5, 304.75]
    assert.ok(Math.abs(position.getX(i) + 512 - x - 48 * uv.getX(i)) < .001)
    const height = position.getZ(i) * sin + 700 - y
    assert.ok(Math.abs(height - 25.5 * uv.getX(i) - 13 * uv.getY(i)) < .001)
  }
  const time = material.uniforms.time
  for (const [t, reduced, expected] of [[1, false, 1], [4, true, 1], [5, false, 5]]) {
    draw(t, point(435, 366), { illuminate() {} }, 1, reduced)
    assert.equal(time.value, expected)
  }
})

test('The eight half suns follow the Claims Hall arches in a single draw and rest with the grille', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'claims', locations.claims)
  const panels = scene.children.filter((mesh) => mesh.name.endsWith(' claimsFans'))
  assert.equal(panels.length, 1)
  const { material, geometry } = panels[0]
  const { position, uv } = geometry.attributes
  const arches = [[229.5, 35.5], [280, 51], [329.3, 66.5], [377.5, 81.8],
    [425.5, 97.4], [475, 112.5], [524, 128], [574, 143.3]]
  assert.equal(position.count, arches.length * 4)
  for (let i = 0; i < position.count; i++) {
    const [x, y] = arches[Math.floor(i / 4)]
    const dx = uv.getX(i) - .5
    assert.ok(Math.abs(position.getX(i) + 512 - x - 32 * dx) < .001)
    const h = position.getZ(i) * sin + 700 - y - 12
    assert.ok(Math.abs(h - 10 * dx - 26 * (uv.getY(i) - .5)) < .001)
  }
  assert.equal(material.stencilFunc, T.EqualStencilFunc)
  const time = material.uniforms.time
  assert.equal(time, scene.children.find(m => m.name.endsWith(' claimsLift')).material.uniforms.time)
  draw(1.6, point(359, 264), { illuminate() {} }, 1, false)
  draw(4, point(359, 264), { illuminate() {} }, 1, true)
  assert.equal(time.value, 1.6)
})

test('The Neon Passage sign stays on the frosted pane and pauses with the gallery', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'gallery', locations.gallery)
  const sign = scene.getObjectByName('Atmosphere • passageNeon')
  const { time } = sign.material.uniforms
  const corners = sign.geometry.attributes.position
  const at = (i) => ground(new T.Vector3().fromBufferAttribute(corners, i))
  const a = at(0), b = at(1), c = at(2)
  const door = locations.gallery.doors.find((d) => d.to === 'neon').area
  const x = (a.x + c.x) / 2
  const y = (a.y + c.y) / 2
  assert.ok(x - 9.55 > door.x && x + 9.55 < door.x + door.width)
  assert.ok(y - 10 > door.y && y + 10 < door.y + door.height)
  assert.ok(Math.abs((b.y - a.y) / (b.x - a.x) - 0.345) < 0.001)
  assert.equal(sign.material.stencilFuncMask, 1)
  assert.equal(sign.material.stencilRef, 0)
  const update = (t, reduced) => draw(t, { x: 597, y: 339, h: 0 }, { illuminate() {} }, 1.39, reduced)
  update(2, false)
  update(4, true)
  assert.equal(time.value, 2)
  update(6, false)
  assert.equal(time.value, 6)
})

test('The eighth-floor tube covers both conduit banks and holds its light when the stairs pause', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'stairs', locations.stairs)
  const tube = scene.getObjectByName('Atmosphere • landingTube')
  const { time } = tube.material.uniforms
  assert.equal(tube.material.stencilFuncMask, 1)
  assert.equal(tube.material.stencilRef, 0)
  const corners = tube.geometry.attributes.position
  const at = (i) => ground(new T.Vector3().fromBufferAttribute(corners, i))
  const a = at(0), c = at(2)
  const door = locations.stairs.doors.find((d) => d.to === 'landing').area
  assert.ok(a.x < door.x && c.x > door.x + door.width)
  for (const x of [192, 230]) {
    const y = 349.5 - 0.575 * (x - 209)
    assert.ok(y - 14 > a.y && y + 21 < c.y)
    assert.ok(y + 21 > 354 && y - 14 < 354)
  }
  const update = (t, reduced) => draw(t, { x: 264, y: 477, h: 234 }, { illuminate() {} }, 1.6, reduced)
  update(1, false)
  update(4, true)
  assert.equal(time.value, 1)
  update(5, false)
  assert.equal(time.value, 5)
})

test('A draft reaches the two piles of East Hall papers in sequence and holds with reduced motion', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'residential', locations.residential)
  const sheets = scene.getObjectsByProperty('name', 'Atmosphere • eastPaper')
  assert.equal(sheets.length, 2)
  for (const [i, { material, geometry }] of sheets.entries()) {
    assert.equal(material.stencilFuncMask, 1)
    assert.equal(material.stencilRef, 0)
    assert.equal(geometry.index.count, 6)
    const box = new T.Box2()
    for (let j = 0; j < 4; j++) {
      const { x, y } = ground(new T.Vector3().fromBufferAttribute(geometry.attributes.position, j))
      box.expandByPoint(new T.Vector2(x, y))
    }
    const corner = i ? new T.Vector2(205, 302.78) : new T.Vector2(445.91, 217.08)
    assert.ok(box.containsPoint(corner))
    assert.ok(box.containsPoint(corner.add(new T.Vector2(-3, -7))))
    assert.ok(box.getSize(new T.Vector2()).length() < 39)
  }
  const phase = (t, reduced) => {
    draw(t, { x: 390, y: 255, h: 0 }, { illuminate() {} }, 1, reduced)
    return sheets.map(({ material: { uniforms: u } }) => u.time.value * u.speed.value + u.phase.value)
  }
  phase(0, false)
  assert.ok(sheets.every(sheet => !sheet.visible))
  const first = phase(1.86, false)
  assert.ok(sheets[0].visible)
  assert.ok(first[0] > first[1] + 1)
  assert.deepEqual(phase(3, true), first)
  assert.ok(Math.abs(phase(3, false)[1] - first[0]) < 1e-5)
  assert.ok(sheets[1].visible)
  phase(6, false)
  assert.ok(sheets.every(sheet => !sheet.visible))
})
