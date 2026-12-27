import test from 'node:test'
import assert from 'node:assert/strict'
import { Section } from '../src/porter-mesh.js'
import { yoke } from '../src/npcs/cinema.js'
import { gold } from '../src/npcs/workshop.js'

test('Vera’s brass buttons sit on the two shoulder tabs with the neck left clear', () => {
  const buttons = []
  const jacket = Object.create(Section.prototype)
  jacket.begin()
  jacket.oval = (color, x, y, z, w, h) => {
    if (color === gold) buttons.push({ x, y, z, w, h })
  }
  yoke(jacket)
  assert.equal(buttons.length, 2)
  assert.equal(buttons[0].x, -buttons[1].x)
  for (const { x, y, z, w, h } of buttons) {
    assert.ok(Math.abs(x) - w > 9)
    let surface = -Infinity
    for (let i = 0; i < jacket.vertices.length; i += 3) {
      if (Math.hypot(x - jacket.vertices[i], z - jacket.vertices[i + 2]) <= w)
        surface = Math.max(surface, jacket.vertices[i + 1])
    }
    assert.ok(surface > y - h && surface < y)
  }
  assert.equal(jacket.fabric, null)
})

test('The half-belt wraps to both side seams and seats both studs in the back panel', () => {
  const jacket = Object.create(Section.prototype)
  jacket.begin()
  const studs = []
  jacket.oval = (color, x, y, z, w, h, d) => {
    if (color === 0xe9ad58) studs.push({ x, y, z, w, h, d })
  }
  yoke(jacket)
  assert.equal(studs.length, 2)
  assert.equal(studs[0].x, -studs[1].x)
  for (const { x, y, z, w, h, d } of studs) {
    let seam = false
    let surface = Infinity
    for (let i = 0; i < jacket.vertices.length; i += 3) {
      const [u, v, depth] = jacket.vertices.slice(i, i + 3)
      if (Math.abs(v - y) > 2 * h) continue
      if (Math.sign(x) * u > 11 && Math.abs(depth) < 1) seam = true
      if (Math.abs(u - x) < w / 2) surface = Math.min(surface, depth)
    }
    assert.ok(seam)
    assert.ok(z - d > -10 && z - d < surface && z + d > surface)
  }
})
