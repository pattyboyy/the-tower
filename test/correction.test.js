import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Scene, ShaderMaterial, Texture, Triangle, Vector3 } from 'three'
import { Section } from '../src/porter-mesh.js'
import { peopleIn } from '../src/npcs/index.js'
import { locations } from '../src/locations.js'

// Oona's desk, with somebody at the other microphone.
function studio(start = 3) {
  const scene = new Scene()
  const painting = new Mesh(undefined, new ShaderMaterial({ uniforms: { plate: { value: new Texture() } } }))
  scene.add(painting)
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  const scale = locations.studio.playerScale
  const oona = peopleIn('studio').find((p) => p.id === 'oona')
  const update = oona.model(scene, oona, scale)
  if (original === undefined) delete globalThis.document
  else globalThis.document = original
  const root = scene.children.find((c) => c.getObjectByName('Torso'))
  const at = (o) => o.getWorldPosition(new Vector3())
  const hands = root.getObjectsByProperty('name', 'Fingers')
  let t = start,
    last = null
  return {
    oona,
    root,
    finger(control) {
      const hand = hands[1]
      const p = new Vector3()
      const v = new Vector3()
      const start = hand.userData.tips[3]
      for (let i = start; i < start + 9; i++) p.add(v.fromBufferAttribute(hand.geometry.attributes.position, i))
      return control.worldToLocal(hand.localToWorld(p.divideScalar(9)))
    },
    // The hand nearer to him, seen from her chair: how high, and how far out.
    hand: () => root.worldToLocal(at(hands[0])),
    resetTravel() { last = null },
    head: () => root.getObjectByName('Torso').getObjectByName('Oona Niemi').rotation.clone(),
    run(seconds, facts = {}, { reduced = false, active = false } = {}) {
      for (let i = 0; i < Math.round(seconds * 60); i++) {
        t += 1 / 60
        update(t, 1 / 60, { x: 546, y: 432, h: 0 }, active, facts, reduced)
        scene.updateMatrixWorld(true)
        const now = hands.map(at)
        last?.forEach((v, j) => {
          const d = v.distanceTo(now[j]) / scale
          assert.ok(d < 5, `hand ${j} jumps ${d.toFixed(1)} at ${t.toFixed(2)}`)
        })
        last = now
      }
    },
  }
}

test('Oona’s timer follows her cue arm, sweeps once a minute and holds in reduced motion', () => {
  const desk = studio(1)
  const timer = desk.root.getObjectByName('Cue timer')
  const arm = desk.root.getObjectsByProperty('name', 'Forearm')[0]
  assert.equal(timer.parent, arm)
  const pivot = timer.position.clone()
  desk.run(1)
  const angle = timer.rotation.z
  const start = timer.getWorldPosition(new Vector3())
  desk.run(1, { air: 'mark' })
  assert.ok(Math.abs(timer.rotation.z - angle + Math.PI / 30) < 1e-6)
  assert.ok(timer.position.equals(pivot))
  assert.ok(start.distanceTo(timer.getWorldPosition(new Vector3())) > 1)
  desk.resetTravel()
  desk.run(1 / 60, { air: 'live' }, { reduced: true })
  const held = timer.matrixWorld.clone()
  desk.run(0.5, { air: 'live' }, { reduced: true })
  assert.ok(timer.matrixWorld.equals(held))
})

test('Both trainer loops stay behind the rolling trouser cuffs for all four beats', () => {
  const desk = studio(1)
  const shoes = desk.root.getObjectsByProperty('name', 'Shoe')
  // Each trouser leg is a continuous mesh from hip to ankle.
  const trousers = desk.root.getObjectsByProperty('name', 'Thigh')
  const v = new Vector3()
  assert.equal(shoes.length, 2)
  const limits = shoes.map((shoe) => {
    const vertices = shoe.geometry.attributes.position
    // A plane following the angle of the webbing separates the exposed
    // fold from the moving hem, even at the top of the strongest tap.
    let limit = -Infinity
    for (let i = 0; i < vertices.count; i++) {
      v.fromBufferAttribute(vertices, i)
      if (v.z < -6.6 && v.y > 1) limit = Math.max(limit, v.z + 0.75 * v.y)
    }
    assert.ok(Number.isFinite(limit), 'Missing heel loop')
    return limit
  })
  for (let frame = 0; frame < 210; frame++) {
    desk.run(1 / 60)
    shoes.forEach((shoe, side) => {
      const leg = trousers[side]
      const local = shoe.matrixWorld.clone().invert().multiply(leg.matrixWorld)
      const vertices = leg.geometry.attributes.position
      let hem = Infinity
      for (let i = 0; i < vertices.count; i++) {
        v.fromBufferAttribute(vertices, i).applyMatrix4(local)
        if (v.y < 10) hem = Math.min(hem, v.z + 0.75 * v.y)
      }
      assert.ok(Number.isFinite(hem) && hem > limits[side] + 0.25, 'Cuff catches the heel loop')
    })
  }
})

test('Oona marks four beats on one heel without sliding the toe or tapping through a cue', () => {
  const desk = studio(1)
  const [left, right] = desk.root.getObjectsByProperty('name', 'Shoe')
  const at = (shoe, z) => new Vector3(0, -5.6, z).applyMatrix4(shoe.matrix)
  desk.run(1 / 60)
  const toe = at(left, 13.18)
  const other = right.matrix.clone()
  let previous = 0, taps = 0
  for (let i = 0; i < 210; i++) {
    desk.run(1 / 60)
    const heel = at(left, -5.88).y
    assert.ok(heel > -0.001 && Math.abs(heel - previous) < 0.6)
    assert.ok(at(left, 13.18).distanceTo(toe) < 0.001)
    assert.ok(right.matrix.equals(other))
    if (previous < 1 && heel >= 1) taps++
    previous = heel
  }
  assert.equal(taps, 4)
  assert.ok(previous < 0.001)
  for (const [facts, options] of [[{ air: 'mark' }, {}], [{}, { active: true }], [{}, { reduced: true }]]) {
    const cut = studio(1.5)
    const shoe = cut.root.getObjectByName('Shoe')
    cut.run(0.33)
    assert.ok(at(shoe, -5.88).y > 2)
    cut.resetTravel()
    cut.run(1.42, facts, options)
    assert.ok(Math.abs(at(shoe, -5.88).y) < 0.001)
  }
})

test('Oona holds him at the second microphone with a hand up, and then drops it', () => {
  const desk = studio()
  const { oona } = desk
  // From anywhere in her own round of the desk.
  for (const start of [2, 11, 9, 13]) {
    desk.run(start)
    assert.equal(oona.facing ?? null, null)
    desk.run(3, { air: 'mark' })
    const wait = desk.hand()
    assert.ok(wait.y > 74, 'her palm is up: ' + wait.y)
    const { navigation } = locations.studio
    assert.deepEqual(navigation.route(oona.spot, oona.stand).at(-1), oona.stand, 'he can walk to it')
    assert.ok(oona.facing.x > oona.stand.x, 'and faces the microphone, not her')
    const waiting = desk.head()
    desk.run(1, { air: 'live' })
    const cue = desk.hand()
    assert.ok(cue.x < wait.x - 8 && cue.y < wait.y - 8, 'a finger, at him')
    assert.ok(desk.head().y < waiting.y - 0.4, 'she has stopped looking at the clock')
    desk.run(4, { air: 'live' })
    assert.ok(Math.abs(desk.hand().x) < 20, 'and then she listens')
    desk.run(3, { air: 'out' })
    assert.equal(oona.stand, oona.spot)
    assert.equal(oona.facing, null)
  }
})

test('Coming in on it, or with motion reduced, she is where she would be', () => {
  for (const reduced of [false, true]) {
    const desk = studio()
    desk.run(0.1, { air: 'mark' }, { reduced })
    assert.ok(desk.hand().y > 74)
    const later = studio()
    later.run(0.1, { air: 'live' }, { reduced })
    assert.ok(Math.abs(later.hand().x) < 20)
  }
})

test('Oona parks the slider to turn the trim, then returns to the same level', () => {
  for (const start of [19.33, 46.33, 73.33]) {
    const desk = studio(start - 0.3)
    const ride = desk.root.getObjectByName('Ride')
    const dial = desk.root.getObjectByName('Trim')
    let held,
      peak = 0
    for (let i = 1; i <= 236; i++) {
      desk.run(1 / 60)
      const elapsed = i / 60 - 0.3
      if (elapsed < 0 || elapsed > 3.15) {
        assert.ok(desk.finger(ride).distanceTo(new Vector3(0, 2.65, 0)) < 1e-5)
      } else {
        held ??= ride.position.z
        assert.equal(ride.position.z, held)
      }
      if (elapsed < 0.8 || elapsed > 2.14) assert.ok(Math.abs(dial.rotation.y) < 1e-8)
      else {
        peak = Math.max(peak, Math.abs(dial.rotation.y))
        assert.ok(desk.finger(dial).distanceTo(new Vector3(0, 1.37, 0)) < 1e-5)
      }
    }
    assert.ok(peak > 0.74)
  }
})

test('An interrupted check goes directly from the ear to the signal, with no unattended slider movement', () => {
  const desk = studio(20.54)
  desk.run(1 / 60)
  const ride = desk.root.getObjectByName('Ride')
  const cap = ride.position.z
  const light = desk.root.getObjectByName('On air')
  assert.equal(light.visible, false)
  for (let i = 1; i <= 38; i++) {
    desk.run(1 / 60, { air: 'mark' })
    assert.ok(desk.hand().y > 63)
    if (i < 27) assert.equal(ride.position.z, cap)
    assert.ok(light.visible)
  }
  desk.run(0.94, { air: 'out' })
  assert.equal(light.visible, false)
  assert.equal(desk.oona.facing, null)
  assert.equal(desk.oona.stand, desk.oona.spot)
})

test('The control and hair hold still in reduced motion, including on arrival during a broadcast', () => {
  for (const air of ['mark', 'live', 'out']) {
    const desk = studio()
    const state = () => {
      desk.run(1 / 60, { air }, { reduced: true })
      return ['Ride', 'Trim', 'Ponytail', 'On air', 'Temple curl'].map((name) => {
        const o = desk.root.getObjectByName(name)
        return [o.visible, ...o.matrixWorld.elements]
      })
    }
    const first = state()
    assert.equal(first[3][0], air !== 'out')
    desk.run(0.4, { air }, { reduced: true })
    assert.deepEqual(state(), first)
  }
})

test('The temple curl clears the eye and the moving cushion as the headphones come off and go back on', () => {
  const desk = studio(0.2)
  const curl = desk.root.getObjectByName('Temple curl')
  const set = desk.root.getObjectByName('Monitor set')
  const point = new Vector3()
  const hair = curl.geometry.attributes.position
  const tip = curl.quaternion.clone()
  let shortest = 1
  for (let i = 0; i < 245; i++) {
    desk.run(1 / 60, { air: i < 164 ? 'out' : 'mark' }, { active: i >= 57 })
    const toSet = set.matrixWorld.clone().invert().multiply(curl.matrixWorld)
    for (let j = 0; j < hair.count; j++) {
      point.fromBufferAttribute(hair, j).applyMatrix4(curl.matrix)
      assert.ok(point.x < -4.65, 'strand crosses her eye')
      point.fromBufferAttribute(hair, j).applyMatrix4(toSet)
      // Inner cushion in the coordinate system of the rotating monitor.
      const radius = Math.hypot((point.x + 7.24) / 2.95, (point.y - 5) / 5.2, point.z / 4.34)
      assert.ok(radius >= 1, 'curl caught in the earcup at frame ' + i)
    }
    if (i) assert.ok(tip.angleTo(curl.quaternion) < 0.06)
    tip.copy(curl.quaternion)
    shortest = Math.min(shortest, curl.scale.y)
  }
  assert.ok(shortest < 0.85)
  assert.equal(curl.scale.y, 1)
})

test('Oona holds the cup through the transfer and leaves her other hand on the fader', () => {
  const desk = studio(2.7)
  const get = (name) => desk.root.getObjectByName(name)
  const phones = get('Monitor set')
  const hand = get('Fingers')
  const lead = get('Coiled monitor lead')
  const ride = get('Ride')
  const v = new Vector3()
  const previous = hand.quaternion.clone()
  for (let i = -1; i < 210; i++) {
    desk.run(1 / 60, { air: i < 108 ? 'out' : 'mark' }, { active: i >= 0 && i < 108 })
    const plug = phones.localToWorld(new Vector3(-9.74, 0.06, -1.81))
    assert.ok(lead.localToWorld(v.set(-7.36, 40, -4)).distanceTo(plug) < 1e-6)
    assert.ok(desk.finger(ride).distanceTo(v.set(0, 2.65, 0)) < 1e-5)
    if (i >= 0) assert.ok(previous.angleTo(hand.quaternion) < 0.36)
    previous.copy(hand.quaternion)
    if ((i >= 21 && i <= 63) || (i >= 126 && i <= 165)) {
      const local = phones.matrixWorld.clone().invert().multiply(hand.matrixWorld)
      const cup = new Vector3(-11.3, 5, 0.14)
      const p = hand.geometry.attributes.position
      let gap = Infinity
      for (let j = 0; j < p.count; j++) gap = Math.min(gap, v.fromBufferAttribute(p, j).applyMatrix4(local).distanceTo(cup))
      assert.ok(gap < 2.1, 'palm lost contact at frame ' + i)
    }
    if (i === 107) assert.ok(phones.position.y < 36 && desk.hand().y < 38)
  }
  assert.ok(desk.hand().y > 74 && get('On air').visible)
})

test('A short conversation can reverse the reach mid-turn without flipping the wrist', () => {
  for (const [start, frames, air] of [[27.7, 17, 'out'], [19.83, 55, 'live'], [20.55, 89, 'mark']]) {
    const desk = studio(start - 74 / 60)
    const wrist = desk.root.getObjectByName('Fingers').quaternion
    desk.run(73 / 60)
    const last = wrist.clone()
    for (let i = 0; i < frames + 130; i++) {
      desk.run(1 / 60, { air: i < frames ? 'out' : air }, { active: i < frames })
      assert.ok(wrist.angleTo(last) < 0.36, air + ' at frame ' + i)
      last.copy(wrist)
    }
  }
})

test('With reduced motion the headphones settle immediately and follow the broadcast state', () => {
  const desk = studio()
  const phones = desk.root.getObjectByName('Monitor set')
  const take = (air) => {
    desk.resetTravel() // Reduced motion cuts directly between poses.
    desk.run(1 / 60, { air }, { reduced: true, active: true })
    return phones.matrixWorld.toArray()
  }
  const collar = take('out')
  assert.ok(phones.position.y < 36)
  desk.run(0.6, {}, { reduced: true, active: true })
  assert.deepEqual(take('out'), collar)
  const ears = take('mark')
  assert.ok(phones.position.y > 37 && desk.hand().y > 74)
  assert.deepEqual(take('mark'), ears)
  assert.deepEqual(take('out'), collar)
})

test('Every crown stitch meets the leather of the monitor band at both ends', () => {
  const stroke = Section.prototype.stroke
  const ends = []
  let faces, position
  try {
    Section.prototype.stroke = function (color, path, ...args) {
      const start = this.triangles.length
      const result = stroke.call(this, color, path, ...args)
      if (this.name === 'Monitor set') {
        if (color === 0x523027) faces = this.triangles.slice(start)
        if (color === 0xd4a666) ends.push(...path)
      }
      return result
    }
    position = studio().root.getObjectByName('Monitor set').geometry.attributes.position
  } finally {
    Section.prototype.stroke = stroke
  }
  assert.equal(ends.length, 32)
  const triangle = new Triangle(), nearest = new Vector3(), point = new Vector3()
  for (const end of ends) {
    point.fromArray(end)
    let gap = Infinity
    for (let i = 0; i < faces.length; i += 3) {
      triangle.setFromAttributeAndIndices(position, faces[i], faces[i + 1], faces[i + 2])
      gap = Math.min(gap, triangle.closestPointToPoint(point, nearest).distanceTo(point))
    }
    assert.ok(gap < 0.1, 'loose thread at ' + end)
  }
})

test('The broadcast arcs stay on both shoulders as Oona cues the second microphone', () => {
  const desk = studio(12)
  const { position, color } = desk.root.getObjectByName('Torso').geometry.attributes
  function levels(side) {
    const cream = [], gold = []
    for (let i = 0; i < position.count; i++) {
      const x = side * position.getX(i), y = position.getY(i)
      if (x < 5.9 || y < 22 || y > 30 || position.getZ(i) > -4 || color.getX(i) < 0.53) continue
      if (color.getZ(i) > 0.38) cream.push(x)
      else if (color.getY(i) > 0.24) gold.push(x)
    }
    assert.ok(cream.length > 20 && gold.length > 20)
    assert.ok(Math.max(...gold) > Math.max(...cream) + 0.8)
  }
  for (const facts of [{}, { air: 'mark' }, { air: 'live' }]) {
    desk.run(0.75, facts)
    levels(-1)
    levels(1)
  }
  desk.resetTravel()
  desk.run(1 / 60, {}, { reduced: true })
  const held = position.array.slice()
  desk.run(0.5, {}, { reduced: true })
  assert.deepEqual(position.array, held)
})
