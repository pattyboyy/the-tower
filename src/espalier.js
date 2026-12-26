import { score } from './cues.js'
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
  // The signal travels inside the strip of glass above the lift. The
  // round lens at its far end lights on the same beat as the bell.
  const [period, strike] = score.harvest[0]
  const indicator = patch('liftBell', [113, 183, 187, 183, 187, 294, 113, 294], 0xffad50, 1, 1, period, -strike)
  indicator.renderOrder = -101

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

// A row of incandescent bulbs behind ribbed glass. Work in the plane
// of the lintel for the lamps and the opposite plane for the handrail.
export const liftBell = `
  float age=mod(t+3.,param)-3.;
  if(age < -2.2 || age > 3.4)discard;
  float call=smoothstep(-2.2,-1.83,age)*(1.-smoothstep(-.1,.43,age));
  float arrival=smoothstep(-.035,.084,age)*(1.-smoothstep(.35,3.4,age));
  vec2 head=q-vec2(155.25,215.4);
  head.y+=.397*head.x;
  vec3 base=paint(q);
  // The shade hides the bulb. Only the rolled lower lip catches light.
  vec2 shade=q-vec2(170.56,199.34);
  float rim=shade.y-.025*shade.x+.029*shade.x*shade.x;
  float warm=smoothstep(.02,.34,age)*(1.-smoothstep(1.47,3.4,age));
  float funnel=smoothstep(-.32,1.16,rim)*bell((shade.x+.4*shade.y)/(6.4+.45*max(0.,shade.y)));
  funnel*=bell(shade.y/26.)*(1.-smoothstep(174.,178.,q.x));
  float aa=clamp(fwidth(q.y)*.53,.11,.64);
  if(q.y<234.){
    vec2 bulb=head-vec2(11.98,.02);
    vec2 red=head+vec2(11.81,0.);
    float lens=1.-smoothstep(1.53-aa,1.53+aa,length(bulb*vec2(1.2,.88)));
    float stop=1.-smoothstep(.97-aa,1.13+aa,length(red*vec2(1.12,.69)));
    float x=clamp(floor(head.x/2.06+.5),-3.,3.);
    vec2 cell=head-vec2(2.06*x,0.);
    float light=smoothstep(-.28,.01,age-.22*(x-4.));
    light*=1.-smoothstep(.16+x*.05,.94+x*.05,age);
    float bar=1.-smoothstep(-aa,aa,max(abs(cell.x)-.77,abs(cell.y)-1.21));
    float heat=light*(.48+.34*bell((age-.22*(x-4.))/.24));
    float lit=arrival*(.75+.34*bell((age-.11)/.19));
    float halo=lit*bell(length(bulb)/5.6)+call*bell(length(red)/4.6);
    halo+=.51*bell(head.y/4.)*bell(head.x/9.)*smoothstep(-1.85,-.45,age)*(1.-smoothstep(0.,1.28,age));
    float stria=.87+.13*sin(head.y*7.)*(1.-smoothstep(.12,.25,aa));
    rgb=expose(base,tint,heat*bar*stria*2.3+lit*lens*3.6+halo*.56,.66);
    rgb=expose(rgb,vec3(1.,.18,.053),call*stop*2.5,.76);
    float lip=(1.-smoothstep(6.5,8.2,abs(shade.x)))*bell(rim/(.33+aa));
    float glow=.46*bell(length(shade*vec2(.71,1.))/5.)+1.8*lip;
    rgb=expose(rgb,vec3(1.,.81,.43),warm*glow,.75);
    a=fade;
  }else{
    vec2 button=q-vec2(123.45,271.58);
    float glint=call*(.66*bell(length(button)/4.2)+2.8*bell(length(button)/1.13));
    float y=q.y-259.67-.394*(q.x-131.);
    float rail=bell(y/1.2)*smoothstep(.39,.7,lum(base));
    float bounce=arrival*bell((q.x-159.)/10.8);
    float oak=bell((q.y-245.)/26.)*smoothstep(234.,241.,q.y)*(1.-smoothstep(168.,172.,q.x));
    rgb=expose(base,tint,bounce*(1.1*rail+.27*oak),.36);
    rgb=expose(rgb,vec3(1.,.17,.035),glint,.68);
    a=fade;
  }
  rgb=expose(rgb,vec3(1.,.79,.39),warm*funnel*.61,.49);
`
