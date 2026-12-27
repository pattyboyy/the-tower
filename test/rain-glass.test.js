import assert from 'node:assert/strict'
import test from 'node:test'
import { strokes } from '../src/clef.js'
import { rainGlass } from '../src/rain-glass.js'

test('The crescent gives away no writing before the first breath and rereads skip the reveal', () => {
  const dry = rainGlass(false, true)
  assert.equal(dry, rainGlass(false, false))
  assert.doesNotMatch(dry, /fog-writing|fog-mark|sill-mist|playing/)
  const wet = rainGlass(true, true)
  assert.match(wet, /class="rain-glass playing"/)
  assert.equal(wet.replace('rain-glass playing', 'rain-glass'), rainGlass(true, false))
  assert.equal(wet.match(/class="fog-mark"/g)?.length, 4)
  for (const [x, y, ...curves] of strokes) {
    const path = 'd="M' + x + ' ' + y + 'C' + curves.flat().join(' ') + '"'
    assert.ok(wet.includes(path))
    assert.ok(!dry.includes(path))
  }
})

test('The window detail uses only local glass, rain, lights and sill shapes', () => {
  for (const read of [false, true]) {
    const art = rainGlass(read, true)
    assert.match(art, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(art, /<image|href="[^#]|https?:/)
    const ids = [...art.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
    assert.equal(ids.length, new Set(ids).size)
    for (const [, id] of art.matchAll(/(?:url\(#|href="#)([\w-]+)/g)) assert.ok(ids.includes(id), id)
  }
})
