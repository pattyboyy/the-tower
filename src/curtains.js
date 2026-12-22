import * as T from 'three'
import { cos, sin, world, point } from './navigation.js'

// The side seams run from the gathered valance to the two hem corners.
// Each station pairs corresponding points across one breadth of gingham.
const loose = [
  [291.6, 70.4, 337.4, 44.4],
  [293, 78.8, 338.5, 54],
  [295.8, 87.4, 339.8, 63.4],
  [299.7, 96.4, 341.8, 72.6],
  [305.1, 105.6, 346, 82.7],
  [311.5, 115, 350.1, 92.3],
  [319.9, 125.6, 356.5, 101.6],
  [325.6, 131, 363.8, 111.5],
  [332.5, 135.7, 370.8, 118.6],
  [339.1, 146.6, 379.5, 126.2],
  [346.5, 159.6, 388.1, 133.7],
  [352.4, 172, 397.3, 140],
  [359.1, 187.1, 403.6, 146.5],
]
const hem = [
  [359.1, 187.1],
  [362.7, 184.2],
  [366.2, 181.7],
  [369.7, 179.5],
  [372.6, 176.2],
  [375.8, 173.8],
  [379, 172.4],
  [382.1, 171.7],
  [385, 169.7],
  [388, 166.6],
  [389.4, 163.1],
  [390.4, 160],
  [393.5, 157.8],
  [396.7, 155.6],
  [399.4, 152.8],
  [402.7, 149],
  [403.6, 146.5],
]
const hanging = [
  [237.9, 99, 263.4, 87.1],
  [236.5, 117, 263.8, 105.8],
  [236.7, 136, 263.5, 125],
  [237.8, 154, 262.1, 144],
  [238.9, 173, 260, 163.5],
  [239.6, 191.4, 257.9, 183.3],
  [239.9, 209.3, 256, 202.7],
  [240.1, 227, 255.2, 222],
  [241.1, 243.1, 254.2, 240.7],
]

const vertex = `
  attribute vec2 printCoord;
  attribute vec3 restNormal;
  varying vec2 p, q;
  varying float light;
  void main(){
    p=vec2(uv.x,1.-uv.y);
    q=printCoord;
    // Keep the baked folds. Only light the change in surface orientation.
    light=dot(normal-restNormal,vec3(-.76,.23,.48));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`

function panel(patch, seams, wide) {
  const columns = wide ? 32 : 12
  const rows = (seams.length - 1) * 4
  const sheet = new T.PlaneGeometry(1, 1, columns, rows)
  const pos = sheet.attributes.position
  const coords = new T.BufferAttribute(new Float32Array(pos.count * 2), 2)
  const backing = new T.PlaneGeometry(1, 1, columns, rows)
  const stride = columns + 1
  const mix = T.MathUtils.lerp
  for (let i = 0; i <= rows; i++) {
    const v = i / rows
    const edge = Math.min(seams.length - 2, Math.floor(i / 4))
    const [x0, y0, x1, y1] = seams[edge].map((a, j) => mix(a, seams[edge + 1][j], i / 4 - edge))
    for (let j = 0; j <= columns; j++) {
      const u = j / columns,
        k = i * stride + j
      let x = mix(x0, x1, u),
        y = mix(y0, y1, u)
      if (wide) {
        const end = seams.at(-1)
        const a = hem[Math.floor(j / 2)],
          b = hem[Math.ceil(j / 2)]
        x += v ** 5 * ((a[0] + b[0]) / 2 - mix(end[0], end[2], u))
        y += v ** 5 * ((a[1] + b[1]) / 2 - mix(end[1], end[3], u))
      }
      coords.setXY(k, x, y)
      // Recover depth along each fold from the window plane and its
      // outward bow. Projecting these points reproduces the original print.
      const startX = coords.getX(j)
      const fold = Math.sin(u * Math.PI * (wide ? 8 : 5) + v * 2)
      const h = 220 + (coords.getY(j) - y + sin * (0.54 * (x - startX) + fold * 2.8)) / cos
      pos.setXYZ(k, ...world(point(x, y, h)))
      // Overlap the outline, including its antialiased fringe. Taper
      // that overlap to zero at the valance where the fabric is pinned.
      const margin = T.MathUtils.smoothstep(v, 0, 0.38)
      const side = wide ? u ** 3 : -((1 - u) ** 3)
      const bx = x + margin * (wide ? 4.6 : 1.8) * side
      const by = y + margin * (wide ? 4 * v ** 6 * (1 - side) - 2.15 * side : 1.1 * v ** 6)
      backing.attributes.position.setXYZ(k, ...world(point(bx, by)))
    }
  }
  sheet.setAttribute('printCoord', coords)
  sheet.computeVertexNormals()
  sheet.setAttribute('restNormal', sheet.attributes.normal.clone())
  const rest = pos.array.slice()
  pos.setUsage(T.DynamicDrawUsage)

  // Continue the plaster and wood in the narrow area exposed by the hem.
  const wall = patch('curtainWall', [0, 0, 1, 0, 1, 1, 0, 1], 0xffffff, 1, 1, wide ? 1 : 0)
  wall.geometry.dispose()
  wall.geometry = backing
  if (wide) {
    // The window casts a soft silhouette onto the wall behind the free hem.
    const shade = patch('curtainShade', [0, 0, 1, 0, 1, 1, 0, 1], 0xffffff, 0.29)
    shade.geometry.dispose()
    shade.geometry = sheet
    shade.position.set(9, 0, 4 / sin)
    shade.frustumCulled = false
  }
  const mesh = patch('gingham', [0, 0, 1, 0, 1, 1, 0, 1], 0xffffff, 1)
  mesh.geometry.dispose()
  mesh.geometry = sheet
  mesh.material.vertexShader = vertex
  mesh.frustumCulled = false

  // Integrate down each warp thread from its fixed head. Rotate the
  // original segment about the horizontal axis across the draft, keeping
  // its length even while the hem lifts. Waves arrive later at the tip.
  const ax = 1 / Math.hypot(1, 0.54),
    az = ax * 0.54
  // Sample the loose lower edge between the centre and the outer seam.
  const hemPoint = rows * stride + Math.floor(columns * 0.65)
  return (t) => {
    for (let i = 1; i <= rows; i++) {
      const v = i / rows
      for (let j = 0; j <= columns; j++) {
        const u = j / columns
        const delay = t - 1.42 * v - 0.31 * u
        const breeze =
          Math.sin(1.69 * delay + 0.5 * Math.sin(0.53 * delay)) + 0.36 * Math.sin(2.61 * delay + 0.7)
        const ripple = Math.sin(3.78 * delay - 3 * u) + 0.45 * Math.sin(5.61 * delay + 5 * u)
        const angle = wide
          ? (1 - Math.exp(-4 * v)) * (-0.132 + 0.124 * breeze + 0.05 * v * ripple)
          : v * (0.042 + 0.029 * breeze + 0.012 * v * ripple)
        const k = 3 * (i * stride + j),
          prev = k - stride * 3
        const dx = rest[k] - rest[prev],
          dy = rest[k + 1] - rest[prev + 1],
          dz = rest[k + 2] - rest[prev + 2]
        const along = ax * dx + az * dz
        const c = Math.cos(angle),
          s = Math.sin(angle)
        const push = along * (c - 1) - dy * s
        pos.array[k] = pos.array[prev] + dx + push * ax
        pos.array[k + 1] = pos.array[prev + 1] + dy * c + along * s
        pos.array[k + 2] = pos.array[prev + 2] + dz + push * az
      }
    }
    pos.needsUpdate = true
    sheet.computeVertexNormals()
    return pos.getX(hemPoint) - rest[3 * hemPoint]
  }
}

export function curtains({ patch }, edge) {
  const right = panel(patch, loose, true)
  const left = panel(patch, hanging, false)
  let previous
  return (t) => {
    if (t === previous) return
    previous = t
    edge.value = right(t)
    left(t)
  }
}
