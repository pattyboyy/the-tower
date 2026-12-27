import test from 'node:test'
import assert from 'node:assert/strict'
import { pianoPhrase } from '../src/phrase.js'
import { notes, objects } from '../src/story.js'

test('The journal shows only recovered notes, in the original order, with a decorative piano', () => {
  const keys = notes.map((id) => objects.find((o) => o.id === id).note)
  for (let mask = 0; mask < 1 << keys.length; mask++) {
    const marks = keys.map((note, i) => (mask & (1 << i) ? note : '—'))
    const html = pianoPhrase(marks)
    assert.match(html, /<svg [^>]*aria-hidden="true"/)
    assert.doesNotMatch(html, /<button|tabindex|<title|<text/)
    const cells = [...html.matchAll(/class="tone( known)?">([^<]+)<\/span>/g)]
    assert.deepEqual(cells.map((m) => m[2]), marks)
    assert.deepEqual(cells.map((m) => Boolean(m[1])), marks.map((m) => m !== '—'))
    assert.equal(html.replace(/<[^>]*>/g, ''), 'Piano phrase &nbsp; · &nbsp; ' + marks.join(' &nbsp; '))
  }
})
