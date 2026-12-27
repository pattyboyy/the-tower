import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Scene, Vector3 } from 'three'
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

test('The pawl follows each tooth and sits back in its pocket during recoil', () => {
  const scene = new Scene()
  const tick = windingGear(scene)
  const wheel = scene.getObjectByName('Roller')
  const pawl = scene.getObjectByName('Ratchet pawl')
  const ray = new Raycaster()
  assert.ok(pawl.geometry.attributes.position.array.every(Number.isFinite))
  const pivot = pawl.position.clone()
  const angle = (time) => {
    tick(time)
    assert.ok(pawl.position.equals(pivot))
    return pawl.rotation.z
  }
  // Cast towards the axle in the plane of the nose. Leave just enough
  // room between its centre and the track for the rounded metal tip.
  for (let frame = 0; frame <= 96; frame++) {
    const lift = angle(2.92 + frame / 240)
    assert.ok(lift >= 0 && lift < 0.27)
    if (frame >= 70) assert.equal(lift, 0)
    scene.updateMatrixWorld()
    const tip = pawl.localToWorld(new Vector3(16, -6, 0))
    const centre = wheel.localToWorld(new Vector3(0, 0, pawl.position.z - wheel.position.z))
    const inward = centre.sub(tip).normalize()
    ray.set(tip.addScaledVector(inward, -1), inward)
    const gap = ray.intersectObject(wheel, false)[0]?.distance - 1
    assert.ok(gap > 0.2 && gap < 0.5, 'tooth clearance at frame ' + frame + ': ' + gap)
  }
  const peak = angle(3.13)
  assert.ok(peak > 0.2)
  for (let i = 1; i <= 6; i++) {
    assert.ok(Math.abs(angle(3.13 + i * 3.2) - peak) < 1e-9)
    assert.equal(angle(3.3 + i * 3.2), 0)
  }
  assert.equal(angle(3.13), peak)
})

test('Nine leather grips hang from the painted rail and lag the start of the car', () => {
  const scene = new Scene()
  const tick = conductor(scene)
  const straps = scene.getObjectsByProperty('name', 'Hand strap')
  const pins = straps.map((strap) => ground(strap.position))
  const angles = () => straps.map((strap) => strap.rotation.z)
  const running = Object.freeze({ car: 'running', night: 'roofs' })
  assert.equal(straps.length, 9)
  for (const [i, pin] of pins.entries()) {
    assert.ok(Math.abs(pin.y + 0.5 * pin.x - 323) < 2)
    assert.ok(straps[i].geometry.attributes.position.array.every(Number.isFinite))
  }
  tick(3.1, {})
  assert.ok(angles().every((a) => a > 0.01 && a < 0.1))
  tick(3.7, {})
  assert.ok(angles().every((a) => a < 0 && a > -0.1))
  assert.equal(tick(4, running), 0)
  tick(5, running)
  assert.ok(angles().every((a) => a === 0))
  tick(5.3, running)
  const first = angles()
  assert.ok(first.every((a) => a < -0.28 && a > -0.36))
  tick(5.76, running)
  assert.ok(angles().every((a) => a > 0.1))
  assert.deepEqual(straps.map((strap) => ground(strap.position)), pins)
  assert.equal(tick(11, running), 7)
  assert.ok(angles().every((a) => a === 0))

  // Repeat with small steps between the very same two time stamps.
  tick(3.7, {})
  for (let i = 0; i < 78; i++) tick(4 + i / 60, running)
  tick(5.3, running)
  assert.deepEqual(angles(), first)
})

test('Reduced motion and a loaded roofs ending leave the grips at rest', () => {
  const scene = new Scene()
  const tick = conductor(scene)
  const straps = scene.getObjectsByProperty('name', 'Hand strap')
  const roofs = { night: 'roofs' }
  for (const [t, facts, reduced] of [
    [2, roofs, false],
    [3.1, roofs, false],
    [3.7, {}, true],
    [4, roofs, true],
    [5.3, roofs, false],
  ]) {
    tick(t, facts, reduced)
    assert.ok(straps.every((strap) => strap.rotation.z === 0))
  }
})
