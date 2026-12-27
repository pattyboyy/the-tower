import test from 'node:test'
import assert from 'node:assert/strict'
import { reflectPorter, washbasin } from '../src/washbasin.js'

test('Only washing brings the face into the basin, and only the first wash reveals it in motion', () => {
  const before = washbasin(false, false, false)
  assert.doesNotMatch(before, /basin-face|playing/)
  assert.match(before, /class="basin-drop"/)
  assert.match(before, /class="basin-wave"/)
  const first = washbasin(true, true, false)
  assert.match(first, /class="porcelain playing"/)
  assert.equal(washbasin(true, false, false), first.replace('porcelain playing', 'porcelain'))
  const still = washbasin(true, true, true)
  assert.match(still, /class="porcelain still"/)
  assert.equal(still, washbasin(true, false, true))
  assert.match(still, /class="basin-face"/)
  assert.doesNotMatch(first, /data:image|porter\.png|<image/)
  const ids = new Set([...first.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]))
  for (const [, id] of first.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(id))
})

test('A late portrait load only paints the page that asked for it', () => {
  const draws = []
  const ctx = {
    save() {}, restore() {}, translate() {}, scale() {}, fillRect() {},
    createRadialGradient: () => ({ addColorStop() {} }),
    drawImage: (...args) => draws.push(args),
  }
  const water = { width: 430, height: 352, isConnected: true, getContext: () => ctx }
  const paper = { querySelector: () => water }
  let load
  const face = {
    complete: false,
    naturalWidth: 0,
    addEventListener(type, fn, options) {
      assert.equal(type, 'load')
      assert.equal(options.once, true)
      load = fn
    },
  }
  reflectPorter(paper, face)
  water.isConnected = false
  face.complete = true
  face.naturalWidth = 900
  load()
  assert.equal(draws.length, 0)
  water.isConnected = true
  reflectPorter(paper, face)
  assert.deepEqual(draws, [[face, 0, 0, 430, 352]])
})
