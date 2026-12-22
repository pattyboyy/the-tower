import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, EqualStencilFunc } from 'three'
import { locations } from '../src/locations.js'
import { floorReflections } from '../src/reflections.js'
import { landingHeight } from '../src/pool.js'
import { point } from '../src/navigation.js'

test('Pool reflections stay in the basin and reuse only stationary poses', () => {
  let renders = 0
  const renderer = {
    getClearAlpha: () => 1,
    setClearAlpha() {},
    setRenderTarget() {},
    render() { renders++ },
  }
  const scene = new Scene()
  const draw = floorReflections(renderer)(scene, locations.pool, 'pool')
  const mirror = scene.getObjectByName('Porter reflection')
  const { material } = mirror
  assert.equal(material.stencilFunc, EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 3)
  assert.equal(material.stencilRef, 2)
  const at = point(410, 524)
  draw(point(760, 424, landingHeight), 0, false)
  assert.equal(mirror.visible, false)
  draw(at, 1, false)
  assert.equal(mirror.visible, true)
  assert.equal(renders, 1)
  draw(at, 1.06, false)
  assert.equal(renders, 1)
  assert.equal(material.uniforms.time.value, 1.06)
  draw(at, 1.2, false)
  assert.equal(renders, 2)
  draw(point(411, 524), 1.21, true)
  assert.equal(renders, 3)
  assert.equal(material.uniforms.time.value, 1.2)
  draw(point(563, 922), 1.22, true)
  assert.equal(mirror.visible, false)
  draw(point(411, 524), 1.23, true)
  assert.equal(renders, 4)
})
