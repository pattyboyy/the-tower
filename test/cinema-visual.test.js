import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Scene, Texture, Vector3 } from 'three'
import { world } from '../src/navigation.js'
import { atmosphere } from '../src/atmosphere.js'
import { beacon, leader } from '../src/cinema.js'
import { placeContact } from '../src/contact-labels.js'
import { locations } from '../src/locations.js'
import { residentsIn } from '../src/npcs/residents.js'

test('Vera’s name leaves the Neon Passage door clear at overview scale', () => {
  const screen = { width: 920, height: 620 }
  const vera = { x: 373, head: 321, feet: 358, width: 118, height: 34, aisle: [359, 274] }
  const tag = placeContact(vera, screen, [])
  assert.equal(tag.pointer, 'up')
  assert.equal(tag.left + tag.tip, vera.x)
  assert.ok(tag.top > vera.feet && tag.top > 334)
  const hud = [{ top: 399, left: 310, right: 518, width: 208 }]
  const tight = placeContact(vera, screen, hud)
  assert.ok(tight.left > vera.aisle[0] && tight.top + vera.height < hud[0].top)
  assert.equal(placeContact({ ...vera, aisle: undefined }, screen, []).pointer, 'down')
})

test('The lighthouse, booth and stage agree on the frame and pause together', () => {
  const scene = new Scene()
  const room = locations.cinema
  const draw = atmosphere(scene, new Texture(), 'cinema', room)
  const film = scene.getObjectByName('Atmosphere • film')
  const reflected = scene.getObjectsByProperty('name', 'Atmosphere • reflectedFilm')
  const shafts = scene.getObjectsByProperty('name', 'Atmosphere • shaft')
  const lint = scene.getObjectByName('Atmosphere • filmLint')
  assert.equal(reflected.length, 2)
  assert.equal(shafts.length, 2)
  assert.equal(lint.material.stencilRef, 0)
  for (const surface of [film, lint, ...reflected]) {
    const u = surface.material.uniforms
    assert.equal(u.phase.value, leader)
    assert.equal(u.speed.value, 1)
    assert.equal(surface.material.stencilFuncMask, 1)
    assert.equal(u.time, film.material.uniforms.time)
  }
  function gain(t, reduce = false) {
    draw(t, room.doors[0].arrival, { illuminate() {} }, 2, reduce)
    return [...shafts, lint].map((m) => m.material.uniforms.amount.value)
  }
  const dim = gain(3.5)
  const bright = gain(5.05)
  assert.ok(beacon(5.05) > 0.98)
  assert.equal(bright.length, 3)
  for (const [i, value] of bright.entries()) assert.ok(value > dim[i] * 1.5)
  assert.deepEqual(gain(8, true), bright)
  assert.equal(film.material.uniforms.time.value, 5.05)
  assert.deepEqual(gain(3.5), dim)
})

test('Only the stage interrupts the beam and the shadow tracks the moving head', () => {
  const scene = new Scene()
  const root = new Group(),
    coat = new Group(),
    head = new Group()
  root.add(coat)
  coat.add(head)
  scene.add(root)
  head.name = 'Elias'
  coat.position.y = 56
  head.position.set(0, 41.15, 2.63)
  root.scale.setScalar(locations.cinema.playerScale)
  const draw = atmosphere(scene, new Texture(), 'cinema', locations.cinema)
  const spheres = scene.getObjectByName('Atmosphere • film').material.uniforms.obstruction.value
  function step(p) {
    root.position.set(...world(p))
    draw(5.05, p, { illuminate() {} }, 1, false)
    return spheres[0]
  }
  const stage = { x: 595, y: 451, h: 53 }
  const first = step(stage).clone()
  assert.ok(first.w > 0)
  const center = head.localToWorld(new Vector3(0, 6, 0))
  assert.ok(center.distanceTo(new Vector3(first.x, first.y, first.z)) < 1e-6)
  head.rotation.z = -0.47
  assert.ok(step(stage).x > first.x)
  assert.equal(step({ x: 138, y: 381, h: 129 }).w, 0)
  assert.equal(step({ x: 433, y: 464, h: 0 }).w, 0)
  assert.ok(step(stage).w > 0)
})

function cinemaSeat() {
  const scene = new Scene()
  const person = { ...residentsIn('cinema')[0] }
  const old = globalThis.document
  let update
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({
          canvas: {},
          createRadialGradient: () => ({ addColorStop() {} }),
          fillRect() {},
        }),
      }),
    }
    update = person.model(scene, person, locations.cinema.playerScale)
  } finally {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
  return { scene, update }
}

test('Vera keeps the red sleeve inside each cuff while she raises and lowers the booth key', () => {
  const { scene, update } = cinemaSeat()
  const sleeves = scene.getObjectsByProperty('name', 'Shoulder')
  const cuffs = scene.getObjectsByProperty('name', 'Forearm')
  assert.equal(sleeves.length, 2)
  const v = new Vector3()
  scene.userData.boothKeyAt = 1.5
  for (let i = 0; i <= 50; i++) {
    update(1.5 + i / 10, 0.1, { x: 433, y: 464, h: 0 }, false, {})
    scene.updateMatrixWorld(true)
    for (const [side, sleeve] of sleeves.entries()) {
      const local = cuffs[side].matrixWorld.clone().invert().multiply(sleeve.matrixWorld)
      const { position } = sleeve.geometry.attributes
      // Measure both terminal rings in the rotating cuff's own frame.
      for (let j = 0; j < 2 * 28; j++) {
        v.fromBufferAttribute(position, j).applyMatrix4(local)
        assert.ok(v.y < -14.42 && v.y > -17.1)
        assert.ok(Math.hypot(v.x / 3.08, v.z / 3.71) < 1, 'Sleeve at ' + i + ', side ' + side)
      }
    }
  }
})

test('Vera’s curls flex below the bow and settle back after the cut', () => {
  const { scene, update } = cinemaSeat()
  const tail = scene.getObjectByName('Ponytail')
  const { geometry } = tail
  const torso = tail.parent.parent
  const { position, normal } = geometry.attributes
  const rest = position.array.slice()
  const point = new Vector3()
  const pose = (time, held = false) => update(time, 1 / 30, { x: 433, y: 464, h: 0 }, false, {}, held)
  let left = 0, right = 0
  const previous = rest.slice()
  const check = (continuous) => {
    scene.updateMatrixWorld(true)
    const local = torso.matrixWorld.clone().invert().multiply(tail.matrixWorld)
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i)
      const dx = x - rest[3 * i]
      if (rest[3 * i + 1] >= -5) assert.equal(dx, 0)
      if (continuous) assert.ok(Math.abs(x - previous[3 * i]) < 1.85)
      assert.ok(geometry.boundingSphere.containsPoint(point.fromBufferAttribute(position, i)))
      point.applyMatrix4(local)
      if (point.y >= 22 && point.y < 34)
        assert.ok((point.x / 17.6) ** 2 + ((point.z - 0.26) / 12.1) ** 2 > 1, 'curl inside the yoke')
      assert.ok(Number.isFinite(normal.getY(i)))
      left = Math.min(left, dx)
      right = Math.max(right, dx)
    }
    previous.set(position.array)
  }
  for (let frame = 0; frame <= 90; frame++) {
    pose(6 + frame / 30)
    check(true)
  }
  assert.ok(left < -3 && right > 3)
  assert.deepEqual(position.array, rest)
  pose(6.68)
  assert.notDeepEqual(position.array, rest)
  pose(6.69, true)
  const still = position.array.slice()
  pose(7.32, true)
  assert.deepEqual(position.array, still)
  for (const start of [5.46, 28.8]) {
    scene.userData.boothKeyAt = start
    for (let frame = 0; frame <= 150; frame++) {
      scene.userData.offer = Math.max(0, 1 - frame / 20)
      pose(start + frame / 30)
      check(false)
    }
  }
})

test('Vera braces the carton through the laugh and reaches over its rim', () => {
  const { scene, update } = cinemaSeat()
  const hands = scene.getObjectsByProperty('name', 'Fingers')
  const tub = scene.getObjectByName('Striped carton')
  const tail = scene.getObjectByName('Ponytail')
  const vertex = new Vector3()
  const sample = (time, reduce = false) => {
    update(time, 1 / 30, { x: 433, y: 464, h: 0 }, false, {}, reduce)
    scene.updateMatrixWorld(true)
  }
  let lift = 0,
    sway = 0
  const ends = scene.getObjectsByProperty('name', 'Ribbon end')
  assert.equal(ends.length, 2)
  const previous = ends.map((end) => end.quaternion.clone())
  const anchors = ends.map((end) => end.position.clone())
  let spread = 0
  const last = tail.quaternion.clone()
  for (let i = 0; i <= 27 * 30; i++) {
    sample(i / 30)
    if (i) assert.ok(tail.quaternion.angleTo(last) < 0.21, 'sudden hair motion at ' + i)
    last.copy(tail.quaternion)
    for (const [side, end] of ends.entries()) {
      assert.equal(end.parent, tail.parent)
      assert.ok(end.position.equals(anchors[side]))
      if (i) assert.ok(end.quaternion.angleTo(previous[side]) < 0.21, 'ribbon jerk at ' + i)
      previous[side].copy(end.quaternion)
    }
    if (i >= 180 && i < 224) spread = Math.max(spread, ends[0].quaternion.angleTo(ends[1].quaternion))
    lift = Math.max(lift, tub.position.y)
    sway = Math.max(sway, tail.rotation.z)
    for (const [side, hand] of hands.entries()) {
      const local = tub.matrixWorld.clone().invert().multiply(hand.matrixWorld)
      const pos = hand.geometry.attributes.position
      const distances = Array(6).fill(Infinity)
      let digit = 0
      for (let j = 0; j < pos.count; j++) {
        if (j === hand.userData.digits[digit]) digit++
        vertex.fromBufferAttribute(pos, j).applyMatrix4(local)
        if (vertex.y < 0 || vertex.y > 14.62) continue
        const gap = Math.hypot(vertex.x, vertex.z) - (5.1 + 0.219 * vertex.y)
        distances[digit] = Math.min(distances[digit], side === 0 ? gap : Math.abs(gap))
      }
      if (side === 0)
        assert.ok(
          distances.every((n) => n > -0.18 && n < 0.29),
          'support at ' + i,
        )
      else
        assert.ok(
          distances.every((n) => n > 0.34),
          'rim at ' + i,
        )
    }
  }
  assert.ok(spread > 0.27, 'the ribbon opens after the startle')
  assert.ok(lift >= 54 && sway > 0.12)
  const still = (time) => {
    sample(time, true)
    return [tub, tail, ...ends].flatMap((m) => m.matrixWorld.toArray())
  }
  assert.deepEqual(still(2.53), still(6.49))
})

test('Five recessed lights follow the painted risers and leave passing feet in front', () => {
  const scene = new Scene()
  atmosphere(scene, new Texture(), 'cinema', locations.cinema)
  const lamps = scene.getObjectsByProperty('name', 'Atmosphere • aisleLight')
  assert.equal(lamps.length, 1)
  const [{ material, geometry }] = lamps
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(geometry.index.count, 30)
  const { position } = geometry.attributes
  assert.equal(position.count, 20)
  const corner = (i) => new Vector3().fromBufferAttribute(position, i)
  // Locate the glass three tenths of the way along each riser.
  const spots = [[634, 519], [643, 531], [651, 543], [660, 555], [667, 567]]
  for (const [i, [x, y]] of spots.entries()) {
    const j = i * 4
    const top = corner(j).lerp(corner(j + 1), 0.35)
    const bottom = corner(j + 3).lerp(corner(j + 2), 0.35)
    const glass = top.lerp(bottom, 6.7 / 18)
    assert.ok(glass.distanceTo(new Vector3(...world({ x, y, h: 0 }))) < 2)
  }
})
