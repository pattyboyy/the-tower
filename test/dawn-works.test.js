import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { ground, point } from '../src/navigation.js'

function hall() {
  const scene = new Scene()
  const update = atmosphere(scene, new Texture(), 'clocking', locations.clocking)
  const meshes = (kind) => scene.getObjectsByProperty('name', 'Atmosphere • ' + kind)
  const [shadow, card] = meshes('punchCard')
  const [signal] = meshes('punchPilot')
  const [box] = meshes('transparencies')
  const [floor] = meshes('printSpill')
  const lamps = meshes('lamp').slice(0, 7)
  const tick = (t, quiet = false) => update(t, point(260, 320), { illuminate() {} }, 1, quiet)
  return { tick, card, shadow, lamps, signal, box, floor }
}

test('The stock feeds through the brass mouth and casts a matching shadow through touchdown', () => {
  const { tick, card, shadow, signal } = hall()
  const p = card.geometry.attributes.position
  const floor = shadow.geometry.attributes.position
  const v = new Vector3(),
    w = new Vector3()
  tick(1)
  assert.ok(!card.visible && !shadow.visible)
  tick(1.32)
  assert.equal(signal.material.uniforms.param.value, 1)
  assert.equal(card.geometry.attributes.uv.getY(0), 0)
  const previous = Array.from({ length: p.count }, () => new Vector3())
  for (let i = 64; i <= 300; i++) {
    const t = i / 60
    tick(t)
    assert.ok(card.visible && shadow.visible)
    for (let j = 0; j < p.count; j++) {
      v.fromBufferAttribute(p, j)
      w.fromBufferAttribute(floor, j)
      if (t <= 1.32 && j < 2) {
        const { x, y } = ground(v)
        assert.ok(Math.abs(y - 253.72 + 0.354 * (x - 244.24)) < 0.03)
        assert.ok(Math.abs(x - 244.24) < 3.6)
      }
      assert.ok(v.y >= 0.16 && Math.abs(w.y - 0.03) < 0.001)
      assert.ok(Math.abs(w.x - v.x + 0.25 * v.y) < 0.001)
      assert.ok(Math.abs(w.z - v.z - 0.16 * v.y) < 0.001)
      if (!(j % 2)) assert.ok(Math.abs(v.distanceTo(w.fromBufferAttribute(p, j + 1)) - 9.18) < 0.001)
      if (i > 80) assert.ok(v.distanceTo(previous[j]) < 2.5)
      if (t > 3.8) {
        assert.ok(v.y <= 0.41 && v.distanceTo(previous[j]) < 0.001)
        const { x, y } = ground(v)
        assert.ok(x > 275 && x < 295 && y > 320 && y < 329)
      }
      previous[j].copy(v)
    }
  }
  tick(7.76)
  assert.ok(!card.visible && !shadow.visible)
  tick(17.32)
  assert.ok(card.visible && shadow.visible)
})

test('The photographs and deck follow the same seven exposures and park on a motion change', () => {
  const { tick, card, shadow, lamps, signal, box, floor } = hall()
  const value = (m) => m.material.uniforms.param.value
  for (let i = 0; i < 7; i++) {
    const at = 2.6 + 1.6 * i
    tick(at)
    assert.equal(value(box), at)
    assert.equal(value(floor), at)
    assert.ok(floor.visible)
    assert.ok(lamps[i].visible && lamps[i].material.uniforms.amount.value > 0.6)
    assert.equal(lamps.filter((l) => l.visible).length, 1)
  }
  for (const t of [1.21, 2.86, 9.01, 13.44]) {
    tick(t)
    const exposure = () => lamps.map((l) => [l.visible, l.material.uniforms.amount.value])
    const held = exposure()
    for (const after of [0.01, 7.5, 19]) {
      tick(t + after, true)
      assert.ok(!shadow.visible && !card.visible)
      assert.equal(value(signal), 0)
      assert.equal(value(box), t)
      assert.equal(value(floor), t)
      assert.ok(floor.visible)
      assert.deepEqual(exposure(), held)
    }
    tick(t + 16)
    assert.ok(floor.visible)
    assert.equal(card.visible, t < 7.72)
  }
})
