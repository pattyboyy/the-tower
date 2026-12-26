import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Scene, Vector3 } from 'three'
import { cast } from '../src/npcs/index.js'
import { locations } from '../src/locations.js'

function restaurant() {
  const scene = new Scene()
  const person = { ...cast.find((actor) => actor.id === 'rolf') }
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  let update
  try {
    update = person.model(scene, person, locations.restaurant.playerScale)
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
  const root = scene.getObjectByName(person.name)
  const tray = root.getObjectByName('Silver tray')
  const linen = root.getObjectByName('Folded linen')
  const [palm, free] = root.children.filter((m) => m.name === 'Fingers')
  const cuff = root.getObjectByName('Forearm')
  const sample = (t, quiet = false) => {
    update(t, 1 / 30, { x: 345, y: 270, h: 0 }, false, {}, quiet)
    scene.updateMatrixWorld(true)
  }
  const head = root.getObjectByName('Eyelids').parent
  return { sample, tray, linen, palm, free, cuff, head }
}

test('The tray stays on the supporting hand through service and both sleeves clear the china', () => {
  const { sample, tray, linen, palm, free, cuff } = restaurant()
  const v = new Vector3()
  const local = new Matrix4()
  const inverse = new Matrix4()
  let closest = Infinity
  // Intersect the actual posed vertices with the tray and cup footprints.
  for (let frame = 0; frame <= 360; frame++) {
    sample(frame / 10)
    inverse.copy(tray.matrixWorld).invert()
    for (const obj of [palm, linen, cuff, free]) {
      local.multiplyMatrices(inverse, obj.matrixWorld)
      const positions = obj.geometry.attributes.position
      let top = -Infinity
      for (let i = 0; i < positions.count; i++) {
        v.fromBufferAttribute(positions, i).applyMatrix4(local)
        if (v.x * v.x + v.z * v.z < 225) top = Math.max(top, v.y)
        if (obj === free && v.y > 2.6 && v.y < 8.2)
          closest = Math.min(closest, Math.hypot(Math.abs(v.x) - 6, v.z - 1))
      }
      if (obj === palm) assert.ok(Math.abs(top) < 0.19, 'support at frame ' + frame)
      if (obj === linen || obj === cuff) assert.ok(top < 0, obj.name + ' at frame ' + frame)
    }
  }
  assert.ok(closest > 4.2 && closest < 6.5)
})

test('Reducing motion settles the arm, napkin and tray into one repeatable pose', () => {
  const { sample, tray, linen, palm } = restaurant()
  const pose = () => [tray, linen, palm].map((m) => m.matrixWorld.toArray())
  sample(12.3)
  sample(13, true)
  const rest = pose()
  sample(24, true)
  assert.deepEqual(pose(), rest)
  sample(24)
  assert.notDeepEqual(pose(), rest)
})

test('The waiter’s moustache follows both corners of his smile and the bow stays below his chin', () => {
  const { sample, head } = restaurant()
  const { position, finishKind } = head.geometry.attributes
  const smile = head.geometry.morphAttributes.position[head.morphTargetDictionary.smile]
  const lift = [0, 0]
  // Find the moustache hairs over the upper lip, excluding skin and the nose.
  for (let i = 0; i < head.userData.faceCount; i++) {
    const x = position.getX(i), y = position.getY(i)
    if (position.getZ(i) < 5 || y < 1.2 || y > 3 || Math.abs(x) < 1.8) continue
    if (Math.abs(finishKind.getX(i) - 0.57) > 0.001) continue
    const side = Number(x > 0)
    lift[side] = Math.max(lift[side], smile.getY(i))
  }
  assert.ok(lift.every((value) => value > 0.31))
  const { position: p, finishKind: cloth } = head.parent.geometry.attributes
  const bow = []
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(cloth.getX(i) - 0.39) < 0.001 && Math.abs(cloth.getY(i) - 0.09) < 0.001) bow.push(i)
  }
  assert.ok(bow.some((i) => p.getX(i) < -5) && bow.some((i) => p.getX(i) > 5))
  const local = new Matrix4(), v = new Vector3()
  for (let frame = 0; frame <= 180; frame++) {
    sample(frame / 5)
    local.copy(head.matrixWorld).invert().multiply(head.parent.matrixWorld)
    // The tips may rise beside the jaw when he looks left. Compare
    // in skull space, outside an envelope enclosing the chin and lips.
    for (const i of bow) {
      head.parent.getVertexPosition(i, v).applyMatrix4(local)
      assert.ok(v.y < -2.1 || Math.abs(v.x) > 6.4 || v.z > 7.8, 'chin contact at frame ' + frame)
    }
  }
})
