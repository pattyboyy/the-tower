import test from 'node:test'
import assert from 'node:assert/strict'
import { Section } from '../src/porter-mesh.js'
import { atlasTie } from '../src/npcs/mira.js'

test('Mira’s two silk tails follow the sweater without crossing the knit or spreading into the arms', () => {
  const body = Object.create(Section.prototype)
  body.begin()
  body.chest = (x, y) => 11.34 - 0.035 * x * x - 0.33 * Math.abs(y - 21)
  atlasTie(body)
  const ends = [Infinity, Infinity]
  for (let i = 0; i < body.vertices.length; i += 3) {
    const [x, y, z] = body.vertices.slice(i, i + 3)
    if (y >= 25) continue
    const side = Number(x > 0)
    ends[side] = Math.min(ends[side], y)
    assert.ok(Math.abs(x) < 7)
    const gap = z - body.chest(x, y)
    assert.ok(gap > 0.35 && gap < 2.6)
  }
  assert.ok(ends.every((y) => y > 14 && y < 22))
  assert.ok(Math.abs(ends[0] - ends[1]) > 2)
  assert.equal(body.fabric, null)
})
