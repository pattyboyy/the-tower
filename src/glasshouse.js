import { cos, sin } from './navigation.js'

// Project the glazing, moving leaf shadows and the caster along one ray.
// At the feet this is also the painted position on the garden path.
export const gardenRay = { x: -0.46, z: 0.55 }
export const gardenLight = `
vec2 gardenSite(vec2 paintPoint, float elevation) {
  return paintPoint+elevation*vec2(${gardenRay.x},${cos+sin*gardenRay.z});
}

// Long, alternating leaflets sweep across the ground with the frond.
// Bend each pair around a common rib so the roots do not slip.
float gardenFrond(vec2 v,float wind) {
  float along=v.x;
  float u=clamp(along/86.,0.,1.);
  float y=v.y-12.*u*(1.-u)+wind*u*u;
  float rib=1.-smoothstep(.36,2.6,abs(y));
  float side=abs(y);
  float reach=3.+27.*u*(1.-u*u);
  float pin=along-side*(.32+.76*u)+.017*side*side;
  float pitch=abs(mod(pin+2.4*sign(y),9.)-4.5);
  float leaf=(1.-smoothstep(.86,3.85,pitch))*(1.-smoothstep(.38*reach,reach,side));
  return max(.78*rib,leaf)*smoothstep(0.,12.,along)*(1.-smoothstep(69.,89.,along));
}
vec2 gardenSun(vec2 site,float t) {
  vec2 offset=site-vec2(438.,543.);
  // Parallel roof ribs and a purlin. The two pools follow the stair
  // and the curved path beside the fountain.
  float r=offset.x+.72*offset.y;
  float edge=abs(mod(r+16.,46.)-23.);
  float bar=min(edge,abs(offset.y-.31*offset.x+16.));
  float sky=smoothstep(.75,4.2,bar);
  float aisle=length(vec2(r*.013,(offset.y-1.)*.009));
  float flight=length((site-vec2(376.,480.))*vec2(.011,.021));
  float pool=1.-smoothstep(.46,1.24,min(aisle,flight));
  float wind=sin(t*1.34)+.45*sin(t*2.61+.8);
  vec2 leaf=site-vec2(489.,515.);
  vec2 arch=site-vec2(337.,453.);
  vec2 nearLeaf=site-vec2(375.,605.);
  float shade=gardenFrond(vec2(-leaf.x+.49*leaf.y,leaf.y+.63*leaf.x),9.*wind);
  shade=max(shade,gardenFrond(vec2(arch.x+.37*arch.y,arch.y-.44*arch.x),-7.*wind));
  shade=max(shade,gardenFrond(vec2(nearLeaf.x-.32*nearLeaf.y,nearLeaf.y+.25*nearLeaf.x),8.*sin(1.16*t)));
  return vec2(pool,pool*sky*(1.-.87*shade));
}
`

export const gardenFloor = `
  // Measure height perpendicular to the treads, from the potting shed
  // at (351,359,93) down to the last step at (467,500,0).
  vec2 delta=q-vec2(351.,359.);
  float down=clamp((delta.y+.425*delta.x)/190.3,0.,1.);
  float side=abs(delta.x-116.*down);
  float stairs=1.-smoothstep(24.,39.,side);
  float path=smoothstep(490.,527.,q.y+.38*(q.x-460.));
  float surface=max(stairs*smoothstep(319.,358.,q.y),path);
  if(surface<.001)discard;
  vec2 sun=gardenSun(gardenSite(q,93.*(1.-down)*stairs),t);
  vec3 stone=paint(q);
  vec3 shade=stone*vec3(.67,.74,.79);
  vec3 lit=expose(stone,tint,.68,.032);
  rgb=mix(shade,lit,sun.y/max(.001,sun.x));
  a=fade*surface*sun.x*(.43+.57*smoothstep(.06,.49,lum(stone)));
`

export const gardenCoat = `
  vec2 garden=gardenSun(gardenSite(q,actorWorld.y),gardenTime);
  vec3 glassRay=normalize(vec3(${-gardenRay.x},1.,${-gardenRay.z}));
  float edge=rim*smoothstep(-.56,.44,dot(n,glassRay));
  color*=mix(vec3(1.),vec3(.61,.72,.82),garden.x);
  color+=garden.y*vec3(1.,.93,.65)*(
    4.5*response(n,viewRay,glassRay,base,finish,rim)
    +.19*base+.05*sqrt(base)+1.55*edge*(.23+sqrt(base)));
`
