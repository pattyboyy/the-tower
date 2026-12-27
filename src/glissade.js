import { sin } from './navigation.js'
import { Vector2, Vector3 } from 'three'

// The spot on the rink takes eighteen seconds to sweep out and back.
// Keep the window, projected panes, coat and two pools of fill in phase.
export function rinkSweep(time) {
  return Math.sin(time * Math.PI / 9)
}

export function cafeLight(scene, { patch, rect, lamp }) {
  const sweep = { value: 0 }
  const feet = new Vector2()
  const head = scene.getObjectByName('Elias')
  const crown = new Vector2(), shoulders = new Vector2()
  const sample = new Vector3()
  // Intersect the ray through the animated joints with the terrazzo.
  function cast(joint, offset, point) {
    const hit = sample.set(0, offset, 0).applyMatrix4(joint.matrixWorld)
    point.set(512 + hit.x - .41 * hit.y, 700 + sin * hit.z + .293 * hit.y)
  }
  const glass = patch('cafeGlass', rect(512, 218, 190, 164), 0xbefaff, 1)
  const doors = patch('cafeDoors', rect(683, 333, 76, 63), 0xbefaff, 1)
  doors.material.uniforms.iceSweep = sweep
  const urns = patch('cafeUrns', rect(495, 227, 88, 118), 0xffffff, 1)
  urns.material.uniforms.iceSweep = sweep
  const floor = patch('cafeTiles', rect(405, 451, 372, 149, 53), 0x9eeaff, 1)
  glass.material.uniforms.iceSweep = floor.material.uniforms.iceSweep = sweep
  floor.material.uniforms.cafeBody = { value: [feet, shoulders, crown] }
  Object.assign(floor.material, { stencilFuncMask: 5, stencilRef: 4 })
  for (const side of [-1, 1]) {
    lamp(405 + side * 91, 451 + side * 26, 188, 0xacebff, 0.12,
      () => Math.exp(-3.8 * (0.68 * side - sweep.value) ** 2))
  }
  return {
    sweep,
    update(time, p) {
      sweep.value = rinkSweep(time)
      feet.set(p.x, p.y)
      if (head) {
        head.updateWorldMatrix(true, false)
        cast(head.parent, 27, shoulders)
        cast(head, 7, crown)
      } else {
        shoulders.set(p.x - 36, p.y + 26)
        crown.set(p.x - 46, p.y + 33)
      }
    },
  }
}

// Unskew the terrazzo. Along a light ray the horizontal pane coordinate
// stays constant, including as it climbs the folds of the coat.
export const cafeProjection = `
uniform float iceSweep;
float cafeSpot(float u){
  float d=u-.81*iceSweep;
  return .21+.74*exp(-4.8*d*d)+.32*exp(-36.*d*d);
}
vec2 cafePane(vec2 at){
  vec2 d=at-vec2(405.,451.);
  float u=d.x+1.4*d.y;
  float v=d.y-.285*d.x;
  float arch=1.-smoothstep(53.,78.,abs(u-46.));
  float crown=sqrt(max(0.,1.-pow(min(1.,abs(u-46.)/69.),2.)));
  float farEdge=12.+arch*(13.+24.*crown);
  float outline=(1.-smoothstep(127.,170.,abs(u)))*smoothstep(-53.,-29.,v)*(1.-smoothstep(farEdge-6.,farEdge+11.,v));
  float mullion=min(abs(u+26.),abs(u-112.));
  float frame=smoothstep(2.,10.,mullion);
  frame*=mix(smoothstep(.9,6.,abs(u+96.)),1.,arch);
  float rail=smoothstep(.3,5.1,abs(v-1.));
  frame*=mix(rail,1.,arch);
  float beam=cafeSpot(u/160.);
  return vec2(outline*(.09+.91*frame)*beam,outline*(1.-frame)*(.19+.81*beam));
}
`

// The rink window is reflected across the two round panes leading
// to Skate Hire. Skew the glass back into the plane of the doors.
export const cafeDoors = `
  bool left=q.x<682.;
  vec2 d=q-(left?vec2(663.,325.):vec2(702.3,341.));
  vec2 disk=vec2(d.x,d.y-.399*d.x)/vec2(13.3,18.65);
  float r=length(disk);
  float lens=length((disk-vec2(.162,-.04))/vec2(.797,.925));
  vec3 base=paint(q);
  float castX=(q.x-683.)/39.-iceSweep*.78;
  float wash=bell(2.35*castX);
  float u=disk.x+.19*disk.y+.24*r*r-iceSweep*.96+(left?-.34:.34);
  float bar=bell(7.*u)+.51*bell(15.*(u+.27));
  float sash=1.-.91*bell(16.*(disk.y-.17+.085*disk.x));
  float film=softNoise(q*.73);
  float inside=1.-smoothstep(.89,1.,lens);
  float glint=bell((r-.986)*32.)*bell((disk.x+.58*iceSweep+.22*disk.y)*3.);
  vec3 reflection=tint*(.135*wash+.23*bar*sash)*(.61+.59*film);
  // Let the warm highlights already on the glass show through.
  reflection*=1.-smoothstep(.38,.82,base.r);
  rgb=base+inside*reflection+glint*vec3(.59,.5,.34);
  a=fade*(1.-smoothstep(1.01,1.077,r));
`

export const cafeUrns = `
  vec3 b=paint(q);
  bool large=q.x>489.;
  vec2 d=q-(large?vec2(510.,217.2):vec2(474.,234.2));
  float size=large?16.16:9.15;
  float h=large?43.1:27.4;
  float x=d.x/size;
  float lip=d.y+size*.29*x*x;
  float wall=smoothstep(-.2,1.,lip)*(1.-smoothstep(h,h+1.9,lip))*(1.-smoothstep(.92,1.04,abs(x)));
  float face=1.-smoothstep(.94,1.1,length(vec2(x,3.24*d.y/size)));
  float sweep=iceSweep*.68+(large?.12:-.13);
  // The spun lid curves the reflected mullion back towards the knob.
  sweep*=mix(.35,1.,smoothstep(-.9,.14,d.y/size));
  float beam=bell(5.3*(x-sweep));
  float slit=bell(23.*(x-sweep-.04))+.48*bell(24.*(x-sweep+.19));
  float gleam=bell(.94*(lip-size*.58))+bell(.89*(lip-h+1.8));
  vec3 sky=vec3(.49,.82,.89);
  float stripe=(.19*beam+.39*slit)*(.58+.42*softNoise(q*vec2(.43,.14)));
  vec3 spec=sky*stripe*(wall+.58*face)+vec3(1.,.67,.34)*gleam*wall*(.12+.44*beam);
  vec2 tap=large?vec2(522.1,242.2):vec2(470.9,250.8);
  vec2 axis=large?vec2(4.3,3.2):vec2(3.2,5.1);
  spec*=smoothstep(.79,1.25,length((q-tap)/axis));
  spec*=.64+.36*smoothstep(.012,.18,b.r);
  // A small curl escapes the lip beside each finial.
  float rise=(-d.y-3.72)/(large?41.:32.);
  float u=clamp(rise,0.,1.);
  float s=time*(large?1.74:1.31)-7.8*u;
  float wind=u*(5.+4.*cos(s*.67)+5.*sin(s));
  float dx=d.x+(large?6.2:4.4)-wind;
  float mist=bell(dx/(.95+5.3*u))*(.52+.32*cos(s*1.8));
  mist+=.45*bell((dx-2.-3.*sin(s*.83))/(1.41+2.81*u));
  mist*=smoothstep(0.,.1,rise)*(1.-smoothstep(.16,.98,rise));
  // Leave the moving ice light visible between the urns and through the vapor.
  float silver=clamp(mist*(.51+.18*beam),0.,.72);
  float shine=min(1.,3.6*max(max(spec.r,spec.g),spec.b));
  float alpha=silver+shine*(1.-silver);
  rgb=(vec3(.98,.93,.84)*silver+(b*shine+spec)*(1.-silver))/max(.001,alpha);
  a=fade*alpha;
`

export const cafeGlass = `
  vec3 base=paint(q);
  vec2 d=q-vec2(515.,216.);
  float u=d.x/81.;
  float v=d.y-.393*d.x;
  float blue=smoothstep(.014,.091,base.b-base.r)*smoothstep(.22,.58,base.g);
  float inside=smoothstep(-50.,-43.,v)*(1.-smoothstep(45.,51.,v));
  float edge=smoothstep(430.,435.,q.x)*(1.-smoothstep(591.,595.,q.x));
  float film=softNoise(q*.25)+.49*softNoise(q*.72);
  float frost=smoothstep(.48,1.1,film)*smoothstep(.24,.99,abs(u));
  // Keep the dark jambs and upright dividers in front of the haze.
  float seam=min(abs(q.x-458.4),abs(q.x-486.2));
  seam=min(seam,min(abs(q.x-569.),abs(q.x-581.)));
  float clear=smoothstep(.7,3.2,seam);
  float glow=cafeSpot(u);
  float flash=bell((u-.81*iceSweep+.03*film)*9.);
  rgb=expose(base*vec3(.63,.74,.83),tint,glow*(1.04+.54*frost)+.48*flash,.13);
  rgb+=vec3(.042,.066,.071)*frost;
  a=fade*blue*inside*edge*clear;
`

export const cafeTiles = `
  vec2 light=cafePane(q);
  vec2 body=cafeBody[1]-cafeBody[0];
  vec2 d=q-cafeBody[0];
  float reach=clamp(dot(d,body)/max(1.,dot(body,body)),0.,1.);
  float width=9.+6.*smoothstep(.05,.87,reach);
  float gap=length(d-body*reach)-width;
  float head=length((q-cafeBody[2])*vec2(1.,1.28))-9.7;
  float shade=1.-smoothstep(-3.,5.3,min(gap,head));
  float polish=.65+.35*smoothstep(.07,.71,lum(paint(q)));
  float glint=light.x*(1.-.95*shade)*polish;
  rgb=mix(vec3(.095,.12,.19),tint,smoothstep(.01,.14,glint));
  a=fade*(.43*glint+.21*light.y+.19*shade*light.x);
`

export const cafeCoat = `
  vec2 pane=cafePane(floorPt+actorWorld.y*vec2(-.41,.293));
  vec3 glassRay=normalize(vec3(.41,1.,-.69));
  float coolEdge=rim*smoothstep(-.39,.58,dot(n,glassRay));
  color*=1.-.22*pane.y;
  color+=pane.x*vec3(.43,.84,1.)*(5.7*response(n,viewRay,glassRay,base,finish,rim)
    +1.54*coolEdge*sqrt(base)+.14*base);
`
