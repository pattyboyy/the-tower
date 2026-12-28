import test from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Mesh, MeshBasicMaterial, Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { poolDirection } from '../src/pool-light.js'
import { landingHeight } from '../src/pool.js'
import { locations } from '../src/locations.js'
import { point } from '../src/navigation.js'

test('Reflected light follows the water on both sides of the pool and stays below the landing', () => {
  const ray = new Vector3()
  poolDirection(point(478, 562), ray)
  assert.ok(ray.x < 0 && ray.z > 0 && ray.length() > 0.72)
  poolDirection(point(470, 830), ray)
  assert.ok(ray.z < 0 && ray.length() > 0.5)
  poolDirection(point(820, 807), ray)
  assert.ok(ray.z < 0 && ray.length() < 0.5)
  for (const p of [point(478, 562, landingHeight), point(846, 558, 20), point(563, 960)]) {
    poolDirection(p, ray)
    assert.equal(ray.length(), 0)
  }
  const last = new Vector3()
  for (let i = 0; i <= 100; i++) {
    poolDirection(point(478 + 0.42 * i, 562 + 0.18 * i), ray)
    assert.ok(ray.length() <= 1.00001)
    if (i) assert.ok(last.distanceTo(ray) < 0.04)
    last.copy(ray)
  }
})

test('The loungers, deck, pillar, moving coat and basin share a clock and leave both stencil bits intact', () => {
  const scene = new Scene()
  const material = new MeshBasicMaterial()
  material.userData.actorFinish = 'porter'
  scene.add(new Mesh(new BoxGeometry(), material))
  const draw = atmosphere(scene, new Texture(), 'pool', locations.pool)
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: 'void main() {' }
  material.onBeforeCompile(shader)
  const water = scene.getObjectByName('Atmosphere • water')
  const strips = scene.getObjectsByProperty('name', 'Atmosphere • poolReturn')
  const { time, speed, phase } = water.material.uniforms
  assert.equal(strips.length, 3)
  assert.equal(shader.uniforms.poolTime, time)
  assert.match(shader.fragmentShader, /#define POOL_LIGHTS/)
  const beds = scene.getObjectsByProperty('name', 'Atmosphere • poolLoungers')
  assert.equal(beds.length, 1)
  assert.equal(beds[0].geometry.attributes.position.count, 8)
  assert.equal(beds[0].geometry.index.count, 12)
  for (const strip of [...strips, ...beds]) {
    const { material: mat, geometry: geo } = strip
    assert.ok(strip.renderOrder > water.renderOrder)
    assert.equal(mat.stencilFuncMask, 3)
    assert.equal(mat.stencilWriteMask, 0)
    assert.equal(mat.stencilRef, 0)
    assert.equal(mat.uniforms.time, time)
    assert.equal(mat.uniforms.speed.value, speed.value)
    assert.equal(mat.uniforms.phase.value, phase.value)
    if (strips.includes(strip)) assert.equal(geo.index.count, (geo.attributes.position.count - 2) * 3)
  }
  const tick = (t, p, still) => draw(t, p, { illuminate() {} }, 1, still)
  tick(4.37, point(478, 562), false)
  const ray = shader.uniforms.waterRay.value
  assert.ok(ray.length() > 0.7)
  tick(6.21, point(478, 562, landingHeight), true)
  assert.equal(time.value, 4.37)
  assert.equal(ray.length(), 0)
  tick(7.5, point(470, 830), true)
  assert.equal(time.value, 4.37)
  assert.ok(ray.z < 0)
  tick(8.04, point(470, 830), false)
  assert.equal(time.value, 8.04)
})

test('The reading lamp casts the same warm light on the wet deck and the passing coat', () => {
  const scene = new Scene()
  const coat = new MeshBasicMaterial()
  coat.userData.actorFinish = 'porter'
  scene.add(new Mesh(new BoxGeometry(), coat))
  const draw = atmosphere(scene, new Texture(), 'pool', locations.pool)
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: 'void main() {' }
  coat.onBeforeCompile(shader)
  const { material } = scene.getObjectByName('Atmosphere \u2022 poolReading')
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  const tick = (t, still) => {
    draw(t, point(352, 545), { illuminate() {} }, 1, still)
    const { sources, sourceCount } = shader.uniforms
    const i = sources.value.findIndex((x, j) => j % 12 === 0 && x === 339 && sources.value[j + 1] === 479)
    assert.ok(i >= 0 && i < sourceCount.value * 12)
    const [red, green, blue] = sources.value.slice(i + 4, i + 7)
    assert.ok(red > green && green > blue && blue > 0)
    assert.ok(Math.abs(red - material.uniforms.amount.value) < 1e-6)
    return red
  }
  const on = tick(1.2, false)
  assert.equal(tick(5, true), on)
  assert.notEqual(tick(5, false), on)
})

test('Pool condensation stays inside eight separate panes and stops with the water', () => {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'pool', locations.pool)
  const water = scene.getObjectByName('Atmosphere • water')
  const panes = scene.getObjectsByProperty('name', 'Atmosphere • poolGlass')
  assert.equal(panes.length, 1)
  const [{ geometry, material }] = panes
  const { position, uv } = geometry.attributes
  assert.equal(position.count, 32)
  assert.equal(geometry.index.count, 48)
  assert.equal(material.stencilFuncMask, 3)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(material.stencilRef, 0)
  for (let pane = 0; pane < 8; pane++) {
    const first = 4 * pane
    for (let i = 0; i < 6; i++) {
      const j = geometry.index.getX(6 * pane + i)
      assert.equal(Math.floor(j / 4), pane)
      assert.equal(Math.floor(uv.getX(j) / 2), pane)
    }
    // Each pane follows the slope of the painted sill and the lean of the frame.
    assert.ok(position.getZ(first) > position.getZ(first + 1))
    assert.ok(position.getX(first + 3) > position.getX(first))
    assert.ok(position.getZ(first + 3) > position.getZ(first))
  }
  const { time } = material.uniforms
  assert.equal(time, water.material.uniforms.time)
  const tick = (t, still) => draw(t, point(298, 572), { illuminate() {} }, 1, still)
  tick(3.71, false)
  tick(7.4, true)
  assert.equal(time.value, 3.71)
  tick(8, false)
  assert.equal(time.value, 8)
})
