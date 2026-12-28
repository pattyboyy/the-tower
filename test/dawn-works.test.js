import test from 'node:test'
import assert from 'node:assert/strict'
import { EqualStencilFunc, Group, Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { ground, point, world } from '../src/navigation.js'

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

test('The light box reaches the runner and both feet keep moving across a held exposure', () => {
  const scene = new Scene()
  const boots = [new Group(), new Group()]
  for (const boot of boots) {
    boot.name = 'Boot'
    scene.add(boot)
  }
  const update = atmosphere(scene, new Texture(), 'clocking', locations.clocking)
  const floor = scene.getObjectByName('Atmosphere • printSpill')
  const { material, geometry } = floor
  assert.equal(material.stencilFunc, EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 5)
  assert.equal(material.stencilRef, 4)
  const corners = Array.from({ length: 4 }, (_, i) =>
    ground(new Vector3().fromBufferAttribute(geometry.attributes.position, i)))
  const depth = ({ x, y }) => y - 187.55 + .345 * (x - 540)
  assert.ok(corners.slice(0, 2).every(p => depth(p) < 0))
  assert.ok(corners.slice(2).every(p => depth(p) > 63))
  const { feet, param } = material.uniforms
  for (const t of [9, 10, 11]) {
    const x = 558 + (t - 9) * 8
    boots[0].position.set(...world(point(x - 4, 216)))
    boots[1].position.set(...world(point(x + 4, 212)))
    update(t, point(x, 214), { illuminate() {} }, 1, t !== 9)
    assert.equal(param.value, 9)
    assert.deepEqual(feet.value.map(v => v.toArray().map(Math.round)), [[x - 4, 216], [x + 4, 212]])
  }
})

test('The bench and tin follow the seven exposures and moving boot shadows beyond the runner', () => {
  const { tick, floor, box } = hall()
  const bench = floor.parent.getObjectByName('Atmosphere \u2022 printBench')
  const { material, geometry } = bench
  assert.equal(material.uniforms.feet, floor.material.uniforms.feet)
  assert.equal(material.uniforms.param, floor.material.uniforms.param)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  const p = geometry.attributes.position
  assert.equal(geometry.index.count, 3 * (p.count - 2))
  for (let i = 0; i < p.count; i++) {
    const { x, y } = ground(new Vector3().fromBufferAttribute(p, i))
    assert.ok(x >= 515 && x <= 707)
    assert.ok(y > 221 - 0.35 * (x - 517) && y < 267 - 0.35 * (x - 517))
  }
  for (const t of [0.6, 2.6, 4.2, 5.8, 7.4, 9, 10.6, 12.2, 14.1, 16.1]) {
    tick(t)
    tick(t + 2, true)
    assert.equal(bench.visible, t > 1 && t < 13.8)
    assert.equal(bench.visible, floor.visible)
    assert.equal(material.uniforms.param.value, box.material.uniforms.param.value)
    assert.equal(material.uniforms.param.value, t % 16)
  }
})
