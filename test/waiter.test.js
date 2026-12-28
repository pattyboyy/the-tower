import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Raycaster, Scene, Vector3 } from 'three'
import { cast } from '../src/npcs/index.js'
import { locations } from '../src/locations.js'

function restaurant(visitor = { x: 345, y: 270, h: 0 }) {
  const scene = new Scene()
  const person = { ...cast.find((actor) => actor.id === 'rolf') }
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  let update
  try {
    update = person.model(scene, person, locations.restaurant.playerScale)
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
  const root = scene.getObjectByName(person.name)
  const tray = root.getObjectByName('Silver tray')
  const linen = root.getObjectByName('Folded linen')
  const [palm, free] = root.children.filter((m) => m.name === 'Fingers')
  const cuff = root.getObjectByName('Forearm')
  const sample = (t, quiet = false) => {
    update(t, 1 / 30, visitor, false, {}, quiet)
    scene.updateMatrixWorld(true)
  }
  const head = root.getObjectByName('Eyelids').parent
  return { sample, tray, linen, palm, free, cuff, head }
}

test('Looking into the two cups at table nine reveals the dregs and the surface of the cold tea', () => {
  const { sample, tray } = restaurant()
  const ray = new Raycaster()
  for (const t of [0, 5, 12, 19]) {
    sample(t)
    for (const x of [-6, 6]) {
      const from = tray.localToWorld(new Vector3(x, 15, 1))
      ray.set(from, new Vector3(0, -1, 0).transformDirection(tray.matrixWorld))
      const level = tray.worldToLocal(ray.intersectObject(tray)[0].point).y
      if (x < 0) assert.ok(level > 4 && level < 4.5)
      else assert.ok(level > 7.5 && level < 8)
    }
  }
})

test('The silver catches the room as Rolf turns, with both cups and their contents rigid', () => {
  const { sample, tray } = restaurant()
  const { position, color } = tray.geometry.attributes
  const initial = position.array.slice()
  sample(0)
  const start = color.array.slice()
  let changed = 0
  for (const t of [1, 3, 5, 8, 11, 14, 20, 26, 29]) {
    sample(t)
    assert.deepEqual(position.array, initial)
    for (let i = 0; i < position.count; i++) {
      if (start[3 * i] === color.getX(i)) continue
      assert.ok(Math.hypot(position.getX(i), position.getZ(i)) >= 13.99)
      assert.ok(position.getY(i) < 2.5)
      changed++
    }
  }
  assert.ok(changed > 100)
  sample(17, true)
  const still = color.array.slice()
  sample(23)
  sample(34, true)
  assert.deepEqual(color.array, still)
})

test('The tray stays on the supporting hand through service and both sleeves clear the china', () => {
  const { sample, tray, linen, palm, free, cuff } = restaurant()
  const v = new Vector3()
  const local = new Matrix4()
  const inverse = new Matrix4()
  let closest = Infinity
  // Intersect the actual posed vertices with the tray and cup footprints.
  for (let frame = 0; frame <= 360; frame++) {
    sample(frame / 10)
    inverse.copy(tray.matrixWorld).invert()
    for (const obj of [palm, linen, cuff, free]) {
      local.multiplyMatrices(inverse, obj.matrixWorld)
      const positions = obj.geometry.attributes.position
      let top = -Infinity
      for (let i = 0; i < positions.count; i++) {
        v.fromBufferAttribute(positions, i).applyMatrix4(local)
        if (v.x * v.x + v.z * v.z < 225) top = Math.max(top, v.y)
        if (obj === free && v.y > 2.6 && v.y < 8.2)
          closest = Math.min(closest, Math.hypot(Math.abs(v.x) - 6, v.z - 1))
      }
      if (obj === palm) assert.ok(Math.abs(top) < 0.19, 'support at frame ' + frame)
      if (obj === linen || obj === cuff) assert.ok(top < 0, obj.name + ' at frame ' + frame)
    }
  }
  assert.ok(closest > 4.2 && closest < 6.5)
})

test('Rolf sweeps his wrist around the jacket and holds it behind the sash through the bow', () => {
  for (const visitor of [{ x: 345, y: 270, h: 0 }, { x: 531, y: 341, h: 0 }]) {
    const { sample, free, head } = restaurant(visitor)
    const torso = free.parent.getObjectByName('Torso')
    const sleeve = free.parent.children.filter(m => m.name === 'Forearm')[1]
    const local = new Matrix4(), inverse = new Matrix4()
    const p = new Vector3()
    let low, raised
    for (let frame = 322; frame <= 435; frame++) {
      sample(frame / 30)
      inverse.copy(torso.matrixWorld).invert()
      for (const mesh of [free, sleeve]) {
        local.multiplyMatrices(inverse, mesh.matrixWorld)
        for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
          mesh.getVertexPosition(i, p).applyMatrix4(local)
          if (p.y > -5 && p.y < 30)
            assert.ok((p.x / 12.2) ** 2 + (p.z / 9.2) ** 2 > 1, mesh.name + ' meets the jacket at ' + frame)
        }
      }
      if (frame >= 367 && frame <= 397) {
        p.setFromMatrixPosition(free.matrixWorld).applyMatrix4(inverse)
        assert.ok(p.z < -13 && Math.abs(p.x) < 4 && p.y > 8)
      }
      if (frame === 381) low = head.rotation.x
      if (frame === 392) raised = head.rotation.x
    }
    assert.ok(raised < low - .1)
  }
})

test('The hanging linen follows the stride without pulling the cloth off the sleeve', () => {
  const { sample, linen } = restaurant()
  const { position } = linen.geometry.attributes
  sample(0)
  const rest = position.clone()
  let travel = 0
  for (let i = 0; i <= 180; i++) {
    sample(i / 10)
    for (let j = 0; j < position.count; j++) {
      const dx = position.getX(j) - rest.getX(j)
      const dy = position.getY(j) - rest.getY(j)
      const dz = position.getZ(j) - rest.getZ(j)
      const distance = Math.hypot(dx, dy, dz)
      if (rest.getY(j) >= 0) assert.equal(distance, 0)
      if (rest.getY(j) < -20) travel = Math.max(travel, distance)
    }
  }
  assert.ok(travel > 1.5 && travel < 9, 'hem travel ' + travel)
  sample(7, true)
  const frozen = position.array.slice()
  sample(18, true)
  assert.deepEqual(position.array, frozen)
})

test('Reducing motion settles the arm, napkin and tray into one repeatable pose', () => {
  const { sample, tray, linen, palm, free, head } = restaurant()
  const pose = () => [tray, linen, palm, free, head].map((m) => m.matrixWorld.toArray())
  sample(12.3)
  sample(13, true)
  const rest = pose()
  sample(24, true)
  assert.deepEqual(pose(), rest)
  sample(24)
  assert.notDeepEqual(pose(), rest)
})

test('The waiter’s moustache follows both corners of his smile and the bow stays below his chin', () => {
  const { sample, head } = restaurant()
  const { position, finishKind } = head.geometry.attributes
  const smile = head.geometry.morphAttributes.position[head.morphTargetDictionary.smile]
  const lift = [0, 0]
  // Find the moustache hairs over the upper lip, excluding skin and the nose.
  for (let i = 0; i < head.userData.faceCount; i++) {
    const x = position.getX(i), y = position.getY(i)
    if (position.getZ(i) < 5 || y < 1.2 || y > 3 || Math.abs(x) < 1.8) continue
    if (Math.abs(finishKind.getX(i) - 0.57) > 0.001) continue
    const side = Number(x > 0)
    lift[side] = Math.max(lift[side], smile.getY(i))
  }
  assert.ok(lift.every((value) => value > 0.31))
  const { position: p, finishKind: cloth } = head.parent.geometry.attributes
  const bow = []
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(cloth.getX(i) - 0.39) < 0.001 && Math.abs(cloth.getY(i) - 0.09) < 0.001) bow.push(i)
  }
  assert.ok(bow.some((i) => p.getX(i) < -5) && bow.some((i) => p.getX(i) > 5))
  const local = new Matrix4(), v = new Vector3()
  for (let frame = 0; frame <= 180; frame++) {
    sample(frame / 5)
    local.copy(head.matrixWorld).invert().multiply(head.parent.matrixWorld)
    // The tips may rise beside the jaw when he looks left. Compare
    // in skull space, outside an envelope enclosing the chin and lips.
    for (const i of bow) {
      head.parent.getVertexPosition(i, v).applyMatrix4(local)
      assert.ok(v.y < -2.1 || Math.abs(v.x) > 6.4 || v.z > 7.8, 'chin contact at frame ' + frame)
    }
  }
})

test('Rolf’s combed hair covers both temples through the turn and bow', () => {
  const { head, sample } = restaurant()
  const ray = new Raycaster()
  const colors = head.geometry.attributes.color
  // Sample the narrow strip where the scalp used to show above the right ear.
  for (const t of [0.3, 11.7, 17]) {
    sample(t)
    for (const side of [-1, 1]) {
      const direction = new Vector3(-side, 0, 0).transformDirection(head.matrixWorld)
      for (const y of [10.5, 10.75]) {
        for (const z of [-1.25, -0.25, 0, 0.5]) {
          ray.set(head.localToWorld(new Vector3(20 * side, y, z)), direction)
          const [hit] = ray.intersectObject(head, false)
          assert.ok(hit && colors.getX(hit.face.a) < 0.4, `scalp at ${side}, ${y}, ${z} during ${t}`)
        }
      }
    }
  }
})

test('The clasp catches the light on the back of the sash and clears the hand during service', () => {
  const { sample, free } = restaurant({ x: 531, y: 341, h: 0 })
  const torso = free.parent.getObjectByName('Torso')
  const colors = torso.geometry.attributes.color
  const ray = new Raycaster()
  const toTorso = new Matrix4()
  const p = new Vector3()
  let nearest = Infinity
  for (let frame = 322; frame <= 435; frame++) {
    sample(frame / 30)
    toTorso.copy(torso.matrixWorld).invert().multiply(free.matrixWorld)
    for (let i = 0; i < free.geometry.attributes.position.count; i++) {
      free.getVertexPosition(i, p).applyMatrix4(toTorso)
      if (Math.abs(p.x) < 3.25 && p.y > 1 && p.y < 5.4) nearest = Math.min(nearest, -p.z)
    }
    if (frame % 19) continue
    // As he bows, the fabric shifts the polished centre past the midline.
    const visible = [-0.4, 0, 0.4].some(x => {
      ray.set(torso.localToWorld(new Vector3(x, 3.1, -15)),
        new Vector3(0, 0, 1).transformDirection(torso.matrixWorld))
      const [hit] = ray.intersectObject(torso, false)
      return hit && colors.getX(hit.face.a) > .55 && colors.getY(hit.face.a) > .18
    })
    assert.ok(visible, 'sash clasp at ' + frame)
  }
  assert.ok(Number.isFinite(nearest))
  assert.ok(nearest > 10)
})

test("The points of Rolf's dress shirt stay clear of his chin when he bows", () => {
  const { head, sample } = restaurant()
  const coat = head.parent
  const [first, end] = coat.userData.collarWings
  assert.ok(first < end && end <= coat.geometry.attributes.position.count)
  const local = new Matrix4(), v = new Vector3()
  for (let i = 0; i <= 180; i++) {
    sample(i / 5, i === 180)
    local.copy(head.matrixWorld).invert().multiply(coat.matrixWorld)
    for (let j = first; j < end; j++) {
      coat.getVertexPosition(j, v).applyMatrix4(local)
      assert.ok(v.y < -2.1 || Math.abs(v.x) > 6.4 || v.z > 7.8, 'chin contact at ' + i)
    }
  }
})
