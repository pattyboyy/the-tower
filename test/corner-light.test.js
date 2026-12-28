import test from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Mesh, MeshBasicMaterial, Scene, Texture, Triangle, Vector2, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { chairThrow, cornerProjection, windowFlowers } from '../src/corner-light.js'
import { locations } from '../src/locations.js'
import { point, world } from '../src/navigation.js'

function setup(name = 'corner') {
  const scene = new Scene()
  const material = new MeshBasicMaterial()
  material.userData.actorFinish = 'porter'
  scene.add(new Mesh(new BoxGeometry(), material))
  const tick = atmosphere(scene, new Texture(), name, locations[name])
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: 'void main() {' }
  material.onBeforeCompile(shader)
  const layer = (kind) => scene.getObjectByName('Atmosphere • ' + kind)
  const draw = (t, x, y, reduced = false) => tick(t, point(x, y), { illuminate() {} }, 1, reduced)
  return { draw, shader, layer }
}

test('The passing lamp, carpet and coat agree throughout a complete sweep of Corner Hall', () => {
  const { draw, shader, layer } = setup()
  const light = layer('cornerLight')
  const lamp = layer('lamp').material.uniforms.amount
  const { sashPhase, contactPoint } = light.material.uniforms
  assert.equal(shader.uniforms.sashPhase, sashPhase)
  assert.ok(light.material.fragmentShader.includes(cornerProjection))
  assert.ok(shader.fragmentShader.includes(cornerProjection))
  assert.ok(light.renderOrder < layer('rain').renderOrder)
  assert.equal(light.material.stencilFuncMask, 1)
  assert.equal(light.material.stencilWriteMask, 0)
  assert.equal(light.material.stencilRef, 0)
  for (let i = 0; i <= 120; i++) {
    const angle = i * Math.PI / 60
    draw(angle / 0.55, 514 - i, 294 + i / 3)
    assert.ok(Math.abs(sashPhase.value.x + Math.cos(angle)) < 1e-8)
    assert.ok(Math.abs(lamp.value - 0.22 * 1.8 * sashPhase.value.y) < 1e-8)
    assert.deepEqual(contactPoint.value, new Vector2(514 - i, 294 + i / 3))
    if (i === 30) assert.equal(sashPhase.value.y, 1)
    if (i === 90) assert.equal(sashPhase.value.y, 0)
  }
})

test('Reduced motion holds the window steady while the contact shadow follows the player', () => {
  const { draw, layer } = setup()
  const { sashPhase, contactPoint } = layer('cornerLight').material.uniforms
  draw(1.5, 439, 301)
  const held = sashPhase.value.clone()
  draw(4.3, 487, 314, true)
  assert.deepEqual(sashPhase.value, held)
  assert.deepEqual(contactPoint.value, new Vector2(487, 314))
  draw(6, 487, 314)
  assert.notDeepEqual(sashPhase.value, held)
})

test('The two brass lamps share a masked layer and keep the shadow live with time held', () => {
  const { draw, layer } = setup()
  const west = layer('sconceLight')
  const east = layer('cornerLight')
  const { time, contactPoint } = west.material.uniforms
  assert.equal(time, east.material.uniforms.time)
  assert.equal(contactPoint, east.material.uniforms.contactPoint)
  assert.equal(west.material.stencilFuncMask, 1)
  assert.equal(west.material.stencilWriteMask, 0)
  assert.equal(west.material.stencilRef, 0)
  assert.ok(west.renderOrder < layer('lamp').renderOrder)
  draw(2.4, 338, 346)
  for (let i = 1; i <= 30; i++) {
    const x = 338 - 3 * i
    const y = 346 + 3 * i
    draw(2.4 + i / 10, x, y, true)
    assert.equal(time.value, 2.4)
    assert.deepEqual(contactPoint.value, new Vector2(x, y))
  }
  draw(6, 248, 436)
  assert.equal(time.value, 6)
})

test('The blanket and anthuriums share the window light and pause together', () => {
  const { layer, draw } = setup()
  const { material, geometry } = layer('cornerLight')
  assert.ok(material.fragmentShader.includes(chairThrow))
  assert.ok(material.fragmentShader.includes(windowFlowers))
  assert.equal(material.uniforms.time, layer('rain').material.uniforms.time)
  const positions = geometry.attributes.position
  const triangles = []
  for (let i = 0; i < geometry.index.count; i += 3) {
    const vertices = [0, 1, 2].map((j) => new Vector3().fromBufferAttribute(positions, geometry.index.getX(i + j)))
    triangles.push(new Triangle(...vertices))
  }
  // Seat fold, ends of the armrest and both ends of the hanging edge.
  const blanket = [[489, 226], [494, 237], [517, 233], [498, 261], [521, 256]]
  // Outermost points of the flower heads, leaf tips and pot rim.
  const flowers = [[459, 161], [481, 130], [488, 160], [464, 176], [489, 185], [478, 193]]
  for (const [x, y] of [...blanket, ...flowers]) {
    const site = new Vector3(...world(point(x, y)))
    assert.ok(triangles.some((triangle) => triangle.containsPoint(site)))
  }
  draw(1.2, 437, 286)
  const { time, sashPhase } = material.uniforms
  const phase = sashPhase.value.clone()
  draw(4, 470, 290, true)
  assert.equal(time.value, 1.2)
  assert.deepEqual(sashPhase.value, phase)
  draw(15, 439, 278, true)
  assert.equal(time.value, 1.2)
  assert.deepEqual(sashPhase.value, phase)
  draw(5, 470, 290)
  assert.equal(time.value, 5)
  assert.notDeepEqual(sashPhase.value, phase)
})

test('The neighbouring corridor keeps its own passing lamp without the corner projection', () => {
  const { draw, shader, layer } = setup('residential')
  draw(2, 241, 263)
  assert.equal(shader.uniforms.sashPhase, undefined)
  assert.equal(layer('cornerLight'), undefined)
  assert.equal(layer('sconceLight'), undefined)
})
