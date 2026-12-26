import { MathUtils } from 'three'
import { sin } from './navigation.js'

// Slope of the ray from the indoor beach in the level floor plane. Use
// the same ray to project the clothes into the pattern and cast the shadow.
const dx = -0.74, dz = 0.92

// Resolve the painted mat into distance along the double doors and
// distance down the diagonal of the light. A step along a ray should
// keep the same pane on the actor and on the shadow receiver.
const run = 1.04, fall = 0.75, wall = 0.5
const door = { x: 660, y: 406 }

function panoramaShadow(pos, slope, strength) {
  const x = pos.x - door.x
  const across = (pos.y - door.y + fall * x) / (wall + fall)
  const along = across - x
  const reach =
    (1 - MathUtils.smoothstep(Math.abs(across), 13, 26)) *
    MathUtils.smoothstep(along, -8, 6) *
    (1 - MathUtils.smoothstep(along, 28, 42))
  slope.x += (-run - slope.x) * reach
  slope.y += (run * fall / sin - slope.y) * reach
  // Let the ray turn before the shadow deepens on the mat.
  return strength + (0.78 - strength) * reach * reach
}

export function archShadow(pos, slope, strength) {
  if (pos.x > 574) return panoramaShadow(pos, slope, strength)
  const x = pos.x - 232, y = pos.y - 284
  const across = Math.abs(x + 1.89 * y)
  const along = y - 0.45 * x
  const reach =
    (1 - MathUtils.smoothstep(across, 38, 98)) *
    MathUtils.smoothstep(along, -54, -17) *
    (1 - MathUtils.smoothstep(along, 17, 43))
  slope.x += (dx - slope.x) * reach
  slope.y += (dz - slope.y) * reach
  return strength + (0.72 - strength) * reach
}

export const tileEdge = `
vec2 panoramaFrame(vec2 at){
  vec2 d=at-vec2(${door.x}.,${door.y}.);
  float u=(d.y+${fall}*d.x)/${wall + fall};
  return vec2(u,u-d.x);
}
float panoramaBeam(vec2 frame){
  float pane=abs(frame.x);
  float glass=smoothstep(1.4,4.9,pane)*(1.-smoothstep(12.8,17.6,pane));
  return glass*smoothstep(3.,11.,frame.y)*(1.-smoothstep(41.,56.,frame.y));
}
// Along the front of the tiles the walkable polygon cuts around two signs.
// Feather the light before those edges, retaining contact at the soles.
float tileEdge(vec2 at){
  float d=at.y-284.-.45*(at.x-232.);
  float signs=smoothstep(218.,228.,at.x)*(1.-smoothstep(251.,275.,at.x));
  float door=smoothstep(232.,248.,at.x)*(1.-smoothstep(254.,268.,at.x));
  return (1.-smoothstep(1.,12.,d-12.*signs))*smoothstep(-16.,-5.,d+16.*door);
}
`

export const palmLight = `${tileEdge}
// A curving spine and paired, tapering leaflets. The tip travels furthest
// in the breeze. Open the gaps between the leaflets near the outer edge.
float palmLeaf(vec2 p,float fan,float beat){
  float u=p.x;
  float sway=sin(beat+fan)*.094+.043*sin(1.73*beat+2.4*fan);
  float v=p.y-u*(fan+sway)+.39*u*u;
  float width=.145*sin(3.14*clamp(.95*u,0.,1.))*(.92+.13*sin(31.*u+fan));
  float rachis=1.-smoothstep(.007,.034,abs(v)+.014*u);
  float gap=u-.62*abs(v)+1.36*v*v+.014*sin(beat+u*5.)+.018*sin(18.*u+fan)+.12*v;
  float blades=.5+.41*cos((104.+fan*27.)*gap+fan*3.5+.59*sin(51.*u));
  float foil=1.-smoothstep(width-.035,width+.035,abs(v));
  return smoothstep(-.04,.08,u)*(1.-smoothstep(.94,1.06,u))*max(rachis,foil*(.18+.82*blades));
}

vec2 archSun(vec2 at,float t){
  vec2 d=at-vec2(232.,284.);
  // Follow the ray across the mosaic, parallel to the shadow of the rail.
  float across=d.x+1.89*d.y;
  float along=d.y-.45*d.x;
  float opening=1.-smoothstep(41.,93.,abs(across));
  float pane=(1.-smoothstep(23.,53.,along))*smoothstep(-57.,-20.,along);
  float light=opening*pane;
  float rail=1.-smoothstep(1.25,3.25,abs(across+20.));
  float streak=1.-smoothstep(3.5,7.5,abs(along));
  float fan=0.;
  if(abs(across)<129. && abs(along)<60.){
    vec2 leaf=vec2((86.-across)/115.,(along+10.)/72.);
    fan=max(palmLeaf(leaf,.09,t*.81),palmLeaf(leaf,.49,t*.68+1.3));
    fan=max(fan,palmLeaf(leaf,1.01,t*.73+4.));
    fan=max(fan,palmLeaf(vec2((across+108.)/87.,(along+9.)/61.),.54,t*.83+2.1));
    fan*=(1.-smoothstep(92.,129.,abs(across)))*(1.-smoothstep(40.,60.,abs(along)));
  }
  float clear=(1.-.83*fan)*(1.-.52*rail);
  return vec2(light*clear*(.79+.21*streak),max(fan,.65*rail*light));
}
`

export const palmTiles = `
  vec2 sun=archSun(q,t);
  vec3 tiles=paint(q);
  float light=sun.x*(.37+.63*smoothstep(.05,.64,lum(tiles)));
  float shade=sun.y;
  rgb=mix(expose(tiles,tint,1.2*light,.14),tiles*vec3(.46,.54,.65),shade);
  a=fade*tileEdge(q)*min(1.,1.53*light+.82*shade);
`

export const palmCoat = `
  vec2 site=floorPt+actorWorld.y*vec2(${dx},${dz * sin});
  if(floorPt.x>114. && floorPt.x<368.){
    vec2 sun=archSun(site,palmTime);
    vec3 ray=normalize(vec3(${-dx},1.,${-dz}));
    float gleam=rim*smoothstep(-.53,.52,dot(n,ray));
    float aisle=1.-smoothstep(60.,115.,abs(floorPt.x-232.));
    color*=mix(vec3(1.),vec3(.72,.76,.82),aisle)*mix(vec3(1.),vec3(.62,.68,.76),sun.y);
    color+=sun.x*vec3(1.,.69,.32)*(7.52*response(n,viewRay,ray,base,finish,rim)
      +.18*base+.066*sqrt(base)+2.2*gleam*(.31+sqrt(base)));
  } else if(floorPt.x>574. && floorPt.x<692.){
    vec2 frame=panoramaFrame(floorPt);
    frame.y+=actorWorld.y*${run};
    float beam=panoramaBeam(frame);
    vec3 lightDir=normalize(vec3(${run},1.,-${run * fall / sin}));
    float thread=rim*smoothstep(-.47,.4,dot(n,lightDir));
    color+=beam*vec3(1.,.53,.23)*(6.4*response(n,viewRay,lightDir,base,finish,rim)
      +.17*base+.056*sqrt(base)+2.2*thread*(.29+sqrt(base)));
  }
`
