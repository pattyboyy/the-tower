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
  const cover = patch('dressCover', [450, 101, 514, 101, 514, 224, 450, 224], 0xffda98, 1, 1, 0, 0)
  cover.renderOrder = -110
  const wall = patch('laceLight', [181, 115, 358, 27, 358, 145, 181, 230], 0xffcd82, 1, 1, 0, 0)
  const rug = patch('laceLight', [73, 370, 402, 218, 539, 265, 539, 436, 73, 436], 0xffcd82, 1, 1, 1, 0)
  wall.renderOrder = rug.renderOrder = -109
  Object.assign(rug.material, { stencilFuncMask: 5, stencilRef: 4 })
  // Fit the fanlight and threshold to the same sloping jambs.
  for (const [name, y, half] of [['mothFan', 185, 32.5], ['mothSill', 383.5, 19.5]]) {
    const pane = patch(name, [
      94.3, y - half + 20.4, 167.3, y - half - 20.4,
      167.3, y + half - 20.4, 94.3, y + half + 20.4,
    ], 0xffcd82, 1, 1, 0, 0)
    pane.renderOrder = -108
  }
  const foot = new Vector2()
  wall.material.uniforms.visitor = rug.material.uniforms.visitor = { value: foot }
  return (p, quiet) => {
    cover.visible = !quiet
    foot.set(p.x, p.y)
  }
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

// Air from the laundry lifts the loose film around a heavier dress.
// Leave the hanger on the rail and the pooled hem on the shelf.
export const dressCover = `
  float h=clamp((q.y-106.)/112.,0.,1.);
  float loose=smoothstep(109.,141.,q.y)*(1.-smoothstep(188.,217.,q.y));
  float phaseY=t*1.67-2.94*h;
  float gust=.58+.42*sin(.91*t+.2);
  float sway=gust*sin(phaseY)+.24*sin(2.36*phaseY+.17*q.x);
  loose*=smoothstep(451.,457.,q.x)*(1.-smoothstep(506.,512.,q.x));
  float side=smoothstep(8.,20.,abs(q.x-482.));
  float dx=loose*(.65+1.82*side)*sway;
  float dy=loose*side*(.58*gust+.4*sin(phaseY+q.x*.43));
  vec2 at=q+vec2(dx,dy);
  vec3 cloth=paint(at);
  float x=at.x-482., y=at.y;
  float film=smoothstep(457.,460.,at.x)*(1.-smoothstep(504.,506.,at.x));
  film*=smoothstep(107.,115.,y)*(1.-smoothstep(202.,218.,y));
  // The cover takes a cool reflection along each crease.
  float roll=x+1.23*sin(y*.082-1.1*t)+.84*sin(.043*y+.92*t);
  float curl=bell((roll+19.)*.46)+.76*bell((roll-19.1)*.66);
  float lip=bell((roll+16.)*.44)+bell((roll-16.5)*.42);
  vec3 glass=vec3(.71,.93,1.);
  cloth+=glass*(.035+.088*gust)*curl*film-.041*lip*film;
  // Sweep the warm reflection across the original sequin highlights.
  float angle=x+2.16*sin(y*.23)+12.*sin(1.21*t-.025*y);
  float strip=bell(angle*.158);
  float silk=film*(1.-smoothstep(10.,15.,abs(x)))*(1.-smoothstep(175.,198.,y));
  float spark=smoothstep(.32,.59,lum(cloth));
  cloth+=tint*silk*strip*(.081+.53*spark);
  // A few larger facets carry a soft flare as the reflection reaches them.
  const vec2 facets[6]=vec2[6](
    vec2(477.48,125.32),vec2(491.52,120.33),vec2(479.51,136.78),
    vec2(470.08,151.75),vec2(492.63,163.94),vec2(478.21,167.83)
  );
  float width=max(.25,.52*fwidth(q.x));
  for(int i=0;i<6;i++){
    vec2 v=at-facets[i];
    if(max(abs(v.x),abs(v.y))<6.){
      float shine=bell(angle*.265)*(.68+.32*cos(2.4*t+float(i)*4.));
      float halo=bell(length(v)*.66);
      vec2 cut=mat2(.94,.34,-.34,.94)*v;
      float ray=bell(cut.x*.44)*bell(cut.y/width)+bell(cut.x/width)*bell(cut.y*.36);
      cloth+=shine*(vec3(1.,.92,.81)*(.133/width)*ray+tint*.38*halo);
    }
  }
  rgb=cloth;
  a=fade*smoothstep(106.,113.,q.y)*(1.-smoothstep(216.,221.,q.y));
`

// The landing beyond the door lights both edges on the same slow cycle.
const receptionGlow = 'float glow=.79+.057*sin(.94*t)+.033*cos(1.65*t);'
export const mothFan = `
    // Reception light behind the arch. Straighten the sloping sill
    // before cutting the panes, then pick up the grain of the original glass.
    vec2 d=q-vec2(130.8,204.1);
    float h=-d.y-.56*d.x;
    float arch=length(vec2(d.x,(h-20.)*1.57));
    float lip=min(h,28.1-max(abs(d.x),h>20.?arch:0.));
    float pane=smoothstep(0.,1.1,lip);
    float r=length(vec2(d.x,h));
    float angle=atan(h,max(.01,abs(d.x)));
    float ray=abs(sin(6.*angle))*r/6.;
    float brass=max(bell((r-11.6)*1.55),bell((lip-1.4)*1.39));
    brass=max(brass,bell(1.9*ray)*smoothstep(10.,12.,r));
    vec3 base=paint(q);
    float textureLight=clamp(5.*(lum(base)-lum(blurPaint(q,2.77))),-.32,.38);
    float frost=softNoise(q*vec2(.35,.57))-.5;
    frost+=.31*sin(3.03*d.x+.14*frost);
    ${receptionGlow}
    float pool=bell((d.x+6.)*.042)*bell((h-17.)*.049);
    vec3 glass=mix(vec3(.66,.27,.08),vec3(1.,.81,.44),.81*pool+.18*frost);
    vec3 metal=vec3(.24,.145,.092)+vec3(.45,.28,.12)*bell((lip-1.71)*3.);
    rgb=mix(glass*(glow+textureLight+.15*frost),metal,brass);
    float rim=bell(lip*.44);
    vec3 frame=expose(base,vec3(1.,.48,.21),glow*(.29*pool+rim),.17);
    rgb=mix(frame,rgb,pane);
    a=fade;
`
export const mothSill = `
    // The same reception light leaks under the closed door.
    vec2 d=q-vec2(130.8,381.4);
    float sill=d.y+.56*d.x;
    float span=1.-smoothstep(20.,28.,abs(d.x));
    float strip=bell((sill+.044*sin(d.x*.68))*1.51)*span;
    ${receptionGlow}
    float pool=bell((d.x-5.)*.044)*bell((sill-4.)*.081)*smoothstep(0.,2.,sill);
    rgb=expose(paint(q),vec3(1.,.49,.16),glow*(3.8*strip+.85*pool),.41);
    a=fade;
`
