import test from 'node:test'
import assert from 'node:assert/strict'
import { AdditiveBlending, Color, Matrix4, Scene, Texture, Vector3 } from 'three'
import { ground } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import { residentsIn } from '../src/npcs/residents.js'
import { atmosphere } from '../src/atmosphere.js'
import { hushed } from '../src/cues.js'

function alley() {
  const room = locations.bowling
  const person = residentsIn('bowling')[0]
  const scene = new Scene()
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const animate = person.model(scene, person, room.playerScale)
    const draw = atmosphere(scene, new Texture(), 'bowling', room)
    const step = (time, facts = {}, reduced = false) => {
      animate(time, 1 / 60, person.look, false, facts, reduced)
      draw(time, person.look, { illuminate() {} }, 1, reduced, facts)
      scene.updateMatrixWorld(true)
    }
    const get = (name) => scene.getObjectByName(name)
    return {
      step,
      shoes: scene.getObjectsByProperty('name', 'Shoe'),
      torso: get('Torso'),
      card: get('Lane four • score card'),
      pencil: get('Scoring pencil'),
      ball: get('Sea glass • drilled resin'),
      tubes: get('Atmosphere • laneTubes'),
      lane: get('Atmosphere • mapleLane'),
      pit: get('Ball in pit'),
      pins: get('Maple pins'),
      screens: get('Atmosphere • laneScore'),
      deck: get('Atmosphere • pinDeck'),
      bar: get('Atmosphere • sweepBar'),
      forearms: scene.getObjectsByProperty('name', 'Forearm'),
      hands: scene.getObjectsByProperty('name', 'Fingers'),
    }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}

test('The stitched ball stays centered between the pins through the approach and release', () => {
  const { step, torso } = alley()
  const { color } = torso.geometry.attributes
  const thread = new Color(0xc3dbb9)
  const stitches = []
  for (let i = 0; i < color.count; i++) {
    // The cloth pass shades each vertex. Compare pigment ratios.
    const shade = color.getY(i) / thread.g
    if (shade > 0 && Math.abs(color.getX(i) - shade * thread.r) < 1e-5 &&
        Math.abs(color.getZ(i) - shade * thread.b) < 1e-5) stitches.push(i)
  }
  assert.equal(stitches.length, 26 * 4)
  const point = new Vector3()
  for (const i of stitches) {
    torso.getVertexPosition(i, point)
    const radius = Math.hypot(point.x, point.y - 12)
    assert.ok(radius > 3.2 && radius < 4.12)
  }
  // The shoulder stretches the ring as he bowls. Check coverage and depth.
  for (const t of [0, 2, 4, 6, 8, 10, 12]) {
    step(t, t === 12 ? { lanes: 'won' } : {}, t === 12)
    const sectors = new Set()
    for (const i of stitches) {
      torso.getVertexPosition(i, point)
      const { x, y, z } = point
      assert.ok(z < -10.3)
      sectors.add(Math.floor(13 * (Math.atan2(y - 12, x) + Math.PI) / Math.PI) % 26)
    }
    assert.equal(sectors.size, 26)
  }
})

test('Lennart’s side part clears his eyes and the folded collar leaves room for the scoring pencil', () => {
  const { torso, pencil, step } = alley()
  const head = torso.getObjectByName('Lennart Fors')
  const hair = head.geometry.attributes.position
  let fringe = Infinity
  const crown = [-Infinity, -Infinity, -Infinity]
  for (let i = head.userData.faceCount; i < hair.count; i++) {
    // The waves fill the back of the crown behind the high forelock.
    // Sample left, middle and right so a raised rim cannot hide a hollow centre.
    const x = hair.getX(i)
    if (Math.abs(x) < 4.5 && hair.getZ(i) < -1 && hair.getZ(i) > -3.5) {
      const band = Math.floor((x + 4.5) / 3)
      crown[band] = Math.max(crown[band], hair.getY(i))
    }
    if (Math.abs(hair.getX(i)) < 4.9 && hair.getZ(i) > 5.69) fringe = Math.min(fringe, hair.getY(i))
  }
  assert.ok(crown.every(y => y > 16 && y < 18), crown.join(', '))
  assert.ok(fringe > 7.7 && fringe < 11)

  // Track the cream point over his pocket as the shoulder lifts, including
  // the draw and return of the pencil. Its eraser extends above the welt.
  const { color, position } = torso.geometry.attributes
  const lapel = []
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) < 24 || position.getZ(i) < 5 || position.getX(i) < 3) continue
    if (color.getX(i) > 0.5 && color.getZ(i) > 0.39) lapel.push(i)
  }
  assert.ok(lapel.length > 0)
  const cap = new Vector3()
  const cloth = new Vector3()
  for (let frame = 0; frame <= 720; frame += 3) {
    step(frame / 60)
    torso.worldToLocal(pencil.localToWorld(cap.set(0, 11.7, 0)))
    for (const i of lapel) {
      torso.getVertexPosition(i, cloth)
      assert.ok(cloth.distanceTo(cap) > 0.72, 'collar meets the eraser at frame ' + frame)
    }
  }
})

test('Lennart keeps one shoe down and the raised heel pivots on a planted toe', () => {
  const { step, shoes } = alley()
  const v = new Vector3()
  const toe = new Vector3()
  const anchor = new Vector3()
  for (let frame = 0; frame < 720; frame += 3) {
    step(frame / 60)
    let lowest = Infinity
    toe.y = Infinity
    for (const shoe of shoes) {
      const points = shoe.geometry.attributes.position
      for (let i = 0; i < points.count; i++) {
        v.fromBufferAttribute(points, i).applyQuaternion(shoe.quaternion).add(shoe.position)
        lowest = Math.min(lowest, v.y)
        if (shoe === shoes[0] && v.y < toe.y) toe.copy(v)
      }
    }
    assert.ok(Math.abs(lowest) < 0.001, 'sole height at frame ' + frame + ' is ' + lowest)
    if (frame > 45) continue
    if (frame === 0) anchor.copy(toe)
    assert.ok(Math.abs(toe.y) < 0.001 && toe.distanceTo(anchor) < 0.001)
    assert.ok(shoes[0].rotation.x > 0.45)
  }
})

test('The drilled resin has a smooth shell through the roll and into the pit', () => {
  const { ball, pit } = alley()
  assert.equal(pit.geometry, ball.geometry)
  assert.equal(pit.material, ball.material)
  const position = ball.geometry.attributes.position
  const point = new Vector3()
  for (let i = 0; i < position.count; i++) {
    const radius = point.fromBufferAttribute(position, i).length()
    assert.ok(Math.abs(radius - 7.59) < 0.001)
  }
  assert.deepEqual(ball.material.uniforms.bores.value, [-4.72, 0.85, 0.25, 2.6])
})

test('Both buckles on the throwing wrist clear the ball through pickup, swing and release', () => {
  const { step, ball, forearms } = alley()
  const arm = forearms[0]
  const { position, color } = arm.geometry.attributes
  const brass = new Color(0xffc361)
  const bands = new Set()
  const guard = []
  for (let i = 0; i < position.count; i++) {
    const v = new Vector3().fromBufferAttribute(position, i)
    if (v.y < -17 || v.y > -7 || Math.hypot(v.x, v.z) < 2.8) continue
    guard.push(v)
    const shade = color.getX(i) / brass.r
    if (shade > 0 && Math.abs(color.getY(i) - brass.g * shade) < 1e-5 &&
        Math.abs(color.getZ(i) - brass.b * shade) < 1e-5) bands.add(v.y < -11.7 ? 'near' : 'far')
  }
  assert.equal(bands.size, 2)
  const local = new Matrix4()
  const p = new Vector3()
  for (let frame = 296; frame <= 731; frame++) {
    step(frame / 60)
    if (!ball.visible) continue
    local.copy(ball.matrixWorld).invert().multiply(arm.matrixWorld)
    let nearest = Infinity
    for (const v of guard) nearest = Math.min(nearest, p.copy(v).applyMatrix4(local).length())
    assert.ok(nearest > 7.59, 'wrist meets the ball at frame ' + frame)
  }
})

test('Two fingers stay in the holes, the other hand supports the ball and the roll continues through release', () => {
  const { ball, hands, step } = alley()
  const p = new Vector3()
  const last = ball.quaternion.clone()
  const previous = ball.position.clone()
  for (let i = 370; i <= 726; i++) {
    const t = i / 60
    step(t)
    if (i > 370) assert.ok(last.angleTo(ball.quaternion) < 0.3, 'spin at ' + t)
    if (i >= 720) assert.ok(previous.distanceTo(ball.position) < 2.2, 'travel at ' + t)
    previous.copy(ball.position)
    last.copy(ball.quaternion)
    if (t < 6.22 || t >= 12) continue
    for (const [i, hand] of hands.entries()) {
      if (i === 1 && t > 9.74) continue
      const attr = hand.geometry.attributes.position
      for (const [digit, first] of hand.userData.tips.entries()) {
        const tip = new Vector3()
        for (let k = first; k < first + 9; k++) tip.add(p.fromBufferAttribute(attr, k))
        ball.worldToLocal(hand.localToWorld(tip.divideScalar(9)))
        if (i === 0 && (digit === 1 || digit === 2)) {
          assert.ok(Math.abs(tip.y + 4.72) < 0.02)
          assert.ok(Math.abs(tip.z - (digit === 1 ? -0.85 : 0.85)) < 0.02)
          assert.ok(tip.x < 0 && tip.length() < 7)
        } else assert.ok(tip.length() > 7.64 && tip.length() < 8.1)
      }
    }
  }
})

test('The maple reflects the rolling ball through its hook and clears when the ball enters the pit', () => {
  const { step, lane, ball, bar } = alley()
  const { delivery, age } = lane.material.uniforms
  assert.equal(age, bar.material.uniforms.age)
  assert.equal(lane.material.stencilRef, 0)
  assert.equal(lane.material.stencilFuncMask, 1)
  const center = new Vector3()
  for (let frame = 0; frame < 180; frame += 3) {
    step(frame / 60)
    ball.getWorldPosition(center)
    center.y *= -1
    const reflected = ground(center)
    assert.ok(Math.abs(delivery.value.x - reflected.x) < 1e-5)
    assert.ok(Math.abs(delivery.value.y - reflected.y) < 1e-5)
    assert.ok(delivery.value.z > 0.9)
  }
  for (const t of [3, 3.08, 4.7, 5.55, 8.16, 11.96]) {
    step(t)
    assert.equal(delivery.value.z, 0)
  }
  step(12.5)
  assert.ok(delivery.value.z > 0.9)
  step(19, {}, true)
  assert.equal(delivery.value.z, 0)
})

test('The lane and lounge score tubes share one mesh and follow the live rack through the sweep and reset', () => {
  const { step, deck, screens, ball } = alley()
  assert.equal(screens.geometry.attributes.position.count, 16)
  assert.equal(screens.geometry.index.count, 24)
  const corners = Array.from({ length: 4 }, (_, i) =>
    ground(new Vector3().fromBufferAttribute(screens.geometry.attributes.position, i + 12)),
  )
  // Keep the repeat display inside the opposite rake of the little glass
  // above the vending machine, clear of the bottles and metal lip.
  for (const { x, y } of corners) {
    const h = y - 0.51 * (x - 921)
    assert.ok(x >= 920.5 && x <= 941 && h >= 513.5 && h <= 529.6)
  }
  assert.ok(corners[1].x - corners[0].x > 19)
  assert.ok(corners[3].y - corners[0].y > 15)
  assert.equal(screens.material.stencilRef, 0)
  assert.equal(screens.material.stencilFuncMask, 1)
  const clock = screens.material.uniforms.param
  assert.equal(clock, deck.material.uniforms.age)
  for (const t of [2.8, 3.15, 3.8, 4.54, 5.2, 12.1]) {
    step(t)
    assert.equal(clock.value, ball.userData.deliveryTime - 3)
    assert.ok(screens.visible)
  }
  step(15.7, {}, true)
  const rest = clock.value
  assert.ok(rest > 1.61)
  step(27.1, {}, true)
  assert.equal(clock.value, rest)
})

test('The ball enters the pit at impact and the pins fall in sequence before the sweep clears the deck', () => {
  const { ball, pit, pins, deck, bar, step } = alley()
  const up = (i) => {
    const m = new Matrix4()
    pins.getMatrixAt(i, m)
    return m.elements[5]
  }
  step(2.91)
  assert.equal(pins.count, 10)
  assert.ok(pins.visible && deck.visible && !bar.visible && up(0) === 1)
  const start = pins.instanceMatrix.array.slice()
  step(2.999)
  const position = ball.position.clone(),
    rotation = ball.quaternion.clone()
  step(3)
  assert.ok(pit.visible && !ball.visible)
  assert.ok(pit.position.distanceTo(position) < 0.15)
  assert.ok(pit.quaternion.angleTo(rotation) < 0.02)
  step(3.12)
  assert.ok(up(0) < 0.5 && up(3) === 1)
  step(3.5)
  assert.ok(!pit.visible && bar.visible && pins.visible)
  for (let i = 0; i < 10; i++) assert.ok(Math.abs(up(i)) < 0.13)
  step(4.02)
  assert.ok(!pins.visible && bar.visible)
  step(4.56)
  assert.ok(pins.instanceMatrix.array.every((value, index) => value === start[index]))
  step(4.91)
  assert.ok(!pins.visible && !deck.visible && !bar.visible)
})

test('Lennart finishes a live delivery before taking his seat and the deck holds still on a reduced-motion visit', () => {
  const { step, deck, pins, bar, pit } = alley()
  try {
    step(2.7)
    step(3.39, { lanes: 'struck' })
    assert.ok(bar.visible && pins.visible)
    step(4.92, { lanes: 'struck' })
    assert.ok(hushed.has('bowling'))
    for (const t of [15.1, 15.4, 16.3]) {
      for (const [facts, quiet] of [
        [{ lanes: 'struck' }, false],
        [{}, true],
        [{ lanes: 'won' }, true],
      ]) {
        step(t, facts, quiet)
        assert.ok(!pins.visible && !pit.visible && !deck.visible && !bar.visible)
      }
    }
  } finally {
    hushed.delete('bowling')
  }
})

test('Lennart braces the card through two pencil strokes and has free hands for the return', () => {
  const { card, pencil, hands, step } = alley()
  const previous = hands.map((hand) => hand.position.clone())
  const world = new Vector3()
  const tip = (hand, digit, object) => {
    const first = hand.userData.tips[digit]
    const pad = new Vector3()
    for (let i = first; i < first + 9; i++) pad.add(world.fromBufferAttribute(hand.geometry.attributes.position, i))
    return object.worldToLocal(hand.localToWorld(pad.divideScalar(9)))
  }
  let strokes = 0, touching = false
  for (let frame = 120; frame <= 300; frame++) {
    const t = frame / 60
    step(t)
    for (const [i, hand] of hands.entries()) {
      if (frame > 120) assert.ok(hand.position.distanceTo(previous[i]) < 2.4, 'hand jump at ' + t)
      previous[i].copy(hand.position)
    }
    if (t < 3.17 || t > 4.07) continue
    assert.ok(card.visible)
    const point = card.worldToLocal(pencil.getWorldPosition(world))
    assert.ok(Math.abs(point.x) < 7 && Math.abs(point.z) < 4 && point.y >= 0.38)
    const down = point.y < 0.42
    if (!touching && down) strokes++
    touching = down
    const index = tip(hands[0], 3, pencil)
    assert.ok(Math.hypot(index.x, index.z) < 1.5 && index.y > 2 && index.y < 4, 'pencil grip at ' + t)
    const support = tip(hands[1], 2, card)
    assert.ok(support.y < -0.8 && support.y > -2 && Math.abs(support.x) < 7, 'card support at ' + t)
  }
  assert.equal(strokes, 2)
  for (const t of [5.48, 6.22, 11.999, 15.5, 27.5]) {
    step(t)
    assert.ok(!card.visible)
  }
  step(39.5)
  assert.ok(card.visible)
  step(39.5, {}, true)
  assert.ok(!card.visible)
})

test('The back tube holds its light in reduced motion and stays on when play stops', () => {
  const { step, tubes, pins } = alley()
  const { material } = tubes
  assert.equal(material.blending, AdditiveBlending)
  assert.equal(material.depthWrite, false)
  assert.ok(material.stencilWrite)
  const clock = material.uniforms.time
  step(3)
  assert.equal(clock.value, 3)
  step(5, {}, true)
  assert.equal(clock.value, 3)
  step(9, { lanes: 'won' })
  assert.equal(clock.value, 9)
  assert.ok(!pins.visible)
  assert.ok(tubes.visible)
})
