import test from 'node:test'
import assert from 'node:assert/strict'
import { swanRack } from '../src/swan-rack.js'

test('The single stub between the skates keeps its writing hidden until read', () => {
  const back = swanRack(false, false)
  assert.equal(swanRack(false, true), back)
  assert.match(back, /swan-blank/)
  assert.doesNotMatch(back, /swan-paid|BLACK SWAN|PAID|swan-initials|playing/)
  for (const moving of [false, true]) {
    const face = swanRack(true, moving)
    assert.equal(face.includes('playing'), moving)
    assert.equal(face.includes('swan-blank'), moving)
    for (const detail of ['swan-paid', 'BLACK SWAN', 'BLADE SHOP', 'PAID', 'TO BE CALLED FOR', 'swan-initials'])
      assert.equal(face.split(detail).length, 2, detail)
  }
})

test('Two pairs stay on the hooks as the shared ticket turns, without taking focus', () => {
  for (const read of [false, true]) {
    const art = swanRack(read, true)
    assert.equal(art.match(/class="swan-boots"/g).length, 2)
    assert.equal(art.match(/href="#swan-boot"/g).length, 4)
    assert.equal(art.match(/class="swan-tag"/g).length, 1)
    assert.match(art, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(art, /<image|<button|<script|<animate/)
    for (const [, id] of art.matchAll(/(?:url\(#|href="#)([\w-]+)/g))
      assert.ok(art.includes('id="' + id + '"'), id)
  }
})
