import { Vector2, Vector3 } from 'three'
import { neighbors } from './cues.js'
import { sin } from './navigation.js'

// The playable floor starts several boards out from the wall. Clip the
// spill against each painted threshold instead, keeping the actor stencil.
export function eastLights(scene, { patch, windowLight }, pane) {
  const feet = [new Vector2(), new Vector2()]
  const boots = scene.getObjectsByProperty('name', 'Boot')
  const sample = new Vector3()
  const amber = 0xffb45d
  const doors = []
  const power = 0.35
  for (const [i, [x, start]] of neighbors.residential.entries()) {
    const y = [327, 246, 201, 154][i]
    // Follow the diverging edges to keep the fragment work on the boards.
    const boards = [x - 7, y - 1.3, x + 30, y - 15.7, x + 112, y + 5.2, x + 28, y + 38]
    const pool = patch('eastSill', boards, amber, 1)
    const { uniforms } = pool.material
    uniforms.sill = { value: new Vector2(x, y) }
    uniforms.feet = { value: feet }
    const beam = windowLight(x + 11, y - 7, x + 65, y + 16, 24, 55, amber, power)
    beam.modulated = true
    const steps = new Vector2()
    uniforms.steps = { value: steps }
    doors.push({ start, speaker: x === 339, beam, steps, param: uniforms.param })
  }
  // The open nursery and the wet window bracket the warm pools.
  windowLight(243, 260, 309, 331, 31, 86, amber, 0.32)
  const blue = 0x90dbff
  const transom = windowLight(725, 59, 618, 214, 53, 124, blue, 0.39)
  const glass = patch('eastGlass', [641, 134, 728, 168, 657, 231, 569, 197], blue, 0.8)
  Object.assign(glass.material, { stencilFuncMask: 5, stencilRef: 4 })

  pane.material.defines = { EAST_RAIN: 1 }
  const sky = pane.material.uniforms.param
  glass.material.uniforms.param = sky
  const cycle = patch('eastCycle', [499, 146, 572, 118, 572, 171, 499, 199], 0xb2e3ff, 1)
  cycle.material.uniforms.param = sky
  patch('paperSun', [226, 269, 244, 269, 244, 301, 226, 301], 0xe4a853, 1, 1, 0, 0)
  transom.modulated = true

  return (time, p, occupancy) => {
    // A slow opening in the cloud lights glass, boards and coat together.
    sky.value = 0.41 + 0.32 * Math.sin(0.81 * time - 0.7) + 0.09 * Math.sin(1.43 * time)
    transom.power = 0.29 + 0.31 * sky.value
    // Evaluate the footfalls once for the painted floor and the coat.
    for (const { start, speaker, beam, steps, param } of doors) {
      if (speaker) {
        // The loudspeaker jolts the sill in the same place every nine
        // seconds. Leave the room lit when the recording stops.
        const t = (time - start + 9) % 9
        const playing = !occupancy || occupancy === 'kept'
        param.value = playing ? 0.92 * bell((t - 0.13) * 10) + 0.4 * bell((t - 0.36) * 10) : 0
        beam.power = power * (1 - 0.42 * param.value)
      } else {
        const t = ((time - start + 27.6) % 27) - 0.6
        const walk = 0.12 + t * 0.54
        const swing = 0.115 * Math.sin(t * 6.04)
        steps.set(walk - swing, walk + swing - 0.28)
        param.value = -1
        const cut = bell((steps.x - 0.5) * 3) + bell((steps.y - 0.5) * 3)
        beam.power = power * (1 - 0.33 * cut)
      }
    }
    for (const [i, foot] of feet.entries()) {
      const boot = boots[i]
      if (!boot) {
        foot.set(p.x + (i ? 3 : -3), p.y)
        continue
      }
      boot.updateWorldMatrix(true, false)
      sample.set(0, -3, 0).applyMatrix4(boot.matrixWorld)
      foot.set(512 + sample.x, 700 + sin * sample.z)
    }
  }
}

function bell(x) {
  return Math.exp(-x * x)
}

export const eastSill = `
  vec2 d=q-sill;
  float depth=d.y+.3913*d.x;
  float across=d.x-1.19*max(depth,0.);
  float reach=smoothstep(.6,4.,depth)*(1.-smoothstep(12.,49.,depth));
  float width=11.5+.34*max(0.,depth);
  float grainLight=noiseAt(q*vec2(.51,1.62));
  float u=(across-11.5)/width;
  float pool=reach*(1.-smoothstep(.48,1.36,abs(u)+.13*(grainLight-.5)));
  float seam=bell(depth*.94)*smoothstep(0.,3.,min(d.x,23.-d.x));
  float cut=param*bell((u+.26)*1.65);
  if(param<0.){
    // The penumbra widens along the boards, with a sharper cut at the sill.
    vec2 gap=(.5*u+.5-steps)*8./(1.+max(0.,depth)*.029);
    cut=clamp(bell(gap.x)+bell(gap.y),0.,1.);
  }
  float shade=0.;
  for(int i=0;i<2;i++){
    vec2 f=q-feet[i];
    float along=f.y+.3913*f.x;
    float gap=abs(f.x-1.19*along);
    float radius=4.+.29*along;
    shade=max(shade,smoothstep(-1.,2.,along)*(1.-smoothstep(9.,24.,along))*
      (1.-smoothstep(.36,1.35,gap/max(1.,radius))));
  }
  vec3 base=paint(q);
  float varnish=smoothstep(.28,.85,grainLight+.62*lum(base));
  float shine=bell((u+.28+.22*(grainLight-.5))*2.3)*varnish;
  vec3 lit=expose(base,tint,.62+.84*shine+seam,.064);
  rgb=mix(lit,base*mix(.63,.24,seam),max(cut,shade));
  a=max(pool,seam*.83);
`

export const eastGlass = `
  // The transom is high above the runner. Two broken stripes of cold
  // skylight travel down the polished boards on either side of the bar.
  vec2 d=q-vec2(681.,154.);
  float depth=d.y-.39*d.x;
  float pane=d.x+.79*depth;
  float grainLight=noiseAt(q*vec2(.46,1.47));
  float ripple=softNoise(vec2(pane*.18,depth*.042-t*.32));
  float bar=abs(pane-5.+3.*(ripple-.5));
  float light=smoothstep(0.,8.,bar)*(1.-smoothstep(24.,43.,abs(pane)));
  vec3 base=paint(q);
  float shine=smoothstep(.41,.98,grainLight+lum(base));
  rgb=expose(base,tint,(.47+.94*shine)*(.55+1.39*param),.069);
  float cloth=smoothstep(.04,.16,base.r-base.b);
  float floorEdge=1.-smoothstep(0.,10.,q.y+.4*q.x-449.);
  a=light*smoothstep(-3.,23.,depth)*(1.-smoothstep(35.,86.,depth))*(.69+.52*ripple);
  a*=floorEdge*(1.-.59*cloth);
`

export const eastCycle = `
  // The bicycle stands still. The changing sky appears in the nickel,
  // broken up by the painted spokes, opaque chain case and mudguards.
  vec3 base=paint(q);
  float metal=smoothstep(.084,.245,lum(base));
  float light=0.;
  for(int i=0;i<2;i++){
    vec2 d=q-(i==0?vec2(516.5,172.4):vec2(556.45,159.9));
    vec2 u=vec2(d.x/10.55,(d.y+.26*d.x)/13.15);
    float edge=length(u);
    float rim=bell((edge-1.)*16.);
    float arc=bell((u.y-.77+1.42*param)*3.6);
    float spoke=bell((u.y+.24+.17*u.x+.58*param)*3.);
    float cut=i==0?smoothstep(1.5,3.2,abs(d.y+.22*d.x))+.8*step(d.x,0.):1.;
    light+=min(1.,cut)*(rim*(.11+.95*arc)*(.35+metal)+metal*spoke*.53*(1.-smoothstep(.7,1.,edge)));
    light+=metal*.29*bell(length(d)*.47);
  }
  vec2 lamp=q-vec2(547.6,138.6);
  float lens=bell((length(lamp)-1.29)*2.6)*smoothstep(-.65,.78,-lamp.y+lamp.x);
  lens+=.65*bell((lamp.x+lamp.y*.52+.91-param)*3.)*bell(lamp.y*.93);
  vec2 bellTop=q-vec2(541.5,135.);
  float brass=bell(length(bellTop)*.53);
  float tube=bell((q.y-142.)*.065)*bell((q.x-540.)*.103);
  // A moving strip of white on the curved down tubes and brake levers.
  float strip=bell((q.y-152.+9.*param)*.21)*bell((q.x-538.)*.16);
  float lever=bell((q.x-533.+4.*param)*.36)*bell((q.y-135.)*.33);
  float chrome=light+.66*lens+metal*(.18*tube+.64*brass+.88*strip+.73*lever);
  rgb=mix(tint,vec3(1.,.71,.31),min(1.,2.*brass));
  a=fade*chrome*(.18+.93*param);
`

export const paperSun = `
  // A folded paper sun hangs from the nursery latch by two strands.
  float breeze=sin(t*1.87)+.38*sin(t*3.39);
  vec2 d=q-vec2(236.45,271.25);
  vec2 v=vec2(d.x-1.04*breeze*d.y/15.,d.y);
  vec2 u=vec2((v.x+1.14)/(.59+.036*breeze),v.y-15.3-.67*(v.x+1.14));
  float r=length(u);
  float theta=atan(u.y,u.x)+.067*breeze;
  float crease=abs(fract(11.*theta/6.283185+.31)-.5);
  float cut=9.3-7.4*crease+.35*cos(3.*theta);
  float aa=clamp(fwidth(r),.28,1.28);
  float paper=1.-smoothstep(-aa,aa,r-cut);
  float disc=1.-smoothstep(4.45-aa,4.45+aa,r);
  float wool=abs(abs(v.x+.11*v.y)-.17*v.y);
  float thread=(1.-smoothstep(.05,.39,wool))*step(0.,v.y)*(1.-smoothstep(9.,12.,v.y));
  vec3 dye=mix(vec3(.61,.22,.072),vec3(.96,.59,.18),crease*2.);
  dye=mix(dye,vec3(.99,.74,.31),disc);
  float cheeks=length(vec2(abs(u.x)-3.15,u.y-.44));
  dye=mix(dye,vec3(.87,.29,.14),.86*(1.-smoothstep(.38,1.13,cheeks)));
  float eye=length(vec2(abs(u.x)-1.79,u.y+.81+.086*u.x));
  float grin=abs(length(u-vec2(0.,-.32))-2.31)+max(0.,1.13-u.y);
  dye=mix(dye,vec3(.24,.095,.04),1.-smoothstep(.11,.63,min(eye,grin)));
  dye*=.73+.32*(noiseAt(q*1.42)-.5)+.026*u.x;
  float shade=1.-smoothstep(5.,10.,length(u-vec2(-1.27,1.4)));
  rgb=mix(vec3(.04,.014,.01),vec3(.76,.38,.14),thread);
  rgb=mix(rgb,dye,paper);
  a=max(max(paper,thread),.72*shade);
`

export const eastPaper = `
  // The free corner lifts in two short gusts, leaving the inner edge
  // pinned to the pile. Reuse the printed page for both leaves.
  float w=mod(t,11.7);
  float gust=bell((w-1.86)*3.64)+.59*bell((w-2.47)*4.13)+.23*bell((w-2.91)*6.6);
  bool nursery=q.x<300.;
  vec2 d=q-(nursery?vec2(205.0,302.78):vec2(445.91,217.08));
  vec2 uv=nursery?vec2(-d.x+1.77*d.y,d.y+.218*d.x)/1.38586:vec2(-d.x-1.19*d.y,d.y-.138*d.x)/1.16422;
  vec2 travel=nursery?vec2(-3.74,-3.26):vec2(7.9,-5.4);
  vec2 delta=nursery?vec2(2.0302,4.07532):vec2(1.474,6.4902);
  vec2 slope=nursery?vec2(1.,1.42)/9.3:vec2(1.,2.)/12.6;
  float r=max(0.,1.-dot(uv,slope));
  // Invert the curved section to keep type attached to the page.
  float arc=2.*r/(1.+sqrt(1.+4.*dot(-travel,slope)*gust*r));
  float bend=gust*arc;
  float lift=bend*arc;
  vec2 leaf=uv-travel*lift;
  vec2 at=q+delta*lift;
  float aa=clamp(fwidth(leaf.y),.16,.79);
  float cover=smoothstep(-aa,aa,min(leaf.x,leaf.y));
  float stack=smoothstep(-aa,aa,min(uv.x,uv.y));
  vec3 ink=paint(at);
  float edge=1.-smoothstep(0.,aa*1.3,min(leaf.x,leaf.y));
  vec3 news=ink*(1.+.35*bend)+tint*(.16*bend+edge*.16);
  vec3 shade=mix(paint(q),paint(q-vec2(3.,.54)),smoothstep(.0,.69,bend)*.77)*(.38+.22*lift);
  rgb=mix(shade,news,cover);
  a=max(cover,stack)*smoothstep(.0,.13,bend);
`
