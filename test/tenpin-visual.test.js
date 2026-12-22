import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Scene, Texture, Vector3 } from 'three'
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
      ball: get('Sea glass • drilled resin'),
      pit: get('Ball in pit'),
      pins: get('Maple pins'),
      deck: get('Atmosphere • pinDeck'),
      bar: get('Atmosphere • sweepBar'),
      hands: scene.getObjectsByProperty('name', 'Fingers'),
    }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}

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
