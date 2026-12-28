import test from 'node:test'
import assert from 'node:assert/strict'
import { items } from '../src/items.js'
import { deskTray, fitting, keepsake } from '../src/keepsakes.js'

test('Each wearable, held object and keepsake has a distinct decorative illustration', () => {
  const ids = Object.keys(items)
  const icons = ids.map(keepsake)
  assert.equal(new Set(icons).size, ids.length)
  for (const id of ids) {
    const icon = keepsake(id)
    assert.match(icon, /^<svg aria-hidden="true" focusable="false"/, id)
    assert.ok(icon.endsWith('</svg>'), id)
    assert.doesNotMatch(icon, /NaN|undefined|<text|<title|href=|tabindex=|<image/, id)
  }
})

test('Empty clothing slots have no item art', () => {
  assert.equal(keepsake(null), '')
  assert.equal(keepsake(undefined), '')
  assert.equal(keepsake(''), '')
})

test('The inventory illustration follows each garment and the whereabouts of the coat and keys', () => {
  const uniform = Object.freeze({ coat: 'greatcoat', lapel: 'badge', feet: 'shoes' })
  const start = fitting(uniform, {})
  assert.match(start, /^<svg aria-hidden="true" focusable="false" class="fitting"/)
  assert.match(start, /<g class="dial-shine">/)
  // The starting coat and shoes are always worn until replaced.
  const options = (slot) => Object.keys(items).filter(id => items[id].place === slot)
  const drawings = new Set()
  for (const coat of options('coat')) for (const feet of options('feet')) {
    for (const lapel of [null, ...options('lapel')]) {
      for (const wrist of [null, ...options('wrist')]) for (const head of [null, ...options('head')]) {
        const outfit = { coat, feet, lapel, wrist, head }
        const drawing = fitting(outfit, {})
        assert.doesNotMatch(drawing, /NaN|undefined|<text|href=|tabindex=|<image/)
        assert.ok(!drawings.has(drawing), JSON.stringify(outfit))
        const still = fitting(outfit, {}, true)
        assert.doesNotMatch(still, /dial-shine/)
        assert.equal(still, drawing.replace(/<g class="dial-shine">.*?<\/g>/, ''))
        drawings.add(drawing)
      }
    }
  }
  assert.ok(drawings.has(start))
  assert.equal(fitting(uniform, { nightKeys: 'elias' }), start)
  assert.notEqual(fitting(uniform, { nightKeys: 'signe' }), start)
  assert.equal(fitting(uniform, { coat: 'left' }), fitting({ ...uniform, coat: 'shirtsleeves' }, {}))
  const gala = { ...uniform, coat: 'dinner-jacket' }
  assert.equal(fitting(gala, { coat: 'left' }), fitting(gala, {}))
})

test('The desk tray shows the stored belongings in list order without adding controls or labels', () => {
  assert.equal(deskTray([]), '')
  const held = Object.keys(items).filter(id => items[id].kind === 'held').reverse()
  const tray = deskTray(Object.freeze(held))
  assert.match(tray, /^<svg aria-hidden="true" focusable="false" class="desk-tray"/)
  assert.doesNotMatch(tray, /NaN|undefined|<text|<title|href=|tabindex=|<image/)
  let offset = 0
  for (const id of held) {
    const drawing = keepsake(id).replace(/^<svg[^>]+>|<\/svg>$/g, '')
    const start = tray.indexOf(drawing, offset)
    assert.ok(start >= offset, id)
    offset = start + drawing.length
  }
})
