import { Vector2 } from 'three'
import { sin } from './navigation.js'

// A guest surrenders the other half of 26. The checked scarf belongs to
// the painted rack. Only animate a release observed while in this room.
export function cloakroom(patch) {
  const rack = patch('coatCheck', [268, 124, 357, 124, 357, 310, 268, 310], 0xffffff, 1, 1, 0, 0)
  rack.renderOrder = -110
  const { param, speed } = rack.material.uniforms
  let start
  return (taken, quiet, t) => {
    if (!taken) start = null
    else if (quiet || start === undefined) start = -Infinity
    else if (start === null) start = t
    param.value = taken ? Math.min(1, Math.max(0, (t - start) / 1.38)) : 0
    speed.value = quiet ? 0 : 1
  }
}

// Coordinates on a 4x detail of the painting, origin at (213, 88).
// Never alter the print. The wall, rail and woodwork continue from their
// exposed edges in the same perspective, behind the original brass post.
export const checkTools = `
  float wire(vec2 v,vec2 x,vec2 y){
    vec2 d=y-x;
    return length(v-x-d*clamp(dot(v-x,d)/dot(d,d),0.,1.));
  }
  float enamelNumber(vec2 v){
    vec2 two=v+vec2(8.,0.);
    float arc=max(abs(length(two+vec2(0.,5.))-5.8),two.y+3.);
    float a=min(arc,wire(two,vec2(5.1,-2.3),vec2(-5.8,9.)));
    a=min(a,wire(two,vec2(-5.8,9.),vec2(6.2,9.)));
    vec2 six=v-vec2(7.9,0.);
    float ring=abs(length(six-vec2(0.,3.))-6.1);
    float stem=wire(six,vec2(-5.6,0.4),vec2(2.4,-10.));
    return min(a,min(ring,stem));
  }
  float edgeAt(float d,float w){
    return 1.-smoothstep(-w,w,d);
  }
  float pegX(float y){return 332.-.008*(y-180.);}
  float velvetWidth(vec2 v){
    float x=v.x, y=v.y;
    float l=297.-.032*(y-250.)+12.*(1.-smoothstep(222.,273.,y));
    l-=27.*smoothstep(673.,701.,y);
    l=mix(l,353.+.14*(y-714.),smoothstep(709.,736.,y));
    float r=389.+.012*(y-265.)+.092*max(y-491.,0.)+5.*smoothstep(790.,843.,y);
    float top=187.+.015*pow(abs(x-356.),2.);
    float end=845.-.19*(x-376.);
    return max(max(l-x,x-r),max(top-y,y-end));
  }
`
export const coatCheck = `
    vec2 v=4.*(q-vec2(213.,88.));
    float x=v.x,y=v.y;
    float w=max(.85,.53*fwidth(x));
    if(x<231.||y<169.) discard;
    vec3 original=paint(q);
    float lift=smoothstep(.0,.24,param);
    float fall=smoothstep(.18,.83,param);
    float rest=smoothstep(.64,1.,param);
    float freed=smoothstep(.02,.35,param);
    float hang=smoothstep(328.,832.,y);
    float air=speed*(.63*sin(t*1.79-.006*y)+.37*sin(t*2.94-.012*y));
    float billow=air*hang*hang*16.;
    // Uncover the back of the rack. Project neighbouring strips along
    // the slant of the brass rail, the lower moulding and the counter.
    float section=y+.57*(x-330.);
    float dxL=mix(228.+.44*(x-305.),207.+.43*(x-280.),smoothstep(605.,682.,section))-x;
    float dxR=435.+.25*(x-373.)-x;
    float slope=mix(.57,.555,smoothstep(360.,670.,section));
    vec3 left=paint(q+.25*vec2(dxL,-slope*dxL));
    vec3 right=paint(q+.25*vec2(dxR,-slope*dxR));
    vec3 emptyRack=mix(left,right,smoothstep(274.,398.,x));
    // Avoid duplicating the loose checks to the left of the post.
    emptyRack=mix(emptyRack,right,smoothstep(677.,720.,section)*edgeAt(section-802.,9.));
    float post=x-pegX(y);
    float metal=edgeAt(abs(post)-6.2,w)*edgeAt(y-738.,w);
    float notch=velvetWidth(v);
    float cover=edgeAt(notch-5.,w+3.);
    cover=max(cover,edgeAt(abs(x-288.)-38.,8.)*edgeAt(abs(y-691.)-29.,9.));
    cover=max(cover,edgeAt(abs(x-328.)-28.,w+3.)*edgeAt(abs(y-464.)-261.,w));
    cover=max(cover,edgeAt(abs(x-274.)-23.,11.)*edgeAt(abs(y-548.)-147.,17.));
    cover*=smoothstep(176.,194.,y);
    cover=max(cover,edgeAt(abs(x-338.)-49.,12.)*edgeAt(abs(y-732.)-22.,7.));
    float base=edgeAt(length((v-vec2(328.,736.))*vec2(.64,1.))-10.6,w);
    cover*=1.-base;
    rgb=mix(original,emptyRack,cover);
    // Cloth on the counter gathers last. The nap and the individual
    // tassels come from the original scarf, even when the hem moves.
    vec2 pivot=vec2(346.+21.*lift+73.*fall,192.-23.*lift+499.*fall);
    vec2 scale=vec2(1.-.27*fall,1.-.75*fall);
    vec2 src=(v-pivot)/scale+vec2(346.,192.);

    float along=clamp((src.y-186.)/657.,0.,1.);
    src.x+=30.*sin(3.14*along)*sin(3.14*fall)-billow;
    src.y+=sin(.024*src.x+.019*src.y)*24.*fall*along;
    float contour=velvetWidth(src);
    float loose=smoothstep(550.,830.,src.y);
    vec3 cloth=paint(.25*src+vec2(213.,88.));
    float red=cloth.r-cloth.g;
    float scarlet=smoothstep(.01,.067,red);
    float fringe=smoothstep(785.,815.,src.y);
    float middle=edgeAt(contour+6.,4.)*edgeAt(src.y-715.,4.);
    float yarn=max(middle,max(scarlet,fringe*(1.-smoothstep(.052,.11,lum(cloth)))));
    float scarf=edgeAt(contour-1.,w)*yarn*(1.-smoothstep(.66,.86,param));
    float fold=sin(.095*src.x+.014*src.y+air*.63);
    cloth*=vec3(1.08,1.,.96)+.13*fold*loose;
    cloth+=vec3(.078,.016,.009)*scarlet*loose;
    float postShadow=edgeAt(abs(post-7.)-11.,12.)*edgeAt(y-736.,4.);
    postShadow+=1.4*exp(-length((v-vec2(333.,739.))*vec2(.029,.1)))*(1.-base);
    rgb*=1.-.36*postShadow*freed;
    // Keep contact at the end resting on the counter. Only the long
    // free end can catch the draught coming through the laundry door.
    float fixedEnd=edgeAt(x-345.,7.)*smoothstep(453.,684.,y);
    rgb=mix(rgb,cloth,scarf);
    rgb=mix(rgb,original,fixedEnd*(1.-freed));
    // Warm reflected edge of the cylindrical standard, preserved right
    // down to the counter foot. Only the loose end can cross in front.
    vec3 rod=paint(vec2(213.+.25*(pegX(y)+post*.53),88.+.25*y));
    rod=mix(rod,vec3(.12,.068,.041),.58);
    rod+=vec3(.17,.102,.044)*exp(-.3*(post+3.5)*(post+3.5));
    rod+=vec3(.31,.24,.18)*(1.-smoothstep(190.,303.,y));
    rgb=mix(rgb,rod,metal*smoothstep(182.,200.,y)*edgeAt(y-731.,4.)*(1.-scarf*freed));
    // A brass rim with an enamel centre and a pair of rivets.
    vec2 oval=(v-vec2(331.,211.))*vec2(.74,1.);
    float radius=length(oval);
    vec3 gold=mix(vec3(.31,.15,.055),vec3(1.,.81,.45),.55-.44*sin(.15*oval.y+.06*oval.x));
    vec3 enamel=mix(vec3(.70,.52,.32),vec3(1.,.95,.74),clamp(.65-.025*oval.y,0.,1.));
    float digit=enamelNumber(v-vec2(331.,211.));
    enamel=mix(enamel,vec3(.13,.075,.036),edgeAt(digit-1.65,w*.75));
    enamel=mix(enamel,gold,edgeAt(length(vec2(abs(oval.x)-16.,oval.y))-1.65,w));
    rgb*=1.-.62*edgeAt(length(oval-vec2(-2.,5.))-22.,w+3.);
    rgb=mix(rgb,gold,edgeAt(radius-22.,w));
    rgb=mix(rgb,enamel,edgeAt(radius-18.7,w*.75));
    // A split brass check on a cord. The second half comes to rest
    // beside the first after the handover.
    float arc=sin(24.*param)*sin(3.14159*param)*.26+speed*.062*sin(2.5*t);
    vec2 pos=v-vec2(331.,231.);
    vec2 cord=mat2(cos(arc),-sin(arc),sin(arc),cos(arc))*pos;
    float loop=wire(cord,vec2(0.),vec2(6.,29.));
    rgb=mix(rgb,vec3(.23,.105,.056),edgeAt(loop-1.8,w));
    rgb=mix(rgb,gold,edgeAt(loop-.75,w));
    vec2 tag=cord-vec2(6.,39.);
    float dist=length(tag);
    float split=tag.x+1.4*sin(tag.y*.72);
    float token=max(dist-17.,min(split+.76,.76-split+38.*(1.-rest)));
    rgb*=1.-.5*edgeAt(token-2.,w+2.);
    vec3 brass=gold*(.65+.27*cos(arc*23.+tag.x*.14));
    brass+=vec3(.31,.27,.18)*edgeAt(abs(dist-13.)-1.,w);
    vec2 wing=vec2(abs(tag.x),tag.y);
    float moth=min(length((wing-vec2(6.,-1.))*vec2(.9,1.1))-4.8,length(wing-vec2(4.4,5.))-3.6);
    brass*=1.-.63*edgeAt(moth,w);
    brass*=1.-.88*edgeAt(length(tag-vec2(-4.,-9.))-2.6,w);
    rgb=mix(rgb,brass,edgeAt(token,w));
`

// Both pools follow the room clock. Only the light on the rug can be
// interrupted by the visitor standing between it and the shade.
export function cloakLamp(patch) {
  const wall = patch('laceLight', [181, 115, 358, 27, 358, 145, 181, 230], 0xffcd82, 1, 1, 0, 0)
  const rug = patch('laceLight', [73, 370, 402, 218, 539, 265, 539, 436, 73, 436], 0xffcd82, 1, 1, 1, 0)
  wall.renderOrder = rug.renderOrder = -109
  Object.assign(rug.material, { stencilFuncMask: 5, stencilRef: 4 })
  const foot = new Vector2()
  wall.material.uniforms.visitor = rug.material.uniforms.visitor = { value: foot }
  return (p) => foot.set(p.x, p.y)
}

// Trace to the ground plane from the bulb above the hook. Stagger the
// perforations on consecutive rings, leaving an open centre under the rim.
export const lacePattern = `
  vec2 lampOffset(vec2 ground){
    return (ground-vec2(306.5,327.))*vec2(1.,1./${sin});
  }
  float brassLight(vec2 d,float clock){
    float r=length(d);
    float row=floor((r-54.)/31.);
    float count=20.+4.*row;
    float turn=.013*sin(clock*1.43)+.006*sin(clock*2.21);
    float angle=atan(d.y,d.x+.0001)+turn;
    float sector=fract(angle*(count/6.2831853)+.5*row+.5)-.5;
    vec2 hole=vec2(sector*3.8,(r-69.5-row*31.)*.145);
    float fleck=max(0.,exp(-dot(hole,hole))-.007)*smoothstep(54.,66.,r);
    float shade=1.-smoothstep(148.,231.,r);
    return shade*(.11+.34*exp(-.00018*r*r)+fleck*(.60+.21*sin(5.*angle+row+clock*.74)));
  }
`

export const laceLight = `
  vec3 paper=paint(q);
  if(param<.5){
    vec2 d=q-vec2(306.5,114.6);
    float cap=1.-smoothstep(.83,1.04,length(d/vec2(20.,12.)));
    float glow=exp(-dot(d,d)*.0019);
    float brass=cap*smoothstep(.32,.76,lum(paper));
    // Foreshorten the upper arc against the sloping plaster, above the rail.
    vec2 wall=vec2(d.x,1.54*(d.y+.51*d.x));
    float edge=smoothstep(-89.,-56.,wall.y)*(1.-smoothstep(8.,24.,wall.y));
    float spill=brassLight(wall*1.64,t)*edge*(1.-smoothstep(12.,29.,d.x));
    float light=1.+.032*sin(3.2*t)+.016*sin(5.7*t);
    a=max(glow, min(1.,spill*2.8))*(1.-smoothstep(14.,22.,d.y));
    rgb=expose(paper,tint,(1.9*brass+.29*glow+.55*spill)*light,.14);
  }else{
    vec2 d=lampOffset(q);
    vec2 foot=lampOffset(visitor);
    vec2 axis=foot/max(.001,length(foot));
    vec2 rel=d-foot;
    float along=dot(rel,axis);
    float side=length(rel-along*axis);
    float shadow=(1.-smoothstep(7.,31.,side))*smoothstep(-15.,11.,along)
       *(1.-smoothstep(.58,.94,along/max(34.,length(foot))));
    float beam=brassLight(d,t)*(1.-.98*shadow);
    rgb=expose(paper,tint,.92*beam,.068);
    a=smoothstep(0.,.065,beam);
  }
`
