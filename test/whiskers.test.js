import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { surfaces } from '../src/room-floors.js'
import { inside, ground } from '../src/navigation.js'

function track(name) {
  const scene = new Scene()
  const room = locations[name]
  const draw = atmosphere(scene, new Texture(), name, room)
  const mouse = scene.children.find((m) => m.name.endsWith(' scurry'))
  const geometry = mouse.geometry
  geometry.computeBoundingBox()
  const middle = geometry.boundingBox.getCenter(mouse.position.clone())
  const u = mouse.material.uniforms
  return (t, quiet = false) => {
    draw(t, room.exits[0].arrival, { illuminate() {} }, 1, quiet, {})
    if (!mouse.visible) return null
    return {
      ...ground(middle.clone().add(mouse.position)),
      stride: u.phase.value,
      running: u.speed.value,
      time: u.time.value,
    }
  }
}

test('The seven mice keep to the visible floors through both runs and the pause', () => {
  for (const name of ['hall', 'barrels', 'luggage', 'sorting', 'corner', 'passage', 'tunnel']) {
    const read = track(name)
    const flat = (path) => path.flatMap(({ x, y }) => [x, y])
    const floors = surfaces(name, locations[name]).map((s) => [flat(s.boundary), s.obstacles.map(flat)])
    let count = 0
    for (let frame = 0; frame < 121; frame++) {
      const p = read(frame / 30)
      if (!p) continue
      count++
      for (const dy of [-4, 0, 3]) {
        const y = p.y + dy * locations[name].playerScale
        assert.ok(
          floors.some(([outer, holes]) => inside(outer, p.x, y) && !holes.some((path) => inside(path, p.x, y))),
          name + ' at frame ' + frame,
        )
      }
    }
    assert.ok(count > 90, name)
  }
})

test('The mouse bounds in time with its travel, listens at rest and leaves no shadow after exiting', () => {
  const read = track('tunnel')
  const first = read(0.25),
    pause = read(1.1),
    listen = read(2.1),
    second = read(3.1)
  assert.ok(first.stride < pause.stride && second.stride > listen.stride)
  assert.ok(first.running > 0 && second.running > 0)
  assert.equal(pause.running, 0)
  assert.equal(listen.stride, pause.stride)
  assert.equal(listen.x, pause.x)
  assert.equal(read(5), null)
  assert.equal(read(14), null)
  assert.deepEqual(read(14, true), read(22, true))
  assert.equal(read(22, true).x, pause.x)
  assert.equal(read(23), null)
})
