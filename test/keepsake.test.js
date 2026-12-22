import test from 'node:test'
import assert from 'node:assert/strict'
import { items } from '../src/items.js'
import { keepsake } from '../src/keepsakes.js'

test('Each wearable, held object and keepsake has a distinct decorative illustration', () => {
  const ids = Object.keys(items)
  const icons = ids.map(keepsake)
  assert.equal(new Set(icons).size, ids.length)
  for (const id of ids) {
    const icon = keepsake(id)
    assert.match(icon, /^<svg aria-hidden="true" focusable="false"/, id)
    assert.ok(icon.endsWith('</svg>'), id)
    assert.doesNotMatch(icon, /NaN|undefined|<text|<title|href=|tabindex=|<image/, id)
  }
})

test('Empty clothing slots have no item art', () => {
  assert.equal(keepsake(null), '')
  assert.equal(keepsake(undefined), '')
  assert.equal(keepsake(''), '')
})
