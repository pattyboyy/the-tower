import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { peopleIn } from '../src/npcs/index.js'
import { sin, cos } from '../src/navigation.js'
import { locations } from '../src/locations.js'

function swimmer() {
  const original = globalThis.document
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
      }),
    }
    const scene = new Scene()
    const person = peopleIn('locker').find((p) => p.id === 'marit')
    const actor = person.model(scene, person, locations.locker.playerScale)
    const frame = scene.getObjectByName('Swim goggles')
    const strap = scene.getObjectByName('Goggle strap')
    const hands = scene.getObjectsByProperty('name', 'Fingers')
    const sleeve = scene.getObjectsByProperty('name', 'Forearm')[1]
    const hat = scene.getObjectByName('Torso').children.find((o) => o.name === person.name)
    const tick = (time, speaking = false, reduced = false) => {
      actor(time, 1 / 60, person.spot, speaking, {}, reduced)
      scene.updateMatrixWorld(true)
    }
    return { frame, strap, hands, sleeve, hat, tick }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}
test('The twin stripes stay on either side of the blue sleeve seam through the goggle lift', () => {
  const { frame, tick } = swimmer()
  tick(0)
  const sleeves = frame.parent.getObjectsByProperty('name', 'Shoulder')
  assert.equal(sleeves.length, 2)
  for (const [side, sleeve] of sleeves.entries()) {
    const { color, position } = sleeve.geometry.attributes
    const outside = side ? 7 : 21
    const near = new Vector3(), far = new Vector3()
    // Sample the forearm, crook and upper arm on the same sleeve grid.
    for (const t of [2.1, 4.7, 5.4, 8.2, 12.7]) {
      tick(t)
      for (const row of [3, 8, 15]) {
        const seam = row * 28 + outside
        assert.ok(color.getZ(seam) > color.getX(seam))
        for (const dir of [-1, 1]) {
          const stripe = seam + dir
          assert.ok(color.getX(stripe) > color.getZ(stripe))
          near.fromBufferAttribute(position, stripe)
          far.fromBufferAttribute(position, seam)
          const gap = near.distanceTo(far)
          assert.ok(gap > .35 && gap < 1.6, 'stripe spacing ' + gap)
        }
      }
    }
  }
})

test('The swim jacket tapes turn with the cuffs as Marit fits the goggles', () => {
  const { frame, tick } = swimmer()
  const arms = frame.parent.getObjectsByProperty('name', 'Shoulder')
  const view = new Vector3(0, sin, cos)
  function seam(arm, row, column) {
    const p = arm.geometry.attributes.position
    const at = (j) => arm.localToWorld(new Vector3().fromBufferAttribute(p, row * 28 + j))
    return at(column).sub(at((column + 14) % 28)).normalize()
  }
  tick(11)
  assert.ok(seam(arms[0], 15, 21).dot(view) > 0.6)
  assert.ok(seam(arms[1], 15, 7).dot(view) > 0.3)
  let previous = seam(arms[0], 3, 21)
  for (let i = 1; i <= 360; i++) {
    tick(11 + i / 60)
    const across = seam(arms[0], 3, 21)
    assert.ok(across.angleTo(previous) < 0.22, 'Cuff snaps during the fitting')
    if (i >= 80 && i <= 265) assert.ok(across.dot(view) > 0.35, 'Near stripes rolled underneath')
    previous = across
  }
  tick(12, false, true)
  const rest = arms.map((arm) => arm.geometry.attributes.position.array.slice())
  tick(16, true, true)
  arms.forEach((arm, i) => assert.deepEqual(arm.geometry.attributes.position.array, rest[i]))
})

test('Marit wipes the inside of a lens on her cuff and holds the bridge on the nose', () => {
  const { frame, strap, sleeve, hat, tick } = swimmer()
  const pos = new Vector3()
  let maxSwing = 0
  for (let i = 0; i <= 1746; i++) {
    const t = i / 60
    tick(t)
    for (const s of [-1, 1]) {
      pos.set(7.2 * s, 0, 0)
      const end = pos.clone().applyMatrix4(frame.matrixWorld)
      assert.ok(end.distanceTo(pos.applyMatrix4(strap.matrixWorld)) < 1e-5)
    }
    maxSwing = Math.max(maxSwing, Math.abs(strap.rotation.x))
    if (t > 1.32 && t < 3.98) {
      const at = sleeve.worldToLocal(frame.localToWorld(pos.set(3.48, 0, -1.8)))
      const radius = Math.hypot(at.x, at.z)
      assert.ok(at.y >= -17.75 && at.y <= -14.95 && radius > 3.15 && radius < 4.35, 'cuff at ' + t)
    }
    if (t > 12.3 && t < 15.46) {
      const bridge = hat.worldToLocal(frame.getWorldPosition(pos))
      assert.ok(bridge.distanceTo(new Vector3(0, 6.3, 9.17)) < 0.001)
    }
  }
  assert.ok(maxSwing > 0.45)
})
test('The greeting works from mid-fit and reverses cleanly if the panel reopens', () => {
  const { frame, hands, hat, tick } = swimmer()
  tick(13)
  const previous = hands.map((h) => h.quaternion.clone())
  let highest = 0
  for (let i = 1; i <= 387; i++) {
    tick(13 + i / 60, i < 246 || (i > 264 && i < 331))
    highest = Math.max(highest, frame.position.y)
    if (i === 224) {
      assert.ok(frame.position.y < 51)
      assert.ok(hat.rotation.x < 0)
    }
    for (const [j, h] of hands.entries()) {
      assert.ok(h.quaternion.angleTo(previous[j]) < 0.22, 'wrist at ' + i)
      previous[j].copy(h.quaternion)
    }
  }
  assert.ok(highest >= 78)
})
test('Reduced motion holds the buckle and glass during a conversation', () => {
  const { frame, strap, tick } = swimmer()
  const parts = [frame, strap, frame.getObjectByName('Pool light')]
  tick(4, true, true)
  const rest = parts.map((p) => p.matrixWorld.clone())
  for (const time of [5.5, 12, 13.9, 26.4, 39.2]) {
    tick(time, true, true)
    parts.forEach((part, i) => assert.ok(part.matrixWorld.equals(rest[i])))
  }
})

test('The wet hair and rolled cap stay clear of both eyecups throughout the fitting', () => {
  const { frame, hat, tick } = swimmer()
  const pos = hat.geometry.attributes.position
  const start = hat.userData.faceCount
  assert.ok(start > 0 && start < pos.count)
  const point = new Vector3()
  let closest = Infinity
  for (let step = 672; step <= 996; step += 3) {
    tick(step / 60)
    const local = frame.matrixWorld.clone().invert().multiply(hat.matrixWorld)
    for (let i = start; i < pos.count; i++) {
      point.fromBufferAttribute(pos, i).applyMatrix4(local)
      // Ellipsoid around either cup including the gasket and brass lip.
      const x = (Math.abs(point.x) - 3.48) / 4.05
      const y = point.y / 2.95
      const z = (point.z + 0.42) / 1.76
      closest = Math.min(closest, x * x + y * y + z * z)
    }
  }
  assert.ok(closest > 1, 'cap or hair entered an eyecup')
})

test('Each lens has a metal rim and a separate moving highlight within the opening', () => {
  const { frame, tick } = swimmer()
  const { position, finishKind } = frame.geometry.attributes
  const gleam = frame.getObjectByName('Pool light')
  const reflection = gleam.geometry.attributes.position
  for (const side of [-1, 1]) {
    let glass = 0
    let metal = 0
    for (let i = 0; i < position.count; i++) {
      if (position.getX(i) * side < 1) continue
      if (finishKind.getY(i) > 0.3) metal++
      if (finishKind.getX(i) < 0.21) glass++
    }
    assert.ok(glass && metal)
  }
  for (const t of [1.8, 6, 13, 24.8, 25.7, 26.9]) {
    tick(t)
    for (let i = 0; i < reflection.count; i++) {
      const p = new Vector3().fromBufferAttribute(reflection, i).applyMatrix4(gleam.matrix)
      assert.ok(Math.hypot((Math.abs(p.x) - 3.48) / 3.05, p.y / 2.04) < 1, 'rim at ' + t)
    }
  }
})

test('The buckle follows the wipe while the strap stays attached to both lugs', () => {
  const { tick, strap } = swimmer()
  const pos = strap.geometry.attributes.position
  tick(1.6)
  const rest = pos.array.slice()
  let span = 0
  for (let i = 1; i < 90; i++) {
    tick(1.6 + i / 60)
    for (let k = 0; k < pos.count; k++) {
      const dx = Math.abs(pos.getX(k) - rest[3 * k])
      if (pos.getY(k) > -0.45) assert.ok(dx < 0.005)
      if (pos.getY(k) < -11) span = Math.max(span, dx)
    }
  }
  assert.ok(span > 1 && span < 3)
  tick(5, true, true)
  const fixed = pos.array.slice()
  tick(13, true, true)
  assert.deepEqual(pos.array, fixed)
})

test('Marit rocks one heel while both forefeet stay planted on the tile', () => {
  const { frame, tick } = swimmer()
  const shoes = frame.parent.getObjectsByProperty('name', 'Shoe')
  assert.equal(shoes.length, 2)
  tick(.1)
  const pair = shoes.map(shoe => {
    const p = shoe.geometry.attributes.position
    const tread = []
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) < -5.59) tread.push(new Vector3().fromBufferAttribute(p, i))
    }
    assert.ok(tread.length > 12)
    tread.sort((a, b) => b.z - a.z)
    return { shoe, p, pivot: tread[0], point: tread[0].clone().applyMatrix4(shoe.matrix), rise: 0 }
  })
  const v = new Vector3()
  for (let i = 0; i <= 180; i++) {
    tick(i / 20)
    for (const entry of pair) {
      const { shoe, p, pivot, point } = entry
      assert.ok(v.copy(pivot).applyMatrix4(shoe.matrix).distanceTo(point) < .001)
      entry.rise = Math.max(entry.rise, shoe.position.y - 5.6)
      for (let j = 0; j < p.count; j++)
        assert.ok(v.fromBufferAttribute(p, j).applyMatrix4(shoe.matrix).y >= -.001)
    }
  }
  assert.equal(pair.filter(entry => entry.rise > 1.5).length, 1)
  const still = t => {
    tick(t, true, true)
    return shoes.flatMap(shoe => shoe.matrix.toArray())
  }
  assert.deepEqual(still(1.7), still(6.9))
})

test("Marit's track collar rises on both sides and leaves the throat open over the zip", () => {
  const { frame, tick } = swimmer()
  tick(4.7)
  const { position } = frame.parent.getObjectByName('Torso').geometry.attributes
  const lip = new Vector3()
  const sides = new Set()
  for (let i = 0; i < position.count; i++) {
    lip.fromBufferAttribute(position, i)
    if (lip.y < 35.8 || lip.z < 4) continue
    assert.ok(Math.abs(lip.x) > 3.7)
    sides.add(Math.sign(lip.x))
  }
  assert.deepEqual(sides, new Set([-1, 1]))
})
