import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { locations } from '../src/locations.js'
import { passages } from '../src/hallway.js'
import { ground } from '../src/navigation.js'
import { landingFixtures } from '../src/landing.js'

const entry = passages.hall.arrival
const lift = locations.hall.doors.find((d) => d.elevator)
function landing() {
  const scene = new Scene()
  const lights = []
  const update = landingFixtures(
    scene,
    {
      rect(...args) {
        return args
      },
      patch(name) {
        const u = { param: { value: 0 }, speed: { value: 0 } }
        lights.push([name, u])
        return { material: { uniforms: u } }
      },
    },
    lift.spot,
  )
  const ring = scene.getObjectByName('Brass knocker')
  const tick = (t, p = entry, quiet = false) => {
    update(t, p, quiet)
    scene.updateMatrixWorld(true)
    return ring.rotation.x
  }
  return { tick, ring, lights }
}
test('4B fits the green door and its ring stays on the pin through each rebound', () => {
  const { ring, tick } = landing()
  const face = ground(ring.parent.localToWorld(new Vector3(0, 0, 0)))
  assert.ok(Math.abs(face.x - 350.35) < 0.01 && Math.abs(face.y - 316.4) < 0.01)
  const first = tick(5)
  const hinge = ring.getWorldPosition(new Vector3())
  const rebound = tick(5.43)
  const rest = tick(8)
  assert.ok(first < rebound && rebound < rest - 0.3)
  assert.deepEqual(ring.getWorldPosition(new Vector3()), hinge)
  assert.equal(tick(9), rest)
  assert.equal(tick(4), rest)
})
test('Arrival from the lift and reduced motion keep the ring still', () => {
  const { tick } = landing()
  const rest = tick(2, lift.arrival)
  assert.equal(tick(3), rest)
  const a = landing()
  assert.equal(a.tick(2, entry, true), rest)
  assert.equal(a.tick(3), rest)
  const b = landing()
  b.tick(1)
  assert.equal(b.tick(1.05, entry, true), rest)
  assert.equal(b.tick(1.06), rest)
})
test('Both jewels warm with the same approach as the brushed door, independent of render interval', () => {
  function power(rate) {
    const { tick, lights } = landing()
    tick(0)
    for (let i = 1; i <= rate; i++) tick(i / rate, lift.spot)
    const values = lights
      .filter(([key]) => ['brushedLift', 'liftJewel'].includes(key))
      .map(([, u]) => u.param.value)
    assert.equal(values.length, 3)
    assert.equal(new Set(values).size, 1)
    assert.ok(values[0] > 0.95)
    return values[0]
  }
  assert.ok(Math.abs(power(24) - power(144)) < 1e-8)
})
