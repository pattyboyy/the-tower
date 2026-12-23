import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture } from 'three'
import { cueSheet } from '../src/foley-order.js'
import { atmosphere } from '../src/atmosphere.js'
import { locations } from '../src/locations.js'
import { things } from '../src/things.js'

const order = things.find(o => o.id === 'cues')
const writing = svg => Array.from(svg.matchAll(/data-script="([^"]+)"/g), m => m[1]).join(' ')

test('Turning the leaves reveals only the examples from the list, leaving the original order underneath', () => {
  const sheet = cueSheet('sheet')
  const list = cueSheet('list')
  const opening = order.nodes.sheet.line({ facts: {} })
  assert.ok(opening.includes(writing(sheet)))
  assert.ok(order.nodes.list.line.includes(writing(list)))
  assert.match(writing(sheet), /^8C /)
  assert.match(writing(list), /^8D /)
  assert.doesNotMatch(list, /MAINTAIN THE APPEARANCE|cue-strike/)
  assert.doesNotMatch(sheet, /Footsteps on request|Asked by|E\.V\.|cue-strike/)
  assert.equal(cueSheet('list', 'asked'), list)
})

test('Order 8 keeps both hands intact under each decision and settles on return', () => {
  const notes = writing(cueSheet('sheet'))
  for (const [key, extra] of [['struck', ''], ['asked', ' Footsteps on request. Asked by'], ['kept', ' E.V.']]) {
    const { occupancy } = order.nodes[key].facts
    const art = cueSheet(key, occupancy, true)
    assert.equal(writing(art), notes + extra)
    assert.equal(art.includes('class="cue-strike"'), key === 'struck')
    assert.equal(cueSheet('sheet', occupancy, false), art)
    assert.equal(cueSheet(key, occupancy, false).replace(' marking"', '"'), art)
    assert.match(art, /aria-hidden="true"/)
    assert.doesNotMatch(art, /NaN|undefined|<script|<image|href=|tabindex| marking"/)
    for (const [, id] of art.matchAll(/url\(#([^)]+)\)/g)) assert.ok(art.includes('id="' + id + '"'))
  }
  assert.match(cueSheet('order'), / marking"/)
  assert.equal(cueSheet('order', undefined, true), cueSheet('sheet'))
})

test('Desk pencil stops independently of the marks and the original actor stencil protects the porter', () => {
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'foley', locations.foley)
  const mesh = scene.getObjectByName('Atmosphere • cueSheet')
  assert.equal(mesh.geometry.index.count, 6)
  assert.equal(mesh.material.stencilFuncMask, 1)
  assert.equal(mesh.material.stencilWriteMask, 0)
  assert.equal(mesh.material.stencilRef, 0)
  const { speed, time, param } = mesh.material.uniforms
  const frame = (t, reduced, occupancy) =>
    draw(t, order.spot, { illuminate() {} }, 2, reduced, {}, undefined, 0, occupancy)
  frame(1, false)
  assert.equal(speed.value, 1)
  for (const [i, key] of ['struck', 'kept', 'asked'].entries()) {
    frame(i + 2, true, key)
    assert.equal(param.value, i + 1)
    assert.equal(speed.value, 0)
    assert.equal(time.value, 1)
  }
  frame(5, false)
  assert.equal(speed.value, 1)
  assert.equal(time.value, 5)
  assert.equal(param.value, 0)
})
