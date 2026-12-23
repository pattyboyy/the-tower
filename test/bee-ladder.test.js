import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { beeLadder } from '../src/bee-ladder.js'
import { locations } from '../src/locations.js'
import { cos, ground, point } from '../src/navigation.js'

test('The bee flights are confined to the two ends of the ladder', () => {
  const scene = new T.Scene()
  for (const room of Object.keys(locations)) {
    if (room === 'beekeeper' || room === 'greenhouse') continue
    assert.equal(beeLadder(scene, room, locations[room].playerScale), undefined)
  }
  assert.equal(scene.children.length, 0)
})

for (const [room, x, y] of [
  ['beekeeper', 244, 438],
  ['greenhouse', 275, 549],
]) {
  test(`The bees at ${room} land, lift off and leave the fitting clear`, () => {
    const scene = new T.Scene()
    const scale = locations[room].playerScale
    const draw = beeLadder(scene, room, scale, new T.Texture(), new T.Vector2(1024, 1024))
    const [bees] = scene.children
    assert.equal(scene.children.length, 1)
    assert.equal(bees.material.stencilFunc, T.EqualStencilFunc)
    assert.equal(bees.material.stencilRef, 0)
    assert.equal(bees.material.stencilWriteMask, 0)
    const { position, flight } = bees.geometry.attributes
    const count = position.count / 2
    const perches = new Set()
    const airborne = new Set()
    const hidden = new Set()
    const last = []
    const v = new T.Vector3()
    for (let frame = 0; frame <= 720; frame++) {
      draw(frame / 60, 2)
      let visible = 0
      for (let i = 0; i < count; i++) {
        const body = count + i
        const bee = ground(v.fromBufferAttribute(position, body))
        const contact = ground(v.fromBufferAttribute(position, i))
        assert.equal(contact.h, 0)
        assert.ok(Math.abs(bee.y + cos * bee.h - contact.y) < 0.001)
        assert.ok(Math.abs(bee.x + 0.19 * bee.h - contact.x) < 0.001)
        if (last[i]) assert.ok(Math.hypot(bee.x - last[i].x, bee.y - last[i].y) < 4 * scale)
        last[i] = bee
        const opacity = flight.getZ(body)
        if (opacity === 0) hidden.add(i)
        if (opacity < 0.5) continue
        visible++
        assert.ok(Math.hypot(bee.x - x, bee.y - y) > 6 * scale)
        if (bee.h < 0.2 * scale && flight.getY(body) === 0) perches.add(i)
        if (bee.h > 8 * scale && flight.getY(body) > 0) airborne.add(i)
      }
      assert.ok(visible > 0)
    }
    for (const state of [perches, airborne, hidden]) assert.equal(state.size, count)
  })

  test(`Reduced motion holds wings, shadows and flight in ${room} while zoom stays live`, () => {
    const scene = new T.Scene()
    const draw = atmosphere(scene, new T.Texture(), room, locations[room])
    const { geometry, material } = scene.getObjectByName('Bee ladder')
    const { position, flight } = geometry.attributes
    const player = { illuminate() {} }
    draw(2, point(x, y), player, 1, false)
    const pose = flight.array.slice()
    const bodies = position.array.slice()
    draw(5, point(x + 20, y), player, 2, true)
    assert.equal(material.uniforms.pixels.value, 2 * locations[room].playerScale)
    assert.deepEqual(flight.array, pose)
    assert.deepEqual(position.array, bodies)
    draw(5.1, point(x + 20, y), player, 2, false)
    assert.notDeepEqual(flight.array, pose)
    assert.notDeepEqual(position.array, bodies)
  })
}
