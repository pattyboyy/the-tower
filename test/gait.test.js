import { railPose } from '../src/rail-pose.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { routeMotion, gaitCycle, walkSpeed, runSpeed } from '../src/gait.js'
import { point } from '../src/navigation.js'

function rig() {
  const legs = [1, -1].map((s) => ({ s, hip: new T.Group(), knee: new T.Group(), foot: new T.Group() }))
  return { legs, advance: gaitCycle(legs) }
}

test('Walk transfers weight through both feet, run has an airborne phase', () => {
  for (const run of [false, true]) {
    const { legs, advance } = rig()
    const support = new Set()
    const contacts = []
    const dt = 1 / 120
    for (let frame = 0; frame < 360; frame++) {
      const pose = advance((run ? runSpeed : walkSpeed) * dt, run, false, 0, dt)
      if (frame < 120) continue
      support.add(legs.filter((leg) => !leg.airborne).length)
      if (pose.landing) contacts.push(pose.landing.s)
    }
    assert.deepEqual(support, new Set(run ? [0, 1] : [1, 2]))
    assert.ok((run ? [6, 7] : [4, 5]).includes(contacts.length))
    for (let i = 1; i < contacts.length; i++) assert.notEqual(contacts[i - 1], contacts[i])
  }
})

test('Acceleration and braking bring both boots to rest at the destination', () => {
  for (const rate of [15, 30, 60, 144]) {
    for (const run of [false, true]) {
      const plan = routeMotion()
      const { legs, advance } = rig()
      const dt = 1 / rate,
        p = point(0, 700),
        end = point(290, 700)
      const speeds = []
      let pose
      for (let frame = 0; frame < rate * 4; frame++) {
        const trip = plan(p, p.x < end.x ? [end] : [], 1, run, dt)
        const d = Math.min(end.x - p.x, trip.distance)
        p.x += d
        if (d > 0) speeds.push(d / dt)
        pose = advance(d, run, false, 0, dt, trip.remaining)
        for (const { hip, knee, foot } of legs) {
          for (const joint of [hip, knee, foot]) assert.ok(Number.isFinite(joint.quaternion.lengthSq()))
        }
      }
      assert.equal(p.x, end.x)
      const cruise = run ? runSpeed : walkSpeed
      assert.ok(speeds[0] < cruise * 0.5)
      assert.ok(Math.abs(Math.max(...speeds) - cruise) < 1e-6)
      assert.ok(speeds.at(-1) < cruise * 0.5)
      assert.equal(pose.amount, 0)
      for (const leg of legs) {
        assert.equal(leg.height, 6)
        assert.ok(Math.abs(leg.reach - leg.s * 3.3) < 1e-6)
      }
    }
  }
})

test('A bend cues the head and slows the approach without cutting the corner', () => {
  const motion = routeMotion()
  const p = point(0, 700)
  const path = [point(100, 700), point(100, 800)]
  let previous = 0
  while (p.x < 100) {
    const { turn, distance } = motion(p, path, 1, true, 1 / 60)
    if (p.x < 65) assert.equal(Math.abs(turn), 0)
    if (p.x > 90 && p.x + distance < 100) {
      assert.ok(turn < 0)
      assert.ok(distance < previous)
    }
    previous = distance
    p.x += distance
  }
})

test('a tight railing limits the near sleeve and boot reach when turning either way', () => {
  const sense = railPose('apartment', 1)
  const p = point(153, 498, 276)
  const facing = { ...sense(p, 0) }
  const reversed = { ...sense(p, Math.PI) }
  assert.ok(facing.right > 0.95 && facing.left < 0.4)
  assert.ok(Math.abs(facing.right - reversed.left) < 1e-6)
  assert.ok(Math.abs(facing.ahead - reversed.behind) < 1e-6)
  assert.ok(facing.ahead < 20)
  assert.equal(sense(point(153, 498, 0), 0).right, 0)
  for (const guard of [facing, reversed])
    for (const run of [false, true]) {
      const { legs, advance } = rig()
      for (let frame = 0; frame < 180; frame++) {
        advance((run ? runSpeed : walkSpeed) / 60, run, false, 0, 1 / 60, Infinity, guard)
        for (const leg of legs) {
          assert.ok(leg.reach + 14 <= guard.ahead)
          assert.ok(7 - leg.reach <= guard.behind)
          assert.ok(Number.isFinite(leg.foot.quaternion.lengthSq()))
        }
      }
    }
})
