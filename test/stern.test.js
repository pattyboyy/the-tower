import { test } from 'node:test'
import assert from 'node:assert/strict'
import { saloonBeam } from '../src/quay.js'
import { sternLight } from '../src/stern.js'

function reflections() {
  const marks = []
  const c = {
    globalAlpha: 1,
    save() {}, restore() {}, scale() {}, translate() {}, drawImage() {},
    createRadialGradient: () => ({ addColorStop() {} }),
    fillRect(x, y, w, h) {
      if (typeof this.fillStyle === 'string') marks.push([x, y, w, h, this.globalAlpha, this.fillStyle])
    },
  }
  const previous = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => c }) }
  try {
    const stern = sternLight()
    return (time, column, brightness = 1, beam = 0) => {
      marks.length = 0
      stern.begin()
      if (column != null) {
        for (let i = 0; i < 40; i++) stern.pane(c, { x: 442 + column * 11.7, y: 116 + i * 9, col: column }, brightness)
      }
      stern.water(c, { x: 432, foot: 628, w: 148 }, time, beam)
      return marks.slice()
    }
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
}

test('The reflection grows below the lit windows and forgets the previous reading', () => {
  const draw = reflections()
  const dark = draw(3)
  for (const column of [0, 10]) {
    const half = draw(3, column, 0.5), lit = draw(3, column)
    let count = 0
    for (const [i, [x, , w, , alpha]] of lit.entries()) {
      if (alpha === dark[i][4]) continue
      assert.ok(dark[i][4] < half[i][4] && half[i][4] < alpha)
      assert.ok(column === 0 ? x + w / 2 < 506 : x + w / 2 > 506)
      count++
    }
    assert.ok(count > 0)
    assert.deepEqual(draw(3), dark)
  }
})

test('The sweep catches the wake behind the rail and a held clock freezes the water', () => {
  const draw = reflections()
  const start = draw(3, 5)
  assert.notDeepEqual(draw(4, 5), start)
  assert.deepEqual(draw(3, 5), start)
  const sweep = draw(3, 5, 1, 1)
  assert.ok(sweep.some((mark, i) => mark[4] > start[i][4]))
  for (const t of [0, 1.2, 3, 6.7, 11.9]) {
    for (const [x, y, w, h, alpha] of draw(t, 5, 1, 1)) {
      assert.ok(x > 380 && x + w < 680)
      assert.ok(y > 628 && y + h < 777 - (x + w) * 0.015)
      assert.ok(alpha >= 0 && alpha <= 1)
    }
  }
})

test('The lighthouse picks out the four saloon windows in turn and clears the cabin at rest', () => {
  const panes = [136, 326, 516, 706]
  const draw = (t, late = true) => {
    const glass = [], water = [], floor = []
    const stack = []
    const gradient = () => ({ addColorStop() {} })
    const c = {
      globalAlpha: 1,
      save() { stack.push(this.globalAlpha) },
      restore() { this.globalAlpha = stack.pop() },
      translate() {}, scale() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {},
      createLinearGradient: gradient,
      createRadialGradient: gradient,
      fillRect(x, y, w, h) {
        assert.ok(this.globalAlpha >= 0 && this.globalAlpha <= 1)
        if (y === 338 && w === 140 && h === 226) glass.push([x, this.globalAlpha])
        if (y > 470 && y < 560) water.push([x, x + w])
        if (y > 768) floor.push(y)
      },
    }
    saloonBeam(c, t, late)
    assert.equal(c.globalAlpha, 1)
    assert.equal(stack.length, 0)
    return { glass, water, floor }
  }
  const seen = new Set()
  for (let i = 0; i < 144; i++) {
    const t = 9 + i / 30
    const { glass, water, floor } = draw(t)
    for (const [a, b] of water) assert.ok(panes.some(x => a >= x && b <= x + 140))
    for (const [x, alpha] of glass) {
      if (alpha > 0.98) seen.add(x)
      assert.ok(water.length && floor.length)
      assert.ok(draw(t, false).glass.find(([u]) => u === x)[1] < alpha)
    }
  }
  assert.deepEqual([...seen], panes)
  assert.deepEqual(draw(3), { glass: [], water: [], floor: [] })
  assert.deepEqual(draw(11.5), draw(23.5))
})
