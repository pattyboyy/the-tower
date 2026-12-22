import assert from 'node:assert/strict'
import test from 'node:test'
import { Scene, Texture, Vector4, Mesh, BoxGeometry, MeshBasicMaterial } from 'three'
import { score } from '../src/cues.js'
import { point } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import { pearPose } from '../src/pear-gallery.js'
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
  const tick = (t, quiet = false) => update(t, point(481, 389), { illuminate() {} }, 1, quiet)
  const shader = { uniforms: {}, fragmentShader: 'void main() {', vertexShader: '' }
  material.onBeforeCompile(shader)
  return { tick, shader, scene }
}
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
