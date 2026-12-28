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

test('The loose page curls twice in a draft and the rail follows the cabinet and stair lights', () => {
  const { frame, uniforms, object } = passage()
  const page = object('clubSheet')
  const rail = uniforms('clubRail')
  const corner = point(368, 241, 87)
  for (const mesh of [page, object('clubRail')]) {
    assert.equal(mesh.material.stencilFuncMask, 1)
    assert.equal(mesh.material.stencilRef, 0)
    assert.equal(mesh.material.uniforms.cool, uniforms('cabinet').amount)
  }
  assert.equal(rail.rose, uniforms('pinkSteps').amount)
  frame(1, corner)
  assert.ok(!page.visible)
  frame(3.84, corner)
  const lift = uniforms('clubSheet').lift
  assert.ok(page.visible && lift.value > 0.99)
  assert.deepEqual(rail.mark.value.toArray(), [368, 241])
  const cool = rail.cool.value
  frame(4.63, entrance, true)
  assert.ok(!page.visible && lift.value === 0)
  near(rail.cool.value, cool)
  frame(4.63, entrance)
  assert.ok(page.visible && lift.value > 0.3 && lift.value < 0.5)
  frame(5.8, entrance)
  assert.ok(!page.visible)
})

test('The cabinet and all three drinks fit inside their painted light patches', () => {
  const { object, uniforms } = passage()
  function covered(kind, x, y) {
    const mesh = object(kind)
    const p = mesh.geometry.attributes.position
    const topLeft = p.getX(0) + 512
    const u = (x - topLeft) / (p.getX(1) + 512 - topLeft)
    const top = 700 + 0.425 * (p.getZ(0) + u * (p.getZ(1) - p.getZ(0)))
    const v = (y - top) / (0.425 * (p.getZ(2) - p.getZ(1)))
    assert.ok(Math.min(u, 1 - u, v, 1 - v) >= 0.12, [kind, x, y, u, v].join(' '))
    assert.equal(mesh.material.stencilFuncMask, 1)
    assert.equal(mesh.material.stencilRef, 0)
  }
  for (const [x, y] of [[306, 99.7], [324, 132], [333, 158], [350, 150]]) covered('cabinet', x, y)
  const drinks = uniforms('coupe').drinks.value
  assert.equal(drinks.length, 3)
  const feet = [[321.6, 182.1], [352.8, 196.6], [365.4, 185.7]]
  for (const [i, { x, y, z, w }] of drinks.entries()) {
    assert.ok(Math.hypot(x - feet[i][0], y + z - feet[i][1]) < 0.2)
    assert.ok(i === 2 ? w < 2.2 : w > 4)
    covered('coupe', x - w, y - w / 2)
    covered('coupe', x + w, y + z)
  }
})

test('The figure crosses the metal panel and clears it at the far end of the landing', () => {
  const { frame, uniforms } = passage()
  const panel = uniforms('cabinet')
  const visitor = panel.visitor.value
  frame(2, point(286, 219, 87))
  assert.ok(visitor.x < 333)
  frame(2, point(332, 236, 87))
  assert.ok(visitor.x > 333 && visitor.x < 351)
  near(visitor.y, 1)
  frame(4, point(429, 277, 87), true)
  assert.ok(visitor.x > 351 && visitor.y < 0.1)
  near(panel.amount.value, starter(2))
  assert.deepEqual(uniforms('coupe').mark.value.toArray(), [429, 277])
  frame(4, point(630, 341, 87))
  near(visitor.y, 0)
})

test('The three poster panes share one reflection in the sloping cinema wall', () => {
  const { object, frame, uniforms } = passage()
  const glass = object('posterGlass')
  assert.equal(glass.geometry.index.count, 18)
  assert.equal(glass.material.stencilFuncMask, 1)
  assert.equal(glass.material.stencilRef, 0)
  const image = uniforms('posterGlass').imageFoot.value
  for (const p of [point(623, 322, 87), point(651, 318, 87), point(701, 341, 87)]) {
    frame(1.4, p)
    const midX = (p.x + image.x) / 2
    near((p.y + image.y) / 2, 294 + .503 * (midX - 675))
    assert.ok(image.x > p.x && image.y < p.y && image.z > .5)
    const fixed = image.clone()
    frame(9, p, true)
    assert.ok(image.equals(fixed))
  }
  frame(12, stairs)
  near(image.z, 0)
})

test('The three hood lights and their reflections follow the pitch of the painted stairs', () => {
  const { frame, object, uniforms } = passage()
  const hood = object('stepLamp')
  const { mounts } = uniforms('pinkSteps')
  assert.equal(mounts, hood.material.uniforms.mounts)
  assert.equal(hood.material.stencilFuncMask, 1)
  assert.equal(hood.material.stencilRef, 0)
  const { x, y, z, w } = mounts.value
  for (const i of [-1, 0, 1]) {
    const left = x + i * z
    const run = y + i * w - 0.515 * left + 13.7
    assert.ok(run > 107 && run < 300)
    assert.ok(Math.abs(left - (92 + 0.557 * (300 - run))) < 0.25)
  }
  frame(2.6, stairs)
  const power = uniforms('stepLamp').amount.value
  frame(7, entrance, true)
  assert.equal(uniforms('stepLamp').amount.value, power)
  assert.deepEqual(uniforms('pinkSteps').mark.value.toArray(), [entrance.x, entrance.y])
})

test('The Jazz Bar panes hold both reflections but still shade the approaching porter in reduced motion', () => {
  const { frame, uniforms, object } = passage()
  const glass = uniforms('clubGlass')
  assert.equal(object('clubGlass').material.stencilRef, 0)
  assert.equal(object('clubGlass').material.stencilFuncMask, 1)
  assert.equal(glass.mark, uniforms('pinkSteps').mark)
  assert.equal(glass.rose, uniforms('pinkSteps').amount)
  assert.equal(glass.cool, uniforms('cabinet').amount)
  frame(4, entrance)
  frame(7, point(245, 204, 87), true)
  near(glass.time.value, 4)
  near(glass.rose.value, 0.97 * rose(4))
  near(glass.cool.value, starter(4))
  assert.deepEqual(glass.mark.value.toArray(), [245, 204])
  frame(8, entrance)
  near(glass.time.value, 8)
  near(glass.cool.value, starter(8))
})
