import test from 'node:test'
import assert from 'node:assert/strict'
import { locations } from '../src/locations.js'
import { point, walkable, distance } from '../src/navigation.js'
import { reading } from '../src/amenities.js'
import { Scene, Vector3 } from 'three'
import { catMotion, resident, rounds } from '../src/cats.js'
import { floorDrafts } from '../src/drafts.js'

test('Both cats stay on the floor, respond to a call and settle at a safe distance', () => {
  for (const name of Object.keys(rounds)) {
    const sounds = []
    const cat = catMotion(name, locations[name], (s) => sounds.push(s))
    const p = name === 'library' ? point(454, 785) : point(449, 781)
    const allowed = name === 'library' ? reading.walkable : walkable
    let maxRange = 0
    for (let i = 0; i < 1300; i++) {
      const state = cat.advance(0.05, p)
      assert.ok(allowed(state.position), name)
      assert.ok(Number.isFinite(state.yaw))
      maxRange = Math.max(maxRange, distance(p, state.position))
    }
    assert.ok(maxRange > 100)
    cat.call(p)
    cat.call(p)
    for (let i = 0; i < 320 && !sounds.includes('purr'); i++) {
      assert.ok(allowed(cat.advance(0.05, p).position))
    }
    assert.deepEqual(sounds, ['chirp', 'purr'])
    for (let i = 0; i < 40; i++) cat.advance(0.05, p)
    assert.ok(cat.state.sit > 0.92)
    assert.ok(distance(p, cat.state.position) < 46)
  }
})
test('Moving through leaves and paper stirs the floor, never through the ceiling or walls', () => {
  let checked = 0
  for (const [name, room] of Object.entries(locations)) {
    let kicks = 0
    const field = floorDrafts(name, room, () => kicks++)
    if (!field) continue
    checked++
    assert.ok(field.debris.length > 0)
    const { x, z } = field.debris[0]
    const start = point(x - 6, z * 0.425)
    const end = point(x, z * 0.425)
    for (const p of [start, end]) field.advance(0.05, { ...p, h: 200 })
    assert.equal(kicks, 0)
    for (const p of [start, end]) field.advance(0.05, p)
    assert.equal(kicks, 1)
    assert.ok(field.debris[0].h > 0)
    for (let i = 0; i < 45; i++) field.advance(0.03, end)
    for (const d of field.debris) {
      assert.equal(d.h, 0)
      assert.ok(field.allowed(d.x, d.z), name)
    }
  }
  assert.equal(checked, 26)
})

function makeCat(scene, name) {
  // Only the soft contact shadow needs a canvas during model construction.
  const previous = globalThis.document
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
      }),
    }
    return resident(scene, name, locations[name])
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
}

test('The tabby has dark bars and lighter guard hairs on both flanks of its moving spine', () => {
  const scene = new Scene()
  const cat = makeCat(scene, 'library')
  const { position, color } = scene.getObjectByName('Spine').geometry.attributes
  const coat = color.array.slice()
  for (const side of [-1, 1]) {
    // Sample the upper flank away from the white bib, collar and haunch.
    // The shaded side receives less light, so compare within each side.
    const samples = []
    for (let i = 0; i < position.count; i++) {
      if (side * position.getX(i) > 2 && position.getY(i) > 1 && Math.abs(position.getZ(i)) < 4)
        samples.push(color.getX(i))
    }
    samples.sort((a, b) => a - b)
    const low = samples[Math.floor(0.1 * samples.length)]
    const high = samples[Math.floor(0.9 * samples.length)]
    assert.ok(low > 0 && high > 2 * low)
  }
  for (let i = 0; i < 120; i++) cat.update(1 / 60, point(572, 774), false)
  assert.deepEqual(color.array, coat)
})

test('Each sock rests on a heel pad and four toe pads with the middle pair leading', () => {
  for (const name of Object.keys(rounds)) {
    const scene = new Scene()
    makeCat(scene, name)
    const socks = scene.getObjectsByProperty('name', 'Sock')
    assert.equal(socks.length, 4)
    for (const sock of socks) {
      const { position, color } = sock.geometry.attributes
      const contact = []
      for (let i = 0; i < position.count; i++) {
        if (position.getY(i) > 0.04) continue
        assert.ok(color.getY(i) < 0.25, 'only the darker pads touch the floor')
        contact.push([position.getX(i), position.getZ(i)])
      }
      assert.ok(contact.some(([x, z]) => Math.abs(x) < 0.2 && z < 0.6))
      for (const sign of [-1, 1]) {
        const toes = contact.filter(([x, z]) => x * sign > 0 && z > 1)
        const middle = toes.filter(([x]) => Math.abs(x) < 0.55)
        const outer = toes.filter(([x]) => Math.abs(x) > 0.65)
        assert.ok(middle.length && outer.length)
        assert.ok(Math.min(...middle.map(p => p[1])) > Math.max(...outer.map(p => p[1])))
      }
    }
  }
})

test('Both cats keep the tail above the floor and groom against the raised paw', () => {
  for (const name of Object.keys(rounds)) {
    const scene = new Scene()
    const { playerScale } = locations[name]
    const cat = makeCat(scene, name)
    const actor = catMotion(name, locations[name], () => {})
    const p = name === 'library' ? point(462, 817) : point(340, 755)
    const paws = scene.getObjectsByProperty('name', 'Sock')
    const ears = scene.getObjectsByProperty('name', 'Ear')
    const tongue = scene.getObjectByName('Grooming tongue')
    const tag = scene.getObjectByName('Collar tag')
    const disc = new Vector3()
    let left = 0, right = 0
    const tail = scene.getObjectByName('Tail')
    const tip = new Vector3()
    const pad = new Vector3()
    let contacts = 0,
      folds = 0,
      strides = 0
    const floor = (part) => {
      const pos = part.geometry.attributes.position
      let lowest = Infinity
      for (let i = 0; i < pos.count; i++) {
        tip.fromBufferAttribute(pos, i).applyMatrix4(part.matrixWorld)
        lowest = Math.min(lowest, tip.y)
      }
      return lowest / playerScale
    }
    for (let i = 0; i < 2260; i++) {
      const state = actor.advance(1 / 60, p)
      cat.update(1 / 60, p, false)
      if (i % 3) continue
      scene.updateMatrixWorld(true)
      assert.ok(floor(tail) > 0)
      const contact = Math.min(...paws.map(floor))
      assert.ok(contact > -0.01 && contact < 0.05)
      // Measure the centre of the disc against the raised pad, not the
      // attachment on the collar. The paw should push the disc aside.
      if (state.wash > 0.01) {
        const paw = paws[state.washSide === 1 ? 3 : 2]
        paw.localToWorld(pad.set(0, 0.92, 0.8))
        tag.localToWorld(disc.set(0, -1.38, 0.4))
        assert.ok(disc.distanceTo(pad) / playerScale > 2)
      }
      if (state.pace > 0.9) {
        left = Math.min(left, tag.rotation.z)
        right = Math.max(right, tag.rotation.z)
      }
      if (tongue.visible) {
        assert.ok(state.wash > 0.85 && state.washTime < 2.3)
        const paw = paws[state.washSide === 1 ? 3 : 2]
        paw.localToWorld(pad.set(0, 0.92, 0.8))
        tongue.localToWorld(tip.set(0, -1.5, 0.71))
        assert.ok(tip.distanceTo(pad) / playerScale < 1.45)
        contacts++
      }
      if (state.wash > 0.9 && Math.abs(ears[state.washSide === 1 ? 1 : 0].rotation.z) > 0.4) folds++
      if (state.pace > 0.95 && paws.some((paw) => paw.rotation.x > 0.1)) strides++
    }
    assert.ok(contacts > 8 && folds > 4 && strides > 20)
    assert.ok(left < -0.35 && right > 0.35)
    // Reduced motion pauses the skinned tail and joints.
    const tagPose = tag.rotation.toArray()
    const tailPose = tail.geometry.attributes.position.array.slice()
    const look = ears.map((ear) => ear.rotation.toArray())
    cat.update(2, p, true)
    assert.deepEqual(tag.rotation.toArray(), tagPose)
    assert.deepEqual(tail.geometry.attributes.position.array, tailPose)
    assert.deepEqual(
      ears.map((ear) => ear.rotation.toArray()),
      look,
    )
  }
})

test('Both cats close their lids over the catchlights and hold the same pose in reduced motion', () => {
  for (const name of Object.keys(rounds)) {
    const scene = new Scene()
    const cat = makeCat(scene, name)
    const eye = scene.getObjectByName('Blink')
    const { position, color } = eye.geometry.attributes
    const player = point(410, 818)
    const view = () => {
      const heights = [[], []]
      let shine = 0
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i)
        if (Math.abs(Math.abs(x) - 1.78) < 0.05) heights[Number(x > 0)].push(position.getY(i))
        shine = Math.max(shine, color.getZ(i))
      }
      return { shine, height: heights.map(ys => Math.max(...ys) - Math.min(...ys)) }
    }
    const awake = view()
    cat.update(2.57, player, false)
    const closed = view()
    assert.ok(awake.shine > 1 && closed.shine < 0.1)
    for (let i = 0; i < 2; i++) assert.ok(closed.height[i] < awake.height[i] * 0.3)
    assert.equal(eye.scale.y, 1)
    const paused = [position.array.slice(), color.array.slice()]
    cat.update(0.7, player, true)
    assert.deepEqual([position.array, color.array], paused)
    cat.update(0.7, player, false)
    assert.ok(view().shine > 1)
  }
})
