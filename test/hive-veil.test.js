import test from 'node:test'
import assert from 'node:assert/strict'
import { hiveVeil } from '../src/hive-veil.js'

test('The hat hangs on the hook until borrowed, then the veil falls across the same window', () => {
  const hook = hiveVeil(false, true)
  const worn = hiveVeil(true, true)
  assert.match(hook, /class="hive-hat"/)
  assert.doesNotMatch(hook, /class="veil-view"|playing/)
  assert.doesNotMatch(worn, /class="hive-hat"/)
  assert.match(worn, /class="hive-veil playing"/)
  assert.match(worn, /class="veil-view"/)
  const quiet = hiveVeil(true, false)
  assert.equal(quiet, worn.replace(' playing', ''))
})

test('The veil is decorative, self-contained and has no missing paint references', () => {
  for (const borrowed of [false, true]) {
    const svg = hiveVeil(borrowed, false)
    assert.match(svg, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(svg, /<(image|text|foreignObject|script)\b|href="(?!#)/)
    const ids = Array.from(svg.matchAll(/ id="([^"]+)"/g), (m) => m[1])
    assert.equal(new Set(ids).size, ids.length)
    for (const [, ref] of svg.matchAll(/(?:url\(#|href="#)([\w-]+)/g)) assert.ok(ids.includes(ref), ref)
    assert.match(svg, /fill="url\(#hive-cedar\)"/)
  }
})
