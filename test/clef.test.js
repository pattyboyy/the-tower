import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, EqualStencilFunc } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { point, upper } from '../src/navigation.js'
import { locations } from '../src/locations.js'

function apartment() {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'apartment', locations.apartment)
  const window = scene.children.find((mesh) => mesh.name.endsWith(' windowClue'))
  const visitor = point(217, 466, upper)
  const step = (time, windowRead, reduced = false) =>
    draw(time, visitor, { illuminate() {} }, 2, reduced, { windowRead })
  return { window, step }
}

test('The window only reveals the note on discovery, never on entry with a saved note', () => {
  const { window, step } = apartment()
  const { trails } = window.material.uniforms
  assert.equal(window.visible, false)
  step(1, undefined)
  step(2, true)
  step(15, true)
  assert.equal(window.visible, false)
  assert.equal(trails.value, null)
  step(16, false)
  assert.equal(window.visible, false)
  step(18, true)
  step(19.3, true)
  assert.equal(window.visible, true)
  assert.equal(window.material.stencilFunc, EqualStencilFunc)
  assert.equal(window.material.stencilFuncMask, 1)
  assert.equal(window.material.stencilRef, 0)
  const { data, width, height } = trails.value.image
  const segments = [0, 0, 0, 0]
  for (let i = 0; i < data.length; i++)
    if (data[i] > 128) {
      const row = Math.floor(i / 4 / width)
      const col = Math.floor(i / 4) % width
      assert.ok(row > 0 && row < height - 1 && col > 0 && col < width - 1)
      segments[i % 4]++
    }
  assert.ok(segments.every((n) => n > 0))
  step(25.6, true)
  step(30, true)
  assert.equal(window.visible, false)
  let released = false
  trails.value.addEventListener('dispose', () => (released = true))
  window.material.dispose()
  assert.ok(released)
})

test('The breath gives way to a still, complete clue in reduced motion and clears on reset', () => {
  const { window, step } = apartment()
  const age = () => window.material.uniforms.param.value
  step(1, false)
  step(2, true)
  step(2.2, true)
  assert.ok(age() > 0 && age() < 0.3)
  step(2.3, true, true)
  const frozen = age()
  assert.ok(frozen > 1.1)
  step(2.5, true, false)
  assert.equal(age(), frozen)
  step(3, false)
  assert.equal(window.visible, false)
  step(4, true, true)
  assert.ok(window.visible)
  assert.equal(age(), frozen)
  step(7, true, true)
  assert.equal(age(), frozen)
  step(12, true, true)
  assert.equal(window.visible, false)
})

test('Passing light and rain hold together behind the window clue and the porter', () => {
  const { window, step } = apartment()
  const panes = window.parent.getObjectsByProperty('name', 'Atmosphere \u2022 loftRain')
  assert.equal(panes.length, 2)
  const drive = panes[0].material.uniforms.param
  const lamps = window.parent.getObjectsByProperty('name', 'Atmosphere \u2022 lamp')
  assert.ok(lamps.some(lamp => lamp.material.uniforms.amount === drive))
  for (const mesh of panes) {
    assert.equal(mesh.material.uniforms.param, drive)
    assert.equal(mesh.material.stencilFunc, EqualStencilFunc)
    assert.equal(mesh.material.stencilRef, 0)
    assert.ok(mesh.renderOrder < window.renderOrder)
  }
  step(1, false)
  const current = drive.value
  step(2, true, true)
  assert.equal(drive.value, current)
  assert.ok(window.visible)
  step(3, true)
  assert.notEqual(drive.value, current)
})
