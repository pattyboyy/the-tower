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
    160, 232, 282, 52, 375, 90, 430, 171, 423, 234, 343, 257, 218, 312, 161, 314,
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
  // A little hooded light clips onto the sloping music rack. Work
  // along the painted rail, with the posts leaning back with the wood.
  vec2 d=q-vec2(302.4,227.8);
  float v=d.y+.435*d.x;
  float u=d.x-.24*v;
  if(abs(u)<43. && v>-13. && v<42.){
    float x=abs(u);
    float spill=bell(u/(17.+.37*max(v,0.)))*bell((v-10.)*.057);
    float down=smoothstep(-1.,4.,v)*(1.-smoothstep(27.,41.,v));
    vec3 warm=vec3(1.,.58,.19);
    float grain=noiseAt(q*.71)-.5;
    vec3 lit=base+warm*spill*down*(.013+1.19*lum(base))*(1.+.22*grain);
    float pin=abs(x-8.65);
    lit*=1.-.36*bell(pin*.53)*bell((v-12.)*.41);
    float stem=(1.-smoothstep(.52,1.,pin))*smoothstep(0.,2.,v)*(1.-smoothstep(11.,13.,v));
    float foot=1.-smoothstep(1.,1.5,length(vec2(pin*.6,v-12.)));
    lit=mix(lit,vec3(.14,.082,.054)+warm*.63*bell((x-8.98)*3.),max(stem,foot));
    float tip=max(0.,x-17.5);
    float shade=1.-smoothstep(2.75,3.6,length(vec2(tip,v)));
    float seam=bell((x-16.2)*1.8);
    float shine=bell((v+1.5)*1.21)*(.46+.54*bell((u+7.)*.12));
    vec3 brass=vec3(.14,.104,.07)+warm*(.12*grain+.67*shine+.44*seam);
    brass+=vec3(.13,.18,.16)*bell((v+.24)*1.52)*bell(u*.061);
    brass+=vec3(.43,.31,.13)*bell((v-.82)*4.);
    float stud=length(vec2(x-18.49,v+.11));
    brass=mix(brass,vec3(.79,.55,.28),1.-smoothstep(.42,.85,stud));
    brass+=tint*.22*bell((u-12.*iceSweep)*.22)*bell((v+2.)*1.45);
    lit=mix(lit,brass,shade);
    float bulb=1.-smoothstep(0.73,1.28,length(vec2(max(x-15.,0.),v-2.33)));
    lit=mix(lit,vec3(1.,.89,.63)+grain*.045,bulb);
    lit+=warm*.205*bell((v-3.)*.24)*bell(u*.055);
    float edgeFade=(1.-smoothstep(31.,42.,x))*smoothstep(-12.,-5.,v)*(1.-smoothstep(31.,41.,v));
    rgb=mix(mix(base,rgb,a),lit,edgeFade);
    a=max(a,edgeFade);
  }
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
