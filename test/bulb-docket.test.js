import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture } from 'three'
import { bulbDocket } from '../src/bulb-docket.js'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'

test('The gala docket accompanies thirty-one bayonet bulbs and nine empty straw nests', () => {
  const still = bulbDocket(true)
  const cells = [...still.matchAll(/<g transform="translate\((\d+) (\d+)\)">([\s\S]*?)<\/g>/g)]
  assert.equal(new Set(cells.map(([, x, y]) => [x, y].join())).size, 40)
  assert.equal(cells.filter(([, , , nest]) => !nest.includes('#pearl-lamp')).length, 9)
  assert.equal(still.match(/href="#pearl-lamp"/g).length, 31)
  assert.match(still, /GALA[\s\S]*FITTED BY[\s\S]*23:45/)
  assert.doesNotMatch(still, /unpacked/)
  assert.equal(bulbDocket(false).replace(' unpacked', ''), still)
})

test('Taking the carton clears both the piano corner and the mirror even with motion paused', () => {
  const scene = new Scene()
  const plate = new Texture()
  const draw = atmosphere(scene, plate, 'ballroom', locations.ballroom)
  const [floor, mirror] = scene.children.filter((m) => m.name === 'Atmosphere • bulbBox')
  const light = scene.getObjectByName('Atmosphere • dance')
  for (const patch of [floor, mirror]) {
    assert.equal(patch.material.uniforms.plate.value, plate)
    assert.equal(patch.material.stencilFuncMask, 1)
    assert.equal(patch.material.stencilRef, 0)
    assert.ok(patch.renderOrder < light.renderOrder)
  }
  const frame = (t, reduced, state) => draw(t, { x: 460, y: 320, h: 0 }, { illuminate() {} }, 2, reduced, state)
  const { param, time } = floor.material.uniforms
  frame(3, false)
  assert.equal(param.value, 0)
  assert.equal(mirror.visible, false)
  frame(8, true, { bulbsTaken: true })
  assert.equal(param.value, 1)
  assert.equal(mirror.visible, true)
  assert.equal(time.value, 3)
  frame(10, false, { bulbsTaken: true, greenLamp: true })
  assert.equal(param.value, 1)
  assert.equal(mirror.visible, true)
  assert.equal(time.value, 10)
  frame(11, false, {})
  assert.equal(param.value, 0)
  assert.equal(mirror.visible, false)
})
