import test from 'node:test'
import assert from 'node:assert/strict'
import { returnedPost } from '../src/returned-post.js'

test('The tied bundle contains eleven envelopes and the first sheet only four nib marks', () => {
  const bundle = returnedPost('stack')
  assert.equal(bundle.match(/class="post-edge"/g).length, 10)
  assert.match(bundle, /The Night Porter,/)
  assert.match(bundle, /NOT AT THIS DOOR/)
  assert.match(bundle, /post-knot/)
  const first = returnedPost('first')
  assert.equal(first.match(/class="nib"/g).length, 4)
  assert.doesNotMatch(first, /post-knot|handwriting/)
})

test('The final envelope stays sealed until opened and rereading shows the same sheet', () => {
  assert.doesNotMatch(returnedPost('notyet'), /post-sheet|opening/)
  assert.notEqual(returnedPost('middle'), returnedPost('last'))
  assert.equal(returnedPost('again'), returnedPost('last', true))
  assert.equal(returnedPost('unknown'), '')
  for (const key of ['first', 'middle', 'last']) {
    const page = returnedPost(key)
    assert.match(page, /aria-hidden="true"/)
    assert.match(page, /class="post-sheet"/)
    assert.equal(page.replace(' opening', ''), returnedPost(key, true))
  }
})
