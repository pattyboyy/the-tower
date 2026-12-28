import { floorReflections } from '../src/reflections.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Scene, Vector2, Vector3, Color } from 'three'
import { cos, sin, ground, world } from '../src/navigation.js'
import { timeClockGlass, poolLiftGlass, landingGlass, basinGlass, basinPlane, galleryGlass, ballroomGlass, mirrorPlane, radioGlass, shavingGlass, shavingPlane, suiteGlass, suitePlane } from '../src/side-gallery.js'
import { shadowPass } from '../src/receivers.js'
import { locations } from '../src/locations.js'

function fixture() {
  const scene = new Scene()
  scene.background = new Color(0x141617)
  const calls = []
  const output = { alpha: 0.67, target: null }
  const renderer = {
    getRenderTarget: () => output.target,
    setRenderTarget: (target) => {
      output.target = target
    },
    getClearAlpha: () => output.alpha,
    setClearAlpha: (a) => {
      output.alpha = a
    },
    render: (s, camera) => {
      camera.updateMatrixWorld()
      calls.push({ camera, target: output.target })
    },
  }
  return { scene, calls, output, renderer }
}
test('The eighth floor mirrors one landing at a time, with the coat aligned to each sloping sill', () => {
  const { scene, renderer, output, calls } = fixture()
  const update = landingGlass(scene, renderer, null)
  const previous = (output.target = {})
  for (const [name, x, y, cx, cy] of [['East', 660, 383, 686, 300], ['West', 148, 350, 114, 263]]) {
    const surface = scene.getObjectByName(name + ' lift brass')
    update({ x: 396, y: 375, h: 0 }, 1)
    assert.equal(surface.visible, false)
    assert.equal(calls.length, 0)
    update({ x, y, h: 0 }, 2)
    assert.equal(calls.length, 1)
    const { camera, target } = calls.pop()
    assert.equal(camera.layers.mask, 2)
    assert.equal(surface.material.stencilFuncMask, 1)
    assert.equal(output.target, previous)
    assert.equal(output.alpha, 0.67)
    const sole = surface.material.uniforms.sole.value
    assert.ok(Math.abs(sole.x - cx) < 32)
    assert.ok(name === 'East' ? sole.x > x : sole.x < x)
    for (const height of [0, 47, 104]) {
      const joint = new Vector3(...world({ x, y, h: 0 }))
      joint.y += height
      const clip = joint.project(camera)
      assert.ok(Math.abs(cx - 35 * clip.x - sole.x) < 1e-6)
      assert.ok(Math.abs(cy - 96 * clip.y - (sole.y - cos * height)) < 1e-6)
    }
    let releases = 0
    target.addEventListener('dispose', () => releases++)
    surface.material.dispose()
    assert.equal(releases, 1)
  }
})

test('The brushed doors reuse a resting pose and respond to the lifted hand on the next frame', () => {
  const { scene, renderer, calls } = fixture()
  const hand = new Group()
  hand.name = 'Hand'
  scene.add(hand)
  const update = landingGlass(scene, renderer, null)
  const point = { x: 658, y: 373, h: 0 }
  update(point, 3)
  update(point, 3.04)
  assert.equal(calls.length, 1)
  hand.position.y += 2
  update(point, 3.05)
  assert.equal(calls.length, 2)
  update(point, 3.3)
  assert.equal(calls.length, 3)
  assert.equal(calls[0].target, calls[2].target)
})

test('Gilt mirror projects head and heels at the wall angle, reversing the horizontal camera axis', () => {
  const { scene, renderer, calls } = fixture()
  const paint = galleryGlass(scene, renderer, null)
  const wall = mirrorPlane()
  const mark = { x: 211, y: 215, h: 0 }
  paint(mark)
  assert.equal(calls.length, 1)
  const { camera } = calls[0]
  assert.equal(camera.layers.mask, 2)
  for (const h of [0, 32, 64]) {
    const actor = new Vector3(...world({ ...mark, h }))
    const clip = actor.clone().project(camera)
    const reflected = actor.clone().addScaledVector(wall.normal, -2 * wall.distanceToPoint(actor))
    const image = ground(reflected)
    assert.ok(Math.abs(321 - 25 * clip.x - image.x) < 1e-6)
    assert.ok(Math.abs(128 - 63 * clip.y - image.y) < 1e-6)
    assert.ok(Math.abs(wall.distanceToPoint(actor) + wall.distanceToPoint(reflected)) < 1e-6)
  }
})
test('The gallery skips a hidden mirror and restores the renderer even on interruption', () => {
  const { scene, renderer, calls, output } = fixture()
  const bg = scene.background
  const update = galleryGlass(scene, renderer, null)
  const pane = scene.getObjectByName('The gilt mirror')
  update({ x: 470, y: 295, h: 0 })
  assert.equal(pane.visible, false)
  assert.equal(calls.length, 0)
  const near = { x: 215, y: 217, h: 0 }
  const previous = (output.target = {})
  update(near)
  assert.ok(pane.visible)
  assert.equal(calls.length, 1)
  let released = false
  calls[0].target.addEventListener('dispose', () => {
    released = true
  })
  renderer.render = () => {
    throw new Error('interrupted')
  }
  assert.throws(() => update(near), /interrupted/)
  assert.equal(scene.background, bg)
  assert.equal(output.target, previous)
  assert.equal(output.alpha, 0.67)
  pane.material.dispose()
  assert.ok(released)
})
test('The shadow follows the sunny strip and reverts to room lighting off the runner', () => {
  const { scene, renderer } = fixture()
  const cast = shadowPass(renderer)(scene, locations.gallery, 'gallery')
  const uniforms = scene.getObjectByName('Light-space shadow').material.uniforms
  const key = { direction: new Vector2(-0.1, 0.5), density: 0.27 }
  cast({ x: 470, y: 295, h: 0 }, key)
  assert.ok(Math.abs(uniforms.strength.value - 0.75) < 1e-6)
  cast({ x: 211, y: 215, h: 0 }, key)
  assert.equal(uniforms.strength.value, 0.27)
  assert.deepEqual(key.direction, new Vector2(-0.1, 0.5))
})

test('All four basin mirrors share a reflected camera aligned to the tilted wall', () => {
  const { scene, renderer, calls } = fixture()
  const update = basinGlass(scene, renderer, null)
  const wall = basinPlane()
  const near = { x: 507, y: 254, h: 0 }
  update(near)
  assert.equal(calls.length, 1)
  const { camera, target } = calls[0]
  assert.equal(camera.layers.mask, 2)
  assert.equal(target.width, 372)
  assert.equal(target.height, 204)
  for (const mark of [near, { x: 555, y: 274, h: 0 }]) {
    for (const height of [0, 31, 62]) {
      const actor = new Vector3(...world(mark))
      actor.y += height
      const clip = actor.clone().project(camera)
      const image = ground(actor.clone().addScaledVector(wall.normal, -2 * wall.distanceToPoint(actor)))
      assert.ok(Math.abs(571 - 62 * clip.x - image.x) < 1e-6)
      assert.ok(Math.abs(220 - 34 * clip.y - 8.2 - image.y) < 1e-6)
    }
  }
})

test('The changing room glass tracks the approach and releases its target on disposal', () => {
  const { scene, renderer, calls, output } = fixture()
  const update = basinGlass(scene, renderer, null)
  const pane = scene.getObjectByName('Mirrors above the basins')
  const previous = (output.target = {})
  for (const door of locations.bathhouse.doors.filter((door) => !door.link)) {
    update(door.arrival)
    assert.equal(pane.visible, false)
  }
  assert.equal(calls.length, 0)
  for (const x of [381, 385, 389, 410, 440, 485, 520, 555]) {
    update({ x, y: 260, h: 0 })
    assert.ok(pane.visible)
    assert.equal(output.target, previous)
    assert.equal(output.alpha, 0.67)
  }
  assert.equal(calls.length, 8)
  assert.ok(calls.every(({ target }) => target === calls[0].target))
  let released = 0
  calls[0].target.addEventListener('dispose', () => released++)
  pane.material.dispose()
  assert.equal(released, 1)
})

test('The ballroom mirror catches the service aisle and leaves the waltz outside its frame', () => {
  const { scene, renderer, calls, output } = fixture()
  const previous = (output.target = {})
  const update = ballroomGlass(scene, renderer, null)
  const pane = scene.getObjectByName('The moth mirror')
  assert.equal(pane.material.stencilFuncMask, 1)
  assert.equal(pane.material.stencilRef, 0)
  for (const [x, y] of [[119, 372], [421, 360], [365, 233]]) {
    update({ x, y, h: 0 })
    assert.equal(pane.visible, false)
  }
  assert.equal(calls.length, 0)
  for (const [x, y] of [[210, 297], [249, 276], [265, 270], [451, 291]]) {
    const mark = { x, y, h: 0 }
    update(mark)
    assert.ok(pane.visible)
    const { camera, target } = calls.at(-1)
    assert.equal(camera.layers.mask, 2)
    assert.equal(target, calls[0].target)
    assert.equal(output.target, previous)
    assert.equal(output.alpha, 0.67)
    for (const height of [0, 47, 85]) {
      const joint = new Vector3(...world(mark))
      joint.y += height
      const clip = joint.project(camera)
      // The perpendicular to this wall exchanges the two ground axes.
      assert.ok(Math.abs(222 - 50 * clip.x - (369.7 - y) / sin) < 1e-6)
      assert.ok(Math.abs(187 - 83 * clip.y - (369.7 - sin * x - cos * height)) < 1e-6)
    }
  }
  let released = 0
  calls[0].target.addEventListener('dispose', () => released++)
  pane.material.dispose()
  assert.equal(released, 1)
})

test('The moth mirror holds a quiet pose but follows a turn and a raised hand immediately', () => {
  const { scene, renderer, calls } = fixture()
  const head = new Group(), hand = new Group()
  head.name = 'Elias'
  hand.name = 'Hand'
  scene.add(head, hand)
  const update = ballroomGlass(scene, renderer, null)
  const p = { x: 256, y: 276, h: 0 }
  update(p, 1)
  update(p, 1.02)
  assert.equal(calls.length, 1)
  head.rotation.y += 0.17
  update(p, 1.04)
  hand.position.y += 2
  update(p, 1.06)
  assert.equal(calls.length, 3)
  update(p, 1.15)
  assert.equal(calls.length, 4)
})

test('The worn suite mirror tracks the approach, the turn and the step away from the desk', () => {
  const { scene, renderer, calls, output } = fixture()
  assert.equal(floorReflections(renderer)(scene, locations.suite, 'suite'), undefined)
  const update = suiteGlass(scene, renderer, null)
  const wall = suitePlane()
  const pane = scene.getObjectByName('The tall mirror')
  const previous = (output.target = {})
  update({ x: 149, y: 380, h: 0 })
  assert.equal(pane.visible, false)
  assert.equal(calls.length, 0)
  for (const mark of [
    { x: 630, y: 400, h: 0 },
    { x: 645, y: 395, h: 0 },
    { x: 639, y: 389, h: 0 },
  ]) {
    update(mark)
    assert.ok(pane.visible)
    const { camera, target } = calls.at(-1)
    assert.equal(target.width, 110)
    assert.equal(target.height, 224)
    assert.equal(camera.layers.mask, 2)
    assert.equal(output.target, previous)
    assert.equal(output.alpha, 0.67)
    for (const height of [75, 95, 117]) {
      const actor = new Vector3(...world(mark))
      actor.y += height
      const clip = actor.clone().project(camera)
      const image = ground(actor.clone().addScaledVector(wall.normal, -2 * wall.distanceToPoint(actor)))
      assert.ok(Math.abs(725 - 23 * clip.x - image.x) < 1e-6)
      assert.ok(Math.abs(278 - 47 * clip.y - 18.7 - image.y) < 1e-6)
      if (mark.x === 645 && height === 117) {
        assert.ok(Math.abs(clip.x) < 0.62)
        assert.ok(Math.abs(clip.y) < 0.64)
      }
    }
  }
  update({ x: 390, y: 267, h: 0 })
  assert.equal(pane.visible, false)
  assert.equal(calls.length, 3)
  let released = 0
  calls[0].target.addEventListener('dispose', () => released++)
  pane.material.dispose()
  assert.equal(released, 1)
})

test('Radio Hall uses one reflection for both panes and skips the far ends of the corridor', () => {
  const { scene, renderer, calls, output } = fixture()
  const update = radioGlass(scene, renderer, null)
  const pane = scene.getObjectByName('Radio Hall booth glass')
  assert.equal(pane.material.stencilFuncMask, 1)
  assert.equal(pane.material.stencilRef, 0)
  const previous = (output.target = {})
  update({ x: 138, y: 185, h: 0 })
  assert.equal(pane.visible, false)
  assert.equal(calls.length, 0)
  // The painted wall is fixed in projection. A point on it must not
  // drift as the porter crosses the gap or reverses direction.
  for (const x of [332, 375, 396, 375, 332]) {
    update({ x, y: 229 + (x - 332) * 0.312, h: 0 })
    assert.ok(pane.visible)
    const { camera, target } = calls.at(-1)
    assert.equal(camera.layers.mask, 2)
    assert.equal(target, calls[0].target)
    assert.equal(output.target, previous)
    for (const u of [345, 385, 418, 449]) {
      const point = new Vector3(...world({ x: u, y: 213 + (u - 330) * 0.312, h: 0 }))
      point.y = 75
      const clip = point.clone().project(camera)
      assert.ok(Math.abs(clip.x) < 1 && Math.abs(clip.y) < 1)
      assert.ok(Math.abs(392 - 63 * clip.x - u) < 1e-6)
      assert.ok(Math.abs(161.5 - 41 * clip.y - ground(point).y) < 1e-6)
    }
  }
  update({ x: 660, y: 326, h: 0 })
  assert.equal(pane.visible, false)
  assert.equal(calls.length, 5)
  pane.material.dispose()
})

test('The radio panes soften across the aisle and reuse a held pose until the porter turns', () => {
  const { scene, renderer, calls } = fixture()
  const head = new Group()
  head.name = 'Elias'
  scene.add(head)
  const update = radioGlass(scene, renderer, null)
  const glass = scene.getObjectByName('Radio Hall booth glass')
  const { exposure } = glass.material.uniforms
  const stand = depth => {
    // Keep the reflected boot on the same part of the window as the
    // distance to the wall changes.
    const x = 370 - 2 * 0.312 * depth / (sin * sin + 0.312 ** 2)
    return { x, y: 213 + 0.312 * (x - 330) + depth, h: 0 }
  }
  const near = stand(18)
  update(near, 3)
  assert.equal(exposure.value, 1)
  assert.equal(calls.length, 1)
  update(near, 3.03)
  assert.equal(calls.length, 1)
  head.rotation.y = 0.28
  update(near, 3.05)
  assert.equal(calls.length, 2)
  update(stand(44), 4)
  assert.ok(exposure.value > 0 && exposure.value < 1)
  assert.equal(calls.length, 3)
  update(stand(70), 5)
  assert.equal(exposure.value, 0)
  assert.equal(glass.visible, false)
  assert.equal(calls.length, 3)
  update(near, 1)
  assert.equal(exposure.value, 1)
  assert.equal(calls.length, 4)
  assert.ok(calls.every(({ target }) => target === calls[0].target))
  glass.material.dispose()
})

test('The shaving glass follows the upstairs turn and loses the porter behind the partition', () => {
  const { scene, renderer, calls, output } = fixture()
  const previous = (output.target = {})
  const update = shavingGlass(scene, renderer, null)
  const pane = scene.getObjectByName('The shaving glass')
  const { exposure } = pane.material.uniforms
  assert.equal(pane.material.stencilFuncMask, 1)
  assert.equal(pane.material.stencilRef, 0)
  for (const [x, y, h] of [[449, 781, 0], [577, 373, 0], [506, 359, 276], [662, 398, 276], [575, 422, 276]]) {
    update({ x, y, h })
    assert.equal(pane.visible, false)
  }
  assert.equal(calls.length, 0)
  update({ x: 540, y: 372, h: 276 })
  assert.ok(exposure.value > 0 && exposure.value < 1)
  const wall = shavingPlane()
  const mark = { x: 577, y: 373, h: 276 }
  update(mark)
  assert.equal(exposure.value, 1)
  assert.equal(calls.length, 2)
  const { camera, target } = calls.at(-1)
  assert.equal(target, calls[0].target)
  assert.equal(camera.layers.mask, 2)
  assert.equal(output.target, previous)
  assert.equal(output.alpha, 0.67)
  for (const height of [97, 109, 119]) {
    const head = new Vector3(...world(mark))
    head.y += height
    const clip = head.clone().project(camera)
    const image = ground(head.clone().addScaledVector(wall.normal, -2 * wall.distanceToPoint(head)))
    assert.ok(Math.abs(569 - 20 * clip.x - image.x) < 1e-6)
    assert.ok(Math.abs(234 - 44 * clip.y + 35 - image.y) < 1e-6)
    assert.ok([clip.x, clip.y, clip.z].every((n) => Math.abs(n) < 1))
  }
  let released = 0
  target.addEventListener('dispose', () => released++)
  pane.material.dispose()
  assert.equal(released, 1)
})

test('The shaving glass reuses a quiet pose but responds immediately to a step or a turn', () => {
  const { scene, renderer, calls } = fixture()
  const head = new Scene()
  head.name = 'Elias'
  scene.add(head)
  const update = shavingGlass(scene, renderer, null)
  const mark = { x: 577, y: 373, h: 276 }
  update(mark, 0)
  head.position.y += 0.05
  update(mark, 0.05)
  assert.equal(calls.length, 1)
  head.rotation.y += 0.2
  update(mark, 0.06)
  head.position.x += 1
  update({ ...mark, x: 578 }, 0.07)
  assert.equal(calls.length, 3)
  update(mark, 0.28)
  assert.equal(calls.length, 4)
  scene.getObjectByName('The shaving glass').material.dispose()
})

test('The pool lift reflects the raised landing and ignores the deck and stairs', () => {
  const { scene, renderer, calls, output } = fixture()
  const previous = (output.target = {})
  const hand = new Group()
  hand.name = 'Hand'
  scene.add(hand)
  const update = poolLiftGlass(scene, renderer, null)
  const surface = scene.getObjectByName('Pool lift steel')
  const mark = { x: 722, y: 400, h: 170 }
  for (const h of [0, 84, 169]) {
    update({ ...mark, h }, 0)
    assert.equal(surface.visible, false)
  }
  assert.equal(calls.length, 0)
  update(mark, 1)
  assert.equal(calls.length, 1)
  const { camera, target } = calls[0]
  assert.equal(output.alpha, 0.67)
  assert.equal(output.target, previous)
  assert.equal(camera.layers.mask, 2)
  assert.equal(surface.material.stencilFuncMask, 1)
  const normal = new Vector3(-0.63, 0, sin).normalize()
  const sill = new Vector3(...world({ x: 750, y: 397, h: 170 }))
  for (const height of [0, 52, 85]) {
    const point = new Vector3(...world(mark))
    point.y += height
    const clip = point.clone().project(camera)
    const reflected = ground(point.clone().sub(sill).reflect(normal).add(sill))
    assert.ok(Math.abs(clip.z) < 1)
    assert.ok(Math.abs(772 - 26 * clip.x - reflected.x) < 1e-6)
    assert.ok(Math.abs(344 - 72 * clip.y - reflected.y) < 1e-6)
  }
  update(mark, 1.05)
  assert.equal(calls.length, 1)
  hand.position.y += 1
  update(mark, 1.07)
  assert.equal(calls.length, 2)
  assert.equal(calls.at(-1).target, target)
  const crown = new Vector3(...world({ x: 753, y: 412, h: 170 }))
  crown.y += 85
  assert.ok(crown.project(camera).toArray().every((n) => Math.abs(n) < 1))
  let released = false
  target.addEventListener('dispose', () => { released = true })
  surface.material.dispose()
  assert.ok(released)
})

test('The Clocking-in Hall steel follows the sloping sill and loses the porter across the corridor', () => {
  const { scene, renderer, calls, output } = fixture()
  const previous = (output.target = {})
  const hand = new Group()
  hand.name = 'Hand'
  scene.add(hand)
  const update = timeClockGlass(scene, renderer, null)
  const surface = scene.getObjectByName('Time clock lift steel')
  const mark = { x: 93, y: 336, h: 0 }
  for (const p of [{ ...mark, h: 10 }, { ...mark, y: 306 }, { ...mark, x: 300 }]) {
    update(p, 0)
    assert.equal(surface.visible, false)
  }
  assert.equal(calls.length, 0)
  update(mark, 1)
  assert.equal(calls.length, 1)
  assert.equal(surface.material.uniforms.exposure.value, 1)
  const { camera, target } = calls[0]
  assert.equal(output.alpha, 0.67)
  assert.equal(output.target, previous)
  assert.equal(camera.layers.mask, 2)
  assert.equal(surface.material.stencilFuncMask, 1)
  const normal = new Vector3(0.32, 0, sin).normalize()
  const sill = new Vector3(...world({ x: 53, y: 335, h: 0 }))
  for (const height of [0, 52, 85]) {
    const point = new Vector3(...world(mark))
    point.y += height
    const clip = point.clone().project(camera)
    const reflected = ground(point.clone().sub(sill).reflect(normal).add(sill))
    assert.ok(clip.toArray().every((v) => Math.abs(v) < 1))
    assert.ok(Math.abs(80 - 32 * clip.x - reflected.x) < 1e-6)
    assert.ok(Math.abs(280 - 60 * clip.y - reflected.y) < 1e-6)
  }
  update(mark, 1.05)
  assert.equal(calls.length, 1)
  hand.position.y += 1
  update(mark, 1.07)
  assert.equal(calls.length, 2)
  update({ ...mark, x: 176 }, 1.4)
  const fade = surface.material.uniforms.exposure.value
  assert.ok(fade > 0 && fade < 1)
  assert.equal(calls.length, 3)
  assert.equal(calls.at(-1).target, target)
})
