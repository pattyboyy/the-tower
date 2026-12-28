import test from 'node:test'
import assert from 'node:assert/strict'
import { locations } from '../src/locations.js'
import { cast, rides } from '../src/npcs/index.js'
import { visits } from '../src/npcs/residents.js'
import { conversationFrame, conversationScale, focusY, followScale } from '../src/framing.js'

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

test('The shared clock plate and the transcript leave a centred shot at every mark', () => {
  for (const [width, plate, log] of [[320, 78, 173], [390, 68, 257], [390, 68, 538], [520, 0, 96]]) {
    const { height, center } = conversationFrame(log, plate, 0)
    assert.equal(height, log - plate)
    for (const { id, room, spot, look } of [...cast, ...visits, ...rides]) {
      const unit = locations[room].playerScale
      const zoom = conversationScale(spot, look, unit, width, height, plate ? 15 : 23)
      const mid = focusY((spot.y + look.y) / 2, unit)
      const margin = (plate ? 15 : 23) * unit * zoom
      assert.ok(104 * unit * zoom >= 33, id)
      for (const point of [spot, look]) {
        const feet = center + (point.y - mid) * zoom
        assert.ok(feet - 104 * unit * zoom >= plate + margin - 1e-6, id)
        assert.ok(feet <= log - margin + 1e-6, id)
      }
    }
  }
  assert.ok(conversationFrame(68, 78, 0).height > 0)
})

test('Distant speakers fit between the corner plates or below both plates on short screens', () => {
  for (const { id, room, spot, look } of [...cast, ...visits, ...rides]) {
    const unit = locations[room].playerScale
    for (const log of [96, 173, 295]) {
      const { height, center } = conversationFrame(log, 78, 100, spot, look, unit)
      const zoom = conversationScale(spot, look, unit, 320, height)
      const span = (Math.abs(spot.x - look.x) + 38 * unit) * zoom
      assert.ok(center - height / 2 >= 78 || span <= 100 + 1e-6, id)
      assert.ok(Math.abs(center + height / 2 - log) < 1e-6, id)
    }
  }
})
