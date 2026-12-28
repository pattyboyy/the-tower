import assert from 'node:assert/strict'
import test from 'node:test'
import { Scene, Texture, Vector3, Vector4, Mesh, BoxGeometry, MeshBasicMaterial } from 'three'
import { score } from '../src/cues.js'
import { ground, point } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import { hiveWindow, pearPose } from '../src/pear-gallery.js'
import { atmosphere } from '../src/atmosphere.js'
import { floorDrafts } from '../src/drafts.js'

const [[period, impact, mark]] = score.pears
function pose(t) {
  const fruit = new Vector4(),
    landing = new Vector4()
  pearPose(t, fruit, landing)
  return { fruit, landing }
}

test('The pear swings from the same twig until release, hits the tile at the existing cue and settles on its side', () => {
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} and ${b}`)
  for (let i = 0; i <= period * 60; i++) {
    const t = i / 60
    const { fruit, landing } = pose(t)
    const next = pose(t + period)
    fruit.toArray().forEach((v, j) => close(v, next.fruit.getComponent(j)))
    landing.toArray().forEach((v, j) => close(v, next.landing.getComponent(j)))
    const { x, y, z: c, w: s } = fruit
    close(c * c + s * s, 1)
    if (t <= impact - 0.77) {
      close(x + 5.91 * s, mark - 4.7)
      close(y - 5.91 * c, 399 - 141 - 2.84 - 5.91)
    }
    if (t >= impact && t < period) {
      const cheek = 2.84 / (1 + 0.22 * landing.z)
      const neck = (-0.25 * s - 2.35 * c + 1.86 * Math.hypot(s / 1.22, c / 0.91)) / (1 + 0.22 * landing.z)
      close(y + Math.max(cheek, neck) + landing.y, landing.x)
    }
  }
  const first = pose(impact)
  close(first.fruit.x, mark)
  close(first.landing.y, 0)
  close(pose(impact + 0.16).landing.y, 7.5)
  close(pose(impact + 0.32).landing.y, 0)
  close(pose(impact + 0.397).landing.y, 1.5)
  close(pose(impact + 0.474).landing.y, 0)
  const last = pose(impact + 3.4)
  assert.ok(last.fruit.w < -0.9 && last.fruit.x > mark + 15 && last.landing.w === 1)
  assert.equal(pose(0).landing.w, 0)
})

function gallery(name = 'pears') {
  const scene = new Scene(),
    material = new MeshBasicMaterial()
  material.userData.actorFinish = 'porter'
  const porter = new Mesh(new BoxGeometry(1, 1, 1), material)
  scene.add(porter)
  const update = atmosphere(scene, new Texture(), name, locations[name])
  const tick = (t, quiet = false, at = point(481, 389)) => update(t, at, { illuminate() {} }, 1, quiet)
  const shader = { uniforms: {}, fragmentShader: 'void main() {', vertexShader: '' }
  material.onBeforeCompile(shader)
  return { tick, shader, scene }
}
test('The five reflectors share one layer behind the porter and stay over their own shafts', () => {
  const { scene, shader } = gallery()
  const lights = scene.getObjectsByProperty('name', 'Atmosphere • orchardBulbs')
  assert.equal(lights.length, 1)
  const [{ geometry, material }] = lights
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  assert.equal(material.uniforms.time, shader.uniforms.orchardTime)
  const positions = geometry.attributes.position
  const shafts = [[255, 73], [349, 112], [442, 153], [538, 193], [639, 238]]
  assert.equal(positions.count, shafts.length * 4)
  assert.equal(geometry.index.count, shafts.length * 6)
  shafts.forEach(([x, y], i) => {
    const centre = new Vector3()
    for (let j = 0; j < 4; j++) centre.add(new Vector3().fromBufferAttribute(positions, 4 * i + j))
    const aim = ground(centre.multiplyScalar(0.25))
    assert.ok(Math.hypot(aim.x - x, aim.y - y) < 7)
  })
  assert.equal(gallery('cider').scene.getObjectByName(lights[0].name), undefined)
})

test('All five pools use the tile stencil and the same clock as the porter, including reduced motion', () => {
  const { scene, shader, tick } = gallery()
  const pools = scene.getObjectsByProperty('name', 'Atmosphere • orchardPool')
  const fruit = scene.getObjectByName('Atmosphere • windfall')
  const uniforms = fruit.material.uniforms
  assert.equal(pools.length, 5)
  assert.equal(fruit.material.stencilFuncMask, 1)
  assert.match(shader.fragmentShader, /#define ORCHARD_LIGHTS/)
  assert.equal(shader.uniforms.orchardTime, uniforms.time)
  for (const pool of pools) {
    assert.equal(pool.material.stencilRef, 4)
    assert.equal(pool.material.stencilFuncMask, 5)
    assert.equal(pool.material.uniforms.time, uniforms.time)
  }
  tick(impact + 0.18)
  const frame = () => [
    ...fruit.position.toArray(),
    ...uniforms.pear.value.toArray(),
    ...uniforms.landing.value.toArray(),
    fruit.visible,
    shader.uniforms.orchardTime.value,
  ]
  const held = frame()
  for (const t of [9, 11, 30, 41]) {
    tick(t, true)
    assert.deepEqual(frame(), held)
  }
  tick(2 * period)
  assert.equal(fruit.visible, false)
  const next = gallery('cider').shader
  assert.doesNotMatch(next.fragmentShader, /#define ORCHARD_LIGHTS/)
  assert.equal(next.uniforms.orchardTime, undefined)
})

test('The Pear Gallery west doors cast matching bars on the tiles and the passing coat', () => {
  const { scene, shader, tick } = gallery()
  const west = scene.getObjectByName('Atmosphere • orchardDoor')
  const east = scene.getObjectByName('Atmosphere • hiveTiles')
  const { time, contactPoint } = west.material.uniforms
  assert.equal(contactPoint, east.material.uniforms.contactPoint)
  assert.equal(time, shader.uniforms.orchardTime)
  assert.equal(west.material.stencilFuncMask, 1)
  assert.equal(west.material.stencilRef, 0)
  assert.equal(west.material.stencilWriteMask, 0)
  assert.ok(west.material.fragmentShader.includes(hiveWindow))
  assert.ok(shader.fragmentShader.includes(hiveWindow))
  tick(2, false, point(116, 251))
  assert.deepEqual(contactPoint.value.toArray(), [116, 251])
  tick(5, true, point(85, 243))
  assert.deepEqual(contactPoint.value.toArray(), [85, 243])
  assert.equal(time.value, 2)
  assert.equal(gallery('cider').scene.getObjectByName('Atmosphere • orchardDoor'), undefined)
})

test('The four panes light the path above the orchard pools and follow the coat across the beam', () => {
  const { scene, shader, tick } = gallery()
  const glass = scene.getObjectByName('Atmosphere • hiveGlass')
  const tiles = scene.getObjectByName('Atmosphere • hiveTiles')
  const pools = scene.getObjectsByProperty('name', 'Atmosphere • orchardPool')
  assert.ok(pools.every((pool) => pool.renderOrder < tiles.renderOrder))
  assert.equal(glass.material.stencilFuncMask, 1)
  assert.equal(tiles.material.stencilFuncMask, 5)
  assert.equal(tiles.material.stencilRef, 4)
  for (const light of [glass, tiles]) {
    assert.equal(light.material.uniforms.time, shader.uniforms.orchardTime)
    assert.ok(light.material.fragmentShader.includes(hiveWindow))
  }
  assert.ok(shader.fragmentShader.includes(hiveWindow))
  const foot = tiles.material.uniforms.contactPoint.value
  tick(1, false, point(237, 273))
  assert.deepEqual(foot.toArray(), [237, 273])
  tick(2, false, point(259, 286))
  assert.deepEqual(foot.toArray(), [259, 286])
  const held = shader.uniforms.orchardTime.value
  tick(7, true, point(276, 296))
  assert.deepEqual(foot.toArray(), [276, 296])
  assert.equal(glass.material.uniforms.time.value, held)
  assert.equal(gallery('cider').scene.getObjectByName('Atmosphere • hiveTiles'), undefined)
})

test('Only the blossom end sheds petals and the original footstep still rustles them', () => {
  const hits = []
  const field = floorDrafts('pears', locations.pears, (v) => hits.push(v))
  const petals = field.debris.filter((d) => d.blossom)
  assert.ok(petals.length > 0 && petals.length < field.debris.length)
  for (const d of field.debris) assert.equal(d.blossom, d.x < 400)
  for (let i = 0; i < 120; i++) field.advance(1 / 60, point(289 + i * 0.89, 309 + i * 0.375))
  assert.ok(hits.length > 0 && hits.every(Boolean))
  assert.ok(petals.every((d) => field.allowed(d.x, d.z)))
})

test('Airborne petals share the existing particle draw and hold the wake as the gallery pauses', () => {
  const { scene, tick } = gallery()
  const clouds = scene.children.filter((m) => m.isPoints)
  assert.equal(clouds.length, 1)
  const [{ geometry, material }] = clouds
  const { position, motion, tint } = geometry.attributes
  const banks = new Map()
  for (let i = 0; i < position.count; i++) {
    if (position.getZ(i) !== 4) continue
    const y = position.getY(i)
    banks.set(y, (banks.get(y) ?? 0) + 1)
    assert.equal(motion.getY(i), 186)
    assert.equal(tint.getZ(i) > 0.75, y < 300)
  }
  assert.deepEqual([...banks.values()], [13, 13, 13, 4, 4])
  const { time, eddies } = material.uniforms
  const sample = () => [time.value, ...eddies.value.flatMap((v) => v.toArray())]
  tick(1, false, point(212, 285))
  tick(1.1, false, point(226, 291))
  assert.ok(eddies.value[0].z > 0)
  const moving = sample()
  tick(2, true, point(257, 303))
  assert.deepEqual(sample(), moving)
  tick(2.1)
  assert.notDeepEqual(sample(), moving)
})

test('Each airborne blossom casts one shadow in the same batch and the neighbouring rooms keep their own motes', () => {
  for (const room of ['pears', 'harvest', 'beekeeper']) {
    const { scene } = gallery(room)
    const clouds = scene.children.filter((o) => o.name === 'Atmosphere • suspended particles')
    assert.equal(clouds.length, 1)
    const [{ geometry, material }] = clouds
    const { position, motion } = geometry.attributes
    const pair = (i) => [
      position.getX(i), position.getY(i),
      motion.getX(i), motion.getY(i), motion.getZ(i), motion.getW(i),
    ]
    const shadows = [], petals = []
    for (let i = 0; i < position.count; i++) {
      if (position.getZ(i) === 7) shadows.push(pair(i))
      if (position.getZ(i) === 4) petals.push(pair(i))
    }
    assert.equal(shadows.length, room === 'pears' ? 47 : 0)
    assert.deepEqual(shadows, petals)
    assert.equal(material.stencilFuncMask, 1)
    assert.equal(material.stencilRef, 0)
    assert.equal(material.depthWrite, false)
  }
})

test('The moving windfall patch keeps the cast shadow and the glazed tile inside its feather', () => {
  const { scene, tick } = gallery()
  const pear = scene.getObjectByName('Atmosphere • windfall')
  const points = pear.geometry.attributes.position
  for (let i = -19; i <= 90; i++) {
    const t = impact + i / 120
    tick(t)
    const { fruit, landing } = pose(t)
    const corners = Array.from({ length: points.count }, (_, n) =>
      ground(new Vector3().fromBufferAttribute(points, n).add(pear.position)),
    )
    const inside = (x, y) => {
      for (const [axis, value] of [['x', x], ['y', y]]) {
        const coords = corners.map((p) => p[axis])
        const lo = Math.min(...coords), hi = Math.max(...coords)
        const margin = (hi - lo) * 0.06
        assert.ok(value > lo + margin && value < hi - margin)
      }
    }
    inside(fruit.x, fruit.y - 6)
    const h = landing.y
    if (h < 46) {
      inside(fruit.x - 3.6 - 0.31 * h - 12, landing.x + 1.34 + 0.12 * h + 6)
      if (h < 24) inside(fruit.x, landing.x + 3.8 + 0.68 * h + 6)
    }
  }
})
