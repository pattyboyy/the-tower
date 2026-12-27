import test from 'node:test'
import assert from 'node:assert/strict'
import { proofs, proved } from '../src/items.js'
import { pianoPhrase, proofTally } from '../src/phrase.js'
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

test('The journal files one anonymous slip for each counted proof, including a provisional knock', () => {
  const check = (knows, count) => {
    const html = proofTally(proved({ knows, facts: { knock: 'forged' } }).length)
    if (!count) return assert.equal(html, '')
    assert.equal(html.replace(/<[^>]*>/g, ''), 'Proof that she came &nbsp; · &nbsp; ' + count + ' of 10')
    assert.match(html, /<span aria-hidden="true">/)
    assert.equal(html.match(/<i\b/g).length, 10)
    assert.equal(html.match(/class="filed"/g).length, count)
    return html
  }
  check({ exposed: true }, 0)
  assert.equal(check({}, 1), check({ reel: true }, 1))
  for (let i = 1; i <= proofs.length; i++) {
    check(Object.fromEntries(['exposed', ...proofs.slice(0, i)].map((id) => [id, true])), i)
  }
})
