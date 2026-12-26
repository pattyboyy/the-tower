import assert from 'node:assert/strict'
import test from 'node:test'
import { organMittens } from '../src/organ-mittens.js'

test('The first view shows the keyboard without revealing the worn thumb or orange stitches', () => {
  const first = organMittens(false, false)
  assert.match(first, /loft-keys/)
  assert.doesNotMatch(first, /orange-darn|worn-thumb|inspected|playing/)
  assert.equal(first, organMittens(false, true))
  const inspected = organMittens(true, true)
  assert.match(inspected, /inspected playing/)
  for (const detail of ['orange-darn', 'worn-thumb']) {
    assert.equal(inspected.split(detail).length, 2)
  }
})

test('A second look or reduced motion goes straight to the mending without replaying the zoom', () => {
  const still = organMittens(true, false)
  assert.equal(still, organMittens(true, true).replace(' playing', ''))
  assert.match(still, /aria-hidden="true" focusable="false"/)
  for (const [, id] of still.matchAll(/url\(#([^)]+)\)/g)) {
    assert.equal(still.split('id="' + id + '"').length, 2)
  }
})
