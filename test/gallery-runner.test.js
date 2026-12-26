import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, EqualStencilFunc } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { sin } from '../src/navigation.js'

test('The Side Gallery weave stays on the painted runner, below the window and actor', () => {
  const scene = new Scene()
  const plate = new Texture()
  const draw = atmosphere(scene, plate, 'gallery', locations.gallery)
  const rug = scene.getObjectByName('Atmosphere • galleryRunner')
  const dust = scene.getObjectByName('Atmosphere • galleryDust')
  assert.ok(rug.renderOrder < dust.renderOrder)
  assert.equal(rug.material.uniforms.plate.value, plate)
  assert.equal(rug.material.stencilFunc, EqualStencilFunc)
  assert.equal(rug.material.stencilFuncMask, 1)
  assert.equal(rug.material.stencilRef, 0)
  const { position, uv } = rug.geometry.attributes
  assert.equal(position.count, 4)
  // Both hems pass between the two rows of marble squares.
  for (const [i, [x, y]] of [[162, 183], [627, 344], [585.6, 366.4], [124.5, 205.3]].entries()) {
    assert.ok(Math.abs(position.getX(i) + 512 - x) < 0.01)
    assert.ok(Math.abs(position.getZ(i) * sin + 700 - y) < 0.01)
    assert.equal(position.getY(i), 0)
    assert.equal(uv.getX(i), i === 1 || i === 2 ? 1 : 0)
    assert.equal(uv.getY(i), i >= 2 ? 1 : 0)
  }
  const clock = dust.material.uniforms.time
  const player = { illuminate() {} }
  draw(2, { x: 418, y: 266, h: 0 }, player, 2, false)
  draw(4, { x: 477, y: 294, h: 0 }, player, 2, true)
  assert.equal(clock.value, 2)
  draw(5, { x: 597, y: 339, h: 0 }, player, 2, false)
  assert.equal(clock.value, 5)
})
