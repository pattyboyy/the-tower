import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, MeshBasicMaterial, Raycaster, Scene, Texture, Vector2, Vector3 } from 'three'
import { residentsIn } from '../src/npcs/residents.js'
import { atmosphere } from '../src/atmosphere.js'
import { ballroomCoat, ballroomShadow } from '../src/ballroom-light.js'
import { ground } from '../src/navigation.js'
import { locations } from '../src/locations.js'

function ballroom() {
  const scale = locations.ballroom.playerScale
  const scene = new Scene()
  const people = residentsIn('ballroom')
  const document = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  let updates
  try {
    updates = people.map((p) => p.model(scene, p, scale))
  } finally {
    if (document === undefined) delete globalThis.document
    else globalThis.document = document
  }
  const roots = people.map((p) => scene.getObjectByName(p.name))
  const draw = (time, dancing, reduced = false) => {
    for (const update of updates) update(time, 1 / 30, { x: 490, y: 385, h: 0 }, false, { dancing }, reduced)
    scene.updateMatrixWorld(true)
  }
  return { draw, roots, scale }
}

function checkGrip(hands, scale) {
  // Mirrored hands meet on the inside of the palm, with separate wrists.
  const [left, right] = hands.map((hand, i) => {
    const inward = i ? 1 : -1
    const vertices = hand.geometry.attributes.position
    let depth = 0
    for (let j = 0; j < hand.userData.digits[0]; j++) depth = Math.max(depth, inward * vertices.getX(j))
    return hand.localToWorld(new Vector3(inward * depth, 0, 0))
  })
  assert.ok(left.distanceTo(right) / scale < 0.06, 'Palm surfaces lose contact')
  const [a, b] = hands.map((hand) => hand.getWorldPosition(new Vector3()))
  assert.ok(a.distanceTo(b) / scale > 3.4, 'Wrists overlap')
}

test('The waltz maintains palm contact through the flourish, dip, close turn and reduced motion', () => {
  const { draw, roots, scale } = ballroom()
  const hands = roots.map((root, i) => root.getObjectsByProperty('name', 'Fingers')[1 - i])
  for (let frame = 0; frame < 168; frame++) {
    draw(frame / 5)
    checkGrip(hands, scale)
  }
  draw(34, 'cadence', true)
  checkGrip(hands, scale)
  const pose = () =>
    hands.map((hand) => [hand.matrixWorld.toArray(), hand.geometry.attributes.position.array.slice()])
  const rest = pose()
  draw(39, 'cadence', true)
  checkGrip(hands, scale)
  assert.deepEqual(pose(), rest)
})

test('Ludvig braces before Alva releases her head and his knees clear the moving skirt', () => {
  const { draw, roots } = ballroom()
  const [jacket, gown] = roots.map((root) => root.getObjectByName('Torso'))
  const head = gown.getObjectByName(roots[1].name)
  const knees = roots[0].getObjectsByProperty('name', 'Shin')
  assert.equal(knees.length, 2)
  draw(20.2)
  assert.ok(jacket.rotation.x > 0.21 && head.rotation.x > -0.11)
  const cloth = gown.geometry.attributes.position
  const v = new Vector3()
  for (let i = 0; i <= 45; i++) {
    draw(20.25 + i / 30)
    for (const knee of knees) {
      const center = gown.worldToLocal(knee.getWorldPosition(new Vector3()))
      let distance = Infinity
      for (let j = 0; j < cloth.count; j++) {
        if (cloth.getY(j) < 0) distance = Math.min(distance, v.fromBufferAttribute(cloth, j).distanceTo(center))
      }
      assert.ok(distance > 4.25 && Number.isFinite(distance), 'Knee too close at frame ' + i)
    }
    if (i === 28) assert.ok(head.rotation.x < -0.21 && gown.rotation.x < -0.27)
  }
  draw(22.5)
  assert.ok(Math.abs(jacket.rotation.x) < 0.08 && Math.abs(head.rotation.x) < 0.14)
})

test('The two free palms follow the jacket shoulder and back of the gown through the dip', () => {
  const { draw, roots, scale } = ballroom()
  const supports = roots.map((root, i) => {
    const other = roots[1 - i]
    const cloth = [other.getObjectByName('Torso'), other.getObjectsByProperty('name', 'Shoulder')[1 - i]]
    const hand = root.getObjectsByProperty('name', 'Fingers')[i]
    const sleeve = root.getObjectsByProperty('name', 'Forearm')[i]
    return () => {
      const inward = new Vector3(i ? -1 : 1, 0, 0).transformDirection(hand.matrixWorld)
      const center = hand.getWorldPosition(new Vector3())
      const origin = center.addScaledVector(inward, -5 * scale)
      const [hit] = new Raycaster(origin, inward).intersectObjects(cloth, false)
      assert.ok(hit, 'The palm missed the costume')
      const clearance = hit.distance / scale - 5 - 1.71
      assert.ok(Math.abs(clearance) < 0.5, root.name + ' lost contact by ' + clearance)
      const down = new Vector3(0, -1, 0)
      const fingers = down.clone().applyQuaternion(hand.quaternion)
      assert.ok(fingers.angleTo(down.applyQuaternion(sleeve.quaternion)) < 0.9, 'Wrist bent back')
    }
  })
  for (let i = 0; i < 84; i++) {
    draw(i / 2.5)
    supports.forEach((check) => check())
  }
  draw(34, 'struck', true)
  supports.forEach((check) => check())
})

test('Ludvig and Alva trade a nod as they rise from the bow without losing their grip', () => {
  const { draw, roots, scale } = ballroom()
  const heads = roots.map((root) => root.getObjectByName('Torso').getObjectByName(root.name))
  const hands = roots.map((root, i) => root.getObjectsByProperty('name', 'Fingers')[1 - i])
  draw(6.95)
  draw(7.03, 'cadence')
  const previous = []
  const pitch = []
  for (let frame = 0; frame <= 240; frame++) {
    const elapsed = 6 + frame / 60
    draw(7.03 + elapsed, 'cadence')
    checkGrip(hands, scale)
    const positions = heads.map((head) => head.getWorldPosition(new Vector3()))
    heads.forEach((head, i) => {
      const forward = head.getWorldDirection(new Vector3())
      if (frame) assert.ok(forward.angleTo(previous[i]) < 0.09, 'Head snaps between frames')
      previous[i] = forward
      if (elapsed >= 7.6 && elapsed <= 8.3) {
        const toward = positions[1 - i].clone().sub(positions[i]).normalize()
        assert.ok(forward.dot(toward) > 0.8, 'Lost sight of partner while nodding')
      }
    })
    pitch.push(heads.map((head) => head.rotation.x))
  }
  // Sample the lead, her answer and the lift back into hold.
  const [lead, answer, lift] = [102, 126, 150].map((frame) => pitch[frame])
  assert.ok(lead[0] > answer[0] + 0.12)
  assert.ok(answer[1] > lead[1] + 0.09 && answer[1] > lift[1] + 0.09)
})

test('The dancers keep their grip through the bow and clear one another with both elbows', () => {
  const { draw, roots, scale } = ballroom()
  const arms = roots.map((root, i) => root.getObjectsByProperty('name', 'Forearm')[1 - i])
  const hands = roots.map((root, i) => root.getObjectsByProperty('name', 'Fingers')[1 - i])
  const previous = []
  draw(6.6)
  draw(7.01, 'cadence')
  for (let frame = 0; frame <= 189; frame++) {
    draw(7.01 + 2.9 + frame / 30, 'cadence')
    checkGrip(hands, scale)
    arms.forEach((joint, j) => {
      const elbow = joint.getWorldPosition(new Vector3())
      const other = roots[1 - j].getObjectByName('Torso')
      const local = other.worldToLocal(elbow.clone())
      const separation = Math.hypot(local.x, Math.max(0, Math.abs(local.y - 15) - 13), local.z)
      assert.ok(separation > 17, 'Elbow crosses partner at frame ' + frame)
      if (previous[j]) assert.ok(elbow.distanceTo(previous[j]) / scale < 3, 'Elbow snaps at frame ' + frame)
      previous[j] = elbow
    })
  }
})

test('The pleated skirt and both coat tails settle on the held beat and stay still in reduced motion', () => {
  const { draw, roots } = ballroom()
  const torsos = roots.map((root) => root.getObjectByName('Torso'))
  const cloth = () => torsos.map((mesh) => mesh.geometry.attributes.position.array.slice())
  draw(0.43)
  const first = cloth()
  draw(1.77)
  const second = cloth()
  first.forEach((a, i) => assert.ok(a.some((v, j) => Math.abs(v - second[i][j]) > 1)))
  draw(6.9)
  draw(7.01, 'struck')
  draw(11, 'struck')
  assert.equal(torsos[1].userData.coatTurn.sweep, 0)
  for (const mesh of torsos) {
    assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite))
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
  }
  draw(12, 'struck', true)
  const rest = cloth()
  draw(23, 'struck', true)
  assert.deepEqual(cloth(), rest)
})

test('The silk fans meet at each pearl as Alva lifts and lowers her arms', () => {
  const { draw, roots } = ballroom()
  const sleeves = roots[1].getObjectsByProperty('name', 'Shoulder')
  assert.equal(sleeves.length, 2)
  for (const t of [0, 5.72, 12.83, 19.32, 22, 35]) {
    draw(t, t >= 22 ? 'cadence' : undefined)
    for (const sleeve of sleeves) {
      const side = Math.sign(sleeve.position.x)
      const ray = new Vector3(-side, 0, 0).transformDirection(sleeve.matrixWorld)
      const sample = (z) => {
        const from = sleeve.localToWorld(new Vector3(10 * side, -7.42, z))
        const [hit] = new Raycaster(from, ray).intersectObject(sleeve, false)
        assert.ok(hit)
        return side * sleeve.worldToLocal(hit.point).x
      }
      const pearl = sample(0)
      assert.ok(pearl > 5.5 && pearl < 6)
      for (const z of [-1.6, -1, 1, 1.6]) {
        const silk = sample(z)
        assert.ok(silk > 4.35 && silk < pearl)
      }
    }
  }
})

test('Alva’s straps and back binding stay on the surface through the turn, dip and bow', () => {
  const { draw, roots } = ballroom()
  const bodice = roots[1].getObjectByName('Torso')
  // Trace the visible surface from the front or back in torso space.
  // The fabric uses stronger brush texture than the exposed neckline.
  const cloth = (x, y, side = 1) => {
    const from = bodice.localToWorld(new Vector3(x, y, side * 30))
    const ray = new Vector3(0, 0, -side).transformDirection(bodice.matrixWorld)
    const [hit] = new Raycaster(from, ray).intersectObject(bodice, false)
    assert.ok(hit, 'Gap at ' + [x, y])
    return bodice.geometry.attributes.finishKind.getZ(hit.face.a) > 0.6
  }
  for (const t of [1, 3, 8, 13.4, 14.8, 20.9, 27.5, 34, 37, 39, 40, 43]) {
    draw(t, t >= 34 ? 'cadence' : undefined)
    assert.ok(cloth(-8, 28.5) && cloth(8, 28.5), 'Shoulder strap at ' + t)
    assert.ok(cloth(0, 28, -1), 'Back binding at ' + t)
    assert.ok(cloth(0, 16), 'Wrap at ' + t)
    assert.ok(!cloth(0, 26) && !cloth(0, 32), 'Neckline at ' + t)
  }
})

test('The pearl and surrounding silk stay above the hair on the back of Alva\'s bun', () => {
  const { roots, draw } = ballroom()
  const head = roots[1].getObjectByName('Torso').getObjectByName(roots[1].name)
  const { color, finishKind } = head.geometry.attributes
  const pin = new Vector3(-5.73, 13.26, -11.71)
  const normal = new Vector3(-0.58, 0.23, -0.78).normalize()
  const across = new Vector3(0.8, 0, -0.6)
  const up = new Vector3(0.14, 0.97, 0.19)
  for (const t of [6.7, 19.8, 34]) {
    draw(t, t === 34 ? 'cadence' : undefined, t === 34)
    const direction = normal.clone().negate().transformDirection(head.matrixWorld)
    for (let i = 0; i <= 8; i++) {
      const angle = i * Math.PI / 4
      const radius = i ? 3 : 0
      const from = pin.clone().addScaledVector(normal, 9)
      from.addScaledVector(across, radius * Math.cos(angle)).addScaledVector(up, radius * Math.sin(angle))
      const [hit] = new Raycaster(head.localToWorld(from), direction).intersectObject(head, false)
      assert.ok(hit)
      const j = hit.face.a
      if (!i) assert.ok(color.getY(j) > 0.7, 'pearl centre')
      else {
        assert.ok(color.getX(j) > 4 * color.getY(j), 'red petals')
        assert.ok(Math.abs(finishKind.getZ(j) - 0.78) < 0.001, 'silk outside the pin curls')
      }
    }
  }
})

test('Alva lands on the ball and heel with daylight under the arch', () => {
  const { roots, draw } = ballroom()
  const shoes = roots[1].getObjectsByProperty('name', 'Shoe')
  assert.equal(shoes.length, 2)
  const v = new Vector3()
  for (const shoe of shoes) {
    const p = shoe.geometry.attributes.position
    let heel = Infinity, arch = Infinity, ball = Infinity
    for (let i = 0; i < p.count; i++) {
      const { y, z } = v.fromBufferAttribute(p, i)
      if (z < -1) heel = Math.min(y, heel)
      if (z > 0 && z < 3) arch = Math.min(y, arch)
      if (z > 7) ball = Math.min(y, ball)
    }
    assert.ok(Math.abs(heel + 5.6) < 0.001 && Math.abs(ball - heel) < 0.001)
    assert.ok(Number.isFinite(arch) && arch > heel + 1)
  }
  for (const t of [0.1, 1.3, 2.5, 6.9, 14, 19.5, 20.2, 26.7, 31.4, 39]) {
    draw(t, t > 33 ? 'cadence' : undefined)
    const contact = shoes.map((shoe) => {
      let lowest = Infinity
      const p = shoe.geometry.attributes.position
      for (let i = 0; i < p.count; i++)
        lowest = Math.min(lowest, v.fromBufferAttribute(p, i).applyMatrix4(shoe.matrix).y)
      return lowest
    })
    assert.ok(Math.abs(Math.min(...contact)) < 0.001, 'One foot stays planted without either cutting the floor')
  }
})

test('The parquet follows the dancers’ soles and flaring skirt, then holds the final pose', () => {
  const { draw, roots } = ballroom()
  const images = roots[0].parent.getObjectsByProperty('name', 'Waltz reflection')
  assert.equal(images.length, 2)
  const poses = () => images.map(({ geometry }) => geometry.attributes.position.array.slice())
  const verify = () => {
    images.forEach(({ material, position, geometry, matrixWorld }, dancer) => {
      const root = roots[dancer]
      assert.equal(material.depthWrite, false)
      assert.equal(material.stencilWriteMask, 0)
      assert.equal(material.stencilRef, 0)
      assert.deepEqual(position, root.position)
      const { position: p, tint } = geometry.attributes
      assert.ok(p.array.every(Number.isFinite) && tint.array.every(Number.isFinite))
      // The centre of the sole stroke is midway between the heel and toe.
      // Reflect that point below the boards before projecting to the print.
      root.getObjectsByProperty('name', 'Shoe').forEach((foot, side) => {
        const sole = foot.localToWorld(new Vector3(0, -4.7, 3))
        sole.y *= -1
        const center = new Vector3()
        const index = (1 + 4 * side + 3) * 4
        for (let i = index; i < index + 4; i++) center.add(new Vector3().fromBufferAttribute(p, i))
        center.multiplyScalar(0.25).applyMatrix4(matrixWorld)
        center.y = 0
        const a = ground(center), b = ground(sole)
        assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 0.001)
      })
    })
  }
  draw(0.45)
  verify()
  const first = poses()
  for (const t of [2.8, 7.3, 13.7, 20.82, 24, 33.6, 37.2, 40]) {
    draw(t, t >= 33.6 ? 'cadence' : undefined)
    verify()
  }
  // The extra strokes on the gown start after the torso and both legs.
  const hem = 9 * 4 * 3
  assert.ok(first[1].length > hem)
  assert.notDeepEqual(first[1].slice(hem), poses()[1].slice(hem))
  draw(41, 'cadence', true)
  const still = poses()
  draw(52, 'cadence', true)
  verify()
  assert.deepEqual(still, poses())
})

test('The burgundy loops stay closed over the shirt as Ludvig turns and bows', () => {
  const { draw, roots } = ballroom()
  const body = roots[0].getObjectByName('Torso')
  const { color } = body.geometry.attributes
  const ray = new Raycaster()
  for (const t of [0, 3, 6, 14.6, 19.5, 25, 36, 39]) {
    draw(t, t >= 36 ? 'cadence' : undefined)
    const front = new Vector3(0, 0, -1).transformDirection(body.matrixWorld)
    for (const s of [-1, 1]) {
      for (const x of [2.5, 3.5, 4.5, 5.5]) {
        for (const y of [29.7, 30.4, 31.1]) {
          ray.set(body.localToWorld(new Vector3(s * x, y, 20)), front)
          const [hit] = ray.intersectObject(body, false)
          assert.ok(hit)
          const i = hit.face.a
          assert.ok(color.getX(i) > 4 * color.getY(i), 'Shirt visible through bow at ' + [s * x, y, t])
        }
      }
    }
  }
})

test('Ludvig smiles through his moustache and clears his neckband through the turn and bow', () => {
  const { roots, draw } = ballroom()
  const body = roots[0].getObjectByName('Torso')
  const head = body.getObjectByName(roots[0].name)
  const { position, finishKind } = head.geometry.attributes
  const smile = head.morphTargetDictionary.smile
  const tips = [0, 0]
  for (let i = 0; i < head.userData.faceCount; i++) {
    const x = position.getX(i)
    if (Math.abs(x) < 2 || position.getY(i) > 3 || position.getZ(i) < 5) continue
    if (Math.abs(finishKind.getX(i) - 0.57) > 0.001) continue
    const side = Number(x > 0)
    tips[side] = Math.max(tips[side], head.geometry.morphAttributes.position[smile].getY(i))
  }
  assert.ok(tips.every((lift) => lift > 0.25))

  // The burgundy silk in front of the collar must pass below the chin
  // even when the head turns towards the joined hands.
  const { position: p, color } = body.geometry.attributes
  const band = []
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) > 30 && p.getZ(i) > 5.4 && color.getX(i) > 5 * color.getY(i)) band.push(i)
  }
  assert.ok(band.length)
  const v = new Vector3()
  let peak = 0
  for (let i = 0; i < 222; i++) {
    draw(i / 5, i > 168 ? 'cadence' : undefined)
    peak = Math.max(peak, head.morphTargetInfluences[smile])
    const local = head.matrix.clone().invert()
    for (const j of band) {
      body.getVertexPosition(j, v).applyMatrix4(local)
      assert.ok(v.y < -2.64 || Math.abs(v.x) > 6.3 || v.z > 7.65, 'Chin meets silk at frame ' + i)
    }
  }
  assert.ok(peak > 0.5)
})

test('The matching gold braid follows both tailcoat panels through the turn and bow', () => {
  const { draw, roots } = ballroom()
  const torso = roots[0].getObjectByName('Torso')
  const { position, color } = torso.geometry.attributes
  const braid = [...torso.userData.tails].filter(i =>
    color.getX(i) > 0.35 && color.getY(i) > 0.15 && color.getZ(i) < color.getY(i) * 0.6,
  )
  const left = braid.filter(i => position.getX(i) < 0)
  assert.ok(left.length >= 28)
  assert.equal(2 * left.length, braid.length)
  let nearest = -Infinity, farthest = Infinity
  for (let frame = 0; frame <= 135; frame++) {
    draw(frame / 5, frame > 108 ? 'cadence' : undefined)
    for (const i of braid) {
      assert.ok(position.getY(i) < -10 && position.getZ(i) < -2)
    }
    const z = position.getZ(left[0])
    nearest = Math.max(nearest, z)
    farthest = Math.min(farthest, z)
  }
  assert.ok(nearest - farthest > 1)
})

test('Both oval hoops hang from the lobes and settle vertically during a held waltz', () => {
  const { draw, roots } = ballroom()
  const head = roots[1].getObjectByName('Torso').getObjectByName(roots[1].name)
  const rings = head.getObjectsByProperty('name', 'Waltz hoop')
  assert.equal(rings.length, 2)
  assert.equal(head.userData.tendrils.length, 2)
  const pins = rings.map((ring) => ring.position.clone())
  const down = new Vector3(0, -1, 0)
  const axis = new Vector3()
  let swing = 0
  for (let frame = 0; frame < 76; frame++) {
    draw(19 + frame / 20)
    for (const [i, ring] of rings.entries()) {
      assert.deepEqual(ring.position, pins[i])
      axis.copy(down).transformDirection(ring.matrixWorld)
      swing = Math.max(swing, axis.angleTo(down))
    }
  }
  assert.ok(swing > 0.02 && swing < 0.11)
  for (const time of [23, 28]) {
    draw(time, undefined, true)
    for (const ring of rings) {
      axis.copy(down).transformDirection(ring.matrixWorld)
      assert.ok(axis.distanceTo(down) < 1e-5)
    }
  }
})

test('Ludvig’s two gold bands follow the cloth and clear the ivory cuffs during the waltz', () => {
  const { draw, roots: [ludvig] } = ballroom()
  const sleeves = ludvig.getObjectsByProperty('name', 'Shoulder')
  const cuffs = ludvig.getObjectsByProperty('name', 'Forearm')
  assert.equal(sleeves.length, 2)
  const v = new Vector3()
  for (const t of [0, 5.72, 7.6, 12.83, 14.4, 19.32, 20.5, 22]) {
    draw(t, t === 22 ? 'cadence' : undefined)
    for (const [side, sleeve] of sleeves.entries()) {
      const local = cuffs[side].matrixWorld.clone().invert().multiply(sleeve.matrixWorld)
      const { color, position } = sleeve.geometry.attributes
      // Trace each meridian up the sleeve from the two rings inside the cuff.
      for (let j = 0; j < 28; j++) {
        let bands = 0, gold = false
        for (let i = j; i < 11 * 28; i += 28) {
          v.fromBufferAttribute(position, i).applyMatrix4(local)
          if (i < 56) {
            assert.ok(v.y < -14.42 && v.y > -17.1)
            assert.ok(Math.hypot(v.x / 3.44, v.z / 3.74) < 1)
          }
          const thread = color.getX(i) > color.getZ(i)
          if (thread) assert.ok(v.y > -14.42 && v.y < -11)
          if (thread && !gold) bands++
          gold = thread
        }
        assert.equal(bands, 2)
      }
    }
  }
})

test('Ludvig’s half-belt stays between the two tail buttons through the turn and bow', () => {
  const { draw, roots } = ballroom()
  const body = roots[0].getObjectByName('Torso')
  const { color } = body.geometry.attributes
  const ray = new Raycaster()
  for (const t of [0, 6, 11.7, 12.8, 19.5, 25, 36, 39, 42]) {
    draw(t, t >= 36 ? 'cadence' : undefined, t === 42)
    const forward = new Vector3(0, 0, 1).transformDirection(body.matrixWorld)
    for (const x of [-4.2, -1.5, 0, 1.5, 4.2]) {
      const y = 3.48 - .83 * (x / 6.8) ** 2
      ray.set(body.localToWorld(new Vector3(x, y, -20)), forward)
      const [hit] = ray.intersectObject(body, false)
      assert.ok(hit)
      const i = hit.face.a
      assert.ok(color.getX(i) > 2 * color.getZ(i), 'Belt hidden at ' + [t, x])
      assert.ok(hit.face.normal.z < -0.6)
    }
  }
})

test('Reception and Suite cast inward shadows that dissolve before the dancers', () => {
  for (const [door, sign] of [['reception', 1], ['suite', -1]]) {
    const { arrival } = locations.ballroom.exits.find(({ to }) => to === door)
    const slope = new Vector2(0, 0.25)
    const strength = ballroomShadow(arrival, slope, 0.4)
    assert.ok(strength > 0.55 && strength < 0.8)
    assert.ok(sign * slope.x > 0.28 && slope.y > 0.56)
    assert.ok(slope.length() <= 1)
    let previous = slope
    for (let i = 1; i <= 180; i++) {
      const position = { x: arrival.x + sign * i, y: arrival.y }
      const ray = new Vector2(0, 0.25)
      const shade = ballroomShadow(position, ray, 0.4)
      assert.ok(ray.distanceTo(previous) < 0.05)
      assert.ok(shade >= 0.4 && shade <= 0.8)
      previous = ray
    }
    assert.deepEqual(previous, new Vector2(0, 0.25))
  }
  const key = new Vector2(-0.1, 0.63)
  for (const p of [{ x: 420, y: 366 }, { x: 365, y: 233 }, { x: 490, y: 385 }]) {
    assert.equal(ballroomShadow(p, key, 0.48), 0.48)
    assert.deepEqual(key, new Vector2(-0.1, 0.63))
  }
})

test('Door spill belongs to the ballroom porter, leaving the waltz and neighbouring rooms alone', () => {
  for (const name of ['ballroom', 'suite']) {
    const scene = new Scene()
    const materials = ['porter', 'resident'].map((finish) => {
      const material = new MeshBasicMaterial()
      material.userData.actorFinish = finish
      scene.add(new Mesh(undefined, material))
      return material
    })
    atmosphere(scene, new Texture(), name, locations[name])
    for (const material of materials) {
      const shader = { uniforms: {}, vertexShader: '', fragmentShader: 'void main() {' }
      material.onBeforeCompile(shader)
      const lit = name === 'ballroom' && material === materials[0]
      assert.equal(shader.fragmentShader.includes('#define BALLROOM_LIGHTS'), lit)
      if (lit) assert.ok(shader.fragmentShader.includes(ballroomCoat))
    }
  }
})
