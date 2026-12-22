import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { conductor, windingGear } from '../src/crosswind.js'
import { ground } from '../src/navigation.js'
import { things } from '../src/things.js'
import { locations } from '../src/locations.js'

test('The grip and moth share Order 87’s target and only the roofs ending turns the lever', () => {
  const scene = new Scene()
  const tick = conductor(scene)
  const target = things.find((thing) => thing.id === 'handle')
  const handle = scene.getObjectByName('STOP · HOTEL · QUAY')
  const consoleBody = scene.getObjectByName('Conductor’s quadrant')
  const paper = scene.getObjectByName('Running order')
  const pull = scene.getObjectByName('Bell pull')
  tick(2.8, Object.freeze({}))
  const stop = handle.rotation.z
  assert.equal(paper.visible, false)
  assert.equal(locations.gondola.navigation.walkable(ground(handle.parent.position)), false)
  for (const [part, local] of [
    [handle, [0, 27, 35]],
    [consoleBody, [0, 25, 13]],
  ]) {
    const { x, y } = ground(part.localToWorld(new Vector3(...local)))
    const [u, v] = target.mark
    assert.ok(Math.hypot(x - u, 1.3 * (y - v)) < target.radius)
  }
  const frame = (t) => {
    tick(t, { car: 'running' })
    return pull.rotation.z
  }
  assert.ok(frame(3.04) > 0.25)
  assert.ok(frame(3.64) < -0.2)
  assert.ok(Math.abs(frame(5)) < 0.04)
  assert.equal(handle.rotation.z, stop)
  assert.equal(paper.visible, true)
  tick(5, { car: 'running', night: 'roofs' })
  assert.ok(handle.rotation.z > 1.2)
  tick(5, { car: 'kept' })
  assert.equal(handle.rotation.z, stop)
  assert.equal(paper.visible, false)
  assert.ok(
    Math.abs(frame(3.04) - frame(21.04) + 0.029 * (Math.sin(21.04 * 3.1) - Math.sin(3.04 * 3.1))) < 1e-8,
  )
})

test('The Winding House roller catches one notch per knock, independent of frame rate', () => {
  const scene = new Scene()
  const tick = windingGear(scene)
  const roller = scene.getObjectByName('Roller')
  const angle = (t) => {
    tick(t)
    return roller.rotation.z
  }
  assert.ok(roller.geometry.attributes.position.array.every(Number.isFinite))
  assert.ok(Math.abs(angle(5.2) - angle(2) + Math.PI / 3) < 1e-6)
  const before = angle(2.92),
    halfway = angle(3.065),
    catchAngle = angle(3.21)
  assert.ok(Math.abs((before + catchAngle) / 2 - halfway) < 1e-6)
  assert.ok(angle(3.26) < catchAngle)
  for (let i = 0; i < 240; i++) tick(i / 60)
  assert.equal(angle(3.065), halfway)
})
