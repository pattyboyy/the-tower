import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Scene, Vector3 } from 'three'
import { locations } from '../src/locations.js'
import { residentsIn } from '../src/npcs/residents.js'
import { point } from '../src/navigation.js'

function counter() {
  const scene = new Scene()
  const saved = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const animate = residentsIn('sorting').map((p) => p.model(scene, p, locations.sorting.playerScale))
    const visitor = point(454, 322)
    const step = (t, facts = {}, reduced = false) => {
      for (const update of animate) update(t, 1 / 60, visitor, false, facts, reduced)
      scene.updateMatrixWorld(true)
    }
    const stamp = scene.getObjectByName('Cancellation stamp')
    const head = stamp.parent.getObjectByName('Eyelids').parent
    const drawer = scene.getObjectByName('Counter drawer')
    const parcel = scene.getObjectByName('Signed parcel')
    const pad = scene.getObjectByName('Ink pad')
    return { head, step, stamp, drawer, parcel, pad }
  } finally {
    if (saved === undefined) delete globalThis.document
    else globalThis.document = saved
  }
}
function hits(part, x, y, slope = 0) {
  const start = part.localToWorld(new Vector3(x, y + slope * (22 - 6.6), 22))
  const direction = new Vector3(0, -slope, -1).transformDirection(part.matrixWorld)
  return new Raycaster(start, direction).intersectObject(part, false)
}

test('Karin can look over the upper rims as she turns to the parcel and raises a hand', () => {
  const { head, step } = counter()
  const face = head.userData.faceCount
  for (const time of [5.1, 6.2, 8.54, 13.99]) {
    step(time)
    // Sightlines from above the counter reach the face, while the bridge
    // and the lower rims stay forward of her cheeks.
    for (const side of [-1, 1]) {
      assert.ok(hits(head, side * 2.85, 6.31, 0.47)[0].face.a < face)
      assert.ok(hits(head, side * 3.78, 4.16)[0].face.a >= face)
    }
    assert.ok(hits(head, 0, 6.28)[0].face.a >= face)
    assert.ok(hits(head, 0, 1.6)[0].face.a < face)
    const [mark, cheek] = hits(head, -4.12, 3.07)
    assert.ok(mark.face.a >= face && cheek.face.a < face)
    assert.ok(cheek.distance - mark.distance < 0.25 * locations.sorting.playerScale)
  }
})

test('The scarf stays outside the collar and the letter stays against the coat through the handoff', () => {
  const { head, parcel, stamp, drawer, pad, step } = counter()
  const coat = head.parent
  const depth = (hit) => coat.worldToLocal(hit.point).z
  const returned = { parcel: 'returned' }
  step(6.86)
  for (const t of [7.19, 8.8, 10.1, 11.5, 19.8, 22.7]) {
    step(t, returned)
    const [paper, cloth] = hits(coat, 8, 21.9)
    const thickness = depth(paper) - depth(cloth)
    assert.ok(thickness > 0.35 && thickness < 1.3)
    assert.ok(depth(hits(coat, 0, 31.04)[0]) > 10)
    assert.equal(parcel.visible, t === 8.8 || t === 10.1)
    assert.equal(stamp.visible, t < 22.7)
    assert.equal(drawer.position.x > 10, t === 19.8)
  }
  const closed = { ...returned, karin: 'out' }
  step(23, closed)
  step(24.4, closed)
  assert.ok(drawer.position.x > 10 && pad.visible)
  step(26.77, closed)
  assert.equal(drawer.position.x, 0)
  assert.equal(pad.visible, false)
})
