import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Raycaster, Scene, Vector3 } from 'three'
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

test('The fluted knob stays within the stamp profile and the inked die remains the contact face', () => {
  const { stamp, step } = counter()
  step(7.85)
  const pos = stamp.geometry.attributes.position
  const grip = []
  let bottom = Infinity
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    const r = Math.hypot(pos.getX(i), pos.getZ(i))
    if (y > 1.5) assert.ok(r < 3.1 && y <= 6.71)
    if (y > 3.9 && y < 4.1) grip.push(r)
    bottom = Math.min(bottom, y)
  }
  assert.ok(Math.max(...grip) - Math.min(...grip) > 0.18)
  assert.ok(Math.abs(bottom + 6.3) < 0.001)
})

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

test('Karin nudges her glasses at the hinge and releases them without a wrist flip', () => {
  const { head, stamp, step } = counter()
  const palm = stamp.parent.getObjectsByProperty('name', 'Fingers')[1]
  const tip = new Vector3()
  const previous = palm.quaternion.clone()
  const { position, normal } = head.geometry.attributes
  step(12.9)
  const rest = position.array.slice()
  const normals = normal.array.slice()
  const bridge = hits(head, 0, 6.28)[0].face.a
  previous.copy(palm.quaternion)
  for (let i = 1; i <= 150; i++) {
    const t = 12.9 + i / 60
    step(t)
    assert.ok(palm.quaternion.angleTo(previous) < 0.32, `wrist at ${t}`)
    previous.copy(palm.quaternion)
    if (t < 13.78 || t > 14.48) continue
    const rise = position.getY(bridge) - rest[3 * bridge + 1]
    if (t < 14) assert.equal(rise, 0)
    if (t > 14.31 && t < 14.44) assert.ok(rise > 1 && rise < 1.25)
    tip.fromBufferAttribute(palm.geometry.attributes.position, palm.userData.tips[3])
    head.worldToLocal(palm.localToWorld(tip))
    assert.ok(Math.abs(tip.y - 6.38 - rise) < 0.13)
    assert.ok(Math.abs(tip.x - 5.73) < 0.25 && tip.z > 8.15 && tip.z < 8.72)
  }
  assert.deepEqual(position.array, rest)
  assert.deepEqual(normal.array, normals)
  step(14.36)
  assert.ok(position.getY(bridge) > rest[3 * bridge + 1] + 1)
  step(14.36, {}, true)
  assert.deepEqual(position.array, rest)
  assert.deepEqual(normal.array, normals)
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

test('The laces cross over the instep and the sole keeps its original depth', () => {
  const { stamp, step } = counter()
  const shoes = stamp.parent.getObjectsByProperty('name', 'Shoe')
  assert.equal(shoes.length, 2)
  for (const t of [5.12, 7.44, 8.58, 13.9]) {
    step(t)
    for (const shoe of shoes) {
      const box = new Box3().setFromBufferAttribute(shoe.geometry.attributes.position)
      assert.ok(Math.abs(box.min.y + 5.6) < 0.01)
      for (const [y, z] of [[0.8, 9.03], [2.2, 6.85], [4.3, 5.46]]) {
        const depths = hits(shoe, 0, y).map(hit => shoe.worldToLocal(hit.point).z)
        assert.ok(depths.some(depth => Math.abs(depth - z) < 0.1))
        if (y === 0.8) assert.ok(depths[0] > z + 0.8 && depths[0] < z + 1.45)
      }
    }
  }
})

test('The felt covers the crown while the two loose curls trail the turn', () => {
  const { head, step } = counter()
  const { headband: [first, end], tendrils } = head.userData
  const { position } = head.geometry.attributes
  for (const t of [5.1, 8.54, 13.99, 15.3]) {
    step(t)
    // Look in from the braid side, where the old straight locks
    // poked through the slope of the beret as she adjusted her glasses.
    for (const y of [11.5, 12.8, 14]) {
      for (const z of [-4, -2, 0, 2]) {
        const eye = head.localToWorld(new Vector3(22, y, z))
        const ray = new Vector3(-1, 0, 0).transformDirection(head.matrixWorld)
        const [hit] = new Raycaster(eye, ray).intersectObject(head, false)
        assert.ok(hit && hit.face.a >= first && hit.face.a < end)
      }
    }
  }
  const sway = head.geometry.morphAttributes.position[head.morphTargetDictionary.sway]
  for (let i = first; i < end; i++) assert.equal(sway.getX(i), 0)
  assert.equal(tendrils.length, 2)
  for (const [start, stop] of tendrils) {
    let tip = 0
    for (let i = start; i < stop; i++) {
      if (position.getY(i) < 4.5) tip = Math.max(tip, sway.getX(i))
      if (position.getY(i) > 9) assert.ok(sway.getX(i) < 0.1)
    }
    assert.ok(tip > 0.45)
  }
})

test('The parcel clears the book and stamp and flattens against the blotter', () => {
  const { stamp, parcel, drawer, pad, step } = counter()
  const desk = drawer.parent
  const book = desk.getObjectByName('Sorting book')
  const v = new Vector3()
  function bounds(mesh) {
    const box = new Box3()
    const { position } = mesh.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      mesh.getVertexPosition(i, v)
      box.expandByPoint(desk.worldToLocal(mesh.localToWorld(v)))
    }
    return box
  }
  const returned = { parcel: 'returned' }
  step(6.86)
  step(7.19, returned)
  const ledger = bounds(book)
  const ink = bounds(pad)
  let onDesk = 0
  for (let i = 0; i <= 68; i++) {
    step(9.24 + i / 40, returned)
    assert.ok(parcel.visible && stamp.visible)
    const wrapping = bounds(parcel)
    const die = bounds(stamp)
    assert.ok(!die.intersectsBox(ink))
    for (const item of [ledger, ink, die]) assert.ok(!wrapping.intersectsBox(item))
    assert.ok(wrapping.min.y >= 54.10)
    if (wrapping.min.y < 54.12) onDesk++
  }
  assert.ok(onDesk > 24)
})

test('The drawer slides into an open bay above the two file drawers', () => {
  const { drawer, step } = counter()
  const frame = drawer.parent.getObjectByName('Counter frame')
  step(6.86)
  step(7.19, { parcel: 'returned' })
  step(19.8, { parcel: 'returned' })
  assert.ok(drawer.position.x > 12)
  for (const z of [7, 14, 21]) {
    const eye = frame.localToWorld(new Vector3(0, 46, z))
    const ray = new Vector3(-1, 0, 0).transformDirection(frame.matrixWorld)
    const [back] = new Raycaster(eye, ray).intersectObject(frame, false)
    assert.ok(frame.worldToLocal(back.point).x < -35)
  }
})

test('The back letter flexes on impact while the two envelopes stay together under the flap', () => {
  const { head, step } = counter()
  const coat = head.parent
  const gap = (y) => {
    const [front, back] = hits(coat, 8, y)
    return coat.worldToLocal(front.point).z - coat.worldToLocal(back.point).z
  }
  function tip(time, still = false) {
    step(time, {}, still)
    const layers = gap(21.9)
    assert.ok(layers > 0.3 && layers < 0.6)
    return gap(24.54)
  }
  const raised = tip(8.3)
  const struck = tip(8.55)
  assert.ok(struck > raised + 0.5 && struck < raised + 1.1)
  assert.ok(tip(8.55) <= struck + 0.01)
  assert.ok(tip(9) < struck - 0.5)
  assert.ok(Math.abs(tip(10, true) - tip(21, true)) < 1e-5)
})

test('The loose felt hangs to one side while the brass horn clears the front of the beret', () => {
  const { head, step } = counter()
  const [first, end] = head.userData.headband
  const cloth = new Box3()
  const v = new Vector3()
  for (let i = first; i < end; i++) cloth.expandByPoint(v.fromBufferAttribute(head.geometry.attributes.position, i))
  assert.ok(cloth.min.x < -13.4 && cloth.min.x > -14.6)
  assert.ok(cloth.max.x > 8 && cloth.max.x < 9)
  for (const t of [5.1, 8.54, 13.99]) {
    step(t)
    for (const [x, y] of [[1, 13.49], [2.61, 14.52], [4.49, 14.2]]) {
      const [horn] = hits(head, x, y)
      assert.ok(horn.face.a >= end)
    }
  }
})

test('Karin keeps the polished caps and brass studs above the sole through the cancellation stroke', () => {
  const { stamp, step } = counter()
  const boots = stamp.parent.getObjectsByProperty('name', 'Shoe')
  assert.equal(boots.length, 2)
  const v = new Vector3()
  for (const foot of boots) {
    const { position, color } = foot.geometry.attributes
    let cap = 0, stud = 0
    for (let i = 0; i < position.count; i++) {
      const { x, y, z } = v.fromBufferAttribute(position, i)
      if (z > 12.7 && y > -3.5 && color.getX(i) > 0.065) cap++
      if (y > 5 && Math.abs(x) > 4.7 && z > 0 && color.getX(i) > 0.5) stud++
    }
    assert.ok(cap > 8 && stud > 8, [cap, stud].join(', '))
  }
  for (const t of [7.38, 7.94, 8.5, 9.1]) {
    step(t)
    for (const foot of boots) {
      const box = new Box3().setFromObject(foot, true)
      assert.ok(Math.abs(box.min.y) < 0.001)
    }
  }
})
