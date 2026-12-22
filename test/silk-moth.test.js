import test from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, Group, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { Tailored } from '../src/npcs/atelier.js'
import { brimmedHat } from '../src/npcs/millinery.js'
import { silkMoth } from '../src/npcs/silk-moth.js'

function makeHat() {
  const material = new MeshBasicMaterial({ side: DoubleSide })
  material.finishes = new Map()
  const part = (parent, ...args) => new Tailored(parent, material, ...args)
  const hat = part(new Group(), 'Straw hat')
  hat.userData.profile = 'Fern'
  brimmedHat(hat, 0xe6b464, 0x824134, 0xd59254, 14.21, 8.64, 10.78, 7.06)
  const tick = silkMoth(part, hat)
  const moth = hat.getObjectByName('The twentieth moth')
  hat.traverse((mesh) => mesh.finish())
  function pose(time, happened = true, quiet = false) {
    tick(time, happened, quiet)
    hat.updateMatrixWorld(true)
    return [moth, ...moth.children].flatMap((m) => m.matrix.elements)
  }
  return { hat, moth, pose }
}

test('The twentieth moth waits for its cue and stays perched on reload and with reduced motion', () => {
  const { moth, pose } = makeHat()
  pose(0, false)
  assert.ok(!moth.visible)
  pose(1)
  pose(6)
  assert.ok(!moth.visible)
  const approach = pose(6.4)
  assert.ok(moth.visible)
  assert.notDeepEqual(pose(6.8), approach)
  const quiet = pose(7, true, true)
  assert.equal(moth.scale.x, 1)
  for (const t of [8, 9.8, 11.2, 13.6, 54]) assert.deepEqual(pose(t, true, true), quiet)
  const resumed = makeHat()
  resumed.pose(75)
  assert.equal(resumed.moth.position.y, moth.position.y)
  assert.ok(resumed.moth.visible)
  pose(55, false)
  assert.ok(!moth.visible)
})

test('All six feet reach the straw while the wings clear the crown on landing and at rest', () => {
  const { hat, moth, pose } = makeHat()
  pose(-1, false)
  pose(0)
  const p = new Vector3()
  let min = Infinity,
    max = -Infinity
  for (let frame = 435; frame <= 710; frame++) {
    pose(frame / 60)
    for (const wing of moth.children) {
      const attr = wing.geometry.attributes.position
      min = Math.min(min, Math.abs(wing.rotation.z))
      max = Math.max(max, Math.abs(wing.rotation.z))
      for (let i = 0; i < attr.count; i++) {
        p.fromBufferAttribute(attr, i).applyMatrix4(wing.matrixWorld)
        assert.ok(p.y > 18, 'Wing below crown at frame ' + frame)
      }
    }
  }
  assert.ok(max - min > 0.8)
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  const feet = new Set()
  const body = moth.geometry.attributes.position
  for (let i = 0; i < body.count; i++) {
    p.fromBufferAttribute(body, i)
    if (p.y > 0.08) continue
    feet.add([Math.sign(p.x), Math.round(p.z / 1.88)].join())
    p.applyMatrix4(moth.matrixWorld)
    ray.ray.origin.set(p.x, 30, p.z)
    const [hit] = ray.intersectObject(hat, false)
    assert.ok(hit && Math.abs(hit.point.y - p.y) < 0.105, 'Foot out of contact with straw')
  }
  assert.equal(feet.size, 6)
})
