import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { locations } from '../src/locations.js'
import { crossings } from '../src/crossings.js'
import { discoveredPassage, shutDoor } from '../src/door-panel.js'

test('Each hidden passage lists the current landing first from either direction', () => {
  for (const link of crossings.filter((link) => !link.signed)) {
    const stops = [locations[link.a[0]], locations[link.b[0]]]
    const stories = typeof link.story === 'function'
      ? [undefined, 'quiet', 'open'].map((loft) => link.story({ facts: { loft } }))
      : [link.story]
    for (const [from, to] of [stops, stops.slice().reverse()]) {
      for (const story of stories) {
        const html = discoveredPassage(from, to, story, false)
        const ends = [...html.matchAll(/<span class="passage-end"(.*?)><b>(.*?)<\/b>(.*?)<\/span>/g)]
        assert.deepEqual(ends.map((m) => m.slice(1)), [
          [' aria-current="location"', from.floor, from.title],
          ['', to.floor, to.title],
        ], link.title)
        assert.ok(html.includes('<p>' + story + '</p>'))
        assert.match(html, /Both entrances marked in your journal\./)
      }
    }
  }
})

test('Each hidden route reveals the same unique engraving at either end', () => {
  const seen = new Set()
  for (const { id, a, b } of crossings.filter(link => !link.signed)) {
    const render = (from, to, quiet, key) =>
      discoveredPassage(locations[from], locations[to], '', quiet, key).match(/<svg[\s\S]*?<\/svg>/)[0]
    const emblem = render(a[0], b[0], false, id)
    assert.notEqual(emblem, render(a[0], b[0], false), id)
    assert.equal(emblem, render(b[0], a[0], true, id))
    assert.equal(emblem.match(/class="door-leaf"/g).length, 2)
    assert.match(emblem, /<g class="door-light">[\s\S]*?<\/g>/)
    assert.doesNotMatch(emblem, /<button|<a |tabindex|<text/)
    assert.ok(!seen.has(emblem), id)
    seen.add(emblem)
  }
})

test('A locked passage gives only the original reason, without naming either end', () => {
  const reason = 'Look for <i>the key</i>.'
  const html = shutDoor(reason, false)
  assert.ok(html.endsWith('<p>' + reason + '</p>'))
  assert.doesNotMatch(html, /passage-end|aria-current|journal|door-light|door-leaf/)
  assert.equal(html.replace(/<[^>]*>/g, '').trim(), 'Look for the key.')
})

test('The key cylinder clears both guides throughout the locked door animation', () => {
  const css = readFileSync(new URL('../src/door-panel.css', import.meta.url), 'utf8')
  const svg = shutDoor('Reason', false)
  const part = (name) => {
    const tag = svg.match(new RegExp('<[^>]+class="lock-' + name + '"[^>]*>'))[0]
    return Object.fromEntries([...tag.matchAll(/(\w+)="([\d.]+)"/g)].map(([, key, n]) => [key, Number(n)]))
  }
  const core = part('core')
  const left = part('guide-left')
  const right = part('guide-right')
  const latch = css.split('@keyframes latch {')[1].split('\n}')[0]
  const stops = [...latch.matchAll(/translateX\((-?[\d.]+)(?:px)?\)/g)].map(([, x]) => Number(x))
  assert.ok(stops[0] < 0)
  assert.equal(stops.at(-1), 0)
  for (const x of stops) {
    assert.ok(core.cx + x - core.r > left.x + left.width)
    assert.ok(core.cx + x + core.r < right.x)
  }
})

test('Reduced motion keeps the same door artwork and leaves focus to existing controls', () => {
  for (const render of [
    (quiet) => discoveredPassage(locations.laundry, locations.linen, 'Story', quiet),
    (quiet) => shutDoor('Reason', quiet),
  ]) {
    const moving = render(false)
    assert.match(moving, /door-plate moving/)
    assert.equal(render(true), moving.replace('door-plate moving', 'door-plate'))
    assert.match(moving, /<svg [^>]*aria-hidden="true"/)
    assert.doesNotMatch(moving, /<button|<a |tabindex/)
  }
})
