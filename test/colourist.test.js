import test from 'node:test'
import assert from 'node:assert/strict'
import { Color, Scene, Vector3, Line3, Raycaster } from 'three'
import { Section } from '../src/porter-mesh.js'
import { apronBow } from '../src/npcs/colourist.js'
import { locations } from '../src/locations.js'
import { point, ground } from '../src/navigation.js'
import { residentsIn } from '../src/npcs/residents.js'

function painter() {
  const scene = new Scene()
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const person = residentsIn('colour').find((p) => p.name === 'Klara Lind')
    const update = person.model(scene, person, locations.colour.playerScale)
    function pose(t, reduced = false, visitor = point(294, 348), active = false, dt = 1 / 60) {
      update(t, dt, visitor, active, {}, reduced)
      scene.updateMatrixWorld(true)
    }
    const named = (name) => scene.getObjectByName(name)
    const brush = named('Sable brush')
    return { scene, pose, named, brush, tip: () => brush.localToWorld(new Vector3(0, -11.77, 0)) }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}

test('Klara keeps the point above the porcelain, rinses within the lip and holds the sample up to the print', () => {
  const { scene, pose, named, brush, tip } = painter()
  const cup = named('Blue rinse jar'),
    dish = named('Porcelain mixing dish'),
    ring = named('Water ring')
  const shoulder = scene.getObjectsByProperty('name', 'Shoulder')[1]
  const fingers = scene.getObjectsByProperty('name', 'Fingers')[1]
  const head = named('Torso').children.find((m) => m.name === 'Klara Lind')
  const shaft = new Line3()
  // A conservative head volume in local space, including clearance for the brim.
  function scaled(v) {
    head.worldToLocal(v)
    v.y = (v.y - 6) * 0.72
    v.z *= 0.82
    return v
  }
  const origin = new Vector3()
  let stirring = 0,
    rinsing = 0,
    showing = 0,
    last
  for (let i = 0; i <= 32 * 60; i++) {
    const t = i / 60
    pose(t)
    shaft.set(scaled(tip()), scaled(brush.localToWorld(new Vector3(0, 9.45, 0))))
    assert.ok(shaft.closestPointToPoint(origin, true, new Vector3()).length() > 10, 'face at ' + t)
    const paint = dish.worldToLocal(tip())
    const centre = (paint.x / 5) ** 2 + (paint.z / 3.68) ** 2
    if (centre <= 1) assert.ok(paint.y > 0.23, 'well at ' + t)
    if (centre > 1 && (paint.x / 10.63) ** 2 + (paint.z / 8) ** 2 < 1)
      assert.ok(paint.y > 1.29, 'rim at ' + t)
    if (centre < 1 && paint.y < 0.59) stirring++
    const end = cup.worldToLocal(tip())
    const wet = end.y < 3.3 && Math.hypot(end.x, end.z) < 3.7
    if (wet) {
      const hand = cup.worldToLocal(brush.getWorldPosition(new Vector3()))
      const lip = end.clone().lerp(hand, (4.4 - end.y) / (hand.y - end.y))
      assert.ok(Math.hypot(lip.x, lip.z) + 0.97 < 3.8)
      assert.ok(ring.visible)
      rinsing++
    } else if (end.y > 3.33) assert.ok(!ring.visible)
    if (t > 21.98 && t < 22.39) {
      const p = ground(tip())
      assert.ok(p.x > 349 && p.x < 357 && p.y > 170 && p.y < 181)
      showing++
    }
    assert.ok(brush.position.distanceTo(fingers.position) < 0.001)
    assert.ok(brush.position.distanceTo(shoulder.position) < 40.5)
    if (last) assert.ok(brush.position.distanceTo(last) < 3)
    last = brush.position.clone()
  }
  assert.ok(stirring > 700 && rinsing > 45 && showing > 20)
})

test('The brush crosses the marked side of the apron, then stays at the dish under reduced motion', () => {
  const { pose, named, tip } = painter()
  const body = named('Torso'),
    colour = named('Wet pigment')
  pose(23.28)
  const start = body.worldToLocal(tip())
  pose(23.56)
  const end = body.worldToLocal(tip())
  assert.ok(start.y - end.y > 6 && start.x > 10 && end.x > 13 && end.z < 3)
  assert.ok(colour.scale.x < 0.3)
  pose(0, true)
  const rest = tip()
  for (const t of [3, 6, 11.5, 22, 23.5, 31]) {
    pose(t, true)
    assert.ok(tip().distanceTo(rest) < 1e-6)
    assert.equal(named('Water ring').visible, false)
  }
})

test('Klara looks over her shoulder between strokes and keeps the brush on its original path', () => {
  const work = painter(), conversation = painter()
  const head = conversation.named('Eyelids').parent
  const previous = head.quaternion.clone()
  const facing = new Vector3()
  const visitor = point(380, 400)
  for (let i = 0; i <= 32 * 30; i++) {
    const t = i / 30
    work.pose(t, false, visitor, false, 1 / 30)
    conversation.pose(t, false, visitor, i >= 6 && i < 770, 1 / 30)
    assert.ok(conversation.tip().distanceTo(work.tip()) < 1e-6)
    if (i) assert.ok(head.quaternion.angleTo(previous) < 0.19, 'head turn at ' + t)
    previous.copy(head.quaternion)
    if (i === 48) {
      head.getWorldDirection(facing)
      assert.ok(facing.z > 0.5 && facing.y > 0, 'seated painter looks up at Elias')
    }
    if ((t >= 10 && t < 13) || (t >= 21.5 && t < 24) || t > 29) {
      assert.ok(head.quaternion.angleTo(work.named('Eyelids').parent.quaternion) < 0.001)
    }
  }
  conversation.pose(1, true, visitor, true)
  previous.copy(head.quaternion)
  conversation.pose(22, true, visitor, true)
  assert.ok(previous.angleTo(head.quaternion) < 1e-6)
})

test('Klara swings one foot clear of the floor on the rinse and comparison, with the other planted', () => {
  const { pose, scene } = painter()
  const [free, planted] = scene.getObjectsByProperty('name', 'Shoe')
  const [knee] = scene.getObjectsByProperty('name', 'Shin')
  pose(0)
  const rest = free.matrix.clone()
  const anchor = planted.matrix.clone()
  const previous = free.position.clone()
  const sole = new Vector3()
  for (let i = 0; i <= 32 * 30; i++) {
    const t = i / 30
    pose(t)
    assert.ok(planted.matrix.equals(anchor))
    assert.ok(free.position.distanceTo(previous) < 0.7)
    assert.ok(Math.abs(knee.position.distanceTo(free.position) - 24) < 0.01)
    for (const z of [-5.88, 13.18]) {
      sole.set(0, -5.6, z).applyMatrix4(free.matrix)
      assert.ok(sole.y > 1, 'raised sole at ' + t)
    }
    if (i === 315 || i === 666) assert.ok(free.position.z > 21)
    if (i === 370) assert.ok(free.position.z > 18)
    if (t < 9.6 || (t > 13.2 && t < 21.3) || t > 23.2) assert.ok(free.matrix.equals(rest))
    previous.copy(free.position)
  }
  for (const t of [10.5, 12.35, 22.2]) {
    pose(t, true)
    assert.ok(free.matrix.equals(rest))
    assert.ok(planted.matrix.equals(anchor))
  }
})

test('The blue and cream swirl follows the wet point, settles on lift and freezes in reduced motion', () => {
  const { pose, named, tip } = painter()
  const dish = named('Porcelain mixing dish')
  const swirl = named('Pigment swirl')
  const positions = swirl.geometry.getAttribute('position')
  const v = new Vector3()
  for (const t of [0, 0.3, 0.7, 1.5, 3.7, 8.9, 17.3, 26.1]) {
    pose(t)
    assert.ok(swirl.visible)
    const lead = swirl.localToWorld(new Vector3(0, 0.69, 2.31))
    const point = dish.worldToLocal(tip())
    dish.worldToLocal(lead)
    assert.ok(Math.hypot(lead.x - point.x, lead.z - point.z) < 0.01)
    assert.ok(lead.y > point.y && lead.y - point.y < 0.2)
    for (let i = 0; i < positions.count; i++) {
      v.fromBufferAttribute(positions, i).applyMatrix4(swirl.matrix)
      assert.ok(Math.hypot(v.x / 3.6, v.z / 2.6) < 1, 'inside paint well at ' + t)
    }
  }
  for (let frame = 0; frame <= 32 * 30; frame++) {
    pose(frame / 30)
    const { x, y, z } = dish.worldToLocal(tip())
    if (y > 3.21 || Math.hypot(x, z) > 3.5) assert.ok(!swirl.visible)
    if (y < 0.6 && Math.hypot(x, z) < 2.4) assert.ok(swirl.visible)
  }
  pose(3, true)
  const rest = swirl.matrix.clone()
  pose(11, true)
  assert.ok(swirl.visible && swirl.matrix.equals(rest))
})

test('Klara draws a curl of pigment around the brush and lets it dissipate within the enamel lip', () => {
  const { pose, named, tip } = painter()
  const cup = named('Blue rinse jar')
  const wake = named('Rinse pigment')
  const ring = named('Water ring')
  const v = new Vector3()
  let turns = 0, fading = 0
  for (let i = 600; i <= 790; i++) {
    pose(i / 60)
    if (ring.visible) {
      assert.ok(wake.visible)
      const end = cup.worldToLocal(tip())
      const center = cup.worldToLocal(ring.getWorldPosition(v))
      assert.ok(Math.hypot(end.x - center.x, end.z - center.z) < 0.12)
      turns++
    } else if (wake.visible) fading++
    for (const mesh of [ring, wake]) {
      if (!mesh.visible) continue
      const position = mesh.geometry.attributes.position
      for (let j = 0; j < position.count; j++) {
        cup.worldToLocal(mesh.localToWorld(v.fromBufferAttribute(position, j)))
        assert.ok(Math.hypot(v.x, v.z) < 3.69 && v.y > 3.25 && v.y < 3.78)
      }
    }
  }
  assert.ok(turns > 45 && fading > 20)
  assert.equal(wake.visible, false)
  pose(11.2)
  assert.equal(wake.visible, true)
  pose(11.3, true)
  assert.equal(wake.visible, false)
})

test('Klara’s apron ends clear the stool and both folds of the bow sit behind the canvas', () => {
  const body = Object.create(Section.prototype)
  body.begin()
  apronBow(body)
  const hem = [Infinity, Infinity]
  const widths = [0, 0]
  for (let i = 0; i < body.vertices.length; i += 3) {
    const [x, y, z] = body.vertices.slice(i, i + 3)
    const side = Number(x > 0)
    if (y < 6) hem[side] = Math.min(hem[side], y)
    widths[side] = Math.max(widths[side], Math.abs(x))
    // The apron widens from the waistband towards the seat.
    const waist = Math.min(1, Math.max(0, (y + 4) / 15))
    const back = (10.82 - 1.78 * waist) * Math.sqrt(1 - (x / (13.66 - 1.35 * waist)) ** 2)
    assert.ok(-z > back + 0.3 && -z < back + 5)
  }
  assert.ok(widths.every((w) => w > 6 && w < 9))
  assert.ok(hem.every((y) => y > -4 && y < 1))
  assert.ok(Math.abs(hem[0] - hem[1]) > 2)
})

test('The brush clears the indigo wrap as the loose corners fall and settle', () => {
  const { scene, pose, brush } = painter()
  const wrist = scene.getObjectsByProperty('name', 'Forearm')[1]
  const cloth = wrist.geometry.attributes.position
  const shaft = new Line3()
  const vertex = new Vector3()
  const closest = new Vector3()
  const atRest = new Vector3()
  let travel = 0
  for (let frame = 0; frame <= 32 * 24; frame++) {
    pose(frame / 24)
    wrist.worldToLocal(brush.localToWorld(shaft.start.set(0, -11.77, 0)))
    wrist.worldToLocal(brush.localToWorld(shaft.end.set(0, 9.45, 0)))
    for (let j = 0; j < cloth.count; j++) {
      vertex.fromBufferAttribute(cloth, j)
      shaft.closestPointToPoint(vertex, true, closest)
      assert.ok(vertex.distanceToSquared(closest) > 1, 'brush clearance at frame ' + frame)
    }
    if (!frame) atRest.copy(vertex)
    travel = Math.max(travel, vertex.distanceTo(atRest))
  }
  assert.ok(travel > 1)
  pose(0, true)
  const still = cloth.array.slice()
  pose(22, true)
  assert.deepEqual(cloth.array, still)
})

test('Klara’s dry brush marks stay on opposite sleeves as she mixes, rinses and raises the brush', () => {
  const { scene, pose } = painter()
  const sleeves = scene.getObjectsByProperty('name', 'Shoulder')
  assert.equal(sleeves.length, 2)
  const ray = new Raycaster()
  for (const t of [0, 5.4, 11.2, 21.9, 23.5, 29]) {
    pose(t)
    for (const [i, arm] of sleeves.entries()) {
      const pigment = arm.geometry.attributes.color
      let count = 0
      for (const y of [-3, -4, -5]) {
        for (const a of [2.11, 2.24, 2.36]) {
          const n = new Vector3((2 * i - 1) * Math.sin(a), 0, Math.cos(a))
          ray.set(arm.localToWorld(n.clone().multiplyScalar(9).setY(y)),
            n.negate().transformDirection(arm.matrixWorld))
          const [hit] = ray.intersectObject(arm, false)
          assert.ok(hit)
          const k = hit.face.a
          const ratio = pigment.getX(k) / pigment.getZ(k)
          if (i ? ratio > 4 : ratio < 0.4) count++
        }
      }
      assert.equal(count, 9)
    }
  }
})

test('The raised piping circles the folded edge of Klara’s beret without breaking at the four seams', () => {
  const { pose, named } = painter()
  const head = named('Torso').children.find((m) => m.name === 'Klara Lind')
  const { position, color } = head.geometry.attributes
  // Occlusion bakes a different brightness into each fold. Compare hue.
  const hue = (hex) => new Vector3().fromArray(new Color(hex).toArray()).normalize()
  const braid = hue(0xe4523e), ridge = hue(0xe84337)
  const trim = [], seams = []
  for (let i = 0; i < color.count; i++) {
    const dye = new Vector3().fromBufferAttribute(color, i).normalize()
    if (dye.distanceTo(braid) < 1e-5) trim.push(new Vector3().fromBufferAttribute(position, i))
    if (dye.distanceTo(ridge) < 1e-5) seams.push(new Vector3().fromBufferAttribute(position, i))
  }
  assert.equal(trim.length, 64)
  assert.equal(seams.length, 24)
  for (const t of [0, 5.4, 11.2, 21.9, 29]) {
    pose(t)
    const rim = trim.map((p) => head.localToWorld(p.clone()))
    const scale = head.getWorldScale(new Vector3()).x
    for (const [i, p] of rim.entries()) {
      const step = p.distanceTo(rim[(i + 1) % rim.length]) / scale
      assert.ok(step > 0.7 && step < 1.6)
    }
    for (let i = 0; i < seams.length; i += 6) {
      const foot = head.localToWorld(seams[i].clone())
      assert.ok(rim.some((p) => p.distanceTo(foot) < 0.55 * scale))
    }
  }
})
