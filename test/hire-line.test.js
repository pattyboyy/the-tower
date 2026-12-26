import test from 'node:test'
import assert from 'node:assert/strict'
import { hireLine } from '../src/hire-line.js'

test('The hire page has seven columns but only six crayon entries, leaving IN open', () => {
  const card = hireLine(false)
  assert.match(card, /aria-hidden="true" focusable="false"/)
  assert.doesNotMatch(card, /undefined|NaN/)
  const headings = Array.from(card.matchAll(/<text [^>]+>([A-Z]+)<\/text>/g), (m) => m[1])
  assert.deepEqual(headings, ['NAME', 'FLAT', 'TICKET', 'SIZE', 'SKATES', 'OUT', 'IN'])
  const row = card.split('<g id="wax-strokes">')[1].split('</defs>')[0]
  const cells = Array.from(row.matchAll(/<g transform="translate\((\d+) /g), (m) => Number(m[1]))
  assert.equal(cells.length, 6)
  const edges = [32, 120, 237, 361, 416, 492, 568]
  cells.forEach((x, i) => assert.ok(x > edges[i] && x < edges[i + 1]))
})

test('The lamp crosses once and leaves the same evidence on a quiet return', () => {
  const first = hireLine(true)
  assert.match(first, /class="hire-line reading"/)
  assert.match(first, /class="reading-light"/)
  assert.equal(first.replace(' reading', ''), hireLine(false))
})
