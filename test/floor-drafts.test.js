import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture } from 'three'
import { drafts, floorDrafts } from '../src/drafts.js'
import { locations } from '../src/locations.js'
import { point, sin } from '../src/navigation.js'

test('A single batch lays out paper, leaves and petals with a shadow for every folded vertex', () => {
  let count = 0
  for (const [name, room] of Object.entries(locations)) {
    const scene = new Scene()
    const draw = drafts(scene, name, room, new Texture())
    if (!draw) continue
    count++
    const field = floorDrafts(name, room, () => {})
    const origin = field.debris[0]
    const near = point(origin.x, origin.z * sin)
    const start = point(origin.x - 5, origin.z * sin)
    for (const p of [start, near]) {
      draw(0.6, 1 / 30, p, false)
      field.advance(1 / 30, p)
    }
    assert.equal(scene.children.length, 1)
    const mesh = scene.children[0]
    const { position, loft } = mesh.geometry.attributes
    assert.equal(position.count, field.debris.length * 30)
    assert.equal(loft.count, position.count)
    const half = position.count / 2
    for (let i = 0; i < half; i++) {
      const j = i + half
      const h = position.getY(j)
      assert.ok(h >= 0.33)
      assert.ok(Math.abs(position.getY(i) - 0.27) < 0.00001)
      assert.ok(Math.abs(position.getX(i) - position.getX(j) - 0.41 * h - 0.21) < 0.0002)
      assert.ok(Math.abs(position.getZ(i) - position.getZ(j) - 0.27 * h - 0.23) < 0.0002)
      assert.ok(loft.getX(i) > 0 && loft.getX(i) <= 1)
      assert.ok(loft.getY(j) > 0.42 && loft.getY(j) < 1.8)
    }
    field.debris.forEach((d, i) => {
      const centre = half + 15 * i + 7
      assert.ok(Math.abs(position.getX(centre) + 512 - d.x) < 0.0002)
      assert.ok(Math.abs(position.getZ(centre) + 700 / sin - d.z) < 0.0002)
    })
  }
  assert.equal(count, 26)
})

test('A paused draft holds its airborne shape and illumination and resumes at the same place', () => {
  for (const name of ['hall', 'pears', 'lobby', 'daycare']) {
    const room = locations[name],
      scene = new Scene()
    const draw = drafts(scene, name, room, new Texture())
    const { position, loft } = scene.children[0].geometry.attributes
    const { x, z } = floorDrafts(name, room, () => {}).debris[0]
    const p = point(x, z * sin)
    draw(0.6, 1 / 30, point(x - 5, z * sin), false)
    draw(0.64, 1 / 30, p, false)
    const shape = position.array.slice(),
      light = loft.array.slice()
    draw(0.64, 0.5, p, true)
    assert.deepEqual(position.array, shape)
    assert.deepEqual(loft.array, light)
    draw(0.68, 1 / 30, p, false)
    assert.notDeepEqual(position.array, shape)
    assert.notDeepEqual(loft.array, light)
  }
})
