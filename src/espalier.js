import { sin, cos } from './navigation.js'

// In door coordinates y runs down the glass, with the sill level.
// A ray runs towards the viewer and right, one unit down for each step.
const sill = 294
const dx = 0.41,
  dz = 0.72
const fall = sin * (dz + dx)
function toPrint(x, y) {
  return [x, y - sin * (x - 300)]
}
function toTile(x, y) {
  const h = (sill - y) / cos
  return toPrint(x + h * dx, sill + h * fall)
}
export function espalier(patch) {
  // Leave space for the penumbra. The ground stencil clips the far end
  // of the projection to the open floor in front of the sorting bench.
  const corners = [
    [260, 174],
    [337, 174],
    [337, 264],
    [260, 264],
  ]
  const glass = patch(
    'pearGlass',
    corners.flatMap(([x, y]) => toPrint(x, y)),
    0xffe7bf,
    1,
    1,
    0,
    0,
  )
  const pool = patch(
    'pearSun',
    corners.flatMap(([x, y]) => toTile(x, y)),
    0xffc574,
    1,
    1,
    0,
    0,
  )
  Object.assign(pool.material, { stencilFuncMask: 5, stencilRef: 4 })
  glass.renderOrder = pool.renderOrder = -101
}

export const pearWindow = `
  vec2 doorPlane(vec2 at){
    return vec2(at.x,at.y+${sin}*(at.x-300.));
  }
  // Clear the rebates and the brass on the meeting rails.
  float paneEdge(vec2 uv){
    float side=min(abs(uv.x-279.8),abs(uv.x-316.1));
    return min(10.37-side,34.05-abs(uv.y-218.23));
  }
  vec2 branchAt(vec2 uv,float seconds){
    float gust=sin(.85*seconds+.052*uv.y)+.41*sin(1.72*seconds+.091*uv.x);
    float sway=gust*(1.-smoothstep(199.,247.,uv.y))*smoothstep(.2,4.3,paneEdge(uv));
    return vec2(uv.x+.96*sway,uv.y-${sin}*(uv.x-300.)-.37*sway);
  }
  // Trace a point on the floor or the coat up to the original print.
  float throughBlossom(sampler2D art,vec2 size,vec2 foot,float height,float seconds){
    vec2 tile=foot+height*vec2(${dx},${sin * dz});
    float rise=(doorPlane(tile).y-${sill}.)/${fall};
    vec2 uv=vec2(tile.x-rise*${dx},${sill}.-rise*${cos});
    float penumbra=1.73+.033*max(0.,rise-height);
    float light=smoothstep(-penumbra,penumbra,paneEdge(uv))*smoothstep(-1.,3.,rise-height);
    if(light<=0.)return 0.;
    vec2 b=branchAt(uv,seconds);
    vec3 paint=sRGBTransferOETF(textureLod(art,vec2(b.x,size.y-b.y)/size,2.06)).rgb;
    float gap=smoothstep(.268,.485,dot(paint,vec3(.29,.59,.12)));
    return light*(.09+.91*gap);
  }
`

export const pearGlass = `
  vec2 uv=doorPlane(q);
  float edgeLight=smoothstep(-.1,1.12,paneEdge(uv));
  if(edgeLight<=0.)discard;
  vec2 b=branchAt(uv,time);
  vec3 tree=paint(b);
  float sun=.52+.23*sin(time*.88+uv.x*.24+uv.y*.12);
  rgb=expose(tree,tint,.31*sun,.12);
  // Petals rock on their long axes and turn edge-on as they fall.
  // Offset the two drifts so no two blossoms settle at the same time.
  float pane=step(300.,uv.x);
  for(int i=0;i<4;i++){
    float seed=float(i)+4.*pane;
    float d=fract((.121+.031*cos(seed*5.4))*time+.28*seed+.051*sin(seed*8.));
    float spin=4.7*seed+time*(1.7+.36*cos(seed));
    float wobble=time*1.15+seed*4.;
    vec2 centre=vec2(mix(279.8,316.1,pane)+5.3*sin(4.4*seed)+3.4*sin(wobble),180.+76.*d+1.48*sin(wobble*2.));
    vec2 v=uv-centre;
    float angle=.84*sin(wobble)+spin*.43;
    v=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*v;
    v/=vec2(.35+.88*abs(cos(spin)),1.46+.39*cos(seed));
    v.x+=.28*v.y*v.y;
    float r=length(v*vec2(1.+.22*v.y,1.));
    float petal=1.-smoothstep(.58,1.13,r);
    vec3 silk=mix(vec3(.92,.43,.45),vec3(1.,.96,.8),smoothstep(-.76,.59,v.x-v.y+.34*sin(spin)));
    rgb=mix(rgb,silk,petal*.94);
  }
  a=edgeLight;
`

export const pearSun = `
  float pool=throughBlossom(plate,dimensions,q,0.,time);
  vec3 brick=paint(q);
  float textureLight=clamp(.92+3.4*(lum(brick)-lum(blurPaint(q,3.))),.24,1.15);
  rgb=expose(brick,tint,1.32*textureLight,.12);
  a=pool*.8;
`

export const pearCoat = `
  float pool=throughBlossom(roomPrint,printSize,floorPt,actorWorld.y,pearTime);
  if(pool>0.){
    vec3 ray=normalize(vec3(-${dx},1.,-${dz}));
    color+=vec3(1.,.71,.36)*pool*(5.42*response(n,viewRay,ray,base,finish,rim)+.33*base+1.1*rim*sqrt(base));
  }
`
