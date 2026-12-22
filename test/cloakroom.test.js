import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cloakroom } from '../src/cloakroom.js'
import { things } from '../src/things.js'
import { outfit, give, has } from '../src/items.js'

function rack() {
  const param = { value: 0 }
  const speed = { value: 1 }
  const mesh = { material: { uniforms: { param, speed } } }
  const update = cloakroom(() => mesh)
  return { update, speed, param }
}

test('Either token lets the same hook record a single release', () => {
  const hook = things.find((obj) => obj.id === 'hook')
  for (const token of ['token', 'house-token']) {
    const save = outfit({})
    const state = { has: (id) => has(save, id) }
    assert.ok(hook.needs(state))
    give(save, token)
    assert.equal(hook.needs(state), null)
    Object.assign(save.knows, hook.learns)
    give(save, hook.give)
    assert.ok(has(save, 'scarf'))
    const { update, param } = rack()
    update(false, false, 0)
    for (let frame = 0; frame < 120; frame++) {
      const last = param.value
      update(save.knows.scarf, false, 5 + frame / 60)
      assert.ok(param.value >= last && param.value <= 1)
      assert.ok(param.value - last < 0.013)
    }
    assert.equal(param.value, 1)
  }
})

test('Returning to the cloakroom never replays the handover, including when motion is restored', () => {
  const { update, speed, param } = rack()
  update(true, false, 0)
  assert.equal(param.value, 1)
  update(false, false, 1)
  assert.equal(param.value, 0)
  update(true, false, 2)
  update(true, false, 2.5)
  assert.ok(param.value > 0 && param.value < 1)
  update(true, true, 2.5)
  assert.equal(param.value, 1)
  assert.equal(speed.value, 0)
  update(true, false, 2.6)
  assert.equal(param.value, 1)
  assert.equal(speed.value, 1)
  update(false, true, 2.6)
  update(true, true, 2.6)
  assert.equal(param.value, 1)
  assert.equal(speed.value, 0)
})
