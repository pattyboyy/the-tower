import test from 'node:test'
import assert from 'node:assert/strict'
import { Texture, Vector3 } from 'three'
import { things } from '../src/things.js'
import { ground } from '../src/navigation.js'
import { committeeSlate } from '../src/committee-slate.js'
import { hangSlate, slateSource } from '../src/hang-slate.js'

const board = things.find(o => o.id === 'blackboard')
const lines = svg => Array.from(svg.matchAll(/data-script="([^"]+)"/g), m => m[1]).join(' ')

test('Only the opened minutes show the words on the wall, with a closer study for the check', () => {
  const unread = committeeSlate(false, false, false)
  assert.equal(lines(unread), '')
  assert.equal(committeeSlate(false, true, false), unread)
  assert.ok(decodeURIComponent(slateSource()).includes(unread))
  const text = Array.from(board.result.matchAll(/<i>(.*?)<\/i>/g), m => m[1]).join(' ')
  assert.equal(lines(committeeSlate(true, false, false)), text)
  const detail = lines(committeeSlate(true, true, false))
  assert.ok(text.endsWith(detail))
  assert.match(detail, /A\.V\. to supply\./)
})

test('Reduced motion holds the same hand in steady light and the artwork is self-contained', () => {
  for (const [read, study] of [[false, false], [true, false], [true, true]]) {
    const still = committeeSlate(read, study, true)
    assert.equal(committeeSlate(read, study, false).replace(' lit"', '"'), still)
    assert.match(still, /aria-hidden="true"/)
    assert.doesNotMatch(still, /undefined|NaN|<image|<script|href=|tabindex| lit"/)
    for (const [, id] of still.matchAll(/url\(#([^)]+)\)/g)) assert.ok(still.includes('id="' + id + '"'))
  }
})

test('The slate sits below the chapel frieze, above the photos and within the original target', () => {
  const mesh = hangSlate(new Texture())
  const { position } = mesh.geometry.attributes
  const corners = Array.from({ length: 4 }, (_, i) => ground(new Vector3().fromBufferAttribute(position, i)))
  for (const { x, y, h } of corners) {
    assert.ok(h > 590, 'in front of the cutaway')
    assert.ok(x >= 500 && x < 534, 'clear of the door')
    const local = y + 0.5 * (x - 501)
    assert.ok(local > 568 && local < 586)
  }
  const x = (corners[0].x + corners[3].x) / 2
  const y = (corners[0].y + corners[3].y) / 2
  assert.ok(Math.hypot(x - board.mark[0], (y - board.mark[1]) * 1.3) < board.radius)
  assert.equal(mesh.geometry.index.count, 6)
})
