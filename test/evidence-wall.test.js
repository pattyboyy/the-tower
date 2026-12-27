import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { evidenceWall, developPrints, redThread } from '../src/evidence-wall.js'
import { locations } from '../src/locations.js'
import { sin } from '../src/navigation.js'

function board() {
  const uniforms = { param: { value: 0 } }
  const wall = new T.Mesh(undefined, new T.ShaderMaterial({ uniforms }))
  const maps = []
  const frame = evidenceWall(() => wall, () => {
    const pair = [new T.Texture(), new T.Texture()]
    maps.push(...pair)
    return pair
  })
  return { wall, maps, frame, progress: () => uniforms.param.value }
}

test('Following the string develops the board just once and releases both maps with the room', () => {
  const { wall, maps, frame, progress } = board()
  frame(false, 5, false)
  assert.equal(wall.visible, false)
  assert.equal(maps.length, 0)
  frame(true, 8, false)
  assert.equal(wall.visible, true)
  assert.equal(progress(), 0)
  frame(true, 9, false)
  assert.ok(progress() > 0 && progress() < 1)
  frame(true, 11, false)
  assert.equal(progress(), 1)
  frame(true, 13, false)
  assert.equal(progress(), 1)
  frame(false, 14, false)
  assert.equal(wall.visible, false)
  assert.equal(progress(), 0)
  frame(true, 16, false)
  assert.equal(progress(), 0)
  assert.equal(maps.length, 2)
  const released = new Set()
  for (const map of maps) map.addEventListener('dispose', () => released.add(map))
  wall.material.dispose()
  assert.deepEqual([...released], maps)
})

test('The clue is already clear on return and stays clear after reduced motion interrupts it', () => {
  const { frame, progress } = board()
  frame(true, 0, false)
  assert.equal(progress(), 1)
  frame(false, 1, false)
  frame(true, 2, false)
  frame(true, 2.3, true)
  assert.equal(progress(), 1)
  frame(true, 2.4, false)
  assert.equal(progress(), 1)
  frame(false, 3, true)
  frame(true, 4, true)
  assert.equal(progress(), 1)
})

test('Only Security has the board, registered to the painting and masked behind actors', () => {
  for (const name of ['gallery', 'security']) {
    const scene = new T.Scene()
    const draw = atmosphere(scene, new T.Texture(), name, locations[name])
    const wall = scene.getObjectByName('Atmosphere \u2022 evidence')
    if (name === 'gallery') {
      assert.equal(wall, undefined)
      continue
    }
    draw(1, locations[name].doors[0].arrival, { illuminate() {} }, 1, false, { chairKnown: true })
    assert.equal(wall.visible, false)
    assert.equal(wall.material.uniforms.sheet.value, null)
    assert.equal(wall.material.stencilFunc, T.EqualStencilFunc)
    assert.equal(wall.material.stencilRef, 0)
    const pos = wall.geometry.attributes.position
    for (const [i, [x, y]] of [[421.5, 168], [595, 168], [595, 362.3], [421.5, 362.3]].entries()) {
      assert.ok(Math.abs(pos.getX(i) + 512 - x) < 0.001)
      assert.ok(Math.abs(pos.getZ(i) * sin + 700 - y) < 0.001)
    }
  }
})

test('Only a discovered wall develops the three close-ups, with a single trace on first search', () => {
  for (const animate of [false, true]) {
    const blurred = redThread(false, animate)
    assert.doesNotMatch(blurred, /dag-prints|<canvas|playing/)
    const prints = redThread(true, animate)
    assert.equal(prints.includes('dag-wall playing'), animate)
    assert.equal(prints.match(/<canvas /g)?.length, 3)
    assert.match(prints, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(prints, /<image|<script|onload=/i)
  }
  // The written description must still work without a canvas context.
  developPrints({ querySelectorAll: () => [{ getContext: () => null }] })
})
