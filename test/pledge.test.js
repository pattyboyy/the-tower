import assert from 'node:assert/strict'
import test from 'node:test'
import { velvetTray } from '../src/pledge.js'
import { nightShift } from '../src/night-shift.js'
import { things } from '../src/things.js'

test('The tray shows all the stopped watches and keeps the final tag hidden until counted', () => {
  for (const counted of [false, true]) {
    const art = velvetTray(counted)
    for (const id of ['bureau-case', 'bureau-hands']) {
      assert.equal(art.split('href="#' + id + '"').length - 1, 34)
    }
    assert.equal(art.split('href="#bureau-stub"').length - 1, counted ? 33 : 34)
    assert.equal(art.includes('VALE, A.'), counted)
    assert.equal(art.includes('PLEDGED'), counted)
    assert.ok(!art.includes('NaN'))
    assert.match(art, /aria-hidden="true"/)
  }
})
test('The watches leave the velvet when the existing tray interaction goes away, including reduced motion', () => {
  let panel
  const dress = nightShift(
    'claims',
    { doors: [] },
    {
      rect() {
        return []
      },
      patch(kind) {
        const mesh = {
          material: { uniforms: { param: { value: 0 } } },
          geometry: { dispose() {} },
        }
        if (kind === 'watchTray') panel = mesh
        return mesh
      },
    },
  )
  const tray = things.find((o) => o.id === 'tray')
  for (const quiet of [true, false])
    for (const pledge of [undefined, 'returned', undefined]) {
      dress({ pledgeReturned: pledge === 'returned' }, quiet, 5.1)
      assert.equal(!panel.material.uniforms.param.value, tray.when({ facts: { pledge } }))
    }
})
