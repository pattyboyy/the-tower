import * as T from 'three'

// Tiled, dry brush grain in local space. The same swatch covers all joints
// and the UVs stay fixed while the hem bends. Mipmaps keep distant views calm.
export function pigmentMap() {
  const size = 256
  const pixels = new Float32Array(size * size).fill(0.77)
  let seed = 731
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 2800; i++) {
    const x = random() * size,
      y = random() * size
    const w = 1 + random() ** 3 * 10,
      h = 3 + random() ** 2 * 38
    const slope = random() * 0.64 - 0.44
    const value = (random() - 0.5) * 0.35
    for (let u = 0; u < w; u++) {
      const bristle = 0.58 + 0.42 * random(),
        end = h * (0.6 + 0.4 * random())
      for (let v = 0; v < end; v++) {
        const j = (Math.floor(x + u + v * slope) & 255) + (Math.floor(y + v) & 255) * size
        pixels[j] += value * bristle * (1 - (v / end) * 0.75)
      }
    }
  }
  const data = new Uint8Array(size * size * 4)
  pixels.forEach((p, i) => {
    const f = T.MathUtils.clamp(p + (random() - 0.5) * 0.27, 0.32, 1)
    data.set([f * 255, f * 255, (0.32 + f * 0.68) * 255, 255], i * 4)
  })
  const map = new T.DataTexture(data, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

// A single vertex-coloured mesh per joint. All of its tailoring and small
// details share one draw call. Local coordinates are Y up, +Z forward.
export class Section extends T.Mesh {
  constructor(parent, material, name, x = 0, y = 0, z = 0) {
    super(new T.BufferGeometry(), material)
    this.name = name
    this.renderOrder = 1
    this.position.set(x, y, z)
    parent.add(this)
    this.begin()
  }
  begin() {
    this.vertices = []
    this.pigment = []
    this.triangles = []
  }
  vertex(c, x, y, z, shade = 1) {
    const id = this.vertices.length / 3
    this.vertices.push(x, y, z)
    const color = new T.Color(c).multiplyScalar(shade)
    this.pigment.push(color.r, color.g, color.b)
    return id
  }
  // Join rows around a form or across an open sheet.
  grid(rows, cols, point, wrap = true, cap = false) {
    const start = this.vertices.length / 3
    const ix = this.triangles
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < cols; i++) {
        const j = point(r, i, (2 * Math.PI * i) / cols)
        if (r && (wrap || i + 1 < cols)) {
          const k = i === cols - 1 ? j - i : j + 1
          ix.push(j - cols, k - cols, k, j - cols, k, j)
        }
      }
    }
    if (cap)
      for (let i = 1, b = start + cols * (rows - 1); i < cols - 1; i++)
        ix.push(start, start + i + 1, start + i, b, b + i, b + i + 1)
  }
  // [height, half width, half depth, depth offset, shade, lateral offset]
  loft(c, rows, detail = 22, sculpt) {
    this.grid(
      rows.length,
      detail,
      (r, i, a) => {
        const [y, w, d, z = 0, shade = 1, x = 0] = rows[r]
        const v = [x + w * Math.sin(a), y, z + d * Math.cos(a), shade]
        if (sculpt) sculpt(v, a, r)
        return this.vertex(c, ...v)
      },
      true,
      true,
    )
  }
  oval(c, x, y, z, w, h, d, tilt = 0, n = 12) {
    const rows = []
    for (let j = 0; j <= 8; j++) {
      const a = (Math.PI * (j + 0.01)) / 8.02,
        u = Math.cos(a)
      rows.push([-h * u, w * Math.sin(a), d * Math.sin(a), z, 1 - 0.14 * u])
    }
    this.loft(c, rows, n, (v) => {
      const [dx, dy] = v
      v[0] = x + dx * Math.cos(tilt) - dy * Math.sin(tilt)
      v[1] = y + dy * Math.cos(tilt) + dx * Math.sin(tilt)
    })
  }
  panel(c, rows) {
    this.grid(rows.length, rows[0].length, (j, i) => this.vertex(c, ...rows[j][i]), false)
  }
  // Tapered brush stroke following a spline. The optional axis gives a
  // flattened strand its orientation (used for the combed locks of hair).
  // Short bristles and straight engravings need fewer rings along the
  // spline than the larger forms that carry them.
  stroke(c, path, radius, axis, thickness = 1, sides = 6, steps = (path.length - 1) * 3) {
    const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)))
    const frame = curve.computeFrenetFrames(steps, false)
    let width, normal, center, size
    this.grid(
      steps + 1,
      sides,
      (j, i, a) => {
        if (i === 0) {
          center = curve.getPointAt(j / steps)
          const t = frame.tangents[j]
          width = axis ? new T.Vector3(...axis).cross(t).normalize() : frame.normals[j]
          normal = new T.Vector3().crossVectors(width, t)
          const u = curve.getUtoTmapping(j / steps) * (path.length - 1)
          const k = Math.floor(u)
          size = radius * T.MathUtils.lerp(path[k][3] ?? 1, path[k + 1]?.[3] ?? 1, u - k)
        }
        const p = center
          .clone()
          .addScaledVector(width, size * Math.sin(a))
          .addScaledVector(normal, thickness * size * Math.cos(a))
        return this.vertex(
          c,
          p.x,
          p.y,
          p.z,
          axis ? 0.78 + 0.24 * Math.sin(2 * a + 0.3) + 0.08 * Math.cos(5 * a) : 1,
        )
      },
      true,
      true,
    )
  }
  finish() {
    const geo = this.geometry
    geo.setAttribute('position', new T.Float32BufferAttribute(this.vertices, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.pigment, 3))
    const uv = []
    for (let i = 0; i < this.vertices.length; i += 3) {
      const x = this.vertices[i],
        y = this.vertices[i + 1],
        z = this.vertices[i + 2]
      uv.push((x + 0.72 * z) / 19, (y - 0.45 * z) / 19)
    }
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(this.triangles)
    geo.computeVertexNormals()
    this.vertices = this.pigment = this.triangles = null
  }
}
