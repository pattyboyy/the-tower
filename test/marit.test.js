import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { peopleIn } from '../src/npcs/index.js'
import { locations } from '../src/locations.js'

function swimmer() {
  const original = globalThis.document
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
      }),
    }
    const scene = new Scene()
    const person = peopleIn('locker').find((p) => p.id === 'marit')
    const actor = person.model(scene, person, locations.locker.playerScale)
    const frame = scene.getObjectByName('Swim goggles')
    const strap = scene.getObjectByName('Goggle strap')
    const hands = scene.getObjectsByProperty('name', 'Fingers')
    const sleeve = scene.getObjectsByProperty('name', 'Forearm')[1]
    const hat = scene.getObjectByName('Torso').children.find((o) => o.name === person.name)
    const tick = (time, speaking = false, reduced = false) => {
      actor(time, 1 / 60, person.spot, speaking, {}, reduced)
      scene.updateMatrixWorld(true)
    }
    return { frame, strap, hands, sleeve, hat, tick }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}
test('Marit wipes the inside of a lens on her cuff and holds the bridge on the nose', () => {
  const { frame, strap, sleeve, hat, tick } = swimmer()
  const pos = new Vector3()
  let maxSwing = 0
  for (let i = 0; i <= 1746; i++) {
    const t = i / 60
    tick(t)
    for (const s of [-1, 1]) {
      pos.set(7.2 * s, 0, 0)
      const end = pos.clone().applyMatrix4(frame.matrixWorld)
      assert.ok(end.distanceTo(pos.applyMatrix4(strap.matrixWorld)) < 1e-5)
    }
    maxSwing = Math.max(maxSwing, Math.abs(strap.rotation.x))
    if (t > 1.32 && t < 3.98) {
      const at = sleeve.worldToLocal(frame.localToWorld(pos.set(3.48, 0, -1.8)))
      const radius = Math.hypot(at.x, at.z)
      assert.ok(at.y >= -17.75 && at.y <= -14.95 && radius > 3.15 && radius < 4.35, 'cuff at ' + t)
    }
    if (t > 12.3 && t < 15.46) {
      const bridge = hat.worldToLocal(frame.getWorldPosition(pos))
      assert.ok(bridge.distanceTo(new Vector3(0, 6.3, 9.17)) < 0.001)
    }
  }
  assert.ok(maxSwing > 0.45)
})
test('The greeting works from mid-fit and reverses cleanly if the panel reopens', () => {
  const { frame, hands, hat, tick } = swimmer()
  tick(13)
  const previous = hands.map((h) => h.quaternion.clone())
  let highest = 0
  for (let i = 1; i <= 387; i++) {
    tick(13 + i / 60, i < 246 || (i > 264 && i < 331))
    highest = Math.max(highest, frame.position.y)
    if (i === 224) {
      assert.ok(frame.position.y < 51)
      assert.ok(hat.rotation.x < 0)
    }
    for (const [j, h] of hands.entries()) {
      assert.ok(h.quaternion.angleTo(previous[j]) < 0.22, 'wrist at ' + i)
      previous[j].copy(h.quaternion)
    }
  }
  assert.ok(highest >= 78)
})
test('Reduced motion holds the buckle and glass during a conversation', () => {
  const { frame, strap, tick } = swimmer()
  const parts = [frame, strap, frame.getObjectByName('Pool light')]
  tick(4, true, true)
  const rest = parts.map((p) => p.matrixWorld.clone())
  for (const time of [5.5, 12, 13.9, 26.4, 39.2]) {
    tick(time, true, true)
    parts.forEach((part, i) => assert.ok(part.matrixWorld.equals(rest[i])))
  }
})
