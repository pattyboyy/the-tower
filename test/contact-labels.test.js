import { test } from 'node:test'
import assert from 'node:assert/strict'
import { placeContact, arrangeContacts } from '../src/contact-labels.js'

const screen = { width: 740, height: 390 }
const corners = [
  { left: 525, right: 720, top: 19, bottom: 70, width: 195 },
  { left: 20, right: 205, top: 290, bottom: 370, width: 185 },
]
const place = (x, head = 184, side) =>
  placeContact({ x, head, feet: head + 61, width: 120, height: 34, side }, screen, corners)

test('A name stays directly above its speaker in open space', () => {
  const tag = place(404)
  assert.equal(tag.top + 34 + 9, 184)
  assert.equal(tag.left + tag.tip, 404)
  assert.equal(tag.pointer, 'down')
  assert.equal(tag.distant, false)
})

test('At each edge the visible fragment becomes a full button pointing outwards', () => {
  for (const [x, pointer, distant] of [[-61,'left',true],[-59,'left',false],[799,'right',false],[801,'right',true]]) {
    const tag = place(x)
    assert.equal(tag.distant, distant)
    assert.equal(tag.pointer, pointer)
    assert.ok(tag.left >= 11 && tag.left + 120 <= screen.width - 11)
  }
  assert.equal(place(42).left + place(42).tip, 42)
  assert.ok(place(125, 362).top + 34 < corners[1].top)
  assert.equal(place(300, -80).distant, true)
  assert.equal(place(300, 440).distant, true)
})

test('Liv clears the clock and the name follows continuously across the centre', () => {
  let previous = place(695, 40)
  for (let i = 1; i <= 400; i++) {
    const x = 695 - i
    const head = 40 + Math.max(0, i - 270)
    const next = place(x, head, previous.side)
    assert.ok(next.top >= corners[0].bottom + 13)
    assert.ok(Math.abs(next.top - previous.top) <= 1)
    assert.ok(Math.abs(next.left - previous.left) <= 6)
    if (head < 116) assert.ok(next.left + 120 < x)
    previous = next
  }
  assert.equal(previous.side, 0)
  assert.equal(previous.pointer, 'down')
})

test('Two speakers clear each other at the Foley table and below the Sorting Hall clock', () => {
  for (const [x, y, u, v] of [[351, 186, 400, 196], [441, 86, 548, 44], [341, 98, 446, 141]]) {
    const a = { x, head: y, feet: y + 64, width: 116, height: 34 }
    const b = { x: u, head: v, feet: v + 64, width: 144, height: 34 }
    arrangeContacts([b, a], screen, corners)
    assert.ok(a.tag.left + a.width + 12 <= b.tag.left)
    assert.ok(a.tag.left >= 11 && b.tag.left + b.width <= 729)
    assert.ok(a.tag.top >= 83 && b.tag.top >= 83)
    if (y < 100) assert.ok(a.tag.left + a.width < x)
    if (v < 100) assert.ok(b.tag.left > u)
  }
})

test('An offscreen speaker does not displace the other button', () => {
  const a = { x: -80, head: 200, feet: 260, width: 116, height: 34 }
  const b = { ...a, x: 10 }
  arrangeContacts([a, b], screen, corners)
  assert.ok(a.tag.distant)
  assert.deepEqual(b.tag, placeContact(b, screen, corners))
})

test('Close portraits use the open strip between the title and clock and stay clear on a pan', () => {
  const hud = [
    { left: 35, right: 284, width: 249, top: 27, bottom: 93 },
    { left: 971, right: 1190, width: 219, top: 34, bottom: 73 },
  ]
  const screen = { width: 1216, height: 790 }
  const item = { x: 701, head: 68, feet: 412, width: 148, height: 34 }
  const held = placeContact(item, screen, hud)
  assert.equal(held.top + item.height + 9, item.head)
  assert.equal(held.pointer, 'down')
  for (let x = 0; x <= screen.width; x += 2) {
    const tag = placeContact({ ...item, x }, screen, hud)
    for (const rect of hud)
      assert.ok(tag.left >= rect.right + 10 || tag.left + item.width <= rect.left - 10 || tag.top >= rect.bottom + 12)
    if (tag.top > item.head + 17)
      assert.ok(tag.left > x + 52 || tag.left + item.width < x - 52, 'face at ' + x)
    item.side = tag.side
  }
})

test('The two names stay readable as the suitcase approaches the counter', () => {
  const malte = { x: 480, head: 156, feet: 285, width: 143, height: 34 }
  const sylvia = { x: 703, head: 251, feet: 380, width: 171, height: 34 }
  let previous
  for (let step = 0; step < 155; step++) {
    malte.x += 1
    malte.head += 0.43
    malte.feet += 0.43
    arrangeContacts([malte, sylvia], { width: 1050, height: 648 }, [])
    const left = sylvia.tag.left
    if (previous) assert.ok(Math.abs(left - previous) < 3)
    if (sylvia.tag.top - malte.tag.top < 40) assert.ok(malte.tag.left + malte.width + 12 <= left)
    previous = left
  }
})

test('A name pinned to the screen edge moves above an approaching hat', () => {
  const visitor = { x: 302, head: 290, feet: 448, width: 122, height: 30 }
  const clerk = { x: 443, head: 343, feet: 501, width: 145, height: 30 }
  arrangeContacts([clerk, visitor], { width: 430, height: 858 }, [])
  assert.equal(clerk.tag.top, visitor.tag.top)
  assert.ok(clerk.tag.top + clerk.height < visitor.head)
  assert.ok(visitor.tag.left + visitor.width + 12 < clerk.tag.left)
  assert.ok(clerk.tag.left + clerk.width <= 419)
})

test('The name beside Asta’s hat stays put throughout the photographer’s approach', () => {
  const screen = { width: 986, height: 674 }
  const hud = [
    { left: 24, right: 255, width: 231, top: 23, bottom: 88 },
    { left: 745, right: 956, width: 211, top: 24, bottom: 73 },
  ]
  const asta = { x: 324, head: 112, feet: 287, width: 116, height: 34 }
  const frank = { x: 677, head: 258, feet: 433, width: 144, height: 34 }
  const left = placeContact(asta, screen, hud).left
  for (let i = 0; i <= 150; i++) {
    frank.x = 677 - i
    frank.head = 258 - 0.42 * i
    frank.feet = frank.head + 175
    arrangeContacts([asta, frank], screen, hud)
    assert.equal(asta.tag.left, left)
    assert.ok(frank.tag.left < frank.x)
    assert.ok(asta.tag.left + asta.width < frank.tag.left)
  }
})
