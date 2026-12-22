import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { locations } from '../src/locations.js'
import { residentsIn } from '../src/npcs/residents.js'

function performer(index) {
  const actor = residentsIn('lighting')[index]
  const scene = new Scene()
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const animate = actor.model(scene, actor, locations.lighting.playerScale)
    const pose = (time, reduced = false) => {
      animate(time, 1 / 60, actor.look, false, {}, reduced)
      scene.updateMatrixWorld(true)
    }
    const parts = (name) => scene.getObjectsByProperty('name', name)
    const position = (part) => part.getWorldPosition(new Vector3())
    const feet = () => parts('Shoe').map(position)
    return { scene, pose, parts, feet }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}

test('Asta keeps both soles on the stage as her hand leaves the brim and she takes the seat', () => {
  const { scene, pose, feet, parts } = performer(0)
  const [body] = parts('Torso')
  const [hand, other] = parts('Fingers')
  const [lid] = parts('Lighting case')
  pose(6.5)
  const marks = feet()
  assert.ok(hand.position.y > 96)
  scene.userData.portraitStart = 6.5
  const previous = body.position.clone()
  for (let i = 0; i <= 420; i++) {
    pose(6.5 + i / 60)
    assert.deepEqual(feet(), marks)
    assert.ok(body.position.distanceTo(previous) < 1.1)
    previous.copy(body.position)
    if (i === 120) assert.ok(hand.position.y < 60)
    if (i === 240) {
      assert.ok(hand.position.y > 58 && other.position.y > 58)
      assert.ok(body.position.y > 29 && body.position.y < 33)
      assert.ok(Math.abs(body.position.z - lid.position.z) < 13)
    }
  }
  assert.ok(hand.position.y > 60 && other.position.y < 46)
})

test('A stopped take finishes an active stride and cannot trigger another flash', () => {
  const { scene, pose, feet, parts } = performer(1)
  const [camera] = parts('Twin lens camera')
  const [bulb] = parts('Camera flash')
  for (const start of [0.28, 2.19, 3.47, 5.82, 6.5, 7.52, 9.4, 11.95, 13.78, 16.17, 23.6, 30.5]) {
    scene.userData.portraitStart = null
    pose(start)
    if (start === 6.5) assert.ok(camera.position.y > 90)
    const initial = feet()
    scene.userData.portraitStart = start
    pose(start)
    assert.deepEqual(feet(), initial)
    for (const delay of [0.14, 0.45, 1.42, 1.8, 2.6, 3.7, 7.7]) {
      pose(start + delay)
      assert.equal(bulb.intensity, 0)
    }
    assert.ok(camera.position.y > 57 && camera.position.y < 63)
    for (const shoe of parts('Shoe')) assert.ok(Math.abs(shoe.position.y - 5.6) < 1e-6)
    const settled = feet()
    pose(start + 40)
    assert.deepEqual(feet(), settled)
  }
})

test('A saved release and reduced motion hold the seated drape and lowered camera', () => {
  for (const i of [0, 1]) {
    const { scene, parts, pose } = performer(i)
    scene.userData.portraitStart = -Infinity
    const [body] = parts('Torso')
    const snapshot = () => [
      ...body.geometry.attributes.position.array,
      ...parts('Fingers').flatMap((p) => p.matrixWorld.toArray()),
    ]
    pose(12.8, true)
    const settled = snapshot()
    if (i === 0) assert.ok(body.position.y < 33)
    else assert.ok(parts('Twin lens camera')[0].position.y < 63)
    for (const t of [15.33, 32.5, 79.93]) {
      pose(t, true)
      assert.deepEqual(snapshot(), settled)
    }
    pose(82)
    if (i === 0) assert.ok(body.position.y < 33)
    else assert.equal(parts('Camera flash')[0].intensity, 0)
  }
})
