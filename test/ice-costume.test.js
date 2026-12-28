import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Ray, Triangle, Vector3 } from 'three'
import { residentsIn } from '../src/npcs/residents.js'
import { locations } from '../src/locations.js'
import { Section } from '../src/porter-mesh.js'
import { garment } from '../src/npcs/patterns.js'
import { iceHair, iceCollar, iceYoke } from '../src/npcs/ice-costume.js'

function skater() {
  const liv = residentsIn('rink')[0]
  const scene = new Scene()
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ canvas: {}, createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  try {
    const update = liv.model(scene, liv, locations.rink.playerScale)
    return {
      ribbon: scene.getObjectByName('Ivory ribbon'),
      sprays: scene.getObjectsByProperty('name', 'Shoulder pearls'),
      wrists: scene.getObjectsByProperty('name', 'Forearm'),
      boots: scene.getObjectsByProperty('name', 'Shoe'),
      knees: scene.getObjectsByProperty('name', 'Shin'),
      pose: (t, quiet = false) => update(t, 1 / 60, liv.look, false, {}, quiet),
    }
  } finally {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
}

test('Eight pairs of feathers meet across the seam and the scallops leave room between pleats', () => {
  const scene = new Scene()
  scene.userData.profile = 'Lune'
  const panel = new Section(scene)
  garment(panel, 0x183955, [[-14, 19, 18, -2], [-8, 16, 15, -1], [3, 11, 9]], 28)
  const { grid, cols } = panel.bandSurface
  const row = grid.findIndex(([h]) => h >= -1.6)
  const stitch = (i) => panel.pigment[(row * cols + (i + cols) % cols) * 3 + 1]
  const repeat = cols / 8
  for (let i = 0; i < cols; i += repeat) {
    assert.ok(stitch(i) > 0.33, 'pearl')
    for (const s of [-1, 1]) {
      assert.ok(stitch(i + 3 * s) > 0.22, 'feather')
      assert.ok(stitch(i + 6 * s) < 0.14, 'navy ground')
    }
  }
  // A compressed row can fold through the next one on the inside of a turn.
  for (let i = cols; i < grid.length * cols; i++) {
    const ring = Math.floor(i / cols)
    const height = panel.vertices[i * 3 + 1] - panel.vertices[(i - cols) * 3 + 1]
    assert.ok(height > 0.3 * (grid[ring][0] - grid[ring - 1][0]))
  }
})

test('The seven pearls and their bezels follow the curve of the panel', () => {
  const chest = (x, y) => 11 - 0.042 * x * x - 0.13 * (y - 21)
  const beads = []
  iceYoke({
    chest,
    stroke() {},
    oval(color, x, y, z, w, h, depth) {
      if (y > 22) beads.push({ x, y, z, depth })
    },
  })
  assert.equal(beads.length, 14)
  for (const { x, y, z, depth } of beads) assert.ok(Math.abs(z - chest(x, y)) < depth)
})

test('The boot tops follow the shins through deep edges while the steel stays rigid', () => {
  const { boots, knees, pose } = skater()
  const v = new Vector3(), axis = new Vector3()
  const bind = boots.map(boot => boot.geometry.attributes.position.array.slice())
  for (const time of [0.2, 2, 3.8, 5.75, 7.42, 8.62, 9, 10.1, 12.5, 16.66]) {
    pose(time)
    for (const [j, boot] of boots.entries()) {
      axis.subVectors(knees[j].position, boot.position).normalize()
      const { position, normal } = boot.geometry.attributes
      let count = 0
      for (let i = 0; i < position.count; i++) {
        const h = bind[j][3 * i + 1]
        v.fromBufferAttribute(position, i)
        if (h < 0) assert.ok(v.equals(new Vector3().fromArray(bind[j], i * 3)))
        if (h >= 7.8) {
          count++
          assert.ok(Math.abs(v.applyQuaternion(boot.quaternion).dot(axis) - h) < 0.00001)
        }
        assert.ok(v.fromBufferAttribute(normal, i).length() < 1.001)
      }
      assert.ok(count > 24)
    }
  }
})

test('Boot fit returns to the same pose after a spin and stays still in reduced motion', () => {
  const { boots, pose } = skater()
  const state = () => boots.map(b => b.geometry.attributes.position.array.slice())
  pose(7.42)
  const start = state()
  pose(9.1)
  assert.ok(state().some((p, j) => p.some((n, i) => Math.abs(n - start[j][i]) > 1)))
  pose(7.42)
  assert.deepEqual(state(), start)
  pose(8.4, true)
  const quiet = state()
  pose(16.25, true)
  assert.deepEqual(state(), quiet)
})

test('The nape knot holds as the ribbon streams out, settles and pauses with the skater', () => {
  const { ribbon, pose } = skater()
  const { position } = ribbon.geometry.attributes
  const sample = () => position.array.slice()
  const height = () => {
    ribbon.geometry.computeBoundingBox()
    return ribbon.geometry.boundingBox.min.y
  }
  pose(7.42)
  const start = sample()
  const resting = height()
  assert.ok(resting < -9)
  pose(9.12)
  assert.ok(height() > resting + 4)
  const spin = sample()
  // Above the tie the two loops are fixed to the band. Below it,
  // even the longest end must stay within its cut length.
  const point = new Vector3()
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i)
    if (start[3 * i + 1] > 0) assert.ok(point.equals(new Vector3().fromArray(start, 3 * i)))
    assert.ok(point.length() < 17)
  }
  pose(7.42)
  assert.deepEqual(sample(), start)
  pose(9.12 + 18)
  assert.deepEqual(sample(), spin)
  pose(8.3, true)
  const quiet = sample()
  pose(11.21, true)
  assert.deepEqual(sample(), quiet)
})

function tailoring() {
  const part = new Section(new Scene())
  const points = new Map()
  part.vertex = (color, x, y, z, shade) => {
    if (!points.has(color)) points.set(color, [])
    points.get(color).push(new Vector3(x, y, z))
    return Section.prototype.vertex.call(part, color, x, y, z, shade)
  }
  return { part, points }
}

test('The hairband dips below the knot at the nape and holds all three pins', () => {
  const { part, points } = tailoring()
  const pins = []
  part.oval = (color, x, y, z) => pins.push(new Vector3(x, y, z))
  iceHair(part, 0x602b19)
  const band = points.get(0xffefce)
  const back = band.filter(v => v.z < -8 && Math.abs(v.x) < 1)
  const front = band.filter(v => v.z > 7 && Math.abs(v.x) < 1)
  assert.ok(back.length && front.length)
  assert.ok(Math.max(...back.map(v => v.y)) < Math.min(...front.map(v => v.y)))
  assert.equal(pins.length, 3)
  for (const pin of pins) assert.ok(band.some(v => v.distanceTo(pin) < 0.45))
  assert.equal(part.fabric, null)
})

test('Every collar pearl meets the gold piping and the turned edge clears the shoulder seams', () => {
  const { part, points } = tailoring()
  iceCollar(part)
  const trim = points.get(0xf3c384)
  const pearls = points.get(0xfffcdf)
  assert.ok(trim.every(v => Math.abs(v.x) < 8.5 && v.y > 28))
  assert.equal(pearls.length % 32, 0)
  const size = pearls.length / 32
  for (let i = 0; i < 32; i++) {
    const pearl = pearls.slice(i * size, (i + 1) * size)
    assert.ok(pearl.some(p => trim.some(v => v.distanceTo(p) < 0.3)))
  }
  assert.equal(part.fabric, null)
})

test('Both pearl sprays touch the sleeve through the spin, landing and held pose', () => {
  const { sprays, pose } = skater()
  assert.equal(sprays.length, 2)
  const sleeves = sprays.map(spray => {
    assert.equal(spray.parent.name, 'Shoulder')
    const { color, position } = spray.geometry.attributes
    const beads = []
    // Only the ivory beads have a blue channel above 0.4. Average
    // opposite vertices on the base and crown of each six-sided cap.
    const centre = i => new Vector3().fromBufferAttribute(position, i)
      .lerp(new Vector3().fromBufferAttribute(position, i + 3), 0.5)
    for (let i = 0; i < position.count;) {
      if (color.getZ(i) < 0.4) {
        i++
        continue
      }
      beads.push([centre(i), centre(i + 12)])
      i += 18
    }
    assert.equal(beads.length, 39)
    return { geometry: spray.parent.geometry, beads }
  })
  const triangle = new Triangle(), ray = new Ray(), hit = new Vector3()
  for (const time of [0, 4.71, 7.42, 8.8, 10.3, 14]) {
    pose(time, time === 14)
    for (const { geometry, beads } of sleeves) {
      const { position } = geometry.attributes
      const indices = geometry.index.array
      for (const [base, crown] of beads) {
        ray.origin.copy(crown)
        ray.direction.subVectors(base, crown).normalize()
        let sewn = false
        for (let i = 0; i < indices.length; i += 3) {
          if (Math.abs(position.getY(indices[i]) - base.y) > 5) continue
          triangle.setFromAttributeAndIndices(position, indices[i], indices[i + 1], indices[i + 2])
          if (ray.intersectTriangle(triangle.a, triangle.b, triangle.c, false, hit) && hit.distanceTo(crown) < base.distanceTo(crown)) {
            sewn = true
            break
          }
        }
        assert.ok(sewn, `A pearl at ${base.toArray()} cleared the cloth at ${time}s`)
      }
    }
  }
})

test('The leather heel and sole meet both blade plates and clear the arch on either side', () => {
  const { boots } = skater()
  const ray = new Ray(new Vector3(), new Vector3(0, 1, 0))
  const tri = new Triangle(), hit = new Vector3()
  assert.equal(boots.length, 2)
  for (const { geometry } of boots) {
    const { position } = geometry.attributes
    const index = geometry.index.array
    // Look just outside the steel posts, from the ice up to the underside.
    function underside(x, z) {
      ray.origin.set(x, -10, z)
      let y = Infinity
      for (let i = 0; i < index.length; i += 3) {
        tri.setFromAttributeAndIndices(position, index[i], index[i + 1], index[i + 2])
        if (ray.intersectTriangle(tri.a, tri.b, tri.c, false, hit)) y = Math.min(y, hit.y)
      }
      assert.ok(Number.isFinite(y))
      return y
    }
    for (const x of [-1.3, 1.3]) {
      const heel = underside(x, -2.8), ball = underside(x, 8.3)
      assert.ok(heel >= -5.92 && heel < -5.48)
      assert.ok(ball >= -5.92 && ball < -5.48)
      assert.ok(underside(x, 2.2) > ball + 0.55)
      assert.ok(underside(x, 12.8) > ball + 0.12)
    }
  }
})

test('Liv’s velvet stays inside both ivory cuffs through takeoff, spin and landing', () => {
  const { sprays, wrists, pose } = skater()
  assert.equal(wrists.length, 2)
  const v = new Vector3()
  for (const t of [0, 3.02, 4.71, 7.42, 8, 8.8, 9.4, 10.3, 14]) {
    pose(t, t === 14)
    for (const [side, wrist] of wrists.entries()) {
      const upper = sprays[side].parent
      const sleeve = upper.geometry.attributes.position
      const cuff = wrist.geometry.attributes.position
      const lip = Array.from({ length: 56 }, (_, i) => cuff.getY(i))
      assert.ok(Math.max(...lip) - Math.min(...lip) > 0.6)
      upper.updateWorldMatrix(true, false)
      wrist.updateWorldMatrix(true, false)
      const intoCuff = wrist.matrixWorld.clone().invert().multiply(upper.matrixWorld)
      // The sleeve grid starts at the wrist. The upper arm can also
      // cross this plane when she folds her hands against her chest.
      for (let i = 0; i < 2 * 28; i++) {
        v.fromBufferAttribute(sleeve, i).applyMatrix4(intoCuff)
        assert.ok(v.y < -14.42)
        // The narrowest section under the piping is an ellipse.
        assert.ok(Math.hypot(v.x / (3.44 * 0.9), v.z / 3.74) < 1, `Velvet outside cuff at ${t}s`)
        assert.ok(v.y > -17.1)
      }
    }
  }
})
