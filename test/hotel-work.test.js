import test from 'node:test'
import assert from 'node:assert/strict'
import { Color, Matrix4, Raycaster, Scene, Triangle, Vector3 } from 'three'
import { residentsIn } from '../src/npcs/residents.js'
import { foreground } from '../src/foreground.js'
import { ground, world } from '../src/navigation.js'
import { locations } from '../src/locations.js'

function shift(room, visitor) {
  const scene = new Scene()
  const person = { ...residentsIn(room)[0] }
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const update = person.model(scene, person, locations[room].playerScale)
    return {
      scene,
      frame(t, reduced = false, active = false, speech) {
        update(t, 1 / 60, visitor, active, {}, reduced, speech)
        scene.updateMatrixWorld(true)
      },
    }
  } finally {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
}

test('Both laundry moths sit on the outside of the sleeves clear of the cuff during work and conversation', () => {
  const { scene, frame } = shift('linen', { x: 400, y: 390, h: 0 })
  const arms = scene.getObjectsByProperty('name', 'Shoulder')
  assert.equal(arms.length, 2)
  const sides = new Set()
  for (const arm of arms) {
    const { color } = arm.geometry.attributes
    const wings = []
    const dye = new Color(0xd55438)
    for (let i = 0; i < color.count; i++) {
      const k = color.getX(i) / dye.r
      if (k > 0 && Math.abs(color.getY(i) - k * dye.g) < 1e-5 &&
          Math.abs(color.getZ(i) - k * dye.b) < 1e-5) wings.push(i)
    }
    assert.equal(wings.length, 16)
    const point = new Vector3()
    for (const t of [0, 2.5, 3.5, 5, 8, 10]) {
      frame(t, t === 10, t >= 8)
      for (const i of wings) {
        arm.getVertexPosition(i, point)
        assert.ok(Math.abs(point.x) > 3 && point.y > -9 && point.y < -1)
        sides.add(Math.sign(point.x))
      }
    }
  }
  assert.equal(sides.size, 2)
})

test('The tilted pillbox clears the wave and covers the roots as Nadia looks down', () => {
  const { scene, frame } = shift('reception', { x: 399, y: 307, h: 0 })
  const head = scene.getObjectByName('Torso').getObjectByName('Nadia Berg')
  const { finishKind } = head.geometry.attributes
  const ray = new Raycaster()
  function finish(x, y, z, dx, dy, dz) {
    ray.set(head.localToWorld(new Vector3(x, y, z)), new Vector3(dx, dy, dz).transformDirection(head.matrixWorld))
    const [hit] = ray.intersectObject(head, false)
    assert.ok(hit)
    return finishKind.getX(hit.face.a)
  }
  for (const t of [1.5, 10.2, 17.6, 20.3]) {
    frame(t)
    // Under the raised side, the curls must reach the lining.
    for (const z of [-3, 0, 3, 5]) {
      for (const y of [10, 11.5, 13]) {
        assert.ok(Math.abs(finish(-20, y, z, 1, 0, 0) - 0.57) < 0.001, 'Exposed temple at ' + [y, z])
      }
    }
    // Look down over the whole crown for hair poking through the velvet.
    for (const x of [-2, 2, 6]) {
      for (const z of [-4, 0, 4]) {
        assert.ok(Math.abs(finish(x, 30, z, 0, -1, 0) - 0.82) < 0.001, 'Crown at ' + [x, z])
      }
    }
  }
})

test('The velvet crown gathers into eight pleats below the covered button', () => {
  const { scene, frame } = shift('reception', { x: 399, y: 307, h: 0 })
  const head = scene.getObjectByName('Torso').getObjectByName('Nadia Berg')
  frame(17.6)
  // Trace a circle about halfway up the crown, looking down its tilted axis.
  const ray = new Raycaster()
  const axis = new Vector3(0, 0, 1)
  const down = new Vector3(0, -1, 0).applyAxisAngle(axis, -0.31).transformDirection(head.matrixWorld)
  const height = (x, z) => {
    const origin = new Vector3(x, 14, z).applyAxisAngle(axis, -0.31)
    origin.add(new Vector3(1.14, 12.08 + 0.014 * z, -0.53))
    ray.set(head.localToWorld(origin.clone()), down)
    const [hit] = ray.intersectObject(head, false)
    assert.ok(hit)
    return 14 - origin.distanceTo(head.worldToLocal(hit.point))
  }
  const folds = Array.from({ length: 48 }, (_, i) => {
    const a = i * Math.PI / 24
    return height(3.75 * Math.sin(a), 4.12 * Math.cos(a))
  })
  const valleys = folds.filter((v, i) => v < folds[(i + 47) % 48] && v < folds[(i + 1) % 48])
  assert.equal(valleys.length, 8)
  assert.ok(Math.max(...folds) - Math.min(...folds) > 0.3)
  assert.ok(height(0, 0) > Math.max(...folds))
})

test('The raised bow clears Nadia’s chin at the bell, the ledger and the key handoff', () => {
  const { scene, frame } = shift('reception', { x: 420, y: 310, h: 0 })
  const torso = scene.getObjectByName('Torso')
  const head = torso.getObjectByName('Nadia Berg')
  const { position, color } = torso.geometry.attributes
  const bow = []
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) < 28 || position.getZ(i) < 7 || Math.abs(position.getX(i)) > 6) continue
    if (color.getX(i) > 1.5 * color.getY(i) && color.getY(i) > 3 * color.getZ(i)) bow.push(i)
  }
  for (const s of [-1, 1]) assert.ok(bow.some((i) => position.getX(i) * s > 5))
  const v = new Vector3()
  for (let i = 0; i <= 240; i++) {
    frame(i / 10, false, i >= 177 && i <= 193)
    const local = head.matrix.clone().invert()
    for (const j of bow) {
      torso.getVertexPosition(j, v).applyMatrix4(local)
      // In head space the jaw tapers below the mouth. The high wing
      // passes beside the chin as she looks across the page.
      const halfWidth = v.y < -1 ? 4.5 : v.y < 0.55 ? 5.35 : 6.8
      assert.ok(v.y < -2.64 || v.z > 7.65 || Math.abs(v.x) > halfWidth, 'Bow touches chin at frame ' + i)
    }
  }
})

test('The satin pleats stay visible across both wings of the reception bow', () => {
  const { scene, frame } = shift('reception', { x: 399, y: 307, h: 0 })
  const torso = scene.getObjectByName('Torso')
  const { finishKind } = torso.geometry.attributes
  const ray = new Raycaster()
  frame(10.2)
  for (const side of [-1, 1]) {
    const depths = []
    for (let i = -7; i <= 7; i++) {
      const origin = new Vector3(side * 3.6, 31.18 + side * 0.25 + i * 0.24, 20)
      ray.set(torso.localToWorld(origin), new Vector3(0, 0, -1).transformDirection(torso.matrixWorld))
      const [hit] = ray.intersectObject(torso, false)
      assert.ok(hit)
      assert.ok(Math.abs(finishKind.getX(hit.face.a) - 0.44) < 0.001, 'Collar showing through silk')
      depths.push(torso.worldToLocal(hit.point).z)
    }
    // The centre ridge stands proud of a trough above and below it.
    const ridge = Math.max(...depths.slice(6, 10))
    assert.ok(ridge > Math.min(...depths.slice(1, 6)) + 0.3)
    assert.ok(ridge > Math.min(...depths.slice(10, 14)) + 0.2)
  }
})

test('Nadia keeps both embroidered cuffs clear of the jacket as she writes and offers the keys', () => {
  const { scene, frame } = shift('reception', { x: 399, y: 307, h: 0 })
  const arms = scene.getObjectsByProperty('name', 'Shoulder')
  const cuffs = scene.getObjectsByProperty('name', 'Forearm')
  assert.equal(cuffs.length, 2)
  const ray = new Raycaster()
  for (const t of [0.37, 1.9, 3.1, 9.8, 10.4, 17.6, 18.6, 19.1, 24]) {
    frame(t, t === 24, t === 18.6)
    for (const [i, cuff] of cuffs.entries()) {
      // Probe the four gold peaks and the notches above the wrist.
      for (let j = 0; j < 8; j++) {
        const a = j * Math.PI / 4
        const axis = new Vector3(0.92 * Math.sin(a), 0, Math.cos(a))
        ray.ray.origin.copy(axis).multiplyScalar(6).setY(j % 2 ? -10.58 : -12.78).applyMatrix4(cuff.matrixWorld)
        ray.ray.direction.copy(axis).negate().transformDirection(cuff.matrixWorld)
        // On a tight bend the upper arm is behind the hand. Compare
        // against the cloth between wrist and elbow, excluding the bicep.
        const hit = ray.intersectObjects([cuff, arms[i]], false).find(({ object, face }) =>
          object === cuff || Math.min(face.a, face.b, face.c) < 8 * 28,
        )
        assert.ok(hit?.object === cuff, 'Sleeve covers the braid at ' + t)
        const { color } = cuff.geometry.attributes
        assert.ok(color.getX(hit.face.a) > 0.55, 'Missing gold on the turned edge')
      }
    }
  }
})

test('Nadia lifts the nib, holds the same line for a guest and resumes before returning the pen', () => {
  const { scene, frame } = shift('reception', { x: 420, y: 310, h: 0 })
  const pen = scene.getObjectByName('Fountain pen')
  const head = scene.getObjectByName('Torso').getObjectByName('Nadia Berg')
  const hand = scene.getObjectByName('Fingers')
  const v = new Vector3()
  const pos = hand.geometry.attributes.position
  const [, , , index, thumb] = hand.userData.digits
  const clock = (i, active = false) => frame(16 + i / 60, false, active)
  clock(0)
  const rest = pen.position.clone()
  const local = pen.matrixWorld.clone()
  let overSpine = false, finished = false
  for (let i = 1; i <= 416; i++) {
    const talking = i > 105 && i <= 235
    clock(i, talking)
    const { x, y, z } = pen.position
    if (x > -8 && x < 8) {
      assert.ok(y > 0.96 + 0.99 * Math.sin(Math.abs(x) * 0.254), 'nib below page')
      if (Math.abs(x) < 0.34) {
        assert.ok(y > 2.65)
        overSpine = true
      }
      if (x > 6) finished = true
    }
    if (i === 105) {
      assert.ok(head.rotation.x > 0.36)
      assert.ok(x > -8 && x < -4)
    }
    if (i === 155 || i === 235) {
      assert.ok(head.rotation.x < -0.06)
      assert.ok(y > 4.6)
      assert.ok(x > -8 && x < -4 && z < 0)
    }
    if (i === 276) assert.ok(head.rotation.x > 0.36 && y < 2.5)
    // Measure the skin in the barrel's own frame, including pickup and release.
    local.copy(pen.matrixWorld).invert().multiply(hand.matrixWorld)
    let finger = Infinity, pad = Infinity
    for (let j = 0; j < pos.count; j++) {
      v.fromBufferAttribute(pos, j).applyMatrix4(local)
      if (v.y < 2 || v.y > 15.47) continue
      const radius = Math.hypot(v.x, v.z)
      if (radius < 0.41) assert.fail('hand inside barrel on frame ' + i)
      if (j >= thumb) pad = Math.min(pad, radius)
      else if (j >= index) finger = Math.min(finger, radius)
    }
    if (!pen.position.equals(rest)) assert.ok(finger < 0.83 && pad < 0.71, 'lost grip at ' + i)
  }
  assert.ok(overSpine && finished)
  assert.deepEqual(pen.position, rest)
})

test('Nadia holds the keys during a greeting and settles immediately with reduced motion', () => {
  const { scene, frame } = shift('reception', { x: 420, y: 310, h: 0 })
  const keys = scene.getObjectByName('Room keys')
  const head = scene.getObjectByName('Torso').getObjectByName('Nadia Berg')
  frame(2.4)
  const offered = keys.position.clone()
  for (let i = 1; i <= 150; i++) frame(2.4 + i / 60, false, true)
  assert.ok(keys.position.distanceTo(offered) < 0.001)
  frame(5, true, true)
  const still = head.matrixWorld.clone()
  frame(18, true, true)
  assert.deepEqual(head.matrixWorld, still)
  frame(19, true)
  assert.ok(head.rotation.x > 0.05)
})

test('The letter rack stays clear of the bell, the uniform and the swinging room keys', () => {
  const { scene, frame } = shift('reception', { x: 403, y: 312, h: 0 })
  frame(0)
  const rack = scene.getObjectByName('Letter rack')
  const home = rack.matrixWorld.clone()
  const local = home.clone().invert()
  const v = new Vector3()
  rack.geometry.computeBoundingBox()
  const box = rack.geometry.boundingBox.clone().expandByScalar(0.18)
  const shelf = foreground('reception').find(({ points }) => points.some((p) => p.x === 425 && p.y === 193))
  const gap = v.set(0, box.min.y + 0.18, 0).applyMatrix4(home).y - shelf.points[0].h
  assert.ok(gap > 0 && gap < 0.5)
  const neighbours = ['Walnut foot', 'Torso', 'Fingers', 'Brass key', 'Enamel fob']
    .flatMap((name) => scene.getObjectsByProperty('name', name))
  for (const t of [7.23, 9.83, 10.8, 11.37, 12.53, 14.23, 39.9, 55.6, 70.2, 124.23, 171.35]) {
    frame(t)
    assert.ok(rack.matrixWorld.equals(home))
    for (const part of neighbours) {
      const matrix = local.clone().multiply(part.matrixWorld)
      const points = part.geometry.attributes.position
      for (let i = 0; i < points.count; i++) {
        if (box.containsPoint(v.fromBufferAttribute(points, i).applyMatrix4(matrix))) {
          assert.fail(`${part.name} caught the rack at ${t}`)
        }
      }
    }
  }
})

test('The bell foot clears the paper and the lamp follows the hand and nib', () => {
  const { scene, frame } = shift('reception', { x: 350, y: 307, h: 0 })
  const foot = scene.getObjectByName('Walnut foot')
  const hand = scene.getObjectByName('Fingers')
  const pen = scene.getObjectByName('Fountain pen')
  const light = scene.getObjectByName('Desk lamp shadows')
  const { palm, nib } = light.material.uniforms
  const surface = foreground('reception').find(({ points }) => points.some((p) => p.x === 425 && p.y === 193))
  frame(1)
  const { position, color } = foot.geometry.attributes
  const v = new Vector3()
  const top = Math.max(...surface.points.map((p) => p.h))
  let gap = Infinity
  for (let i = 0; i < position.count; i++) {
    const p = ground(v.fromBufferAttribute(position, i).applyMatrix4(foot.matrixWorld))
    gap = Math.min(gap, p.h - top)
  }
  assert.ok(gap > 0 && gap < 1, 'foot clipped or floating')
  const clear = color.array.slice()
  let reflected = false
  for (let i = 91; i <= 217; i++) {
    frame(i / 10)
    assert.ok(hand.getWorldPosition(v).distanceTo(palm.value) < 0.001)
    assert.ok(pen.getWorldPosition(v).distanceTo(nib.value) < 0.001)
    if (color.array.some((c, j) => c < clear[j] * 0.75)) reflected = true
  }
  assert.ok(reflected)
  assert.deepEqual(color.array, clear)
  frame(22, true)
  const rest = [palm.value.clone(), nib.value.clone()]
  frame(53, true)
  assert.deepEqual([palm.value, nib.value], rest)
})

test('Nadia presses the button with her index fingertip on both strokes', () => {
  const { scene, frame } = shift('reception', { x: 350, y: 307, h: 0 })
  const hand = scene.getObjectByName('Fingers')
  const button = scene.getObjectByName('Bell plunger')
  const pos = hand.geometry.attributes.position
  const [, , , start, end] = hand.userData.digits
  const v = new Vector3()
  let contacts = 0,
    down = false
  for (let i = 570; i <= 684; i++) {
    frame(i / 60)
    const low = button.position.y < -1.34
    if (low && !down) contacts++
    down = low
    if (button.position.y >= -0.001) continue
    const local = button.matrixWorld.clone().invert().multiply(hand.matrixWorld)
    let nearest = Infinity,
      index
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k).applyMatrix4(local)
      const r = Math.hypot(v.x / 2.2, (v.y - 7) / 0.69, v.z / 2.2)
      if (r < nearest) {
        nearest = r
        index = k
      }
    }
    assert.ok(index >= start && index < end, 'wrong digit on frame ' + i)
    assert.ok(nearest > 0.96 && nearest < 1.03, 'ellipsoid radius ' + nearest + ' on frame ' + i)
  }
  assert.equal(contacts, 2)
  frame(10.2, true)
  assert.equal(Math.abs(button.position.y), 0)
})

test('The hotel moth follows the fold of the upper bath sheet', () => {
  const { scene, frame } = shift('linen', { x: 400, y: 390, h: 0 })
  frame(4.1)
  const sheet = scene.getObjectByName('Fresh linen').children.at(-1)
  const { position, finishKind } = sheet.geometry.attributes
  const thread = (i) => Math.abs(finishKind.getX(i) - 0.68) < 0.001
  const down = new Vector3(0, -1, 0).transformDirection(sheet.matrixWorld)
  const ray = new Raycaster()
  let right = 0, left = 0
  for (let i = 0; i < position.count; i++) {
    if (!thread(i)) continue
    const stitch = new Vector3().fromBufferAttribute(position, i)
    ray.set(sheet.localToWorld(new Vector3(stitch.x, 9, stitch.z)), down)
    const cotton = ray.intersectObject(sheet, false).find(({ face }) => !thread(face.a))
    assert.ok(cotton)
    const lift = stitch.y - sheet.worldToLocal(cotton.point).y
    assert.ok(lift > 0.035 && lift < 0.24, 'thread height ' + lift)
    if (stitch.x > 3) right++
    if (stitch.x < -3) left++
  }
  assert.ok(right > 10 && right === left)
})

test('Märta has just the two loose apron ends, both carried by their own joints', () => {
  const { scene, frame } = shift('linen', { x: 400, y: 390, h: 0 })
  frame(1)
  const ties = scene.getObjectsByProperty('name', 'Apron tie')
  assert.equal(ties.length, 2)
  const { position, color } = ties[0].parent.geometry.attributes
  // Below the knot, there should be no fixed cream strips on the back.
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i)
    if (y > 2 && y < 6.7 && position.getZ(i) < -6 && Math.abs(position.getX(i)) < 6)
      assert.ok(color.getY(i) < .34, 'fixed duplicate apron tail')
  }
  for (const tie of ties) {
    const { position, color } = tie.geometry.attributes
    let binding = 0
    for (let i = 0; i < position.count; i++) {
      if (color.getX(i) > 3 * color.getY(i)) binding++
    }
    assert.ok(binding > 0 && binding < position.count / 2)
  }
})

test('Märta supports the stack through turns and each fold settles with its neighbour', () => {
  const { scene, frame } = shift('linen', { x: 385, y: 391, h: 0 })
  const stack = scene.getObjectByName('Fresh linen')
  const ties = scene.getObjectsByProperty('name', 'Apron tie')
  const sheets = stack.children
  assert.equal(sheets.length, 4)
  assert.equal(ties.length, 2)
  const v = new Vector3()
  let motion = 0
  for (let i = 0; i <= 270; i++) {
    frame(i / 10)
    for (let n = 1; n < 4; n++) {
      const sheet = sheets[n]
      const lower = sheets[n - 1]
      const toLower = lower.matrix.clone().invert().multiply(sheet.matrix)
      // Check the two central bearing surfaces in the lower towel's frame.
      for (const x of [-6, 0, 6]) {
        v.set(x, -0.74, 0).applyMatrix4(toLower)
        assert.ok(Math.abs(v.y - 3.62) < 0.55, 'gap at ' + i / 10 + 's')
      }
      assert.ok(Math.abs(sheet.position.x - lower.position.x) < 1.65)
    }
    motion = Math.max(motion, Math.abs(ties[0].rotation.z - ties[1].rotation.z))
  }
  assert.ok(motion > 0.04)
  const rest = (t) => {
    frame(t, true)
    return [...sheets, ...ties].flatMap((m) => m.matrixWorld.toArray())
  }
  assert.deepEqual(rest(5), rest(12))
})

test('Märta’s laundry clogs share a level contact ring and keep the heel strap clear of the floor', () => {
  const { scene, frame } = shift('linen', { x: 400, y: 390, h: 0 })
  frame(1)
  const feet = scene.getObjectsByProperty('name', 'Shoe')
  assert.equal(feet.length, 2)
  for (const shoe of feet) {
    const { position, color } = shoe.geometry.attributes
    const sole = [], band = []
    const v = new Vector3()
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i)
      assert.ok(v.y > -5.601 && Math.abs(v.x) < 5)
      if (v.y < -5.599) sole.push(v.z)
      if (color.getX(i) > 4 * color.getY(i) && v.z < -4) band.push(v.y)
    }
    assert.ok(Math.min(...sole) < -5.8 && Math.max(...sole) > 13)
    assert.ok(band.length > 8 && Math.min(...band) > -1.3 && Math.max(...band) < 1.7)
  }
})

test('Both palms carry the bottom sheet while the thumbs square its edges independently', () => {
  const { scene, frame } = shift('linen', { x: 400, y: 390, h: 0 })
  const sheet = scene.getObjectByName('Fresh linen').children[0]
  const hands = scene.getObjectsByProperty('name', 'Fingers')
  const ray = new Raycaster()
  const v = new Vector3()
  const heights = [[], []]
  for (const t of [0, 1.4, 3.65, 4.1, 6.9, 7.4, 8.2, 10, 12, 13, 14, 16, 20, 24]) {
    frame(t)
    const up = new Vector3(0, 1, 0).transformDirection(sheet.matrixWorld)
    for (const [side, hand] of hands.entries()) {
      const { position } = hand.geometry.attributes
      const toSheet = sheet.matrixWorld.clone().invert().multiply(hand.matrixWorld)
      assert.equal(hand.userData.tips.length, 4)
      for (const tip of hand.userData.tips) {
        // The nine vertices of the end cap must sit just under the cotton.
        let gap = Infinity
        for (let j = tip; j < tip + 9; j++) {
          v.fromBufferAttribute(position, j).applyMatrix4(toSheet)
          assert.ok(Math.abs(v.x) < 10 && v.y < -0.3 && v.z > 1 && v.z < 7)
          ray.set(sheet.localToWorld(new Vector3(v.x, -5, v.z)), up)
          const hit = ray.intersectObject(sheet, false)[0]
          assert.ok(hit)
          gap = Math.min(gap, sheet.worldToLocal(hit.point).y - v.y)
        }
        assert.ok(gap > -0.06 && gap < 0.14, 'pad clearance ' + gap)
      }
      let high = 0
      for (let j = hand.userData.digits[4]; j < position.count; j++) {
        v.fromBufferAttribute(position, j).applyMatrix4(toSheet)
        if (v.y > 1.7) assert.ok(Math.abs(v.x) > 13.28)
        high = Math.max(high, v.y)
      }
      heights[side].push(high)
    }
  }
  for (const h of heights) assert.ok(Math.max(...h) - Math.min(...h) > 0.65)
  assert.ok(heights[0].some((h, i) => Math.abs(h - heights[1][i]) > 0.55))
  const held = (t) => {
    frame(t, true, true)
    return hands.map((h) => h.geometry.attributes.position.array.slice())
  }
  assert.deepEqual(held(25), held(30))
})

test('The turned hems clear both straps and the striped socks stay inside the clogs as the feet roll', () => {
  const { scene, frame } = shift('linen', { x: 442, y: 370, h: 0 })
  const shoes = scene.getObjectsByProperty('name', 'Shoe')
  const legs = scene.getObjectsByProperty('name', 'Thigh')
  assert.equal(legs.length, 2)
  const v = new Vector3(), toShoe = new Matrix4()
  const pairs = legs.map(({ geometry, matrixWorld }, i) => {
    const { color, position } = geometry.attributes
    function thread(dye) {
      const c = new Color(dye), ids = []
      for (let j = 0; j < color.count; j++) {
        const k = color.getX(j) / c.r
        if (k > 0 && Math.abs(color.getY(j) - k * c.g) < 1e-5 && Math.abs(color.getZ(j) - k * c.b) < 1e-5) ids.push(j)
      }
      assert.ok(ids.length > 24)
      return ids
    }
    const hem = thread(0x737785), sock = thread(0xcdb58e)
    const height = j => v.fromBufferAttribute(position, j).applyMatrix4(toShoe).y
    return () => {
      toShoe.copy(shoes[i].matrixWorld).invert().multiply(matrixWorld)
      assert.ok(Math.min(...hem.map(height)) > 2)
      const bottom = Math.min(...sock.map(height))
      assert.ok(bottom > -3.57 && bottom < 0)
    }
  })
  for (const start of [3.02, 7.8, 27.36]) {
    for (let i = 0; i < 66; i++) {
      frame(start + i / 60)
      for (const check of pairs) check()
    }
  }
  frame(30, true, true)
  for (const check of pairs) check()
})

test('Märta turns on planted feet with both hands under the linen, then returns to the same station', () => {
  const visitor = { x: 400, y: 390, h: 0 }
  for (const start of [0.79, 7.94, 16.33, 22.82]) {
    const { scene, frame } = shift('linen', visitor)
    const stack = scene.getObjectByName('Fresh linen')
    const root = stack.parent
    const head = scene.getObjectByName('Torso').getObjectByName(root.name)
    const shoes = scene.getObjectsByProperty('name', 'Shoe')
    const hands = scene.getObjectsByProperty('name', 'Fingers')
    frame(start)
    const rest = root.matrixWorld.clone()
    const facing = new Vector3(...world(visitor)).sub(root.position).normalize()
    const last = [null, null]
    for (let i = 1; i <= 195; i++) {
      frame(start + i / 60, false, i <= 105)
      let support = 0
      for (const [j, shoe] of shoes.entries()) {
        if (shoe.position.y < 5.60001) {
          support++
          if (last[j]) {
            shoe.matrixWorld.elements.forEach((v, k) => assert.ok(Math.abs(v - last[j][k]) < 0.0001))
          }
          last[j] = shoe.matrixWorld.toArray()
        } else last[j] = null
        const hand = stack.worldToLocal(hands[j].getWorldPosition(new Vector3()))
        assert.ok(hand.distanceTo(new Vector3(j ? 14.12 : -14.12, -0.52, 0.15)) < 1e-5)
      }
      assert.ok(support > 0)
      assert.ok(shoes[0].position.distanceTo(shoes[1].position) > 10)
      if (i === 100) assert.ok(head.getWorldDirection(new Vector3()).dot(facing) > 0.97)
    }
    root.matrixWorld.elements.forEach((v, k) => assert.ok(Math.abs(v - rest.elements[k]) < 1e-5))
    frame(start + 11)
    assert.ok(root.position.distanceTo(new Vector3().setFromMatrixPosition(rest)) > 30)
  }
})

test('Märta finishes the crossing before turning and reduced motion holds the conversation still', () => {
  const { scene, frame } = shift('linen', { x: 400, y: 390, h: 0 })
  const stack = scene.getObjectByName('Fresh linen')
  const root = stack.parent
  frame(4.5)
  const start = root.position.clone()
  for (let i = 1; i <= 240; i++) frame(4.5 + i / 60, false, true)
  assert.ok(root.position.distanceTo(start) > 80)
  const resting = (time) => {
    frame(time, true, true)
    return root.children.flatMap((m) => m.matrixWorld.toArray())
  }
  assert.deepEqual(resting(12), resting(42))
})

test('Märta counts without looking up unless the porter wears the white dinner jacket', () => {
  const { scene, frame } = shift('linen', { x: 400, y: 390, h: 0 })
  const body = scene.getObjectByName('Torso')
  const head = body.getObjectByName(body.parent.name)
  frame(1)
  for (let i = 1; i <= 100; i++) frame(1 + i / 60, false, true, { beat: 'hello' })
  assert.ok(head.rotation.x > 0.4)
  for (let i = 101; i <= 140; i++) frame(1 + i / 60, false, true, { beat: 'full' })
  assert.ok(head.rotation.x < 0)
  frame(11, true, true, { beat: 'hello', dinnerJacket: true })
  assert.ok(head.rotation.x < 0)
  frame(13, true, true, { beat: 'hello' })
  assert.ok(head.rotation.x > 0.4)
})

test('The cream print sits on the folded cotton from the brow to the nape', () => {
  const { scene, frame } = shift('linen', { x: 400, y: 390, h: 0 })
  frame(0)
  const { geometry } = scene.getObjectByName('Kerchief tails').parent
  const { position, color, finishKind } = geometry.attributes
  const cotton = [], dots = []
  const cream = new Color(0xffdfa7)
  for (let i = 0; i < position.count; i++) {
    if (Math.abs(finishKind.getX(i) - .71) > .001 || Math.abs(finishKind.getZ(i) - .84) > .001) continue
    const p = new Vector3().fromBufferAttribute(position, i)
    const k = color.getX(i) / cream.r
    if (Math.abs(color.getY(i) - k * cream.g) < 1e-5 && Math.abs(color.getZ(i) - k * cream.b) < 1e-5)
      dots.push(p)
    // The knot is wrapped over the print and can cover some spots.
    else if (!dots.length) cotton[i] = p
  }
  assert.ok(dots.length > 500)
  const faces = []
  const indices = geometry.index.array
  for (let i = 0; i < indices.length; i += 3) {
    const a = cotton[indices[i]], b = cotton[indices[i + 1]], c = cotton[indices[i + 2]]
    if (a && b && c) faces.push(new Triangle(a, b, c))
  }
  const point = new Vector3(), normal = new Vector3()
  for (const p of dots) {
    // Check signed distance at the closest facet, including the creases.
    let nearest = Infinity, lift
    for (const face of faces) {
      if (p.distanceToSquared(face.a) > 16) continue
      face.closestPointToPoint(p, point)
      const d = p.distanceToSquared(point)
      if (d >= nearest) continue
      nearest = d
      lift = -point.sub(p).dot(face.getNormal(normal))
    }
    assert.ok(lift > .01 && nearest < .15 ** 2, 'print detached at ' + p.toArray())
  }
})

test('The two kerchief ends turn independently, clear the neck and settle with the linen', () => {
  const { scene, frame } = shift('linen', { x: 385, y: 391, h: 0 })
  const tails = scene.getObjectByName('Kerchief tails')
  const short = tails.getObjectByName('Short kerchief end')
  const body = tails.parent.parent
  const v = new Vector3()
  frame(0)
  const knot = tails.position.clone()
  const start = tails.quaternion.clone()
  const relative = short.quaternion.clone()
  let swing = 0, twist = 0, tips = 0
  for (let i = 0; i <= 240; i++) {
    frame(i / 5)
    assert.ok(tails.position.equals(knot))
    assert.equal(short.position.lengthSq(), 0)
    swing = Math.max(swing, tails.quaternion.angleTo(start))
    twist = Math.max(twist, short.quaternion.angleTo(relative))
    for (const end of [tails, short]) {
      const local = body.matrixWorld.clone().invert().multiply(end.matrixWorld)
      const pos = end.geometry.attributes.position
      for (let j = 0; j < pos.count; j++) {
        v.fromBufferAttribute(pos, j).applyMatrix4(local)
        if (v.y >= 35) continue
        tips++
        assert.ok(Math.hypot(v.x, v.z) > 7, 'Tail enters collar at frame ' + i)
      }
    }
  }
  assert.ok(tips > 0 && swing > 0.08)
  assert.ok(twist > 0.08 && twist < 0.7)
  frame(49, true)
  const still = tails.matrixWorld.clone()
  const tucked = short.matrixWorld.clone()
  frame(57, true)
  assert.deepEqual(tails.matrixWorld, still)
  assert.deepEqual(short.matrixWorld, tucked)
})

test('The laundry collar and button stay above the linen when the porter interrupts', () => {
  const { scene, frame } = shift('linen', { x: 400, y: 390, h: 0 })
  frame(0)
  const torso = scene.getObjectByName('Torso')
  const { position, finishKind } = torso.geometry.attributes
  const collar = []
  for (let i = 0; i < position.count; i++) {
    if (Math.abs(finishKind.getX(i) - .83) < .001 && Math.abs(finishKind.getZ(i) - .74) < .001)
      collar.push(i)
  }
  assert.ok(collar.length > 0)
  const top = scene.getObjectByName('Fresh linen').children.at(-1)
  top.geometry.computeBoundingBox()
  const point = new Vector3()
  const transform = top.matrixWorld.clone()
  let gap = Infinity
  for (let i = 0; i < 18 * 60; i++) {
    frame(i / 60, false, i > 720 && i < 910)
    transform.copy(top.matrixWorld).invert().multiply(torso.matrixWorld)
    for (const j of collar) {
      point.fromBufferAttribute(position, j).applyMatrix4(transform)
      gap = Math.min(gap, top.geometry.boundingBox.distanceToPoint(point))
    }
  }
  assert.ok(gap > .35, 'linen clearance ' + gap)
})

test('Nadia’s lapel trim turns in at each notch and tapers below the badge and flower', () => {
  const { scene, frame } = shift('reception', { x: 399, y: 307, h: 0 })
  frame(2.3)
  const torso = scene.getObjectByName('Torso')
  const { finishKind } = torso.geometry.attributes
  const ray = new Raycaster()
  const welt = (x, y) => {
    ray.set(torso.localToWorld(new Vector3(x, y, 20)), new Vector3(0, 0, -1).transformDirection(torso.matrixWorld))
    const [hit] = ray.intersectObject(torso, false)
    assert.ok(hit)
    return Math.abs(finishKind.getX(hit.face.a) - 0.49) < 0.001
  }
  for (const s of [-1, 1]) {
    assert.ok(welt(s * 8.8, 28.8))
    assert.ok(welt(s * 6.6, 27.8))
    assert.ok(!welt(s * 8.8, 27.8))
    assert.ok(welt(s * 9.1, 26.8))
    assert.ok(welt(s * 3.6, 18))
  }
})
