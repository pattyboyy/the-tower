import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Scene, Texture, Vector3 } from 'three'
import { Section } from '../src/porter-mesh.js'
import { residentsIn } from '../src/npcs/residents.js'
import { locations } from '../src/locations.js'
import { atmosphere } from '../src/atmosphere.js'
import { point, sin } from '../src/navigation.js'

function shop() {
  const person = residentsIn('blade')[0]
  const scene = new Scene()
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const update = person.model(scene, person, locations.blade.playerScale)
    return {
      head: scene.getObjectByName('Eyelids').parent,
      file: scene.getObjectByName('Edge file'),
      blade: scene.getObjectByName('Steel runner'),
      hands: scene.getObjectsByProperty('name', 'Fingers'),
      boots: scene.getObjectsByProperty('name', 'Shoe'),
      pose(t, quiet = false) {
        update(t, 1 / 60, point(538, 345), false, {}, quiet)
        scene.updateMatrixWorld(true)
      },
    }
  } finally {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
}

test('Otto sheds steel at the bench but never while lifting or inspecting the runner', () => {
  const { pose, file } = shop()
  const filings = file.parent.getObjectByName('Steel filings')
  const points = filings.geometry.attributes.position
  const chip = new Vector3()
  let dropped = false
  for (let i = 0; i <= 25.32 * 24; i++) {
    const t = i / 24
    pose(t)
    if (!filings.visible) continue
    assert.ok(Math.abs(file.position.x - 3) < 0.55, 'over the edge at ' + t)
    for (let j = 0; j < points.count; j++) {
      chip.fromBufferAttribute(points, j).applyMatrix4(filings.matrix)
      assert.ok(chip.y < 53 && chip.y > 0)
      if (chip.y < 44 && chip.z > 34) dropped = true
    }
  }
  assert.ok(dropped)
  for (const t of [0, 6.9, 10.9, 20.1]) {
    pose(t)
    assert.equal(filings.visible, false)
  }
  pose(2, true)
  assert.equal(filings.visible, false)
})

test('The bristles of Otto’s moustache lift with both cheeks, clear of the lenses', () => {
  const { head } = shop()
  const { position, finishKind } = head.geometry.attributes
  const smile = head.geometry.morphAttributes.position[head.morphTargetDictionary.smile]
  const lift = [0, 0]
  // The lower rims project past the cheeks and turn back at the temples.
  const rims = []
  for (let i = head.userData.faceCount; i < position.count; i++) {
    if (position.getZ(i) > 8 && position.getY(i) < 5.2)
      rims.push(new Vector3().fromBufferAttribute(position, i))
  }
  assert.ok(rims.length > 0)
  const hair = new Vector3(), motion = new Vector3()
  for (let i = 0; i < head.userData.faceCount; i++) {
    const x = position.getX(i), y = position.getY(i)
    if (y < 0.5 || y > 3.5 || position.getZ(i) < 5) continue
    if (Math.abs(finishKind.getX(i) - 0.57) > 0.001) continue
    const side = Number(x > 0)
    lift[side] = Math.max(lift[side], smile.getY(i))
    motion.fromBufferAttribute(smile, i)
    for (const amount of [0, 0.5, 1]) {
      hair.fromBufferAttribute(position, i).addScaledVector(motion, amount)
      assert.ok(rims.every((point) => point.distanceToSquared(hair) > 0.2 ** 2))
    }
  }
  assert.ok(lift.every((value) => value > 0.3))
})

test('The two reading lenses turn into the bench light below Otto’s eyes and hold still at rest', () => {
  const { head, pose } = shop()
  const glass = head.getObjectByName('Bench reflection')
  assert.equal(glass.parent, head)
  assert.equal(glass.material.depthWrite, false)
  assert.ok(glass.material.transparent && glass.material.forceSinglePass)
  const { position, uv } = glass.geometry.attributes
  const sides = new Set()
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i)
    sides.add(Math.sign(x))
    assert.ok(Math.hypot((Math.abs(x) - 3.13) / 2.61, (y - 5.12) / 2.24) < 0.93)
    assert.ok(Math.abs(position.getZ(i) - (8.82 - 0.45 * (Math.abs(x) - 3.13) / 2.61)) < 0.05)
    assert.ok(Math.hypot(uv.getX(i), uv.getY(i)) < 1.001)
  }
  assert.equal(sides.size, 2)
  const camera = new Vector3(0, sin, Math.sqrt(1 - sin * sin))
  const view = (t, quiet = false) => {
    pose(t, quiet)
    return [-1, 1].map((s) => new Vector3(0.17 * s, 0, 1).transformDirection(glass.matrixWorld).dot(camera))
  }
  assert.ok(view(2.1).every((d) => d < 0.03))
  assert.ok(view(11).every((d) => d > 0.24))
  const held = view(12, true)
  view(19.8)
  assert.deepEqual(view(20, true), held)
})

test('A single straight span keeps both end rings and the full height of a file tooth', () => {
  const path = [[-0.98, -0.43, 5.9], [0.98, -0.43, 7]]
  function tooth(steps) {
    const part = new Section(new Scene(), undefined, 'Tooth')
    part.stroke(0x6f797a, path, 0.075, undefined, 1, 6, steps)
    part.finish()
    return part.geometry
  }
  const full = tooth(), straight = tooth(1)
  const points = full.attributes.position.array
  const ends = straight.attributes.position.array
  assert.ok(straight.index.count < full.index.count)
  assert.deepEqual(ends.slice(0, 18), points.slice(0, 18))
  assert.deepEqual(ends.slice(18), points.slice(-18))
  full.computeBoundingBox()
  straight.computeBoundingBox()
  assert.ok(straight.boundingBox.equals(full.boundingBox))
})

test('Otto works on the teeth, lifts on the return and clears the runner for both checks', () => {
  const { pose, file, blade, hands, boots } = shop()
  const probe = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  const work = [0, 0, 0],
    lift = [0, 0, 0]
  const a = new Vector3(),
    b = new Vector3()
  const feet = boots.map((m) => m.position.clone())
  pose(0)
  for (const [i, boot] of boots.entries()) feet[i].copy(boot.position)
  for (let k = 0; k < 25.32 * 60; k++) {
    const t = k / 60
    const n = Math.floor(t / 8.44)
    pose(t)
    for (const [i, boot] of boots.entries()) assert.ok(boot.position.equals(feet[i]))
    assert.ok(blade.localToWorld(a.set(-9, 0, 0)).distanceTo(hands[0].getWorldPosition(b)) < 0.001)
    assert.ok(file.getWorldPosition(a).distanceTo(hands[1].getWorldPosition(b)) < 0.001)
    blade.worldToLocal(file.localToWorld(a.set(0, 0, 0)))
    blade.worldToLocal(file.localToWorld(b.set(0, 0, 1))).sub(a)
    const z = -a.z / b.z
    a.addScaledVector(b, z)
    if (blade.position.y > 54) assert.ok(a.x > 12.58)
    if (Math.abs(a.x) > 12.58) continue
    probe.ray.origin.copy(blade.localToWorld(b.set(a.x, 10, 0)))
    const steel = probe.intersectObject(blade)[0].point
    const metal = probe.intersectObject(file).at(-1).point
    const gap = metal.y - steel.y
    assert.ok(gap >= -0.002, 'steel intersects the file at ' + t)
    if (Math.abs(a.x - 7) > 0.001) continue
    assert.ok(z > 6.2 && z < 20.5)
    if (gap < 0.16) work[n]++
    if (gap > 0.5) lift[n]++
  }
  assert.ok(work[0] > 30 && work[2] > 20)
  assert.ok(lift[0] > 20 && lift[2] > 12)
})

test('Otto turns the runner into view at each inspection without pivoting his boots', () => {
  const { pose, blade, file, boots } = shop()
  const torso = blade.parent.getObjectByName('Torso')
  const scale = blade.parent.scale.x
  // The fixed camera preserves world X. Compare with the shoulder in
  // figure units so the checks apply at both room and portrait zoom.
  const x = (part, offset = 0) => part.localToWorld(new Vector3(offset, 0, 0)).x / scale
  pose(2)
  const stance = boots.map((boot) => boot.matrixWorld.clone())
  const width = () => x(blade, 10) - x(blade, -12)
  const filing = width()
  for (const [start, end] of [[6.95, 7.6], [10.75, 12.08], [19.86, 20.37]]) {
    for (let t = start; t <= end; t += 1 / 30) {
      pose(t)
      assert.ok(width() > 2 * filing && width() > 12)
      assert.ok(x(blade, 10) < x(torso) - 8)
      assert.ok(x(file) > x(blade, 10) + 5)
      for (const [i, boot] of boots.entries()) assert.ok(boot.matrixWorld.equals(stance[i]))
    }
  }
  pose(2 + 25.32)
  assert.ok(Math.abs(width() - filing) < 1e-6)
})

test('Reduced motion clears the grinder light and arrests the hands even during inspection', () => {
  const { pose, file, blade } = shop()
  const scene = new Scene()
  const draw = atmosphere(scene, new Texture(), 'blade', locations.blade)
  const wheel = scene.getObjectByName('Atmosphere • grinding')
  const lamp = scene.children.find((mesh) => {
    if (mesh.name !== 'Atmosphere • lamp') return false
    mesh.geometry.computeBoundingBox()
    const center = mesh.geometry.boundingBox.getCenter(new Vector3())
    return Math.abs(512 + center.x - 496.5) < 0.001 && Math.abs(700 + center.z * sin - 207.4) < 0.001
  })
  const runner = scene.getObjectByName('Atmosphere • honedSteel')
  assert.equal(runner.material.uniforms.param, lamp.material.uniforms.amount)
  assert.equal(runner.material.stencilFunc, wheel.material.stencilFunc)
  assert.equal(runner.material.stencilRef, 0)
  assert.equal(runner.material.stencilWriteMask, 0)
  runner.geometry.computeBoundingBox()
  const bounds = runner.geometry.boundingBox
  for (const [x, y] of [[441, 199], [448, 197], [477, 206]]) {
    assert.ok(bounds.containsPoint(new Vector3(x - 512, 0, (y - 700) / sin)))
  }
  const update = (t, quiet = false) => {
    draw(t, point(538, 345), { illuminate() {} }, 1, quiet)
    pose(t, quiet)
  }
  update(3.3)
  assert.equal(wheel.visible, false)
  update(3.61)
  assert.equal(wheel.visible, true)
  assert.ok(lamp.material.uniforms.amount.value > 0)
  update(3.61, true)
  const still = [file, blade].map((m) => m.matrixWorld.clone())
  for (const t of [3.7, 10.9, 14.66, 20.1]) {
    update(t, true)
    assert.equal(wheel.visible, false)
    assert.equal(lamp.material.uniforms.amount.value, 0)
    for (const [i, m] of [file, blade].entries()) assert.ok(still[i].equals(m.matrixWorld))
  }
  update(14.61)
  assert.ok(wheel.visible)
  update(15.7)
  assert.ok(!wheel.visible)
})

test("Otto's swept crown stays rounded above his ears and clear of the reading lenses", () => {
  const { head, pose } = shop()
  const { position, finishKind } = head.geometry.attributes
  const strands = []
  for (let i = head.userData.faceCount; i < position.count; i++) {
    if (Math.abs(finishKind.getX(i) - 0.57) < 0.001) strands.push(i)
  }
  const p = new Vector3()
  for (const t of [1.8, 7.5, 10.2, 12, 19.8]) {
    pose(t)
    const nape = [false, false]
    let crown = 0, back = 0, tips = 0
    for (const i of strands) {
      head.getVertexPosition(i, p)
      // Keep both lens planes open, including the lower temple locks.
      assert.ok(p.z < 5 || p.y > 8)
      assert.ok(p.y < 17.5)
      crown = Math.max(crown, p.y)
      if (p.z < -6 && p.z > -8) back = Math.max(back, p.y)
      if (p.z < -10) tips = Math.max(tips, p.y)
      if (p.z < -9.8 && p.y < 9) nape[Number(p.x > 0)] = true
    }
    assert.deepEqual(nape, [true, true])
    // Support the swept hair behind the part, then turn the tips down.
    assert.ok(back > crown - 1.75 && tips < back - 1)
  }
})

test('Otto keeps both grips through inspection and tightens the file hand on the cut', () => {
  const { pose, hands, blade, file } = shop()
  const point = new Vector3(), pad = new Vector3()
  function tip(hand, index) {
    const start = hand.userData.tips[index]
    pad.set(0, 0, 0)
    for (let i = start; i < start + 9; i++) {
      pad.addScaledVector(point.fromBufferAttribute(hand.geometry.attributes.position, i), 1 / 9)
    }
    return pad
  }
  for (let i = 0; i < 25.32 * 12; i++) {
    pose(i / 12)
    for (let j = 0; j < 4; j++) {
      const support = blade.worldToLocal(hands[0].localToWorld(tip(hands[0], j)))
      assert.ok(support.x > -12 && support.x < -6)
      const edge = Math.hypot(support.y, support.z)
      assert.ok(edge > 1.8 && edge < 2.12)
      const grip = file.worldToLocal(hands[1].localToWorld(tip(hands[1], j)))
      assert.ok(grip.z > -4 && grip.z < 1.4)
      const radius = Math.hypot(grip.x, grip.y)
      assert.ok(radius > 2.07 && radius < 2.4)
    }
  }
  function curl(t, quiet = false) {
    pose(t, quiet)
    const finger = tip(hands[1], 0)
    return Math.atan2(finger.y, finger.x)
  }
  assert.ok(curl(1.68) - curl(1.94) > 0.13)
  assert.equal(curl(1.68, true), curl(10.83, true))
})
