import test from 'node:test'
import assert from 'node:assert/strict'
import { dicePair } from '../src/dice.js'

test('all 36 throws show the recorded fronts and keep opposite faces and handedness', () => {
  for (let a = 1; a <= 6; a++) {
    for (let b = 1; b <= 6; b++) {
      const [wrapper, ...dice] = dicePair(a, b).split('<span class="die">')
      assert.match(wrapper, /aria-hidden="true"/)
      assert.equal(dice.length, 2)
      for (const [i, die] of dice.entries()) {
        const faces = die
          .split('<span class="facet">')
          .slice(1)
          .map((side) => {
            const cells = [...side.matchAll(/class="pip p([1-9])"/g)].map((match) => match[1])
            assert.equal(new Set(cells).size, cells.length)
            return cells.length
          })
        assert.equal(faces[0], i ? b : a)
        assert.deepEqual([...faces].sort(), [1, 2, 3, 4, 5, 6])
        for (let k = 0; k < 3; k++) assert.equal(faces[k] + faces[k + 3], 7)
        // Each corner of a real die has the same cyclic order after a rotation.
        const axes = faces.slice(0, 3).map((n) => (n <= 3 ? n : n - 7))
        const [x, y, z] = axes.map(Math.abs)
        const parity = Math.sign((y - x) * (z - y) * (z - x))
        assert.equal(parity * Math.sign(axes[0] * axes[1] * axes[2]), 1)
      }
    }
  }
})

test('an incomplete roll never substitutes made-up faces', () => {
  for (const value of [undefined, null, 0, 7, 1.5]) {
    assert.equal(dicePair(1, value), '')
    assert.equal(dicePair(value, 6), '')
  }
})
