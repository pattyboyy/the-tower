import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { ground } from '../src/navigation.js'
import { reelShelf } from '../src/reel-shelf.js'

test('Only striking the notices moves the orders to the desk, leaving both Gala copies in place', () => {
  const scene = new Scene()
  const previous = globalThis.document
  const ink = []
  const pen = {
    transform() {}, scale() {}, translate() {}, rotate() {}, save() {}, restore() {}, fillRect() {},
    createLinearGradient: () => ({ addColorStop() {} }),
    fillText: (line) => ink.push(line),
  }
  globalThis.document = { createElement: () => ({ getContext: () => pen }) }
  let update
  try {
    update = reelShelf(scene)
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
  const gala = scene.getObjectByName('Winter Gala tapes')
  const spine = scene.getObjectByName('Standing orders')
  const box = scene.getObjectByName('Taped lid')
  assert.ok(ink.includes('BROADCAST') && ink.includes('MASTER') && ink.includes('STANDING ORDERS'))
  for (const notices of [undefined, 'kept', 'struck', 'live', 'struck', undefined]) {
    update(notices)
    assert.ok(gala.visible)
    assert.equal(spine.visible, notices !== 'struck')
    assert.equal(box.visible, !spine.visible)
  }
  const a = ground(spine.position), b = ground(box.position)
  assert.ok(a.x > 190 && a.x < 215 && a.y > 192 && a.y < 233)
  assert.ok(b.x > 320 && b.x < 345 && b.y > 250 && b.y < 271)
})
