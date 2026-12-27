import test from 'node:test'
import assert from 'node:assert/strict'
import { collectorPost } from '../src/collector-post.js'
import { things } from '../src/things.js'

test('The two pigeonhole labels are visible before searching, but the key and its number are hidden', () => {
  const post = things.find((obj) => obj.id === 'pigeonholes')
  for (const animate of [false, true]) {
    const closed = collectorPost(false, animate)
    assert.match(closed, /NIGHT MANAGER[\s\S]+>COLLECTOR</)
    assert.doesNotMatch(closed, /post-key|post-teeth|4 · COLLECTOR| playing/)
    const found = collectorPost(true, animate)
    assert.equal(found.match(/class="post-key"/g).length, 1)
    assert.ok(found.includes('4 · COLLECTOR') && post.result.includes('4 · COLLECTOR'))
    assert.equal(found.includes('post-rack open playing'), animate)
    for (const html of [closed, found]) {
      assert.match(html, /aria-hidden="true" focusable="false"/)
      assert.doesNotMatch(html, /<(?:image|foreignObject|script|button)\b/)
      for (const [, id] of html.matchAll(/(?:href="|url\()#([\w-]+)/g))
        assert.ok(html.includes('id="' + id + '"'), id)
    }
  }
})
