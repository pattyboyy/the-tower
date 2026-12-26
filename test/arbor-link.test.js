import test from 'node:test'
import assert from 'node:assert/strict'
import { arborLink } from '../src/arbor-link.js'

test('The clock clip gives away neither the grommet nor the bell before the wire is followed', () => {
  const first = arborLink(false, true)
  assert.match(first, /class="link-clip"/)
  assert.match(first, /class="link-wire"/)
  assert.match(first, /aria-hidden="true" focusable="false"/)
  assert.doesNotMatch(first, /bell-dome|link-hammer|pulling|cx="236"/)
})

test('The wire pull strikes the bell once and the connection stays visible on a quiet return', () => {
  const first = arborLink(true, true)
  assert.match(first, /class="arbor-link pulling"/)
  assert.equal(first.match(/class="link-hammer"/g).length, 1)
  assert.equal(first.match(/class="bell-dome"/g).length, 1)
  assert.equal(first.replace(' pulling', ''), arborLink(true, false))
})
