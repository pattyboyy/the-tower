import test from 'node:test'
import assert from 'node:assert/strict'
import { EqualStencilFunc, Mesh, Scene, Texture, Group, Vector3 } from 'three'
import { locations } from '../src/locations.js'
import { atmosphere } from '../src/atmosphere.js'

test('The archive shares the two lamp dips with both figures and holds the light on pause', () => {
  const scene = new Scene()
  const actors = ['porter', 'resident'].map((finish) => {
    const actor = new Mesh()
    actor.material.userData.actorFinish = finish
    scene.add(actor)
    return actor.material
  })
  const tray = new Group()
  tray.name = 'Index tray'
  scene.children[1].add(tray)
  const room = locations.archive
  const draw = atmosphere(scene, new Texture(), 'archive', room)
  const [porter, clerk] = actors.map((material) => {
    const shader = { uniforms: {}, fragmentShader: '', vertexShader: '' }
    material.onBeforeCompile(shader)
    return shader.uniforms
  })
  assert.ok(clerk.archiveLamp)
  assert.equal(porter.archiveLamp, clerk.archiveLamp)
  assert.equal(porter.traySpace, clerk.traySpace)
  assert.ok(scene.children.some((m) => m.material?.uniforms?.amount === clerk.archiveLamp))
  const shades = scene.children.filter((m) => m.name === 'Atmosphere • jadeShade')
  assert.equal(shades.length, 1)
  const { material, geometry } = shades[0]
  assert.equal(geometry.attributes.position.count, 4)
  assert.equal(material.stencilFunc, EqualStencilFunc)
  assert.equal(material.stencilFuncMask, 1)
  assert.equal(material.stencilRef, 0)
  assert.equal(material.stencilWriteMask, 0)
  // The glass and its brass fittings share both dips and the hold with the actors.
  assert.equal(material.uniforms.param, clerk.archiveLamp)
  assert.equal(material.uniforms.amount.value, 1)
  const light = (time, reduced = false) => {
    draw(time, room.doors[0].arrival, { illuminate() {} }, 2, reduced)
    return clerk.archiveLamp.value
  }
  const on = light(1.5)
  assert.ok(on > 0)
  // The soft tray shadow should follow the grasp through a turn, and
  // disappear with the actor when the file is no longer on stage.
  const actor = tray.parent
  actor.rotation.y = 1.1
  tray.position.set(8, 66, 20)
  light(1.6)
  const local = new Vector3(9, 3, 4)
  const sample = tray.localToWorld(local.clone())
  const inverse = clerk.traySpace.value
  assert.ok(sample.clone().applyMatrix4(inverse).distanceTo(local) < 1e-6)
  actor.visible = false
  light(1.7)
  assert.equal(sample.clone().applyMatrix4(inverse).length(), 0)
  actor.visible = true
  for (const offset of [0, 14]) {
    assert.ok(light(offset + 1.96) < 0)
    assert.equal(light(offset + 2.17), on)
    const low = light(offset + 2.51)
    assert.ok(low < 0)
    assert.equal(light(offset + 3.2, true), low)
    assert.equal(light(offset + 3.2), on)
  }
})
