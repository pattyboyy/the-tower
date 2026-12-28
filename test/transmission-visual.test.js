import test from 'node:test'
import assert from 'node:assert/strict'
import { AdditiveBlending, EqualStencilFunc, Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { storm, discharge } from '../src/transmission.js'
import { signal, playCues } from '../src/cues.js'
import { point, ground } from '../src/navigation.js'

const near = (a, b) => assert.ok(Math.abs(a - b) < 0.0001, a + ' and ' + b)
function hall() {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'transmitter', locations.transmitter)
  const mesh = (name) => scene.getObjectByName('Atmosphere • ' + name)
  const u = (name) => mesh(name).material.uniforms
  const frame = (t, reduced = false, p = point(228, 422)) => draw(t, p, { illuminate() {} }, 1.5, reduced)
  return { frame, u, mesh }
}

test('Both discharges coincide with the audible contacts and the coil lights behind the arc', () => {
  const { frame, mesh, u } = hall()
  const clicks = []
  for (let i = 0; i < 12 * 60; i++)
    playCues('transmitter', i / 60, (i + 1) / 60, (_, sound) => {
      if (sound === 'arc') clicks.push((i + 1) / 60)
    })
  assert.equal(clicks.length, 2)
  for (const t of clicks) assert.ok(discharge(t) > 0)
  assert.ok(mesh('coilLight').renderOrder < mesh('arc').renderOrder)
  for (const t of [0.805, 1.285, 12.805, 25.285]) {
    frame(t)
    near(u('arc').amount.value, 1)
    near(u('coilLight').amount.value, 0.88)
    near(u('relayGlass').phase.value, 1)
    assert.ok(mesh('sparks').visible)
  }
  for (const t of [0, 0.52, 1.13, 1.45, 11.9]) {
    frame(t)
    assert.ok(!mesh('arc').visible && !mesh('coilLight').visible)
  }
})

test('The scopes, pilot lights, valves and both switchboards share the identification signal', () => {
  const { frame, u } = hall()
  for (const t of [0.13, 0.47, 0.78, 4, 7.3, 12.1, 18.25]) {
    frame(t)
    for (const name of ['scope', 'relayBank', 'anodeBank', 'relayIndicators', 'glassValves', 'steelFlight'])
      near(u(name).param.value, signal(t))
  }
})

test('Reducing motion clears flashes immediately and keeps the foot contact current', () => {
  const { frame, u, mesh } = hall()
  for (const t of [7.22, 8.05, 26.22, 27.05]) {
    frame(t)
    near(u('relayGlass').param.value, 1)
    frame(t + 0.01, true)
    near(u('relayGlass').param.value, 0)
  }
  near(storm(7.53), 0)
  frame(0.805)
  const hold = u('relayBank').param.value
  for (const t of [0.82, 1.28, 4.3, 8.05]) {
    frame(t, true, point(608, 391, 36))
    assert.ok(!mesh('arc').visible && !mesh('sparks').visible)
    near(u('relayGlass').phase.value, 0)
    near(u('relayBank').param.value, hold)
    assert.deepEqual(u('steelFlight').contactPoint.value.toArray(), [608, 391])
  }
})

test('Tread highlights stay inside the flight with the original top and bottom landing route', () => {
  const { mesh } = hall()
  const corners = mesh('steelFlight').geometry.attributes.position
  for (let i = 0; i < 4; i++) {
    const { x, y } = ground(new Vector3().fromBufferAttribute(corners, i))
    const run = 450 - y + 0.53 * (x - 557)
    const side = x - 560.3 - 0.621 * run
    assert.ok(Math.abs(side) > 29 && Math.abs(side) < 36)
    assert.ok(run < 1 || run > 177)
  }
  const upper = point(682, 320, 78),
    lower = point(482, 479, 0)
  for (const [a, b] of [
    [upper, lower],
    [lower, upper],
  ]) {
    const path = locations.transmitter.navigation.route(a, b)
    assert.deepEqual(path.at(-1), b)
  }
})

test('The two recessed meters follow the signal behind the player and settle with reduced motion', () => {
  const { frame, mesh, u } = hall()
  const meters = mesh('relayMeters')
  const corners = meters.geometry.attributes.position
  const sides = new Set()
  for (let i = 0; i < corners.count; i++) {
    const { x, y } = ground(new Vector3().fromBufferAttribute(corners, i))
    const height = y - 0.53 * (x - 332)
    assert.ok(x < 315 || x > 350)
    assert.ok(height < 349 || height > 360)
    sides.add((x < 332 ? 1 : 0) + (height < 354 ? 2 : 0))
  }
  assert.equal(sides.size, 4)
  assert.equal(meters.material.stencilWrite, true)
  assert.equal(meters.material.stencilFunc, EqualStencilFunc)
  assert.equal(meters.material.stencilFuncMask, 1)
  assert.equal(meters.material.stencilRef, 0)
  const { param, phase } = u('relayMeters')
  for (const t of [0.1, 0.805, 1.285, 4.2, 12.805]) {
    frame(t)
    near(param.value, signal(t))
    near(phase.value, discharge(t))
  }
  const hold = param.value
  for (const t of [13.285, 17, 24.805]) {
    frame(t, true)
    near(param.value, hold)
    near(phase.value, 0)
  }
})

test('The electrical warning fits the slanted observation glass and stays behind passing figures', () => {
  const { mesh } = hall()
  const glass = mesh('relayGlass')
  const corners = glass.geometry.attributes.position
  const sides = new Set()
  for (let i = 0; i < corners.count; i++) {
    const { x, y } = ground(new Vector3().fromBufferAttribute(corners, i))
    const height = y - 0.535 * (x - 228)
    assert.ok(x < 227 || x > 276)
    assert.ok(height < 299 || height > 332)
    sides.add((x < 227 ? 1 : 0) + (height < 299 ? 2 : 0))
  }
  assert.equal(sides.size, 4)
  assert.equal(glass.material.stencilWrite, true)
  assert.equal(glass.material.stencilFunc, EqualStencilFunc)
  assert.equal(glass.material.stencilFuncMask, 1)
  assert.equal(glass.material.stencilRef, 0)
})

test('The pilot tubes and their floor reflections add to the storm light behind the coat', () => {
  const { frame, mesh, u } = hall()
  const tubes = mesh('relayTubes')
  const { material } = tubes
  assert.equal(material.blending, AdditiveBlending)
  assert.equal(material.stencilWrite, true)
  assert.equal(material.stencilFunc, EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  const corners = tubes.geometry.attributes.position
  const sides = new Set()
  for (let i = 0; i < corners.count; i++) {
    const { x, y } = ground(new Vector3().fromBufferAttribute(corners, i))
    const height = y - 0.53 * (x - 289)
    assert.ok(x < 280 || x > 298)
    assert.ok(height < 390 || height > 425)
    sides.add((x < 289 ? 1 : 0) + (height < 406 ? 2 : 0))
  }
  assert.equal(sides.size, 4)
  const { param, phase } = u('relayTubes')
  for (const t of [0.1, 0.805, 1.285, 4.2, 7.22, 12.805]) {
    frame(t)
    near(param.value, signal(t))
    near(phase.value, discharge(t))
  }
  const hold = param.value
  for (const t of [13.285, 17, 24.805]) {
    frame(t, true)
    near(param.value, hold)
    near(phase.value, 0)
  }
  frame(25.285)
  near(param.value, signal(25.285))
  near(phase.value, 1)
})
