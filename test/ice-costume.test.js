import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { residentsIn } from '../src/npcs/residents.js'
import { locations } from '../src/locations.js'
import { Section } from '../src/porter-mesh.js'
import { iceHair, iceCollar, iceYoke } from '../src/npcs/ice-costume.js'

function skater() {
  const liv = residentsIn('rink')[0]
  const scene = new Scene()
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const update = liv.model(scene, liv, locations.rink.playerScale)
    return {
      boots: scene.getObjectsByProperty('name', 'Shoe'),
      knees: scene.getObjectsByProperty('name', 'Shin'),
      pose: (t, quiet = false) => update(t, 1 / 60, liv.look, false, {}, quiet),
    }
  } finally {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
}

test('The seven pearls and their bezels follow the curve of the panel', () => {
  const chest = (x, y) => 11 - 0.042 * x * x - 0.13 * (y - 21)
  const beads = []
  iceYoke({
    chest,
    stroke() {},
    oval(color, x, y, z, w, h, depth) {
      if (y > 22) beads.push({ x, y, z, depth })
    },
  })
  assert.equal(beads.length, 14)
  for (const { x, y, z, depth } of beads) assert.ok(Math.abs(z - chest(x, y)) < depth)
})

test('The boot tops follow the shins through deep edges while the steel stays rigid', () => {
  const { boots, knees, pose } = skater()
  const v = new Vector3(), axis = new Vector3()
  const bind = boots.map(boot => boot.geometry.attributes.position.array.slice())
  for (const time of [0.2, 2, 3.8, 5.75, 7.42, 8.62, 9, 10.1, 12.5, 16.66]) {
    pose(time)
    for (const [j, boot] of boots.entries()) {
      axis.subVectors(knees[j].position, boot.position).normalize()
      const { position, normal } = boot.geometry.attributes
      let count = 0
      for (let i = 0; i < position.count; i++) {
        const h = bind[j][3 * i + 1]
        v.fromBufferAttribute(position, i)
        if (h < 0) assert.ok(v.equals(new Vector3().fromArray(bind[j], i * 3)))
        if (h >= 7.8) {
          count++
          assert.ok(Math.abs(v.applyQuaternion(boot.quaternion).dot(axis) - h) < 0.00001)
        }
        assert.ok(v.fromBufferAttribute(normal, i).length() < 1.001)
      }
      assert.ok(count > 24)
    }
  }
})

test('Boot fit returns to the same pose after a spin and stays still in reduced motion', () => {
  const { boots, pose } = skater()
  const state = () => boots.map(b => b.geometry.attributes.position.array.slice())
  pose(7.42)
  const start = state()
  pose(9.1)
  assert.ok(state().some((p, j) => p.some((n, i) => Math.abs(n - start[j][i]) > 1)))
  pose(7.42)
  assert.deepEqual(state(), start)
  pose(8.4, true)
  const quiet = state()
  pose(16.25, true)
  assert.deepEqual(state(), quiet)
})

function tailoring() {
  const part = new Section(new Scene())
  const points = new Map()
  part.vertex = (color, x, y, z, shade) => {
    if (!points.has(color)) points.set(color, [])
    points.get(color).push(new Vector3(x, y, z))
    return Section.prototype.vertex.call(part, color, x, y, z, shade)
  }
  return { part, points }
}

test('The hairband dips below the knot at the nape and holds all three pins', () => {
  const { part, points } = tailoring()
  const pins = []
  part.oval = (color, x, y, z) => pins.push(new Vector3(x, y, z))
  iceHair(part, 0x602b19)
  const band = points.get(0xffefce)
  const back = band.filter(v => v.z < -8 && Math.abs(v.x) < 1)
  const front = band.filter(v => v.z > 7 && Math.abs(v.x) < 1)
  assert.ok(back.length && front.length)
  assert.ok(Math.max(...back.map(v => v.y)) < Math.min(...front.map(v => v.y)))
  assert.equal(pins.length, 3)
  for (const pin of pins) assert.ok(band.some(v => v.distanceTo(pin) < 0.45))
  assert.equal(part.fabric, null)
})

test('Every collar pearl meets the gold piping and the turned edge clears the shoulder seams', () => {
  const { part, points } = tailoring()
  iceCollar(part)
  const trim = points.get(0xf3c384)
  const pearls = points.get(0xfffcdf)
  assert.ok(trim.every(v => Math.abs(v.x) < 8.5 && v.y > 28))
  assert.equal(pearls.length % 32, 0)
  const size = pearls.length / 32
  for (let i = 0; i < 32; i++) {
    const pearl = pearls.slice(i * size, (i + 1) * size)
    assert.ok(pearl.some(p => trim.some(v => v.distanceTo(p) < 0.3)))
  }
  assert.equal(part.fabric, null)
})
