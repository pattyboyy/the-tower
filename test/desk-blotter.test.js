import assert from 'node:assert/strict'
import test from 'node:test'
import { deskBlotter } from '../src/desk-blotter.js'

test('The signed impression is absent until the porter lifts the green sheets', () => {
  const first = deskBlotter(false, false)
  assert.match(first, /blotter-pen/)
  assert.doesNotMatch(first, /blotter-impression|blot-hand|blotter-ray|playing/)
  assert.equal(first, deskBlotter(false, true))
  const revealed = deskBlotter(true, true)
  assert.match(revealed, /desk-blotter playing/)
  assert.match(revealed, /blotter-impression/)
  assert.equal(revealed.match(/href="#blot-hand"/g).length, 2)
})

test('On return or in reduced motion the name is already lit and the top sheet is clear', () => {
  const still = deskBlotter(true, false)
  assert.match(still, /blotter-cover" opacity="0"/)
  assert.match(still, /blotter-ray/)
  assert.equal(still, deskBlotter(true, true).replace(' playing', ''))
  for (const svg of [still, deskBlotter(false, false)]) {
    assert.match(svg, /aria-hidden="true" focusable="false"/)
    for (const [, id] of svg.matchAll(/(?:url\(#|href="#)([\w-]+)/g)) {
      assert.equal(svg.split('id="' + id + '"').length, 2, id)
    }
  }
})
