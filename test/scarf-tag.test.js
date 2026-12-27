import test from 'node:test'
import assert from 'node:assert/strict'
import { scarfTag } from '../src/scarf-tag.js'

test('Hook 26 shows the brass hook without a name tape until the token is accepted', () => {
  const hook = scarfTag(false, false)
  assert.equal(hook, scarfTag(false, true))
  assert.match(hook, /ellipse fill="#e4d5a9"/)
  assert.doesNotMatch(hook, /scarf-name|playing|l8 8m-8 0 8-8/)
})

test('The returned scarf retains the same embroidered tape with motion disabled', () => {
  const still = scarfTag(true, false)
  assert.equal(scarfTag(true, true).replace('scarf-tag playing', 'scarf-tag'), still)
  assert.match(still, /class="scarf-name"/)
  assert.ok(still.match(/l8 8m-8 0 8-8/g).length > 32)
  assert.doesNotMatch(still, /playing|<text|<image|<script/)
  assert.match(still, /aria-hidden="true" focusable="false"/)
})
