import test from 'node:test'
import assert from 'node:assert/strict'
import { breakfastTray } from '../src/breakfast-tray.js'

test('Only lifting the covers reveals the two breakfasts and the card', () => {
  const closed = breakfastTray(false, false)
  assert.equal(breakfastTray(false, true), closed)
  assert.doesNotMatch(closed, /HEAD OFFICE|playing|href="#tray-dish"/)
  assert.equal(closed.match(/href="#tray-cover"/g).length, 2)
  for (const motion of [true, false]) {
    const open = breakfastTray(true, motion)
    assert.equal(open.match(/href="#tray-dish"/g).length, 2)
    assert.equal(open.match(/HEAD OFFICE/g).length, 1)
    assert.equal(open.includes('playing'), motion)
    assert.equal(open.includes('href="#tray-cover"'), motion)
  }
})

test('The tray keeps both settings and uses only local decorative shapes', () => {
  for (const seen of [false, true]) {
    const tray = breakfastTray(seen, true)
    for (const item of ['cup', 'linen', 'jar'])
      assert.equal(tray.split('href="#tray-' + item + '"').length, 3)
    assert.match(tray, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(tray, /<image|<button|<script|<animate/)
    for (const [, id] of tray.matchAll(/(?:url\(#|href="#)([\w-]+)/g))
      assert.ok(tray.includes('id="' + id + '"'), id)
  }
})
