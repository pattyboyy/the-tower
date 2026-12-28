import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { rollerAngle } from '../src/scenic-loft.js'
import { score } from '../src/cues.js'
import { locations } from '../src/locations.js'
import { ground, point } from '../src/navigation.js'

function loft() {
  const scene = new Scene()
  const update = atmosphere(scene, new Texture(), 'backdrop', locations.backdrop)
  const mesh = (name) => scene.getObjectByName('Atmosphere • ' + name)
  const drive = ['paintedDrop', 'calico', 'hemp', 'windlass'].map(mesh)
  const sun = scene.getObjectsByProperty('name', 'Atmosphere • loftSun')
  const tick = (time, quiet = false) => update(time, point(424, 383), { illuminate() {} }, 1, quiet)
  return { drive, sun, tick }
}

test('The Backdrop Loft crank, rope, cloth and barrel take up and let go on both roller sounds', () => {
  const { drive, tick } = loft()
  const [[period, start], [, turn], [, stop]] = score.backdrop
  assert.equal(rollerAngle(start), 0)
  assert.ok(rollerAngle(turn) > 1.4)
  assert.ok(Math.abs(rollerAngle(stop)) < 0.001)
  assert.ok(rollerAngle(stop + 0.07) < -0.05)
  let previous = 0
  for (let i = 0; i <= 60 * period; i++) {
    const seconds = i / 60,
      angle = rollerAngle(seconds)
    tick(seconds)
    assert.ok(Math.abs(angle - rollerAngle(seconds + period)) < 1e-10)
    assert.ok(Math.abs(previous - angle) < 0.06)
    if (seconds < start || seconds > stop + 1.4) assert.equal(angle, 0)
    for (const mesh of drive) assert.equal(mesh.material.uniforms.param.value, angle)
    previous = angle
  }
})

test('The cloth fits the inclined batten and is masked behind the visitor', () => {
  const {
    drive: [cloth],
    sun,
  } = loft()
  const { position, uv } = cloth.geometry.attributes
  const v = new Vector3()
  for (let i = 0; i < position.count; i++) {
    const p = ground(v.fromBufferAttribute(position, i))
    const u = uv.getX(i)
    const high = uv.getY(i)
    assert.ok(Math.abs(p.x - (225.4 + 283.3 * u)) < 0.01)
    assert.ok(Math.abs(p.y - (442.3 - 152.6987 * u - 196.1 * high)) < 0.012)
  }
  assert.equal(cloth.material.stencilFuncMask, 1)
  assert.equal(sun.length, 3)
  for (const pane of sun) {
    assert.equal(pane.material.stencilFuncMask, 5)
    assert.equal(pane.material.stencilRef, 4)
  }
})

test('Reduced motion holds the canvas at partial tension and keeps all three pools of light in place', () => {
  const { drive, sun, tick } = loft()
  const state = () =>
    [...drive, ...sun].flatMap((mesh) => {
      const { time, param } = mesh.material.uniforms
      return [time.value, param.value]
    })
  tick(5.38)
  const held = state()
  for (const t of [5.85, 6.53, 21, 28.32, 47]) {
    tick(t, true)
    assert.deepEqual(state(), held)
  }
  tick(48)
  assert.notDeepEqual(state(), held)
  assert.equal(drive[0].material.uniforms.param.value, 0)
})

test('Each clerestory lights its fold of canvas and its floorboards together as the roller turns', () => {
  const { drive: [cloth], sun, tick } = loft()
  const gain = cloth.material.uniforms.windowGain.value
  const seen = new Set()
  for (const t of [0, 2.7, 5, 5.77, 6.53, 6.64, 8, 10, 14, 20]) {
    tick(t)
    const panes = sun.map((pool) => pool.material.uniforms.param.value)
    assert.deepEqual(Array.from(gain), panes.map(Math.fround))
    seen.add(panes.indexOf(Math.max(...panes)))
    const held = Array.from(gain)
    tick(t + 1.2, true)
    assert.deepEqual(Array.from(gain), held)
  }
  assert.equal(seen.size, 3)
})
