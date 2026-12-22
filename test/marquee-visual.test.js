import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Mesh, Group, Texture, ShaderLib } from 'three'
import { locations } from '../src/locations.js'
import { point } from '../src/navigation.js'
import { atmosphere } from '../src/atmosphere.js'
import { rose, starter } from '../src/marquee.js'

const stairs = point(185.5, 298.5, 43.5)
const entrance = point(558, 286, 87)
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.00001, a + ' and ' + b)

function passage() {
  const scene = new Scene()
  const root = new Group()
  const mesh = new Mesh()
  mesh.material.userData.actorFinish = 'porter'
  root.add(mesh)
  scene.add(root)
  const draw = atmosphere(scene, new Texture(), 'neon', locations.neon)
  const shader = { ...ShaderLib.standard, uniforms: {} }
  mesh.material.onBeforeCompile(shader)
  const { sourceCount, sources } = shader.uniforms
  const object = (k) => scene.getObjectByName('Atmosphere • ' + k)
  const uniforms = (k) => object(k).material.uniforms
  const frame = (t, p, reduced = false) => draw(t, p, { illuminate() {} }, 1.45, reduced)
  function red(x, y) {
    const data = sources.value
    for (let i = 0; i < sourceCount.value * 12; i += 12) {
      if (data[i] === x && data[i + 1] === y) return data[i + 4]
    }
  }
  return { frame, red, object, uniforms }
}

test('Each stair edge lies inside the lit flight and the coat sees the tube pulse', () => {
  const { object, frame, uniforms, red } = passage()
  const corners = object('pinkSteps').geometry.attributes.position
  for (let i = 0; i < 4; i++) {
    const x = corners.getX(i) + 512,
      y = corners.getZ(i) * 0.425 + 700
    const run = y - 0.515 * x,
      span = x - (92 + 0.557 * (300 - run))
    assert.ok(Math.min(Math.abs(run - 300), Math.abs(run - 107)) < 0.001)
    assert.ok(Math.min(Math.abs(span - 64), Math.abs(span)) < 0.001)
  }
  for (const t of [0, 0.4, 1.7, 3.81, 11.14]) {
    frame(t, stairs)
    near(uniforms('roseTube').amount.value / 1.14, rose(t))
    near(uniforms('pinkSteps').amount.value / 0.97, rose(t))
    near(red(146, 200) / 0.32, rose(t))
    assert.equal(red(605, 246), undefined)
  }
})

test('The two chilled panes and the return on the carpet dim together', () => {
  const { frame, uniforms } = passage()
  assert.ok(starter(4) < 0.7 && starter(2) > 0.8)
  for (const time of [1, 3.8, 4, 4.15, 6]) {
    frame(time, point(345, 230, 87))
    near(uniforms('cabinet').amount.value, starter(time))
    near(uniforms('coupe').amount.value, 0.88 * starter(time))
  }
})

test('The crossing intercepts the door light on the coat and clears the room each cycle', () => {
  const { frame, uniforms, red, object } = passage()
  frame(0, entrance)
  const warm = red(605, 246)
  assert.ok(warm > 0)
  frame(2.28, entrance)
  const across = red(605, 246)
  assert.ok(across < warm * 0.33)
  const path = uniforms('aisleShadow').crossing.value
  near(path.x, 610)
  assert.ok(object('aisleShadow').visible)
  frame(8, entrance)
  assert.ok(!object('aisleShadow').visible)
  assert.ok(red(605, 246) > across * 2)
  frame(19.28, entrance)
  near(path.x, 610)
})

test('Reduced motion clears the passing shadow and holds the lights while contact still tracks the feet', () => {
  const { frame, uniforms, object } = passage()
  frame(2.27, entrance)
  assert.ok(object('aisleShadow').visible)
  const sample = () =>
    ['roseTube', 'pinkSteps', 'cabinet', 'coupe', 'bulbs', 'posterWax'].map((k) => {
      const u = uniforms(k)
      return [u.time.value, u.amount.value]
    })
  const current = sample()
  frame(9, entrance, true)
  assert.ok(!object('aisleShadow').visible)
  frame(17, stairs, true)
  assert.deepEqual(sample(), current)
  assert.deepEqual(uniforms('pinkSteps').mark.value.toArray(), [stairs.x, stairs.y])
})
