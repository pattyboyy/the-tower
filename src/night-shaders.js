// Coordinates follow each surface in the painting. Clock phase is in seconds
// for timed events, so the mechanical cues and their lighting stay together.
export const night = {
  ferryGlass: `
    vec2 d=q-vec2(469.25,132.25);
    vec2 lens=vec2(d.x-.08*d.y,d.y)/vec2(3.15,5.0);
    float r=length(lens);
    float mask=1.-smoothstep(.89,1.04,r);
    float haze=bell(length(d)/8.5)+.36*bell(length(d)/18.);
    float seam=abs(lens.y-.35*lens.x+.21*abs(lens.x+.28)-.12*sin(6.*lens.x)-.15);
    float fork=abs(lens.y+1.36*lens.x-.22);
    float crack=1.-smoothstep(.01,.069,min(seam,fork+max(0.,.06-lens.x)));
    float core=bell(length(lens+vec2(.05,.08))*1.75);
    vec3 b=paint(q);
    vec3 lit=mix(vec3(.035,.76,.40),vec3(.89,1.,.76),core);
    lit*=.84+.6*lum(b)-.42*crack;
    rgb=mix(tint,lit,mask);
    a=mix(.34*haze,1.,mask)*fade;
  `,
  ferryPaving: `
    // Let the painted highlights, joints and rough patches split the
    // reflection. The long axis follows the platform towards the car.
    vec3 b=paint(q);
    float l=lum(b);
    float ridges=l-lum(blurPaint(q,3.2));
    float fleck=smoothstep(-.015,.12,ridges);
    float wet=smoothstep(.048,.23,l);
    float grain=noiseAt(q*vec2(1.35,4.3));
    float x=q.x-469.25+4.*(grain-.5)+1.3*sin(q.y*2.4);
    float flare=bell(x/6.)+.53*bell(x/17.);
    float pool=bell((c.y+.29)/.57)*bell(c.x*1.67);
    float slick=flare*bell((c.y-.05)/.85)*(.16+.42*grain+.73*fleck);
    float shine=pool*(.21+.43*fleck)+slick*.57;
    rgb=b+(1.-b)*mix(vec3(.06,.94,.51),tint,grain);
    a=fade*wet*shine;
  `,
  handSignal: `
    float r=length(c);
    float core=bell(r*8.);
    rgb=mix(tint,vec3(1.,.95,.65),core);
    a=fade*(.15*bell(r*1.97)+.35*bell(r*4.1)+.82*core);
  `,
  guardTrace: `
    vec3 b=paint(q);
    vec2 d=q-vec2(375.,230.);
    d.x+=.68*sin(q.y*4.)+1.24*(noiseAt(q*2.)-.5);
    float boots=bell((d.x+1.)/3.6)*bell((d.y-5.)/8.)+bell((d.x-2.)/3.8)*bell((d.y-9.)/8.);
    float casework=bell((d.x+5.)/7.)*bell((d.y-17.)/5.4);
    float tunic=bell(d.x/8.)*bell((d.y-24.)/10.);
    rgb=mix(tint,vec3(.27,.129,.074),casework);
    a=fade*(boots*.27+.31*casework+.36*tunic)*(1.-smoothstep(.2,.54,lum(b)));
  `,
  amberTrace: `
    vec3 b=paint(q);
    float relief=lum(b)-lum(blurPaint(q,3.3));
    float gleam=smoothstep(-.055,.12,relief);
    float grain=noiseAt(q*vec2(1.7,4.4));
    float d=c.x+.14*(grain-.5)+.061*sin(4.2*q.y);
    float streak=bell(d*5.3)*bell(c.y*2.48);
    float haze=bell(d*2.6)*bell(c.y*1.9);
    rgb=mix(tint,vec3(1.,.89,.64),gleam*streak);
    a=fade*(.24*haze+streak*(.24+.73*gleam+.19*grain));
  `,
  curtainWall: `
    if(param>.5){
      // Continue the gradient from the damp corner towards the pendant.
      float rail=q.y-.54*(q.x-390.)-159.;
      float lamp=smoothstep(351.,427.,q.x+.13*(q.y-135.));
      float wear=cloud(q*.51)+.52*softNoise(q*3.)-.91;
      vec3 plaster=mix(vec3(.118,.115,.088),vec3(.335,.284,.183),lamp);
      plaster+=wear*(.042+.084*lamp)+.026*(noiseAt(2.6*q)-.5);
      vec3 wood=paint(vec2(351.+mod(q.x-351.,37.),197.+.18*rail));
      vec3 trim=plaster*vec3(.81,.91,.80);
      trim*=1.-.3*bell((rail-2.)*.9)+.16*bell(rail*1.4)-.29*bell(rail-7.);
      rgb=mix(plaster,trim,smoothstep(-1.,.4,rail));
      rgb=mix(rgb,wood,smoothstep(7.,9.,rail));
      a=smoothstep(0.,.046,1.-p.x)*smoothstep(0.,.016,p.y);
    }else{
      rgb=paint(vec2(234.6+.075*(q.x-240.),min(236.,q.y)))*.81;
      a=smoothstep(0.,.056,p.x)*smoothstep(0.,.006,p.y);
    }
    a*=smoothstep(0.,.086,1.-p.y);
  `,
  teaRings: `
    // The outer edge dried darker than the centre. The newest stain has
    // a fine meniscus on the side facing the kitchen window.
    vec3 wood=paint(q);
    float noise=noiseAt(q*2.3);
    float stain=0., contact=0., gloss=0.;
    for(int i=0;i<3;i++){
      vec2 centre=i==0?vec2(484.,225.9):i==1?vec2(490.2,230.6):vec2(495.3,227.8);
      vec2 r=(q-centre)*vec2(1.,1.79);
      float radius=length(r);
      float grain=softNoise(r*.75+float(i)*4.);
      float dist=radius-6.28+.23*(grain-.5)+.12*(noise-.5);
      float broken=smoothstep(.075,.37,grain+.15*noise);
      float mark=bell(dist*1.37)*(.61+.39*noise)*broken;
      vec2 dir=r/max(radius,.1);
      float shine=smoothstep(.1,.96,dot(dir,vec2(-.51,-.86)));
      contact=max(contact,mark*(1.07+.036*float(i)));
      stain+=.38*(1.-smoothstep(5.7,6.9,radius))*(.56+.44*grain);
      gloss=max(gloss,broken*shine*bell((dist+.58)*2.83)*(.53+.19*float(i)));
    }
    vec3 ink=vec3(.118,.046,.014);
    vec3 patina=wood*vec3(1.42,.74,.48);
    rgb=mix(wood,patina,min(.66,stain));
    rgb=mix(rgb,ink,contact);
    rgb+=gloss*vec3(.81,.64,.44);
    a=min(1.,stain*1.5+2.*contact+2.5*gloss);
  `,
  milkyGlass: `
    vec2 d=q-vec2(415.6,181.1);
    vec3 base=paint(q);
    float halo=bell(length(d)/21.)+.23*bell(length(d)/36.);
    float shade=1.-smoothstep(9.,11.,length(d*vec2(1.,1.36)));
    float plume=bell((d.x-.45*d.y)/33.)*bell((d.y-39.)/36.)*smoothstep(1.,18.,d.y);
    float enamel=smoothstep(.28,.86,lum(base));
    float mask=1.-smoothstep(.74,.99,max(abs(c.x),abs(c.y)));
    rgb=expose(base,tint,1.4*halo+1.2*shade+plume*.92,.13);
    a=mask*min(1.,halo*.49+shade*.57+plume*(.56+.42*enamel));
  `,
  breakfastWindow: `
    vec3 light=breakfastSun(q);
    vec3 wood=paint(q);
    float print=smoothstep(.15,.59,lum(wood));
    float textureLine=print*.4;
    float shade=clamp(.64*light.y+.71*light.z,0.,1.);
    float rim=bell((light.y-.24)*5.)*.13;
    float sun=(.83+.24*textureLine+.12*noiseAt(q*1.67))*(1.-shade);
    vec3 bright=expose(wood,vec3(.77,.85,.63),sun+rim,.16);
    vec3 dim=wood*vec3(.47,.56,.71);
    rgb=mix(bright,dim,shade);
    a=light.x*(.44+.56*print);
  `,
  curtainShade: `
    rgb=vec3(.026,.022,.018);
    a=smoothstep(.03,.4,1.-p.y)*smoothstep(.0,.23,min(edge(p.x),p.y*2.));
  `,
  gingham: `
    rgb=paint(q)*clamp(1.+.72*light,.76,1.21);
    vec2 dist=min(p,1.-p)/max(fwidth(p),vec2(.00001));
    a=smoothstep(0.,.95,min(dist.x,dist.y));
  `,
  well: `
    vec2 d=q-vec2(451.,307.);
    float f=smoothstep(-21.,21.,d.x);
    vec3 wall=paint(vec2(433.-d.x*.22,q.y-max(0.,q.y-260.)*1.68));
    vec3 shaft=mix(paint(vec2(445.,q.y)),paint(vec2(456.,q.y)),p.x);
    wall=mix(shaft,wall,smoothstep(227.,255.,q.y));
    vec3 sand=paint(vec2(422.-abs(d.x)*.57,318.+.62*d.y+.14*d.x))*mix(1.13,.65,f);
    rgb=mix(wall,sand,smoothstep(275.,293.,q.y+.18*d.x));
    if(q.x>463. && q.y<309.){
      float post=smoothstep(463.,466.,q.x)*(1.-smoothstep(474.,477.,q.x))*(1.-smoothstep(277.,308.,q.y));
      rgb=mix(rgb,paint(vec2(q.x,240.+(q.y-240.)*.55)),post);
    }
    float shine=bell(length((d-vec2(-2.,42.))/vec2(29.,39.)));
    rgb+=tint*shine*(.38+.1*cos(3.14159*t))+.029*(noiseAt(q*1.8)-.5);
    a=smoothstep(0.,min(13.,p.y*.4),edge(p.x)*p.y);
  `,
  wellShadow: `
    // Transform the tip around the actual axle, including its rise.
    vec2 tip=projectedSwing(vec2(450.6,343.),t);
    vec2 delta=q-tip;
    float grains=noiseAt(q*1.3)-.5;
    float coast=1.-smoothstep(366.,378.,q.y-.27*(q.x-439.));
    float within=smoothstep(302.,328.,q.y)*coast;
    float z=delta.y+.39*delta.x;
    float x=delta.x-.61*delta.y;
    float umbra=bell((x+22.)*.036)*bell((z-4.+grains)*.092);
    float limb=bell((x+27.)*.026)*bell((z-4.)*.062);
    float hook=bell((delta.x+3.)*.18)*bell((z-2.3)*.46);
    float weight=.51*umbra+.21*limb+.49*hook;
    rgb=vec3(.145,.083,.041)+.04*grains;
    a=weight*within*fade;
  `,
  wellReturn: `
    vec2 spot=q-projectedSwing(vec2(450.6,343.),t);
    float u=spot.x;
    float h=spot.y;
    float light=bell((u-7.+.48*h)*.074)*bell(h*.077);
    float grit=noiseAt(floor(q*2.45));
    float sand=bell((h+.42*u-6.+.85*grit)*.32)*bell(u*.041);
    float flake=smoothstep(.91,.995,grit)*bell((h+.44*u-6.)*.106)*bell(u*.076);
    rgb=mix(vec3(1.,.49,.11),vec3(1.,.97,.68),smoothstep(.2,1.1,light+flake+sand*.57));
    a=fade*(light*.24+.14*sand+.19*flake);
  `,
  wellShaft: `
    // Light through the bars across the well. Modulate only the painted beams.
    vec3 base=paint(q);
    float ray=q.y+.425*(q.x-313.)-395.;
    float brass=q.x-310.+.21*ray;
    float source=smoothstep(.042,.26,base.r-base.b)*smoothstep(.18,.68,lum(base));
    float shade=.72*bell((brass-43.*sin(t*3.14159265))*.038);
    float side=smoothstep(201.,253.,q.x)*(1.-smoothstep(379.,411.,q.x));
    float stripes=bell((ray+9.)*.099)+bell((ray-10.)*.116);
    rgb=mix(expose(base,vec3(1.,.83,.48),1.31,.09),.32*base,shade);
    a=source*side*stripes*fade;
  `,
  copperHatch: `
    vec3 base=paint(q);
    vec2 delta=q-vec2(611.6,135.3);
    vec2 door=q-vec2(714.,188.);
    door.y-=.37*door.x;
    float radial=length(door/vec2(33.6,37.8));
    float copper=1.-smoothstep(.94,1.12,radial);
    float lip=bell((radial-1.04)*13.);
    float lamp=bell(length(delta*vec2(.063,.045)));
    float relay=sin(3.14159265*t);
    float arc=bell((door.x+door.y*.27+16.+7.*relay)*.09);
    float bevel=clamp(.64+2.45*(lum(base)-lum(blurPaint(q,3.))),.15,1.35);
    float shadow=0.;
    for(int i=0;i<3;i++){
      vec2 joint=silhouette[i].xy;
      float reach=smoothstep(615.,665.,joint.x)*(1.-smoothstep(223.,274.,joint.y));
      vec2 d=q-joint-vec2(31.-float(i)*2.4,10.+float(i)*1.4);
      float shape=length(d*vec2(.91,.87))-silhouette[i].z*1.26;
      shadow=max(shadow,reach*(1.-smoothstep(-3.5,8.5,shape)));
    }
    float floor=bell(length((q-vec2(644.,239.))*vec2(.023,.047)));
    float gate=copper*(.37+.55*arc)+.41*lip;
    float wall=bell(length((delta-vec2(13.,32.))*vec2(.032,.021)));
    rgb=expose(base,tint,(1.02*wall+1.44*gate+.97*floor)*bevel,.088);
    rgb+=vec3(1.,.78,.42)*(.26*lamp+.41*bell(length(delta*.37)));
    rgb=mix(rgb,.46*base,shadow*.78);
    a=fade*clamp(.79*shadow+1.43*wall+1.5*lamp+gate*1.27+.64*floor,0.,1.);
  `,
  copperSteps: `
    vec3 base=paint(q);
    float rung=q.y-.441*q.x;
    float height=smoothstep(0.,1.,1.-p.y);
    float grain=lum(base)-lum(blurPaint(q,3.));
    float wear=smoothstep(-.024,.066,grain);
    float treads=bell((p.x-.4)*3.);
    float sky=.64*(1.-height)+.61*bell((rung-85.-14.*sin(3.14159265*t))*.022);
    rgb=expose(base,mix(vec3(.41,.76,.86),tint,height),1.47*wear+.12,.094);
    a=fade*(.25+.61*treads)*(.59*sky+.89*height);
  `,
  brassBob: `
    vec3 base=paint(q);
    float s=sin(3.14159265*t);
    vec2 site=q-vec2(447.8,309.7);
    vec2 d=vec2((site.x-.19*site.y)/21.2,site.y/26.4);
    float r=length(d);
    float face=1.-smoothstep(.91,1.04,r);
    float polish=.92+.08*cos(105.*r+noiseAt(q)*3.1);
    float high=dot(d,vec2(.94,.34))+.76*s-.05;
    float ribbon=bell(high*5.2)+.51*bell((high-.17)*13.);
    float beam=ribbon*face*polish;
    float rim=bell((r-.93)*32.)*smoothstep(-.69,.75,d.x-s*.75);
    float lip=bell((r-.319)*50.)*smoothstep(-.16,.55,-d.y+s*.39);
    float hub=bell(length(d+vec2(.08*s,.056))*13.);
    float muted=face*(1.-smoothstep(-.98,.47,high));
    vec3 returnLight=vec3(1.,.53,.14);
    vec3 skylight=vec3(.81,.98,1.);
    rgb=base*(1.-.34*muted);
    rgb+=mix(skylight,returnLight,smoothstep(-.64,.65,d.y))*(beam*.28+.34*rim+.26*lip+.45*hub);
    rgb+=returnLight*.15*face*smoothstep(.31,.97,d.y)*bell((d.x+.42*s)*2.);
    float rod=(1.-smoothstep(243.,260.,q.y))*smoothstep(.38,.88,p.x);
    rgb+=tint*.28*rod*bell((q.y-197.-87.*s)*.027);
    a=smoothstep(0.,.63,edge(p.x)*p.y);
  `,
  keyglint: `
    float r=length(c);
    float flick=pow(.5+.5*cos(t*.77+.38*sin(.6*t)),18.);
    float pointLight=bell(r*22.);
    float glint=bell(c.y*48.)*bell(c.x*5.4)+.55*bell(c.x*54.)*bell(c.y*9.);
    rgb=mix(tint,vec3(1.,.98,.84),pointLight);
    a=.72*pointLight+.13*bell(r*4.5)+flick*(.68*glint+.46*bell(r*7.));
  `,
  blinds: `
    // Window bars are fixed in the building. The passing light changes
    // their contrast, never their spacing or orientation.
    vec3 b=paint(q);
    float sheen=clamp(.4+lum(b)*.79+2.*(lum(b)-lum(blurPaint(q,3.))),.1,1.);
    rgb=expose(b,tint,2.28,.068);
    a=windowBeam(c,t,phase)*sheen;
  `,
  inlaidStone: `
    // Scatter the small reflected lights in the darker stone. Use the veining
    // for both breakup and distortion so the highlights stay fixed to it.
    vec3 stone=paint(q);
    float vein=lum(stone)-lum(blurPaint(q,3.4));
    vec2 d=q-vec2(381.,522.);
    d.y+=.13*d.x;
    float grain=softNoise(q*vec2(1.25,.33));
    vec2 v=d+vec2((grain-.5)*2.+vein*8.,(grain-.5)*6.+vein*17.);
    float arc=1.-smoothstep(45.,62.,abs(v.x));
    float fall=v.y+14.-.0062*v.x*v.x;
    float angle=.16*v.x+.000017*v.x*v.x*v.x+.11*sin(.3*v.x);
    float beads=bell(1.85*sin(angle))*bell(fall*.18);
    float trails=bell(4.2*sin(angle))*bell((fall-5.)*.09);
    float facets=.24+.76*smoothstep(.32,.72,grain+.8*vein);
    float sheen=bell(length(v*vec2(.017,.036)));
    float mist=.62+.33*grain+.08*sin(.19*v.x+1.4*t);
    float shine=arc*mist*(facets*(.83*beads+.91*trails)+.45*sheen);
    float dark=1.-smoothstep(.14,.48,lum(stone));
    rgb=expose(stone,tint,shine*1.8,.21)+.12*max(vein,0.)*tint;
    a=fade*min(.94,shine+.27*sheen)*(.12+.84*dark);
  `,
  opalBulb: `
    // Each wick is registered against one socket on the printed brass rim.
    vec2 dir=(p-.5)*vec2(26.,30.);
    float radius=length(dir*vec2(1.,.88));
    float pearl=1.-smoothstep(.62,1.63,length(dir*vec2(1.,.48)));
    float glint=bell(dir.x*2.4)*bell(dir.y*.125)+.68*bell(dir.y*2.7)*bell(dir.x*.18);
    float aura=bell(radius*.255)+.31*bell(radius*.12);
    vec3 paper=paint(q);
    float warm=.924+.055*sin(t)+.034*sin(2.17*t);
    vec3 core=mix(vec3(1.,.58,.24),vec3(1.,.985,.78),.46+.53*pearl);
    rgb=mix(expose(paper,tint,warm*aura*3.64,.22),core,min(1.,pearl+.34*glint));
    a=fade*min(1.,warm*(aura*.93+pearl+.42*glint));
  `,
  leadGlass: `
    vec3 print=paint(q);
    float edgeLight=max(0.,lum(print)-lum(blurPaint(q,2.7)));
    vec2 d=q-vec2(385.,317.);
    float strands=1.-smoothstep(.71,1.13,length((d-vec2(0.,-6.))*vec2(.028,.021)));
    float basket=1.-smoothstep(.78,1.06,length((d-vec2(0.,22.))*vec2(.017,.035)));
    float lustre=pow(max(0.,sin(.45*d.x+.18*d.y+noiseAt(q*.15)*5.+1.34*t)),7.);
    float pin=smoothstep(.024,.18,edgeLight)*(.26+1.16*lustre);
    float light=max(strands,basket);
    float base=smoothstep(.063,.62,lum(print));
    rgb=expose(print,vec3(1.,.72,.39),1.49*light+3.4*pin,.084)+pin*vec3(.33,.53,.74);
    a=fade*min(.94,light*(.21+.71*base+1.31*pin));
  `,
  crystal: `
    // Only hard, bright features in the original metal pick up a glint.
    vec3 b=paint(q);
    float edgeLight=max(0.,lum(b)-lum(blurPaint(q,3.3)));
    float sparkle=.5+.5*sin(1.74*t+c.x*9.+c.y*5.+noiseAt(q*.125)*9.);
    rgb=expose(b,tint,2.9,.23);
    a=radial(c)*smoothstep(.045,.31,edgeLight)*(.16+.84*pow(sparkle,6.));
  `,
  dance: `
    // Grazing light on lacquer. An elongated reflection follows the spot.
    vec2 offset=c-vec2(.59*cos(t),.27*sin(t*1.71));
    vec3 b=paint(q);
    float grainLight=clamp(.39+3.*(lum(b)-lum(blurPaint(q,3.4))),.09,1.);
    float pool=bell(length(offset*vec2(3.4,2.5)));
    float streak=bell(length(offset*vec2(7.,1.18)));
    a=radial(c)*(.66*pool+.77*streak)*grainLight;
    rgb=expose(b,tint,3.,.18);
  `,
  playroom: `
    vec4 beam=playroomSun(q,time);
    vec3 b=paint(q);
    float bright=smoothstep(.06,.48,lum(b));
    float band=q.y+.223*q.x;
    float surround=1.-smoothstep(35.,62.,min(abs(band-579.),abs(band-697.)));
    vec3 shadow=b*vec3(.56,.66,.79);
    rgb=mix(shadow,expose(b,beam.rgb,1.08,.037),beam.w);
    a=surround*fade*(.44+.56*bright);
  `,
  coatPegs: `
    // The two dull tin frames follow the slope of the painted pegs.
    float aa=clamp(fwidth(q.x)*.72,.12,.79);
    vec2 d=q-vec2(125.6,412.5);
    d.y+=.49*d.x;
    d.x-=clamp(floor(.5+d.x/7.87),0.,1.)*7.87;
    float frame=max(abs(d.x)-3.52,abs(d.y)-2.24);
    float contact=max(abs(d.x+.34)-3.59,abs(d.y-.76)-2.35);
    vec3 wall=paint(q);
    vec3 tin=mix(vec3(.17,.13,.1),vec3(.71,.68,.57),smoothstep(-.4,1.8,-d.y+.15*d.x));
    float ink=smoothstep(.28,.45,abs(fract(d.x*1.05+.15*sin(4.1*d.x))-.5));
    vec3 name=vec3(.73,.64,.49)*(.94-.42*ink*(1.-smoothstep(.35,1.03,abs(d.y))));
    vec3 metal=mix(tin,name,1.-smoothstep(-.8-aa,-.8+aa,frame));
    rgb=wall*(.47+.53*smoothstep(-.4,.94,contact));
    rgb=mix(rgb,metal,1.-smoothstep(-aa,aa,frame));

    // String tied high on the last card. A breeze moves the lower edge
    // about the pin and lifts its shadow slightly away from the plaster.
    vec2 r=q-vec2(115.8,410.9);
    float drift=.08*sin(2.15*time)+.04*sin(3.1*time+.57);
    r.x-=(.19+drift)*r.y;
    r.y+=.32*r.x;
    vec2 tag=r-vec2(.0,4.52);
    vec2 face=abs(tag);
    float paper=max(max(face.x-5.12,face.y-4.12),face.x-tag.y-7.8);
    float shade=max(abs(tag.x+.68+drift*3.)-5.31,abs(tag.y-1.)-4.24);
    rgb*=.48+.52*smoothstep(-.5,1.69,shade);
    float hole=length(r-vec2(0.,1.42));
    float L=min(max(abs(tag.x+2.95),abs(tag.y+.18)-1.46),max(abs(tag.x+2.18)-.76,abs(tag.y-1.28)));
    float I=max(abs(tag.x+.31),abs(tag.y+.23)-1.4);
    float V=max(abs(abs(tag.x-2.32)-.45*(1.42-tag.y)),abs(tag.y+.01)-1.52);
    float crayon=1.-smoothstep(.18,.35+aa,min(L,min(I,V)));
    float pencil=(1.-smoothstep(.03,.32+aa,abs(tag.y-2.78)))*smoothstep(.16,.58,abs(sin(tag.x*6.1)));
    vec3 card=mix(vec3(1.,.88,.63),vec3(.69,.12,.044),max(crayon,.83*pencil));
    card*=.79+.14*noiseAt(3.*q)+.06*smoothstep(-4.,3.,-tag.y);
    rgb=mix(rgb,card,smoothstep(.15,.64,hole)*(1.-smoothstep(-aa,aa,paper)));
    float thread=abs(length((r-vec2(0.,.36))*vec2(1.26,.63))-.84);
    rgb=mix(rgb,vec3(.91,.72,.44),1.-smoothstep(.05,.17+aa,thread));

    vec2 pin=q-vec2(115.8,410.33);
    vec3 nail=mix(vec3(.15,.11,.07),vec3(.95,.71,.39),1.-smoothstep(.0,.62,length(pin-vec2(.23,-.32))));
    rgb=mix(rgb,nail,1.-smoothstep(.59,.73+aa,length(pin)));

    // Double strand around the dark hook. End the loop above the door.
    vec2 yarn=q-vec2(118.4,425.46);
    yarn.x+=.28*yarn.y+.23*sin(.82*yarn.y+time)*smoothstep(-2.,2.,yarn.y);
    float strand=abs(length(yarn*vec2(1.,.68))-2.04);
    float knot=length((yarn-vec2(1.6,-2.67))*vec2(.8,1.));
    float loose=length((yarn-vec2(2.17,-1.03))*vec2(1.5,.41));
    float wool=min(min(strand-.52,knot-.96),loose-.51);
    vec3 orange=mix(vec3(.71,.16,.025),vec3(1.,.56,.085),.59-.27*sign(yarn.y)+.14*sin(q.y*6.3+q.x));
    rgb*=.53+.47*smoothstep(-.36,1.32,wool);
    rgb=mix(rgb,orange,1.-smoothstep(-aa,aa,wool));
    a=fade;
  `,
  stained: `
    // Simulate coloured daylight through leaded glass. Hues come from
    // the illustrated panes and shift very slowly with the light outside.
    vec3 b=paint(q);
    vec4 pane=glassBeam(c,t);
    rgb=expose(b,mix(pane.rgb,tint,.17),1.74,.05);
    a=pane.a*smoothstep(.05,.37,lum(b));
  `,
  passer: `
    // A collar, brow and shoulder coat recede behind frosted glass.
    float age=mod(t,17.);
    float stride=age*5.27;
    vec2 v=vec2((p.x+.54)*param-.47*age,p.y-.013*cos(2.*stride));
    float head=length((v-vec2(.04,.224))*vec2(1.23,.94))-.116;
    float hat=length((v-vec2(.062,.162))*vec2(.72,3.7))-.119;
    float neck=length((v-vec2(.017,.323))*vec2(1.,.62))-.074;
    float coat=length(vec2(v.x+.023,(v.y-.619)*.57))-.189;
    float tread=abs(abs(v.x+.036)-abs(.158*sin(stride))*smoothstep(.67,1.,v.y))-.078;
    float arm=abs(v.x+.081-.102*sin(stride+.28)*smoothstep(.37,.74,v.y))-.074;
    float shape=min(min(head,hat),min(neck,min(coat,max(.61-v.y,tread))));
    shape=min(shape,max(abs(v.y-.565)-.191,arm));
    vec3 glass=paint(q);
    float value=lum(glass);
    float diffusion=.047+.05*lum(blurPaint(q,3.));
    a=fade*(1.-smoothstep(-diffusion,diffusion,shape))*smoothstep(.11,.4,value);
    rgb=glass*vec3(.28,.33,.36);
  `,
  flight: `
    // Motion alternates between flapping and short glides. Each bird
    // turns separately. Luminance occlusion keeps the mullions in front.
    a=0.;
    for(int i=0;i<4;i++){
      float n=float(i),cycle=mod(t,21.);
      float offset=hash(n+14.);
      float x=cycle*.138-.16-n*.084;
      vec2 v=(p-vec2(x,.41+.28*offset+.061*sin(t*1.16+n)))*vec2(29.,8.)*(.87+.61*offset);
      float wing=abs(v.x);
      float beat=.39*sin(t*10.+n*2.)*smoothstep(-.46,.41,cos(t*1.49+n*.76))-.18;
      float d=v.y-beat*wing+.124*sin(wing*3.67);
      a+=max(bell(d*14.)*(1.-smoothstep(.49,.98,wing)),bell(length(v*vec2(3.,8.))));
    }
    vec3 sky=paint(q);
    rgb=sky*.42+tint;
    a*=fade*smoothstep(.21,.61,lum(sky));
  `,
  scurry: `
    float s=mod(t,18.);
    // The mouse dashes, stops to sniff, then bolts for the baseboard.
    float x=.43*smoothstep(.3,1.63,s)+.68*smoothstep(3.08,4.72,s)-.047;
    float moving=clamp(1.-smoothstep(1.27,1.7,s)+smoothstep(3.,3.41,s),0.,1.);
    vec2 v=vec2((p.x-x)*param,c.y+.045*sin(29.*s)*moving+.095*sin(8.*x));
    float body=length((v+vec2(.05,.02))*vec2(.81,1.51))-.39;
    float head=length((v-vec2(.37,-.01))*vec2(.84,1.12))-.16;
    float snout=length((v-vec2(.48,.031))*vec2(.9,1.55))-.122;
    float ear=length(v-vec2(.285,-.161-.017*sin(15.*s)))-.079;
    float tail=abs(v.y-.082-.097*sin(v.x*4.+x*46.))-.021;
    tail=max(tail,abs(v.x+.86)-.56);
    float feet=length(vec2(abs(v.x)-.23-.07*cos(s*29.)*moving,v.y-.212))-.061;
    float shape=min(snout,min(min(body,feet),min(tail,min(head,ear))));
    float fur=1.-smoothstep(-.016,.043,shape);
    float shadow=bell(length((v-vec2(0.,.25))*vec2(1.66,5.)));
    a=fade*max(fur,.61*shadow);
    rgb=vec3(.025,.019,.017)+vec3(.159,.128,.108)*fur*(.63-v.y+.19*noiseAt(q*3.));
    rgb+=vec3(.47,.36,.26)*bell(length(v-vec2(.405,-.047))*36.);
  `,
  sparks: `
    float age=mod(t,param);
    float heat=0.;
    float glow=0.;
    if(age<1.19){
      for(int i=0;i<24;i++){
        float n=float(i)+floor(t/param)*37.;
        float s=age-.42*hash(n+9.);
        if(s>0. && s<.76){
          float dx=(hash(n+2.)-.64)*1.22, dy=-.77*hash(n);
          vec2 delta=p-vec2(.5+dx*s,.25+dy*s+1.84*s*s);
          vec2 vel=vec2(dx,dy+3.68*s);
          float k=clamp(dot(vel,delta)/max(.0001,dot(vel,vel)),-.027,0.);
          float d=length(delta-k*vel);
          float energy=(1.-smoothstep(.22,.42+.31*hash(n+4.),s))*(1.+k*24.);
          heat+=bell(d*189.)*energy;
          glow+=bell(d*37.)*energy;
        }
      }
    }
    rgb=mix(tint*vec3(1.,.63,.47),vec3(1.,.95,.77),min(1.,heat*1.2));
    a=(heat+.21*glow)*fade;
  `,
  // A hot contact on the wheel rim. The chips travel down the slope of
  // the worktop, rebound once and lose their white core as they cool.
  grinding: `
    float age=mod(t,param);
    vec2 d=(p-.5)*vec2(96.,64.)+vec2(-19.,6.);
    float strike=smoothstep(.0,.06,age)*(1.-smoothstep(.40,.52,age));
    float hot=0.;
    float copper=0.;
    for(int i=0;i<30;i++){
      float seed=float(i)+floor(t/param)*43.;
      float s=age-.40*hash(seed+7.);
      if(s<0.||s>.72) continue;
      float vx=-24.-65.*hash(seed+3.);
      float vy=-23.+68.*hash(seed+1.);
      // Height above the bench is measured along its projected slope.
      float slope=.42;
      float gravity=188.;
      float down=vy+slope*vx;
      float h=4.+5.*hash(seed+5.);
      float hit=(sqrt(down*down+4.*gravity*h)-down)/(2.*gravity);
      float rebound=.29*(down+2.*gravity*hit);
      float skip=max(0.,s-hit);
      if(skip>rebound/gravity)continue;
      vec2 v=vec2(vx,vy+2.*gravity*s);
      vec2 place=vec2(vx*s,s*(vy+gravity*s));
      if(s>hit){
        place.x=vx*(hit+.53*skip);
        place.y=h-slope*place.x+skip*(gravity*skip-rebound);
        v=vec2(.53*vx,-slope*.53*vx+2.*gravity*skip-rebound);
      }
      vec2 gap=d-place;
      float tail=clamp(-dot(gap,v)/max(dot(v,v),1.),0.,.031);
      float distanceToChip=length(gap+tail*v);
      float energy=(1.-smoothstep(.12,.68,s))*(1.-tail*30.)*(1.-.6*smoothstep(0.,.04,skip));
      hot+=energy*bell(distanceToChip*3.8);
      copper+=energy*bell(distanceToChip*.86);
    }
    float contact=strike*(.73+.21*sin(63.*age)+.06*cos(183.*age));
    hot+=contact*1.4*bell(length(d)*.84);
    copper+=contact*2.3*bell(length(d)*.21);
    float spill=contact*bell(length((d-vec2(-5.,7.))*vec2(.064,.14)));
    // Pick up the heat along the bevel, foreshortened with the wheel.
    vec2 hub=d-vec2(1.3,-12.5);
    vec2 disc=vec2(hub.x/11.2,(hub.y-.49*hub.x)/14.82);
    float rim=bell(24.*(length(disc)-.91))*smoothstep(.14,.87,disc.y);
    float spin=.56+.44*cos(5.*atan(disc.y,disc.x)+37.*age);
    copper+=rim*(.31+spin)*smoothstep(.0,.07,age)*(1.-smoothstep(.4,.81,age));
    rgb=mix(vec3(1.,.32,.07),vec3(1.,.98,.79),clamp(hot*1.6+.22*copper,0.,1.));
    a=(hot+.22*copper+.19*spill)*fade;
  `,
  drift: `
    vec2 f=q*vec2(.013,.034);
    vec2 offset=vec2(t*.34,-.18*t);
    float low=cloud(f-offset+phase);
    float fog=cloud(f*1.81+low*1.81-offset*1.67);
    float lit=lum(blurPaint(q,4.1));
    a=radial(c)*smoothstep(.34,.84,fog)*(.21+.46*lit)*smoothstep(.013,.076,lit);
    rgb=mix(tint,paint(q),.26);
  `,
  // The side door. Its glass has been black since Gala night (Dag's sheet says
  // so), and once he has the boards off (param 1) the wood under them is
  // carried down each plank from above and up from below. z counts the pixels
  // of the painting.
  blackout: `
    vec2 z=q*5.12;
    float lod=max(0.,log2(length(fwidth(z))*.71));
    vec4 boards[3]=vec4[3](vec4(3655.,2583.,3796.,2880.),vec4(3676.,2700.,3792.,3052.),vec4(3668.,2848.,3809.,2760.));
    vec3 wide=vec3(19.,19.,23.);
    float under=0.,up=z.y,down=z.y;
    for(int i=0;i<9;i++){
      vec4 b=boards[i%3];
      float w=wide[i%3];
      vec2 d=normalize(b.zw-b.xy),v=z-b.xy;
      float along=dot(v,d),reach=length(b.zw-b.xy);
      under=max(under,(1.-smoothstep(w-4.,w,abs(v.x*d.y-v.y*d.x)))*smoothstep(-11.,-8.,along)*(1.-smoothstep(reach+8.,reach+11.,along)));
      if(z.x<b.x-12. || z.x>b.z+12.) continue;
      float mid=b.y+v.x*d.y/d.x,half_=(w+2.)/abs(d.x);
      if(abs(up-mid)<half_) up=mid-half_;
      if(abs(down-mid)<half_) down=mid+half_;
    }
    under*=param;
    float sill=2748.+.447*(z.x-3711.);
    vec2 inset=vec2(min(z.x-3710.,3789.-z.x),min(z.y-2545.,sill-z.y));
    float frame=smoothstep(-1.,1.,min(inset.x,inset.y));
    // Where a board hid the window, the leads are drawn on from where they stop.
    float leads=min(min(abs(z.x-3731.5),abs(z.x-3766.)),abs(z.y-2729.-.417*(z.x-3740.)))-3.4;
    vec3 paper=blurPaint(q,lod);
    // Lamplight on the wood is as bright as the panes, but never as blue.
    float seen=smoothstep(.085,.16,paper.b);
    float glass=frame*mix(seen,smoothstep(-.8,.8,leads),under);
    float mixer=clamp((z.y-up)/max(1.,down-up),0.,1.);
    // No daylight is carried down out of the window into the wood.
    if(z.x>3706. && z.x<3793. && up<sill+4.) mixer=1.;
    // Nor the shine up off the knob, nor the threshold.
    if(z.x>3749. && z.x<3775. && down>2790. && down<2872.) down=2876.;
    float foot=3002.+.41*(z.x-3652.);
    if(down>foot-2.){ down=foot+7.; mixer=smoothstep(-1.5,1.5,z.y-foot); }
    vec3 wood=mix(blurPaint(vec2(z.x,up)/5.12,lod),blurPaint(vec2(z.x,down)/5.12,lod),smoothstep(0.,1.,mixer));
    wood=mix(paper,wood*(.9+.2*noiseAt(vec2(z.x*.9,z.y*.06))),under);
    // A letter flap with a bent hinge.
    vec2 f=vec2(z.x-3719.,z.y-2829.-.53*(z.x-3719.));
    float plate_=1.-smoothstep(-.8,.8,max(abs(f.x)-19.,abs(f.y)-7.));
    vec3 brass=vec3(.30,.19,.085)*(.72+.5*smoothstep(5.,-6.,f.y))+.09*bell((f.y+5.)*.9);
    brass*=1.-.75*bell((f.y-4.6)*.9);
    float shade=1.-smoothstep(0.,7.,max(abs(f.x-2.)-19.,abs(f.y-4.)-7.));
    float iron=max(shade,plate_);
    wood=mix(wood*(1.-.55*shade),brass,plate_);
    // And a bolt, shot, with its two staples.
    vec2 g=vec2(z.x-3790.,z.y-2905.-.447*(z.x-3790.));
    float bar=max(abs(g.x)-23.,abs(g.y)-2.7);
    float staple=max(min(abs(g.x+13.),abs(g.x-14.))-2.6,abs(g.y)-6.2);
    float shot=1.-smoothstep(-.8,.8,min(min(bar,staple),length(g-vec2(-2.,4.))-3.9));
    vec3 steel=vec3(.20,.145,.10)*(.62+.6*smoothstep(4.,-3.,g.y))+.07*bell(g.y+1.6);
    shade=1.-smoothstep(0.,6.,max(abs(g.x)-23.,abs(g.y-3.)-5.));
    wood=mix(wood*(1.-.5*shade),steel,shot);
    iron=max(iron,max(shade,shot))*param;
    // Black gloss, put on in a hurry with a wide brush.
    float brush=noiseAt(vec2(z.x*.10,(z.y-.4*z.x)*.62))+.5*noiseAt(vec2(z.x*.23,(z.y-.4*z.x)*1.3));
    vec3 black=vec3(.033,.032,.034)+vec3(.024,.024,.026)*brush*brush;
    rgb=mix(wood,black,glass);
    a=max(glass,max(under,iron));
  `,
}
