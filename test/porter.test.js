import { boot } from '../src/porter-limbs.js'
import { keyring } from '../src/porter-coat.js'
import { Section } from '../src/porter-mesh.js'
import { wetFloor } from '../src/environments.js'
import { ladderFoot, ladderTop, galleryHeight } from '../src/amenities.js'
import { mix, distance } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { cast } from '../src/npcs/index.js'
import { porter } from '../src/porter.js'
import { point, world, sin, cos } from '../src/navigation.js'

// Only the soft shadow needs a canvas. Check the real joint transforms and
// mesh data without starting a WebGL renderer.
function model(t, scale, room = 'apartment') {
  const canvas = {}
  const context = {
    canvas,
    createRadialGradient: () => ({ addColorStop() {} }),
    fillRect() {},
  }
  globalThis.document = { createElement: () => ({ getContext: () => context }) }
  t.after(() => {
    delete globalThis.document
  })
  const scene = new T.Scene()
  const player = porter(scene, room, scale)
  return { scene, player }
}

test('All porter sections have complete, finite geometry and use one shared surface', (t) => {
  const { scene, player } = model(t, 1)
  player.update(point(512, 700), null, 0, false, 0, 1)
  const materials = new Set()
  scene.traverse((part) => {
    if (!part.isMesh || part.material.transparent) return
    const { attributes, index } = part.geometry
    for (const key of ['position', 'normal', 'color', 'uv']) {
      assert.equal(attributes[key].count, attributes.position.count, part.name)
      assert.ok(attributes[key].array.every(Number.isFinite), part.name)
    }
    assert.ok(
      index.array.every((i) => i < attributes.position.count),
      part.name,
    )
    assert.equal(part.material.stencilRef, 1)
    materials.add(part.material)
  })
  assert.equal(materials.size, 1)
})

test('The shoulder buttons sit above the tabs and the belt shows through the brass slider', (t) => {
  const { scene } = model(t, 1)
  const coat = scene.getObjectByName('Overcoat')
  const finish = coat.geometry.attributes.finishKind
  const hit = (origin, direction) => {
    const ray = new T.Raycaster(new T.Vector3(...origin), new T.Vector3(...direction))
    const { point, face } = ray.intersectObject(coat, false)[0]
    return { point, metal: finish.getY(face.a), wool: finish.getZ(face.a) }
  }
  const back = (x) => hit([x, 4, -20], [0, 0, 1])
  const top = (x) => hit([x, 48, 0.2], [0, -1, 0])
  const bar = back(0)
  assert.ok(bar.metal > 0.5)
  for (const s of [-1, 1]) {
    const button = top(s * 10.8)
    const tab = top(s * 12.7)
    assert.ok(button.metal > 0.5 && tab.wool === 1)
    assert.ok(button.point.y > tab.point.y + 0.5)
    const strap = back(s * 1.4)
    const rim = back(s * 2.7)
    assert.equal(strap.metal + strap.wool, 0)
    assert.ok(rim.metal > 0.5)
    assert.ok(Math.max(rim.point.z, bar.point.z) < strap.point.z - 0.2)
  }
})

test('The four belt rivets sit on the leather loops and stay with the greatcoat', (t) => {
  const { scene, player } = model(t, 1)
  const coat = scene.getObjectByName('Overcoat')
  for (const outfit of ['greatcoat', 'dinner-jacket', 'shirtsleeves', 'greatcoat']) {
    player.coat(outfit)
    if (outfit !== 'greatcoat') continue
    const finish = coat.geometry.attributes.finishKind
    for (const side of [-1, 1]) {
      for (const front of [-1, 1]) {
        const axis = new T.Vector3(0.56 * side, 0, 0.83 * front).normalize()
        const start = new T.Vector3(8.64 * side, 4.2, front > 0 ? 6.25 : -7.57).addScaledVector(axis, 3)
        const raycaster = new T.Raycaster(start, axis.negate())
        const [stud] = raycaster.intersectObject(coat, false)
        assert.ok(finish.getY(stud.face.a) > 0.5)
        raycaster.ray.origin.y += 1.15
        const [loop] = raycaster.intersectObject(coat, false)
        assert.equal(finish.getY(loop.face.a), 0)
        assert.ok(stud.distance + 0.1 < loop.distance && stud.distance + 0.65 > loop.distance)
      }
    }
  }
})

test('Both cuff tabs hold their brass studs above the leather after changing coats', (t) => {
  const { scene, player } = model(t, 1)
  const cuffs = scene.getObjectsByProperty('name', 'Cuff')
  assert.equal(cuffs.length, 2)
  for (const coat of ['greatcoat', 'dinner-jacket', 'shirtsleeves', 'greatcoat']) {
    player.coat(coat)
    for (const cuff of cuffs) {
      const s = Math.sign(cuff.parent.position.x)
      const finish = cuff.geometry.attributes.finishKind
      const hit = (z) => {
        const ray = new T.Raycaster(new T.Vector3(s * 9, -14.35, z), new T.Vector3(-s, 0, 0))
        const first = ray.intersectObject(cuff, false)[0]
        if (!first) return
        return { x: first.point.x * s, metal: finish.getY(first.face.a), wool: finish.getZ(first.face.a) }
      }
      const stud = hit(0)
      if (coat !== 'greatcoat') {
        assert.ok(!stud || stud.metal === 0)
        continue
      }
      assert.ok(stud.metal > 0.5)
      const strap = hit(-1.6)
      assert.equal(strap.metal + strap.wool, 0)
      assert.ok(stud.x > strap.x + 0.28)
      assert.equal(hit(3.8).wool, 1)
    }
  }
})

test('Lapel fittings change on the same coat, clear its surface and come off cleanly', (t) => {
  const { scene, player } = model(t, 1)
  const coat = scene.getObjectByName('Overcoat')
  const { geometry } = coat
  const { index, drawRange, attributes } = geometry
  const original = index.array.slice(0, drawRange.count)
  player.lapel(null)
  const plain = drawRange.count
  const pin = () => index.array.slice(plain, drawRange.count)
  const depth = (x, y) =>
    new T.Raycaster(new T.Vector3(x, y, 20), new T.Vector3(0, 0, -1)).intersectObject(coat, false)[0].point.z
  const cloth = depth(7.57, 27.57)
  const side = depth(10.4, 27.57)
  const top = depth(7.57, 29.5)
  player.lapel('badge')
  assert.deepEqual(index.array.slice(0, drawRange.count), original)
  const flat = depth(7.57, 27.57)
  assert.ok(flat > cloth + 0.5 && depth(10.4, 27.57) > side + 0.4)
  assert.equal(depth(7.57, 29.5), top)
  const brass = pin()
  player.lapel('bent-badge')
  assert.ok(depth(7.57, 27.57) > flat + 0.7)
  assert.equal(depth(10.4, 27.57), side)
  const bent = pin()
  player.lapel('committee-button')
  assert.ok(depth(7.57, 29.5) > top + 0.4)
  assert.equal(depth(10.4, 27.57), side)
  const button = pin()
  const version = index.version
  player.lapel('committee-button')
  assert.equal(index.version, version)
  player.reduceMotion(true)
  player.update(point(449, 781), null, 0, false, 1, 1 / 60)
  assert.deepEqual(pin(), button)
  player.lapel('bent-badge')
  assert.deepEqual(pin(), bent)
  player.lapel('badge')
  assert.deepEqual(pin(), brass)
  for (const id of [null, 'unknown', undefined]) {
    player.lapel(id)
    assert.equal(drawRange.count, plain)
    assert.equal(depth(7.57, 27.57), cloth)
  }
  assert.equal(coat.geometry, geometry)
  assert.deepEqual(index.array.slice(0, plain), original.slice(0, plain))
  for (const part of [brass, bent, button]) {
    assert.equal(part.length % 3, 0)
    assert.ok(part.every((i) => i < attributes.finishKind.count && attributes.finishKind.getZ(i) === 0))
  }
})

test('Both cheeks catch light above the recessed, cooler stubble on Elias’s jaw', (t) => {
  const { scene } = model(t, 1)
  const head = scene.getObjectByName('Elias')
  head.matrixWorld.identity()
  const { color } = head.geometry.attributes
  const sample = (x, y) => {
    const ray = new T.Raycaster(new T.Vector3(x, y, 20), new T.Vector3(0, 0, -1))
    const [{ point, face, barycoord }] = ray.intersectObject(head, false)
    const rgb = T.Triangle.getInterpolatedAttribute(color, face.a, face.b, face.c, barycoord, new T.Vector3())
    return { depth: point.z, warmth: rgb.x / rgb.z, light: rgb.x }
  }
  for (const side of [-1, 1]) {
    const bone = sample(side * 4.6, 5.34)
    const hollow = sample(side * 4.6, 3.3)
    const jaw = sample(side * 4.6, 2.5)
    assert.ok(bone.depth > hollow.depth + 0.85)
    assert.ok(jaw.warmth < 0.85 * bone.warmth)
    assert.ok(jaw.light < 0.7 * bone.light)
  }
})

test('Elias closes and reopens his lids without scaling the eyeballs or moving in reduced motion', (t) => {
  const { scene, player } = model(t, 1)
  const eyes = scene.getObjectByName('Eyes')
  const { position, color } = eyes.geometry.attributes
  const at = point(449, 781)
  const pose = (time) => player.update(at, null, 0, false, time, 1 / 60)
  pose(1)
  const open = position.array.slice()
  const neutral = color.array.slice()
  pose(1.2)
  assert.notDeepEqual(position.array, open)
  assert.equal(eyes.scale.y, 1)
  assert.ok(position.array.every(Number.isFinite) && color.array.every(Number.isFinite))
  pose(1.45)
  assert.deepEqual(position.array, open)
  assert.deepEqual(color.array, neutral)
  player.reduceMotion(true)
  pose(4.1)
  assert.deepEqual(position.array, open)
  assert.deepEqual(color.array, neutral)
})

test('A stopped porter answers with his open palm, then lowers it without moving his boots', (t) => {
  const { scene, player } = model(t, 1)
  const hand = scene.getObjectsByProperty('name', 'Hand')[1]
  const coat = scene.getObjectByName('Overcoat')
  const boots = scene.getObjectsByProperty('name', 'Boot')
  const p = point(512, 700)
  player.face(p, point(512, 782))
  player.update(p, null, 0, false, 2, 1)
  scene.updateMatrixWorld(true)
  const rest = hand.geometry.attributes.position.array.slice()
  const soles = boots.map((boot) => boot.getWorldPosition(new T.Vector3()))
  player.acknowledge({ hello: 1, x: 0, z: 150 })
  let previous
  for (let i = 0; i < 96; i++) {
    player.update(p, null, 0, false, 2 + (i + 1) / 60, 1 / 60)
    player.acknowledge(null)
    scene.updateMatrixWorld(true)
    const local = coat.matrixWorld.clone().invert().multiply(hand.matrixWorld)
    const palm = new T.Vector3(0, -4, 0).applyMatrix4(local)
    if (previous) assert.ok(palm.distanceTo(previous) < 5)
    previous = palm
    if (i === 36) {
      assert.ok(palm.x > 18 && palm.y > 33 && palm.y < 42)
      assert.ok(new T.Vector3(-1, 0, 0).transformDirection(local).z > 0.9)
      assert.ok(new T.Vector3(0, -1, 0).transformDirection(local).y > 0.8)
      assert.notDeepEqual(hand.geometry.attributes.position.array, rest)
    }
    for (const [j, boot] of boots.entries()) {
      assert.ok(boot.getWorldPosition(new T.Vector3()).distanceTo(soles[j]) < 0.01)
    }
  }
  assert.ok(previous.y < 0)
  assert.deepEqual(hand.geometry.attributes.position.array, rest)
})

test('A greeting yields to conversation and never raises the palm in reduced motion', (t) => {
  for (const quiet of [false, true]) {
    const { scene, player } = model(t, 1)
    const hand = scene.getObjectsByProperty('name', 'Hand')[1]
    const p = point(512, 700)
    player.face(p, point(512, 782))
    player.update(p, null, 0, false, 2, 1)
    player.reduceMotion(quiet)
    const rest = hand.geometry.attributes.position.array.slice()
    player.acknowledge({ hello: 1, x: 0, z: 150 })
    let last
    for (let i = 0; i < 54; i++) {
      if (i === 18) player.attend(true)
      player.update(p, null, 0, false, 2 + (i + 1) / 60, 1 / 60)
      player.acknowledge(null)
      const wrist = hand.getWorldPosition(new T.Vector3())
      if (last) assert.ok(wrist.distanceTo(last) < 5)
      if (quiet || i > 48) assert.deepEqual(hand.geometry.attributes.position.array, rest)
      else if (i === 17) assert.notDeepEqual(hand.geometry.attributes.position.array, rest)
      last = wrist
    }
  }
})

test('Walking past a greeting keeps both arms in their stride', (t) => {
  const p = point(512, 700)
  const goal = point(512, 900)
  const walkers = [false, true].map((greeted) => {
    const { scene, player } = model(t, 1)
    player.face(p, goal)
    player.update(p, null, 0, false, 2, 1)
    if (greeted) player.acknowledge({ hello: 1, x: 0, z: 150 })
    return { player, hands: scene.getObjectsByProperty('name', 'Hand') }
  })
  for (let i = 0; i < 48; i++) {
    const [plain, greeted] = walkers.map(({ player, hands }) => {
      player.update(point(512, 700 + i), goal, 1 / sin, false, 2 + (i + 1) / 60, 1 / 60)
      player.acknowledge(null)
      return hands.map((hand) => hand.getWorldPosition(new T.Vector3()))
    })
    assert.deepEqual(greeted, plain)
  }
})

test('The swept locks trail a turn, lift at speed and settle under the veil or reduced motion', (t) => {
  const { scene, player } = model(t, 1, 'executive')
  const { position } = scene.getObjectByName('Elias').geometry.attributes
  const rest = position.array.slice()
  const p = point(420, 414), ahead = point(420, 464)
  let time = 0
  const advance = (dt, goal = null) => {
    time += dt
    player.update(p, goal, goal ? 205 * dt : 0, !!goal, time, dt)
  }
  const movement = () => {
    let left = 0, right = 0, high = 0, back = 0
    for (let i = 0; i < rest.length; i += 3) {
      const dx = position.array[i] - rest[i]
      const dy = position.array[i + 1] - rest[i + 1]
      const dz = position.array[i + 2] - rest[i + 2]
      if (rest[i + 2] > 0 && rest[i + 1] < 9) assert.ok(!dx && !dy && !dz)
      assert.ok(dx * dx + dy * dy + dz * dz < 25)
      if (rest[i + 1] > 16) high = Math.max(high, dy)
      if (rest[i + 2] < -5 && rest[i + 1] < 5) {
        back = Math.max(back, -dz)
        right = Math.max(right, dx)
        left = Math.max(left, -dx)
      }
    }
    return { left, right, high, back }
  }
  for (const fps of [30, 60, 120]) {
    const dt = 1 / fps
    for (const side of [-1, 1]) {
      player.face(p, ahead)
      advance(0.5)
      assert.deepEqual(position.array, rest)
      player.face(p, point(p.x + 60 * side, p.y))
      for (let i = 0; i < fps / 10; i++) advance(dt)
      const { left, right } = movement()
      assert.ok(side > 0 ? right > 0.7 : left > 0.7)
    }
    player.face(p, ahead)
    advance(0.5)
    for (let i = 0; i < fps; i++) advance(dt, ahead)
    const { high, back } = movement()
    assert.ok(high > 0.25 && back > 1)
    advance(dt)
    assert.ok(movement().back > 0.5)
    for (let i = 0; i < 2 * fps; i++) advance(dt)
    assert.deepEqual(position.array, rest)
  }
  for (const quiet of [true, false]) {
    for (let i = 0; i < 30; i++) advance(1 / 60, ahead)
    assert.ok(movement().back > 1)
    if (quiet) player.reduceMotion(true)
    else player.headwear('veil')
    advance(1 / 60, ahead)
    assert.deepEqual(position.array, rest)
    const { version } = position
    advance(1 / 60, ahead)
    assert.equal(position.version, version)
    player.reduceMotion(false)
    player.headwear(null)
  }
})

test('Elias raises his brows before smiling, studies with one brow and relaxes without drift', (t) => {
  const { scene, player } = model(t, 1)
  const p = point(512, 700)
  player.face(p, point(512, 720))
  let time = 0
  const advance = (frames) => {
    for (let i = 0; i < frames; i++) player.update(p, null, 0, false, (time += 1 / 60), 1 / 60)
  }
  advance(30)
  const head = scene.getObjectByName('Elias')
  const { position } = head.geometry.attributes
  const neutral = position.array.slice()
  const pose = () => {
    let left = 0, right = 0, smile = 0
    for (let i = 0; i < neutral.length; i += 3) {
      const rise = position.array[i + 1] - neutral[i + 1]
      if (!rise) continue
      if (neutral[i + 1] < 3.5 && neutral[i + 2] > 6.4) smile = Math.max(smile, rise)
      else {
        assert.ok(neutral[i + 1] > 7.4 && neutral[i + 1] < 9.1 && neutral[i + 2] > 4.2)
        if (neutral[i] < 0) left = Math.max(left, rise)
        else right = Math.max(right, rise)
      }
    }
    return { left, right, smile }
  }
  player.acknowledge({ hello: 1, x: 0, z: 1000 })
  advance(1)
  player.acknowledge(null)
  advance(16)
  const first = pose()
  assert.ok(first.left > 0.45 && first.right > 0.6 && first.smile < 0.3)
  advance(23)
  const second = pose()
  assert.ok(second.smile > 0.65 && second.right < first.right)
  advance(58)
  assert.deepEqual(position.array, neutral)
  player.study(true)
  advance(45)
  assert.ok(pose().left > 0.45 && pose().right === 0)
  player.study(false)
  player.attend(true)
  advance(60)
  assert.ok(pose().left > pose().right && pose().right > 0.17)
  player.reduceMotion(true)
  advance(1)
  assert.deepEqual(position.array, neutral)
  const { version } = position
  advance(10)
  assert.equal(position.version, version)
})

test('The porter’s crossed laces pass over one another above the toe cap without changing either contact pad', () => {
  const foot = Object.create(Section.prototype)
  foot.begin()
  const cords = []
  foot.stroke = (color, path) => {
    if (path.length === 4) cords.push(path)
  }
  boot(foot)
  assert.equal(cords.length, 4)
  for (const [i, path] of cords.entries()) {
    assert.ok(path[0][0] * path.at(-1)[0] < 0)
    assert.ok(path[0][1] < path.at(-1)[1])
    assert.ok(path.every(([x, y, z]) => Math.abs(x) < 3 && y > 0 && z < 8))
    if (i >= 2) {
      const under = cords[i - 2]
      for (const k of [1, 2]) {
        assert.ok(path[k][1] > under[k][1])
        assert.ok(path[k][2] > under[k][2])
      }
    }
  }
  const floor = []
  for (let i = 0; i < foot.vertices.length; i += 3) {
    assert.ok(foot.vertices[i + 1] >= -6)
    if (foot.vertices[i + 1] === -6) floor.push(foot.vertices[i + 2])
  }
  assert.ok(Math.min(...floor) < -5 && Math.max(...floor) > 13)
})

test('Walking holds a planted boot steady and stops with both soles at floor height', (t) => {
  const scale = 0.69
  const { scene, player } = model(t, scale)
  const boots = []
  scene.traverse((part) => {
    if (part.name === 'Boot') boots.push(part)
  })
  assert.equal(boots.length, 2)
  const p = point(512, 700)
  player.face(p, point(512, 720))
  const ankle = new T.Vector3()
  let lastPlant
  for (let i = 0; i < 160; i++) {
    p.y += 0.425 * scale
    player.update(p, null, scale, false, i / 117, i ? 1 / 117 : 1)
    scene.updateMatrixWorld()
    const planted = boots.find((foot) => Math.abs(foot.getWorldPosition(ankle).y / scale - 6) < 0.01)
    // Heel strike and toe-off lift the ankle but still leave part of the sole down.
    const floor = Math.min(...boots.map((foot) => new T.Box3().setFromObject(foot, true).min.y))
    assert.ok(Math.abs(floor / scale) < 0.2, 'sole height at frame ' + i + ' was ' + floor / scale)
    if (!planted) {
      lastPlant = null
      continue
    }
    const z = planted.getWorldPosition(ankle).z
    if (lastPlant?.foot === planted) assert.ok(Math.abs(z - lastPlant.z) < 0.001)
    lastPlant = { foot: planted, z }
  }
  player.update(p, null, 0, false, 2, 1)
  scene.updateMatrixWorld()
  for (const foot of boots) {
    assert.ok(Math.abs(new T.Box3().setFromObject(foot, true).min.y - world(p)[1]) < 0.01)
  }
})

test('On stairs the contact shadows separate vertically and lift off with the boots', (t) => {
  const { scene, player } = model(t, 1)
  const actor = scene.getObjectByName('Thigh').parent
  const contacts = actor.children.filter((child) => child.material?.transparent)
  assert.equal(contacts.length, 2)
  const base = point(321, 829), top = point(201, 682, 104)
  const stride = distance(base, top) / 130
  let separation = 0
  const lifted = new Set()
  for (let frame = 0; frame <= 130; frame++) {
    player.update(mix(base, top, frame / 130), top, frame ? stride : 0, false, frame / 60, 1 / 60)
    if (frame < 20) continue
    assert.ok(contacts.every((shadow) => shadow.visible))
    for (const shadow of contacts) {
      if (shadow.material.opacity < 0.01) lifted.add(shadow)
    }
    separation = Math.max(separation, Math.abs(contacts[0].position.y - contacts[1].position.y))
  }
  assert.ok(separation > 8)
  assert.equal(lifted.size, 2)
})

test('The library climb holds a boot and a grip on ascent, pause and reversal', (t) => {
  const { scene, player } = model(t, locations.library.playerScale, 'library')
  const boots = scene.getObjectsByProperty('name', 'Boot')
  const hands = scene.getObjectsByProperty('name', 'Hand')
  let previous,
    clock = 0
  function sample(beat, direction) {
    const p = mix(ladderFoot, ladderTop, (beat + 1) / 23)
    const goal = direction === 0 ? null : direction > 0 ? ladderTop : ladderFoot
    player.update(p, goal, previous ? distance(p, previous) : 0, false, (clock += 1 / 60), 1 / 60)
    previous = p
    scene.updateMatrixWorld()
    return [
      ...boots.map((b) => b.localToWorld(new T.Vector3(0, -6, 7))),
      ...hands.map((h) => h.localToWorld(new T.Vector3(0, -5, 0))),
    ]
  }
  let before = sample(0.25, 1)
  const ascent = []
  ascent[5] = before
  for (let i = 6; i <= 355; i++) {
    const now = sample(i / 20, 1)
    const delta = now.map((v, j) => v.distanceTo(before[j]))
    assert.ok(Math.min(...delta.slice(0, 2)) < 0.001, 'boot slip at ' + i)
    assert.ok(Math.min(...delta.slice(2)) < 0.001, 'grip slip at ' + i)
    const support = now[delta[0] < delta[1] ? 0 : 1]
    const rung = (support.y * 18) / galleryHeight
    assert.ok(Math.abs(rung - Math.round(rung)) < 1e-5)
    ascent[i] = now
    before = now
  }
  for (let i = 354; i > 188; i--) sample(i / 20, -1)
  const mid = sample(9.4, -1)
  for (let i = 0; i < 90; i++) {
    const now = sample(9.4, 0)
    now.forEach((v, j) => assert.ok(v.distanceTo(mid[j]) < 0.001))
  }
  for (let i = 187; i >= 5; i--) {
    const down = sample(i / 20, -1)
    const up = ascent[i]
    up.forEach((v, j) => assert.ok(v.distanceTo(down[j]) < 0.001))
  }
})

test('The beekeeper’s veil follows the head and comes off without changing the face or coat', (t) => {
  const { scene, player } = model(t, 1)
  const head = scene.getObjectByName('Elias')
  const face = head.geometry
  const eyes = scene.getObjectByName('Eyes')
  const p = point(449, 781)
  player.headwear(null)
  assert.equal(scene.getObjectByName('Straw hat'), undefined)
  player.headwear('veil')
  const hat = scene.getObjectByName('Straw hat')
  const net = hat.getObjectByName('Black net')
  assert.equal(hat.parent, head)
  assert.equal(hat.material, head.material)
  assert.equal(hat.layers.isEnabled(1), true)
  assert.equal(net.layers.isEnabled(1), false)
  assert.equal(net.material.transparent, true)
  assert.equal(net.material.depthWrite, false)
  assert.ok(hat.geometry.attributes.position.array.every(Number.isFinite))
  assert.equal(hat.geometry.attributes.finishKind.count, hat.geometry.attributes.position.count)
  for (const coat of ['greatcoat', 'shirtsleeves', 'dinner-jacket']) {
    player.coat(coat)
    player.headwear('veil')
    player.update(p, null, 0, false, 2, 0.5)
    scene.updateMatrixWorld(true)
    assert.ok(hat.visible)
    assert.deepEqual(hat.matrixWorld, head.matrixWorld)
    assert.equal(head.geometry, face)
    assert.equal(eyes.parent, head)
    player.headwear(null)
    assert.equal(hat.visible, false)
  }
  assert.equal(scene.getObjectsByProperty('name', 'Straw hat').length, 1)
})

test('Elias eases into an inspection and lowers his hand in a wider arc', (t) => {
  const { scene, player } = model(t, 1)
  const p = point(404, 851)
  const torso = scene.getObjectByName('Elias').parent
  const hand = scene.getObjectsByProperty('name', 'Hand')[0]
  let time = 0
  function advance(frames, fps = 60) {
    for (let i = 0; i < frames; i++) {
      time += 1 / fps
      player.update(p, null, 0, false, time, 1 / fps)
    }
    return torso.worldToLocal(hand.getWorldPosition(new T.Vector3()))
  }
  const rest = advance(1, 2)
  player.study(true)
  const first = advance(1)
  const second = advance(1)
  assert.ok(first.distanceTo(rest) < 1 && second.distanceTo(first) > first.distanceTo(rest))
  const lifting = advance(8)
  const held = advance(80)
  assert.ok(held.y > lifting.y + 15)
  player.study(false)
  assert.ok(advance(1).distanceTo(held) < 1)
  const lowering = advance(10)
  assert.ok(Math.abs(lowering.y - lifting.y) < 4 && lowering.x < lifting.x - 3)
  assert.ok(advance(80).distanceTo(rest) < 1)
})

test('An interrupted inspection keeps its momentum across frame rates and stops on reduced motion', (t) => {
  function sequence(fps) {
    const { scene, player } = model(t, 1)
    const p = point(404, 851)
    const hand = scene.getObjectsByProperty('name', 'Hand')[0]
    const step = (frame) => player.update(p, null, 0, false, frame / fps, 1 / fps)
    player.update(p, null, 0, false, 0, 0.5)
    player.study(true)
    const points = []
    for (let i = 1; i <= fps / 2; i++) {
      step(i)
      if (i % (fps / 30) === 0) points.push(hand.getWorldPosition(new T.Vector3()))
      if (i === fps * 2 / 15) player.study(false)
      if (i === fps * 4 / 15) player.study(true)
    }
    player.reduceMotion(true)
    step(fps / 2 + 1)
    assert.ok(Math.abs(hand.parent.parent.rotation.x) < 0.1)
    return points
  }
  const slow = sequence(30)
  const fast = sequence(60)
  assert.ok(slow[4].y > slow[3].y && slow[7].y < slow[5].y)
  slow.forEach((point, i) => assert.ok(point.distanceTo(fast[i]) < 0.05))
})

test('The study gesture leaves space for the net and returns to the chin when bareheaded', (t) => {
  const { scene, player } = model(t, 1)
  const p = point(449, 781)
  const head = scene.getObjectByName('Elias')
  const hand = scene.getObjectsByProperty('name', 'Hand')[0]
  player.study(true)
  function clearance(id) {
    player.headwear(id)
    player.update(p, null, 0, false, 2, 0.5)
    scene.updateMatrixWorld(true)
    const local = head.matrixWorld.clone().invert().multiply(hand.matrixWorld)
    const up = new T.Vector3(0, 1, 0).applyQuaternion(head.getWorldQuaternion(new T.Quaternion()).invert())
    const fingers = hand.geometry.attributes.position
    const v = new T.Vector3()
    let radius = Infinity
    for (let i = 0; i < fingers.count; i++) {
      v.fromBufferAttribute(fingers, i).applyMatrix4(local)
      if (v.dot(up) > -6.6) radius = Math.min(radius, Math.hypot(v.x, v.z + 0.6))
    }
    return radius
  }
  const bare = clearance(null)
  assert.ok(bare < 12)
  const worn = clearance('veil')
  assert.ok(worn > 13.5 && worn < 17)
  assert.ok(Math.abs(clearance(null) - bare) < 0.2)
})

test('The watch bench leaves Tom’s face clear through the count, with both boots planted', (t) => {
  const scale = locations.watch.playerScale
  const { scene, player } = model(t, scale, 'watch')
  const tom = cast.find((p) => p.id === 'tom')
  const update = tom.model(scene, tom, scale)
  const elias = scene.getObjectByName('Elias')
  const head = scene.getObjectByName('Torso').getObjectByName(tom.name)
  const watch = scene.getObjectByName('Open escapement')
  const boots = scene.getObjectsByProperty('name', 'Boot')
  assert.equal(boots.length, 2)
  const position = (part) => part.getWorldPosition(new T.Vector3())
  const faceX = (part) => part.localToWorld(new T.Vector3(0, 6, 0)).x
  player.face(tom.spot, tom.look)
  player.update(tom.spot, null, 0, false, 0, 0.5)
  const feet = boots.map(position)
  const ear = new T.Vector3(-10.85, 4.2, 0.2)
  player.attend(true)
  for (let i = 0; i < 480; i++) {
    if (i === 420) player.headwear('veil')
    const time = i / 30
    player.update(tom.spot, null, 0, false, time, 1 / 30)
    update(time, 1 / 30, tom.spot, true, {}, false)
    boots.forEach((boot, j) => assert.ok(position(boot).distanceTo(feet[j]) < 1e-5))
    if (i < 54) continue
    assert.ok(faceX(elias) - faceX(head) > (i >= 420 ? 20 : 17) * scale)
    assert.ok(head.worldToLocal(position(watch)).distanceTo(ear) < 1e-5)
  }
  player.attend(false)
  for (let i = 0; i < 36; i++) player.update(tom.spot, null, 0, false, 16 + i / 30, 1 / 30)
  assert.ok(Math.abs(scene.getObjectByName('Overcoat').rotation.z) < 0.05)
})

test('Only an equipped service watch adds a dial and draws the idle glance', (t) => {
  const { scene, player } = model(t, 1)
  const [right, left] = scene.getObjectsByProperty('name', 'Hand')
  const hand = left.geometry
  const bare = hand.drawRange.start
  assert.ok(bare > 0)
  assert.equal(hand.index.count - bare, right.geometry.index.count)
  const p = point(449, 781)
  player.face(p, point(428, 806))
  let time = 0
  function height() {
    time += 0.25
    player.update(p, null, 0, false, time, 0.25)
    return left.getWorldPosition(new T.Vector3()).y
  }
  while (time < 13.75) height()
  const rest = height()
  player.wrist('service-watch')
  assert.equal(hand.drawRange.start, 0)
  assert.ok(height() > rest + 20)
  const dial = new T.Vector3(1, 0, 0).transformDirection(left.matrixWorld)
  const eyes = scene.getObjectByName('Eyes').getWorldPosition(new T.Vector3())
  const sight = eyes.sub(left.getWorldPosition(new T.Vector3())).normalize()
  assert.ok(dial.dot(sight) > 0.5, 'Elias can see the face of his watch')
  assert.ok(dial.dot(new T.Vector3(0, sin, cos)) > 0.4, 'the player can read it too')

  player.coat('shirtsleeves')
  assert.equal(left.geometry, hand)
  assert.equal(hand.drawRange.start, 0)
  player.reduceMotion(true)
  assert.ok(Math.abs(height() - rest) < 3)
  player.reduceMotion(false)
  player.attend(true)
  assert.ok(Math.abs(height() - rest) < 3)
  player.attend(false)
  player.wrist(null)
  assert.equal(hand.drawRange.start, bare)
  assert.ok(Math.abs(height() - rest) < 3)
  player.wrist('badge')
  assert.equal(hand.drawRange.start, bare)
})

test('Elias leans over the watch and keeps his gaze on it until the wrist starts down', (t) => {
  const { scene, player } = model(t, 1)
  const left = scene.getObjectsByProperty('name', 'Hand')[1]
  const eyes = scene.getObjectByName('Eyes')
  const coat = scene.getObjectByName('Overcoat')
  const p = point(449, 781)
  player.face(p, point(428, 806))
  player.wrist('service-watch')
  player.update(p, null, 0, false, 12.75, 12.75)
  const rest = coat.rotation.x
  const previous = left.getWorldPosition(new T.Vector3())
  for (let i = 1; i <= 240; i++) {
    const time = 12.75 + i / 60
    player.update(p, null, 0, false, time, 1 / 60)
    const wrist = left.getWorldPosition(new T.Vector3())
    assert.ok(wrist.distanceTo(previous) < 4, 'continuous reach')
    previous.copy(wrist)
    if (time < 13.83 || time > 15.58) continue
    const toDial = wrist.sub(eyes.getWorldPosition(new T.Vector3())).normalize()
    const gaze = new T.Vector3(0, 0, 1).transformDirection(eyes.matrixWorld)
    assert.ok(gaze.dot(toDial) > 0.7)
    assert.ok(coat.rotation.x > rest + 0.06)
  }
  assert.ok(Math.abs(coat.rotation.x - rest) < 0.025)
})

test('He knocks when he has stopped at the door, and not before: two short, one long', (t) => {
  const { scene, player } = model(t, 0.75)
  const hands = []
  scene.traverse((part) => part.name === 'Hand' && hands.push(part))
  const door = point(240, 316)
  let p = point(436, 385),
    time = 0,
    sounded = null
  const step = (moving) => {
    time += 1 / 60
    if (moving) {
      const next = mix(p, point(250, 343), 0.02)
      const gone = distance(p, next)
      p = next
      player.update(p, point(250, 343), gone, false, time, 1 / 60)
    } else {
      player.face(p, door)
      player.update(p, null, 0, false, time, 1 / 60)
    }
  }
  step(false)
  player.knock((at) => (sounded = [time, at]))
  for (let i = 0; i < 60; i++) step(true)
  assert.equal(sounded, null, 'he is still on his way')
  const reach = []
  for (let i = 0; i < 300; i++) {
    step(false)
    scene.updateMatrixWorld(true)
    const q = new T.Vector3(...world(p))
    reach.push(Math.max(...hands.map((hand) => hand.getWorldPosition(new T.Vector3()).y - q.y)))
  }
  assert.ok(sounded && sounded[1] > 0.3)
  const peak = Math.max(...reach),
    rest = reach.at(-1)
  assert.ok(peak > rest + 15, 'a hand goes up, and comes down again: ' + peak + ' ' + rest)
  // With motion reduced it is only heard.
  player.reduceMotion(true)
  sounded = null
  player.knock((at) => (sounded = at))
  assert.equal(sounded, 0)
})

test('At the Foley door the three blows land on the same panel, then he listens without stepping', (t) => {
  const { scene, player } = model(t, 1, 'foley')
  const p = point(250, 343)
  const origin = new T.Vector3(...world(p))
  player.face(p, point(240, 316))
  player.update(p, null, 0, false, 0, 1)
  player.attend(true)
  player.wrist('service-watch')
  const [, hand] = scene.getObjectsByProperty('name', 'Hand')
  const head = scene.getObjectByName('Elias')
  const boots = scene.getObjectsByProperty('name', 'Boot')
  const planted = boots.map((boot) => boot.getWorldPosition(new T.Vector3()))
  const poses = new Map()
  let cue
  player.knock((at) => (cue = at))
  for (let i = 1; i <= 300; i++) {
    player.update(p, null, 0, false, i / 60, 1 / 60)
    if (![1, 33, 39, 44, 62, 80, 181, 300].includes(i)) continue
    const fist = hand.localToWorld(new T.Vector3(0, -5, 0)).sub(origin)
    const ear = head.getWorldPosition(new T.Vector3()).sub(origin)
    poses.set(i, { fist, ear })
    boots.forEach((boot, j) => assert.ok(boot.getWorldPosition(new T.Vector3()).distanceTo(planted[j]) < 0.01))
  }
  assert.equal(cue, 0.55)
  const first = poses.get(33).fist
  for (const i of [33, 44, 80]) {
    const { fist, ear } = poses.get(i)
    assert.ok(fist.x < ear.x - 17, 'knuckles visible past his head')
    assert.ok(fist.distanceTo(first) < 1.2, 'all three taps meet the same patch of wood')
  }
  assert.ok(poses.get(39).fist.z > first.z + 6)
  assert.ok(poses.get(62).fist.z > poses.get(39).fist.z + 4)
  assert.ok(poses.get(181).fist.y < first.y - 30)
  assert.ok(poses.get(181).ear.z < poses.get(1).ear.z - 8)
  assert.ok(poses.get(300).ear.z > poses.get(181).ear.z + 8)
})

test('The Foley glove covers his watch, clears his wrist for the remembered knock and stays off in reduced motion', (t) => {
  const { scene, player } = model(t, 1, 'foley')
  const p = point(250, 343)
  player.face(p, point(240, 316))
  player.attend(true)
  player.wrist('service-watch')
  player.update(p, null, 0, false, 0, 1)
  const [, hand] = scene.getObjectsByProperty('name', 'Hand')
  const glove = scene.getObjectByName('Foley glove')
  const head = scene.getObjectByName('Elias')
  assert.equal(hand.material, glove.material)
  assert.equal(glove.visible, false)
  let time = 0
  for (const wet of [false, true]) {
    player.knock(null, wet)
    for (let i = 1; i <= 150; i++) {
      time += 1 / 60
      player.update(p, null, 0, false, time, 1 / 60)
      assert.notEqual(hand.visible, glove.visible)
      if (i === 33 || i === 44) assert.ok(glove.visible)
      if (wet && i === 62) {
        const mouth = head.localToWorld(new T.Vector3(1, 1.8, 7.6))
        assert.ok(glove.localToWorld(new T.Vector3(0, -7, 1.7)).distanceTo(mouth) < 2)
      }
      if (i === 80) assert.equal(hand.visible, wet)
    }
    assert.ok(hand.visible && hand.geometry.drawRange.start === 0)
  }
  player.reduceMotion(true)
  player.knock(null, true)
  player.update(p, null, 0, false, time + 0.5, 0.5)
  assert.ok(hand.visible && !glove.visible)
})

test('The three night keys swing independently from a fixed ring and settle without stretching', (t) => {
  const { scene, player } = model(t, 1, 'hall')
  const keys = scene.getObjectByName('Porter keys')
  const { position, normal } = keys.geometry.attributes
  const rest = position.array.slice()
  const up = normal.array.slice()
  const blades = keyring(new Section(new T.Group(), keys.material, 'Pattern'))
  assert.equal(blades.length, 3)
  assert.equal(keys.children.length, 0)
  const p = point(380, 440), target = point(490, 468)
  const v = new T.Vector3()
  const directions = []
  for (let frame = 0; frame < 54; frame++) {
    player.update(p, target, 3.6, true, frame / 60, 1 / 60)
    assert.deepEqual(position.array.subarray(0, blades[0].first), rest.subarray(0, blades[0].first))
    const angles = []
    for (const { first, end, x, y, z } of blades) {
      const bow = new T.Vector3(x, y, z)
      for (let i = first; i < end; i += 21) {
        const radius = v.fromArray(rest, i).distanceTo(bow)
        const moved = v.fromArray(position.array, i).distanceTo(bow)
        assert.ok(Math.abs(radius - moved) < 0.00001)
      }
      const i = end - 3
      angles.push(Math.atan2(position.array[i] - x, y - position.array[i + 1]) - Math.atan2(rest[i] - x, y - rest[i + 1]))
    }
    directions.push(angles)
  }
  for (const [a, b] of [[0, 1], [1, 2], [0, 2]])
    assert.ok(directions.some((angles) => Math.abs(angles[a] - angles[b]) > 0.09))
  assert.notDeepEqual(normal.array, up)
  for (let i = 0; i < 150; i++) player.update(p, null, 0, false, 1 + i / 60, 1 / 60)
  assert.deepEqual(position.array, rest)
  assert.deepEqual(normal.array, up)
  const version = position.version
  player.update(p, null, 0, false, 3.6, 1 / 60)
  assert.equal(position.version, version)
  player.update(p, target, 4, true, 4, 1 / 30)
  assert.notDeepEqual(position.array, rest)
  player.reduceMotion(true)
  player.update(p, target, 4, true, 4.03, 1 / 30)
  assert.deepEqual(position.array, rest)
  player.setFacts({ nightKeys: 'signe' })
  assert.equal(keys.visible, false)
})

test('The scarf knots stay attached and the cut ends clear the rear belt slider through a sprint', (t) => {
  const { scene, player } = model(t, 1, 'hall')
  const mesh = scene.getObjectByName('Scarf')
  const p = point(420, 414), goal = point(512, 357)
  const { position } = mesh.geometry.attributes
  const hem = 14 * 11, tuft = (position.count - hem) / 11
  const root = new T.Vector3(), tip = new T.Vector3(), v = new T.Vector3()
  const lengths = []
  const slider = new T.Box3(new T.Vector3(-3.12, 1.5, -9.95), new T.Vector3(3.12, 6.57, -8.5))
  let gap = Infinity
  for (let frame = 0; frame < 300; frame++) {
    const run = frame >= 60 && frame < 180
    player.update(p, run ? goal : null, run ? 3.6 : 0, run, frame / 60, 1 / 60)
    mesh.updateMatrix()
    for (let i = 0; i < 11; i++) {
      const knot = hem + i * tuft
      root.fromBufferAttribute(position, i)
      tip.fromBufferAttribute(position, knot + tuft - 1)
      assert.ok(v.fromBufferAttribute(position, knot).distanceTo(root) < .2)
      if (frame === 0) lengths.push(tip.distanceTo(root))
      assert.ok(Math.abs(tip.distanceTo(root) - lengths[i]) < 1e-4)
      for (let j = 0; j < tuft; j++) {
        v.fromBufferAttribute(position, knot + j).applyMatrix4(mesh.matrix)
        gap = Math.min(gap, slider.distanceToPoint(v))
      }
    }
  }
  assert.ok(gap > .25, 'clearance ' + gap)
  assert.ok(lengths[0] < lengths[10])
})

test('The scarf streams behind Elias and folds back without stretching its long edges', (t) => {
  const { scene, player } = model(t, 1, 'hall')
  const mesh = scene.getObjectByName('Scarf')
  const p = point(420, 414),
    destination = point(520, 364)
  const { position, normal } = mesh.geometry.attributes
  const rest = position.array.slice()
  const x = new T.Vector3(),
    y = new T.Vector3()
  const distanceAt = (i, j) => x.fromBufferAttribute(position, i).distanceTo(y.fromBufferAttribute(position, j))
  // The first eight rows are free. The fold that meets the collar stays pinned.
  const links = []
  for (let i = 0; i < 88; i++) {
    links.push([i, i + 11, distanceAt(i, i + 11), 0.0001])
    if (i % 11 < 10) links.push([i, i + 1, distanceAt(i, i + 1), 0.05])
  }
  let reach = 0
  for (let i = 0; i < 240; i++) {
    const run = i < 100
    if (i === 140) player.face(p, point(419, 470))
    if (i === 174) player.face(p, point(413, 330))
    player.update(p, run ? destination : null, run ? 3.6 : 0, run, i / 60, 1 / 60)
    for (const [a, b, initial, tolerance] of links) {
      const change = Math.abs(distanceAt(a, b) / initial - 1)
      assert.ok(change < tolerance, 'edge ' + a + ' to ' + b + ' changed by ' + change + ' at ' + i)
    }
    assert.deepEqual(position.array.subarray(88 * 3, 154 * 3), rest.subarray(88 * 3, 154 * 3))
    assert.ok(normal.array.every(Number.isFinite))
    const tip = x.fromBufferAttribute(position, 5).applyQuaternion(mesh.quaternion)
    reach = Math.max(reach, -tip.z)
  }
  assert.ok(reach > 18)
  player.update(p, null, 0, false, 5, 0.5)
  assert.deepEqual(position.array, rest)
})

test('The scarf holds its width through running turns and trails the stop at different frame rates', (t) => {
  const { scene, player } = model(t, 1, 'executive')
  const { position } = scene.getObjectByName('Scarf').geometry.attributes
  const a = new T.Vector3()
  const b = new T.Vector3()
  const width = (i) => a.fromBufferAttribute(position, i).distanceTo(b.fromBufferAttribute(position, i + 1))
  const rest = Array.from({ length: 88 }, (_, i) => width(i))
  const restingTip = position.getZ(5)
  const start = point(310, 295)
  for (const rate of [30, 60]) {
    player.update(start, null, 0, false, 0, 0.5)
    for (let frame = 0; frame < 4 * rate; frame++) {
      const t = frame / rate
      const heading = Math.PI * Math.floor(2 * t) + t
      const goal = point(start.x + 120 * Math.sin(heading), start.y + 50 * Math.cos(heading))
      const run = t < 2.5
      player.update(start, run ? goal : null, run ? 210 / rate : 0, run, t, 1 / rate)
      for (let i = 0; i < rest.length; i++) {
        if (i % 11 !== 10) assert.ok(Math.abs(width(i) / rest[i] - 1) < 0.05)
      }
      // The fringe is still moving a fifth of a second after braking.
      if (frame === Math.round(rate * 2.7)) assert.ok(position.getZ(5) < -8)
    }
    assert.ok(Math.abs(position.getZ(5) - restingTip) < 0.04)
  }
})

test('The loose end settles on the ladder, and reduced motion clears any stored swing', (t) => {
  const { scene, player } = model(t, 1, 'library')
  const { position } = scene.getObjectByName('Scarf').geometry.attributes
  const rest = position.array.slice()
  const p = point(228, 842)
  for (let i = 0; i < 58; i++) player.update(p, ladderFoot, 3, true, i / 60, 1 / 60)
  assert.notDeepEqual(position.array, rest)
  const halfway = mix(ladderFoot, ladderTop, 0.5)
  player.update(halfway, ladderTop, 0.7, false, 1, 1 / 60)
  assert.notDeepEqual(position.array, rest)
  for (let i = 0; i < 120; i++) player.update(halfway, ladderTop, 0.7, false, 1 + i / 60, 1 / 60)
  assert.deepEqual(position.array, rest)
  for (let i = 0; i < 30; i++) player.update(p, ladderFoot, 2, true, 3 + i / 60, 1 / 60)
  assert.notDeepEqual(position.array, rest)
  player.reduceMotion(true)
  for (let i = 0; i < 20; i++) {
    player.update(p, ladderFoot, 3, true, 4 + i / 60, 1 / 60)
    assert.deepEqual(position.array, rest)
  }
})

test('A first step straight onto the ladder supplies the floor and sound checks with a fresh location', (t) => {
  const { player } = model(t, 1, 'library')
  let previous = ladderTop
  let count = player.update(previous, null, 0, false, 0, 0.5)
  for (const goal of [ladderFoot, ladderTop]) {
    const start = previous
    let steps = 0
    for (let i = 1; i <= 240; i++) {
      const p = mix(start, goal, i / 240)
      const next = player.update(p, goal, distance(p, previous), false, i / 60, 1 / 60)
      if (next !== count && i < 240) {
        const contact = player.footfall
        assert.ok(contact)
        assert.equal(contact.h, p.h)
        assert.ok(Number.isFinite(contact.yaw))
        assert.equal(wetFloor('library', contact), false)
        steps++
      }
      previous = p
      count = next
    }
    assert.equal(steps, 21)
  }
})

test('Elias reaches the painted fourth-floor button with an extended finger and then releases it', (t) => {
  const { scene, player } = model(t, locations.hall.playerScale, 'hall')
  const { spot, look } = locations.hall.doors.find((door) => door.elevator)
  const hand = scene.getObjectsByProperty('name', 'Hand')[0]
  const { position, normal } = hand.geometry.attributes
  let time = 0
  player.face(spot, point(2 * spot.x - look.x, 2 * spot.y - look.y))
  player.update(spot, null, 0, false, time, 0.5)
  const idle = position.array.slice()
  player.press()
  for (let f = 1; f <= 100; f++) {
    player.update(spot, null, 0, false, (time += 1 / 60), 1 / 60)
    assert.ok(position.array.every(Number.isFinite) && normal.array.every(Number.isFinite))
    if (f === 28) {
      scene.updateMatrixWorld(true)
      const v = new T.Vector3()
      let closest = Infinity
      for (let i = 0; i < position.count; i++) {
        hand.localToWorld(v.fromBufferAttribute(position, i))
        const x = v.x + 512
        const y = v.z * sin + 700 - v.y * cos
        closest = Math.min(closest, Math.hypot(x - 903.3, y - 165))
      }
      assert.ok(closest < 1.6, 'gap to call button ' + closest)
      assert.ok(Math.min(...position.array.filter((_, i) => i % 3 === 1)) < -9)
    }
  }
  assert.deepEqual(position.array, idle)
  player.reduceMotion(true)
  player.press()
  for (let f = 0; f < 60; f++) player.update(spot, null, 0, false, (time += 1 / 60), 1 / 60)
  assert.deepEqual(position.array, idle)
})

test('The trouser break follows each shoe without pulling the knee or retaining a previous bend', (t) => {
  const { scene, player } = model(t, 1)
  const boots = scene.getObjectsByProperty('name', 'Boot')
  const legs = boots.map(foot => {
    const { position, normal } = foot.parent.geometry.attributes
    const rest = position.clone()
    const toe = [], heel = []
    for (let i = 0; i < rest.count; i++) {
      if (rest.getY(i) > -19) continue
      if (rest.getZ(i) > 4) toe.push(i)
      if (rest.getZ(i) < -4) heel.push(i)
    }
    assert.ok(toe.length && heel.length)
    return { foot, position, normal, rest, toe, heel, range: 0 }
  })
  const at = point(512, 700)
  player.face(at, point(512, 720))
  let time = 0
  const stride = () => {
    at.y += sin * 2.8
    player.update(at, null, 2.8, true, (time += 1 / 60), 1 / 60)
  }
  for (let frame = 0; frame < 80; frame++) {
    stride()
    for (const leg of legs) {
      const { foot, position, normal, rest, toe, heel } = leg
      const pitch = new T.Vector3(0, 0, 1).applyQuaternion(foot.quaternion).y
      assert.ok(normal.array.every(Number.isFinite))
      const lift = i => position.getY(i) - rest.getY(i)
      for (let i = 0; i < rest.count; i++) {
        assert.ok(Math.abs(lift(i)) < 1.6)
        if (rest.getY(i) > -12) {
          assert.equal(lift(i), 0)
          assert.equal(position.getZ(i), rest.getZ(i))
        }
      }
      if (Math.abs(pitch) > 0.1) {
        assert.ok(toe.every(i => pitch * lift(i) > 0))
        assert.ok(heel.every(i => pitch * lift(i) < 0))
      }
      leg.range = Math.max(leg.range, Math.abs(lift(toe[0])))
    }
  }
  for (const leg of legs) assert.ok(leg.range > 0.6)
  for (const pair of ['skates', 'orchard-boots']) {
    player.footwear(pair)
    const tucked = legs.map(leg => leg.position.array.slice())
    for (let frame = 0; frame < 16; frame++) stride()
    legs.forEach(({ position }, i) => assert.deepEqual(position.array, tucked[i]))
    player.footwear('shoes')
    for (const { position, rest } of legs) assert.deepEqual(position.array, rest.array)
  }
})

test('A change of shoes preserves both ankle joints, shares the coat material and frees the old pair', (t) => {
  const { scene, player } = model(t, 1)
  const boots = scene.getObjectsByProperty('name', 'Boot')
  const original = boots[0].geometry.attributes.position.array.slice()
  const trouser = boots[0].parent.geometry.attributes.position.array.slice()
  const material = boots[0].material
  let retired = 0
  const shapes = new Set()
  for (const id of ['skates', 'orchard-boots', 'shoes']) {
    for (const boot of boots) boot.geometry.addEventListener('dispose', () => retired++)
    player.footwear(id)
    const pair = boots.map(foot => foot.geometry)
    player.footwear(id)
    shapes.add(pair[0].attributes.position.count)
    if (id !== 'shoes') assert.notDeepEqual(boots[0].parent.geometry.attributes.position.array, trouser)
    for (const [i, foot] of boots.entries()) {
      assert.equal(foot, scene.getObjectsByProperty('name', 'Boot')[i])
      assert.equal(foot.material, material)
      assert.equal(foot.geometry, pair[i])
      const { attributes, index } = foot.geometry
      assert.ok(attributes.finishKind)
      for (const attr of Object.values(attributes)) {
        assert.equal(attr.count, attributes.position.count)
        assert.ok(attr.array.every(Number.isFinite))
      }
      assert.ok(index.array.every(j => j < attributes.position.count))
    }
  }
  assert.equal(shapes.size, 3)
  assert.equal(retired, 6)
  player.footwear(undefined)
  assert.deepEqual(boots[0].geometry.attributes.position.array, original)
  assert.deepEqual(boots[0].parent.geometry.attributes.position.array, trouser)
})

for (const pair of ['orchard-boots', 'skates']) {
  test(pair + ' keeps the sole planted and the cuff on the shin through the entire stride', (t) => {
    const { scene, player } = model(t, 1)
    player.footwear(pair)
    const boots = scene.getObjectsByProperty('name', 'Boot')
    const at = point(512, 700)
    player.face(at, point(512, 720))
    const sample = new T.Vector3()
    const localBind = new T.Vector3()
    const bind = boots.map(foot => foot.geometry.attributes.position.clone())
    for (let frame = 0; frame < 120; frame++) {
      at.y += sin * 1.95
      player.update(at, null, 1.95, false, frame / 60, 1 / 60)
      scene.updateMatrixWorld()
      let floor = Infinity
      for (const [j, foot] of boots.entries()) {
        const local = foot.geometry.attributes.position
        for (let i = 0; i < local.count; i++) {
          sample.fromBufferAttribute(local, i)
          if (bind[j].getY(i) >= 7.8) {
            sample.applyQuaternion(foot.quaternion)
            assert.ok(sample.distanceTo(localBind.fromBufferAttribute(bind[j], i)) < 0.00001)
          } else if (bind[j].getY(i) <= 0) {
            assert.equal(sample.y, bind[j].getY(i))
            floor = Math.min(floor, sample.applyMatrix4(foot.matrixWorld).y)
          }
        }
      }
      assert.ok(Math.abs(floor) < 0.2, 'floor at frame ' + frame + ' was ' + floor)
    }
    player.reduceMotion(true)
    player.update(at,null,0,false,3,1)
    scene.updateMatrixWorld()
    for (const foot of boots) {
      assert.ok(Math.abs(new T.Box3().setFromObject(foot, true).min.y) < 0.01)
    }
  })
}

test('Only a loaded skate scores the rink, and reduced motion clears the marks', (t) => {
  const scale = locations.rink.playerScale
  const { scene, player } = model(t, scale, 'rink')
  const cuts = scene.getObjectByName('Elias blade cuts')
  const p = point(220, 320)
  const end = point(460, 320)
  player.face(p, end)
  const dt = 1 / 60
  const stride = 117 * scale * dt
  let time = 0
  function cross(frames) {
    for (let i = 0; i < frames; i++) {
      p.x += stride
      time += dt
      player.update(p, end, stride, false, time, dt)
    }
  }
  cross(30)
  assert.equal(cuts.visible, false)
  player.footwear('skates')
  cross(112)
  assert.equal(cuts.visible, true)
  const { position, cut } = cuts.geometry.attributes
  const count = cuts.geometry.drawRange.count / 6
  // The returning foot leaves a gap, with a brief overlap between strokes.
  assert.ok(count > 90 && count < 150)
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(cut.array.every(Number.isFinite))
  for (let i = 0; i < count * 4; i += 4) {
    assert.ok(cut.getX(i + 2) > cut.getX(i))
    assert.ok(Math.abs(position.getX(i) - position.getX(i + 2)) < 6)
    assert.ok(Math.abs(position.getZ(i) - position.getZ(i + 2)) < 6)
  }
  player.reduceMotion(true)
  cross(3)
  assert.equal(cuts.visible, false)
  assert.equal(cuts.geometry.drawRange.count, 0)
  player.reduceMotion(false)
  cross(1)
  assert.equal(cuts.visible, false)
  cross(20)
  assert.equal(cuts.visible, true)
  player.update(p, null, 0, false, time + 2, dt)
  assert.equal(cuts.visible, false)
})

test('Outfit changes reuse the joints, release old cloth and restore the greatcoat', (t) => {
  const { scene, player } = model(t, 1)
  const body = scene.getObjectByName('Overcoat')
  const scarf = scene.getObjectByName('Scarf')
  const keys = scene.getObjectByName('Porter keys')
  const parts = ['Overcoat', 'Sleeve', 'Cuff', 'Vent'].flatMap(name => scene.getObjectsByProperty('name', name))
  const original = parts.map(part => part.geometry.attributes.position.array.slice())
  const colors = parts.map(part => part.geometry.attributes.color.array.slice())
  const hands = scene.getObjectsByProperty('name', 'Hand').map(hand => hand.geometry)
  assert.equal(parts.length, 7)
  player.setFacts({ nightKeys: 'signe' })
  player.lapel('committee-button')
  let disposed = 0
  for (const id of ['dinner-jacket', 'shirtsleeves', 'greatcoat']) {
    for (const part of parts) part.geometry.addEventListener('dispose', () => disposed++)
    player.coat(id)
    const geometry = parts.map(part => part.geometry)
    const pinned = body.geometry.drawRange.count
    player.lapel(null)
    assert.ok(body.geometry.drawRange.count < pinned)
    player.lapel('committee-button')
    assert.equal(body.geometry.drawRange.count, pinned)
    player.coat(id)
    assert.equal(scarf.visible, id === 'greatcoat')
    assert.equal(keys.visible, false)
    assert.equal(scene.getObjectByName('Overcoat'), body)
    for (const [i, part] of parts.entries()) {
      assert.equal(part.geometry, geometry[i])
      assert.equal(part.material, body.material)
      const { attributes, index } = part.geometry
      for (const attr of Object.values(attributes)) {
        assert.equal(attr.count, attributes.position.count)
        assert.ok(attr.array.every(Number.isFinite))
      }
      assert.ok(index.array.every(j => j < attributes.position.count))
      if (id === 'dinner-jacket' && part.name === 'Sleeve') {
        assert.notDeepEqual(attributes.color.array, colors[i])
      } else if (id === 'greatcoat') assert.deepEqual(attributes.position.array, original[i])
      else assert.notDeepEqual(attributes.position.array, original[i])
    }
    for (const [i, hand] of scene.getObjectsByProperty('name', 'Hand').entries()) {
      assert.equal(hand.geometry, hands[i])
    }
  }
  assert.equal(disposed, 21)
  player.setFacts({ nightKeys: 'elias' })
  player.coat('dinner-jacket')
  assert.equal(keys.visible, true)
  player.coat(undefined)
  assert.equal(scarf.visible, true)
})

test('Shirtsleeves tuck into the trousers and the cuffs expose skin without changing the hand rig', (t) => {
  const { scene, player } = model(t, 1, 'stairs')
  const cuffs = scene.getObjectsByProperty('name', 'Cuff')
  const panels = scene.getObjectsByProperty('name', 'Vent')
  const hands = scene.getObjectsByProperty('name', 'Hand')
  const keys = scene.getObjectByName('Porter keys')
  const issued = keys.position.clone()
  player.setFacts({ nightKeys: 'elias' })
  player.coat('shirtsleeves')
  assert.equal(keys.visible, true)
  assert.ok(keys.position.x > issued.x)
  for (const [i, cuff] of cuffs.entries()) {
    const { finishKind, position } = cuff.geometry.attributes
    let exposed = 0
    for (let j = 0; j < position.count; j++) {
      if (position.getY(j) < -16 && finishKind.getZ(j) === 0 && finishKind.getY(j) === 0) exposed++
    }
    assert.ok(exposed > 0)
    assert.equal(hands[i].parent, cuff)
    assert.equal(panels[i].parent.name, 'Thigh')
  }
  const base = point(268, 749), top = point(342, 738, 51)
  const cloth = panels.map((panel) => panel.geometry.attributes.position.array.slice())
  player.update(base, top, 0, false, 0, 1 / 60)
  const before = panels.map((panel) => panel.getWorldPosition(new T.Vector3()))
  for (let i = 1; i <= 36; i++) {
    player.update(mix(base, top, i / 36), top, distance(base, top) / 36, false, i / 60, 1 / 60)
  }
  for (const [i, panel] of panels.entries()) {
    assert.deepEqual(panel.geometry.attributes.position.array, cloth[i])
    assert.ok(panel.getWorldPosition(new T.Vector3()).distanceTo(before[i]) > 10)
  }
  player.coat('dinner-jacket')
  for (const panel of panels) assert.equal(panel.parent.name, 'Overcoat')
  player.coat('greatcoat')
  assert.deepEqual(keys.position, issued)
})

test('The short jacket hem stays joined to the waist through the stair climb', (t) => {
  const { scene, player } = model(t, 1, 'stairs')
  player.coat('dinner-jacket')
  const body = scene.getObjectByName('Overcoat')
  const panels = scene.getObjectsByProperty('name', 'Vent')
  const waist = body.geometry.attributes.position
  const seam = []
  for (let i = 0; i < waist.count; i++) {
    if (waist.getY(i) === 1) seam.push(new T.Vector3().fromBufferAttribute(waist, i))
  }
  const vertex = new T.Vector3()
  const base = point(268, 749), top = point(342, 738, 51)
  for (let frame = 0; frame <= 64; frame++) {
    player.update(mix(base, top, frame / 64), top, frame ? distance(base, top) / 64 : 0, false, frame / 60, 1 / 60)
    for (const panel of panels) {
      const hem = panel.geometry.attributes.position
      for (let i = hem.count - 22; i < hem.count; i++) {
        vertex.fromBufferAttribute(hem, i)
        assert.ok(seam.some(p => p.distanceTo(vertex) < 0.001), 'open waist at frame ' + frame)
      }
    }
  }
})

test('The tread stays inside the two original contact pads with a recessed channel between ribs', (t) => {
  const { scene, player } = model(t, 1)
  for (const pair of ['shoes', 'skates', 'shoes']) {
    player.footwear(pair)
    if (pair === 'skates') continue
    for (const foot of scene.getObjectsByProperty('name', 'Boot')) {
      const p = foot.geometry.attributes.position
      for (const [z, w, d] of [[-1.71, 4.01, 4.31], [8.14, 4.43, 5.22]]) {
        let rim = 0, tread = 0, channel = 0
        for (let i = 0; i < p.count; i++) {
          const y = p.getY(i)
          assert.ok(y >= -6)
          if (y > -5.6 || Math.abs(p.getZ(i) - z) > d + 0.01) continue
          const r = Math.hypot(p.getX(i) / w, (p.getZ(i) - z) / d)
          if (y === -6) {
            assert.ok(r <= 1.00001)
            if (r > 0.99999) rim++
            if (r < 0.73) tread++
          } else if (r < 0.8) channel++
        }
        assert.ok(rim >= 22 && tread > 12 && channel > 12)
      }
    }
  }
})

test('Each half of the greatcoat clears the heel through takeoff and full sprint', (t) => {
  const { scene, player } = model(t, 1)
  const vents = scene.getObjectsByProperty('name', 'Vent')
  const boots = scene.getObjectsByProperty('name', 'Boot')
  const p = point(512, 700), goal = point(512, 400)
  const triangle = new T.Triangle(), closest = new T.Vector3(), heel = new T.Vector3()
  player.face(p, goal)
  for (let frame = 0; frame < 68; frame++) {
    player.update(p, goal, 224 / 60, true, frame / 60, 1 / 60)
    scene.updateMatrixWorld(true)
    for (const [i, vent] of vents.entries()) {
      // A sphere inside the heel block. Compare to the faces themselves,
      // since the heel can slip between rows of the vent mesh.
      heel.set(0, -1.7, -1.8).applyMatrix4(boots[i].matrixWorld)
      vent.worldToLocal(heel)
      const { attributes, index } = vent.geometry
      for (let j = 0; j < index.count; j += 3) {
        triangle.setFromAttributeAndIndices(attributes.position, index.getX(j), index.getX(j + 1), index.getX(j + 2))
        triangle.closestPointToPoint(heel, closest)
        assert.ok(closest.distanceToSquared(heel) > 4 * 4, 'Heel ' + i + ' at frame ' + frame)
      }
    }
  }
})

// Subtract a reduced-motion run at the same joint poses to isolate the
// extra swing from the panel's normal motion with the thigh and heel.
function compareVents(t) {
  const moving = model(t, 1)
  const still = model(t, 1)
  still.player.reduceMotion(true)
  const panels = ({ scene }) => scene.getObjectsByProperty('name', 'Vent')
  const tails = panels(moving), resting = panels(still)
  const gap = (i) => {
    const a = tails[i].geometry.attributes.position
    const b = resting[i].geometry.attributes.position
    let farthest = 0
    for (let j = 0; j < a.count; j++)
      farthest = Math.max(farthest, Math.abs(a.getZ(j) - b.getZ(j)))
    return farthest
  }
  return { moving, still, gap }
}

test('The greatcoat trails a sprint, settles after braking and drops its swing in reduced motion', (t) => {
  const { moving, still, gap } = compareVents(t)
  const p = point(512, 700), goal = point(512, 400)
  for (const { player } of [moving, still]) player.face(p, goal)
  for (let frame = 0; frame < 160; frame++) {
    const running = frame < 60 || frame >= 130
    if (frame === 153) moving.player.reduceMotion(true)
    for (const { player } of [moving, still])
      player.update(p, running ? goal : null, running ? 224 / 60 : 0, running, frame / 60, 1 / 60)
    for (const side of [0, 1]) {
      if (frame === 59) assert.ok(gap(side) > 4 && gap(side) < 9)
      if (frame === 70) assert.ok(gap(side) > 1 && gap(side) < 4)
      if (frame === 80) assert.ok(gap(side) > .1 && gap(side) < 1)
      if (frame === 120 || frame === 153) assert.equal(gap(side), 0)
    }
  }
})

test('Turning in place lifts just the outside vent on either side', (t) => {
  for (const side of [-1, 1]) {
    const { moving, still, gap } = compareVents(t)
    const p = point(512, 700), goal = point(512 + side * 200, 700)
    for (const { player } of [moving, still]) {
      player.face(p, point(512, 400))
      player.update(p, null, 0, false, 0, .5)
      for (let i = 1; i <= 12; i++) player.update(p, goal, 0, false, i / 60, 1 / 60)
    }
    const outside = side < 0 ? 0 : 1
    assert.ok(gap(outside) > 3)
    assert.equal(gap(1 - outside), 0)
  }
})

test('The stitched binding stays close to both moving greatcoat hems as the porter brakes', (t) => {
  const { scene, player } = model(t, 1)
  const thread = new T.Color(0xeeb369)
  const panels = scene.getObjectsByProperty('name', 'Vent').map(({ geometry }) => {
    const { position, color } = geometry.attributes
    const seam = []
    for (let i = 0; i < position.count; i++) {
      const k = color.getX(i) / thread.r
      if (Math.abs(color.getY(i) - k * thread.g) < 1e-5 &&
          Math.abs(color.getZ(i) - k * thread.b) < 1e-5 && k > 0) seam.push(i)
    }
    assert.ok(seam.length >= 30)
    return { position, seam }
  })
  assert.equal(panels.length, 2)
  const p = point(512, 700), goal = point(512, 400)
  const threadPoint = new T.Vector3(), hemPoint = new T.Vector3()
  player.face(p, goal)
  for (let i = 0; i < 76; i++) {
    const run = i < 54
    player.update(p, run ? goal : null, run ? 224 / 60 : 0, run, i / 60, 1 / 60)
    for (const { position, seam } of panels) {
      for (const j of seam) {
        threadPoint.fromBufferAttribute(position, j)
        // Each 38-vertex row starts at the opening and ends inside the vent.
        hemPoint.fromBufferAttribute(position, j % 38)
        const gap = threadPoint.distanceTo(hemPoint)
        assert.ok(gap > 0.7 && gap < 2.5, 'Seam gap ' + gap + ' at ' + i)
      }
    }
  }
})

test('Scarf embroidery follows the silk through a sprint, a turn and the return to rest', (t) => {
  const { scene, player } = model(t, 1, 'hall')
  const scarf = scene.getObjectByName('Scarf')
  const thread = scarf.getObjectByName('Scarf embroidery')
  const cloth = scarf.geometry.attributes.position
  const trim = thread.geometry.attributes.position
  const rest = trim.array.slice()
  const triangle = new T.Triangle(), p = new T.Vector3(), hit = new T.Vector3()
  const start = point(420, 414)
  let travel = 0
  for (let frame = 0; frame < 156; frame++) {
    const run = frame < 100
    const goal = frame < 52 ? point(512, 357) : point(312, 390)
    player.update(start, run ? goal : null, run ? 3.6 : 0, run, frame / 60, 1 / 60)
    if (frame % 5) continue
    for (let i = 0; i < trim.count; i += 3) {
      p.fromBufferAttribute(trim, i)
      travel = Math.max(travel, Math.abs(p.z - rest[3 * i + 2]))
      let gap = Infinity
      const index = scarf.geometry.index.array
      for (let j = 0; j < 13 * 10 * 6; j += 3) {
        triangle.a.fromBufferAttribute(cloth, index[j])
        triangle.b.fromBufferAttribute(cloth, index[j + 1])
        triangle.c.fromBufferAttribute(cloth, index[j + 2])
        gap = Math.min(gap, triangle.closestPointToPoint(p, hit).distanceTo(p))
      }
      assert.ok(gap < 0.061, 'detached stitch ' + i)
    }
  }
  assert.ok(travel > 5)
  player.update(start, null, 0, false, 3, 0.5)
  assert.deepEqual(trim.array, rest)
})

test('The dinner jacket half belt follows the back folds and both buttons sit above it after changing coats', t => {
  const { scene, player } = model(t, 1)
  const body = scene.getObjectByName('Overcoat')
  const ray = new T.Ray(new T.Vector3(), new T.Vector3(0, 0, 1))
  const triangle = new T.Triangle(), hit = new T.Vector3()
  function layers(x) {
    const { attributes, index } = body.geometry
    ray.origin.set(x, 4.04, -18)
    const depths = []
    for (let i = 0; i < index.count; i += 3) {
      triangle.setFromAttributeAndIndices(attributes.position, index.getX(i), index.getX(i + 1), index.getX(i + 2))
      if (ray.intersectTriangle(triangle.a, triangle.b, triangle.c, false, hit) && hit.z < 0)
        depths.push(-hit.z)
    }
    return depths.sort((a, b) => b - a)
  }
  for (const coat of ['greatcoat', 'shirtsleeves']) {
    player.coat(coat)
    player.coat('dinner-jacket')
    for (const side of [-1, 1]) {
      for (const x of [1.2, 2.6, 4.1, 5.2]) {
        const [tab, wool] = layers(side * x)
        assert.ok(tab - wool > 0.2 && tab - wool < 0.5)
      }
      const [pearl, ...under] = layers(side * 6.63)
      assert.ok(pearl - under.at(-1) > 0.9 && pearl - under.at(-1) < 1.5)
    }
  }
})
