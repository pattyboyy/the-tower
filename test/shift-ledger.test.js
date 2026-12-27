import assert from 'node:assert/strict'
import test from 'node:test'
import { shiftLedger } from '../src/shift-ledger.js'

test('Inward-facing books hide the marked ledger until Elias pulls it free', () => {
  const shelf = shiftLedger(false, false)
  assert.equal(shiftLedger(false, true), shelf)
  assert.doesNotMatch(shelf, /ledger-red|playing/)
  const opened = shiftLedger(true, true)
  assert.match(opened, /class="shift-ledger playing"/)
  assert.equal(opened.match(/class="ledger-red"/g)?.length, 1)
  assert.equal(shiftLedger(true, false), opened.replace('shift-ledger playing', 'shift-ledger'))
})

test('The bookcase illustration leaves the story and controls to the conversation', () => {
  for (const read of [false, true]) {
    const art = shiftLedger(read, true)
    assert.match(art, /^<svg [^>]*aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(art, /<(?:text|title|a|button|image)\b|undefined|NaN/)
    const ids = [...art.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
    assert.equal(ids.length, new Set(ids).size)
    for (const [, id] of art.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id))
  }
})
