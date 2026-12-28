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

test('Every signed route pairs two stops with one two-way indicator at any punch count', () => {
  for (const n of [0, 1, 5, 6, crossings.length]) {
    const page = waybook(crossings.slice(0, n), crossings.length, locations, 'apartment', '')
    const rows = [...page.matchAll(/<section class="route-row">([\s\S]*?)<\/section>/g)]
    assert.equal(rows.length, n)
    assert.equal((page.match(/class="marked"/g) ?? []).length, n)
    for (const [, row] of rows) {
      const ends = row.split(/<svg class="route-arrow"[^>]*role="img" aria-label="↔">[\s\S]*?<\/svg>/)
      assert.equal(ends.length, 2)
      for (const end of ends) assert.equal(end.match(/class="route-stop"/g).length, 1)
    }
  }
})

test('Every discovered crossing has its own sign and no other crossing appears in the list', () => {
  const signs = (links) => {
    const page = waybook(links, crossings.length, locations, 'apartment', '')
    return Array.from(page.matchAll(/<path class="route-symbol" d="([^"]+)"/g), m => m[1])
  }
  const all = signs(crossings)
  assert.equal(new Set(all).size, crossings.length)
  assert.deepEqual(signs([]), [])
  assert.deepEqual(signs(crossings.filter(link => link.signed)), all.filter((_, i) => crossings[i].signed))
})

test('Pass punches count known crossings without identifying the remaining doors', () => {
  const pass = (links) => {
    const page = waybook(links, crossings.length, locations, 'apartment', '')
    const strip = page.match(/<div class="route-punches" aria-hidden="true">(.*?)<\/div>/)[1]
    assert.equal(strip.match(/<i[ >]/g).length, crossings.length)
    assert.equal((strip.match(/class="marked"/g) ?? []).length, links.length)
    return strip
  }
  for (const n of [0, 4, 5, 6, 10, 19, crossings.length]) {
    assert.equal(pass(crossings.slice(0, n)), pass(crossings.slice(crossings.length - n)))
  }
})

test('The badge preview leads with the local crossing without changing tower order or revealing a hidden route', () => {
  const local = crossings.at(-1)
  const room = local.a[0]
  const preview = (links) => {
    const page = waybook(links, crossings.length, locations, room, '')
    const summary = page.match(/<summary>([\s\S]*?)<\/summary>/)[1]
    assert.ok(summary.includes('class="route-badges" aria-hidden="true"'))
    assert.deepEqual([...page.matchAll(/<strong>(.*?)<\/strong>/g)].map((m) => m[1]), links.map((link) => link.title))
    return [...summary.matchAll(/<title>(.*?)<\/title>/g)].map((m) => m[1])
  }
  assert.deepEqual(preview([]), [])
  const away = crossings.filter(({ a, b }) => a[0] !== room && b[0] !== room).slice(0, 6)
  assert.deepEqual(preview(away), away.map((link) => link.title))
  assert.deepEqual(preview([...away, local]), [local, ...away.slice(0, 5)].map((link) => link.title))
})
