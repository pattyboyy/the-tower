import { Vector2, Vector3 } from 'three'
import { sin } from './navigation.js'

// The two service doors are at the same level on the long diagonal wall.
// Work in print coordinates so the leading edge stays on the iron drain.
export function tunnelLights(scene, { patch, rect, windowLight }, tube) {
  const joints = Array.from({ length: 5 }, () => new Vector2())
  const boots = scene.getObjectsByProperty('name', 'Boot')
  const head = scene.getObjectByName('Elias')
  const sample = new Vector3()
  for (const [x, sill] of [[225, 307], [432, 228]]) {
    const amber = 0xffb253
    windowLight(x, sill - 72, x + 19, sill + 50, 19, 72, amber, 0.38)
    const spill = patch('sillLight', rect(x + 11, sill + 39, 156, 75, -29.6), amber, 1, 1, 0, 0)
    Object.assign(spill.material, { stencilFuncMask: 5, stencilRef: 4 })
    spill.material.uniforms.threshold = { value: new Vector2(x, sill) }
    spill.material.uniforms.tunnelBody = { value: joints }
  }
  windowLight(706, 65, 647, 185, 27, 107, 0x97e5ff, 0.28)
  // The end wall runs across the tunnel. This sill faces back down the
  // walk, so the same boots cast a longer shadow towards the steam.
  const east = joints.map(() => new Vector2())
  const gate = patch('sillLight', rect(667, 172, 202, 79, -38), 0x9fe2f3, 1, 1, 0, 0)
  Object.assign(gate.material, { stencilFuncMask: 5, stencilRef: 4 })
  gate.material.defines.END_WALL = 1
  gate.material.uniforms.threshold = { value: new Vector2(714, 155) }
  gate.material.uniforms.tunnelBody = { value: east }
  gate.material.uniforms.param = tube

  // Project the hem, shoulders, crown and both ankles along the same ray.
  function cast(node, offset, i) {
    sample.set(0, offset, 0).applyMatrix4(node.matrixWorld)
    const x = 512 + sample.x
    const y = 700 + sin * sample.z
    joints[i].set(x + 0.21 * sample.y, y + 0.36 * sample.y)
    east[i].set(x - 0.65 * sample.y, y + 0.25 * sample.y)
  }
  return (p) => {
    if (head) {
      head.updateWorldMatrix(true, false)
      cast(head.parent, -9, 0)
      cast(head.parent, 24, 1)
      cast(head, 8, 2)
    } else {
      joints[0].set(p.x + 5, p.y + 9)
      joints[1].set(p.x + 8, p.y + 14)
      joints[2].set(p.x + 11, p.y + 19)
      east[0].set(p.x - 16, p.y + 6)
      east[1].set(p.x - 26, p.y + 10)
      east[2].set(p.x - 34, p.y + 13)
    }
    for (let i = 0; i < 2; i++) {
      if (boots[i]) {
        boots[i].updateWorldMatrix(true, false)
        cast(boots[i], -3, i + 3)
      } else {
        joints[i + 3].set(p.x + (i ? 3 : -3), p.y)
        east[i + 3].copy(joints[i + 3])
      }
    }
  }
}

export const sillLight = `
  vec2 d=q-threshold;
#ifdef END_WALL
  float depth=(d.y-.19*d.x)/.57;
  float distanceAcross=d.x+depth;
  float travel=smoothstep(6.,21.,depth)*(1.-smoothstep(34.,112.,depth));
  float spread=34.+.13*depth;
  float pool=(1.-smoothstep(.67,1.12,abs(distanceAcross)/spread))*travel;
  pool*=.64+.36*clamp(param/.32,0.,1.);
#else
  float depth=d.y+.38*d.x;
  float distanceAcross=d.x-.19*depth;
  float travel=smoothstep(3.,13.,depth)*(1.-smoothstep(57.,68.,depth));
  float spread=16.+.32*depth;
  float pool=(1.-smoothstep(.53,1.12,abs(distanceAcross)/spread))*travel;
#endif
  vec2 shaft=tunnelBody[1]-tunnelBody[0];
  vec2 delta=q-tunnelBody[0];
  float along=clamp(dot(delta,shaft)/max(1.,dot(shaft,shaft)),0.,1.);
  float radius=mix(7.3,8.6,along);
  float silhouette=length((delta-along*shaft)*vec2(1.,1.5))-radius;
  for (int i=3; i<5; i++) {
    vec2 foot=tunnelBody[i];
    vec2 leg=tunnelBody[0]-foot;
    float k=clamp(dot(q-foot,leg)/max(1.,dot(leg,leg)),0.,1.);
    float gap=length((q-foot-k*leg)*vec2(1.,1.4))-mix(2.,4.3,k);
    silhouette=min(silhouette,gap);
  }
  float crown=length((q-tunnelBody[2])*vec2(1.,1.45))-5.8;
  float shade=1.-smoothstep(-1.1,4.5,min(crown,silhouette)+1.74*(noiseAt(q*.84)-.5));
  vec3 base=paint(q);
  float grainLight=noiseAt(q*vec2(.68,2.13));
  float broken=smoothstep(.17,.83,grainLight+.61*lum(base));
  float glisten=bell((distanceAcross+5.*(grainLight-.5))*.115)*broken;
#ifdef END_WALL
  float cut=bell((distanceAcross-19.)*.41)+bell((distanceAcross+21.)*.38);
  float rail=1.-.64*cut*(1.-smoothstep(4.,54.,depth));
  float core=bell((depth-43.)*.026)*glisten;
  vec3 lit=expose(base,tint,rail*(.71+1.29*core),.068);
  lit+=vec3(.21,.23,.19)*rail*core;
#else
  vec3 lit=expose(base,tint,.36+.57*glisten,.041);
#endif
  rgb=mix(lit,base*vec3(.56,.58,.66),shade);
  a=fade*pool;
`

// A varying feed of water separates into threads as it accelerates.
// Sample the same flow at the lip and, one fall later, on the concrete.
const flow = `
  float pulse=.5+.5*sin(2.7*age+.57*sin(5.4*age));
  float feed=.09+.78*smoothstep(.17,.85,pulse)+.12*sin(29.*age);
`
export const pipeFall = `
  float y=q.y-262.1;
  float drop=clamp(y/101.3,0.,1.);
  float flight=sqrt(drop);
  float age=t-.59*flight;
  ${flow}
  float dx=q.x-75.6+1.18*flight;
  float core=dx+.38*drop*sin(age*47.)+.58*flight*sin(19.*age);
  float width=(.53+1.68*feed)/(1.+1.85*flight);
  float strand=1.-smoothstep(.09,width+.31,abs(core));
  float shade=bell((core-.41*width)*1.34);
  float glint=bell((core+.16*width)*3.7)*smoothstep(.07,.63,noiseAt(vec2(q.x*2.,age*27.)));
  float links=smoothstep(.07,.31,feed+.27*sin(age*79.));
  float second=bell((core-1.95+.84*drop*sin(age*37.))*2.41)*smoothstep(.42,.82,feed);
  float edgeGlow=bell((core+.43*width)*2.8);
  float flash=.5+.5*sin(103.*age+3.*sin(age*38.));
  vec3 base=paint(q);
  rgb=mix(base*.47,vec3(.78,.96,.97),.27+.38*edgeGlow+.27*flash-.25*shade+.64*glint);
  a=fade*smoothstep(-1.,.86,y)*(1.-smoothstep(99.8,102.,y))*
    (.81*strand*links+.63*second)*(.31+.78*max(feed,.0));
`
export const pipeSplash = `
  float age=t-.59;
  ${flow}
  vec2 d=q-vec2(74.42,363.4);
  vec2 plane=d*vec2(1.,2.35);
  float radius=length(plane);
  float concrete=smoothstep(58.,66.,q.x)*(1.-smoothstep(86.,91.,q.x));
  concrete*=smoothstep(354.,360.,q.y)*(1.-smoothstep(366.4,368.,q.y-.19*d.x));
  // Break the reflected light at the aggregate in the concrete.
  float stone=noiseAt(q*.68);
  float grit=softNoise(plane*.35+vec2(17.,9.));
  float r=radius+.69*(grit-.5)+.26*(stone-.5);
  vec2 normal=plane/max(.1,radius);
  float ripple=sin(1.88*r-21.*age);
  float wake=bell((r-6.)*.135)*(.51+.45*sin(2.7*age-.29*r));
  float band=1.88*max(fwidth(radius),.1);
  float ridge=bell((ripple-.95)*2.87/(1.+.56*band))*wake/(1.+.69*band);
  vec3 base=paint(q);
  vec2 ray=vec2(74.+d.x*.68,295.-3.*d.y)+normal*ripple*(2.4+4.6*wake);
  vec3 reflected=blurPaint(ray,1.18);
  vec3 pool=mix(base*.63,reflected*vec3(.69,.91,1.04),.61);
  float facing=dot(normal,vec2(.86,-.51));
  float glancing=.29+.71*facing*facing;
  float light=glancing*smoothstep(.18,.85,stone+.19*grit);
  pool+=vec3(.45,.63,.64)*light*(ridge+.33*wake*ripple);
  float foam=bell(radius*.37)*(.14+feed*.7)*(.49+.75*noiseAt(q+age*21.));
  float spray=0.;
  float echoes=0.;
  // The last flight ends at the start of the next one. Keep its
  // endpoint for the little wave spreading beneath the new spray.
  float delayed=age-1./3.26;
  float carry=.5+.5*sin(2.7*delayed+.57*sin(5.4*delayed));
  for(int i=0;i<7;i++){
    float j=float(i);
    float cycle=age*3.26+j*.396;
    float k=fract(cycle);
    float index=floor(cycle)+j*21.;
    vec2 seed=vec2(hash(index),hash(index-1.));
    vec2 reach=(mod(j,2.)-.5)*(7.+13.*seed);
    vec2 depth=1.6*sin(19.*seed);
    vec2 bead=d-k*vec2(reach.x,depth.x);
    bead.y+=4.*k*(1.-k)*(1.7+seed.x*3.4);
    spray+=bell(length(bead*vec2(2.58,1.89)))*(.95-.34*k);
    float gap=length((d-vec2(reach.y,depth.y))*vec2(1.,2.35));
    echoes+=bell((gap-4.9*k)*1.94)*(1.-k)*(.11+.84*carry);
  }
  float wet=concrete*(1.-smoothstep(6.,17.,r+2.8*(grit-.5)));
  pool+=vec3(.33,.52,.49)*echoes*(.29+.52*light);
  float white=foam+spray*(.06+.84*mix(feed,carry,.46));
  rgb=mix(pool,vec3(.87,1.,.95),clamp(white*1.34,0.,1.));
  a=fade*max(.87*wet,white);
`

// Backlight the recessed meter and its three existing lenses. The
// nearest jet drives the needle just before the cloud reaches the dial.
export const pipeMeter = `
  vec2 p=q-vec2(364.1,210.14);
  p.y+=.38*p.x;
  vec2 dial=p/vec2(3.18,2.67);
  vec2 edge=abs(dial);
  float glass=1.-smoothstep(.9,1.,max(edge.x,edge.y));
  float phase=3.36*t+17.4+.83*sin(1.5*t+17.4);
  float pulse=.5+.5*sin(phase-.18);
  vec2 d=dial-vec2(0.,.71);
  float r=length(d);
  float arc=atan(d.x,-d.y+1e-6);
  float angle=.74*(pulse-.5)+.024*sin(8.1*t);
  float tick=1.-smoothstep(.18,.54,abs(sin(arc*19.)));
  float span=1.-smoothstep(.69,.75,abs(arc));
  float marks=span*(bell((r-1.21)*20.)+tick*bell((r-1.34)*7.8));
  float pin=bell((arc-angle)*17.*r)*smoothstep(.01,.2,r)*(1.-smoothstep(1.35,1.5,r));
  vec3 base=paint(q);
  vec3 plate=vec3(1.,.78,.4)*(.82-.23*dot(dial,dial));
  plate*=1.-vec3(.16,.65,.8)*span*smoothstep(.34,.46,arc)*smoothstep(1.16,1.25,r);
  plate=mix(plate,vec3(.14,.065,.03),clamp(max(1.-smoothstep(.12,.21,r),marks+pin),0.,1.));
  plate+=vec3(.18,.2,.16)*bell((dial.x+.48*dial.y+.49)*6.);
  vec3 bulb=vec3(0.);
  for(int i=0;i<3;i++){
    float x=i==0?-.54:i==1?.98:2.88;
    vec2 led=vec2(p.x-x,p.y-14.12);
    float lens=length(led);
    vec3 hue=i==0?vec3(1.,.14,.04):i==1?vec3(1.,.59,.09):vec3(.15,.92,.66);
    float power=i==0?.4+.42*pulse:i==1?.78:.23;
    bulb+=power*hue*(1.13*bell(1.8*lens)+.21*bell(.35*lens));
  }
  vec3 glow=vec3(.19,.12,.04)*bell(.17*length(p));
  rgb=mix(base+bulb+glow,plate,glass);
  a=fade*(1.-smoothstep(7.,11.,min(length(p),length(p-vec2(1.,14.12)))));
`

// Each jet starts on a pipe collar. Transport the pressure pulse up the
// pipe wall with the vapour so the whole column never flashes in unison.
export const steamJets = `
  float mist=0.;
  for(int i=0;i<3;i++){
    vec2 source=i==0 ? vec2(295.,283.5) : i==1 ? vec2(313.5,277.) : vec2(326.3,272.);
    float h=source.y-q.y;
    float dx=q.x-source.x;
    if(h<0. || h>98. || abs(dx)>7.+.52*h) continue;
    float age=h/(66.-.22*h);
    float seed=8.7*float(i);
    float pulse=sin((2.6+.38*float(i))*(t-age)+seed+.83*sin(1.5*(t-age)+seed));
    float wind=.08+.085*sin(.81*t+seed-.022*h);
    vec2 flow=vec2(.14*dx+seed,(t-age)*2.91);
    vec2 curl=vec2(cloud(flow),cloud(flow.yx+14.7))-.5;
    float radius=.98+h*(.118+.023*pulse);
    float axis=dx-h*wind-(.52+.39*h)*curl.x;
    float ridge=axis/radius;
    float density=cloud(1.82*flow+curl*3.6);
    float core=bell(ridge*1.36);
    float wisp=bell(2.3*(ridge+.68*sin(4.*density+flow.y*1.32)));
    float edge=smoothstep(.21,.78,density+.19*curl.y);
    float fall=smoothstep(0.,2.,h)*(1.-smoothstep(13.,95.,h));
    mist+=(core*(.26+.7*edge)+.51*wisp*edge)*fall*(.65+.26*pulse);
  }
  rgb=mix(tint,vec3(1.,.94,.82),smoothstep(200.,285.,q.y));
  // The iron hand wheels stand forward of the vents. Keep their spokes.
  vec3 iron=paint(q);
  float wheel=smoothstep(.044,.116,iron.r-iron.g);
  a=fade*(1.-exp(-.71*mist))*(1.-.78*wheel);
`

export const steamBank = `
  float rise=234.-q.y;
  float wind=rise*(.29+.12*sin(.85*t));
  vec2 flow=vec2((q.x-316.-wind)*.054,.064*q.y+1.56*t);
  vec2 roll=vec2(cloud(flow),cloud(flow.yx+5.6))-.5;
  float puff=cloud(1.65*flow+3.9*roll);
  float height=smoothstep(-4.,34.,rise)*(1.-smoothstep(49.,95.,rise));
  float plume=bell((q.x-316.-wind+31.*roll.x)/(13.+.25*rise));
  float density=plume*height*smoothstep(.24,.81,puff);
  rgb=mix(vec3(.72,.78,.78),tint,smoothstep(176.,239.,q.y));
  a=fade*density*.39;
`
