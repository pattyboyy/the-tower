import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, Vector3 } from 'three'
import { locations } from '../src/locations.js'
import { atmosphere } from '../src/atmosphere.js'
import { ground, point } from '../src/navigation.js'

function table(room = 'laundry') {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), room, locations[room])
  const pages = scene.children.filter((m) => m.name.endsWith(' newsprint'))
  assert.equal(pages.length, 2)
  const step = (time, p = point(550, 596), reduced = false) =>
    draw(time, p, { illuminate() {} }, 1, reduced)
  return { scene, pages, step }
}

test('The newspapers stay pinned to the painting and bend without stretching the printed columns', () => {
  checkFolds('laundry')
})

test('The pasted clippings lift on the draught while the top edges stay on the partition', () => {
  checkFolds('collector')
  const { pages, step } = table('collector')
  step(13.86)
  assert.ok(pages.every((page) => page.visible))
  step(14, point(312, 506), true)
  assert.ok(pages.every((page) => !page.visible))
})

test('The window light on the quilt pauses with the draught and leaves the porter clear', () => {
  const { scene, step } = table('collector')
  const quilt = scene.getObjectByName('Atmosphere • windowQuilt')
  const { uniforms, stencilRef, stencilFuncMask } = quilt.material
  assert.equal(stencilRef, 0)
  assert.equal(stencilFuncMask, 1)
  assert.equal(uniforms.phase.value, 0)
  assert.equal(uniforms.speed.value, 1)
  const aisle = point(370, 552)
  step(13.41, aisle)
  assert.equal(uniforms.time.value, 13.41)
  step(15.4, aisle, true)
  assert.equal(uniforms.time.value, 13.41)
  step(16, aisle)
  assert.equal(uniforms.time.value, 16)
})

test('The amber shade picks up the passing light and holds its reflection with motion reduced', () => {
  const { scene, step } = table('collector')
  const shade = scene.getObjectByName('Atmosphere \u2022 readingShade')
  const { uniforms, stencilRef, stencilFuncMask, stencilWriteMask } = shade.material
  assert.equal(stencilRef, 0)
  assert.equal(stencilFuncMask, 1)
  assert.equal(stencilWriteMask, 0)
  assert.equal(shade.geometry.index.count, 6)
  const light = scene.children.find(
    (m) => m.name.endsWith(' lamp') && m.material.uniforms.amount === uniforms.param,
  )
  assert.ok(light)
  const aisle = point(370, 552)
  step(0.49, aisle)
  const bright = uniforms.param.value
  assert.ok(bright > 0.25)
  step(6, aisle, true)
  assert.equal(uniforms.param.value, bright)
  step(6.1, aisle)
  assert.ok(uniforms.param.value < 0.001)
})

test('All four dark screens share the window light clock and track the porter in reduced motion', () => {
  const { scene, step } = table('collector')
  const glass = scene.getObjectByName('Atmosphere • cabinetGlass')
  const quilt = scene.getObjectByName('Atmosphere • windowQuilt')
  const { uniforms, stencilFuncMask, stencilRef, stencilWriteMask } = glass.material
  assert.equal(uniforms.time, quilt.material.uniforms.time)
  assert.equal(uniforms.plate.value, quilt.material.uniforms.plate.value)
  assert.equal(glass.geometry.attributes.position.count, 16)
  assert.equal(glass.geometry.index.count, 24)
  assert.equal(stencilFuncMask, 1)
  assert.equal(stencilRef, 0)
  assert.equal(stencilWriteMask, 0)
  step(13.43, point(230, 460))
  assert.deepEqual(uniforms.contactPoint.value.toArray(), [230, 460])
  step(14.11, point(288, 392), true)
  assert.deepEqual(uniforms.contactPoint.value.toArray(), [288, 392])
  assert.equal(uniforms.time.value, 13.43)
  step(15.5, point(266, 410))
  assert.equal(uniforms.time.value, 15.5)
})

test('The hallway piles keep the painted creases pinned as the corner of each page rises', () => {
  checkFolds('hall')
})

test('Each end of the hall responds to nearby steps, settles under a boot and honours reduced motion', () => {
  for (const [index, x, y, direction] of [[0, 803, 236, -1], [1, 116, 572, 1]]) {
    const { pages, step } = table('hall')
    const here = point(x + direction * 65, y)
    step(6)
    step(6.2, here)
    step(6.92, here)
    const page = pages[index]
    assert.ok(page.visible && !pages[1 - index].visible)
    const { rise } = page.geometry.attributes
    assert.ok(Math.max(...rise.array) > 5)
    step(7, point(x, y))
    assert.ok(!page.visible)
    step(7.2, here, true)
    assert.ok(pages.every(m => !m.visible))
    step(7.3, here)
    assert.ok(!page.visible)
  }
})

function checkFolds(room) {
  const { pages, step } = table(room)
  const a = new Vector3(), b = new Vector3()
  const peaks = [0, 0]
  for (const page of pages) {
    assert.equal(page.material.stencilFuncMask, 1)
    assert.equal(page.material.stencilWriteMask, 0)
    const { position, printPoint } = page.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      const p = ground(a.fromBufferAttribute(position, i))
      assert.ok(Math.abs(printPoint.getX(i) - p.x) < .0001)
      assert.ok(Math.abs(printPoint.getY(i) - p.y) < .0001)
    }
  }
  for (let frame = 0; frame <= 180; frame++) {
    step(frame / 30)
    for (const [index, mesh] of pages.entries()) {
      if (!mesh.visible) continue
      const { position, uv, rise } = mesh.geometry.attributes
      const count = position.count / 2
      let stride = 0
      while (uv.getY(stride) === 0) stride++
      const length = (k) => a.fromBufferAttribute(position, k).distanceTo(b.fromBufferAttribute(position, k - stride))
      for (let i = 0; i < count; i++) {
        if (i < stride) {
          assert.ok(a.fromBufferAttribute(position, i).equals(b.fromBufferAttribute(position, i + count)))
        } else {
          assert.ok(Math.abs(length(i + count) - length(i)) < .0004)
        }
        peaks[index] = Math.max(peaks[index], rise.getX(i + count))
      }
    }
  }
  for (const peak of peaks) assert.ok(peak > 5 && peak < 15, String(peak))
  assert.ok(pages.every((m) => !m.visible))
}

test('A passing porter lifts the near corner first from either direction and the papers settle again', () => {
  for (const side of [0, 1]) {
    const { pages, step } = table()
    const p = side ? point(449, 518) : point(386, 482)
    step(4)
    step(4.2, p)
    step(4.5, p)
    assert.equal(pages[side].visible, true)
    assert.equal(pages[1 - side].visible, false)
    step(5.1, p)
    assert.ok(pages.every((m) => m.visible))
    step(6.6, p)
    assert.ok(pages.every((m) => !m.visible))
  }
})

test('Reduced motion leaves the original newsprint uncovered, even mid-lift', () => {
  const { pages, step } = table()
  step(.8)
  assert.ok(pages.every((m) => m.visible))
  step(1, point(449, 518), true)
  step(5, point(386, 482), true)
  assert.ok(pages.every((m) => !m.visible))
  step(5.1, point(386, 482))
  assert.ok(pages.every((m) => !m.visible))
})

test('The eighth-floor papers lift in sequence, preserving the creases and printed columns', () => {
  checkFolds('landing')
  const { pages, step } = table('landing')
  step(1.37)
  assert.deepEqual(pages.map(page => page.visible), [true, false])
  step(2.2)
  assert.ok(pages[1].visible)
  step(5.4)
  assert.ok(pages.every(page => !page.visible))
})

test('A dash past the east runner lifts the nearest leaf and pausing cancels its wake', () => {
  const { pages, step } = table('landing')
  step(6, point(520, 444))
  const passing = point(583, 432)
  step(6.4, passing)
  step(7.1, passing)
  assert.deepEqual(pages.map(page => page.visible), [true, false])
  assert.ok(Math.max(...pages[0].geometry.attributes.rise.array) > 5)
  step(7.14, point(608, 427))
  assert.ok(pages.every(page => page.visible))
  step(7.2, passing, true)
  assert.ok(pages.every(page => !page.visible))
  step(7.3, passing)
  assert.ok(pages.every(page => !page.visible))
})
