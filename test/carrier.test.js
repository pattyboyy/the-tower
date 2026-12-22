import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { ringTimes, signal } from '../src/cues.js'

function hall() {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'radio', locations.radio)
  const find = name => scene.children.filter(m => m.name.endsWith(' ' + name)).map(m => m.material.uniforms)
  const update = (t, quiet = false) => draw(t, { x: 282, y: 215, h: 0 }, { illuminate() {} }, 1, quiet)
  return { update, lines: find('handset'), windows: find('silhouette'), meters: find('meter') }
}

test('Each Radio Hall receiver answers its own two strikes and settles immediately in reduced motion', () => {
  const { update, lines } = hall()
  assert.equal(lines.length, 2)
  for (const [i, start] of ringTimes.entries()) {
    const active = i < 2 ? 0 : 1
    const receiver = lines[active], other = lines[1-active]
    for (const t of [start, start+18]) {
      update(t+.04)
      assert.ok(Math.abs(receiver.speed.value) > .1)
      update(t+.22)
      assert.ok(receiver.param.value > .99)
      assert.equal(other.param.value, 0)
      assert.ok(Math.abs(other.speed.value) === 0)
      update(t+.23, true)
      assert.ok(Math.abs(receiver.speed.value) === 0)
      assert.equal(receiver.param.value, 0)
      update(t+.49)
      assert.equal(receiver.param.value, 0)
    }
  }
})

test('The engineer crosses both panes on one clock and the rack follows the two level meters', () => {
  const { update, windows, meters } = hall()
  assert.equal(windows.length, 2)
  assert.equal(meters.length, 2)
  for (const t of [0, 3.5, 6.3, 8.2, 20.9, 21.15]) {
    update(t)
    update(t+1, true)
    for (const patch of [...windows, ...meters]) {
      assert.equal(patch.time.value, t)
      assert.equal(patch.param.value, signal(t))
    }
  }
})
