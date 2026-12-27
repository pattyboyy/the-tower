import test from 'node:test'
import assert from 'node:assert/strict'
import { tastingGlass } from '../src/tasting-glass.js'

test('Perry only shows the bead and the worn varnish after smelling the glass', () => {
  for (const poured of [false, true]) {
    const first = tastingGlass(false, poured, true)
    assert.doesNotMatch(first, /perry-bead|perry-wear|playing/)
    assert.equal(first, tastingGlass(false, poured, false))
    const still = tastingGlass(true, poured, false)
    assert.equal(still.match(/class="perry-bead"/g).length, 1)
    assert.equal(still.match(/class="perry-wear"/g).length, 1)
    assert.doesNotMatch(still, /playing/)
    assert.equal(tastingGlass(true, poured, true).replace('tasting-glass playing', 'tasting-glass'), still)
  }
})

test('The second pour adds a flute without duplicating paint definitions or narration', () => {
  for (const tasted of [false, true]) {
    for (const poured of [false, true]) {
      const art = tastingGlass(tasted, poured, true)
      assert.equal(art.match(/fill="url\(#perry-juice\)"/g).length, poured ? 2 : 1)
      const ids = [...art.matchAll(/ id="([^"]+)"/g)].map(m => m[1])
      assert.equal(new Set(ids).size, ids.length)
      for (const [, ref] of art.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref))
      assert.match(art, /aria-hidden="true" focusable="false"/)
      assert.doesNotMatch(art, /<text|<image|<script|href=|<foreignObject/)
    }
  }
})
