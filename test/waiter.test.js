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
  return { sample, tray, linen, palm, free, cuff }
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
