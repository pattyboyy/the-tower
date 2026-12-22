import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { spareMinute } from '../src/npcs/torsten.js'
import { locations } from '../src/locations.js'
function fixture() {
  const previous = globalThis.document
  const scene = new Scene()
  const reaches = [],
    palm = new Vector3(12, 45, 67)
  const player = {
    receiveCup(weight, contact) {
      reaches.push(weight)
      contact.copy(palm)
    },
  }
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
      }),
    }
    const frame = spareMinute(scene, locations.minute.playerScale)
    const actor = scene.getObjectByName('Torsten Lilja')
    const plate = scene.getObjectByName('An empty saucer')
    const pile = scene.getObjectByName('Four pieces and a handle')
    const cup = actor.getObjectByName('Stoneware')
    const gaze = actor.getObjectByName('Eyelids').userData.gaze
    function tick(dt, minute, speaking = true, reduced = false, beat = 'hello') {
      frame(dt, { x: 340, y: 320, h: 0 }, speaking, { minute }, reduced, player, beat)
    }
    return { tick, scene, actor, plate, pile, cup, gaze, reaches, palm }
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
}
function pose(group) {
  group.updateWorldMatrix(true, true)
  const result = []
  group.traverse((child) => result.push(...child.matrixWorld.elements))
  assert.ok(result.every(Number.isFinite))
  return result
}
test('The manager can look from the badge to the visitor without moving his hand or the cup', () => {
  const { scene, tick, gaze } = fixture()
  tick(1)
  const held = pose(scene),
    badge = gaze.y
  tick(0.17, undefined, true, false, 'look')
  assert.ok(gaze.y > badge)
  const rising = gaze.y
  tick(0.85, undefined, true, false, 'look')
  assert.ok(gaze.y > rising)
  const face = gaze.x
  tick(0.49, undefined, true, false, 'owners')
  assert.ok(gaze.x > face + 0.2)
  assert.deepEqual(held, pose(scene))
})
test('Only an attempted catch brings the porter’s hand under the cup', () => {
  for (const minute of ['caught', 'broken', 'let']) {
    const { tick, cup, palm, reaches, pile } = fixture()
    tick(0.3)
    tick(0.34, minute)
    assert.equal(reaches.length, minute === 'let' ? 0 : 1)
    tick(0.22, minute)
    if (minute === 'caught') {
      assert.ok(cup.getWorldPosition(new Vector3()).distanceTo(palm) < 1e-5)
      assert.equal(pile.visible, false)
    } else {
      assert.equal(cup.visible, false)
      assert.equal(pile.visible, true)
      assert.equal(pile.children.length, 5)
    }
  }
})
test('The resolved kitchen restores the same saucer or swept pieces without replaying the decision', () => {
  for (const minute of ['broken', 'let', 'caught']) {
    const live = fixture(),
      fresh = fixture()
    live.tick(0.1)
    live.tick(0.1, minute, true, true)
    assert.equal(live.pile.visible, minute !== 'caught')
    assert.equal(live.actor.visible, true)
    assert.equal(live.cup.visible, minute === 'caught')
    const still = pose(live.scene)
    live.tick(1.9, minute, true, true)
    assert.deepEqual(pose(live.scene), still)
    live.tick(0.08, minute, false)
    fresh.tick(0.08, minute, false)
    for (const view of [live, fresh]) {
      assert.equal(view.actor.visible, false)
      assert.equal(view.plate.visible, minute === 'caught')
      assert.equal(view.pile.visible, minute !== 'caught')
    }
    assert.equal(fresh.reaches.length, 0)
    assert.deepEqual(pose(live.pile), pose(fresh.pile))
    assert.deepEqual(pose(live.plate), pose(fresh.plate))
  }
})
