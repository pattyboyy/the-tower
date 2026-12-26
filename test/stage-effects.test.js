import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { sin } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import { ident, playCues } from '../src/cues.js'

test('Sand holds one print per touchdown and ignores the deck and paused steps', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'beach', locations.beach)
  const player = { illuminate() {} }
  const p = { x: 445, y: 466, h: 0, yaw: 1.2 }
  const prints = (time, contact, reduced = false) => {
    player.footfall = contact
    draw(time, p, player, 1, reduced)
    return scene.children.filter((m) => m.name.endsWith('footprint') && m.visible)
  }
  const [first] = prints(1, p)
  assert.equal(first.material.uniforms.param.value, p.yaw)
  assert.equal(prints(1.1, p).length, 1)
  assert.equal(prints(1.3, { ...p, x: 650 }).length, 1)
  assert.equal(prints(1.5, { ...p, h: 16 }).length, 1)
  const paused = { ...p, x: 453 }
  assert.equal(prints(1.7, paused, true).length, 1)
  assert.equal(prints(2, paused).length, 1)
  assert.equal(prints(3, { ...p, x: 461 }).length, 2)
  assert.equal(prints(14, undefined).length, 1)
  assert.equal(prints(16, undefined).length, 0)
})

test('Studio and transmitter play the same three notes once across a cycle boundary', () => {
  for (const room of ['studio', 'transmitter']) {
    const pitches = []
    const hear = (_, kind, pitch) => {
      if (kind === 'ident') pitches.push(pitch)
    }
    let last = 11.96
    for (const t of [12, 12, 12.18, 12.33, 12.53, 12.7, 12.84]) {
      playCues(room, last, t, hear)
      last = t
    }
    assert.deepEqual(
      pitches,
      ident.map(([, pitch]) => pitch),
    )
  }
})

test('The organ carries across the rink and the Bureau clocks stop in the kitchen', () => {
  function listen(room, start, end) {
    const events = []
    for (let i = start; i < end; i++) {
      playCues(room, i / 20, (i + 1) / 20, (x, sound, hz) => events.push([i, sound, hz]))
    }
    return events
  }
  const phrase = listen('organ', -1, 359)
  assert.equal(phrase.length, 10)
  assert.deepEqual(listen('rink', -1, 359), phrase)
  assert.deepEqual(listen('pendulum', 0, 40), [
    [19, 'tock', 158],
    [39, 'tock', 126],
  ])
  assert.deepEqual(listen('minute', 0, 1200), [])
})

test('A long pause skips old rings and the next ring comes from the far telephone', () => {
  const heard = []
  const hear = (x, kind) => heard.push([x, kind])
  playCues('radio', 0.9, 8.95, hear)
  playCues('radio', 8.95, 9.01, hear)
  assert.deepEqual(heard, [[468, 'ring']])
})

test('Loose leaves rise beside a boot, cast floor shadows and settle without replaying the step', () => {
  const scene = new T.Scene()
  const draw = atmosphere(scene, new T.Texture(), 'foley', locations.foley)
  const leaves = scene.children.filter((m) => m.name.endsWith('dryLeaf'))
  assert.equal(leaves.length, 1)
  const [batch] = leaves
  assert.equal(batch.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(batch.material.stencilRef, 0)
  const points = batch.geometry.attributes.position
  const p = { x: 663, y: 351, h: 0, yaw: 1.74 }
  const player = { illuminate() {} }
  function step(time, footfall, reduced = false) {
    player.footfall = footfall
    draw(time, p, player, 1, reduced)
    let top = 0
    for (let i = 0; i < points.count; i++) {
      const height = points.getY(i)
      if (i < points.count / 2) assert.equal(height, 0)
      else assert.ok(height > 0)
      top = Math.max(top, height)
    }
    return top
  }
  const original = points.array.slice()
  step(1, { ...p, x: 509 })
  step(2, { ...p, h: 15 })
  assert.deepEqual(points.array, original)
  step(3, p)
  assert.ok(step(3.22, p) > 15)
  assert.ok(step(4, p) < 3)
  assert.notDeepEqual(points.array, original)
  const settled = points.version
  const next = { ...p, x: 646 }
  step(5, p)
  step(6, next, true)
  step(7, next)
  assert.equal(points.version, settled)
  // Step on the midrib of a settled leaf beside the first footprint.
  const i = points.count / 2 + 2
  const again = {
    ...p,
    x: 512 + (points.getX(i) + points.getX(i + 1)) / 2,
    y: 700 + (points.getZ(i) + points.getZ(i + 1)) * sin / 2,
  }
  step(8, again)
  assert.ok(step(8.22, again) > 15)
  assert.ok(step(8.23, again, true) < 3)
  assert.ok(step(8.25, again) < 3)
})
