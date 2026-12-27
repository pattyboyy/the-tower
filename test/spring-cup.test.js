import test from 'node:test'
import assert from 'node:assert/strict'
import { springCup } from '../src/spring-cup.js'

test('Only looking closer reveals the chip, and a return keeps the loupe still', () => {
  const first = springCup(false, false)
  assert.equal(springCup(false, true), first)
  assert.doesNotMatch(first, /spring-lens|spring-view|playing|spring-chip/)
  const close = springCup(true, true)
  assert.match(close, /class="spring-cup playing"/)
  assert.match(close, /class="spring-view" href="#spring-still"/)
  assert.match(close, /class="spring-chip"/)
  assert.equal(close.replace('spring-cup playing', 'spring-cup'), springCup(true, false))
})

test('The loupe magnifies the same china and springs using local decorative shapes', () => {
  for (const seen of [false, true]) {
    const art = springCup(seen, false)
    assert.match(art, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(art, /<text|<image|<button|<script|<animate|NaN/)
    assert.equal(art.match(/href="#spring-still"/g).length, seen ? 2 : 1)
    assert.ok(art.match(/href="#coil"/g).length >= 10)
    for (const [, id] of art.matchAll(/(?:url\(#|href="#)([\w-]+)/g)) {
      assert.ok(art.includes('id="' + id + '"'), id)
    }
  }
})
