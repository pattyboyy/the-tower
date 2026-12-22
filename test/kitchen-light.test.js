import test from 'node:test'
import assert from 'node:assert/strict'
import { curtains } from '../src/curtains.js'
import { Mesh, PlaneGeometry, MeshBasicMaterial } from 'three'
test('Morning light tracks the gingham hem and stops with the clock', () => {
  const cloth = [],
    meshes = []
  const patch = (name) => {
    const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial())
    meshes.push(m)
    if (name === 'gingham') cloth.push(m)
    return m
  }
  const edge = { value: 0 }
  const run = curtains({ patch }, edge)
  const pos = cloth[0].geometry.attributes.position
  const anchor = pos.count - 33 + 20
  const x0 = pos.getX(anchor)
  const top = pos.array.slice(0, 99)
  const record = []
  for (let frame = 0; frame <= 480; frame++) {
    const t = frame / 60
    run(t)
    assert.deepEqual(pos.array.slice(0, 99), top)
    assert.equal(edge.value, pos.getX(anchor) - x0)
    const v = pos.version
    run(t)
    assert.equal(pos.version, v)
    record.push(edge.value)
  }
  const delta = Math.max(...record.slice(1).map((v, i) => Math.abs(v - record[i])))
  assert.ok(delta < 1.5 && Math.max(...record) - Math.min(...record) > 4)
  for (const mesh of meshes) {
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
})
