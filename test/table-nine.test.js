import test from 'node:test'
import assert from 'node:assert/strict'
import { tableNine } from '../src/table-nine.js'

test('Only turning the card reveals ten ticks, an open line and the lipstick', () => {
  const front = tableNine(false, false)
  assert.equal(tableNine(false, true), front)
  assert.match(front, /RESERVED/)
  assert.match(front, /2 . 22:00/)
  assert.doesNotMatch(front, /vale-tick|vale-rouge|vale-reverse|playing/)
  for (const moving of [false, true]) {
    const back = tableNine(true, moving)
    const rows = back.split('class="vale-entry"').slice(1)
    assert.equal(rows.length, 11)
    for (const [i, row] of rows.entries()) {
      assert.match(row, /Vale 2/)
      assert.equal(row.includes('vale-tick'), i < 10)
    }
    assert.equal(back.match(/class="vale-rouge"/g).length, 1)
    assert.equal(back.includes('playing'), moving)
    assert.equal(back.includes('RESERVED'), moving)
  }
})

test('Two cups stay on the table throughout the turn, with only one full', () => {
  for (const seen of [false, true]) {
    const art = tableNine(seen, true)
    assert.equal(art.match(/href="#vale-setting"/g).length, 2)
    assert.equal(art.split('fill="url(#vale-brew)"').length, 2)
    assert.match(art, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(art, /<image|<button|<script|<animate/)
    for (const [, id] of art.matchAll(/(?:url\(#|href="#)([\w-]+)/g))
      assert.ok(art.includes('id="' + id + '"'), id)
  }
})
