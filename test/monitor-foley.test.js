import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Scene, ShaderMaterial, Texture, Vector3 } from 'three'
import { locations } from '../src/locations.js'
import { peopleIn } from '../src/npcs/index.js'

function recordist() {
  const scene = new Scene()
  scene.add(new Mesh(undefined, new ShaderMaterial({ uniforms: { plate: { value: new Texture() } } })))
  const p = peopleIn('foley').find((person) => person.id === 'leon')
  const scale = locations.foley.playerScale
  const original = globalThis.document
  let update
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
      }),
    }
    update = p.model(scene, p, scale)
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
  const hand = scene.getObjectsByProperty('name', 'Fingers')[1]
  const cans = scene.getObjectByName('Headphones')
  return {
    head: scene.getObjectByName('Torso').children.find((m) => m.userData.profile === 'Leon'),
    cans,
    pose(t, beat = null, reduced = false, facts = {}) {
      update(t, 1 / 60, p.spot, !!beat, facts, reduced, beat ? { beat } : null)
      scene.updateMatrixWorld(true)
      return hand.getWorldPosition(new Vector3()).multiplyScalar(1 / scale)
    },
    tips() {
      return hand.userData.tips.map((i) =>
        cans.worldToLocal(
          hand.localToWorld(new Vector3().fromBufferAttribute(hand.geometry.attributes.position, i)),
        ),
      )
    },
  }
}

test('Leon holds up a finger for his opening line and resumes the take even if the page stays open', () => {
  const { pose } = recordist()
  let last = pose(2.1)
  for (let i = 1; i <= 240; i++) {
    const now = pose(2.1 + i / 60, 'hello')
    assert.ok(now.distanceTo(last) < 4.5)
    if (i >= 33 && i <= 120) assert.ok(now.y > 99)
    if (i >= 165) assert.ok(now.y < 80)
    last = now
  }
})

test('His fingers follow the earpiece as he listens and stay outside the cup', () => {
  const { pose, tips } = recordist()
  for (let frame = 0; frame < 60; frame++) {
    pose(14 + frame / 60)
    const fingers = tips()
    assert.ok(fingers.every((v) => v.x > 11.85))
    assert.ok(fingers.some((v) => v.x < 12.7 && Math.hypot(v.y - 6, v.z) < 2.4))
  }
})

test('A reduced-motion visit holds still, and a stopped performance leaves the pole grounded', () => {
  const { pose } = recordist()
  const still = pose(3, null, true)
  assert.deepEqual(pose(4, 'hello', true), still)
  assert.deepEqual(pose(6, 'hello', true), still)
  const done = pose(7, null, true, { occupancy: 'struck' })
  assert.deepEqual(pose(8, 'hello', true, { occupancy: 'struck' }), done)
  assert.ok(done.y < 60)
})

test('The padded headband sits on the curls through the nod and the listening pose', () => {
  const { pose, head, cans } = recordist()
  const p = head.geometry.attributes.position
  const v = new Vector3()
  for (const t of [7.68, 7.95, 8.28, 14, 14.5, 15]) {
    pose(t)
    let highest = 0
    for (let i = head.userData.faceCount; i < p.count; i++) {
      cans.worldToLocal(head.localToWorld(v.fromBufferAttribute(p, i)))
      if (Math.abs(v.z) > 1.5 || Math.abs(v.x) > 5) continue
      highest = Math.max(highest, v.y)
      // The top of the pad slopes down from the crown to the wire yokes.
      assert.ok(v.y < 19.67 - 0.033 * v.x ** 2, 'curl breaks through the pad')
    }
    assert.ok(highest > 17.8, 'gap beneath the pad')
  }
})
