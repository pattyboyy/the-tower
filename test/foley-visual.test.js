import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { playCues } from '../src/cues.js'
import { point } from '../src/navigation.js'

function stage() {
  const scene = new Scene()
  const render = atmosphere(scene, new Texture(), 'foley', locations.foley)
  const group = (effect) => scene.getObjectsByProperty('name', 'Atmosphere • ' + effect)
  const frame = (t, quiet = false) => render(t, point(504, 373), { illuminate() {} }, 1.5, quiet)
  return { frame, bells: group('chime'), steps: group('gravelStep') }
}

test('Both stage bells and all four gravel contacts follow the Foley sound cues', () => {
  const { frame, steps, bells } = stage()
  const events = []
  for (let i = 536; i < 1076; i++) {
    playCues('foley', i / 60, (i + 1) / 60, (x, kind) => events.push({ t: (i + 1) / 60, x, kind }))
  }
  assert.equal(bells.length, 2)
  assert.equal(steps.length, 4)
  assert.deepEqual(events.map(({ kind }) => kind), ['bell', 'bell', 'gravel', 'gravel', 'gravel', 'gravel'])
  for (const [i, { t, kind }] of events.entries()) {
    frame(t + 0.01)
    if (kind === 'bell') {
      const { time, phase } = bells[i].material.uniforms
      assert.ok((time.value + phase.value) % 9 < 0.03)
    } else {
      const patch = steps[i - 2]
      assert.ok(patch.visible)
      assert.ok(patch.material.uniforms.param.value < 0.03)
      frame(t + 1.1)
      assert.ok(!patch.visible)
    }
  }
})

test('Reduced motion hides flying gravel immediately and holds both bells', () => {
  const { frame, steps, bells } = stage()
  frame(3.22)
  assert.ok(steps[0].visible)
  frame(3.23, true)
  frame(18.7, true)
  assert.ok(steps.every(mesh => !mesh.visible))
  for (const bell of bells) assert.equal(bell.material.uniforms.time.value, 3.22)
  frame(22.91)
  assert.deepEqual(steps.map(mesh => mesh.visible), [false, false, true, true])
  frame(24.6)
  assert.ok(steps.every(mesh => !mesh.visible))
})
