import test from 'node:test'
import assert from 'node:assert/strict'
import { coverlet } from '../src/coverlet.js'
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

test('The quilt hides the luggage tag until lifted, then shows only the matching lower half', () => {
  const card = claimTicket(false, true, false)
  const edge = card.match(/<clipPath id="claim-base"><path d="([^"]+)"/)[1]
  for (const animate of [false, true]) {
    const closed = coverlet(false, animate)
    assert.doesNotMatch(closed, /tag-half|claim-base| lifted| playing/)
    const lifted = coverlet(true, animate)
    assert.match(lifted, /aria-hidden="true" focusable="false"/)
    assert.equal(lifted.includes('coverlet lifted playing'), animate)
    assert.equal(lifted.match(/class="tag-half"/g).length, 1)
    assert.equal(lifted.match(/<clipPath id="claim-base"><path d="([^"]+)"/)[1], edge)
    assert.match(lifted, /clip-path="url\(#claim-base\)"/)
    assert.doesNotMatch(lifted, /claim-top|VALE|TO BE CALLED FOR/)
  }
})
