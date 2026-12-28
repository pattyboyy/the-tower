import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Scene, Vector3 } from 'three'
import { locations } from '../src/locations.js'
import { residentsIn } from '../src/npcs/residents.js'
import { point } from '../src/navigation.js'

function counter() {
  const scene = new Scene()
  const saved = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const animate = residentsIn('sorting').map((p) => p.model(scene, p, locations.sorting.playerScale))
    const visitor = point(454, 322)
    const step = (t, facts = {}, reduced = false) => {
      for (const update of animate) update(t, 1 / 60, visitor, false, facts, reduced)
      scene.updateMatrixWorld(true)
    }
    const boy = scene.getObjectByName('Benjamin Vik')
    const head = boy.getObjectByName('Eyelids').parent
    const hands = boy.getObjectsByProperty('name', 'Fingers')
    const bundle = boy.getObjectByName('Bundle of letters')
    const letter = boy.getObjectByName('Envelope')
    return { head, hands, bundle, letter, step }
  } finally {
    if (saved === undefined) delete globalThis.document
    else globalThis.document = saved
  }
}
function hits(part, x, y, slope = 0) {
  const start = part.localToWorld(new Vector3(x, y + slope * (22 - 6.6), 22))
  const direction = new Vector3(0, -slope, -1).transformDirection(part.matrixWorld)
  return new Raycaster(start, direction).intersectObject(part, false)
}

test('The leather binding stays around each shin as Benjamin walks and turns', () => {
  const { head, step } = counter()
  const root = head.parent.parent
  const legs = root.getObjectsByProperty('name', 'Thigh')
  const shins = root.getObjectsByProperty('name', 'Shin')
  assert.equal(legs.length, 2)
  for (const t of [0.1, 0.64, 1.1, 1.45, 6.4, 9, 11.65, 14.1, 18.3]) {
    step(t)
    legs.forEach((leg, index) => {
      const { color, position } = leg.geometry.attributes
      const sectors = new Set()
      for (let i = 0; i < color.count; i++) {
        if (color.getX(i) < 0.23 || color.getY(i) < 0.11) continue
        const p = shins[index].worldToLocal(leg.localToWorld(new Vector3().fromBufferAttribute(position, i)))
        if (p.y < -19.1 || p.y > -18.2) continue
        const radius = Math.hypot(p.x, p.z)
        assert.ok(radius > 4 && radius < 6.6)
        sectors.add(Math.floor(6 * Math.atan2(p.x, p.z) / Math.PI))
      }
      assert.equal(sectors.size, 12, 'unbroken ankle trim')
    })
  }
})

test('Benjamin’s curls make a continuous sweep below the cap as he turns at the counter', () => {
  const { head, step } = counter()
  const ray = new Raycaster()
  for (const time of [2.1, 7.38, 8.48, 11, 17.4]) {
    step(time)
    // Check the silhouette along the nape from one ear to the other.
    // The curls should stand clear of the skull without projecting
    // beyond the soft crown.
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.23
      const outward = new Vector3(Math.sin(a), 0, -Math.cos(a))
      const start = head.localToWorld(outward.clone().multiplyScalar(21).setY(5))
      ray.set(start, outward.clone().negate().transformDirection(head.matrixWorld))
      const [hit] = ray.intersectObject(head, false)
      const { x, z } = head.worldToLocal(hit.point)
      const radius = Math.hypot(x / 7.49, z / 8.28) // Relative to the oval cap band.
      assert.ok(radius > 0.96 && radius < 1.12, 'nape at ' + time + ' / ' + i)
    }
  }
})

test('The cap leaves a sightline to both eyes and the satchel strap clears the turning shoulder', () => {
  const { head, step } = counter()
  const coat = head.parent
  for (const t of [1, 7, 8.5, 11, 14, 18.6]) {
    step(t)
    for (const side of [-1, 1]) {
      const eye = hits(head, side * 2.85, 6.31, 0.47)[0]
      assert.ok(eye.face.a < head.userData.faceCount)
    }
    // The leather must remain in front of the twill, including when the
    // elbow is lifted to bring the parcel up to the counter.
    for (const y of [18, 21, 24.4, 29, 30]) {
      const [strap, coatFront] = hits(coat, -6.75, y)
      const gap = coat.worldToLocal(strap.point).z - coat.worldToLocal(coatFront.point).z
      assert.ok(gap > 0.1 && gap < 1.1, 'chest at ' + t + ' / ' + y)
    }
    for (const z of [-4, -2, 0, 2, 4]) {
      const top = coat.localToWorld(new Vector3(-8.6, 50, z))
      const down = new Vector3(0, -1, 0).transformDirection(coat.matrixWorld)
      const [strap, shoulder] = new Raycaster(top, down).intersectObject(coat, false)
      const gap = coat.worldToLocal(strap.point).y - coat.worldToLocal(shoulder.point).y
      assert.ok(gap > 0.15 && gap < 1.9, 'shoulder at ' + t + ' / ' + z)
    }
  }
})
test('Benjamin holds the bundle with one hand and draws the loose envelope with the other', () => {
  const { step, hands, letter, bundle } = counter()
  const facts = { parcel: 'returned', boy: 'round' }
  const inProp = (part, hand) => part.worldToLocal(hand.getWorldPosition(new Vector3()))
  for (let i = 0; i < 128; i++) {
    step(i / 20, facts)
    assert.ok(bundle.visible && letter.visible)
    const support = inProp(bundle, hands[1])
    assert.ok(Math.abs(support.x) < 1.1 && Math.abs(support.y + 4.5) < 0.3 && Math.abs(support.z) < 2.2)
    // On entering with a route already assigned he is 60 seconds into
    // the 6.4-second loop. Check both the pull and the reading pose.
    const phase = (60 + i / 20) % 6.4
    if (phase > 1.21 && phase < 4.59) {
      const grip = inProp(letter, hands[0])
      assert.ok(grip.distanceTo(new Vector3(-6.5, -2, 0.4)) < 0.01)
    }
  }
})

test('The post horn stays above the folded cloth from the mouthpiece to the bell', () => {
  const { head, step } = counter()
  step(1)
  const color = head.geometry.attributes.color
  // Trace the two ends, the dip in the tube, and the loop. The dark
  // backing alone should not count as a visible brass highlight.
  for (const [x, y] of [[-2.8, 14.25], [-2, 13.14], [-0.7, 14.88], [0, 12.84], [1.8, 13.56], [2.4, 14.88]]) {
    const visible = [-0.12, 0, 0.12].some((offset) => {
      const hit = hits(head, x, y + offset)[0]
      if (!hit) return false
      const i = hit.face.a
      return color.getX(i) > 0.2 && color.getX(i) > 4 * color.getZ(i)
    })
    assert.ok(visible, 'cap hides the badge at ' + [x, y])
  }
})

test('The wax-red fastening and folded pocket stay clear of the tunic as Benjamin turns', () => {
  const { step, head } = counter()
  const coat = head.parent
  const { color } = coat.geometry.attributes
  for (const t of [0, 6.41, 11.81, 12.17, 18.47, 20.12]) {
    step(t)
    const [button] = hits(coat, 6.75, 21.19)
    assert.ok(color.getX(button.face.a) > 4 * color.getY(button.face.a))
    // On either side of the fastening the flap stands proud of the
    // pocket, with a second, narrower gap above the body of the coat.
    for (const x of [4.32, 8.91]) {
      const layers = hits(coat, x, 22.87).map(({ point }) => coat.worldToLocal(point).z)
      assert.ok(layers[0] - layers[1] > 0.18 && layers[0] - layers[1] < 0.69)
      assert.ok(layers[1] - layers[2] > 0.12 && layers[1] - layers[2] < 0.9)
    }
  }
})
