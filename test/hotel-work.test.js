import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { residentsIn } from '../src/npcs/residents.js'
import { locations } from '../src/locations.js'

function shift(room, visitor) {
  const scene = new Scene()
  const person = { ...residentsIn(room)[0] }
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const update = person.model(scene, person, locations[room].playerScale)
    return {
      scene,
      frame(t, reduced = false) {
        update(t, 1 / 60, visitor, false, {}, reduced)
        scene.updateMatrixWorld(true)
      },
    }
  } finally {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
}

test('Nadia presses the button with her index fingertip on both strokes', () => {
  const { scene, frame } = shift('reception', { x: 350, y: 307, h: 0 })
  const hand = scene.getObjectByName('Fingers')
  const button = scene.getObjectByName('Bell plunger')
  const pos = hand.geometry.attributes.position
  const [, , , start, end] = hand.userData.digits
  const v = new Vector3()
  let contacts = 0,
    down = false
  for (let i = 570; i <= 684; i++) {
    frame(i / 60)
    const low = button.position.y < -1.34
    if (low && !down) contacts++
    down = low
    if (button.position.y >= -0.001) continue
    const local = button.matrixWorld.clone().invert().multiply(hand.matrixWorld)
    let nearest = Infinity,
      index
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k).applyMatrix4(local)
      const r = Math.hypot(v.x / 2.2, (v.y - 7) / 0.69, v.z / 2.2)
      if (r < nearest) {
        nearest = r
        index = k
      }
    }
    assert.ok(index >= start && index < end, 'wrong digit on frame ' + i)
    assert.ok(nearest > 0.96 && nearest < 1.03, 'ellipsoid radius ' + nearest + ' on frame ' + i)
  }
  assert.equal(contacts, 2)
  frame(10.2, true)
  assert.equal(Math.abs(button.position.y), 0)
})

test('Märta supports the stack through turns and each fold settles with its neighbour', () => {
  const { scene, frame } = shift('linen', { x: 385, y: 391, h: 0 })
  const stack = scene.getObjectByName('Fresh linen')
  const ties = scene.getObjectsByProperty('name', 'Apron tie')
  const sheets = stack.children
  assert.equal(sheets.length, 4)
  assert.equal(ties.length, 2)
  const v = new Vector3()
  let motion = 0
  for (let i = 0; i <= 270; i++) {
    frame(i / 10)
    for (let n = 1; n < 4; n++) {
      const sheet = sheets[n]
      const lower = sheets[n - 1]
      const toLower = lower.matrix.clone().invert().multiply(sheet.matrix)
      // Check the two central bearing surfaces in the lower towel's frame.
      for (const x of [-6, 0, 6]) {
        v.set(x, -0.74, 0).applyMatrix4(toLower)
        assert.ok(Math.abs(v.y - 3.62) < 0.55, 'gap at ' + i / 10 + 's')
      }
      assert.ok(Math.abs(sheet.position.x - lower.position.x) < 1.65)
    }
    motion = Math.max(motion, Math.abs(ties[0].rotation.z - ties[1].rotation.z))
  }
  assert.ok(motion > 0.04)
  const rest = (t) => {
    frame(t, true)
    return [...sheets, ...ties].flatMap((m) => m.matrixWorld.toArray())
  }
  assert.deepEqual(rest(5), rest(12))
})
