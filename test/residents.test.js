import { atmosphere } from '../src/atmosphere.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3, Line3, Raycaster, Texture } from 'three'
import { beacon } from '../src/cinema.js'
import { Section } from '../src/porter-mesh.js'
import { garment } from '../src/npcs/patterns.js'
import { beachVolley } from '../src/npcs/stage.js'
import { pairedWalk } from '../src/npcs/rounds.js'
import { bindShore, sunX, sunZ } from '../src/shore.js'
import { towerRoom } from '../src/room.js'
import { residents, residentsIn } from '../src/npcs/residents.js'
import { cast, personAt } from '../src/npcs/index.js'
import { twoShotScale } from '../src/framing.js'
import { locations } from '../src/locations.js'
import { surfaces } from '../src/receivers.js'
import { walkSurface } from '../src/walk-surface.js'
import { world, ground, sin, cos } from '../src/navigation.js'

// Only the soft contact shadow needs canvas when building a model.
function model(person) {
  const scene = new Scene()
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const update = person.model(scene, person, locations[person.room].playerScale)
    const pose = (t, reduced = false, visitor = person.look, speaking = false, speech = null) => {
      update(t, 1 / 30, visitor, speaking, {}, reduced, speech)
      scene.updateMatrixWorld(true)
    }
    return { scene, pose }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}
const everyone = [...new Set([...residents, ...cast])]

test('Magnus writes in two strokes, lifts the nib and holds the page still with reduced motion', () => {
  const { scene, pose } = model(residentsIn('lobby').find((p) => p.profile === 'Marcel'))
  const pen = scene.getObjectByName('Fountain pen')
  const pad = scene.getObjectByName('Message pad')
  const tip = () => pad.worldToLocal(pen.localToWorld(new Vector3(0, -5, 1)))
  const at = (t, reduced = false) => {
    pose(t, reduced)
    return pad.geometry.drawRange.count
  }
  const blank = at(2)
  const half = at(3.86)
  assert.ok(half > blank)
  assert.equal(at(4.24), half)
  assert.ok(tip().y > 1.5)
  assert.equal(at(6), pad.geometry.index.count)
  for (const time of [2.98, 3.43, 3.77, 4.86, 5.43, 5.9]) {
    const drawn = at(time)
    const end = pad.geometry.index.getX(drawn - 1)
    const ink = new Vector3().fromBufferAttribute(pad.geometry.attributes.position, end)
    assert.ok(tip().distanceTo(ink) < 0.92)
  }
  assert.equal(at(14), pad.geometry.index.count)
  assert.ok(tip().y > 4)
  assert.equal(at(24), blank)
  assert.equal(at(5.9, true), blank)
  assert.equal(at(28, true), blank)
})

test('Changing a resident’s display name preserves the portrait and timing', () => {
  assert.equal(new Set(residents.map((p) => p.profile)).size, residents.length)
  // Eight residents can be spoken to. They are the same people in both lists.
  assert.equal(new Set(everyone.map((p) => p.name)).size, everyone.length)
  // Signe, and the Collector on the landing, are nobody's residents.
  assert.equal(everyone.length, residents.length + 2)
  const skater = residentsIn('rink')[0]
  const original = model(skater),
    renamed = model({ ...skater, name: 'Åsa Norén' })
  function sample({ scene, pose }, t) {
    pose(t)
    const eyes = scene.getObjectByName('Eyelids')
    return [
      eyes.parent.geometry.attributes.position.count,
      eyes.parent.morphTargetInfluences.slice(),
      eyes.geometry.attributes.position.array.slice(),
      scene.getObjectByName('Torso').geometry.attributes.position.array.slice(),
      scene.getObjectByName('Shoe').matrixWorld.toArray(),
    ]
  }
  for (const t of [1.2, 1.24, 4.6]) assert.deepEqual(sample(renamed, t), sample(original, t))
})

test('Ambient residents have individual models, no dialogue targets and clear floor space', () => {
  assert.equal(new Set(residents.map((p) => p.model)).size, residents.length)
  const xyz = (p) => new Vector3(...world(p))
  // A partner who dances on someone else's pivot answers in that conversation.
  const partners = new Set(residents.map((p) => p.partner).filter(Boolean))
  for (const { room, name, look, nodes } of residents) {
    if (!nodes && !partners.has(name)) assert.equal(personAt(room, look.x, look.y), undefined, name)
    const location = locations[room]
    const clearance = 38 * location.playerScale
    const anchor = xyz(look)
    for (const { boundary, obstacles, h } of surfaces(room, location)) {
      if (Math.abs(look.h - h) > clearance) continue
      assert.equal(walkSurface(boundary, 0, obstacles).walkable(look), false, name)
      for (const ring of [boundary, ...obstacles])
        for (const [i, a] of ring.entries()) {
          const edge = new Line3(xyz(a), xyz(ring.at(i - 1)))
          const nearest = edge.closestPointToPoint(anchor, true, new Vector3())
          assert.ok(nearest.distanceTo(anchor) >= clearance, name)
        }
    }
  }
})

test('Residents animate within reach and hold a stable pose with reduced motion', () => {
  const bones = new Set(['Shoulder', 'Forearm', 'Thigh', 'Shin'])
  for (const person of residents) {
    const { scene, pose } = model(person)
    const parts = []
    scene.traverse((m) => {
      if (!m.geometry) return
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite), person.name)
      parts.push(m)
    })
    const snapshot = () => parts.flatMap((m) => m.matrixWorld.toArray())
    pose(0)
    const start = snapshot()
    for (let i = 1; i <= 540; i++) {
      pose(i / 30)
      for (const m of parts) {
        assert.ok(m.matrixWorld.elements.every(Number.isFinite), person.name)
        if (bones.has(m.name)) assert.ok(m.scale.y < 1.05, person.name + ' ' + m.name + ' at ' + i / 30)
      }
    }
    assert.notDeepEqual(snapshot(), start, person.name)
    pose(1, true)
    const rest = snapshot()
    pose(11, true)
    assert.deepEqual(snapshot(), rest, person.name)
  }
})

test('Every fitted costume and portrait has complete mesh data after posing', () => {
  for (const person of everyone) {
    const { scene, pose } = model(person)
    pose(2.74)
    const body = scene.getObjectByName('Torso') ?? scene.getObjectByName('Peacoat')
    assert.ok(body.pattern, person.name)
    const head = body.children.find((m) => m.children.some((c) => c.name.startsWith('Eye')))
    assert.ok(
      head?.scale.toArray().every((n) => Number.isFinite(n) && n > 0),
      person.name,
    )
    scene.traverse((m) => {
      if (!m.geometry?.attributes.finishKind) return
      const attrs = m.geometry.attributes
      for (const key of ['position', 'normal', 'color', 'uv', 'finishKind']) {
        const label = person.name + ' / ' + m.name + ' / ' + key
        assert.equal(attrs[key].count, attrs.position.count, label)
        assert.ok(attrs[key].array.every(Number.isFinite), label)
      }
      assert.ok(
        m.geometry.index.array.every((i) => i < attrs.position.count),
        person.name,
      )
    })
  }
})

test('The delivery crosses the pin rack at the sound cue and returns before pickup', () => {
  const { scene, pose } = model(residentsIn('bowling')[0])
  const ball = scene.getObjectByName('Sea glass • drilled resin')
  function at(t) {
    pose(t)
    assert.ok(ball.visible)
    return ball.getWorldPosition(new Vector3())
  }
  const release = at(0)
  const { x, y, z } = at(2.99)
  assert.ok(Math.hypot(x + 512 - 269, 700 + sin * z - cos * y - 424) < 8)
  pose(3)
  assert.equal(ball.visible, false)
  assert.ok(at(5.8).distanceTo(at(6.22)) < 0.1)
  assert.ok(at(8).y > at(6.22).y + 25)
  assert.ok(at(11.999).distanceTo(release) < 0.2)
})

test('Moving residents stay clear of the player for their whole round', () => {
  for (const room of [
    'greenhouse',
    'reception',
    'archive',
    'skates',
    'cocoa',
    'sorting',
    'rotunda',
    'barrels',
    'lighting',
    'linen',
    'restaurant',
    'ballroom',
    'rink',
  ]) {
    const r = locations[room]
    const xyz = (p) => new Vector3(...world(p))
    const { boundary, obstacles } = surfaces(room, r)[0]
    const area = walkSurface(boundary, 0, obstacles)
    const edges = [boundary, ...obstacles].flatMap((ring) =>
      ring.map((a, i) => new Line3(xyz(a), xyz(ring.at(i - 1)))),
    )
    let excursion = 0
    for (const person of residentsIn(room)) {
      const { scene, pose } = model(person)
      const root = scene.getObjectByName(person.name)
      const start = xyz(person.look)
      const nearest = new Vector3()
      // Include the longer multi-stop shifts as well as short paired scenes.
      const seconds = root.userData.gait ? 180 : 34
      for (let i = 0; i <= seconds * 12; i++) {
        pose(i / 12)
        const pos = root.position
        excursion = Math.max(excursion, pos.distanceTo(start) / r.playerScale)
        assert.equal(
          area.walkable({ x: pos.x + 512, y: 700 + sin * pos.z - cos * pos.y }),
          false,
          person.name,
        )
        for (const edge of edges) {
          edge.closestPointToPoint(pos, true, nearest)
          assert.ok(pos.distanceTo(nearest) >= 38 * r.playerScale, person.name + ' at ' + i / 12)
        }
      }
    }
    const minimum = { ballroom: 25, reception: 40, archive: 43 }
    assert.ok(excursion > (minimum[room] ?? 80), room + ' needs a moving resident')
  }
})

test('The dancers stay connected throughout a turn', () => {
  const couple = residentsIn('ballroom').map(model)
  for (let i = 0; i <= 4 * 168; i++) {
    const hands = couple.map(({ scene, pose }, j) => {
      pose(i / 20)
      // The centre of the hold is on each palm's inner face.
      const hand = scene.getObjectsByProperty('name', 'Fingers')[1 - j]
      return hand.localToWorld(new Vector3(j ? 1.74 : -1.74, 0, 0))
    })
    assert.ok(hands[0].distanceTo(hands[1]) < 0.01)
  }
})

test('Malte carries the check through both elbows when he raises his ticket', () => {
  const { scene, pose } = model(cast.find((p) => p.id === 'malte'))
  pose(2)
  const arms = scene.getObjectsByProperty('name', 'Shoulder')
  assert.equal(arms.length, 2)
  const threads = arms.map(({ geometry }) => {
    const { position, color } = geometry.attributes
    const gold = []
    for (let i = 0; i < color.count; i++) {
      // Channel ratios distinguish the ochre crossings even in a dark fold.
      if (color.getY(i) > 0.5 * color.getX(i)) gold.push(i)
    }
    assert.ok(gold.length >= 12)
    return { gold, start: gold.map((i) => new Vector3().fromBufferAttribute(position, i)), dye: color.array.slice() }
  })
  pose(9.65)
  arms.forEach(({ geometry }, index) => {
    const { position, normal, color } = geometry.attributes
    const { gold, start, dye } = threads[index]
    assert.deepEqual(color.array, dye)
    const travel = gold.map((i, j) => {
      assert.ok(Math.abs(new Vector3().fromBufferAttribute(normal, i).length() - 1) < 0.001)
      return start[j].distanceTo(new Vector3().fromBufferAttribute(position, i))
    })
    assert.ok(Math.max(...travel) > 0.5)
  })
})

test('Malte unlocks the case once for the delivery answer and keeps the carbon in his grip', () => {
  const person = { ...cast.find((p) => p.id === 'malte') }
  const { scene, pose } = model(person)
  const sheet = scene.getObjectByName('Settlement carbon')
  const flap = scene.getObjectByName('Dispatch pocket')
  const ticket = scene.getObjectByName('One-way ticket')
  const [left, right] = scene.getObjectsByProperty('name', 'Fingers')
  const bag = scene.getObjectByName('Railway sample case')
  const palm = (hand, prop) => prop.worldToLocal(hand.localToWorld(new Vector3()))
  const corner = new Vector3(9.2, 4.91, 0.85)
  const handle = new Vector3(-1.42, 2.83, 0)
  for (let i = 0; i < 90; i++) {
    pose(45 + i / 30, false, person.spot, true, { beat: 'hello' })
    assert.equal(sheet.visible, false)
  }
  let reveals = 0
  let previous = right.quaternion.clone()
  for (let i = 0; i < 30 * 17; i++) {
    const shown = sheet.visible
    // Continue resets the speech clock in the middle of the extraction.
    pose(48 + i / 30, false, person.spot, true, { beat: 'carbon', clock: (i % 50) / 30 })
    if (!shown && sheet.visible) {
      reveals++
      assert.ok(flap.rotation.z < -0.2)
    }
    assert.ok(palm(left, bag).distanceTo(handle) < 0.001)
    assert.ok(previous.angleTo(right.quaternion) < 0.32, i)
    previous.copy(right.quaternion)
    if (i >= 44 && i <= 200) {
      assert.equal(sheet.visible, true)
      assert.equal(ticket.visible, false)
      assert.ok(palm(right, sheet).distanceTo(corner) < 0.001)
    }
    if (i === 100) {
      assert.ok(sheet.position.y > 70)
      assert.ok(bag.position.y < 50)
    }
  }
  assert.equal(reveals, 1)
  assert.equal(sheet.visible, false)
  assert.equal(ticket.visible, true)
  assert.ok(Math.abs(flap.rotation.z) < 0.001)
})

test('Malte’s three silk peaks clear the lapel and tuck behind the pocket as he turns', () => {
  const { scene, pose } = model(residentsIn('rotunda')[0])
  const coat = scene.getObjectByName('Torso')
  const ray = new Raycaster()
  const layers = (x, y) => {
    ray.set(coat.localToWorld(new Vector3(x, y, 17)), new Vector3(0, 0, -1).transformDirection(coat.matrixWorld))
    return ray.intersectObject(coat, false)
  }
  const silk = ({ face }) => {
    const color = coat.geometry.attributes.color
    return color.getY(face.a) > 2 * color.getX(face.a)
  }
  for (const t of [2, 8.4, 10.13, 13.5, 22.2]) {
    pose(t, t === 10.13, { x: 347, y: 281, h: 0 })
    for (const [x, y] of [[-9.14, 21.75], [-7.7, 22.61], [-6.32, 21.65]])
      assert.ok(silk(layers(x, y)[0]), 'hidden fold at ' + t)
    const [welt, ...under] = layers(-7.64, 20.45)
    assert.ok(!silk(welt) && under.some(silk), 'loose edge at ' + t)
  }
})

test('Malte holds the broader brim up in front and rolls it unevenly at the sides', () => {
  const { scene, pose } = model(residentsIn('rotunda')[0])
  pose(8.5, false, { x: 347, y: 281, h: 0 })
  const head = scene.getObjectByName('Eyelids').parent
  const [start, end] = head.userData.hat
  const felt = []
  for (let i = start; i < end; i++) felt.push(head.getVertexPosition(i, new Vector3()))
  const lip = (s) => Math.max(...felt.filter((v) => v.x * s > 13).map((v) => v.y))
  assert.ok(Number.isFinite(lip(-1)) && Number.isFinite(lip(1)))
  assert.ok(lip(1) - lip(-1) > 0.85)
  const front = felt.filter((v) => v.z > 12)
  assert.ok(front.length > 0 && front.every((v) => v.y > 12.3))
  const crown = felt.filter((v) => v.y > 16)
  const top = (points) => Math.max(...points.map((v) => v.y))
  assert.ok(top(crown) - top(crown.filter((v) => Math.abs(v.x) < 0.5)) > 0.8)
})

test('Malte watches the ticket through both lenses and only the loose curls trail his turn', () => {
  const { scene, pose } = model(residentsIn('rotunda')[0])
  const eyes = scene.getObjectByName('Eyelids')
  const head = eyes.parent
  const towardCamera = new Vector3(0, sin, cos)
  const ray = new Raycaster(new Vector3(), towardCamera.clone().negate(), 0, 23.99)
  const visitor = { x: 347, y: 281, h: 0 }
  // Aim through the centres of the two moving corneas from the game camera.
  for (const t of [2, 4, 7.85, 8.5, 9.38, 10.13, 10.5, 11.7]) {
    pose(t, false, visitor)
    for (const [a, b] of eyes.userData.patches) {
      const target = eyes.getVertexPosition(Math.floor((a + b) / 2), new Vector3())
      ray.ray.origin.copy(eyes.localToWorld(target)).addScaledVector(towardCamera, 24)
      assert.equal(ray.intersectObject(head, false).length, 0, 'blocked at ' + t)
    }
  }
  const { hat: [first, last], tendrils } = head.userData
  const shapes = head.geometry.morphAttributes.position
  const { sway, trail } = head.morphTargetDictionary
  const point = new Vector3()
  for (const shape of shapes) {
    for (let i = first; i < last; i++) assert.equal(point.fromBufferAttribute(shape, i).lengthSq(), 0)
  }
  assert.equal(tendrils.length, 2)
  for (const [start, end] of tendrils) {
    let tip = 0
    for (let i = start; i < end; i++) {
      const motion = Math.hypot(shapes[sway].getX(i), shapes[trail].getZ(i))
      if (head.geometry.attributes.position.getY(i) > 10) assert.ok(motion < 0.04)
      tip = Math.max(tip, motion)
    }
    assert.ok(tip > 0.4 && tip < 1)
  }
  const weight = head.morphTargetInfluences
  let swing = 0
  for (let i = 0; i <= 60; i++) {
    pose(12 + i / 30, false, visitor)
    swing = Math.max(swing, Math.abs(weight[sway]))
  }
  assert.ok(swing > 0.25)
  pose(13, true)
  assert.equal(weight[sway], 0)
  assert.equal(weight[trail], 0)
})

test('Malte catches the ticket between his thumb and fingers while walking, reading and waiting for the punch', () => {
  const { scene, pose } = model(residentsIn('rotunda')[0])
  const ticket = scene.getObjectByName('One-way ticket')
  const hand = scene.getObjectsByProperty('name', 'Fingers')[1]
  const { position } = hand.geometry.attributes
  const point = new Vector3()
  for (const t of [2.5, 8.5, 9.7, 10.13, 10.56, 11.92, 22.7, 51.8, 64, 65]) {
    pose(t, t >= 64, undefined, t === 65, { beat: 'carbon' })
    const local = ticket.matrixWorld.clone().invert().multiply(hand.matrixWorld)
    let thumb = Infinity, pad = -Infinity
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(local)
      if (Math.abs(point.x) > 4.7 || point.z < -6.7 || point.z > 8.74) continue
      if (i >= hand.userData.digits[4]) thumb = Math.min(thumb, point.y)
      else pad = Math.max(pad, point.y)
    }
    // The card is 0.42 thick, with a raised ink stripe on each face.
    assert.ok(thumb >= 0.21 && thumb < 0.4, 'thumb above the ticket at ' + t)
    assert.ok(pad <= -0.21 && pad > -0.4, 'fingers under the ticket at ' + t)
  }
})

test('Malte can break off mid-draw and still meet the punch in motion and at rest', () => {
  const [traveller, inspector] = residentsIn('rotunda').map((p) => model({ ...p }))
  const sheet = traveller.scene.getObjectByName('Settlement carbon')
  const ticket = traveller.scene.getObjectByName('One-way ticket')
  const punch = inspector.scene.getObjectByName('Brass ticket punch')
  const ask = (t, reduced = false) => traveller.pose(t, reduced, undefined, true, { beat: 'carbon' })
  for (let i = 0; i < 54; i++) ask(i / 30)
  assert.equal(sheet.visible, true)
  for (let i = 54; i < 100; i++) traveller.pose(i / 30)
  assert.equal(sheet.visible, false)
  for (let i = 100; i < 300; i++) ask(i / 30)
  for (const reduced of [false, true]) {
    ask(10.13, reduced)
    inspector.pose(10.13, reduced)
    assert.equal(sheet.visible, reduced)
    assert.equal(ticket.visible, true)
    const hole = ticket.localToWorld(new Vector3(0, 0, 4))
    const tip = punch.localToWorld(new Vector3(0, -3.5, 1))
    assert.ok(hole.distanceTo(tip) < 0.2 * locations.rotunda.playerScale)
  }
  const still = sheet.matrixWorld.clone()
  ask(35.92, true)
  assert.ok(sheet.matrixWorld.equals(still))
  traveller.pose(36, true)
  assert.equal(sheet.visible, false)
})

test('Postal stamp and ticket punch meet their targets at the strike', () => {
  for (const [room, time, target, offset, tool, tip] of [
    ['sorting', 8.58, 'Postal seal', [0, 0, 0], 'Cancellation stamp', [0, -6, 0]],
    ['rotunda', 10.13, 'One-way ticket', [0, 0, 4], 'Brass ticket punch', [0, -3.5, 1]],
  ]) {
    const pair = residentsIn(room).map(model)
    function gap(t, reduced = false) {
      for (const { pose } of pair) pose(t, reduced)
      const a = pair[0].scene.getObjectByName(target).localToWorld(new Vector3(...offset))
      const b = pair[1].scene.getObjectByName(tool).localToWorld(new Vector3(...tip))
      return a.distanceTo(b) / locations[room].playerScale
    }
    assert.ok(gap(time - 0.2) > 2, room)
    assert.ok(gap(time) < 0.2, room)
    assert.ok(gap(time + 0.4) > 2, room)
    assert.ok(gap(0, true) < 0.2, room)
  }
})

test('The working edge of the steel pin seats in the ticket on successive visits', () => {
  const [traveller, inspector] = residentsIn('rotunda').map(model)
  const card = traveller.scene.getObjectByName('One-way ticket')
  const disc = card.getObjectByName('Ticket disc')
  const pin = inspector.scene.getObjectByName('Steel punch pin')
  const tool = inspector.scene.getObjectByName('Brass ticket punch')
  const rim = pin.geometry.attributes.position
  const target = new Vector3(0, 0, 4)
  const at = (t, reduced = false) => {
    traveller.pose(t, reduced)
    inspector.pose(t, reduced)
    // Measure the circular end of the moving pin, independently of the
    // registration mark on the tool housing.
    const edge = new Vector3()
    for (let i = 0; i < 12; i++) edge.add(new Vector3().fromBufferAttribute(rim, i))
    return card.worldToLocal(pin.localToWorld(edge.divideScalar(12)))
  }
  for (const strike of [10.13, 36.43, 66.6]) {
    assert.ok(at(strike - 0.12).y > 2)
    assert.ok(disc.visible)
    assert.ok(at(strike).distanceTo(target) < 0.02)
    assert.ok(!disc.visible)
    const die = card.worldToLocal(tool.localToWorld(new Vector3(0, -3.78, 1)))
    assert.ok(die.y < -0.21 && die.y > -0.34)
    assert.ok(at(strike + 0.19).y > 2)
    assert.ok(!disc.visible)
  }
  assert.ok(at(0, true).distanceTo(target) < 0.02)
  assert.ok(at(140, true).distanceTo(target) < 0.02)
})

test('Cloth deforms continuously and returns to the same reduced pose', () => {
  for (const person of residents) {
    const { scene, pose } = model(person)
    const sleeve = scene.getObjectByName('Shoulder').geometry
    const rest = () => {
      pose(0, true)
      return sleeve.attributes.position.array.slice()
    }
    const fixed = rest()
    let changed = false
    for (const t of [0.65, 2.22, 5.32, 7.11, 9.02, 11.59]) {
      pose(t)
      if (sleeve.attributes.position.array.some((x, i) => Math.abs(x - fixed[i]) > 0.001)) changed = true
      scene.traverse((m) => {
        if (!m.geometry?.attributes.finishKind) return
        const { position, normal, finishKind } = m.geometry.attributes
        assert.equal(position.count, finishKind.count, person.name)
        if (['Shoulder', 'Thigh', 'Torso', 'Eyelids'].includes(m.name)) {
          assert.ok(position.array.every(Number.isFinite), person.name)
          assert.ok(normal.array.every(Number.isFinite), person.name)
        }
      })
    }
    assert.ok(changed, person.name)
    assert.deepEqual(rest(), fixed, person.name)
  }
})

test('Asta clears the case through the flash and settles on the inset lid without moving her shoes', () => {
  const { scene, pose } = model(residentsIn('lighting').find(p => p.profile === 'Arden'))
  const trunk = scene.getObjectByName('Lighting case')
  const dress = scene.getObjectByName('Torso')
  const shoes = scene.getObjectsByProperty('name', 'Shoe')
  pose(0)
  const fixed = [trunk, ...shoes].map(mesh => mesh.matrixWorld.clone())
  assert.equal(shoes.length, 2)
  const hit = (origin, direction) => {
    const ray = new Raycaster(trunk.localToWorld(origin), direction.transformDirection(trunk.matrixWorld))
    const [surface] = ray.intersectObject(trunk, false)
    assert.ok(surface)
    return trunk.worldToLocal(surface.point)
  }
  for (const s of [-1, 1]) {
    const depth = y => s * hit(new Vector3(s * 30, y, 0), new Vector3(-s, 0, 0)).x
    assert.ok(depth(16.6) - depth(11) > 1, 'recess behind the grip')
    const grip = depth(8.84)
    assert.ok(grip > depth(16.6) && grip < 25.5)
  }
  const seat = hit(new Vector3(0, 32, 0), new Vector3(0, -1, 0)).y
  assert.ok(Math.abs(seat - 25.17) < 0.01)
  const point = new Vector3()
  for (let frame = 0; frame <= 78; frame++) {
    if (frame === 36) scene.userData.portraitStart = 6
    if (frame === 78) scene.userData.portraitStart = -Infinity
    pose(frame / 6, frame === 78)
    for (const [i, mesh] of [trunk, ...shoes].entries()) assert.ok(mesh.matrixWorld.equals(fixed[i]))
    const local = trunk.matrixWorld.clone().invert().multiply(dress.matrixWorld)
    let lowest = Infinity
    for (let i = 0; i < dress.geometry.attributes.position.count; i++) {
      dress.getVertexPosition(i, point).applyMatrix4(local)
      if (Math.abs(point.x) < 24.9 && Math.abs(point.z) < 14.96) lowest = Math.min(lowest, point.y)
    }
    assert.ok(lowest >= seat, 'hem inside the lid at frame ' + frame)
    if (frame >= 55) assert.ok(lowest < seat + 0.5, 'gap above the seat')
  }
})

test('Asta’s plume flexes from the pin and comes to rest after she sits', () => {
  const { scene, pose } = model(residentsIn('lighting')[0])
  const position = scene.getObjectByName('Ostrich plume').geometry.attributes.position
  let pin = 0, tip = 0
  for (let i = 1; i < position.count; i++) {
    if (position.getX(i) < position.getX(tip)) tip = i
    if (position.getX(i) > position.getX(pin)) pin = i
  }
  pose(0)
  const read = (i) => new Vector3().fromBufferAttribute(position, i)
  const base = read(pin), rest = read(tip)
  let greatest = 0, rebound = 0, previous = rest
  for (let frame = 0; frame <= 780; frame++) {
    if (frame === 447) scene.userData.portraitStart = frame / 60
    pose(frame / 60)
    const point = read(tip)
    assert.ok(read(pin).distanceTo(base) < 0.01)
    assert.ok(point.distanceTo(previous) < 1.6)
    if (frame < 447) greatest = Math.max(greatest, point.distanceTo(rest))
    if (frame > 624) rebound = Math.max(rebound, point.distanceTo(rest))
    previous = point
  }
  assert.ok(greatest > 3 && rebound > 3)
  assert.ok(previous.distanceTo(rest) < 0.01)
  scene.userData.portraitStart = -Infinity
  for (const t of [2.7, 6.3, 12]) {
    pose(t, true)
    assert.ok(read(tip).distanceTo(rest) < 0.01)
  }
})

test('The far side of Asta’s felt brim curls up while the near edge stays in her pinch', () => {
  const { scene, pose } = model(residentsIn('lighting').find((p) => p.profile === 'Arden'))
  const head = scene.getObjectByName('Eyelids').parent
  const hand = scene.getObjectByName('Fingers')
  const rim = []
  const vertex = new Vector3()
  const finger = new Vector3()
  let raised = 0
  for (let i = 0; i < head.geometry.attributes.position.count; i++) {
    head.getVertexPosition(i, vertex)
    const { x, y, z } = vertex
    if (x > 15 && y > 14 && y < 16 && Math.abs(z) < 4) raised++
    if (x < -12 && y > 11 && y < 14 && z > 1 && z < 8) rim.push(i)
  }
  assert.ok(raised >= 8)
  for (let frame = 320; frame <= 400; frame++) {
    pose(frame / 60)
    hand.getVertexPosition(hand.userData.tips[1], finger)
    head.worldToLocal(hand.localToWorld(finger))
    assert.ok(rim.some((i) => head.getVertexPosition(i, vertex).distanceTo(finger) < 0.7), 'pinch at ' + frame)
  }
})

test('Asta holds the rolled brim through the second flash and both shutter cues stay dark with motion reduced', () => {
  const [asta, frank] = residentsIn('lighting').map(model)
  const light = frank.scene.getObjectByName('Camera flash')
  const head = asta.scene.getObjectByName('Eyelids').parent
  const hand = asta.scene.getObjectByName('Fingers')
  const tip = hand.userData.tips[1]
  for (let f = 320; f <= 400; f += 2) {
    asta.pose(f / 60)
    const finger = new Vector3().fromBufferAttribute(hand.geometry.attributes.position, tip)
    const local = head.worldToLocal(hand.localToWorld(finger))
    assert.ok(Math.abs(Math.hypot(local.x, local.z) - 14.43) < 0.9, 'radius at ' + f)
    assert.ok(Math.abs(local.y - 12.45) < 0.7, 'height at ' + f)
  }
  for (const f of [235, 373]) {
    frank.pose(f / 60)
    assert.ok(light.intensity > 1100)
    frank.pose(f / 60, true)
    assert.equal(light.intensity, 0)
    frank.pose((f + 20) / 60)
    assert.equal(light.intensity, 0)
  }
})

test('No elbow or hand jumps through the hat tip, pen reset or backswing', () => {
  for (const [room, start, end] of [
    ['lighting', 4.45, 7.5],
    ['lobby', 10.87, 11.16],
    ['bowling', 10.47, 10.91],
  ]) {
    const { scene, pose } = model(residentsIn(room)[0])
    const joints = []
    scene.traverse((m) => {
      if (['Forearm', 'Fingers'].includes(m.name)) joints.push(m)
    })
    pose(start)
    const prev = joints.map((m) => m.position.clone())
    for (let t = start + 0.02; t <= end; t += 0.02) {
      pose(t)
      joints.forEach((m, i) => {
        assert.ok(prev[i].distanceTo(m.position) < 5, room + ' at ' + t)
        prev[i].copy(m.position)
      })
    }
  }
})

test('All eleven walkers plant at least one shoe through strides, service turns and reversals', () => {
  for (const [room, period, index = 0] of [
    ['linen', 32],
    ['greenhouse', 55],
    ['reception', 39],
    ['archive', 42],
    ['cocoa', 41],
    ['skates', 48],
    ['lighting', 14.4, 1],
    ['barrels', 71],
    ['restaurant', 48],
    ['sorting', 21.37],
    ['rotunda', 26.3],
  ]) {
    const person = residentsIn(room)[index]
    const { scene, pose } = model(person)
    const shoes = scene.getObjectsByProperty('name', 'Shoe')
    const last = new Map()
    let steps = 0
    for (let i = 0; i < period * 30; i++) {
      const t = i / 30
      pose(t)
      let grounded = 0
      for (const shoe of shoes) {
        const toe = shoe.localToWorld(new Vector3(0, -5.6, 13.18)),
          heel = shoe.localToWorld(new Vector3(0, -5.6, -5.88))
        assert.ok(Math.min(toe.y, heel.y) > -1e-6, person.name + ' floor ' + t)
        if (Math.max(toe.y, heel.y) < 1e-7) {
          grounded++
          const prev = last.get(shoe)
          if (prev) {
            assert.ok(
              prev.toe.distanceTo(toe) < 1e-5 && prev.heel.distanceTo(heel) < 1e-5,
              person.name + ' sliding at ' + t,
            )
          } else steps++
          last.set(shoe, { toe, heel })
        } else last.delete(shoe)
      }
      assert.ok(grounded, person.name + ' airborne at ' + t)
    }
    assert.ok(steps >= 14, person.name)
  }
})

test('Both pairs of canvas shoes stay on their prints as the players crouch and reach', () => {
  for (const person of residentsIn('beach')) {
    const { scene, pose } = model(person)
    const shoes = scene.getObjectsByProperty('name', 'Shoe')
    const prints = scene.getObjectsByProperty('name', 'Shore contact')
    assert.equal(shoes.length, 2)
    assert.equal(prints.length, 2)
    const sole = new Vector3()
    for (const [i, shoe] of shoes.entries()) {
      const { position } = shoe.geometry.attributes
      const tread = []
      for (let j = 0; j < position.count; j++) {
        const y = position.getY(j)
        assert.ok(y >= -5.601)
        if (y < -5.59) tread.push(j)
      }
      assert.ok(tread.length >= 24)
      for (const t of [0, 0.41, 1.7, 3.54, 4.97, 6.3]) {
        pose(t)
        const print = prints[i]
        assert.ok(print.position.y > 0 && print.position.y < 0.25)
        for (const j of tread) {
          shoe.localToWorld(sole.fromBufferAttribute(position, j))
          assert.ok(Math.abs(sole.y) < 1e-5)
          print.worldToLocal(sole)
          assert.ok(Math.hypot(sole.x / 30.5, sole.y / 27) < 0.7)
        }
      }
    }
  }
})

test('Nina’s curved peak clears her eyes and the beach ball through a complete volley', () => {
  const { scene, pose } = model(residentsIn('beach').find((p) => p.profile === 'Nini'))
  const head = scene.getObjectByName('Eyelids').parent
  const ball = scene.getObjectByName('Beach ball')
  const positions = head.geometry.attributes.position
  const peak = []
  for (let i = 0; i < positions.count; i++) {
    if (positions.getZ(i) > 10) peak.push(new Vector3().fromBufferAttribute(positions, i))
  }
  assert.ok(peak.some((p) => p.z > 12 && Math.abs(p.x) < 0.5))
  assert.ok(peak.every((p) => p.y > 9))
  const center = new Vector3()
  const minScale = Math.min(...head.scale.toArray())
  for (let i = 0; i <= 378; i += 3) {
    pose(i / 60)
    head.worldToLocal(ball.getWorldPosition(center))
    // Account for the head's nonuniform scale and the welded end caps.
    for (const vertex of peak)
      assert.ok(vertex.distanceTo(center) * minScale > 11.51)
  }
})

test('Nina’s plaits swing through the catch, clear her back and settle when motion is reduced', () => {
  const { scene, pose } = model(residentsIn('beach').find((p) => p.profile === 'Nini'))
  const plaits = scene.getObjectsByProperty('name', 'Plait')
  const chest = scene.getObjectByName('Torso')
  assert.equal(plaits.length, 2)
  const ties = () => plaits.map((strand) => chest.worldToLocal(strand.localToWorld(new Vector3(0, -16.3, -2.5))))
  let travel = 0
  pose(0)
  const start = ties()
  for (let i = 1; i <= 378; i++) {
    pose(i / 60)
    const tips = ties()
    for (const [index, tip] of tips.entries()) {
      assert.ok(tip.z < -8.2, 'ribbon at ' + i / 60)
      travel = Math.max(travel, tip.distanceTo(start[index]))
    }
    assert.ok(tips[1].distanceTo(tips[0]) > 9, 'ribbons at ' + i / 60)
  }
  assert.ok(travel > 2)
  pose(1.7, true)
  const still = plaits.map((s) => s.quaternion.clone())
  pose(4.83, true)
  plaits.forEach((s, i) => assert.ok(s.quaternion.equals(still[i])))
})

test('Nina’s loose tufts flick below the knots without passing through her back', () => {
  const { scene, pose } = model(residentsIn('beach').find((p) => p.profile === 'Nini'))
  const chest = scene.getObjectByName('Torso')
  for (const strand of scene.getObjectsByProperty('name', 'Plait')) {
    const { attributes, morphAttributes, morphTargetsRelative } = strand.geometry
    assert.ok(morphTargetsRelative)
    const flick = morphAttributes.position[0]
    const ends = []
    const offset = new Vector3()
    const vertex = new Vector3()
    for (let i = 0; i < attributes.position.count; i++) {
      offset.fromBufferAttribute(flick, i)
      if (attributes.position.getY(i) >= -17.3) assert.equal(offset.lengthSq(), 0)
      if (attributes.position.getY(i) < -19) ends.push(i)
    }
    assert.ok(ends.some((i) => offset.fromBufferAttribute(flick, i).length() > 1))
    let low = 0
    let high = 0
    let nearest = -Infinity
    for (let i = 0; i <= 378; i += 3) {
      pose(i / 60)
      strand.updateWorldMatrix(true, false)
      const toChest = chest.matrixWorld.clone().invert().multiply(strand.matrixWorld)
      const weight = strand.morphTargetInfluences[0]
      low = Math.min(low, weight)
      high = Math.max(high, weight)
      for (const j of ends) {
        vertex.fromBufferAttribute(attributes.position, j).addScaledVector(offset.fromBufferAttribute(flick, j), weight)
        nearest = Math.max(nearest, vertex.applyMatrix4(toChest).z)
      }
    }
    assert.ok(nearest < -8)
    assert.ok(low < -0.85 && high > 0.85)
    pose(1.7, true)
    const held = strand.morphTargetInfluences[0]
    pose(4.83, true)
    assert.equal(strand.morphTargetInfluences[0], held)
  }
})

test('The conversation shot fits both figures on the way out, back and at the reduced-motion stop', () => {
  for (const id of ['malte', 'frank']) {
    const person = { ...cast.find((p) => p.id === id) }
    const { pose } = model(person)
    const { spot, height } = person
    const unit = locations[person.room].playerScale
    const shots = [
      [468, 690, false],
      [276, 320, false],
      [390, 211, true],
      [320, 142, true],
    ]
    function check() {
      const at = person.labelAt
      for (const [width, h, phone] of shots) {
        const zoom = twoShotScale(spot, at, unit, width, h)
        const middle = spot.x + (at.x - spot.x) * (phone ? 0.54 : 0.5)
        const centre = (spot.y + at.y - height) / 2
        for (const feet of [spot, at]) {
          const x = width / 2 + (feet.x - middle) * zoom
          const y = h / 2 + (feet.y - centre) * zoom
          assert.ok(Math.min(x, width - x) >= 30 * unit * zoom, id)
          assert.ok(y < h && y - height * zoom > 0, id)
        }
        assert.ok(height * zoom > 55, id)
      }
    }
    for (let i = 0; i <= 26 * 6; i++) {
      pose(i / 6, false, spot)
      check()
    }
    pose(0, true, spot, true)
    check()
  }
})

test('Frank and Malte carry the name tag along their route without changing the conversation mark', () => {
  for (const profile of ['Frank', 'Milo']) {
    const person = { ...residents.find((p) => p.profile === profile) }
    const { scene, pose } = model(person)
    const root = scene.getObjectByName(person.name)
    const mark = { ...person.spot }
    const first = { ...person.look }
    let travel = 0
    for (let i = 0; i <= 30; i++) {
      pose(i / 4)
      assert.deepEqual(person.labelAt, ground(root.position))
      travel = Math.max(travel, Math.abs(person.labelAt.x - first.x))
    }
    assert.ok(travel > 45)
    pose(1, true)
    const still = { ...person.labelAt }
    pose(6, true)
    assert.deepEqual(person.labelAt, still)
    assert.deepEqual(person.spot, mark)
    assert.deepEqual(person.look, first)
    assert.equal(person.now, undefined)
  }
})

test('Nina gathers the pass on her opening line and lets it go again after a quick exit', () => {
  const pair = residentsIn('beach').map(model)
  const nina = pair[0].scene
  const clock = beachVolley(nina)
  const cue = nina.userData.volley
  pair[1].scene.userData.volley = cue
  const ball = nina.getObjectByName('Beach ball')
  const hands = nina.getObjectsByProperty('name', 'Fingers')
  const hello = { id: 'nina', beat: 'hello' }
  // Upper half of a throw to Gustav. The greeting must wait for the return.
  clock(2, hello, false)
  clock(5.9, hello, false)
  assert.equal(cue.owner, null)
  assert.equal(cue.at, 5.9)
  for (let i = 0; i < 93; i++) {
    const t = 5.9 + i / 60
    clock(t, hello, false)
    pair.forEach((m) => m.pose(t))
    if (i < 25) continue
    const palms = hands[0].getWorldPosition(new Vector3()).lerp(hands[1].getWorldPosition(new Vector3()), 0.5)
    assert.ok(palms.distanceTo(ball.getWorldPosition(new Vector3())) < 1e-5)
  }
  assert.equal(cue.owner, 'nina')
  assert.ok(cue.mix > 0 && cue.mix < 1)
  for (let i = 93; i <= 140; i++) clock(5.9 + i / 60, null, false)
  assert.equal(cue.owner, null)
  assert.ok(cue.at > 7.11)
  clock(13.6, { id: 'nina', beat: 'answer' }, false)
  assert.equal(cue.owner, null)
})

test('Gustav keeps both soles planted and both ribbons facing out through the volley', () => {
  const { scene, pose } = model(residentsIn('beach').find(p => p.profile === 'Gus'))
  const clock = beachVolley(scene)
  const legs = scene.getObjectsByProperty('name', 'Thigh')
  const shoes = scene.getObjectsByProperty('name', 'Shoe')
  assert.equal(legs.length, 2)
  assert.equal(shoes.length, 2)
  const cols = 36
  const soles = []
  for (let frame = 0; frame <= 384; frame += 6) {
    const t = frame / 60, still = frame === 384
    clock(t, null, still)
    pose(t, still)
    for (const [i, leg] of legs.entries()) {
      const side = i ? 1 : -1
      const shoe = shoes[i].matrixWorld
      if (!frame) soles.push(shoe.clone())
      assert.ok(shoe.equals(soles[i]))
      const { position: p, color } = leg.geometry.attributes
      // Project onto the side of the leg. Both triangles of every strip
      // must retain their winding, including on the inside of a deep bend.
      const facing = (a, b, c) => side * (
        (p.getY(b) - p.getY(a)) * (p.getZ(c) - p.getZ(a)) -
        (p.getZ(b) - p.getZ(a)) * (p.getY(c) - p.getY(a))
      )
      // The last two rings duplicate the caps.
      for (let k = cols / 2; k < p.count - 3 * cols; k += cols) {
        assert.ok(color.getX(k) > 3 * color.getY(k), 'orange ribbon')
        for (const edge of [k - 4, k + 4])
          assert.ok(color.getY(edge) > 0.6 * color.getX(edge) && color.getX(edge) > color.getY(edge), 'cream cord')
        for (let j = k - 5; j < k + 5; j++) {
          assert.ok(facing(j, j + 1, j + cols + 1) > 0)
          assert.ok(facing(j, j + cols + 1, j + cols) > 0)
        }
      }
    }
  }
})

test('Gustav wears six continuous waves of gold with no folded-over stitches', () => {
  const scene = new Scene()
  scene.userData.profile = 'Gus'
  const shirt = new Section(scene)
  garment(shirt, 0xe76522, [[-4, 14, 9], [8, 13, 8], [20, 12, 8]], 24)
  const { grid, cols } = shirt.bandSurface
  const line = grid.findIndex(([h]) => h === 8)
  const heights = []
  for (let i = 0; i < cols; i++) {
    const j = 3 * (line * cols + i)
    heights.push(shirt.vertices[j + 1])
    assert.ok(shirt.pigment[j + 1] > 0.28 * shirt.pigment[j], 'gold at every angle')
    for (let k = 3 * i + 1; k < 3 * cols * (grid.length - 1); k += 3 * cols)
      assert.ok(shirt.vertices[k] < shirt.vertices[k + 3 * cols])
  }
  assert.equal(heights.filter((h, i) => h > 9 && h > heights.at(i - 1) && h > heights[(i + 1) % cols]).length, 6)
  assert.ok(Math.min(...heights) < 7)
})

test('Gustav’s curls spring on the catch, clear his eyes and settle with reduced motion', () => {
  const { scene, pose } = model(residentsIn('beach').find((p) => p.profile === 'Gus'))
  const head = scene.getObjectByName('Eyelids').parent
  const { faceCount, fringe } = head.userData
  const position = head.geometry.attributes.position
  const trail = head.geometry.morphAttributes.position[head.morphTargetDictionary.trail]
  const tip = new Vector3()
  const nearby = []
  let loose = fringe
  for (let i = faceCount; i < position.count; i++) {
    if (i >= fringe && trail.getY(i) < trail.getY(loose)) loose = i
    if (position.getZ(i) > 4.5 && position.getY(i) < 10) nearby.push(i)
  }
  assert.ok(nearby.length > 0)
  let low = Infinity, high = -Infinity
  for (let i = 0; i <= 378; i += 3) {
    pose(i / 60)
    for (const index of nearby) {
      head.getVertexPosition(index, tip)
      assert.ok(tip.y > 7.23 || Math.abs(tip.x) > 5.06 || tip.z < 5, 'lock over the eye')
    }
    head.getVertexPosition(loose, tip)
    low = Math.min(low, tip.y)
    high = Math.max(high, tip.y)
  }
  assert.ok(high - low > 0.65)
  for (const t of [9, 17]) {
    pose(t, true)
    assert.ok(head.getVertexPosition(loose, tip).equals(new Vector3().fromBufferAttribute(position, loose)))
  }
})

test('Gustav’s folded sunglasses pivot at the collar and settle between volleys', () => {
  const { scene, pose } = model(residentsIn('beach').find((p) => p.profile === 'Gus'))
  const clock = beachVolley(scene)
  const frames = scene.getObjectByName('Sunglasses')
  assert.equal(frames.parent.name, 'Torso')
  const hook = frames.position.clone()
  const rim = new Vector3(5, -16, 5)
  const sample = (t, speaker = null, reduced = false) => {
    clock(t, speaker, reduced)
    pose(t, reduced)
    assert.ok(frames.position.equals(hook))
    return rim.clone().applyMatrix4(frames.matrix)
  }
  const rest = sample(0)
  let last = rest
  for (let i = 1; i <= 378; i++) {
    const current = sample(i / 60)
    assert.ok(current.distanceTo(last) < 0.4, 'the hook must not snap across the catch')
    if (i === 214) assert.ok(current.z > rest.z + 2.5)
    if (i === 286) assert.ok(current.z > rest.z + 2)
    last = current
  }
  assert.ok(last.equals(rest))
  const hello = { id: 'gustav', beat: 'hello' }
  for (let i = 379; i <= 684; i++) last = sample(i / 60, hello)
  assert.equal(scene.userData.volley.owner, 'gustav')
  assert.ok(last.equals(rest))
  assert.ok(sample(12, hello, true).equals(rest))
  assert.ok(sample(16, null, true).equals(rest))
})

test('Gustav’s curls lift on a catch without shifting the roots or touching the ball', () => {
  const [a, b] = residentsIn('beach').map(model)
  const clock = beachVolley(a.scene)
  b.scene.userData.volley = a.scene.userData.volley
  const ball = a.scene.getObjectByName('Beach ball')
  const head = b.scene.getObjectByName('Eyelids').parent
  const { crown, fringe } = head.userData
  const rest = head.geometry.attributes.position
  const p = new Vector3(), q = new Vector3()
  const toBall = ball.matrixWorld.clone()
  let lift = 0, roots = 0
  assert.ok(crown < fringe)
  for (let i = 0; i <= 378; i++) {
    const reduced = i === 378
    clock(i / 60, null, reduced)
    a.pose(i / 60, reduced)
    b.pose(i / 60, reduced)
    toBall.copy(ball.matrixWorld).invert().multiply(head.matrixWorld)
    for (let j = crown; j < fringe; j++) {
      head.getVertexPosition(j, p)
      q.fromBufferAttribute(rest, j)
      if (Math.abs(q.x) < 6 && q.y < 15) {
        roots++
        assert.ok(p.equals(q))
      }
      if (reduced) assert.ok(p.equals(q))
      lift = Math.max(lift, Math.abs(p.y - q.y))
      assert.ok(p.applyMatrix4(toBall).length() > 11.2)
    }
  }
  assert.ok(roots && lift > 0.3)
})

test('Gustav rolls a caught ball onto one fingertip, retaining its spin through release', () => {
  const [a, b] = residentsIn('beach').map(model)
  const clock = beachVolley(a.scene)
  const cue = a.scene.userData.volley
  b.scene.userData.volley = cue
  const hand = b.scene.getObjectByName('Fingers')
  const ball = a.scene.getObjectByName('Beach ball')
  const hello = { id: 'gustav', beat: 'hello' }
  const contact = () => {
    const tip = hand.userData.tips[3]
    const pad = new Vector3()
    for (let i = tip; i < tip + 9; i++)
      pad.addScaledVector(new Vector3().fromBufferAttribute(hand.geometry.attributes.position, i), 1 / 9)
    return ball.worldToLocal(hand.localToWorld(pad))
  }
  function sample(t, line, reduced = false) {
    clock(t, line, reduced)
    a.pose(t, reduced)
    b.pose(t, reduced)
  }
  // Arrive late in the gather. Never rewind to the default pose.
  sample(4.22, hello)
  let rotation = ball.quaternion.clone()
  for (let i = 1; i < 214; i++) {
    sample(4.22 + i / 60, i < 121 ? hello : null)
    const angle = rotation.angleTo(ball.quaternion)
    assert.ok(angle < 0.1, 'panel jump at ' + i)
    if (i >= 53 && i <= 120) {
      assert.equal(cue.at, 4.22)
      assert.ok(angle > 0.08)
      assert.ok(contact().distanceTo(new Vector3(0, -11.51, 0)) < 0.001)
    }
    rotation.copy(ball.quaternion)
  }
  assert.equal(cue.owner, null)
  assert.ok(cue.at > 4.82)
  sample(9, hello, true)
  rotation.copy(ball.quaternion)
  const held = ball.position.clone()
  sample(19, hello, true)
  assert.ok(ball.position.equals(held) && ball.quaternion.equals(rotation))
  assert.ok(contact().distanceTo(new Vector3(0, -11.51, 0)) < 0.001)
  sample(21, null, true)
  assert.equal(cue.at, 0)
})

test('The vinyl yields along each incoming throw, keeps its grip width and settles before the next lift', () => {
  const { scene, pose } = model(residentsIn('beach')[0])
  const ball = scene.getObjectByName('Beach ball')
  const clock = beachVolley(scene)
  const at = (t, pass, quiet = false) => {
    clock(t, null, quiet)
    pose(t, quiet)
    const length = (v) => v.applyQuaternion(ball.quaternion.clone().invert()).applyMatrix4(ball.matrix)
      .distanceTo(ball.position)
    assert.ok(Math.abs(ball.matrix.determinant() - 1) < 1e-6)
    assert.ok(Math.abs(length(new Vector3(1, 0, 0)) - 1) < 1e-6)
    return length(new Vector3(0, 0.8, pass % 2 ? 0.6 : -0.6))
  }
  for (const pass of [0, 1, 2, 3]) {
    const start = pass * 3.15
    assert.ok(Math.abs(at(start, pass) - 1) < 1e-6)
    const press = at(start + 0.084, pass)
    assert.ok(press > 0.9 && press < 0.94)
    const rebound = at(start + 0.235, pass)
    assert.ok(rebound > 1 && rebound < 1.03)
    assert.ok(Math.abs(at(start + 0.4, pass) - 1) < 1e-6)
  }
  assert.ok(Math.abs(at(12.68, 4, true) - 1) < 1e-6)
})

test('A beach catch and its return pass match palm position and velocity', () => {
  const pair = residentsIn('beach').map(model)
  const ball = pair[0].scene.getObjectByName('Beach ball')
  const at = (t) => {
    pair.forEach((m) => m.pose(t))
    return ball.getWorldPosition(new Vector3())
  }
  for (let i = 0; i < 8; i++) {
    const { scene } = pair[i % 2]
    const hands = scene.getObjectsByProperty('name', 'Fingers')
    for (let n = 0; n <= 60; n++) {
      const t = i * 3.15 + (1.67 * n) / 60
      const center = at(t)
      const palms = hands[0]
        .getWorldPosition(new Vector3())
        .lerp(hands[1].getWorldPosition(new Vector3()), 0.5)
      assert.ok(center.distanceTo(palms) < 1e-5, 'contact at ' + t)
    }
    for (const t of [i * 3.15 + 1.67, (i + 1) * 3.15]) {
      const dt = 0.0001
      const before = at(t)
        .sub(at(t - dt))
        .divideScalar(dt)
      const after = at(t + dt)
        .sub(at(t))
        .divideScalar(dt)
      assert.ok(before.distanceTo(after) < 0.25, 'speed at ' + t)
    }
  }
})

test('Both beach players cast the volley onto the sand without clipping the projected joints', () => {
  for (const person of residentsIn('beach')) {
    const { scene, pose } = model(person)
    const shadow = scene.getObjectByName('Volley shadow')
    const points = shadow.material.uniforms.joints.value
    const hands = scene.getObjectsByProperty('name', 'Fingers')
    const root = shadow.parent
    const projected = new Vector3(), actual = new Vector3()
    assert.equal(points.length, 14)
    for (let frame = 0; frame <= 378; frame += 3) {
      pose(frame / 60)
      for (const p of points) assert.ok(Math.abs(p.x) < 85 && Math.abs(p.y) < 85)
      for (const [i, hand] of hands.entries()) {
        const p = points[7 + 6 * i]
        root.localToWorld(projected.set(p.x + shadow.position.x, 0, p.y + shadow.position.z))
        hand.getWorldPosition(actual)
        assert.ok(Math.abs(projected.x - actual.x - actual.y * sunX) < 1e-5)
        assert.ok(Math.abs(projected.z - actual.z - actual.y * sunZ) < 1e-5)
      }
    }
    pose(2, true)
    const rest = points.map(p => p.clone())
    pose(5.8, true)
    assert.deepEqual(points, rest)
  }
})

test('The beach ball rolls through both catches and the wash follows the held pose', () => {
  const pair = residentsIn('beach').map(model)
  const beach = new Scene()
  for (const m of pair) beach.add(m.scene)
  const ball = beach.getObjectByName('Beach ball')
  const uniforms = {}
  const wash = bindShore(beach, uniforms)
  const sample = (time, reduced = false) => {
    pair.forEach(m => m.pose(time, reduced))
    wash()
    const center = ball.getWorldPosition(new Vector3())
    const shadow = uniforms.ballOverSand.value
    assert.ok(shadow.distanceTo(new Vector3(center.x + 512, 700 + center.z * sin, center.y)) < 1e-6)
    return new Vector3(0, 1, 0).applyQuaternion(ball.quaternion)
  }
  for (const time of [1.67, 3.15, 4.82, 6.3]) {
    const dt = 0.0001
    const before = sample(time - dt)
    const at = sample(time)
    const after = sample(time + dt)
    const incoming = at.clone().sub(before).divideScalar(dt)
    const outgoing = after.sub(at).divideScalar(dt)
    assert.ok(incoming.length() > 2)
    assert.ok(incoming.distanceTo(outgoing) < 0.02, 'continuous spin at ' + time)
  }
  const still = sample(2, true)
  const position = uniforms.ballOverSand.value.clone()
  assert.deepEqual(sample(9, true), still)
  assert.deepEqual(uniforms.ballOverSand.value, position)
  for (const [i, sole] of uniforms.soles.value.entries()) {
    const anchor = residentsIn('beach')[Math.floor(i / 2)].look
    assert.ok(Math.hypot(sole.x - anchor.x, sole.y - anchor.y) < 4)
    assert.ok(Math.abs(Math.hypot(sole.z, sole.w) - 1) < 1e-6)
  }
})

test('Station visits cover distinct work areas and leave their equipment behind', () => {
  for (const [room, fixture, marks] of [
    [
      'reception',
      'Desk bell',
      [
        [401, 238],
        [382, 245],
        [424, 223],
      ],
    ],
    [
      'archive',
      'Card catalogue',
      [
        [365, 327],
        [352, 330],
        [388, 319],
      ],
    ],
    [
      'greenhouse',
      'Planter',
      [
        [435, 542],
        [431, 517],
        [391, 510],
        [360, 513],
      ],
    ],
    [
      'cocoa',
      'Milk station',
      [
        [441, 318],
        [410, 306],
        [483, 334],
      ],
    ],
    [
      'skates',
      null,
      [
        [306, 241],
        [367, 262],
        [229, 212],
      ],
    ],
    [
      'restaurant',
      null,
      [
        [320, 234],
        [586, 314],
        [454, 233],
        [350, 203],
      ],
    ],
    [
      'barrels',
      null,
      [
        [325, 305],
        [588, 186],
        [451, 247],
        [370, 283],
      ],
    ],
    [
      'linen',
      null,
      [
        [354, 319],
        [459, 336],
        [442, 281],
        [396, 296],
      ],
    ],
  ]) {
    const person = residentsIn(room)[0],
      { scene, pose } = model(person)
    const root = scene.getObjectByName(person.name)
    const fixed = fixture ? scene.getObjectByName(fixture) : null
    pose(0)
    const before = fixed?.matrixWorld.clone()
    const counts = marks.map(() => 0)
    for (let i = 0; i < 180; i++) {
      pose(i / 4)
      if (fixture) assert.ok(fixed.matrixWorld.equals(before), room)
      marks.forEach(([x, y], j) => {
        if (root.position.distanceTo(new Vector3(...world({ x, y, h: 0 }))) < 0.001) counts[j]++
      })
    }
    assert.ok(
      counts.every((n) => n >= 8),
      room + ' ' + counts,
    )
  }
})

test('A visitor gets a wave on arrival, with no repeated greeting while waiting or on another floor', () => {
  const person = residentsIn('reception')[0],
    { scene, pose } = model(person)
  const wrist = scene.getObjectsByProperty('name', 'Fingers')[0]
  const here = { x: 363, y: 279, h: 0 },
    far = { x: 592, y: 349, h: 0 }
  const visit = (p, frames) => {
    let peak = 0
    // Hold the station time fixed to isolate the response from the work pose.
    for (let i = 0; i < frames; i++) {
      pose(0.12, false, p)
      peak = Math.max(peak, wrist.position.y)
    }
    return peak
  }
  assert.ok(visit({ ...here, h: 88 }, 60) < 60)
  assert.ok(visit(here, 45) > 86)
  visit(here, 100)
  assert.ok(visit(here, 210) < 60)
  visit(far, 100)
  assert.ok(visit(here, 45) > 86)
  pose(2, true, here)
  assert.ok(wrist.position.y < 60)
})

test('The parcel can be checked without stamping, then stamped on a later visit', () => {
  const pair = residentsIn('sorting').map(model)
  const seal = pair[0].scene.getObjectByName('Postal seal'),
    stamp = pair[1].scene.getObjectByName('Cancellation stamp')
  for (const [t, stamped] of [
    [8.58, true],
    [8.58 + 21.368, false],
    [8.58 + 2 * 21.368 + 3.87, true],
  ]) {
    for (const { pose } of pair) pose(t)
    assert.equal(seal.visible, stamped)
    const gap = seal.getWorldPosition(new Vector3()).distanceTo(stamp.localToWorld(new Vector3(0, -6, 0)))
    assert.equal(gap < 0.2, stamped)
  }
})

test('Every resident and Signe articulate both hands and face, then settle in reduced motion', () => {
  const far = { x: -900, y: 900, h: 500 }
  for (const person of everyone) {
    const { scene, pose } = model(person)
    const hands = [],
      faces = []
    scene.traverse((m) => {
      if (m.userData.digits) hands.push(m)
      if (m.morphTargetDictionary?.smile !== undefined) faces.push(m)
    })
    assert.equal(hands.length, 2, person.name)
    assert.equal(faces.length, 1, person.name)
    function sample(t, reduced = false) {
      pose(t, reduced, far)
      const face = faces[0]
      const eyes = face.children.find((m) => m.name.startsWith('Eye'))
      const result = [
        ...hands.map((h) =>
          h.userData.tips.flatMap((k) =>
            new Vector3().fromBufferAttribute(h.geometry.attributes.position, k).toArray(),
          ),
        ),
        face.morphTargetInfluences.slice(),
        Array.from(eyes.geometry.attributes.position.array),
      ]
      for (const section of result) assert.ok(section.every(Number.isFinite), person.name)
      return result
    }
    const start = sample(0.45)
    const frames = [1.5, 3.97, 6.3, 9.06, 13.73, 17.64, 23.86].map((t) => sample(t))
    start.forEach((section, i) =>
      assert.ok(
        frames.some((frame) => frame[i].some((v, k) => Math.abs(v - section[k]) > 0.001)),
        person.name + ' section ' + i,
      ),
    )
    const rest = sample(2, true)
    sample(4.5)
    assert.deepEqual(sample(19, true), rest, person.name)
  }
})

test('The near trouser crease stays behind the checked jacket through the turn', () => {
  const { scene, pose } = model(residents.find((p) => p.profile === 'Ivo'))
  const jacket = scene.getObjectByName('Torso')
  const thigh = scene.getObjectsByProperty('name', 'Thigh')[1]
  const cloth = thigh.geometry.attributes.position
  const ray = new Raycaster()
  const eye = new Vector3(0, 0.425, 0.905).normalize()
  const point = new Vector3()
  for (const t of [15.35, 15.5, 15.68, 15.8, 16.05]) {
    pose(t)
    let samples = 0
    for (let i = 0; i < cloth.count; i++) {
      point.fromBufferAttribute(cloth, i)
      if (point.y < -4.2 || point.y > 0 || point.z < 2.5) continue
      ray.set(thigh.localToWorld(point), eye)
      assert.ok(ray.intersectObject(jacket, false).length, 'exposed thigh at ' + t)
      samples++
    }
    assert.ok(samples > 4)
  }
})

test('Ivar’s ribbon clears the rolled felt on both sides of the brass stud', () => {
  const { scene, pose } = model(residents.find((p) => p.profile === 'Ivo'))
  pose(16.5)
  const hat = scene.getObjectByName('Mouthpiece').parent.parent
  const [start, end] = hat.userData.headband
  const { position, finishKind } = hat.geometry.attributes
  const down = hat.localToWorld(new Vector3(0, -1, 0)).sub(hat.getWorldPosition(new Vector3())).normalize()
  const ray = new Raycaster()
  const point = new Vector3()
  let front = 0, back = 0
  // The felt shell precedes the ribbon. Exclude the stud and its backing,
  // which overlap the wrap by design.
  let shellEnd = end
  for (let i = start; i < end; i++) {
    if (Math.abs(finishKind.getX(i) - 0.43) > 0.001) continue
    shellEnd = Math.min(shellEnd, i)
    point.fromBufferAttribute(position, i)
    if (point.y > 12 || Math.hypot(point.x, point.z) < 9.3) continue
    const { x, y, z } = point
    ray.set(hat.localToWorld(point.set(x, 22, z)), down)
    const felt = ray.intersectObject(hat, false).find(({ face }) =>
      face.a >= start && face.a < shellEnd)
    assert.ok(felt)
    assert.ok(y - hat.worldToLocal(felt.point).y > 0.15, 'ribbon touches the brim')
    if (z > 5) front++
    if (z < 2) back++
  }
  assert.ok(front > 2 && back > 2)
})

test('Ivar loads his back leg and rises over the forward shoe for the solo', () => {
  const player = residents.find((p) => p.profile === 'Ivo')
  const { scene, pose } = model(player)
  const torso = scene.getObjectByName('Torso')
  const shoes = scene.getObjectsByProperty('name', 'Shoe')
  pose(14.2)
  const low = torso.position.clone()
  const planted = shoes.map((shoe) => shoe.matrixWorld.clone())
  assert.ok(low.z < -2)
  for (let i = 1; i <= 54; i++) {
    pose(14.2 + i / 30)
    for (const [index, shoe] of shoes.entries()) {
      assert.ok(shoe.matrixWorld.equals(planted[index]))
      const hip = torso.position.clone()
      hip.x += Math.sign(shoe.position.x) * 5.65
      assert.ok(hip.distanceTo(shoe.position) < 48.9, 'knee reached full extension')
    }
  }
  assert.ok(torso.position.z > 2 && torso.position.y > low.y + 2)
  assert.ok(torso.position.x > low.x + 6)
  for (let i = 0; i <= 30; i++) pose(16 + i / 30, false, player.look, true)
  assert.equal(torso.position.z, 0)
  pose(14.2, true)
  const held = torso.position.clone()
  pose(16, true)
  assert.ok(torso.position.equals(held))
})

test('Ivar keeps both two-tone shoes planted while he plays and lowers the horn', () => {
  const player = residents.find((p) => p.profile === 'Ivo')
  const { scene, pose } = model(player)
  const shoes = scene.getObjectsByProperty('name', 'Shoe')
  assert.equal(shoes.length, 2)
  const v = new Vector3()
  for (const foot of shoes) {
    const { position, color } = foot.geometry.attributes
    let vamp = 0, cap = 0
    const sole = []
    for (let i = 0; i < position.count; i++) {
      const { x, y, z } = v.fromBufferAttribute(position, i)
      if (y < -5.59) sole.push(i)
      if (y > -3.8 && y < -0.5 && Math.abs(x) > 3.6 && z > 3 && z < 9 && color.getY(i) > 0.17) vamp++
      if (z > 12.5 && y > -4 && color.getY(i) < 0.04) cap++
    }
    assert.ok(vamp > 15 && cap > 5)
    assert.ok(sole.length > 12)
    for (const t of [0, 4, 9, 14, 17, 19, 23, 30]) {
      pose(t)
      for (const i of sole) {
        v.fromBufferAttribute(position, i).applyMatrix4(foot.matrixWorld)
        assert.ok(Math.abs(v.y - player.look.h) < 0.001)
      }
    }
  }
})

test('Ivar keeps the cup clear of his moustache and the brim steady over loose curls', () => {
  const { scene, pose } = model(residents.find((p) => p.profile === 'Ivo'))
  const cup = scene.getObjectByName('Mouthpiece')
  const head = cup.parent.parent
  const { faceCount, headband: [start, end] } = head.userData
  const rest = head.geometry.attributes.position
  const point = new Vector3()
  for (const t of [2, 5.4, 8.55, 14.85, 16.1, 16.7, 17.07, 20.7]) {
    pose(t)
    let samples = 0
    for (let i = 0; i < faceCount; i++) {
      if (rest.getY(i) < 2 || rest.getY(i) > 3.1 || rest.getZ(i) < 6.7) continue
      cup.worldToLocal(head.localToWorld(head.getVertexPosition(i, point)))
      if (Math.hypot(point.x, point.z) > 1.3) continue
      assert.ok(point.y < 0, 'upper lip breaks through the nickel at ' + t)
      samples++
    }
    assert.ok(samples > 20)
  }
  for (const shape of head.geometry.morphAttributes.position) {
    for (let i = start; i < end; i++) {
      assert.equal(point.fromBufferAttribute(shape, i).lengthSq(), 0, shape.name)
    }
  }
})

test('Ivar keeps the mouthpiece and returning slide clear of his bow tie and folded square', () => {
  const { scene, pose } = model(residents.find((p) => p.profile === 'Ivo'))
  const coat = scene.getObjectByName('Torso')
  const horn = scene.getObjectByName('Mouthpiece').parent
  const { position, color } = coat.geometry.attributes
  const silk = []
  for (let i = 0; i < position.count; i++) {
    if (color.getX(i) > 6 * color.getY(i) && position.getY(i) > 22)
      silk.push(new Vector3().fromBufferAttribute(position, i))
  }
  assert.ok(silk.some((v) => v.x < -6 && v.y > 25))
  for (const side of [-1, 1]) assert.ok(silk.some((v) => v.x * side > 4 && v.y > 31))
  const lead = new Line3(new Vector3(), new Vector3(0, 0, 27))
  const slide = new Line3(new Vector3(0, -5, 9), new Vector3(0, -5, 27))
  const point = new Vector3(), nearest = new Vector3()
  for (let frame = 0; frame < 120; frame++) {
    const speaking = frame >= 64 && frame < 95
    pose(17.3 + frame / 30, false, undefined, speaking, { committee: speaking })
    for (const fold of silk) {
      horn.worldToLocal(coat.localToWorld(point.copy(fold)))
      assert.ok(point.distanceTo(lead.closestPointToPoint(point, true, nearest)) > 1.3)
      assert.ok(point.distanceTo(slide.closestPointToPoint(point, true, nearest)) > 1.06)
    }
  }
})

test('Ivar releases all three valves to breathe and takes the horn down for the committee button', () => {
  const person = residents.find((p) => p.profile === 'Ivo')
  const { scene, pose } = model(person)
  const body = scene.getObjectByName('Torso')
  const cup = scene.getObjectByName('Mouthpiece')
  const keys = scene.getObjectsByProperty('name', 'Piston')
  const lip = () => cup.parent.position.clone()
  const height = () => body.worldToLocal(cup.getWorldPosition(new Vector3())).y
  const released = () => keys.every((key) => key.position.y === 3.55)
  pose(16)
  const playing = lip()
  const high = height()
  pose(19.12)
  assert.ok(height() < high - 6 && released())
  pose(20.65)
  assert.ok(lip().distanceTo(playing) < 1e-6)
  for (const committee of [false, true]) {
    for (let i = 0; i < 24; i++) pose((committee ? 23 : 21) + i / 30, false, person.look, true, { committee })
    assert.ok(released())
    assert.ok(committee ? height() < 29 : height() > 36 && height() < 39)
    for (let i = 0; i < 24; i++) pose((committee ? 24 : 22) + i / 30)
    assert.ok(lip().distanceTo(playing) < 1e-6)
  }
  pose(25, true, person.look, true, { committee: true })
  const still = cup.matrixWorld.clone()
  assert.ok(height() < 29 && released())
  pose(42, true, person.look, true, { committee: true })
  assert.ok(still.equals(cup.matrixWorld))
  pose(43, true)
  assert.ok(lip().distanceTo(playing) < 1e-6)
})

test('Ivar keeps three fingertips on their individual pistons through the solo', () => {
  const { scene, pose } = model(residents.find((p) => p.profile === 'Ivo'))
  const hand = scene.getObjectByName('Fingers')
  const keys = scene.getObjectsByProperty('name', 'Piston')
  assert.equal(keys.length, 3)
  for (let frame = 0; frame < 300; frame++) {
    const chat = frame >= 219 && frame < 266
    pose(13.75 + frame / 30, false, undefined, chat, { committee: chat })
    keys.forEach((key, j) => {
      const k = hand.userData.tips[3 - j]
      const center = new Vector3()
      for (let i = k; i < k + 9; i++)
        center.add(new Vector3().fromBufferAttribute(hand.geometry.attributes.position, i))
      const pad = key.worldToLocal(hand.localToWorld(center.divideScalar(9)))
      assert.ok(pad.distanceTo(new Vector3(0, 0.94, 0)) < 0.01, 'valve ' + j + ' frame ' + frame)
    })
  }
})

test('Vera keeps hold of the cord and leaves the booth key flat on the armrest', () => {
  const person = residents.find((p) => p.profile === 'Vera')
  const { scene, pose } = model(person)
  const hand = scene.getObjectsByProperty('name', 'Fingers')[1]
  const key = scene.getObjectByName('Booth key')
  const cord = scene.getObjectByName('Booth key cord')
  const rest = scene.getObjectByName('Cinema armrest')
  function ring(j) {
    const center = new Vector3()
    for (let i = 0; i < 5; i++)
      center.add(new Vector3().fromBufferAttribute(cord.geometry.attributes.position, j * 5 + i))
    return center.multiplyScalar(0.2)
  }
  for (const start of [1.9, 9.3]) {
    scene.userData.boothKeyAt = start
    scene.userData.offer = 1
    pose(start)
    const prev = hand.quaternion.clone(),
      pt = hand.position.clone(),
      k = key.position.clone()
    let peak = 0
    for (let f = 1; f <= 300; f++) {
      scene.userData.offer = Math.max(0, 1 - f / 40)
      pose(start + f / 60)
      assert.ok(hand.position.distanceTo(pt) < 2 && hand.quaternion.angleTo(prev) < 0.15, 'wrist at ' + f)
      assert.ok(key.position.distanceTo(k) < 1.4, 'key at ' + f)
      prev.copy(hand.quaternion)
      pt.copy(hand.position)
      k.copy(key.position)
      peak = Math.max(peak, ring(20).y)
      if (f >= 44 && f <= 224) {
        const pinch = new Vector3(-2.25, -4.54, 1.65).applyQuaternion(hand.quaternion).add(hand.position)
        assert.ok(ring(20).distanceTo(pinch) < 0.001, 'cord slips at ' + f)
        assert.equal(scene.getObjectByName('Kernel').visible, false)
      }
      assert.ok(ring(40).distanceTo(k) < 0.001 && ring(0).distanceTo(k) < 0.001)
    }
    assert.ok(peak > 92)
  }
  const bow = rest.worldToLocal(key.getWorldPosition(new Vector3()))
  const tip = rest.worldToLocal(key.localToWorld(new Vector3(0, -12, 0)))
  assert.ok(Math.abs(bow.y - tip.y) < 0.001 && bow.y > 4 && bow.y < 4.4)
  assert.ok(Math.abs(bow.x) < 1 && Math.abs(tip.z) < 14)
  const saved = model(person)
  saved.scene.userData.boothKeyAt = -Infinity
  for (const reduced of [false, true]) {
    saved.pose(3, reduced)
    const placed = saved.scene.getObjectByName('Booth key')
    assert.ok(placed.position.distanceTo(key.position) < 0.001)
    assert.ok(placed.quaternion.angleTo(key.quaternion) < 0.001)
    assert.deepEqual(
      saved.scene.getObjectByName('Booth key cord').geometry.attributes.position.array,
      cord.geometry.attributes.position.array,
    )
  }
})

test('The popcorn lifts on the cinema cut and settles before Vera offers the carton', () => {
  const { scene, pose } = model(residentsIn('cinema')[0])
  const tub = scene.getObjectByName('Striped carton')
  const loose = tub.children.filter((m) => m.name === 'Loose popcorn')
  assert.equal(loose.length, 3)
  const frame = (t, reduced = false) => {
    pose(t, reduced)
    return loose.map((m) => m.matrix.clone())
  }
  const rest = frame(6.22)
  const startle = frame(6.55)
  const lifts = startle.map((m, i) => m.elements[13] - rest[i].elements[13])
  assert.ok(Math.max(...lifts) > 6)
  assert.ok(Math.min(...lifts) > 2)
  assert.ok(Math.max(...lifts) - Math.min(...lifts) > 2)
  for (let i = 0; i < 60; i++) {
    pose(6.3 + i / 60)
    for (const [j, piece] of loose.entries()) {
      const { x, y, z } = piece.position
      assert.ok(Math.hypot(x, z) < 6)
      assert.ok(y >= rest[j].elements[13] && y < 25)
    }
  }
  assert.deepEqual(frame(7.35), rest)
  assert.deepEqual(frame(6.55, true), rest)
  scene.userData.offer = 1
  assert.deepEqual(frame(6.55), rest)
  scene.userData.offer = 0
  scene.userData.boothKeyAt = 5
  assert.deepEqual(frame(6.55), rest)
})

test('The loose popcorn turns through the top of the arc and falls inside the rolled lip', () => {
  const { scene, pose } = model(residentsIn('cinema')[0])
  const tub = scene.getObjectByName('Striped carton')
  const loose = tub.children.filter(m => m.name === 'Loose popcorn')
  const point = new Vector3()
  // At equal heights either side of the apex, the first piece should
  // show two different sides, without reversing its path through the air.
  pose(6.48)
  const up = loose[0].quaternion.clone()
  const height = loose[0].position.y
  pose(6.66)
  assert.ok(Math.abs(loose[0].position.y - height) < 1e-6)
  assert.ok(loose[0].quaternion.angleTo(up) > 0.5)
  for (let i = 0; i <= 64; i++) {
    pose(6.38 + i / 120)
    for (const piece of loose) {
      const p = piece.geometry.attributes.position
      for (let j = 0; j < p.count; j++) {
        point.fromBufferAttribute(p, j).applyMatrix4(piece.matrix)
        if (point.y <= 14.75) assert.ok(Math.hypot(point.x, point.z) < 7.58)
      }
    }
  }
})

test('Vera catches the cinema beacon low in both lenses and rests in reduced motion', () => {
  const { scene, pose } = model(residents.find((p) => p.profile === 'Vera'))
  const glint = scene.getObjectByName('Lighthouse reflection')
  const eyes = scene.getObjectByName('Eyelids')
  assert.equal(glint.parent, eyes.parent)
  const lens = glint.geometry.attributes.position
  for (const side of [-1, 1]) {
    const strip = []
    for (let i = 0; i < lens.count; i++) {
      if (side * lens.getX(i) > 0) strip.push(new Vector3().fromBufferAttribute(lens, i))
    }
    assert.ok(strip.length > 0)
    assert.ok(strip.every((v) => v.y > 4.3 && v.y < 7 && v.z > 8 && Math.abs(v.x) < 6))
  }
  for (const t of [0, 4.52, 4.88, 5.05, 5.41, 6.42, 11.82]) {
    pose(t)
    assert.equal(glint.visible, beacon(t) > 0.01)
    assert.ok(Math.abs(glint.material.opacity - 0.85 * beacon(t)) < 1e-6)
  }
  assert.equal(glint.visible, true)
  pose(5.05, true)
  assert.equal(glint.visible, false)
  const held = glint.matrixWorld.clone()
  pose(11.82, true)
  assert.ok(glint.matrixWorld.equals(held))
  assert.equal(glint.visible, false)
})

test('Vera lifts a kernel to her moving lips and lowers her hand without flipping her wrist', () => {
  const { scene, pose } = model(residents.find((p) => p.profile === 'Vera'))
  const hand = scene.getObjectsByProperty('name', 'Fingers')[1]
  const head = scene.getObjectByName('Eyelids').parent
  const corn = scene.getObjectByName('Kernel')
  pose(0)
  const prev = hand.quaternion.clone()
  for (let f = 1; f <= 490; f++) {
    pose(f / 30)
    assert.ok(hand.quaternion.angleTo(prev) < 0.25, 'wrist frame ' + f)
    prev.copy(hand.quaternion)
    if (f === 120) {
      assert.equal(corn.visible, true)
      const local = head.worldToLocal(corn.getWorldPosition(new Vector3()))
      assert.ok(Math.abs(local.x) < 0.6 && Math.abs(local.y - 1.5) < 0.55 && Math.abs(local.z - 8.5) < 0.25)
    }
    if (f === 124 || f === 408) assert.equal(corn.visible, false)
  }
})

test('Liv transfers edges without sinking, skating through a shin or snapping at the loop', () => {
  const { scene, pose } = model(residentsIn('rink')[0])
  const boots = scene.getObjectsByProperty('name', 'Shoe')
  const knees = scene.getObjectsByProperty('name', 'Shin')
  const wrists = scene.getObjectsByProperty('name', 'Fingers')
  const axes = [...boots, ...wrists]
  const previous = axes.map((m) => m.quaternion.clone())
  const tips = boots.map((boot) => {
    const p = boot.geometry.attributes.position
    const vertices = []
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) < -6) vertices.push(new Vector3().fromBufferAttribute(p, i))
    }
    return vertices
  })
  const local = new Vector3()
  const place = (v, boot) => local.copy(v).applyQuaternion(boot.quaternion).add(boot.position)
  const samples = [
    [0, 0, 0],
    [0, -5, -6],
    [0, 0, 9],
    [0, -9, -7],
    [0, -9, 10],
  ].map((a) => new Vector3(...a))
  const near = new Vector3()
  const crossed = []
  for (let i = 0; i <= 54 * 60; i++) {
    const t = i / 60
    pose(t, false, { x: -900, y: 900, h: 500 })
    const heights = boots.map((boot, j) => {
      const other = new Line3(boots[1 - j].position, knees[1 - j].position)
      for (const vertex of samples) {
        const point = place(vertex, boot)
        other.closestPointToPoint(point, true, near)
        assert.ok(near.distanceTo(point) > 7.5, 'shin clearance at ' + t)
      }
      let min = Infinity
      for (const point of tips[j]) min = Math.min(min, place(point, boot).y)
      return min
    })
    assert.ok(Math.abs(Math.min(...heights)) < 0.001, 'blade contact at ' + t)
    if (boots[0].position.x > boots[1].position.x + 6 && boots[0].position.z > boots[1].position.z + 22)
      crossed.push(t)
    axes.forEach((m, j) => {
      if (i) assert.ok(previous[j].angleTo(m.quaternion) < 0.27, m.name + ' rotation at ' + t)
      previous[j].copy(m.quaternion)
    })
  }
  for (const corner of [2, 5.75, 12.5, 16.25]) assert.ok(crossed.some((t) => Math.abs(t - corner) < 0.46))
  const marks = scene.getObjectByName('Blade tracings')
  assert.equal(marks.visible, true)
  pose(4, true)
  assert.equal(marks.visible, false)
})

test('Liv holds the spiral, centres the spin and draws her arms in', () => {
  const { scene, pose } = model(residentsIn('rink')[0])
  const boots = scene.getObjectsByProperty('name', 'Shoe')
  const hands = scene.getObjectsByProperty('name', 'Fingers')
  const body = scene.getObjectByName('Torso')
  const span = () => hands[0].position.distanceTo(hands[1].position)
  pose(3.8)
  assert.ok(boots[0].position.y > body.position.y && boots[0].position.z < -43)
  assert.ok(body.rotation.x > 0.88)
  pose(7.77)
  const start = scene.children[0].rotation.y
  pose(8)
  const pivot = boots[0].getWorldPosition(new Vector3())
  const open = span()
  for (let i = 0; i <= 120; i++) {
    pose(8 + i / 60)
    assert.ok(boots[0].getWorldPosition(new Vector3()).distanceTo(pivot) < 0.001)
    if (i === 60) assert.ok(span() < open * 0.4)
  }
  pose(10.23)
  assert.ok(Math.abs(scene.children[0].rotation.y - start - 6 * Math.PI) < 0.001)
})

test('Oona’s silk knot clears both ear cushions while the monitors come down and go back on', () => {
  const { scene, pose } = model(residentsIn('studio')[0])
  const head = scene.getObjectByName('Ponytail').parent
  const phones = scene.getObjectByName('Monitor set')
  const { position, color } = head.geometry.attributes
  const silk = []
  for (let i = 0; i < position.count; i++) {
    if (position.getZ(i) < -9 && color.getX(i) > 0.25) silk.push(new Vector3().fromBufferAttribute(position, i))
  }
  assert.ok(silk.some(p => p.x < -6) && silk.some(p => p.x > 3))
  const point = new Vector3()
  for (let i = 0; i < 96; i++) {
    pose(2.7 + i / 30, i > 92, { x: 480, y: 410, h: 0 }, i > 8 && i < 51)
    const toPhones = phones.matrixWorld.clone().invert().multiply(head.matrixWorld)
    for (const vertex of silk) {
      const { x, y, z } = point.copy(vertex).applyMatrix4(toPhones)
      assert.ok(((Math.abs(x) - 7.24) / 2.95) ** 2 + ((y - 5) / 5.2) ** 2 + (z / 4.34) ** 2 > 1)
    }
  }
})

test('Oona stays behind the padded arm and its upright throughout her studio routine', () => {
  const { scene, pose } = model(residentsIn('studio')[0])
  const chair = new Scene()
  towerRoom(chair, new Texture(), 'studio', locations.studio)
  chair.updateMatrixWorld(true)
  // Sample both edges of the upholstery from the camera. Compare against
  // the animated mesh, including the flared hem and the headphone cable.
  const rays = []
  for (let x = 410; x <= 440; x += 5) {
    const y = 321 - (x - 410) * 0.25
    rays.push([x, y + 1.5], [x, y + 5])
  }
  rays.push([442, 322], [441.5, 327], [441, 332])
  const probes = rays.map(([x, y]) => {
    const ray = new Raycaster(new Vector3(...world({ x, y, h: 200 })), new Vector3(0, -sin, -cos))
    const hit = ray.intersectObjects(chair.children)[0]
    assert.ok(hit?.object.name.endsWith('foreground'), 'missing armrest at ' + x + ',' + y)
    ray.far = hit.distance
    return { x, y, ray }
  })
  for (let i = 0; i <= 270; i++) {
    pose(i / 10, false, { x: 425, y: 438, h: 0 })
    for (const { x, y, ray } of probes) {
      const overlap = ray.intersectObjects(scene.children).find((hit) => !hit.object.material.transparent)
      assert.ok(
        !overlap,
        overlap?.object.name + ' covered the armrest at ' + x + ',' + y + ' at ' + i / 10 + 's',
      )
    }
  }
})

test('Upper garments follow the shoulders and settle back into their own fitted shapes', () => {
  for (const person of everyone) {
    const { scene, pose } = model(person)
    const body = scene.getObjectByName('Torso') ?? scene.getObjectByName('Peacoat')
    const { position, finishKind } = body.geometry.attributes
    pose(0, true)
    const fixed = position.array.slice()
    const moves = [false, false]
    for (const t of [1, 3, 7.2]) {
      pose(t)
      for (let i = 0; i < position.count; i++) {
        const k = 3 * i
        if (fixed[k + 1] < 25 || fixed[k + 1] > 30 || Math.abs(fixed[k]) < 9 || finishKind.getZ(i) < 0.74)
          continue
        if (Math.abs(fixed[k + 2] - position.getZ(i)) > 0.03) moves[Number(fixed[k] > 0)] = true
      }
    }
    assert.ok(moves.every(Boolean), person.name)
    pose(5, true)
    assert.deepEqual(position.array, fixed, person.name)
  }
})

test('Counters hide hips and shoes during service turns and keep work above the surface', () => {
  // Independent samples along the painted rear lips. Ignore the narrow
  // antialiased edge, and cast from actual vertices toward the room camera.
  const counters = [
    [
      'reception',
      [
        [365, 223],
        [402, 210],
        [425, 202],
        [428, 193],
        [445, 200],
      ],
      (x) => 36.5 + Math.min(8, Math.max(0, (416 - x) * 0.46)),
    ],
    [
      'cocoa',
      [
        [310, 242],
        [358, 256],
        [485, 305],
        [520, 318],
      ],
      () => 47,
    ],
    [
      'skates',
      [
        [208, 184],
        // Rear lip sampled on the 800-unit print, between the standing cards.
        [222, 176.9],
        [270, 195.74],
        [302, 208.24],
        [334, 220.74],
        [374, 235.94],
        [414, 251.28],
        [434, 258.9],
      ],
      () => 44.5,
    ],
    [
      'archive',
      [
        [333, 321],
        [383, 297],
        [412, 309],
      ],
      () => 35,
    ],
    [
      'lobby',
      [
        [490, 520],
        [522, 535],
        [550, 548],
      ],
      () => 33.4,
    ],
  ]
  const grips = [
    'Fingers',
    'Room keys',
    'Brass key',
    'Rental no. 26',
    'Cocoa mug',
    'Enamel milk jug',
    'Fountain pen',
    'Message pad',
  ]
  const ray = new Raycaster(new Vector3(), new Vector3(0, sin, cos), 0.001)
  for (const [room, edges, height] of counters) {
    const { scene, pose } = model(residentsIn(room)[0])
    const desk = new Scene()
    towerRoom(desk, new Texture(), room, locations[room])
    desk.updateMatrixWorld(true)
    const masks = desk.children.filter((m) => m.name.endsWith('foreground'))
    const parts = scene.children[0].children.filter((m) =>
      ['Torso', 'Thigh', 'Shoe', ...grips].includes(m.name),
    )
    for (let tick = 0; tick < 208; tick++) {
      const t = tick * 0.25
      pose(t)
      for (const mesh of parts) {
        const work = grips.includes(mesh.name)
        const position = mesh.geometry.attributes.position
        for (let i = tick % 53; i < position.count; i += 53) {
          const v = ray.ray.origin.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld)
          const x = 512 + v.x,
            y = 700 + sin * v.z - cos * v.y
          if (work && v.y > height(x)) continue
          const j = edges.findIndex((p) => p[0] > x)
          if (j <= 0) continue
          const [a, b] = edges[j - 1],
            [c, d] = edges[j]
          if (y < b + ((d - b) * (x - a)) / (c - a) + 1.35) continue
          const hidden = ray.intersectObjects(masks).length > 0
          assert.equal(hidden, !work, room + ' ' + mesh.name + ' at ' + t + 's and ' + x + ', ' + y)
        }
      }
    }
  }
})

test('Fingers and carried objects clear the face and coat during handling and turns', () => {
  // Work in the moving body's coordinates. Check the inner surface,
  // allowing for compression at contact and folds in the actual cloth.
  const cases = [
    ['Nadia', 'Room keys', 0, 17],
    ['Maris', 'Swim goggles', 0, 14],
    ['Raoul', 'Silver tray', 0, 23],
    ['Nini', 'Beach ball', 0, 14],
    ['Noor', 'Index tray', 8, 14],
    ['Marcel', 'Bakelite handset', 0, 11],
    ['Tom', 'Open escapement', 10, 16],
    ['Mira', 'The municipal atlas', 4, 9],
    ['Mira', 'The municipal atlas', 23, 28],
    ['Oona', null, 1, 23],
  ]
  const v = new Vector3()
  for (const [profile, prop, start, end] of cases) {
    const person = residents.find((p) => p.profile === profile)
    const { name } = person
    const { scene, pose } = model(person)
    const body = scene.getObjectByName('Torso'),
      head = body.getObjectByName(name)
    const parts = body.parent.children.filter((m) => m.name === 'Fingers')
    if (prop) parts.push(scene.getObjectByName(prop))
    assert.equal(parts.length, prop ? 3 : 2)
    for (let frame = start * 8; frame <= end * 8; frame++) {
      pose(frame / 8)
      for (const target of [head, body]) {
        const inverse = target.matrixWorld.clone().invert()
        for (const part of parts) {
          if (!part.visible) continue
          const local = inverse.clone().multiply(part.matrixWorld)
          const p = part.geometry.attributes.position
          let depth = 0
          for (let i = 0; i < p.count; i++) {
            const { x, y, z } = v.fromBufferAttribute(p, i).applyMatrix4(local)
            if (target === head) {
              depth = Math.max(depth, 6.7 - Math.hypot(x, (y - 6) * 0.82, z * 0.92))
            } else if (y > 0 && y < 32) {
              const k = body.pattern.findIndex((row) => row[0] >= y)
              if (k < 1) continue
              const a = body.pattern[k - 1],
                b = body.pattern[k],
                u = (y - a[0]) / (b[0] - a[0])
              const w = a[1] * (1 - u) + b[1] * u,
                d = a[2] * (1 - u) + b[2] * u
              const offset = (a[3] ?? 0) * (1 - u) + (b[3] ?? 0) * u
              depth = Math.max(depth, d - Math.hypot((x * d) / w, z - offset))
            }
          }
          assert.ok(
            depth < (part.name === 'Fingers' ? 1 : 0.7),
            name + ' ' + part.name + ' into ' + target.name + ' by ' + depth + ' at ' + frame / 8,
          )
        }
      }
    }
  }
})

test('Oona finds the earcup through the cue and Tom holds his watch beside his ear', () => {
  for (const [profile, prop, times, anchor, limit] of [
    ['Oona', 'Fingers', [2.5, 3.8, 14, 16, 39], [-11.3, 5, 0.14], 2.1],
    ['Tom', 'Open escapement', [12, 13.5], [-7.3, 4.2, 0.2], 2.1],
  ]) {
    const person = residents.find((p) => p.profile === profile)
    const { name } = person
    const { scene, pose } = model(person)
    const head = scene.getObjectByName('Torso').getObjectByName(name)
    const item = scene.getObjectByName(prop),
      p = item.geometry.attributes.position
    const v = new Vector3(),
      ear = new Vector3(...anchor)
    for (const t of times) {
      pose(t)
      const matrix = head.matrixWorld.clone().invert().multiply(item.matrixWorld)
      let gap = Infinity
      for (let i = 0; i < p.count; i++)
        gap = Math.min(gap, v.fromBufferAttribute(p, i).applyMatrix4(matrix).distanceTo(ear))
      assert.ok(gap < limit, name + ' misses ear by ' + gap + ' at ' + t)
    }
  }
})

test('Sara’s silk loops turn about a fixed knot above her glasses and settle in reduced motion', () => {
  const { scene, pose } = model(residentsIn('cocoa')[0])
  const bow = scene.getObjectByName('Tied silk ribbon')
  const curl = scene.getObjectByName('Loose temple curl')
  assert.ok(bow && bow.parent === curl.parent)
  const knot = bow.position.clone()
  const cloth = bow.geometry.attributes.position
  const p = new Vector3()
  const ends = [0, 0]
  for (let i = 0; i < cloth.count; i++) {
    if (cloth.getX(i) < cloth.getX(ends[0])) ends[0] = i
    if (cloth.getX(i) > cloth.getX(ends[1])) ends[1] = i
  }
  assert.ok(ends.every((i) => Math.abs(cloth.getX(i)) > 3))
  let last, travel = 0
  const tip = () => new Vector3().fromBufferAttribute(cloth, ends[1]).applyMatrix4(bow.matrix)
  pose(0)
  const rest = tip()
  for (let i = 0; i <= 630; i++) {
    pose(i / 30)
    assert.deepEqual(bow.position, knot)
    for (let j = 0; j < cloth.count; j++) {
      p.fromBufferAttribute(cloth, j).applyMatrix4(bow.matrix)
      assert.ok(p.y > 9.15 || p.x > 7.5, 'clear of the spectacle rims')
    }
    const next = tip()
    if (last) assert.ok(next.distanceTo(last) < 0.32)
    travel = Math.max(travel, rest.distanceTo(next))
    last = next
  }
  assert.ok(travel > 0.4 && travel < 2)
  for (const t of [3, 8, 11, 17]) {
    pose(t, true)
    assert.deepEqual(tip(), rest)
  }
})

test('Sara’s loose curl falls forward over the jug and swings back on the turn', () => {
  const { scene, pose } = model(residentsIn('cocoa')[0])
  const curl = scene.getObjectByName('Loose temple curl')
  const hair = curl.geometry.attributes.position
  const root = curl.position.clone()
  const tip = (t, reduced = false) => {
    pose(t, reduced)
    assert.deepEqual(curl.position, root)
    return new Vector3().fromBufferAttribute(hair, hair.count - 1).applyMatrix4(curl.matrix)
  }
  const rest = tip(0)
  assert.ok(tip(3).z > rest.z + 1.4)
  assert.ok(tip(8).z < rest.z - 0.8)
  let last = rest
  for (let i = 1; i <= 21 * 30; i++) {
    const p = tip(i / 30)
    assert.ok(p.distanceTo(last) < 0.42)
    assert.ok(p.x > 7 && p.z < 7) // Clear of her spectacle frames.
    last = p
  }
  for (const t of [3, 8, 11, 17]) assert.deepEqual(tip(t, true), rest)
})

test('The choux swans sit on the painted buns and the pastry set aside has no neck', () => {
  const { scene, pose } = model(residentsIn('cocoa')[0])
  const tray = scene.getObjectByName('Choux swans')
  function pastryAt(x, y) {
    const origin = new Vector3(...world({ x, y, h: 140 }))
    return new Raycaster(origin, new Vector3(0, -sin, -cos)).intersectObject(tray).length > 0
  }
  for (const [t, still] of [[0, false], [9, false], [17, false], [20, true]]) {
    pose(t, still)
    for (const [x, y] of [[478.3, 301.3], [498.2, 310.4], [463.1, 304.8], [482.4, 313.3]]) {
      assert.ok(pastryAt(x - 1, y)) // Wing
      assert.ok(pastryAt(x + 2.5, y - 5)) // Head
    }
    assert.ok(pastryAt(502.25, 324.15))
    assert.ok(!pastryAt(505.75, 319.15))
  }
})

test('Sara clears both Cocoa Bar counters during every pivot, refill and service pass', () => {
  const { scene, pose } = model(residentsIn('cocoa')[0])
  const parts = scene.children[0].children.filter((m) =>
    ['Thigh', 'Shoe', 'Torso', 'Forearm', 'Fingers', 'Cocoa mug', 'Enamel milk jug'].includes(m.name),
  )
  const v = new Vector3()
  // Compare full lower-body geometry in floor space, including vertices
  // that the painted counter would hide even if a knee entered the cabinet.
  const worktop = 47
  for (let i = 0; i < 90 * 12; i++) {
    pose(i / 12)
    for (const part of parts) {
      const pos = part.geometry.attributes.position
      for (let j = 0; j < pos.count; j++) {
        v.fromBufferAttribute(pos, j).applyMatrix4(part.matrixWorld)
        if (v.y >= worktop) continue
        const x = v.x + 512,
          y = 700 + sin * v.z - cos * worktop
        const rear = 245 + 0.382 * (x - 392)
        const front =
          x < 420
            ? 280 + ((x - 420) * 24) / 62
            : x < 485
              ? 280 + ((x - 420) * 25) / 65
              : 305 + ((x - 485) * 16) / 45
        if (x < 389 || x > 510 || y < rear + 0.5 || y > front - 0.5)
          assert.fail(part.name + ' outside the service aisle at ' + i / 12 + 's')
      }
    }
  }
})

test('Return trips vary their line but keep the same arrival and partner cues', () => {
  const root = new Scene()
  root.userData.profile = 'Milo'
  const route = pairedWalk([208, 208], [374, 277], 0.43, 4.5, 3.5)
  const scale = locations.rotunda.playerScale
  root.scale.setScalar(scale)
  const walker = route(scale, root),
    partner = route(scale)
  const first = walker.run(0)
  const home = root.position.clone()
  walker.run(walker.trip)
  const destination = root.position.clone()
  const line = new Line3(home, destination)
  const offsets = []
  for (const start of [0, first.period]) {
    for (const time of [start + walker.trip / 2, start + walker.trip * 1.5 + 4.5 + 0.98]) {
      const cue = walker.run(time)
      assert.equal(cue.visit, partner.run(time).visit)
      assert.equal(cue.away, partner.run(time).away)
      const nearest = line.closestPointToPoint(root.position, true, new Vector3())
      offsets.push(root.position.clone().sub(nearest).divideScalar(scale))
    }
    walker.run(start + walker.trip)
    assert.ok(root.position.distanceTo(destination) < 1e-6)
    walker.run(start + walker.trip * 2 + 4.5 + 0.98)
    assert.ok(root.position.distanceTo(home) < 1e-6)
  }
  assert.ok(offsets[0].distanceTo(offsets[1]) > 3)
  assert.ok(offsets[0].distanceTo(offsets[2]) > 3)
  assert.ok(offsets.every((offset) => offset.length() <= 10.001))
})

test('Mira traces a line across the atlas without pushing her hand through the page', () => {
  const { scene, pose } = model(residentsIn('library')[0])
  const book = scene.getObjectByName('The municipal atlas')
  const hand = scene.getObjectsByProperty('name', 'Fingers')[1]
  const tip = hand.userData.tips[3]
  const vertices = hand.geometry.attributes.position
  const point = new Vector3()
  let left = Infinity,
    right = -Infinity
  for (let i = 0; i <= 32; i++) {
    pose(24.62 + i / 15)
    const local = book.matrixWorld.clone().invert().multiply(hand.matrixWorld)
    const center = new Vector3()
    for (let k = 0; k < vertices.count; k++) {
      point.fromBufferAttribute(vertices, k).applyMatrix4(local)
      if (k >= tip && k < tip + 9) center.addScaledVector(point, 1 / 9)
      if (Math.abs(point.x) < 12 && Math.abs(point.y) < 8) assert.ok(point.z < -1.6)
    }
    assert.ok(Math.abs(center.y + 0.67) < 0.2 && Math.abs(center.z + 2.18) < 0.2)
    left = Math.min(left, center.x)
    right = Math.max(right, center.x)
  }
  assert.ok(right - left > 14)
})

test('Tom stays on the leather cushion with both heels clear of the turned base', () => {
  const { scene, pose } = model(residentsIn('watch').find(p => p.profile === 'Tom'))
  const stool = scene.getObjectByName('Watchmaker stool')
  const shoes = scene.getObjectsByProperty('name', 'Shoe')
  const legs = scene.getObjectsByProperty('name', 'Thigh')
  const point = new Vector3()
  assert.equal(shoes.length, 2)
  assert.equal(legs.length, 2)
  const { position } = stool.geometry.attributes
  let radius = 0, seat = 0
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i)
    if (point.y < 12) radius = Math.max(radius, Math.hypot(point.x, point.z))
    seat = Math.max(seat, point.y)
  }
  assert.ok(radius > 9 && seat > 26)
  for (const t of [0.1, 5.7, 10.6, 12.4, 14, 19, 23]) {
    pose(t, t === 23)
    for (const mesh of [...shoes, ...legs]) {
      const local = stool.matrixWorld.clone().invert().multiply(mesh.matrixWorld)
      const contact = new Vector3(0, Infinity, 0)
      for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
        mesh.getVertexPosition(i, point).applyMatrix4(local)
        const r = Math.hypot(point.x, point.z)
        if (point.y < 12) assert.ok(r > radius, 'Heel meets the foot of the stool')
        if (r < 15 && point.y > 20 && point.y < contact.y) contact.copy(point)
      }
      if (mesh.name === 'Thigh') {
        const from = stool.localToWorld(new Vector3(contact.x, 35, contact.z))
        const down = new Vector3(0, -1, 0).transformDirection(stool.matrixWorld)
        const [hit] = new Raycaster(from, down).intersectObject(stool, false)
        const gap = contact.y - stool.worldToLocal(hit.point).y
        assert.ok(Math.abs(gap) < 1.25, 'Seat gap at ' + t + ': ' + gap)
      }
    }
  }
})

test('The linen rolls meet both garters and leave the brass clasps exposed as Tom winds and listens', () => {
  const { scene, pose } = model(residentsIn('watch').find(p => p.profile === 'Tom'))
  const sleeves = scene.getObjectsByProperty('name', 'Shoulder')
  assert.equal(sleeves.length, 2)
  for (const t of [0, 2.5, 6, 10.9, 12.5, 14.6, 23]) {
    pose(t, t === 23)
    for (const [i, upper] of sleeves.entries()) {
      const s = i ? 1 : -1
      const inward = new Vector3(-s, 0, 0).transformDirection(upper.matrixWorld)
      const edge = y => {
        const from = upper.localToWorld(new Vector3(s * 9, y, 0))
        const [hit] = new Raycaster(from, inward).intersectObject(upper, false)
        assert.ok(hit)
        return s * upper.worldToLocal(hit.point).x
      }
      const clasp = edge(-9.27)
      assert.ok(clasp > 5.75 && clasp < 6.1)
      for (const y of [-10.5, -11.5, -13]) {
        const cuff = edge(y)
        assert.ok(cuff > 4.78 && cuff < clasp)
      }
    }
  }
})

test('The bound collar on the watchmaker’s coat stands clear of his turning neck', () => {
  const person = residentsIn('watch').find((p) => p.profile === 'Tom')
  const { scene, pose } = model(person)
  const torso = scene.getObjectByName('Torso')
  const neck = torso.getObjectByName('Neck')
  const { position, color } = torso.geometry.attributes
  const rim = []
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) > 34 && color.getX(i) > color.getZ(i)) {
      rim.push(new Vector3().fromBufferAttribute(position, i))
    }
  }
  assert.ok(rim.some((p) => p.z < -4.5))
  for (const side of [-1, 1]) assert.ok(rim.some((p) => p.x * side > 5))
  const skin = neck.geometry.attributes.position
  const v = new Vector3()
  for (let i = 0; i <= 90; i++) {
    pose(3 + i / 6)
    for (let j = 0; j < skin.count; j++) {
      v.fromBufferAttribute(skin, j)
      if (v.y < 33.5 || v.y > 37) continue
      for (const p of rim) assert.ok(p.distanceToSquared(v) > 0.04, 'Piping cuts into neck')
    }
  }
})

test('The loupe pivots at the temple through an interrupted greeting and a second approach', () => {
  const person = residentsIn('watch').find((p) => p.profile === 'Tom')
  const { scene, pose } = model(person)
  const head = scene.getObjectByName('Torso').getObjectByName(person.name)
  const lens = scene.getObjectByName('Eye loupe')
  const watch = scene.getObjectByName('Open escapement')
  const tool = scene.getObjectByName('Pin vise')
  const hinge = new Vector3(7.44, 8.25, 2.3)
  const ear = new Vector3(-10.85, 4.2, 0.2)
  let last = 0
  for (let i = 0; i < 159; i++) {
    pose(i / 30, false, { x: 348, y: 304, h: 0 }, i < 22 || (i >= 35 && i < 100))
    const wire = head.worldToLocal(lens.localToWorld(new Vector3(4.44, -5.1, -1.95)))
    assert.ok(wire.distanceTo(hinge) < 1e-5)
    if (i > 0) assert.ok(Math.abs(last - lens.position.y) < 0.45)
    last = lens.position.y
    if (i >= 88 && i < 100) {
      assert.ok(lens.position.y > 11)
      assert.ok(head.worldToLocal(watch.getWorldPosition(new Vector3())).distanceTo(ear) < 1e-5)
      assert.ok(tool.position.y < 50)
    }
  }
  assert.ok(Math.abs(last - 6.3) < 1e-5)
})
test('The vise turns on the movement, lifting off before the watch reaches the loupe', () => {
  const { scene, pose } = model(residentsIn('watch').find((p) => p.profile === 'Tom'))
  const tool = scene.getObjectByName('Pin vise'),
    watch = scene.getObjectByName('Open escapement')
  const jewel = new Vector3(1.72, 1.08, -1.93)
  const gap = () => watch.worldToLocal(tool.localToWorld(new Vector3(0, -6, 0))).distanceTo(jewel)
  const angles = []
  for (const t of [1.1, 1.5, 2, 2.5, 3, 3.6]) {
    pose(t)
    angles.push(tool.rotation.y)
    assert.ok(gap() < 1e-5)
  }
  assert.ok(Math.max(...angles) - Math.min(...angles) > 1)
  pose(6.4)
  assert.ok(gap() > 14)
})
test('The pin drives the winding wheel and its larger neighbour only while seated', () => {
  const { scene, pose } = model(residentsIn('watch').find((p) => p.profile === 'Tom'))
  const winding = scene.getObjectByName('Winding wheel')
  const barrel = scene.getObjectByName('Barrel wheel')
  const tool = scene.getObjectByName('Pin vise')
  pose(0)
  const start = winding.rotation.z, rest = barrel.rotation.z
  for (const t of [1.1, 1.5, 2, 2.5, 3, 3.6]) {
    pose(t)
    const tip = winding.worldToLocal(tool.localToWorld(new Vector3(0, -6, 0)))
    assert.ok(tip.distanceTo(new Vector3(0, 0, -0.37)) < 1e-5)
    const turn = winding.rotation.z - start
    assert.ok(Math.abs(turn - tool.rotation.y) < 1e-5)
    assert.ok(Math.abs(12 * turn + 15 * (barrel.rotation.z - rest)) < 1e-5)
  }
  for (const t of [0.5, 4.6, 6.4, 12]) {
    pose(t)
    assert.equal(winding.rotation.z, start)
    assert.equal(barrel.rotation.z, rest)
  }
})
test('Reduced motion holds the balance wheel, vise, case and loupe through a conversation', () => {
  const { scene, pose } = model(residentsIn('watch').find((p) => p.profile === 'Tom'))
  const parts = ['Balance', 'Barrel wheel', 'Winding wheel', 'Pin vise', 'Open escapement', 'Eye loupe'].map(
    (s) => scene.getObjectByName(s),
  )
  let previous
  pose(12)
  for (const time of [1, 2, 5, 11, 14, 21]) {
    pose(time, true, undefined, time <= 13)
    const current = parts.map((m) => m.matrixWorld.toArray())
    if (previous) assert.deepEqual(current, previous)
    previous = current
  }
})

test('Nora’s back pleat opens under the yoke and lies flat at the belt as she files', () => {
  const { scene, pose } = model(residentsIn('archive').find((p) => p.profile === 'Noor'))
  const coat = scene.getObjectByName('Torso')
  const ray = new Raycaster()
  const surface = (x, y) => {
    const origin = coat.localToWorld(new Vector3(x, y, -24))
    ray.set(origin, new Vector3(0, 0, 1).transformDirection(coat.matrixWorld))
    const [hit] = ray.intersectObject(coat, false)
    return coat.worldToLocal(hit.point).z
  }
  for (const t of [8.55, 10, 12]) {
    pose(t)
    for (const side of [-1, 1]) {
      assert.ok(surface(0, 17) - surface(side, 17) > 0.5)
      assert.ok(Math.abs(surface(0, 8) - surface(side, 8)) < 0.2)
      assert.ok(Math.abs(surface(0, 21) - surface(side, 21)) < 0.2)
    }
  }
})

test('Nora’s kerchief points slide over the blouse while the folds at the brooch stay pinned', () => {
  const { scene, pose } = model(residentsIn('archive').find((p) => p.profile === 'Noor'))
  const head = scene.getObjectByName('Eyelids').parent
  const { position } = head.geometry.attributes
  const vertex = new Vector3()
  const visitor = { x: 314, y: 388, h: 0 }
  const sample = () => head.userData.kerchief.map(([start, end]) => {
    let tip = start
    for (let i = start; i < end; i++) {
      head.getVertexPosition(i, vertex)
      if (position.getY(i) > -4.7) {
        assert.ok(vertex.distanceTo(new Vector3().fromBufferAttribute(position, i)) < 1e-5)
      }
      if (position.getY(i) < position.getY(tip)) tip = i
      if (position.getY(i) > -8) continue
      vertex.applyMatrix4(head.matrix)
      const gap = vertex.z - head.parent.chest(vertex.x, vertex.y)
      assert.ok(gap > 0.6 && gap < 7)
    }
    return head.getVertexPosition(tip, new Vector3())
  })
  pose(1, false, visitor)
  const first = sample()
  assert.equal(first.length, 2)
  for (const t of [2, 3.3, 9.6, 11, 15.9, 17.2, 18.5, 24.9]) {
    pose(t, false, visitor)
    const ends = sample()
    if (t === 9.6) ends.forEach((v, i) => assert.ok(v.distanceTo(first[i]) > 1))
  }
  pose(25, true, visitor)
  const still = sample()
  pose(29, true, visitor)
  assert.deepEqual(sample(), still)
})

test('Nora’s kerchief covers the ears but leaves the wire rims clear through the turn', () => {
  const { scene, pose } = model(residentsIn('archive').find((p) => p.profile === 'Noor'))
  const head = scene.getObjectByName('Eyelids').parent
  const { finishKind } = head.geometry.attributes
  const ray = new Raycaster()
  const clothAt = (from, direction) => {
    ray.set(head.localToWorld(from), direction.transformDirection(head.matrixWorld))
    const hit = ray.intersectObject(head, false)[0]
    assert.ok(hit)
    return Math.abs(finishKind.getX(hit.face.a) - 0.63) < 0.001
  }
  for (const time of [1, 9.6, 17.2]) {
    pose(time)
    for (const s of [-1, 1]) {
      for (const y of [3, 4, 5, 6]) {
        for (const z of [-1, -0.5, 0, 0.5, 1]) {
          assert.ok(clothAt(new Vector3(s * 20, y, z), new Vector3(-s, 0, 0)))
        }
      }
      for (const x of [0.6, 3.07, 5.54]) {
        const y = x === 3.07 ? 6.91 : 5.19
        assert.ok(!clothAt(new Vector3(s * x, y, 20), new Vector3(0, 0, -1)))
      }
    }
  }
})

test('Nora turns with loose curls pinned under the kerchief and clear of the lenses', () => {
  const { scene, pose } = model(residentsIn('archive').find((p) => p.profile === 'Noor'))
  const head = scene.getObjectByName('Eyelids').parent
  const p = head.geometry.attributes.position
  const vertex = new Vector3()
  const sample = () => head.userData.tendrils.map(([first, end, tipY = 4.5]) => {
    let tip = first
    let anchored = false
    for (let i = first; i < end; i++) {
      head.getVertexPosition(i, vertex)
      if (p.getY(i) >= tipY + 6) {
        assert.ok(vertex.distanceTo(new Vector3().fromBufferAttribute(p, i)) < 1e-5)
        anchored = true
      }
      if (p.getY(i) < p.getY(tip)) tip = i
      if (tipY > 0) assert.ok(vertex.z < 8 && Math.abs(vertex.x) > 3.7)
      else assert.ok(vertex.z < -3)
    }
    assert.ok(anchored && p.getY(tip) < tipY)
    return head.getVertexPosition(tip, new Vector3())
  })
  pose(5.06)
  const start = sample()
  assert.equal(start.length, 4)
  pose(8.2)
  sample().forEach((v, i) => assert.ok(v.distanceTo(start[i]) > 0.01))
  pose(9, true)
  const still = sample()
  pose(13, true)
  assert.deepEqual(sample(), still)
})

test('Nora looks over the rims at her visitor, then resumes reading without moving the card', () => {
  const visitor = { x: 327, y: 381, h: 0 }
  const take = (speaking) => {
    const { scene, pose } = model(residentsIn('archive').find((p) => p.profile === 'Noor'))
    const head = scene.getObjectByName('Eyelids').parent
    const slip = scene.getObjectByName('Misfiled index card')
    const samples = []
    for (let i = 0; i <= 132; i++) {
      pose(i / 30, false, visitor, speaking)
      if ([75, 99, 132].includes(i)) {
        samples.push({ pitch: head.rotation.x, yaw: head.rotation.y, card: slip.matrixWorld.clone() })
      }
    }
    pose(3.3, true, visitor, speaking)
    const still = head.matrixWorld.clone()
    pose(4.4, true, visitor, false)
    assert.deepEqual(head.matrixWorld.elements, still.elements)
    return samples
  }
  const quiet = take(false)
  const speaking = take(true)
  for (const i of [0, 1, 2]) assert.deepEqual(speaking[i].card.elements, quiet[i].card.elements)
  for (const i of [0, 2]) {
    assert.equal(speaking[i].yaw, quiet[i].yaw)
    assert.equal(speaking[i].pitch, quiet[i].pitch)
  }
  assert.ok(speaking[1].pitch < quiet[1].pitch - 0.16)
  assert.ok(speaking[1].yaw < quiet[1].yaw - 0.46)
})

test('Nora supports the tray from underneath and holds the raised card between thumb and fingers', () => {
  const { scene, pose } = model(residentsIn('archive').find((p) => p.profile === 'Noor'))
  const tray = scene.getObjectByName('Index tray')
  const slip = scene.getObjectByName('Misfiled index card')
  const [support, pinch] = slip.parent.children.filter((part) => part.name === 'Fingers')
  const v = new Vector3()
  function contact(hand, prop, sample) {
    const local = prop.matrixWorld.clone().invert().multiply(hand.matrixWorld)
    const p = hand.geometry.attributes.position
    for (let i = 0; i < p.count; i++) sample(v.fromBufferAttribute(p, i).applyMatrix4(local), i)
  }
  let lifts = 0
  for (let frame = 0; frame < 200; frame++) {
    pose(frame / 10)
    let below = 0
    contact(support, tray, ({ x, y, z }) => {
      if (Math.abs(x) >= 11.5 || Math.abs(z) >= 6) return
      assert.ok(y < -2.87, 'palm outside the wood')
      if (y > -3.25) below++
    })
    assert.ok(below > 5, 'contact with underside')
    if (slip.position.y < tray.position.y + 14) continue
    lifts++
    let front = 0, back = 0
    contact(pinch, slip, ({ x, y, z }, i) => {
      if (Math.abs(x) > 7.5 || Math.abs(y) > 4) return
      if (i >= pinch.userData.digits[4]) {
        assert.ok(z < -0.14, 'thumb behind the paper')
        if (z > -0.5) back++
      } else {
        assert.ok(z > 0.22, 'fingers on the face')
        if (z < 0.58) front++
      }
    })
    assert.ok(front && back, 'both sides of the card in contact')
  }
  assert.ok(lifts > 15)
})

test('Nora lifts the loose card clear of the tabs and exposes the catalogue file only as she pulls', () => {
  const { scene, pose } = model(residentsIn('archive').find((p) => p.profile === 'Noor'))
  const tray = scene.getObjectByName('Index tray')
  const slip = scene.getObjectByName('Misfiled index card')
  const drawer = scene.getObjectByName('Sliding card drawer')
  const files = scene.getObjectByName('Cards inside drawer')
  const opening = scene.getObjectByName('Catalogue opening')
  const back = new Vector3()
  const tip = new Vector3()
  let raised = 0,
    open = 0,
    lower = 0
  for (let i = 0; i <= 1200; i++) {
    pose(i / 60)
    const local = tray.matrixWorld.clone().invert().multiply(slip.matrixWorld)
    for (const x of [-7.5, 7.5]) {
      tip.set(x, -4, 0).applyMatrix4(local)
      if (tip.y < 7) {
        assert.ok(Math.abs(tip.z - 1) < 0.01)
        lower++
      }
      if (tip.y > 14) raised++
    }
    opening.worldToLocal(files.localToWorld(back.set(0, 0, 8)))
    assert.ok(Math.abs(back.z) < 0.12)
    if (drawer.position.z < 30) open++
  }
  assert.ok(raised > 60 && lower > 360 && open > 20)
  pose(10, true)
  const held = slip.matrixWorld.clone(),
    closed = drawer.matrixWorld.clone()
  pose(17.8, true)
  assert.deepEqual(slip.matrixWorld.elements, held.elements)
  assert.deepEqual(drawer.matrixWorld.elements, closed.elements)
})

test('Both rows of brass clear the rain lapels and frame the tie through the signal', () => {
  const { scene, pose } = model(residentsIn('platform')[0])
  const body = scene.getObjectByName('Torso')
  const { color } = body.geometry.attributes
  const ray = new Raycaster()
  for (const time of [2, 3.2, 4.9, 7.1, 27.6, 29]) {
    pose(time, false, { x: 344, y: 233, h: 0 })
    const front = new Vector3(0, 0, -1).transformDirection(body.matrixWorld)
    const cloth = (x, y) => {
      ray.set(body.localToWorld(new Vector3(x, y, 30)), front)
      const [hit] = ray.intersectObject(body, false)
      assert.ok(hit)
      return new Vector3().fromBufferAttribute(color, hit.face.a)
    }
    for (const side of [-1, 1]) {
      for (const [width, height] of [[4.4, 11], [5.2, 15], [6.9, 19], [9.2, 23]]) {
        // Follow the small vertical displacement from the shoulder morph.
        const exposed = [0, -0.45, 0.45].some(dy => {
          const { x: r, y: g, z: b } = cloth(side * width, height + dy)
          return r > g && g > b * 2 && r > 0.22
        })
        assert.ok(exposed, 'Button covered at ' + height)
      }
      for (const height of [17, 22, 27, 31]) {
        const { x: r, y: g } = cloth(side * 0.78, height)
        assert.ok(r > g * 3, 'Tie covered at ' + height)
      }
      const lapel = cloth(side * 3, 19)
      assert.ok(lapel.z > lapel.x)
    }
  }
})

test('Ines’s two brass fasteners stay seated on top of her rain tabs as she lifts the lamp', () => {
  const { scene, pose } = model(residentsIn('platform')[0])
  const coat = scene.getObjectByName('Torso')
  const { color } = coat.geometry.attributes
  const ray = new Raycaster()
  for (const t of [0, 2, 2.8, 3.4, 4.2, 5.1, 27, 29]) {
    pose(t, false, { x: 344, y: 233, h: 0 })
    for (const s of [-1, 1]) {
      ray.set(
        coat.localToWorld(new Vector3(s * 9.57, 39, 1)),
        new Vector3(0, -1, 0).transformDirection(coat.matrixWorld),
      )
      const hits = ray.intersectObject(coat, false)
      const top = hits[0].face.a
      assert.ok(color.getX(top) > 3 * color.getZ(top), 'covered button at ' + t)
      const cloth = hits.find(({ face }) => color.getZ(face.a) > 2 * color.getX(face.a))
      assert.ok(cloth)
      const height = coat.worldToLocal(hits[0].point).y - coat.worldToLocal(cloth.point).y
      assert.ok(height > .36 && height < 1.4, 'button clearance ' + height)
    }
  }
})

test('Ines keeps a rigid peaked cap while the loose ends of her hair trail the signal', () => {
  const { scene, pose } = model(residentsIn('platform')[0])
  const head = scene.getObjectByName('Eyelids').parent
  const { position } = head.geometry.attributes
  const shapes = head.geometry.morphAttributes.position
  const { sway, trail } = head.morphTargetDictionary
  const [first, last] = head.userData.headband
  const point = new Vector3()
  let front = -Infinity, back = -Infinity
  for (let i = first; i < last; i++) {
    for (const shape of shapes) assert.equal(point.fromBufferAttribute(shape, i).lengthSq(), 0)
    if (position.getZ(i) > 8) front = Math.max(front, position.getY(i))
    if (position.getZ(i) < -8) back = Math.max(back, position.getY(i))
  }
  assert.ok(front > 17 && back > 13 && front - back > 2)
  assert.equal(head.userData.tendrils.length, 2)
  for (const [start, end] of head.userData.tendrils) {
    assert.ok(start >= head.userData.faceCount && end <= first)
    let tip = 0
    for (let i = start; i < end; i++) {
      const motion = Math.hypot(shapes[sway].getX(i), shapes[trail].getZ(i))
      if (position.getY(i) > 9.6) assert.ok(motion < 0.06)
      if (position.getY(i) < 4) tip = Math.max(tip, motion)
    }
    assert.ok(tip > 0.4 && tip < 1)
  }
  const weight = head.morphTargetInfluences
  let swing = 0
  for (let i = 0; i <= 90; i++) {
    pose(2 + i / 30, false, { x: 344, y: 233, h: 0 })
    swing = Math.max(swing, Math.hypot(weight[sway], weight[trail]))
  }
  assert.ok(swing > 0.1)
  pose(5.1, true)
  assert.equal(weight[sway], 0)
  assert.equal(weight[trail], 0)
})

test('The wet platform mirrors both soles, knees, coat, case and rolled flag through each signal', () => {
  const { scene, pose } = model(residentsIn('platform')[0])
  const draw = atmosphere(scene, new Texture(), 'platform', locations.platform)
  const trace = scene.getObjectByName('Atmosphere • guardTrace')
  const lamp = scene.getObjectByName('Departure signal')
  const points = trace.material.uniforms.guard.value
  const visitor = { x: 345, y: 253, h: 0 }
  const frame = (t, reduced = false) => {
    pose(t, reduced, visitor)
    draw(t, visitor, { illuminate() {} }, 2, reduced, {})
  }
  const check = (i, part, y, z) => {
    const p = part.localToWorld(new Vector3(0, y, z))
    const mirrored = ground({ x: p.x, y: -p.y, z: p.z })
    assert.ok(Math.hypot(mirrored.x - points[2 * i], mirrored.y - points[2 * i + 1]) < 0.00005)
  }
  const shoes = scene.getObjectsByProperty('name', 'Shoe')
  const knees = scene.getObjectsByProperty('name', 'Shin')
  const coat = scene.getObjectByName('Torso')
  const bag = scene.getObjectByName('Leather inspection case')
  const flag = scene.getObjectByName('Rolled green flag')
  assert.equal(trace.material.stencilFuncMask, 1)
  for (const t of [1, 3.4, 4.3, 5.6, 7.7, 17, 23, 29, 31]) {
    frame(t)
    assert.ok(trace.visible)
    for (let i = 0; i < 2; i++) {
      check(3 * i, shoes[i], -4, -3)
      check(3 * i + 1, shoes[i], -4, 9)
      check(3 * i + 2, knees[i], 0, 0)
    }
    check(6, coat, -18, 0)
    check(7, coat, 22, 0)
    check(8, bag, 0, -9)
    check(9, bag, 0, 9)
    check(10, flag, -27, 0)
    check(11, flag, 18, 0)
    check(12, bag, 12, 0)
    check(13, lamp, 12, 0)
  }
  frame(4, true)
  const still = points.slice()
  frame(29, true)
  assert.deepEqual(points, still)
  lamp.visible = false
  frame(6)
  assert.equal(trace.visible, false)
})

test('The brass snaps on Ines’s storm flaps stay seated above both folded panels', () => {
  const { scene, pose } = model(residentsIn('platform')[0])
  const coat = scene.getObjectByName('Torso')
  const { position, color } = coat.geometry.attributes
  const point = new Vector3()
  const buttons = [[], []]
  pose(0)
  for (let i = 0; i < position.count; i++) {
    const { x, y, z } = point.fromBufferAttribute(position, i)
    if (Math.abs(x) > 8 && y > -8 && y < 0 && z > 4 && color.getX(i) > 0.37)
      buttons[Number(x > 0)].push(i)
  }
  for (const button of buttons) assert.ok(button.length > 0)
  for (const t of [1, 4.3, 5.8, 8, 29, 35]) {
    pose(t, t === 35, { x: 344, y: 233, h: 0 })
    for (const button of buttons) {
      const centre = new Vector3()
      for (const i of button) centre.addScaledVector(point.fromBufferAttribute(position, i), 1 / button.length)
      const start = coat.localToWorld(centre.clone().add(new Vector3(0, 0, 7)))
      const direction = coat.localToWorld(centre.clone()).sub(start).normalize()
      const hits = new Raycaster(start, direction).intersectObject(coat, false)
      const depths = hits.map(hit => coat.worldToLocal(hit.point).z - centre.z)
      // The snap protrudes through its flap. The darker lining lies just behind it.
      assert.ok(depths[0] > 0.22 && depths[0] < 0.65)
      assert.ok(depths.some(d => d > -0.29 && d < 0.03))
      assert.ok(depths.some(d => d > -1.55 && d < -0.54))
    }
  }
})

test('The left hem folds against the inspection case without entering its straps', () => {
  const { scene, pose } = model(residentsIn('platform')[0])
  const coat = scene.getObjectByName('Torso')
  const bag = scene.getObjectByName('Leather inspection case')
  const { position } = coat.geometry.attributes
  const local = bag.matrixWorld.clone()
  const point = new Vector3()
  let closest = Infinity
  for (let i = 0; i <= 144; i++) {
    pose(i / 4, false, { x: 344, y: 233, h: 0 })
    local.copy(bag.matrixWorld).invert().multiply(coat.matrixWorld)
    for (let j = 0; j < position.count; j++) {
      if (position.getY(j) > 0 || position.getX(j) > -6) continue
      point.fromBufferAttribute(position, j).applyMatrix4(local)
      if (Math.abs(point.y) <= 8.8 && Math.abs(point.z) <= 12.7)
        closest = Math.min(closest, point.x)
    }
  }
  // The leather ends at 4.5 and the straps at 4.75 in case coordinates.
  assert.ok(closest >= 4.75 && closest < 5.25)
  pose(2, true)
  const still = position.array.slice()
  pose(29, true)
  assert.deepEqual(position.array, still)
})

test('Only the loose end of the green flag moves in the draught, and it settles in reduced motion', () => {
  const { scene, pose } = model(residentsIn('platform')[0])
  const flag = scene.getObjectByName('Rolled green flag')
  const { position, normal } = flag.geometry.attributes
  pose(0, true)
  const rest = position.clone()
  const fixed = new Vector3(), current = new Vector3()
  let motion = 0
  for (const t of [1.2, 2.3, 3.8, 4.31, 4.84, 5.52, 6.09, 28]) {
    pose(t)
    assert.ok(normal.array.every(Number.isFinite))
    for (let i = 0; i < position.count; i++) {
      fixed.fromBufferAttribute(rest, i)
      current.fromBufferAttribute(position, i)
      const travel = fixed.distanceTo(current)
      if (fixed.y > -21 || fixed.z < 2.6) assert.equal(travel, 0)
      assert.ok(travel < 5.5)
      motion = Math.max(motion, travel)
    }
  }
  assert.ok(motion > 1)
  pose(6, true)
  assert.deepEqual(position.array, rest.array)
  pose(28, true)
  assert.deepEqual(position.array, rest.array)
})

test('Ines keeps the green flag under her case arm through the signal and lamp inspection', () => {
  const { scene, pose } = model(residentsIn('platform')[0])
  const flag = scene.getObjectByName('Rolled green flag')
  const bag = scene.getObjectByName('Leather inspection case')
  const lantern = scene.getObjectByName('Departure signal')
  const [left, right] = scene.getObjectsByProperty('name', 'Fingers')
  const arm = scene.getObjectByName('Shoulder')
  const elbow = scene.getObjectByName('Forearm')
  const root = bag.parent
  const local = (part, y = 0) => root.worldToLocal(part.localToWorld(new Vector3(0, y, 0)))
  let minimum = Infinity, maximum = 0, high = 0, low = Infinity, delta = 0
  let previous
  for (let i = 0; i <= 36 * 12; i++) {
    pose(i / 12, false, { x: 344, y: 233, h: 0 })
    assert.ok(local(bag, 12).distanceTo(left.position) < 0.001)
    assert.ok(local(lantern, 12).distanceTo(right.position) < 0.001)
    const centre = local(flag)
    const axis = new Line3(local(flag, -26), local(flag, 18))
    const crook = arm.position.clone().lerp(elbow.position, 0.86)
    const nearest = axis.closestPointToPoint(crook, true, new Vector3())
    const gap = crook.distanceTo(nearest)
    minimum = Math.min(minimum, gap)
    maximum = Math.max(maximum, gap)
    high = Math.max(high, right.position.y)
    low = Math.min(low, right.position.y)
    if (previous) delta = Math.max(delta, centre.distanceTo(previous))
    previous = centre
  }
  // Measure in model space. The cloth roll and upper sleeve are both soft.
  assert.ok(minimum > 5 && maximum < 7.8)
  assert.ok(delta < 0.7)
  assert.ok(high >= 87 && low < 46)
  pose(4, true)
  const rest = [local(flag, -26), local(flag, 21), local(bag, -8), local(lantern)]
  pose(29, true)
  assert.deepEqual([local(flag, -26), local(flag, 21), local(bag, -8), local(lantern)], rest)
})

test('Both of Petra\'s plum sleeves carry the stripes through the elbow as she polishes', () => {
  const { scene, pose } = model(residentsIn('skates').find((p) => p.profile === 'Petra'))
  const sleeves = scene.getObjectsByProperty('name', 'Shoulder')
  assert.equal(sleeves.length, 2)
  pose(19.5)
  for (const { geometry } of sleeves) {
    const { color } = geometry.attributes
    // Follow each column of stitches from the cuff to the shoulder.
    // Ignore the two extra rings used for the flat end normals.
    const cols = 28
    for (let j = 0; j < cols; j++) {
      let dark = false, repeats = 0
      for (let i = j; i < color.count - 2 * cols; i += cols) {
        const plum = color.getZ(i) > 0.55 * color.getX(i)
        if (plum && !dark) repeats++
        dark = plum
      }
      assert.ok(repeats >= 6 && repeats <= 7)
    }
  }
  const positions = () => sleeves.map((s) => s.geometry.attributes.position.array.slice())
  const bent = positions()
  pose(20.1)
  positions().forEach((p, side) => {
    assert.ok(p.every(Number.isFinite))
    assert.ok(p.some((v, i) => Math.abs(v - bent[side][i]) > 0.1))
  })
  pose(20.2, true)
  const resting = positions()
  pose(23, true)
  positions().forEach((p, side) => assert.ok(p.every((v, i) => v === resting[side][i])))
})

test('Petra carries a red crayon and pencil inside the stitched pocket as she works', () => {
  const { scene, pose } = model(residentsIn('skates').find((p) => p.profile === 'Petra'))
  const apron = scene.getObjectByName('Torso')
  const { color } = apron.geometry.attributes
  const ray = new Raycaster()
  const layers = (x, y) => {
    ray.set(apron.localToWorld(new Vector3(x, y, 17)), new Vector3(0, 0, -1).transformDirection(apron.matrixWorld))
    return ray.intersectObject(apron, false).map(({ face }) => {
      const i = face.a
      return [color.getX(i), color.getY(i), color.getZ(i)]
    })
  }
  const red = ([r, g, b]) => r > 4 * g && r > 4 * b
  const ochre = ([r, g, b]) => r > g && g > 3 * b
  for (const t of [0, 8.37, 19.5, 20.1]) {
    pose(t, t === 20.1)
    // Probe either side of the binding on the finished, waist-shaped mesh.
    for (const [bottom, top, pigment] of [[9.18, 8.58, red], [10.4, 10.3, ochre]]) {
      const [cloth, ...inside] = layers(bottom, 2.5)
      assert.ok(cloth[2] > cloth[0] && inside.some(pigment), 'end must tuck behind the pocket')
      assert.ok(pigment(layers(top, 4.5)[0]), 'writing tool must clear the binding')
    }
  }
})

test('Petra’s skate has a rockered runner with two edges below the hollow', () => {
  const { scene, pose } = model(residentsIn('skates').find((p) => p.profile === 'Petra'))
  const boot = scene.getObjectByName('Rental no. 26')
  const ray = new Raycaster()
  const edge = (x, z) => {
    ray.set(boot.localToWorld(new Vector3(x, -5, z)), new Vector3(0, 1, 0).transformDirection(boot.matrixWorld))
    const [hit] = ray.intersectObject(boot, false)
    return boot.worldToLocal(hit.point).y
  }
  for (const t of [1, 4.5, 19.8]) {
    pose(t)
    for (const side of [-0.26, 0.26]) {
      const centre = edge(0, side)
      assert.ok(centre + 0.09 < edge(0, 0))
      assert.ok(centre + 0.2 < edge(-9, side))
      assert.ok(centre + 0.2 < edge(8.3, side))
    }
  }
})

test('The polishing cloth folds around no. 26 and clears the waxed lace as Petra reverses the stroke', () => {
  const { scene, pose } = model(residentsIn('skates').find((p) => p.profile === 'Petra'))
  const cloth = scene.getObjectByName('Suede polishing cloth')
  assert.equal(cloth.parent, scene.getObjectByName('Rental no. 26'))
  const { position, normal, color } = cloth.geometry.attributes
  const weave = color.array.slice()
  const cuff = Math.floor(position.count / 2) - 14
  assert.ok(color.getY(cuff + 1) > color.getY(cuff + 4) && color.getY(cuff + 4) > color.getY(cuff + 2))
  const point = new Vector3()
  let low = Infinity, high = -Infinity, overLace = 0
  for (let i = 0; i <= 66; i++) {
    pose(19.5 + i / 30)
    assert.ok(cloth.visible)
    for (let j = 0; j < position.count; j++) {
      const x = position.getX(j), y = position.getY(j), z = position.getZ(j)
      assert.ok(Number.isFinite(x + y + z + normal.getZ(j)))
      assert.ok(cloth.geometry.boundingSphere.containsPoint(point.set(x, y, z)))
      if (y >= 4 && y <= 7 && x >= 0 && x <= 10)
        assert.ok((x / 10.32) ** 2 + (z / 4.11) ** 2 > 1, 'leather breaks through suede')
      if (Math.abs(x - 0.94) < 0.45 && y > 7 && y < 8) {
        assert.ok(z > 5.2)
        overLace++
      }
    }
    const drape = position.getX(0) - position.getX(position.count - 1)
    low = Math.min(low, drape)
    high = Math.max(high, drape)
  }
  assert.deepEqual(color.array, weave)
  assert.ok(overLace > 0 && high - low > 3)
  pose(21, true)
  assert.ok(!cloth.visible)
})

test('The lock under Petra’s flower trails the polishing stroke, clear of her eyes and rolled collar', () => {
  const { scene, pose } = model(residentsIn('skates').find((p) => p.profile === 'Petra'))
  const strand = scene.getObjectByName('Loose lock by the flower')
  const p = strand.geometry.attributes.position
  const v = new Vector3()
  const eye = new Vector3(-3, 6.3, 6.3)
  let left = Infinity, right = -Infinity
  for (let i = 0; i <= 120; i++) {
    pose(18 + i / 24)
    left = Math.min(left, strand.rotation.z)
    right = Math.max(right, strand.rotation.z)
    for (let j = 0; j < p.count; j++) {
      v.fromBufferAttribute(p, j).applyMatrix4(strand.matrix)
      assert.ok(v.distanceTo(eye) > 3.4)
      v.applyMatrix4(strand.parent.matrix)
      if (v.y < 37.3) assert.ok(Math.hypot(v.x, v.z) > 9)
    }
  }
  assert.ok(right - left > 0.1)
  pose(19, true)
  const still = strand.matrix.clone()
  pose(21, true)
  assert.ok(still.equals(strand.matrix))
})

test('Petra follows each pull of the lace while speaking and holds her gaze with reduced motion', () => {
  const { scene, pose } = model(residentsIn('skates').find((p) => p.profile === 'Petra'))
  const head = scene.getObjectByName('Eyelids').parent
  const lace = scene.getObjectByName('Waxed lace').geometry.attributes.position
  const visitor = { x: 300, y: 305, h: 0 }
  const forward = new Vector3()
  let draws = 0, pulling = false
  for (let i = 0; i <= 150; i++) {
    pose(i / 30, false, visitor, true)
    head.getWorldDirection(forward)
    assert.ok(forward.y < -0.2, 'she looks up from the laces during her greeting')
    const raised = lace.getY(lace.count - 6) > 24
    if (raised && !pulling) draws++
    if (raised) assert.ok(head.rotation.y > 0.15, 'her chin should turn toward the pulling hand')
    if (i === 90 || i === 150) assert.ok(Math.abs(head.rotation.y) < 0.11, 'her attention returns to the toe')
    pulling = raised
  }
  assert.equal(draws, 2)
  pose(5, true, visitor, true)
  const still = head.matrixWorld.clone()
  pose(21, true, visitor, true)
  assert.deepEqual(head.matrixWorld, still)
})

test('Tom’s beard follows his jaw while the loupe hinge stays on the temple', () => {
  const person = residentsIn('watch').find((p) => p.profile === 'Tom')
  const { scene, pose } = model(person)
  const head = scene.getObjectByName('Eyelids').parent
  const { position } = head.geometry.attributes
  const jaw = head.geometry.morphAttributes.position.find((shape) => shape.name === 'jaw')
  let tip = 0
  for (let i = 1; i < position.count; i++) {
    if (position.getZ(i) > 5 && position.getY(i) < position.getY(tip)) tip = i
  }
  assert.ok(position.getY(tip) < -3)
  assert.ok(jaw.getY(tip) < -0.65)
  const point = new Vector3()
  const hinge = new Vector3(7.44, 8.25, 2.3)
  const lens = scene.getObjectByName('Eye loupe')
  let low = Infinity, high = -Infinity
  for (let i = 0; i <= 90; i++) {
    pose(i / 30, false, person.spot, i > 6)
    head.getVertexPosition(tip, point)
    low = Math.min(low, point.y)
    high = Math.max(high, point.y)
    const wire = head.worldToLocal(lens.localToWorld(point.set(4.44, -5.1, -1.95)))
    assert.ok(wire.distanceTo(hinge) < 1e-5)
  }
  assert.ok(high - low > 0.09)
})

test('The probe and both screwdriver caps stay visible above Tom’s pocket through the shoulder lift', () => {
  const { scene, pose } = model(residentsIn('watch').find((p) => p.profile === 'Tom'))
  const body = scene.getObjectByName('Torso')
  const ray = new Raycaster()
  const { color } = body.geometry.attributes
  for (const time of [0, 3, 5.9, 11, 12, 14, 20]) {
    pose(time)
    const front = new Vector3(0, 0, -1).transformDirection(body.matrixWorld)
    // The fitted cloth shifts with the shoulder. Probe a small area around
    // each cap for exposed metal, ignoring bright surfaces under the lapel.
    for (const [x, y] of [[5.96, 22.8], [8.28, 24.79], [10.12, 25.47]]) {
      const visible = [0, 0.25, -0.25, 0.5, -0.5].some((dy) => {
        ray.set(body.localToWorld(new Vector3(x, y + dy, 30)), front)
        const [hit] = ray.intersectObject(body, false)
        return hit && color.getX(hit.face.a) > 0.3
      })
      assert.ok(visible, 'Pocket tool at ' + x + ' hidden at ' + time)
    }
  }
})

test('Tom’s silver waves trail the ear turn, keeping the roots still and the watch side close', () => {
  const { scene, pose } = model(residentsIn('watch').find((p) => p.profile === 'Tom'))
  const head = scene.getObjectByName('Eyelids').parent
  const [first, end] = head.userData.templeWaves
  const p = head.geometry.attributes.position
  const base = new Vector3(), moved = new Vector3()
  let left = 0, right = 0
  for (let frame = 0; frame <= 90; frame += 3) {
    const still = frame === 90
    pose(10 + frame / 30, still)
    for (let i = first; i < end; i++) {
      base.fromBufferAttribute(p, i)
      const travel = head.getVertexPosition(i, moved).distanceTo(base)
      if (still || base.z >= -2.2) assert.equal(travel, 0)
      if (base.x < 0) left = Math.max(left, travel)
      else right = Math.max(right, travel)
    }
  }
  assert.ok(right > 0.35 && right < 1.3)
  assert.ok(left > 0 && left < 0.35 * right)
})

test('The combed hair clears the face of the watch while Tom counts', () => {
  const person = residentsIn('watch').find((p) => p.profile === 'Tom')
  const { scene, pose } = model(person)
  const head = scene.getObjectByName('Eyelids').parent
  const watch = scene.getObjectByName('Open escapement')
  const p = head.geometry.attributes.position
  const point = new Vector3()
  let nearest = Infinity
  for (let i = 0; i <= 84; i += 3) {
    pose(11.5 + i / 30)
    const local = watch.matrixWorld.clone().invert().multiply(head.matrixWorld)
    for (let k = head.userData.faceCount; k < p.count; k++) {
      if (p.getX(k) > -4) continue
      head.getVertexPosition(k, point).applyMatrix4(local)
      if (Math.hypot(point.x, point.y) < 5.54) nearest = Math.min(nearest, point.z)
    }
  }
  assert.ok(nearest > 1.55 && nearest < 4, 'hair to case plane ' + nearest)
})

test('The platform grips clear the lid and cowl and stay wrapped around their handles', () => {
  const { scene, pose } = model(residentsIn('platform')[0])
  const hands = scene.getObjectsByProperty('name', 'Fingers')
  const props = ['Leather inspection case', 'Departure signal'].map((name) => scene.getObjectByName(name))
  const vertex = new Vector3()
  for (let i = 0; i <= 360; i++) {
    pose(i / 10, false, { x: 344, y: 233, h: 0 })
    for (const [index, hand] of hands.entries()) {
      const local = props[index].matrixWorld.clone().invert().multiply(hand.matrixWorld)
      const points = hand.geometry.attributes.position
      const radius = index ? 0.81 : 1
      let nearest = Infinity
      for (let j = 0; j < points.count; j++) {
        vertex.fromBufferAttribute(points, j).applyMatrix4(local)
        const { x, y, z } = vertex
        const radial = Math.hypot(index ? z : x, y - 12)
        nearest = Math.min(nearest, radial)
        // The cowl tapers to a small knob above the metal drum.
        if (index) assert.ok(y > 8.3 || Math.hypot(x, z) > 3.6)
        else assert.ok(y > 8.8)
      }
      assert.ok(nearest >= radius - 0.01 && nearest < radius + 0.06)
      // Each finger returns around the far side of the padding.
      for (const tip of hand.userData.tips) {
        vertex.fromBufferAttribute(points, tip)
        assert.ok(vertex.y < -0.25)
        assert.ok((index ? -1 : 1) * vertex.x > 0.48)
      }
    }
  }
})

test('Ines keeps the rain hood above the bullseye and both side panes clear', () => {
  const { scene, pose } = model(residentsIn('platform')[0])
  const lamp = scene.getObjectByName('Departure signal')
  const ray = new Raycaster()
  for (const t of [0, 3.8, 4.31, 5.46, 6.2, 28.8]) {
    pose(t, false, { x: 344, y: 233, h: 0 })
    function surface(x, y, z, dx, dz) {
      ray.set(lamp.localToWorld(new Vector3(x, y, z)), new Vector3(dx, 0, dz).transformDirection(lamp.matrixWorld))
      return lamp.worldToLocal(ray.intersectObject(lamp, false)[0].point)
    }
    const rim = surface(.1, 1.12, 14, 0, -1)
    assert.ok(rim.z > 6.7 && rim.z < 7.5)
    const lens = surface(.1, -3, 14, 0, -1)
    assert.ok(lens.z > 6.1 && lens.z < 6.4)
    for (const s of [-1, 1]) {
      const pane = surface(10 * s, -3, .1, -s, 0)
      assert.ok(s * pane.x > 5.1 && s * pane.x < 5.4)
    }
  }
})

test('Bengt keeps both flannel checks above the braid as he tosses and catches the pear', () => {
  const { scene, pose } = model(residentsIn('harvest').find((p) => p.profile === 'Basil'))
  const sleeves = scene.getObjectsByProperty('name', 'Shoulder')
  assert.equal(sleeves.length, 2)
  const checks = sleeves.map(({ geometry }) => {
    const { position, color, finishKind } = geometry.attributes
    const light = []
    for (let i = 0; i < position.count; i++) {
      if (finishKind.getZ(i) < 0.8 || position.getY(i) < -11) continue
      if (color.getX(i) > 0.17 && color.getY(i) > 0.17 && color.getZ(i) > 0.064) light.push(i)
    }
    const near = (y) => light.filter((i) => Math.abs(position.getY(i) - y) < 0.6)
    const cuff = near(-8.6), cap = near(1.26)
    assert.ok(cuff.length >= 24 && cap.length >= 24)
    return { position, cuff, cap }
  })
  const a = new Vector3(), b = new Vector3()
  for (const time of [0, 2.2, 2.51, 2.91, 3.26, 3.54, 4.2, 5.6]) {
    pose(time)
    for (const { position, cuff, cap } of checks) {
      for (const i of cuff) {
        a.fromBufferAttribute(position, i)
        const distance = Math.min(...cap.map((j) => a.distanceTo(b.fromBufferAttribute(position, j))))
        assert.ok(distance > 8 && distance < 12, 'Stripe spacing ' + distance + ' at ' + time)
      }
    }
  }
})

test('Rain beads stay on the crown and both oilskin tabs as Ines signals and looks back', () => {
  const { scene, pose } = model(residentsIn('platform')[0])
  const cap = scene.getObjectByName('Eyelids').parent
  const coat = scene.getObjectByName('Torso')
  const marks = [[cap, -7.93, 0.57], [cap, -5.35, 6.46], [coat, -12.8, 2.13], [coat, 12.8, -0.61]]
  // Trace from the moving crest as the shoulder rises.
  const drops = marks.map(([mesh, x, z]) => {
    const { position, finishKind } = mesh.geometry.attributes
    let top = -1
    for (let i = 0; i < position.count; i++) {
      if (finishKind.getZ(i) > 0.04 || Math.hypot(position.getX(i) - x, position.getZ(i) - z) > 0.28) continue
      if (top === -1 || position.getY(i) > position.getY(top)) top = i
    }
    assert.ok(top >= 0)
    return [mesh, top]
  })
  for (const t of [0, 3.4, 4.2, 27, 29]) {
    pose(t, t === 29, { x: 344, y: 233, h: 0 })
    for (const [mesh, top] of drops) {
      const { finishKind, position } = mesh.geometry.attributes
      const x = position.getX(top), z = position.getZ(top)
      const origin = mesh.localToWorld(new Vector3(x, 39, z))
      const down = new Vector3(0, -1, 0).transformDirection(mesh.matrixWorld)
      const hits = new Raycaster(origin, down).intersectObject(mesh, false)
      const cloth = hits.find(({ face }) => finishKind.getZ(face.a) > 0.3)
      assert.ok(cloth)
      const height = position.getY(top) - mesh.worldToLocal(cloth.point).y
      assert.ok(height > 0.1 && height < 0.5, 'drop at ' + x + ' at time ' + t + ' stood ' + height)
    }
  }
})

test('Malte keeps the clipped stub tucked under the ribbon and the hole open to the felt', () => {
  const { scene, pose } = model(residentsIn('rotunda')[0])
  const head = scene.getObjectByName('Eyelids').parent
  const [first, end] = head.userData.hatStub
  const [hat, ribbon] = head.userData.hat
  const vertices = []
  for (let i = first; i < end; i++) vertices.push(head.getVertexPosition(i, new Vector3()))
  assert.ok(vertices.some(v => v.y < 14 && Math.hypot(v.x, v.z) < 9))
  assert.ok(vertices.some(v => v.y > 19))
  const axis = new Vector3(-0.86, 0, 0.51).normalize()
  function hit(height) {
    const eye = new Vector3(0, height, 0).addScaledVector(axis, 18)
    const ray = new Raycaster(head.localToWorld(eye), axis.clone().negate().transformDirection(head.matrixWorld))
    return ray.intersectObject(head, false)[0].face.a
  }
  for (const t of [2, 8.5, 10.13, 12.8, 22]) {
    pose(t)
    const hole = hit(16.75)
    assert.ok(hole >= hat && hole < ribbon)
    const strip = hit(18.28)
    assert.ok(strip >= first && strip < end)
  }
})

test('The trumpet clears the dress shirt and collar when Ivar lowers the slide', () => {
  const { scene, pose } = model(residents.find(p => p.profile === 'Ivo'))
  const coat = scene.getObjectByName('Torso')
  const horn = scene.getObjectByName('Mouthpiece').parent
  const [first, end] = coat.userData.shirtFront
  const front = []
  for (let j = first; j < end; j++) front.push(coat.getVertexPosition(j, new Vector3()))
  assert.ok(front.some(v => v.y > 35 && v.z < -4))
  const top = new Line3(new Vector3(), new Vector3(0, 0, 27))
  const slide = new Line3(new Vector3(0, -5, 9), new Vector3(0, -5, 27))
  const v = new Vector3(), near = new Vector3()
  let gap = Infinity
  for (let frame = 0; frame < 180; frame++) {
    const speaking = frame >= 86 && frame < 133
    pose(16.9 + frame / 30, false, undefined, speaking, { committee: speaking })
    for (const p of front) {
      horn.worldToLocal(coat.localToWorld(v.copy(p)))
      gap = Math.min(gap, v.distanceTo(top.closestPointToPoint(v, true, near)) - 1.3,
        v.distanceTo(slide.closestPointToPoint(v, true, near)) - 1.06)
    }
  }
  assert.ok(gap > 0, 'clearance ' + gap)
})

test("Nina's cap strap stays behind the ears and clear of the ball through a catch", () => {
  const { scene, pose } = model(residentsIn('beach')[0])
  const clock = beachVolley(scene)
  const head = scene.getObjectByName('Eyelids').parent
  const ball = scene.getObjectByName('Beach ball')
  const [start, end] = head.userData.capStrap
  const v = new Vector3()
  const toBall = ball.matrixWorld.clone()
  assert.ok(start < end && end <= head.geometry.attributes.position.count)
  for (let i = 0; i <= 100; i++) {
    const t = 5.9 + i / 60
    clock(t, null, i === 100)
    pose(t, i === 100)
    toBall.copy(ball.matrixWorld).invert().multiply(head.matrixWorld)
    for (let j = start; j < end; j++) {
      head.getVertexPosition(j, v)
      assert.ok(v.z < -4 && v.y > 9 && v.y < 14.5)
      assert.ok(v.applyMatrix4(toBall).length() > 11.51)
    }
  }
})
