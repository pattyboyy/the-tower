import test from 'node:test'
import assert from 'node:assert/strict'
import { locations } from '../src/locations.js'
import { focusY, overviewScale } from '../src/framing.js'
import { roomContacts } from '../src/contact-labels.js'

test('Every arrival keeps the whole cutaway in frame and the entrance paths clear of the lower controls', () => {
  for (const [name, room] of Object.entries(locations)) {
    const {
      center: [x, y],
      extent: [w, h],
    } = room.camera
    for (const { arrival: p } of room.doors) {
      const cx = p.x,
        cy = focusY(p.y, room.playerScale)
      for (const [width, height, portrait, actions, base, row] of [
        [768, 490, 205, 288, 393, 386],
        [844, 390, 205, 288, 293, 286],
        [390, 844, 162, 256, 760, 750],
        [568, 320, 162, 256, 236, 226],
        [1280, 800, 275, 384, 668, 662],
        [920, 620, 205, 288, 523, 516],
      ]) {
        const zoom = overviewScale(room.camera, cx, cy, width, height)
        assert.ok(zoom > 0 && Number.isFinite(zoom), name)
        assert.ok((Math.abs(x - cx) + w) * zoom <= width / 2 + 0.001, name)
        assert.ok((Math.abs(y - cy) + h) * zoom <= height / 2 + 0.001, name)
        for (const { area: b } of room.doors) {
          const lo = width / 2 + (b.x - cx) * zoom,
            hi = lo + b.width * zoom
          const bottom = height / 2 + (b.y + b.height - cy) * zoom
          assert.ok(
            (bottom <= base || lo >= portrait) && (bottom <= row || hi <= width - actions),
            name + ' ' + width,
          )
        }
      }
    }
  }
})

test('The mezzanine and pool use the space beside the portrait without changing the apartment framing', () => {
  for (const [id, w, h, min] of [
    ['lobby', 768, 490, 0.42],
    ['pool', 960, 540, 0.39],
  ]) {
    const room = locations[id]
    const { x, y } = room.doors.find((d) => d.elevator).arrival
    assert.ok(overviewScale(room.camera, x, focusY(y, room.playerScale), w, h) > min)
  }
  assert.equal(overviewScale(locations.apartment.camera, 449, 729, 1280, 800), 400 / 733)
})

test('Room labels clear the player and prefer the same side while walking', () => {
  const item = { x: 374, head: 326, feet: 360, width: 134, height: 34 }
  for (let i = 0; i < 60; i++) {
    const left = 147 + i
    item.x = 374 + i
    roomContacts([item], { width: 768, height: 490 }, [], {
      left,
      right: left + 356,
      top: 119,
      bottom: 475,
      doors: [{ left: 380 + i, right: 420 + i, top: 413, bottom: 438 }],
      player: { left: 370, right: 398, top: 212, bottom: 268 },
    })
    const { tag } = item
    assert.ok(tag.left > item.x + 16 && tag.left + item.width <= 756)
    assert.ok(tag.length > 0 && Number.isFinite(tag.angle))
  }
})
