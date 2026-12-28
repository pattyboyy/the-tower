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

test('The four stair fans follow the curved bay without covering the pilasters or the porter', () => {
  const { scene, find, update } = lobby()
  const pane = find('stairFans')
  assert.equal(scene.children.filter((m) => m.name === pane.name).length, 1)
  const { material, geometry } = pane
  assert.equal(material.stencilFunc, EqualStencilFunc)
  assert.equal(material.stencilFuncMask & 1, 1)
  assert.equal(material.stencilRef & 1, 0)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(geometry.index.count, 24)
  const { position, uv } = geometry.attributes
  const bays = [[156, 181], [202, 230], [257, 286], [314, 342]]
  for (const [bay, [left, right]] of bays.entries()) {
    const corners = new Set(geometry.index.array.slice(bay * 6, bay * 6 + 6))
    assert.equal(corners.size, 4)
    for (const i of corners) {
      const { x, y } = ground(new Vector3().fromBufferAttribute(position, i))
      assert.ok(x > left && x < right)
      assert.ok(uv.getX(i) ? x > right - 2 : x < left + 2)
      assert.ok(uv.getY(i) ? y > 220 && y < 250 : y > 120 && y < 150)
    }
  }
  const { time } = material.uniforms
  assert.equal(time, find('leadGlass').material.uniforms.time)
  const player = { illuminate() {} }
  update(3, { x: 317, y: 302, h: 186 }, player, 1, false)
  update(8, { x: 229, y: 444, h: 78 }, player, 1, true)
  assert.equal(time.value, 3)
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

test('The side door shares the lobby clock and covers the sill without painting over actors', () => {
  const { find } = lobby()
  const patch = find('blackout')
  const { time, speed } = patch.material.uniforms
  assert.equal(time, find('inlaidStone').material.uniforms.time)
  assert.ok(speed.value > 0)
  assert.equal(patch.material.stencilFunc, EqualStencilFunc)
  assert.equal(patch.material.stencilFuncMask & 1, 1)
  assert.equal(patch.material.stencilRef & 1, 0)
  const { position } = patch.geometry.attributes
  const corners = Array.from({ length: position.count }, (_, i) =>
    ground(new Vector3().fromBufferAttribute(position, i)))
  // The bottom right of the reflection lies beyond the painted threshold.
  for (const [x, y] of [[714, 505], [743, 596], [741, 612]]) {
    assert.ok(corners.some((p) => p.x < x && p.y < y))
    assert.ok(corners.some((p) => p.x > x && p.y > y))
  }
})
