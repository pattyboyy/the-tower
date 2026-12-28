import { bayProjection, bayCarpet, mothSilk } from './suite-light.js'
import { hireDesk } from './hire-counter.js'
import { gardenFloor, gardenLight } from './glasshouse.js'
import { vaultWax } from './lantern.js'
import { evidence } from './evidence-wall.js'
import { galleryRunner, galleryDust, galleryIron, galleryShade } from './gallery-runner.js'
import { stairGlass, stairPool, stairWeather } from './stair-rain.js'
import { newsprint } from './laundry-paper.js'
import { cornerLight, cornerProjection, sconceLight } from './corner-light.js'
import { boothLight, boothCarpet } from './carrier.js'
import { alarmUniforms, alarmGlass, alarmReflection } from './storage-alarm.js'
import { westGlass, westLift, westLight, westMarble, shadowProjection, marbleProjection } from './sunset.js'
import { loftUniforms, loftGlass, loftPipes, loftBoards } from './organ-light.js'
import { bookSpines, libraryDesk } from './stack-light.js'
import { penthouseFragments } from './penthouse.js'
import { eastSill, eastGlass, eastCycle, eastPaper, paperSun } from './east-hall.js'
import { pipeFall, pipeSplash, sillLight, pipeMeter, steamJets, steamBank } from './conduit.js'
import { cafeProjection, cafeGlass, cafeTiles, cafeUrns, cafeDoors } from './glissade.js'
import { platformRain, platformSky } from './squall.js'
import { palmTiles, palmLight } from './promenade.js'
import { poolPrint, printUniforms, poolCandle, poolReturn, poolLoungers, poolGlass, poolReading, poolWaves } from './pool-light.js'
import { pearWindow, pearSun, pearGlass, liftBell } from './espalier.js'
import { wickGlass } from './bedside.js'
import { reflectedPicture } from './firsttape.js'
import { napkin } from './paperkey.js'
import { condensation } from './clef.js'
import { washFragments } from './lather.js'
import { mothFan, mothSill, dressCover, coatCheck, checkTools, laceLight, lacePattern } from './cloakroom.js'
import { wellProjection } from './pendulum.js'
import { hiveWindow, orchardMask, orchardFragments } from './pear-gallery.js'
import { ciderFragments } from './cider-press.js'
import { tankFragments, tankReflection } from './tank-light.js'
import { scenicFragments, galleryProjection } from './scenic-loft.js'
import { dawnFragments } from './dawn-works.js'
import { transmissionFragments } from './transmission.js'
import { scenery } from './scenery-shaders.js'
import { night, guardProjection } from './night-shaders.js'
import { crosswind, roofLights, streetTraffic } from './crosswind-shaders.js'
import { filmOptics, reflectedFilm } from './cinema.js'
import { lancetPattern, votiveFragments } from './votive.js'
import { deckUniforms, deckFragments } from './pinsetter.js'
import { marqueeFragments, marqueeUniforms } from './marquee.js'

// These fragments run only over the illustrated surface they belong to.
// The renderer composites into the sRGB canvas, including transparent layers.
export const vertexShader = `
  varying vec2 p, q;
  void main() {
    p = uv;
    // Pooled wakes and footprints move by translation. Sample at impact.
    vec3 pos=(modelMatrix*vec4(position,1.)).xyz;
    q=vec2(pos.x+512.,pos.z*.425+700.-.905*pos.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`
// Both kitchen materials project the same folds from the hem displacement.
export const breakfastProjection = `
uniform float ginghamEdge;
vec3 breakfastSun(vec2 pt){
  // The long edge of each pane follows the edge of the tiles.
  vec2 d=pt-vec2(417.,362.);
  float u=.54*d.x+.83*d.y;
  float v=.46*d.x-.83*d.y;
  float beam=(1.-smoothstep(49.,73.,abs(u)))*(1.-smoothstep(20.,35.,abs(v)));
  float bar=1.-smoothstep(0.,5.8,abs(u+4.6));
  float edge=35.+1.04*ginghamEdge+.46*v+2.6*sin(.39*v+.18*ginghamEdge);
  float shadow=smoothstep(edge-6.,edge+6.,u);
  return vec3(beam,bar,shadow);
}
`

// The floor and the clothes passing through a pool of light must see
// the same pattern, down to the mullions and individual panes of glass.
export const lightPatterns = `
  uniform sampler2D grain;
  float noiseAt(vec2 a) { return texture2D(grain,(a+.5)/128.).r; }
  float softNoise(vec2 z) {
    vec2 f=fract(z);
    return noiseAt(floor(z)+f*f*(3.-2.*f));
  }
  float cloud(vec2 z){
    mat2 m=mat2(1.62,1.27,-1.27,1.62);
    float n=.54*softNoise(z);
    z=m*z+11.73;
    n+=.276*softNoise(z);
    z=m*z+43.38;
    return n+.136*softNoise(z)+.048*softNoise(m*z+2.87);
  }
  float radial(vec2 v){return 1.-smoothstep(.08,1.,dot(v,v));}
  float bell(float d) { return exp(-d*d); }
  ${lancetPattern}

  #ifdef UTILITY_LIGHTS
  // Along the tiles from the Laundromat sill, across the gap between
  // door and jamb, and the light through the turning drum.
  vec3 washBeam(vec2 xy,float clock){
    vec2 offset=xy-vec2(575.,191.);
    float reach=offset.y+.455*offset.x;
    float across=offset.x+.16*reach;
    float penumbra=1.1+.087*max(0.,reach);
    float slot=1.-smoothstep(12.8-penumbra,13.6+penumbra,abs(across));
    float roll=.5+.5*cos(3.5*clock+.32*across+.037*reach);
    float light=slot*(.71+.29*roll)*(1.-smoothstep(42.,105.,reach));
    return vec3(reach,across,light);
  }
  #endif

  #ifdef NURSERY_LIGHTS
  // Oblique axes of the play mat and the long frame across the nap area.
  // Each window has a different spacing and a crosspiece at sash height.
  vec4 playroomSun(vec2 site,float t){
    float span=site.y+.223*site.x;
    float depth=site.y-.47*site.x;
    bool nearBed=span>644.;
    vec2 d=vec2(span,depth)-(nearBed?vec2(697.,305.):vec2(579.,320.));
    vec2 edge=abs(d)-(nearBed?vec2(22.,53.):vec2(29.,61.));
    float pool=1.-smoothstep(-4.,7.,max(edge.x,edge.y));
    vec2 bar=abs(d-vec2(nearBed?3.:-4.,-15.));
    float light=smoothstep(.7,5.7,bar.x)*smoothstep(.6,6.,bar.y);
    // Tissue shapes on the windows filter the sunlight. The coloured spots
    // stay pinned to the pane while shadows pass across it from outside.
    vec2 paper=d-vec2(13.,9.);
    vec2 wings=vec2(abs(paper.x)-4.,paper.y+abs(paper.x)*.7);
    float blue=1.-smoothstep(.38,1.39,length(wings*vec2(.23,.12)));
    float red=1.-smoothstep(.4,1.2,length((d+vec2(15.,31.))*vec2(.17,.13)));
    vec3 hue=mix(vec3(1.,.85,.58),vec3(.27,.65,.97),blue);
    hue=mix(hue,vec3(1.,.26,.13),red);
    float breeze=softNoise(.053*site+vec2(.37*t,.34*sin(.72*t)));
    return vec4(hue,pool*(.11+.89*light)*(.49+.51*smoothstep(.17,.74,breeze)));
  }
  #endif
  float iceBeam(float r){
    return (1.-smoothstep(.49,1.13,r))+.58*bell(.67*r);
  }
  float headlightBeam(vec2 c,float seconds){
    float pass=mod(seconds,13.);
    float d=c.x+c.y*.36+pass*.73-1.98;
    float glass=.66+.34*smoothstep(.02,.12,abs(fract((c.x+.21*c.y)*2.9)-.5));
    float streak=bell(d*3.6)+.47*bell((d+.44)*5.);
    return radial(c)*glass*streak;
  }
  float windowBeam(vec2 c,float t,float phase){
    float u=c.x+.24*c.y;
    float beam=bell((u-.78*sin(t))*2.38);
    float frame=.45+.55*smoothstep(.09,.32,abs(sin(6.4*u+phase)));
    return radial(c)*beam*frame;
  }
  vec4 glassBeam(vec2 c,float t){
    float dusk=cloud(c*3.1+vec2(.32*t,.06*t));
    vec3 pigment=.56+.44*cos(vec3(1.,3.8,5.9)+dusk*16.+c.x*5.);
    float panes=smoothstep(.03,.34,abs(sin(c.x*11.+c.y*2.)));
    float dappling=.27+.73*cloud(vec2(c.x*9.,c.y*4.)-vec2(t*.19,0.));
    return vec4(pigment,radial(c)*(.43+.57*panes)*dappling);
  }
`
const common = `
  uniform sampler2D plate;
  uniform vec2 dimensions;
  uniform vec3 tint;
  uniform float time, speed, phase, amount, param;
  varying vec2 p, q;
  ${lightPatterns}
  float passingFeet(float u,float t){
    float s=mod(t+.6,27.)-.6;
    float walk=.12+s*.54;
    float l=walk-.115*sin(s*6.04);
    float r=walk+.115*sin(s*6.04)-.28;
    return clamp(bell((u-l)*8.)+bell((u-r)*7.),0.,1.);
  }
  float lum(vec3 col){return dot(col,vec3(.24,.66,.1));}
  // Texture mip levels are linear-light neighbourhood averages. Suppress
  // aliasing at overview scale and keep the original contrast of the print.
  vec3 blurPaint(vec2 a,float lod){
    return sRGBTransferOETF(textureLod(plate,vec2(a.x,dimensions.y-a.y)/dimensions,lod)).rgb;
  }
  vec3 expose(vec3 b,vec3 light,float energy,float veil){
    vec3 diffuse=(1.-b)*(1.-exp(-energy*(b+veil)*light));
    return b+diffuse;
  }
  float hash(float x) { return fract(sin(mod(x,300.) * 17.541) * 823.73); }
  float edge(float u) { return 1.-abs(u*2.-1.); }
  vec3 paint(vec2 a) {
    return sRGBTransferOETF(texture2D(plate,vec2(a.x,dimensions.y-a.y)/dimensions)).rgb;
  }
  #ifdef GATE_LIGHT
  // The grille recedes to the right. Use the cool gaps in the original
  // painting as a mask to keep the iron stiles and diagonal braces dark.
  float gateSill(float x){return 298.6-.57*(x-306.);}
  float gateBeam(vec2 pt,vec3 col){
    float height=gateSill(pt.x)-pt.y;
    float centre=336.-.23*height;
    float beam=bell((pt.x-centre)*.064)+.47*bell((pt.x-centre+11.)*.18);
    float sky=smoothstep(.017,.092,col.b-col.r)*smoothstep(.09,.24,lum(col));
    return beam*sky*smoothstep(0.,5.,height)*(1.-smoothstep(46.,68.,height));
  }
  #endif
  void main() {
    float t = time * speed + phase;
    vec2 c = 2.*p-1.;
    float fade = smoothstep(0.,.12,min(edge(p.x),edge(p.y)));
    vec3 rgb = tint;
    float a = 1.;
`
const paperCranes = `
#define NURSERY_LIGHTS
uniform vec2 crane[18];
float penumbra(vec2 q,vec2 root,vec2 tip,float width){
  vec2 span=tip-root;
  float u=clamp(dot(q-root,span)/max(.001,dot(span,span)),0.,1.);
  vec2 d=q-root-u*span;
  float w=width*(1.-.85*u);
  return (1.-smoothstep(.41*w,w+1.35,length(d)))*(1.-.21*u);
}
float paperShade(vec2 q){
  float cover=0.;
  for(int j=0;j<18;j+=6){
    vec2 centre=crane[j];
    if(any(greaterThan(abs(q-centre),vec2(32.,21.)))) continue;
    vec2 shoulder=crane[j+1];
    float bird=penumbra(q,centre,crane[j+2],4.2);
    bird=max(bird,penumbra(q,centre,shoulder,4.8));
    bird=max(bird,penumbra(q,shoulder,crane[j+3],2.8));
    bird=max(bird,penumbra(q,centre,crane[j+4],3.9));
    bird=max(bird,penumbra(q,centre,crane[j+5],3.9));
    cover=max(cover,bird);
  }
  return cover;
}
`

const drivenRain = `
    vec3 base=paint(q);
    float rain=0.;
    for(int i=0;i<3;i++){
      float k=float(i);
      vec2 st=vec2(q.x+(.126+.028*k)*q.y,q.y);
      st.x+=1.2*sin(t*1.18+k);
      st/=vec2(5.8+k*2.4,67.+28.*k);
      float col=hash(floor(st.x)+54.*k);
      st.y-=t*(2.35+.86*col-.32*k)+23.*col;
      float id=noiseAt(floor(st));
      vec2 z=fract(st)-vec2(.14+id*.72,.5);
      z.x+=.047*z.y;
      rain+=bell(z.x*15.)*bell(z.y*(5.+k))*smoothstep(.37,.97,id)*(.25+.16*k);
    }
`

const fragments = {
  archiveTwine: `
    // A narrow return from the open concourse door catches the packets
    // and their red ties. The jamb leaves a sliver of shade on the stack.
    vec3 b=paint(q);
    vec2 d=q-vec2(677.,392.);
    float swing=sin(t*1.24)+.33*sin(t*2.91);
    float shadow=1.-smoothstep(22.,32.,abs(d.x-2.*swing+.27*d.y));
    float spill=bell((d.y-.51*d.x+4.*swing)/33.);
    float gap=1.-smoothstep(1.8,4.8,abs(d.y-12.-.41*d.x+4.*swing));
    float paper=smoothstep(.049,.23,lum(b));
    float twine=smoothstep(.008,.071,b.r-b.g);
    float light=shadow*spill*(1.-.78*gap);
    rgb=expose(b,vec3(1.,.61,.26),1.74*light,.072);
    rgb+=vec3(.31,.038,.009)*twine*light;
    a=fade*max(twine,paper);
  `,
  filmLint: `
    // Two air currents carry little threads through the cone of light.
    vec2 d=q-vec2(185.,304.);
    float reach=max(1.,5.+.174*d.x);
    float cone=1.-smoothstep(.27,1.,abs(d.y-.053*d.x)/reach);
    if(cone<=0.) discard;
    float flecks=0.;
    for(int i=0;i<2;i++){
      float k=float(i);
      float spacing=22.+11.*k;
      vec2 f=(d+vec2(-5.+8.*k,2.5-6.*k)*t)/spacing;
      vec2 cell=floor(f);
      float seed=hash(cell.x+31.*cell.y+92.*k);
      float spin=t*(.38+.67*seed)+seed*31.;
      vec2 delta=(fract(f)-.5-vec2(.16*sin(spin),.17*cos(spin*1.1)))*spacing;
      vec2 axis=vec2(cos(spin),sin(spin));
      float dotX=dot(axis,delta),dotY=dot(vec2(-axis.y,axis.x),delta);
      float speck=bell(dotX/(.71+seed*seed*.89))*bell(dotY/.60);
      float bloom=exp(-.11*dot(delta,delta));
      flecks+=smoothstep(.17,.8,seed)*(.73+.27*cos(spin*2.))*(speck+.122*bloom);
    }
    a=fade*cone*flecks;
  `,
  cabinetGlass: `
    bool bedside=q.x>500.;
    bool shelf=q.x<288.&&q.y+.51*(q.x-265.)<276.;
    bool wired=!shelf&&q.x<300.;
    float offset=bedside?-.54:shelf?.46:wired?.04:.86;
    vec2 lens=c*(1.+.22*dot(c,c));
    vec3 b=paint(q);
    float corner=length(max(abs(c)-vec2(.62,.55),0.));
    float glass=fade*(1.-smoothstep(.33,.47,corner));
    // A bowed image of the window, the curtain and the lines of print.
    float age=mod(t,13.);
    float gust=pow(abs(sin(3.28*age)),2.)*exp(-1.12*age)*(1.-smoothstep(2.7,3.4,age));
    vec2 w=lens-vec2(offset+.13*lens.y,shelf?-.62:wired?-.36:-.47);
    float pane=(1.-smoothstep(.43,.53,abs(w.x)))*(1.-smoothstep(.56,.69,abs(w.y)));
    float frame=max(bell(w.x*17.),bell((w.y+.09)*24.));
    float drape=smoothstep(-.51,-.23,w.x+.18*gust+.03*sin(1.27*t));
    float rain=softNoise(vec2(w.x*20.,w.y*3.-2.1*t));
    float light=pane*(1.-.88*frame)*drape*(.48+.57*rain);
    vec2 stack=bedside?vec2(521.,476.):vec2(281.+offset*43.,shelf?328.:359.);
    vec3 paper=blurPaint(stack+vec2(-lens.x*31.,lens.y*27.),2.56);
    vec3 reflection=paper*smoothstep(-.13,.56,lens.y)*.45+tint*light*.35;
    float bulb=length((lens-vec2(-.62+offset*.51,shelf?.63:wired?.49:.24))*vec2(.85,1.26));
    reflection+=vec3(.95,.54,.18)*(.43*bell(bulb*3.9)+.68*bell(bulb*12.));
    // Break the light when the porter comes between the sets and the lamp.
    vec2 delta=contactPoint-vec2(281.,396.);
    float nearDesk=1.-smoothstep(55.,110.,length(delta));
    vec2 f=lens-vec2(.024*delta.x-.013*delta.y+offset-.15,.03+delta.y*.004);
    float head=1.-smoothstep(.2,.36,length(f*vec2(1.08,.88)));
    float coat=smoothstep(.14,.42,f.y-.72*abs(f.x))*(1.-smoothstep(.42,.68,abs(f.x)));
    float block=bedside?0.:nearDesk*max(head,coat);
    reflection=mix(reflection,vec3(.28,.14,.055)*coat,block);
    float rim=bell((lens.x+.88+.11*lens.y)*19.);
    rgb=b*.88+reflection+tint*rim*.15;
    // Keep the painted lead draped over the lower left tube.
    if(wired){
      float y=q.y-267.;
      float bend=max(0.,y-15.);
      float cord=288.1+.045*y-.073*bend*bend;
      glass*=smoothstep(.44,1.07,abs(q.x-cord));
    }
    a=glass*.85;
  `,
  readingShade: `
    // The amber dome borrows a glint from the passing window light.
    // Lay the solder over the painted glass, following its oval lip.
    vec2 d=q-vec2(527.,498.6);
    float aa=clamp(fwidth(q.x)*.57,.1,.83);
    float dome=length(vec2(d.x,(d.y-7.)*1.32));
    float cap=length(vec2(d.x-.32,d.y*1.7));
    float hem=length(vec2(d.x,(d.y-9.)*1.84));
    float mask=1.-smoothstep(11.68-aa,11.68+aa,max(dome,hem*step(9.,d.y)));
    vec3 glass=paint(q);
    float theta=atan(d.x,max(.05,d.y+1.3));
    float petal=cos(14.*theta);
    float line=1.-smoothstep(.13,.13+aa,abs(sin(7.*theta))*length(d)*.15);
    float arc=d.y+.034*d.x*d.x-.58*petal;
    float border=1.-smoothstep(.1,.27+aa,abs(arc-12.3));
    float car=clamp(param/.288,0.,1.);
    float shine=bell((d.x+4.2)*.42)*bell((d.y-6.)*.35);
    float pool=bell((d.x+6.4)*.52)*bell((d.y-5.)*.7)*car;
    glass=expose(glass,tint,.12+.19*(1.-petal)+shine*.69,.09);
    float foot=smoothstep(12.25-aa,12.25+aa,arc);
    glass=mix(glass,glass*vec3(.73,.51,.57),foot);
    glass=mix(glass,vec3(1.,.95,.72),.76*bell((arc-12.95)*2.)*smoothstep(.03,.81,petal));
    vec3 metal=vec3(.28,.125,.056)+vec3(.46,.28,.07)*shine;
    rgb=mix(glass,metal,max(line*.58,border*.93));
    rgb=mix(rgb,vec3(.92,.99,1.),.66*pool);
    float top=1.-smoothstep(4.67-aa,4.67+aa,cap);
    vec3 brass=mix(vec3(.23,.1,.04),vec3(.86,.51,.16),.43+.38*cos(4.77*cap)+.26*sin(d.x-.3));
    vec3 glow=mix(tint,vec3(1.,.99,.86),bell(cap*.37));
    rgb=mix(rgb,mix(brass,glow,1.-smoothstep(2.54-aa,2.54+aa,cap)),top);
    a=max(top,mask);
  `,
  windowQuilt: `
    // Light through the narrow gap in the curtain. The lower hem blows
    // inward on the same thirteen-second draught as the pasted clippings.
    vec3 b=paint(q);
    vec2 d=q-vec2(488.,433.);
    float age=mod(t,13.);
    float billow=sin(3.28*age);
    float gust=billow*billow*exp(-1.12*age)*(1.-smoothstep(2.7,3.4,age));
    float fold=2.1*sin(.19*d.x+.29*d.y)+1.4*sin(.45*d.x-.07*d.y);
    float curtain=sin(1.27*t+.018*d.x)*3.3+17.*gust;
    float v=d.y+.54*d.x+fold-curtain;
    float u=d.x-.74*d.y+fold;
    float aperture=1.-smoothstep(18.,34.,abs(v+2.));
    float bar=1.-smoothstep(1.3,6.6,abs(v+6.+.05*d.x));
    float sash=1.-smoothstep(1.9,8.7,abs(u-13.));
    float beam=aperture*(1.-.79*bar)*(1.-.96*sash);
    float paper=smoothstep(.08,.39,lum(b));
    float cover=bell((u-11.)/70.);
    float cloudLight=.74+.26*sin(.78*t+.015*d.x);
    rgb=expose(b,tint,beam*cloudLight*(1.46+.29*paper),.082);
    a=fade*cover;
  `,
  fileTags: `
    // The loose cards stir in the draught from the typewriter carriage.
    vec3 wood=paint(q);
    float aa=clamp(.55*fwidth(q.y),.11,.95);
    float second=step(284.8,q.x);
    vec2 pull=mix(vec2(274.6,285.3),vec2(294.9,277.),second);
    float beat=mod(t+9.8,14.);
    float drift=sin(2.4*t+second*2.)*.027;
    drift+=.24*sin(beat*(7.+second))*exp(-1.29*beat);
    float tilt=mix(-.12,.15,second)+drift;
    vec2 d=q-pull;
    d.x-=tilt*d.y;
    float cord=abs(abs(d.x)-.27*abs(4.8-d.y));
    float thread=(1.-smoothstep(.21-aa,.21+aa,cord))*(1.-smoothstep(2.5,3.,abs(d.y-2.4)));
    vec2 v=d-vec2(0.,9.2);
    v.y+=.39*v.x;
    float width=3.65+.31*second;
    float grain=noiseAt(q*2.2);
    float foot=6.-2.35*second+.43*(grain-.5);
    float cut=max(abs(v.x)-width,max(max(-v.y-6.,v.y-foot),abs(v.x)-v.y-width-4.2));
    cut=max(cut,v.y+.86*v.x-foot-1.91);
    float card=1.-smoothstep(-aa,aa,cut);
    vec2 shadow=v-vec2(-1.6+drift,1.56);
    float shade=1.-smoothstep(-.4,1.3,max(abs(shadow.x)-width,max(-shadow.y-6.,shadow.y-foot)));
    vec3 paper=mix(vec3(.84,.70,.47),vec3(.67,.27,.13),second);
    paper*=.69+.25*grain+.032*v.y+.14*bell((v.x+1.62)*1.19);
    paper+=vec3(.21,.145,.08)*smoothstep(-.48,0.,cut);
    float rule=1.-smoothstep(.16-aa,.16+aa,min(abs(v.y+1.2),abs(v.y-.52)));
    paper*=1.-.58*grain*rule*(1.-smoothstep(width-1.5,width-.84,abs(v.x)));
    float hole=length(d-vec2(0.,4.85));
    paper=mix(paper,vec3(.33,.13,.055),1.-smoothstep(1.09-aa,1.09+aa,hole));
    paper+=vec3(.53,.39,.21)*bell((hole-.84)*4.);
    thread*=1.-smoothstep(4.63,5.01,d.y);
    rgb=mix(wood*.44,paper,card);
    rgb=mix(rgb,vec3(.83,.61,.32),thread);
    a=fade*max(.8*shade,max(card,thread));
  `,
  stageTape: `
    vec2 at=q.x<400.?vec2(367.,349.):(q.x<460.?vec2(435.,378.):vec2(486.,399.));
    float sitter=1.-step(400.,at.x);
    vec2 p=(q-at)*vec2(1.,2.38)*(2.*sitter-1.);
    vec2 v=vec2(p.x+p.y,p.x-p.y)*.5;
    // The strips were laid by hand. Leave a lifted tab on the far mark.
    v.y+=v.x*(.09-.16*step(460.,at.x));
    float aa=clamp(.58*fwidth(v.y),.18,1.05);
    float tooth=noiseAt(q*3.7);
    float crossbar=max(abs(v.x-5.6)-1.21,abs(v.y)-10.5+tooth);
    float stem=max(abs(v.y)-1.08,abs(v.x+.84)-5.75+tooth);
    float edge=min(stem,crossbar);
    float wear=noiseAt(q*.88);
    vec3 cloth=mix(vec3(.32,.53,.49),vec3(.82,.54,.27),sitter);
    cloth*=.45+.21*tooth+.25*wear;
    rgb=cloth+vec3(.08,.06,.04)*bell((v.x-4.63)*3.)*step(crossbar,stem);
    float fold=step(460.,at.x)*smoothstep(13.-aa,13.+aa,v.x-v.y);
    rgb=mix(rgb,vec3(.71,.65,.48),fold);
    a=fade*(1.-smoothstep(-aa,aa,edge))*smoothstep(.13,.45,wear+.1*tooth);
  `,
  passageNeon: `
    vec2 p=q-vec2(658.55,265.1);
    p.y-=.345*p.x;
    float aa=clamp(.51*fwidth(p.y),.12,.85);
    vec2 box=abs(p)-vec2(9.55,6.25);
    float rim=max(max(box.x,box.y),box.x+box.y+1.);
    float line=1.-smoothstep(.2-aa,.2+aa,abs(rim+.73));
    float n=noiseAt(1.8*q);
    rgb=vec3(.095,.068,.094)*(.76+.41*n);
    rgb+=vec3(.81,.53,.22)*line*(.74+.3*n);
    // Four bent tubes, including a single continuous loop for the O.
    float j=clamp(floor(p.x/3.96)+2.,0.,3.);
    vec2 v=p-vec2((j-1.5)*3.96,-.14);
    vec2 d=abs(v)-vec2(1.21,2.55);
    float glyph;
    if(j==1.) glyph=min(max(abs(v.x+1.21),d.y),max(d.x,min(abs(d.y),abs(v.y))));
    else if(j==2.) glyph=abs(length(max(d+.93,vec2(0.)))+min(max(d.x,d.y)+.93,0.)-.93);
    else glyph=max(min(abs(d.x),abs(v.x-.475*v.y)),d.y);
    float hot=1.-smoothstep(.34-aa,.34+aa,glyph);
    float light=.93+.06*sin(t*1.84);
    rgb+=vec3(1.,.12,.18)*(.48*bell(1.19*glyph)+.11*bell(.37*p.y))*light;
    rgb+=vec3(1.,.71,.49)*hot*light;
    // A little of the tube colour leaks into the frosted glass.
    float panel=1.-smoothstep(-aa,aa,rim);
    float halo=bell(.29*length(max(box,vec2(0.))));
    vec3 wash=paint(q)+vec3(.23,.022,.034)*halo*light;
    rgb=mix(wash,rgb,panel);
    a=fade*max(panel,1.-smoothstep(3.2,6.7,rim));
  `,
  galleryHoods: `
    // Work along the top rail of each frame. The shade projects a
    // shallow fan over the varnish and leaves the bottom in shadow.
    float east=step(520.,q.x);
    vec2 d=q-mix(vec2(453.6,129.8),vec2(584.7,175.5),east);
    d.y-=.345*d.x;
    float x=abs(d.x);
    float span=10.7+2.5*east;
    float aa=clamp(.52*fwidth(d.y),.18,1.);
    float n=noiseAt(q*1.67);
    float pulse=1.+.036*sin(2.1*t+east)+.02*sin(4.7*t+east*4.);
    float border=1.-smoothstep(span+5.,span+6.4+east*2.,x);
    float pool=1.-smoothstep(span*.54,span+3.+.27*d.y,x);
    pool*=border*smoothstep(1.1,3.,d.y)*(1.-smoothstep(2.,86.,d.y));
    vec3 art=paint(q);
    vec3 lit=art+vec3(.053,.029,.007)+art*vec3(.56,.42,.19);
    rgb=mix(art,lit,pool*(.87+.25*n)*pulse);
    rgb+=vec3(.29,.15,.068)*bell((d.y-2.4)*.23)*bell(d.x/span)*pulse;
    float hood=max(x-span,abs(d.y)-1.86);
    float rim=1.-smoothstep(-aa,aa,hood);
    vec3 metal=vec3(.28,.134,.055)*(.71+.48*n);
    metal+=vec3(.45,.29,.12)*bell((d.y+.89)*1.88);
    metal+=vec3(.26,.19,.09)*bell((x-span+1.1)*2.);
    metal+=vec3(1.,.86,.49)*smoothstep(.65,1.53,d.y);
    // An oxidised collar crimps each end. Two short brackets return
    // to the wall, just above the shadow beneath the moulding.
    float crimp=abs(x-span+1.43);
    metal*=1.-.74*bell((crimp-.59)*3.);
    float stem=max(abs(x-.62*span+.28*d.y)-.45,abs(d.y+2.91)-1.91);
    float cap=length(vec2(x-.62*span-1.22,d.y+4.72))-1.05;
    vec3 mount=vec3(.28,.15,.047)+vec3(.5,.35,.14)*bell((cap+.61)*3.);
    rgb=mix(rgb,mount,1.-smoothstep(-aa,aa,min(stem,cap)));
    rgb=mix(rgb,metal,rim);
    a=fade;
  `,
  landingTube: `
    // The conduit banks above the eighth-floor exit meet in a steel
    // lintel. The hood follows the slope of the door, under the wires.
    vec2 p=q-vec2(209.,349.5);
    p.y+=.575*p.x;
    float aa=clamp(.51*fwidth(p.y),.14,.88);
    float wear=noiseAt(1.76*q);
    vec2 v=abs(p)-vec2(24.3,9.6);
    float edge=max(max(v.x,v.y),v.x+v.y+1.5);
    float lip=1.-smoothstep(-aa,aa,edge);
    float power=.93+.04*sin(t*2.8)+.018*cos(t*6.1);
    float halo=bell(length(p*vec2(.044,.049)));
    float wash=bell(length((p-vec2(0.,14.))*vec2(.041,.038)));
    vec3 base=paint(q);
    rgb=expose(base,tint,power*(1.2*halo+.88*wash),.067);
    float shade=1.-smoothstep(0.,3.4,max(abs(p.x+2.)-24.,abs(p.y+2.6)-11.));
    rgb*=1.-.54*shade;
    vec3 iron=mix(vec3(.07,.115,.14),vec3(.24,.18,.124),smoothstep(.61,.89,wear));
    iron+=vec3(.25,.29,.27)*bell(1.85*(edge+1.1))*(.79+.2*wear);
    iron*=.62+.43*wear+.2*smoothstep(-9.,6.,p.y);
    // A deeper back box masks the severed ends on the uphill side.
    float depth=13.+7.6*smoothstep(5.,21.,p.x);
    float shell=max(abs(p.x)-27.55,max(p.y-depth,-p.y-13.));
    float bead=bell(1.34*(depth-p.y-1.));
    float caseMask=1.-smoothstep(-aa,aa,shell);
    vec3 steel=vec3(.048,.073,.084)*(.75+.4*wear);
    steel+=vec3(.073,.13,.14)*bell(1.4*(shell+1.));
    steel+=vec3(.077,.046,.024)*smoothstep(.69,.95,wear)+.08*bead*tint;
    rgb=mix(rgb,steel,caseMask);
    vec2 d=abs(p)-vec2(21.5,6.65);
    float rivet=length(d);
    iron+=vec3(.54,.37,.19)*bell(1.48*rivet);
    // Porcelain end cups, wire guards and a frosted tube.
    float tube=length(vec2(max(0.,abs(p.x)-13.8),p.y));
    float metal=1.-smoothstep(5.98-aa,5.98+aa,tube);
    float cover=1.-smoothstep(4.48-aa,4.48+aa,tube);
    vec3 bezel=vec3(.064,.09,.093)+.22*tint*bell((tube-5.44)*2.8);
    vec3 glass=mix(vec3(.19,.47,.49),vec3(.93,1.,.95),bell(.24*p.y));
    glass*=power*(.85+.22*wear);
    float ribs=min(abs(abs(p.x)-9.4),abs(abs(p.x)-15.2));
    float cage=1.-smoothstep(.53-aa,.53+aa,ribs);
    glass=mix(glass,iron*1.34,cage);
    rgb=mix(rgb,mix(iron,mix(bezel,glass,cover),metal),lip);
    rgb+=vec3(.11,.22,.19)*power*bell(tube*.135);
    a=fade*max(caseMask,min(1.,4.*(halo+wash)));
  `,
  turnCage: `
    // At the end of the wire over the warm lower turn. A weatherproof
    // oval lamp with ribbed glass and a guard that follows the dome.
    vec2 d=q-vec2(556.6,552.);
    float aa=clamp(.54*fwidth(d.x),.16,.86);
    vec3 base=paint(q);
    float power=.94+.05*sin(1.39*t)+.023*sin(4.1*t+.21);
    float dust=noiseAt(q*1.62);
    float halo=bell(length(d*vec2(.041,.031)));
    float glow=power*halo;
    // Set the iron foot back against the plaster, with a short cast shadow.
    vec2 back=d-vec2(1.9,1.);
    back.y-=.33*back.x;
    float plateDist=length(vec2(back.x,max(abs(back.y)-4.4,0.)));
    float shade=1.-smoothstep(6.2,9.2,plateDist);
    float plateMask=1.-smoothstep(6.4-aa,6.4+aa,plateDist);
    vec3 iron=vec3(.074,.06,.051)*(.52+.92*dust);
    iron+=vec3(.32,.217,.103)*bell((plateDist-5.82)*2.3)*(.64+.079*back.x);
    vec2 v=d;
    v.y-=.33*d.x;
    float shell=length(vec2(v.x,max(abs(v.y)-4.,0.)));
    float lip=1.-smoothstep(6.15-aa,6.15+aa,shell);
    float glass=1.-smoothstep(4.66-aa,4.66+aa,shell);
    vec3 enamel=vec3(.097,.065,.04)*(.6+.82*dust);
    enamel+=vec3(.39,.235,.105)*bell((shell-5.36)*3.)*(.59+.081*v.x);
    vec3 lens=vec3(1.,.66,.24)+vec3(.17,.31,.53)*bell(.26*(v.x+1.));
    lens*=power*(.92+.078*cos(3.4*v.y));
    float arch=1.-.105*max(abs(v.y)-4.,0.);
    float bars=min(abs(abs(v.x)-2.42*arch),abs(abs(v.y+.09*v.x*v.x)-3.69));
    float cage=1.-smoothstep(.41-aa,.41+aa,bars);
    vec3 bulb=mix(lens,enamel+.06,cage);
    float fleck=.91+.18*dust;
    rgb=expose(base,tint,2.46*glow*fleck,.093)*(1.-.56*shade);
    rgb=mix(rgb,iron,plateMask);
    rgb=mix(rgb,mix(enamel,bulb,glass),lip);
    rgb+=vec3(.28,.13,.031)*power*bell(length(d)*.104);
    a=fade*min(1.,halo*7.+lip);
  `,
  stairSigns: `
    vec3 wall=paint(q);
    float wear=.56*softNoise(q*.57)+.44*softNoise(q*1.64);
    vec2 d=c*vec2(23.,24.)+vec2(wear-.5,.3-softNoise(.87*q));
    float feather=clamp(.52*length(fwidth(d)),.42,1.41);
    float radius=length(d);
    float ink;
    if(q.y<200.){
      // Roof truss with a chimney and a lintel.
      float roof=max(abs(d.y+10.-.82*abs(d.x))-2.95,abs(d.x)-12.);
      float stack=max(abs(d.x-6.)-2.15,abs(d.y+7.)-3.55);
      float lintel=max(abs(d.x)-9.,abs(d.y-5.5)-2.2);
      ink=min(roof,min(stack,lintel));
    }else if(q.y<450.){
      float top=length(vec2(d.x,d.y+5.38));
      float bottom=length(vec2(.89*d.x,d.y-5.58));
      ink=min(abs(top-5.08),abs(bottom-5.47))-2.57;
    }else{
      float curve=abs(length(d*vec2(1.19,1.))-9.86)-2.63;
      curve=max(curve,min(d.x-1.,min(d.y+6.,-d.y)));
      float bar=max(abs(d.x-4.74)-5.22,abs(d.y-1.63)-2.14);
      ink=min(curve,bar);
    }
    float line=min(ink,abs(radius-16.9)-.94);
    float cream=1.-smoothstep(-feather,feather,line);
    float paintLight=.18+1.54*lum(wall);
    vec3 oxide=vec3(.56,.19,.11)*paintLight;
    rgb=mix(oxide,tint*paintLight,cream);
    a=(1.-smoothstep(19.-feather,19.+feather,radius))*smoothstep(.18,.43,wear);
  `,
  iconLight: `
    // The board leans into the rubble. Resolve its gilt rim in the
    // plane of the picture, keeping the light off the timber behind it.
    vec3 base=paint(q);
    float wind=time+.004*(107.3-335.);
    float lean=1.27*sin(6.3*wind)+.56*sin(9.4*wind+107.3);
    vec2 d=q-vec2(107.3+.55*lean,438.);
    float v=(q.y-385.+.59*(q.x-58.))/92.;
    float u=(q.x-58.-24.*v)/(42.-6.*clamp(v,0.,1.));
    vec2 lip=min(vec2(u,v),1.-vec2(u,v))*vec2(40.,92.);
    float edgeDist=min(lip.x,lip.y);
    float icon=smoothstep(-1.,.8,edgeDist);
    float gilt=bell((edgeDist-1.)*1.42);
    float varnish=bell((u-.82+.006*lean)*7.)*bell((v-.62)*4.);
    float nimbus=length((q-vec2(82.6,386.7))*vec2(.092,.068));
    float grain=softNoise(q*1.17);
    float foil=bell((nimbus-.91)*5.6)*(.42+.86*grain)*(1.-smoothstep(389.,397.,q.y));
    float canvas=bell(length(d*vec2(.024,.014)));
    float bounce=bell(length(d*vec2(.018,.031)));
    // Broken gold in the brass foot and across the grit on the steps.
    vec2 foot=q-vec2(107.5,460.4);
    float brass=bell((length(foot*vec2(.17,.3))-.88)*5.);
    float streak=bell((foot.x-.64*foot.y-lean+2.*grain)*.19);
    float floorLight=streak*bell((foot.y-9.)*.078)*smoothstep(-1.,3.,foot.y);
    float shine=icon*(.73*canvas+.62*varnish+.47*gilt+.62*foil);
    // The rough-cut page edges catch the flame, the leather stays dark.
    float books=smoothstep(114.,122.,q.x)*bell((q.x-140.)*.042)*bell((q.y-424.)*.077);
    float pages=smoothstep(.14,.43,lum(base));
    shine+=.62*bounce+brass+.87*floorLight*grain+.88*books*pages;
    rgb=expose(base,vec3(1.,.53,.14),shine*(1.29+.7*grain),.077);
    a=fade*3.45*smoothstep(.02,.13,lum(base));
  `,
  candleMoth: `
    // The tips foreshorten on the upstroke. Bank the cream forewings
    // into the turn, leaving the russet hindwings in shadow.
    vec2 d=17.6*c;
    float bank=param+.17*sin(7.*t);
    vec2 v=mat2(cos(bank),-sin(bank),sin(bank),cos(bank))*d;
    float beat=sin(33.*t+1.4*sin(4.*t));
    float spread=.69+.31*beat-.145*bank*sign(v.x);
    vec2 wing=vec2(abs(v.x)/spread,v.y+.62*beat);
    float scallop=sin(wing.y*3.)*.13;
    vec2 top=wing-vec2(3.8,-1.5);
    top.y+=.49*top.x;
    float fore=length(top*vec2(.54,1.)) - 2.21 + scallop;
    float hind=length((wing-vec2(2.95,1.67))*vec2(.82,1.))-1.94;
    float body=length(v*vec2(1.,.32))-.94;
    float feeler=abs(abs(v.x)+.7*v.y+1.32)-.17;
    feeler=max(feeler,abs(v.y+3.67)-1.52);
    float ink=min(min(body,feeler),min(fore,hind)*spread);
    float w=clamp(fwidth(ink)*.69,.32,1.32);
    float eye=length(wing-vec2(5.25,-2.24));
    float stripe=bell((wing.x+.16*wing.y-6.2)*1.9);
    vec3 silk=mix(vec3(1.,.89,.61),vec3(.45,.21,.08),min(1.,stripe+.94*bell(eye*1.25)));
    float ribs=sin(wing.y*6.+wing.x*2.);
    silk*=.87+.07*ribs+.06*beat;
    silk=mix(vec3(.64,.33,.16),silk,1.-smoothstep(-w,w,fore));
    silk*=1.-.41*smoothstep(-1.15,.1,min(fore,hind));
    silk=mix(silk,vec3(.28,.12,.06),1.-smoothstep(-w,w,min(body,feeler)));
    float heat=bell(length(q-vec2(556.,165.))*.034);
    rgb=silk*(.74+.13*beat+.14*bank*sign(v.x))+heat*vec3(.36,.26,.12);
    a=fade*.94*(1.-smoothstep(-w,w,ink));
  `,
  passageNotice: `
    vec3 base=paint(q);
    float wind=time+.004*(185.6-335.);
    float pulse=sin(6.3*wind);
    float heat=.87+.22*pulse+.13*sin(13.7*wind+185.6);
    float gust=pow(.5+.5*sin(1.63*wind+.45*sin(2.43*wind)),4.);
    float lift=.04+gust*(.79+.14*pulse+.07*sin(10.1*wind));
    // The top stays pinned. Curl the free end out from the plaster.
    vec2 d=q-vec2(142.4,382.);
    float height=-d.y-.34*d.x;
    float bend=clamp(1.-height/28.,0.,1.);
    float curl=lift*bend*bend*(1.-.28*smoothstep(2.,26.,d.x));
    vec2 page=d-vec2(9.,-7.)*curl;
    float x=page.x;
    float hem=min(-.19*x,4.4-.56*x)+1.05*bell((x-2.2)*1.15);
    float right=20.3-1.4*bell((page.y+18.)*.13);
    float edgeDist=min(min(x,right-x),hem-page.y);
    float soft=clamp(fwidth(d.x)*.56,.25,1.35);
    float paper=smoothstep(-soft,soft,edgeDist);
    float cover=smoothstep(-.8,.2,min(min(d.x,20.4-d.x),min(-.19*d.x,4.4-.56*d.x)-d.y+1.));
    vec3 plaster=paint(q+vec2(24.,-3.));
    float shadowX=d.x+8.*curl;
    float shadowY=min(-.19*shadowX,4.4-.56*shadowX)-d.y+1.7*curl;
    float penumbra=1.+3.*curl;
    float shadow=smoothstep(-penumbra,penumbra,min(min(shadowX,19.5-shadowX),shadowY));
    vec3 wall=mix(base,plaster,cover)*(1.-.48*shadow);
    vec3 ink=paint(q+page-d);
    float ridge=bell((height-5.)*.19);
    vec3 sheet=ink*(1.-.36*curl)+vec3(.32,.2,.082)*lift*ridge;
    float local=smoothstep(-6.,0.,height)*(1.-smoothstep(20.,29.,height));
    local*=1.-smoothstep(15.,20.,abs(d.x-10.));
    vec3 surface=mix(base,mix(wall,sheet,paper),local);
    // Light bounces up the plaster and catches the cut edges of the books.
    vec2 r=q-vec2(185.6,424.);
    float bounce=bell(length((r+vec2(12.,25.))*vec2(.027,.019)));
    float glint=bell((r.x+.3*r.y-pulse)*.28)*bell((r.y-15.)*.115);
    float grain=smoothstep(.08,.36,lum(base));
    rgb=expose(surface,vec3(1.,.45,.085),heat*(bounce*(.42+.53*grain)+glint*1.65),.09);
    a=fade*smoothstep(114.,138.,q.x);
  `,
  boothBulbs: `
    // Place the filament high in each patch. Spill follows the slope of
    // the two walls and breaks up on the painted paper, wires and plaster.
    vec2 d=c*vec2(19.,30.)+vec2(0.,12.);
    vec2 bulb=q-d;
    float phaseKey=dot(bulb-vec2(780.,360.),vec2(.93,1.47));
    float warm=.5+.5*sin(phaseKey);
    // The run over the posters dims together while the corner stays lit.
    float run=smoothstep(374.,398.,bulb.y);
    float ebb=smoothstep(.45,1.,sin(t*1.31+.45*sin(.82*t)));
    float voltage=.98+.045*sin(t*1.56)+.053*sin(t*2.23+phaseKey)-.28*ebb*run;
    float level=voltage*(.66+.33*warm)*(.82+.58*run);
    vec3 base=paint(q);
    float paper=smoothstep(.041,.17,lum(base));
    float r=length(d);
    float glass=bell(r*.33)*smoothstep(.24,.85,lum(base));
    float halo=bell(r*.22)+.52*bell(r*.09);
    float side=bulb.x<780.?-1.:1.;
    float h=d.y-.41*side*d.x;
    float pool=bell((d.x+.14*side*h)*.088)*bell((h-15.)*.056);
    float wall=smoothstep(0.,4.,q.y-298.-max((781.-q.x)*.35,(q.x-781.)*.48));
    vec3 gold=mix(tint,vec3(1.,.45,.135),warm);
    rgb=expose(base,gold,level*(2.55*halo+1.56*pool),.075);
    rgb=mix(rgb,vec3(1.,.98,.79),glass*.86);
    a=fade*wall*min(1.,glass+halo*(.48+.64*paper)+pool*paper);
  `,
  passageWicks: `
    vec2 d=c*vec2(22.,26.);
    float wick=q.x-d.x;
    float wind=t+.004*(wick-335.);
    float pulse=sin(6.3*wind);
    float heat=.87+.22*pulse+.13*sin(13.7*wind+wick);
    float height=(4.8+2.45*heat+.58*sin(wick))*(wick < 120. ? .78 : 1.);
    float h=clamp(-d.y/height,0.,1.);
    float lean=1.27*pulse+.56*sin(9.4*wind+wick);
    float u=d.x-h*h*lean-.32*h*sin(h*6.+12.*wind);
    float softness=.49*max(fwidth(d.x),.5);
    float radius=1.71*sqrt(max(0.,sin(3.14159*h)))*(1.-.82*h);
    float outside=max(abs(u)-radius,max(d.y,-height-d.y));
    float flame=1.-smoothstep(-softness,softness,outside);
    float heart=bell((u+.12)*1.35)*bell((h-.29)*3.35);
    vec3 wax=mix(vec3(1.,.35,.031),vec3(1.,.98,.76),min(1.,heart*1.38+.29*h));
    vec3 base=paint(q);
    vec2 delta=d-vec2(.35*lean,-2.7);
    float r=length(delta);
    float halo=bell(r*.14)*.91+bell(r*.068)*.49;
    float shine=bell((d.x+.22*d.y)*.31)*bell((d.y-13.)*.11);
    vec3 reflected=expose(base,vec3(1.,.41,.079),heat*(1.69*halo+1.2*shine),.15);
    rgb=mix(reflected,wax,flame);
    a=fade*max(flame,min(1.,1.71*halo+shine)*smoothstep(.01,.12,lum(base)));
  `,
  imperial: `
    // Follow a passing light from the ballroom through the glass onto
    // the parquet. The runner and sill slope in opposite directions.
    vec3 base=paint(q);
    float row=q.y-.38*(q.x-677.);
    float depth=max(0.,row-232.);
    float x=q.x+depth/.805;
    float light=672.+34.*sin(.84*t-.9)+7.*sin(1.83*t);
    float offset=x+27.*step(230.,row)-light;
    float beam=bell(offset*.056);
    float trace=bell((offset+9.)*.32);
    float value=lum(base);
    if(row>230.){
      float slit=min(abs(x-636.),abs(x-672.));
      float lane=1.-smoothstep(11.,17.,slit);
      float frame=bell((slit-12.)*.61);
      float lattice=bell((abs(sin(.14*depth+.07*slit))-.8)*7.);
      float amber=beam*(.36+.74*lane+.9*frame+.27*lattice)+.32*trace*lane;
      float gloss=smoothstep(.24,.86,value);
      a=fade*smoothstep(0.,10.,depth)*(1.-smoothstep(75.,112.,depth));
      rgb=expose(base*mix(vec3(.82,.74,.72),vec3(.94,.97,1.),lane),
        vec3(1.,.65,.23),amber*(.66+1.04*gloss),.12);
    }else{
      float panel=min(abs(x-663.5),abs(x-699.));
      float pane=1.-smoothstep(10.,12.3,panel);
      float side=1.-smoothstep(3.,5.,min(abs(x-634.5),abs(x-725.)));
      float glass=max(side,pane)*smoothstep(95.,100.,row)*(1.-smoothstep(194.,198.,row));
      float arch=(1.-smoothstep(75.,79.,row))*(1.-smoothstep(48.,52.,abs(x-678.)));
      float arc=length(vec2(x-679.,(row-78.)*1.11));
      float glaze=bell((arc-31.-6.*sin(t))*.48);
      float mask=max(glass,arch)*smoothstep(.18,.57,value);
      float edgeLight=bell((panel-9.)*1.27);
      float fire=beam*(1.+.54*edgeLight)+.54*trace+.62*glaze*arch;
      rgb=expose(base*vec3(.74,.73,.8),vec3(1.,.74,.32),1.62*fire,.23);
      a=fade*mask;

      // Nearer moth banks across the painted wings. The same silk
      // catches a gold rim on the wood and reads dark over lit glass.
      vec2 d=q-vec2(672.+29.*sin(1.33*t)+6.*sin(3.1*t),77.+16.*sin(2.16*t)+4.*cos(4.*t));
      float width=max(.24,.59*fwidth(q.x));
      if(dot(d,d)<64.){
        float bank=atan(39.*cos(1.33*t)+18.*cos(3.1*t),-34.*cos(2.16*t)+16.*sin(4.*t));
        vec2 v=mat2(cos(bank),-sin(bank),sin(bank),cos(bank))*d;
        float beat=sin(34.*t+.8*sin(4.2*t));
        vec2 w=vec2(abs(v.x)/(.78+.32*beat),v.y);
        float fore=length((w-vec2(2.45,-1.09+.69*beat+.27*(2.-w.x)))*vec2(.77,1.31))-2.13;
        float hind=length((w-vec2(1.63,1.17))*vec2(.84,1.16))-1.47;
        float body=length(v*vec2(2.5,.66))-1.68;
        float wing=min(fore,hind);
        float cover=1.-smoothstep(-width,width,min(body,wing));
        vec3 silk=mix(vec3(1.,.84,.49),vec3(.32,.14,.06),smoothstep(.32,.79,value));
        silk*=.92+.12*beat-.37*smoothstep(-.62,.05,wing);
        silk=mix(silk,vec3(.26,.14,.05),1.-smoothstep(-width,width,body));
        float combined=cover+(1.-cover)*a;
        rgb=mix(rgb,silk,cover/max(.001,combined));
        a=combined;
      }
    }
  `,
  claimStub: `
    // The string wraps the lit end of the handle. The slip follows the
    // same gust as the loose paper crossing the room every sixteen seconds.
    vec2 d=q-vec2(482.45,342.55);
    float age=fract(t)/speed;
    float kick=smoothstep(0.,.38,age)*exp(-1.21*age);
    float swing=.19+.025*sin(time*2.6)+.55*kick*sin(age*5.6);
    float cs=cos(swing), sn=sin(swing);
    vec2 card=mat2(cs,-sn,sn,cs)*d;
    card.x*=1.18+.11*kick*sin(8.*age);
    card.y-=4.1;
    float x=card.x, y=card.y;
    float grain=noiseAt(card*5.8)-.5;
    // Cut shoulders and a broken eye through the top of the stock.
    float cut=max(abs(x)-4.42,max(2.64-y-4.42+abs(x),max(-y,y-12.5)));
    float split=abs(x+1.34-.49*y+.15*sin(9.*y)+.084*sin(12.*y))-.43+.083*y;
    float tear=max(y-2.73,split);
    float r=length(card-vec2(0.,2.63));
    float edge=max(cut,max(-tear,.69-r));
    float sheet=1.-smoothstep(-.14,.16,edge);
    vec2 off=card-vec2(1.38,1.06);
    float shadow=1.-smoothstep(-.7,1.1,max(abs(off.x)-4.3,abs(off.y-6.25)-6.25));
    // Follow the rotating eye with a fixed bend over the grip.
    float bend=.49*bell((d.y-.1)*.86)-.23*bell((d.y-2.1)*1.2);
    float thread=abs(d.x+sn*max(0.,d.y)/cs-bend)-.32;
    float loop=max(thread,max(-d.y-1.47,d.y-6.96*cs));
    float string=1.-smoothstep(-.11,.19,loop);
    vec3 leather=paint(q);
    rgb=leather*(1.-.58*shadow-.36*bell((loop-.21)*1.5));
    vec3 paper=vec3(.88,.66,.39)*(.99+.152*grain+.07*sin(1.28*x)-.017*y);
    float line=max(abs(x)-3.53,abs(y-8.32)-3.24);
    float stamp=abs(length((card-vec2(1.88,9.77))*vec2(1.,.88))-1.31);
    float ink=.42*bell(line*5.);
    ink+=.42*(bell((y-6.64)*5.)+bell((y-7.65)*5.)+bell((y-9.98)*5.))*step(abs(x+1.),1.78);
    paper=mix(paper,vec3(.31,.115,.055),ink);
    paper=mix(paper,vec3(.49,.105,.062),.82*bell(stamp*4.));
    paper+=vec3(.17,.16,.115)*bell((edge+.17)*4.);
    vec3 eye=vec3(.34,.17,.076)+tint*(.13+.63*bell((r-1.15)*5.)-.12*x);
    paper=mix(paper,eye,1.-smoothstep(1.32,1.56,r));
    rgb=mix(rgb,paper,sheet);
    rgb=mix(rgb,vec3(.29,.095,.042)+tint*(.29*bell((thread+.26)*4.)+.16*grain+.09*cos(12.*d.y)),string);
    a=fade;
  `,
  washstand: `
    vec2 d=q-vec2(577.,281.);
    vec3 base=paint(q);
    vec3 shade=vec3(.22,.108,.068);
    float age=fract(t);
    // Keep the pool and its reflected light inside the enamel basin.
    float u=d.y+.409*d.x;
    float v=d.y-.46*d.x;
    float wall=max(abs(u-6.45)-3.87,abs(v-2.9)-11.3);
    float pool=1.-smoothstep(-.81,.27,wall);
    vec2 water=(d-vec2(2.25,6.56))*vec2(1.,2.35);
    float r=length(water);
    float ring=r-16.*age;
    float wake=(1.-smoothstep(.14,.71,age))*smoothstep(.6,1.7,r);
    float crest=wake*(bell(ring*1.55)+.54*bell((ring+2.3)*1.59));
    float trough=wake*bell((ring+1.)*1.7);
    vec3 glaze=paint(q+water/max(1.,r)*.79*(crest-trough));
    float reflection=bell((v-3.)*.26)+.57*bell((v+4.)*.8);
    rgb=mix(base,glaze*.81+tint*(.116*reflection+.28*crest-.18*trough),pool);
    // A hairline runs down from the fitting and catches the light at the lip.
    float split=d.y-3.41-.57*(d.x+4.)-.27*sin(d.x*2.9)-.14*sin(5.3*d.x);
    float lengthwise=smoothstep(-5.,-3.,d.x)*(1.-smoothstep(1.,3.,d.x));
    rgb+=lengthwise*tint*(.103*bell((split-.21)*5.)-.21*bell(split*5.));
    float drain=length((water-vec2(-1.25,.64))*vec2(.59,.62));
    rgb=mix(rgb,shade+tint*(.075+.47*bell((drain-.78)*6.)+.052*water.y),1.-smoothstep(.88,1.2,drain));
    // Worn brass stem, bent spout and rolled rim at the nozzle.
    float neck=d.x+4.42;
    float socket=length(vec2(neck*.56,(d.y-2.71)*1.31));
    float grain=noiseAt(q*3.41)-.5;
    rgb=mix(rgb,shade+tint*(.18+.29*bell((socket-.56)*5.)-.07*neck),1.-smoothstep(.88,1.21,socket));
    float stem=max(abs(neck)-.86,abs(d.y+.71)-3.27);
    float arc=d.y+1.18-.26*d.x-.29*max(d.x,0.)*max(d.x,0.);
    float pipe=max(abs(arc)-.7,abs(d.x+1.05)-3.54);
    float lip=max(abs(d.x-2.25)-.86,abs(d.y-.94)-.61);
    float metal=min(stem,min(pipe,lip));
    float edge=stem<pipe ? neck : arc;
    if(lip<min(stem,pipe))edge=d.x-2.25;
    vec3 brass=shade+tint*(.14+.37*bell((edge+.26)*3.7)+.19*bell((edge-.6)*6.)+.12*grain);
    brass*=1.-.39*smoothstep(-.12,.06,metal);
    rgb=mix(rgb,brass,1.-smoothstep(-.13,.26,metal));
    float spindle=length(vec2(neck*.83,(d.y+3.76)*1.15));
    float handle=d.y+4.5-.38*neck;
    float lever=length(vec2(max(abs(neck)-1.88,0.),handle));
    rgb=mix(rgb,shade+tint*(.29+.38*bell((handle+.19)*4.)),1.-smoothstep(.49,.92,min(spindle,lever)));
    float cap=length(vec2(neck-.03,(d.y+4.95)*1.63));
    rgb=mix(rgb,tint*(.8-.16*neck+.1*grain),1.-smoothstep(.74,1.14,cap));
    // Each second starts on impact. The next drop clings to the tap
    // before accelerating into the pool. The room clock holds both.
    float load=smoothstep(.21,.76,age);
    float fall=clamp((age-.76)/.24,0.,1.);
    float tip=1.21+.85*load;
    vec2 drop=(d-vec2(2.25,mix(tip,6.56,fall*fall)))/vec2(.78,1.+.45*fall);
    float body=1.-smoothstep(.59,1.22,length(drop));
    float shine=bell(2.31*length(drop+vec2(.23,.42)));
    float neckLight=bell((d.x-2.25)*3.)*bell((d.y-1.53)*2.)*(1.-smoothstep(.1,.47,fall));
    float splash=bell(age*11.)*bell(r*.62);
    vec3 bead=vec3(.33,.26,.19)+vec3(.31,.37,.39)*bell((length(drop)-.78)*4.);
    rgb=mix(rgb,bead,body*load);
    rgb+=tint*(load*(.65*shine+.32*neckLight)+.41*splash);
    a=fade;
  `,
  collectorPost: `
    // Unskew the front of the cabinet. The paper slides out towards
    // the desk at the opposite angle to the brass label rails.
    vec2 d=q-vec2(587.2,470.);
    float h=d.y-.45*d.x;
    float grain=noiseAt(q*3.8)-.5;
    vec3 wood=paint(q);
    vec3 dark=vec3(.126,.061,.039);
    float slot=max(abs(d.x)-3.36,abs(h+.23)-1.83);
    float above=max(abs(d.x)-3.28,abs(h+4.74)-1.66);
    rgb=mix(wood,dark,1.-smoothstep(-.1,.28,min(slot,above)));
    // One card in the upper slot. Keep the face close to the back.
    vec2 card=vec2(d.x+.87,h+4.5);
    float edge=max(abs(card.x)-2.97,abs(card.y+.12*card.x)-.93);
    vec3 ivory=vec3(1.,.89,.63);
    float rule=bell((card.y+.12*card.x-.27)*6.)*smoothstep(.2,.7,2.5-abs(card.x));
    rgb=mix(rgb,ivory*(.76-.066*card.x+.12*grain-.32*rule),1.-smoothstep(-.19,.17,edge));
    float shadow=length((d+vec2(6.,-6.))*vec2(.13,.21));
    rgb*=1.-.77*bell(shadow);
    // The tips catch the draught. Each sheet remains fixed at its mouth.
    float curl=.57*sin(2.01*t)+.31*sin(3.71*t+.5);
    for(int i=0;i<7;i++){
      float k=float(i);
      float y=d.y+.46*k-1.42;
      float depth=(y-.45*d.x)/.94;
      float bend=depth*.083;
      depth+=bend*bend*(.54*sin(k*4.)+curl*.53);
      float reach=depth/(6.9+mod(4.*k,6.5));
      float w=(d.x+depth)/3.32+reach*(.83*sin(2.76*k)+.33*reach*curl);
      float sheet=max(abs(w)-.91,max(-reach,reach-1.)*2.2);
      vec3 paper=mix(vec3(.68,.34,.18),ivory,.53+.38*sin(1.46*k));
      paper*=.78+.21*reach-.07*w+.14*grain;
      if(i==6){
        float flap=w-.18+2.25*abs(reach-.5);
        paper*=.86+.21*(1.-smoothstep(-.09,.04,flap))-.32*bell(flap*14.);
        float seal=length(vec2(w-.13,(reach-.5)*3.22));
        vec3 wax=vec3(.56,.104,.045)*(.73+.87*bell((seal-.23)*20.)+.24*grain);
        paper=mix(paper,wax,1.-smoothstep(.235,.31,seal));
      }
      rgb*=1.-.49*bell((sheet-.05)*6.);
      rgb=mix(rgb,paper,1.-smoothstep(-.04,.035,sheet));
    }
    a=fade;
  `,
  bayRain: `
    ${drivenRain}

    // Keep the centre pane between the latches. The side lights
    // slope away under the curtain and behind the breakfast trolley.
    float x=q.x, y=q.y;
    float centre=min(29.4-abs(x-391.6),57.6-abs(y-132.));
    float west=min(min(350.5-x,x-337.7-.033*(y-86.)),55.7-abs(y-135.+.42*(x-350.)));
    float east=min(12.35-abs(x-442.15),56.3-abs(y-134.3-.43*(x-430.)));
    float glass=smoothstep(.05,1.14,max(centre,max(west,east)));
    // A meandering channel clears the mist behind each falling drop.
    float lane=floor((x-2.)/9.);
    float seed=hash(lane+53.);
    float size=.69+.61*hash(lane+45.);
    float cycle=time*(.095+.155*seed)+seed*14.;
    float slide=cycle-.095*sin(6.283*cycle);
    float height=fract(y/(79.+38.*seed)-slide)-.59;
    float run=fract((x-2.)/9.)-.5+.37*(seed-.5)+.091*sin(y*.109+seed*31.)+.026*sin(y*.51);
    vec2 lens=vec2(run*10.1,height*53.);
    lens/=size;
    float drop=bell(length(lens));
    float light=bell(length(lens-vec2(.29,.54))*2.17);
    float stem=bell((height+.071)*8.4)*(1.-smoothstep(-.01,.01,height));
    float clear=stem*bell(run*15./size);
    float glint=stem*bell((run+.055)*29.);
    float fog=bell((y-76.)/44.)*(.48+.52*noiseAt(vec2(x*.91,y*.044)));
    // Pinned droplets light up where the glass is coolest, then
    // disappear as the larger bead sweeps their track.
    vec2 cell=q*vec2(.22,.16);
    float rnd=noiseAt(floor(cell));
    vec2 mist=fract(cell)-vec2(.21+.58*fract(9.*rnd),.19+.62*fract(23.*rnd));
    float closeUp=1.-smoothstep(.49,1.67,fwidth(q.y));
    vec2 bulge=mist*vec2(9.,10.)/(.63+.61*fract(41.*rnd));
    float dew=bell(length(bulge)) * smoothstep(.49,.98,rnd) * closeUp * (1.-clear);
    float bead=bell(length(bulge-vec2(.1,.42))*1.49);
    vec3 wet=mix(base,paint(q+clamp(lens,-1.,1.)*2.),drop);
    wet*=1.-.41*drop-.22*clear-.46*dew;
    rgb=wet+tint*(.41*rain+.105*glint+.79*light+.078*fog*(1.-clear)+.72*dew*bead);
    a=glass;
  `,
  bayCarpet,
  mothSilk,
  silverService: `
    vec3 base=paint(q);
    float grain=noiseAt(q*3.1)-.5;
    rgb=base;
    if(q.y<228.){
      // A distorted bay window and its red lights cross the two silver domes.
      for(int i=0;i<2;i++){
        float k=float(i);
        vec2 v=(q-mix(vec2(433.8,208.9),vec2(452.4,221.5),k))/vec2(13.6,13.4);
        float r=length(v);
        float mask=(1.-smoothstep(.91,1.,r))*(1.-smoothstep(.2,.43,v.y+.3*v.x*v.x));
        vec2 glass=vec2(v.x+.26,v.y+.54)+.32*v*r;
        glass.x+=.28*glass.y+.35*glass.y*glass.y;
        glass.y-=.65*glass.x*glass.x;
        float panes=(1.-smoothstep(.37,.5,abs(glass.x)))*(1.-smoothstep(.2,.35,abs(glass.y)));
        float bar=smoothstep(.015,.052,abs(abs(glass.x)-.18));
        float sky=.65+.26*sin(1.35*t+.22*k+glass.x*4.);
        float pulse=pow(max(0.,sin(2.*t+124.)),6.);
        vec3 glint=vec3(.95,.16,.06)*pulse*bell(length(glass-vec2(.34,.04))*17.);
        rgb+=mask*(panes*sky*(bar*tint*.38-.105)+glint);
      }
    }else{
      // Two settings on the shelf below the covers. Paint the back one first.
      for(int i=0;i<2;i++){
        vec2 b=q-vec2(425.95,234.4)-float(i)*vec2(9.1,4.26);
        vec3 china=vec3(.93,.87,.71);
        vec3 brass=vec3(.88,.54,.21);
        vec3 shade=vec3(.16,.105,.096);
        float rim=length(b*vec2(.194,.42));
        rgb*=1.-.65*bell(.78*rim);
        rgb=mix(rgb,china*(.68+.24*bell(7.*(rim-.88))-.044*b.x),1.-smoothstep(.88,1.,rim));
        vec2 handle=(b-vec2(-3.86,-2.63))*vec2(.77,.79);
        rgb=mix(rgb,china*.88,1.-smoothstep(.14,.43,abs(length(handle)-.8)));
        float side=length(vec2(b.x,max(0.,b.y+2.68)));
        float bowl=max(side-3.32,-b.y-4.35);
        vec3 glaze=china*(.7-.094*b.x+.23*bell(b.x+1.48))-.15*smoothstep(-2.,.4,b.y);
        rgb=mix(rgb,glaze,1.-smoothstep(-.22,.22,bowl));
        float tea=length((b+vec2(0.,4.18))*vec2(.3,.71));
        rgb=mix(rgb,brass,1.-smoothstep(.92,1.12,tea));
        rgb=mix(rgb,china,1.-smoothstep(.74,.94,tea));
        rgb=mix(rgb,shade+vec3(.32,.14,.03)*bell(2.2*(b.y+4.68)),1.-smoothstep(.49,.75,tea));
        vec2 napkin=b-vec2(-3.56,4.14);
        napkin=mat2(.91,-.41,.41,.91)*napkin;
        rgb*=1.-.74*bell(length((napkin-vec2(.29,.85))*vec2(.28,.69)));
        float fold=max(abs(napkin.x)-2.78,abs(napkin.y)-1.23);
        rgb=mix(rgb,china*(.67-.25*napkin.y+.15*cos(4.*napkin.y)),1.-smoothstep(-.2,.24,fold));
        rgb=mix(rgb,brass*(.72+.62*bell(2.*(napkin.y+.56))),1.-smoothstep(-.13,.17,max(abs(napkin.x)-.59,abs(napkin.y)-1.37)));
        vec2 pot=b+vec2(8.17,-2.4);
        float jar=length(vec2(pot.x,max(0.,abs(pot.y+1.62)-.97)*1.94));
        rgb*=1.-.89*bell(length((pot-vec2(.42,0.))*vec2(.38,.84)));
        vec3 jam=vec3(.38,.056,.063)+.36*bell((pot.x+1.07)*4.)+.043*pot.x;
        jam+=vec3(.49,.38,.22)*bell((pot.y+1.47)*1.43)*bell(pot.x*.67);
        rgb=mix(rgb,jam,1.-smoothstep(1.51,1.9,jar));
        float lid=length((pot+vec2(0.,3.27))*vec2(.53,1.2));
        rgb=mix(rgb,brass*(.89-.14*pot.x+.28*bell((lid-.74)*9.)),1.-smoothstep(.86,1.13,lid));
      }
      rgb=mix(base,rgb*vec3(.81,.84,.93)+grain*.08,.93*smoothstep(.0,.14,length(rgb-base)));
    }
    a=fade;
  `,
  bottleRack: `
    vec3 b=paint(q);
    float x=q.x-153.;
    float y=q.y-75.-.315*x;
    float grain=noiseAt(q*2.);
    if(y<96.){
      // Trace the return of the strip on each chrome spiral. The dark
      // centres and coloured labels come from the stock in the painting.
      float side=min(x,21.5-x);
      float glass=smoothstep(-.7,.5,min(side,min(y,64.-y)));
      float tube=bell((x-1.)*.88);
      float shelf=bell((mod(y-4.05,12.7)-6.35)*1.3);
      float bright=clamp(1.+2.45*(lum(b)-lum(blurPaint(q,1.85))),.3,1.6);
      float glare=bell((x+.14*y-17.)*.36);
      float shine=.14*glare+.41*tube+.21*shelf;
      rgb=expose(b,tint,2.45*bright,.044)+tint*shine*bright;
      a=glass*(2.8+.54*grain);
      float button=bell(length((q-vec2(180.4,103.))*vec2(.46,.66)));
      rgb=mix(rgb,vec3(1.,.48,.14),button);
      a+=button*3.;
    }else{
      // The thick carpet scatters the return from the glass.
      vec2 d=vec2(x+.68*(y-97.)-10.,y-97.);
      float pool=bell(length(d*vec2(.041,.052)));
      rgb=expose(b,tint,1.53,.12);
      a=pool*smoothstep(96.,100.,y)*(1.34+1.05*grain);
    }
    a*=fade;
  `,
  drinkCase: `
    vec3 base=paint(q);
    float x=q.x-622.;
    float grain=noiseAt(q*1.8)-.5;
    float h=q.y-534.-.635*x;
    if(h<0.){
      // Three shelves behind slightly clouded safety glass. Use the label
      // pigment and edges from the print to reveal the stock.
      float y=q.y-406.7-.635*x;
      float side=min(x,49.2-x);
      float edgeLight=bell((side-1.3)*1.2);
      float strip=bell((y-1.4)*.98)+.64*bell((y-10.8)*1.68)
                 +.58*bell((y-36.5)*1.74)+.44*bell((y-58.7)*1.83);
      float wash=.66*bell((y-7.)*.083)+.85*bell((y-26.)*.074)+.58*bell((y-53.)*.065);
      vec3 pigment=max(vec3(0.),base+.62*(base-blurPaint(q,2.)));
      float speck=clamp(1.+2.7*(lum(base)-lum(blurPaint(q,1.4)))+.34*grain,.23,1.5);
      float energy=param*(.26+wash+.64*edgeLight)*speck;
      // Keep warm wrappers saturated through the cold, smoked glass.
      pigment=max(vec3(0.),mix(vec3(lum(pigment)),pigment,1.32));
      rgb=expose(pigment,tint,energy,.041);
      rgb+=param*tint*(.23*edgeLight+.28*strip)*speck;

      // A dull reflection of the passing coat interrupts the window streak.
      float offset=contactPoint.y-534.-.635*(contactPoint.x-622.);
      vec2 d=q-vec2(contactPoint.x+.87*offset,contactPoint.y-.37*offset);
      d.x+=.45*grain;
      float head=bell(length((d+vec2(0.,103.))*vec2(.107,.087)));
      float coat=bell(length((d+vec2(0.,55.))*vec2(.061,.026)));
      float body=clamp(1.55*(coat+head),0.,1.)*bell(offset*.011);
      float glare=.107*bell((x+.2*y-22.)*.19)+.094*bell((x+.2*y-12.)*.83);
      rgb=mix(rgb,vec3(.16,.095,.075),body*.54)+tint*glare*(1.-body);
      // Leave the hand-written slip and its shadow intact.
      float note=bell(length((q-vec2(629.,430.))*vec2(.19,.116)));
      a=fade*(1.-smoothstep(.16,.47,note));
    } else {
      // Vertical light breaks up across damp tiles below the case.
      float n=softNoise(q*vec2(.38,1.29));
      float oil=softNoise(q*vec2(.1,.36));
      vec2 pick=vec2(q.x+3.*(n-.5)+5.*(oil-.5),q.y-1.93*h-21.);
      vec3 stock=blurPaint(clamp(pick,vec2(623.,408.+.635*x),vec2(670.,491.+.635*x)),2.72);
      float broken=clamp(.4+.54*n+.42*oil+4.*(lum(base)-lum(blurPaint(q,2.6))),.1,1.43);
      float light=bell((h-30.)*.029)*bell((x-21.)*.044);
      float shade=bell(length((q-contactPoint)*vec2(.038,.056)));
      rgb=base+param*(tint*.046+stock*.57)*light*broken*(1.-.92*shade);
      a=fade*smoothstep(.075,.22,lum(base));
    }
  `,
  claimSlip: `
    // The draft lifts the right edge of the slip and pulls the steam towards the grille.
    float h=mod(t+.5*param,param)-.5*param;
    if(q.y<195.) {
      float u=clamp((194.5-q.y)/38.,0.,1.);
      float rise=12.*u-2.6*t;
      float draft=bell((h-.42*u-.12)*2.85);
      float x=q.x-412.45+u*(4.4+2.9*sin(rise)+1.9*cos(.68*rise+.51*t)+8.5*draft);
      float w=1.+3.5*u;
      float billow=cloud(vec2(.45*x,8.*u-1.9*t));
      float strand=bell((x+(billow-.5)*w*1.6)/w);
      float thread=bell((x-1.7*sin(rise*.88)-.8)/(.42*w));
      float mist=(.68*strand+.32*thread)*(.28+.87*billow);
      float fall=smoothstep(0.,.065,u)*(1.-smoothstep(.29,.97,u));
      rgb=mix(vec3(1.,.95,.81),vec3(.56,.47,.41),smoothstep(.65,.94,paint(q).g));
      a=fade*mist*fall*.67;
    } else {
      if(h<-.23 || h>1.)discard;
      float gust=smoothstep(-.23,.04,h)*(1.-smoothstep(.04,.51,h))+.36*bell((h-.61)*9.);
      // Resolve the painted slip in its two oblique edge directions.
      // The near corner stays pinned while the free end bends up.
      vec2 d=q-vec2(418.35,204.);
      float curl=pow(clamp((d.x-4.1)/10.6,0.,1.),2.);
      float lift=gust*curl*4.7;
      vec2 raised=vec2(d.x+lift*.23,d.y+lift);
      mat2 basis=inverse(mat2(11.68,-2.14,2.92,2.73));
      vec2 uv=basis*raised;
      vec2 rest=basis*d;
      vec2 dist=min(uv,1.-uv);
      float cover=smoothstep(-.08,.06,min(dist.x*3.4,dist.y));
      vec2 edge0=min(rest,1.-rest);
      float shade=smoothstep(-.22,.08,min(edge0.x*3.4,edge0.y));
      vec3 yellow=paint(raised+vec2(418.35,204.));
      yellow*=1.+gust*curl*.15;
      yellow-=vec3(.12,.16,.17)*bell(22.*dist.x)*gust;
      float moving=smoothstep(0.,.38,lift);
      // The raised end admits a pale band of light at the very tip.
      vec3 stone=paint(vec2(q.x,207.2+.19*(q.x-427.)));
      float penumbra=1.-smoothstep(.79,1.03,rest.x);
      float weight=(.23+.17*penumbra)*smoothstep(.15,.57,rest.x);
      vec3 bed=mix(stone,vec3(.51,.33,.19),weight*1.5);
      rgb=mix(bed,yellow,cover);
      a=fade*moving*max(cover,shade);
    }
  `,
  standLamp: `
    // The tripod lamp just left of the piano. Its lens is an oblique
    // ellipse. Pull the scattered light down through the drifting haze.
    vec2 d=q-vec2(530.,325.);
    vec2 lens=vec2(.89*d.x-.46*d.y,.46*d.x+.89*d.y);
    float halo=bell(length(lens/vec2(13.,8.)))+.28*bell(length(d)/22.);
    float height=clamp(d.y/65.,0.,1.);
    float crossRay=(d.x+.24*d.y)/(7.+height*19.);
    float haze=.62+.38*softNoise(.091*d-vec2(.15,.08)*t);
    float beam=bell(crossRay)*haze*smoothstep(-1.,6.,d.y)*(1.-smoothstep(47.,78.,d.y));
    // A small pool follows the slant of the stage edge. Keep the spill
    // above the velvet booth. Elias breaks the reflection at his boots.
    vec2 boards=q-vec2(518.,390.);
    boards.y-=.47*boards.x;
    float spot=bell(length(boards/vec2(24.,8.5)))*(1.-smoothstep(2.,5.,boards.y));
    vec2 foot=(q-contactPoint)*vec2(.8,1.5);
    float shadow=bell(length(foot+vec2(3.,-4.))/10.);
    vec3 base=paint(q);
    float shine=spot*(.23+.77*lum(base))*(1.-shadow);
    rgb=expose(base,tint,.64*halo+.41*beam+.79*shine,.49);
    a=fade*min(1.,5.*(halo+beam+spot));
  `,
  tableGlass: `
    // Stage colour gives the balance of the cool and warm lamps at
    // the booth. Keep the foot and dark centre of the painted bottle.
    vec2 d=q-vec2(471.94,430.18);
    float swing=clamp((stage.b-stage.r+.22)*2.6,-1.,1.);
    vec3 cold=vec3(.4,.77,1.)*max(0.,stage.b-.32);
    vec3 warm=vec3(1.,.56,.35)*max(0.,stage.r-.44);
    float width=.52+1.53*smoothstep(2.38,6.38,d.y);
    float body=smoothstep(.87,1.77,d.y)*(1.-smoothstep(12.,14.,d.y));
    float side=d.x/width;
    float rim=bell((side+.69-.19*swing)/.19)*bell((d.y-7.-swing*2.)/3.6);
    float shoulder=bell((side-.75-.08*swing)/.164)*bell((d.y-4.+swing)/2.1);
    float line=bell((side-.51+.23*swing)/.088)*bell((d.y-8.6+2.7*swing)/2.73);
    float top=bell(length((d-vec2(.59*swing,-.87))/vec2(.51,.23)));
    vec3 light=(cold*rim+warm*(shoulder+.52*line))*body+.64*stage*top;

    // Draw only the part of each polished rim facing a lamp. Let the
    // brushwork show through the broad reflection on the lacquer.
    vec3 base=paint(q);
    vec2 pt=q-vec2(471.,448.);
    float tabletop=1.-smoothstep(.84,1.,length(pt/vec2(22.,11.55)));
    float gloss=bell((pt.y-.18*pt.x-5.*swing)/1.9);
    light+=tabletop*gloss*stage*(.022+.51*lum(base));
    vec2 tray=(q-vec2(476.16,449.1))/vec2(3.5,1.87);
    vec2 glass=(q-vec2(480.36,439.86))/vec2(2.43,1.54);
    vec2 lip=(q-vec2(485.85,442.1))/vec2(2.36,1.25);
    float silver=bell((length(tray)-.96)*11.)*bell((tray.x+.87*swing)*3.2);
    float cut=bell((length(glass)-.87)*8.)*bell((glass.x-.91*swing)*2.4);
    float edgeLight=bell((length(lip)-.94)*9.)*bell((lip.x+.65*swing-.24)*2.6);
    light+=(stage*silver+warm*cut+cold*edgeLight)*(.27+1.93*lum(base));
    // A final catch along the tilted glass and its foot.
    vec2 stem=q-vec2(465.05,441.9);
    vec2 foot=(q-vec2(462.7,447.7))/vec2(2.61,1.51);
    float streak=bell((stem.x-.83*stem.y+.5*swing)/.41)*bell((stem.y-.64)/1.63);
    float baseRim=bell((length(foot)-.85)*7.)*bell((foot.x+.74*swing)*2.8);
    light+=cold*(.69*streak+.86*baseRim);
    rgb=1.-(1.-base)*exp(-light);
    a=fade*min(1.,13.*lum(light));
  `,
  changingTube: `
    vec3 base=paint(q);
    float power=clamp(param*4.,0.,1.);
    float x=q.x-315.;
    float h=q.y-136.3-.36*x;
    float floorY=h-74.2;
    float strength=0.;
    if(floorY<0.){
      // Keep the porcelain caps and lintel clear of the luminous glass.
      float glass=(1.-smoothstep(12.,15.,abs(x)))*(1.-smoothstep(1.58,2.74,abs(h)));
      glass*=smoothstep(.55,.92,lum(base));
      float halo=bell(x*.046)*bell(h*.123);
      float down=bell((x-.051*h)*.046)*smoothstep(-9.,3.,h)*(1.-smoothstep(50.,74.,h));
      float steel=bell((abs(x)-12.8)*1.57);
      float ribs=.79+.21*cos(3.44*h);
      vec3 core=mix(vec3(.19,.28,.28),vec3(.95,1.09,1.04),power)*ribs;
      core+=vec3(.88,.36,.12)*(1.-power)*steel;
      rgb=mix(base*vec3(.38,.57,.64),expose(base,tint,.67,.24),power);
      rgb=mix(rgb,core,glass);
      strength=glass+.81*halo+.38*down;
    }else{
      // Stretch the glints along the flooded tile joints. Break the
      // reflection into short ribbons as the ripples cross it.
      float y=floorY;
      float wet=smoothstep(3.8,9.5,y)*(1.-smoothstep(27.,39.,y));
      // Keep the bench pump in silhouette at the front of the pool.
      wet*=1.-(1.-smoothstep(310.,315.,q.x))*smoothstep(229.,235.,q.y);
      float shaft=x+4.2-.22*y;
      float pool=wet*bell(shaft*.051);
      if(pool<.005){gl_FragColor=vec4(0.);return;}
      float noise=softNoise(vec2(.26*x,.91*y-.59*time));
      float wave=sin(.67*y+.084*x+.99*time+1.42*noise);
      float crossWave=sin(.53*x+.63*time+noise*2.);
      float fleck=softNoise(vec2(x*.28+wave*.59,y*1.46+.48*crossWave-.57*time));
      float stripe=bell((y-21.4+1.41*wave+.77*crossWave+4.2*(noise-.5))*.78);
      float trail=smoothstep(.42,.8,fleck+.24*wave)*bell((shaft-3.7*wave)*.078);
      vec2 d=q-contactPoint;
      float stepShadow=bell((d.x-.32*d.y)*.108)*bell((d.y-3.1)*.139);
      float sparkle=(.33+fleck)*stripe+.82*trail;
      vec3 sheen=expose(base,tint,(.23+sparkle*1.27)*power,.43);
      rgb=mix(base*vec3(.47,.66,.7),sheen,power);
      strength=pool*(.50+.32*sparkle)*(1.-.94*stepShadow);
    }
    a=fade*min(1.,strength);
  `,
  bathSheet: `
    // Unroll the towel across the seat and down its front edge.
    vec2 d=q-vec2(391.,290.4);
    float h=d.y-.35*d.x;
    float lip=.48*sin(.63*d.x)+.31*sin(1.14*d.x+.72);
    float drop=h+lip;
    float across=.5*(sqrt(drop*drop+1.1)-drop)/.77;
    float front=smoothstep(-1.7,1.,drop);
    float sway=front*smoothstep(0.,12.,drop)*sin(t*1.46+.2*d.x)*.38;
    float u=d.x-across+.086*drop+.66*sin(.37*drop)-sway;
    float tuck=sin(.71*u+.15*drop)+.47*sin(1.41*u+.06*drop);
    float high=smoothstep(-4.,4.,u);
    float hem=9.22+1.04*sin(u*.36)+1.36*high-.62*tuck+.58*sway-drop;
    float pile=softNoise(3.7*q);
    float backHem=12.6-across+.47*sin(.62*u)-.41*tuck;
    float side=12.21-abs(u)+.36*tuck+.4*sin(.5*drop);
    float outside=min(side,min(backHem,hem))+.29*(pile-.49);
    float cloth=smoothstep(-.2,.18,outside);
    float band=abs(hem-2.1);
    float red=1.-smoothstep(.39,.62,band);
    red+=.81*bell((hem-3.58)*3.95);
    red=max(red,.82*bell((backHem-1.62)*2.35));
    // Repeat the laundry moth in rust and ochre on the folded side.
    vec2 m=vec2(u-1.36,across-6.82+.28*tuck);
    float wing=abs(m.x);
    vec2 fore=vec2((wing-1.96)*.52,(m.y-.51*wing-.08)*.88);
    vec2 hind=vec2((wing-1.36)*.87,(m.y+.58*wing+.49)*.92);
    float stitch=min(length(fore),length(hind));
    float moth=1.-smoothstep(.81,1.13,stitch);
    red=max(red,moth);
    float vein=moth*bell((stitch-.42)*5.);
    float body=bell(wing*3.1)*bell((m.y-.22)*.48);
    float seam=bell((side-.57)*3.51)+bell((hem-.56)*4.02);
    vec3 linen=mix(vec3(.79,.765,.652),vec3(.71,.19,.14),red);
    linen=mix(linen,vec3(.96,.59,.22),vein*.78);
    linen=mix(linen,vec3(.25,.13,.08),body);
    float ridges=.91+.16*tuck+.064*sin(2.82*u+.23*drop);
    float returnLight=sin(.54*u-.22*drop+1.7*t+sin(.48*drop-1.2*t));
    float light=mix(1.,.65,front)+.14*bell((drop+1.36)*.89);
    light+=.07*returnLight+.16*seam;
    float wear=.86+.26*(pile-.33)+.25*(softNoise(q*.72)-.55);
    vec3 towel=linen*ridges*wear*light*vec3(.9,1.,1.);
    vec3 base=paint(q);
    float shade=smoothstep(-2.13,.32,outside+.51);
    rgb=mix(base*.26,towel,cloth);
    a=fade*max(cloth,.79*shade);
  `,
  powderCarton: `
    // A faded orange sunrise on the front panel, a sea-green gusset
    // and a pinched card top. The washer catches the spill of powder.
    vec2 d=(q-vec2(101.,390.))/.86;
    float x=d.x;
    float f=-d.y-.5*x;
    float s=-d.y+.63*x;
    float l=mix(s,f,step(0.,x));
    float high=26.;
    float printed=min(min(x+11.,20.-x),min(l,high-l));
    float card=smoothstep(-.21,.21,printed);
    float tooth=softNoise(q*3.)-.5;
    float wear=.73+.18*tooth+.18*softNoise(.38*q);
    vec3 ink=vec3(.13,.44,.51);
    vec3 stock=vec3(.94,.85,.64);
    vec3 red=vec3(.88,.26,.1);
    vec2 v=vec2(x-10.,f-14.);
    float r=length(v);
    float ray=cos(atan(v.y,v.x+.00001)*17.);
    vec3 face=mix(red,vec3(.98,.64,.17),.39+.25*ray);
    face=mix(face,stock,1.-smoothstep(7.3,7.73,r));
    face=mix(face,ink,1.-smoothstep(6.3,6.6,r));
    float roll=6.6+.27*(x-10.)+1.43*sin(x*.31);
    face=mix(face,stock,1.-smoothstep(.8,1.5,abs(f-roll)));
    face=mix(face,ink,1.-smoothstep(roll-1.32,roll-.95,f));
    // A white four-point sparkle over two soap bubbles.
    vec2 star=abs(v-vec2(-1.27,1.05));
    float flare=sqrt(star.x)+sqrt(star.y);
    float bubble=abs(length(v-vec2(2.52,-2.2))-1.91);
    float dot2=length(v-vec2(-3.2,-3.1));
    face=mix(face,stock,max(max(1.-smoothstep(1.91,2.14,flare),bell(bubble*2.36)),1.-smoothstep(1.,1.35,dot2)));
    face+=.21*bell((f-23.8)*1.51)+.12*bell((f-1.21)*1.41);
    vec3 spine=mix(ink,stock,.43*bell((s-22.)*.5)+.37*bell((s-4.)*.41));
    spine*=.53+.12*cos(x*1.57);
    vec3 dye=mix(spine,face*.85,smoothstep(-.13,.13,x));
    dye+=.19*bell(x*2.4);
    float boxEdge=bell((x-18.76)*2.)+bell((x+9.82)*1.74);
    dye*=1.-.31*boxEdge;
    dye+=.11*bell((x-19.32)*2.);
    float slope=min(high+12.43-f,high+22.6-s);
    float top=smoothstep(-.18,.18,min(l-high+.12,slope));
    float ridge=(f-high)/12.43;
    vec3 lid=mix(stock,red,.33+.25*smoothstep(.51,.56,ridge));
    float flap=f-6.7-high;
    lid*=1.-.67*bell(flap*1.54);
    lid+=.22*bell((flap+.81)*3.);
    float tab=abs(x-4.1+.92*flap);
    lid=mix(lid,stock*.68,(1.-smoothstep(2.5,3.,tab))*(1.-smoothstep(2.,2.42,abs(flap-.5))));
    lid-=.17*bell((tab-2.84)*3.)*bell(flap*.54);
    vec3 base=paint(q);
    float shade=bell((d.x-2.)*.061)*bell((d.y+.43*d.x+3.)*.17);
    float foot=smoothstep(-1.41,1.1,min(min(x+12.,20.3-x),min(l+.84,12.4-l)));
    shade=max(foot,shade);
    vec3 wash=base*(1.-.92*shade);
    float glint=bell((x+.13*l-13.4-8.*sin(t*.94))*.35);
    vec3 packet=mix(dye,lid,top)*wear;
    packet+=vec3(.085,.109,.123)*glint*bell((l-15.)*.074)*smoothstep(0.,9.,x);
    vec2 dust=d-vec2(5.1,2.45);
    float spill=bell((dust.x+2.*sin(dust.y))*.119)*bell((dust.y+.44*dust.x)*.54);
    wash=mix(wash,stock,spill*clamp(.32+1.18*tooth,0.,1.));
    float shape=max(card,top);
    rgb=mix(wash,packet,shape);
    a=fade*max(shape,smoothstep(.01,.15,max(shade,spill)));
  `,
  ventSteam: `
    // A draught pulls two rows of vapour away from the hot door.
    // Sample pressure at emission so the crest keeps rising after shutoff.
    vec2 d=q-vec2(714.5,327.7);
    float h=clamp(-d.y/54.,0.,1.);
    vec2 wind=vec2(-7.,-22.);
    vec2 flow=(d-wind*param)*vec2(.086,.071);
    flow+=vec2(5.2,-2.22)*mod(floor(t/9.4),11.);
    float turn=softNoise(flow+vec2(14.8,9.3))-.5;
    float roll=softNoise(flow.yx+vec2(3.2,15.3))-.5;
    vec2 at=d+vec2(12.*h*h+2.1*h,0.)+(1.7+22.*h)*vec2(turn,roll);
    float side=at.x;
    float rise=-at.y+.34*side;
    float age=param-.045*rise;
    float fill=smoothstep(.02,.52,age)*(1.-smoothstep(.78,1.58,age));
    float tail=smoothstep(1.2,1.58,age)*(1.-smoothstep(1.62,2.34,age));
    float width=2.6+13.*h;
    float first=bell((side+6.)/width);
    float second=bell((side-4.2)/(width*.78));
    float jets=first*(.83*fill+.28*tail)+second*(.45*fill+.85*tail);
    float drift=softNoise(flow*1.83+vec2(roll,turn)*1.89);
    float vapour=jets*smoothstep(-1.,5.,rise)*(1.-smoothstep(21.,55.,rise));
    float folds=softNoise(flow*4.1+vec2(turn,roll)*3.);
    vapour*=smoothstep(.20,.8,.61*drift+.39*folds+.15*turn);
    // The vents split the low stream into narrow fingers.
    float channel=.77+.23*sin(2.51*side+.45*rise);
    vapour*=mix(channel,1.,smoothstep(1.,13.,rise));
    // Warm reflected light on the underside, cooler edges in the room air.
    rgb=mix(tint,vec3(.69,.86,.84),smoothstep(.07,.9,h-.22*roll));
    float foot=bell((d.y-.34*d.x)/4.3)*bell((d.x+1.)/11.);
    float heat=foot*smoothstep(.12,.8,param)*(1.-smoothstep(1.72,3.04,param));
    float rim=smoothstep(.105,.26,lum(paint(q)));
    a=fade*(.61*(1.-exp(-1.21*vapour))+.16*heat*rim);
  `,
  rinseTap: `
    float age=param;
    vec2 d=q-vec2(529.94,263.1);
    if(age<0.){
      // Let the neck thin at the spout before the bead falls.
      float form=smoothstep(-1.18,-.27,age);
      float fall=clamp((age+.265)/.265,0.,1.);
      float y=mix(-24.02,-22.38,form)+22.38*fall*fall;
      float radius=.13+.92*form;
      vec2 bulb=(d-vec2(0.,y))/vec2(.91*radius,radius*(1.2+.54*fall));
      float bead=1.-smoothstep(.69,1.16,length(bulb));
      float neck=bell(d.x/.35)*form*(1.-smoothstep(0.,.29,fall))
                *smoothstep(-24.49,-23.91,d.y)*(1.-smoothstep(y,y+.59,d.y));
      float glint=bell(length((bulb+vec2(.28,.33))*2.4));
      rgb=mix(vec3(.09,.17,.19),tint,.17+.86*glint+.74*smoothstep(.46,1.,bulb.y));
      a=max(bead,neck)*form;
    }else{
      // The back of the basin and the front lip cut across the
      // reflection at slightly different slopes.
      float depth=d.y-.426*d.x;
      float wet=smoothstep(-3.4,-2.52,depth)*(1.-smoothstep(5.23,6.59,depth));
      wet*=1.-smoothstep(9.52,11.27,d.y+.48*d.x);
      vec2 plane=d*vec2(1.,2.26);
      float dist=length(plane);
      float front=dist-21.*age+.64*softNoise(d*.52);
      float decay=(1.-smoothstep(.39,1.42,age))*smoothstep(0.,.064,age);
      float wave=bell(front/.84)-.55*bell((front+1.45)/1.15)+.47*bell((front+3.8)/.82);
      float light=.35+.33*cos(1.47*d.x+.64*plane.y)+.33*softNoise(plane*.76);
      vec3 base=paint(q);
      vec3 flow=paint(q+plane/(.2+dist)*wave*vec2(2.44,1.52));
      float crest=wave*decay;
      float hit=bell(dist/2.29)*bell((age-.063)/.086);
      rgb=expose(mix(base,flow,decay),tint,max(0.,crest)*(.09+light*.86)+1.12*hit,.44)
          *(1.+min(0.,crest)*.43);
      // Two small beads kicked up from the point of impact.
      float hop=clamp(age/.26,0.,1.);
      vec2 spray=vec2(abs(d.x)-4.6*hop,d.y+13.6*hop*(1.-hop));
      spray.y+=d.x>0. ? .66 : 0.;
      float fleck=bell(length(spray/vec2(.47,.72)))*smoothstep(0.,.05,age)*(1.-smoothstep(.16,.25,age));
      // Broken bands of reflected window light climb the enamel
      // behind the waterline. Stop at the underside of the brass.
      float wall=smoothstep(-12.,-9.,depth)*(1.-smoothstep(-4.6,-3.46,depth));
      float band=depth+4.+4.3*age+.73*sin(.54*d.x+9.*age)+.37*cos(.97*d.x-5.*age);
      float bounce=wall*decay*bell(d.x/13.)*smoothstep(0.,.24,age);
      bounce*=.26+.68*softNoise(vec2(d.x*.87,age*4.));
      bounce*=.49*bell(band/.79)+.29*bell((band+1.57)/.46);
      rgb=expose(rgb,tint,bounce,.53);
      rgb=mix(rgb,tint,fleck);
      a=max(fleck,min(1.,6.*bounce+wet*(8.*abs(crest)+5.*hit)));
    }
    a*=fade;
  `,
  hireGlass: `
    vec3 base=paint(q);
    // Resolve the two portholes in the plane of the door.
    float u=q.x-682.;
    float v=q.y-223.-u*.397;
    float beam=sin(t);
    if(v<81.){
      float pink=smoothstep(.025,.135,base.r-base.g)*smoothstep(.23,.49,base.r);
      vec2 lens=vec2(min(abs(u),abs(u-42.)),v);
      float roundel=1.-smoothstep(.89,1.02,length(lens/vec2(9.1,10.5)));
      float upper=1.-smoothstep(-42.,-39.,v);
      float side=1.-smoothstep(612.,614.,q.x);
      float pane=max(upper,side*(1.-smoothstep(254.,257.,q.y+.51*(q.x-614.))));
      pane=max(pane,(1.-smoothstep(7.6,9.,abs(q.x-644.)))*(1.-smoothstep(67.,70.,v)));
      pane=max(pane,smoothstep(746.,749.,q.x)*(1.-smoothstep(66.,70.,v)));
      float clear=max(roundel,pane);
      float rib=(1.-roundel)*sin(1.91*q.x+.48*softNoise(q*.11));
      float d=(q.x-664.+3.1*rib+.081*v)-93.*beam;
      float gleam=1.34*bell(d/23.)+.86*bell(d/7.);
      rgb=expose(base*vec3(.76,.61,.79),tint,gleam*(1.+.34*rib)+.11,.25);
      a=clear*pink*fade;
    }else{
      // The worn metal is in two pieces. Keep the frame in shadow.
      float strip=1.-smoothstep(18.4,20.1,abs(abs(u-21.)-20.9));
      float brass=strip*smoothstep(84.,86.,v)*(1.-smoothstep(97.,99.,v));
      float foot=v-102.;
      float stone=smoothstep(-1.,2.,foot)*(1.-smoothstep(13.,20.,foot));
      stone*=1.-smoothstep(46.,51.,abs(u-14.+.42*foot));
      float wear=softNoise(vec2(q.x*.6,v*1.7));
      float reflection=u+18.+.48*foot-93.*beam+2.*wear;
      float flash=.84*bell(reflection/14.)+.44*bell(reflection/4.);
      rgb=expose(base,vec3(1.,.42,.29),flash*(.39+wear),.64);
      a=fade*(.73*brass+.61*stone);
    }
  `,
  washSpill: `
    vec3 ray=washBeam(q,t);
    vec2 boot=q-contactPoint;
    float side=boot.x+.16*boot.y;
    float shade=bell(side/(6.+.19*max(0.,boot.y)))*smoothstep(-5.,1.,boot.y)*(1.-smoothstep(21.,61.,boot.y));
    vec3 base=paint(q);
    float wet=smoothstep(.06,.43,base.r-base.b);
    float grain=softNoise(vec2(.31*q.x,2.3*q.y));
    float glint=bell((ray.y+2.3*(grain-.5))/5.6);
    float intensity=ray.z*(.11+.24*grain+.37*glint*wet);
    float jamb=smoothstep(559.5,564.,q.x+.26*max(0.,q.y-230.));
    rgb=expose(base,tint,intensity*(1.-.95*shade),.41)*(1.-.36*shade*bell(ray.y/16.));
    a=smoothstep(0.,3.,ray.x)*(1.-smoothstep(64.,103.,ray.x))*jamb*(1.-smoothstep(26.,45.,abs(ray.y)));

    // A ribbon of wash water gathers along the broken grout, then
    // breaks into little islands of lather above the first grate holes.
    vec2 run=q-vec2(575.,200.);
    float down=run.y+.456*run.x;
    if(down>0.&&down<30.&&abs(run.x)<30.){
      float flow=down-4.1*t;
      float crossRun=run.x-.67*down+1.35*sin(.35*down)+.45*sin(.52*flow);
      vec2 water=vec2(crossRun,flow);
      float rough=softNoise(water*vec2(.34,.54));
      float film=abs(crossRun)+4.7*rough;
      float bank=7.1+1.3*cos(.42*down)+1.4*sin(.66*flow);
      float wetTile=smoothstep(0.,5.,down)*(1.-smoothstep(21.,28.,down));
      float skim=wetTile*(1.-smoothstep(bank,bank+1.5,film));
      float fringe=bell((film-bank)/.95);
      float foam=softNoise(.32*water+vec2(23.,4.));
      vec2 cell=water*vec2(.52,.72);
      // Stagger the beads along the current and keep the rims inside each cell.
      cell.x+=.47*floor(cell.y);
      float seed=noiseAt(floor(cell));
      float radius=.12+.29*seed;
      vec2 jitter=vec2(noiseAt(floor(cell)+2.3),noiseAt(floor(cell)+17.))-.5;
      vec2 local=fract(cell)-.5+jitter*(.84-2.*radius);
      float rim=bell((length(local)-radius)*8.);
      float pearl=bell(length(local+vec2(.14,.15))*6.);
      float suds=smoothstep(.43,.76,foam+.14*fringe+.16*(rough-.5))*(.23+.45*rim+.7*pearl);
      vec3 gleam=mix(vec3(.82,.83,.75),vec3(1.,.96,.82),ray.z);
      vec3 soap=mix(base*vec3(.72,.83,.9),gleam,clamp(suds+.2*fringe+.08*rough,0.,1.));
      rgb=mix(rgb,soap*(1.-.45*shade),skim);
      a=max(a,skim);
    }
  `,
  skateSpill: `
    // A stripe through the gap and two smaller reflections from the
    // inspection windows. Keep the ridge of light parallel to the bench.
    vec2 d=q-vec2(672.,268.);
    float along=.48*d.y-.5*d.x;
    float across=d.y+.44*d.x;
    float softness=1.2+.056*max(along,0.);
    float w=8.4+.051*along;
    float gap=1.-smoothstep(w-softness,w+softness,abs(across));
    float panes=bell((abs(across)-29.)/(4.+softness));
    float roughness=.8+.2*softNoise(vec2(d.x*.14,across*2.1));
    vec3 wood=paint(q);
    float grain=.78+.22*smoothstep(.1,.37,lum(wood));
    vec2 foot=q-contactPoint;
    float behind=.48*foot.y-.5*foot.x;
    float crossfoot=foot.y+.44*foot.x;
    float shadow=bell(crossfoot/(7.+.21*max(behind,0.)))*
      smoothstep(-4.,1.,behind)*(1.-smoothstep(18.,62.,behind));
    float cone=1.-smoothstep(3.,144.,along);
    float light=(.64*gap+.21*panes*smoothstep(18.,43.,along)+.18*bell(across/32.))*cone;
    // The books on the foreground counter rise above the floor stencil.
    float counter=q.y+.475*(q.x-637.)-298.;
    vec2 top=q-vec2(657.,278.5);
    float ledger=max(max(-10.8-top.x,.46*abs(top.x)-top.y),top.x-15.1);
    float clear=smoothstep(-.5,1.,min(-counter,ledger));
    rgb=expose(wood,tint,light*roughness*grain*(1.-.94*shadow),.49);
    a=clear*smoothstep(-2.,2.,along)*(1.-smoothstep(138.,170.,along))*(1.-smoothstep(39.,56.,abs(across)));
  `,
  vaultWax,
  evidence,
  newsprint,
  toolRail: `
    // Graduated combination spanners on the strip below the tube.
    // Project the board on its slope, but hang the steel vertically.
    vec2 d=q-vec2(551.,310.);
    float rail=d.y-.54*d.x;
    float slot=clamp(floor(d.x/3.65+.5),-2.,2.);
    float x=d.x-3.65*slot;
    float y=d.y-1.97*slot+.38;
    float size=1.-.077*slot;
    float drop=10.1-1.03*slot;
    x+=.021*y*sin(slot*3.83+.28);
    float shaft=max(abs(x)-.46*size,max(.59-y,y-drop+.83*size));
    float ring=abs(length(vec2(x,y-drop))-.84*size)-.345*size;
    float mouth=length(vec2(x,y));
    float gap=max(abs(x+.2*y)-.59*size,y-.36*size);
    float jaw=max(mouth-1.38*size,-gap);
    float tool=min(shaft,min(jaw,ring));
    float wear=softNoise(q*vec2(3.2,5.2));
    float strip=max(abs(d.x)-9.5,abs(rail)-1.15);
    float pin=length(vec2(x,y+.28));
    float shade=bell((x-.49)*.94)*smoothstep(-1.,1.,y)*(1.-smoothstep(drop+1.,drop+3.,y));
    vec3 board=paint(q)*(1.-.50*shade-.39*bell((rail-1.27)*1.14)*(1.-smoothstep(9.,10.,abs(d.x))));
    vec3 oak=vec3(.21,.107,.052)+vec3(.41,.3,.14)*bell((rail+.7)*3.);
    board=mix(board,oak,1.-smoothstep(-.12,.17,strip));
    float line=bell((x+.29)*6.)*smoothstep(.71,1.84,y)*(1.-smoothstep(drop-.9,drop,y))+.83*bell((y+1.24*size)*5.);
    vec3 metal=vec3(.095,.147,.155)+line*vec3(.57,.67,.68);
    metal+=vec3(.34,.42,.39)*bell((tool+.103)*10.)*(.59+.4*cos(y*2.1));
    float grip=smoothstep(1.34,1.9,y)*(1.-smoothstep(drop-1.84,drop-1.31,y));
    if(slot==-2.||slot==1.)metal=mix(metal,vec3(.64,.19,.063)*(.77+.64*line),grip);
    float ferrule=bell((y-1.75)*5.)+bell((y-drop+1.51)*5.);
    metal+=vec3(.23,.19,.11)*ferrule;
    metal*=.76+.34*wear;
    board=mix(board,metal,1.-smoothstep(-.105,.106,tool));
    rgb=mix(board,vec3(.72,.43,.1)+.46*bell((pin-.23)*12.),1.-smoothstep(.22,.46,pin));
    a=fade;
  `,
  gardenVent: `
    // A beltless extractor in the gap between the posts. Project
    // its cast housing in the plane of the window.
    vec2 d=q-vec2(294.,305.);
    vec2 v=vec2(d.x*1.34,d.y+.54*d.x);
    float r=length(v);
    float turn=atan(v.y,v.x+.001);
    float rotor=turn-1.25*t+.049*r;
    float blade=sin(rotor*4.);
    float span=(r-10.)*.166;
    float leaf=smoothstep(-.14,.13,blade-.1-.47*span*span);
    float pin=length(vec2((mod(8.*turn+1.57,3.14159)-1.57)*1.8,r-14.8));
    float ring=abs(r-14.88);
    float bright=.43-.34*sin(turn+.7);
    vec3 metal=vec3(.21,.246,.182);
    vec3 gold=vec3(.86,.59,.27);
    vec3 b=paint(q)*(.82-.47*bell((r-15.5)*.59));
    vec3 bladePaint=metal*(.41+bright+.72*bell((blade-.42)*5.));
    b=mix(b,bladePaint,.95*leaf);
    float spoke=min(abs(v.x+v.y),abs(v.x-v.y));
    float cage=min(abs(r-9.9),abs(r-6.1));
    b=mix(b,metal*.46,.84*max(1.-smoothstep(.22,.66,spoke),1.-smoothstep(.1,.37,cage)));
    vec3 rim=metal*(.26+bright+.41*bell((ring-.7)*3.));
    rim+=gold*(.58*bell((ring-1.09)*4.)*bright+.8*bell(pin*2.15));
    b=mix(b,rim,smoothstep(13.3,13.74,r));
    b=mix(b,gold*(.34+.84*bright+.22*bell((r-2.)*6.)),1.-smoothstep(2.38,2.78,r));
    // Four ears bolt the rim onto the two vertical glazing bars.
    vec2 bracket=vec2(abs(v.x-.41)-13.94,abs(v.y)-8.1);
    float tab=max(abs(bracket.x)-2.06,abs(bracket.y)-1.59);
    float screw=length(bracket-vec2(.28,0.));
    float support=1.-smoothstep(-.2,.24,tab);
    vec3 iron=metal*(.59+.89*bell((bracket.y+1.26)*4.))+.93*gold*bell(screw*1.84);
    rgb=mix(b,iron,support*smoothstep(15.4,16.,r));
    rgb*=.88+.21*softNoise(q*vec2(1.6,2.4));
    float shadow=length(v-vec2(.9,1.63));
    float cover=max(support,1.-smoothstep(16.,16.53,r));
    rgb=mix(.28*paint(q),rgb,cover);
    a=max(cover,.62*bell((shadow-15.6)*.79));
  `,
  boilerGrille: `
    // Back-project the raking light to the ironwork at the sill.
    float depth=q.y-132.8-.505*(q.x-642.);
    float spread=1.+.006*depth;
    float along=(q.x-667.+(.84+.023*sin(2.8*time))*depth)/spread;
    float reach=smoothstep(0.,2.,depth)*(1.-smoothstep(13.,69.,depth));
    float span=1.-smoothstep(22.,26.,abs(along));
    float stone=smoothstep(618.,620.,q.x)*(1.-smoothstep(691.,693.,q.x));
    float pitch=along < -6. ? 2.77 : 2.13;
    float x=along+6.1;
    float bars=abs(mod(x+.5*pitch,pitch)-.5*pitch);
    float blur=.24+.031*max(0.,depth);
    float gap=smoothstep(.39-blur,.39+blur,bars);
    gap*=smoothstep(.35-blur,.35+blur,abs(depth-21.));
    // At room scale a subpixel grille reads as one penumbra.
    float detail=1.-smoothstep(.31,.89,fwidth(along)/pitch);
    float spill=mix(.55,gap,detail*(1.-smoothstep(3.,45.,depth)));
    vec3 b=paint(q);
    float grain=clamp(1.+3.2*(lum(b)-lum(blurPaint(q,2.))),.41,1.42);
    vec3 warm=expose(b,tint,1.92*grain,.08);
    rgb=mix(b*vec3(.39,.47,.59),warm,spill);
    a=fade*reach*span*stone*2.58;
  `,
  sluiceGate: `
    vec3 iron=paint(q);
    rgb=expose(iron,tint,1.73*gateBeam(q,iron),.28);
    a=fade;
  `,
  junctionRelay: `
    // The red repeater above the tunnel door shares the lamp's exposure.
    vec2 d=q-vec2(114.32,346.8);
    float slope=d.y+.54*d.x;
    float sill=slope-61.7;
    vec3 base=paint(q);
    float grain=clamp(4.*(lum(base)-lum(blurPaint(q,2.45))),-.36,.68);
    vec3 red=vec3(1.,.111,.044);
    float light=0.;
    if(sill<0.){
      float ring=length(vec2(1.16*d.x,d.y+.18*d.x));
      float body=1.-smoothstep(1.93,2.53,ring);
      float bezel=bell((ring-2.94)*3.4);
      float ribs=.5+.5*cos(6.1*d.x+.7*d.y);
      float arc=slope-10.8-.059*pow(max(0.,abs(d.x)-9.),2.);
      float head=bell(arc*.72)+.38*bell((arc-3.)*1.33);
      float edge=bell((abs(d.x)-20.3)*.91)*smoothstep(17.,28.,slope);
      float hall=bell((slope-18.)*.042)*bell(d.x*.032);
      float window=bell((d.x+7.2)*.19)*bell((slope-26.4)*.19);
      light=hall*(.53+grain)+(.91*head+.57*edge)*bell(d.x*.039);
      light+=1.45*bell((d.x-13.)*.46)*bell((d.y-43.)*1.94);
      light+=window*(.57*bell((d.x+7.)*1.42)+.23*bell((d.x+9.3)*1.89));
      light+=1.3*bell(ring*.21)+.42*bezel;
      rgb=expose(base,red,light,.32);
      rgb=mix(rgb,vec3(1.,.53+.32*ribs,.26+.28*ribs),body);
      // Two guard wires over the lens throw a narrow shadow on the rim.
      float guard=bell((abs(d.x-.18+.09*d.y)-1.11)*5.2)*(1.-smoothstep(2.41,2.92,ring));
      float rim=bell((ring-3.18)*3.1);
      vec3 metal=vec3(.17,.06,.035)+vec3(.51,.24,.091)*amount;
      float wire=.64*rim+.74*guard;
      rgb=mix(rgb,metal,wire);
      a=fade*smoothstep(-18.,-5.,slope)*(1.-smoothstep(58.,62.,slope));
      // Keep the guard visible when the light dims.
      a*=1.+wire*(max(1.,.39/max(.08,amount))-1.);
    }else{
      // Broken reflection in the wet aggregate beyond the striped sill.
      float grit=softNoise(vec2(q.x*.61,q.y*1.31));
      float wash=softNoise(vec2(.15*q.x,.67*q.y-.15*time));
      float dx=d.x+5.6*(wash-.5)+3.7*(grit-.5);
      float reach=bell((d.y-102.)*.032);
      float flecks=smoothstep(.28,.82,.6*grit+.4*wash+grain);
      float streak=bell(dx*.23)+.63*bell(dx*.089);
      light=reach*(.49*bell(d.x*.042)+streak*(.24+3.3*flecks));
      vec3 wet=base*(1.-vec3(.0,.42,.45)*clamp(light*.49,0.,1.));
      rgb=expose(wet,vec3(1.,.060,.031),light,.58);
      a=fade*smoothstep(.25,6.,sill);
    }
  `,
  alarmGlass,
  cornerLight,
  liftGlobes: `
    // Work inward from each opal globe. The two mirrored walls meet the
    // runner at different heights, just below the brass doors.
    bool west=q.x<400.;
    vec2 lamp=west?vec2(69.35,249.9):vec2(728.2,286.3);
    vec2 d=q-lamp;
    d.x*=west?1.:-1.;
    float level=d.y+.52*d.x-(west?110.:120.);
    float floorMix=smoothstep(-5.,6.,level);
    vec3 paintwork=paint(q);
    float grain=lum(paintwork);
    float glow=.92+.06*sin(2.12*t+lamp.x)+.033*sin(3.69*t);
    // The lip of the shade splits the light on the wallpaper.
    float radius=length(d*vec2(1.,.86));
    float glass=smoothstep(4.2,9.1,radius);
    float lip=d.y+.56+.043*d.x*d.x;
    float ring=(1.-smoothstep(3.36,4.32,abs(d.x)))*bell(lip/.57);
    float brass=bell((d.x+8.4)*1.67)*bell(d.y/6.94);
    float socket=bell((d.x+7.39)*.22)*bell(d.y/8.);
    float halo=bell(radius*.049);
    float width=4.67+.18*abs(d.y);
    float u=(d.x+3.4)/width;
    float flutes=.26+.74*pow(.5+.5*cos(14.*u),3.);
    float fan=(1.-smoothstep(.49,1.25,abs(u)))*flutes;
    float plaster=smoothstep(-17.,-10.,d.x)*(1.-smoothstep(5.,10.,d.x));
    float wall=(1.36*fan+.14*halo)*plaster*(1.-floorMix);
    wall*=smoothstep(-52.,-14.,d.y);
    // Carry the flutes across the weave. Mask the part of the beam
    // behind the moving feet, independently of the lamp clock.
    float across=d.x-82.;
    float along=level-42.-.96*across;
    float ray=along/(33.+.12*across);
    float lobe=.65+.35*cos(11.8*ray+.0025*across);
    float pool=bell(across/62.)*bell(ray)*lobe;
    vec2 delta=q-contactPoint;
    vec2 axis=contactPoint-lamp-vec2(0.,west?110.:120.);
    axis/=max(length(axis),1.);
    float distanceAlong=dot(delta,axis);
    float shadow=bell(dot(delta,vec2(axis.y,-axis.x))/(8.+.21*abs(distanceAlong)))
      *smoothstep(-8.,2.,distanceAlong)*(1.-smoothstep(22.,68.,distanceAlong));
    float rug=.97*pool*floorMix*(1.-.96*shadow);
    float light=(wall*glass*(1.-socket)+rug)*(.81+.38*noiseAt(q*.52))*glow;
    rgb=expose(paintwork,tint,light,.14);
    rgb+=(1.-rgb)*vec3(1.,.66,.27)*(.16*halo*(1.-socket)+.56*brass)*glow;
    rgb=mix(rgb,vec3(.63,.31,.052)+vec3(.37,.52,.26)*bell(d.x-.48),.75*ring);
    a=fade*smoothstep(.02,.11,grain)*smoothstep(0.,.05,light+halo);
  `,
  sconceLight,
  boothCarpet,
  ...penthouseFragments,
  westGlass,
  westLift,
  westMarble,
  eastSill,
  eastGlass,
  eastCycle,
  eastPaper,
  paperSun,
  pipeMeter,
  steamJets,
  steamBank,
  pipeFall,
  pipeSplash,
  sillLight,
  loftGlass,
  loftPipes,
  loftBoards,
  cafeGlass,
  cafeUrns,
  cafeDoors,
  cafeTiles,
  platformRain,
  platformSky,
  palmTiles,
  poolPrint,
  poolCandle,
  poolReturn,
  poolLoungers,
  poolGlass,
  poolReading,
  liftBell,
  orchardBulbs: `

    vec3 base=paint(q);
    // Exclude branches and fruit crossing the painted enamel.
    vec2 dish=mat2(.8,-.6,.6,.8)*(c*vec2(21.,18.));
    vec2 rim=dish/vec2(17.,6.8);
    float r=length(rim);
    float aa=clamp(fwidth(r),.024,.2);
    float enamel=smoothstep(.67,.92,base.g)*smoothstep(.79,.97,base.r);
    float lip=bell((r-.91)/(.024+.4*aa));
    float roll=bell((r-.81)/(.021+.4*aa));
    float flutes=cos(18.*atan(rim.y,rim.x+.0001))*smoothstep(.39,.84,r)*(1.-smoothstep(.86,1.,r));
    float globe=length((dish-vec2(0.,-.35))/vec2(3.1,3.5));
    float bulb=1.-smoothstep(.67,1.08,globe);
    float glare=bell(globe*.64);
    vec3 metal=base-vec3(.35,.49,.58)*lip+vec3(.05,.1,.19)*roll;
    metal+=vec3(.037,.056,.094)*flutes*(1.-smoothstep(.07,.18,aa));
    metal=mix(metal,tint,.65*bell((globe-1.05)*4.4));
    float socket=length((dish+vec2(0.,3.68))/vec2(2.12,1.22));
    metal-=vec3(.29,.39,.42)*bell((socket-.89)*3.3)*smoothstep(-.5,1.,-dish.y);
    rgb=mix(metal,vec3(1.),max(bulb,.52*glare));
    a=enamel*(1.-smoothstep(.97,1.06,r));
  `,
  pearGlass,
  pearSun,
  wickGlass,
  recital: reflectedPicture,
  napkin,
  windowClue: condensation,
  ...washFragments,
  mothFan,
  mothSill,
  dressCover,
  coatCheck,
  laceLight,
  ...orchardFragments,
  ...ciderFragments,
  ...tankFragments,
  ...scenicFragments,
  ...dawnFragments,
  ...transmissionFragments,
  ...marqueeFragments,
  ...deckFragments,
  ...votiveFragments,
  ...scenery,
  ...night,
  ...crosswind,
  reflectedFilm,
  bookSpines,
  hireDesk,
  libraryDesk,
  amberCrown: `
    // Reproject the painted fanlight onto the end of the sunlit boards.
    // Keep the leading still while the reflected light changes underneath.
    vec2 d=q-vec2(492.,772.);
    vec2 pane=vec2(.5*d.x+d.y,.5*d.x-d.y);
    vec2 uv=pane/vec2(1.41,1.85);
    vec2 source=vec2(865.,283.)+vec2(uv.x,uv.y+.41*uv.x);
    vec3 glass=blurPaint(source,1.86);
    vec3 base=paint(q);
    float bow=length(uv*vec2(.033,.022));
    float outer=1.-smoothstep(.91,1.075,bow);
    float crown=outer*(1.-smoothstep(-4.,2.,uv.y));
    float amber=smoothstep(.32,.88,glass.r);
    float band=1.-smoothstep(32.,41.,abs(pane.x));
    float beam=band*smoothstep(-1.,12.,pane.y)*(1.-smoothstep(57.,115.,pane.y));
    float bars=.62*bell((abs(pane.x)-18.)*.34)+.77*bell((pane.y-54.)*.2);
    float swell=sin(.095*d.y+.043*d.x-t*1.21+sin(.08*d.x+.88*t));
    float sky=.83+.115*swell+.07*sin(t*.68);
    vec3 honey=mix(vec3(1.,.61,.22),glass*mix(glass,vec3(1.,.49,.15),.39),crown);
    float energy=sky*(crown*amber*2.07+.87*beam*(max(0.,1.-bars)));
    rgb=expose(base,honey,energy,.065);
    a=fade*.91*max(crown,beam);
  `,
  readingLight: `
    // Light from the last amber pane. Break the beam at the edge of
    // the reading table and let a weaker band spill onto the parquet.
    vec2 d=q-vec2(647.,845.);
    float depth=d.y+.498*d.x;
    float end=d.y-.444*d.x;
    float table=smoothstep(-37.,-32.,depth)*(1.-smoothstep(-1.,.6,depth))
      *(1.-smoothstep(-1.,1.,end))*smoothstep(-93.,-87.,end);
    float ray=d.x+.82*d.y+15.;
    float bands=bell((ray-13.)*.047)+.56*bell((ray+21.)*.102);
    float lead=.54*bell((ray-3.)*.23)+.37*bell((ray-18.)*.43);
    float pool=bands*(1.-lead)*bell((d.y+23.)*.024);
    float floorRay=bell((ray-65.)*.025)*bell((d.y-29.)*.029);
    vec3 base=paint(q);
    float grain=clamp(.81+1.66*(lum(base)-lum(blurPaint(q,3.2))),.31,1.3);
    float sky=.17*bell(ray*.016)*bell((d.y+57.)*.019);
    float energy=sky+mix(.33*floorRay,1.64*pool+.17,table);
    rgb=expose(base,tint,energy*grain,.049);
    a=fade*smoothstep(.004,.077,energy);
  `,
  torchPool: `
    vec3 base=paint(q);
    float d=length(c);
    float spot=.23*bell(1.72*d)+.28*bell(4.6*d)+.28*(1.-smoothstep(.299,.501,d));
    rgb=tint*(.49+.86*base)*fade*spot*amount;
    a=1.;
  `,
  lantern: `
    // The lamp is carried low along the row, then raised beside the stave.
    // Let the far lobe slide up the face of the cask during an inspection.
    vec2 d=c+param*vec2(.39,.22);
    float r=length(d*vec2(1.,1.13));
    float pool=bell(1.82*r);
    float heart=bell(3.4*length(c));
    float u=d.x+.26*d.y+.12*sin(phase);
    float wire=bell(7.*sin(7.2*u+.36*sin(phase)));
    float hoops=bell((abs(d.y+.09*d.x)-.22)*14.);
    float shade=1.-.24*wire-.15*hoops;
    vec3 base=paint(q);
    float beam=shade*pool*(1.66+.96*param);
    rgb=expose(base,tint,beam,.067)+vec3(.22,.085,.018)*heart;
    a=fade*(1.-smoothstep(.45,1.,length(c)));
  `,
  knock: `
    a=fade*bell(2.19*length(c));
  `,
  flashGlass: `
    float r=length(c);
    vec2 v=mat2(.976,.218,-.218,.976)*c;
    float rays=bell(v.y*42.)*bell(v.x*2.3)+bell(v.x*44.)*bell(v.y*4.);
    rgb=mix(vec3(1.),tint,smoothstep(.04,.43,r));
    a=(1.06*bell(10.*r)+.39*bell(3.5*r)+.12*bell(1.8*r)+.27*rays)*fade;
  `,
  flashFloor: `
    vec2 axis=vec2(cos(param),sin(param));
    float along=dot(axis,c);
    float crosswise=dot(vec2(-axis.y,axis.x),c);
    float spread=.29+.26*smoothstep(-.64,.68,along);
    float pool=bell(crosswise/spread)*bell((along-.09)*1.59);
    vec3 base=paint(q);
    float fleck=softNoise(q*vec2(.68,1.53));
    float bounce=pool*(.65+.26*fleck)*smoothstep(-.8,-.31,along);
    rgb=expose(base,tint,bounce,.027);
    a=radial(c);
  `,
  halation: `
    // Wide, low-energy lens scatter from white-hot highlights. Work on
    // linear light and use the existing mip pyramid for three blur scales.
    vec2 uv=vec2(p.x,1.-p.y);
    vec3 inner=textureLod(plate,uv,3.).rgb;
    vec3 middle=textureLod(plate,uv,4.8).rgb;
    vec3 outer=textureLod(plate,uv,6.6).rgb;
    vec3 glow=.128*inner*smoothstep(.21,.68,lum(inner))+
        .17*middle*smoothstep(.085,.57,lum(middle))+
        .19*outer*smoothstep(.052,.47,lum(outer));
    rgb=glow*vec3(1.,.9,.86)*smoothstep(.0003,.007,lum(inner));
  `,
  reel: `
    // Rotate in the disc's own plane, then project back to the print.
    mat2 turn=mat2(cos(t),-sin(t),sin(t),cos(t));
    mat2 toPaint=mat2(dFdx(q),dFdy(q))*inverse(mat2(dFdx(c),dFdy(c)));
    rgb=paint(q+toPaint*(turn*c-c));
    a=1.-smoothstep(.92,.995,length(c));
  `,
  // The shell slides behind the vertical streaks on the painted glass.
  // Cushion the stop on the rubber gasket before the latch releases.
  pressureBank: `
    // The vent opens at .38, the cylinder lands at .79. The far end
    // of the manifold reads first and each spring returns a little later.
    float k=clamp(floor((q.x-369.)/9.55),0.,7.);
    float age=mod(t,5.)-.031*(7.-k);
    float vent=smoothstep(.36,.67,age);
    float bleed=smoothstep(2.86,3.39,age);
    float hit=max(0.,age-.79);
    float kick=sin(22.*hit)*exp(-5.1*hit);
    float head=(vent-bleed)*(.74+.16*cos(2.5*k))+.18*kick;
    vec2 v=c*vec2(1.32,1.31);
    float r=length(v);
    vec2 d=v-vec2(0.,.21);
    float theta=-1.03+.14*sin(4.*k)+head*2.37;
    vec2 needle=vec2(sin(theta),-cos(theta));
    float aa=clamp(fwidth(v.x),.08,.41);
    float line=abs(dot(d,vec2(needle.y,-needle.x)));
    float hand=(1.-smoothstep(.041,.086+aa,line))*smoothstep(-.18,.01,dot(d,needle))*(1.-smoothstep(.68,.84,length(d)));
    float angle=atan(d.x,-d.y+.0001);
    float tick=abs(fract(2.9*angle+.5)-.5);
    float dial=(1.-smoothstep(.09,.23,tick))*smoothstep(.62,.75,r)*(1.-smoothstep(1.41,1.53,abs(angle)));
    vec3 paper=mix(vec3(.56,.77,.75),vec3(.98,.81,.52),head);
    vec3 ink=vec3(.09,.18,.19);
    rgb=mix(.81*paper+.22*paint(q),ink,dial*.53);
    rgb=mix(rgb,vec3(.68,.11,.07),smoothstep(.72,.81,r)*smoothstep(.76,.99,angle)*(1.-smoothstep(1.34,1.58,angle)));
    rgb=mix(rgb,ink,max(hand,1.-smoothstep(.11,.22,length(d))));
    rgb+=vec3(.19,.23,.25)*bell(9.*(v.y+.49-.13*v.x*v.x))*bell(1.45*v.x);
    a=1.-smoothstep(.72,1.,r);
  `,
  dispatchTape: `
    // Each of the three receivers takes a turn every five seconds.
    // The feed engages on impact, then the lower roller takes up the slack.
    float cycle=mod(t,5.);
    float hit=cycle-.79;
    float feed=.34*smoothstep(0.,.15,hit)+.33*smoothstep(.29,.43,hit)+.33*smoothstep(.58,.74,hit);
    float release=smoothstep(2.86,3.21,cycle);
    float slack=feed-release;
    float x=q.x-609.6;
    float y=q.y-388.1-.496*x;
    float h=clamp(y/14.,0.,1.);
    float bow=sin(h*3.14159);
    float kick=max(0.,hit-.74);
    float roller=2.1+1.83*slack+.35*sin(kick*27.)*exp(-6.*kick);
    float u=x+roller*bow;
    float fibre=softNoise(vec2(2.*u,3.*y))-.5;
    u+=.064*fibre;
    float v=(y-.72*slack*bow)/1.27-12.*feed;
    float edge=abs(u);
    float rim=1.-smoothstep(3.85,4.19,edge);
    float strip=rim*smoothstep(-.08,.12,y)*(1.-smoothstep(13.9,14.1,y));
    float shade=.26+.57*bow+.29*bell((h-.16)*8.);
    float row=floor(v);
    float col=floor(u/1.08+.5);
    float hole=length(vec2(u-1.08*col,1.27*(fract(v)-.5)));
    float pin=step(2.5,abs(col));
    float punched=step(.39,noiseAt(vec2(col,mod(row,12.))));
    float holes=(1.-smoothstep(.15,.39,hole))*max(pin, punched);
    float tick=bell((mod(v+.3,12.)-.5)*5.);
    vec3 paper=tint*(shade+.13*fibre+.06*softNoise(u*vec2(3.,1.)));
    paper*=1.-vec3(.12,.52,.6)*max(bell((edge-2.68)*8.),tick);
    vec3 behind=paint(q);
    float shadow=(1.-smoothstep(3.7,5.,abs(u-1.3*bow)))*smoothstep(0.,1.,y)*(1.-smoothstep(14.,15.,y));
    rgb=mix(behind*(1.-.75*shadow),paper,strip*(1.-.94*holes));
    // Tuck the end beneath a brass return guide.
    float guide=(1.-smoothstep(.46,.71,abs(y-14.1)))*(1.-smoothstep(5.,5.4,abs(x)));
    float gleam=.35+.64*bell((y-13.92)*4.)+.28*bell((x+2.)*.6);
    rgb=mix(rgb,vec3(.83,.56,.31)*gleam,guide);
    a=max(guide,max(shadow,strip));
  `,
  capsule: `
    float cycle=mod(t,15.);
    if(cycle<.35 || cycle>3.21) discard;
    float travel=clamp((cycle-.35)/.44,0.,1.);
    float drop=travel*travel*(1.56-.56*travel)-smoothstep(2.86,3.21,cycle);
    float hit=max(0.,cycle-.79);
    float settle=.074*abs(sin(31.*hit))*exp(-11.*hit);
    float y=-.39+1.053*drop-settle+.024*bell(30.*(cycle-2.86));
    float spin=.37*(1.-drop)+.12*sin(18.*hit)*exp(-6.*hit);
    float x=c.x-.024*sin(hit*23.)*exp(-9.*hit);
    float r=abs(x);
    float v=p.y-y+.079*r*r;
    float d=abs(v);
    float skin=1.-smoothstep(.767,.819,r);
    float body=skin*(1.-smoothstep(.307,.332,d));
    float light=bell((x+.29)*5.5)+.58*bell((x-.55)*15.);
    float seam=bell((d-.17)*120.);
    float brass=smoothstep(.151,.17,d);
    float band=bell((d-.189)*106.)+bell((d-.272)*123.);
    float cut=bell((d-.218)*124.)+.86*bell((d-.292)*143.);
    vec3 gold=vec3(.76,.47,.21)*(.65+.82*light+.39*band);
    gold+=vec3(.38,.41,.44)*light*(band+.28);
    gold*=1.-.74*cut;
    vec3 leather=tint*(.81+.38*light+.14*noiseAt(q));
    // A folded routing slip under a pair of dark straps.
    float u=x+.09+spin;
    float slip=(1.-smoothstep(.39,.426,abs(u)))*(1.-smoothstep(.09,.107,d));
    float stamp=bell(9.*(u+.141))*bell(19.*(v+.008));
    float ink=.46*bell(122.*(v+.048))+.34*bell(107.*(v-.019))*(1.-smoothstep(.03,.1,u))+.52*stamp;
    leather=mix(leather,vec3(.91,.76,.52)*(1.-ink)+vec3(.26,.02,.01)*stamp,slip);
    leather*=1.-.57*bell(15.*(abs(u)-.335));
    vec3 shell=mix(leather,gold,brass)*(1.-.96*r*r)*(1.-.39*seam);
    vec3 glass=paint(q);
    float streak=smoothstep(.28,.67,lum(glass))+.25*bell(15.*(x+.52));
    float bounce=bell((p.y-.948)*17.)*smoothstep(.42,.65,y)*skin;
    float reflection=body*(.07+.35*streak);
    rgb=mix(glass,shell,body*(.93-.55*streak));
    rgb+=vec3(.34,.73,.85)*reflection*bell(18.*(x+.4));
    float lip=smoothstep(.888,.956,p.y+.056*r*r);
    rgb=mix(rgb,glass,lip);
    rgb*=1.-.31*bounce;
    a=fade*max(body,bounce);
  `,
  pearShade: `
    // Green enamel shades over the sorting bins. The far lip catches
    // light from below. Pick out the fruit without filling the partitions.
    vec2 d=(p-.5)*vec2(118.,106.)+vec2(0.,36.);
    float y=d.y+.029*d.x+.028*d.x*d.x;
    float rim=bell(y/.72)*(1.-smoothstep(7.8,9.8,abs(d.x)));
    float halo=bell(d.x/8.4)*bell((d.y-1.)/4.);
    float h=max(0.,d.y);
    float cone=bell((d.x+.15*h)/(7.+.42*h))*smoothstep(-1.,2.,d.y)*(1.-smoothstep(29.,52.,h));
    vec3 base=paint(q);
    float ridge=max(0.,lum(base)-lum(blurPaint(q,3.6)));
    float bins=bell((d.x+4.)/32.)*bell((d.y+.39*d.x-47.)/20.);
    float grain=noiseAt(.06*q+vec2(.12*t,.08*t));
    float energy=1.59*rim+.71*halo+.44*cone*(.72+.55*grain)+bins*(.13+2.13*ridge);
    rgb=expose(base,tint*vec3(1.,.91,.72),energy,.09+.52*rim+.29*halo);
    a=fade*clamp(energy*13.,0.,1.);
    // One orchard moth circles the nearer bulb. Its wings interrupt
    // the light behind it on the plaster as it banks toward the shade.
    if(q.x<500.){
      float arc=t*2.62+.45*sin(t*3.1);
      float bank=.68*sin(arc)+.32*sin(t*6.);
      vec2 flight=vec2(-8.+15.*sin(arc),9.5+5.*cos(arc)+1.8*sin(3.*arc));
      float flap=.56+.44*sin(t*41.+2.3*sin(arc));
      vec2 v=d-flight;
      vec2 uv=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*v;
      float side=abs(uv.x)/(.6+1.99*flap);
      float wing=bell((side-.64)*2.83)*bell((uv.y+1.21*side-.49)*1.26);
      float body=bell(uv.x*2.94)*bell(uv.y*.71);
      float moth=clamp(1.9*wing+body,0.,1.);
      vec2 onWall=d-flight*1.38-vec2(-3.,1.);
      float interruption=bell(length(onWall*vec2(.31,.49)))*(.21+.13*flap);
      interruption*=1.-smoothstep(17.,19.,d.y+.38*d.x);
      vec3 silk=mix(vec3(.25,.13,.08),vec3(1.,.92,.69),smoothstep(.14,.64,side));
      rgb=mix(rgb*(1.-interruption),silk,moth);
      a=max(a,max(moth,smoothstep(.001,.085,interruption)));
    }
  `,
  pearlRow: `
    // The five painted scallops are spaced by the shop fronts.
    // Measure each fan from the hinge where the ribs come together.
    vec2 hinge=q.x<446.?vec2(423.3,212.6):
               q.x<487.?vec2(467.1,232.7):
               q.x<526.?vec2(508.3,256.1):
               q.x<564.?vec2(543.9,276.3):vec2(583.7,295.7);
    vec2 d=q-hinge;
    float h=-d.y;
    vec2 v=vec2(d.x,h-6.9);
    float radius=length(v*vec2(1.,1.03));
    float width=min(9.6,2.4+1.21*h);
    float shell=(1.-smoothstep(6.9,10.5,radius))*
                (1.-smoothstep(width-1.2,width+.74,abs(d.x)))*smoothstep(-.95,1.6,h);
    vec3 base=paint(q);
    float pearl=lum(base);
    float ridge=smoothstep(.22,.7,pearl);
    float lamp=bell(length(vec2(d.x*.23,(h-3.6)*.183)));
    float spill=bell(length(v*vec2(.07,.053)))*(1.-smoothstep(13.,18.,abs(d.x)));
    float caustic=.5+.5*sin(h*.46+d.x*.24+1.55*sin(1.28*t+hinge.x*.06));
    float core=shell*(.18+.74*ridge)*(.68+.32*caustic);
    vec3 opal=mix(tint,vec3(1.,.68,.29),smoothstep(.02,.71,lamp));
    vec3 light=opal*(core+.48*lamp)+vec3(1.,.62,.35)*.17*spill;
    rgb=base+(1.-base)*(1.-exp(-1.6*light));
    a=fade*smoothstep(.0,.13,core+spill);
  `,
  bathSign: `
    // The painted blade hangs at a steeper angle than the wall behind it.
    vec2 uv=vec2(c.x*3.,c.y);
    vec2 d=abs(uv)-vec2(2.61,.63);
    float trim=abs(length(max(d,0.))+min(max(d.x,d.y),0.)-.17);
    float brass=bell(trim*17.)+.24*bell(trim*7.);
    float x=abs(uv.x);
    float wings=abs(abs(uv.y)-.23);
    float accent=bell(wings*13.)*smoothstep(1.,1.2,x)*(1.-smoothstep(2.12,2.38,x));
    accent+=bell(uv.y*14.)*smoothstep(1.11,1.3,x)*(1.-smoothstep(2.39,2.59,x));
    float water=bell((uv.y-.36-.055*sin(uv.x*8.+.48*sin(t*1.7)))*11.)*(1.-smoothstep(.77,.97,x));
    float steam=0.;
    for(int i=-1;i<=1;i++){
      float k=float(i);
      float curl=.078*sin(uv.y*10.+.65*k+.62*sin(t*1.5+k));
      steam+=bell((uv.x-.47*k-curl)*12.)*(1.-smoothstep(.22,.35,abs(uv.y+.21)+.035*abs(k)));
    }
    float pool=water+steam;
    float wear=clamp(.65+2.3*lum(paint(q)),.64,1.);
    float metal=(brass+.88*accent)*wear;
    float haze=bell(length(uv*vec2(.5,1.3)));
    rgb=mix(tint,vec3(.51,.98,.93),smoothstep(.01,.54,pool+.27*haze));
    a=(.75*metal+.94*pool+.24*haze)*fade;
  `,
  hiveRug: `
    // The transom over the hive drawers casts a strip of light across
    // the rug. Let the texture of the pile show through the shadows.
    vec3 base=paint(q);
    float light=smoothstep(.21,.76,lum(base));
    vec2 cell=p*vec2(4.,1.);
    float frame=bell((fract(cell.x)-.5)*1.72);
    float mullion=bell((fract(cell.x+.5)-.5)*12.3);
    float seam=bell((p.y-.75)*17.);
    float cluster=0.;
    for(int i=0;i<10;++i){
      float k=float(i);
      float a=t*(.87+.18*mod(k,4.))+k*9.3;
      vec2 pos=vec2(.421,.36)+vec2(.081,.12)*vec2(sin(a),cos(a*1.56+k));
      if(i<3)pos=vec2(.53+.31*cos(.86*a),.53+.32*sin(1.23*a+k));
      vec2 b=(p-pos)*vec2(78.,26.);
      b.y+=.32*b.x*sin(a);
      float wing=bell((abs(b.y)-.82)*2.66)*bell(b.x*1.66);
      cluster+=bell(b.x)*bell(b.y*1.84)+wing*.49;
    }
    float veil=bell((p.x-.431+.009*sin(t*1.6)) * 9.)*bell((p.y-.15)*2.45);
    float shadow=.61*mullion+.34*seam+.64*min(cluster,1.)+.37*veil;
    float glow=frame*(.09+.027*sin(1.43*t+cell.x*.71));
    rgb=mix(base*vec3(.39,.32,.48),vec3(1.,.79,.35),smoothstep(.01,.22,glow-shadow));
    a=light*fade*(shadow+glow);
  `,
  mothGlass: `
    // The round light in the open door leans against the opposite wall.
    vec2 v=q-vec2(606.55,211.45);
    v.y+=v.x*.54;
    v*=vec2(.962,.82);
    float x=abs(v.x), y=v.y;
    float r=length(v);
    float rim=bell((r-12.22)*2.9)+.44*bell((r-11.07)*4.1);
    float sweep=bell((v.x+.41*v.y-18.*sin(.68*time))*.39);
    float crown=length(vec2((x-5.12)/4.43,(y+2.14+.45*(x-5.12))/3.32));
    float tail=length(vec2((x-3.48)/2.83,(y-2.81-.46*(x-3.48))/3.92));
    float wing=min(crown,tail);
    float body=length(vec2(x*.85,(y-.17)*.18));
    float antenna=length(vec2(x-3.75,y+4.28));
    float tips=bell((antenna-3.84)*3.83)*smoothstep(4.,5.,-y)*(1.-smoothstep(3.5,4.1,x));
    float mark=length(vec2(x-6.1,y+2.87));
    float eye=1.-smoothstep(.72,1.4,mark);
    float outline=bell((wing-.89)*6.23)+.61*bell((mark-1.98)*3.47);
    float gold=max(tips,1.-smoothstep(.76,1.1,body));
    float frost=(1.-smoothstep(.88,1.04,wing))*(1.-eye);
    float fan=abs(fract(atan(y+.1,x)*4.4+.44)-.5);
    float veins=(1.-smoothstep(.0,.19,fan))*smoothstep(1.,4.,x);
    float trim=max(gold,max(.85*rim,frost*(.59+.31*outline+.12*veins)));
    vec3 foil=mix(vec3(.64,.86,.79),tint,clamp(max(max(gold,rim),bell((mark-1.65)*3.08)),0.,1.));
    rgb=foil*(.82+.16*softNoise(v*1.24)+.36*sweep);
    a=(.052+.24*bell((v.x+v.y*.55-6.)*.42)+trim*.89)*fade*(1.-smoothstep(12.91,13.52,r));
  `,
  cinemaPlate: `
    // Local coordinates follow the lintel, including the lean of the plaque.
    vec2 v=vec2(q.x-588.5,q.y-141.35-.5*(q.x-588.5));
    float x=abs(v.x), y=abs(v.y);
    vec2 glyph=vec2((v.x+.19)*2.01+18.,3.5+(v.y-.13)*1.36);
    float index=floor(glyph.x/6.);
    vec2 u=vec2(mod(glyph.x,6.)-3.,glyph.y-3.5);
    float side=abs(u.x);
    float end=abs(u.y);
    float top=abs(end-2.82);
    float bar=abs(side-1.9);
    float dist=10.;
    if(index==0.)dist=min(max(abs(u.x+1.9),end-2.8),max(top,side-1.91));
    if(index==1.)dist=min(abs(u.x),max(top,side-1.23));
    if(index==2.)dist=min(bar,.83*abs(u.x-.66*u.y));
    if(index==3.)dist=min(abs(u.x+1.9),max(min(top,end),side-1.73));
    if(index==4.)dist=min(bar,max(.85*abs(side+.52*u.y-.52),u.y-1.));
    if(index==5.)dist=min(abs(side-.32*u.y-1.13),max(abs(u.y-.91),side-1.21));
    dist=max(dist,end-2.89);
    float aa=clamp(fwidth(glyph.x)*.43,.22,.78);
    float ink=1.-smoothstep(.62-aa,.62+aa,dist);
    float board=(1.-smoothstep(9.36,9.91,x))*(1.-smoothstep(4.09,4.71,y));
    float curl=x-12.7-y*.86;
    float wings=(bell(curl*2.33)+bell((curl-2.37)*2.8))*(1.-smoothstep(2.4,3.6,y));
    wings+=bell(v.y*2.6)*smoothstep(15.3,16.6,x)*(1.-smoothstep(21.,25.,x));
    float light=.75+.22*bell((v.x-17.*sin(time*.85))*.14);
    vec3 brass=mix(vec3(1.,.51,.17),vec3(1.,.95,.67),smoothstep(-2.8,2.52,-v.y));
    rgb=mix(brass*light,mix(vec3(.056,.039,.044),brass*light,ink),board);
    a=max(board,.77*wings)*fade;
  `,
  // A fluorescent tube can lose light as well as throw a halo.
  lamp: `
    // Evaluate both the luminous core and the surrounding bounce in the
    // painting. Shadowed recesses don't turn into opaque circles of fog.
    vec3 base=paint(q);
    float l=lum(base);
    float r=length(c);
    vec3 source=blurPaint(q,3.4);
    float lit=smoothstep(.08,.78,lum(source));
    float burn=mix(.24,1.,lit);
    float aura=(.47*bell(r*5.8)+.53*bell(r*2.51))*(1.-smoothstep(.61,1.,r));
    float light=aura*(.42+.69*burn)+.49*lit*bell(1.95*r);
    rgb=mix(tint,source,.21*lit);
    a=light*smoothstep(.006,.06,l)*(.56+.44*lit);
    if(amount<0.) {rgb=base*.16;a*=1.65;}
    else rgb=expose(base,rgb,1.43,.12*burn);
  `,
  shaft: `
    float h=p.y;
    float w=mix(abs(param),1.,h);
    float beam=param<0.?2.*c.x-.88*h*sin(t*.64):c.x;
    float u=beam/max(.001,w);
    // Occlusion near the source is shared by the whole ray. Only the
    // medium drifts. This keeps the angle of the shaft steady while dust moves.
    vec2 f=q*.018+vec2(-.24,.11)*t;
    float density=cloud(f+cloud(f*.6+.09*t));
    float gate=softNoise(vec2(u*6.3,phase))*.63+softNoise(vec2(u*25.,phase*3.))*.37;
    float aperture=(1.-smoothstep(.45,1.,abs(u)+.15*h*(density-.51)));
    float taper=smoothstep(.0,.13,h)*(1.-smoothstep(.24,1.,h));
    float light=lum(blurPaint(q,4.7));
    a=aperture*taper*(.14+.96*gate)*(.24+1.06*density)*(.92+.08*sin(t*.9));
    a*=smoothstep(.012,.102,light);
    rgb=mix(tint,vec3(1.),.18)*(.72+.28*light);
  `,
  // Soft, moving bands of reflected light on polished floors and stone.
  galleryGlass: `
    // A fluted cup, with the original brass rim and foot showing through.
    vec3 wall=paint(q);
    vec2 d=c*51.;
    float r=length(c);
    float broad=(1.-smoothstep(.24,1.,r))*bell(2.62*r);
    float aa=clamp(.44*fwidth(d.x),.12,.76);
    float flare=2.19-.195*d.y;
    float edge=min(flare-abs(d.x),min(d.y+2.47-.07*d.x*d.x,2.8-d.y-.18*d.x*d.x));
    float glass=smoothstep(-aa,aa,edge);
    float ribs=.16*cos(3.32*d.x*2./max(1.,flare));
    float bloom=bell(length(d)*.127);
    rgb=mix(expose(wall,tint,1.7,.09),vec3(1.,.59,.18),.63*bloom);
    rgb=mix(rgb,vec3(1.,.76,.39)+vec3(.0,.18,.49)*bell(.46*d.x),glass);
    a=(.38+1.28*lum(wall))*broad+.78*bloom+1.6*glass*(.67+ribs+.7*lum(wall));
  `,
  galleryRunner,
  galleryDust,
  galleryShade,
  leaves: `
    vec2 f=q*vec2(.048,.096);
    float wind=sin(.65*t+.58*noiseAt(f*.3))*.6;
    float shadow=cloud(f+vec2(wind,.29*wind)+.64*cloud(f*1.8+.34*t));
    float sun=smoothstep(.38,.61,shadow);
    vec3 base=paint(q);
    rgb=mix(base*.58,expose(base,tint,.87,0.),sun);
    a=radial(c)*.86;
  `,
  hallRunner: `
    // Warp and weft in the plane of the painted runner. A doubled border,
    // with the same narrow diamonds turned through both corners.
    vec3 b=paint(q);
    float u=724.*p.x, v=65.*p.y;
    float hem=min(u,724.-u), side=min(v,65.-v);
    float d=min(side,hem);
    // Fit full repeats between the corner rosettes. Both sides end on
    // the same stitch even at the centre of the cutaway.
    float period=hem>side?(724.-15.2)/54.:(65.-15.2)/4.;
    float along=max(hem,side)-7.6;
    float fuzz=softNoise(q*.76)-.5;
    float aa=clamp(.56*fwidth(d),.32,1.6);
    float thread=abs(d-7.6)+.28*fuzz;
    float stepAcross=abs(mod(along+.5*period,period)-.5*period);
    float lozenge=abs(.64*stepAcross+thread-2.4);
    float stitch=min(abs(d-3.4),abs(d-11.8));
    float goldLine=1.-smoothstep(.34-aa,.52+aa,stitch);
    float braid=1.-smoothstep(.18-aa,.46+aa,lozenge);
    float pin=1.-smoothstep(.25,.91+aa,thread+.6*stepAcross);
    float band=1.-smoothstep(4.1-aa,5.4+aa,thread);
    float worn=softNoise(vec2(.044*u,.15*v));
    float wool=smoothstep(.023,.068,b.r-b.g)*smoothstep(.38,.84,b.b/max(.01,b.g));
    // The loose slips are drawn above the cloth. Protect only the two
    // painted folds of newsprint and the toe of the shoe at this end.
    wool*=smoothstep(.21,.31,(b.r-b.g)/max(.05,b.r));
    vec2 page=q-vec2(148.,556.5);
    float topSheet=max(page.x-.33*page.y,page.y+.12*page.x);
    vec2 corner=q-vec2(132.6,562.1);
    float bottomSheet=max(corner.x+.74*corner.y,.14*corner.x-corner.y);
    wool*=smoothstep(.1,1.15,min(topSheet,bottomSheet));
    vec2 toe=q-vec2(225.3,557.9);
    wool*=smoothstep(3.6,5.2,length(vec2(.43*toe.x+.33*toe.y,.78*toe.y-.62*toe.x)));
    float dye=(.34+.62*worn+.38*fuzz)*smoothstep(0.,1.6,d);
    float path=1.-smoothstep(6.,21.,abs(v-31.+3.*sin(u*.035)));
    vec3 base=b*mix(vec3(1.),vec3(.52,.63,.75),band);
    base+=vec3(.045,.032,.021)*path*(.6+worn+fuzz);
    float gilt=max(goldLine,max(.87*braid,pin));
    rgb=mix(base,b+vec3(.36,.24,.109)*(.55+1.37*b.r),gilt);
    a=wool*dye;
  `,
  headlights: `
    vec3 b=paint(q);
    rgb=expose(b,tint,1.74,.03);
    a=headlightBeam(c,time*speed)*smoothstep(.04,.21,lum(b));
  `,
  sweep: `
    // Travel over existing scratches and polished edges only.
    vec3 base=paint(q);
    float shine=lum(base);
    float detail=clamp((shine-lum(blurPaint(q,2.8)))*3.,-.27,.49);
    float d=c.x+.32*c.y+.92*sin(t*.61+.29*sin(t*.82));
    float band=bell(d*3.)+.26*bell((d+.21)*11.);
    a=radial(c)*(.06+.93*band)*clamp(.29+detail+shine*.91,.02,1.);
    rgb=expose(base,tint,1.74,.012);
  `,
  // Narrow tube or a strip of light under a door interrupted by footsteps.
  strip: `
    // axis() runs along local Y. The two feet alternately plant, swing
    // past the other foot, and interrupt the bright seam under the door.
    float u=p.y;
    vec3 base=paint(q);
    float line=.37*bell(c.x*2.45)+.63*bell(c.x*11.);
    a=line*smoothstep(.0,.2,edge(u))*smoothstep(.02,.27,lum(base));
    rgb=expose(base,tint,1.53,.18);
    if(param>0.){
      float cut=passingFeet(u,t);
      rgb=mix(rgb,base*.19,cut);
      a=mix(a*.33,cut*bell(c.x*1.58)*fade,cut);
    }else a*=.7+.10*sin(t)+.10*softNoise(vec2(t*2.,phase));
  `,
  stairGlass,
  stairPool,
  loftSea: `
    // The sea is a painting. Light catches the ridges of dry paint as
    // the clouds pass the high windows. Keep the pigment itself still.
    vec3 base=paint(q);
    float x=q.x, h=q.y+.52*x-512.;
    float water=smoothstep(0.,4.,h)*(1.-smoothstep(36.,40.,h));
    // The blue-grey paint stops at a torn edge above the pale grid.
    float ink=smoothstep(-.006,.031,base.b-base.r)*(1.-smoothstep(.33,.44,lum(base)));
    float edgeLight=lum(base)-lum(blurPaint(q,3.2));
    float ridges=smoothstep(-.008,.035,edgeLight);
    float swell=.9*sin(.062*x+t*.61)+.56*sin(.146*x-t*.74);
    vec2 brush=vec2(x*.068,h*.68+swell);
    float fleck=softNoise(brush+vec2(.29*t,-.32*t));
    float line=softNoise(brush*vec2(2.4,1.86)+vec2(-t*.53,.24*t));
    float wave=.5+.5*cos(h*1.42+swell*1.1-t*1.47+fleck);
    float shards=smoothstep(.48,.88,.59*fleck+.41*line);
    float path=bell((x-389.-22.*sin(.43*t)-7.*swell)/(18.+h*.67));
    float cloudBreak=.8+.2*sin(.78*t+.022*x);
    float gold=path*(.21+.82*shards+.25*wave)*cloudBreak;
    float roll=(.19+.81*ridges)*(.35+.65*wave);
    float crest=shards*roll;
    vec3 colour=mix(vec3(.48,.82,1.),tint,smoothstep(.07,.65,gold));
    rgb=expose(base,colour,1.85,.22);
    a=water*ink*fade*(gold*(.36+roll)+.46*crest);
  `,
  rain: `
    ${drivenRain}
    // Refraction is limited to the meniscus on a closed pane.
    vec2 st=q/vec2(10.,58.);
    float r=hash(floor(st.x)*2.57);
    float age=t*(.092+.113*r)+r*19.;
    st.y-=age-.072*sin(6.283*age);
    vec2 b=fract(st)-vec2(.18+.64*noiseAt(floor(st)),.63);
    b.x+=.046*sin(q.y*.3+r*11.);
    vec2 bead=b*vec2(12.,39.);
    float w=bell(length(bead));
    float trail=bell(b.x*35.)*bell((b.y+.14)*6.)*step(b.y,0.);
    float gleam=bell(length(bead-vec2(.22,.39))*2.1);
    vec3 refractColor=paint(q+clamp(bead,-1.,1.)*1.45);
    vec3 glass=mix(base,refractColor,w)+tint*(.56*gleam+.14*trail+.63*rain);
    #ifdef EAST_RAIN
    // Keep the transom, the meeting rail and the latch out of the rain.
    float x=q.x-685.;
    float h=q.y-.405*x-42.5;
    float frame=min(abs(h)-1.75,abs(x-40.4)-2.05);
    float paneMask=smoothstep(0.,.68,frame)*(1.-smoothstep(62.,63.6,x));
    paneMask*=1.-bell((x-37.9)/1.15)*bell((h-34.)/3.2);
    // Water gathers in vertical furrows in the misted glass. A run
    // clears a dark channel and picks up sky along its lower edge.
    vec2 lane=vec2(.128*x,.016*h);
    float seed=hash(floor(lane.x)+22.);
    float speedDown=.14+.19*seed;
    float cycle=seed*13.+speedDown*time;
    float down=fract(lane.y-cycle+.064*sin(cycle*6.283))-.58;
    float lip=fract(lane.x)-.5+.16*sin(seed*31.+.087*h)+.035*sin(.52*h);
    float channel=bell((down+.14)*4.5)*(1.-smoothstep(0.,.04,down));
    float tail=channel*bell(lip*15.);
    float rim=channel*bell((lip-.069)*34.);
    float scale=1.04+.78*hash(seed*51.);
    float drop=bell(length(vec2(10.*lip,42.*down))*scale);
    float spark=bell(length(vec2(23.*(lip-.024),110.*(down-.012))));
    float sky=bell((h-10.)/29.)*(.52+.58*noiseAt(vec2(.72*x,.019*h)));
    glass=expose(glass,tint,param*sky,.087);
    glass*=1.-.35*tail-.51*drop;
    glass+=tint*(.22*rim+.12*drop+.72*spark)*(.59+.76*param);
    // The near corner of the right transom disappears behind the return wall.
    paneMask*=1.-smoothstep(0.,1.,x-60.)*bell((h+13.)/4.5);
    fade*=paneMask;
    #endif
    #ifdef RELAY_RAIN
    // The same storm lights the observation windows downstairs.
    // Short trails catch the skylight and bleed a little beacon red.
    float beacon=smoothstep(.09,.38,base.r-base.b);
    glass+=vec3(.72,.12,.05)*beacon*(.35*w+.71*trail);
    glass=expose(glass,tint,param*(.53+.69*rain+.34*trail),.074);
    #endif
    rgb=glass;
    a=fade*smoothstep(.025,.21,lum(blurPaint(q,2.)));
  `,
  vapor: `
    #ifdef RISER_JET
    // Start at the joint behind the upright. The jet spreads out and
    // slows as it crosses the painted cloud towards the tank.
    vec2 offset=q-vec2(571.,525.);
    float travel=dot(offset,vec2(.5,-.866));
    float s=max(travel,0.);
    float across=dot(offset,vec2(.866,.5));
    float pressure=clamp(amount/.55,0.,1.);
    float reach=mix(68.,114.,pressure);
    float spread=smoothstep(2.,48.,s);
    float front=s*(.021+.00029*s)-.94*t;
    float fold=sin(front*4.7+1.7*softNoise(vec2(.067*s,t*.44)));
    float arc=across+spread*(3.2*fold+4.-.15*max(0.,s-43.));
    vec2 flow=vec2(arc*.055,front);
    vec2 eddy=vec2(cloud(flow+vec2(0.,2.)),cloud(flow*.83+vec2(3.,-.19*t)))-.5;
    vec2 curl=flow+eddy*.93;
    float roll=cloud(1.68*curl);
    float lace=cloud(4.3*curl+eddy*1.26+vec2(.23*t,0.));
    float width=1.14+.39*min(s,39.)+.12*max(0.,s-39.);
    float v=arc/width+eddy.x*(.65+1.85*spread);
    // Curl a cooler fringe around each rising pocket. Break up the
    // underside before the steam thins into the dark curve of the tank.
    float pocket=front*4.86+1.56*eddy.y+1.07*v*v;
    float body=.52*roll+.31*lace+.17*(.5+.5*sin(pocket));
    float density=smoothstep(.22,.77,body);
    float rim=bell((abs(v)-.63+.19*cos(pocket)+.47*eddy.y)*3.1);
    float spray=bell(v*1.92)*(1.-smoothstep(4.,21.,s));
    float mist=(.79*bell(v)+.33*rim)*density;
    float end=1.-smoothstep(.47*reach,reach,s+13.*eddy.y);
    float openPipe=smoothstep(0.,2.5,travel)*smoothstep(569.,572.,q.x);
    vec3 ash=mix(vec3(.39,.41,.47),tint,.05+.75*density);
    rgb=mix(ash,vec3(.98,.81,.67),.41*bell(s*.049));
    a=fade*openPipe*end*(.44*spray+.9*mist);
    #else
    float h=1.-p.y;
    float drift=h*(param+.28*sin(.83*t+4.1*h+phase));
    vec2 z=vec2(c.x*2.16-drift,p.y*3.6+.81*t);
    vec2 curl=vec2(cloud(z*1.17+phase),cloud(z*.93-t*.12+9.2))-.5;
    float billow=cloud(z*1.82+curl*2.8+vec2(.13*t,0.));
    float vapor=cloud(z*3.7+curl*4.5-t*.23);
    float v=(c.x-drift+curl.x*(.32+1.37*h))/(.064+.61*h);
    float wisp=bell((v+.37*sin(z.y*3.+v+.18*t))*2.1);
    float fall=smoothstep(.0,.07,h)*(1.-smoothstep(.37,1.,h));
    float body=smoothstep(.29,.86,.73*billow+.27*vapor);
    a=(.59*bell(v)+.41*wisp)*fall*body*(.49+.28*softNoise(vec2(t,phase)))*fade;
    rgb=mix(tint,blurPaint(q,3.5),.19);
    #endif
  `,
  boilerTile: `
    vec3 base=paint(q);
    // Let the warm tile and its chipped edges pick up the light. Keep the
    // blue ironwork, grout and the gap below the door in silhouette.
    float stone=smoothstep(.012,.118,base.r-base.b)*smoothstep(.1,.33,lum(base));
    float chips=lum(base)-lum(blurPaint(q,2.6));
    // The sill runs beyond the walkable floor, behind the iron rail.
    float sill=smoothstep(0.,9.,q.y-544.+.45*(q.x-230.));
    vec2 d=(q-vec2(257.,554.))*vec2(1.,2.35);
    float r=length(d)+3.2*(softNoise(q*.58)-.5);
    float edgeLight=1.-smoothstep(17.,51.,r);
    float air=softNoise(q*.052+vec2(.23,-.14)*t);
    float light=.5+.49*air+2.15*chips+.26*bell(r*.051);
    // The shadow opens away from the bulb on the same plane as the pool.
    vec2 foot=(contactPoint-vec2(274.,550.))*vec2(1.,2.35);
    vec2 v=(q-contactPoint)*vec2(1.,2.35);
    float along=clamp(dot(v,foot)/(1.+dot(foot,foot)),0.,.85);
    float shade=bell(length(v-along*foot)/(10.+7.*along))*param;
    rgb=expose(base,tint,1.38*max(light,0.),.04);
    a=fade*sill*stone*edgeLight*(1.-shade);
  `,
  firebed: `
    vec3 base=paint(q);
    // Mirror the left grate in the puddle and break it up along the waterline.
    float pool=param;
    vec2 fire=mix(q,vec2(q.x-1.,1231.-q.y),pool);
    float heat=softNoise(vec2(t*3.5,17.))-.5;
    float rise=cloud(fire*vec2(.13,.064)+vec2(0.,t*3.12));
    float fine=softNoise(fire*vec2(.27,.12)+vec2(t*.26,t*7.1));
    float flicker=3.2*(rise-.5)+1.28*(fine-.5)+.9*heat;
    float hot=smoothstep(.68,.98,base.r)*smoothstep(.31,.57,base.g);
    float wet=smoothstep(.29,.81,base.r-base.b);
    float band=softNoise(q*vec2(.11,1.39)+vec2(.27*t,.62*t));
    float mask=mix(hot,wet,pool);
    vec2 drift=vec2(1.3*(fine-.5),1.6*(rise-.5));
    vec3 warp=paint(q+drift*mask*mix(1.,.43,pool));
    float pulse=mix(flicker,.91*heat+.64*(band-.5)+.38*flicker,pool);
    vec3 low=warp*vec3(.96,.62,.38);
    vec3 high=expose(warp,tint,3.1,.48);
    rgb=mix(low,high,smoothstep(-.96,1.1,pulse));
    a=fade*mask*mix(.81,.58,pool);
  `,
  flame: `
    float h=1.-p.y;
    float flicker=softNoise(vec2(t*2.,phase));
    float height=.71+.31*flicker;
    float u=h/height;
    float draft=cloud(vec2(c.x*1.2,p.y*3.+t*2.5));
    float x=c.x+h*(.24*sin(2.76*t)+.76*(draft-.5));
    float wall=bell(x/(.032+.47*max(.0,1.-u)))*smoothstep(.01,.19,h)*(1.-smoothstep(.69,1.,u));
    float heart=bell(x*6.)*bell((h-.23)*6.1);
    a=fade*(wall*1.25+.18*bell(length(c)*1.33));
    rgb=mix(tint,vec3(1.,.91,.59),smoothstep(.21,.89,wall));
    rgb=mix(rgb,vec3(1.,.976,.85),heart);
  `,
  bathReturn: `
    // Unfold each vertical face onto the waterline. The shallows at the
    // beach entrance have shorter ripples than the main swimming pool.
    float rise=58.*(1.-p.y);
    vec2 at=q+vec2(0.,rise);
    float wave=reflectedWave(at*2.62,1.72*rise,t);
    vec3 tile=paint(q);
    float enamel=smoothstep(.055,.25,lum(tile));
    float column=step(140.,q.x);
    float reach=1.-smoothstep(4.,mix(35.,54.-8.*column,step(80.,q.x)),rise);
    float glaze=clamp(.78+3.6*(lum(tile)-lum(blurPaint(q,1.9))),.17,1.);
    vec3 sun=mix(tint,vec3(.82,1.,.84),column);
    rgb=mix(vec3(.47,.91,.95),sun,step(80.,q.x)*(1.-step(159.4,q.x)));
    a=wave*reach*enamel*glaze*mix(.57,.86,step(80.,q.x));
  `,
  // Local animated refraction. Coordinates outside the traced basin never move.
  water: `
    // Gravity waves have independent directions, wavelengths and phase
    // velocities. Derive slopes at two scales and warp the reflected image.
    vec2 v=q*vec2(.082,.187);
    vec2 disp=texture2D(grain,(v*.18+vec2(.12*t,-.2*t))/128.).rg-.5;
    vec2 z=v+disp*1.17;
    vec4 phi=vec4(.62*z.x+z.y,-.93*z.x+1.28*z.y,1.09*z.x+2.68*z.y,-.83*z.x+4.7*z.y)
       +t*vec4(1.48,-1.85,2.73,-3.42);
    vec4 slope=cos(phi);
    vec2 n=vec2(dot(slope,vec4(.24,-.18,.099,-.045)),dot(slope,vec4(.36,.23,.16,.11)));
    float grainWave=softNoise(z*2.2+vec2(t*.4,t*.72))-.5;
    n.y+=.16*grainWave;
    vec3 still=paint(q);
    vec3 reflected=paint(q+vec2(2.36,3.15)*n*param);
    float edgeLight=lum(blurPaint(q,3.9));
    float mirror=.48+.47*smoothstep(.17,.71,edgeLight);
    vec3 surface=mix(still,reflected,mirror);
    float caustic=bell(7.1*(.54*sin(phi.x)+.41*sin(phi.y)+.25*sin(phi.z)+.15*sin(phi.w)-.81));
    float glint=smoothstep(.4,.76,n.y+.26*grainWave)*smoothstep(.24,.82,edgeLight);
    rgb=surface*(1.+n.y*.085)+tint*(.068*caustic+.29*glint)*min(param,1.);
    #ifdef BEACH_ARCH
      vec2 bed=2.62*q*vec2(.053,.125)+.84*disp;
      float arc=basinFocus(bed,t,.14);
      float reach=1.-smoothstep(11.,34.,length((q-vec2(119.,176.))*vec2(1.,1.69)));
      float depth=.29+.71*smoothstep(.08,.43,edgeLight);
      rgb=expose(rgb,vec3(1.,.85,.54),1.84*arc*reach*depth,.25);
    #endif
    #ifdef GATE_LIGHT
      float depth=q.y-gateSill(q.x);
      if(depth>0.){
        vec2 source=vec2(q.x,q.y-2.*depth);
        // Fine cross-ripples break the long bars between the larger swells.
        float broken=softNoise(q*vec2(.19,.73)+vec2(t*.48,-t*1.18))-.5;
        source+=(vec2(3.8,6.)*n+vec2(3.55,6.1)*broken)*smoothstep(0.,24.,depth);
        float stripe=gateBeam(source,blurPaint(source,1.51));
        float chop=smoothstep(.05,.72,n.y+grainWave*.43);
        float reach=1.-smoothstep(23.,57.,depth);
        rgb=expose(rgb,tint,stripe*(.51+1.05*chop+.75*broken)*reach,.24);
      }
    #endif
    ${tankReflection}
    #ifdef FLOOD_EDGE
      ${alarmReflection}
      // A broken, shallow ridge against each submerged leg. The water
      // stencil leaves the far arc hidden behind the cloth.
      for(int i=0;i<2;i++){
        vec2 gap=(q-ankles[i].xy)*vec2(1.,2.35);
        if(ankles[i].z>0. && dot(gap,gap)<98.){
          float distanceToLeg=length(gap);
          float edge=distanceToLeg-2.61+.18*sin(1.46*q.x+t)+.17*cos(2.3*q.y-2.*t);
          float arc=.63+.37*sin(q.x*1.16-q.y*1.45+t);
          float foam=bell(1.78*edge)*(.59+.32*arc)+.24*bell(1.4*(edge-1.82-.43*sin(t)));
          float glimmer=foam*(1.21+.41*gap.y/max(1.,distanceToLeg))*ankles[i].z;
          rgb*=1.-.33*bell(1.9*(edge-.82))*ankles[i].z;
          rgb+=vec3(.27,.36,.39)*glimmer*arc;
        }
      }
    #endif
    #ifdef INDOOR_POOL
      // Light focuses in narrow, broken arcs where two families of
      // refracted waves converge. Foreshorten them in the floor plane.
      vec2 bed=q*vec2(.053,.125)+.64*disp;
      float focus=basinFocus(bed,t,.14);
      // Preserve the dark column reflections and the white window panes.
      float depthLight=smoothstep(.20,.56,edgeLight)*(1.-smoothstep(.69,.97,edgeLight));
      float sun=depthLight*(.48+.52*clamp(.5+2.*grainWave,0.,1.));
      rgb=expose(rgb,tint,focus*sun*1.26,.29);
      rgb*=1.-.061*sun*(1.-focus);
    #endif
    a=.98;
  `,
  showerTray: `
    // A last bead swells on the lip and falls into the thin film below.
    float sec=mod(t,3.16);
    float grow=smoothstep(.13,1.07,sec);
    float fall=clamp((sec-1.07)/.46,0.,1.);
    float age=sec-1.53;
    vec2 end=vec2(162.5,555.88+1.12*grow+130.*fall*fall);
    vec2 tip=q-end;
    float rad=length(tip/vec2(.85,1.1+2.68*fall));
    float bead=(1.-smoothstep(.62,1.52,rad))*grow*(1.-step(0.,age));
    float waterline=bell((rad-.7)*3.2);
    rgb=tint*(.26+.41*waterline+.54*bell(3.6*(tip.x+.29)));
    a=bead;
    if(q.y>654.){
      // Follow the pitched tray, stopping short of the raised tile border.
      vec2 d=q-vec2(144.,685.5);
      float lip=max(abs(d.y+.645*d.x)-30.2,abs(d.y-.54*d.x)-28.);
      float grit=softNoise(q*.53);
      float puddle=lip+3.8*softNoise(q*.15)+.98*grit;
      float wet=1.-smoothstep(-2.,.1,puddle);
      vec2 drain=(q-vec2(159.8,678.85))*vec2(1.,2.08);
      float hole=smoothstep(4.18,5.18,length(drain));
      // Two wave fronts travel through the reflected lights and break at the wall.
      vec2 v=(q-vec2(162.5,687.))*vec2(1.,1./.425);
      float r=length(v);
      float front=r-42.*max(age,0.)+.48*grit+.56*sin(.29*v.x+.14*v.y);
      float power=smoothstep(0.,.07,age)*(1.-smoothstep(.18,1.29,age));
      float wave=power*(bell(front*.83)-.72*bell((front+1.86)*.92)+.48*bell((front+4.2)*.74));
      float recoil=bell((age-.135)*14.)*bell(r*.78);
      float ripple=sin(q.y*2.2+grit+.52*sin(t*2.1+q.x*.2));
      vec2 bend=vec2(.68*grit,.27*ripple)+3.1*wave*v/max(r,1.);
      vec2 mirror=d+bend;
      float wall=mirror.y-.53*mirror.x;
      float strip=bell((wall+13.)*.099);
      float pools=bell((mirror.x+27.)*.105)+.86*bell((mirror.x-5.)*.098);
      float bulbs=bell((mirror.x+27.)*.31)+.91*bell((mirror.x-5.)*.29);
      vec3 base=paint(q+bend*.48);
      vec3 pool=base*vec3(.58,.69,.76)+tint*(.042+.084*strip+.013*ripple);
      pool+=vec3(1.,.74,.45)*(.19*pools+.23*bulbs)*bell((mirror.y+.49*mirror.x-1.)*.107);
      pool+=tint*((.118+.13*grit)*wave+.45*recoil+.16*bell((puddle+1.04)*1.7));
      // Leave the strainer dark, with a narrow bevel on the lamp side.
      float rim=bell(3.4*(length(drain)-4.7));
      pool+=vec3(.55,.41,.29)*rim*bell((drain.x+2.8)*.51);
      rgb=mix(pool,rgb,bead);
      a=max(a,wet*hole);
    }
  `,
  lockerGlass: `
    // Match the ceiling drip, then carry its front into the reflected doorway.
    float seconds=fract(t/3.6)*3.6;
    vec2 delta=(q-vec2(770.,604.))*vec2(1.,1./.425);
    float r=length(delta);
    float radius=25.11*sqrt(seconds/1.21)+max(0.,seconds-.42)*36.;
    float v=r-radius+.36*sin(q.x*.73+t);
    float energy=smoothstep(.37,.86,seconds)*(1.-smoothstep(1.12,2.64,seconds));
    float wave=(bell(.45*v)-.65*bell(.52*(v+2.5))+.53*bell(.67*(v+6.)))*energy;
    float drift=sin(.22*q.x-.61*t)+sin(.18*q.y+.27*t);
    float ripple=sin(q.y*.54+t*1.63+.052*q.x+drift)+.59*sin(q.y*1.98-t*2.31+.16*q.x+drift);
    vec2 offset=vec2(1.18*ripple,.52*sin(1.3*q.y+t))+delta/max(r,1.)*wave*5.;
    vec3 light=paint(q+offset);
    float aperture=smoothstep(744.,766.,q.x)*(1.-smoothstep(782.,788.,q.x));
    float reflected=(.057+.046*ripple)*aperture;
    rgb=light*(1.+reflected)+tint*(.15*wave+.003*ripple);
    a=smoothstep(717.,731.,q.x)*(1.-smoothstep(790.,802.,q.x))*smoothstep(531.,550.,q.y)*(1.-smoothstep(594.,603.,q.y));
  `,
  // Two short, uneven wave fronts. The tile beneath the toe bends
  // under the leading wave. The heel leaves a broken white edge.
  shoeWake: `
    float age=clamp(t,0.,1.);
    float r=length(c);
    vec2 dir=c/max(.001,r);
    float arc=dir.x*dir.y;
    float wobble=.014*sin(q.x*.87+q.y*1.41+age*5.)+.021*arc;
    float d=r-(.11+.83*(1.-pow(1.-age,1.67)))+wobble;
    float crest=bell(31.*d)+.58*bell(41.*(d+.19));
    float trough=bell(25.*(d-.066))+.48*bell(37.*(d+.125));
    float broken=.69+.31*sin(q.x*1.39-q.y*.69+arc*9.);
    float lip=bell(20.*(d+.042))*smoothstep(.3,.68,broken)*(1.-smoothstep(.06,.33,age));
    #ifdef STORAGE_WAKE
      // The toe drives two short shoulders of water to either side.
      // Each wake keeps the heading at contact as the porter turns.
      vec2 along=floodKick.xy;
      float front=dot(dir,along);
      float wings=bell((front-.45)*2.38);
      float fan=.19+.81*wings;
      float push=(1.-smoothstep(.05,.34,age))*floodKick.z;
      float surge=r-(.14+age*.83+.046*front+.04*wings)+wobble;
      lip+=push*fan*(.84*bell(surge*29.)+.4*bell((surge+.092)*33.))*(.54+.68*broken);
      trough+=push*fan*.69*bell((surge-.052)*28.);
      // Beads leave the lip in short parabolic arcs, each sending out
      // a second fine ring where it comes back down.
      if(age<.46 && r<.99){
        vec2 side=vec2(along.y,-along.x);
        for(int i=0;i<6;i++){
          float seed=hash(floodKick.w+float(i)*.93);
          float spread=hash(floodKick.w*2.4+float(i)*4.3);
          float end=.184+seed*.129;
          float u=clamp((age-.024)/end,0.,1.);
          float lateral=mod(float(i),2.)*2.-1.;
          vec2 ray=side*lateral*(.69+.29*seed)+along*(.56-.81*spread);
          vec2 gap=c-ray*(.17+(.33+.24*spread)*u);
          float air=4.*u*(1.-u);
          gap.y+=air*(.18+.26*seed)*floodKick.z;
          float dotSize=length(gap*vec2(1.,.57+.21*air));
          float after=age-.024-end;
          float drop=bell((31.+14.*spread)*dotSize)*(1.-smoothstep(-.01,.02,after));
          float hit=bell((length(gap)-after*1.17)*52.)*smoothstep(0.,.023,after)*(1.-smoothstep(.022,.117,after));
          lip+=floodKick.z*((1.48+1.19*seed)*drop+.93*hit);
        }
      }
    #endif
    float ink=crest+trough+lip;
    vec3 b=paint(q+dir*vec2(2.8,1.2)*(crest-trough));
    vec3 foam=expose(b,tint,2.7,.42);
    rgb=mix(.36*b,foam,(crest+lip)/max(.001,ink));
    a=ink*(.65+.35*broken)*(.78+.42*dir.y)*smoothstep(0.,.055,age)
      *(1.-smoothstep(.12,.94,age))*(1.-smoothstep(.89,1.,r));
  `,
  // From the mossy finial to the garden pool. Each ribbon follows the
  // painted lip and breaks up as it accelerates towards the next bowl.
  gardenFloor,
  gardenFountain: `
    float shine=0., dark=0., wash=0.;
    vec2 drift=vec2(0.);
    // Keep the spreading wake inside the stone rim and clear of the plinth.
    vec2 pool=(q-vec2(402.,549.2))/vec2(35.,19.5);
    vec2 foot=(q-vec2(401.7,544.))/vec2(17.4,10.6);
    float water=(1.-smoothstep(.84,1.,length(pool)))*smoothstep(.95,1.12,length(foot));
    // The foreground moss hangs over the water on both sides.
    water*=1.-smoothstep(566.,569.,q.y+.29*abs(q.x-400.));
    vec2 slope=vec2(0.);
    for (int i=0;i<6;i++) {
      vec4 ends=i==0?vec4(400.7,524.2,397.6,533.25):
                i==1?vec4(404.93,526.08,406.6,532.59):
                i==2?vec4(396.45,536.1,394.35,545.15):
                i==3?vec4(404.1,537.42,405.18,547.5):
                i==4?vec4(389.12,549.33,386.7,557.6):
                     vec4(409.4,551.28,410.95,560.25);
      vec2 d=q-ends.zw;
      vec2 plane=d*vec2(1.,2.14);
      float seed=1.77*float(i);
      float wave=fract(.91*t+seed);
      if(i>=4 && water>0.){
        // Continue the impact ring past its first cycle. Break the
        // caustic into short glints where the two wave trains meet.
        float dist=length(plane);
        float phase=6.283*((dist-.58)/5.82-wave);
        float swell=smoothstep(1.9,5.,dist)*(1.-smoothstep(9.,23.,dist));
        float tilt=sin(phase+1.57+.34*sin(plane.x*.74+plane.y*.26+t*1.8));
        slope+=plane/(dist+.01)*tilt*swell;
      }
      if(abs(d.x)>8.5||d.y>4.||d.y< -11.) continue;
      float age=clamp((q.y-ends.y)/(ends.w-ends.y),0.,1.);
      float v=sqrt(age+.025)-.158;
      float pulse=t*(11.7+.31*float(i))+seed;
      float current=v*19.-pulse;
      float x=q.x-mix(ends.x,ends.z,1.17*v)+.084*sin(current);
      float breadth=(i==3?1.25:i<2?.54:.84)*(1.-.36*age)*(.86+.28*sin(t*3.4+seed)+.13*sin(current));
      float bank=1.-smoothstep(.82,1.14,age);
      bank*=smoothstep(-.24,.16,q.y-ends.y)*(1.-smoothstep(-.12,.25,d.y));
      float light=.54+.25*sin(current+x*6.)+.21*sin(1.89*current-x*11.+seed);
      float density=(i==1?.53:i==4?.69:1.)*(.72+.28*sin(1.3*current+seed+x*2.));
      float body=bank*bell(x/breadth)*density;
      float thread=bank*density*(bell((x+.54*breadth)*5.)+.8*bell((x-.77*breadth)*6.));
      shine+=body*(.19+.42*light)+thread*(.18+.47*light);
      dark+=bank*.29*bell((x-.22)*3.);
      drift+=body*vec2(.62*sin(current),-.74);
      // Ground each fall with a flicker at the impact and a shallow ring.
      float radius=length(plane);
      float r=radius-mix(.58,i<2?2.43:i<4?3.75:6.4,wave);
      float gain=(1.-wave)*smoothstep(0.,.11,wave);
      float foam=bell(radius*.65)*(.56+.27*sin(4.*d.x-pulse)+.16*cos(pulse*1.74+d.y*6.));
      float hop=fract(3.5*t+seed);
      vec2 bead=d-vec2(2.2*(i%2==0?-1.:1.)*hop,-4.7*hop*(1.-hop));
      foam+=.78*bell(length(bead)*4.6)*(1.-hop);
      shine+=foam+.56*gain*bell(4.*r);
      dark+=.38*gain*bell(3.9*(r+.41));
      wash+=body*.31+foam*.52;
      drift+=gain*bell(2.*r)*plane/(radius+.12);
    }
    if(water>0.){
      float grainLight=softNoise(q*vec2(.74,1.4)+slope*.4);
      float gain=water*(.22+.78*grainLight);
      float glint=abs(dot(slope,vec2(.53,.85)));
      drift+=slope*vec2(1.25,.58)*gain;
      shine+=smoothstep(.58,1.21,glint)*.48*gain;
      dark+=max(0.,-slope.y)*gain*.32;
      wash+=.21*gain;
    }
    vec3 base=paint(q+drift);
    rgb=mix(base,vec3(.43,.62,.52),min(.54,wash));
    rgb=mix(rgb,vec3(.035,.086,.069),min(.48,dark));
    rgb=mix(rgb,tint,min(.93,shine));
    a=fade*min(1.,2.15*(shine+dark+wash));
  `,
  ring: `
    float r=length(c);
    float age=fract(t);
    float radius=1.-pow(1.-age,1.53);
    float d=r-radius+.009*sin(q.x*1.19+t*4.);
    float crest=bell(46.*d)+.49*bell(57.*(d+.13));
    float trough=bell(37.*(d-.047))+.32*bell(52.*(d+.078));
    vec3 b=paint(q);
    rgb=mix(b*.44,expose(b,tint,2.1,.27),crest/(crest+trough+.01));
    a=(crest+trough)*smoothstep(.0,.12,age)*pow(1.-age,1.36)
      *(.63+.37*sin(atan(c.y,c.x+.0001)*2.+phase))*fade;
  `,
  cycleDial: `
    // One Bakelite timer and a pair of pilot lenses per stack.
    // The upper row runs on the first three, the lower on two and four.
    vec2 d=c*vec2(12.,8.);
    float n=floor((q.x-370.)/41.5);
    float aa=clamp(.46*fwidth(d.x),.13,.94);
    vec2 u=(d+vec2(4.2,0.))*vec2(1.12,.89);
    float r=length(u);
    float angle=atan(u.x,-u.y+.0001);
    float ticks=cos(16.*angle)*(1.-smoothstep(.34,.91,aa));
    float shine=.5+.5*cos(angle+.7);
    vec3 brass=mix(vec3(.25,.15,.089),vec3(.92,.78,.51),shine);
    brass*=.66+param;
    vec3 face=vec3(.076,.102,.102)+.036*cos(angle);
    face+=tint*bell((r-3.7)*2.)*(.16+.49*smoothstep(.32,.9,ticks));
    float hand=angle-(.077*t+1.41*n-1.);
    face+=vec3(1.,.66,.28)*bell(sin(hand)*r/(.29+aa))*smoothstep(.3,1.5,cos(hand)*r);
    face=mix(face,brass,1.-smoothstep(.52,.97+aa,r));
    vec3 dial=mix(face,brass,smoothstep(4.14-aa,4.47+aa,r));
    dial*=1.-.69*smoothstep(5.-aa,5.35+aa,r);
    vec3 steel=paint(q);
    rgb=mix(steel,dial,1.-smoothstep(5.62-aa,5.62+aa,r));
    vec2 v=vec2((d.x-5.3)*1.23,(abs(d.y)-3.1)*.96);
    float lens=length(v);
    float lit=d.y<0.?1.-step(2.5,n):mod(n,2.);
    vec3 light=d.y<0.?vec3(1.,.53,.14):vec3(.36,.94,.83);
    vec3 glass=mix(light*.24,light+.155,lit)*(1.-.54*smoothstep(.55,1.83,lens));
    glass+=.41*bell(1.8*length(v+vec2(.46,.5)));
    vec3 socket=mix(glass,brass*.76,smoothstep(1.43-aa,1.6+aa,lens));
    rgb=mix(rgb,socket,1.-smoothstep(2.2-aa,2.2+aa,lens));
    rgb+=.28*light*lit*bell(lens*.4)*smoothstep(0.,1.7,abs(d.y));
    a=fade*max(1.-smoothstep(5.65,6.4,r),1.-smoothstep(2.2,4.,lens));
  `,
  dryerLights: `
    // Work along each tube, then down across the brushed steel.
    vec2 lamp=(q.x-481.)+.67*(q.y-260.)<0.?vec2(412.3,211.6):vec2(549.5,309.5);
    vec2 d=q-lamp;
    float v=d.y-.676*d.x;
    float span=abs(d.x+.46*v);
    float end=max(0.,span-27.4);
    float core=bell(v*.67)*bell(end*.82);
    float glow=bell(v*.087)*bell(end*.059);
    float cone=bell(v*.019)*bell(end*.037)*smoothstep(-4.,17.,v);
    float lip=q.y-.667*(q.x-371.)-215.;
    float wall=1.-smoothstep(551.,577.,q.x);
    float top=(1.-smoothstep(-2.,1.,lip))*wall;
    // The dark plug and the cup interrupt the bright top edge.
    float plug=(1.-smoothstep(12.,19.,abs(q.x-446.)))*(1.-smoothstep(10.,21.,abs(lip+11.)));
    cone*=1.-.74*plug;
    float edgeLight=bell(lip*1.13)*smoothstep(369.,375.,q.x)*(1.-smoothstep(533.,538.,q.x));
    vec3 b=paint(q);
    float brush=softNoise(q*vec2(1.63,.42));
    float light=cone*(.39+.48*top+.29*brush)+glow*.71+edgeLight*cone*2.3;
    rgb=expose(b,tint,1.67*light+.4,.1+.13*glow);
    rgb=mix(rgb,vec3(.96,1.,1.),core);
    a=fade*param*min(3.,core*3.+glow*1.83+cone*2.6);
  `,
  extractor: `
    // Four bent blades sit behind the wire. Keep the stationary painted hub and rim.
    float r=length(c);
    float theta=atan(c.y,c.x+.0001);
    float turn=t+.09*sin(1.34*t);
    float fold=4.*(theta-turn+.86*r);
    float aa=clamp(4.*length(fwidth(c))/max(.26,r),.08,1.25);
    float blade=smoothstep(-aa,aa,cos(fold)+.22-.54*r);
    float lip=bell((cos(fold)-.38)/(.19+.54*aa))*smoothstep(-.2,.24,sin(fold));
    vec3 base=paint(q);
    float cage=1.-smoothstep(.2,.36,lum(base));
    float lamp=.49+.41*dot(c,normalize(vec2(sign(speed),-1.)));
    rgb=base*(.74+.31*blade)+tint*lamp*(.085*blade+.132*lip);
    a=cage*smoothstep(.247,.36,r)*(1.-smoothstep(.76,.93,r));
  `,
  drum: `
    // Orthogonal coordinates turn with the load. The surface stays level
    // in the painting as the port is skewed in either laundry.
    float r=length(c);
    mat2 toPaint=mat2(dFdx(q),dFdy(q))*inverse(mat2(dFdx(c),dFdy(c)));
    float turn=t*1.72;
    float angle=turn+.46*sin(turn);
    mat2 rot=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
    // A pale towel climbs the wall and drops into the darker bundle.
    // Keep its double border attached to the stretched edge of the fold.
    float rise=sin(turn+.62*sin(turn));
    float lift=.24-.26*rise;
    vec2 load=c-vec2(.12*cos(turn),lift*(1.-smoothstep(.16,.85,r)));
    vec2 fold=rot*load;
    vec3 base=paint(q);
    vec2 at=fold*min(1.,.82/max(.01,length(fold)));
    #ifdef THROUGH_DOOR
      // Only the folds just inside the left porthole are visible in
      // the corridor painting. Keep the bright doorpost out of the wash.
      vec3 cloth=paint(vec2(565.05,117.8)+vec2(1.94*at.x,4.1*at.y+1.2*at.x));
    #else
      vec3 cloth=paint(q+toPaint*(at-c));
    #endif
    float crease=softNoise(fold*5.3+phase);
    float bend=fold.y+.16*sin(fold.x*5.+turn*.64)+.17*fold.x+.09*(crease-.5);
    float pleat=fold.x+.09*sin(7.*fold.y+turn)+.12*rise;
    float hem=bend+.13+.19*sin(turn+.7)+.23*bell(pleat*6.7);
    float ridge=bell((pleat-.118)*10.)-.92*bell(pleat*11.);
    float tuck=sin(14.*bend+1.7*sin(fold.x*4.8+angle));
    vec3 dye=mix(vec3(.12,.35,.42),vec3(.61,.17,.073),smoothstep(-.08,.31,sin(phase*2.)));
    float fill=smoothstep(-.62,.16,c.y+.28*sin(turn)*c.x+.23*crease);
    // A folded corner rides up the wall. The two woven lines turn back
    // at the corner and fall behind the forward fold as the sheet slips.
    vec2 uv=vec2(pleat+.18*sin(2.*turn),bend+.17*sin(turn+.7));
    float corner=uv.y+.25-.67*length(vec2(uv.x-.07,.084));
    float border=min(hem,corner);
    float pixel=clamp(fwidth(border)*.58,.018,.082);
    float cover=smoothstep(-pixel,pixel,border);
    float weave=bell((border-.083)/(.022+pixel))+.83*bell((border-.175)/(.014+pixel));
    float rolled=bell((border-.017)*26.);
    float seam=bell((border+.055)*12.);
    float gather=sin(18.*bend+2.2*sin(5.2*pleat+turn)+3.1*crease);
    float thread=noiseAt(fold*24.)-.5;
    float light=.77+.18*gather+.29*ridge+.26*rolled+.15*thread;
    vec3 deep=dye*(.39+.28*crease+.14*tuck);
    vec3 linen=mix(vec3(.89,.82,.66),dye,min(1.,weave))*light;
    vec3 wet=cloth*.34+mix(deep,linen,cover)*(.24+.52*fill);
    wet*=1.-.62*seam;
    // Wash and foam follow the falling edge, under a fixed pane.
    float level=(toPaint*c).y/length(toPaint[1]);
    float wave=level-.37+.055*rise+.147*sin(phase*7.2)+.104*sin(3.44*t+c.x*3.)+.13*c.x*cos(turn);
    vec2 current=vec2(c.x+.43*cos(turn),wave+.26*t);
    float suds=softNoise(current*vec2(7.6,12.));
    // A scalloped lip crosses the bundle as it drops. Stagger each
    // row of bubbles and keep the brightest part of a bead at the top.
    float lip=wave+.16*(suds-.5);
    float froth=bell(lip*9.);
    vec2 lattice=current*vec2(6.2,7.8);
    lattice.x+=.42*floor(lattice.y);
    vec2 id=floor(lattice);
    float seed=hash(id.x*71.+id.y*37.);
    vec2 jitter=vec2(seed,hash(id.x*11.-id.y*59.))-.5;
    vec2 cell=fract(lattice)-.5+.38*jitter;
    float radius=.095+.187*seed;
    float bead=bell((length(cell)-radius)*11.)*smoothstep(.32,.73,suds);
    float water=smoothstep(-.04,.11,lip);
    wet=mix(wet,wet*vec3(.32,.63,.71)+tint*(.012+.128*suds),water);
    wet+=tint*(froth*(.124+.31*suds)+(.25-.53*cell.y)*bead*bell(wave*4.)+.18*bell((lip+.03)*30.));
    rgb=mix(wet,base,.11+.69*smoothstep(.33,.89,lum(base)));
    // The windows in Linen face the opposite way from the tubes downstairs.
    float side=sign(toPaint[0].y);
    vec2 pane=vec2(c.x*side,c.y);
    float arc=pane.y+.52+.12*pane.x-.57*pane.x*pane.x;
    float lamp=side>0.?3.*param:.79;
    float glint=bell(arc/(.038+.44*fwidth(arc)))*bell((pane.x+.23)*2.7);
    float window=bell(5.1*(pane.x+.42+.21*pane.y+.18*r*r));
    float rim=bell(22.*(r-.737))*(.45+.55*abs(pane.y));
    rgb+=tint*(lamp*(.34*glint+.16*window)+.23*rim);
    a=1.-smoothstep(.69,.89,r);
    #ifdef THROUGH_DOOR
      // The left jamb leans out over the drum. The other machine is
      // partly hidden by the bright upright and the hinge of its port.
      float jamb=min(565.06,559.14+.236*(q.y-104.62));
      float opening=smoothstep(jamb,jamb+.24,q.x)*(1.-smoothstep(586.04,586.48,q.x));
      a*=opening;
    #endif
  `,
  crt: `
    // The original still and a recorded room share the same phosphor and glass.
    // Keep a full-density picture until the edge, even over a bright corridor.
    vec2 square=c*c;
    vec2 curve=abs(c)+.052*square.yx;
    float rim=max(curve.x,curve.y);
    float roll=bell((fract(p.y-.23*t)-.5)*6.);
    float snow=noiseAt(vec2(floor(p.y*96.),floor(t*24.)));
    float sync=bell((mod(t,13.)-2.1)*6.)*bell((c.y+.7*sin(t*11.))*5.);
    vec3 base;
    if(reelSize>0.){
      float frame=mod(first+mod(floor(t*3.),reelSize),16.);
      vec2 cell=vec2(mod(frame,4.),floor(frame/4.));
      vec2 tube=clamp(.5+c*(.445+.028*dot(c,c))+vec2((snow-.5)*(.004+sync*.039),0.),.018,.982);
      vec2 at=(cell+tube)*.25;
      float l=lum(texture2D(replay,vec2(at.x,1.-at.y)).rgb);
      float signal=smoothstep(.02,.64,l);
      base=vec3(.028,.096,.098)+tint*signal+vec3(.31,.09,.10)*smoothstep(.52,.92,l);
    }else{
      base=paint(q+vec2((.08+1.4*sync)*(snow-.5),0.));
    }
    float scan=1.-smoothstep(.35,1.,fwidth(p.y)*35.);
    float mask=.93+.076*scan*sin(p.y*220.)+.19*roll;
    vec3 phosphor=base*mask+tint*(.035*roll+.045*snow+.19*sync);
    // Recessed mask, a short arc of the strip light and a warm return from the desk.
    vec3 glass=vec3(.025,.067,.068);
    rgb=mix(phosphor*(1.04-.21*dot(c,c)),glass,smoothstep(.77,.98,rim));
    float strip=bell(27.*(c.y+.81+.16*c.x-.22*square.x))*bell(1.75*(c.x+.24));
    float bevel=bell(37.*(rim-.91));
    rgb+=vec3(.74,1.,.98)*(.30*strip+.16*bevel*max(0.,-c.y));
    rgb+=vec3(.93,.64,.38)*bell((c.x-.81+.12*square.y)*19.)*bell((c.y-.4)*1.9)*.23;
    a=1.-smoothstep(.96,1.,max(abs(c.x),abs(c.y)));
  `,
  consoleGlow: `
    // Each keyboard borrows the passing band from the tube just above it.
    float left=bell((fract(.54-.23*(time*speed+param))-.5)*5.);
    float right=bell((fract(.54-.23*t)-.5)*5.);
    float pool=bell(3.3*(c.x+.44))*(.27+.73*left)+bell(3.5*(c.x-.56))*(.26+.74*right);
    float falloff=bell(1.95*c.y)*pool;
    vec3 base=paint(q);
    rgb=expose(base,tint,1.2,.045);
    a=fade*falloff;
    float row=q.y+.38*q.x;
    if(q.x>292.&&q.x<340.&&row>494.&&row<514.){
      float field=smoothstep(494.,499.,row)*(1.-smoothstep(507.,514.,row))*smoothstep(292.,301.,q.x)*(1.-smoothstep(334.,340.,q.x));
      float activeKey=0.,shade=0.,palm=0.;
      for(int i=0;i<2;i++){
        vec2 hand=q-palms[i].xy;
        hand.y+=.38*hand.x;
        hand.x-=.64*hand.y;
        float density=palms[i].z;
        float blur=1.28-.28*density;
        float broad=bell(length(hand*vec2(.089,.181))/blur);
        float rake=bell(length((hand+vec2(4.4,1.91))*vec2(.112,.275))/blur);
        palm=max(palm,density*min(.85,.69*broad+.48*rake));
        vec2 d=q-strikes[i].xy;
        d.y+=.38*d.x;
        d.x-=.64*d.y;
        float k=strikes[i].z;
        shade=max(shade,k*bell(length((d-vec2(.6,1.45))*vec2(.18,.34))));
        activeKey=max(activeKey,k*(1.-smoothstep(.78,1.29,max(abs(d.x*.55),abs(d.y*.82)))));
      }
      float seam=lum(base)-lum(blurPaint(q,1.42));
      float band=bell(.119*(q.x-296.-42.*right+.43*(row-502.)));
      vec3 caps=base*(.71+.21*right)+vec3(.46,.91,.86)*clamp(seam*1.92,-.17,.17);
      caps=expose(caps,tint,(.14+1.28*band)*smoothstep(-.066,.074,seam),.022);
      caps=mix(caps,paint(q-vec2(.36,.82))*.71,activeKey);
      rgb=mix(rgb,caps*(1.-.65*shade)*(1.-.74*palm),field);
      a=max(a,field*.89);
    }
  `,
  aisleLight: `
    // Each brass grille sits in a riser. Below its lower lip the
    // pool runs diagonally across the timber to the next nosing.
    vec2 local=p*vec2(24.,18.)-vec2(8.4,6.7);
    float x=local.x;
    float y=local.y;
    float box=length(max(abs(local)-vec2(3.18,1.23),vec2(0.)));
    float frame=1.-smoothstep(.37,.74,box);
    float rim=bell((box-.26)*4.);
    float wear=.69+.31*noiseAt(q*1.82);
    vec3 brass=(vec3(.26,.115,.051)+rim*vec3(.46,.32,.17)*(.68-.26*y))*wear;
    float hood=1.-smoothstep(.3,1.1,y);
    float slot=(1.-smoothstep(2.76,3.06,abs(x)))*(1.-smoothstep(.32,.78,abs(y-.22)));
    slot*=smoothstep(.09,.32,abs(abs(x)-1.16));
    // Dust in the fluted glass dims the outer panes.
    slot*=(.83+.19*cos(4.6*x))*wear;
    vec3 amber=vec3(1.,.61,.29);
    vec3 base=paint(q);
    float nose=bell((y-10.94)*2.);
    float across=x-.51*(y-3.1);
    float pool=bell(across/5.2)*smoothstep(2.9,4.1,y)*(1.-smoothstep(9.9,11.,y));
    float poolGlow=bell(x/5.1)*bell(y/2.7);
    float bounce=bell((across-1.7)/7.5)*nose;
    vec3 timber=base+amber*pool*(.14+1.21*base)+.17*amber*bounce;
    rgb=mix(timber,brass*(.69+.31*hood),frame);
    rgb+=amber*(1.32*slot+.23*poolGlow);
    a=fade;
  `,
  projector: `
    // Orthographic view of a spool. Resolve the view ray along the projected
    // axle and across it, then intersect the two parallel flanges. The depth
    // offset is in screen space, independent of the rotation of the film.
    vec2 axis=vec2(.8,.6);
    vec2 uv=vec2(dot(c,axis),dot(c,vec2(-axis.y,axis.x)))*1.12;
    const float tilt=.61;
    const float halfDepth=.204;
    vec2 front=vec2((uv.x-halfDepth)/tilt,uv.y);
    vec2 back=vec2((uv.x+halfDepth)/tilt,uv.y);
    float r=length(front), rear=length(back);
    float aa=max(.009,.55*fwidth(r));
    float side=length(vec2(max(0.,abs(uv.x)-halfDepth)/tilt,uv.y));
    float key=clamp(-front.x-.27*front.y,0.,1.);

    // The back lip catches the light from the booth. The exposed film
    // between the plates stays dark, with a narrow reflection along its roll.
    float roll=bell((uv.y+.73)*9.)+.35*bell((uv.y-.75)*13.);
    vec3 drum=vec3(.072,.057,.047)+tint*(.17*roll+.034*softNoise(uv*23.));
    float rim=bell((rear-.962)/(.032+aa));
    drum+=tint*rim*(.17+.8*max(0.,-back.x-.27*back.y));
    drum*=1.-.38*bell((r-1.04)*31.);

    // Rotate in the circular plane, including the punched walls. The far
    // edge of each opening is displaced along the same axle as the rear rim.
    mat2 turn=mat2(cos(t),-sin(t),sin(t),cos(t));
    vec2 local=turn*front;
    const float pitch=1.04719755;
    float sector=pitch*floor(atan(local.y,local.x)/pitch+.5)+t;
    vec2 hole=front-.61*vec2(cos(sector),sin(sector));
    float cut=length(hole)-.235;
    float inner=length(hole+vec2(.066,0.))-.235;
    float lip=dot(hole,vec2(.96,.28))/.235;
    float patina=softNoise(local*17.);
    vec3 steel=vec3(.14,.127,.115)+tint*(.085+.12*key+.08*patina);
    steel+=tint*(.21*bell((front.x+.34)*7.)+.11*bell((front.x-.66)*9.));
    steel+=tint*bell(cut/(.026+aa))*(.04+.22*lip);
    steel+=tint*(.14+.52*key)*bell((r-.953)/(.024+aa));
    vec3 film=vec3(.054,.036,.027)+.026*patina;
    film+=vec3(.106,.072,.04)*bell((length(front+vec2(.083,0.))-.76)/(.018+aa));
    vec3 wall=vec3(.13,.118,.093)+tint*(.15+.18*lip);
    vec3 windowColor=mix(film,wall,smoothstep(-aa,aa,inner));
    vec3 flange=mix(windowColor,steel,smoothstep(-aa,aa,cut));
    flange+=vec3(.5,.31,.13)*bell(length(local-vec2(.26,.15))/.067);
    rgb=mix(flange,drum,smoothstep(.985-aa,1.+aa,r));

    // A short boss stands proud of the rotating steel, with a fixed end nut.
    vec2 hub=front-vec2(.102,0.);
    float boss=length(hub);
    vec3 brass=vec3(.54,.345,.156);
    vec3 cap=vec3(.097,.067,.042)+tint*.45*bell(length(hub+vec2(.075,.05))/.073);
    cap+=brass*bell((boss-.155)/(.028+aa));
    rgb=mix(rgb,vec3(.12,.08,.054),1.-smoothstep(.215-aa,.215+aa,r));
    rgb=mix(rgb,cap,1.-smoothstep(.194-aa,.194+aa,boss));

    // The booth's glazing bar crosses both flanges.
    a=smoothstep(1.65,1.89,abs(q.x-202.12))*(1.-smoothstep(1.-aa,1.+aa,side));
  `,
  film: `
    // A hand-cranked print. Gate weave moves the image but the projector
    // aperture, light falloff and texture of the canvas stay fixed.
    float frame=floor(t*18.);
    float sec=frame/18.;
    vec2 uv=p+.0028*(vec2(hash(frame),hash(frame+9.))-.5);
    float x=uv.x,y=uv.y;
    vec2 moon=(uv-vec2(.68,.29))*vec2(1.24,1.);
    float r=length(moon);
    float haze=cloud(uv*vec2(3.1,9.)-vec2(sec*.064,0.));
    float l=.12+.45*y+.32*bell(r*3.1)+.17*bell(r*9.);
    l+=.56*(1.-smoothstep(.074,.08,r))*(.78+.31*cloud(moon*34.));
    l=mix(l,.27+.2*y+.06*haze,.68*smoothstep(.42,.86,haze));
    // Receding capes, with fog in the valleys.
    for(int i=0;i<3;i++){
      float k=float(i);
      float u=x+.023*(k+1.)*sin(.19*sec);
      float edgeY=.46+k*.055+.25*(cloud(vec2(u*6.,k*7.))-.58)+.064*sin(6.*u+k);
      edgeY+=.09*bell((x-.68)*6.);
      float rock=cloud(uv*vec2(31.,24.)+k);
      l=mix(l,.26-k*.088+rock*.086+max(y-edgeY,0.)*.64,smoothstep(-.004,.004,y-edgeY));
    }
    float scan=sin(sec*.93);
    float flash=pow(max(0.,cos(sec*.93)),23.);
    float fog=bell((y-.357-.05*(x-.25))/(.006+.065*abs(x-.25)));
    l+=.23*(.29+.71*haze)*bell((x-.25-scan*.69)*2.25)* fog;
    if(y>.635){
      vec2 sea=vec2(x*21.,y*131.-sec*1.26);
      float chop=cloud(sea)+.31*softNoise(sea*2.4+sec*1.7);
      float gleam=bell((x-.68+.51*(chop-.65))/(.047+.23*(y-.635)));
      float glint=bell((x-.25+.32*(chop-.65))/.035);
      l=.064+.26*chop+.11*bell((y-.635)*19.)+(gleam*.78+glint*flash*.6)*smoothstep(.45,.79,chop);
    }
    float cliff=.54+.84*max(0.,x-.25)+.078*cloud(uv*13.)-.054*cos(5.*x);
    float tower=abs(x-.25);
    float wall=.014+.058*(y-.38);
    float ledge=step(tower,.027)*step(.371,y)*step(y,.386);
    float roof=step(tower,(y-.315)*.96)*step(y,.34);
    if((tower<wall && y>.34 && y<.56)||ledge+roof>0.)
      l=.061+.13*smoothstep(.248,.27,x)+.048*noiseAt(uv*170.)+.58*step(.34,y)*step(y,.37);
    if(y>cliff && y<.709+.031*cloud(vec2(x*27.,2.)))l=.044+.058*cloud(uv*63.);
    l+=(.27+.78*flash)*bell(length((uv-vec2(.25,.355))*vec2(1.24,1.))*29.);
    float grit=noiseAt(floor(uv*vec2(259.,201.))+frame);
    float scratch=bell((x-.824-.003*sin(sec*9.))*360.)*step(.89,hash(floor(sec*3.)));
    l=l*(1.05-.23*dot(c,c))+.12*(grit-.5)+.044*hash(frame)+.18*scratch;
    rgb=mix(vec3(.066,.062,.065),vec3(1.,.91,.77),l);
    rgb=mix(rgb,vec3(.081,.065,.067)+.087*rgb,.91*shadowOnFilm(q));
    a=.94*smoothstep(0.,.054,min(edge(p.x),edge(p.y)));
  `,
}


// Through the fourth-floor pane the opposite windows lose focus behind
// the running water. Use the same headlight as the landing and the coat.
fragments.loftRain = fragments.rain + `
    // The bird cage, dried flowers and leaves sit between us and the glass.
    float x=q.x;
    float cage=1.-smoothstep(369.+.72*abs(x-99.),372.+.72*abs(x-99.),q.y);
    float flowers=smoothstep(375.,381.,q.y)*smoothstep(133.,145.,x)*(1.-smoothstep(172.,184.,x));
    float leaves=smoothstep(337.,350.,q.y+.63*max(0.,x-245.))*smoothstep(236.,256.,x);
    float pane=x<190.?max(cage,smoothstep(135.,138.,x))*(1.-flowers):1.-leaves;

    // Out-of-focus reflections in the rain, dragged through the running drops.
    vec2 view=q+clamp(bead,-1.,1.)*w*5.;
    view.y+=.4*(view.x-210.);
    vec2 cells=view/vec2(19.,27.);
    vec2 tile=floor(cells);
    float lit=hash(dot(tile,vec2(33.,19.)));
    vec2 z=fract(cells)-.5;
    z.y+=.15*sin(39.*lit);
    float pointLight=bell(length(z*vec2(5.6,6.3)));
    vec3 bulbs=mix(vec3(1.,.52,.21),vec3(.4,.72,1.),step(.88,lit));
    float wet=.68+.26*trail+.74*w;
    float road=.22*bell((view.x-174.-109.*cos(.55*time))*.026)*param;
    glass+=bulbs*(.12+.33*pointLight)*pointLight*smoothstep(.41,.84,lit)*wet;
    glass+=tint*(road*(.31+wet+.87*rain)+.13*trail-.08*rain);

    // The old finger mark on the inside, before the breath reveals the writing.
    vec2 mark=(q-vec2(233.,345.))/vec2(8.3,7.2);
    mark.y+=.34*mark.x;
    float patina=noiseAt(q*2.);
    float curve=length(mark)+.065*(patina-.5);
    float outside=1.-smoothstep(.9,1.12,curve);
    float inside=smoothstep(.91,1.13,length(mark+vec2(.04,.34)));
    float scuff=outside*inside;
    glass+=vec3(.81,.9,.87)*scuff*(.11+.22*patina);
    rgb=glass;
    a=fade*pane;
`

fragments.landingRain = fragments.rain + `
  vec2 frame=p*vec2(49.,62.);
  float jamb=1.-smoothstep(32.,34.,frame.x);
  float sill=1.-smoothstep(44.,46.,frame.y);
  float pane=jamb*sill;
  float current=clamp(param/.324,0.,1.);
  vec2 ripple=clamp(bead,-1.,1.)*w*4.7;
  vec2 view=frame+ripple+vec2(.48,.14)*(softNoise(q*.47)-.5);
  view.y-=.63*view.x;
  vec2 grid=(view+vec2(3.,11.))/vec2(10.2,15.3);
  vec2 cell=floor(grid);
  vec2 z=fract(grid)-.5;
  float room=hash(21.+cell.x+cell.y*17.);
  float occupied=smoothstep(.34,.62,room);
  float radius=length(z*vec2(1.,1.18));
  float bloom=bell(radius*3.3);
  float opening=1.-smoothstep(.025,.25,max(abs(z.x)-.057,abs(z.y)-.108));
  float curtain=.77+.18*sin((.56+.96*room)*time+8.*room+z.x*4.);
  vec3 amber=vec3(1.,.51,.17);
  vec3 glow=mix(amber,vec3(.49,.74,.88),step(.84,room));
  vec3 lights=glow*(.45*opening+.22*bloom)*occupied*curtain;
  float drops=smoothstep(.31,.68,lum(base));
  float wet=smoothstep(.04,.28,trail+.65*w+.8*drops);
  float beam=bell((frame.x-19.-19.*cos(.55*time))*.065);
  vec3 sweep=tint*current*beam;
  rgb=glass*(1.-.41*pane*(1.-wet));
  rgb+=pane*lights*(.75+.74*wet);
  rgb+=sweep*(.11+.29*wet+.15*rain);
  // The rough sill breaks the reflection into short orange streaks.
  float grit=softNoise(q*vec2(1.8,.43));
  float pool=bell((frame.x-9.-.42*(frame.y-45.)+3.*grit)*.15);
  rgb+=amber*pool*(.09+.16*grit)*(1.-sill)*jamb;
  a=fade;
`

fragments.streetRain = drivenRain + streetTraffic
fragments.roofRain = drivenRain + roofLights

export function fragmentShader(kind) {
  if (!fragments[kind]) throw new Error('Unknown atmospheric effect ' + kind)
  const varyings =
    kind === 'gingham' || kind === 'lineDry'
      ? 'varying float light;\n'
      : kind === 'crt'
        ? 'uniform sampler2D replay; uniform float first,reelSize;\n'
        : kind === 'letter'
          ? 'varying float height,facing;\n'
          : ''
  const shore = kind === 'wash' ? 'uniform vec3 ballOverSand; uniform vec4 soles[4];\n' : ''
  const cinema = kind === 'film' ? filmOptics : ''
  const candles = kind === 'votive' ? 'uniform vec3 wicks[3]; uniform float draft;\n' : ''
  const passage = (kind === 'dialShade' || kind === 'doorGlass' || kind === 'copperHatch') ? 'uniform vec3 silhouette[3];\n' : ''
  let steel = ['boilerTile', 'lockerTiles', 'changingTube', 'tankParquet', 'hiveTiles', 'liftGlobes', 'orchardDoor', 'washSpill', 'standLamp', 'skateSpill', 'cornerLight', 'sconceLight', 'boxes', 'postalStone', 'dialShade', 'steelFlight', 'galleryTiles', 'galleryTubes', 'fireReturn', 'loungeRail', 'harbourParquet', 'drinkCase', 'cabinetGlass'].includes(kind) ? 'uniform vec2 contactPoint;\n' : ''
  if (kind === 'galleryTubes') steel += 'uniform float lightning;\n'
  const deck = kind === 'mapleLane' ? 'uniform float age; uniform vec3 delivery;\n'
    : kind === 'pinDeck' || kind === 'sweepBar' ? deckUniforms : ''
  const cloth = kind === 'galleryShade' ? galleryIron : kind === 'loftSun' ? 'uniform float floorWeight;\n' + galleryProjection : kind === 'loftGallery' || kind === 'loftStair' ? galleryProjection : kind === 'paintedDrop' ? 'varying vec4 clothLight; uniform vec3 windowGain;\n' : ''
  const blossom = kind === 'pearGlass' || kind === 'pearSun' ? pearWindow : ''
  const orchard = kind === 'hiveGlass' || kind === 'hiveTiles' || kind === 'orchardDoor' ? hiveWindow
    : kind === 'orchardPool' ? orchardMask : kind === 'windfall' ? 'uniform vec4 pear,landing;\n' : ''
  const swing = kind === 'wellArc' || kind === 'wellShadow' || kind === 'wellReturn' ? wellProjection : ''
  const kitchen = kind === 'breakfastWindow' ? breakfastProjection : ''
  const utility = kind === 'washSpill' ? '#define UTILITY_LIGHTS\n' : ''
  const playroom = kind === 'playroom' ? paperCranes : ''
  const watcher = kind === 'consoleGlow' ? 'uniform vec3 strikes[2], palms[2];\n'
    : kind === 'recital' ? 'uniform vec2 watcher;\n' : ''
  const score = kind === 'napkin' ? 'uniform sampler2D music;\n' : ''
  const trails = kind === 'windowClue' ? 'uniform sampler2D trails;\n' : ''
  const brass = kind === 'coatCheck' ? checkTools : kind === 'laceLight' ? 'uniform vec2 visitor;\n' + lacePattern : ''
  const basin = kind === 'poolPrint' ? printUniforms
    : kind === 'poolCandle' ? 'uniform float candle, draft;\n'
    : kind === 'poolLoungers' || kind === 'poolReturn' || kind === 'bathReturn' || kind === 'water' ? poolWaves : ''
  const palms = kind === 'palmTiles' ? palmLight : ''
  const loft = loftUniforms(kind)
  const cafe = kind === 'cafeGlass' || kind === 'cafeUrns' || kind === 'cafeDoors' ? cafeProjection : kind === 'cafeTiles' ? cafeProjection + 'uniform vec2 cafeBody[3];\n' : ''
  const hire = kind === 'hireDesk' ? 'uniform vec3 hirePoints[5];\n' : ''
  const reader = kind === 'bookSpines' ? 'uniform vec2 reader[7];\n' : ''
  const tunnel = kind === 'sillLight' ? 'uniform vec2 threshold, tunnelBody[5];\n' : ''
  const threshold = kind === 'sill' ? 'uniform vec3 impacts[2]; uniform vec2 feet[2];\n'
    : kind === 'eastSill' ? 'uniform vec2 sill, feet[2], steps;\n' : ''
  const west = kind === 'sortingLight' ? shadowProjection
    : kind === 'westLift' ? westLight + 'uniform sampler2D reflection; uniform vec2 feet; uniform float scale;\n'
    : kind === 'westMarble' ? marbleProjection : kind === 'westGlass' ? westLight : ''
  if (kind === 'drainTube') steel += 'uniform vec3 sillBoots[2];\n'
  const alarm = kind === 'alarmGlass' ? alarmUniforms : kind === 'water' ? '#ifdef FLOOD_EDGE\n' + alarmUniforms + '#endif\n' : ''
  const booth = kind === 'boothCarpet' ? boothLight + 'uniform vec2 contactPoint;\n' : ''
  const corner = kind === 'bayCarpet' ? bayProjection : kind === 'cornerLight' ? cornerProjection : ''
  const news = kind === 'newsprint' ? 'varying vec2 fold;\n' : ''
  const stairs = kind === 'stairGlass' || kind === 'stairPool' ? stairWeather : ''
  const landing = kind === 'stairPool' ? 'uniform vec3 stairFoot;\n' : ''
  const board = kind === 'evidence' ? 'uniform sampler2D sheet, sequenceMap;\n' : ''
  const platform = kind === 'guardTrace' ? guardProjection : ''
  const table = kind === 'tableGlass' ? 'uniform vec3 stage;\n' : ''
  const garden = kind === 'gardenFloor' ? gardenLight : ''
  return hire + garden + table + platform + board + stairs + landing + news + corner + booth + alarm + west + reader + threshold + tunnel + loft + cafe + palms + basin + watcher + score + trails + brass + utility + playroom + kitchen + swing + blossom + orchard + cloth + varyings + shore + cinema + candles + passage + steel + deck + marqueeUniforms(kind) + common + fragments[kind] + '\n gl_FragColor=vec4(rgb,clamp(a*abs(amount),0.,1.)); }'
}
