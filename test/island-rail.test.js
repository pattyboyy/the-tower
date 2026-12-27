import test from 'node:test'
import assert from 'node:assert/strict'
import { islandRail } from '../src/island-rail.js'

test('The switch on the Horizon Tank rail throws once and stays up on a return visit', () => {
  const off = islandRail(false, false)
  assert.equal(off, islandRail(false, true))
  assert.match(off, /class="isle-handle" transform="translate\(0 49\)"/)
  assert.doesNotMatch(off, /playing|isle-sweep|isle-lit/)
  for (const moving of [false, true]) {
    const on = islandRail(true, moving)
    assert.match(on, /class="isle-handle" transform="translate\(0 -49\)"/)
    assert.match(on, /class="isle-lit"/)
    assert.equal(on.includes('playing'), moving)
    assert.equal(on.includes('isle-sweep'), moving)
    if (moving) assert.match(on, /clip-path="url\(#isle-edge\)"/)
  }
})

test('The brass plate keeps the inscription and leaves the action to the dialogue', () => {
  for (const lit of [false, true]) {
    const art = islandRail(lit, true)
    assert.match(art, /THE ISLAND LIGHT/)
    assert.match(art, /AFTER A PHOTOGRAPH/)
    assert.match(art, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(art, /<image|<button|<script|<animate/)
    for (const [, id] of art.matchAll(/(?:url\(#|href="#)([\w-]+)/g))
      assert.ok(art.includes('id="' + id + '"'), id)
  }
})
