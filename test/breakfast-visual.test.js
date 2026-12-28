import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, ShaderMaterial, Texture, Mesh, Raycaster, Vector3 } from 'three'
import { peopleIn } from '../src/npcs/index.js'
import { locations } from '../src/locations.js'

function breakfast() {
  const previous = globalThis.document
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
      }),
    }
    const room = 'beekeeper'
    const scene = new Scene()
    scene.add(new Mesh(undefined, new ShaderMaterial({ uniforms: { plate: { value: new Texture() } } })))
    const people = ['bengt', 'frida'].map((id) => {
      const person = peopleIn(room).find((o) => o.id === id)
      const update = person.model(scene, person, locations[room].playerScale)
      return update
    })
    const hands = scene.getObjectsByProperty('name', 'Fingers')
    const toast = scene.getObjectByName('Pear on toast')
    function tick(u, reduced = false) {
      for (const actor of people)
        actor(
          u + 1.5,
          1 / 60,
          { x: 540, y: 379, h: 0 },
          false,
          { bengt: 'gone', frida: 'down', coffee: u >= 0 ? 'poured' : null, table: u >= 0 ? 'sat' : null },
          reduced,
        )
      scene.updateMatrixWorld(true)
    }

    const mug = scene.getObjectByName('Second mug').getObjectByName('Mug')
    const palm = (i) => toast.worldToLocal(hands[i].getWorldPosition(new Vector3()))
    return { tick, toast, mug, palm }
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
}

test('Hands follow the two edges of the toast through the turn', () => {
  const { tick, palm, toast } = breakfast()
  for (let frame = -12; frame <= 234; frame++) {
    const u = frame / 60
    tick(u)
    if (u < 0.88) assert.equal(toast.visible, false)
    if (u >= 0.92 && u <= 2.94) {
      assert.equal(toast.visible, true)
      assert.ok(Math.abs(palm(3).z + 11.25) < 0.05)
      if (u >= 2.21) assert.ok(Math.abs(palm(2).z + 11.25) < 0.05)
    }
    if (u >= 2.4) {
      const { x, y, z } = palm(1)
      assert.ok(Math.max(x, z) > 10 && Math.max(x, z) < 12, 'Near crust at ' + u)
      assert.ok(Math.abs(y + 0.72) < 0.05)
    }
  }
})
test('The swept hair covers the temples and back of the head through the breakfast turn', () => {
  const { tick, toast } = breakfast()
  const head = toast.parent.getObjectByName('Eyelids').parent
  const ray = new Raycaster()
  for (const t of [-1, 0, 2.9, 5.6, 9.6]) {
    tick(t)
    for (const height of [7.5, 9, 11]) {
      const centre = head.localToWorld(new Vector3(0, height, 0))
      for (const a of [-1.59, -1.36, -0.94, 0, 0.94, 1.36, 1.59]) {
        const start = head.localToWorld(new Vector3(18 * Math.sin(a), height, -18 * Math.cos(a)))
        ray.set(start, centre.clone().sub(start).normalize())
        const [hit] = ray.intersectObject(head, false)
        assert.ok(hit)
        // The dark locks must be in front of the much lighter skin.
        assert.ok(head.geometry.attributes.color.getX(hit.face.a) < 0.35)
      }
    }
  }
})

test('The turned collar clears both sides of the neck and covers the nape as Bengt eats', () => {
  const { tick, toast } = breakfast()
  const torso = toast.parent.getObjectByName('Torso')
  const neck = torso.getObjectByName('Neck')
  const v = new Vector3()
  function span(mesh) {
    const p = mesh.geometry.attributes.position
    let left = Infinity, right = -Infinity, back = Infinity
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      if (mesh === neck) v.applyMatrix4(neck.matrix)
      if (v.y < 34.3 || v.y > 35.8) continue
      left = Math.min(left, v.x)
      right = Math.max(right, v.x)
      back = Math.min(back, v.z)
    }
    assert.ok(left < 0 && right > 0 && back < 0)
    return { left, right, back }
  }
  for (const t of [-1, 0, 1.6, 2.95, 3.9, 5.6, 9.6, 13.6, 17]) {
    tick(t)
    const rim = span(torso), skin = span(neck)
    // The turned edge extends past the six-unit top of the shirt.
    assert.ok(Math.min(-rim.left, rim.right, -rim.back) > 6)
    assert.ok(rim.left < skin.left - 0.6 && rim.right > skin.right + 0.6)
    assert.ok(rim.back < skin.back - 0.6)
  }
})

test('Coffee arrives in a full-size cup with its shadows under it', () => {
  const { tick, mug } = breakfast()
  tick(-0.1)
  const pieces = mug.parent.children
  assert.equal(pieces.length, 3)
  assert.ok(pieces.every((o) => !o.visible))
  tick(0)
  assert.ok(pieces.every((o) => o.visible))
  assert.ok(mug.position.y > 5)
  const size = mug.scale.clone()
  for (let i = 1; i <= 30; i++) {
    tick(i / 60)
    assert.ok(mug.scale.equals(size))
    assert.ok(mug.position.y >= 0)
  }
  assert.ok(mug.position.length() < 0.001)
  assert.ok(pieces.some((o) => o !== mug && o.position.x === 0 && o.position.z === 0))
})
test('Reduced motion skips the handoff and sets the cup down immediately', () => {
  const { tick, toast, mug } = breakfast()
  tick(-1)
  tick(0, true)
  assert.equal(mug.visible, true)
  assert.equal(mug.position.length(), 0)
  assert.equal(toast.visible, true)
  for (const part of ['The stalk', 'Toast, row 1', 'Toast, row 2'])
    assert.equal(toast.getObjectByName(part).visible, false)
  assert.equal(toast.getObjectByName('Toast, row 3').visible, true)
})
