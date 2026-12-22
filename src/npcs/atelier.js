import { fitCoat, garment } from './patterns.js'
import * as T from 'three'
import { Section, pigmentMap } from '../porter-mesh.js'

// Keep draw calls at one per joint. The finish attribute controls response
// to the room lights and the strength of the dry-brush texture.
export function costume({ skin, hair, shoe, light = 0xfff8f0 }) {
  const mat = new T.MeshStandardMaterial({
    map: pigmentMap(),
    color: light,
    vertexColors: true,
    roughness: 1,
    side: T.DoubleSide,
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: T.ReplaceStencilOp,
  })
  mat.userData.actorFinish = 'resident'
  mat.hair = hair
  mat.finishes = new Map([
    [skin, [0.64, 0, 0.23]],
    [hair, [0.57, 0, 0.53]],
    [shoe ?? 0x45252a, [0.39, 0.05, 0.46]],
    [0xf4bd62, [0.28, 0.55, 0.2]],
    [0xf4c573, [0.26, 0.53, 0.16]],
    [0xfffcdf, [0.16, 0, 0]],
  ])
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute vec3 finishKind; varying vec3 surface;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsurface=finishKind;')
    shader.fragmentShader =
      'varying vec3 surface;\n' +
      shader.fragmentShader
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=surface.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=max(0.,surface.y);')
        .replace(
          '#include <map_fragment>',
          `
 diffuseColor.rgb *= mix(vec3(.91),texture2D(map,vMapUv).rgb,surface.z);
 // Bind-space warp and weft stay attached as sleeves fold. Fade each
 // thread before it becomes subpixel at the room camera's distance.
 vec2 yarn = vMapUv * vec2(14.,19.);
 yarn.x += .43*yarn.y;
 vec2 visibility = 1. - smoothstep(vec2(.16),vec2(.49),fwidth(yarn));
 vec2 weave = visibility * cos(6.2831853*yarn);
 // Strand direction comes from the cross sections of each lock. Break
 // up the broad highlight with smaller, filtered groups of filaments.
 float hairWeight=clamp(-surface.y,0.,1.);
 float filaments=vMapUv.x+.32*sin(8.*vMapUv.y+vMapUv.x*.24);
 float low=1.-smoothstep(.18,.48,fwidth(filaments));
 float high=1.-smoothstep(.10,.26,fwidth(filaments));
 float fiber=low*cos(6.2831853*filaments)+.51*high*sin(12.56637*filaments+.72);
 diffuseColor.rgb*=1.+hairWeight*.21*fiber;
 float cloth = smoothstep(.56,.74,surface.z);
 diffuseColor.rgb *= 1. + cloth * (.068*weave.x + .046*weave.y);
 `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
 #ifndef ROOM_LIGHT
 // Neutral studio fill in the standalone costume viewer.
 float edge=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.0);
 outgoingLight+=diffuseColor.rgb*(vec3(.157,.135,.123)+edge*vec3(.42,.34,.26))
                +edge*vec3(.046,.036,.029)*(1.-surface.x);
 outgoingLight+=hairWeight*(.034+.02*fiber)*(.25+edge)*vec3(1.,.82,.65);
 outgoingLight += cloth * edge * (sqrt(diffuseColor.rgb) * vec3(.19,.17,.15))
                  * (1.34 - surface.x);
 #endif
 #include <opaque_fragment>
 `,
        )
  }
  return mat
}
const satin = [0.46, 0, 0.75],
  twill = [0.72, 0, 0.92],
  wool = [0.84, 0, 0.83],
  complexion = [0.63, 0, 0.19],
  eye = [0.32, 0, 0.05]
export function fabricFor(name) {
  return ['Arden', 'Alba', 'Lune', 'Selma'].includes(name)
    ? satin
    : ['Otto', 'Frank', 'Benji', 'Kat', 'Pearl', 'Basil', 'Fern', 'Len', 'Kit', 'Sora', 'Tom'].includes(name)
      ? twill
      : wool
}
export class Tailored extends Section {
  surfaces = []
  loft(c, rows, detail = 22, sculpt) {
    // Remember the cut of the main garment to fit its trim to the chest.
    if (
      (this.name === 'Torso' || this.name === 'Peacoat') &&
      rows[0][0] < 5 &&
      rows.at(-1)[0] >= 29 &&
      !this.pattern
    ) {
      this.pattern = rows
    } else if (!(this.name === 'Torso' && this.parent.userData.profile === 'Lune' && rows[0][0] === -14)) {
      return super.loft(c, rows, detail, sculpt)
    }
    // Textile patterns mix pigments as Colors, just as the portrait does.
    // Classify by garment here, before interpolated colors reach vertex().
    const name = this.parent.userData.profile
    this.fabric = fabricFor(name)
    garment(this, c, rows, detail, sculpt)
    this.fabric = null
  }
  chest(x, y) {
    const rows = this.pattern
    if (!rows) return 9 - 0.027 * x * x
    // Trace the front of the finished cloth at the seam height. This
    // accounts for shoulder darts and waist gathers before adding trim.
    if (this.bandSurface) {
      const { start, grid, cols } = this.bandSurface
      const row = grid.findIndex((r) => r[0] >= y)
      if (row > 0) {
        const f = (y - grid[row - 1][0]) / (grid[row][0] - grid[row - 1][0])
        const v = this.vertices
        let prevX = 0,
          prevZ = 0
        for (let j = 0; j <= cols / 4; j++) {
          const k = start + 3 * (row * cols + (x < 0 && j ? cols - j : j))
          const px = T.MathUtils.lerp(v[k - 3 * cols], v[k], f),
            pz = T.MathUtils.lerp(v[k + 2 - 3 * cols], v[k + 2], f)
          if (j && Math.abs(px) >= Math.abs(x) && px !== prevX)
            return T.MathUtils.lerp(prevZ, pz, (x - prevX) / (px - prevX)) + 0.1
          prevX = px
          prevZ = pz
        }
      }
    }
    const i = Math.max(
      1,
      rows.findIndex((row) => row[0] >= Math.min(rows.at(-1)[0], y)),
    )
    const a = rows[i - 1],
      b = rows[i],
      u = T.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1)
    const depth = ([, w, d, z = 0]) => z + d * Math.sqrt(Math.max(0.02, 1 - (x / w) ** 2))
    return T.MathUtils.lerp(depth(a), depth(b), u) + 0.18
  }
  vertex(c, ...args) {
    this.surfaces.push(
      ...(this.fabric ??
        this.material.finishes.get(c) ??
        (c?.isColor ? complexion : this.name.startsWith('Eye') ? eye : wool)),
    )
    return super.vertex(c, ...args)
  }
  // A flat end should never pull the normals of a rounded brim, cuff or sole.
  grid(rows, cols, point, wrap = true, cap = false) {
    const first = this.vertices.length / 3
    super.grid(rows, cols, point, wrap, false)
    // Retain the longitudinal parameter of lofted hair and facial hair,
    // which may be curved, braided, swept or rolled into a chignon.
    if (this.userData.faceCount && this.surfaces[first * 3] === 0.57) {
      this.locks ??= []
      this.locks.push([first, rows, cols])
    }
    if (!cap) return
    for (const top of [false, true]) {
      const offset = first + (top ? (rows - 1) * cols : 0)
      const b = this.vertices.length / 3
      for (let i = offset * 3; i < (offset + cols) * 3; i++) {
        this.vertices.push(this.vertices[i])
        this.pigment.push(this.pigment[i])
        this.surfaces.push(this.surfaces[i])
      }
      for (let i = 1; i < cols - 1; i++) this.triangles.push(b, b + i + Number(!top), b + i + Number(top))
    }
  }
  finish() {
    this.bandSurface = null
    if (this.pattern) fitCoat(this, this.parent.userData.profile)
    this.geometry.setAttribute('finishKind', new T.Float32BufferAttribute(this.surfaces, 3))
    this.surfaces = null
    super.finish()
    if (this.locks) {
      const { uv, finishKind } = this.geometry.attributes
      for (const [start, rows, cols] of this.locks) {
        const density = cols > 20 ? 116 : cols > 10 ? 39 : 13
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const index = start + j * cols + i
            finishKind.setY(index, -1)
            uv.setXY(
              index,
              (i * density) / cols + 0.37 * Math.sin(start) + 0.63 * Math.sin((j / rows) * 3 + i * 0.31),
              j / rows,
            )
          }
      }
      this.locks = null
    }
    if (
      this.name === 'Torso' ||
      this.name === 'Peacoat' ||
      this.children.some((m) => m.name.startsWith('Eye'))
    )
      bakeCreases(this.geometry)
  }
}

// Bake a small, view-independent contact shadow under collars, rims,
// locks and buttons once, when the resident enters the room. Project
// the points along several light directions; only count blockers on
// the outward side of each vertex so smooth convex areas stay lit.
function bakeCreases(geometry) {
  const { position, normal, color } = geometry.attributes
  const n = position.count,
    depth = new Float32Array(128 * 128)
  const ids = new Uint16Array(n),
    z = new Float32Array(n),
    total = new Float32Array(n),
    hidden = new Float32Array(n)
  const p = position.array,
    norm = normal.array
  for (let pass = 0; pass < 14; pass++) {
    const a = 2.39996 * pass,
      dy = 1 - (pass + 0.5) / 7,
      r = Math.sqrt(1 - dy * dy),
      u = Math.sin(a),
      v = Math.cos(a),
      dx = r * u,
      dz = r * v
    depth.fill(-Infinity)
    for (let i = 0; i < n; i++) {
      const j = i * 3
      const h = (64 + Math.floor((p[j] * v - p[j + 2] * u) * 1.62)) & 127
      const k = (64 + Math.floor((r * p[j + 1] - dy * (p[j] * u + p[j + 2] * v)) * 1.62)) & 127
      const id = h + k * 128
      ids[i] = id
      z[i] = dx * p[j] + dy * p[j + 1] + dz * p[j + 2]
      depth[id] = Math.max(depth[id], z[i])
    }
    for (let i = 0; i < n; i++) {
      const j = 3 * i,
        facing = dx * norm[j] + dy * norm[j + 1] + dz * norm[j + 2]
      if (facing < 0.14) continue
      total[i] += facing
      const gap = depth[ids[i]] - z[i]
      if (gap > 0.56 / facing) hidden[i] += facing * Math.min(1, 4 / gap)
    }
  }
  for (let i = 0; i < n; i++) {
    const ao = 1 - (0.59 * hidden[i]) / Math.max(1, total[i])
    for (let j = i * 3; j < 3 * i + 3; j++) color.array[j] *= ao
  }
}
