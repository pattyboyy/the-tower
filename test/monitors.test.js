import assert from 'node:assert/strict'
import test from 'node:test'
import { Scene, Texture, EqualStencilFunc } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { monitors } from '../src/monitors.js'

function office() {
  const scene = new Scene()
  const room = locations.security
  const render = atmosphere(scene, new Texture(), 'security', room)
  const screens = scene.children.filter((m) => m.name === 'Atmosphere • crt')
  const spill = scene.getObjectByName('Atmosphere • consoleGlow')
  const tick = (t, reduced) => render(t, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
  return { scene, screens, spill, tick }
}

test('Both keyboards follow their own low monitor and stop with the picture', () => {
  const { screens, spill, tick } = office()
  assert.equal(screens.length, 11)
  const light = spill.material.uniforms
  for (const m of [...screens, spill]) {
    assert.equal(m.material.stencilFunc, EqualStencilFunc)
    assert.equal(m.material.stencilFuncMask, 1)
    assert.equal(m.material.stencilWriteMask, 0)
    assert.equal(m.material.uniforms.time, light.time)
    assert.equal(m.material.uniforms.speed.value, light.speed.value)
  }
  assert.equal(light.param.value, screens[8].material.uniforms.phase.value)
  assert.equal(light.phase.value, screens[10].material.uniforms.phase.value)
  assert.notEqual(light.param.value, light.phase.value)
  tick(4, false)
  tick(7, true)
  assert.equal(light.time.value, 4)
  tick(8, false)
  assert.equal(light.time.value, 8)
})

test('Four distinct recordings stay on their designated screens and wrap within the atlas', (t) => {
  const { scene, screens } = office()
  const canvas = { width: 960, height: 660 }
  const camera = monitors(canvas)
  const sheets = []
  const previous = globalThis.document
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  globalThis.document = {
    createElement() {
      const frames = []
      const sheet = { getContext: () => ({ drawImage: (...args) => frames.push(args) }), frames }
      sheets.push(sheet)
      return sheet
    },
  }
  for (const [index, name] of ['hall', 'lobby', 'gallery', 'apartment'].entries()) {
    camera.enter({ name })
    camera.sample(0, true)
    const count = index === 3 ? 18 : index + 1
    for (let i = 0; i < count; i++) camera.sample(1 + i / 4, false)
    assert.equal(sheets[index].frames.length, count)
    for (const [source, , , , , x, y, w, h] of sheets[index].frames) {
      assert.equal(source, canvas)
      assert.ok(x >= 0 && y >= 0 && x + w <= sheets[index].width && y + h <= sheets[index].height)
    }
  }
  camera.enter({ name: 'security', scene })
  const replays = screens.map((m) => m.material.uniforms)
  assert.deepEqual(replays.map((u) => u.reelSize.value), [0, 0, 0, 3, 0, 16, 1, 0, 2, 0, 0])
  for (const [i, slot] of [6, 8, 3, 5].entries()) {
    assert.equal(replays[slot].replay.value.image, sheets[i])
    assert.equal(replays[slot].first.value, slot === 5 ? 2 : 0)
    assert.ok(screens[slot].renderOrder < -2)
  }
})

test('The low desk screen holds a single crop of the porter and restores its corridor', (t) => {
  const { scene, screens } = office()
  const canvas = { width: 960, height: 660 }
  const camera = monitors(canvas)
  const draws = []
  const previous = globalThis.document
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ drawImage: (...args) => draws.push(args) }) }),
  }
  camera.enter({ name: 'security', scene })
  const desk = screens[10].material.uniforms
  camera.showPorter(true, 512, 512, 2)
  const still = desk.replay.value
  assert.ok(still.isCanvasTexture)
  assert.equal(desk.reelSize.value, 1)
  assert.equal(desk.first.value, 0)
  for (let i = 0; i < 60; i++) camera.showPorter(true, 200, 300, 1.5)
  assert.equal(draws.length, 1)
  assert.equal(draws[0][0], canvas)
  assert.deepEqual(draws[0].slice(3), [230, 230, 0, 0, 96, 96])
  for (const other of screens.slice(0, 10)) assert.equal(other.material.uniforms.reelSize.value, 0)
  camera.showPorter(false)
  assert.equal(desk.replay.value, null)
  assert.equal(desk.reelSize.value, 0)
  camera.showPorter(true, 959, 659, 10)
  assert.equal(desk.replay.value, still)
  assert.deepEqual(draws[1].slice(1, 5), [300, 0, 660, 660])
  camera.enter({ name: 'gallery' })
  assert.equal(desk.replay.value, null)
})
