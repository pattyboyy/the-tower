import test from 'node:test'
import assert from 'node:assert/strict'
import { panorama } from '../src/harbour.js'

function windowPanes() {
  const panes = []
  const frame = panorama((kind, corners) => {
    assert.equal(kind, 'ferry')
    const uniforms = { param: {}, phase: {}, speed: {} }
    panes.push({ corners, uniforms })
    return { material: { uniforms } }
  })
  assert.equal(panes.length, 2)
  assert.equal(panes[0].corners[2], panes[1].corners[0])
  return (state, t, quiet = false, minute = 17) => {
    frame({ panorama: state, quayMinute: minute }, t, quiet)
    const { uniforms } = panes[0]
    assert.deepEqual(uniforms, panes[1].uniforms)
    assert.equal(uniforms.phase.value, minute)
    assert.equal(uniforms.speed.value, quiet ? 0 : 1)
    return uniforms.param.value
  }
}

test('The sunset loops until the view is struck, whether or not the tables are kept', () => {
  for (const choice of ['tables', 'struck']) {
    const frame = windowPanes()
    assert.equal(frame(undefined, 0), 0)
    assert.equal(frame('kept', 13), 0)
    assert.equal(frame(choice, 15), 0)
    assert.ok(Math.abs(frame(choice, 15.52) - 0.5) < 0.0001)
    assert.equal(frame(choice, 17, false, 84), 1)
    assert.equal(frame(choice, 40, false, 100), 1)
  }
})

test('Revisiting the harbour or reducing motion skips the projector shutdown', () => {
  const frame = windowPanes()
  assert.equal(frame('struck', 33, false, 77), 1)
  assert.equal(frame('kept', 40, true), 0)
  assert.equal(frame('tables', 41, true), 1)
  assert.equal(frame('tables', 41, false), 1)
  assert.equal(frame(undefined, 42), 0)
  assert.equal(frame('struck', 43), 0)
  assert.equal(frame('struck', 43, true), 1)
})
