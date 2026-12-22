import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { ground } from '../src/navigation.js'
import { playCues } from '../src/cues.js'

function sortingHall() {
  const scene = new T.Scene()
  const room = locations.sorting
  const draw = atmosphere(scene, new T.Texture(), 'sorting', room)
  const meshes = scene.children.filter((mesh) => mesh.name.endsWith(' conveyor'))
  assert.equal(meshes.length, 1)
  const [belt] = meshes
  const step = (t, quiet = false) => draw(t, room.doors[0].arrival, { illuminate() {} }, 1, quiet)
  return { belt, step }
}

test('The guards follow the painted roller ends and the mail stays behind people', () => {
  const { belt } = sortingHall()
  const { position } = belt.geometry.attributes
  const corners = Array.from({ length: position.count }, (_, i) => {
    const { x, y } = ground(new T.Vector3().fromBufferAttribute(position, i))
    return [Math.round(x), Math.round(y)]
  })
  assert.deepEqual(corners, [
    [275, 345],
    [348, 306],
    [359, 312],
    [284, 352],
  ])
  assert.equal(belt.material.stencilWrite, true)
  assert.equal(belt.material.stencilFunc, T.EqualStencilFunc)
  assert.equal(belt.material.stencilFuncMask, 1)
  assert.equal(belt.material.stencilRef, 0)
  assert.equal(belt.material.stencilWriteMask, 0)
})

test('Each new envelope shares the roller beat and reduced motion holds the belt', () => {
  const { belt, step } = sortingHall()
  const { time, speed, phase } = belt.material.uniforms
  const position = () => time.value * speed.value + phase.value
  assert.equal(speed.value, 0.67)
  const beats = []
  for (let i = 1; i <= 1200; i++) {
    playCues('sorting', (i - 1) / 60, i / 60, (x, kind) => {
      if (kind === 'roller') {
        assert.equal(x, 281)
        step(i / 60)
        beats.push(position())
      }
    })
  }
  assert.equal(beats.length, 14)
  for (const [i, beat] of beats.entries()) {
    assert.ok(Math.abs(beat - (i + 0.28 * speed.value)) < speed.value / 60)
  }
  const last = position()
  step(22, true)
  assert.equal(position(), last)
  step(23)
  assert.ok(position() > last)
})
