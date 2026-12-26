import test from 'node:test'
import assert from 'node:assert/strict'
import { claimTicket } from '../src/claim-ticket.js'

test('The handle carries one half until the other is found, with no name before matching', () => {
  for (const carried of [false, true]) {
    const label = claimTicket(false, carried, true)
    assert.equal(label.includes('class="claim-other"'), carried)
    assert.match(label, /aria-hidden="true" focusable="false"/)
    assert.doesNotMatch(label, /VALE|TO BE CALLED FOR| fitting/)
  }
})

test('Both halves fit the same tear and the name stays visible on a quiet or repeat inspection', () => {
  for (const animate of [false, true]) {
    const label = claimTicket(true, false, animate)
    assert.equal(label.includes('claim-ticket fitting'), animate)
    assert.match(label, /class="claim-other" transform="translate\(0 0\)"/)
    assert.match(label, /A\. VALE/)
    assert.match(label, /TO BE CALLED FOR/)
    const edges = [...label.matchAll(/<clipPath id="claim-(?:top|base)"><path d="([^V]+)V/g)]
    assert.equal(edges.length, 2)
    assert.equal(edges[0][1], edges[1][1])
  }
})
