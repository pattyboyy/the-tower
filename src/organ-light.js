import { Vector2, Vector3 } from 'three'
import { sin } from './navigation.js'
import { rinkSweep } from './glissade.js'

// The gallery and the cafe look onto the same rink. The gallery windows
// are low, so the sweep reaches the boots before it climbs the coat.
const rayX = -0.92
const rayY = 0.425

export function loftLight(scene, { patch, rect }) {
  const sweep = { value: 0 }
  const glass = patch('loftGlass', rect(520, 292, 195, 82, 40), 0x9ceaff, 1)
  const pipes = patch('loftPipes', [
    160, 232, 282, 52, 375, 90, 430, 171, 423, 234, 343, 222, 218, 281, 161, 314,
  ], 0x74d3ff, 1)
  pipes.material.uniforms.iceSweep = sweep
  // Bound the draw to the oblique footprint, with room for the soft edges.
  const boards = patch('loftBoards', [428, 296, 628, 380, 476, 451, 276, 367], 0x8bdcfb, 1)
  Object.assign(boards.material, { stencilFuncMask: 5, stencilRef: 4 })
  const joints = Array.from({ length: 5 }, () => new Vector2())
  glass.material.uniforms.iceSweep = boards.material.uniforms.iceSweep = sweep
  boards.material.uniforms.loftBody = { value: joints }
  const boots = scene.getObjectsByProperty('name', 'Boot')
  const head = scene.getObjectByName('Elias')
  const sample = new Vector3()
  function cast(joint, y, target) {
    sample.set(0, y, 0).applyMatrix4(joint.matrixWorld)
    target.set(512 + sample.x + rayX * sample.y, 700 + sin * sample.z + rayY * sample.y)
  }
  return {
    sweep,
    update(time, p) {
      sweep.value = rinkSweep(time)
      if (head) {
        head.updateWorldMatrix(true, false)
        cast(head.parent, -8, joints[0])
        cast(head.parent, 24, joints[1])
        cast(head, 7, joints[2])
      } else {
        for (let i = 0; i < 3; i++) joints[i].set(p.x + rayX * (24 + i * 29), p.y + rayY * (24 + i * 29))
      }
      for (let i = 0; i < 2; i++) {
        if (boots[i]) {
          boots[i].updateWorldMatrix(true, false)
          cast(boots[i], -3, joints[i + 3])
        } else joints[i + 3].set(p.x + (i ? 4 : -4), p.y)
      }
    },
  }
}

// Invert the floor projection to recover the distance along the sill
// and the height of the incoming ray. Project every coat vertex back
// down the same ray so a bar crosses a moving sleeve without slipping.
export const loftProjection = `
uniform float iceSweep;
const vec2 loftRay=vec2(${rayX},${rayY});
float loftBeam(float u){
  float d=(u-61.*iceSweep)*.025;
  return .19+.76*exp(-d*d)+.36*exp(-7.*d*d);
}
float loftBars(float u){
  return abs(mod(u+16.,30.)-15.);
}
vec2 loftPane(vec2 at){
  vec2 d=at-vec2(520.,342.);
  float h=(d.y-.416*d.x)/(loftRay.y-.416*loftRay.x);
  float u=d.x-loftRay.x*h;
  float edge=smoothstep(2.,14.,h)*(1.-smoothstep(107.,150.,h));
  edge*=smoothstep(-89.,-68.,u)*(1.-smoothstep(68.,84.,u));
  float penumbra=smoothstep(0.,120.,h);
  float gap=smoothstep(.8,4.9+4.*penumbra,loftBars(u-3.+.044*h));
  float light=edge*loftBeam(u);
  return light*vec2(.08+.92*gap,1.-gap);
}
`

export function loftUniforms(kind) {
  if (kind === 'loftBoards') return loftProjection + 'uniform vec2 loftBody[5];\n'
  if (kind === 'loftGlass') return loftProjection
  if (kind === 'loftPipes') return 'uniform float iceSweep;\n'
  return ''
}

export const loftGlass = `
  vec3 base=paint(q);
  float v=q.y-267.-.416*(q.x-520.);
  float u=q.x-520.-.16*v;
  // The last pane turns the corner. Its sill climbs towards the door.
  float mullion=loftBars(max(-76.,u));
  float pane=smoothstep(.2,2.7,mullion);
  pane*=smoothstep(433.,437.,q.x)*(1.-smoothstep(592.,594.,q.x-.33*v));
  float sill=52.-.83*max(0.,q.x-586.);
  pane*=smoothstep(.2,3.2,v)*(1.-smoothstep(sill-4.,sill,v));
  float ice=loftBeam(u);
  float haze=softNoise(q*.27)+.45*softNoise(q*.7);
  float rim=bell((mullion-3.)*.67);
  float frost=smoothstep(.55,1.12,haze)*smoothstep(10.,27.,abs(v-27.));
  float glare=bell((u-61.*iceSweep+2.*haze)*.114);
  rgb=expose(base*vec3(.67,.78,.92),tint,ice*(1.03+.48*frost)+.61*glare,.12);
  rgb+=tint*(.15*rim+.09*frost)*ice;
  a=fade*pane*smoothstep(.16,.36,lum(base));
`

// Catch the moving window in the existing polished strips. The low
// end of the fan is in shadow behind the stops and music stand.
export const loftPipes = `
  vec3 base=paint(q);
  float strip=smoothstep(.16,.56,lum(base));
  float height=307.-q.y;
  float along=q.x-284.-(.12+.44*iceSweep)*height;
  float band=bell(along*.027)+.79*bell(along*.114);
  float arch=q.y+.436*(q.x-284.);
  float cut=1.-smoothstep(206.,237.,arch);
  float rim=bell((arch-172.)*.036);
  vec3 sheen=expose(base,tint,1.36*band,.21);
  rgb=mix(sheen,vec3(.70,.92,1.),.42*rim);
  a=strip*cut*min(.83,.7*band);
`

export const loftBoards = `
  vec2 pane=loftPane(q);
  vec3 base=paint(q);
  vec2 scale=vec2(1.,1.55);
  float gap=length((q-loftBody[2])*scale)-10.;
  for(int i=0;i<3;i++){
    vec2 foot=i==0?loftBody[1]:loftBody[i+2];
    vec2 limb=(loftBody[0]-foot)*scale;
    vec2 delta=(q-foot)*scale;
    float t=clamp(dot(delta,limb)/max(1.,dot(limb,limb)),0.,1.);
    float w=i==0?mix(12.,15.,t):mix(3.2,6.4,t);
    gap=min(gap,length(delta-t*limb)-w);
  }
  float grain=noiseAt(vec2(q.x*.7,(q.y+.416*q.x)*2.));
  float shade=1.-smoothstep(-1.,6.,gap+1.4*(grain-.5));
  float sheen=smoothstep(.18,.92,grain+.67*lum(base));
  float polish=.52+.48*sheen;
  vec3 lit=expose(base,tint,1.28*pane.x*polish,.115);
  rgb=mix(lit,base*vec3(.48,.52,.61),max(shade,.7*pane.y));
  a=fade*min(1.,(pane.x+pane.y)*3.);
`

export const loftCoat = `
  vec2 pane=loftPane(floorPt+actorWorld.y*loftRay);
  vec3 rinkDir=normalize(vec3(-loftRay.x,1.,-loftRay.y/${sin}));
  float rinkFacing=smoothstep(-.44,.53,dot(n,rinkDir));
  color*=1.-.23*pane.y;
  color+=vec3(.38,.79,1.)*pane.x*(7.2*response(n,viewRay,rinkDir,base,finish,rim)
    +2.5*rim*rinkFacing*sqrt(base)+.16*base);
`
