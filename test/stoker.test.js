import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { sin } from '../src/navigation.js'

function boiler() {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'boiler', locations.boiler)
  const find = (kind) => scene.children.filter((m) => m.name.endsWith(' ' + kind))
  const relief = find('relief')[0].material.uniforms
  const key = find('hardwood')[0]
  const leaks = find('vapor')
  const vent = leaks.pop()
  assert.equal(leaks.length, 4)
  return (t, steam, quiet = false) => {
    draw(t, { x: 540, y: 650, h: 0 }, { illuminate() {} }, 1, quiet, { steam })
    return {
      needle: relief.param.value,
      lever: relief.phase.value,
      signature: relief.speed.value,
      drop: key.position.z * sin,
      x: key.position.x,
      roll: key.material.uniforms.phase.value,
      vent: vent.visible,
      leaks: leaks.map((v) => v.material.uniforms.amount.value),
    }
  }
}

test('Only the riser jet crosses the tank, following pressure and the paused room clock', () => {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'boiler', locations.boiler)
  const plumes = scene.getObjectsByProperty('name', 'Atmosphere \u2022 vapor')
  const jets = plumes.filter((m) => m.material.defines.RISER_JET)
  assert.equal(jets.length, 1)
  const [{ material, geometry }] = jets
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  const { position } = geometry.attributes
  assert.equal(position.count, 4)
  // Both the collar and the upper edge of the painted cloud must be
  // clear of the patch fade, even when viewed from the gallery.
  for (const [x, y] of [[571, 525], [621, 455]]) {
    assert.ok(position.getX(0) + 512 + 7 < x && position.getX(1) + 512 - 7 > x)
    assert.ok(position.getZ(0) * sin + 700 + 9 < y && position.getZ(2) * sin + 700 - 9 > y)
  }
  const u = material.uniforms
  assert.equal(u.time, plumes[0].material.uniforms.time)
  const read = (t, steam, quiet) => {
    draw(t, { x: 441, y: 521, h: 82 }, { illuminate() {} }, 1, quiet, { steam })
    return u.amount.value
  }
  const full = read(1, 'kept', false)
  assert.equal(full, 0.55)
  assert.ok(Math.abs(read(2, 'tenants', true) - full * 0.45) < 1e-6)
  assert.equal(u.time.value, 1)
  assert.equal(read(3, 'struck', true), 0)
})

test('The four gallery dials share the floor gauge reading and stay behind steam and passers-by', () => {
  const scene = new Scene()
  const plate = new Texture()
  const draw = atmosphere(scene, plate, 'boiler', locations.boiler)
  const bank = scene.getObjectByName('Atmosphere • manometers')
  const floor = scene.getObjectByName('Atmosphere • relief')
  assert.ok(bank)
  assert.equal(bank.geometry.index.count, 6)
  assert.equal(bank.material.stencilRef, 0)
  assert.equal(bank.material.stencilFuncMask, 1)
  assert.equal(bank.material.stencilWriteMask, 0)
  const u = bank.material.uniforms
  assert.equal(u.plate.value, plate)
  assert.equal(u.time, floor.material.uniforms.time)
  assert.equal(u.param, floor.material.uniforms.param)
  for (const plume of scene.getObjectsByProperty('name', 'Atmosphere • vapor')) {
    assert.ok(bank.renderOrder < plume.renderOrder)
  }
  const read = (t, steam, quiet = false) => {
    draw(t, { x: 441, y: 521, h: 82 }, { illuminate() {} }, 1, quiet, { steam })
    return u.param.value
  }
  const gala = read(1, 'kept')
  read(2, 'tenants')
  const winter = read(4, 'tenants')
  read(5, 'struck')
  const falling = read(5.25, 'struck')
  const settled = read(5.5, 'struck', true)
  assert.ok(gala > falling && falling > winter && winter > settled)
  assert.equal(read(26, 'struck', true), settled)
})

test('B1 releases the relief lever once, drops and skids the wedge and bleeds pressure gradually', () => {
  const read = boiler()
  const before = read(1)
  const start = read(2, 'struck')
  const falling = read(2.2, 'struck')
  const bounce = read(2.6, 'struck')
  const floor = read(4, 'struck')
  const settled = read(15, 'struck')
  assert.equal(start.drop, 0)
  assert.ok(falling.lever > before.lever && falling.vent)
  assert.ok(falling.drop > 0 && falling.drop < bounce.drop && bounce.drop < floor.drop)
  assert.ok(floor.drop > 65 && floor.x < bounce.x)
  assert.ok(start.needle > falling.needle && falling.needle > floor.needle && floor.needle > settled.needle)
  assert.ok(falling.leaks.every((n, i) => n > 0 && n < before.leaks[i]))
  assert.ok(!settled.vent && settled.leaks.every((n) => n === 0))
  assert.deepEqual(boiler()(1, 'struck'), settled)
  assert.deepEqual(read(16, 'struck'), settled)
})

test('B1 turns the wedge onto its side for winter and only initials the unchanged Gala setting for kept', () => {
  const read = boiler()
  const before = read(1)
  read(2, 'tenants')
  const turning = read(2.6, 'tenants')
  const winter = read(6, 'tenants')
  assert.ok(turning.x < -6 && turning.roll > 0 && turning.roll < 1)
  assert.ok(Math.abs(winter.x) < 1e-6 && winter.drop === 0 && winter.roll === 1)
  assert.ok(Math.abs(winter.needle + 0.17) < 1e-6)
  assert.ok(winter.leaks.every((n, i) => n > 0 && n < before.leaks[i]))
  assert.deepEqual(boiler()(2, 'tenants'), winter)
  assert.deepEqual(boiler()(1, 'kept'), { ...before, signature: 1 })
})

test('B1 reduced motion settles immediately, including when enabled halfway through a release', () => {
  for (const choice of ['struck', 'tenants', 'kept']) {
    const read = boiler()
    read(1)
    read(2, choice)
    read(2.1, choice)
    const final = read(2.2, choice, true)
    assert.deepEqual(read(20, choice, true), final)
    assert.deepEqual(boiler()(1, choice, true), final)
    assert.equal(final.vent, false)
    assert.ok(!read(21, choice).vent)
    assert.deepEqual(read(22, undefined, true), boiler()(0, undefined, true))
  }
})

test('Rear furnace light follows the pressure, stays behind the catwalk and holds in reduced motion', () => {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'boiler', locations.boiler)
  const fire = scene.getObjectByName('Atmosphere \u2022 rearFire')
  const dial = scene.getObjectByName('Atmosphere \u2022 relief')
  const u = fire.material.uniforms
  assert.equal(u.param, dial.material.uniforms.param)
  assert.equal(fire.material.stencilRef, 0)
  assert.equal(fire.material.stencilFuncMask, 1)
  for (const steam of scene.getObjectsByProperty('name', 'Atmosphere \u2022 vapor'))
    assert.ok(fire.renderOrder < steam.renderOrder)
  const read = (t, steam, reduced) => {
    draw(t, { x: 392, y: 537, h: 82 }, { illuminate() {} }, 1, reduced, { steam })
    return [u.param.value, u.time.value]
  }
  const hot = read(1, undefined, false)
  read(2, 'tenants', false)
  const winter = read(5, 'tenants', false)
  const low = read(6, 'struck', true)
  assert.ok(hot[0] > winter[0] && winter[0] > low[0])
  assert.deepEqual(read(18, 'struck', true), low)
})
