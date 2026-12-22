import test from 'node:test'
import assert from 'node:assert/strict'
import { waybook } from '../src/waybook.js'
import { crossings } from '../src/crossings.js'
import { locations } from '../src/locations.js'

test('The first six punches reveal only signed crossings in tower order', () => {
  const signed = crossings.filter((link) => link.signed)
  const page = waybook(signed, crossings.length, locations, 'apartment', '')
  assert.deepEqual(
    [...page.matchAll(/<strong>(.*?)<\/strong>/g)].map((match) => match[1]),
    signed.map((link) => link.title),
  )
  assert.equal(page.match(/<i[ >]/g).length, crossings.length)
  assert.equal(page.match(/class="marked"/g).length, signed.length)
  assert.ok(!page.includes('aria-current'))
})

test('Each crossing identifies the current end and retains both floors and destinations', () => {
  for (const link of crossings) {
    for (const [key] of [link.a, link.b]) {
      const row = waybook([link], crossings.length, locations, key, '')
      assert.equal(row.match(/aria-current/g).length, 1)
      for (const [stop] of [link.a, link.b]) {
        const { title, floor } = locations[stop]
        const current = key === stop ? ' aria-current="location"' : ''
        assert.ok(row.includes(`class="route-stop"${current}><b>${floor}</b>${title}</span>`), title)
      }
    }
  }
})
