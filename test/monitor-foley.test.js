import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Scene, ShaderMaterial, Texture, Vector3 } from 'three'
import { locations } from '../src/locations.js'
import { Section } from '../src/porter-mesh.js'
import { garment } from '../src/npcs/patterns.js'
import { peopleIn } from '../src/npcs/index.js'

function recordist() {
  const scene = new Scene()
  scene.add(new Mesh(undefined, new ShaderMaterial({ uniforms: { plate: { value: new Texture() } } })))
  const p = peopleIn('foley').find((person) => person.id === 'leon')
  const scale = locations.foley.playerScale
  const original = globalThis.document
  let update
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
      }),
    }
    update = p.model(scene, p, scale)
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
  const hand = scene.getObjectsByProperty('name', 'Fingers')[1]
  const cans = scene.getObjectByName('Headphones')
  return {
    head: scene.getObjectByName('Torso').children.find((m) => m.userData.profile === 'Leon'),
    lead: scene.getObjectByName('Headphone lead'),
    cans,
    pose(t, beat = null, reduced = false, facts = {}) {
      update(t, 1 / 60, p.spot, !!beat, facts, reduced, beat ? { beat } : null)
      scene.updateMatrixWorld(true)
      return hand.getWorldPosition(new Vector3()).multiplyScalar(1 / scale)
    },
    tips() {
      return hand.userData.tips.map((i) =>
        cans.worldToLocal(
          hand.localToWorld(new Vector3().fromBufferAttribute(hand.geometry.attributes.position, i)),
        ),
      )
    },
  }
}

test('Leon holds up a finger for his opening line and resumes the take even if the page stays open', () => {
  const { pose } = recordist()
  let last = pose(2.1)
  for (let i = 1; i <= 240; i++) {
    const now = pose(2.1 + i / 60, 'hello')
    assert.ok(now.distanceTo(last) < 4.5)
    if (i >= 33 && i <= 120) assert.ok(now.y > 99)
    if (i >= 165) assert.ok(now.y < 80)
    last = now
  }
})

test('His fingers follow the earpiece as he listens and stay outside the cup', () => {
  const { pose, tips } = recordist()
  for (let frame = 0; frame < 60; frame++) {
    pose(14 + frame / 60)
    const fingers = tips()
    assert.ok(fingers.every((v) => v.x > 11.85))
    assert.ok(fingers.some((v) => v.x < 12.7 && Math.hypot(v.y - 6, v.z) < 2.4))
  }
})

test('A reduced-motion visit holds still, and a stopped performance leaves the pole grounded', () => {
  const { pose } = recordist()
  const still = pose(3, null, true)
  assert.deepEqual(pose(4, 'hello', true), still)
  assert.deepEqual(pose(6, 'hello', true), still)
  const done = pose(7, null, true, { occupancy: 'struck' })
  assert.deepEqual(pose(8, 'hello', true, { occupancy: 'struck' }), done)
  assert.ok(done.y < 60)
})

test('The padded headband sits on the curls through the nod and the listening pose', () => {
  const { pose, head, cans } = recordist()
  const p = head.geometry.attributes.position
  const v = new Vector3()
  for (const t of [7.68, 7.95, 8.28, 14, 14.5, 15]) {
    pose(t)
    let highest = 0
    for (let i = head.userData.faceCount; i < p.count; i++) {
      cans.worldToLocal(head.localToWorld(v.fromBufferAttribute(p, i)))
      if (Math.abs(v.z) > 1.5 || Math.abs(v.x) > 5) continue
      highest = Math.max(highest, v.y)
      // The top of the pad slopes down from the crown to the wire yokes.
      assert.ok(v.y < 19.67 - 0.033 * v.x ** 2, 'curl breaks through the pad')
    }
    assert.ok(highest > 17.8, 'gap beneath the pad')
  }
})

test('The headphone lead follows the socket down to the collar and back, anchored at the hem', () => {
  const { pose, cans, lead } = recordist()
  const pos = lead.geometry.attributes.position
  const ring = (i) => {
    const center = new Vector3()
    for (let j = 0; j < 6; j++) center.add(new Vector3().fromBufferAttribute(pos, i + j))
    return center.multiplyScalar(1 / 6)
  }
  let previous, drop = 0
  const stopped = { occupancy: 'struck' }
  for (let frame = 0; frame <= 390; frame++) {
    pose(5.5 + frame / 60, null, false, frame >= 10 && frame < 200 ? stopped : {})
    assert.ok(lead.visible && pos.array.every(Number.isFinite))
    const jack = ring(0)
    if (previous) assert.ok(previous.distanceTo(jack) < 2)
    previous = jack.clone()
    drop = Math.max(drop, 43 - jack.y)
    const local = cans.worldToLocal(lead.localToWorld(jack))
    assert.ok(local.distanceTo(new Vector3(10.58, 4.25, -3.34)) < 0.001)
    assert.ok(ring(pos.count - 6).distanceTo(new Vector3(6.6, -1.4, -7.85)) < 0.001)
  }
  assert.ok(drop > 13 && previous.y > 40)
  pose(13, null, true, stopped)
  const still = pos.array.slice()
  pose(29, null, true, stopped)
  assert.deepEqual(pos.array, still)
})

test('Twelve open diamonds sit between two ochre borders on the folded yoke', () => {
  const scene = new Scene()
  scene.userData.profile = 'Leon'
  const shirt = new Section(scene)
  garment(shirt, 0x581c2a, [[-5, 13, 9], [20, 13, 9], [27, 14, 9], [34, 5, 5]], 24)
  const { grid, cols } = shirt.bandSurface
  // Compare green with red so shading on the wool cancels out.
  function dye(j, offset) {
    const y = 26.1 - 2.7 * Math.cos(2 * Math.PI * j / cols) ** 2 + offset
    const row = grid.reduce((best, [h], i) => Math.abs(h - y) < Math.abs(grid[best][0] - y) ? i : best, 0)
    const at = 3 * (row * cols + j)
    return shirt.pigment[at + 1] / shirt.pigment[at]
  }
  for (let j = 0; j < cols; j++) {
    assert.ok(dye(j, -4) > 0.4 && dye(j, 3.78) > 0.4)
    const phase = 12 * j / cols % 1
    if (phase === 0) assert.ok(dye(j, 0) > 0.5, 'ochre centre')
    if (phase === 0.25 || phase === 0.75) assert.ok(dye(j, 0) < 0.2, 'burgundy sides')
    if (phase === 0.5) assert.ok(dye(j, 0) > 0.7, 'ivory gap')
  }
})

test('Both of Leon’s bands are knitted into each sleeve from the shoulder to the elbow', () => {
  const { cans, pose } = recordist()
  const sleeves = cans.parent.getObjectsByProperty('name', 'Shoulder')
  assert.equal(sleeves.length, 2)
  pose(7.68)
  for (const { geometry } of sleeves) {
    // Count the connected rows of light wool and check that each row
    // shares its edges with the burgundy sleeve, even under compression.
    const { position, color } = geometry.attributes
    const edges = Array.from({ length: position.count }, () => new Set())
    const index = geometry.index.array
    for (let i = 0; i < index.length; i += 3) {
      for (let j = 0; j < 3; j++) {
        const a = index[i + j], b = index[i + (j + 1) % 3]
        edges[a].add(b)
        edges[b].add(a)
      }
    }
    const wool = new Set(edges.map((_, i) => i).filter((i) => color.getY(i) > 0.4 * color.getX(i)))
    let bands = 0
    while (wool.size) {
      const band = new Set([wool.values().next().value])
      let above = false, below = false
      for (const i of band) {
        wool.delete(i)
        for (const j of edges[i]) {
          if (wool.has(j)) band.add(j)
          else if (!band.has(j)) {
            if (position.getY(j) > position.getY(i)) above = true
            if (position.getY(j) < position.getY(i)) below = true
          }
        }
      }
      assert.ok(above && below, 'floating trim')
      bands++
    }
    assert.equal(bands, 2)
  }
})

test('When Leon takes the headphones off, only the pressed curls spring back', () => {
  const { pose, head } = recordist()
  const p = head.geometry.attributes.position
  pose(5.5)
  const base = p.array.slice()
  const struck = { occupancy: 'struck' }
  for (let i = 1; i <= 28; i++) pose(5.5 + i / 10, null, false, struck)
  let lift = 0
  for (let i = 0; i < p.count; i++) {
    const dy = p.getY(i) - base[3 * i + 1]
    assert.equal(p.getX(i), base[3 * i])
    assert.equal(p.getZ(i), base[3 * i + 2])
    if (i < head.userData.faceCount || Math.abs(p.getZ(i)) >= 3.58) assert.equal(dy, 0)
    assert.ok(dy >= 0)
    lift = Math.max(lift, dy)
  }
  assert.ok(lift > 1 && lift < 2)
  const free = p.array.slice()
  pose(8.5, null, true, struck)
  assert.ok(p.array.every((q, i) => q === free[i]))
  pose(9, null, true)
  assert.ok(p.array.every((q, i) => q === base[i]))
})
