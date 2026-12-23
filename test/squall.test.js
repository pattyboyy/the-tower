import test from 'node:test'
import assert from 'node:assert/strict'
import { EqualStencilFunc, Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'

function platform() {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'platform', locations.platform)
  const tick = (time, quiet = false, greenLamp = false) =>
    draw(time, { x: 460, y: 265, h: 0 }, { illuminate() {} }, 2, quiet, { greenLamp })
  tick(0)
  const layer = (kind) => scene.getObjectByName('Atmosphere • ' + kind)
  return { tick, layer, sleeve: scene.getObjectByName('Platform windsock') }
}

test('Gusts bend the open tail without moving the hoop or stretching the sleeve', () => {
  const { tick, sleeve } = platform()
  const { widthSegments: rings, heightSegments: facets } = sleeve.geometry.parameters
  const { position } = sleeve.geometry.attributes
  const vertex = (i, j) => new Vector3().fromBufferAttribute(position, i + j * (rings + 1))
  const hoop = () => Array.from({ length: facets }, (_, j) => vertex(1, j))
  const fixed = hoop()
  const heights = []
  for (let frame = 0; frame <= 300; frame++) {
    tick(frame / 60)
    assert.deepEqual(hoop(), fixed)
    let previous, length = 0
    for (let i = 1; i <= rings; i++) {
      assert.ok(vertex(i, 0).distanceTo(vertex(i, facets)) < 1e-5)
      const centre = new Vector3()
      for (let j = 0; j < facets; j++) centre.add(vertex(i, j))
      centre.divideScalar(facets)
      if (previous) length += centre.distanceTo(previous)
      previous = centre
    }
    assert.ok(Math.abs(length - 84) < 1e-4)
    if (frame) assert.ok(Math.abs(previous.y - heights.at(-1)) < 1)
    heights.push(previous.y)
  }
  assert.ok(Math.max(...heights) - Math.min(...heights) > 10)
})

test('The painted windsock returns in reduced motion and the green signal remains independent', () => {
  const { tick, layer, sleeve } = platform()
  const sky = layer('platformSky')
  const glass = layer('ferryGlass')
  const rain = layer('platformRain')
  assert.ok(layer('halation').renderOrder < sky.renderOrder)
  assert.ok(sky.renderOrder < sleeve.renderOrder && sleeve.renderOrder < glass.renderOrder)
  for (const mesh of [sleeve, sky, rain]) {
    assert.ok(mesh.visible && mesh.material.stencilWrite)
    assert.equal(mesh.material.stencilFunc, EqualStencilFunc)
    assert.equal(mesh.material.stencilFuncMask, 1)
    assert.equal(mesh.material.stencilWriteMask, 0)
  }
  tick(3)
  assert.equal(glass.visible, false)
  const { position } = sleeve.geometry.attributes
  const version = position.version
  tick(6, true, true)
  assert.ok(!sky.visible && !sleeve.visible && glass.visible)
  assert.equal(position.version, version)
  assert.equal(rain.material.uniforms.time.value, 3)
  tick(7, false, true)
  assert.ok(sky.visible && sleeve.visible && glass.visible)
  assert.ok(position.version > version)
  assert.equal(rain.material.uniforms.time.value, 7)
})
