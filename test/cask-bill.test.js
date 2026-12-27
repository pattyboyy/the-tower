import test from 'node:test'
import assert from 'node:assert/strict'
import { caskBill } from '../src/cask-bill.js'

test('The firkin holds three inverted glasses until Olaf opens the barrel and sets down his lamp', () => {
  const before = caskBill(false, false, false)
  assert.equal(before, caskBill(false, true, false))
  assert.equal(before.match(/fill="url\(#cask-glass\)"/g).length, 3)
  assert.doesNotMatch(before, /cask-lamp|cask-tap|cask-signatures|BROACHED|playing/)
  const after = caskBill(false, true, true)
  assert.match(after, /class="cask-lamp"/)
  assert.match(after, /class="cask-tap"/)
  assert.doesNotMatch(after, /fill="url\(#cask-glass\)"|cask-signatures|BROACHED|playing/)
})

test('Reading the bill reveals eight marks once and leaves the ninth line blank', () => {
  for (const motion of [true, false]) {
    const bill = caskBill(true, motion, false)
    assert.equal(bill, caskBill(true, motion, true))
    assert.match(bill, /NOT TO BE BROACHED/)
    assert.match(bill, /TILL THE DISPUTE ENDS/)
    assert.equal(bill.match(/translate\([\d.]+ 159\)/g).length, 8)
    const ruled = bill.match(/<path d="M68 186([^"]+)"/)[1]
    assert.equal(ruled.match(/[lh]36/g).length, 9)
    assert.equal(bill.includes('playing'), motion)
    assert.equal(bill.includes('class="cask-shine"'), motion)
    assert.match(bill, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(bill, /cask-lamp|cask-tap|<image|<script|<foreignObject/)
  }
})

test('The lantern and the glass reflections use only local SVG definitions', () => {
  for (const read of [false, true]) {
    for (const tapped of [false, true]) {
      const bill = caskBill(read, true, tapped)
      const ids = Array.from(bill.matchAll(/ id="([^"]+)"/g), (match) => match[1])
      assert.equal(new Set(ids).size, ids.length)
      for (const [, ref] of bill.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), ref)
    }
  }
})
