import test from 'node:test'
import assert from 'node:assert/strict'
import { Color, Raycaster, Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { spareMinute } from '../src/npcs/torsten.js'
import { locations } from '../src/locations.js'
import { cast } from '../src/npcs/index.js'
import { paperDepth } from '../src/npcs/lilja.js'

function fixture(onLanding = false) {
  const previous = globalThis.document
  const scene = new Scene()
  const reaches = [],
    palm = new Vector3(12, 45, 67)
  const player = {
    receiveCup(weight, contact) {
      reaches.push(weight)
      contact.copy(palm)
    },
  }
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
      }),
    }
    if (onLanding) {
      const torsten = cast.find((p) => p.id === 'torsten')
      const update = torsten.model(scene, torsten, locations.hall.playerScale)
      const actor = scene.getObjectByName(torsten.name)
      const frame = (t, facts, reduced = false, beat) =>
        update(t, 1 / 60, torsten.spot, !!beat, facts, reduced, beat && { beat })
      return { actor, frame }
    }
    const frame = spareMinute(scene, locations.minute.playerScale)
    const actor = scene.getObjectByName('Torsten Lilja')
    const plate = scene.getObjectByName('An empty saucer')
    const pile = scene.getObjectByName('Four pieces and a handle')
    const cup = actor.getObjectByName('Stoneware')
    const gaze = actor.getObjectByName('Eyelids').userData.gaze
    function tick(dt, minute, speaking = true, reduced = false, beat = 'hello') {
      frame(dt, { x: 340, y: 320, h: 0 }, speaking, { minute }, reduced, player, beat)
    }
    return { tick, scene, actor, plate, pile, cup, gaze, reaches, palm }
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
}

test('Both sets of brass links stay fitted to the sleeves on the landing and over the cup', () => {
  const brass = new Color(0xd69d56)
  for (const landing of [false, true]) {
    const { actor, tick, frame } = fixture(landing)
    const sleeves = actor.getObjectsByProperty('name', 'Shoulder')
    assert.equal(sleeves.length, 2)
    for (const [t, reduced] of [[0, false], [8.4, false], [9, true]]) {
      if (landing) frame(t, { minute: 'caught', nightKeys: 'signe' }, reduced)
      else tick(0.4, t ? 'caught' : undefined, true, reduced)
      for (const sleeve of sleeves) {
        const { color, position } = sleeve.geometry.attributes
        const sectors = new Set()
        for (let i = 0; i < color.count; i++) {
          const k = color.getX(i) / brass.r
          if (!k || Math.abs(color.getY(i) - brass.g * k) > 1e-5 || Math.abs(color.getZ(i) - brass.b * k) > 1e-5) continue
          const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
          assert.ok(y > -11.5 && y < -9)
          assert.ok(Math.abs(Math.hypot(x, z) - 4.85) < 0.35)
          sectors.add(Math.floor(Math.atan2(x, z) * 6 / Math.PI))
        }
        assert.equal(sectors.size, 12)
      }
    }
  }
})

test('Droplet and steam share the same hold and release, skipping playback on re-entry and reduced motion', () => {
  for (const outcome of ['caught', 'let', 'broken']) {
    const { tick, scene } = fixture()
    atmosphere(scene, new Texture(), 'minute', locations.minute)
    const tap = scene.getObjectByName('Atmosphere • kitchenSink')
    const steam = scene.getObjectByName('Atmosphere • heldSteam')
    const age = tap.material.uniforms.param
    assert.equal(steam.material.uniforms.param, age)
    assert.equal(steam.material.stencilFuncMask, 1)
    assert.equal(tap.material.stencilFuncMask, 1)
    tick(20)
    assert.equal(age.value, 0)
    tick(0.19, outcome)
    assert.equal(age.value, 0.19)
    tick(0.15, outcome)
    assert.ok(Math.abs(age.value - 0.34) < 1e-6)
    tick(10, outcome)
    assert.equal(age.value, 3)
    tick(1, outcome, false)
    assert.equal(age.value, 3)
  }
  for (const reduced of [false, true]) {
    const { tick, scene } = fixture()
    atmosphere(scene, new Texture(), 'minute', locations.minute)
    const age = scene.getObjectByName('Atmosphere • kitchenSink').material.uniforms.param
    assert.equal(scene.getObjectByName('Atmosphere • heldSteam').material.uniforms.param, age)
    if (reduced) tick(2)
    if (reduced) tick(0.01, 'caught', true, true)
    else tick(0.01, 'caught', false)
    assert.equal(age.value, 3)
  }
})

test('The blue willow pattern stays on the caught cup and breaks with the rim', () => {
  function blueWithin(mesh, low, high) {
    const { position, color } = mesh.geometry.attributes
    for (let i = 0; i < color.count; i++) {
      if (position.getY(i) <= low || position.getY(i) >= high) continue
      if (color.getZ(i) > 3 * color.getY(i) && color.getZ(i) > 4 * color.getX(i)) return true
    }
    return false
  }
  for (const outcome of ['caught', 'let', 'broken']) {
    const { tick, cup, plate, pile } = fixture()
    tick(0)
    assert.ok(blueWithin(cup, 2, 4.6))
    tick(1, outcome)
    tick(1, outcome, false)
    if (outcome === 'caught') {
      const inverted = plate.getObjectByName('Stoneware')
      assert.equal(plate.visible, true)
      assert.deepEqual(inverted.geometry.attributes.color.array, cup.geometry.attributes.color.array)
    } else {
      const pieces = pile.children.filter((part) => part.name === 'Rim fragment')
      assert.equal(pile.visible, true)
      assert.equal(pieces.length, 3)
      for (const piece of pieces) assert.ok(blueWithin(piece, 0, 3))
    }
  }
})

function pose(group) {
  group.updateWorldMatrix(true, true)
  const result = []
  group.traverse((child) => result.push(...child.matrixWorld.elements))
  assert.ok(result.every(Number.isFinite))
  return result
}
test('The manager can look from the badge to the visitor without moving his hand or the cup', () => {
  const { scene, tick, gaze } = fixture()
  tick(1)
  const held = pose(scene),
    badge = gaze.y
  tick(0.17, undefined, true, false, 'look')
  assert.ok(gaze.y > badge)
  const rising = gaze.y
  tick(0.85, undefined, true, false, 'look')
  assert.ok(gaze.y > rising)
  const face = gaze.x
  tick(0.49, undefined, true, false, 'owners')
  assert.ok(gaze.x > face + 0.2)
  assert.deepEqual(held, pose(scene))
})
test('Only an attempted catch brings the porter’s hand under the cup', () => {
  for (const minute of ['caught', 'broken', 'let']) {
    const { tick, cup, palm, reaches, pile } = fixture()
    tick(0.3)
    tick(0.34, minute)
    assert.equal(reaches.length, minute === 'let' ? 0 : 1)
    tick(0.22, minute)
    if (minute === 'caught') {
      assert.ok(cup.getWorldPosition(new Vector3()).distanceTo(palm) < 1e-5)
      assert.equal(pile.visible, false)
    } else {
      assert.equal(cup.visible, false)
      assert.equal(pile.visible, true)
      assert.equal(pile.children.length, 5)
    }
  }
})
test('Tea spreads at impact as four pieces and the handle tumble, then clears with the decision', () => {
  for (const outcome of ['let', 'broken', 'caught']) {
    const { tick, scene, pile } = fixture()
    const spill = scene.getObjectByName('Spilled tea')
    const pool = spill.getObjectByName('Window in the tea')
    const spray = spill.getObjectByName('Splash')
    tick(0.1)
    tick(0.52, outcome)
    assert.equal(spill.visible, false)
    tick(0.07, outcome)
    if (outcome === 'caught') {
      assert.equal(spill.visible, false)
      continue
    }
    assert.ok(spill.visible && spray.visible)
    assert.deepEqual(spill.position, pile.position)
    assert.equal(pile.getObjectsByProperty('name', 'Rim fragment').length, 3)
    assert.ok(pile.children.every((piece) => Math.abs(piece.rotation.x) > 0.1))
    const wet = pool.scale.x
    tick(0.12, outcome)
    assert.ok(pool.scale.x > wet && pool.scale.x < 1)
    tick(0.5, outcome)
    assert.equal(spray.visible, false)
    assert.equal(pool.scale.x, 1)
    assert.ok(pile.children.every((piece) => piece.rotation.x === 0))
    const still = fixture()
    still.tick(0.1)
    still.tick(0.1, outcome, true, true)
    assert.deepEqual(pose(still.scene.getObjectByName('Spilled tea')), pose(spill))
    assert.deepEqual(pose(still.pile), pose(pile))
    tick(0.1, outcome, false)
    assert.equal(spill.visible, false)
  }
})
test('The resolved kitchen restores the same saucer or swept pieces without replaying the decision', () => {
  for (const minute of ['broken', 'let', 'caught']) {
    const live = fixture(),
      fresh = fixture()
    live.tick(0.1)
    live.tick(0.1, minute, true, true)
    assert.equal(live.pile.visible, minute !== 'caught')
    assert.equal(live.actor.visible, true)
    assert.equal(live.cup.visible, minute === 'caught')
    const still = pose(live.scene)
    live.tick(1.9, minute, true, true)
    assert.deepEqual(pose(live.scene), still)
    live.tick(0.08, minute, false)
    fresh.tick(0.08, minute, false)
    for (const view of [live, fresh]) {
      assert.equal(view.actor.visible, false)
      assert.equal(view.plate.visible, minute === 'caught')
      assert.equal(view.pile.visible, minute !== 'caught')
    }
    assert.equal(fresh.reaches.length, 0)
    assert.deepEqual(pose(live.pile), pose(fresh.pile))
    assert.deepEqual(pose(live.plate), pose(fresh.plate))
  }
})

test('The manager keeps the same face and swept hair on both floors', () => {
  const head = ({ actor }) => actor.getObjectByName('Torso').getObjectByName('Torsten Lilja')
  const kitchen = head(fixture())
  const hall = head(fixture(true))
  const { faceCount } = hall.userData
  assert.ok(faceCount > 0 && faceCount < hall.geometry.attributes.position.count)
  assert.equal(faceCount, kitchen.userData.faceCount)
  assert.deepEqual(hall.geometry.attributes.position.array, kitchen.geometry.attributes.position.array)
})

test('The silver wave falls to one side, clear of the brows and high across the part', () => {
  const head = fixture(true).actor.getObjectByName('Torso').getObjectByName('Torsten Lilja')
  const position = head.geometry.attributes.position
  let tip = Infinity
  for (let i = head.userData.faceCount; i < position.count; i++) {
    if (position.getZ(i) < 5.8) continue
    const x = position.getX(i)
    const y = position.getY(i)
    if (x < -2) tip = Math.min(tip, y)
    else assert.ok(y > 12.5, 'the part leaves the forehead open')
  }
  assert.ok(tip > 9.5 && tip < 11, 'loose ends above the raised brow')
})

function pads(hand, surface) {
  return hand.userData.tips.map((start) => {
    const pad = new Vector3()
    for (let i = start; i < start + 9; i++) {
      pad.add(new Vector3().fromBufferAttribute(hand.geometry.attributes.position, i))
    }
    return surface.worldToLocal(hand.localToWorld(pad.multiplyScalar(1 / 9)))
  })
}

test('The newspaper stays in his grip while the other hand searches the missing pocket', () => {
  const { actor, frame } = fixture(true)
  const facts = { minute: 'caught', nightKeys: 'signe', strikeReport: 'partial' }
  const body = actor.getObjectByName('Torso')
  const page = actor.getObjectByName('The oldest newspaper')
  const [left, right] = actor.getObjectsByProperty('name', 'Fingers')
  frame(0, facts)
  assert.ok(actor.visible && !page.visible)
  facts.collector = 'home'
  for (let i = 0; i <= 136; i++) {
    frame(i / 10, facts)
    assert.ok(actor.visible && page.visible)
    for (const { x, y, z } of pads(left, page)) {
      assert.ok(x > -6.7 && x < 0 && y > -8.28 && y < 0)
      const gap = z - paperDepth(x, y)
      assert.ok(gap > 0.3 && gap < 0.7)
    }
    if (i >= 83 && i <= 102) {
      for (const { x, y, z } of pads(right, body)) {
        assert.ok(x > 0 && x < 6 && y > 15 && y < 24)
        const gap = z - body.chest(x, y)
        assert.ok(gap > 0.3 && gap < 0.7)
      }
    }
  }
  frame(0, facts, true)
  const still = pose(actor)
  frame(9, facts, true)
  assert.deepEqual(pose(actor), still)
})

test('The shorter blade of the loose bow clears the hand searching for the key', () => {
  const { actor, frame } = fixture(true)
  const facts = { minute: 'caught', nightKeys: 'signe', strikeReport: 'partial' }
  const torso = actor.getObjectByName('Torso')
  const hand = actor.getObjectsByProperty('name', 'Fingers')[1]
  const { position, finishKind } = torso.geometry.attributes
  const ends = [[], []]
  for (let i = 0; i < position.count; i++) {
    if (Math.abs(finishKind.getY(i) - 0.04) > 1e-5) continue
    ends[Number(position.getX(i) > 0)].push(i)
  }
  assert.ok(ends.every((end) => end.length > 0))
  for (let i = 83; i <= 102; i++) {
    frame(i / 10, facts)
    const [left, right] = ends.map((end) => Math.min(...end.map((v) => position.getY(v))))
    assert.ok(left < 21 && right > left + 3)
    for (const pad of pads(hand, torso)) assert.ok(right > pad.y + 0.45)
  }
})

test('Torsten lifts the paper to read the report and looks along the landing as he lowers it', () => {
  const { actor, frame } = fixture(true)
  const facts = { minute: 'caught', nightKeys: 'signe', strikeReport: 'partial', collector: 'home' }
  const page = actor.getObjectByName('The oldest newspaper')
  const hand = actor.getObjectsByProperty('name', 'Fingers')[0]
  const head = actor.getObjectByName('Torso').getObjectByName('Torsten Lilja')
  const pos = page.geometry.attributes.position
  const outer = new Vector3()
  const held = new Vector3()
  const at = (t, beat = 'reads', reduced = false) => {
    frame(7 + t, facts, reduced, beat)
    for (const { x, y, z } of pads(hand, page)) assert.ok(Math.abs(z - paperDepth(x, y) - 0.56) < 1e-4)
    return page.position.y
  }
  at(0)
  const up = at(1)
  outer.fromBufferAttribute(pos, 16)
  held.fromBufferAttribute(pos, 0)
  const down = at(3.1)
  assert.ok(up > down + 15)
  assert.ok(outer.distanceTo(new Vector3().fromBufferAttribute(pos, 16)) > 0.9)
  assert.deepEqual(held, new Vector3().fromBufferAttribute(pos, 0))
  const glance = head.rotation.y
  at(4.6)
  assert.ok(head.rotation.y > glance + 0.1)
  at(5, 'hub', true)
  const still = pos.array.slice()
  const rest = page.position.clone()
  at(11, 'reads', true)
  assert.deepEqual(pos.array, still)
  assert.deepEqual(page.position, rest)
})

test('Leaving mid-sentence keeps the free edge and supporting wrist continuous', () => {
  const { actor, frame } = fixture(true)
  const facts = { minute: 'caught', nightKeys: 'signe', strikeReport: 'partial', collector: 'home' }
  const page = actor.getObjectByName('The oldest newspaper')
  const hand = actor.getObjectsByProperty('name', 'Fingers')[0]
  const pos = page.geometry.attributes.position
  frame(0, facts, false, 'reads')
  frame(2.64, facts, false, 'reads')
  const shape = pos.array.slice()
  const wrist = hand.position.clone()
  frame(2.64, facts)
  assert.deepEqual(pos.array, shape)
  assert.ok(hand.position.distanceTo(wrist) < 1e-5)
  frame(3.5, facts)
  assert.ok(hand.position.distanceTo(wrist) > 2)
})

function telephone(scene) {
  const wall = scene.getObjectByName('Kitchen wall telephone')
  const hammer = wall.getObjectByName('Bell striker')
  const receiver = wall.getObjectByName('Hanging receiver')
  const cord = wall.getObjectByName('Braided telephone cord')
  const p = cord.geometry.attributes.position
  const state = () => [hammer.rotation.z, receiver.rotation.z, ...p.array]
  return { wall, hammer, receiver, p, state }
}

test('The suspended ring finishes once with the cup and stays silent on return', () => {
  for (const minute of ['caught', 'broken', 'let']) {
    const { tick, scene } = fixture()
    const { hammer, receiver, state, wall } = telephone(scene)
    tick(0.1)
    const held = state()
    tick(6, undefined, true, false, 'owners')
    assert.deepEqual(state(), held)
    assert.ok(hammer.rotation.z > 0)
    tick(0.075, minute)
    assert.ok(hammer.rotation.z < 0)
    assert.ok(receiver.rotation.z < 0)
    tick(0.59, minute)
    assert.equal(hammer.rotation.z, 0)
    const trailing = state().slice(2)
    tick(1.5, minute)
    const settled = state()
    assert.notDeepEqual(trailing, settled.slice(2))
    assert.equal(receiver.rotation.z, 0)
    tick(2, minute, false)
    assert.deepEqual(state(), settled)
    assert.ok(wall.visible)
    const restored = fixture()
    restored.tick(0.01, minute, false)
    assert.deepEqual(telephone(restored.scene).state(), settled)
    const reduced = fixture()
    reduced.tick(0.01, undefined, true, true)
    assert.deepEqual(telephone(reduced.scene).state(), held)
    reduced.tick(0.01, minute, true, true)
    assert.deepEqual(telephone(reduced.scene).state(), settled)
  }
})

test('Both ends of the telephone cord stay in their sockets through the recoil', () => {
  const { tick, scene } = fixture()
  const { wall, receiver, p } = telephone(scene)
  // The cord has six vertices around each end. Track their centres in wall space.
  function center(start) {
    const v = new Vector3()
    for (let i = start; i < start + 6; i++) v.add(new Vector3().fromBufferAttribute(p, i))
    return v.multiplyScalar(1 / 6)
  }
  tick(0.1)
  const fixed = center(p.count - 6)
  const socket = receiver.worldToLocal(wall.localToWorld(center(0)))
  for (let i = 0; i <= 120; i++) {
    tick(1 / 60, 'let')
    const moving = receiver.worldToLocal(wall.localToWorld(center(0)))
    assert.ok(moving.distanceTo(socket) < 0.001)
    assert.ok(center(p.count - 6).distanceTo(fixed) < 0.001)
  }
})

test('The four brace buttons sit proud of the trouser band and follow the shirt through each bend', () => {
  const enamel = new Color(0x54444a)
  for (const landing of [false, true]) {
    const { actor, frame, tick } = fixture(landing)
    const torso = actor.getObjectByName('Torso')
    const { color, position } = torso.geometry.attributes
    const enamelAt = (i) => {
      const c = new Color().fromBufferAttribute(color, i)
      const k = c.r / enamel.r
      return k > 0 && Math.abs(c.g - k * enamel.g) < 1e-5 && Math.abs(c.b - k * enamel.b) < 1e-5
    }
    const studs = [-8.13, -4.07, 4.07, 8.13].map((x) => {
      const indices = []
      for (let i = 0; i < position.count; i++) {
        if (Math.abs(position.getX(i) - x) < 1 && enamelAt(i)) indices.push(i)
      }
      assert.ok(indices.length)
      return indices
    })
    for (const [time, reduced] of [[0, false], [8.4, false], [9, true]]) {
      if (landing) frame(time, { minute: 'caught', nightKeys: 'signe' }, reduced)
      else tick(0.4, time ? 'caught' : undefined, true, reduced)
      torso.updateWorldMatrix(true, false)
      for (const indices of studs) {
        const center = new Vector3()
        for (const i of indices) center.add(new Vector3().fromBufferAttribute(position, i))
        center.divideScalar(indices.length)
        const origin = torso.localToWorld(center.clone().setZ(14))
        const inward = new Vector3(0, 0, -1).transformDirection(torso.matrixWorld)
        const [hit] = new Raycaster(origin, inward).intersectObject(torso, false)
        assert.ok(hit)
        assert.ok(enamelAt(hit.face.a))
        const depth = torso.worldToLocal(hit.point).z - center.z
        assert.ok(depth > 0.09 && depth < 0.23)
      }
    }
  }
})

test('The satin braid follows the outside of both trouser legs from hip to shoe', () => {
  for (const landing of [false, true]) {
    const { actor, tick, frame } = fixture(landing)
    const legs = actor.getObjectsByProperty('name', 'Thigh')
    assert.equal(legs.length, 2)
    for (const reduced of [false, true]) {
      if (landing) frame(8.4, { minute: 'caught', nightKeys: 'signe' }, reduced)
      else tick(0.4, undefined, true, reduced)
      for (const thigh of legs) {
        const { finishKind, position } = thigh.geometry.attributes
        const side = Math.sign(thigh.position.x)
        const braid = []
        for (let i = 0; i < position.count; i++) {
          if (finishKind.getX(i) >= 0.4) continue
          const p = new Vector3().fromBufferAttribute(position, i)
          assert.ok(p.x * side > 0, 'satin belongs on the outer seam')
          if (!braid.some(q => q.equals(p))) braid.push(p)
        }
        assert.ok(braid.length > 16)
        assert.ok(braid[0].distanceTo(braid.at(-1)) > 30)
        for (let i = 1; i < braid.length; i++) assert.ok(braid[i].distanceTo(braid[i - 1]) < 7)
      }
    }
  }
})
