import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, MeshStandardMaterial, Vector3 } from 'three'
import { Tailored } from '../src/npcs/atelier.js'
import { jacket } from '../src/npcs/rounds.js'

test('Nina’s two waves follow each folded panel across the side seams and clear the hem stripes', () => {
  const root = new Group()
  root.userData.profile = 'Nini'
  const material = new MeshStandardMaterial()
  material.finishes = new Map()
  const shirt = new Tailored(root, material, 'Torso')
  jacket(shirt, 0x159894, -2)
  const { grid, cols, start } = shirt.bandSurface
  const at = (row, col) => new Vector3().fromArray(shirt.vertices, start + 3 * (row * cols + col))
  // Tailored duplicates the two end rings for independent cap normals.
  const stripe = (row, col) => at(grid.length + 2 + row, col)
  for (let i = 0; i < cols; i++) {
    assert.ok(stripe(0, i).y > stripe(5, i).y + 0.7)
    assert.ok(stripe(3, i).y > 14)
    for (let row = 0; row < 6; row++) {
      const v = stripe(row, i)
      assert.ok(v.distanceTo(stripe(row, (i + 1) % cols)) < 1.6)
      const r = grid.findIndex((_, j) => at(j, i).y >= v.y)
      const a = at(r - 1, i)
      const b = at(r, i)
      const cloth = a.lerp(b, (v.y - a.y) / (b.y - a.y))
      const gap = v.distanceTo(cloth)
      assert.ok(gap > 0.08 && gap < 0.29)
    }
  }
  assert.ok(shirt.vertices.every(Number.isFinite))
  assert.equal(shirt.pigment.length, shirt.vertices.length)
})
