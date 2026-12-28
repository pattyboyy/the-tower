import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, MeshStandardMaterial, Scene, ShaderLib, Texture } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { ground, inside } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import { ringTimes, signal } from '../src/cues.js'

function hall() {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'radio', locations.radio)
  const find = name => scene.children.filter(m => m.name.endsWith(' ' + name)).map(m => m.material.uniforms)
  const update = (t, quiet = false) => draw(t, { x: 282, y: 215, h: 0 }, { illuminate() {} }, 1, quiet)
  return { update, lines: find('handset'), windows: find('silhouette'), meters: find('airMeter') }
}

test('Each Radio Hall receiver answers its own two strikes and settles immediately in reduced motion', () => {
  const { update, lines } = hall()
  assert.equal(lines.length, 2)
  for (const [i, start] of ringTimes.entries()) {
    const active = i < 2 ? 0 : 1
    const receiver = lines[active], other = lines[1-active]
    for (const t of [start, start+18]) {
      update(t+.04)
      assert.ok(Math.abs(receiver.speed.value) > .1)
      update(t+.22)
      assert.ok(receiver.param.value > .99)
      assert.equal(other.param.value, 0)
      assert.ok(Math.abs(other.speed.value) === 0)
      update(t+.23, true)
      assert.ok(Math.abs(receiver.speed.value) === 0)
      assert.equal(receiver.param.value, 0)
      update(t+.49)
      assert.equal(receiver.param.value, 0)
    }
  }
})

test('The engineer crosses both panes on one clock and the rack follows the two level meters', () => {
  const { update, windows, meters } = hall()
  assert.equal(windows.length, 2)
  assert.equal(meters.length, 2)
  for (const t of [0, 3.5, 6.3, 8.2, 20.9, 21.15]) {
    update(t)
    update(t+1, true)
    for (const patch of [...windows, ...meters]) {
      assert.equal(patch.time.value, t)
      assert.equal(patch.param.value, signal(t))
    }
  }
})

test('The two peak lamps hold the last crest across a skipped frame and fall on room time', () => {
  const { update, meters } = hall()
  update(.31)
  const crest = meters[0].phase.value
  assert.ok(crest > .8 && crest > signal(.31) + .4)
  update(2.1, true)
  for (const meter of meters) assert.equal(meter.phase.value, crest)
  update(1.91)
  for (const meter of meters) assert.ok(meter.phase.value < .45)
  update(.31)
  for (const meter of meters) assert.equal(meter.phase.value, crest)
})

test('Booth light follows the porter with the red sweep running or paused', () => {
  const scene = new Scene()
  const material = new MeshStandardMaterial()
  material.userData.actorFinish = 'porter'
  scene.add(new Mesh(undefined, material))
  const draw = atmosphere(scene, new Texture(), 'radio', locations.radio)
  const shader = { ...ShaderLib.standard, uniforms: {} }
  material.onBeforeCompile(shader)
  assert.match(shader.fragmentShader, /#define RADIO_LIGHTS/)
  const rug = scene.children.find(m => m.name.endsWith(' boothCarpet'))
  assert.equal(rug.material.stencilFuncMask, 1)
  // Both lights use one runner. It has to cover the old booth glazing
  // as well as the near sill and the far edge of the warm light.
  const vertices = rug.geometry.attributes.position
  const runner = []
  for (let i = 0; i < vertices.count; i++) {
    const { x, y } = ground({ x: vertices.getX(i), y: vertices.getY(i), z: vertices.getZ(i) })
    runner.push(x, y)
  }
  for (const [x, y] of [[312, 232], [415, 261], [522, 259], [542, 265], [474, 309]]) {
    assert.ok(inside(runner, x, y))
  }
  assert.match(rug.material.fragmentShader, /foleyLight\(q,0\.\)/)
  assert.match(shader.fragmentShader, /foleyLight\(floorPt,actorWorld\.y\)/)
  const { contactPoint } = rug.material.uniforms
  const { sources, sourceCount } = shader.uniforms
  for (const [x, y, t, quiet] of [[332, 229, 5, false], [396, 249, 6, false], [360, 238, 7, true], [493, 293, 8, false], [508, 287, 9, true]]) {
    draw(t, { x, y, h: 0 }, { illuminate() {} }, 1, quiet)
    assert.deepEqual(contactPoint.value.toArray(), [x, y])
    const offset = (sourceCount.value - 1) * 12
    assert.equal(sources.value[offset + 7], 3)
    assert.ok(Math.abs(sources.value[offset + 10] - 0.91 * (quiet ? t - 1 : t)) < 1e-5)
  }
})

test('The headset and glasses stay on the two studio panes, behind the porter', () => {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'radio', locations.radio)
  const panes = scene.children.filter((m) => m.material?.fragmentShader?.includes('float headband='))
  assert.equal(panes.length, 2)
  const time = panes[0].material.uniforms.time
  const pose = (t, quiet) => draw(t, { x: 354, y: 248, h: 0 }, { illuminate() {} }, 1, quiet)
  for (const pane of panes) {
    const material = pane.material
    assert.ok(pane.name.endsWith(' silhouette'))
    assert.equal(material.stencilFuncMask, 1)
    assert.equal(material.stencilRef, 0)
    assert.equal(material.stencilWriteMask, 0)
    assert.equal(material.uniforms.time, time)
    assert.match(material.fragmentShader, /float cord=/)
    assert.match(material.fragmentShader, /vec2 lens=/)
  }
  for (const t of [4.6, 7.9]) {
    pose(t, false)
    pose(t + 1.2, true)
    assert.equal(time.value, t)
    for (const pane of panes) assert.equal(pane.material.uniforms.param.value, signal(t))
  }
})
