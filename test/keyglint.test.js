import test from 'node:test'
import assert from 'node:assert/strict'
import { locations } from '../src/locations.js'
import { keyGlint } from '../src/keyglint.js'
import { crossings } from '../src/crossings.js'

function collect(name, room) {
  const patches = [],
    lamps = []
  keyGlint(name, room, {
    rect: (x, y, w, h) => ({ x, y, w, h }),
    patch: (kind, area, tint, power, speed, angle, phase) => patches.push({ kind, area, speed, angle, phase }),
    lamp: (x, y, size, tint, power, reflection) => lamps.push({ x, y, size, power, reflection }),
  })
  return { patches, lamps }
}

test('Brass catches sit inside both painted entrances of each hidden crossing and nowhere else', () => {
  const counts = new Map()
  for (const [name, room] of Object.entries(locations)) {
    const { patches, lamps } = collect(name, room)
    const hidden = room.doors.filter((d) => d.link && !d.link.signed)
    assert.equal(patches.length, hidden.length, name)
    assert.equal(lamps.length, hidden.length, name)
    hidden.forEach((door, i) => {
      const {
        kind,
        area: { x, y, w, h },
        angle,
      } = patches[i]
      assert.equal(kind, 'keyglint')
      assert.ok(door.inside(x, y), name)
      assert.ok(w === h && w > 0 && Number.isFinite(angle), name)
      assert.deepEqual([lamps[i].x, lamps[i].y], [x, y])
      counts.set(door.link.id, (counts.get(door.link.id) ?? 0) + 1)
    })
  }
  for (const link of crossings) assert.equal(counts.get(link.id) ?? 0, link.signed ? 0 : 2, link.id)
})

test('Reflected light peaks on the bevel sweep and stays steady at a held room time', () => {
  const { patches, lamps } = collect('laundry', locations.laundry)
  const { speed, phase } = patches[0]
  const { reflection } = lamps[0]
  const period = (2 * Math.PI) / speed
  const peak = period - phase / speed
  const resting = reflection(2.7)
  for (let i = 0; i < 3; i++) {
    const t = peak + i * period
    assert.equal(reflection(t), 1)
    assert.ok(reflection(t - period / 8) < 0.4)
    assert.ok(reflection(t + period / 8) < 0.4)
    assert.ok(reflection(t + period / 2) > 0)
  }
  assert.equal(reflection(2.7), resting)
})
