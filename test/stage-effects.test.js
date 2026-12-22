import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { atmosphere } from '../src/atmosphere.js'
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
