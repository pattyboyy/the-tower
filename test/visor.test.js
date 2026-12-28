import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Scene, Vector3 } from 'three'
import { residentsIn } from '../src/npcs/residents.js'
import { locations } from '../src/locations.js'
function model(person) {
  const scene = new Scene()
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const update = person.model(scene, person, locations[person.room].playerScale)
    const pose = (t, reduced = false, car, visitor = person.look, speaking = false) => {
      update(t, 1 / 30, visitor, speaking, { car }, reduced)
      scene.updateMatrixWorld(true)
    }
    return { scene, pose }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}

function conductor() {
  const { scene, pose } = model(residentsIn('rotunda')[1])
  const hat = scene.getObjectByName('Conductor cap')
  const paper = hat.getObjectByName('Folded running order')
  const hand = hat.parent.children.filter((c) => c.name === 'Fingers')[1]
  const head = scene.getObjectByName('Torso').children.find((c) => c.name === hat.parent.name)
  const crown = () => head.worldToLocal(hat.localToWorld(new Vector3(0, 11, 0)))
  const grip = () => hat.worldToLocal(hand.getWorldPosition(new Vector3()))
  const update = (t, car, quiet = false) => pose(t, quiet, car)
  return { update, hat, paper, crown, grip, scene, head }
}
test('The conductor holds the rim through the lift and lowers the cap clear of her hair', () => {
  const { update, crown, grip, paper } = conductor()
  update(2)
  assert.ok(crown().distanceTo(new Vector3(0, 11, 0)) < 0.3)
  for (let i = 0; i <= 180; i++) {
    update(3 + i / 60, 'struck')
    if (i >= 36) assert.ok(grip().distanceTo(new Vector3(10.4, 8.2, 2.9)) < 0.001, i)
    if (i === 63) assert.ok(crown().y > 17)
    assert.equal(paper.visible, false)
  }
  assert.ok(crown().y < -20)
})
test('The pin and the rolled hair stay together when Sylvia lifts the cap', () => {
  const { update, head } = conductor()
  const depth = (x, y) => {
    const from = head.localToWorld(new Vector3(x, y, -22))
    const ray = new Vector3(0, 0, 1).transformDirection(head.matrixWorld)
    const [hit] = new Raycaster(from, ray).intersectObject(head, false)
    assert.ok(hit, 'gap in the bun')
    return -head.worldToLocal(hit.point).z
  }
  update(1)
  for (const t of [2, 2.93, 4.2]) {
    update(t, 'struck')
    const enamel = depth(3.85, 7.79)
    assert.ok(enamel > 13.9 && enamel < 14.1)
    assert.ok(enamel > depth(4.9, 7.79) + 0.3)
    for (let i = 0; i < 28; i++) {
      const a = i * Math.PI / 14
      const roll = depth(3 * Math.sin(a), 5.5 + 3 * Math.cos(a))
      assert.ok(roll > 11 && roll < 14.3, roll)
    }
  }
})
test('The covered button sits above all six panels as Sylvia lifts the cap', () => {
  const { update, hat } = conductor()
  const height = (radius, a) => {
    const from = hat.localToWorld(new Vector3(radius * Math.sin(a), 24, radius * Math.cos(a)))
    const down = new Vector3(0, -1, 0).transformDirection(hat.matrixWorld)
    const [hit] = new Raycaster(from, down).intersectObject(hat, false)
    assert.ok(hit, 'open panel in the crown')
    return hat.worldToLocal(hit.point).y
  }
  update(1)
  for (const t of [2, 2.93, 4.2]) {
    update(t, 'struck')
    const button = height(0.2, 0)
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3
      const panel = height(2, a)
      assert.ok(panel > 17 && panel < button - 0.25)
      assert.ok(height(6, a + Math.PI / 6) > 16)
    }
    // The front stands higher than the back, even with the cap in her hand.
    assert.ok(height(6, 0) > height(6, Math.PI) + 1)
  }
})

test('A running order tucks into the band and the cap stays on. A held car has no paper', () => {
  const { update, crown, paper } = conductor()
  update(1)
  for (let i = 0; i < 140; i++) {
    update(2 + i / 30, 'running')
    if (i > 36) assert.ok(paper.visible)
    if (i > 48) assert.ok(crown().distanceTo(new Vector3(0, 11, 0)) < 0.32)
  }
  update(8, 'kept')
  assert.equal(paper.visible, false)
})
test('A recorded order or reduced motion settles the cap immediately and leaves the ticket punch registered', () => {
  const { update, hat, paper, crown, scene } = conductor()
  update(1, 'struck')
  assert.ok(crown().y < -20)
  update(2, 'running', true)
  assert.ok(paper.visible)
  update(3, 'struck', true)
  const p = hat.position.clone()
  const tool = scene.getObjectByName('Brass ticket punch')
  const punch = tool.matrixWorld.clone()
  update(6, 'struck', true)
  assert.ok(hat.position.equals(p))
  update(7, 'kept', true)
  assert.ok(tool.matrixWorld.equals(punch))
  assert.ok(crown().distanceTo(new Vector3(0, 11, 0)) < 0.32)
})

const porter = { x: 410, y: 330, h: 0 }
test('Sylvia steps round to answer and plants one shoe through every change of weight', () => {
  const { scene, pose } = model(residentsIn('rotunda')[1])
  const root = scene.getObjectByName('Torso').parent
  const shoes = root.children.filter((part) => part.name === 'Shoe')
  const tracks = () => shoes.map((shoe) => shoe.matrixWorld.clone())
  const head = scene.getObjectByName('Torso').children.find((part) => part.name === root.name)
  const facing = () => head.getWorldDirection(new Vector3()).z
  pose(1)
  const initial = tracks()
  assert.ok(facing() < 0)
  let last = initial
  for (let i = 1; i <= 114; i++) {
    pose(1 + i / 30, false, undefined, porter, i <= 60)
    const now = tracks()
    assert.ok(shoes.some((shoe, j) =>
      Math.abs(shoe.position.y - 5.6) < 1e-6 && now[j].elements.every((n, k) => Math.abs(n - last[j].elements[k]) < 1e-6),
    ), i)
    if (i === 60) {
      assert.ok(facing() > 0.95)
      assert.ok(now.every((m, j) => !m.equals(initial[j])))
    }
    last = now
  }
  assert.ok(last.every((m, j) => m.equals(initial[j])))
  assert.ok(facing() < 0)
})

test('The fare pouch swings from the belt through a turn and rests under reduced motion', () => {
  const { scene, pose } = model(residentsIn('rotunda')[1])
  const pouch = scene.getObjectByName('Fare pouch')
  assert.equal(pouch.parent, scene.getObjectByName('Torso'))
  pose(1)
  const hinge = pouch.position.clone()
  const corner = new Vector3(0, -12, -3)
  const drop = () => corner.clone().applyMatrix4(pouch.matrix)
  const start = drop()
  let left = 0, right = 0
  for (let i = 1; i <= 114; i++) {
    pose(1 + i / 30, false, undefined, porter, i <= 60)
    const bottom = drop()
    assert.ok(pouch.position.equals(hinge))
    assert.ok(bottom.z < -11 && bottom.y < -5)
    left = Math.min(left, bottom.x - start.x)
    right = Math.max(right, bottom.x - start.x)
  }
  assert.ok(left < -1 && right > 1)
  assert.ok(drop().distanceTo(start) < 1e-6)
  pose(7, true)
  const atRest = pouch.matrixWorld.clone()
  pose(13, true, undefined, porter, true)
  assert.ok(atRest.equals(pouch.matrixWorld))
})

test('She keeps the ticket appointment during a long conversation and resumes her answer afterwards', () => {
  const [malte, sylvia] = residentsIn('rotunda').map(model)
  const ticket = malte.scene.getObjectByName('One-way ticket')
  const punch = sylvia.scene.getObjectByName('Brass ticket punch')
  const base = punch.parent.rotation.y
  const checkStrike = (quiet) => {
    malte.pose(10.13, quiet)
    sylvia.pose(10.13, quiet, undefined, porter, true)
    const hole = ticket.localToWorld(new Vector3(0, 0, 4))
    const pin = punch.localToWorld(new Vector3(0, -3.5, 1))
    assert.ok(hole.distanceTo(pin) < 0.2 * locations.rotunda.playerScale)
  }
  sylvia.pose(3)
  for (let i = 1; i <= 213; i++) {
    sylvia.pose(3 + i / 30, false, undefined, porter, true)
    if (i === 60) assert.ok(punch.parent.rotation.y > base + 1.5)
  }
  checkStrike(false)
  for (let i = 1; i <= 90; i++) sylvia.pose(10.13 + i / 30, false, undefined, porter, true)
  assert.ok(punch.parent.rotation.y > base + 1.5)
  checkStrike(true)
  const chain = sylvia.scene.getObjectByName('Punch chain').geometry.attributes.position
  const still = chain.array.slice()
  sylvia.pose(17, true, 'struck', porter, true)
  assert.deepEqual(chain.array, still)
})

test('The brass links stay on the belt and punch through the turn, insertion and withdrawal', () => {
  const { scene, pose } = model(residentsIn('rotunda')[1])
  const body = scene.getObjectByName('Torso')
  const punch = scene.getObjectByName('Brass ticket punch')
  const chain = scene.getObjectByName('Punch chain')
  const wire = chain.geometry.attributes.position
  const v = new Vector3()
  function nearest(part, attachment) {
    const local = chain.worldToLocal(part.localToWorld(attachment))
    let distance = Infinity
    for (let i = 0; i < wire.count; i++) distance = Math.min(distance, v.fromBufferAttribute(wire, i).distanceTo(local))
    return distance
  }
  for (let i = 0; i < 225; i++) {
    pose(5 + i / 30, false, undefined, porter, i > 0)
    assert.ok(nearest(body, new Vector3(-6, 3.8, 8)) < 1.55, i)
    assert.ok(nearest(punch, new Vector3(1.56, -4.86, -10.6)) < 0.8, i)
    assert.ok(wire.array.every(Number.isFinite))
  }
})

test('Both sides of the conductor bow clear the brass fasteners through the cap lift', () => {
  const { scene, pose } = model(residentsIn('rotunda')[1])
  const { position, color } = scene.getObjectByName('Torso').geometry.attributes
  for (const t of [1, 1.6, 2.1, 3.4]) {
    pose(t, false, t > 1 ? 'struck' : undefined, porter, true)
    for (const side of [-1, 1]) {
      let wing = false, strap = false, lapel = false
      for (let i = 0; i < position.count; i++) {
        const x = side * position.getX(i), y = position.getY(i), z = position.getZ(i)
        if (x <= 0 || y < 24) continue
        const r = color.getX(i), g = color.getY(i), b = color.getZ(i)
        if (r > 0.05 && r > 4 * Math.max(g, b) && x > 4 && y > 31 && z > 8) wing = true
        if (r < 0.25 || g < 0.12 || b > 0.65 * g) continue
        if (x > 7 && x < 9 && y > 33 && Math.abs(z) < 1.5) strap = true
        if (y < 27 && z > 8) {
          assert.ok(x > 5, 'brass crosses the shirtfront below the knot')
          if (x < 7) lapel = true
        }
      }
      assert.ok(wing && strap && lapel, side)
    }
  }
})

test('The conductor’s standing collar covers the nape without cutting into the neck when Sylvia turns', () => {
  const { scene, pose } = model(residentsIn('rotunda')[1])
  const torso = scene.getObjectByName('Torso')
  const neck = torso.getObjectByName('Neck')
  const v = new Vector3()
  const ring = (mesh) => {
    const points = []
    const { position } = mesh.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i)
      if (mesh === neck) v.applyMatrix4(neck.matrix)
      // The bow and the shoulder buttons are part of the same torso mesh.
      if (mesh === torso && v.z > 0) continue
      if (v.y < 34.8 || v.y > 35.85) continue
      points.push(Math.hypot(v.x, v.z - 0.55))
    }
    assert.ok(points.length > 10)
    return points
  }
  for (let i = 0; i <= 120; i++) {
    pose(1 + i / 30, false, undefined, porter, i < 58)
    const inside = Math.max(...ring(neck))
    const outside = ring(torso)
    assert.ok(Math.min(...outside) > inside + 0.2)
    assert.ok(Math.max(...outside) < 7.4)
  }
})
