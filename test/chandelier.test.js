import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, Vector3, EqualStencilFunc } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { ground } from '../src/navigation.js'

function lobby() {
  const scene = new Scene()
  const update = atmosphere(scene, new Texture(), 'lobby', locations.lobby)
  const find = (name) => scene.getObjectByName('Atmosphere • ' + name)
  return { find, scene, update }
}

test('The lobby bulbs share one draw above the glass and preserve actor coverage', () => {
  const { find, scene } = lobby()
  const rim = find('opalBulb')
  const glass = find('leadGlass')
  assert.equal(scene.children.filter((mesh) => mesh.name === rim.name).length, 1)
  assert.ok(glass.renderOrder > 1 && rim.renderOrder > glass.renderOrder)
  for (const mesh of [glass, rim, find('inlaidStone')]) {
    assert.equal(mesh.material.stencilFunc, EqualStencilFunc)
    assert.equal(mesh.material.stencilFuncMask & 1, 1)
    assert.equal(mesh.material.stencilRef & 1, 0)
    assert.equal(mesh.material.stencilWriteMask, 0)
    assert.equal(mesh.material.depthWrite, false)
  }
  assert.equal(find('inlaidStone').material.stencilRef, 4)
  const { attributes, index } = rim.geometry
  assert.equal(index.count, 14 * 6)
  const centers = new Set()
  for (let i = 0; i < 14; i++) {
    const corners = new Set(index.array.slice(i * 6, i * 6 + 6))
    assert.equal(corners.size, 4)
    let x = 0, y = 0
    for (const j of corners) {
      assert.equal(Math.floor(j / 4), i)
      const q = ground(new Vector3().fromBufferAttribute(attributes.position, j))
      x += q.x / 4
      y += q.y / 4
    }
    assert.ok(x > 325 && x < 445 && y > 298 && y < 342)
    centers.add(Math.round(x))
  }
  assert.equal(centers.size, 14)
  assert.ok(centers.has(386))
})

test('Reduced motion holds the shared glass and floor clock while the side door still responds', () => {
  const { find, update } = lobby()
  const clock = find('opalBulb').material.uniforms.time
  for (const name of ['inlaidStone','leadGlass']) assert.equal(find(name).material.uniforms.time, clock)
  const shade = find('blackout').material.uniforms.param
  const run = (t, reduced, bare) => update(t, {x:381,y:523,h:0}, {illuminate() {}}, 1, reduced, {bare})
  run(4, false, false)
  assert.equal(shade.value, 0)
  run(7, true, true)
  assert.equal(clock.value, 4)
  assert.equal(shade.value, 1)
  run(9, false, false)
  assert.equal(clock.value, 9)
  assert.equal(shade.value, 0)
})
