import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, Vector3, Mesh, MeshBasicMaterial } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { ground, point, sin } from '../src/navigation.js'

function tank() {
  const scene = new Scene()
  const coat = new Mesh(undefined, new MeshBasicMaterial())
  coat.material.userData.actorFinish = 'porter'
  scene.add(coat)
  const update = atmosphere(scene, new Texture(), 'horizon', locations.horizon)
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' }
  coat.material.onBeforeCompile(shader)
  const source = () => {
    const { sources, sourceCount } = shader.uniforms
    const i = (sourceCount.value - 1) * 12
    assert.equal(sources.value[i + 7], 1)
    return Array.from(sources.value.slice(i, i + 12))
  }
  const get = (key) => scene.getObjectByName('Atmosphere • ' + key)
  const wave = scene.getObjectsByProperty('name', 'Atmosphere • water')
  const tick = (t, islandLamp, quiet = false) =>
    update(t, point(330, 280), { illuminate() {} }, 1, quiet, { islandLamp })
  return { tick, source, glass: get('islandGlass'), beam: get('islandCone'), wave }
}

test('The island light starts cold, warms only on the switch and returns already lit', () => {
  const { tick, glass, beam, wave, source } = tank()
  const bulb = glass.material.uniforms.param
  const water = wave[0].material.uniforms.islandLight.value
  for (const time of [0, 3, 12, 27]) {
    tick(time, false)
    assert.equal(bulb.value, 0)
    assert.equal(water.z, 0)
    assert.deepEqual(source().slice(4, 7), [0, 0, 0])
    assert.equal(beam.visible, false)
  }
  tick(27, true)
  assert.equal(bulb.value, 0)
  tick(27.305, true)
  assert.ok(Math.abs(bulb.value - 0.5) < 1e-6)
  assert.equal(water.z, bulb.value)
  assert.ok(Math.abs(source()[4] - 0.24) < 1e-6)
  tick(27.62, true)
  assert.equal(bulb.value, 1)
  assert.equal(beam.visible, true)
  const again = tank()
  again.tick(91, true)
  assert.equal(again.glass.material.uniforms.param.value, 1)
  tick(30, false)
  assert.equal(beam.visible, false)
  assert.equal(source()[4], 0)
})

test('The lens, tank water, cone and coat share a twelve-second turn with the same projection', () => {
  const { tick, source, beam, wave } = tank()
  const light = wave[0].material.uniforms.islandLight
  assert.equal(wave.filter((mesh) => mesh.material.uniforms.islandLight === light).length, 3)
  assert.ok(wave.slice(3).every((mesh) => !mesh.material.uniforms.islandLight))
  assert.equal(beam.material.stencilFuncMask, 1)
  const pos = beam.geometry.attributes.position
  const v = new Vector3()
  for (let i = 0; i <= 1440; i++) {
    const seconds = i / 60
    tick(seconds, true)
    const theta = seconds * Math.PI / 6
    const [x,y,u,w] = source()
    assert.ok(Math.abs(light.value.x - Math.cos(theta)) < 1e-6)
    assert.ok(Math.abs(light.value.y - Math.sin(theta)) < 1e-6)
    assert.ok(Math.abs(u - 329 * light.value.x) < 0.001)
    assert.ok(Math.abs(w - 329 * sin * light.value.y) < 0.001)
    const a = ground(v.fromBufferAttribute(pos, 1))
    const b = ground(v.fromBufferAttribute(pos, 2))
    assert.ok(Math.abs((a.x + b.x) / 2 - x - u) < 0.001)
    assert.ok(Math.abs((a.y + b.y) / 2 - y - w) < 0.001)
  }
})

test('Reduced motion holds the sweep and can switch the lantern on without a delayed flash', () => {
  const { tick, glass, beam, wave, source } = tank()
  const state = () => [glass.material.uniforms.phase.value, ...beam.geometry.attributes.position.array,
    ...wave[0].material.uniforms.islandLight.value.toArray(), ...source()]
  tick(0, false, true)
  tick(0.1, true, true)
  assert.equal(glass.material.uniforms.param.value, 1)
  const held = state()
  for (const t of [0.2, 17, 24.9, 85]) {
    tick(t, true, true)
    assert.deepEqual(state(), held)
  }
  tick(0.3, true)
  assert.equal(glass.material.uniforms.param.value, 1)
  assert.notDeepEqual(state(), held)
})
