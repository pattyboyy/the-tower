import { dialCloud, dialFloor } from './dial-light.js'
import { sin } from './navigation.js'
import { waterline, swell, sunX, sunZ } from './shore.js'
import { conveyor } from './mail-belt.js'
import { stokerFragments } from './stoker.js'
import { airMeter, booth, handset } from './carrier.js'
import { crossing } from './harbour.js'
// Local coordinates on the illustrated surface. Each panel is rendered only
// over its own bounds, in the same sRGB space as the original photograph.
// The hand and the projected shadow use the same escapement.
const reverseTick = `
    float snap=fract(t);
    float tick=floor(t)-1.+smoothstep(0.,.109,snap)+.065*bell((snap-.132)*39.);
    float angle=tick*6.2831853/60.;
    vec2 axis=-vec2(sin(angle),cos(angle));
  `

// Each pair of painted spokes frames a lozenge. The same six panes
// cast softer, wider patches of colour on the gallery floor.
const bevels = `
      float sector=atan(aperture.x,-aperture.y)*1.9098593+3.;
      float across=fract(sector)-.5;
      float u=abs(across)*25.;
      float cut=abs(span-46.)+1.54*u;
      vec3 gem=mix(vec3(.19,.54,.56),vec3(.94,.42,.10),mod(floor(sector),2.));
`

const parasolEdge = `
    // The back of the ochre parasol stands in front of the breakers.
    float dx=q.x-400.;
    float crown=460.96+max(-.214*dx,.116*dx)+.69*max(0.,dx-12.4);
    float side=abs(dx)-19.15+.58*max(0.,467.6-q.y);
    float dry=max(side,crown-q.y);
`

export const scenery = {
  herbSpray: `
    vec2 d=q-vec2(395.,610.);
    float aa=clamp(.57*fwidth(d.y),.08,.68);
    float jet=0.,dew=0.;
    // Pressure changes reach. A high arc responds first near the rose,
    // reaching the leaves about three quarters of a second later.
    for(int i=0;i<5;i++){
      float k=float(i);
      float x=max(d.x,0.);
      float span=30.+4.67*k;
      float flight=.69+.027*k;
      float reach=span+4.1*sin(1.42*(t-flight*x/span));
      float u=x/reach;
      float fall=34.+1.5*k;
      float lift=14.+3.3*k;
      float arc=u*((fall+lift)*u-lift);
      float delta=d.y-arc;
      float breakup=sin((u*flight-t)*52.+k*13.)*.5+.5;
      float width=.082+aa+.151*u;
      float stream=bell(delta/width);
      float bead=bell((delta-.8*u*sin(24.*u+3.*k))/width);
      float body=1.-smoothstep(.13,.73,u);
      float mist=mix(bead*smoothstep(.45,.96,breakup),stream,body);
      jet+=mist*smoothstep(-.15,.57,d.x)*(1.-smoothstep(.91,1.,u));
      dew+=bell((x-reach)*.32)*bell((d.y-fall)*.74)*breakup;
    }
    // A curved copper elbow and two collars on the threaded nozzle.
    vec2 e=vec2(d.x+2.,d.y-1.6);
    float run=length(min(e,vec2(0.)));
    float pipe=(1.-smoothstep(.68-aa,.72+aa,abs(run-1.6)))*
      (1.-smoothstep(7.,10.5,d.y))*(1.-smoothstep(-1.,0.,d.x));
    float sleeve=abs(e.x-.93)-1.29;
    float crown=max(sleeve,abs(d.y)-1.-.31*bell((sleeve+.34)*3.4));
    float collar=max(abs(e.y-2.21)-.69,abs(e.x+1.6)-1.06);
    float metal=min(crown,collar);
    float cap=1.-smoothstep(-aa,aa,metal);
    float head=max(pipe,cap);
    vec3 copper=vec3(.57,.34,.16)*(.54+.83*bell((run-1.88)*5.));
    float rib=bell((sleeve+.39)*5.);
    vec3 brass=vec3(.75,.5,.25)*(.42+.38*rib+.55*bell((d.y+.46)*2.9)+.53*bell((e.y-1.8)*4.));
    copper=mix(copper,brass,cap)*(1.-.68*smoothstep(4.,10.,d.y))*(.89+.18*noiseAt(q*2.));
    rgb=mix(tint,copper,head);
    a=max(head,min(.74,.41*jet+.14*dew));
  `,

  jadeShade: `
    // Follow the rolled edge of the shade, including the slight rake of the desk.
    vec2 d=q-vec2(377.15,286.2);
    float y=d.y+.024*d.x;
    float x=abs(d.x);
    float aa=clamp(.54*fwidth(y),.09,.59);
    float power=smoothstep(-.64,.275,param);
    float edgeDist=4.36-y-.003*x*x;
    float side=8.27-x-.092*max(0.,1.2-y);
    float inside=min(min(side,edgeDist),y+4.1);
    float pane=smoothstep(.12,.6,inside);
    float bend=d.x*(1.+.008*y*y);
    float flute=sin(2.64*bend+.12*sin(d.x));
    float hot=bell((d.x+1.1)*.185);
    vec3 glaze=vec3(.23,.93,.61)*(.24+.76*power);
    vec3 gold=vec3(.94,.69,.35)*(.53+.47*power);
    float rim=bell((edgeDist-.27)/(.265+.41*aa))*(1.-smoothstep(7.6,8.31,x));
    float line=bell((edgeDist-1.01)/(.104+.42*aa));
    float reflection=bell((y+1.5-.022*x*x)*2.4)*bell((d.x+2.)*.21);
    float cap=bell((side-.34)*2.25)*bell((y-.3)*.44);
    float mount=length(vec2(x-8.05,y-.11));
    float pin=1.-smoothstep(.68-aa,.74+aa,mount);
    vec3 base=paint(q)*(.31+.69*power);
    rgb=base*(.82+.108*flute)+glaze*(.084+.33*reflection+.16*hot);
    a=pane*.83;
    float metal=max(rim,max(.56*line*pane,max(cap,pin)));
    float bevel=.48*bell((mount-.54)*5.)+.56*bell(mount*4.);
    rgb=mix(rgb,gold*(.87+.34*hot-.42*pin+bevel),metal);
    a=max(a,metal);
  `,

  pearEnamel: `
    vec2 d=c*vec2(14.,5.5);
    float aa=clamp(.52*fwidth(d.y),.09,.64);
    float x=abs(d.x);
    float edgeDist=min(11.2-x,min(3.82-abs(d.y),13.6-x-abs(d.y)));
    float rim=bell((edgeDist-.56)/(.23+.35*aa));
    vec3 glaze=q.x<447.||q.x>574.?vec3(.52,.19,.105):vec3(.11,.275,.22);
    float pin=bell((x-9.47)*2.1)*bell(d.y*2.1);
    float rule=smoothstep(2.8,3.5,x)*(1.-smoothstep(7.3,8.2,x))*bell(d.y*3.1);
    vec2 f=d-vec2(.06,.27);
    f.x+=.055*f.y;
    float bulb=length(f-vec2(0.,.64))-1.69;
    float neck=length(f*vec2(1.34,1.)+vec2(0.,.83))-1.19;
    float pear=min(bulb,neck)-.22*bell((bulb-neck)*1.34);
    float leaf=length(vec2(f.x-1.06,2.05*(f.y+2.56+.19*(f.x-1.06))))-.93;
    float mark=1.-smoothstep(-aa,aa,min(pear,leaf));
    float light=.54+.33*bell((q.x-(q.x<510.?432.:570.))*.034);
    rgb=mix(glaze,tint,max(max(rim,mark),max(rule,pin)))*light;
    rgb+=.13*bell((d.x+.37*d.y+5.)*.47)*tint;
    rgb*=.87+.22*noiseAt(q*2.)-.047*d.y;
    rgb*=.32+.68*smoothstep(-.18,.43,edgeDist);
    a=smoothstep(-.55-aa,-.55+aa,edgeDist);
  `,

  boxFlap: `
    // Flatten the bank of boxes, then project the door about its top hinge.
    vec2 d=q-vec2(260.6,92.7);
    float v=d.y-.425*d.x+1.47;
    float aa=clamp(.51*fwidth(v),.08,.58);
    float age=fract(t)/speed;
    float clock=age>8.?age-1./speed:age;
    float lift=smoothstep(-.21,.025,clock)*(1.-smoothstep(.31,.59,clock));
    float rebound=bell((clock-.64)*29.);
    float angle=1.98*lift+.24*rebound;
    float push=sin(angle);
    float drop=max(.1,cos(angle)+.66*push);
    float h=2.89*drop;
    float u=d.x+.77*push*clamp(v/drop,0.,2.89);
    float edge=min(3.2-abs(u),min(v,h-v));
    float panel=smoothstep(-aa,aa,edge);
    float rim=bell((edge-.21)/(.094+.54*aa));
    float pin=bell((abs(d.x)-2.51)*3.);
    float hinge=(1.-smoothstep(.19,.21+aa,abs(v)))*(1.-smoothstep(3.2,3.41,abs(d.x)));
    float reflection=bell((u-3.7*lift+1.42)*.96);
    vec3 brass=vec3(.74,.52,.26);
    vec3 face=brass*(.53+.46*rim+.28*reflection-.18*v);
    face+=vec3(.52,.64,.56)*(.12+.54*push)*reflection;
    vec3 bar=mix(brass,vec3(1.,.92,.61),pin)*(.6+.48*bell((v+.12)*6.));
    float recess=(1.-smoothstep(1.18,1.4,abs(u)))*bell((v/drop-1.74)*3.4);
    face*=1.-.82*recess;
    face+=vec3(.46,.32,.17)*bell((v/drop-2.09)*6.7)*(1.-smoothstep(1.15,1.49,abs(u)));
    float pinHead=bell((abs(u)-2.43)*3.6)*bell((v/drop-1.42)*3.1);
    face+=vec3(.54,.42,.23)*pinHead;
    rgb=mix(face,bar,hinge);
    a=max(panel,hinge);
  `,
  ...stokerFragments,
  lastCollection: `
    // A letter caught under the slot. Keep its top edge fixed and let
    // the loose end curl up when a draught comes through the sorting door.
    vec2 v=q-vec2(582.06,237.07);
    v.y-=.41*v.x;
    float wind=.5+.5*sin(t*2.6+.53*sin(4.3*t));
    float lift=wind*wind*(.72+.28*sin(6.2*t));
    float h=5.43-1.4*lift;
    float curl=clamp(v.y/h,0.,1.);
    float bend=curl*(2.-curl)+lift*curl*curl;
    float u=v.x+2.17*bend;
    float edge=max(abs(u)-3.06,max(-v.y,v.y-h-.18*u*lift));
    float sheet=1.-smoothstep(-.08,.14,edge);
    float shade=max(abs(v.x+1.46+.77*lift)-3.26,abs(v.y-3.64)-3.);
    vec3 base=paint(q)*(1.-.58*(1.-smoothstep(-.46,1.,shade)));
    vec2 paper=vec2(u,4.6*curl);
    float seam=abs(paper.x)*.72+paper.y-3.1;
    float trim=max(abs(u)-2.51,paper.y-4.);
    float stripe=sin(3.82*(u-.7*paper.y));
    vec3 ink=mix(vec3(.062,.215,.32),vec3(.79,.126,.046),step(0.,stripe));
    vec3 stock=mix(tint,ink,smoothstep(-.05,.1,trim)*smoothstep(.13,.49,abs(stripe)));
    stock*=1.-.48*bell((seam-.08)*5.);
    stock+=.18*bell((seam+.13)*7.);
    float seal=length(paper-vec2(.02,3.));
    stock=mix(stock,vec3(.69,.076,.031)*(.61+.55*bell((seal-.45)*9.)),1.-smoothstep(.54,.7,seal));
    stock+=vec3(.29,.19,.08)*bell(length(paper-vec2(.2,2.75))*5.);
    float light=.32+.42*bell((curl-.26-.43*lift)*2.1)+.035*u;
    light*=smoothstep(-.04,.69,v.y)*(.86+.28*softNoise(3.4*paper));
    // The embossed postal wings on the access panel catch the wall lamp.
    vec2 g=v-vec2(-.79,13.28);
    vec2 wing=vec2(abs(g.x),g.y+.27*abs(g.x));
    float plume=max(abs(wing.y)-.88,wing.x-2.98-.56*wing.y);
    float boss=length(g);
    float mark=min(max(plume,1.22-boss),boss-1.14);
    float metal=1.-smoothstep(-.11,.13,mark);
    float brass=.44+.21*cos(wing.y*7.)+.052*g.x;
    brass=mix(brass,.26+.51*bell((boss-.91)*6.),step(boss,1.16));
    base=mix(base,brass*vec3(.87,.56,.24),metal*(.64+.3*softNoise(q*2.)));
    rgb=mix(base,stock*light,sheet);
    a=fade*max(max(sheet,metal),1.-smoothstep(.77,1.12,shade));
  `,
  loftBasin: `
    // One drop at the lip of the mixer, then a second ring in its wake.
    vec2 d=q-vec2(789.64,591.34);
    float age=mod(t+.94,3.83);
    float fall=clamp((age-1.34)/.22,0.,1.);
    float size=smoothstep(.03,1.34,age);
    vec2 drop=vec2(d.x,d.y-.8*size-10.55*fall*fall);
    float bead=length(drop/vec2(.68,1.02+.63*fall));
    float body=(1.-smoothstep(.71*size,1.26*size+.01,bead))*step(age,1.56);
    float neck=bell(d.x*3.)*bell(d.y*1.56)*size*(1.-smoothstep(0.,.22,fall));
    vec3 glass=mix(vec3(.18,.27,.29),vec3(.87,.82,.69),smoothstep(-.15,1.03,drop.y-drop.x));
    glass+=.79*bell(length(drop-vec2(.26,-.4))*2.7);
    vec2 water=vec2(d.x,(d.y-11.35)*2.17);
    float grain=noiseAt(q*1.26);
    float radius=length(water)+.54*(grain-.5);
    vec2 sink=(q-vec2(777.6,601.75))/vec2(19.4,9.18);
    float rim=1.-smoothstep(.82,1.,abs(sink.x)+abs(sink.y));
    float hit=max(0.,age-1.56);
    float front=29.*hit;
    float width=1.7/(1.+1.32*hit);
    float ring=bell((radius-front)*width)+.49*bell((radius-front+3.1)*width);
    float dark=bell((radius-front-1.)*width);
    float wave=rim*smoothstep(0.,.04,hit)*(1.-smoothstep(.18,1.19,hit));
    float reflection=bell(.84*(water.x+.77*sin(water.y*.56+hit*10.)));
    vec3 base=paint(q);
    vec3 pool=expose(base,tint,.27+.41*reflection,.14);
    pool=mix(pool,vec3(.17,.3,.33),.21);
    pool+=wave*.36*(paint(q+.49*ring*vec2(.4,1.))-base);
    pool*=1.-.34*dark*wave;
    pool+=wave*ring*(.064+.38*reflection+.21*grain)*vec3(1.,.88,.69);
    float cover=max(body,neck);
    rgb=mix(pool,glass,cover);
    a=max(rim*(.54+.43*wave),cover);
  `,
  loftRecord: `
    // An opened sleeve on the low box. Flatten the top of the box,
    // then turn the paper a few degrees underneath the record.
    vec2 f=q-vec2(504.,803.);
    vec2 d=vec2(f.x+.18*f.y,(f.y-.057*f.x)*1.93);
    vec2 v=mat2(.985,.17,-.17,.985)*(d+vec2(2.17,.7));
    float border=max(abs(v.x),abs(v.y));
    float paper=1.-smoothstep(11.67,12.12,border);
    float grain=softNoise(q*4.1);
    float rim=smoothstep(10.94,11.56,border+.25*grain);
    vec3 pulp=vec3(.82,.61,.4);
    vec3 printInk=vec3(.036,.25,.245);
    float arc=length(v+vec2(9.,1.2));
    float bands=bell((arc-9.)*1.7)+bell((arc-7.6)*2.);
    vec3 card=mix(printInk,vec3(.7,.18,.054),smoothstep(-.22,.22,v.y-.6*v.x-3.));
    card=mix(card,pulp,min(1.,rim+bands+.82*bell((v.x+9.)*2.)));
    // The board has a turned corner and a worn ring where the disc sat.
    float crease=smoothstep(18.1,18.53,v.y-v.x+.4*grain);
    card=mix(card,pulp*.72,crease);
    card+=.092*pulp*bell((length(v)-10.21)*2.7)*grain;
    card*=.59+.26*grain-.006*v.x;
    vec2 g=d-vec2(3.14,.57);
    float r=length(g);
    float disc=1.-smoothstep(10.79,11.2,r);
    vec2 axis=g/max(r,.01);
    float track=.5+.5*cos(9.7*r);
    vec2 beam=(q-vec2(447.,727.))/vec2(240.,125.);
    beam.y-=.736*beam.x;
    float sweep=headlightBeam(beam,time*speed);
    float fan=bell((axis.y+.61*axis.x-.43*sweep)*3.6);
    float line=bell((axis.y+.87*axis.x-.37*sweep)*11.);
    float glint=(.54*fan+.49*line)*(.42+.21*track+.24*grain);
    vec3 wax=vec3(.058,.038,.049)+mix(vec3(.43,.32,.26),tint*.69,sweep)*glint*(.61+1.07*sweep);
    wax+=vec3(.67,.5,.31)*(.49*bell((r-10.68)*4.)+.18*bell((r-4.51)*4.));
    vec3 label=mix(vec3(.86,.41,.085),pulp,step(g.y,-.9));
    label*=.22+.65*smoothstep(.37,.65,r);
    label*=1.-.41*bell((r-2.83)*6.)-.36*bell((g.y-.95)*5.)*bell(g.x*.64);
    label+=vec3(.16,.12,.09)*bell((r-.56)*7.)*step(g.y,0.);
    wax=mix(wax,label,1.-smoothstep(3.33,3.71,r));
    float coverEdge=max(abs(v.x-.56),abs(v.y-1.49));
    float shade=1.-smoothstep(11.,13.52,coverEdge);
    float under=1.-smoothstep(10.,12.2,length(g-vec2(.4,1.3)));
    vec3 base=paint(q);
    rgb=mix(mix(base*(1.-.61*shade),card,paper)*(1.-.66*under),wax,disc);
    a=fade*min(1.,shade+under+disc+paper);
  `,
  directoryGlass: `
    // Flatten the slope of the brass rail in the original painting.
    vec2 sheet=q-vec2(486.,148.);
    sheet.y-=.55*sheet.x;
    float x=sheet.x,y=sheet.y;
    vec3 paper=paint(q);
    float lamp=bell((x-28.)/(16.+.42*max(0.,y)))*bell((y-8.)/44.);
    float bar=(1.-smoothstep(10.,12.,abs(x-28.)))*bell((y-7.3)*1.45);
    float pool=smoothstep(6.,8.,y)*lamp;
    float warmth=.98+.014*sin(t*2.31)+.01*sin(t*5.27);
    vec3 lit=paper*(1.+vec3(.89,.59,.18)*pool*warmth);
    lit+=vec3(.84,.56,.24)*(bar*.74+.17*lamp*bell((y-7.)*.29));

    // Fine pencil marks across the two banks of type, softened at a distance.
    float row=floor((y-2.)/2.72);
    float stop=hash(row+19.*step(41.,x));
    float d=abs(mod(y-2.,2.72)-1.36);
    float aa=max(.11,.52*fwidth(y));
    float rule=(1.-smoothstep(.095,.16+aa,d))*.22/(.22+aa);
    float leftBank=smoothstep(2.,3.,x)*(1.-smoothstep(18.+7.*stop,19.+7.*stop,x));
    float rightBank=smoothstep(45.,46.,x)*(1.-smoothstep(60.+9.*stop,61.+9.*stop,x));
    float ink=(leftBank+rightBank)*step(.07,stop)*smoothstep(7.,10.,y)*(1.-smoothstep(86.,90.,y));
    lit=mix(lit,mix(vec3(.53,.095,.04),vec3(.078,.06,.062),step(41.,x)),rule*ink);

    // Only the painted blue reflection catches light from the rainy arch.
    float cool=smoothstep(.011,.19,paper.b-paper.r);
    float passage=sin(.49*t+.38*sin(t*.68));
    float pane=bell((x-25.-10.*passage)/10.);
    float rain=noiseAt(vec2(3.*x,.31*q.y-7.*t));
    lit+=vec3(.15,.32,.4)*cool*pane*(.38+.62*rain);
    rgb=lit;
    a=fade;
  `,
  compassRose: `
    // The warm and cool reflections pick up the existing inlay. Read
    // the brass from the plate to retain the green marble and its chips.
    vec3 base=paint(q);
    vec2 v=(q-vec2(291.4,271.3))*vec2(1.,2.24);
    float r=length(v);
    float bronze=smoothstep(.015,.092,base.r-base.g)*smoothstep(.03,.13,base.r-base.b);
    float relief=lum(base)-lum(blurPaint(q,3.3));
    float polished=clamp(.36+relief*2.95+.44*base.r,.06,1.);
    float grit=noiseAt(q*vec2(1.27,3.3));
    float lip=smoothstep(44.6,46.,r);
    float turn=.2+.91*sin(.57*t+.31*sin(.92*t))+.28*sin(1.28*t);
    vec2 axis=vec2(cos(turn),sin(turn));
    float ridge=dot(v,axis);
    float pane=dot(v,vec2(.82,-.42))-26.*sin(.78*t+.47*sin(.63*t));
    float glint=bell(ridge*.087)+.47*bell((ridge-4.)*.42);
    float warm=.16+.44*bell((pane+5.)*.047)+.58*bell((pane-2.)*.158);
    float bars=bell((pane-8.)*.63)+.48*bell((pane+8.)*.44);
    float flash=mix(warm+.47*bars,.24+.92*glint,lip);
    float pale=bell((v.y+.58*v.x+21.-13.*cos(.78*t))*.156);
    vec3 spec=vec3(1.,.66,.27)*flash+vec3(.22,.34,.41)*pale;
    vec3 energy=spec*(.8+.27*grit)*polished;
    rgb=base*(.91+.1*grit)+(1.-base)*(1.-exp(-energy));
    a=bronze*(1.-smoothstep(49.,51.,r))*fade;
  `,

  condensation: `
    // The last bead hangs from the galvanized lip before it breaks free.
    float age=mod(t,2.1);
    float fall=clamp((age-1.45)/.65,0.,1.);
    float grow=smoothstep(.18,1.45,age);
    float stretch=1.+1.45*grow+4.8*fall;
    vec2 d=q-vec2(173.,191.7+2.2*grow+183.6*fall*fall);
    vec2 bead=d/vec2(.39+.55*grow,stretch);
    float mass=length(bead);
    float edgeLight=bell((mass-.75)*4.);
    float glint=bell(length((bead+vec2(.34,-.14))*vec2(2.8,1.76)));
    float thread=bell(d.x*3.)*smoothstep(191.,193.,q.y)*step(q.y,194.)*(1.-smoothstep(.0,.11,fall));
    rgb=mix(vec3(.025,.1,.12),vec3(.84,1.,1.),clamp(.38*edgeLight+.47*bead.y+glint+.24+thread,0.,1.));
    a=max(.61*thread,.95*(1.-smoothstep(.66,1.24,mass)))*smoothstep(.0,.36,age);
  `,
  cornetGlass: `
    // Unroll the curved front pane of the ice cream cart. The canopy
    // bends at the top, while the bulbs reflect in the lower lip.
    vec2 d=q-vec2(510.45,348.68);
    float h=(d.y-.573*d.x)/17.99;
    float x=(d.x+4.68*h+2.27*sin(3.14159*h))/30.25;
    float rim=smoothstep(.0,.036,min(edge(x),edge(h)));
    float sun=.5+.5*sin(t*3.4);
    float stripe=x*5.3+.58*h+.51*sin(h*3.14159);
    float fold=sin(stripe*6.28318);
    float sheen=bell((h-.27)*4.6);
    float bulb=x*9.;
    vec2 b=vec2(fract(bulb)-.5,(h-.62-.1*x)*3.5);
    float wave=.5+.5*cos(floor(bulb)*.92-3.4*t);
    float glow=(.11+.89*wave*wave*wave)*(bell(length(b)*10.)+.25*bell(length(b)*3.2));
    vec3 base=paint(q);
    vec3 cloth=mix(vec3(1.,.38,.12),vec3(1.,.93,.72),smoothstep(-.29,.29,fold));
    rgb=expose(base,cloth,sheen*(.37+.25*sun),.44);
    rgb=expose(rgb,tint,glow*2.85,.67);
    a=rim*(.76+.23*noiseAt(q*vec2(1.8,3.4)));
  `,
  boardingPool: `
    // Distances along the platform and out from its sloping edge.
    bool rear=q.x>599.;
    vec2 d=q-(rear?vec2(649.,310.):vec2(554.,280.));
    float depth=d.y-.302*d.x;
    float mask=fade*smoothstep(0.,4.,depth)*(1.-smoothstep(31.,47.,depth));
    // The switch box in the foreground cuts across the rear puddle.
    if(rear) mask*=1.-smoothstep(637.,640.,q.x)*smoothstep(321.,324.,q.y+.13*(q.x-650.));
    vec3 stone=paint(q);
    float grainy=noiseAt(q*vec2(.26,1.63));
    float wet=smoothstep(.12,.41,lum(stone))*(.19+1.12*grainy);

    // Two offset trains of elliptical capillary waves. Let reflected
    // fragments break at the crests, leaving dark grout between them.
    float slope=0., rim=0.;
    for(int i=0;i<2;i++){
      float k=float(i);
      float beat=time*(.83+.21*k)+.42*k+(rear?.37:0.);
      float age=fract(beat);
      float seed=floor(beat)+k*13.;
      vec2 impact=vec2(-16.+28.*k+7.*hash(seed),7.+13.*hash(seed+3.));
      if(!rear)impact.y+=11.;
      vec2 v=(d-impact)*vec2(1.,2.35);
      float r=length(v);
      float dist=r-12.5*sqrt(age);
      float width=max(.67,fwidth(r));
      float crest=(bell(dist/width)+.46*bell((dist+3.)/width))*(1.-age);
      float side=v.y/max(.3,r);
      float bead=bell(v.x*2.)*bell((v.y+5.*sin(age*14.))*.9)*(1.-smoothstep(.03,.2,age));
      rim+=bead*1.4;
      slope+=side*crest;
      rim+=crest*abs(side)*(.32+.75*grainy);
    }

    float across=d.x+(rear?.69:.1)*depth+(grainy-.5)*7.+slope*7.;
    float streak=bell(across*.166)+.44*bell((abs(across)-9.)*.54);
    float glow=bell(across*.052)*bell((depth-16.)*.041);
    float shimmer=(.07+.93*param)*glow*(.13+streak*wet*1.53);
    vec3 light=mix(tint,vec3(1.,.91,.68),.55*streak);
    vec3 glints=expose(stone,light,shimmer,.44);
    rgb=mix(glints,light,clamp(rim*(.27+.68*param)+.23*slope,0.,1.));
    a=mask;
  `,
  lifeRing: `
    // The fence recedes up the bridge. The cork face sits proud of the mesh.
    vec2 d=q-vec2(454.25,246.25);
    vec2 p=vec2(d.x/.81,(d.y+.565*d.x)/.93);
    float radius=length(p);
    vec2 dir=p/max(radius,.001);
    float angle=atan(p.y,p.x);
    float aa=clamp(.62*fwidth(radius),.075,1.2);
    float salt=noiseAt(q*2.84)-.5;
    float edge=radius-8.8+salt*.19;
    float face=1.-smoothstep(2.06-aa,2.06+aa,abs(edge));
    float rear=1.-smoothstep(1.94-aa,2.16+aa,abs(length(p+vec2(1.22,.75))-8.8));
    float shade=bell((length(p+vec2(2.15,-.1))-8.8)*.3);
    vec3 wall=paint(q)*(1.-.49*shade);

    // A loop over the top rail and four arcs of grab line.
    float span=clamp((p.y+26.)/16.,0.,1.);
    float sling=abs(abs(p.x+.15*sin(span*3.14))-(.51+.88*span));
    float knot=1.-smoothstep(.78-aa,1.04+aa,length(vec2(p.x*.78,(p.y+25.15)*.72)));
    float hanger=(1.-smoothstep(.34-aa,.34+aa,sling))*step(-26.45,p.y)*step(p.y,-9.);
    float wave=sin(2.*angle+.65);
    float cord=abs(radius-10.52-(2.1+.72*dir.y)*wave*wave);
    float line=(1.-smoothstep(.23-aa,.34+aa,cord));
    vec3 rope=vec3(.75,.65,.5)*(.78-.15*dir.y+.11*sin(angle*108.+p.y*2.));
    wall*=1.-.42*max(bell((cord+.22)*1.65),hanger);
    rope*=1.+.18*hanger*sin(p.y*8.+p.x*3.);
    wall=mix(wall,rope,max(line,hanger));
    wall=mix(wall,vec3(.52,.39,.24)*(.8+.28*sin(p.y*9.)),knot);
    float bands=1.-smoothstep(.32-aa*.14,.38+aa*.14,abs(wave));
    vec3 canvas=mix(vec3(.72,.255,.113),vec3(.79,.747,.63),bands);
    vec3 normal=vec3(dir*edge*.48,sqrt(max(0.,1.-edge*edge*.23)));
    float light=dot(normal,vec3(-.35,-.76,.58));
    float wear=.95+.29*salt+.22*(noiseAt(q*.82)-.5);
    vec3 lit=canvas*wear*(.73+.42*light-.15*dir.y);
    lit+=vec3(.15,.21,.21)*pow(max(0.,light),11.);
    lit+=vec3(.68,.12,.032)*param*max(0.,normal.x-normal.y);
    float seam=bell((abs(wave)-.38)*33.);
    lit*=1.-seam*.21;
    lit=mix(lit,vec3(.67,.53,.32),.52*smoothstep(.25,.49,salt)*bell(edge*.48));
    rgb=mix(mix(wall,canvas*.4,rear),lit,face);
    a=max(max(face,rear),max(max(max(line,hanger),knot),step(.002,shade)));
  `,
  drainTube: `
    // The polygon follows the light. Keep the feather in painting coordinates.
    vec2 uv=(q-vec2(704.,474.))/vec2(67.5,60.5);
    fade=1.-smoothstep(.88,1.,max(abs(uv.x),abs(uv.y)));
    vec3 base=paint(q);
    vec2 d=q-vec2(729.5,433.2);
    float h=d.y-.48*d.x;
    float power=clamp((amount-.051)/.269,0.,1.);
    float aa=clamp(.64*fwidth(d.x),.12,1.);
    float face=smoothstep(.38,.79,lum(base))*(1.-smoothstep(.0,.67,max(abs(d.x)-10.6,abs(h)-2.68)));
    float rib=cos(d.x*5.62)*(1.-smoothstep(.22,.54,aa));
    float bar=bell((abs(d.x)-6.66)/(.26+.48*aa));
    vec3 tube=mix(vec3(.21,.31,.37),vec3(.88,.99,1.),power);
    tube+=.088*rib-.041*h*h;
    tube+=vec3(.61,.21,.06)*(1.-power)*bell((abs(d.x)-8.9)*.92);
    tube*=1.-.81*bar;
    // Cold spill down the steel skin, interrupted by the top lip.
    float pane=bell(d.x*.063)*(1.-smoothstep(54.,59.,h));
    float bloom=bell(h*.18)*bell(d.x*.045);
    float wall=pane*smoothstep(-11.,4.,h)*(.23+.59*bell(h*.054));
    // Project the glass onto the rough, wet landing.
    vec2 p=q-vec2(705.,502.);
    float depth=p.y+.45*p.x;
    float wet=bell(depth*.115)*bell(p.x*.041)*smoothstep(57.,63.,h)*(1.-smoothstep(12.,18.,depth));
    float bounce=0.;
    if(wet>.004){
      float grit=noiseAt(vec2(.41*q.x,1.7*q.y));
      float streak=bell((p.y-.45*p.x+grit*5.7-2.9)*.55);
      bounce=wet*(.37+1.9*streak)*smoothstep(.15,.49,lum(base)+.14*grit);
      // The reflected strip breaks into two soft shadows behind the boots.
      for(int i=0;i<2;i++){
        vec2 v=q-sillBoots[i].xy;
        float along=v.y-.42*v.x;
        float across=v.y+.48*v.x;
        float shade=bell((along-3.3)*.091)*bell(across*.161);
        bounce*=1.-.96*shade*sillBoots[i].z;
      }
    }
    float trim=bell((h-4.5)*.61)*bell(d.x*.074)*smoothstep(.45,.87,lum(base));
    float shade=.57*trim*(1.-power);
    float strength=power*(.27*bloom+.32*wall+.36*bounce);
    vec3 spill=base*(1.-shade)+tint*strength;
    rgb=mix(spill,tube,face);
    a=fade*clamp(face+9.*(strength+shade),0.,1.)/max(.04,amount);
  `,
  storageTube: `
    // The casing hides all but a sliver of glass below the metal lip.
    vec2 d=q-vec2(617.,214.4);
    float along=d.x+.47*d.y;
    float drop=d.y-.487*d.x;
    float tube=1.-smoothstep(14.5,16.7,abs(along));
    float glass=tube*bell(drop*.82);
    float glow=clamp((amount-.06)/.32,0.,1.);
    vec3 base=paint(q);
    float light=lum(base);
    float openEdge=smoothstep(14.,24.,abs(along));
    if(drop < -18. || d.x > 34.) discard;
    float hood=mix(smoothstep(-1.9,.5,drop),smoothstep(-18.,6.,drop),openEdge);
    float flare=bell(drop*.24)*bell(along*.056);
    float wall=bell((d.x-1.)*.032)*(1.-smoothstep(33.,49.,drop));
    wall*=1.-smoothstep(24.,31.,d.x);
    // A broken return across the wet concrete, ending at the parapet.
    vec2 v=q-vec2(604.,270.);
    float floorPool=bell((v.x+.81*v.y)*.033)*bell(v.y*.07)*smoothstep(34.,46.,drop);
    float damp=smoothstep(.29,.74,light)*floorPool;
    float fleck=bell((v.y-.38*v.x+noiseAt(q*.64)*3.)*.31)*damp;
    float spill=wall*.53+floorPool*.32+damp*.15;
    float shadow=spill*smoothstep(.07,.45,light)*(1.-glow);
    float shine=(spill*.45+fleck*.57+flare*.69)*glow;
    vec3 lit=mix(vec3(.44,.8,.99),vec3(.81,.98,1.),light);
    float strength=shadow+shine;
    rgb=(vec3(.025,.065,.103)*shadow+lit*shine)/max(.001,strength);
    // Warm cathodes persist at the ends through the dip.
    float ends=bell((abs(along)-13.)*.49)*glass;
    vec3 core=mix(vec3(.23,.29,.35),vec3(.86,1.,1.),glow);
    rgb=mix(rgb,core,glass);
    rgb+=vec3(.7,.19,.04)*ends*(1.-glow);
    a=fade*max(hood*strength,glass)/max(.04,amount);
  `,
  vaultThreshold: `
    // Light caught between the leaves, and its broken return in the flags.
    vec2 v=q-vec2(67.7,326.6);
    float x=v.x,y=v.y;
    float lift=.48+.32*sin(1.32*t+.36*sin(t*2.1))+.17*sin(3.7*t+.7);
    float width=max(.42,.55*fwidth(x));
    float seam=bell(x/width)*(.42/width)+.33*bell(x*.32);
    float door=seam*smoothstep(-70.,-48.,y)*(1.-smoothstep(-1.,1.,y));
    float depthAlong=y+.426*x, run=.41*x-y;
    vec3 slab=paint(q);
    float shine=smoothstep(.08,.48,lum(slab));
    float grit=noiseAt(q*vec2(.7,2.3));
    float space=smoothstep(-1.,2.,depthAlong)*(1.-smoothstep(29.,58.,depthAlong));
    float gap=smoothstep(-1.,.1,run)*(1.-smoothstep(18.,22.,run));
    float ray=bell((run-1.)*.22)+.55*bell((run-12.)*.48);
    float ripple=bell((x+1.65*(grit-.5))*1.7)+.18*bell(x*.25);
    float wet=(1.-smoothstep(46.,62.,x))*space*(gap*(.28+.64*ray)*(.09+shine)+ripple*.72*(1.-smoothstep(10.,33.,y)))*(.45+.68*grit);
    float light=(.76*door+wet)*(.15+.85*lift);
    rgb=slab+vec3(.61,.43,.52)*light;
    a=fade;
  `,
  platformShade: `
    // Unskew the enamel shades before tracing their rolled brass lips.
    bool east=q.x>400.;
    vec2 p=q-(east?vec2(633.65,241.5):vec2(158.1,251.));
    p.y+=p.x*(east?-.30:.38);
    float x=p.x/12.85;
    float bow=sqrt(max(0.,1.-x*x));
    float y=p.y+4.7*(1.-bow);
    float rim=(1.-smoothstep(.9,1.,abs(x)))*bell(y*1.55);
    float glass=bell((x+.12)*1.64)*bell((y-1.)*.8);
    float body=bell((y+2.)/4.)*bell(x*1.4);
    float shine=bell((x+.58)*9.)*bell((y+4.)/3.);
    vec3 base=paint(q);
    vec3 enamel=vec3(.11,.22,.16)*(body+.86*shine);
    float bead=bell((y+1.1)*2.9)*(1.-smoothstep(.87,.99,abs(x)));
    vec3 amber=vec3(1.,.67,.33);
    float power=.97+.03*sin(1.45*t+(east?.34:0.));
    vec2 cone=vec2(p.x+(east?-1.:1.)*(3.+.135*p.y),p.y);
    float fan=1.-smoothstep(6.,14.+.36*max(cone.y,0.),abs(cone.x));
    fan*=smoothstep(-1.,4.,y)*(1.-smoothstep(6.,67.,cone.y));
    float flare=bell(p.x/12.)*bell(p.y/6.);
    rgb=base+enamel+amber*power*(.54*rim+.65*glass+.14*flare+(.094+.74*base)*fan+.25*bead);
    a=fade;
  `,
  claimLamp: `
    // The opal glass is crimped into a brass crown. Bow the ribs
    // out towards a scalloped hem and follow the curve of the shade.
    vec3 base=paint(q);
    vec2 d=q-vec2(503.52,287.6);
    float h=clamp((d.y+3.85)/9.,0.,1.);
    float span=2.55+6.*sqrt(h*(2.-h));
    float x=d.x/span;
    float y=d.y+3.8*x*x;
    float rib=sin(7.85*x);
    float band=y+.47*abs(rib);
    float lit=smoothstep(.52,.88,lum(base));
    float shade=lit*smoothstep(-3.85,-3.4,y)*(1.-smoothstep(5.,5.65,y));
    float brass=bell(3.6*rib)+bell((band-4.6)*3.5)+bell((y+3.35)*3.6);
    float warm=smoothstep(1.6,2.,band)*(1.-smoothstep(4.2,4.7,band));
    vec3 glass=base*(1.-vec3(.04,.38,.74)*warm);
    glass=mix(glass,vec3(.56,.29,.075),.79*min(1.,brass));
    float jewel=length(vec2(rib,(band-3.07)*.83));
    glass=mix(glass,vec3(.12,.39,.32),.85*(1.-smoothstep(.31,.74,jewel)));
    float turn=sin(.87*t)+.24*sin(1.83*t);
    glass+=vec3(.25,.18,.07)*bell(2.1*(d.x+.26*d.y-5.4*turn));
    rgb=mix(base,glass,shade);
    // The draught that lifts the ticket nudges the pull chain.
    float since=mod(t-5.,16.);
    float angle=.33*sin(5.6*since)*exp(-.91*since);
    vec2 line=d-vec2(-5.45,3.);
    line=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*line;
    float chain=smoothstep(-.25,.3,line.y)*(1.-smoothstep(10.,10.5,line.y));
    float bead=length(vec2(line.x,mod(line.y,1.24)-.62));
    float drop=length((line-vec2(0.,10.9))*vec2(1.,.68));
    float aa=clamp(.56*fwidth(line.x),.12,.6);
    float wire=min(min(abs(line.x)-.16,bead-.38)+2.*(1.-chain),drop-1.04);
    float glint=bell((line.x+.16)*4.)*(.55+.45*cos(line.y*5.+3.));
    rgb=mix(rgb,vec3(.20,.095,.037)+vec3(.96,.82,.46)*glint,1.-smoothstep(-aa,aa,wire));
    vec2 sheet=q-vec2(487.,320.);
    float cloth=lit*bell(sheet.x/14.)*bell(sheet.y/7.);
    float trace=sheet.x+.78*sheet.y-23.*angle;
    rgb*=1.-vec3(.13,.2,.29)*cloth*(bell(trace*.59)+.98*bell(length(vec2(trace,sheet.y-2.))*.42));
    a=fade;
  `,
  luggageDial: `
    // Flatten the perspective of the brass dial. The painted needle
    // stops below the ticks and its enlarged foot marks the spindle.
    vec2 v=q-vec2(242.,305.45);
    float x=v.x, y=-v.y-.36*v.x;
    vec3 plateColor=paint(q);
    float cover=(1.-smoothstep(.7,1.55,abs(x+.02*y)))*smoothstep(-1.,2.,y)*(1.-smoothstep(17.5,19.,y));
    vec3 vellum=.5*(paint(q+vec2(2.2,-.7))+paint(q-vec2(2.2,-.7)));
    vec3 face=mix(plateColor,vellum,cover);
    // Spring returns to rest after the same draught that stirs the ticket.
    float since=mod(t-5.,16.);
    float angle=.155+.16*sin(8.*since)*exp(-1.7*since);
    float axis=x-angle*y;
    float aa=max(.12,.6*fwidth(axis));
    float d=abs(axis)-mix(.58,.19,smoothstep(2.,26.,y));
    float lengthMask=smoothstep(-4.25,-3.85,y)*(1.-smoothstep(25.25,26.05,y));
    face*=1.-.45*bell((axis-.6)*1.7)*lengthMask;
    float needle=(1.-smoothstep(-aa,aa,d))*lengthMask;
    face=mix(face,vec3(.62,.09,.048)+.38*bell((axis+.22)*5.)*vec3(1.,.74,.39),needle);
    float weight=length(vec2(axis*.79,y+3.72));
    face=mix(face,vec3(.26,.085,.031),1.-smoothstep(.94,1.19,weight));
    face=mix(face,vec3(.94,.61,.25),1.-smoothstep(.48,.79,weight));
    float r=length(vec2(1.1*x,y+.19*x));
    face=mix(face,vec3(.16,.085,.05),1.-smoothstep(1.68,2.,r));
    face=mix(face,vec3(.67,.415,.19)+.14*(y-x),1.-smoothstep(1.12,1.42,r));
    face=mix(face,vec3(.21,.104,.063),1.-smoothstep(.4,.76,r));
    float pane=(1.-smoothstep(12.,15.,abs(x)))*smoothstep(10.,16.,y)*(1.-smoothstep(24.,27.,y));
    float ray=x-.43*(y-19.)-10.*sin(.76*t);
    face+=vec3(.16,.145,.12)*pane*(bell(ray*.26)+.64*bell((ray-5.)*1.4));
    rgb=face;
    a=fade;
  `,
  twelveSeam: `
    vec3 b=paint(q);
    // The moving pool on the clock hand follows the two-second
    // sweep behind the gap. Both pieces of brass remain fixed.
    float turn=cos(3.14159265*t);
    float sweep=1.-turn*turn;
    vec3 amber=vec3(1.,.58,.21);
    if(q.y<277.+.269*(q.x-731.6)){
      float x=q.x-731.6;
      float h=q.y-186.-.269*x;
      float slit=1.-smoothstep(1.77,2.3,abs(x));
      float pendulum=bell((x-turn*(5.+h*.083))*.34);
      float open=smoothstep(0.,5.,h)*(1.-smoothstep(68.,75.,h));
      float glow=(.066+.34*bell((h-49.)*.054))*(1.-.7*pendulum);
      vec2 v=vec2(abs(x)-18.7,(h-23.7)*1.025);
      float r=length(v);
      float circle=bell((r-9.6)*1.32)+.48*bell((r-7.71)*1.72);
      float arc=bell((v.x+turn*6.)*.23)*smoothstep(-.8,4.,-v.y);
      float brass=circle*(.17+arc*1.28);
      float line=bell((abs(x)-2.61)*2.2)*(.19+.81*sweep);
      rgb=expose(b,amber,brass+line,.17)+amber*open*glow*(slit+.21*bell(x*.24));
    }else{
      float u=719.5-q.x;
      float y=q.y-296.8-.601*u;
      float channel=bell(y*.184)*smoothstep(-6.,2.,u)*(1.-smoothstep(93.,118.,u));
      float edge=smoothstep(.055,.19,b.r-b.b);
      float reflection=bell((u-43.-turn*33.)*.061);
      rgb=expose(b,amber,channel*(.17+1.14*reflection)*(.16+.84*edge),.1);
    }
    a=fade;
  `,
  claimsFans: `
    // Half suns set into the wire grilles. A passing glint runs over the
    // upper edge of the brass without changing the light behind the glass.
    vec2 d=(p-vec2(.5,.8))*vec2(32.,20.);
    float r=length(d);
    float angle=atan(-d.y,d.x+.0001);
    float rib=abs(sin(8.*angle))*r*.125;
    float spoke=(1.-smoothstep(.19,.62,rib))*smoothstep(4.,5.,r);
    float band=1.-smoothstep(.35,.74,abs(r-5.));
    float rail=1.-smoothstep(.31,.83,abs(d.y));
    float rim=1.-smoothstep(.24,.66,abs(r-13.7));
    float frame=max(max(spoke,band),max(rail,rim));
    float sun=1.-smoothstep(3.,3.5,r);
    float glint=bell(4.*sin(q.x*.023-t*.58));
    float light=lum(blurPaint(q,2.));
    float wear=.85+.22*softNoise(q*1.3);
    float ridge=max(bell(rib*4.5)*step(5.,r),bell(d.y*3.));
    ridge=max(ridge,max(bell((r-5.)*3.),bell((r-13.7)*4.)));
    vec3 brass=mix(vec3(.17,.085,.056),vec3(1.,.81,.52),
      (.19+.08*cos(angle*2.)+.14*glint+.4*ridge)*wear*(.5+.72*light));
    rgb=mix(vec3(.052,.174,.153),brass,frame);
    rgb+=sun*vec3(.67,.28,.024)*(.65+.22*light+.15*sin(d.x));
    a=max(frame,1.-smoothstep(4.8,5.2,r))*(1.-smoothstep(14.,15.,r))*
      (1.-smoothstep(.12,.88,d.y));
  `,
  claimsLift: `
    vec3 base=paint(q);
    vec2 d=q-vec2(68.,204.55);
    float drop=d.y+.516*d.x;
    float beat=cos(3.14159265*t);
    // Trace each opening through the photographed grille, keeping
    // the centre rail opaque and the embossed brass in front.
    float walk=max(0.,drop/.851);
    float u=(d.x-walk)/(1.+.0048*walk);
    float h=drop<0.?-drop:7.+.87*walk;
    float opening=smoothstep(-12.5,-11.5,u)*(1.-smoothstep(10.85,12.,u));
    opening*=smoothstep(1.29,2.16,abs(u+2.46));
    vec2 source=vec2(68.+u,204.55-.516*u-h);
    float bars=1.-smoothstep(.055,.32,paint(source).r);
    float lamp=.7+.3*bell((u-5.6*beat)*.146);
    vec3 light=vec3(1.,.585,.232);
    if(drop<0.){
      float panel=smoothstep(6.,8.,h)*(1.-smoothstep(87.,89.,h));
      float glow=bell((h-31.)*.03);
      float core=bell((u-2.7*beat)*.132)*bell((h-21.)*.08);
      float power=opening*panel*lamp*(.11+.79*glow+.52*core);
      rgb=expose(base,light,.32*power,.06)+light*power*bars*.348;
    }else{
      float fall=(1.-smoothstep(17.,92.,walk))*smoothstep(.1,4.,walk);
      // The projected bars soften with distance over the veined marble.
      float spill=bell(u*.064)*fall*(1.-smoothstep(10.,13.8,abs(u)));
      float scatter=smoothstep(6.,82.,walk);
      float beam=opening*fall*mix(bars,.53,scatter);
      rgb=expose(base,light,lamp*(.26*spill+1.27*beam),.1);
    }
    a=1.;
  `,
  watchPort: `
    // Remove the rake of the Watch Hospital door before swinging the rod.
    vec2 v=q-vec2(146.92,99.79);
    v.y=(v.y+.185*v.x)*1.087;
    float radius=length(v);
    float aa=clamp(.56*fwidth(radius),.12,.75);
    float pane=1.-smoothstep(8.95-aa,9.42+aa,radius);
    vec3 base=paint(q);
    // The room ticks on whole seconds. Each one is a turning point.
    float theta=.196*cos(3.14159265*t);
    vec2 axis=vec2(sin(theta),cos(theta));
    vec2 arm=v+vec2(0.,25.);
    float x=dot(arm,vec2(axis.y,-axis.x)), y=dot(arm,axis)-27.1;
    float r=length(vec2(x,y));
    float aaf=clamp(.55*fwidth(r),.12,.77);
    float disk=1.-smoothstep(3.61-aaf,3.61+aaf,r);
    float stem=(1.-smoothstep(.45-aa,.52+aa,abs(x)))*(1.-smoothstep(0.,.4,y));
    float light=bell((v.x+3.8)*.106)*bell((v.y+1.5)*.124);
    vec3 inside=base*.72+vec3(.57,.29,.082)*light;
    inside*=1.-.49*bell((x-1.5)*1.32)*step(y,0.)-.36*bell((r-3.85)*1.5);
    inside=mix(inside,vec3(.24,.12,.046)+vec3(.78,.54,.22)*bell((x+.14)*4.),stem);
    float facet=bell((x+.61*y+.81+.4*v.x)*.74);
    vec3 brass=vec3(.53,.28,.098)+vec3(.48,.48,.31)*facet-.049*y;
    brass*=.6+.4*smoothstep(0.,.32,abs(r-2.76));
    brass=mix(brass,vec3(.21,.12,.068),smoothstep(3.07,3.52,r));
    brass+=vec3(.44,.38,.24)*bell((r-3.16)*5.)*step(y,0.);
    inside=mix(inside,brass,disk);
    float stripe=v.x+.41*v.y+4.4+.44*sin(1.8*t);
    float bar=bell((stripe-7.8)*1.07)*smoothstep(-1.,6.,-v.y);
    inside+=vec3(.105,.143,.177)*bar;
    inside+=vec3(.047,.042,.038)*(noiseAt(v*1.34)-.5);
    inside+=vec3(.14,.19,.22)*(bell(stripe*.44)+.54*bell((stripe-3.)*1.56));
    inside=mix(inside,base,.12);
    inside*=1.-.67*smoothstep(6.,9.42,length(v-vec2(.3,.73)));
    rgb=mix(base,inside,pane)+vec3(.26,.125,.038)*bell((radius-11.1)*1.2)*bell((v.x-x)*.15)*smoothstep(0.,2.,v.y);
    a=fade;
  `,
  stoveKettle: `
    // The short spout points up and left. A narrow, nearly invisible
    // jet leaves the brass before the vapour cools into two curling sheets.
    vec2 d=q-vec2(110.30,352.22);
    float h=-d.y;
    float u=clamp(h/49.,0.,1.);
    float travel=h*.19-2.14*t;
    float sway=sin(travel)+.53*sin(.53*travel-.94*t);
    float trail=d.x+3.9*(1.-exp(-max(h,0.)*.27))-u*(4.7*sway+1.8);
    float puff=softNoise(vec2(d.x*.2,travel*.58));
    float width=.52+u*(5.4+3.3*puff);
    float fold=sin(travel*.91+4.*puff)*width*.57;
    float veil=bell((trail+fold)/width)+.73*bell((trail-fold)*2.4/width);
    float mist=veil*(.16+.31*puff)*smoothstep(.03,2.97,h)*(1.-smoothstep(.27,1.,u));
    // Gas jets under the curved base and a cool return on the enamel.
    vec2 b=q-vec2(116.35,358.18);
    float r=length(b*vec2(1.,2.28));
    float front=smoothstep(-.1,.77,b.y);
    float fire=.74+.16*sin(time*5.1)+.1*sin(time*8.7+2.*b.x);
    float tip=.5+.5*cos(3.18*b.x+.31*sin(3.*time+2.*b.x));
    float jets=.4+.6*tip*tip;
    float rim=front*bell((r-6.25+.34*tip)*(.84-.31*tip));
    float flame=fire*(.22*bell((r-6.)*.43)*front+.91*rim*jets);
    float spill=.19*fire*bell((b.y-5.3)*.48)*bell((b.x+.8)*.14);
    rgb=mix(vec3(1.,.91,.71),mix(vec3(.11,.43,1.),vec3(.48,.91,1.),rim*jets),step(h,0.));
    a=fade*(mist+flame+spill);
  `,
  ductPool: `
    // Project the painted pipes back into the dark water. Keep the dry
    // islands between the cracks and the lip of the rubber mat intact.
    vec2 v=q-vec2(173.,377.5);
    vec2 u=v*vec2(1.,2.353);
    float r=length(u);
    float age=mod(t,2.1);
    vec3 base=paint(q);
    float wet=(1.-smoothstep(.20,.42,lum(base)))*smoothstep(158.7,161.1,q.x+1.35*abs(q.y-381.));
    wet*=(1.-smoothstep(198.,200.,q.x))*smoothstep(146.,160.,q.x);
    wet*=1.-smoothstep(390.,397.,q.y);
    float wave=r+.46*noiseAt(q*.28)-42.*age/(1.+.32*age);
    float wake=bell(.32*wave)+.63*bell(.37*(wave+6.));
    float slope=sin(1.08*wave)*wake*(1.-smoothstep(.18,1.26,age));
    float broken=noiseAt(q*vec2(.31,1.65));
    float wobble=1.8*slope+.52*(broken-.5);
    vec3 reflection=blurPaint(vec2(181.+v.x*.82+wobble,298.-v.y*3.4+wobble*3.),1.2);
    vec3 pool=mix(base*.83,reflection*vec3(.8,1.,1.),.43);
    float bar=bell((v.x+9.-.72*v.y+wobble*2.)*.17);
    pool+=vec3(.15,.21,.21)*bar*(.44+.62*broken);
    pool+=vec3(.52,.66,.64)*(.23+.72*broken)*max(slope,-slope*.16);
    pool*=1.-.52*max(0.,-slope);
    float f=clamp(age*4.1,0.,1.);
    vec2 crown=v-vec2(0.,-18.*f*(1.-f));
    float jet=bell(length(crown*vec2(.94,1.06)))*(1.-f);
    for(int i=0;i<5;i++){
      float j=float(i);
      vec2 dir=vec2(cos(j*2.4),.43*sin(j*2.4));
      vec2 z=v-dir*(1.+f*6.)+vec2(0.,(17.+1.5*j)*f*(1.-f));
      jet+=bell(length(z*vec2(2.,1.53)))*(1.-f);
    }
    rgb=pool+vec3(.57,.72,.71)*jet;
    a=fade*wet;
  `,

  // Reflected amber on the tops of the planks. Pick up the seams and
  // the slivers of light already present in the original brushwork.
  pierLight: `
    vec2 r=c*vec2(46.,44.);
    vec3 wood=paint(q);
    float v=r.y-.308*r.x-13.6;
    float edgeMask=smoothstep(-.5,1.,v)*(1.-smoothstep(21.,25.,v));
    float grain=smoothstep(.04,.27,lum(wood));
    float deck=edgeMask*smoothstep(.021,.086,lum(wood));
    float lamp=length(r);
    float halo=.2*bell(lamp/9.)+.31*bell(lamp/3.5)+.049*bell(lamp/19.);
    halo*=1.-.86*smoothstep(1.4,2.7,-r.y)*bell(r.x/3.4)*bell((r.y+3.)/2.3);
    float spread=bell((r.x+.35*v)/21.)*bell((v-4.)/18.);
    float grainLine=noiseAt(vec2(.85*r.x,3.3*(r.y+.68*r.x)));
    float glint=bell((r.x+.06*v+2.5*(grainLine-.5))/4.2)*bell((v-9.)/14.);
    float ray=.88+.12*cos(5.*atan(r.x,max(.2,v)*2.35));
    float illumination=spread*ray*(.36+.52*grain)+glint*(.13+.63*grain+.42*grainLine);
    vec3 lit=expose(wood,tint*vec3(1.,.91,.69),2.32*illumination,.084);
    float coverage=deck*(1.-smoothstep(.78,1.,abs(c.x)));
    a=fade*(coverage*(1.-halo)+halo);
    rgb=mix(lit*coverage,tint,halo)/max(.001,coverage*(1.-halo)+halo);
  `,
  // The projector traces a figure eight in the plane of the ice.
  skateLight: `
    float beat=t*6.2831853/18.;
    float x=396.+126.*sin(beat);
    float y=282.-.18*(x-396.)+22.*sin(2.*beat);
    vec2 d=(q-vec2(x,y))/vec2(54.,23.);
    float r=length(d);
    vec3 base=paint(q);
    float edgeLight=smoothstep(.02,.17,lum(base)-lum(blurPaint(q,3.2)));
    float beam=iceBeam(r);
    rgb=expose(base,tint,1.03+1.18*edgeLight,.18);
    a=beam*(.74+.26*edgeLight);
  `,
  swanRail: `
    vec2 local=vec2(q.x-305.2,q.y-245.27+.335*(q.x-300.));
    float slot=floor(local.x/47.5+.5);
    float centre=local.x-47.5*slot;
    float x=abs(centre);
    float y=local.y;
    float radius=length(vec2(1.24*x,y));
    float border=bell((radius-4.95)*2.45);
    float stone=1.-smoothstep(4.37,4.65,radius);
    // Stepped feathers fan out from the onyx medallion.
    float u=x-4.26;
    float fan=y-.64*smoothstep(10.,19.,x)-.5*sin(.29*u)+.005*u*u;
    float row=clamp(floor((fan+3.65)/1.92),0.,3.);
    float line=fan+2.69-1.92*row;
    float tip=14.97-row*2.46;
    float feather=max(abs(line)-.58,max(.25+.31*row-u,u-tip+1.82*line));
    float wing=1.-smoothstep(-.13,.14,feather);
    float rail=.76*bell((fan-4.37)*3.9)*smoothstep(4.,6.,x)*(1.-smoothstep(18.,19.,x));
    float sweep=bell((q.x-304.-77.*sin(t*6.2831853/18.)+.61*y)/29.);
    float patina=softNoise(q*2.47);
    vec3 gold=tint*(.34+.28*patina+.39*sweep);
    gold+=vec3(1.,.85,.58)*(.24+.54*sweep)*bell((line+.38)*6.)*wing;
    // A white swan in profile, with the neck curled over the wing.
    float body=length(vec2((centre-.13)/2.43,(y-1.25)/1.14));
    float neck=abs(centre+1.32-.51*sin(1.76*y));
    float bird=max(1.-smoothstep(.8,1.1,body),(1.-smoothstep(.29,.57,neck))*smoothstep(-2.6,-2.,y)*(1.-smoothstep(.88,1.4,y)));
    bird=max(bird,1.-smoothstep(.57,.92,length(vec2(centre+.72,1.21*(y+2.14)))));
    float beak=length(vec2((centre-.02)/.79,(y+1.94-.33*centre)/.29));
    float eye=length(vec2(centre+.44,y+2.24));
    float plumage=length(vec2((centre-.59)/1.63,(y-.85+.24*centre)/.57));
    bird=max(bird,1.-smoothstep(.76,1.31,plumage));
    vec3 enamel=mix(vec3(.084,.058,.099),vec3(.97,.84,.66),bird);
    enamel*=1.-.48*bell((plumage-1.)*4.)*smoothstep(.91,1.09,y);
    enamel=mix(enamel,vec3(.93,.35,.11),1.-smoothstep(.66,1.14,beak));
    enamel*=1.-.9*bell(eye*6.1);
    rgb=mix(gold,enamel,stone);
    a=clamp(max(rail,max(wing,max(border,stone))),0.,1.)*(.40+.39*patina+.15*stone);
  `,
  swanGold: `
    // The return from the ice grazes the foil. The tiny pieces of
    // glass keep their individual angles as the beam passes.
    float beat=t*6.2831853/18.;
    vec2 tile=vec2(q.x,q.y+.32*(q.x-274.));
    vec3 base=paint(q);
    vec2 piece=floor(tile*vec2(.58,.48));
    float tilt=noiseAt(piece)-.5;
    float offset=tile.x-274.-84.*sin(beat)+.28*(tile.y-159.);
    float lift=bell((tile.y-156.+27.*sin(2.*beat))/49.);
    float sweep=bell(offset/31.)*(.42+.58*lift);
    float foil=bell((offset+tilt*52.)/8.5);
    float gold=smoothstep(.095,.42,lum(base));
    float edges=smoothstep(.022,.19,lum(base)-lum(blurPaint(q,2.8)));
    float gain=sweep*(.62+foil*3.3+edges*1.68);
    rgb=expose(base*vec3(.91,.82,.86),tint,gain,.23);
    // Brass ribs interrupt the return between panels.
    float panel=smoothstep(.02,.29,edge(p.x))*smoothstep(.01,.23,edge(p.y));
    a=panel*gold;
  `,
  // Looking out from behind the glass reverses the second hand.
  backwardsHand: `
    vec2 delta=q-vec2(507.,222.);
    vec2 face=vec2(delta.x/.84,delta.y-.36*delta.x);
    ${reverseTick}
    float along=dot(face,axis);
    float side=dot(face,vec2(-axis.y,axis.x));
    // Blued steel leaf with a pierced tip and a thin brass sight.
    float width=1.72-.009*along+.72*bell((along-12.)*.11);
    float ring=length(vec2(side,(along-91.)*.77));
    float eye=abs(ring-3.34)-1.02;
    float edge=min(max(abs(side)-width,3.23-ring),eye);
    float hand=1.-smoothstep(-.4,.44,edge);
    float shadow=bell((side-2.2)*.32)+.75*bell((ring-3.6)*.43);
    float facet=bell((side+.48*width)*3.4);
    vec3 iron=tint*vec3(.59,.83,1.28)+vec3(.21,.16,.115)*facet;
    vec3 brass=vec3(.245,.108,.039)+vec3(.47,.41,.22)*bell((ring-3.1)*2.7);
    float endBand=1.-smoothstep(.54,1.18,abs(along-103.));
    vec3 steel=mix(iron,brass,max(endBand,1.-smoothstep(4.4,5.2,ring)));
    steel*=.68+.32*smoothstep(0.,.53,-edge);
    vec3 pane=paint(q);
    rgb=mix(pane*vec3(.45,.41,.42),steel,hand);
    a=max(hand,min(.62,shadow*.52))*smoothstep(12.,16.,along)*(1.-smoothstep(112.,115.,along));
    a*=1.-smoothstep(-1.,5.,face.y);
    // Skylight filtered through slow ranks of clouds beyond the opal glass.
    vec2 aperture=face;
    float cloudTime=t;
    ${dialCloud}
    float glass=smoothstep(.53,.91,lum(pane))*(1.-smoothstep(106.,120.,length(face)));
    glass*=1.-smoothstep(-17.,2.,face.y);
    float mist=glass*haze*.62;
    float cover=a+(1.-a)*mist;
    rgb=mix(pane*vec3(.28,.58,.95),rgb,a/max(.0001,cover));
    a=cover;
    float span=length(face);
    float blur=clamp(.43*length(fwidth(face)),.24,1.16);
    if(span>32. && span<63. && face.y<0.){
      ${bevels}
      float arch=abs(span-56.6+.049*u*u);
      float seam=min(min(arch,abs(cut-8.3)),abs(span-59.7));
      float lead=1.-smoothstep(.48-blur,.48+blur,seam);
      float inset=1.-smoothstep(8.-blur,8.+blur,cut);
      float glint=bell((seam-1.3)*2.)*(1.-haze);
      float facet=.22*step(0.,across)+.17*step(46.,span);
      vec3 opal=mix(pane,pane*gem+facet,inset);
      opal=mix(opal,vec3(.33,.16,.06),lead)+vec3(.14,.11,.06)*glint;
      float etched=max(max(lead,inset),glint);
      float fill=glass*etched*(1.-a)*smoothstep(0.,5.,-face.y);
      rgb=(rgb*a+opal*fill)/max(.00001,a+fill);
      a+=fill;
    }
    // Brass seconds wheel behind the fixed collar. Flatten the ellipse
    // with the same basis as the hand, leaving the painted shaft exposed.
    vec2 gear=face-vec2(.64,.31);
    float radius=length(gear)*1.046;
    float toothDetail=1.-smoothstep(.59,1.26,length(fwidth(gear)));
    if(radius>13. && radius<20.8){
      float phi=atan(gear.y,gear.x);
      float rot=phi+angle;
      // Sixty teeth, twelve pierced slots and a rivet between each pair.
      // At room scale blend the teeth into a continuous dark edge.
      float tooth=cos(rot*60.);
      float rim=18.72+.61*mix(.42,smoothstep(-.27,.22,tooth),toothDetail);
      float ringD=max(radius-rim,14.24-radius);
      float index=rot*1.9098593;
      float cutout=max(0.,abs(fract(index+.5)-.5)-.195);
      float slot=length(vec2(radius-16.35,14.5*cutout))-.91;
      float plate=max(ringD,-slot);
      float edgeLight=bell((radius-14.6)*4.1)+bell((radius-17.95)*4.6);
      float light=.27+.44*bell((gear.x+.34*gear.y)*.22)+.32*bell((gear.y+.35*gear.x)*.2);
      float wear=noiseAt(gear*2.5);
      float groove=sin(radius*11.)*.032+.12*(wear-.5);
      float pin=length(vec2(radius-16.15,8.32*(fract(index)-.5)));
      float glint=bell((pin-.38)*5.7)*.73;
      vec3 alloy=vec3(.152,.072,.029)+vec3(.58,.38,.17)*(light+groove+.47*edgeLight+glint);
      alloy*=.53+.47*smoothstep(-.14,.63,-plate);
      alloy*=1.-.57*bell(pin*3.);
      vec3 seat=paint(q)*vec3(.42,.36,.31);
      // The minute arbor passes in front at a different inclination.
      float shaft=delta.x<0.?smoothstep(2.97,3.59,abs(delta.y+.47*delta.x-1.78)):1.;
      float halo=bell((gear.x+.36*gear.y+9.5)*.28);
      alloy+=vec3(.35,.24,.11)*halo*edgeLight;
      float coverage=1.-smoothstep(-.13,.16,plate);
      rgb=mix(seat,alloy,coverage);
      a=(1.-smoothstep(.06,.73,ringD))*shaft;
    }
  `,
  arborWire: `
    // Collar across the shaft and a riveted eye just clear of the top rail.
    vec2 r=q-vec2(496.9,228.1);
    vec2 uv=vec2(.91*r.x-.414*r.y,.414*r.x+.91*r.y);
    float u=uv.x+.073*uv.y*uv.y;
    float collar=max(abs(u)-2.52,abs(uv.y)-3.53);
    float ridge=bell((abs(u)-1.84)*4.3);
    float lathe=bell((uv.y+1.43)*1.05);
    float spoke=length(vec2(r.x+.28*r.y, r.y-clamp(r.y,-6.9,0.)))-.92;
    vec2 hub=r-vec2(2.35,-8.4);
    float eye=abs(length(hub)-1.81)-.73;
    float metal=min(collar,min(spoke,eye));
    float edge=1.-smoothstep(-.22,.26,metal);
    float shadow=bell((u-2.7)*.47)*bell(uv.y*.31);
    float shine=.25+.32*ridge+.51*lathe+.31*bell((uv.y+2.)*4.);
    if(collar>0.)shine=.29+.41*bell((r.x+.28*r.y+.54)*3.)+.28*bell((hub.y+1.6)*3.);
    shine+=.38*bell((length(hub)-1.61)*4.)*smoothstep(-1.4,1.3,-hub.y);
    vec3 bronze=vec3(.12,.056,.024)+vec3(.91,.68,.29)*shine;
    bronze*=.46+.54*smoothstep(-.1,.42,-metal);
    // Soft sag between the eye and the gallery wall. The wire never follows the seconds hand.
    float x=clamp((q.x-356.)/143.25,0.,1.);
    float curve=170.1+49.6*x+13.*x*(1.-x);
    float line=q.y-curve;
    float aa=clamp(fwidth(line)*.53,.12,.65);
    float wire=(1.-smoothstep(.39-aa,.39+aa,abs(line)))*step(356.,q.x)*step(q.x,499.25);
    float glint=bell((line+.24)*7.)*(.45+.25*sin(.32*q.x)+.19*sin(2.6*q.x));
    vec3 strand=vec3(.124,.067,.032)+vec3(.92,.65,.31)*glint;
    vec2 mount=(q-vec2(356.,170.1))*vec2(1.32,1.);
    float gasket=length(mount);
    float disc=1.-smoothstep(3.7,4.2,gasket);
    float rim=bell((gasket-3.1)*2.3)*(.44-.125*mount.y);
    vec3 seat=vec3(.058,.034,.027)+vec3(.94,.62,.29)*rim;
    float core=1.-smoothstep(.37,.71,length(hub-vec2(-1.5,0.)));
    bronze=mix(bronze,vec3(.89,.56,.18),core);
    edge=max(edge,core);
    rgb=mix(paint(q)*(1.-.62*shadow),seat,disc);
    rgb=mix(mix(rgb,strand,wire),bronze,edge);
    a=max(max(disc,wire),max(edge,shadow*.75));
  `,
  dialShade: `
    // Long penumbra falling away from the clock. Let the painted ironwork
    // and floor texture show through, especially outside direct light.
    vec2 foot=contactPoint;
    float reach=1.-smoothstep(66.,202.,abs(foot.x-442.));
    vec2 ray=vec2(-55.+.18*(foot.x-460.),17.);
    vec2 d=q-foot;
    float h=clamp(dot(d,ray)/dot(ray,ray),0.,1.);
    float sway=silhouette[0].x-foot.x;
    vec2 offset=d-h*ray-vec2(sway*h*h,0.);
    float dist=length(offset*vec2(.75,1.38));
    float radius=3.4+4.7*smoothstep(.09,.28,h)-2.6*smoothstep(.44,.62,h)+1.49*bell((h-.78)*8.)-3.*smoothstep(.8,.95,h);
    float shade=1.-smoothstep(radius*.17,radius+3.+7.*h,dist);
    vec3 ground=paint(q);
    rgb=ground*vec3(.31,.39,.54);
    // The projected seconds hand crosses only the lit stones. Use the same
    // snap and recoil as the hand behind the dial.
    vec2 stone=q-vec2(389.,263.);
    ${dialFloor}
    ${reverseTick}
    float along=dot(screen,axis);
    float width=2.1+.015*along+1.4*bell((along-91.)*.21);
    float blade=bell(dot(screen,vec2(-axis.y,axis.x))/max(1.,width));
    float projection=blade*smoothstep(9.,24.,along)*(1.-smoothstep(103.,118.,along));
    projection*=smoothstep(.13,.44,lum(ground))*(1.-smoothstep(-6.,4.,screen.y));
    float slab=q.y-.379*q.x;
    float floorMask=smoothstep(88.,99.,slab)*(1.-smoothstep(162.,172.,slab));
    a=shade*reach*(.39+.51*smoothstep(.12,.54,lum(ground)))*(1.-.39*h);
    a=floorMask*max(a,.58*projection);
    vec2 aperture=screen;
    float cloudTime=t;
    ${dialCloud}
    float thin=smoothstep(.13,.42,lum(ground))*(1.-smoothstep(90.,124.,length(screen)));
    a=max(a,floorMask*thin*haze*.66);
    float span=length(screen);
    if(span>32. && span<62. && screen.y<0.){
      ${bevels}
      float pool=(1.-smoothstep(3.,14.,cut))*smoothstep(0.,6.,-screen.y);
      float spill=floorMask*thin*pool*(1.-a)*.62;
      rgb=(rgb*a+ground*(gem+.27)*spill)/max(.00001,a+spill);
      a+=spill;
    }
  `,
  letter: `
    float seconds=fract(t)/speed;
    float seed=noiseAt(floor(p*vec2(104.,76.)));
    #ifdef TYPEWRITER
      // Type and a narrow rule on unsealed stock. A little ink shows
      // through the reverse as the page rolls over in the draft.
      float clock=seconds>10.8 ? seconds-1./speed : seconds;
      float row=floor(10.*p.y);
      float ribbon=bell((fract(p.y*10.)-.5)*4.1)*smoothstep(.16,.64,seed);
      float end=.66+.23*hash(row);
      float copy=ribbon*step(.11,p.x)*step(p.x,end)*step(.15,p.y)*step(p.y,.78);
      float rule=bell((p.y-.798)*95.)*step(abs(c.x),.81);
      float heading=step(.84,p.y)*step(p.y,.891)*step(.11,p.x)*step(p.x,.47);
      vec3 stock=tint*(1.-(.68*copy+.61*heading)*(gl_FrontFacing?1.:.62));
      stock*=1.-rule*vec3(.21,.57,.58);
    #elif defined(TICKET)
      // Rose stock, brass rules, a green bar and a detachable red end.
      // Both faces use the markings of the card in the traveller's hand.
      float clock=seconds>12. ? seconds-1./speed : seconds;
      float bar=1.-smoothstep(.04,.052,abs(p.x-.148));
      float rule=bell((abs(c.y)-.84)*28.)*step(.13,p.x)*step(p.x,.84);
      float stripe=smoothstep(.82,.83,p.x);
      float stripeText=bell((p.x-.91)*53.)*step(abs(c.y),.51);
      float ring=bell((length((p-vec2(.689,.5))*vec2(1.,.54))-.082)*84.);
      float type=bell((fract((p.x-.2)*12.)-.5)*3.9)*step(.2,p.x)*step(p.x,.54);
      type*=step(.16,p.y)*step(p.y,.58+.28*hash(floor(p.x*12.)));
      float dots=bell((p.x-.795)*99.)*smoothstep(.34,.49,fract(8.*p.y));
      vec3 stock=mix(vec3(.98,.635,.435),vec3(.12,.29,.27),bar);
      stock=mix(stock,vec3(.68,.202,.113),stripe);
      stock+=vec3(.76,.77,.48)*stripeText;
      stock*=1.-.66*ring-.54*dots-.49*rule-.82*type*(.71+.29*seed);
      if(!gl_FrontFacing) stock=mix(stock,vec3(.94,.48,.29),.33);
    #elif defined(CASE_LETTER)
      float clock=seconds>11. ? seconds-1./speed : seconds;
      vec2 paper=c*vec2(1.,.64);
      float border=min(1.-abs(paper.x),.64-abs(paper.y));
      float aa=clamp(.52*fwidth(border),.01,.12);
      // Worn buff stock with a narrow vermilion rule on both faces.
      vec3 stock=mix(vec3(.86,.48,.26),vec3(1.,.835,.59),smoothstep(.0,.22,border));
      stock*=1.-vec3(.19,.6,.67)*bell((border-.092)/(.016+aa));
      if(gl_FrontFacing){
        float row=floor(9.*p.y);
        float ink=bell((fract(9.*p.y)-.5)*3.9)*step(.21,p.y)*step(p.y,.64)
          *step(.19,p.x)*step(p.x,.5+.26*hash(row))*smoothstep(.12,.62,seed);
        vec2 die=paper-vec2(.58,-.26);
        float stamp=1.-smoothstep(.16-aa,.16+aa,max(abs(die.x),.78*abs(die.y)));
        stock=mix(stock,vec3(.07,.32,.28)*(.81+.48*seed),stamp);
        float cancel=bell((length(die+vec2(.21,-.01))-.166)/(.022+aa));
        stock*=1.-.77*ink-.57*cancel;
      }else{
        float flap=paper.y+.66*abs(paper.x)-.08;
        float seam=bell(flap/(.026+aa))+.72*step(0.,flap)*bell((paper.y-.57*abs(paper.x)+.51)/(.019+aa));
        stock*=.87+.16*smoothstep(-.054,.01,flap)-.57*seam;
        // A brass impression in an uneven pool of oxblood wax.
        vec2 wax=paper-vec2(0.,.085);
        float r=length(wax)+.012*sin(37.*wax.x)*cos(45.*wax.y);
        stock*=1.-.38*bell(6.*length(wax-vec2(.038,.042)));
        vec3 seal=vec3(.57,.069,.034)*(.82-.23*sin(27.*wax.y)+.23*seed);
        seal+=vec3(.54,.27,.08)*bell((r-.133)/(.014+aa))*(.67-3.*wax.y);
        seal+=vec3(.87,.54,.19)*bell(22.*length(wax+vec2(.024,.019)));
        stock=mix(stock,seal,1.-smoothstep(.18-aa,.18+aa,r));
      }
    #elif defined(MAIL_SLOT)
      // Unevenly cut airmail stock with diagonal red and blue edging.
      vec2 paper=c*vec2(1.,.68);
      vec2 edgeDist=(1.-abs(c))*vec2(1.,.68);
      float rim=min(edgeDist.x,edgeDist.y);
      float stripe=paper.x+paper.y;
      float bandPhase=fract(1.91*stripe);
      float blur=clamp(fwidth(stripe)*1.91,.025,.44);
      float gap=1.-smoothstep(.16-blur,.16+blur,abs(fract(bandPhase*2.)-.5));
      float aa=clamp(fwidth(rim)*.54,.011,.17);
      vec3 dye=bandPhase<.5?vec3(.59,.11,.054):vec3(.056,.22,.35);
      vec3 stock=tint*(.9+.07*seed);
      float stripeFade=smoothstep(.12,.37,blur);
      dye=mix(dye,vec3(.32,.16,.19),stripeFade);
      stock=mix(stock,dye,(1.-smoothstep(.086-aa,.086+aa,rim))*mix(gap,.32,stripeFade));
      if(gl_FrontFacing){
        float row=floor(10.*p.y);
        float ink=bell((fract(p.y*10.)-.5)*4.)*step(.31,p.y)*step(p.y,.68)
          *step(-.61,c.x)*step(c.x,.17+.23*hash(row))*smoothstep(.11,.58,seed);
        vec2 seal=paper-vec2(.67,-.31);
        float stamp=1.-smoothstep(.127,.15,max(abs(seal.x),abs(seal.y)*.84));
        vec2 post=seal+vec2(.19,.01);
        float mark=bell(49.*(length(post)-.143));
        stock=mix(stock,vec3(.049,.27,.24),stamp*(.7+.26*seed));
        stock*=1.-.61*ink-.54*mark;
      }else{
        // The upper flap lies over the two mitred corners.
        float fold=paper.y+.71*abs(paper.x)-.123;
        float seam=bell(38.*fold)+.65*bell(42.*(paper.y-.57*abs(paper.x)+.59))*step(0.,fold);
        stock*=.89+.12*smoothstep(-.05,0.,fold)-.46*seam;
        vec2 wax=paper-vec2(0.,.11);
        float d=length(wax)+.009*sin(54.*wax.x)*cos(41.*wax.y);
        stock*=1.-.33*bell(8.*length(wax-vec2(.022,.032)));
        vec3 red=vec3(.52,.061,.032)*(.79-.23*sin(wax.y*32.)+.18*seed);
        red+=vec3(.45,.21,.083)*bell(81.*(d-.112))*(.58-3.*wax.y);
        red+=vec3(.58,.24,.063)*bell(28.*length(wax+vec2(.023,.022)));
        stock=mix(stock,red,1.-smoothstep(.144-aa,.144+aa,d));
      }
    #else
    float row=floor(12.*p.y);
    float ink=bell((fract(p.y*12.)-.5)*5.)*step(.36,p.y)*step(p.y,.69)
      *step(-.53,c.x)*step(c.x,.18+.26*hash(row))*smoothstep(.16,.7,seed);
    vec2 st=vec2(1.47,1.)*(c-vec2(.67,-.57));
    float stamp=1.-smoothstep(.19,.23,max(abs(st.x),abs(st.y)));
    float mark=bell(39.*(length(st+vec2(.26,-.02))-.173));
    float seam=bell(39.*(c.y+.78*abs(c.x)-.19));
    vec3 stock=mix(tint,vec3(.48,.17,.094),stamp*(.57+.42*seed));
    stock=gl_FrontFacing? stock*(1.-.51*ink-.49*mark):tint*(1.-.29*seam);
    #endif
    vec3 bounce=blurPaint(q,4.7);
    rgb=stock*(.46+.33*facing+.11*seed)*(.67+.62*bounce);
    #ifdef TYPEWRITER
    a=smoothstep(-1.34,-1.,clock)*(1.-smoothstep(4.7,6.4,clock));
    #elif defined(CASE_LETTER)
    float clear=smoothstep(-.35,.59,clock);
    rgb=stock*(.52+.37*facing+.14*seed)*(.76+.59*bounce);
    rgb*=mix(.51+.36*p.y,1.,clear);
    a=smoothstep(-1.46,-1.26,clock)*(1.-smoothstep(4.7,6.4,clock));
    if(param<0.){
      rgb=vec3(.12,.05,.014);
      a*=.61*(1.-smoothstep(0.,.28,clock))*smoothstep(0.,.1,border);
    }
    #elif defined(TICKET)
    float lamp=1.-smoothstep(.02,.72,clock);
    float table=smoothstep(1.64,2.14,clock);
    rgb=stock*(.59+.31*facing+.21*seed)*(.74+.56*bounce+.14*lamp);
    rgb=mix(rgb,bounce,.22*table);
    a=smoothstep(-.66,-.57,clock)*(1.-smoothstep(4.7,6.4,clock));
    // Clip the notches and their shadows to the same cut edge.
    float tear=length(vec2((p.x-.796)*1.85,min(p.y,1.-p.y)));
    a*=smoothstep(.041,.066,tear);
    if(param<0.){
      rgb=vec3(.16,.055,.017);
      a*=.57*(1.-smoothstep(.02,.26,clock))*smoothstep(0.,.21,min(edge(p.x),edge(p.y)));
    }
    #else
    a=smoothstep(0.,.17,seconds)*(1.-smoothstep(4.7,6.4,seconds));
    #endif
    if(param>0.){
      rgb=vec3(.04,.02,.014);
      a*=.69*exp(-height*.11)*smoothstep(0.,.1+.028*height,min(edge(p.x),edge(p.y)));
    }
  `,
  // Light moves independently across the two windows. The lantern,
  // cabin and wake all use one position in painting coordinates.
  ferry: crossing,
  tankParquet: `
    // Follow the plinth, then fan out along the herringbone. The
    // upholstered bench interrupts the light at the left-hand corner.
    vec3 wood=paint(q);
    float depth=q.y-316.2-.49*(q.x-676.);
    float front=smoothstep(0.,5.,depth)*(1.-smoothstep(26.,58.,depth));
    float left=smoothstep(654.,669.,q.x+.28*depth);
    float booth=smoothstep(317.,321.,q.y+.45*(q.x-652.));
    // Break the mirror image at the service bags and the table leg.
    float bags=smoothstep(671.5,675.5,q.x)*smoothstep(336.,340.,q.y+.17*(q.x-675.));
    float trays=(1.-bags)*(1.-smoothstep(346.,355.,q.y+.43*(q.x-678.)));
    float aisle=front*left*booth*trays*(1.-smoothstep(694.,706.,q.x));
    vec2 z=q*vec2(.37,.68);
    float f=noiseAt(z*.4-vec2(.21,.27)*t);
    float h=sin(z.x+3.4*f+.68*t)+cos(z.y+3.1*f-.56*t);
    float ray=bell(h*4.3)+.32*bell((h-.36)*6.);
    float grainLight=noiseAt(q*vec2(.61,2.2));
    float streak=bell((q.x-683.+.11*depth+grainLight*2.)/12.);
    float breaks=.34+.66*smoothstep(.19,.78,grainLight+.33*lum(wood));
    float shine=.26+.54*grainLight+streak*(.39+1.29*ray)*breaks;
    vec2 d=q-contactPoint;
    float heel=bell((d.x+.21*d.y)/10.)*bell(d.y/4.3);
    float lip=bell((depth+21.8)/4.)*smoothstep(676.,679.,q.x)*(1.-smoothstep(705.,709.,q.x));
    float pool=aisle*shine*(1.-.97*heel)+lip*smoothstep(-23.,-20.,depth)*(.67+.71*ray);
    rgb=expose(wood,tint,1.65*pool,.14);
    a=fade*smoothstep(.016,.084,lum(wood))*smoothstep(0.,.13,pool);
  `,
  aquarium: `
    vec3 water=paint(q);
    // A compressed, cooler reflection continues across the short pane.
    bool reflected=p.x>1.;
    vec2 tank=vec2(reflected?2.-p.x:p.x,p.y);
    float seam=smoothstep(0.,.031,abs(p.x-1.));
    a=0.;
    // The glass is oblique. Keep the fish horizontal in room space,
    // turning about a broad head while the fan follows a beat behind.
    for(int i=0;i<3;i++){
      float k=float(i);
      float s=t*(.69-.094*k)+k*2.36;
      float dir=cos(s);
      float broad=sqrt(.15+.85*dir*dir);
      float side=dir/broad;
      float fin=sin(t*7.3+k*2.4);
      vec2 center=vec2(.5+.31*sin(s),.27+.20*k+.058*sin(s*2.3+k));
      vec2 uv=(tank-center)*vec2(6.7,5.23)*(1.+.093*k);
      uv.y+=uv.x*(.44-.13*cos(2.3*s+k));
      if(abs(uv.y)>.85||abs(uv.x)>1.33)continue;
      uv.x/=broad;
      // Project both fins in the body's frame. Scaling their coordinates
      // by cos(s) instead would send the tail away as the head turns.
      float x=dir<0.?-uv.x:uv.x;
      float profile=smoothstep(.04,.63,abs(side));
      float y=uv.y+.087*sin(4.*x-7.3*t-k*2.4)*max(0.,-x)*profile;
      float body=1.-smoothstep(.91,1.07,length(vec2(1.41*uv.x,y*(2.36-.49*x*profile))));
      float trail=clamp((-x-.42)*1.66,0.,1.);
      float tail=smoothstep(-1.18,-1.04,x-.14*bell(y*4.))*(1.-smoothstep(-.57,-.36,x))*
        (1.-smoothstep(.0,.09,abs(y-.08*trail*fin)-.08-trail*.37))*profile;
      float dorsal=profile*(1.-smoothstep(.9,1.1,length(vec2((x+.19+.45*(-y-.37))*2.42,(y+.34)*4.8))));
      vec3 pigment=i==0?tint*vec3(1.23,.79,.36):i==1?vec3(.97,.86,.52):vec3(.52,.91,.9);
      vec3 scales=mix(pigment,vec3(.99,.95,.79),smoothstep(-.04,.41,y));
      float bars=bell((x+.12-.31*y)*7.)+bell((x+.46-.41*y)*11.);
      scales*=1.-.54*bars*abs(side)*(1.-smoothstep(-.16,.31,y));
      scales*=.87+.17*noiseAt(q*3.)-.45*abs(y);
      scales+=vec3(.32,.26,.18)*bell((y+.21-.3*x*x)*11.);
      // Fan the paired fins while braking. At a turn the far eye
      // disappears behind the cheek before the near eye reaches profile.
      float front=1.-smoothstep(.02,.83,abs(side));
      float fan=abs(uv.x)-.61;
      float paddle=front*(1.-smoothstep(.8,1.12,length(vec2((fan-.16)*3.1,
        (y-.075-fan*(.48+.25*fin))*10.))));
      float cheek=bell(23.*(x-.254-.81*y*y))*profile;
      scales*=1.-.23*cheek;
      vec2 eye=vec2(abs(x-.138*abs(side))-.326,(y+.07)*.84);
      float facing=x>.138*abs(side)?1.:1.-smoothstep(.05,.56,abs(side));
      scales*=1.-.71*front*bell(13.*uv.x)*bell(29.*(y-.14));
      scales=mix(scales,vec3(.07,.12,.14),(1.-smoothstep(.059,.12,length(eye)))*facing);
      scales+=bell(28.*length(eye-vec2(.019,-.044)))*.94*facing;
      float finMask=max(.63*paddle,max(.77*tail,.62*dorsal));
      vec3 ink=mix(.84*pigment+.09*sin(31.*y+fin),scales,body);
      float coverage=max(finMask,body);
      rgb=mix(rgb,mix(ink,water,.077+.048*k),smoothstep(.01,.62,coverage));
      a=max(a,coverage);
    }
    for(int j=0;j<5;j++){
      float k=float(j);
      float h=fract(t*(.32+.014*k)+k*.213);
      vec2 d=vec2(tank.x-(.77+.025*sin(17.*h+2.71*k)+.009*k),tank.y-(.85-.85*h));
      d.y=d.y*.63+.4*d.x;
      float ring=bell((length(d)-.009-.002*k)*132.)*smoothstep(.0,.23,h);
      rgb=mix(rgb,vec3(.77,.98,1.),ring*(1.-.86*a));
      a=max(a,ring*.47);
    }
    if(reflected){
      rgb=mix(rgb*vec3(.82,.97,1.16),water,.36);
      a*=.64*(1.-smoothstep(1.31,1.55,p.x));
    }
    a*=seam*smoothstep(0.,.12,min(edge(tank.x),edge(tank.y)))
      *.96*(1.-.48*smoothstep(.58,.95,lum(water)));
  `,
  // Shadows of long leaves cast down onto the promenade.
  fronds: `
    float x=c.x*.86+.46;
    float silhouette=0.;
    for(int i=0;i<5;i++){
      float k=float(i)-2.;
      float y=c.y-k*.37*x+.37*x*x-.08*x*sin(t*1.3+k);
      float leaf=abs(y);
      float n=x+leaf*.59;
      float width=.24*sin(2.43*clamp(n,0.,1.29));
      float blades=smoothstep(.18,.94,.5+.5*sin(n*62.+k));
      silhouette=max(silhouette,smoothstep(-.03,.035,width-leaf)*(.39+.61*blades));
    }
    rgb=paint(q)*vec3(.37,.43,.4);
    a=fade*silhouette*smoothstep(-.01,.27,x);
  `,
  arch: `
    vec2 z=vec2(c.x,(p.y-.92)*1.14);
    float index=floor(atan(z.x,-z.y)*7.+.5);
    float u=index/7.;
    vec2 d=(z-vec2(sin(u),-cos(u))*.91)*vec2(.62,1.);
    float r=length(d);
    float chase=pow(.5+.5*cos(index*.74-3.*t),3.);
    float power=(.28+.72*chase)*(.78+.22*hash(index));
    float halo=bell(14.*r);
    float lens=1.-smoothstep(.016,.032,r);
    vec3 base=paint(q);
    rgb=mix(expose(base,tint,2.*power,.23),mix(tint,vec3(1.,.97,.83),power),lens);
    a=fade*min(1.,(.42+.58*power)*lens+.71*halo);
  `,
  foleyMeters: `
    // The two black housings run diagonally across the wall box.
    vec2 v=q-vec2(59.78,303.89);
    v.y+=.43*v.x;
    bool low=v.x>3.27;
    if(low) v-=vec2(6.65,9.13);
    vec2 d=v/vec2(2.42,1.88);
    float aa=clamp(.59*fwidth(d.x),.038,.32);
    float frame=max(abs(d.x),abs(d.y))+.12*dot(d,d);
    float face=1.-smoothstep(.97-aa,.97+aa,frame);
    vec2 hand=d-vec2(0.,.72);
    float r=length(hand), theta=atan(hand.x,-hand.y);
    float ticks=smoothstep(.85,1.06,r)*(1.-smoothstep(1.22,1.41,r));
    ticks*=step(abs(theta),.78)*smoothstep(.23,.84,cos(32.*theta));
    float level=low?phase:param;
    float needle=(1.-smoothstep(.021,.057+aa,r*abs(theta+.65-1.32*level)))*step(r,1.35);
    float hub=1.-smoothstep(.098,.16+aa,r);
    vec3 paper=mix(vec3(1.,.85,.48),vec3(.83,.47,.16),smoothstep(.35,1.,frame));
    paper=mix(paper,vec3(.68,.1,.04),smoothstep(.38,.53,theta)*ticks);
    paper=mix(paper,vec3(.17,.07,.042),max(hub,max(needle,ticks*.69)));
    paper+=vec3(.17,.17,.13)*bell(9.*(d.x+.48*d.y+.52));
    float glow=.34*bell(length(d)*.53);
    rgb=mix(vec3(.96,.52,.16),paper,face);
    a=max(.98*face,glow);
  `,
  // Under the desk lamp. Invert the projected edges of the board so the
  // paper rules, turned leaves and clip all share the painted perspective.
  cueSheet: `
    vec2 d=q-vec2(316.6,233.65);
    vec2 uv=mat2(11.5,-6.2,13.4,19.)*d/301.58;
    float aa=clamp(fwidth(uv.y)*.52,.007,.063);
    float u=uv.x,v=uv.y;
    float edgeX=abs(u-.5)-.5;
    float box=max(edgeX,abs(v-.5)-.5);
    float board=1.-smoothstep(-aa,aa,box);
    float depth=max(abs(u-.528)-.498,abs(v-.54)-.505);
    float shadow=1.-smoothstep(-.02,.122,depth);
    float fiber=noiseAt(q*2.7)-.5;
    vec3 oak=vec3(.28,.145,.084)+.05*fiber+.076*softNoise(uv*vec2(64.,4.));
    rgb=mix(vec3(.079,.047,.033),oak,board);
    rgb+=vec3(.36,.26,.14)*bell((box+.027)*43.)*board;
    a=max(.72*shadow,board);
    float leaf=max(edgeX+.056,abs(v-.51)-.435);
    float sheets=1.-smoothstep(-aa,aa,leaf);
    vec3 paper=mix(vec3(.77,.595,.38),vec3(1.,.94,.79),1.-smoothstep(.18,.85,length(uv-vec2(.44,.32))));
    paper+=fiber*.076;
    paper*=.71+.29*(1.-smoothstep(.881,.922,v))+.13*bell(98.*(v-.927));
    paper-=.16*bell(84.*(v-.902));
    float header=bell(52.*(v-.238))*step(.105,u)*step(u,.89)*(.78+.22*sin(195.*u));
    // The two hands break at different columns.
    float margin=bell(81.*(u-.26));
    float row=(v-.36)*11.;
    float rule=bell(6.*(fract(row+.33)-.53));
    float endAt=.568+.157*sin(2.6*floor(row+.5)+3.);
    float writing=bell(5.9*(fract(row+.5)-.5+fiber*.46))*step(.117,u)*step(u,endAt);
    writing*=smoothstep(.021,.04,abs(u-.247));
    float ruled=step(.31,v)*step(v,.87);
    paper-=.66*header+ruled*(.16*rule+(.36+fiber*.14)*margin+.6*writing);
    vec3 lead=vec3(.68,.088,.047);
    float mark=0.;
    // Red rule, initials or a new column, in the same order as the choices.
    if(param==1.)mark=bell(37.*(v-.263+.047*u))*step(.079,u)*step(u,.92);
    if(param==2.)mark=bell(29.*(v-.315+.04*sin(53.*u)))*step(.72,u)*step(u,.89);
    if(param==3.)mark=max(bell(42.*(u-.746))*ruled,bell(34.*(v-.19+.018*sin(67.*u)))*step(.21,u)*step(u,.805));
    paper=mix(paper,lead,mark);
    rgb=mix(rgb,paper,sheets);
    float clampEdge=max(abs(u-.5)-.187,abs(v-.07)-.078);
    float iron=1.-smoothstep(-aa,aa,clampEdge);
    float spring=bell(31.*(v-.032))+.65*bell(62.*(v-.117));
    rgb*=1.-.32*bell(23.*(v-.148))*step(.31,u)*step(u,.735);
    rgb=mix(rgb,vec3(.147,.149,.128)+vec3(.78,.69,.48)*spring*(.68-.27*sin(31.*u)),iron);
    a=max(a,iron);
    float handle=length((uv-vec2(.5,.007))*vec2(1.,1.56));
    float steel=1.-smoothstep(.012,.017+aa,abs(handle-.092));
    rgb=mix(rgb,vec3(.21,.195,.15)+.58*bell((handle-.082)*132.),steel);
    a=max(a,steel);

    // A length of string knotted at the corner. The pencil lags the
    // swing of the string, then comes to rest when motion is reduced.
    vec2 cord=q-vec2(304.9,244.95);
    float sway=.126*sin(4.73*t)+.034*sin(3.1*t);
    vec2 tip=vec2(sin(sway),cos(sway))*9.8;
    float width=clamp(fwidth(q.x)*.59,.071,.6);
    float knot=length(cord);
    float thread=abs(cord.x-cord.y*tan(sway));
    float twine=(1.-smoothstep(.105,.113+width,thread))*step(0.,cord.y)*step(cord.y,tip.y);
    rgb=mix(rgb,vec3(.74,.56,.32),twine);
    a=max(a,twine);
    float hook=1.-smoothstep(.55-width,.69+width,knot);
    rgb=mix(rgb,vec3(.16,.11,.094)+vec3(.71,.58,.33)*bell(5.*(knot-.46)),hook);
    a=max(a,hook);
    float tilt=.06+.237*sin(4.73*t-.57)+.073*sin(6.3*t);
    vec2 pen=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*(cord-tip);
    float taper=clamp((12.1-pen.y)/2.6,0.,1.);
    float stroke=max(abs(pen.x)-.68*taper,max(-.58-pen.y,pen.y-12.1));
    float pencil=1.-smoothstep(-width,width,stroke);
    vec3 lacquer=vec3(.87,.124,.059)+.26*bell((pen.x+.29)*6.)-.134*pen.x;
    if(pen.y<1.47)lacquer=vec3(.86,.62,.29)*(.74-.42*pen.x-.21*cos(6.*pen.y));
    if(pen.y>9.5)lacquer=pen.y>11.31?lead:vec3(.99,.72,.42);
    lacquer*=.94-.025*pen.y+.09*fiber;
    rgb=mix(rgb,lacquer,pencil);
    a=fade*max(a,pencil);
  `,
  // A bell turns about the hook. Let the striker run ahead, hit the
  // inside of the skirt and settle faster than the weighted cord.
  chime: `
    float age=mod(t,9.);
    float high=step(.5,param);
    float swing=mix(.38,-.345,high)*sin(mix(6.7,7.75,high)*age)*exp(-.68*age);
    vec2 r=vec2(34.*c.x,104.*p.y-40.);
    vec2 z=mat2(cos(swing),-sin(swing),sin(swing),cos(swing))*r;
    float x=z.x*(1.+.19*high),y=(z.y-31.)*(1.+.12*high);
    float aa=clamp(fwidth(y)*.58,.12,.85);
    float stroke=1.-smoothstep(.32,.32+aa,abs(x));
    float cord=stroke*step(0.,z.y)*(1.-step(-1.,y));
    float wireTop=(1.-smoothstep(.38,.38+aa,abs(r.x)))*step(r.y,0.);
    float eye=1.-smoothstep(.44,.44+aa,abs(length(r)-1.72));
    float ring=abs(length(vec2(x,y+1.9))-1.67);
    float shackle=1.-smoothstep(.45,.45+aa,ring);
    float h=clamp(y/14.8,0.,1.);
    float w=3.55+1.48*smoothstep(0.,.21,h)+2.91*h*h*h+1.13*smoothstep(.87,.99,h);
    float u=x/w;
    float arc=y+1.21*u*u;
    float dome=y-1.65*pow(clamp(abs(u),0.,1.),3.);
    float shell=(1.-smoothstep(w-aa,w+aa,abs(x)))*smoothstep(-aa,aa,dome)*(1.-smoothstep(15.-aa,15.+aa,arc));
    vec2 rim=vec2(x/9.08,(y-14.1)/2.05);
    float ellipse=length(rim);
    float lip=1.-smoothstep(.96-aa*.3,1.02+aa*.27,ellipse);
    float bore=1.-smoothstep(.74-aa*.23,.82+aa*.2,ellipse);
    float seam=bell(2.5*(arc-4.))+bell(2.9*(arc-10.4));
    float band=bell(1.8*(arc-3.36))+bell(2.*(arc-9.65));
    float metal=.36+.19*(1.-u*u)-.15*u-.16*h+.13*band-.23*seam;
    float gleam=bell(6.*(u+.41+swing*.64))+.37*bell(17.*(u-.74+swing*.5));
    vec3 gold=tint*(metal+.51*gleam)+vec3(.18,.23,.22)*gleam;
    gold+=.085*(noiseAt(floor(z*2.))-.5);
    vec3 edgeTint=tint*(.66+.29*rim.y+.25*gleam)+.12*gleam;
    vec3 inside=vec3(.087,.051,.036)+tint*.31*bell(6.*(ellipse-.66));
    vec3 wire=mix(vec3(.11,.074,.058),tint,.32-.18*clamp(x,-1.,1.));
    wire=mix(wire,tint*(.36-.11*r.x),max(wireTop,eye));
    rgb=mix(wire,tint*(.6-.13*x),shackle);
    rgb=mix(rgb,gold,shell);
    rgb=mix(rgb,mix(edgeTint,inside,bore),lip);
    float run=4.68*sin(14.6*age)*exp(-1.41*age);
    vec2 bob=vec2(x-run,y-18.+.09*run*run);
    float bead=1.-smoothstep(1.39-aa,1.39+aa,length(bob));
    float stick=(1.-smoothstep(.37,.37+aa,abs(x-run*clamp((y-8.)/10.,0.,1.))))*step(13.4,y)*step(bob.y,0.);
    float clapper=max(bead,stick);
    rgb=mix(rgb,tint*(.38-.14*bob.x+.68*bell(length(bob+.56)*1.38)),clapper);
    a=fade*max(max(max(wireTop,eye),max(cord,shackle)),max(shell,max(lip,clapper)));
  `,
  // A heel presses into the painted stones before the toe rolls off.
  // Specks have separate flight times and a smaller second bounce.
  dryLeaf: `
    float key=floor(.5*p.x);
    vec2 local=2.*mod(p,2.)-1.;
    float u=local.x, v=local.y;
    float grainy=softNoise(local*6.+key*3.1);
    float ridge=v+.08*sin(u*3.2+key);
    float tooth=.06*sin(26.*u+key+sign(ridge))+.16*cos(13.*u-sign(ridge)*.71);
    float width=(.68+.09*cos(key))*max(0.,1.-1.61*u*u)+.03+tooth;
    float shape=max(abs(ridge)-width,abs(u-.07)-.84);
    float stem=max(abs(ridge)-.039,abs(u+.76)-.24);
    float edgeDist=min(shape,stem);
    float aa=clamp(fwidth(edgeDist)*.59,.03,.28);
    if (p.y>1.5) {
      rgb=vec3(.13,.045,.021);
      a=.65*(1.-smoothstep(-.17,.19+aa,edgeDist));
    } else {
      float gold=hash(key*6.+.25);
      float rib=1.-smoothstep(.016,.055+aa,abs(ridge));
      float veins=bell(12.*abs(fract(u*2.9-abs(ridge)*1.2)-.5));
      float sun=bell(length((q-vec2(687.,349.))*vec2(.032,.047)));
      rgb=mix(vec3(.69,.23,.055),vec3(1.,.73,.245),gold);
      rgb*=.74+.25*sun+.23*step(.0,v)+.34*(grainy-.5);
      rgb+=vec3(.28,.21,.097)*(.61*rib+.25*veins+smoothstep(-.12,0.,shape)*.54);
      rgb*=1.-.41*smoothstep(-.15,.01,edgeDist);
      a=.98*(1.-smoothstep(-aa,aa,edgeDist));
    }
  `,
  gravelStep: `
    float age=param;
    vec2 v=c*vec2(23.,23.)+vec2(0.,-13.);
    float kick=smoothstep(0.,.061,age)*(1.-smoothstep(.38,1.08,age));
    float side=mod(phase,2.)*2.-1.;
    vec2 scale=vec2(.93,.37*side);
    vec2 sole=mat2(scale.x,-scale.y,scale.y,scale.x)*v;
    float heel=length((sole+vec2(4.8,0.))*vec2(.26,.39));
    float toe=length((sole-vec2(4.4,.11))*vec2(.16,.31));
    float press=max(bell(heel*1.2),bell(toe*1.07)*smoothstep(.015,.13,age));
    float imprint=press*kick;
    vec3 grit=paint(q+vec2(.72,-1.4)*imprint);
    vec2 drift=vec2(v.x-4.4*age*side,v.y+age*21.);
    float n=softNoise(drift*.28+phase);
    float plume=bell(length(drift*vec2(.88,1.18))/(4.8+age*11.))*(.35+.76*n)*kick;
    float grey=0.,glow=0.,stone=0.;
    for(int i=0;i<12;i++){
      float key=phase*23.+float(i);
      float f=hash(key+1.);
      float g=hash(key+9.);
      float u=clamp((age-.12*f)/(.27+.25*g),0.,1.5);
      float life=smoothstep(0.,.074,u)*(1.-smoothstep(1.,1.5,u));
      float fly=4.*u*max(0.,1.-u)+2.5*max(0.,u-1.)*(1.5-u);
      vec2 dst=vec2((f-.5)*(13.+17.*min(1.18,u)),(g-.5)*8.*min(1.,u));
      vec2 d=v-dst;
      grey=max(grey,life*bell(length(d*vec2(.6,1.1)))*(.88-.53*fly));
      d.y+=fly*(6.+17.*hash(key+4.));
      float size=.47+.65*hash(key+7.);
      d.x+=d.y*(g-.5)*1.27;
      float facet=max(abs(d.x*.79-d.y*.93),length(d*vec2(.96,1.2)));
      float hit=life*(1.-smoothstep(size-.25,size+.23,facet));
      glow=max(glow,hit*(.18+.59*f-.44*d.y-.31*d.x));
      stone=max(stone,hit);
    }
    vec3 under=grit*(1.-.68*imprint-.41*grey);
    under=mix(under,vec3(.96,.82,.61),.51*plume);
    rgb=mix(under,vec3(.09,.064,.046)+glow*mix(tint,vec3(.46,.62,.48),.66*step(2.5,phase)),stone);
    a=fade*max(max(grey,stone),max(kick*min(1.,press*3.),min(1.,plume*2.5)));
  `,
  conveyor,
  // Use the painted hardware itself as the mask. The numbered plates
  // narrow towards the right and the pulls sit at different heights.
  boxes: `
    vec3 brass=paint(q);
    float l=lum(brass);
    float relief=l-lum(blurPaint(q,2.8));
    float cool=brass.b-.54*brass.r;
    float pull=smoothstep(.015,.117,cool)*smoothstep(.24,.61,l);
    float bevel=smoothstep(.026,.154,relief);
    float metal=smoothstep(.12,.28,l);
    float height=q.y-.425*q.x;
    float offset=q.x-286.;
    float tube=bell((offset+.32*(height+28.))*.014)*param;
    // The coat is a dark return in the brass. Its breadth and contrast
    // fall away as the porter steps back from the bank.
    float distanceToWall=contactPoint.y-.425*contactPoint.x-13.;
    float dx=q.x-contactPoint.x-.31*distanceToWall;
    float coat=bell(dx/(9.+.14*abs(distanceToWall)))*bell(distanceToWall*.015);
    float edgeLight=bell((dx-13.)*.13)*coat;
    float rake=bell((offset+height*.38-94.*sin(t*.45))*.043);
    float falloff=bell((height+33.)*.039);
    vec3 white=vec3(.63,1.,.92);
    vec3 light=mix(tint,white,tube*falloff);
    vec3 polish=light*(.066+.134*tube+.079*rake)*metal;
    polish+=light*(.094+.23*tube+.136*rake)*bevel;
    polish+=white*(.16+.35*tube+.23*rake)*pull;
    rgb=brass*(1.-.42*coat)+(1.-brass)*polish*(1.-.86*coat)+tint*.22*edgeLight*metal;
    a=smoothstep(0.,.036,edge(p.x))*smoothstep(0.,.13,edge(p.y));
  `,
  sortingLight: `
    // Undo the skew of the tiled sill. The two leaves cast a widening
    // wedge, interrupted by the narrow stile between them.
    vec3 tile=paint(q);
    float depth=q.y-295.6-.425*(q.x-655.);
    float reach=max(0.,depth);
    float width=1.+.023*reach;
    float across=(q.x-655.+1.16*depth)/width;
    float soft=1.5+.12*reach;
    float light=smoothstep(-soft,soft,across)*(1.-smoothstep(39.-soft,39.+soft,across));
    float bar=bell((across-26.)/(1.+.022*reach));
    float rim=bell((across-3.)/3.)+.76*bell((across-24.)/1.35);
    float wear=lum(tile)-lum(blurPaint(q,3.3));
    float grain=noiseAt(q*vec2(.76,2.04));
    float wet=clamp(.64+.36*grain+1.7*wear,.25,1.26);

    // Follow the footfalls already visible under the sorting door.
    float passer=passingFeet((across+5.)/45.,t);
    float body=max(castStrip(q,sunShadow[0],sunShadow[1],7.2),castStrip(q,sunShadow[1],sunShadow[2],5.2));
    float boots=max(castStrip(q,sunShadow[2],sunShadow[3],2.9),castStrip(q,sunShadow[2],sunShadow[4],2.9));
    float occlusion=max(body,boots)*(1.-.42*smoothstep(18.,63.,depth));
    float shade=max(occlusion,passer*bell(reach/32.));
    float glow=(.42+.48*param+.19*rim)*wet;
    rgb=expose(tile,tint,glow,.11);
    rgb=mix(rgb,tile*vec3(.61,.68,.8),max(shade,.56*bar));
    a=light*smoothstep(.2,3.,depth)*(1.-smoothstep(28.,76.,depth));
  `,
  shopValance: `
    // Pin the cloth at the string of bulbs. Carry each painted stripe
    // over the edge in the same light as its own shopfront.
    vec2 d=p*vec2(48.,13.)-vec2(2.,1.25);
    float gust=sin(t*1.34-q.x*.12)+.28*sin(2.56*t-q.x*.31);
    float freeEnd=smoothstep(0.,7.,d.y);
    float u=d.x+.85*gust*freeEnd;
    float roll=cos(u*1.2852);
    float y=d.y+freeEnd*(.66*gust+.4*sin(.8*t+q.x*.4));
    float hem=6.15-1.04*roll;
    float dist=min(min(u,44.-u),min(y,hem-y));
    float aa=clamp(fwidth(q.x)*.58,.14,.69);
    vec2 anchor=q-vec2(d.x-u,d.y+.53125*(d.x-u));
    vec3 cloth=paint(anchor+vec2(2.4,-1.5));
    float seam=bell((hem-y-.57)/max(.32,aa));
    float weave=.96+.08*softNoise(vec2(u*3.8,y*1.52));
    rgb=cloth*weave*(.78+.12*freeEnd-.08*roll+.05*gust);
    rgb+=vec3(.15,.075,.018)*bell(y*.7)*(.5-.5*roll);
    rgb=mix(rgb,vec3(1.,.82,.58)*(.46+.62*lum(cloth)),seam*.84);
    a=smoothstep(-aa,aa,dist);
  `,
  dispatchBeacon: `
    // The vent trips the beacon. Its reflector faces us as the carrier lands.
    float age=mod(t,5.);
    float current=smoothstep(.36,.69,age)*(1.-smoothstep(2.85,3.42,age));
    float angle=(age-.79)*4.82;
    float front=.5+.5*cos(angle);
    vec2 d=q-vec2(556.6,350.5);
    float r=length(d*vec2(.97,1.06));
    float glass=1.-smoothstep(3.28,4.22,r);
    float ribs=.75+.25*cos(d.x*6.1);
    float streak=bell((d.x-2.6*sin(angle))*.95)*bell((d.y-.5)*.5);
    float heat=streak*ribs*front*glass;
    float spill=bell(r*.14)*(.14+.27*front);
    // A little of the beam catches the steam to the left of the housing.
    float haze=bell((d.x+8.)*.2)*bell((d.y-.24*d.x)*.49);
    haze*=.22*bell((sin(angle)+.83)*2.1)*front;
    vec3 base=paint(q);
    rgb=base+vec3(1.,.11,.025)*(spill+haze+glass*.27*ribs)+vec3(1.,.94,.54)*heat;
    a=current*(1.-smoothstep(13.,16.5,r));
  `,
  dispatchFan: `
    // The extractor winds up with the pressure bank. Eleven blade tips
    // pass the rim in five seconds, so there is no jump on the next cycle.
    vec2 d=q-vec2(423.3,417.);
    d.y*=2.;
    float r=length(d);
    float cycle=mod(t,5.)*1.25663706;
    float turn=11.*cycle+4.*sin(cycle-.98);
    float sweep=5.*atan(d.y,d.x+.0001)-turn-.19*r;
    float foil=smoothstep(-.24,.14,cos(sweep));
    float rim=bell((r-16.6)*1.45);
    float w=1.-smoothstep(14.55,15.4,r);
    float flash=bell((d.y+.55*d.x+6.)*.17);
    vec3 steel=vec3(.22,.413,.427)*(.54+.71*flash)*(.82+.32*softNoise(q*1.9));
    steel+=tint*.39*bell((cos(sweep)-.17)*4.2)*step(0.,sin(sweep));
    // Amber service light below the impeller. The fins block it in
    // succession and pick up the cooler overhead strip along the lip.
    float charge=.35+.65*bell(3.62*sin(.5*(cycle-.99)));
    float recess=bell((r-10.2)*.18)*(.4+.6*bell((d.x+4.)*.13));
    vec3 well=vec3(.049,.064,.062)+vec3(.47,.172,.034)*charge*recess;
    vec3 fan=mix(well,steel,w*foil);
    fan+=vec3(.31,.41,.38)*rim*(.57+.43*flash);
    float hub=1.-smoothstep(3.1,3.7,r);
    fan=mix(fan,tint*(.28+.42*bell((r-2.76)*2.8)+.52*bell(r*1.3)),hub);
    vec3 grate=paint(q);
    float dark=1.-smoothstep(.13,.316,lum(grate));
    rgb=fan;
    a=dark*(1.-smoothstep(16.6,18.2,r));
  `,
  lockerTiles: `
    // Two caged lamps, reflected in the strip of wet tile in front
    // of the benches. Only the middle lamp has the failing ballast.
    float farLamp=step(516.,q.x);
    vec2 d=q-mix(vec2(451.,711.),vec2(582.,635.),farLamp);
    float power=mix(max(0.,param)/.32,.67,farLamp);
    vec3 stone=paint(q);
    float grout=lum(stone)-lum(blurPaint(q,2.8));
    float rough=softNoise(q*vec2(.29,.72))-.5;
    float film=softNoise(q*vec2(.055,.083));
    float wet=smoothstep(.14,.68,film+.19*rough+4.8*grout);
    vec2 glass=d+vec2(rough*6.,rough*6.+grout*43.);
    glass.y-=glass.x*.53;
    float rim=length(glass/vec2(7.,6.));
    float cage=.71*bell((glass.y+.7)*1.15)+.29*bell((abs(glass.x)-3.5)*1.2);
    float bulb=(1.-smoothstep(.65,1.16,rim))*(1.-cage);
    float streak=bell(glass.x*.105)*bell(glass.y*.026);
    float halo=bell(d.x*.027)*bell(d.y*.021);
    vec2 foot=q-contactPoint;
    float shade=bell(foot.x*.043)*bell((foot.y-9.)*.032);
    float shine=(.17*halo+.33*streak+.61*bulb)*(.16+.84*wet);
    shine*=1.-smoothstep(49.,65.,abs(d.x));
    rgb=stone+(1.-stone)*mix(tint,vec3(1.,.96,.79),bulb)*shine*power*(1.-.96*shade);
    a=fade*smoothstep(0.,.18,edge(p.x))*smoothstep(0.,.19,edge(p.y));
  `,
  postalStone: `
    vec3 stone=paint(q);
    float l=lum(stone);
    float chips=l-lum(blurPaint(q,3.1));
    float wet=clamp(.52+1.8*chips+.62*(l-.25),.16,1.);
    vec2 d=q-vec2(286.,190.);
    float across=d.y-.425*d.x;
    float rough=softNoise(q*vec2(.23,.7))-.5;
    float v=across+rough*7.+chips*6.;
    float along=d.x+.7*across;
    float pool=bell(along*.017)*bell(across*.034);
    float stripe=bell(v*.44)+.57*bell((v-5.)*.57);
    float lamp=bell(along*.036)*stripe;
    vec2 foot=q-contactPoint;
    float depth=contactPoint.y-.425*contactPoint.x;
    float shadow=bell((foot.x+.23*foot.y)*.066)*bell((foot.y-11.)*.032)*smoothstep(14.,43.,depth);
    vec3 cool=tint*param*(.32*pool+.67*lamp)*wet;
    vec3 amber=vec3(1.,.59,.24)*.17*bell((q.x-406.)*.026)*wet;
    rgb=stone*(1.-.17*shadow)+(1.-stone)*(cool+amber)*(1.-.95*shadow);
    a=smoothstep(0.,.25,edge(p.x))*smoothstep(0.,.32,edge(p.y));
  `,
  postalClock: `
    // Undo the shear of the wall before drawing the escapement. The
    // painted hour and minute hands remain behind the red seconds hand.
    vec2 d=q-vec2(540.,160.);
    d=vec2(d.x/8.38,(d.y-.425*d.x)/9.03);
    float r=length(d);
    float aa=clamp(length(fwidth(d))*.49,.035,.22);
    float second=floor(t)+smoothstep(.86,1.,fract(t));
    float turn=second*6.2831853/60.;
    vec2 axis=vec2(sin(turn),-cos(turn));
    float reach=dot(axis,d);
    vec2 v=d-axis*clamp(reach,-.18,.86);
    float pin=1.-smoothstep(.096-aa,.096+aa,r);
    float width=mix(.019,.006,smoothstep(0.,.8,reach));
    float hand=1.-smoothstep(width,width+.91*aa,length(v));
    float shadow=bell(length(v-vec2(.048,.058))*14.);
    vec3 face=paint(q);
    vec3 brass=vec3(1.,.75,.4);
    float sweep=d.x+.37*d.y-.48*sin(.45*t);
    float glaze=.147*bell((sweep+.28)*4.)+.123*bell((sweep+.56)*16.);
    vec3 dial=face*(1.-.38*shadow)+brass*.19*lum(face);
    dial=mix(dial,tint*(.64+.19*smoothstep(-.14,.76,reach)),hand);
    dial=mix(dial,brass*(.39+.54*bell(length(d+.04)*16.)),pin);
    rgb=dial+(1.-dial)*vec3(.7,.94,1.)*glaze;
    float rim=bell((r-1.12)*22.)*bell((sweep+.71)*3.);
    rgb+=brass*rim*.36;
    a=max(rim,1.-smoothstep(.87,1.,r));
  `,
  magnifier: `
    // The upper windows in the painting, reflected in the convex glass.
    // Bend the bars near the rim and let passing light change their value.
    vec2 d=c*vec2(1.117,1.113);
    float r=length(d);
    float aa=clamp(fwidth(r),.009,.11);
    vec2 sky=vec2(353.,70.)+(d+vec2(.31,.32))*vec2(57.,-48.)*(1.+.63*r*r);
    vec3 panes=paint(sky);
    // A fainter, softer return from the underside of the lens.
    vec3 ghost=blurPaint(sky+vec2(-1.3,2.4),4.18);
    float sweep=.78*sin(t);
    float light=bell((d.x+.32*d.y-sweep)*1.72);
    vec3 print=paint(q);
    vec3 glass=paint(q-d*vec2(1.35,.82)*(1.-r*r));
    glass*=vec3(.90,.955,.98)-vec3(.25,.18,.11)*smoothstep(.65,1.,r);
    float gleam=.19+.41*light;
    vec3 reflection=.78*panes*lum(panes)+.36*ghost*smoothstep(.24,.92,lum(ghost));
    glass+=(1.-glass)*(reflection*gleam+.075*light)*tint;
    float line=d.x+.36*d.y+.13*r*r-sweep;
    float rim=bell((r-.948)/(.019+aa));
    glass+=(1.-glass)*tint*(.2*rim+.096*bell(line*11.));
    float inside=1.-smoothstep(.98-aa,.98+aa,r);
    vec3 brass=expose(print,vec3(1.,.88,.48),2.1*bell(line*5.),.16);
    rgb=mix(brass,glass,inside);
    a=max(inside,bell((r-1.024)/(.039+aa))*fade);
  `,
  pocketWatch: `
    // One small recoil at the tooth. param sets the initial reading.
    float age=fract(t)/speed;
    float stepTime=floor(t)-1.+smoothstep(0.,.078,age)+.08*bell((age-.093)*44.);
    float turn=(param+stepTime/speed)*6.2831853/60.;
    vec2 axis=vec2(sin(turn),-cos(turn));
    float reach=dot(c,axis);
    vec2 offset=c-axis*clamp(reach,-.18,.71);
    float r=length(c);
    float aa=clamp(length(fwidth(c))*.42,.026,.36);
    float line=1.-smoothstep(.012,.046+aa,length(offset));
    float pin=1.-smoothstep(.068,.117+aa*.66,r);
    float shadow=bell(length(offset-vec2(.04,.085))/(.066+aa));
    vec3 face=paint(q)*(1.-.38*shadow);
    vec3 gold=vec3(1.,.74,.35);
    float ray=c.x+.32*c.y-.78*sin(.26*time)+.013*param;
    float light=bell((ray+.17*r*r)*6.);
    vec3 dial=mix(face,tint,line);
    dial=mix(dial,gold*(.34+.78*bell(length(c+.046)*13.)),pin);
    dial+=(1.-dial)*vec3(.65,.87,1.)*(.23*light+.09*bell((ray+.18)*18.));
    rgb=dial+gold*.27*bell((r-.87)*17.)*light;
    a=1.-smoothstep(.83,.97,r);
  `,
  clock: `
    float angle=6.283185*(floor(t)+smoothstep(.86,1.,fract(t)))/60.;
    vec2 hand=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*c;
    float aa=clamp(fwidth(hand.x),.021,.37);
    float needle=(1.-smoothstep(.018,.029+aa*.58,abs(hand.x)))*smoothstep(-.92,-.8,hand.y)*(1.-smoothstep(.18,.24,hand.y));
    float pin=bell(10.*length(c));
    rgb=mix(tint,vec3(.4,.21,.079)+.38*bell(length(c+.035)*19.),pin);
    a=max(needle,pin);
  `,
  studioMeter: `
    // Use the original amber paper under glass. Lift the dark stroke at
    // the left stop so the moving hand reads as a single silhouette.
    vec3 b=paint(q);
    float power=smoothstep(0.,.59,phase);
    vec2 d=vec2(1.61*c.x,.96-c.y);
    float r=length(d);
    float angle=atan(d.x,max(.001,d.y));
    float aa=clamp(fwidth(d.x),.035,.27);
    float arc=1.-smoothstep(.78,.88,abs(angle));
    float rim=1.-smoothstep(.04,.04+aa,abs(r-1.5));
    float ticks=smoothstep(.5,.94,cos(angle*39.27))*(1.-smoothstep(.09,.09+aa,abs(r-1.55)));
    float stop=bell((d.x+.67*d.y)*4.);
    vec3 paper=mix(b,vec3(1.,.81,.4),.54+.43*stop);
    paper*=vec3(.94,.84,.69)+power*vec3(.12,.24,.43);
    paper+=vec3(.04,.15,.12)*power*bell(1.4*d.x);
    vec3 red=vec3(.77,.1,.022);
    rgb=mix(paper,mix(tint,red,smoothstep(.31,.35,angle)),arc*max(.56*rim,.88*ticks*(1.-smoothstep(.11,.26,aa))));
    float turn=-.73+1.52*param;
    float dist=dot(d,vec2(cos(turn),-sin(turn)));
    float reach=1.-smoothstep(1.56,1.7,r);
    float pointer=1.-smoothstep(.03,.061+.82*aa,abs(dist));
    rgb*=1.-.26*reach*bell((dist-.12)*8.);
    rgb=mix(rgb,mix(tint,red,smoothstep(1.17,1.28,r)),pointer*reach);
    rgb=mix(rgb,tint,1.-smoothstep(.18,.22+aa,r));
    rgb+=.34*bell((d.x+.97-.26*d.y)*7.)*vec3(1.,.89,.66);
    a=smoothstep(0.,.24,min(edge(p.x),edge(p.y)));
  `,
  dial: `
    float needle=-.88+1.72*param;
    vec2 delta=c-vec2(0.,.91);
    float d=dot(delta,vec2(cos(needle),sin(needle)));
    a=fade*(1.-smoothstep(.99,1.6,length(delta)))*bell(d*18.);
  `,
  // A row of individual lamps, in perspective along a rack or a soffit.
  lamps: `
    float i=floor(p.x*param);
    vec2 z=vec2(fract(p.x*param)*2.-1.,c.y);
    float wave=.5+.5*cos(i*.92-t*3.4);
    float power=(.18+.82*pow(wave,3.))*(.82+.18*hash(i));
    float halo=bell(length(z)*1.94);
    float bulb=1.-smoothstep(.13,.34,length(z));
    vec3 base=paint(q);
    rgb=mix(expose(base,tint,2.*power,.26),mix(tint,vec3(1.,.96,.76),power),bulb);
    a=min(1.,.91*halo+power*bulb);
  `,
  // Segmented signal meters have a slowly decaying peak lamp.
  meter: `
    float x=p.x*15.;
    float peak=1.-smoothstep(.16,.75,abs(floor(x)-floor(param*14.)));
    float level=1.-smoothstep(.0,.68,floor(x)-param*13.);
    float led=bell((fract(x)-.5)*3.72)*bell(c.y*1.64);
    float light=clamp(level+.72*peak+.02,0.,1.);
    vec3 glass=paint(q);
    vec3 signal=mix(tint,vec3(1.,.14,.037),smoothstep(.76,.98,p.x));
    rgb=expose(glass,signal,1.41*light,.16)+light*signal*led*.79;
    a=fade*(.41+.57*light);
  `,
  scope: `
    float x=c.x*6.;
    float wave=sin(x*1.8+t*6.)*.59+sin(x*4.4+t*9.)*.23+sin(x*8.-t*2.)*.17;
    float y=c.y-wave*param;
    float glow=bell(y*5.);
    float scan=fract(t*1.35-p.x);
    rgb=paint(q)*.32+tint*(.27+.2*scan+.44*glow+1.4*bell(y*20.));
    a=fade;
  `,
  vinyl: `
    float r=length(c);
    float angle=atan(c.y,c.x);
    float shine=pow(abs(cos(angle+.31+.15*sin(t))),13.);
    vec3 grooves=paint(q)+vec3(.33,.28,.21)*shine*(.5+.4*sin(r*124.+sin(angle-t)));
    vec2 uv=vec2(cos(angle-t),sin(angle-t))*r;
    float label=bell(28.*(uv.y-.13))*step(abs(uv.x),.18);
    rgb=mix(grooves,paint(q)*(.7+.35*uv.x-.62*label)+tint*.13,1.-smoothstep(.29,.33,r));
    a=smoothstep(.035,.08,r)*(1.-smoothstep(.87,1.,r))*(1.-smoothstep(.38,.45,c.x));
  `,
  arc: `
    float frame=floor(t*21.);
    float u=p.x;
    float n=softNoise(vec2(u*6.,frame))+.46*softNoise(vec2(u*15.,frame+18.));
    float h=c.y+(n-.72)*sin(3.141593*u)+.036*(noiseAt(vec2(u*49.,frame))-.5);
    float fork=h+max(0.,u-.36)*1.6+.07*sin(u*61.);
    float w=clamp(fwidth(h),.033,.19);
    float line=bell(h/w)+.43*bell(fork/w)*smoothstep(.34,.48,u);
    vec3 base=paint(q);
    rgb=expose(base,tint,2.7*bell(h*3.8),.27)+vec3(.77,.93,1.)*line;
    a=fade*(.83+.17*hash(frame))*min(1.,1.4*bell(h*4.4)+1.8*line);
  `,
  // Stronger light on the upper surfaces, without washing out the black cutaway.
  spill: `
    vec3 base=paint(q);
    float l=lum(base);
    float fall=max(0.,1.-dot(c,c));
    rgb=expose(base,tint,2.5,.13);
    a=fall*fall*smoothstep(.016,.109,l);
  `,
  // A draft caught in a closed room. The uneven edges stay inside the cone.
  haze: `
    vec2 z=q*vec2(.018,.048);
    vec2 wind=vec2(t*.44,.14*sin(.4*t));
    float curl=cloud(z*.61-wind);
    float veil=cloud(z+vec2(.63,1.76)*curl-wind);
    vec3 base=paint(q);
    vec3 light=blurPaint(q,5.1);
    rgb=mix(base,tint,.43+.32*lum(light));
    a=radial(c)*smoothstep(.29,.82,veil)*smoothstep(.03,.14,lum(light));
  `,
  // Moving shapes behind frosted glass. q is shared by the two panes so
  // the shadow passes behind their mullion without starting over.
  airMeter,
  silhouette: booth,
  handset,
  // Ripples from individual falling drops. The accelerated drop reaches
  // the surface at t=0, followed by a brief rebound and an expanding ring.
  junctionDrop: `    // The junction drip hits the water on the existing sound cue.
    float elapsed=fract(t)/speed;
    float fall=clamp(1.+(elapsed-1./speed)/.46,0.,1.);
    vec2 d=q-vec2(513.,386.);
    vec2 bead=d+vec2(.48*(1.-fall),66.*(1.-fall*fall));
    float drop=bell(length(bead/vec2(.61,.79+2.1*fall)))*smoothstep(0.,.16,fall);
    // Measure radius on the floor, then project the spray back into the room.
    vec2 water=d/vec2(1.,.425);
    float r=length(water);
    vec2 dir=water/max(.001,r);
    float crest=0.,trough=0.,spark=0.;
    if(elapsed<1.75){
      float age=elapsed/1.75;
      float chop=.14*sin(q.y*1.5+q.x*.68+elapsed*4.)+.31*sin(6.*dir.y+4.*dir.x);
      float ring=r+chop-32.*(1.-pow(1.-age,1.86));
      float decay=pow(1.-age,1.41);
      float angle=dir.y*.94-dir.x*.33;
      float broken=.5+.32*angle*angle+.18*cos(q.y*1.42-q.x*.97);
      crest=(bell(ring*1.46)+.61*bell((ring+2.88)*1.9)+.25*bell((ring+5.21)*1.8))*decay*broken;
      trough=(bell((ring-.86)*1.37)+.6*bell((ring+2.02)*1.62))*decay;
      float lift=clamp(elapsed/.33,0.,1.);
      float up=lift*(1.-lift);
      spark=bell(d.x*1.65)*bell((d.y+16.*up)*.8)*(1.-lift);
      for(int i=0;i<6;i++){
        float j=float(i);
        vec2 v=vec2(cos(2.4*j),.425*sin(2.4*j));
        vec2 spray=v*(1.+lift*(6.+2.*sin(j*4.)));
        spray.y-=(11.+10.*hash(j+1.))*up;
        spark+=bell(length((d-spray)*vec2(2.85,2.41)))*(1.-lift*lift);
      }
    }
    vec3 wet=paint(q+vec2(1.45,.75)*dir*(crest-trough));
    rgb=expose(wet*(1.-.55*trough),tint,1.24*crest+2.*drop+2.5*spark,.36);
    // The pier next to the impact stays dry.
    float bank=smoothstep(507.1,508.,q.x);
    a=fade*bank*min(1.,drop+spark+.91*(crest+trough));`,
  basinMist: `
    // The first mirror is pitted. Two broad hand sweeps clear the others.
    float bay=floor((q.x-504.)/33.4);
    vec2 pane=(p-.5)*vec2(16.1,22.9);
    float salt=noiseAt(q*1.36);
    float fleck=softNoise(q*.64);
    vec2 palm=bay<1.5?vec2(-9.,14.):vec2(12.,12.);
    float wipe=length((pane-palm)*vec2(.85,1.))+.36*fleck;
    float width=(bay<1.5?4.3:3.2)+1.16*fleck;
    float clear=smoothstep(width,width+1.,abs(wipe-16.));
    float marks=.15*bell(4.*sin(wipe*1.68))*(1.-clear);
    float fog=bay<.5?.15:.45*clear+.04+marks;
    fog*=.8+.38*salt;
    vec3 base=paint(q);
    float notice=1.-smoothstep(-.02,.028,base.r-base.g);
    // Condensate beads coalesce, slipping down through their own tracks.
    float col=floor((pane.x+9.)/4.6);
    float seed=hash(col+bay*7.);
    float phaseDrop=fract(t*(.089+.073*seed)+seed*5.);
    float tip=mix(-11.9,12.8,phaseDrop*phaseDrop);
    float path=pane.x+8.4-4.6*col-2.9*seed-.12*sin(q.y*1.6+seed*18.);
    float run=bell(path*3.1)*smoothstep(0.,.55,tip-pane.y)*bell((tip-pane.y)/8.);
    run*=1.-smoothstep(9.,12.8,tip);
    vec2 drop=vec2(path,(pane.y-tip)*.64);
    float bead=bell(2.22*length(drop));
    float pin=bell(3.95*length(drop+vec2(.12,.23)));
    float glint=smoothstep(.73,.97,salt);
    float light=clamp(.86+.71*param,.58,1.);
    float rim=length(max(abs(pane)-vec2(6.4,9.6),vec2(0.)));
    rgb=(vec3(.71,.93,.91)+.22*glint-.52*bead+.82*pin)*light;
    a=notice*(1.-smoothstep(.78,1.6,rim))*(fog*(1.-.83*run)+light*(.61*bead+.39*pin));
  `,
  basinLeak: `
    // A 56-unit square around the leak. The low point of the trap
    // is param units above the impact. Phase zero is the sound cue.
    vec2 d=p*56.-vec2(28.,40.);
    float elapsed=fract(t)/speed;
    float untilHit=1./speed-elapsed;
    float fall=clamp(1.-untilHit/.42,0.,1.);
    float gather=1.-smoothstep(.45,1.36,untilHit);
    float glint=0.,shadow=0.;
    vec2 bend=vec2(0.);
    if(gather>0.){
      float size=.36+.45*gather;
      float sag=.95*gather;
      float h=(param-sag)*(1.-fall*fall);
      vec2 bead=(d+vec2(0.,h))/vec2(size,size*(1.2+1.85*fall));
      float skin=bell(length(bead)*.87);
      float core=bell(length(bead-vec2(.18,.36))*1.4);
      float pin=bell(length(bead+vec2(.22,.4))*1.6);
      float neck=bell(2.36*d.x)*bell((d.y+param+.12-1.4*fall)*.68);
      glint+=gather*(.44*skin+1.71*pin+.62*neck*(1.-smoothstep(.15,.36,fall)));
      shadow+=gather*.89*core;
      // The inverted streak runs up to meet the drop as it lands.
      vec2 mirror=vec2(d.x-.45*sin(2.*q.y),d.y-h);
      glint+=.56*bell(.85*mirror.x)*bell(.32*mirror.y)*smoothstep(.67,1.,fall);
    }
    if(elapsed<1.58){
      vec2 water=d/vec2(1.,.425);
      float r=length(water);
      vec2 dir=water/max(r,.001);
      float age=elapsed/1.58;
      float arc=.17*sin(5.*dir.x+7.*dir.y+speed*19.)+.16*sin(q.y*2.1-.48*q.x);
      float wave=r+arc-23.*(1.-pow(1.-age,1.85));
      float wake=wave+3.35+.41*sin(5.*dir.x);
      float crest=bell(1.32*wave)+.65*bell(1.7*wake)+.3*bell(1.8*(wake+2.65));
      float trough=bell(1.15*(wave-1.02))+.5*bell(1.26*(wake-1.02));
      float shine=abs(dot(dir,vec2(.47,-.88)));
      float facets=.72+.28*sin(q.x*1.23+q.y*1.73);
      float energy=pow(1.-age,1.32);
      glint+=energy*crest*(.23+1.54*shine*shine)*facets;
      shadow+=.71*energy*trough;
      bend=energy*(crest-trough)*dir*vec2(2.1,1.1);
      if(elapsed<.38){
        // The central rebound overtakes a handful of low, splayed beads.
        float u=elapsed/.38;
        float lift=4.*u*(1.-u);
        float jet=bell(d.x*1.73)*bell((d.y+4.45*lift)*.99);
        glint+=(1.-u*u)*(1.45*jet+.63*bell(1.11*d.x)*bell((d.y+2.3*lift)*.48));
        for(int i=0;i<6;i++){
          float j=float(i);
          float theta=j*2.4+speed*8.;
          vec2 spray=vec2(cos(theta),.425*sin(theta))*(1.+u*(5.+mod(j,3.)*2.));
          spray.y-=(2.2+2.*hash(j+speed))*lift;
          glint+=1.42*bell(length((d-spray)*vec2(2.58,2.17)))*(1.-u*u);
        }
      }
    }
    vec3 wet=paint(q+bend)*(1.-.68*shadow);
    rgb=expose(wet,tint,glint,.38);
    a=fade*min(1.,glint*1.55+shadow*1.52);
  `,
  drip: `
    float seconds=fract(t)/speed;
    float fall=clamp(1.+(seconds-1./speed)/.43,0.,1.);
    vec2 drop=vec2(c.x,(p.y-.10-.60*fall*fall)*2.*param)*31.;
    drop.y/=(1.4+2.1*fall);
    float bead=bell(length(drop))*smoothstep(.01,.24,fall);
    // Evaluate the splash in ground coordinates, independently of the fall.
    vec2 impact=vec2(c.x,(p.y-.70)*2.*param/.425);
    float age=clamp(seconds/1.21,0.,1.);
    float wave=length(impact)-.93*sqrt(age)+.012*sin(q.x*.87);
    float splash=bell(22.*impact.x)*bell(15.*(impact.y+4.*age*(1.-age*5.)))*step(age,.2);
    float crest=bell(32.*wave)+.56*bell(42.*(wave+.18));
    float trough=bell(31.*(wave-.062))+.44*bell(33.*(wave+.125));
    vec3 base=paint(q);
    vec3 refracted=paint(q+vec2(1.,.52)*impact*(crest-trough)*1.26);
    float shine=.38+.58*abs(impact.x-.34*impact.y);
    rgb=expose(refracted*(1.-.37*trough),tint,shine*crest+.95*bead+1.41*splash,.33);
    a=fade*min(1.,bead+splash+(crest+trough)*pow(1.-age,1.22));
  `,
  // Fine reflected caustics slip across the wall above the pool.
  caustics: `
    vec2 z=q*vec2(.065,.087);
    float f=cloud(z*.47-vec2(.16,.14)*t);
    float g=cloud(z*.61+vec2(.16,-.24)*t+f);
    float h=sin(z.x+5.*f+.52*t)+cos(z.y+4.*g-.46*t)+.23*sin(z.y*2.+t);
    float ray=bell(h*6.)+.44*bell((h-.21)*11.);
    vec3 base=paint(q);
    rgb=expose(base,tint,1.6,.17);
    a=radial(c)*ray*(.33+g);
  `,
  parasol: `
    // Shape the hem round the foreshortened rim in the original print.
    ${parasolEdge}
    vec2 v=q-vec2(400.06,463.86);
    float w=clamp(.74*fwidth(q.x),.105,.43);
    float edge=470.46+9.41*sqrt(max(0.,1.-pow(abs(dx)*.05145,2.)));
    float wind=.16*sin(.58*dx-.87*time)+.11*cos(.73*dx+1.67*time);
    float hem=edge-q.y+wind;
    float rim=hem-.26*cos(dx*1.55);
    float visible=smoothstep(-w,w,min(dry*-1.,rim));
    vec3 b=paint(q);

    // Pinch the canvas at the hub and pick out the six raised ribs.
    float seam=20., seamEdge=20.;
    const vec2 tips[6]=vec2[6](vec2(-18.,9.3),vec2(-8.35,13.55),vec2(2.7,15.22),vec2(13.56,12.65),vec2(19.,5.53),vec2(12.3,-1.23));
    for(int i=0;i<6;i++){
      vec2 axis=tips[i];
      float along=clamp(dot(v,axis)/dot(axis,axis),0.,1.);
      vec2 offset=v-axis*along;
      offset.y-=1.11*along*(1.-along);
      seam=min(seam,length(offset));
      seamEdge=min(seamEdge,length(offset-vec2(-.31,-.14)));
    }
    float shade=bell(seam/(.21+w));
    float stitch=bell(seamEdge/(.106+w));
    float gauze=softNoise(q*vec2(3.,5.));
    vec3 canvas=b*vec3(1.09,1.08,1.03)+vec3(.08,.041,.011)*(.37+.63*gauze);
    canvas*=1.-.56*shade;
    canvas+=vec3(.58,.39,.15)*stitch*(.55+.45*gauze);
    float drop=.48+.89*smoothstep(-14.,-3.,dx);
    float band=1.-smoothstep(.52-w,.66+w,abs(hem-1.87*drop));
    vec3 dye=mix(vec3(.34,.065,.037),vec3(.92,.26,.063),smoothstep(.12,.64,lum(b)));
    canvas=mix(canvas,dye*(.74+.32*gauze),.87*band);
    float piping=bell((rim-.19)/(.13+w))+.72*bell((hem-2.86*drop)/(.11+w));
    canvas+=vec3(.54,.39,.14)*piping*(.62+.38*gauze);
    // Brass button and the dark underside of its turned foot.
    vec2 hub=q-vec2(400.18,462.93);
    float stud=length(hub*vec2(1.,.82));
    float foot=length((hub-vec2(.0,.91))*vec2(.69,1.61));
    canvas*=1.-.63*bell(length((hub-vec2(.85,1.84))*vec2(.89,.65)));
    canvas=mix(canvas,vec3(.43,.20,.046),1.-smoothstep(.93-w,1.13+w,foot));
    vec3 brass=mix(vec3(.24,.089,.027),vec3(.99,.69,.23),smoothstep(-.43,.9,-hub.x-hub.y));
    brass+=.68*bell(2.69*length(hub+vec2(.31,.57)));
    rgb=mix(canvas,brass,1.-smoothstep(1.-w,1.+w,stud));
    a=visible;
  `,
  shoreFloat: `
    // Keep the little red float rigid while waves refract its reflection.
    // Its centre of buoyancy follows the swell just beyond the breaking edge.
    float swell=sin(1.12*time-.84)+.4*sin(2.23*time+.48);
    vec2 d=q-vec2(339.4,442.7);
    d.y+=.69*swell;
    d.x-=.38*cos(1.12*time);
    float roll=.092*sin(1.12*time+.8)+.023*sin(time*2.4);
    vec2 local=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*d;
    vec2 box=abs(local+vec2(.0,3.32))-vec2(4.3,4.23);
    float hull=length(max(box,0.))+min(max(box.x,box.y),0.);
    float surface=softNoise(q*vec2(.77,1.71)+vec2(.2,-.61)*time);
    float waterline=local.y-.71+.39*(surface-.5);
    float body=(1.-smoothstep(.34,1.11,hull))*(1.-smoothstep(.12,.61,waterline));
    vec3 color=paint(local+vec2(339.4,442.7));
    color*=1.+.09*swell;
    float edge=length(d*vec2(1.,2.49))-5.16+.68*(surface-.5);
    float pocket=bell(max(0.,edge)*.38);
    float wake=bell(1.9*(edge-.31))+.32*bell(1.32*(edge-2.16+.5*swell));
    float milk=clamp(wake*smoothstep(.09,.9,surface)*.81,0.,1.);
    float floorShadow=.55*bell(length((d-vec2(-1.4,2.1))*vec2(.19,.52)));
    vec2 under=vec2(local.x+1.68*(surface-.54),-local.y*(.97+surface));
    vec3 broken=paint(under+vec2(339.4,443.4))*vec3(.82,.86,.69);
    vec3 bounce=mix(vec3(.13,.25,.21),broken,.69);
    vec3 water=mix(bounce,vec3(.99,.95,.72),milk);
    float opacity=clamp(.75*pocket+floorShadow+milk,0.,1.);
    // Cover the baked high-water position with adjacent sky reflection
    // wherever the moving silhouette exposes it.
    vec2 high=abs(q-vec2(339.4,438.6))-vec2(4.85,4.46);
    float exposed=(1.-smoothstep(.14,1.43,max(high.x,high.y)))*(1.-smoothstep(439.,443.,q.y));
    vec3 sky=paint(q+vec2(11.9+.3*surface,-3.24+.5*swell));
    float total=mix(opacity,1.,exposed);
    water=mix(water*opacity,sky,exposed)/max(.0001,total);
    opacity=total;
    a=fade*mix(opacity,1.,body);
    rgb=mix(water*opacity,color,body)/max(.0001,mix(opacity,1.,body));
  `,
  // Follow the same curved strand and swell as the light on the players.
  wash: `
    float x=q.x-405.;
    ${waterline}
    // Outside the highest crest, wet band and cast shadow, the plate
    // is untouched. Skip both layers of moving surface detail.
    float height=ballOverSand.z;
    vec2 offset=q-ballOverSand.xy-vec2(${sunX},${sunZ * sin})*height;
    float blur=height*.16;
    bool overBall=abs(offset.x)<4.2+blur && abs(offset.y)<.425*(4.2+blur);
    if (q.y<shore-21. || (q.y>shore+11. && !overBall)) {
      gl_FragColor=vec4(0.);
      return;
    }
    float rough=cloud(vec2(.16*x,.046*(q.y-shore))+vec2(.1*t,-.23*t));
    ${swell}
    float crest=shore+5.4*swell+1.23*sin(x*.15+t)+5.2*(rough-.5);
    // Split the leading edge round the toes. Leave a narrow scallop
    // of bubbles on the seaward side as the water recedes.
    float eddy=0., apron=0.;
    for(int i=0;i<4;i++){
      vec2 delta=(q-soles[i].xy)*vec2(1.,1./.425);
      if (abs(delta.x)>12. || abs(delta.y)>12.) continue;
      vec2 shoe=mat2(soles[i].w,soles[i].z,-soles[i].z,soles[i].w)*delta;
      float r=length(shoe*vec2(.48,.235));
      float depth=smoothstep(-4.,2.,crest-soles[i].y);
      float arc=1.-smoothstep(-2.,5.,delta.y);
      apron=max(apron,depth*arc*(1.-smoothstep(.4,2.3,r)));
      eddy=max(eddy,depth*arc*bell((r-1.34+.32*(rough-.5))*3.5));
    }
    crest-=1.48*apron;
    float d=q.y-crest;
    // As the swell turns, a second lace of bubbles drains more slowly
    // than the crest, exposing a glistening strip of sand between them.
    float ebb=smoothstep(-.42,.77,-cos(t+.012*x)-.46*cos(t*2.-.05*x));
    float sand=q.y-shore;
    float lace=softNoise(vec2(.34*x-.38*t,.71*d+.17*t));
    vec2 flow=vec2(q.x*.68,d*1.03)+vec2(.27*t,.44*t);
    float froth=.66*softNoise(flow)+.34*softNoise(1.93*flow+vec2(4.9,2.6));
    float lip=d+.49+.58*(lace-.5);
    float rim=bell((1.94+lace)*lip)*(.24+.89*smoothstep(.21,.68,froth));
    float fringe=bell(2.91*(lip-.68-.78*(froth-.5)))*smoothstep(.33,.77,lace);
    float back=bell(.31*(d+2.94));
    float net=bell(9.*(froth+.17*lace-.59));
    float foam=.86*rim+.66*fringe+back*(.66*net+.83*smoothstep(.49,.76,froth))+1.23*eddy;
    float high=sand-4.53+1.29*ebb-3.46*(rough-.5)-.81*sin(.26*x);
    float beads=softNoise(vec2(x*.92,sand*1.81));
    float pools=ebb*smoothstep(.1,2.,d)*bell(high*.47);
    foam+=pools*(.63*bell(2.4*high)+.86*smoothstep(.56,.9,beads));
    float wet=smoothstep(-5.,.1,sand)*(1.-smoothstep(3.,10.,sand));
    vec3 base=paint(q);
    vec3 sea=paint(q+vec2(rough-.54,froth-.41)*2.7);
    vec3 sheen=base*vec3(.46,.59,.61)+vec3(.16,.22,.19)*beads*ebb;
    vec3 shallow=sea*vec3(.54,.76,.75)+vec3(.02,.13,.14);
    rgb=mix(sheen,shallow,1.-smoothstep(-2.,1.,d));
    rgb*=1.-.38*bell((lip-.69)*1.68)-.24*back;
    rgb=mix(rgb,tint,min(.98,foam));
    float coverage=min(1.,.93*foam+(.48+.15*ebb)*wet+.89*back+.52*bell(1.26*lip));
    // The ball casts a soft ellipse on the shore. Its umbra shrinks on
    // the ascent and breaks up over the foam, then sharpens at the catch.
    offset.y+=.74*(rough-.5)*(1.-smoothstep(0.,4.,d));
    if (overBall) {
      float distanceToBall=length(offset*vec2(1.,1./.425));
      float shade=(1.-smoothstep(max(0.,4.2-blur),4.2+blur,distanceToBall))*
                  (1.-.009*height)*(.68-.27*min(foam,1.));
      float total=coverage+(1.-coverage)*shade;
      vec3 shadowTint=mix(vec3(.095,.176,.159),vec3(.25,.142,.091),smoothstep(-2.,3.,d));
      rgb=mix(rgb*coverage,shadowTint,shade)/max(.0001,total);
      coverage=total;
    }
    ${parasolEdge}
    // The wash is interrupted by the near umbrella, even as the
    // tide crests over the sand behind it.
    float shadeEdge=mix(1.,smoothstep(-.18,.34,dry),step(458.,q.y));
    a=fade*coverage*mix(shadeEdge,1.,smoothstep(478.,481.,q.y));
  `,
  footprint: `
    vec2 uv=mat2(cos(param),sin(param),-sin(param),cos(param))*c;
    float sand=noiseAt(q*2.);
    float toe=length((uv-vec2(0.,.21))*vec2(3.58,2.09));
    float heel=length((uv+vec2(0.,.49))*vec2(4.24,4.56));
    float d=min(heel,toe)+.17*(sand-.5);
    float rim=bell((d-1.)*5.);
    float tread=.5+.5*cos(41.*(uv.y+.39*abs(uv.x)));
    vec3 base=paint(q);
    rgb=base*(.51+.14*sand+.19*tread)+tint*.47*rim*smoothstep(-.34,.42,c.y-.49*c.x);
    a=.9*(1.-smoothstep(.83,1.23,d));
  `,
}
