import assert from 'node:assert/strict'
import test from 'node:test'
import { dinnerNote } from '../src/dinner-note.js'
import { writeNapkin } from '../src/ida-note.js'

test('The cups hide the writing until the napkin is free and the folded paper only opens once', () => {
  const folded = dinnerNote(false, false)
  assert.equal(dinnerNote(false, true), folded)
  assert.doesNotMatch(folded, /tea-face|dinner-ink|playing/)
  const opened = dinnerNote(true, true)
  assert.match(opened, /class="dinner-note open playing"/)
  assert.equal(dinnerNote(true, false), opened.replace(' open playing', ' open'))
  assert.equal(opened.match(/class="dinner-ink"/g)?.length, 1)
  assert.equal(opened.match(/href="#tea-face"/g)?.length, 2)
})

test('Both halves of the napkin share the pen strokes with the ink plate in the room', () => {
  const art = dinnerNote(true, false)
  assert.match(art, /aria-hidden="true" focusable="false"/)
  const ids = [...art.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
  assert.equal(ids.length, new Set(ids).size)
  for (const [, id] of art.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id))
  const strokes = []
  writeNapkin((width, x, y, ...segments) => {
    assert.ok(width > 0)
    strokes.push('M' + x + ' ' + y + segments.map(s => 'Q' + s.join(' ')).join(''))
  })
  assert.ok(strokes.length > 10)
  for (const line of strokes) assert.ok(art.includes('d="' + line + '"'))
})
