import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, MeshStandardMaterial, Scene, Texture, Vector3 } from 'three'
import { atmosphere } from '../src/atmosphere.js'
import { ground, world } from '../src/navigation.js'
import { locations } from '../src/locations.js'
import { wellProjection } from '../src/pendulum.js'
import { dialCloud, dialFloor } from '../src/dial-light.js'

function fixture(name = 'pendulum') {
  const room = locations[name]
  const scene = new Scene(),
    root = new Group(),
    coat = new Group(),
    head = new Group()
  scene.add(root)
  root.add(coat)
  coat.add(head)
  head.name = 'Elias'
  head.position.set(0, 40, 2)
  coat.position.y = 55
  root.scale.setScalar(room.playerScale)
  const material = new MeshStandardMaterial()
  material.userData.actorFinish = 'porter'
  root.add(new Mesh(undefined, material))
  const draw = atmosphere(scene, new Texture(), name, room)
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: 'void main() {' }
  material.onBeforeCompile(shader)
  const patch = (kind) => scene.getObjectByName('Atmosphere • ' + kind)
  const update = (time, p = room.doors[0].arrival, reduced = false) => {
    root.position.set(...world(p))
    draw(time, p, { illuminate() {} }, 1.5, reduced)
  }
  return { room, head, update, shader, patch }
}
test('The counterweight bell hangs below the latch and stops with the pendulum', () => {
  const { patch, update } = fixture()
  const bell = patch('serviceBell')
  assert.ok(bell)
  const { time, phase, speed } = bell.material.uniforms
  assert.equal(time, patch('brassBob').material.uniforms.time)
  assert.equal(phase.value, 0)
  assert.equal(speed.value, 1)
  assert.equal(bell.material.stencilRef, 0)
  assert.equal(bell.material.stencilFuncMask, 1)
  const points = bell.geometry.attributes.position
  const center = new Vector3()
  for (let i = 0; i < points.count; i++) center.add(new Vector3().fromBufferAttribute(points, i))
  const { x, y } = ground(center.divideScalar(points.count))
  assert.ok(Math.abs(x - 193) < 1 && y > 319 && y < 335)
  for (const stroke of [0.08, 1.08]) {
    update(stroke)
    update(stroke + 0.5, undefined, true)
    assert.equal(time.value, stroke)
  }
})

test('Five lamps sit inside the handrail side of the painted flight and follow the bob', () => {
  const { patch, update } = fixture()
  const steps = patch('copperSteps')
  const { uniforms, fragmentShader } = steps.material
  assert.equal(uniforms.time, patch('brassBob').material.uniforms.time)
  assert.equal(uniforms.phase.value, 0)
  assert.equal(uniforms.speed.value, 1)
  assert.equal(steps.material.stencilFuncMask, 1)
  const origin = fragmentShader.match(/offset=q-vec2\(([\d.]+),([\d.]+)\)/)
  const pitch = fragmentShader.match(/pitch=vec2\(([\d.]+),(-[\d.]+)\)/)
  assert.ok(origin && pitch, 'Missing stair lamp coordinates')
  assert.match(fragmentShader, /float index=clamp\(floor\(.*\),0\.,4\.\)/)
  const [x, y] = origin.slice(1).map(Number)
  const [dx, dy] = pitch.slice(1).map(Number)
  const corner = (i) => ground(new Vector3().fromBufferAttribute(steps.geometry.attributes.position, i))
  const top = corner(0)
  const bottom = corner(3)
  const run = top.x - bottom.x
  const rise = bottom.y - top.y
  const span = Math.hypot(run, rise)
  const width = ((corner(2).x - bottom.x) * rise + (corner(2).y - bottom.y) * run) / span
  for (let i = 0; i < 5; i++) {
    const u = x + dx * i - bottom.x
    const v = y + dy * i - bottom.y
    const along = (u * run - v * rise) / span
    const inset = (u * rise + v * run) / span
    assert.ok(along > 12 && along < span - 12)
    assert.ok(inset > 12 && inset < width / 2)
  }
  update(0.26)
  update(1.18, undefined, true)
  assert.equal(uniforms.time.value, 0.26)
})

test('The bob, shadows, stair lighting and coat stop and resume on the same room clock', () => {
  const { patch, shader, update } = fixture()
  const bob = patch('brassBob')
  const clock = bob.material.uniforms.time
  assert.equal(shader.uniforms.wellTime, clock)
  assert.ok(bob.material.vertexShader.includes(wellProjection))
  for (const name of ['wellArc', 'wellShadow', 'wellReturn', 'wellShaft', 'copperSteps', 'copperHatch']) {
    const layer = patch(name)
    assert.equal(layer.material.uniforms.time, clock)
    assert.ok(layer.renderOrder < bob.renderOrder && layer.renderOrder > patch('well').renderOrder)
    assert.equal(layer.material.stencilRef, 0)
    if (name === 'wellArc' || name === 'wellShadow' || name === 'wellReturn')
      assert.ok(layer.material.fragmentShader.includes(wellProjection))
  }
  const wall = patch('wellArc')
  assert.equal(wall.material.stencilFuncMask, 1)
  assert.equal(wall.material.uniforms.speed.value, bob.material.uniforms.speed.value)
  assert.equal(wall.material.uniforms.phase.value, bob.material.uniforms.phase.value)
  assert.match(wall.material.fragmentShader, /projectedSwing\(vec2\(450\.6,267\.\),t\)/)
  update(0.44)
  assert.equal(clock.value, 0.44)
  update(1.67, undefined, true)
  assert.equal(clock.value, 0.44)
  update(2.2)
  assert.equal(clock.value, 2.2)
})
test('The groove and the displaced sand keep the tip projection and the timing of both strokes', () => {
  const { patch, update } = fixture()
  const bob = patch('brassBob')
  const groove = patch('wellShadow')
  const sand = patch('wellReturn')
  assert.ok(groove.renderOrder < sand.renderOrder && sand.renderOrder < bob.renderOrder)
  for (const layer of [groove, sand]) {
    const { phase, speed } = layer.material.uniforms
    assert.equal(phase.value, 0)
    assert.equal(speed.value, 1)
    assert.equal(layer.material.stencilFuncMask, 1)
    assert.match(layer.material.fragmentShader, /projectedSwing\(vec2\(450\.6,343\.\),t\)/)
  }
  assert.match(sand.material.fragmentShader, /projectedSwing\(vec2\(450\.6,343\.\),launch\)/)
  for (const t of [0.07, 1.07]) {
    update(t)
    update(t + 0.53, undefined, true)
    assert.equal(sand.material.uniforms.time.value, t)
  }
})

test('The lamp follows the moving head to the upper hatch even if the swing is held', () => {
  const { room, head, update, patch } = fixture()
  const shade = patch('copperHatch').material.uniforms.silhouette.value
  const door = room.doors.find((d) => d.to === 'twelve')
  update(0.1, door.arrival, true)
  const check = () => {
    const p = ground(head.localToWorld(new Vector3(0, 6, 0)))
    assert.ok(Math.hypot(p.x - shade[0].x, p.y - shade[0].y) < 1e-6)
    assert.ok(shade[0].z > 0 && shade[0].z < shade[1].z)
  }
  check()
  const before = shade[0].clone()
  head.rotation.z = 0.35
  update(2, door.arrival, true)
  check()
  assert.ok(before.distanceTo(shade[0]) > 1)
})
test('Watch Hospital, the well and the gallery retain their own lighting with the moving blinds', () => {
  for (const [name, variant, p] of [
    ['twelve', 'DIAL_LIGHTS', { x: 405, y: 285, h: 0 }],
    ['watch', 'WORKBENCH_LIGHTS', { x: 410, y: 315, h: 0 }],
    ['pendulum', 'WELL_LIGHTS', { x: 410, y: 430, h: 0 }],
  ]) {
    const { update, shader } = fixture(name)
    assert.ok(shader.fragmentShader.includes('#define ' + variant + '\n'))
    const { sources, sourceCount } = shader.uniforms
    const phase = (t) => {
      update(t, p)
      for (let i = 0; i < 12 * sourceCount.value; i += 12)
        if (sources.value[i + 7] === 3) return sources.value[i + 10]
      assert.fail(name + ' is missing blinds')
    }
    assert.notEqual(phase(0), phase(1))
  }
})
test('The reversed hand and its projected shadow tick together, clear of the wire and the visitor', () => {
  const { patch, shader, update } = fixture('twelve')
  const hand = patch('backwardsHand')
  const clock = shader.uniforms.dialTime
  const tick = hand.material.fragmentShader.match(/float snap=fract\(t\);[\s\S]*?vec2 axis=.*?;/)[0]
  assert.ok(patch('dialShade').material.fragmentShader.includes(tick))
  assert.ok(!patch('arborWire').material.fragmentShader.includes(tick))
  assert.equal(patch('sweep').material.uniforms.phase.value, 3.46)
  assert.equal(patch('blinds').material.uniforms.phase.value, 0)
  for (const kind of ['backwardsHand', 'dialShade', 'arborWire']) {
    const layer = patch(kind)
    const { material } = layer
    assert.equal(material.uniforms.phase.value, 0)
    assert.equal(material.uniforms.time, clock)
    assert.equal(material.stencilRef, 0)
    assert.equal(material.stencilFuncMask, 1)
    if (layer !== hand) assert.ok(layer.renderOrder > patch('blinds').renderOrder)
  }
  update(59.94)
  assert.equal(clock.value, 59.94)
  update(60.05)
  assert.equal(clock.value, 60.05)
})
test('The seconds wheel turns one tooth per tick behind the minute arbor', () => {
  const { patch, update } = fixture('twelve')
  const { fragmentShader: wheel, uniforms } = patch('backwardsHand').material
  assert.match(wheel, /float angle=tick\*6\.2831853\/60\.;/)
  assert.match(wheel, /float rot=phi\+angle;/)
  assert.match(wheel, /float tooth=cos\(rot\*60\.\);/)
  assert.doesNotMatch(patch('arborWire').material.fragmentShader, /float tooth=/)
  assert.ok(patch('arborWire').renderOrder >= patch('backwardsHand').renderOrder)
  update(9.05)
  update(10.1, undefined, true)
  assert.equal(uniforms.time.value, 9.05)
})
test('The gallery shadow follows the visitor while reduced motion holds the clock', () => {
  const { patch, update } = fixture('twelve')
  const { time, contactPoint, silhouette } = patch('dialShade').material.uniforms
  update(3.9, { x: 430, y: 305, h: 0 })
  const head = silhouette.value[0].clone()
  update(6.1, { x: 485, y: 311, h: 0 }, true)
  assert.equal(time.value, 3.9)
  assert.ok(silhouette.value[0].distanceTo(head) > 45)
  assert.deepEqual(contactPoint.value.toArray(), [485, 311])
  update(7.7)
  assert.equal(time.value, 7.7)
})

test('Clouds cross the panes, the stones and the coat together and hold on reduced motion', () => {
  const { patch, update, shader } = fixture('twelve')
  const panes = patch('backwardsHand').material
  const stones = patch('dialShade').material
  for (const layer of [panes, stones, shader]) {
    assert.ok(layer.fragmentShader.includes(dialCloud))
    assert.equal(layer.uniforms.grain.value, shader.uniforms.grain.value)
    if (layer !== shader) assert.equal(layer.uniforms.time, shader.uniforms.dialTime)
  }
  for (const layer of [stones, shader]) assert.ok(layer.fragmentShader.includes(dialFloor))
  assert.ok(!patch('arborWire').material.fragmentShader.includes(dialCloud))
  update(2.75)
  update(9, undefined, true)
  assert.equal(shader.uniforms.dialTime.value, 2.75)
  update(9.25)
  assert.equal(shader.uniforms.dialTime.value, 9.25)
})

test('Six coloured panes and their spill on the gallery share the same cuts and cloud clock', () => {
  const { patch, update } = fixture('twelve')
  const dial = patch('backwardsHand').material
  const floor = patch('dialShade').material
  const bevel = dial.fragmentShader.match(/float sector=atan[^]*?vec3 gem=[^;]+;/)?.[0]
  assert.ok(bevel && floor.fragmentShader.includes(bevel))
  assert.match(dial.fragmentShader, /vec2 aperture=face;/)
  assert.match(floor.fragmentShader, /vec2 aperture=screen;/)
  assert.match(floor.fragmentShader, /float spill=floorMask\*thin\*pool/)
  assert.ok(!patch('arborWire').material.fragmentShader.includes(bevel))
  assert.equal(floor.uniforms.time, dial.uniforms.time)
  update(5.76)
  update(8, undefined, true)
  assert.equal(dial.uniforms.time.value, 5.76)
})

test('The engraved dial stays inside the moving brass and off the hook and restored wall', () => {
  const { patch } = fixture()
  const bob = patch('brassBob')
  const { position } = bob.geometry.attributes
  const metal = bob.material.fragmentShader
  assert.match(metal, /float leaf=cos\(12\.\*turn/)
  assert.ok(!patch('well').material.fragmentShader.includes('float leaf='))
  // Project the outer ring into the same strip as the painted face.
  // Each pair of successive rows forms a trapezoid on the moving mesh.
  const yAt = i => position.getZ(i) * .425 + 700
  for (let i = 0; i < 120; i++) {
    const angle = Math.PI * i / 60
    const dy = .778 * 26.4 * Math.sin(angle)
    const y = 309.7 + dy
    const x = 447.8 + .19 * dy + .778 * 21.2 * Math.cos(angle)
    let row = 0
    while (row + 2 < position.count && yAt(row + 2) < y) row += 2
    assert.ok(row + 3 < position.count)
    const blend = (y - yAt(row)) / (yAt(row + 2) - yAt(row))
    const edge = k => 512 + (1 - blend) * position.getX(k) + blend * position.getX(k + 2)
    assert.ok(x > edge(row) && x < edge(row + 1))
  }
})
