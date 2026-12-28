import { Vector2, DynamicDrawUsage, CustomBlending, OneFactor, OneMinusSrcColorFactor, ZeroFactor, Vector3, MathUtils } from 'three'
import { depth, inside, sin } from './navigation.js'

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

// A taper on the little table under the gallery. Reuse the room's warm
// lamp for the spill, so the coat and the flame follow the same flicker.
function tableCandle(patch, lamp, clock) {
  const light = patch('poolCandle', [450, 415, 541, 415, 541, 564, 450, 564], 0xffae60, 1, 1, 0, 0)
  const { uniforms } = light.material
  const draft = { value: 0 }
  uniforms.draft = draft
  uniforms.candle = lamp.intensity
  lamp.style = (t) =>
    1.02 +
    0.13 * Math.sin(6.8 * t + Math.sin(1.83 * t)) +
    0.084 * Math.sin(13.4 * t) +
    0.054 * Math.cos(19.1 * t) -
    0.26 * Math.abs(draft.value)

  let last, x, onDeck
  return (p, reduced) => {
    const dt = clock.value - last
    if (!reduced && dt > 0) {
      const speed = MathUtils.clamp((p.x - x) / (82 * dt), -1, 1)
      const distance = ((p.x - 489) / 52) ** 2 + ((p.y - 501) / 59) ** 2
      const gust = onDeck && p.h === 0 && dt < 0.6 ? speed * Math.exp(-distance) : 0
      const rate = Math.abs(gust) > Math.abs(draft.value) ? 9 : 3.6
      draft.value += (gust - draft.value) * (1 - Math.exp(-rate * dt))
    }
    last = clock.value
    onDeck = p.h === 0
    x = p.x
  }
}

export const poolCandle = `
  // Sample the painted tip along its curve, pinning the base to the wax.
  vec2 d=q-vec2(488.7,455.7);
  float heat=candle*3.84;
  float flutter=.38*sin(t*5.7+.9*sin(t*2.8))+.19*sin(t*11.2);
  float lean=flutter+3.8*draft;
  float rise=smoothstep(.05,5.9,-d.y);
  vec2 flame=d-vec2(lean*rise,-(heat-.69)*2.46*rise);
  flame.x*=1.+.81*rise*rise*(1.-smoothstep(1.,3.2,abs(flame.x)));
  float zone=(1.-smoothstep(4.,7.,abs(d.y+3.)))*(1.-smoothstep(2.,4.,abs(flame.x)));
  vec3 b=paint(q+(flame-d)*zone);
  vec2 fire=flame+vec2(0.,2.);
  float core=bell(length(fire*vec2(.82,.34)));
  float air=bell(length((d-vec2(.58*lean,-2.))*vec2(.088,.077)));
  float face=bell(length((d-vec2(5.,3.))*vec2(.035,.032)));
  float wall=smoothstep(462.,467.,q.x)*(1.-smoothstep(479.,498.,q.y));
  float warm=heat*(.52*air+.34*face*wall);
  vec3 spill=expose(b,vec3(1.,.44,.12),warm,.24);
  rgb=mix(spill,vec3(1.,.95,.66),.94*core);
  a=fade*max(zone,smoothstep(.001,.068,warm));

  // Light scatters on the rough tiles beneath the round table.
  if(d.y>43.){
    float wet=smoothstep(.03,.19,lum(b));
    float grit=softNoise(q*vec2(.86,2.13));
    vec2 ray=vec2(d.x-.42*lean+2.4*(grit-.5),d.y-76.);
    float streak=bell(length(ray*vec2(.26,.064)))+.39*bell(length(ray*vec2(.083,.053)));
    float sheen=streak*wet*heat*(.16+.97*grit);
    rgb=expose(b,vec3(1.,.45,.16),2.44*sheen,.24);
    a=fade*smoothstep(43.,54.,d.y)*smoothstep(0.,.045,sheen);
  }
`

export function poolLight(fx, clock, lamp, scale) {
  const { patch } = fx
  // The light under the window reaches both the visitor and the wet tile.
  fx.lamp(339, 479, 148, 0xff9946, 0.62, 'warm', 'poolReading', [
    239, 426, 407, 426, 407, 578, 239, 578,
  ])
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
  const beds = fx.quadBatch('poolLoungers', [
    fx.rect(725, 881, 122, 92),
    fx.rect(866, 795, 156, 128),
  ], 0x91eaff, 1, 0.88)
  beds.material.stencilFuncMask = 3
  // The winter garden is on the dry side of the glass. Inset from the
  // painted mullions and leave out the panes behind the foreground leaves.
  const panes = fx.quadBatch('poolGlass', [
    [157.6, 409.7, 196.1, 393.9, 199.2, 447.9, 159.5, 466.7],
    [204.6, 389.3, 234.3, 376.6, 236.2, 432.1, 206.5, 445.9],
    [236.6, 375.4, 265.5, 361.5, 267.8, 417.4, 238.1, 430.9],
    [273.2, 359.2, 312.1, 341.5, 314.1, 395.8, 275.5, 413.9],
    [315.6, 339.9, 356.1, 321.8, 357.6, 376.2, 316.8, 395.1],
    [208.5, 447.9, 237, 434, 239.7, 499.1, 210, 513.4],
    [238.5, 433.2, 268.2, 419.3, 270.5, 484.1, 241.2, 498.3],
    [275.9, 416.3, 314.4, 398.5, 316.4, 461.3, 278.2, 480.2],
  ], 0xb3e1eb, 1, 0.88)
  panes.material.stencilFuncMask = 3
  // Separate integer bands keep each pane's timing constant across both triangles.
  const uv = panes.geometry.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + 2 * Math.floor(i / 4))
  return {
    clock,
    direction: { value: new Vector3() },
    candle: tableCandle(patch, lamp, clock),
    prints: deckPrints(fx, scale),
  }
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

// The contact recorded by the walk is two units forward of the ankle.
// Centre both pads on that same contact, using the dimensions of the boot.
const printCount = 12
const lifetime = 4.6
export const printUniforms = `uniform vec2 impressions[${printCount}];\n`
export const poolPrint = `
  float slot=floor(p.x*.5+.25);
  vec2 mark=impressions[int(slot)];
  float age=time-mark.x;
  if(age<0.||age>=${lifetime})discard;
  vec2 boot=vec2(p.x-2.*slot,p.y)*vec2(12.,24.)-vec2(6.,10.);
  // Water bridges the two pads at the arch, with a squarer heel
  // and a narrow highlight along one side of the welt.
  vec2 tip=abs(boot-vec2(0.,6.14))-vec2(.74,1.53);
  vec2 back=abs(boot+vec2(0.,3.71))-vec2(1.54,1.84);
  float toe=length(max(vec2(0.),tip))/3.69;
  float heel=length(max(vec2(0.),back))/2.47;
  float grit=noiseAt(q*1.84);
  float arch=length((boot-vec2(0.,.76))/vec2(3.12,3.85));
  float edge=min(min(toe,heel),arch)+.16*(grit-.5);
  float film=1.-smoothstep(.8,1.12,edge);
  float ridges=.5+.5*cos(3.14*(boot.y+.46*abs(boot.x)));
  float rim=bell((edge-1.)*6.);
  vec3 tile=paint(q);
  float wet=mark.y*(1.-smoothstep(.56,${lifetime},age));
  float tread=smoothstep(.15,1.04,abs(boot.y-.77));
  float glint=(.09+.39*grit)*smoothstep(-2.8,4.4,boot.x-.26*boot.y);
  rgb=tile*(.82-tread*(.61-.19*grit-.28*ridges))+tint*rim*glint;
  a=wet*max(film,.81*rim);
`

function deckPrints(fx, scale) {
  const ray = new Vector3()
  return wetPrints(fx, scale, (contact) => {
    poolDirection(contact, ray)
    const wet = ray.length()
    return wet < 0.08 || inside(poolRug, contact.x, contact.y) ? 0 : Math.sqrt(wet)
  }, 0x9beaff)
}

// One reusable batch per wet floor. Exclude actors, open water and
// exposed edges of the cutaway with the combined floor and water stencil.
export function wetPrints({ quadBatch, rect }, scale, transfer, tint) {
  const mesh = quadBatch('poolPrint', Array(printCount).fill(rect(512, 700, 1, 1)), tint, 1)
  mesh.frustumCulled = false
  mesh.material.stencilFuncMask = 7
  mesh.material.stencilRef = 4
  const { position, uv } = mesh.geometry.attributes
  position.setUsage(DynamicDrawUsage)
  const impressions = Array.from({ length: printCount }, () => new Vector2(-100, 0))
  mesh.material.uniforms.impressions = { value: impressions }
  // Each quad occupies a separate unit interval with a gap between slots.
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + 2 * Math.floor(i / 4))
  let last,
    next = 0,
    until = 0
  mesh.visible = false
  return (t, contact, reduced) => {
    if (reduced && mesh.visible) {
      for (const mark of impressions) mark.y = 0
      until = 0
    }
    mesh.visible = t < until
    if (!contact || contact === last) return
    last = contact
    if (reduced || contact.h !== 0) return
    const wet = transfer(contact, t)
    if (!wet) return
    const c = Math.cos(contact.yaw ?? 0),
      s = Math.sin(contact.yaw ?? 0)
    const z = depth(contact)
    for (let j = 0; j < 4; j++) {
      const u = (j === 1 || j === 2 ? 6 : -6) * scale
      const v = (j > 1 ? 14 : -10) * scale
      position.setXYZ(next * 4 + j, contact.x - 512 + c * u + s * v, 0, z + c * v - s * u)
    }
    position.needsUpdate = true
    impressions[next].set(t, wet)
    next = (next + 1) % printCount
    until = t + lifetime
    mesh.visible = true
  }
}
const poolRug = [647, 515, 695, 495, 799, 562, 734, 590]

export const poolReading = `
  vec3 b=paint(q);
  float value=lum(b);
  vec2 d=q-vec2(339.,479.);
  // A silk shade on a short brass stand. Separate the throat from the shade
  // so the light widens on the book and falls away under the table.
  float globe=bell(length(d*vec2(.122,.144)));
  float silk=bell(length(d*vec2(.054,.061)));
  float beam=bell(d.x/(6.+max(0.,.73*d.y)))*bell((d.y-13.)*.086);
  float tabletop=smoothstep(.13,.52,value);
  float grainLight=softNoise(q*vec2(.93,1.82));
  float shade=3.1*globe+.94*silk+2.7*beam*tabletop;
  float arm=bell(length(vec2((d.x+44.)*.028,(d.y+.46*d.x-2.)*.053)));
  float cushion=arm*smoothstep(.14,.58,value)*(.87+.24*grainLight);
  // Stretch the reflected shade down the wet floor, broken by grout.
  float wet=smoothstep(28.,43.,d.y)*smoothstep(.09,.48,value);
  vec2 v=vec2(d.x+3.6*(grainLight-.5),d.y-60.);
  float streak=bell(length(v*vec2(.137,.061)))+.51*bell(length(v*vec2(.038,.048)));
  float shine=streak*wet*(.15+1.76*grainLight);
  float halo=bell(length(d*vec2(.027,.029)));
  float energy=shade+1.63*cushion+2.*shine+.58*halo;
  rgb=expose(b,vec3(1.,.43,.093),energy,.23);
  float warmth=1.-exp(-(.45*shade+.87*cushion+1.16*shine+.64*halo));
  rgb*=mix(vec3(1.),vec3(1.,.86,.53),warmth);
  rgb+=globe*vec3(.32,.26,.21);
  a=fade*smoothstep(0.,.052,energy);
`

export const poolGlass = `
  float pane=floor(.5*p.x);
  vec2 u=vec2(p.x-2.*pane,p.y);
  vec3 b=paint(q);
  // Warm reflections from the reading lamp only reach the lower panes.
  float lamp=bell(length((q-vec2(301.,477.))*vec2(.014,.018)));
  vec3 gleam=mix(tint,vec3(1.,.85,.56),lamp);
  vec2 border=vec2(edge(u.x),edge(u.y));
  float rim=min(border.x,border.y);
  float film=cloud(q*vec2(.066,.048));
  float speck=softNoise(q*vec2(1.48,1.25));
  float cold=1.-smoothstep(.08,.73,length(border*vec2(.71,.8))+.77*(film-.5));
  float veil=(.12+.91*cold+.41*u.y*u.y)*(.35+1.15*film)*(.62+.67*speck);
  float sheen=0.;
  float trails=0.;
  // The first bead to break loose clears a path for the next.
  for(int i=0;i<3;i++){
    float seed=pane*19.+float(i)*6.+1.;
    float h=hash(seed);
    float progress=fract((.05+.063*h)*t+hash(seed+1.));
    float start=.07+.43*hash(seed+2.);
    // Surface tension holds the drop briefly partway down.
    float distanceRun=.56*smoothstep(.09,.43,progress)+.44*smoothstep(.49,.83,progress);
    float y=mix(start,1.03,distanceRun);
    float x=.089+.822*hash(seed+4.);
    float dx=36.*(u.x-x)+.34*sin(13.*u.y+seed)+.52*(film-.5);
    float dy=(u.y-y)*56.;
    float live=(.52+.48*h)*smoothstep(.0,.12,progress)*(1.-smoothstep(.81,1.,progress));
    float wake=smoothstep(start-.04,start+.04,u.y)*(1.-smoothstep(-.7,.6,dy))*live;
    trails=max(trails,wake*bell(dx*1.06));
    sheen+=wake*(.078+.147*speck)*bell((dx-.45)*2.44);
    sheen+=live*(.96*bell(length(vec2(dx-.21,dy-.43)*vec2(1.93,1.71)))
      -.15*bell(length(vec2(dx,dy+.27)*vec2(1.6,.91))));
  }
  float dew=smoothstep(.775,.98,speck)*(.24+.76*cold)*(1.-trails);
  float light=.75+.25*sin(7.*u.x+1.6*t+.071*q.y);
  rgb=mix(b,gleam,clamp(veil*(.3+.098*light)*(1.-trails),0.,.65));
  rgb+=gleam*(.31*dew+.96*sheen);
  a=smoothstep(0.,.075,rim);
`

export const poolLoungers = `
  vec3 b=paint(q);
  float value=lum(b);
  // The raised end of each cushion turns the reflected arcs back up.
  bool nearBed=q.x<787.;
  vec2 d=q-(nearBed?vec2(709.,853.):vec2(855.,746.));
  float head=smoothstep(24.,53.,d.x+.5*d.y);
  float h=19.+head*13.;
  float fold=0.;
  float margin;
  if(nearBed){
    float back=d.y-max(-.72*d.x,.51*d.x);
    float front=min(47.+.68*d.x,80.-.74*d.x)-d.y;
    margin=min(back,front);
    // Let the bright towel take more light than the dark stripes.
    fold=smoothstep(.115,.23,value);
    h+=4.*fold+3.*sin(d.x*.22+d.y*.13)*fold;
  }else{
    float back=d.y-max(-.68*d.x,min(.5*d.x,24.));
    float front=min(37.+.48*d.x,68.-.50*d.x)-d.y;
    margin=min(back,front);
  }
  float wave=reflectedWave(q+vec2(0.,h),h,t);
  float bed=smoothstep(-1.,2.,margin)*smoothstep(.04,.19,value);
  float nap=.89+.19*softNoise(q*vec2(1.3,2.1));
  float cool=bed*nap*(.36+1.06*wave)*((nearBed ? .74 : .63)+.43*fold);
  rgb=expose(b,tint,cool,.13);
  float coverage=bed;
  if(!nearBed){
    // Amber glass and a narrow pool of light on the round table.
    vec2 v=q-vec2(883.,805.);
    float flame=.91+.09*sin(5.3*t+.65*sin(t*2.4))+.06*sin(11.6*t);
    float core=bell(length(v*vec2(.5,.32)));
    float globe=bell(length(v*.093));
    float table=1.-smoothstep(.88,1.04,length((v-vec2(-1.,7.))*vec2(.082,.119)));
    float rug=bell(length((v-vec2(-24.,14.))*vec2(.034,.06)));
    // Keep the legs dark and catch a sliver of light on the welt.
    float seam=bell((d.y-37.-.48*d.x)*.6)*bell((d.x-19.)*.052);
    float grainLight=.84+.27*softNoise(q*vec2(.68,1.5));
    float scatter=rug*grainLight*smoothstep(.06,.27,value);
    float warm=(1.22*globe+1.38*table+1.32*scatter+1.17*seam)*flame;
    rgb=expose(rgb,vec3(1.,.39,.085),warm,.28);
    rgb=mix(rgb,vec3(1.,.97,.71),core*flame);
    coverage=max(coverage,smoothstep(.001,.08,warm));
  }
  a=coverage*fade;
`
