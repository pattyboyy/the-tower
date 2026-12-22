import { Scene, Vector3 } from 'three'
import test from 'node:test'
import assert from 'node:assert/strict'
import { conductor } from '../src/crosswind.js'
import { departureLights } from '../src/crosswind-shaders.js'
import { ground } from '../src/navigation.js'
import { things } from '../src/things.js'

const waiting = Object.freeze({ car: 'running' })
const gone = Object.freeze({ car: 'running', night: 'roofs' })
function tram() {
  const scene = new Scene(),
    update = conductor(scene)
  const lever = scene.getObjectByName('STOP · HOTEL · QUAY')
  const patchList = []
  const light = departureLights({
    patch(kind) {
      const patch = { kind, material: { uniforms: { phase: { value: 0 } } } }
      patchList.push(patch)
      return patch
    },
  })
  function frame(t, state = gone, quiet = false) {
    light(update(t, state, quiet))
    const active = patchList.filter((p) => p.visible)
    return {
      angle: lever.rotation.z,
      paper: scene.getObjectByName('Running order').rotation.z,
      lights: active.map((p) => p.material.uniforms.phase.value),
    }
  }
  return { frame, lever }
}
test('The new handle stays within the conductor target at both stops and sweeps through HOTEL only at departure', () => {
  const { frame, lever } = tram()
  const {
    mark: [u, v],
    radius,
  } = things.find((o) => o.id === 'handle')
  function onTarget() {
    const { x, y } = ground(lever.localToWorld(new Vector3(0, 22.4, 29)))
    assert.ok(Math.hypot(x - u, (y - v) * 1.3) < radius)
  }
  const start = frame(8, waiting)
  onTarget()
  assert.deepEqual(frame(8.5, { ...waiting, night: 'came-down' }), start)
  assert.deepEqual(frame(9), start)
  assert.ok(frame(9.09).angle < start.angle)
  const mid = frame(9.54)
  assert.ok(Math.abs(mid.angle) < 0.06)
  assert.equal(mid.lights.length, 0)
  assert.notEqual(frame(10.2).paper, start.paper)
  const out = frame(11.2)
  onTarget()
  assert.ok(out.angle > 1.3 && out.lights.length >= 2)
  assert.equal(new Set(out.lights).size, 1)
  assert.ok(frame(12).lights[0] < out.lights[0])
  assert.deepEqual(frame(16), { angle: 1.34, paper: -0.18, lights: [] })
  assert.deepEqual(frame(17, waiting), start)
})
test('No restart on load, reduced motion, a stopped clock or a rewind during the ride', () => {
  const settled = { angle: 1.34, paper: -0.18, lights: [] }
  const { frame } = tram()
  assert.deepEqual(frame(8), settled)
  frame(9, waiting)
  assert.deepEqual(frame(9), settled)
  frame(10, waiting)
  frame(11)
  assert.deepEqual(frame(11.5, gone, true), settled)
  assert.deepEqual(frame(12), settled)
  frame(14, waiting)
  frame(15)
  assert.deepEqual(frame(14.9), settled)
})
test('The lever, paper and projected light agree at different frame rates', () => {
  function run(hz) {
    const { frame } = tram()
    frame(1, waiting)
    for (let i = 0; i < hz * 2; i++) frame(2 + i / hz)
    return frame(4)
  }
  assert.deepEqual(run(24), run(144))
})
