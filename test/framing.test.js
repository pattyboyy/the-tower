import test from 'node:test'
import assert from 'node:assert/strict'
import { locations } from '../src/locations.js'
import { focusY, followScale } from '../src/framing.js'

test('Every map frames the porter at the same height, including elevated arrivals', () => {
  for (const [name, room] of Object.entries(locations)) {
    const scale = room.playerScale
    assert.ok(Number.isFinite(scale) && scale > 0, name)
    for (const [width, height] of [
      [1280, 800],
      [390, 844],
    ]) {
      const zoom = followScale(scale, width, height)
      const expected = (104 * Math.min(height, width * 1.35)) / 620
      for (const { arrival } of room.doors) {
        const center = focusY(arrival.y, scale)
        const feet = (arrival.y - center) * zoom
        const head = (arrival.y - 104 * scale - center) * zoom
        assert.ok(Math.abs(feet - expected / 2) < 1e-6, name)
        assert.ok(Math.abs(head + expected / 2) < 1e-6, name)
      }
    }
  }
})
