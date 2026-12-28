import test from 'node:test'
import assert from 'node:assert/strict'
import { EqualStencilFunc, Scene, Texture, Vector3 } from 'three'
import { ground } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import { atmosphere } from '../src/atmosphere.js'

function laundry(room = 'linen') {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), room, locations[room])
  const find = name => scene.children.filter(m => m.name.endsWith(' ' + name))
  const update = (time, reduced = false) => draw(time, { x: 441, y: 372, h: 0 }, { illuminate() {} }, 1, reduced)
  return { find, update }
}

test('The clothesline stays pinned and the hems lift without stretching the hanging cloth', () => {
  const { find, update } = laundry()
  const towels = find('lineDry')
  assert.equal(towels.length, 3)
  const segment = new Vector3(), anchor = new Vector3()
  const rest = towels.map(mesh => mesh.geometry.attributes.position.clone())
  let min = 0, max = 0
  for (let i = 0; i < 160; i++) {
    update(i * .082)
    for (const [index, mesh] of towels.entries()) {
      const { parameters, attributes } = mesh.geometry
      const stride = parameters.widthSegments + 1
      const length = (attr, j) => segment.fromBufferAttribute(attr, j).distanceTo(anchor.fromBufferAttribute(attr, j - stride))
      const pos = attributes.position
      for (let j = 0; j < stride; j++) {
        assert.equal(segment.fromBufferAttribute(pos, j).distanceTo(anchor.fromBufferAttribute(rest[index], j)), 0)
      }
      for (let j = stride; j < pos.count; j++) assert.ok(Math.abs(length(pos, j) - length(rest[index], j)) < .0004)
    }
    const pos = towels.at(-1).geometry.attributes.position
    const edge = pos.getX(pos.count - 1) - rest.at(-1).getX(pos.count - 1)
    for (const name of ['dryingLight', 'linenGlass']) assert.equal(find(name)[0].material.uniforms.param.value, edge)
    min = Math.min(min, edge)
    max = Math.max(max, edge)
  }
  assert.ok(max - min > 7)
  assert.ok(max - min < 25)
})

test('Steam follows the release cue and both laundries hold still with reduced motion', () => {
  const { find, update } = laundry()
  const [valve, press] = find('pressSteam')
  for (const t of [6, 17.2]) {
    update(t - .01)
    assert.equal(valve.visible, false)
    update(t + .2)
    assert.ok(valve.visible && press.visible)
    update(t + .4, true)
    assert.ok(!valve.visible && !press.visible)
    const still = find('lineDry').map(mesh => mesh.geometry.attributes.position.array.slice())
    update(t + 3, true)
    find('lineDry').forEach((mesh, i) => assert.deepEqual(mesh.geometry.attributes.position.array, still[i]))
    update(t + 3.1)
    assert.ok(!valve.visible && press.visible)
  }
  for (const [room, count] of [['linen', 3], ['laundry', 5]]) {
    const job = laundry(room)
    job.update(1)
    const ports = job.find('drum')
    assert.equal(ports.length, count)
    job.update(4, true)
    assert.ok(ports.every(mesh => mesh.material.uniforms.time.value === 1))
    job.update(5)
    assert.ok(ports.every(mesh => mesh.material.uniforms.time.value === 5))
  }
})

test('The hotel sheet runs behind the porter and holds its place when motion stops', () => {
  const { find, update } = laundry()
  const [sheet] = find('pressLinen')
  const [, steam] = find('pressSteam')
  assert.equal(laundry('laundry').find('pressLinen').length, 0)
  assert.ok(sheet.renderOrder < steam.renderOrder)
  assert.equal(sheet.material.stencilFunc, EqualStencilFunc)
  assert.equal(sheet.material.stencilRef, 0)
  assert.equal(sheet.material.stencilFuncMask, 1)
  const { time } = sheet.material.uniforms
  assert.equal(time, find('drum')[0].material.uniforms.time)
  for (const [t, reduced, expected] of [[1.1, false, 1.1], [4, true, 1.1], [7, true, 1.1], [8, false, 8]]) {
    update(t, reduced)
    assert.equal(time.value, expected)
  }
})

test('The Linen Room gauge unloads with the valve and keeps its reading in reduced motion', () => {
  const { find, update } = laundry()
  const [gauge] = find('pressGauge')
  const [valve] = find('pressSteam')
  const { time, param } = gauge.material.uniforms
  assert.equal(time, valve.material.uniforms.time)
  assert.equal(gauge.material.stencilFunc, EqualStencilFunc)
  assert.equal(gauge.material.stencilFuncMask, 1)
  assert.equal(gauge.material.stencilRef, 0)
  assert.equal(laundry('laundry').find('pressGauge').length, 0)
  for (const start of [6, 17.2]) {
    update(start - .01)
    assert.ok(param.value > 1.7 && !valve.visible)
    update(start + .6)
    assert.ok(Math.abs(param.value) < .1 && valve.visible)
    const held = param.value
    update(start + 1.1, true)
    assert.equal(param.value, held)
    update(start + 1.3)
    assert.ok(param.value < -1.62 && valve.visible)
    update(start + 2.7)
    assert.ok(param.value > -1.62 && param.value < -1.3)
    update(start + 7)
    assert.ok(param.value > 0 && param.value < .8 && !valve.visible)
  }
})

test('The waterline stays level in all ten skewed washer views and the load stays behind the porter', () => {
  for (const [room, count] of [['linen', 3], ['laundry', 5], ['utility', 2]]) {
    const ports = laundry(room).find('drum')
    assert.equal(ports.length, count)
    for (const { material, geometry } of ports) {
      assert.equal(material.stencilFunc, EqualStencilFunc)
      assert.equal(material.stencilFuncMask, 1)
      assert.equal(material.stencilRef, 0)
      // Map a horizontal line from the print back into the pane. The two
      // laundries lean in opposite directions, including through the door.
      const { position, uv } = geometry.attributes
      const p = [0, 1, 2, 3].map(i => ground(new Vector3().fromBufferAttribute(position, i)))
      const slope = p[1].y - p[0].y
      const height = p[3].y - p[0].y
      assert.ok((room === 'linen' ? -slope : slope) > 0 && Math.abs(slope) < height)
      const v = 0.5 + slope / (2 * height)
      const left = p[0].y + v * height
      const right = p[1].y + (1 - v) * (p[2].y - p[1].y)
      assert.ok(Math.abs(left - right) < 0.001)
      assert.deepEqual([...uv.array], [0, 0, 1, 0, 1, 1, 0, 1])
    }
  }
})
