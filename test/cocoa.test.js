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
      torso: get('Torso'),
      cup: get('Cocoa mug'),
      jug: get('Enamel milk jug'),
      tap: get('Milk tap'),
      milk: get('Milk stream'),
      eddy: get('Milk eddy'),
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

test('Sara’s apron drapes with her stance and resets with the shoulders in reduced motion', () => {
  const { torso, pose } = service()
  const { position, finishKind } = torso.geometry.attributes
  pose(8, true)
  const rest = position.array.slice()
  // Track the same points through the lean, offer and turn, even when
  // a raised knee lifts the front hem above its standing height.
  const indices = Array.from({ length: position.count }, (_, i) => i)
  const hem = indices.filter((i) => position.getY(i) < -5 && position.getZ(i) > 9)
  const ties = indices.filter((i) => position.getY(i) < 7 && position.getZ(i) < -10.5)
  const studs = [-1, 1].map((side) =>
    indices.filter((i) => finishKind.getY(i) > 0.5 && side * position.getX(i) > 3),
  )
  for (const t of [2.5, 10.5, 17.3]) {
    pose(t)
    assert.ok(position.array.every(Number.isFinite))
    for (const group of [hem, ties, ...studs]) {
      assert.ok(group.some((i) => Math.abs(position.getZ(i) - rest[3 * i + 2]) > 0.02))
    }
    for (const stud of studs) {
      assert.ok(stud.every((i) => position.getZ(i) > 9 && Math.abs(position.getY(i) - 24) < 2))
    }
    pose(t, true)
    assert.deepEqual(position.array, rest)
  }
})

test('The milk eddy follows the wrist, then stays under the last drop as the jug lifts', () => {
  const { pose, milk, cup, foam, eddy } = service()
  const hit = new Vector3()
  let left = Infinity, right = -Infinity
  for (let frame = 137; frame < 260; frame++) {
    pose(frame / 60)
    cup.worldToLocal(milk.localToWorld(hit.set(0, -1, 0)))
    assert.ok(eddy.visible && milk.visible)
    assert.ok(Math.hypot(hit.x - eddy.position.x, hit.z - eddy.position.z) < 0.001)
    assert.ok(Math.hypot(hit.x, hit.z) + 1.8 * eddy.scale.x < 4.45)
    left = Math.min(left, hit.x)
    right = Math.max(right, hit.x)
  }
  assert.ok(right - left > 1)
  const release = eddy.position.clone()
  pose(4.44)
  assert.ok(!milk.visible && eddy.visible)
  assert.ok(release.distanceTo(eddy.position) < 0.001)
  pose(4.6)
  assert.ok(!eddy.visible && foam.scale.x > 0.95)
  pose(3)
  assert.ok(eddy.visible)
  pose(3, true)
  assert.ok(!eddy.visible)
})

test('Sara\'s gathered sleeves clear the mug and jug through the pour and refill', () => {
  const { pose, torso, cup, jug } = service()
  const arms = torso.parent.getObjectsByProperty('name', 'Shoulder')
  assert.equal(arms.length, 2)
  const point = new Vector3()
  const toVessel = new Matrix4()
  pose(10.4)
  for (const arm of arms) {
    const { finishKind, position } = arm.geometry.attributes
    const side = Math.sign(arm.position.x)
    const sleeve = []
    let outer = 0
    for (let j = 0; j < position.count; j++) {
      if (Math.abs(finishKind.getX(j) - .78) > .001 || Math.abs(finishKind.getZ(j) - .86) > .001) continue
      sleeve.push(j)
      outer = Math.max(outer, side * position.getX(j))
    }
    assert.ok(outer > 6.4 && outer < 7.8)
    for (let t = 0; t <= 24; t += .25) {
      pose(t)
      for (const vessel of [cup, jug]) {
        toVessel.copy(vessel.matrixWorld).invert().multiply(arm.matrixWorld)
        for (const j of sleeve) {
          point.fromBufferAttribute(position, j).applyMatrix4(toVessel)
          const beyondRim = Math.max(0, Math.abs(point.y) - 6)
          assert.ok(Math.hypot(point.x, point.z, beyondRim) > 6)
        }
      }
    }
  }
})

test('The rolled foot stays open around the stamped flower during the pour', () => {
  const { jug, pose } = service()
  pose(3)
  assert.ok(jug.rotation.z > 1.4)
  const { index, attributes: { position } } = jug.geometry
  let edge = 0, relief = 0
  for (let i = 0; i < position.count; i++) {
    const r = Math.hypot(position.getX(i), position.getZ(i))
    if (position.getY(i) < -6.5 && r > 3.5) edge++
    if (position.getY(i) < -6.24 && r > 1 && r < 2.6) relief++
  }
  assert.ok(edge >= 28 && relief >= 8)
  // A capped band can hide the entire stamp despite a correct outer profile.
  const a = new Vector3(), b = new Vector3()
  for (let i = 0; i < index.count; i += 3) {
    for (let j = 0; j < 3; j++) {
      a.fromBufferAttribute(position, index.getX(i + j))
      b.fromBufferAttribute(position, index.getX(i + (j + 1) % 3))
      if (a.y < -6.4 && b.y < -6.4) assert.ok(a.distanceTo(b) < 1.5)
    }
  }
})

test('The urn gauge unloads during a refill and returns smoothly to pressure', () => {
  const { tap, pose } = service()
  const needle = tap.parent.getObjectByName('Urn pressure needle')
  const pivot = needle.position.clone()
  let previous, low = 0
  for (let frame = 15 * 60; frame <= 21 * 60; frame++) {
    pose(frame / 60)
    const z = needle.rotation.z
    assert.ok(needle.position.equals(pivot))
    if (previous !== undefined) assert.ok(Math.abs(previous - z) < 0.08)
    if (tap.visible && z > 0.7) low++
    if (frame < 16 * 60 || frame > 20 * 60) assert.ok(z < -0.5)
    previous = z
  }
  assert.ok(low > 32)
  pose(17, true)
  const still = needle.quaternion.clone()
  pose(18.5, true)
  assert.ok(needle.quaternion.equals(still))
})
