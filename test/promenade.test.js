import test from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Mesh, MeshBasicMaterial, Scene, Texture, Vector2 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { point, sin } from '../src/navigation.js'
import { archShadow, palmLight } from '../src/promenade.js'
import { shadowPass } from '../src/receivers.js'

test('The beach opening turns the shadow away from the arch and gives it back to the shop lamps', () => {
  const key = new Vector2(0.43, -0.31)
  const middle = key.clone()
  const strength = archShadow(point(232, 278), middle, 0.44)
  assert.ok(strength > 0.65)
  assert.ok(middle.x < 0 && middle.y > 0)
  // The image of the top of a post follows the same diagonal as the rail.
  assert.ok(Math.abs(middle.x + 1.89 * middle.y * sin) < 0.002)
  let last = key
  for (let x = 130; x <= 351; x++) {
    const direction = key.clone()
    const value = archShadow(point(x, 284 + (x - 232) * 0.45), direction, 0.44)
    assert.ok(value >= 0.44 && value <= strength)
    assert.ok(last.distanceTo(direction) < 0.09)
    last = direction
  }
  assert.deepEqual(last, key)
  const scene = new Scene()
  let ray
  const cast = shadowPass({
    getClearAlpha: () => 1,
    setClearAlpha() {},
    setRenderTarget() {},
    render: () => { ray = scene.overrideMaterial.uniforms.slope.value.clone() },
  })(scene, locations.promenade, 'promenade')
  const light = { direction: key.clone(), density: 0.44 }
  cast(point(232, 278), light)
  assert.deepEqual(ray, middle)
  assert.deepEqual(light.direction, key)
  cast(point(630, 444), light)
  assert.deepEqual(ray, key)
  assert.equal(scene.getObjectByName('Light-space shadow').material.uniforms.strength.value, light.density)
})

test('The mosaic and coat share the palm movement and freeze together on reduced motion', () => {
  const scene = new Scene()
  const material = new MeshBasicMaterial()
  material.userData.actorFinish = 'porter'
  scene.add(new Mesh(new BoxGeometry(), material))
  const tick = atmosphere(scene, new Texture(), 'promenade', locations.promenade)
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: 'void main() {' }
  material.onBeforeCompile(shader)
  const tiles = scene.getObjectByName('Atmosphere • palmTiles').material
  assert.equal(tiles.stencilFuncMask, 5)
  assert.equal(tiles.stencilRef, 4)
  assert.equal(tiles.stencilWriteMask, 0)
  const { time, speed, phase } = tiles.uniforms
  assert.equal(shader.uniforms.palmTime, time)
  assert.equal(speed.value, 1)
  assert.equal(phase.value, 0)
  assert.ok(shader.fragmentShader.includes(palmLight) && tiles.fragmentShader.includes(palmLight))
  const draw = (t, still) => tick(t, point(232, 278), { illuminate() {} }, 1, still)
  draw(1.5, false)
  draw(5.6, true)
  assert.equal(time.value, 1.5)
  draw(7.1, false)
  assert.equal(time.value, 7.1)
})

test('Panorama doors cast down the painted diagonal and give way to the shop and bath lights', () => {
  const key = new Vector2(0.43, -0.31)
  const light = { direction: key.clone(), density: 0.44 }
  const scene = new Scene()
  let ray
  const cast = shadowPass({
    getClearAlpha: () => 1,
    setClearAlpha() {},
    setRenderTarget() {},
    render: () => { ray = scene.overrideMaterial.uniforms.slope.value.clone() },
  })(scene, locations.promenade, 'promenade')
  const { strength } = scene.getObjectByName('Light-space shadow').material.uniforms
  for (const [x, y] of [[633, 415], [649, 425]]) {
    cast(point(x, y), light)
    assert.ok(strength.value > 0.7)
    assert.ok(ray.x < 0 && ray.y > 0)
    assert.ok(Math.abs(0.75 * ray.x + sin * ray.y) < 1e-6)
  }
  let last = key
  for (let x = 577; x <= 691; x += 0.25) {
    const slope = key.clone()
    const density = archShadow(point(x, 431), slope, light.density)
    assert.ok(density >= light.density && density <= 0.8)
    assert.ok(last.distanceTo(slope) < 0.08)
    last = slope
  }
  assert.deepEqual(last, key)
  for (const x of [577, 694]) {
    cast(point(x, 431), light)
    assert.deepEqual(ray, key)
    assert.equal(strength.value, light.density)
  }
  assert.deepEqual(light.direction, key)
})
