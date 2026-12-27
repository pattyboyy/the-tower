import test from 'node:test'
import assert from 'node:assert/strict'
import { galleryIron } from '../src/gallery-runner.js'
import { Mesh, Scene, Texture, EqualStencilFunc } from 'three'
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

test('Sun on the window ironwork reaches the porter and the red runner together', () => {
  const scene = new Scene()
  const coat = new Mesh()
  coat.material.userData.actorFinish = 'porter'
  scene.add(coat)
  const draw = atmosphere(scene, new Texture(), 'gallery', locations.gallery)
  const shade = scene.getObjectByName('Atmosphere \u2022 galleryShade')
  const rug = scene.getObjectByName('Atmosphere \u2022 galleryRunner')
  assert.ok(shade.renderOrder > rug.renderOrder)
  assert.equal(shade.material.stencilFunc, EqualStencilFunc)
  assert.equal(shade.material.stencilWriteMask, 0)
  const shader = { vertexShader: '', fragmentShader: 'void main() {}', uniforms: {} }
  coat.material.onBeforeCompile(shader)
  const { time } = shade.material.uniforms
  assert.equal(shader.uniforms.gateTime, time)
  assert.match(shader.fragmentShader, /#define GALLERY_LIGHTS/)
  for (const source of [shade.material.fragmentShader, shader.fragmentShader])
    assert.ok(source.includes(galleryIron))
  const visitor = { illuminate() {} }
  const crossing = { x: 477, y: 294, h: 0 }
  draw(1.25, crossing, visitor, 1, false)
  draw(3.4, crossing, visitor, 1, true)
  assert.equal(time.value, 1.25)
  draw(4.5, crossing, visitor, 1, false)
  assert.equal(time.value, 4.5)
})

test('The two west sconces light the coat from the painted cups and hold with reduced motion', () => {
  const scene = new Scene()
  const coat = new Mesh()
  coat.material.userData.actorFinish = 'porter'
  scene.add(coat)
  const plate = new Texture()
  const draw = atmosphere(scene, plate, 'gallery', locations.gallery)
  const shader = { vertexShader: '', fragmentShader: 'void main() {}', uniforms: {} }
  coat.material.onBeforeCompile(shader)
  const cups = scene.getObjectsByProperty('name', 'Atmosphere \u2022 galleryGlass')
  assert.equal(cups.length, 2)
  const sample = (t, reduced) => {
    draw(t, { x: 186, y: 208, h: 0 }, { illuminate() {} }, 1, reduced)
    const data = shader.uniforms.sources.value
    const active = Array.from({ length: shader.uniforms.sourceCount.value }, (_, k) => data[12 * k])
    assert.ok(active.includes(144))
    assert.ok(!active.includes(523) && !active.includes(533))
    return cups.map((cup, i) => {
      const { position } = cup.geometry.attributes
      const { amount } = cup.material.uniforms
      assert.equal(cup.material.uniforms.plate.value, plate)
      assert.equal(cup.material.stencilFunc, EqualStencilFunc)
      const [x, y] = [[126.3, 155.6], [199.3, 118.2]][i]
      assert.ok(Math.abs((position.getX(0) + position.getX(2)) / 2 + 512 - x) < 0.01)
      assert.ok(Math.abs((position.getZ(0) + position.getZ(2)) * sin / 2 + 700 - y) < 0.01)
      const source = data.findIndex((n, k) => k % 12 === 0 && Math.abs(n - x) < 0.01)
      assert.ok(source >= 0 && source / 12 < shader.uniforms.sourceCount.value)
      assert.ok(Math.abs(data[source + 1] - y) < 0.01)
      assert.ok(amount.value > 0 && Math.abs(data[source + 4] - amount.value) < 1e-6)
      return amount.value
    })
  }
  const light = sample(1, false)
  assert.deepEqual(sample(4, true), light)
  assert.notDeepEqual(sample(5, false), light)
})
