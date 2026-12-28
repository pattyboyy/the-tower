import test from 'node:test'
import { Scene, Vector3 } from 'three'
import assert from 'node:assert/strict'
import { residentsIn } from '../src/npcs/residents.js'
import { locations } from '../src/locations.js'
function desk() {
  const person = residentsIn('lobby').find((p) => p.profile === 'Marcel')
  const scene = new Scene()
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  let update
  try {
    update = person.model(scene, person, locations.lobby.playerScale)
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
  const root = scene.getObjectByName(person.name)
  const part = (name) => root.getObjectByName(name)
  const wrists = root.children.filter((p) => p.name === 'Fingers')
  const arms = root.children.filter((p) => p.name === 'Shoulder')
  const note = part('Telephone slip')
  const pen = part('Fountain pen')
  const tick = (t, beat, reduced = false) => {
    update(t, 1 / 60, { x: 505, y: 632, h: 0 }, !!beat, {}, reduced, { beat })
    scene.updateMatrixWorld(true)
  }
  const at = (mesh, pt) => note.worldToLocal(mesh.localToWorld(pt))
  const tip = (hand) => {
    const first = hand.userData.tips[3],
      p = hand.geometry.attributes.position
    const sum = new Vector3()
    for (let i = 0; i < 9; i++) sum.add(new Vector3().fromBufferAttribute(p, first + i))
    return at(hand, sum.multiplyScalar(1 / 9))
  }

  return { part, wrists, arms, note, pen, tick, at, tip }
}
test('Magnus writes both lines, lifts the corner and taps the square even when interrupted', () => {
  const { part, wrists, arms, note, pen, tick, at, tip } = desk()
  let t = 3,
    maxReach = 0,
    maxStep = 0,
    writingError = 0
  let count = 0
  function run(beat, frames, check = false) {
    let drawn = 0
    for (let i = 0; i < frames; i++) {
      const last = wrists[0].position.clone()
      tick(t, beat)
      t += 1 / 60
      const n = note.geometry.drawRange.count
      const u = i / 60
      if (beat === 'wait') {
        assert.ok(n >= drawn)
        if ((u > 0.85 && u < 2.06) || (u > 2.35 && u < 2.81) || (u > 3.25 && u < 4.57)) {
          const p = at(pen, new Vector3(0, -5, 1))
          const last = note.geometry.index.getX(n - 1)
          const ink = new Vector3().fromBufferAttribute(note.geometry.attributes.position, last)
          writingError = Math.max(writingError, p.distanceTo(ink))
          count++
        }
        drawn = n
      }
      for (let j = 0; j < 2; j++) {
        maxReach = Math.max(maxReach, arms[j].position.distanceTo(wrists[j].position))
        assert.ok(wrists[j].position.toArray().every(Number.isFinite))
      }
      if (check) maxStep = Math.max(maxStep, last.distanceTo(wrists[0].position))
      if (beat === 'square' && i === (frames === 159 ? 121 : 43) && check) {
        const left = tip(wrists[1]),
          right = tip(wrists[0])

        assert.ok(left.length() < 0.9)
        assert.ok(right.distanceTo(new Vector3(-7.47, -0.24, -4.24)) < 0.1)
      }
    }
  }
  run(null, 4)
  run('hello', 48, true)
  run('desk', 30, true)
  run('wait', 320, true)
  run('slip', 140, true)
  run('square', 125, true)
  run('recording', 164, true)
  assert.ok(part('Yellow pencil').position.distanceTo(new Vector3(-7, 43.94, 24)) < 0.01)
  run('desk', 145, true)
  assert.ok(part('Yellow pencil').position.y > 82)
  run(null, 80, true)

  assert.ok(maxReach <= 40.5 && count >= 175 && writingError < 0.78 && maxStep < 2.7)
  maxStep = 0
  run('hello', 8, true)
  run('desk', 8, true)
  run('wait', 12, true)
  run('slip', 10, true)
  run('square', 159, true)

  assert.ok(maxReach < 40.5 && maxStep < 3.5)
})
test('Magnus holds the reduced poses and puts the pencil down without moving the pen', () => {
  const { part, wrists, note, pen, tick } = desk()
  const t = 2
  for (const beat of ['hello', 'wait', 'slip', 'square', 'recording', null]) {
    tick(t, beat, true)
    const state = () => [
      ...note.matrixWorld.elements,
      note.geometry.drawRange.count,
      note.visible,
      ...pen.matrixWorld.elements,
      ...part('Yellow pencil').matrixWorld.elements,
      ...wrists.flatMap((w) => w.matrixWorld.elements),
    ]
    const pose = state()
    tick(t + 19, beat, true)
    assert.deepEqual(state(), pose)
  }
})
test('The square can be revisited directly and a second choice can cut a tap short', () => {
  const { part, wrists, note, tick } = desk()
  const phone = part('Bakelite handset')
  const head = part('Torso').children.find((c) => c.name === 'Magnus Falk')
  let t = 3
  const frame = (cue) => {
    tick(t, cue)
    t += 1 / 60
    const ear = head.localToWorld(new Vector3(10.28, 5, 1))
    assert.ok(ear.distanceTo(phone.localToWorld(new Vector3(0, 9, 1.57))) < 0.002)
  }
  frame('desk')
  for (let i = 0; i < 132; i++) frame('square')
  assert.ok(note.visible && note.position.y > 60)
  const last = wrists.map((w) => w.position.clone())
  frame('recording')
  wrists.forEach((w, i) => assert.ok(w.position.distanceTo(last[i]) < 0.15))
  for (let i = 0; i < 24; i++) frame('recording')
  for (let i = 0; i < 92; i++) frame(null)
  assert.equal(note.visible, false)
})

test('The six seams follow the tilted crown when Magnus bows to the pad', () => {
  const { part, tick } = desk()
  const head = part('Torso').getObjectByName('Magnus Falk')
  const p = head.geometry.attributes.position
  const crown = []
  // Measure in head space. Upright seams would poke through the low back of the cap.
  let front = -Infinity,
    back = -Infinity
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    if (y < 14) continue
    if (z > 7) front = Math.max(front, y)
    if (z < -7) back = Math.max(back, y)
    if (Math.hypot(x, z) > 6) {
      assert.ok(y - 0.221 * z + 0.054 * x < 18.1)
      crown.push(i)
    }
  }
  assert.ok(Number.isFinite(back) && front - back > 3)
  const shape = () => crown.flatMap((i) => [p.getX(i), p.getY(i), p.getZ(i)])
  const rest = shape()
  tick(1, 'wait')
  tick(2.6, 'wait')
  assert.deepEqual(shape(), rest)
  tick(7, 'slip', true)
  assert.deepEqual(shape(), rest)
})

test('Six panels dip at the seams around the raised button of the lobby cap', () => {
  const { part } = desk()
  const p = part('Torso').getObjectByName('Magnus Falk').geometry.attributes.position
  const rises = []
  let centre = -Infinity
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i)
    const height = p.getY(i) - 1.05 - 0.221 * z + 0.054 * x
    if (height < 16) continue
    if (Math.hypot(x, z) < 1) centre = Math.max(centre, height)
    if (Math.abs(Math.hypot(x / 5.36, z / 5.72) - 1) < 0.001) {
      rises.push({ angle: Math.atan2(x / 5.36, z / 5.72), height })
    }
  }
  rises.sort((a, b) => a.angle - b.angle)
  const folds = rises.filter(({ height }, i) => height < 16.7 && rises.at(i - 1).height >= 16.7)
  assert.equal(folds.length, 6)
  for (let i = 1; i < folds.length; i++) {
    assert.ok(Math.abs(folds[i].angle - folds[i - 1].angle - Math.PI / 3) < 0.01)
  }
  assert.ok(centre > Math.max(...rises.map((p) => p.height)) + 0.4)
})

test('Both gold bands run all the way around each sleeve on the bending cloth', () => {
  const { arms } = desk()
  assert.equal(arms.length, 2)
  for (const sleeve of arms) {
    const { position, color } = sleeve.geometry.attributes
    // Group the unposed rings by distance along the sleeve. Shading varies
    // around each fold, but the ratio of green to red separates gold from wine.
    const rings = new Map()
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i)
      if (y > -29 || y < -35) continue
      if (!rings.has(y)) rings.set(y, new Set())
      rings.get(y).add(color.getY(i) > 0.3 * color.getX(i))
    }
    const runs = []
    for (const y of [...rings.keys()].sort((a, b) => a - b)) {
      const ring = rings.get(y)
      assert.equal(ring.size, 1, 'broken band')
      if (ring.has(true) !== runs.at(-1)) runs.push(ring.has(true))
    }
    assert.deepEqual(runs, [false, true, false, true, false])
  }
})

test('The gold edge clears the raised telephone sleeve as Magnus offers and taps the slip', () => {
  const { part, tick, arms } = desk()
  const coat = part('Torso')
  const { position, color } = coat.geometry.attributes
  const rim = []
  for (let i = 0; i < position.count; i++) {
    const p = new Vector3().fromBufferAttribute(position, i)
    if (p.x > 12 && p.y > 33 && p.z > 1 && color.getX(i) > 0.5 && color.getY(i) > 0.24) rim.push(p)
  }
  assert.ok(rim.length > 12)
  const sleeve = arms[1]
  const cloth = sleeve.geometry.attributes.position
  const p = new Vector3()
  let t = 0
  let gap = Infinity
  for (const beat of ['wait', 'slip', 'square', 'recording']) {
    for (let j = 0; j < 155; j++) {
      t += 1 / 60
      tick(t, beat)
      if (j % 12) continue
      const local = coat.matrixWorld.clone().invert().multiply(sleeve.matrixWorld)
      for (let i = 0; i < cloth.count; i++) {
        p.fromBufferAttribute(cloth, i).applyMatrix4(local)
        if (p.y < 30) continue
        for (const trim of rim) {
          if (Math.hypot(trim.x - p.x, trim.z - p.z) < 0.45) gap = Math.min(gap, trim.y - p.y)
        }
      }
    }
  }
  assert.ok(gap > 0 && gap < 2)
})

test('The desk shadows follow the actual nib, pencil and slip through an interrupted offer', () => {
  const { part, pen, note, tick } = desk()
  const mesh = part('Telephone desk shadows')
  const pencil = part('Yellow pencil')
  const { nib, cap, lead, rubber, paper, palm } = mesh.material.uniforms
  const check = (sample, obj, x, y, z) => {
    const world = obj.localToWorld(new Vector3(x, y, z))
    assert.ok(world.distanceTo(mesh.localToWorld(sample.value.clone())) < 0.02)
  }
  let time = 3
  const pose = (cue, delay, reduced = false) => {
    time += delay
    tick(time, cue, reduced)
    check(nib, pen, 0, -5, 1)
    check(cap, pen, 0, 8.9, -1.68)
    check(lead, pencil, 0, 2.24, 7)
    check(rubber, pencil, 0, -4.1, -12.8)
    if (note.visible) check(paper, note, 0, 0, 0)
    else assert.equal(paper.value.y, 0)
    return [nib, cap, lead, rubber, paper, palm].map((u) => u.value.clone())
  }
  pose(null, 0)
  assert.ok(lead.value.y > 80)
  pose('wait', 0.1)
  pose('wait', 2)
  pose('slip', 0.1)
  pose('slip', 0.93)
  assert.ok(paper.value.y > 45)
  pose('desk', 0.01)
  pose('desk', 0.24)
  const held = pose('recording', 1, true)
  assert.ok(Math.abs(lead.value.y - 43.94) < 0.01)
  assert.deepEqual(pose('recording', 19, true), held)
})

test('Magnus wraps the handle and returns smoothly from interrupted taps and folded slips', () => {
  for (const early of [true, false]) {
    const { part, wrists, tick } = desk()
    const phone = part('Bakelite handset'), hand = wrists[1]
    const position = hand.position.clone(), angle = hand.quaternion.clone()
    for (let frame = 0; frame < 720; frame++) {
      const t = frame / 60
      const beat = t < 6 ? null : t < 7 ? 'slip' : t < (early ? 7.5 : 8.3) ? 'square'
        : t < (early ? 7.73 : 9) ? 'recording' : t < (early ? 8.38 : 10) ? 'square'
          : early && t < 8.6 ? 'recording' : null
      tick(t, beat)
      if (frame) {
        assert.ok(hand.quaternion.angleTo(angle) < 0.3)
        if (early) assert.ok(hand.position.distanceTo(position) < 1.5)
      }
      angle.copy(hand.quaternion)
      position.copy(hand.position)
      if (frame >= 360 || frame % 30) continue
      // Measure all five digits against the bowed, oval section of the handle.
      const local = phone.matrixWorld.clone().invert().multiply(hand.matrixWorld)
      const points = hand.geometry.attributes.position
      const starts = [...hand.userData.digits, points.count]
      for (let i = 1; i < starts.length; i++) {
        let radius = Infinity
        for (let j = starts[i - 1]; j < starts[i]; j++) {
          const p = new Vector3().fromBufferAttribute(points, j).applyMatrix4(local)
          if (p.y < -3.6 || p.y > 7.6) continue
          const z = p.z + 2.1 - 0.143 * Math.abs(p.y - 2)
          radius = Math.min(radius, Math.hypot(p.x / 1.55, z / 1.18))
        }
        assert.ok(radius > 0.8 && radius < 1.36)
      }
    }
  }
})

test('The bell housing stays within the desk footprint and the dial holds through the offer', () => {
  const { tick, part } = desk()
  const phone = part('Desk telephone')
  const dial = part('Dial')
  tick(0)
  const start = dial.matrixWorld.clone()
  const p = phone.geometry.attributes.position
  let lip = 0
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    assert.ok(y >= 0 && y < 7.1)
    assert.ok(Math.abs(p.getX(i)) < 5.9 && Math.abs(p.getZ(i)) < 4.6)
    if (y < 1 && Math.abs(p.getZ(i)) > 4.4) lip++
  }
  assert.ok(lip > 0)
  for (const beat of ['wait', 'slip', 'square', undefined]) {
    tick(4, beat)
    assert.ok(dial.matrixWorld.equals(start))
  }
})

test('Both ends of the fountain pen settle on the desk beyond the pad during the handoff', () => {
  const { tick, pen } = desk()
  const { position } = pen.geometry.attributes
  const p = new Vector3()
  let time = 0
  for (const beat of ['wait', 'slip', 'square', 'recording']) {
    for (let i = 0; i < 75; i++) {
      time += 1 / 60
      tick(time, beat)
    }
    if (beat === 'wait') continue
    let front = Infinity, rear = Infinity
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(pen.matrix)
      assert.ok(p.z > 32.5 && p.z < 43, 'clear of the pad and desk edge')
      if (position.getY(i) < 0) front = Math.min(front, p.y)
      else rear = Math.min(rear, p.y)
    }
    assert.ok(Math.abs(front - 42) < 0.06 && Math.abs(rear - 42) < 0.06)
  }
})

test('The enamel clasp covers the belt and clears the phone cord as Magnus leans over the pad', () => {
  const { part, tick } = desk()
  const coat = part('Torso')
  const { position, color } = coat.geometry.attributes
  const p = new Vector3()
  const rim = []
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i)
    if (Math.abs(p.x) > 3 || Math.abs(p.y - 5) > 2 || p.z < 8.3) continue
    if (color.getX(i) > 0.45 && color.getY(i) > 0.22) rim.push(p.clone())
  }
  for (const side of [-1, 1]) {
    assert.ok(rim.some(v => v.x * side > 2))
    assert.ok(rim.some(v => (v.y - 5) * side > 1.2))
  }
  const front = Math.max(...rim.map(v => v.z))
  const cord = part('Phone cord')
  const wire = cord.geometry.attributes.position
  let t = 0
  for (const beat of ['wait', 'slip', 'square', 'recording']) {
    let gap = Infinity
    for (let i = 0; i < 168; i++) {
      t += 1 / 60
      tick(t, beat)
      if (i % 8) continue
      const local = coat.matrixWorld.clone().invert().multiply(cord.matrixWorld)
      for (let j = 0; j < wire.count; j++) {
        p.fromBufferAttribute(wire, j).applyMatrix4(local)
        if (Math.abs(p.y - 5) < 2) gap = Math.min(gap, p.z - front)
      }
    }
    assert.ok(Number.isFinite(gap) && gap > 1, beat)
  }
})
