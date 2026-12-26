import { Vector3 } from 'three'
import { cos } from '../navigation.js'
import { floorStrokes } from './floor-strokes.js'

// The reflection stays with the floor grain as the dancers turn. The
// chair backs at the near edge of the inlay are part of the painting.
const varnish = `
  vec2 q=floorPoint*vec2(1.,.425)+vec2(512.,700.);
  vec2 uv=vec2(q.x/800.,1.-q.y/(1600./3.));
  vec3 paint=texture2D(plate,uv).rgb;
  vec3 soft=textureLod(plate,uv,4.6).rgb;
  float grain=dot(paint-soft,vec3(.53,.36,.11));
  vec2 p=st+vec2(.62,-.21)*clamp(grain,-.19,.19);
  p.x*=.79+.21*abs(p.x);
  float coverage=1.-smoothstep(.028,1.,dot(p,p));
  float edge=1.-smoothstep(408.,432.,q.y+.27*max(0.,q.x-420.));
  float polish=clamp(.73+1.81*grain,.29,1.)*smoothstep(.035,.25,paint.r);
  gl_FragColor=vec4(ink.rgb,ink.a*coverage*edge*polish);
`

const navy = [0.007, 0.014, 0.032], shoe = [0.021, 0.008, 0.008]
const red = [0.27, 0.012, 0.016], fold = [0.084, 0.006, 0.016], gold = [0.84, 0.37, 0.048]

// Sample the original hem indices while the garment is still on the
// cutting table. Read those same vertices after its cloth pass each frame.
export function parquetReflection({ root, body, limbs }, gown) {
  const count = gown ? 32 : 0
  const hem = []
  if (gown) {
    const { start, grid, cols } = body.bandSurface
    const border = grid.findIndex(([y]) => y >= grid[0][0] + 5.72)
    const flare = grid.findIndex(([y]) => y >= -15)
    for (let i = 0; i < count; i++) {
      const edge = start / 3 + Math.floor(cols * i / count)
      // Match the ten ridges sculpted into the lower skirt.
      const shade = Math.sin(20 * Math.PI * i / count + 0.032 * grid[0][0]) > 0 ? red : fold
      hem.push([edge, edge + border * cols, edge + flare * cols, shade])
    }
  }
  const { begin, project, transform, stroke, end } = floorStrokes(
    root, 1 + limbs.length * 4 + 2 * count, 'Waltz reflection', varnish, root.parent.userData.parquet,
  )
  const a = new Vector3(), b = new Vector3()
  return () => {
    begin()
    stroke(project(a, body), project(b, body, 17), 17, gown ? red : navy, 0.31)
    for (const { thigh, calf, foot } of limbs) {
      stroke(project(a, thigh), project(b, calf), 8, gown ? fold : navy, 0.37)
      stroke(project(a, calf), project(b, foot, 3), 7.28, gown ? fold : navy, 0.44)
      stroke(project(a, foot, -0.5, -3), project(b, foot, -1, 8), 6, gown ? gold : shoe, 0.74)
      stroke(project(a, foot, -4.7, -4), project(b, foot, -4.7, 10), 3.94, shoe, 0.88)
    }
    const vertices = body.geometry.attributes.position
    for (const [edge, border, flare, shade] of hem) {
      transform(a.fromBufferAttribute(vertices, edge), body)
      transform(b.fromBufferAttribute(vertices, flare), body)
      const near = a.z - a.y * cos
      const strength = Math.min(1, Math.max(0, 0.72 + near * 0.035))
      stroke(a, b, 6.7, shade, 0.21 * strength)
      transform(b.fromBufferAttribute(vertices, border), body)
      stroke(a, b, 2.15, gold, 0.35 * strength)
    }
    end()
  }
}
