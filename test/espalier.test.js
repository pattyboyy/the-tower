import test from 'node:test'
import assert from 'node:assert/strict'
import { EqualStencilFunc, Mesh, Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { score } from '../src/cues.js'
import { locations } from '../src/locations.js'
import { cos, ground, point, sin, world } from '../src/navigation.js'

function exchange() {
  const scene = new Scene()
  const actors = ['porter', 'resident'].map((kind) => {
    const mesh = new Mesh()
    mesh.material.userData.actorFinish = kind
    mesh.position.set(...world(point(313, 328)))
    scene.add(mesh)
    return mesh
  })
  const draw = atmosphere(scene, new Texture(), 'harvest', locations.harvest)
  const glass = scene.getObjectByName('Atmosphere • pearGlass')
  const floor = scene.getObjectByName('Atmosphere • pearSun')
  const shaders = actors.map((mesh) => {
    const shader = { vertexShader: '', fragmentShader: 'void main() {}', uniforms: {} }
    mesh.material.onBeforeCompile(shader)
    return shader
  })
  const sample = (t, reduced = false) => draw(t, point(313, 328), { illuminate() {} }, 2, reduced)
  return { glass, floor, shaders, sample, scene }
}

test('The two pear panes project along one ray to the tiles, clipped to the floor and behind people', () => {
  const { glass, floor } = exchange()
  for (const mesh of [glass, floor]) {
    assert.equal(mesh.material.stencilFunc, EqualStencilFunc)
    assert.equal(mesh.material.stencilWriteMask, 0)
    assert.equal(mesh.material.stencilFuncMask, mesh === glass ? 1 : 5)
    assert.equal(mesh.material.stencilRef, mesh === glass ? 0 : 4)
  }
  const corner = (mesh, i) => ground(new Vector3().fromBufferAttribute(mesh.geometry.attributes.position, i))
  // At the foot of the door the jambs sit on a line at y=294 when x=300.
  for (let i = 0; i < 4; i++) {
    const pane = corner(glass, i),
      tile = corner(floor, i)
    const y = 294 - sin * (pane.x - 300)
    const height = (y - pane.y) / cos
    assert.ok(height > 30 && height < 134)
    assert.ok(Math.abs(tile.x - pane.x - 0.41 * height) < 0.001)
    assert.ok(Math.abs(tile.y - y - 0.72 * sin * height) < 0.001)
  }
})

test('The blossom, brickwork and moving figures use one clock and pause together', () => {
  const { glass, floor, shaders, sample } = exchange()
  const clock = glass.material.uniforms.time
  assert.equal(floor.material.uniforms.time, clock)
  for (const shader of shaders) {
    assert.equal(shader.uniforms.pearTime, clock)
    assert.match(shader.fragmentShader, /#define PEAR_LIGHTS/)
  }
  sample(1.37)
  assert.equal(clock.value, 1.37)
  sample(2.43)
  sample(6, true)
  sample(13, true)
  assert.equal(clock.value, 2.43)
  sample(15.2)
  assert.equal(clock.value, 15.2)
})

test('The Harvest Exchange indicator strikes with the lift bell and holds when motion is reduced', () => {
  const { scene, sample, glass } = exchange()
  const indicator = scene.getObjectByName('Atmosphere • liftBell')
  const { material } = indicator
  const { time, speed, phase, param } = material.uniforms
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(time, glass.material.uniforms.time)
  const [period, strike] = score.harvest.find((cue) => cue[3] === 'bell')
  const elapsed = () => (time.value * speed.value + phase.value) % param.value
  for (const at of [strike, strike + period, strike + 2 * period]) {
    sample(at)
    assert.equal(elapsed(), 0)
    sample(at + 0.25)
    sample(at + 5, true)
    assert.equal(elapsed(), 0.25)
  }
})
