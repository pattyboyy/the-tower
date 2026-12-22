import assert from 'node:assert/strict'
import test from 'node:test'
import { Scene, ShaderMaterial, Texture, Mesh, Vector3 } from 'three'
import { peopleIn } from '../src/npcs/index.js'
import { locations } from '../src/locations.js'

function setup(visitor = { x: 446, y: 534, h: 0 }) {
  const original = globalThis.document
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
      }),
    }
    const scene = new Scene()
    scene.add(new Mesh(undefined, new ShaderMaterial({ uniforms: { plate: { value: new Texture() } } })))
    const p = peopleIn('security').find((o) => o.name === 'Dag Nordin')
    const actor = p.model(scene, p, locations.security.playerScale)
    const torch = scene.getObjectByName('Inspection torch')
    const headset = scene.getObjectByName('Monitor headset')
    const hands = scene.getObjectsByProperty('name', 'Fingers')

    const tick = (t, reduced = false) => {
      actor(t, 1 / 60, visitor, false, {}, reduced)
      scene.updateMatrixWorld(true)
    }
    return { torch, hands, headset, tick }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}

test('The guard returns the same torch to its mark, without snapping either wrist', () => {
  const { torch, hands, tick } = setup()
  tick(0)
  const mark = torch.position.clone(),
    orientation = torch.quaternion.clone()
  const previous = hands.map((h) => h.quaternion.clone())
  let on = false
  for (let i = 1; i <= 2484; i++) {
    const t = i / 60
    tick(t)
    for (const [j, h] of hands.entries()) {
      assert.ok(h.quaternion.angleTo(previous[j]) < 0.23, 'Hand ' + j + ' at ' + t)
      previous[j].copy(h.quaternion)
    }
    assert.ok(torch.visible && torch.scale.equals(new Vector3(1, 1, 1)))
    const { glow, lift } = torch.userData
    assert.ok(glow >= 0 && glow <= 1)
    if (!lift) {
      assert.ok(torch.position.distanceTo(mark) < 0.001)
      assert.ok(torch.quaternion.angleTo(orientation) < 0.001)
      assert.equal(glow, 0)
    }
    if (glow > 0) {
      assert.ok(lift > 0.48)
      const palm = torch.worldToLocal(hands[1].getWorldPosition(new Vector3()))
      assert.ok(Math.hypot(palm.x, palm.z) < 5.4 && Math.abs(palm.y) < 1.2)
      on = true
    }
  }
  assert.ok(on)
})

test('Dag cups the receiver while his head turns', () => {
  // A nearby visitor prompts a salute with the same hand. Stay at the door for this check.
  const { hands, headset, tick } = setup({ x: 523, y: 627, h: 0 })
  for (let i = 378; i <= 524; i++) {
    tick(i / 60)
    const palm = headset.worldToLocal(hands[1].getWorldPosition(new Vector3()))
    assert.ok(Math.abs(palm.x - 12.54) < 0.2 && Math.abs(palm.y - 4.46) < 0.2 && Math.abs(palm.z + 1.68) < 0.2)
  }
})

test('Reduced motion during the inspection leaves the torch at rest and dark', () => {
  const { torch, tick } = setup()
  tick(0)
  const mark = torch.position.clone()
  tick(18.8)
  assert.equal(torch.userData.glow, 1)
  for (const time of [18.9, 19.2, 35, 58.8]) {
    tick(time, true)
    assert.deepEqual(torch.position, mark)
    assert.equal(torch.userData.glow, 0)
  }
})
