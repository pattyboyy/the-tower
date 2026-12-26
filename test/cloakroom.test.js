import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EqualStencilFunc, Mesh, Scene, Texture } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { point } from '../src/navigation.js'
import { cloakroom } from '../src/cloakroom.js'
import { things } from '../src/things.js'
import { outfit, give, has } from '../src/items.js'

function rack() {
  const param = { value: 0 }
  const speed = { value: 1 }
  const mesh = { material: { uniforms: { param, speed } } }
  const update = cloakroom(() => mesh)
  return { update, speed, param }
}

test('Either token lets the same hook record a single release', () => {
  const hook = things.find((obj) => obj.id === 'hook')
  for (const token of ['token', 'house-token']) {
    const save = outfit({})
    const state = { has: (id) => has(save, id) }
    assert.ok(hook.needs(state))
    give(save, token)
    assert.equal(hook.needs(state), null)
    Object.assign(save.knows, hook.learns)
    give(save, hook.give)
    assert.ok(has(save, 'scarf'))
    const { update, param } = rack()
    update(false, false, 0)
    for (let frame = 0; frame < 120; frame++) {
      const last = param.value
      update(save.knows.scarf, false, 5 + frame / 60)
      assert.ok(param.value >= last && param.value <= 1)
      assert.ok(param.value - last < 0.013)
    }
    assert.equal(param.value, 1)
  }
})

test('Returning to the cloakroom never replays the handover, including when motion is restored', () => {
  const { update, speed, param } = rack()
  update(true, false, 0)
  assert.equal(param.value, 1)
  update(false, false, 1)
  assert.equal(param.value, 0)
  update(true, false, 2)
  update(true, false, 2.5)
  assert.ok(param.value > 0 && param.value < 1)
  update(true, true, 2.5)
  assert.equal(param.value, 1)
  assert.equal(speed.value, 0)
  update(true, false, 2.6)
  assert.equal(param.value, 1)
  assert.equal(speed.value, 1)
  update(false, true, 2.6)
  update(true, true, 2.6)
  assert.equal(param.value, 1)
  assert.equal(speed.value, 0)
})

test('Light from hook 26 stays behind the player and only reaches the floor through the floor stencil', () => {
  const scene = new Scene()
  const coat = new Mesh()
  coat.material.userData.actorFinish = 'porter'
  scene.add(coat)
  const draw = atmosphere(scene, new Texture(), 'cloakroom', locations.cloakroom)
  const [wall, rug] = scene.getObjectsByProperty('name', 'Atmosphere \u2022 laceLight')
  const rack = scene.getObjectByName('Atmosphere \u2022 coatCheck')
  for (const patch of [wall, rug]) {
    assert.ok(patch.renderOrder > rack.renderOrder)
    assert.equal(patch.material.stencilFunc, EqualStencilFunc)
    assert.equal(patch.material.stencilWriteMask, 0)
    assert.equal(patch.material.stencilFuncMask, patch === rug ? 5 : 1)
    assert.equal(patch.material.stencilRef, patch === rug ? 4 : 0)
  }

  const shader = { vertexShader: '', fragmentShader: 'void main() {}', uniforms: {} }
  coat.material.onBeforeCompile(shader)
  const { time, visitor } = rug.material.uniforms
  assert.equal(wall.material.uniforms.time, time)
  assert.equal(shader.uniforms.cloakTime, time)
  assert.match(shader.fragmentShader, /#define CLOAK_LIGHTS/)

  // The pattern stops under reduced motion. The player still occludes
  // the light while walking and can take the scarf without a delay.
  const player = { illuminate() {} }
  draw(3.6, point(222, 403), player, 1, false)
  assert.deepEqual(visitor.value.toArray(), [222, 403])
  assert.equal(time.value, 3.6)
  draw(5.1, point(320, 350), player, 2, true, { scarf: true })
  assert.deepEqual(visitor.value.toArray(), [320, 350])
  assert.equal(time.value, 3.6)
  assert.equal(rack.material.uniforms.param.value, 1)
  draw(7.1, point(452, 321), player, 1, false, { scarf: true })
  assert.equal(time.value, 7.1)
  assert.equal(rack.material.uniforms.param.value, 1)
})

test('The garment cover stays behind the porter and leaves the original painting still with reduced motion', () => {
  const scene = new Scene()
  const print = new Texture()
  const draw = atmosphere(scene, print, 'cloakroom', locations.cloakroom)
  const cover = scene.getObjectByName('Atmosphere \u2022 dressCover')
  const hook = scene.getObjectByName('Atmosphere \u2022 coatCheck')
  const { material } = cover
  assert.equal(material.uniforms.plate.value, print)
  assert.equal(material.uniforms.time, hook.material.uniforms.time)
  assert.equal(material.stencilFunc, EqualStencilFunc)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  const player = { illuminate() {} }
  for (const [time, quiet, scarf] of [[1, true, false], [3, false, false], [4, false, true], [5, true, true], [6, false, true]]) {
    draw(time, point(437, 324), player, 1, quiet, { scarf })
    assert.equal(cover.visible, !quiet)
    if (!quiet) assert.equal(material.uniforms.time.value, time)
  }
})
