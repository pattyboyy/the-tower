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
      frame(t, reduced = false, speaking = false) {
        update(t, 1 / 60, visitor, speaking, {}, reduced)
        scene.updateMatrixWorld(true)
      },
    }
  } finally {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
}

test('Both faces of the loose chart register with the bound map at the end of the turn', () => {
  const { scene, frame } = shift('library', { x: 569, y: 851, h: 0 })
  const page = scene.getObjectByName('Unbound plate')
  const bound = page.parent.geometry.attributes.position
  const loose = page.geometry.attributes.position
  const key = (x, y, ink) => [x, y, ink].map((n) => Math.round(n * 1000)).join(',')
  const print = new Set()
  for (let i = 0; i < bound.count; i++) {
    const ink = -1.5 - bound.getZ(i)
    if (ink >= 0) print.add(key(bound.getX(i), bound.getY(i), ink))
  }
  // The front faces right while the verso folds onto the left stack.
  for (let i = 0; i < loose.count; i++) {
    const z = loose.getZ(i)
    const x = -Math.sign(z) * loose.getX(i)
    const y = loose.getY(i)
    assert.ok(print.has(key(x, y, Math.abs(z) - 0.015)))
  }
  for (const side of [-1, 1]) {
    assert.ok(print.has(key(side * 7.4, -6.89, 0.035)), 'scale')
    assert.ok(print.has(key(side < 0 ? -8.93 : 3.14, 6.74, 0.089)), 'compass')
  }
  const flat = loose.array.slice()
  frame(6.91)
  assert.ok(page.visible)
  for (let i = 0; i < loose.count; i++) {
    assert.equal(loose.getY(i), flat[3 * i + 1])
    assert.ok(loose.getX(i) >= 0 && loose.getX(i) <= flat[3 * i])
    assert.ok(Number.isFinite(loose.getZ(i)))
  }
})

test('The plate bends between finger and thumb and settles without a jump', () => {
  const { scene, frame } = shift('library', { x: 569, y: 851, h: 0 })
  const page = scene.getObjectByName('Unbound plate')
  const book = page.parent
  const hands = scene.getObjectsByProperty('name', 'Fingers')
  const moving = hands[1]
  const sleeves = scene.getObjectsByProperty('name', 'Forearm')
  const point = new Vector3(),
    corner = new Vector3(),
    last = new Vector3()
  const positions = page.geometry.attributes.position
  const wrist = moving.position.clone()
  const elbow = sleeves[1].position.clone()
  let turned = 0,
    visible = false
  for (let i = 0; i <= 1926; i++) {
    const t = i / 60
    frame(t)
    corner.set(11.9, 7.8, 0).applyMatrix4(page.matrixWorld)
    if (i) {
      assert.ok(last.distanceTo(corner) < 1.6, 'sheet at ' + t)
      assert.ok(wrist.distanceTo(moving.position) < 2.5, 'wrist at ' + t)
      assert.ok(elbow.distanceTo(sleeves[1].position) < 2.5, 'elbow at ' + t)
    }
    last.copy(corner)
    wrist.copy(moving.position)
    elbow.copy(sleeves[1].position)
    if (!visible && page.visible) turned++
    visible = page.visible
    const inverse = book.matrixWorld.clone().invert()
    for (const part of [...hands, ...sleeves]) {
      const m = inverse.clone().multiply(part.matrixWorld)
      const v = part.geometry.attributes.position
      for (let j = 0; j < v.count; j++) {
        point.fromBufferAttribute(v, j).applyMatrix4(m)
        if (Math.abs(point.x) < 12.5 && Math.abs(point.y) < 8.5 && point.z > -1.63 && point.z < 1.06)
          assert.fail(part.name + ' crosses the atlas at ' + t)
      }
    }
    if (!visible) continue
    const u = t % 10.7
    if (u < 6.59 || u > 6.98) continue
    // Interpolate the top and bottom rows of the visible sheet in
    // page coordinates. Include the outer margin but exclude the air
    // beyond the edge where the two fingers meet.
    const m = page.matrixWorld.clone().invert().multiply(moving.matrixWorld)
    const v = moving.geometry.attributes.position
    const thumb = moving.userData.digits[4]
    let front = -Infinity,
      back = Infinity
    const width = positions.getX(12)
    assert.ok(positions.getZ(6) > 0.3)
    for (let j = 0; j < v.count; j++) {
      const { x, y, z } = point.fromBufferAttribute(v, j).applyMatrix4(m)
      if (x < 0 || x >= width || Math.abs(y) >= 7.8) continue
      const col = (12 * x) / width
      const k = Math.floor(col)
      const row = (n) => positions.getZ(n + k) * (k + 1 - col) + positions.getZ(n + k + 1) * (col - k)
      const center = (row(0) * (7.8 + y) + row(13) * (7.8 - y)) / 15.6 - 0.015
      if (j >= thumb) front = Math.max(front, z - center)
      else back = Math.min(back, z - center)
    }
    assert.ok(front < -0.015 && front > -0.55, 'thumb at ' + t)
    assert.ok(back > 0.015 && back < 0.17, 'index at ' + t)
  }
  assert.equal(turned, 3)
})

test('With motion reduced the pad stays over the route even after a page turn', () => {
  const { scene, frame } = shift('library', { x: 569, y: 851, h: 0 })
  const page = scene.getObjectByName('Unbound plate')
  const hand = scene.getObjectsByProperty('name', 'Fingers')[1]
  frame(6.91)
  assert.ok(page.visible)
  function tip(t) {
    frame(t, true)
    assert.equal(page.visible, false)
    const matrix = page.parent.matrixWorld.clone().invert().multiply(hand.matrixWorld)
    const v = hand.geometry.attributes.position
    const center = new Vector3()
    for (let j = 0; j < 9; j++)
      center.addScaledVector(
        new Vector3().fromBufferAttribute(v, hand.userData.tips[3] + j).applyMatrix4(matrix),
        1 / 9,
      )
    assert.ok(
      center.x > 0 && center.x < 9 && Math.abs(center.y + 0.67) < 0.2 && Math.abs(center.z + 2.18) < 0.2,
    )
    return center
  }
  assert.ok(tip(8).distanceTo(tip(38)) < 1e-6)
})

test('Mira turns over her shoulder to the visitor and returns to the page without losing her grip', () => {
  const { scene, frame } = shift('library', { x: 569, y: 851, h: 0 })
  const torso = scene.getObjectByName('Torso')
  const head = torso.children.find((part) => part.name.includes('Mira'))
  const book = scene.getObjectByName('The municipal atlas')
  const hand = scene.getObjectsByProperty('name', 'Fingers')[0]
  const last = new Vector3()
  const gaze = new Vector3()
  const pad = new Vector3()
  const grip = new Vector3()
  let greeted = false,
    reading = false
  for (let i = 0; i <= 650; i++) {
    frame(7.95 + i / 60, false, true)
    head.getWorldDirection(gaze)
    if (i) assert.ok(last.angleTo(gaze) < 0.13, 'head turn at frame ' + i)
    last.copy(gaze)
    book.worldToLocal(hand.getWorldPosition(pad))
    if (i === 0) grip.copy(pad)
    assert.ok(pad.distanceTo(grip) < 0.08, 'book support at ' + i)
    if (i > 535 && i < 610 && gaze.y < -0.4) reading = true
    if (i > 48 && i < 115 && gaze.x < -0.73 && gaze.y > 0.19) greeted = true
  }
  assert.ok(greeted && reading)
  frame(14, true, true)
  const fixed = head.matrixWorld.clone()
  frame(18, true, true)
  assert.deepEqual(head.matrixWorld.elements, fixed.elements)
})

test('Mira can look over her wire rims without bending them as she speaks', () => {
  const { scene, frame } = shift('library', { x: 569, y: 851, h: 0 })
  frame(8.3, false, true)
  const head = scene.getObjectByName('Torso').getObjectByName('Mira Wallin')
  const eyes = head.getObjectByName('Eyelids')
  const [first, end] = head.userData.glasses
  const p = head.geometry.attributes.position
  const shapes = head.geometry.morphAttributes.position
  const v = new Vector3()
  const top = [0, 0]
  for (let i = first; i < end; i++) {
    for (const shape of shapes) assert.equal(v.fromBufferAttribute(shape, i).lengthSq(), 0)
    const x = p.getX(i)
    if (Math.abs(Math.abs(x) - eyes.userData.center) < 0.7) {
      const side = x < 0 ? 0 : 1
      top[side] = Math.max(top[side], p.getY(i))
    }
  }
  for (const y of top) assert.ok(y > eyes.position.y - 1 && y < eyes.position.y + 0.1)
})

test('The temple curls follow her turn, stay pinned at the band and settle in reduced motion', () => {
  const { scene, frame } = shift('library', { x: 569, y: 851, h: 0 })
  const head = scene.getObjectByName('Torso').getObjectByName('Mira Wallin')
  const p = head.geometry.attributes.position
  const [sway, trail] = ['sway', 'trail'].map((name) => head.morphTargetDictionary[name])
  const shapes = head.geometry.morphAttributes.position
  assert.equal(head.userData.tendrils.length, 2)
  for (const [first, end] of head.userData.tendrils) {
    let loose = 0
    for (let i = first; i < end; i++) {
      const travel = Math.hypot(shapes[sway].getX(i), shapes[trail].getZ(i))
      if (p.getY(i) > 11) assert.equal(travel, 0)
      loose = Math.max(loose, travel)
    }
    assert.ok(loose > 0.4 && loose < 1)
  }
  for (let i = 0; i < 60; i++) frame(7.95 + i / 60, false, true)
  const w = head.morphTargetInfluences
  assert.ok(Math.hypot(w[sway], w[trail]) > 0.1)
  frame(9, true, true)
  assert.equal(w[sway], 0)
  assert.equal(w[trail], 0)
})

test('Mira’s loose curls stay behind the hoops and above the rolled collar through her reply', () => {
  const { scene, frame } = shift('library', { x: 569, y: 851, h: 0 })
  const head = scene.getObjectByName('Torso').getObjectByName('Mira Wallin')
  const p = head.geometry.attributes.position
  const ends = head.userData.tendrils.map(([start, end]) =>
    Array.from({ length: end - start }, (_, i) => start + i).filter(i => p.getY(i) < 4))
  const v = new Vector3()
  for (const tip of ends) assert.ok(tip.some(i => p.getY(i) < 0))
  for (let i = 0; i <= 150; i++) {
    frame(7.72 + i / 60, false, i >= 16 && i < 114)
    for (const tip of ends) {
      for (const j of tip) {
        head.getVertexPosition(j, v)
        assert.ok(v.z < -0.8)
        // Test the rolled top in sweater space, including the motion of the loose ends.
        v.multiply(head.scale).applyQuaternion(head.quaternion).add(head.position)
        assert.ok(v.y > 36.5 || Math.hypot(v.x - 0.46, v.z - 0.9) > 8)
      }
    }
  }
})

test('Mira’s ribbon clears the high curl opposite the knot and holds its shape as she looks up', () => {
  const { scene, frame } = shift('library', { x: 569, y: 851, h: 0 })
  const head = scene.getObjectByName('Torso').getObjectByName('Mira Wallin')
  const [start, end] = head.userData.ribbon
  const p = head.geometry.attributes.position
  const zero = new Vector3()
  let sweep = 0
  for (let i = start; i < end; i++) {
    for (const shape of head.geometry.morphAttributes.position)
      assert.equal(zero.fromBufferAttribute(shape, i).lengthSq(), 0)
    const x = p.getX(i)
    const y = p.getY(i) - 8.46
    if (x > 6.5 && y > 5 && y < 8.3) {
      const radius = Math.hypot(x, y)
      assert.ok(radius > 10.15 && radius < 11.2)
      sweep++
    }
  }
  assert.ok(sweep > 0)
  for (const t of [6.8, 8.1, 8.8, 10]) {
    frame(t, false, true)
    assert.ok(head.matrixWorld.elements.every(Number.isFinite))
  }
})

test('Mira’s four turquoise repeats stay above each elbow and the knit stays inside the cuffs', () => {
  const { scene, frame } = shift('library', { x: 569, y: 851, h: 0 })
  const arms = scene.getObjectsByProperty('name', 'Shoulder')
  const cuffs = scene.getObjectsByProperty('name', 'Forearm')
  const v = new Vector3()
  assert.equal(arms.length, 2)
  for (const t of [2, 6.4, 6.9, 7.7, 9.2, 10.1]) {
    frame(t)
    for (const [i, arm] of arms.entries()) {
      const { position, color } = arm.geometry.attributes
      const repeats = new Set()
      for (let j = 0; j < position.count; j++) {
        if (color.getY(j) < 2 * color.getX(j)) continue
        // Measure from the shoulder seam in the arm's local frame.
        const drop = -position.getY(j)
        assert.ok(drop > 4 && drop < 6)
        repeats.add(j % 28)
      }
      assert.equal(repeats.size, 4)
      for (let j = 0; j < 28; j++) {
        cuffs[i].worldToLocal(arm.localToWorld(v.fromBufferAttribute(position, j)))
        assert.ok(v.y < -15.1 && v.y > -17.45)
        assert.ok(Math.hypot(v.x, v.z) < 3.75)
      }
    }
  }
})

test('Mira’s fingertips catch more light than the wrists tucked into her cuffs', () => {
  const { scene, frame } = shift('library', { x: 569, y: 851, h: 0 })
  frame(2.7)
  const hands = scene.getObjectsByProperty('name', 'Fingers')
  assert.equal(hands.length, 2)
  for (const hand of hands) {
    const { position, color } = hand.geometry.attributes
    const { digits, tips } = hand.userData
    let cuff = 0, count = 0
    for (let i = 0; i < digits[0]; i++) {
      if (position.getY(i) < 2.5) continue
      cuff += color.getX(i)
      count++
    }
    assert.ok(count > 0)
    for (const start of tips) {
      for (let i = start; i < start + 9; i++) {
        assert.ok(color.getX(i) > cuff / count)
        assert.ok(color.getX(i) > color.getY(i) && color.getY(i) > color.getZ(i))
      }
    }
  }
})

test('The atlas receives the shadow of the tracing fingertip and the rising sheet', () => {
  const { scene, frame } = shift('library', { x: 569, y: 851, h: 0 })
  const page = scene.getObjectByName('Unbound plate')
  const book = page.parent
  const shadow = book.getObjectByName('Atlas shadows')
  const hand = scene.getObjectsByProperty('name', 'Fingers')[1]
  const { tip, edge } = shadow.material.uniforms
  const p = new Vector3(), q = new Vector3()
  assert.equal(shadow.material.depthWrite, false)
  assert.ok(shadow.position.z < -1.62 && shadow.position.z > page.position.z)
  frame(0)
  assert.equal(shadow.visible, false)
  for (const t of [2.5, 3.25, 3.8, 6.58, 6.91, 7.28]) {
    frame(t)
    assert.ok(shadow.visible)
    const start = hand.userData.tips[3]
    p.set(0, 0, 0)
    for (let i = 0; i < 9; i++) {
      q.fromBufferAttribute(hand.geometry.attributes.position, start + i)
      p.addScaledVector(q, 1 / 9)
    }
    book.worldToLocal(hand.localToWorld(p))
    assert.ok(tip.value.distanceTo(p) < 0.001)
    if (page.visible) {
      p.fromBufferAttribute(page.geometry.attributes.position, 12)
      book.worldToLocal(page.localToWorld(p))
      assert.ok(edge.value.distanceTo(p) < 0.001)
    } else assert.ok(edge.value.equals(page.position))
  }
  frame(10, true)
  const still = tip.value.clone()
  frame(24, true)
  assert.ok(still.distanceTo(tip.value) < 0.001)
  assert.ok(edge.value.equals(page.position))
})
