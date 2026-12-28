import { score } from './cues.js'

// The wheel delivers six strokes per revolution. Drive the pressure wave,
// impact, reflected caustic and splash from the sound clock, even on entry.
export function ciderPress({ patch, rect, plume, shaft }) {
  const [[period, offset, x]] = score.cider
  const light = 0xffe2a4
  const press = (kind, bounds) => patch(kind, bounds, light, 1, 1 / period, 0, -offset / period)
  press('flywheel', rect(280, 210.6, 24, 36))
  press('ciderRun', rect(x, 242, 8, 60))
  press('copper', rect(x, 281, 43, 27))
  press('ciderFroth', rect(x, 265, 31, 20))
  plume(316, 268, 42, 49, light, 0.19, 0.79, 0.25)
  press('bootPool', rect(190, 348, 69, 46))
  // The broad backlight skims the coat. Its lower edge breaks across
  // the wet brick and the brass drain, clipped to the walkable surface.
  const floor = patch('orchardSun', rect(320, 333, 286, 137, 75), light, 0.95)
  Object.assign(floor.material, { stencilFuncMask: 5, stencilRef: 4 })
  shaft(202, 203, 333, 294, 66, 110, 0xffefcc, 0.32, 0.52)
  press('demijohns', rect(500, 240, 82, 52, 23))
  press('cooperMark', rect(328.5, 164, 38, 58))
}

export const ciderFragments = {
  cooperMark: `
    // The cooper's stamp is cut across the grain above the crosspiece.
    vec2 wood=q-vec2(328.6,152.6);
    vec2 d=vec2(wood.x/.78,wood.y-.54*wood.x);
    float r=length(d);
    float grain=noiseAt(vec2(wood.x-.63*wood.y,wood.y)*vec2(2.31,.46));
    float fleck=noiseAt(q*3.8);
    float wear=grain*.65+.35*fleck;
    float hoop=abs(r-10.97)-.55;
    float foot=length(d-vec2(0.,3.4))-4.41;
    float neck=length((d-vec2(.3,-.36))*vec2(1.48,.83))-3.34;
    float k=max(0.,1.-abs(foot-neck)*.48);
    float fruit=min(foot,neck)-.52*k*k;
    float stem=max(abs(d.x+.2*d.y+.1)-.48,abs(d.y+5.37)-2.77);
    vec2 leaf=d-vec2(-1.85,-6.06);
    float blade=length(vec2(.83*leaf.x+.54*leaf.y,-.54*leaf.x+.83*leaf.y)*vec2(.51,1.16))-1.48;
    float core=min(hoop,min(fruit,min(stem,blade)));
    float bite=abs(length((d-vec2(.22,3.1))*vec2(1.,.92))-3.03)-.57;
    core=max(core,-max(bite,d.x+1.03));
    vec2 wing=vec2(abs(d.x),d.y)-vec2(15.7,.15);
    float sprig=abs(wing.y+.46*wing.x)-.37;
    vec2 sprout=vec2(wing.x+.62*wing.y,wing.y-.44*wing.x);
    float bud=abs(sprout.x)*.55+abs(abs(sprout.y)-2.26)-1.81;
    float twig=max(abs(wing.x)-3.3,sprig);
    float mark=min(core,min(bud,twig))+.5*(.5-wear);
    float aa=clamp(.55*fwidth(d.y),.17,.87);
    vec3 oak=paint(q);
    float ink=.33+.67*smoothstep(.058,.188,lum(oak)+.12*wear);
    rgb=mix(oak,vec3(.90,.67,.33),ink*(.52+.44*wear));
    a=1.-smoothstep(-aa,aa,mark);
    // Two peened brass studs on the copper plate under the latch.
    vec2 plate=q-vec2(327.8,185.02);
    vec2 stud=vec2(abs(plate.x)-7.13,plate.y-.49*plate.x);
    float rivet=length(stud*vec2(1.14,1.));
    if(rivet<1.52){
      float light=bell(length(stud+vec2(.27,.23)) * 2.6);
      float glint=.36+.64*bell(3.3*cos(3.14159*t-.08*plate.x));
      rgb=vec3(.16,.063,.02)+vec3(.56,.32,.13)*(1.-smoothstep(.47,.98,rivet))+tint*light*glint;
      a=1.-smoothstep(.76,1.29,rivet);
    }
  `,
  bootPool: `
    // The press sends a ripple through the shallow water beside the boots.
    vec2 d=q-vec2(190.,348.);
    float grain=softNoise(q*vec2(.47,1.4));
    float wet=1.-smoothstep(.67,1.,length(vec2((d.x-.20*d.y)/31.,d.y/20.))+.19*(grain-.5));
    wet*=smoothstep(-18.,-15.,d.y-.57*min(d.x,0.));
    vec2 delta=d+vec2(.6,1.5);
    delta.y*=2.08;
    float r=length(delta)+.68*grain+.23*sin(d.x*1.6);
    float glimmer=softNoise(vec2(.23*d.x+.2*t,.49*d.y));
    float crest=mod(t,2.)*20.;
    float wake=r-crest;
    float decay=(1.-smoothstep(7.,37.,crest))*smoothstep(0.,2.,crest);
    float swell=(bell(wake*.94)-.78*bell((wake+1.55)*.91)+.46*bell((wake+4.3)*1.2))*decay;
    // Keep the return of the bright doorway broken between the crests.
    float tail=bell((wake+7.3)*.92)*smoothstep(8.,15.,crest)*decay;
    swell+=.37*tail;
    float movingWater=smoothstep(0.,.18,abs(swell));
    vec3 ref=paint(q+vec2(.52,3.4)*swell);
    float ray=bell((d.x+4.-2.*grain)*.069);
    float edgeLight=(.087+.555*ray)*(.35+.65*smoothstep(.28,.78,glimmer));
    rgb=ref*(1.-.42*max(0.,-swell))+tint*max(0.,swell)*edgeLight*(.44+grain);
    a=fade*wet*movingWater;
  `,
  demijohns: `
    // Read front to back, following the overlapping shoulders on the shelf.
    // Each bottle has a different fill height. One ripple per press stroke.
    a=0.;
    for(int i=3;i>=0;--i){
      float n=float(i);
      vec2 d=q-(i==3?vec2(526.35,249.65):i==2?vec2(508.,240.5):
                 i==1?vec2(490.75,230.35):vec2(473.,219.6));
      float u=d.x/(11.95-.089*max(0.,d.y));
      float edge=1.-u*u;
      float wall=length(vec2(u,min(d.y,0.)*.088));
      float base=17.4+4.1*sqrt(max(0.,edge));
      if(wall>=1.||d.y>=base)continue;
      float mask=(1.-smoothstep(.83,1.,wall))*smoothstep(0.,2.7,base-d.y);
      // The fruit crate hides the last bottle below its top rail.
      if(i==3)mask*=1.-smoothstep(15.7,16.8,d.y+.62*d.x-6.*(1.-smoothstep(.2,1.5,d.x)));
      float beat=t-.13*n;
      float wave=.34*sin(beat*6.283+u*2.6)*(.53+.47*cos(beat*6.283));
      float level=(i==3?8.:i==2?1.:i==1?6.:3.)+wave;
      float y=d.y-level;
      float lip=y-3.5*sqrt(edge);
      float fill=smoothstep(-.68,.49,lip);
      float pool=1.-smoothstep(2.9,3.72,length(vec2(3.5*u,y)));
      float light=softNoise(vec2(.31*d.x+.6*n,.18*d.y-.34*time));
      float sun=(.35+.65*light)*(.54+.19*n);
      float focus=bell((u+.36+.1*light)*2.)+.64*bell((u-.52)*4.);
      float heel=bell((base-d.y-3.)*.56);
      float glint=bell(lip*2.28)*(.09+.49*light)+.086*bell((y+2.8*sqrt(edge))*2.);
      glint*=.43+bell((u+.43-.28*light)*4.)+.69*bell((u-.62)*5.);
      float bubbles=0.;
      for(int j=0;j<5;j++){
        float id=13.*n+float(j);
        float age=fract(time*(.32+.41*hash(id+2.))+.27*id);
        float x=13.*(hash(id+7.)-.5)+.44*sin(10.*age+id);
        float rise=mix(17.,level+2.8,age*(.65+.35*age));
        bubbles+=bell(length(d-vec2(x,rise))*2.68)*sin(3.14159*age);
      }
      vec3 through=expose(paint(q),vec3(1.,.51,.076),sun*(fill*(focus+.23)+.25*pool+.44*heel),.32);
      float frame=bell((u+.68+.09*light)*15.)+.44*bell((u+.54)*23.);
      rgb=expose(through,vec3(.97,1.,.62),glint+.55*frame*light+1.08*fill*bubbles,.44);
      a=mask;
      break;
    }
  `,
  flywheel: `
    // Five cast vanes bow out from the axle. Solve in wheel space, with
    // the bearing and the dark timbers visible between the vanes at rest.
    vec2 hub=vec2(280.15,210.65);
    vec2 d=q-hub;
    vec2 face=vec2(d.x/10.2,(d.y-.75*d.x)/13.47);
    float r=length(face);
    float theta=fract(t/6.)*6.2831853-.042*sin(6.2831853*(t+.54));
    float azimuth=atan(face.y,face.x+.00001);
    float turn=azimuth-theta+.72*r+.19*r*r;
    float z=(fract(turn*.7957747+.5)-.5)*1.256637*r;
    float aa=.64*max(length(dFdx(face)),length(dFdy(face)));
    float width=.068+.027*bell((r-.18)*5.)+.024*smoothstep(.65,.9,r);
    float vane=1.-smoothstep(width-aa,width+aa,abs(z));
    float bevel=clamp(z/width,-1.,1.);
    float side=sin(azimuth-.61*r+.28);
    float key=.44-.36*face.x-.21*face.y;
    float shine=bell(3.35*(bevel-.64*side))*(.39+.98*key);
    float grain=noiseAt(vec2(8.*r,7.*cos(turn)+3.*sin(turn)));
    vec3 brass=mix(vec3(.178,.088,.042),vec3(.65,.39,.19),
       clamp(key*.76+.48*bevel*side+.30*(grain-.5),0.,1.));
    brass=expose(brass,tint,shine*(.68+grain),.47);
    vec3 casing=blurPaint(q,3.95)*(.56+.19*noiseAt(q*1.71));
    casing+=vec3(.043,.029,.015)*bell(17.*(face.x+.42));
    casing*=1.-.55*bell(11.*(z+.12*side))-.22*bell((r-.82)*12.);
    rgb=mix(casing,brass,vane);
    a=smoothstep(.105,.215,r)*(1.-smoothstep(.838,.937,r));
  `,
  ciderRun: `
    vec2 loc=q-vec2(318.22,267.6);
    float fall=clamp((loc.y+52.)/52.,0.,1.);
    // Uniform acceleration with a nonzero speed at the lip.
    float travel=(sqrt(.08+fall)-.28284)/.7564;
    float arrival=t+.56*(1.-travel);
    float slug=bell(sin(arrival*3.141593)*3.35);
    float eddy=softNoise(vec2(1.45*loc.x,(arrival-1.)*16.));
    float knot=softNoise(vec2(4.8,arrival*8.));
    float dx=loc.x-.17*sin(18.*arrival)-.27*(knot-.5);
    float w=.92+.87*exp(-7.*fall)+.46*slug+.21*knot;
    float side=dx/w;
    float ribbon=1.-smoothstep(.74,1.21,abs(side));
    float wet=smoothstep(-54.,-47.,loc.y)*(1.-smoothstep(-1.,1.,loc.y));
    float thread=bell((side+.37+.38*(eddy-.5))*5.);
    float rim=bell((side-.71)*9.);
    vec3 juice=mix(vec3(.395,.122,.038),vec3(.99,.636,.254),.11+.47*eddy+.29*slug-.19*side);
    rgb=expose(juice,vec3(1.,.9,.61),thread*(.22+.58*eddy+.94*slug)+rim*knot,.33);
    a=wet*ribbon*.96;
  `,
  ciderFroth: `
    vec2 d=q-vec2(318.22,267.6);
    vec2 water=d*vec2(1.,2.6);
    float r=length(water);
    float age=fract(t);
    float noise=softNoise(water*.69-time*vec2(.25,1.4))-.5;
    float wave=r-1.7-12.*age+noise;
    float ripple=(bell(wave*1.04)+.5*bell(wave+2.3))*(1.-age);
    float froth=bell(r*.21)*(.56+.32*cos(t*6.2831853)+noise);
    float bead=0.;
    for(int i=0;i<7;i++){
      float id=float(i);
      float beat=t-.026*id;
      float life=fract(beat)*1.84;
      float arc=life*(1.-life);
      float angle=id*2.4+.71*sin(floor(beat)*2.33+id);
      vec2 dir=vec2(cos(angle),sin(angle));
      vec2 pt=dir*vec2(11.8,2.7)*life-vec2(0.,arc*(13.+16.*hash(id+3.)));
      bead+=bell(length(d-pt)*2.05)*(1.-smoothstep(.64,1.,life));
    }
    vec3 b=paint(q+vec2(.51*noise,.37*ripple));
    rgb=expose(b,tint,max(0.,.76*ripple+.89*froth+bead*2.65),.31);
    a=fade*max(bead,1.-smoothstep(8.,13.,r));
  `,
  copper: `
    vec2 d=q-vec2(318.22,267.6);
    float y=d.y+.026*d.x*d.x;
    float inside=smoothstep(3.,4.7,y)*(1.-smoothstep(16.4,18.1,y));
    float glimmer=softNoise(vec2(d.x*.56,d.y*.94-2.7*time));
    float pulse=bell(sin(3.141593*(t-.06)) * 2.85);
    float hot=bell((d.x+9.6+1.45*glimmer)*.49)+.52*bell((d.x+6.)*.76);
    float lip=bell((y-4.77)*2.4);
    vec3 b=paint(q);
    float reflection=bell((d.x+5.+glimmer*4.)*.25)*bell((d.y-21.)*.28);
    float glow=(inside*(hot*(.36+glimmer)+lip)+.98*reflection*glimmer)*(.42+.91*pulse);
    rgb=expose(b,vec3(1.,.69,.32),glow,.15);
    a=fade*smoothstep(2.,3.,y);
  `,
  orchardSun: `
    vec2 d=q-vec2(215.,279.);
    float depth=d.y+.554*d.x;
    float across=d.y-.527*d.x;
    float shade=softNoise(vec2(.083*across,.019*depth)+vec2(.36*sin(time*.66),.22*time));
    float width=3.+.051*max(0.,depth);
    float ray=1.-smoothstep(31.-width,33.+width,abs(across-3.));
    float gap=bell((across+18.)*.27)+.71*bell((across-7.)*.49);
    float pool=ray*(1.-.54*gap)*smoothstep(.28,.68,shade);
    vec3 tile=paint(q);
    float grain=clamp(.76+2.7*(lum(tile)-lum(blurPaint(q,2.8))),.03,1.25);
    float occlusion=.22*(1.-pool)*(.5+.5*ray);
    vec3 brick=tile*(1.-vec3(1.,.89,.47)*occlusion);
    float shine=(pool*.94+ray*.18)*grain;
    rgb=expose(brick,tint,shine,.17);
    a=fade*smoothstep(1.,12.,depth)*(1.-smoothstep(93.,221.,depth));
  `,
}
