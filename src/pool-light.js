import { CustomBlending, OneFactor, OneMinusSrcColorFactor, ZeroFactor, Vector3, MathUtils } from 'three'
import { sin } from './navigation.js'

// Each pair runs from the waterline to the limit of the reflected light.
// The changing width follows the wet tiles and stops short of the beds.
const sides = [
  [
    [272, 647, 181, 617],
    [415, 573, 422, 489],
    [536, 662, 543, 558],
    [644, 605, 660, 540],
    [818, 721, 924, 715],
    [746, 761, 805, 794],
    [666, 806, 685, 855],
    [594, 847, 594, 926],
    [470, 757, 468, 849],
    [329, 833, 383, 880],
  ],
  [
    [272, 647, 181, 617],
    [362, 717, 261, 706],
    [362, 736, 261, 718],
    [272, 783, 208, 742],
  ],
]

// Blend the incident directions around a corner instead of snapping
// to the nearest edge. Distances here are in the level deck plane.
export function poolDirection(point, result) {
  result.set(0, 0, 0)
  if (point.h !== 0) return
  let reach = 0
  for (const side of sides) {
    for (let i = 1; i < side.length; i++) {
      const [x, y] = side[i - 1]
      const dx = side[i][0] - x, dz = (side[i][1] - y) / sin
      const a = point.x - x, b = (point.y - y) / sin
      const u = MathUtils.clamp((a * dx + b * dz) / (dx * dx + dz * dz), 0, 1)
      const vx = u * dx - a, vz = u * dz - b
      const d = Math.hypot(vx, vz)
      const light = 1 - MathUtils.smoothstep(d, 37, 178)
      result.x += vx * light * light / Math.max(d, 1)
      result.z += vz * light * light / Math.max(d, 1)
      reach = Math.max(reach, light)
    }
  }
  result.normalize().multiplyScalar(reach)
}

export function poolLight(patch, clock) {
  // Slide along each strip in matched pairs. UV.x is distance from the
  // edge, UV.y is height on the two faces of the pillar at the ladders.
  function strip(rows, height) {
    const inner = rows.flatMap(([x, y]) => [x, y])
    const outer = rows.slice().reverse().flatMap(([, , x, y]) => [x, y])
    const mesh = patch('poolReturn', inner.concat(outer), 0x62efff, 1, 0.88, 0, 0)
    const uv = mesh.geometry.attributes.uv
    const indices = []
    for (let i = 0; i < rows.length; i++) {
      const j = 2 * rows.length - 1 - i
      uv.setXY(i, 0, 0)
      uv.setXY(j, 1, height)
      if (i) indices.push(i - 1, j + 1, i, i, j + 1, j)
    }
    mesh.geometry.setIndex(indices)
    Object.assign(mesh.material, {
      stencilFuncMask: 3,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcColorFactor,
      blendSrcAlpha: ZeroFactor,
      blendDstAlpha: OneFactor,
    })
  }
  for (const side of sides) strip(side, 0)
  strip([
    [550, 562, 550, 466],
    [568, 576, 568, 480],
    [589, 565, 589, 469],
  ], 96)
  return { clock, direction: { value: new Vector3() } }
}

// Reuse the same wave phases above and below the waterline. The reflected
// arcs have a broader penumbra and soften further as they climb the wall.
export const poolWaves = `
  float basinFocus(vec2 bed,float t,float spread){
    vec2 bend=sin(bed.yx*1.31+vec2(.34,-.39)*t)+.43*sin(bed*2.18-t*.46);
    vec2 rays=bed+.75*bend;
    float lens=cos(rays.x+t*.34)+cos(rays.y-t*.49)+.48*cos(rays.x+rays.y+.61*t);
    float width=spread+min(.48,fwidth(lens));
    float x=(lens-.34)/width;
    return exp(-x*x)*(spread/width);
  }
  float reflectedWave(vec2 at,float rise,float t){
    vec2 bed=at*vec2(.053,.125)+rise*vec2(.032,-.073);
    float broad=sin(.62*bed.x+.48*bed.y+.8*t)+sin(.55*bed.y-.65*t);
    float arc=basinFocus(bed,t,.23+.002*rise);
    vec2 trail=vec2(bed.x-.67*bed.y,bed.y+.34*bed.x);
    float lace=basinFocus(1.14*trail,-t*.82,.13+.001*rise);
    return .12+.04*broad+(.95+.24*broad)*(arc+.57*lace);
  }
`

export const poolReturn = `
  float reach=1.-smoothstep(.12,1.,p.x);
  float wave=reflectedWave(q+vec2(0.,p.y),p.y,t);
  vec3 stone=paint(q);
  float value=lum(stone);
  // Break the arcs over dark grout and let the open cutaway go dark.
  float wet=.28+.72*smoothstep(.015,.32,value);
  float boundary=smoothstep(0.,25.,.87*q.x+552.-q.y);
  float grit=.88+.22*softNoise(q*vec2(.52,1.12));
  reach*=boundary*grit;
  float lip=1.-smoothstep(.03,.33,p.x);
  float gain=p.y>0.? .68 : .43+.15*lip;
  rgb=tint*reach*wet*gain*wave;
`
