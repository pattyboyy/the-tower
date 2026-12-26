import test from 'node:test'
import assert from 'node:assert/strict'
import { fifthPrint } from '../src/fifth-print.js'

test('The light box shows seven exposures of the bay with the time hidden until inspection', () => {
  const strip = fifthPrint(false, true)
  assert.equal(strip.match(/class="bay-view"/g).length, 7)
  assert.equal(strip.match(/href="#bay-shore"/g).length, 7)
  assert.equal(strip.match(/fill="url\(#bay-wear\)"/g).length, 1)
  assert.match(strip, /aria-hidden="true" focusable="false"/)
  assert.doesNotMatch(strip, /FERRY STEPS|05:52|lifting|bay-mount/)
})

test('The worn print moves to the mount once and the inscription survives a quiet revisit', () => {
  for (const animate of [true, false]) {
    const print = fifthPrint(true, animate)
    assert.equal(print.includes('fifth-print lifting'), animate)
    assert.equal(print.match(/class="bay-view"/g).length, 7)
    const mount = print.slice(print.indexOf('class="bay-mount"'))
    assert.ok(mount.includes('url(#bay-4)'))
    assert.ok(mount.includes('url(#bay-wear)'))
    assert.ok(mount.includes('FERRY STEPS') && mount.includes('05:52'))
  }
})
