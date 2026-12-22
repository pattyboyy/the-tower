import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, EqualStencilFunc } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { point } from '../src/navigation.js'
import { locations } from '../src/locations.js'

function apartment() {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'apartment', locations.apartment)
  const paper = scene.children.find((mesh) => mesh.name.endsWith(' napkin'))
  const visitor = point(387, 773)
  const step = (time, tableRead, reduced = false) => {
    draw(time, visitor, { illuminate() {} }, 2, reduced, { tableRead })
    return paper.material.uniforms.param.value
  }
  return { paper, step }
}

test('The folded napkin hides the score until the table action, then eases open once', () => {
  const { step, paper } = apartment()
  const { music } = paper.material.uniforms
  assert.equal(step(1, false), 0)
  assert.equal(step(5, false), 0)
  assert.equal(music.value, null)
  assert.equal(step(6, true), 0)
  const ink = music.value
  const moving = step(6.5, true)
  assert.ok(moving > 0 && moving < 1)
  assert.ok(step(7, true) > moving)
  assert.equal(step(7.4, true), 1)
  assert.equal(step(34, true), 1)
  assert.equal(step(35, false), 0)
  assert.equal(step(36, true), 0)
  assert.equal(music.value, ink)
  let disposed = false
  ink.addEventListener('dispose', () => (disposed = true))
  paper.material.dispose()
  assert.ok(disposed)
})

test('Returning to dinner restores the open paper and the player masks the tabletop', () => {
  const { step, paper } = apartment()
  step(0, undefined)
  assert.equal(step(1, true), 1)
  assert.equal(paper.material.stencilFunc, EqualStencilFunc)
  assert.equal(paper.material.stencilFuncMask, 1)
  assert.equal(paper.material.stencilRef, 0)
  const ink = paper.material.uniforms.music.value
  const { data, width, height } = ink.image
  assert.equal(data.length, width * height)
  assert.ok(ink.generateMipmaps)
  const pixels = [0, 0, 0, 0]
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (data[y * width + x] < 128) continue
      assert.ok(x > 0 && y > 0 && x < width - 1 && y < height - 1)
      pixels[+(x >= width / 2) + 2 * (y >= height / 2)]++
    }
  assert.ok(pixels.every((n) => n > 200))
})

test('Reduced motion freezes steam and settles the napkin without replay on resuming', () => {
  const { paper, step } = apartment()
  const clock = paper.material.uniforms.time
  assert.equal(step(2, false), 0)
  step(3, true)
  assert.equal(step(3.2, true, true), 1)
  assert.equal(step(9, true, true), 1)
  assert.equal(clock.value, 3)
  assert.equal(step(10, true), 1)
  assert.equal(step(11, false, true), 0)
  assert.equal(step(12, true, true), 1)
})
