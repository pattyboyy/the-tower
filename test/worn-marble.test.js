import test from 'node:test'
import assert from 'node:assert/strict'
import { wornMarble } from '../src/worn-marble.js'

test('The marble holds two hollows until both boots settle into the same outlines', () => {
  const empty = wornMarble(false, true)
  const worn = wornMarble(true, true)
  assert.doesNotMatch(empty, /marble-step|playing/)
  assert.match(worn, /class="worn-marble playing"/)
  assert.equal(worn.match(/class="marble-step"/g).length, 2)
  const outlines = (svg, paint) => Array.from(
    svg.matchAll(/<path d="([^"]+)" fill="url\(#marble-(wear|calf)\)"/g),
  ).filter((m) => m[2] === paint).map((m) => m[1])
  const hollows = outlines(empty, 'wear')
  assert.equal(hollows.length, 2)
  assert.deepEqual(outlines(worn, 'calf'), hollows)
  assert.equal(wornMarble(true, false), worn.replace(' playing', ''))
})

test('The marble is decorative, self-contained and has no missing paint references', () => {
  for (const stood of [false, true]) {
    const svg = wornMarble(stood, false)
    assert.match(svg, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(svg, /<(image|text|foreignObject|script)\b|href="(?!#)/)
    const ids = Array.from(svg.matchAll(/ id="([^"]+)"/g), (m) => m[1])
    assert.equal(new Set(ids).size, ids.length)
    for (const [, ref] of svg.matchAll(/(?:url\(#|href="#)([\w-]+)/g)) assert.ok(ids.includes(ref), ref)
    assert.match(svg, /fill="url\(#marble-slab\)"/)
  }
})
