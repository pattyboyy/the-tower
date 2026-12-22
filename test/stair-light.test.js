import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector2, Vector3 } from 'three'
import { locations } from '../src/locations.js'
import { ground, mix } from '../src/navigation.js'
import { shadowPass } from '../src/receivers.js'

function setup(name = 'stairs') {
  const scene = new Scene()
  const room = locations[name]
  const key = { direction: new Vector2(-0.4, 0.7), density: 0.31 }
  const draws = []
  const renderer = {
    getClearAlpha: () => 1,
    setClearAlpha() {},
    setRenderTarget() {},
    render(s) {
      draws.push(s.overrideMaterial.uniforms.slope.value.clone())
    },
  }
  const cast = shadowPass(renderer)(scene, room, name)
  const flights = scene.children.filter((c) => c.name === 'Shadow on the flight')
  const landings = scene.children.filter((c) => c.name === 'Light-space shadow')
  return { room, flights, landings, draws, walk: (p) => cast(p, key), key }
}

test('Both edges of a flight follow every change of pitch and share a landing shadow map', () => {
  const { flights, room, landings } = setup()
  assert.equal(flights.length, 4)
  for (const [i, mesh] of flights.entries()) {
    const { points, radius } = room.navigation.flights[i]
    const { attributes, index } = mesh.geometry
    assert.equal(attributes.position.count, points.length * 2)
    assert.equal(index.count, (points.length - 1) * 6)
    for (const [j, p] of points.entries()) {
      const pair = [0, 1].map((k) => ground(new Vector3().fromBufferAttribute(attributes.position, 2 * j + k)))
      for (const v of pair) {
        assert.ok(Math.abs(Math.hypot(v.x - p.x, v.y - p.y) - radius) < 0.001)
        assert.equal(v.h, p.h)
      }
      assert.ok(Math.abs((pair[0].x + pair[1].x) * 0.5 - p.x) < 0.001)
      assert.ok(Math.abs((pair[0].y + pair[1].y) * 0.5 - p.y) < 0.001)
    }
    for (let j = 0; j < index.count; j += 3) {
      const vertices = Array.from(index.array.slice(j, j + 3), (v) => Math.floor(v / 2))
      assert.equal(Math.max(...vertices) - Math.min(...vertices), 1)
    }
    assert.equal(mesh.material.uniforms.mask.value, landings[0].material.uniforms.mask.value)
  }
})
test('Changing floors selects one receiver and fades the cast at both ends of each flight', () => {
  const { flights, room, landings, walk, draws, key } = setup()
  const visible = () => [...flights, ...landings].filter((p) => p.visible)
  const strength = () => visible()[0].material.uniforms.strength.value
  for (const [i, { points }] of room.navigation.flights.entries()) {
    for (const path of [points, points.slice().reverse()]) {
      walk(path[0])
      assert.equal(visible().length, 1)
      assert.ok(landings.includes(visible()[0]))
      assert.equal(strength(), 0)
      walk(mix(path[0], path[1], 0.05))
      assert.ok(strength() > 0 && strength() < 0.43)
      walk(mix(path[0], path[1], 0.5))
      assert.equal(strength(), 0.43)
      assert.equal(visible().length, 1)
      assert.equal(visible()[0], flights[i])
      assert.deepEqual(draws.at(-1), new Vector2(-0.22, 0.37))
    }
  }
  walk({ x: 264, y: 477, h: 234 })
  assert.deepEqual(draws.at(-1), key.direction)
  assert.deepEqual(key.direction, new Vector2(-0.4, 0.7))
  assert.equal(strength(), 0.31)
  assert.equal(draws.length, 25)
})
test('Unrelated split levels retain their original floor receivers', () => {
  const { flights, landings, walk, draws } = setup('pool')
  assert.equal(flights.length, 0)
  assert.equal(landings.length, 2)
  walk({ x: 320, y: 433, h: 1 })
  assert.equal(draws.length, 0)
  assert.equal(
    landings.some((m) => m.visible),
    false,
  )
  assert.equal(landings[0].material.defines.FLIGHT_SHADOW, undefined)
})
