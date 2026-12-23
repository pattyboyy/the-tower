import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture } from 'three'
import { tenantDirectory } from '../src/directory.js'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'

test('The directory has six hundred entries, forty-one unruled, with the name concealed until counted', () => {
  const art = tenantDirectory(false, false)
  assert.match(art, /TENANTS/)
  assert.doesNotMatch(art, /VALE|4B|catching-light/)
  const entries = [...art.matchAll(/M(\d+\.\d) (\d+)h4m3 0h\d+/g)]
  const rulings = [...art.matchAll(/M(\d+\.\d) (\d+)l\d+ [-\d.]+/g)]
  const ruled = new Set(rulings.map(([, x, y]) => [Number(x) + 1, y].join()))
  assert.equal(entries.length, 600)
  assert.equal(rulings.length, 559)
  const lines = entries.map(([, x, y]) => ruled.has([Number(x), y].join()))
  assert.equal(lines.filter((line) => !line).length, 41)
  // The entry singled out in the close-up lies between two red lines.
  assert.deepEqual(lines.slice(200, 203), [true, false, true])
})

test('The counted page keeps the impression and holds the window reflection for reduced motion', () => {
  const still = tenantDirectory(true, true)
  assert.match(still, /4B<tspan[^>]+>VALE/)
  assert.match(still, /url\(#file-dent\)/)
  assert.doesNotMatch(still, /catching-light/)
  assert.equal(tenantDirectory(true, false).replace(' catching-light', ''), still)
})

test('The directory glass borrows the landing painting, masks the porter and pauses with the rain', () => {
  const scene = new Scene()
  const plate = new Texture()
  const draw = atmosphere(scene, plate, 'landing', locations.landing)
  const glass = scene.getObjectByName('Atmosphere • directoryGlass')
  assert.equal(glass.geometry.index.count, 6)
  assert.equal(glass.material.uniforms.plate.value, plate)
  assert.equal(glass.material.stencilFuncMask, 1)
  assert.equal(glass.material.stencilRef, 0)
  const time = glass.material.uniforms.time
  const frame = (t, reduced) => draw(t, { x: 500, y: 352, h: 0 }, { illuminate() {} }, 2, reduced)
  frame(2, false)
  const start = time.value
  frame(3, true)
  assert.equal(time.value, start)
  frame(4, false)
  assert.notEqual(time.value, start)
})
