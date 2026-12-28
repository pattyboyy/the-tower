import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, MeshStandardMaterial, Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { ground, world, point } from '../src/navigation.js'
import { locations } from '../src/locations.js'

function fixture(name) {
  const scene = new Scene()
  const room = locations[name]
  const root = new Group(),
    coat = new Group(),
    head = new Group()
  scene.add(root)
  root.add(coat)
  coat.add(head)
  head.name = 'Elias'
  coat.position.y = 56
  head.position.set(0, 41, 2.6)
  root.scale.setScalar(room.playerScale)
  const material = new MeshStandardMaterial()
  material.userData.actorFinish = 'porter'
  root.add(new Mesh(undefined, material))
  const draw = atmosphere(scene, new Texture(), name, room)
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' }
  material.onBeforeCompile(shader)
  const parts = (kind) => scene.getObjectsByProperty('name', 'Atmosphere • ' + kind)
  const step = (t, x, y, reduced = false) => {
    const p = point(x, y)
    root.position.set(...world(p))
    draw(t, p, { illuminate() {} }, 1.5, reduced)
    const { sources, sourceCount } = shader.uniforms
    return Array.from({ length: sourceCount.value }, (_, i) => sources.value.slice(12 * i, 12 * i + 12))
  }
  return { parts, step, head }
}

test('The chapel floor and figure share the glass position, angle and clock', () => {
  const { parts, step } = fixture('chapel')
  const [patch] = parts('lancets')
  assert.equal(parts('stained').length, 0)
  assert.equal(patch.material.stencilFuncMask, 5)
  assert.equal(patch.material.stencilRef, 4)
  const u = patch.material.uniforms
  const row = (t) => step(t, 415, 537).find((s) => s[7] === 8)
  const glass = row(3.44)
  const { position } = patch.geometry.attributes
  const pt = (i) => ground(new Vector3().fromBufferAttribute(position, i))
  const a = pt(0),
    b = pt(1),
    d = pt(3)
  assert.deepEqual(
    Array.from(glass.slice(0, 4)).map(Math.round),
    [(a.x + b.x) / 2, (b.y + d.y) / 2, (b.x - a.x) / 2, (d.y - a.y) / 2].map(Math.round),
  )
  assert.ok(Math.abs(glass[8] - (b.y - a.y) / (b.x - a.x)) < 1e-5)
  assert.ok(Math.abs(glass[10] - (u.time.value * u.speed.value + u.phase.value)) < 1e-5)
  assert.deepEqual(
    step(9, 415, 537, true).find((s) => s[7] === 8),
    glass,
  )
  assert.notEqual(row(10)[10], glass[10])
  assert.equal(fixture('library').parts('stained').length, 1)
})

test('The aisle flames bend with a passing visitor, recover and hold with reduced motion', () => {
  const { parts, step } = fixture('chapel')
  const candles = parts('votive').map((m) => m.material.uniforms)
  const nearest = candles.find((u) => u.wicks.value[1].x === 341.5)
  const far = candles.at(-1)
  assert.equal(candles.flatMap((c) => c.wicks.value).length, 45)
  step(0, 321, 565)
  let sources
  for (let i = 1; i <= 20; i++) sources = step(i / 60, 321 + i, 565 - i * 0.5)
  const lamp = sources.find((s) => s[0] === 341.5)
  assert.ok(Math.abs(lamp[4] - nearest.amount.value) < 1e-6)
  assert.ok(nearest.draft.value > 0.68)
  assert.ok(far.draft.value < 0.001)
  const before = candles.map((c) => [c.amount.value, c.draft.value, c.time.value])
  step(8, 350, 550, true)
  assert.deepEqual(
    candles.map((c) => [c.amount.value, c.draft.value, c.time.value]),
    before,
  )
  step(9, 350, 550)
  assert.ok(nearest.draft.value < 0.01)
  for (let i = 1; i <= 20; i++) step(9 + i / 60, 350 - i, 550 + i * 0.5)
  assert.ok(nearest.draft.value < -0.5)
})

test('The moving head and shoulders interrupt the light at the carved doors', () => {
  const { head, step, parts } = fixture('passage')
  const [glass] = parts('doorGlass')
  assert.equal(glass.material.stencilFuncMask, 1)
  const u = glass.material.uniforms
  step(1.2, 560, 328)
  const [face, collar, coat] = u.silhouette.value
  assert.ok(face.y < collar.y && collar.y < coat.y)
  assert.ok(face.z > 0 && face.z < collar.z)
  const old = face.clone()
  head.rotation.z = 0.45
  step(1.4, 560, 328)
  assert.ok(old.distanceTo(face) > 2)
  const center = ground(head.localToWorld(new Vector3(0, 6, 0)))
  assert.ok(Math.hypot(center.x - face.x, center.y - face.y) < 1e-6)
  const x = face.x
  step(3, 646, 266, true)
  assert.equal(u.time.value, 1.4)
  assert.equal(face.x - x, 86)
})

test('The blue, amber and rose panes stay aligned with the widening shaft on the coat', () => {
  const { step } = fixture('passage')
  const bands = (t, reduced) => step(t, 560, 328, reduced).filter(
    (s) => s[7] === 1 && Math.abs(s[0] - 675) < 8 && Math.abs(s[1] - 126) < 8,
  )
  const rays = bands(1, false)
  assert.equal(rays.length, 3)
  assert.deepEqual(bands(9, true), rays)
  for (const [i, ray] of rays.entries()) {
    for (const f of [0, 0.5, 1]) {
      const dx = ray[0] + f * ray[2] - 675
      const dy = ray[1] + f * ray[3] - 126
      const width = 9 + 0.17 * (-0.606 * dx + 0.796 * dy)
      const offset = (0.796 * dx + 0.606 * dy) / width
      assert.ok(Math.abs(offset - [-0.64, -0.24, 0.16][i]) < 0.001)
    }
  }
  assert.ok(rays[0][6] > rays[0][4] && rays[2][4] > rays[2][6])
})

test('The rose projects from the raised sanctuary and holds with the nave glass', () => {
  const { parts, step } = fixture('chapel')
  const [nave, rose] = parts('lancets')
  assert.equal(rose.material.stencilFuncMask, 5)
  assert.equal(rose.material.stencilRef, 4)
  assert.equal(rose.material.defines.SANCTUARY, 1)
  assert.equal(nave.material.defines.SANCTUARY, undefined)
  const u = rose.material.uniforms
  const glass = (t, quiet) => step(t, 574, 448, quiet).filter((s) => s[7] === 8)
  const [aisle, altar] = glass(2)
  assert.deepEqual(Array.from(altar.slice(0, 4)), [574, 448.5, 25.5, 12.5])
  assert.equal(aisle[9], 0)
  assert.equal(altar[9], 22)
  assert.equal(altar[9], u.param.value)
  assert.equal(u.speed.value, nave.material.uniforms.speed.value)
  assert.equal(altar[10], aisle[10])
  assert.deepEqual(glass(8, true), [aisle, altar])
  assert.notEqual(glass(9)[1][10], altar[10])
})

test('Soup kitchen flames and windows share the chapel clock without adding aisle lights', () => {
  const { parts, step } = fixture('chapel')
  const [wicks] = parts('kitchenWicks')
  const [panes] = parts('kitchenGlass')
  const clock = parts('votive')[0].material.uniforms.time
  for (const mesh of [wicks, panes]) {
    assert.equal(mesh.material.uniforms.time, clock)
    assert.equal(mesh.material.stencilFuncMask, 1)
    assert.equal(mesh.material.stencilWriteMask, 0)
  }
  function corner(mesh, i) {
    return ground(new Vector3().fromBufferAttribute(mesh.geometry.attributes.position, i))
  }
  for (const [i, x, y] of [[0, 619.92, 605.47], [13, 675.59, 620.31], [27, 687.89, 660.74]]) {
    const a = corner(wicks, i * 4), b = corner(wicks, i * 4 + 2)
    assert.ok(Math.abs((a.x + b.x) / 2 - x) < 0.001)
    assert.ok(Math.abs((a.y + b.y) / 2 - y) < 0.001)
  }
  // Check each corner against the shader's sill and the line between panes.
  for (let i = 0; i < 16; i++) {
    const { x, y } = corner(panes, i)
    const floor = i % 8 >= 4
    assert.equal(y > 620, floor)
    assert.equal(floor ? y + 0.5 * x > 954 : x > 666, i >= 8)
  }
  const lights = step(2, 505, 520)
  assert.ok(lights.every((s) => s[0] < 619 || s[1] < 600))
  step(3, 505, 520, true)
  assert.equal(clock.value, 2)
  step(4, 505, 520)
  assert.equal(clock.value, 4)
})

test('The six nave lights and two roses share the aisle clock behind the visitor', () => {
  const { parts, step } = fixture('chapel')
  const [glass] = parts('naveGlass')
  const [aisle] = parts('lancets')
  const { material, geometry } = glass
  const { time, speed, phase } = material.uniforms
  assert.equal(time, aisle.material.uniforms.time)
  assert.equal(speed.value, aisle.material.uniforms.speed.value)
  assert.equal(phase.value, aisle.material.uniforms.phase.value)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  assert.ok(parts('naveAir').every(shaft => glass.renderOrder < shaft.renderOrder))
  const vertex = i => ground(new Vector3().fromBufferAttribute(geometry.attributes.position, i))
  // The two roses sit above the same sloping line. Keep the uprights
  // clear of one another and their feet above the votive shelves.
  const centres = [307, 320, 336, 402, 416, 431, 321, 416]
  for (const [i, x] of centres.entries()) {
    const a = vertex(4 * i), b = vertex(4 * i + 1), c = vertex(4 * i + 2)
    assert.ok(Math.abs((a.x + b.x) / 2 - x) < 0.6)
    assert.ok(b.y < a.y && a.y < c.y)
    if (i < 6) {
      if (i) assert.ok(vertex(4 * i - 3).x < a.x)
      assert.ok(c.y < (i < 3 ? 415 : 360))
    }
    for (let j = 0; j < 4; j++) {
      const p = vertex(4 * i + j)
      assert.equal(p.y + 0.55 * p.x < 425, i >= 6)
    }
  }
  step(2, 414, 543)
  step(7, 531, 491, true)
  assert.equal(time.value, 2)
  step(8, 531, 491)
  assert.equal(time.value, 8)
})

test('The organ returns the nave light under the brass fitting without changing its signal', () => {
  const { parts, step } = fixture('chapel')
  const [nave] = parts('lancets')
  const [fitting] = parts('keyglint')
  const pipes = parts('chapelPipes')
  assert.equal(pipes.length, 1)
  const [{ geometry, material, renderOrder }] = pipes
  assert.ok(renderOrder < fitting.renderOrder)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(material.uniforms.time, nave.material.uniforms.time)
  for (const key of ['speed', 'phase']) {
    assert.equal(material.uniforms[key].value, nave.material.uniforms[key].value)
  }
  // The last quad covers the manuals. Leave a gap below the pipe mouths.
  const position = geometry.attributes.position
  assert.equal(position.count, 23 * 4)
  for (let i = 0; i < position.count; i++) {
    const p = ground(new Vector3().fromBufferAttribute(position, i))
    assert.equal(p.y > 531, i >= 22 * 4)
  }
  step(3, 268, 580)
  step(9, 268, 580, true)
  assert.equal(material.uniforms.time.value, 3)
  step(10, 268, 580)
  assert.equal(material.uniforms.time.value, 10)
})

test('Both altar candle groups light the woven rose, behind the porter, and hold in reduced motion', () => {
  const { parts, step } = fixture('chapel')
  const [panel] = parts('altarCloth')
  const { param, phase } = panel.material.uniforms
  const candles = parts('votive').map(m => m.material.uniforms)
  const wick = x => candles.find(c => c.wicks.value[1].x === x).amount
  assert.equal(param, wick(568))
  assert.equal(phase, wick(599.8))
  assert.equal(panel.material.stencilFuncMask, 1)
  assert.equal(panel.material.stencilRef, 0)
  assert.equal(fixture('passage').parts('altarCloth').length, 0)
  const read = (time, quiet) => {
    step(time, 531, 491, quiet)
    return [param.value, phase.value]
  }
  const warm = read(3.1)
  assert.notEqual(warm[0], warm[1])
  assert.deepEqual(read(5.7, true), warm)
  const resumed = read(5.7)
  for (const [i, value] of resumed.entries()) assert.notEqual(value, warm[i])
})
