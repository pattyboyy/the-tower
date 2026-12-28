import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, Vector3, Mesh, MeshBasicMaterial } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { ground, inside, point, sin } from '../src/navigation.js'

function tank() {
  const scene = new Scene()
  const coat = new Mesh(undefined, new MeshBasicMaterial())
  coat.material.userData.actorFinish = 'porter'
  scene.add(coat)
  const update = atmosphere(scene, new Texture(), 'horizon', locations.horizon)
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' }
  coat.material.onBeforeCompile(shader)
  const source = () => {
    const { sources, sourceCount } = shader.uniforms
    const i = (sourceCount.value - 1) * 12
    assert.equal(sources.value[i + 7], 1)
    return Array.from(sources.value.slice(i, i + 12))
  }
  const get = (key) => scene.getObjectByName('Atmosphere • ' + key)
  const wave = scene.getObjectsByProperty('name', 'Atmosphere • water')
  const tick = (t, islandLamp, quiet = false) =>
    update(t, point(330, 280), { illuminate() {} }, 1, quiet, { islandLamp })
  return { tick, source, glass: get('islandGlass'), beam: get('islandCone'), wave }
}

test('The island light starts cold, warms only on the switch and returns already lit', () => {
  const { tick, glass, beam, wave, source } = tank()
  const bulb = glass.material.uniforms.param
  const water = wave[0].material.uniforms.islandLight.value
  for (const time of [0, 3, 12, 27]) {
    tick(time, false)
    assert.equal(bulb.value, 0)
    assert.equal(water.z, 0)
    assert.deepEqual(source().slice(4, 7), [0, 0, 0])
    assert.equal(beam.visible, false)
  }
  tick(27, true)
  assert.equal(bulb.value, 0)
  tick(27.305, true)
  assert.ok(Math.abs(bulb.value - 0.5) < 1e-6)
  assert.equal(water.z, bulb.value)
  assert.ok(Math.abs(source()[4] - 0.24) < 1e-6)
  tick(27.62, true)
  assert.equal(bulb.value, 1)
  assert.equal(beam.visible, true)
  const again = tank()
  again.tick(91, true)
  assert.equal(again.glass.material.uniforms.param.value, 1)
  tick(30, false)
  assert.equal(beam.visible, false)
  assert.equal(source()[4], 0)
})

test('The lens, tank water, cone and coat share a twelve-second turn with the same projection', () => {
  const { tick, source, beam, wave } = tank()
  const light = wave[0].material.uniforms.islandLight
  assert.equal(wave.filter((mesh) => mesh.material.uniforms.islandLight === light).length, 3)
  assert.ok(wave.slice(3).every((mesh) => !mesh.material.uniforms.islandLight))
  assert.equal(beam.material.stencilFuncMask, 1)
  const pos = beam.geometry.attributes.position
  const v = new Vector3()
  for (let i = 0; i <= 1440; i++) {
    const seconds = i / 60
    tick(seconds, true)
    const theta = seconds * Math.PI / 6
    const [x,y,u,w] = source()
    assert.ok(Math.abs(light.value.x - Math.cos(theta)) < 1e-6)
    assert.ok(Math.abs(light.value.y - Math.sin(theta)) < 1e-6)
    assert.ok(Math.abs(u - 329 * light.value.x) < 0.001)
    assert.ok(Math.abs(w - 329 * sin * light.value.y) < 0.001)
    const a = ground(v.fromBufferAttribute(pos, 1))
    const b = ground(v.fromBufferAttribute(pos, 2))
    assert.ok(Math.abs((a.x + b.x) / 2 - x - u) < 0.001)
    assert.ok(Math.abs((a.y + b.y) / 2 - y - w) < 0.001)
  }
})

test('Reduced motion holds the sweep and can switch the lantern on without a delayed flash', () => {
  const { tick, glass, beam, wave, source } = tank()
  const state = () => [glass.material.uniforms.phase.value, ...beam.geometry.attributes.position.array,
    ...wave[0].material.uniforms.islandLight.value.toArray(), ...source()]
  tick(0, false, true)
  tick(0.1, true, true)
  assert.equal(glass.material.uniforms.param.value, 1)
  const held = state()
  for (const t of [0.2, 17, 24.9, 85]) {
    tick(t, true, true)
    assert.deepEqual(state(), held)
  }
  tick(0.3, true)
  assert.equal(glass.material.uniforms.param.value, 1)
  assert.notDeepEqual(state(), held)
})

function stage() {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'horizon', locations.horizon)
  const cloth = scene.getObjectByName('Atmosphere \u2022 tankSky')
  const water = scene.getObjectByName('Atmosphere \u2022 water')
  const sky = water.material.uniforms.tankSky.value
  const frame = (time, sunrise, reduced = false, fifth = false) =>
    draw(time, point(470, 320), { illuminate() {} }, 1, reduced, { sunrise, fifth })
  const winch = scene.getObjectByName('Atmosphere \u2022 winch').material.uniforms
  const arc = scene.getObjectByName('Atmosphere \u2022 sunriseArc')
  const shaft = scene.getObjectByName('Atmosphere \u2022 sunriseBeam')
  return { cloth, sky, frame, uniforms: cloth.material.uniforms, winch, arc, shaft }
}

test('Order 1001 leaves the original cloth in place until the notice or the strike', () => {
  const { cloth, sky, frame, uniforms } = stage()
  frame(1)
  assert.equal(cloth.visible, false)
  frame(2, 'kept')
  assert.equal(cloth.visible, false)
  assert.deepEqual(sky.toArray(), [0, 0])
  frame(3, 'notice', false, true)
  assert.equal(uniforms.param.value, 0)
  frame(5, 'notice', false, true)
  assert.ok(cloth.visible && uniforms.param.value > 0 && uniforms.param.value < 1)
  assert.equal(uniforms.speed.value, 1)
  assert.ok(sky.x > 0 && sky.x < 1 && sky.y === 0)
  frame(7, 'notice')
  assert.deepEqual(sky.toArray(), [1, 0])
  frame(8)
  assert.equal(cloth.visible, false)
  frame(9, 'struck')
  frame(10, 'struck')
  assert.ok(sky.x === 0 && sky.y > 0 && sky.y < 1)
  frame(12, 'struck')
  assert.deepEqual(sky.toArray(), [0, 1])
})

test('A saved sky and reduced motion go directly to the final exposure without replay', () => {
  for (const order of ['notice', 'struck']) {
    const { frame, uniforms, sky } = stage()
    frame(1, order)
    assert.equal(uniforms.param.value, 1)
    const final = sky.clone()
    frame(2)
    frame(3, order)
    frame(3.2, order, true)
    assert.equal(uniforms.param.value, 1)
    assert.deepEqual(sky, final)
    frame(3.3, order)
    assert.deepEqual(sky, final)
  }
})

test('The winch only winds on the strike and holds its final position on return or reduced motion', () => {
  const { winch, frame, uniforms } = stage()
  frame(1)
  frame(2, 'kept')
  assert.equal(winch.param.value, 0)
  frame(3, 'notice')
  frame(5, 'notice')
  assert.equal(winch.param.value, 0)
  assert.ok(winch.phase.value > 0 && winch.phase.value < 1)
  frame(7)
  frame(8, 'struck')
  frame(9, 'struck')
  assert.equal(winch.phase.value, 0)
  assert.equal(winch.param.value, uniforms.param.value)
  assert.ok(winch.param.value > 0 && winch.param.value < 1)
  frame(9.1, 'struck', true)
  assert.equal(winch.param.value, 1)
  frame(9.2, 'struck')
  assert.equal(winch.param.value, 1)
  const saved = stage()
  saved.frame(0, 'struck')
  assert.equal(saved.winch.param.value, 1)
})

test('The surf shares the water clock and stays inside the model when the lantern turns', () => {
  const { tick, wave, beam } = tank()
  const coast = wave.filter(({ material }) => material.uniforms.islandLight)
  assert.equal(coast.length, 3)
  for (const mesh of wave) {
    assert.equal(mesh.material.fragmentShader.includes('#define ISLAND_LIGHT'), coast.includes(mesh))
  }
  for (const mesh of coast) {
    const { fragmentShader, uniforms } = mesh.material
    assert.match(fragmentShader, /#ifdef ISLAND_LIGHT[^#]*float edgeFoam=/)
    assert.equal(uniforms.time, beam.material.uniforms.time)
  }
  tick(1.7, false)
  tick(3.6, true, true)
  assert.equal(coast[0].material.uniforms.time.value, 1.7)
  tick(4.2, true)
  assert.equal(coast[0].material.uniforms.time.value, 4.2)
})

test('The west marker and its reflection share one stretch of water under the passing beam', () => {
  const { tick, wave, beam } = tank()
  const outline = mesh => {
    const pos = mesh.geometry.attributes.position
    return Array.from({ length: pos.count }, (_, i) => {
      const { x, y } = ground(new Vector3().fromBufferAttribute(pos, i))
      return [x, y]
    }).flat()
  }
  const x = 214.35, y = 154.65
  const receiving = wave.filter(mesh => inside(outline(mesh), x, y))
  assert.equal(receiving.length, 1)
  const [water] = receiving
  assert.ok(inside(outline(water), x, 174))
  assert.match(water.material.fragmentShader, /#ifdef ISLAND_LIGHT[^#]*vec2 marker=/)
  const axis = water.material.uniforms.islandLight.value
  const pass = Math.atan2((y - 126.95) / sin, x - 359.7) * 6 / Math.PI
  tick(pass, true)
  assert.ok(inside(outline(beam), x, y))
  assert.equal(axis.z, 1)
  assert.ok(Math.abs((x - 359.7) * axis.y - (y - 126.95) * axis.x / sin) < 1e-5)
  tick(pass + 6, true)
  assert.ok(!inside(outline(beam), x, y))
  tick(pass + 12, false)
  assert.equal(axis.z, 0)
})

test('The arc and the five gels light only during the notice and cool as the cloth reaches gold', () => {
  const { frame, arc, shaft, uniforms } = stage()
  const power = arc.material.uniforms.phase
  for (const mesh of [arc, shaft]) {
    assert.equal(mesh.material.stencilFuncMask, 1)
    assert.equal(mesh.material.stencilWriteMask, 0)
    assert.equal(mesh.material.uniforms.param, uniforms.param)
    assert.equal(mesh.material.uniforms.speed, uniforms.speed)
    assert.equal(mesh.material.uniforms.phase, power)
  }
  assert.ok(shaft.renderOrder < arc.renderOrder)
  const cold = () => {
    assert.equal(power.value, 0)
    assert.equal(shaft.visible, false)
    assert.equal(arc.visible, true)
  }
  frame(0)
  cold()
  frame(1, 'kept')
  cold()
  frame(2, 'struck')
  frame(3, 'struck')
  cold()
  frame(4)
  frame(5, 'notice')
  cold()
  frame(6.5, 'notice', false, true)
  assert.equal(uniforms.speed.value, 1)
  assert.equal(power.value, 1)
  assert.ok(shaft.visible)
  frame(7.9, 'notice')
  assert.ok(power.value > 0 && power.value < 1)
  frame(8.2, 'notice')
  cold()
})

test('Loading a morning or switching to quiet motion never re-ignites the arc', () => {
  const { frame, shaft } = stage()
  frame(1, 'notice')
  assert.equal(shaft.visible, false)
  frame(2)
  frame(3, 'notice')
  frame(4, 'notice')
  assert.equal(shaft.visible, true)
  for (const quiet of [true, false]) {
    frame(4.1, 'notice', quiet)
    assert.equal(shaft.visible, false)
    assert.equal(shaft.material.uniforms.phase.value, 0)
  }
})
