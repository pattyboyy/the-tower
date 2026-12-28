import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Scene, Texture, Vector3 } from 'three'
import { locations } from '../src/locations.js'
import { residentsIn } from '../src/npcs/residents.js'
import { atmosphere } from '../src/atmosphere.js'
import { point } from '../src/navigation.js'

function club() {
  const room = locations.jazz
  const scene = new Scene()
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const animate = residentsIn('jazz').map((p) => p.model(scene, p, room.playerScale))
    const draw = atmosphere(scene, new Texture(), 'jazz', room)
    const visitor = point(515, 393, 62)
    const step = (time, reduced = false) => {
      for (const update of animate) update(time, 1 / 60, visitor, false, {}, reduced)
      draw(time, visitor, { illuminate() {} }, 1, reduced)
      scene.updateMatrixWorld(true)
    }
    const fan = scene.getObjectByName('Pleated ivory fan')
    const heel = fan.parent.getObjectByName('Shoe')
    const hand = fan.parent.getObjectsByProperty('name', 'Fingers')[1]
    const silk = fan.getObjectByName('Painted silk')
    const bell = scene.getObjectByName('Flare')
    const stage = bell.material.uniforms.stage.value
    const table = scene.getObjectByName('Atmosphere • tableGlass')
    return { step, fan, heel, hand, silk, bell, stage, table }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
}

test('The bell rolls from a polished rim into a dark throat and catches moving light', () => {
  const { step, bell, stage } = club()
  const { bore, position } = bell.geometry.attributes
  assert.equal(bore.count, position.count)
  assert.equal(bore.getX(9 * 36), 0)
  assert.ok(bore.getX(10 * 36) < 0.05)
  assert.ok(bore.getX(12 * 36) > 0.3)
  assert.equal(bore.getX(14 * 36), 1)
  step(14)
  const first = stage.clone()
  step(16.2)
  assert.ok(first.distanceTo(stage) > 0.015)
})

test('The fan turns in the grasp, its guard stays rigid and the heel stays planted on the beat', () => {
  const { step, fan, heel, hand, silk } = club()
  const a = new Vector3(),
    b = new Vector3(),
    pin = new Vector3(-1.81, -2.59, 1.21)
  const measure = (mesh, i, j) => {
    const attr = mesh.geometry.attributes.position
    return a.fromBufferAttribute(attr, i).distanceTo(b.fromBufferAttribute(attr, j))
  }
  step(13.2)
  const length = measure(fan, 0, 24)
  const anchor = heel.localToWorld(new Vector3(0, -5.6, -6))
  let min = Infinity,
    max = 0,
    lift = 0
  for (let i = 0; i <= 180; i++) {
    step(13.2 + i / 20)
    assert.ok(Math.abs(length - measure(fan, 0, 24)) < 0.00001)
    const fold = measure(silk, 0, 1)
    assert.ok(fold > 0.55 && fold < 0.75)
    const spread = measure(silk, 0, silk.geometry.attributes.position.count - 2)
    min = Math.min(min, spread)
    max = Math.max(max, spread)
    assert.ok(hand.worldToLocal(fan.getWorldPosition(a)).distanceTo(pin) < 0.00001)
    assert.ok(heel.localToWorld(a.set(0, -5.6, -6)).distanceTo(anchor) < 0.00001)
    lift = Math.max(lift, heel.position.y - 5.6)
  }
  assert.ok(max - min > 6)
  assert.ok(lift > 0.8)
})

test('The fan cord stays on the pin, trails the salute and clears the seated knee', () => {
  const { step, fan } = club()
  const cord = fan.parent.getObjectByName('Fan cord')
  const fringe = cord.getObjectByName('Silk tassel')
  const thigh = fan.parent.getObjectsByProperty('name', 'Thigh')[1]
  const cloth = thigh.geometry.attributes.position
  const tip = new Vector3(), v = new Vector3()
  let min = Infinity, max = -Infinity
  for (let i = 0; i <= 30 * 15; i++) {
    step(i / 15)
    const pin = v.set(0, -0.54, 1.53).applyMatrix4(fan.matrix)
    assert.ok(cord.position.distanceTo(pin) < 0.001)
    min = Math.min(min, cord.rotation.z)
    max = Math.max(max, cord.rotation.z)
    tip.set(0, -7.5, 0).applyMatrix4(fringe.matrix).applyMatrix4(cord.matrix)
    assert.ok(tip.y < pin.y - 9)
    if (tip.y > 43) continue
    tip.applyMatrix4(thigh.matrix.clone().invert())
    for (let j = 0; j < cloth.count; j++)
      assert.ok(tip.distanceToSquared(v.fromBufferAttribute(cloth, j)) > 2.4 ** 2)
  }
  assert.ok(min < 0 && max > 0.3)
})

test('Reduced motion holds the folds, hand, shoe and illumination', () => {
  const { step, fan, heel, silk, stage } = club()
  step(18.33)
  step(18.35, true)
  const sample = () => [
    ...fan.matrixWorld.elements,
    ...heel.matrixWorld.elements,
    ...fan.parent.getObjectByName('Silk tassel').matrixWorld.elements,
    ...stage.toArray(),
    ...silk.geometry.attributes.position.array,
  ]
  const rest = sample()
  step(26.5, true)
  assert.deepEqual(sample(), rest)
})

test("The singer's waves clear both eyes and the beauty mark sits against her cheek through the turn", () => {
  const { step, fan } = club()
  const head = fan.parent.getObjectByName('Eyelids').parent
  const { faceCount } = head.userData
  const trace = (x, y) => {
    const start = head.localToWorld(new Vector3(x, y, 20))
    const direction = new Vector3(0, 0, -1).transformDirection(head.matrixWorld)
    return new Raycaster(start, direction).intersectObject(head, false)
  }
  for (const time of [15, 18.33, 20.4, 23]) {
    step(time)
    for (const side of [-1, 1]) {
      assert.ok(trace(side * 2.7, 6.3)[0].face.a < faceCount)
      assert.ok(trace(side * 3, 10.3)[0].face.a >= faceCount)
    }
    const [mark, cheek] = trace(-3.96, 4.15)
    assert.ok(mark.face.a >= faceCount && cheek.face.a < faceCount)
    const relief = (cheek.distance - mark.distance) / locations.jazz.playerScale
    assert.ok(relief > 0 && relief < 0.25)
  }
})

test('Selma’s emerald drops hang clear of her neck and settle with reduced motion', () => {
  const { step, fan } = club()
  const head = fan.parent.getObjectByName('Eyelids').parent
  const drops = head.userData.drops
  assert.equal(drops.length, 2)
  const vertex = new Vector3()
  const tips = () => drops.map(([start, end]) => {
    let bottom = Infinity
    let tip
    for (let i = start; i < end; i++) {
      head.getVertexPosition(i, vertex)
      if (vertex.y < 0) assert.ok(Math.abs(vertex.x) > 5.6)
      if (vertex.y < bottom) {
        bottom = vertex.y
        tip = vertex.clone()
      }
    }
    assert.ok(bottom < -3 && bottom > -3.5)
    return tip
  })
  step(18)
  const rest = tips()
  let swing = 0
  for (let i = 1; i <= 120; i++) {
    step(18 + i / 24)
    tips().forEach((tip, j) => { swing = Math.max(swing, tip.distanceTo(rest[j])) })
  }
  assert.ok(swing > 0.1)
  step(23, true)
  const held = tips()
  step(27, true)
  assert.deepEqual(tips(), held)
})

test('The booth samples the bandstand lights at the glassware and holds with the room', () => {
  const { step, table, stage } = club()
  const light = table.material.uniforms.stage.value
  assert.notEqual(light, stage)
  assert.equal(table.material.stencilFuncMask, 1)
  assert.equal(table.material.stencilRef, 0)
  assert.equal(table.material.stencilWriteMask, 0)
  step(2)
  const cool = light.clone()
  assert.ok(cool.z > cool.x)
  step(5)
  const warm = light.clone()
  assert.ok(warm.x > warm.z + 0.3)
  step(10, true)
  assert.deepEqual(light, warm)
  step(2)
  assert.deepEqual(light, cool)
})

test("Selma's bracelet follows the free arm and holds through a pause", () => {
  const { step, fan } = club()
  const arm = fan.parent.getObjectsByProperty('name', 'Forearm')[0]
  const shoulder = fan.parent.getObjectsByProperty('name', 'Shoulder')[0]
  const finger = fan.parent.getObjectsByProperty('name', 'Fingers')[0]
  const pos = finger.geometry.attributes.position
  const index = finger.userData.tips[3]
  const sample = () => {
    const start = arm.localToWorld(new Vector3(-6, -15, 8))
    const ray = new Raycaster(start, new Vector3(0.6, 0, -0.8).transformDirection(arm.matrixWorld))
    const jewel = ray.intersectObject(arm, false)[0]
    const wrist = ray.intersectObject(shoulder, false)[0]
    assert.ok(jewel && wrist)
    const relief = (wrist.distance - jewel.distance) / locations.jazz.playerScale
    assert.ok(relief > 0.4 && relief < 1.8)
    return [...jewel.point, ...new Vector3().fromBufferAttribute(pos, index)]
  }
  step(3)
  const first = sample()
  step(3.3)
  const next = sample()
  assert.notDeepEqual(first.slice(0, 3), next.slice(0, 3))
  assert.notDeepEqual(first.slice(3), next.slice(3))
  for (const time of [5, 12, 14.5, 17.8, 18.55, 19.4, 22]) {
    step(time)
    sample()
  }
  step(23, true)
  const held = sample()
  step(28, true)
  assert.deepEqual(sample(), held)
})

test('Selma wears three gathered gold hems on each arm through the fan salute', () => {
  const { step, fan } = club()
  step(17.18)
  const arms = fan.parent.getObjectsByProperty('name', 'Shoulder')
  assert.equal(arms.length, 2)
  for (const arm of arms) {
    const { position, color } = arm.geometry.attributes
    const side = Math.sign(arm.position.x)
    const hems = []
    let edge
    for (let i = 0; i < position.count; i++) {
      if (color.getX(i) > 1.65 * color.getY(i) && color.getY(i) > 4.4 * color.getZ(i)) {
        if (!edge) {
          edge = []
          hems.push(edge)
        }
        edge.push(side * position.getX(i))
      } else edge = null
    }
    assert.equal(hems.length, 3)
    for (const hem of hems) {
      assert.ok(Math.min(...hem) > -5 && Math.min(...hem) < -4)
      assert.ok(Math.max(...hem) > 6.4 && Math.max(...hem) < 7.2)
    }
  }
  const sleeve = arms.find(arm => arm.position.x > 0)
  const rest = sleeve.rotation.z
  const fabric = sleeve.geometry
  step(18.7)
  assert.ok(sleeve.rotation.z > rest + 1)
  assert.equal(sleeve.geometry, fabric)
  step(17, true)
  const still = sleeve.matrixWorld.clone()
  step(40, true)
  assert.ok(still.equals(sleeve.matrixWorld))
})

test('Selma’s heels meet the carpet and the arch stays clear as she taps the toe cap', () => {
  const { fan, heel, step } = club()
  const shoes = fan.parent.getObjectsByProperty('name', 'Shoe')
  const p = new Vector3()
  let high = 0, low = Infinity
  for (let frame = 0; frame <= 42; frame++) {
    step(4.2 + frame / 30)
    for (const shoe of shoes) {
      const { position, color } = shoe.geometry.attributes
      let heelHeight = Infinity, toeHeight = Infinity, arch = Infinity, caps = 0
      for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i)
        const z = p.z
        const height = p.applyMatrix4(shoe.matrix).y
        if (z < -3) heelHeight = Math.min(heelHeight, height)
        if (z > -0.5 && z < 2.6) arch = Math.min(arch, height)
        if (z > 8) toeHeight = Math.min(toeHeight, height)
        if (z > 11 && color.getY(i) > 2 * color.getX(i)) caps++
      }
      assert.ok(Math.abs(heelHeight) < 0.001)
      assert.ok(arch > 1.2 && arch < 5)
      assert.ok(caps > 20)
      if (shoe === heel) {
        high = Math.max(high, toeHeight)
        low = Math.min(low, toeHeight)
      } else assert.ok(Math.abs(toeHeight) < 0.001)
    }
  }
  assert.ok(low < 0.01 && high > 2)
})

test('Both gold edges of Selma’s satin cuffs stay above the shoes as the heel holds', () => {
  const { step, fan } = club()
  const legs = fan.parent.getObjectsByProperty('name', 'Thigh')
  assert.equal(legs.length, 2)
  const p = new Vector3()
  for (const leg of legs) {
    const { position, color } = leg.geometry.attributes
    const bands = []
    let edge
    for (let i = 0; i < color.count; i++) {
      if (color.getX(i) > 1.5 * color.getY(i) && color.getY(i) > 3 * color.getZ(i)) {
        if (!edge) bands.push(edge = [])
        edge.push(i)
      } else edge = null
    }
    const hems = bands.filter((indices) => indices.length > 4)
    assert.equal(hems.length, 2)
    assert.equal(hems[0].length, hems[1].length)
    for (const t of [4.2, 4.4, 4.6, 14.7, 18.2, 21]) {
      step(t)
      const heights = hems.map((indices) => indices.map((i) =>
        p.fromBufferAttribute(position, i).applyMatrix4(leg.matrix).y))
      assert.ok(Math.min(...heights[0]) > 5)
      assert.ok(Math.max(...heights[1]) < 15)
      assert.ok(heights[1].every((y, i) => y - heights[0][i] > 1.7))
    }
    step(19, true)
    const held = position.array.slice()
    step(25, true)
    assert.deepEqual(position.array, held)
  }
})
