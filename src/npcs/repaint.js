import { Mesh, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial, DoubleSide } from 'three'
import { world, point, sin, cos } from '../navigation.js'

// Straight back from a place on the print, to just in front of the painting,
// which hangs 1700 behind the room.
function onto(x, y) {
  const [a, b, c] = world(point(x, y, 0)),
    away = 1650 + sin * b + cos * c
  return [a, b - sin * away, c - cos * away]
}

// The light on a flat surface, fitted to the clean parts of the painting: a
// quadratic in x and y for the logarithm of each colour.
export const falloff =
  ([cx, sx], [cy, sy], colors) =>
  (x, y) => {
    const u = (x - cx) / sx,
      v = (y - cy) / sy
    return colors.map(([a, b, c, d, e, f]) => Math.exp(a + b * u + c * v + d * u * u + e * u * v + f * v * v))
  }

function sampler(shift, slope) {
  if (typeof shift === 'function') return shift
  const [across, down] = Array.isArray(shift) ? shift : [shift, slope * shift]
  return (x, y) => [x + across, y + down]
}

// Some things in a room are painted into it. When one of them is picked up, the
// place where it lay is made good out of the same painting: a strip of what is
// on either side of it, laid over it with a soft edge.
//
// Each strip is [left, right, top, bottom, shift], in the pixels of the
// painting. Its long edges run along `slope`, the top and bottom are given at
// the middle of it, and it is copied from `shift` further along the same line,
// or from [across, down]. Where a lamp falls off over the distance it is copied,
// `light` gives the colour of it at any place, and the strip is lit to match.
// A sampler in place of a shift maps each point to its source on the
// print. Subdivide for curved sampling and let the far edge follow
// a different slope where the repair narrows into a corner.
export function repaint(scene, name, [width, height], slope, strips, options = {}) {
  const { feather = 5, light, steps = 1, endSlope = slope } = options
  const axis = (a, b) => [
    a - feather,
    ...Array.from({ length: steps + 1 }, (_, i) => a + ((b - a) * i) / steps),
    b + feather,
  ]
  const positions = [],
    uv = [],
    colors = [],
    indices = []
  for (const [left, right, top, bottom, shift] of strips) {
    const source = sampler(shift, slope)
    const middle = (left + right) / 2,
      base = positions.length / 3
    const columns = axis(left, right),
      rows = axis(top, bottom)
    rows.forEach((row, j) =>
      columns.forEach((x, i) => {
        const tilt = slope + ((row - top) / (bottom - top)) * (endSlope - slope)
        const y = row + tilt * (x - middle)
        positions.push(...onto((x / width) * 800, (y / width) * 800))
        const [u, v] = source(x, y)
        uv.push(u / width, 1 - v / height)
        const here = light?.(x, y),
          there = light?.(u, v)
        const edge = !i || !j || i === columns.length - 1 || j === rows.length - 1
        colors.push(...[0, 1, 2].map((k) => (light ? here[k] / there[k] : 1)), edge ? 0 : 1)
        if (i && j) {
          const k = base + columns.length * j + i,
            m = k - columns.length
          indices.push(m - 1, k - 1, m, m, k - 1, k)
        }
      }),
    )
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 4))
  geo.setIndex(indices)
  const material = new MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    opacity: 0,
  })
  const mesh = new Mesh(geo, material)
  mesh.name = name
  mesh.visible = false
  scene.add(mesh)
  return (amount) => {
    if (amount > 0 && !material.map) {
      const painting = scene.children.find((m) => m.material?.uniforms?.plate)
      material.map = painting?.material.uniforms.plate.value ?? null
      material.needsUpdate = true
    }
    material.opacity = amount
    mesh.visible = amount > 0 && !!material.map
  }
}
