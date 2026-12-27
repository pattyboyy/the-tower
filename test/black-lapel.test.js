import test from 'node:test'
import assert from 'node:assert/strict'
import { blackLapel } from '../src/black-lapel.js'

test('Searching the jacket reveals the name and a single unreturned slip', () => {
  const closed = blackLapel(false, false)
  assert.equal(blackLapel(false, true), closed)
  assert.doesNotMatch(closed, /LILJA|MINUTE|CUP|RETURNED|bureau-slip|playing/)
  for (const motion of [true, false]) {
    const open = blackLapel(true, motion)
    assert.equal(open.match(/class="bureau-slip"/g).length, 1)
    for (const label of ['T. LILJA', 'ONE (1) MINUTE', 'PURPOSE: CUP', 'RETURNED'])
      assert.equal(open.split('>' + label + '</text>').length, 2)
    assert.equal(open.includes('playing'), motion)
  }
})

test('The lapel is decorative and uses only local shapes on both visits', () => {
  for (const seen of [false, true]) {
    const art = blackLapel(seen, true)
    assert.match(art, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(art, /<image|<button|<script|<animate/)
    for (const [, id] of art.matchAll(/(?:url\(#|href="#)([\w-]+)/g))
      assert.ok(art.includes('id="' + id + '"'), id)
  }
})
