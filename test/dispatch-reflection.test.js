import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Scene } from 'three'
import { locations } from '../src/locations.js'
import { floorReflections } from '../src/reflections.js'
import { point, world } from '../src/navigation.js'

function dispatch() {
  const scene = new Scene()
  let renders = 0
  const draw = floorReflections({
    getClearAlpha: () => 1,
    setClearAlpha() {},
    setRenderTarget() {},
    render() { renders++ },
  })(scene, locations.dispatch, 'dispatch')
  const mirror = scene.getObjectByName('Porter reflection')
  return { draw, mirror, count: () => renders }
}

test('Dispatch tiles reflect through the cable gap and stop at the grating and posts', () => {
  const { mirror } = dispatch()
  const ray = new Raycaster()
  ray.ray.direction.set(0, -1, 0)
  const reflects = (x, y) => {
    ray.ray.origin.set(...world(point(x, y)))
    ray.ray.origin.y = 10
    return ray.intersectObject(mirror).length > 0
  }
  for (const [x, y] of [[251, 353], [310, 399], [519, 480], [526, 485], [574, 448], [652, 416]])
    assert.ok(reflects(x, y), 'tile at ' + [x, y])
  for (const [x, y] of [[106, 314], [280, 389], [391, 431], [478, 442], [496, 470], [504.5, 479], [526, 482.3], [603, 459]])
    assert.ok(!reflects(x, y), 'dry at ' + [x, y])
})

test('Dispatch skips the mirror on the long grille and resumes on the first wet step', () => {
  const { mirror, draw, count } = dispatch()
  draw(point(378, 432), 1, false)
  assert.equal(mirror.visible, false)
  assert.equal(count(), 0)
  draw(point(510, 463), 2, false)
  assert.equal(mirror.visible, true)
  draw(point(518, 461), 3, true)
  assert.equal(count(), 2)
  assert.equal(mirror.material.uniforms.time.value, 2)
  assert.deepEqual(mirror.material.uniforms.feet.value.toArray(), [518, 461])
  draw(point(378, 432), 4, true)
  assert.equal(count(), 2)
  assert.equal(mirror.visible, false)
})
