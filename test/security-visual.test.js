import { atmosphere } from '../src/atmosphere.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Scene, ShaderMaterial, Texture, Mesh, Vector3 } from 'three'
import { peopleIn } from '../src/npcs/index.js'
import { ground } from '../src/navigation.js'
import { locations } from '../src/locations.js'

function setup(visitor = { x: 446, y: 534, h: 0 }) {
  const original = globalThis.document
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
      }),
    }
    const scene = new Scene()
    scene.add(new Mesh(undefined, new ShaderMaterial({ uniforms: { plate: { value: new Texture() } } })))
    const p = peopleIn('security').find((o) => o.name === 'Dag Nordin')
    const actor = p.model(scene, p, locations.security.playerScale)
    const torch = scene.getObjectByName('Inspection torch')
    const headset = scene.getObjectByName('Monitor headset')
    const hands = scene.getObjectsByProperty('name', 'Fingers')

    const tick = (t, reduced = false, beat) => {
      actor(t, 1 / 60, visitor, !!beat, {}, reduced, beat && { beat })
      scene.updateMatrixWorld(true)
    }
    return { scene, torch, hands, headset, tick, lead: scene.getObjectByName('Headset lead') }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}

test('The guard returns the same torch to its mark, without snapping either wrist', () => {
  const { torch, hands, tick } = setup()
  tick(0)
  const mark = torch.position.clone(),
    orientation = torch.quaternion.clone()
  const previous = hands.map((h) => h.quaternion.clone())
  let on = false
  for (let i = 1; i <= 2484; i++) {
    const t = i / 60
    tick(t)
    for (const [j, h] of hands.entries()) {
      assert.ok(h.quaternion.angleTo(previous[j]) < 0.23, 'Hand ' + j + ' at ' + t)
      previous[j].copy(h.quaternion)
    }
    assert.ok(torch.visible && torch.scale.equals(new Vector3(1, 1, 1)))
    const { glow, lift } = torch.userData
    assert.ok(glow >= 0 && glow <= 1)
    if (!lift) {
      assert.ok(torch.position.distanceTo(mark) < 0.001)
      assert.ok(torch.quaternion.angleTo(orientation) < 0.001)
      assert.equal(glow, 0)
    }
    if (glow > 0) {
      assert.ok(lift > 0.48)
      const palm = torch.worldToLocal(hands[1].getWorldPosition(new Vector3()))
      assert.ok(Math.hypot(palm.x, palm.z) < 5.4 && Math.abs(palm.y) < 1.2)
      on = true
    }
  }
  assert.ok(on)
})

test('The painted keys darken under each typing finger and release when Dag reaches for his headset', () => {
  const visitor = { x: 523, y: 627, h: 0 }
  const { tick, scene } = setup(visitor)
  const draw = atmosphere(scene, new Texture(), 'security', locations.security)
  const { strikes } = scene.getObjectByName('Atmosphere • consoleGlow').material.uniforms
  const at = (t) => {
    tick(t)
    draw(t, visitor, { illuminate() {} }, 1, false)
    return strikes.value
  }
  assert.ok(at(0.25)[0].z > 0.9)
  assert.ok(at(0.41)[1].z > 0.9)
  assert.ok(at(6.4).every(key => key.z === 0))
})

test('Dag alternates fingers over the painted key rows and rests between entries', () => {
  const { tick, hands } = setup({ x: 523, y: 627, h: 0 })
  const tip = (hand, digit) => {
    const start = hand.userData.tips[digit]
    const p = new Vector3()
    for (let i = start; i < start + 9; i++)
      p.add(new Vector3().fromBufferAttribute(hand.geometry.attributes.position, i))
    return ground(hand.localToWorld(p.divideScalar(9)))
  }
  for (const [side, t, digit] of [
    [0, 0.25, 3], [0, 0.48, 2], [0, 1.88, 2], [0, 3.66, 3],
    [1, 0.41, 3], [1, 0.78, 2], [1, 2.19, 2], [1, 2.56, 3],
  ]) {
    const hand = hands[side]
    tick(t - 0.12)
    const ready = tip(hand, digit)
    tick(t)
    const key = tip(hand, digit)
    assert.ok(ready.h - key.h > 1.5)
    assert.ok(tip(hand, 5 - digit).h - key.h > 1.1)
    // The rows slope uphill to the right in the security painting.
    assert.ok(key.x > 303 && key.x < 331)
    const row = key.y + 0.38 * key.x
    assert.ok(row > 501 && row < 506)
  }
  tick(6.4)
  const rest = hands[0].position.clone()
  tick(7.3)
  assert.deepEqual(hands[0].position, rest)
  tick(8, true)
  const held = hands.map(h => h.matrixWorld.clone())
  tick(22, true)
  assert.deepEqual(hands.map(h => h.matrixWorld), held)
})

test('Dag cups the receiver while his head turns', () => {
  // A nearby visitor prompts a salute with the same hand. Stay at the door for this check.
  const { hands, headset, tick } = setup({ x: 523, y: 627, h: 0 })
  for (let i = 378; i <= 524; i++) {
    tick(i / 60)
    const palm = headset.worldToLocal(hands[1].getWorldPosition(new Vector3()))
    assert.ok(Math.abs(palm.x - 12.54) < 0.2 && Math.abs(palm.y - 4.46) < 0.2 && Math.abs(palm.z + 1.68) < 0.2)
  }
})

test('Reduced motion during the inspection leaves the torch at rest and dark', () => {
  const { torch, tick } = setup()
  tick(0)
  const mark = torch.position.clone()
  tick(18.8)
  assert.equal(torch.userData.glow, 1)
  for (const time of [18.9, 19.2, 35, 58.8]) {
    tick(time, true)
    assert.deepEqual(torch.position, mark)
    assert.equal(torch.userData.glow, 0)
  }
})

test('Dag aims at the low screen with his free hand and settles back on the keys', () => {
  const { hands, torch, headset, tick } = setup({ x: 436, y: 546, h: 0 })
  const [left, right] = hands
  function checkAim() {
    // Project the last segment of the extended index onto the print.
    const tip = new Vector3()
    const start = left.userData.tips[3]
    for (let i = start; i < start + 9; i++) {
      tip.add(new Vector3().fromBufferAttribute(left.geometry.attributes.position, i))
    }
    const a = ground(left.localToWorld(new Vector3(0, -1.9, 1.79)))
    const b = ground(left.localToWorld(tip.divideScalar(9)))
    assert.ok(b.y < a.y - 3 && b.x < a.x - 2)
    const x = b.x + (329 - b.y) * (b.x - a.x) / (b.y - a.y)
    assert.ok(x > 289 && x < 302, 'Index leads to the porter on screen eleven')
  }

  // Try the receiver, the torch sweep, and an overlapping ambient point.
  for (const start of [5.7, 17, 28.6]) {
    tick(start)
    const wrist = left.quaternion.clone()
    const last = left.position.clone()
    for (let i = 1; i <= 138; i++) {
      tick(start + i / 60, false, i <= 76 ? 'hello' : 'watch')
      assert.ok(wrist.angleTo(left.quaternion) < 0.16)
      assert.ok(last.distanceTo(left.position) < 2)
      wrist.copy(left.quaternion)
      last.copy(left.position)
      if (i === 66) {
        checkAim()
        const palm = right.getWorldPosition(new Vector3())
        if (start === 17) {
          assert.equal(torch.userData.glow, 1)
          assert.ok(torch.worldToLocal(palm).distanceTo(new Vector3(3.56, -0.85, -3.65)) < 0.01)
        }
        if (start === 5.7)
          assert.ok(headset.worldToLocal(palm).distanceTo(new Vector3(12.54, 4.46, -1.68)) < 0.01)
      }
    }
    if (start !== 28.6) assert.ok(left.position.y < 62)
  }
  tick(18, true, 'hello')
  checkAim()
  const held = left.matrixWorld.clone()
  tick(33, true, 'hello')
  assert.deepEqual(left.matrixWorld, held)
  tick(35, true)
  assert.ok(left.position.y < 62)
})

test('The padded spring clears the cap and narrows into paired sliders', () => {
  const { headset, tick } = setup()
  tick(0)
  const pos = headset.geometry.attributes.position
  const vertices = Array.from({ length: pos.count }, (_, i) => new Vector3().fromBufferAttribute(pos, i))
  const crest = vertices.filter(({ x, y }) => Math.abs(x) < 0.1 && y > 16)
  assert.ok(crest.length > 0 && crest.every(({ y }) => y > 16.22 && y < 18.5))
  for (const side of [-1, 1]) {
    assert.ok(crest.some(({ z }) => z * side > 1.85))
    const slider = vertices.filter(({ x, y }) => x * side > 10.6 && Math.abs(y - 12.34) < 0.55)
    assert.ok(slider.some(({ z }) => z > 0.25) && slider.some(({ z }) => z < -0.25))
  }
  tick(6, true)
  const held = headset.matrixWorld.clone()
  tick(18, true)
  assert.deepEqual(headset.matrixWorld, held)
})

test('The headset lead follows the right earcup and stays clipped to the shoulder', () => {
  const { tick, lead, headset } = setup({ x: 523, y: 627, h: 0 })
  const pos = lead.geometry.attributes.position
  const centre = (start) => {
    const sum = new Vector3()
    for (let i = start; i < start + 6; i++) sum.add(new Vector3().fromBufferAttribute(pos, i))
    return sum.divideScalar(6)
  }
  const clip = new Vector3(7.7, 27.2, -9.12)
  const mid = new Vector3()
  let bend = 0, shortest = Infinity, longest = 0
  for (let i = 0; i <= 2484; i += 9) {
    tick(i / 60)
    const socket = headset.localToWorld(new Vector3(10.2, 1.41, -1.85))
    assert.ok(lead.localToWorld(centre(0)).distanceTo(socket) < 0.001)
    assert.ok(centre(pos.count - 6).distanceTo(clip) < 0.001)
    for (let vertex = 0; vertex < pos.count; vertex++) {
      assert.ok(lead.geometry.boundingSphere.containsPoint(new Vector3().fromBufferAttribute(pos, vertex)))
    }
    const rings = pos.count / 6
    const path = Array.from({ length: rings }, (_, j) => centre(j * 6))
    let length = 0
    for (let j = 1; j < rings; j++) {
      length += path[j].distanceTo(path[j - 1])
      // Measure the wire radius independently of the spring pitch.
      const rim = new Vector3().fromBufferAttribute(pos, j * 6)
      if (j >= 8 && j < rings - 8) assert.ok(Math.abs(path[j].distanceTo(rim) - 0.385) < 0.001)
      if (j >= 10) assert.ok(path[j].distanceTo(path[j - 10]) > 0.77)
    }
    shortest = Math.min(shortest, length)
    longest = Math.max(longest, length)
    const p = path[Math.floor(rings / 2)]
    if (!i) mid.copy(p)
    bend = Math.max(bend, mid.distanceTo(p))
  }
  assert.ok(bend > 1)
  assert.ok(longest < shortest * 1.02, 'the turns should open without stretching the wire')
  tick(6, true)
  const quiet = pos.array.slice()
  tick(18, true)
  assert.deepEqual(pos.array, quiet)
})

test('The wrist loop stays pinned to the cap, clears the desk and settles flat when motion stops', () => {
  const { torch, tick } = setup()
  const loop = torch.getObjectByName('Torch wrist loop')
  const pos = loop.geometry.attributes.position
  const v = new Vector3()
  tick(0)
  const stud = loop.position.clone()
  const rest = loop.matrixWorld.clone()
  const previous = loop.quaternion.clone()
  const clearance = () => {
    const local = torch.matrix.clone().multiply(loop.matrix)
    let low = Infinity
    for (let i = 0; i < pos.count; i++) {
      low = Math.min(low, v.fromBufferAttribute(pos, i).applyMatrix4(local).y)
    }
    return low
  }
  // The bottom of the brass bezel marks the desktop in seated space.
  const desk = torch.position.y - 3.21
  assert.ok(Math.abs(clearance() - desk) < 0.1)
  let hanging = false
  for (let i = 15 * 60; i <= 23 * 60; i++) {
    tick(i / 60)
    assert.ok(loop.position.equals(stud))
    assert.ok(previous.angleTo(loop.quaternion) < 0.1)
    previous.copy(loop.quaternion)
    const low = clearance()
    assert.ok(low >= desk - 0.01)
    if (torch.userData.lift === 1) {
      assert.ok(low > desk + 2 && low < torch.position.y - 8)
      hanging = true
    }
  }
  assert.ok(hanging)
  assert.deepEqual(loop.matrixWorld, rest)
  tick(18)
  tick(18.1, true)
  assert.deepEqual(loop.matrixWorld, rest)
})

test('Dag\'s nape follows his head turn and stays inside the headset cups', () => {
  const { tick, headset } = setup()
  tick(.12)
  const head = headset.parent
  const { position, finishKind } = head.geometry.attributes
  const nape = new Vector3()
  let low = 0
  for (let i = 0; i < position.count; i++) {
    if (finishKind.getY(i) >= 0 || position.getZ(i) > -5) continue
    assert.ok(Math.abs(position.getX(i)) < 8.2)
    if (position.getZ(i) < nape.z) nape.fromBufferAttribute(position, i)
    low = Math.min(low, position.getY(i))
  }
  assert.ok(nape.z < -8.8 && nape.z > -9.5)
  assert.ok(low < -.6 && low > -1.8)
  const atDesk = head.localToWorld(nape.clone())
  tick(6)
  assert.ok(head.localToWorld(nape.clone()).distanceTo(atDesk) > 2)
  tick(9, true)
  const held = head.localToWorld(nape.clone())
  tick(17, true)
  assert.ok(head.localToWorld(nape.clone()).distanceTo(held) < .001)
})

test('The monitor casts both wrist shadows onto the keys and lets go of the raised hand', () => {
  const visitor = { x: 523, y: 627, h: 0 }
  const { tick, scene, hands } = setup(visitor)
  const draw = atmosphere(scene, new Texture(), 'security', locations.security)
  const surface = scene.getObjectByName('Atmosphere • consoleGlow')
  const { palms } = surface.material.uniforms
  assert.equal(surface.material.stencilFuncMask, 1)
  const at = (t, reduced = false) => {
    tick(t, reduced)
    draw(t, visitor, { illuminate() {} }, 1, reduced)
    return palms.value.map(p => p.clone())
  }
  for (const t of [0.25, 0.41, 1.51, 3.29]) {
    const points = at(t)
    for (const [i, point] of points.entries()) {
      const hand = ground(hands[i].localToWorld(new Vector3(0, -2, 0)))
      assert.ok(point.x < hand.x && hand.x - point.x < 4.5)
      assert.ok(point.y > hand.y && point.y - hand.y < 9)
      assert.ok(point.z > 0.55 && point.z <= 1)
    }
  }
  // The right wrist lifts over the next row as his left index lands.
  assert.ok(at(1.51)[1].z < at(0.41)[1].z - 0.3)
  const listening = at(6.4)
  assert.equal(listening[1].z, 0)
  assert.equal(listening[0].z, 1)
  assert.equal(at(30)[0].z, 0)
  const still = at(31, true)
  assert.deepEqual(at(35, true), still)
})
