import test from 'node:test'
import assert from 'node:assert/strict'
import { EqualStencilFunc, Mesh, Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { point, ground, world } from '../src/navigation.js'

function flat() {
  const scene = new Scene()
  const visitor = new Mesh()
  visitor.material.userData.actorFinish = 'resident'
  visitor.position.set(...world(point(604, 324)))
  scene.add(visitor)
  const draw = atmosphere(scene, new Texture(), 'beekeeper', locations.beekeeper)
  const lamp = scene.getObjectByName('Atmosphere • wickGlass')
  const shader = { vertexShader: '', fragmentShader: '', uniforms: {} }
  visitor.material.onBeforeCompile(shader)
  const { time, amount } = lamp.material.uniforms
  function sample(t, reduced = false) {
    draw(t, point(563, 361), { illuminate() {} }, 2, reduced)
    const { sources, sourceCount } = shader.uniforms
    // Each local light occupies three vec4s. The first colour channel
    // of the amber lamp is full red, so it tracks the wick directly.
    for (let i = 0; i < sourceCount.value * 12; i += 12) {
      const [x, y, , , red] = sources.value.subarray(i, i + 5)
      if (Math.abs(x - 668.3) < 0.01 && y === 254) {
        assert.ok(Math.abs(red - amount.value) < 1e-6)
        return [time.value, red]
      }
    }
    assert.fail('No light at the chimney in the visitor material')
  }
  return { lamp, sample, stove: scene.getObjectByName('Atmosphere • stoveKettle') }
}

test('The wick aligns with the painted lamp and leaves the breakfast figures in front', () => {
  const { lamp } = flat()
  lamp.geometry.computeBoundingBox()
  const center = ground(lamp.geometry.boundingBox.getCenter(new Vector3()))
  assert.ok(Math.abs(center.x - 668.3) < 0.01 && Math.abs(center.y - 254) < 0.01)
  assert.equal(lamp.material.stencilFunc, EqualStencilFunc)
  assert.equal(lamp.material.stencilFuncMask, 1)
  assert.equal(lamp.material.stencilRef, 0)
  assert.equal(lamp.material.stencilWriteMask, 0)
})

test('Glass and figure lighting share a bounded flicker and hold together during reduced motion', () => {
  const { sample } = flat()
  const start = sample(0, true)
  assert.deepEqual(sample(4, true), start)
  const levels = Array.from({ length: 240 }, (_, i) => sample(i / 60)[1])
  assert.ok(Math.min(...levels) > 0.33 && Math.max(...levels) < 0.71)
  assert.ok(Math.max(...levels) - Math.min(...levels) > 0.19)
  const still = sample(4.5)
  assert.deepEqual(sample(25, true), still)
  assert.deepEqual(sample(281, true), still)
  assert.notDeepEqual(sample(282), still)
})

test('The burner and steam stay beside the yellow door and pause with the bedside lamp', () => {
  const { lamp, stove, sample } = flat()
  const { time } = stove.material.uniforms
  assert.equal(time, lamp.material.uniforms.time)
  assert.equal(stove.material.stencilFunc, EqualStencilFunc)
  assert.equal(stove.material.stencilFuncMask, 1)
  assert.equal(stove.material.stencilRef, 0)
  const corners = stove.geometry.attributes.position
  const box = new Vector3()
  const bounds = Array.from({ length: corners.count }, (_, i) => ground(box.fromBufferAttribute(corners, i)))
  for (const [axis, lo, hi] of [['x', 87, 129], ['y', 300, 370]]) {
    assert.ok(Math.abs(Math.min(...bounds.map(p => p[axis])) - lo) < .01)
    assert.ok(Math.abs(Math.max(...bounds.map(p => p[axis])) - hi) < .01)
  }
  sample(2.3)
  sample(17, true)
  assert.equal(time.value, 2.3)
  sample(18)
  assert.equal(time.value, 18)
})
