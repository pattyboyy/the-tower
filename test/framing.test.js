import test from 'node:test'
import assert from 'node:assert/strict'
import { locations } from '../src/locations.js'
import { cast, rides } from '../src/npcs/index.js'
import { visits } from '../src/npcs/residents.js'
import { conversationScale, focusY, followScale } from '../src/framing.js'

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

test('The phone camera fits both figures above long transcripts at every conversation mark', () => {
  for (const { id, room, spot, look } of [...cast, ...visits, ...rides]) {
    const unit = locations[room].playerScale
    const centerX = (spot.x + look.x) / 2
    const centerY = focusY((spot.y + look.y) / 2, unit)
    for (const [width, height] of [
      [320, 142],
      [390, 257],
      [390, 575],
      [680, 448],
    ]) {
      const zoom = conversationScale(spot, look, unit, width, height)
      const scale = unit * zoom
      const shot = id + ' in ' + room + ' at ' + width + 'x' + height
      assert.ok(104 * scale >= 50, shot)
      for (const mark of [spot, look]) {
        const side = width / 2 - Math.abs(mark.x - centerX) * zoom
        const feet = height / 2 + (mark.y - centerY) * zoom
        const crown = feet - 104 * scale
        assert.ok(side >= 50 * scale - 1e-6, shot)
        assert.ok(crown >= 23 * scale - 1e-6, shot)
        assert.ok(height - feet >= 23 * scale - 1e-6, shot)
      }
    }
  }
})
