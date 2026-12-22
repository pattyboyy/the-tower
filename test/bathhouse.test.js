import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { drops, playCues } from '../src/cues.js'
import { wetFloor } from '../src/environments.js'
import { locations } from '../src/locations.js'
import { ground, point } from '../src/navigation.js'

function bathhouse() {
  const scene = new Scene()
  const update = atmosphere(scene, new Texture(), 'bathhouse', locations.bathhouse)
  const leaks = scene.getObjectsByProperty('name', 'Atmosphere • basinLeak')
  const ring = scene.getObjectByName('Atmosphere • ring')
  const tick = (t, quiet = false) => update(t, point(483, 286), { illuminate() {} }, 1, quiet)
  return { leaks, ring, tick }
}

test('The three bathhouse leaks land in water on the existing drop cues', () => {
  const { leaks, ring, tick } = bathhouse()
  assert.equal(leaks.length, 3)
  leaks.forEach((mesh, i) => {
    const [x, y, hit, period] = drops[i]
    const { time, speed, phase, param } = mesh.material.uniforms
    const corner = ground(new Vector3().fromBufferAttribute(mesh.geometry.attributes.position, 0))
    const impact = point(corner.x + 28, corner.y + 40)
    assert.ok(Math.abs(impact.x - x) < 0.001)
    assert.ok(Math.abs(impact.y - hit) < 0.001)
    assert.ok(Math.abs(impact.y - param.value - y) < 0.001)
    assert.ok(wetFloor('bathhouse', impact))
    assert.equal(period, [3.7, 5.1, 2.6][i])
    for (const n of [1, 19, 2207]) {
      const at = period * n
      tick(at)
      assert.ok(Math.abs(time.value * speed.value + phase.value - n) < 1e-8)
      const heard = []
      playCues('bathhouse', at - 0.01, at + 0.01, (...cue) => heard.push(cue))
      assert.ok(heard.some(([pan, kind, hz]) => pan === x && kind === 'drop' && hz === 520 + i * 113))
    }
  })
  const echo = ring.material.uniforms
  assert.equal(echo.speed.value, leaks[0].material.uniforms.speed.value)
  assert.equal(echo.phase.value, 0)
})

test('Reduced motion hides suspended droplets and resumes on the room clock', () => {
  const { leaks, ring, tick } = bathhouse()
  tick(3.62)
  tick(8, true)
  assert.ok(leaks.every((mesh) => !mesh.visible))
  assert.equal(ring.material.uniforms.time.value, 3.62)
  tick(10.2)
  assert.ok(leaks.every((mesh) => mesh.visible && mesh.material.uniforms.time.value === 10.2))
})
