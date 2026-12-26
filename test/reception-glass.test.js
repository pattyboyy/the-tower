import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'

function reception() {
  const scene = new Scene()
  const plate = new Texture()
  const draw = atmosphere(scene, plate, 'reception', locations.reception)
  const panes = scene.children.filter((m) => m.name === 'Atmosphere • ballroomGlass')
  const frame = (t, dancing, reduced = false) => {
    draw(t, { x: 597, y: 261, h: 0 }, { illuminate() {} }, 2, reduced, { dancing })
    return panes.map(({ material }) => {
      const { time, speed, phase } = material.uniforms
      return time.value * speed.value + phase.value
    })
  }
  return { plate, panes, frame }
}

test('Glass and runner share the waltz clock and leave the player clear', () => {
  const { panes, plate, frame } = reception()
  assert.deepEqual(
    panes.map(({ material: m }) => [m.uniforms.param.value, m.stencilFuncMask, m.stencilRef]),
    [[0, 1, 0], [1, 5, 4]],
  )
  for (const pane of panes) assert.equal(pane.material.uniforms.plate.value, plate)
  assert.equal(panes[0].material.uniforms.time, panes[1].material.uniforms.time)
  assert.deepEqual(frame(3), [3, 3])
  assert.deepEqual(frame(12, 'kept', true), [3, 3])
  assert.deepEqual(frame(21, 'kept'), [21, 21])
})

test('Both endings hold the pair still through a return to reception', () => {
  for (const ending of ['cadence', 'struck']) {
    const { frame } = reception()
    const hold = frame(11, ending)
    assert.deepEqual(hold, frame(22, ending))
    assert.deepEqual(hold, reception().frame(0, ending, true))
    assert.deepEqual(frame(30, 'kept'), [30, 30])
  }
})
