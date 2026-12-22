import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, EqualStencilFunc } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { firstTape } from '../src/firsttape.js'
import { point, upper } from '../src/navigation.js'
import { locations } from '../src/locations.js'

function apartment() {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'apartment', locations.apartment)
  const tv = scene.children.find((m) => m.name.endsWith(' recital'))
  const observer = point(404, 851)
  const sample = (t, tvRead, reduced = false) => {
    draw(t, observer, { illuminate() {} }, 2, reduced, { tvRead })
    const { amount, time, param, tint } = tv.material.uniforms
    return { power: amount.value, t: time.value, play: param.value, color: tint.value.toArray() }
  }
  return { tv, sample }
}

test('Inserting the cassette dips the screen once, then brings up warm recital light', () => {
  const { tv, sample } = apartment()
  assert.equal(tv.material.stencilFunc, EqualStencilFunc)
  assert.equal(tv.material.stencilFuncMask, 1)
  assert.equal(tv.material.stencilRef, 0)
  const snow = sample(1, false)
  assert.equal(snow.play, 0)
  assert.ok(snow.color[2] > snow.color[0])
  assert.deepEqual(sample(1, true), snow)
  const dark = sample(1.38, true)
  assert.ok(dark.power > 0 && dark.power < snow.power * 0.24)
  const picture = sample(2.3, true)
  assert.equal(picture.play, 1)
  assert.ok(picture.color[0] > picture.color[2])
  assert.ok(picture.power > dark.power * 4)
  for (let i = 0; i < 180; i++) assert.ok(sample(3 + i / 30, true).power > 0.52)
  assert.equal(sample(12, false).play, 0)
})

test('A saved tape starts in playback. Reduced motion holds both the light and its reflection', () => {
  const { sample } = apartment()
  assert.equal(sample(2, true).play, 1)
  assert.ok(sample(2.38, true).power > 0.5)
  const playing = sample(3, false)
  const snow = sample(4, false, true)
  assert.deepEqual(snow, playing)
  assert.deepEqual(sample(7, false, true), snow)
  sample(8, true)
  assert.ok(sample(8.38, true).power < 0.2)
  const still = sample(8.4, true, true)
  assert.equal(still.play, 1)
  assert.deepEqual(sample(8.5, true, true), still)
  assert.ok(sample(8.51, true).power > 0.5)
  assert.deepEqual(sample(10, true), apartment().sample(10, true))
})

test('The actor and the varnish share the picture colour, with the back and upper floor in shade', () => {
  const lights = []
  const u = apartment().tv.material.uniforms
  const step = firstTape(
    () => ({ material: { uniforms: u } }),
    () => [],
    lights,
  )
  const [lamp] = lights
  for (const [known, time] of [
    [false, 1],
    [true, 2],
    [true, 2.56],
    [true, 3.4],
  ]) {
    step(known, time, false, point(404, 851))
    assert.equal(lamp.transmission, 1)
    assert.equal(lamp.intensity, u.amount)
    assert.deepEqual(lamp.color.clone().convertLinearToSRGB(), u.tint.value)
    assert.deepEqual(u.watcher.value.toArray(), [404, 851])
  }
  step(true, 4, false, point(321, 902))
  assert.equal(lamp.transmission, 0)
  step(true, 5, false, point(404, 851, upper))
  assert.equal(lamp.transmission, 0)
})
