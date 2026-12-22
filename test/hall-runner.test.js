import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { sin } from '../src/navigation.js'
import { drafts } from '../src/drafts.js'

test('Hall runner follows the painted hem underneath the door light, headlamps and loose slips', () => {
  const scene = new Scene(),
    plate = new Texture()
  atmosphere(scene, plate, 'hall', locations.hall)
  drafts(scene, 'hall', locations.hall, plate)
  const find = (key) => scene.children.find((obj) => obj.name.endsWith(key))
  const cloth = find('hallRunner')
  assert.ok(cloth)
  const { geometry, material } = cloth
  assert.equal(material.uniforms.plate.value, plate)
  assert.equal(material.forceSinglePass, true)
  assert.equal(material.depthWrite, false)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  for (const name of ['strip', 'headlights', 'Loose slips']) assert.ok(cloth.renderOrder < find(name).renderOrder)
  const { position, uv } = geometry.attributes
  assert.equal(position.count, 4)
  for (let i = 0; i < position.count; i++) {
    const { x, y, z } = new Vector3().fromBufferAttribute(position, i)
    const along = uv.getX(i),
      across = uv.getY(i)
    assert.equal(y, 0)
    assert.ok(Math.abs(x + 512 - (94 + 724 * along + 64 * across)) < 0.02)
    assert.ok(Math.abs(z * sin + 700 - (565 - 339 * along + 30 * across)) < 0.02)
  }
})
