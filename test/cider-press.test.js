import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { score } from '../src/cues.js'
import { locations } from '../src/locations.js'
import { ground, point } from '../src/navigation.js'

function press() {
  const scene = new Scene()
  const update = atmosphere(scene, new Texture(), 'cider', locations.cider)
  const mesh = (kind) => scene.getObjectByName('Atmosphere • ' + kind)
  const drive = ['flywheel', 'ciderRun', 'ciderFroth', 'copper', 'demijohns', 'bootPool', 'cooperMark'].map(mesh)
  const floor = mesh('orchardSun')
  function tick(t, quiet = false, x = 262, y = 304) {
    let light
    update(
      t,
      point(x, y),
      {
        illuminate(color, energy, dx, dy) {
          light = { energy, dx, dy }
        },
      },
      1,
      quiet,
    )
    return light
  }
  return { drive, floor, tick, shaft: mesh('shaft') }
}
test('The press, basin, bottles and puddle by the boots follow the existing cider cue across room changes', () => {
  const { drive, tick } = press()
  const [[period, start]] = score.cider
  for (const drops of [0, 1, 4, 6, 65, 10804]) {
    tick(start + drops * period)
    for (const mesh of drive) {
      const { time, speed, phase } = mesh.material.uniforms
      assert.ok(Math.abs(time.value * speed.value + phase.value - drops) < 1e-8)
      assert.equal(mesh.material.stencilFuncMask, 1)
      assert.equal(mesh.material.stencilRef, 0)
    }
  }
  const [wheel, stream, bowl, , bottles, pool, mark] = drive
  const center = (mesh) => {
    const position = mesh.geometry.attributes.position
    const v = new Vector3()
    for (let i = 0; i < position.count; i++) v.add(new Vector3().fromBufferAttribute(position, i))
    return ground(v.divideScalar(position.count))
  }
  assert.ok(Math.abs(center(wheel).x - 280) < 0.01)
  assert.equal(center(mark).x, 328.5)
  assert.ok(Math.abs(center(mark).y - 164) < 0.01)
  assert.equal(mark.material.uniforms.time, wheel.material.uniforms.time)
  assert.equal(center(stream).x, center(bowl).x)
  assert.equal(center(bowl).x, score.cider[0][2])
  assert.ok(Math.abs(center(bottles).x - 500) < 0.01)
  assert.ok(Math.abs(center(bottles).y - 240) < 0.01)
  const puddle = center(pool)
  assert.ok(Math.abs(puddle.x - 190) < 0.01 && Math.abs(puddle.y - 348) < 0.01)
  assert.equal(pool.material.uniforms.time, wheel.material.uniforms.time)
  assert.equal(bottles.material.uniforms.time, wheel.material.uniforms.time)
})
test('Door light crosses the porter and stays on the press floor as the porter walks out of the sun', () => {
  const { tick, floor } = press()
  assert.equal(floor.material.stencilFuncMask, 5)
  assert.equal(floor.material.stencilRef, 4)
  // Sample through the independent lamp fluctuations. The shadow should
  // fall into the room and extend further as the visitor clears the jamb.
  for (let frame = 0; frame < 360; frame++) {
    const time = frame / 4
    const entrance = tick(time)
    const inside = tick(time, false, 311, 320)
    const far = tick(time, false, 638, 415)
    assert.ok(entrance.dx < 0 && entrance.dy < 0)
    assert.ok(inside.dx < entrance.dx && inside.dx < -0.1)
    assert.ok(entrance.energy > far.energy)
  }
})
test('Reduced motion holds the wheel, liquid, reflection and both layers of sunlight together', () => {
  const { drive, floor, tick, shaft } = press()
  const state = () => [...drive, floor, shaft].map((m) => m.material.uniforms.time.value)
  tick(0.62)
  const held = state()
  for (const t of [3, 5.5, 19, 211]) {
    tick(t, true)
    assert.deepEqual(state(), held)
  }
  tick(216)
  assert.ok(state().every((t) => t === 216))
})
