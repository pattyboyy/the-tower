import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Scene, Vector3 } from 'three'
import { sin, cos } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import { residentsIn } from '../src/npcs/residents.js'

function performer(index) {
  const actor = residentsIn('lighting')[index]
  const scene = new Scene()
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const animate = actor.model(scene, actor, locations.lighting.playerScale)
    const pose = (time, reduced = false) => {
      animate(time, 1 / 60, actor.look, false, {}, reduced)
      scene.updateMatrixWorld(true)
    }
    const parts = (name) => scene.getObjectsByProperty('name', name)
    const position = (part) => part.getWorldPosition(new Vector3())
    const feet = () => parts('Shoe').map(position)
    return { scene, pose, parts, feet, animate }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}

test('Asta keeps both soles on the stage as her hand leaves the brim and she takes the seat', () => {
  const { scene, pose, feet, parts } = performer(0)
  const [body] = parts('Torso')
  const [hand, other] = parts('Fingers')
  const [lid] = parts('Lighting case')
  pose(6.5)
  const marks = feet()
  assert.ok(hand.position.y > 96)
  scene.userData.portraitStart = 6.5
  const previous = body.position.clone()
  for (let i = 0; i <= 420; i++) {
    pose(6.5 + i / 60)
    assert.deepEqual(feet(), marks)
    assert.ok(body.position.distanceTo(previous) < 1.1)
    previous.copy(body.position)
    if (i === 120) assert.ok(hand.position.y < 60)
    if (i === 240) {
      assert.ok(hand.position.y > 58 && other.position.y > 58)
      assert.ok(body.position.y > 29 && body.position.y < 33)
      assert.ok(Math.abs(body.position.z - lid.position.z) < 13)
    }
  }
  assert.ok(hand.position.y > 60 && other.position.y < 46)
})

test('A stopped take finishes an active stride and cannot trigger another flash', () => {
  const { scene, pose, feet, parts } = performer(1)
  const [camera] = parts('Twin lens camera')
  const [bulb] = parts('Camera flash')
  for (const start of [0.28, 2.19, 3.47, 5.82, 6.5, 7.52, 9.4, 11.95, 13.78, 16.17, 23.6, 30.5]) {
    scene.userData.portraitStart = null
    pose(start)
    if (start === 6.5) assert.ok(camera.position.y > 90)
    const initial = feet()
    scene.userData.portraitStart = start
    pose(start)
    assert.deepEqual(feet(), initial)
    for (const delay of [0.14, 0.45, 1.42, 1.8, 2.6, 3.7, 7.7]) {
      pose(start + delay)
      assert.equal(bulb.intensity, 0)
    }
    assert.ok(camera.position.y > 57 && camera.position.y < 63)
    for (const shoe of parts('Shoe')) assert.ok(Math.abs(shoe.position.y - 5.6) < 1e-6)
    const settled = feet()
    pose(start + 40)
    assert.deepEqual(feet(), settled)
  }
})

test('A saved release and reduced motion hold the seated drape and lowered camera', () => {
  for (const i of [0, 1]) {
    const { scene, parts, pose } = performer(i)
    scene.userData.portraitStart = -Infinity
    const [body] = parts('Torso')
    const snapshot = () => [
      ...body.geometry.attributes.position.array,
      ...parts('Fingers').flatMap((p) => p.matrixWorld.toArray()),
    ]
    pose(12.8, true)
    const settled = snapshot()
    if (i === 0) assert.ok(body.position.y < 33)
    else assert.ok(parts('Twin lens camera')[0].position.y < 63)
    for (const t of [15.33, 32.5, 79.93]) {
      pose(t, true)
      assert.deepEqual(snapshot(), settled)
    }
    pose(82)
    if (i === 0) assert.ok(body.position.y < 33)
    else assert.equal(parts('Camera flash')[0].intensity, 0)
  }
})

test('The glasses and forelock stay behind the focusing hood during both exposures', () => {
  const { pose, parts } = performer(1)
  const [camera] = parts('Twin lens camera')
  const [flash] = parts('Camera flash')
  const head = parts('Eyelids')[0].parent
  const vertices = head.geometry.attributes.position
  const p = new Vector3()
  for (const time of [3.72, 3.91, 4.03, 6.01, 6.22, 6.32]) {
    pose(time)
    if (time === 3.91 || time === 6.22) assert.ok(flash.intensity > 1000)
    const toCamera = camera.matrixWorld.clone().invert().multiply(head.matrixWorld)
    let clearance = Infinity
    for (let i = 0; i < vertices.count; i++) {
      p.fromBufferAttribute(vertices, i).applyMatrix4(toCamera)
      if (Math.abs(p.x) <= 6.7 && Math.abs(p.y) <= 7.15)
        clearance = Math.min(clearance, -3.7 - p.z)
    }
    assert.ok(clearance > 0.5 && clearance < 6, 'camera clearance at ' + time + ' was ' + clearance)
  }
})

test('Frank aims the flash through an open fluted reflector with the bulb clear of the rim', () => {
  const { pose, parts } = performer(1)
  const [dish] = parts('Flash reflector')
  const [flash] = parts('Camera flash')
  const vertices = dish.geometry.attributes.position
  const p = new Vector3()
  let tip = 0
  for (let i = 0; i < vertices.count; i++) {
    p.fromBufferAttribute(vertices, i)
    assert.ok(Math.hypot(p.x, p.z) <= 5.7)
    if (p.y > 3) assert.ok(Math.hypot(p.x, p.z) < 1.7)
    tip = Math.max(tip, p.y)
  }
  for (const t of [3.91, 6.22]) {
    pose(t)
    const light = dish.worldToLocal(flash.getWorldPosition(new Vector3()))
    assert.ok(Math.hypot(light.x, light.z) < 1e-5)
    assert.ok(light.y - tip > 1 && light.y - tip < 1.6)
    // Both the valley and crest of each flute must sit behind the rolled rim.
    const ray = new Raycaster()
    const surface = (a, side) => {
      const at = dish.localToWorld(new Vector3(4.12 * Math.sin(a), 6 * side, 4.12 * Math.cos(a)))
      ray.set(at, new Vector3(0, -side, 0).transformDirection(dish.matrixWorld))
      const [hit] = ray.intersectObject(dish, false)
      assert.ok(hit, 'missing metal at angle ' + a)
      const y = dish.worldToLocal(hit.point).y
      if (side > 0) assert.ok(y > 1.6 && y < 2.1)
      else assert.ok(y > 0.9 && y < 1.4)
      return y
    }
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6
      for (const side of [-1, 1]) assert.ok(surface(a + Math.PI / 15, side) - surface(a, side) > 0.1)
    }
  }
})

test('Frank holds the shutter clear of the focus wheel on both exposures', () => {
  const { pose, parts } = performer(1)
  const [camera] = parts('Twin lens camera')
  const [release] = parts('Shutter release')
  const [hand] = parts('Fingers')
  const [flash] = parts('Camera flash')
  const vertices = hand.geometry.attributes.position
  const p = new Vector3()
  const check = (t, reduced = false) => {
    pose(t, reduced)
    const toCamera = camera.matrixWorld.clone().invert().multiply(hand.matrixWorld)
    let touch = Infinity
    for (let i = 0; i < vertices.count; i++) {
      p.fromBufferAttribute(vertices, i).applyMatrix4(toCamera)
      if (p.x > -8.28 && p.x < -6.4) {
        assert.ok(Math.hypot(p.y + 3.2, p.z) > 2.33, 'focus wheel at ' + t)
      }
      if (Math.abs(p.z) < 3.5) assert.ok(p.x < -6.5, 'hand inside camera at ' + t)
      touch = Math.min(touch, p.distanceTo(release.position))
    }
    assert.ok(touch > 0.48 && touch < 0.64, 'release contact at ' + t + ': ' + touch)
    if (flash.intensity > 1000) assert.ok(release.position.y < 1.65)
  }
  for (let i = 0; i < 92; i++) check(i / 2)
  for (const t of [3.91, 6.22]) check(t)
  check(48, true)
  assert.equal(release.position.y, 2.33)
})

test('Frank studies the camera, turns it and only looks up at the corner of the print', () => {
  const { scene, parts, feet, animate } = performer(1)
  scene.userData.portraitStart = -Infinity
  const [camera] = parts('Twin lens camera')
  const head = parts('Eyelids')[0].parent
  let t = 0
  function hold(beat, frames, reduced = false) {
    for (let i = 0; i < frames; i++) {
      t += 0.1
      animate(t, 0.1, { x: 460, y: 440, h: 0 }, true, {}, reduced, { beat })
    }
    scene.updateMatrixWorld(true)
    assert.equal(parts('Camera flash')[0].intensity, 0)
    return head.getWorldDirection(new Vector3())
  }
  const down = hold('hello', 12)
  assert.ok(down.y < -0.24)
  const marks = feet()
  const low = camera.position.y
  hold('outside', 13)
  assert.ok(camera.position.y > low + 5 && camera.rotation.y > 0.32)
  hold('print', 16)
  assert.ok(Math.abs(camera.position.y - low) < 0.01)
  assert.ok(hold('corner', 4).y < -0.24)
  const up = hold('corner', 12)
  assert.ok(up.y > -0.14 && up.z > 0.78)
  assert.deepEqual(feet(), marks)
  const still = hold('outside', 14, true)
  assert.deepEqual(hold('corner', 18, true), still)
  assert.equal(camera.position.y, low)
})

// At the start of the descent the knee pushes out the front pleats.
// As she leans over the case the upper thigh presses into the waistband.
test('The gown covers the near knee and hip when the pose ends mid-swing', () => {
  const { scene, pose, parts } = performer(0)
  const [bodice] = parts('Torso')
  const [leg] = parts('Thigh')
  const [knee] = parts('Shin')
  const cloth = new Raycaster()
  cloth.ray.direction.set(0, sin, cos)
  for (const start of [2.19, 6.5, 9.4, 30.5]) {
    scene.userData.portraitStart = null
    pose(start)
    scene.userData.portraitStart = start
    for (const age of [1.8, 2.15, 2.2]) {
      pose(start + age)
      const points = leg.geometry.attributes.position
      let samples = 0
      for (let i = 0; i < points.count; i++) {
        const p = cloth.ray.origin.fromBufferAttribute(points, i).applyMatrix4(leg.matrix)
        const joint = age < 2 ? knee : bodice
        const height = age < 2 ? 3 : 2
        if (Math.abs(p.y - joint.position.y) > height || p.z < joint.position.z + (age < 2 ? 3 : 5)) continue
        p.applyMatrix4(leg.parent.matrixWorld)
        assert.ok(cloth.intersectObject(bodice, false).length, `Exposed thigh at ${start} + ${age} s`)
        samples++
      }
      assert.ok(samples > 0)
    }
  }
})

test('Asta’s six gold sprays fold with the skirt as she sits on the case', () => {
  const { scene, pose, parts } = performer(0)
  const { color, position } = parts('Torso')[0].geometry.attributes
  pose(0)
  // Sample above the scalloped braid and below the waist. The gold
  // thread has more green relative to red than the surrounding velvet.
  const sprays = Array.from({ length: 6 }, () => [])
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i)
    if (y < -18 || y > -7 || color.getY(i) < 0.27 * color.getX(i)) continue
    const angle = Math.atan2(position.getX(i), position.getZ(i))
    const sector = (6 + Math.round((3 * angle) / Math.PI)) % 6
    sprays[sector].push([i, new Vector3().fromBufferAttribute(position, i)])
  }
  const standing = color.array.slice()
  scene.userData.portraitStart = 0
  pose(4.6)
  const point = new Vector3()
  // At the centre of each spray, individual gold threads must still
  // have velvet on either side, even on the far side of the skirt.
  const hue = (i) => color.getY(i) / color.getX(i)
  for (const spray of sprays) {
    assert.ok(spray.length > 30)
    const threads = spray.filter(([i, v]) =>
      v.y >= -15 && v.y <= -12 && hue(i) > 0.38 && hue(i - 1) < 0.18 && hue(i + 1) < 0.18,
    )
    assert.ok(threads.length >= 12)
    assert.ok(spray.some(([i, v]) => point.fromBufferAttribute(position, i).distanceTo(v) > 1))
  }
  assert.deepEqual(color.array, standing)
})

test('The skirt rests on the lighting case and the front hem hangs below the rim', () => {
  const { scene, pose, parts } = performer(0)
  const [body] = parts('Torso')
  const [seat] = parts('Lighting case')
  const cloth = body.geometry.attributes.position
  const point = new Vector3()
  seat.geometry.computeBoundingBox()
  const lid = seat.geometry.boundingBox.max.y + seat.position.y
  scene.userData.portraitStart = 6.5
  for (const age of [1.68, 1.9, 2.4, 2.77, 2.98, 3.2, 4.6, 7, 10]) {
    pose(6.5 + age)
    let back = Infinity, front = Infinity
    for (let i = 0; i < cloth.count; i++) {
      point.fromBufferAttribute(cloth, i).applyMatrix4(body.matrix)
      if (point.z < seat.position.z + 14.5) back = Math.min(back, point.y)
      if (point.z > 0) front = Math.min(front, point.y)
    }
    assert.ok(back >= lid)
    if (age >= 2.98) {
      assert.ok(back - lid < 1)
      assert.ok(front < lid - 10)
    }
  }
})

test('Frank carries both ends of the strap behind the plate as he raises and winds the camera', () => {
  const { pose, parts, scene } = performer(1)
  const [strap] = parts('Camera strap')
  const [cam] = parts('Twin lens camera')
  const [jacket] = parts('Torso')
  const pos = strap.geometry.attributes.position
  const point = new Vector3()
  const check = () => {
    for (const side of [-1, 1]) {
      const first = side < 0 ? 0 : pos.count / 2
      const end = first + pos.count / 2
      for (let i = first; i < end; i++) {
        point.fromBufferAttribute(pos, i)
        strap.localToWorld(point)
        cam.worldToLocal(point)
        if (Math.abs(point.x) < 6.7 && Math.abs(point.y) < 7.15)
          assert.ok(point.z < -3.7, 'Strap passes through the back of the camera')
      }
      const middle = (i, parent) => {
        const center = new Vector3().fromBufferAttribute(pos, i)
        center.lerp(point.fromBufferAttribute(pos, i + 5), 0.5)
        return parent.worldToLocal(strap.localToWorld(center))
      }
      assert.ok(middle(first, jacket).distanceTo(new Vector3(8.53 * side, 30.34, 8.24)) < 0.1)
      assert.ok(middle(end - 8, cam).distanceTo(new Vector3(5.72 * side, 4.62, -4.11)) < 0.1)
    }
  }
  for (let i = 0; i < 92; i++) {
    pose(i * 0.5)
    check()
  }
  scene.userData.portraitStart = 45.5
  pose(47, true)
  check()
  const held = pos.array.slice()
  pose(62, true)
  assert.deepEqual(pos.array, held)
})

test('The padded camera strap wraps the high collar with two seated studs on each return', () => {
  const { pose, parts } = performer(1)
  const [coat] = parts('Torso')
  const ray = new Raycaster()
  const depth = (angle, y = 34.1) => {
    const axis = new Vector3(Math.sin(angle), 0, -Math.cos(angle))
    ray.ray.origin.copy(axis).multiplyScalar(20).setY(y).applyMatrix4(coat.matrixWorld)
    ray.ray.direction.copy(axis).negate().transformDirection(coat.matrixWorld)
    const [hit] = ray.intersectObject(coat, false)
    return coat.worldToLocal(hit.point).dot(axis)
  }
  for (const time of [3.91, 6.5, 10, 17]) {
    pose(time)
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 8; i++) {
        const pad = depth(side * i / 10)
        assert.ok(pad > 7.2 && pad < 7.7, 'Gap or bulge in the leather around the neck')
      }
      for (const a of [0.94, 1.115]) {
        // The shoulder rises with the breath. Sample the crown across its travel.
        const stud = Math.max(...[33.64, 33.86, 34.08, 34.3].map(y =>
          depth(side * a, y) - depth(side * 1.02, y),
        ))
        assert.ok(stud > 0.2 && stud < 0.52, 'Brass should sit just proud of the leather tab')
      }
    }
  }
})

test('The two action pleats and half belt stay just above the checks when Frank raises and lowers the camera', () => {
  const { pose, parts } = performer(1)
  const [coat] = parts('Torso')
  const ray = new Raycaster()
  const relief = (x, y) => {
    ray.ray.origin.set(x, y, -20).applyMatrix4(coat.matrixWorld)
    ray.ray.direction.set(0, 0, 1).transformDirection(coat.matrixWorld)
    const back = ray.intersectObject(coat, false)
      .map(({ point }) => coat.worldToLocal(point).z)
      .filter((z) => z < 0)
    return Math.max(...back) - Math.min(...back)
  }
  for (const time of [3.91, 6.22, 10, 17]) {
    pose(time)
    const belt = relief(0, 6.2)
    assert.ok(belt > 0.8 && belt < 1.45)
    for (const side of [-1, 1]) {
      const fold = relief(8 * side, 20)
      assert.ok(fold > 0.35 && fold < 1.2)
      assert.ok(relief(7 * side, 6.2) > belt, 'The button sits proud of the belt')
    }
  }
})

test('The silver over both of Frank’s ears uses the hair shader and stays close to the head', () => {
  const { parts } = performer(1)
  const { position, finishKind, color } = parts('Eyelids')[0].parent.geometry.attributes
  for (const side of [-1, 1]) {
    const silver = []
    for (let i = 0; i < position.count; i++) {
      const x = side * position.getX(i)
      const y = position.getY(i)
      if (x < 7.4 || y < 5 || y > 12 || Math.abs(position.getZ(i)) > 3) continue
      if (finishKind.getY(i) < 0 && color.getX(i) > 0.3) {
        assert.ok(x < 9.5, 'The highlighted strand has lifted away from the temple')
        silver.push(position.getZ(i))
      }
    }
    assert.ok(Math.min(...silver) < -1 && Math.max(...silver) > 1)
  }
})

test('The loose temple lock follows the head tilt from a fixed root and stays outside the eye', () => {
  const { pose, parts, scene } = performer(0)
  const head = parts('Torso')[0].children.find(m => m.userData.profile === 'Arden')
  assert.ok(head?.userData.templeLock)
  const [start, end] = head.userData.templeLock
  const p = head.geometry.attributes.position
  const [sway, trail] = head.geometry.morphAttributes.position.slice(6)
  let tip = start, fixed = 0
  for (let i = start; i < end; i++) {
    if (p.getY(i) > 8.6) {
      assert.equal(Math.abs(sway.getX(i)) + Math.abs(trail.getZ(i)), 0)
      fixed++
    }
    if (p.getY(i) < p.getY(tip)) tip = i
    // Even at both limits the wave clears the outer corner of the eye.
    if (p.getY(i) > 4.8 && p.getY(i) < 7.9)
      assert.ok(p.getX(i) + Math.abs(sway.getX(i)) < -4.85)
  }
  assert.ok(fixed > 10 && p.getY(tip) < 4.7)
  const at = () => head.getVertexPosition(tip, new Vector3())
  const xs = []
  for (let frame = 0; frame <= 360; frame++) {
    if (frame === 192) scene.userData.portraitStart = 6.4
    pose(frame / 30)
    xs.push(at().x)
  }
  assert.ok(Math.max(...xs) - Math.min(...xs) > 0.34)
  pose(13, true)
  assert.ok(at().distanceTo(new Vector3().fromBufferAttribute(p, tip)) < 1e-5)
})

test('Frank keeps two continuous ivory stripes above each cuff during the flash', () => {
  const { parts, pose } = performer(1)
  const sleeves = parts('Shoulder'), cuffs = parts('Forearm')
  assert.equal(sleeves.length, 2)
  const v = new Vector3()
  for (const t of [0, 3.29, 4.1, 10.32, 12.83, 15, 18]) {
    pose(t, t === 18)
    for (const [side, sleeve] of sleeves.entries()) {
      const local = cuffs[side].matrixWorld.clone().invert().multiply(sleeve.matrixWorld)
      const { color, position } = sleeve.geometry.attributes
      // Trace each meridian up the sleeve from the two rings inside the cuff.
      for (let j = 0; j < 28; j++) {
        let bands = 0, ivory = false
        for (let i = j; i < 11 * 28; i += 28) {
          v.fromBufferAttribute(position, i).applyMatrix4(local)
          if (i < 56) {
            assert.ok(v.y < -14.42 && v.y > -17.1)
            assert.ok(Math.hypot(v.x / (3.44 * 1.07), v.z / 3.74) < 1)
          }
          const thread = color.getX(i) > 0.24
          if (thread) assert.ok(v.y > -14.42 && v.y < -11)
          if (thread && !ivory) bands++
          ivory = thread
        }
        assert.equal(bands, 2)
      }
    }
  }
})
