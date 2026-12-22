import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Scene, Vector3 } from 'three'
import { residentsIn } from '../src/npcs/residents.js'
import { locations } from '../src/locations.js'

function service() {
  const sara = residentsIn('cocoa')[0]
  const scene = new Scene()
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const update = sara.model(scene, sara, locations.cocoa.playerScale)
    const get = (name) => scene.getObjectByName(name)
    return {
      hands: scene.getObjectsByProperty('name', 'Fingers'),
      cup: get('Cocoa mug'),
      jug: get('Enamel milk jug'),
      tap: get('Milk tap'),
      milk: get('Milk stream'),
      foam: get('Milk foam'),
      steam: get('Cocoa steam'),
      pose(t, quiet = false) {
        update(t, 1 / 60, sara.look, false, {}, quiet)
        scene.updateMatrixWorld(true)
      },
    }
  } finally {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
}

test('Milk falls into each vessel before the foam spreads and clears the lip on shutoff', () => {
  const { pose, milk, tap, jug, cup, foam } = service()
  const tip = new Vector3()
  for (const [stream, target, start, end, level] of [
    [milk, cup, 2, 4.5, 4.39],
    [tap, jug, 17, 19.2, 4.5],
  ]) {
    let airborne = 0,
      landed = 0,
      trailing = 0
    for (let i = start * 60; i <= end * 60; i++) {
      pose(i / 60)
      if (!stream.visible) continue
      target.worldToLocal(stream.localToWorld(tip.set(0, -1, 0)))
      assert.ok(Math.hypot(tip.x, tip.z) < 1.5)
      assert.ok(tip.y >= level - 0.001)
      if (tip.y > level + 0.1) {
        airborne++
        if (target === cup) assert.ok(foam.scale.x < 0.06)
      } else {
        landed++
        if (stream.scale.x < 0.8) trailing++
      }
    }
    assert.ok(airborne > 3 && landed > 65 && trailing > 2)
    assert.equal(stream.visible, false)
  }
  pose(2.6)
  const early = foam.scale.x
  pose(3.8)
  assert.ok(early < 0.25 && foam.scale.x > 0.95)
})

test('Both hands stay on the handles and out of the drink through a service circuit', () => {
  const { pose, hands, cup, jug } = service()
  const matrix = new Matrix4(),
    local = new Vector3()
  const handles = [new Vector3(-8.1, 0, 0), new Vector3(9, 2.4, 0)]
  for (let frame = 0; frame < 30 * 12; frame++) {
    pose(frame / 12)
    for (const [j, hand] of hands.entries()) {
      const target = j ? jug : cup
      const pos = hand.geometry.attributes.position
      matrix.copy(target.matrixWorld).invert().multiply(hand.matrixWorld)
      let gap = Infinity
      for (let k = 0; k < pos.count; k++) {
        local.fromBufferAttribute(pos, k).applyMatrix4(matrix)
        gap = Math.min(gap, local.distanceToSquared(handles[j]))
        if (local.y > -4 && local.y < 4.5) {
          assert.ok(Math.hypot(local.x, local.z) >= (j ? 5.3 : 4.85))
        }
      }
      assert.ok(gap < 1.25 ** 2)
    }
  }
})

test('Reduced motion resets the pour, foam and steam immediately and resumes at the score time', () => {
  const { pose, milk, tap, steam, foam } = service()
  pose(3.04)
  const value = foam.scale.x
  assert.ok(milk.visible && steam.visible)
  for (const t of [3.2, 8.7, 18]) {
    pose(t, true)
    assert.ok(!steam.visible && !tap.visible && !milk.visible)
    assert.ok(foam.scale.x <= 0.051)
  }
  pose(3.04)
  assert.ok(milk.visible && steam.visible)
  assert.equal(foam.scale.x, value)
})
