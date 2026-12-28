import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Scene, Vector3 } from 'three'
import { createSigne } from '../src/npcs/signe-model.js'
import { cast } from '../src/npcs/index.js'
import { locations } from '../src/locations.js'

const far = { x: 428, y: 442, h: 0 }
const close = { x: 316, y: 466, h: 0 }
const hers = Object.freeze({ nightKeys: 'signe' })
const his = Object.freeze({ nightKeys: 'elias' })

function fixture() {
  const person = cast.find((c) => c.id === 'signe' && c.room === 'hall')
  const scene = new Scene()
  const context = { canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }
  const previous = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => context }) }
  let run
  try {
    run = createSigne(scene, person, locations.hall.playerScale)
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
  const ring = scene.getObjectByName('Porter keys'),
    coat = ring.parent
  const sleeve = coat.children.find((c) => c.name === 'Sleeve' && c.position.x < 0)
  const hand = sleeve.getObjectByName('Hand')
  const card = coat.getObjectByName('Appointment card')
  const step = (time, p = far, active = false, facts = hers, reduced = false) => {
    run(time, 1 / 60, p, active, facts, reduced)
    scene.updateMatrixWorld(true)
  }
  return { ring, coat, sleeve, hand, card, step }
}

test('Signe holds the rim between index and thumb through the lift and lowers three hanging keys', () => {
  const { step, ring, coat, hand } = fixture()
  const position = hand.geometry.attributes.position,
    digits = hand.userData.digits
  const target = new Vector3(),
    v = new Vector3()
  let base,
    peak = -Infinity
  assert.equal(ring.children.length, 3)
  for (let i = 0; i <= 90; i++) {
    step(13.5 + i / 60)
    coat.worldToLocal(ring.localToWorld(target.set(-2.07, -4.74, 1.86)))
    if (!i) base = target.y
    peak = Math.max(peak, target.y)
    for (const k of [3, 4]) {
      let nearest = Infinity
      for (let j = digits[k]; j < (digits[k + 1] ?? position.count); j++) {
        v.fromBufferAttribute(position, j)
        coat.worldToLocal(hand.localToWorld(v))
        nearest = Math.min(nearest, v.distanceTo(target))
      }
      assert.ok(nearest < 0.31, `digit ${k} drifted ${nearest} at frame ${i}`)
    }
    for (const blade of ring.children) {
      v.set(0, -1, 0).applyQuaternion(blade.quaternion).applyQuaternion(ring.quaternion)
      assert.ok(v.y < -0.9)
    }
  }
  assert.ok(peak > base + 3)
  assert.ok(Math.abs(target.y - base) < 0.42)
})

test('A visitor and a conversation each release the elbow and wrist without accumulating twist', () => {
  for (const talking of [false, true]) {
    const { step, ring, sleeve, hand } = fixture()
    const p = talking ? far : close
    step(14)
    assert.ok(Math.abs(ring.rotation.x) > 0.7)
    const q = hand.quaternion.clone()
    for (let i = 1; i <= 120; i++) {
      step(14 + i / 60, p, talking)
      assert.ok(q.angleTo(hand.quaternion) < 0.4)
      q.copy(hand.quaternion)
    }
    assert.ok(Math.abs(sleeve.rotation.z + 0.14) < 1e-8)
    assert.ok(Math.abs(hand.parent.rotation.z) < 1e-8)
    assert.equal(Math.abs(ring.rotation.x), 0)
  }
})

test('Signe supports the appointment card between her thumb and index and turns the face toward her', () => {
  const { step, card, coat } = fixture()
  const hand = card.parent
  const { position } = hand.geometry.attributes
  const { digits } = hand.userData
  const eye = coat.getObjectByName('Eyes')
  const v = new Vector3()
  step(0)
  const toPaper = card.matrix.clone().invert()
  let index = -Infinity, thumb = Infinity
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i).applyMatrix4(toPaper)
    if (Math.abs(v.x) > 5.28 || v.y > 4 || v.y < -6) continue
    if (i >= digits[4]) thumb = Math.min(thumb, v.z)
    else {
      assert.ok(v.z < -0.1)
      if (i >= digits[3]) index = Math.max(index, v.z)
    }
  }
  assert.ok(thumb > 0.1 && thumb < 0.16)
  assert.ok(index > -0.16)
  for (let i = 0; i <= 100; i++) {
    step(4.5 + i / 60)
    for (let j = digits[0]; j < digits[3]; j++) {
      v.fromBufferAttribute(position, j).applyMatrix4(toPaper)
      if (v.y < 4 && Math.abs(v.x) < 5.28) assert.ok(v.z < -0.1)
    }
    if (i < 30 || i > 72) continue
    const sight = eye.localToWorld(v.set(0, 0, 7)).sub(card.localToWorld(new Vector3(0, -1, 0))).normalize()
    const normal = new Vector3(0, 0, 1).transformDirection(card.matrixWorld)
    assert.ok(normal.dot(sight) > 0.54)
  }
  step(11, far, false, hers, true)
  const still = card.matrixWorld.clone()
  step(16, far, false, hers, true)
  assert.ok(card.matrixWorld.equals(still))
})

test('Only the key holder checks the ring, and reduced motion resets the whole arm', () => {
  const { step, ring, sleeve, hand, card } = fixture()
  step(14, far, false, his)
  assert.equal(ring.visible, false)
  const reading = card.getWorldPosition(new Vector3())
  step(14)
  assert.equal(ring.visible, true)
  assert.ok(reading.y > card.getWorldPosition(new Vector3()).y + 8)
  step(14, far, false, hers, true)
  const parts = [sleeve, hand.parent, hand, ring, ...ring.children]
  const still = parts.map((x) => x.matrixWorld.clone())
  step(42.1, far, false, hers, true)
  parts.forEach((x, i) => assert.ok(x.matrixWorld.equals(still[i])))
  step(14, far, false, his)
  assert.ok(card.getWorldPosition(new Vector3()).distanceTo(reading) < 1e-6)
  assert.equal(sleeve.rotation.z, -0.14)
})

test('The fold in the top of the cap covers the hair when Signe looks down at her keys', () => {
  const { coat, step } = fixture()
  step(14)
  const head = coat.getObjectByName('Signe')
  const ray = new Raycaster()
  const { color } = head.geometry.attributes
  // Sample across the crease in head space. Every first hit should be navy,
  // including the centre where the two sides dip closest to her scalp.
  for (const x of [-2, -1.4, -0.9, -0.4, 0.1, 0.7, 1.2]) {
    for (const z of [-3, -2, -1, 0, 1, 2, 3]) {
      ray.set(head.localToWorld(new Vector3(x, 25, z)), new Vector3(0, -1, 0).transformDirection(head.matrixWorld))
      const [hit] = ray.intersectObject(head, false)
      assert.ok(hit)
      assert.ok(color.getZ(hit.face.a) > color.getX(hit.face.a), 'exposed scalp')
    }
  }
})

test('Both gold stripes are woven into each sleeve above the turned cuff', () => {
  const { coat } = fixture()
  const arms = coat.children.filter((c) => c.name === 'Sleeve')
  assert.equal(arms.length, 2)
  for (const arm of arms) {
    const { color, position } = arm.geometry.attributes
    const rings = new Map()
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i)
      if (y > -28 || y < -34) continue
      const gold = color.getX(i) > color.getZ(i)
      if (rings.has(y)) assert.equal(rings.get(y), gold, 'broken braid')
      rings.set(y, gold)
    }
    const runs = []
    for (const [, gold] of [...rings].sort(([a], [b]) => a - b)) {
      if (gold !== runs.at(-1)) runs.push(gold)
    }
    assert.deepEqual(runs, [false, true, false, true, false])
  }
})

test('The scarf trails a turn, clears the lapels and comes to rest under the knot', () => {
  const { coat, step } = fixture()
  const { position, finishKind } = coat.geometry.attributes
  const silk = (i) => Math.abs(finishKind.getX(i) - 0.42) < 1e-5
  const ends = []
  for (let i = 0; i < position.count; i++) {
    if (silk(i) && position.getY(i) < 26) ends.push(i)
  }
  assert.ok(ends.length > 100)
  const tip = ends.reduce((a, b) => position.getY(a) < position.getY(b) ? a : b)
  const sample = () => new Vector3().fromBufferAttribute(position, tip)
  const ray = new Raycaster()
  const check = () => {
    ray.ray.direction.set(0, 0, -1).transformDirection(coat.matrixWorld)
    for (let k = 0; k < ends.length; k += 7) {
      const point = new Vector3().fromBufferAttribute(position, ends[k])
      ray.ray.origin.copy(point)
      ray.ray.origin.z += 5
      coat.localToWorld(ray.ray.origin)
      for (const hit of ray.intersectObject(coat, false)) {
        if (!silk(hit.face.a)) assert.ok(coat.worldToLocal(hit.point).z < point.z, 'buried hem')
      }
    }
  }
  step(18)
  for (let i = 1; i <= 75; i++) step(18 + i / 60)
  check()
  const turning = sample()
  for (let i = 0; i < 120; i++) step(19.25)
  assert.ok(turning.x > sample().x + 0.4)
  check()
  step(20, close, false, his, true)
  const still = sample()
  step(2, close, false, his, true)
  assert.deepEqual(sample(), still)
  check()
})

test('Signe’s wound hair stays clear of the back of the coat when she reads and turns', () => {
  const { step, coat } = fixture()
  const head = coat.getObjectByName('Signe')
  const { position, finishKind } = head.geometry.attributes
  const nape = []
  const point = new Vector3()
  for (let i = 0; i < position.count; i++) {
    if (finishKind.getY(i) < -.99 && position.getZ(i) < -9.7) nape.push(i)
  }
  assert.ok(nape.some((i) => position.getX(i) < -5))
  assert.ok(nape.some((i) => position.getX(i) > 5))
  const atCoat = head.matrixWorld.clone()
  // The coat's turned collar rises to just under 36 at the neck.
  const cloth = coat.geometry.attributes.position
  let back = Infinity
  for (let i = 0; i < cloth.count; i++)
    if (cloth.getY(i) > 32) back = Math.min(back, cloth.getZ(i))
  assert.ok(Number.isFinite(back))
  for (let i = 0; i < 180; i++) {
    step(i / 6, i >= 95 ? close : far, i > 103 && i < 161)
    atCoat.copy(coat.matrixWorld).invert().multiply(head.matrixWorld)
    for (const j of nape) {
      point.fromBufferAttribute(position, j).applyMatrix4(atCoat)
      if (point.y < 36) assert.ok(point.z < back - .5, 'hair crossing collar')
      assert.ok(point.y > 32)
    }
  }
})

test('Signe’s loose lock bows around the temple and clears the scarf when she looks down', () => {
  const { step, coat } = fixture()
  const head = coat.getObjectByName('Signe')
  const { position, finishKind } = head.geometry.attributes
  const curl = []
  for (let i = 0; i < position.count; i++) {
    if (finishKind.getY(i) > -.99 || position.getZ(i) < 3.2 || position.getY(i) > 6) continue
    if (position.getX(i) < -5) curl.push(new Vector3().fromBufferAttribute(position, i))
  }
  const side = curl.filter(p => p.y > 4.8)
  const tip = curl.filter(p => p.y < 1)
  assert.ok(side.some(p => p.x < -8.2), 'outer sweep should stand proud of the ear')
  assert.ok(tip.length && tip.every(p => p.x > -8.2 && p.x < -6.7), 'taper back beside the jaw')
  const atCoat = head.matrixWorld.clone()
  const v = new Vector3()
  for (let i = 0; i < 180; i++) {
    step(i / 6, i < 95 ? far : close, i > 103 && i < 161, hers, i > 170)
    atCoat.copy(coat.matrixWorld).invert().multiply(head.matrixWorld)
    for (const p of curl) {
      v.copy(p).applyMatrix4(atCoat)
      // The scarf flares from radius 5.4 at the throat to 6.6 below it.
      if (v.y < 36.5) assert.ok(Math.hypot(v.x, v.z - 1.5) > 6.7, 'curl inside silk')
    }
  }
})

test('The porter coat has two bound shoulder tabs that stay on the moving sleeves', () => {
  const { coat, step } = fixture()
  const { position, color } = coat.geometry.attributes
  const ray = new Raycaster()
  const arms = coat.children.filter((m) => m.name === 'Sleeve')
  for (const s of [-1, 1]) {
    const edge = []
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i) * s
      if (x > 11 && x < 14 && position.getY(i) > 32 && color.getX(i) > color.getZ(i))
        edge.push(i)
    }
    assert.ok(edge.some((i) => position.getZ(i) > 2))
    assert.ok(edge.some((i) => position.getZ(i) < -1.5))
    for (const t of [0, 5, 14, 19]) {
      for (let i = 0; i < 30; i++) step(t)
      for (const i of edge) {
        const point = new Vector3().fromBufferAttribute(position, i)
        ray.ray.origin.copy(point)
        ray.ray.origin.y += 5
        coat.localToWorld(ray.ray.origin)
        ray.ray.direction.set(0, -1, 0).transformDirection(coat.matrixWorld)
        const [hit] = ray.intersectObjects(arms, false)
        assert.ok(hit)
        const gap = point.y - coat.worldToLocal(hit.point).y
        // Allow the welt to sink into the cloth by its diameter, or rise by the depth of the fold.
        assert.ok(gap > -0.38 && gap < 2.25, 'loose or buried piping')
      }
    }
  }
})
