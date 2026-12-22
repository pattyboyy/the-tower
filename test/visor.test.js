import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { residentsIn } from '../src/npcs/residents.js'
import { locations } from '../src/locations.js'
function model(person) {
  const scene = new Scene()
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const update = person.model(scene, person, locations[person.room].playerScale)
    const pose = (t, reduced = false, car, visitor = person.look, speaking = false) => {
      update(t, 1 / 30, visitor, speaking, { car }, reduced)
      scene.updateMatrixWorld(true)
    }
    return { scene, pose }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}

function conductor() {
  const { scene, pose } = model(residentsIn('rotunda')[1])
  const hat = scene.getObjectByName('Conductor cap')
  const paper = hat.getObjectByName('Folded running order')
  const hand = hat.parent.children.filter((c) => c.name === 'Fingers')[1]
  const head = scene.getObjectByName('Torso').children.find((c) => c.name === hat.parent.name)
  const crown = () => head.worldToLocal(hat.localToWorld(new Vector3(0, 11, 0)))
  const grip = () => hat.worldToLocal(hand.getWorldPosition(new Vector3()))
  const update = (t, car, quiet = false) => pose(t, quiet, car)
  return { update, hat, paper, crown, grip, scene }
}
test('The conductor holds the rim through the lift and lowers the cap clear of her hair', () => {
  const { update, crown, grip, paper } = conductor()
  update(2)
  assert.ok(crown().distanceTo(new Vector3(0, 11, 0)) < 0.3)
  for (let i = 0; i <= 180; i++) {
    update(3 + i / 60, 'struck')
    if (i >= 36) assert.ok(grip().distanceTo(new Vector3(10.4, 8.2, 2.9)) < 0.001, i)
    if (i === 63) assert.ok(crown().y > 17)
    assert.equal(paper.visible, false)
  }
  assert.ok(crown().y < -20)
})
test('A running order tucks into the band and the cap stays on. A held car has no paper', () => {
  const { update, crown, paper } = conductor()
  update(1)
  for (let i = 0; i < 140; i++) {
    update(2 + i / 30, 'running')
    if (i > 36) assert.ok(paper.visible)
    if (i > 48) assert.ok(crown().distanceTo(new Vector3(0, 11, 0)) < 0.32)
  }
  update(8, 'kept')
  assert.equal(paper.visible, false)
})
test('A recorded order or reduced motion settles the cap immediately and leaves the ticket punch registered', () => {
  const { update, hat, paper, crown, scene } = conductor()
  update(1, 'struck')
  assert.ok(crown().y < -20)
  update(2, 'running', true)
  assert.ok(paper.visible)
  update(3, 'struck', true)
  const p = hat.position.clone()
  const tool = scene.getObjectByName('Brass ticket punch')
  const punch = tool.matrixWorld.clone()
  update(6, 'struck', true)
  assert.ok(hat.position.equals(p))
  update(7, 'kept', true)
  assert.ok(tool.matrixWorld.equals(punch))
  assert.ok(crown().distanceTo(new Vector3(0, 11, 0)) < 0.32)
})
