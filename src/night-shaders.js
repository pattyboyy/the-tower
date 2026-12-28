export const guardProjection = `
  uniform vec2 guard[14];
  float wetStroke(vec2 at,vec2 start,vec2 finish,float width){
    vec2 v=finish-start;
    float along=clamp(dot(at-start,v)/max(dot(v,v),.001),0.,1.);
    vec2 d=(at-start-v*along)/width;
    return 1.-smoothstep(.03,1.,dot(d,d));
  }
`

export const silhouette = `
    // A collar, brow and shoulder coat recede behind frosted glass.
    float age=mod(t,17.);
    float stride=age*5.27;
    vec2 v=vec2((pane.x+.54)*param-.47*age,pane.y-.013*cos(2.*stride));
    float head=length((v-vec2(.04,.224))*vec2(1.23,.94))-.116;
    float hat=length((v-vec2(.062,.162))*vec2(.72,3.7))-.119;
    float neck=length((v-vec2(.017,.323))*vec2(1.,.62))-.074;
    float coat=length(vec2(v.x+.023,(v.y-.619)*.57))-.189;
    float tread=abs(abs(v.x+.036)-abs(.158*sin(stride))*smoothstep(.67,1.,v.y))-.078;
    float arm=abs(v.x+.081-.102*sin(stride+.28)*smoothstep(.37,.74,v.y))-.074;
    float shape=min(min(head,hat),min(neck,min(coat,max(.61-v.y,tread))));
    shape=min(shape,max(abs(v.y-.565)-.191,arm));
`

// Coordinates follow each surface in the painting. Clock phase is in seconds
// for timed events, so the mechanical cues and their lighting stay together.
export const night = {
  // Two views of the same carton, one in the gilt mirror by the door.
  // Borrow uninterrupted boards from inside the dance circle, grading
  // them back into the piano shadow. Keep all three fallen bulbs.
  bulbBox: `
    if(q.x<300.) {
      vec2 d=q-vec2(211.,162.);
      float side=d.x+.17*d.y;
      float end=d.y-.37*d.x;
      float rim=max(max(-7.-side,side-7.95),max(-5.3-end,end-5.25));
      float wood=lum(paint(d+vec2(409.,345.)))-.54-.01*d.y;
      float light=smoothstep(-5.,14.,-d.x+.49*d.y);
      rgb=mix(vec3(.242,.136,.068),vec3(.52,.211,.072),light)+wood*.28;
      a=1.-smoothstep(.36,2.4,rim);
    } else {
      vec2 d=q-vec2(483.,290.);
      float top=max(-.393*(d.x-3.4),.51*(d.x-3.4))-10.85;
      float foot=10.1-max(-.427*(d.x+2.5),.354*(d.x+2.5));
      float rim=max(max(-13.55-d.x,d.x-14.8),max(top-d.y,d.y-foot));
      float loose=min(length(q-vec2(455.12,278.81)),
        min(length(q-vec2(483.22,258.05)),length(q-vec2(473.68,300.91))));
      vec3 oil=paint(q);
      if(param>.5 && rim<5. && loose>2.1) {
        float wood=lum(paint(q+vec2(-76.,55.)))-.535-.009*d.y-.0017*d.x;
        float light=clamp(.41+.024*d.y-.023*d.x+.32*smoothstep(3.,14.,d.y),0.,1.);
        rgb=mix(vec3(.229,.148,.069),vec3(.437,.287,.134),light)+wood*vec3(.41,.31,.22);
        a=(1.-smoothstep(1.15,4.9,rim))*smoothstep(2.1,3.2,loose);
      } else {
        // A narrow reflection crosses the glass, not the cardboard.
        float pearl=smoothstep(.33,.66,lum(oil));
        float gleam=bell((q.x+.65*q.y-667.-29.*sin(.86*t))*.23);
        float pool=bell(length((d+vec2(-.9,4.))*vec2(.078,.203)))*(1.-param);
        float lamp=bell(loose*.32);
        a=(pool+lamp)*(.24+.6*gleam)+pearl*(.31+.62*gleam);
        a*=max(1.-smoothstep(1.5,6.,loose),(1.-param)*(1.-smoothstep(.4,2.,rim)));
        rgb=mix(tint,vec3(1.,.97,.84),pearl);
      }
    }
  `,
  // A row of cases catches one moving window reflection. The dial hands
  // never advance. After the pledge is returned only the red pile remains.
  watchTray: `
    vec2 grid=p*vec2(7.,5.);
    vec2 slot=floor(grid);
    float index=slot.x+7.*slot.y;
    float brass=hash(index+.173);
    vec2 local=fract(grid)-vec2(.48,.54);
    local.x += .036*(brass-.5);
    float r=length(local);
    float graininess=softNoise(q*4.)+.4*softNoise(q*13.);
    float wall=smoothstep(0.,.12,min(edge(p.x),edge(p.y)));
    a=smoothstep(0.,.065,min(edge(p.x),edge(p.y)));
    float seam=bell((abs(local.y+.04)-.50)*22.);
    rgb=vec3(.50,.152,.14)*(.66+.37*graininess-.17*seam)*(.67+.33*wall);
    if (param<.5 && index<34.) {
      float width=clamp(length(fwidth(grid))*.28,.026,.21);
      vec3 metal=mix(vec3(.71,.69,.61),tint,brass);
      vec2 d=local+vec2(0.,.357);
      float bow=1.-smoothstep(.014,.014+width,abs(length(d)-.064));
      rgb=mix(rgb,metal,bow*.73);
      float shadow=1.-smoothstep(.23,.45,length(local-vec2(.025,.07)));
      rgb*=1.-shadow*.72;
      float rim=1.-smoothstep(.307-width,.307+width,r);
      float face=1.-smoothstep(.246-width,.246+width,r);
      float glint=bell((local.y+.13*local.x+.21)*14.);
      float light=bell((p.x+.32*p.y-.64-.86*sin(.92*t))*8.);
      vec3 edgeMetal=metal*(.56+.32*glint+.51*light);
      float hands=min(length(local-clamp(dot(local,vec2(-.866,.5)),0.,.201)*vec2(-.866,.5)),
                      length(local-clamp(dot(local,vec2(-.174,-.985)),0.,.153)*vec2(-.174,-.985)));
      vec3 dial=vec3(.96,.90,.76)*(.78+.12*brass);
      dial*=1.-.75*(1.-smoothstep(.007,.012+width,hands));
      rgb=mix(rgb,edgeMetal,rim);
      rgb=mix(rgb,dial,face);
      rgb+=vec3(.82,.94,1.)*glint*rim*(.12+.61*light);
      vec2 tag=local-vec2(.324,-.26);
      float paper=max(abs(tag.x-.29*tag.y)-.062,abs(tag.y)-.098);
      rgb=mix(rgb,vec3(.82,.68,.49),.83*(1.-smoothstep(-width,width,paper)));
    }
    // Project the shadow of the passing coat on the velvet. Drawing
    // the glass over this patch would restore the old faces in shadow.
    float coat=((q.x-403.)/359.+1.04)*359./109.-.47*mod(time+.9,17.)+.023;
    rgb*=.96-.39*(1.-smoothstep(.11,.26,abs(coat)));
  `,
  // The door opens out at an angle. Its light catches the parquet,
  // then dies where the runner crosses the wedge. Two soft interruptions
  // move with the porter's stance on the return to the threshold.
  lampGap: `
    float x=p.x;
    float h=p.y;
    float hinge=smoothstep(.025,.18,x);
    float jamb=1.-smoothstep(.66+h*.15,.97,x);
    float runner=smoothstep(0.,.19,.97-.45*x-h);
    float pool=hinge*jamb*runner*exp(-3.4*h);
    float seam=bell((h-.044)*47.)*smoothstep(0.,.26,edge(x));
    float u=x-param;
    float shadow=(bell((u-.063)*16.)+bell((u+.063)*16.))*smoothstep(.008,.19,h)*speed;
    vec3 base=paint(q);
    float grade=lum(base);
    float joinery=clamp(.74+3.4*(grade-lum(blurPaint(q,2.4))),.42,1.);
    float beam=(pool*(1.1+1.42*joinery)+.63*seam);
    rgb=expose(base,tint,beam,.14);
    rgb*=1.-.66*shadow;
    a=smoothstep(0.,.05,min(edge(x),edge(h)))*smoothstep(.016,.086,grade);
  `,
  doorPlateShade: `
    vec2 v=q-vec2(351.2,318.8);
    v.y+=v.x*.072;
    vec2 outside=max(abs(v)-vec2(13.,5.3),0.);
    float pad=bell(length(outside)*.57);
    vec2 e=(v-vec2(1.+3.4*param,13.7-2.74*param))/vec2(5.48,5.66-1.9*param);
    float ring=bell((length(e)-1.)*(3.65-1.4*param));
    a=fade*max(.87*pad,.77*ring*(1.-.53*param));
  `,
  brushedLift: `
    vec3 door=paint(q);
    float brightness=lum(door);
    float polish=smoothstep(.058,.22,brightness);
    float graininess=softNoise(vec2(q.x*2.6,q.y*.056));
    float x=p.x+.031*(graininess-.5);
    // A rain-streaked blue window in the satin metal. Interrupt it
    // at each return, leaving the dark gap between the leaves.
    float u=x-.051*p.y+.017*sin(time*.42);
    float seam=bell((p.x-.671)*53.);
    float reflection=bell((u-.32)*3.4)+.45*bell((u-.119)*17.);
    float shaft=bell((p.y-.22)*2.41);
    float rivulet=softNoise(vec2(x*43.,p.y*9.-time*1.24));
    float pass=bell((mod(time,10.)-3.9)*.86);
    float cool=reflection*shaft*(.62+.5*rivulet+.43*pass);
    float side=bell((x-.87)*7.)+.1*graininess;
    rgb=expose(door,tint,cool*1.5,.073);
    rgb=expose(rgb,vec3(1.,.55,.26),side*(.41+.55*param),.07);
    rgb*=1.-.37*seam;
    a=fade*polish;
  `,
  liftJewel: `
    vec3 base=paint(q);
    float d=length(c);
    float glow=bell(d*2.9);
    float bulb=bell(length(c*vec2(6.,5.)));
    float tail=bell(c.x*2.4)*bell(c.y*38.);
    float lamp=.27+.73*param;
    rgb=expose(base,tint,(glow*1.34+bulb*4.5+tail*1.77)*lamp,.18);
    a=radial(c);
  `,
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
    // A thin film of water pools between the scuffs. Scatter the higher
    // parts of the figure further across it, leaving the bright flecks.
    float stone=lum(paint(q));
    float relief=stone-lum(blurPaint(q,3.7));
    float grain=noiseAt(q*vec2(.91,3.7))-.5;
    float ripple=.44*sin(q.y*4.6+.27*q.x)+2.43*grain+4.8*relief;
    float height=smoothstep(230.,264.,q.y);
    vec2 at=q+vec2(ripple*(.33+1.47*height),.58*grain);
    float heels=max(wetStroke(at,guard[0],guard[1],2.45),wetStroke(at,guard[3],guard[4],2.53));
    float legs=max(wetStroke(at,guard[0],guard[2],3.41),wetStroke(at,guard[3],guard[5],3.41));
    float coat=wetStroke(at,guard[6],guard[7],7.89);
    float sleeves=max(wetStroke(at,guard[7],guard[12],3.9),wetStroke(at,guard[7],guard[13],3.7));
    float cuffs=max(wetStroke(at,guard[12],guard[12],2.7),wetStroke(at,guard[13],guard[13],2.94));
    float bag=wetStroke(at,guard[8],guard[9],4.72);
    float leather=max(heels,bag);
    float straps=max(wetStroke(at,guard[8]-vec2(0.,2.),guard[8]+vec2(0.,2.),.96),
                     wetStroke(at,guard[9]-vec2(0.,2.),guard[9]+vec2(0.,2.),.96));
    float flag=wetStroke(at,guard[10],guard[11],2.34);
    rgb=mix(tint,vec3(.21,.083,.052),leather);
    rgb=mix(rgb,vec3(.78,.51,.21),straps*(.43+.21*grain)+.42*cuffs);
    rgb=mix(rgb,vec3(.034,.41,.26),flag);
    float polish=smoothstep(.076,.206,stone)*(1.-smoothstep(.027,.157,relief));
    float coverage=max(max(.65*legs,max(.54*sleeves,.62*coat)),max(.76*leather,.56*flag));
    a=fade*polish*coverage*(.91+.51*grain-.45*height);
  `,
  amberTrace: `
    vec3 b=paint(q);
    float relief=lum(b)-lum(blurPaint(q,3.3));
    float gleam=smoothstep(-.055,.12,relief);
    float grain=noiseAt(q*vec2(1.7,4.4));
    float d=c.x+.14*(grain-.5)+.061*sin(4.2*q.y);
    float streak=bell(d*5.3)*bell(c.y*2.48);
    float haze=bell(d*2.6)*bell(c.y*1.9);
    float spark=bell((d+.04*sin(q.y*6.))*13.)*bell(c.y*3.8)*(.4+gleam);
    rgb=mix(tint,vec3(1.,.94,.72),min(1.,gleam*streak+spark));
    a=fade*(.23*haze+streak*(.21+.57*gleam+.24*grain)+.79*spark);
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
  loosePlaster: `
    // Cool grit at the exposed edge, warmer powder off the old lime
    // on the floor. Both clouds expand and drift toward the sash.
    float age=param;
    float puff=max(0.,age-.49);
    vec2 lip=q-vec2(591.-age*7.,241.+age*15.);
    vec2 pile=q-vec2(584.-puff*11.,339.-puff*14.);
    float dust=softNoise(q*.2+vec2(age,2.*age));
    float wisps=softNoise(q*.07+vec2(age*1.7,age));
    float veil=smoothstep(.19,.84,.4*dust+.6*wisps);
    float top=bell(length(lip/vec2(7.+11.*age,9.+23.*age)))
             *smoothstep(0.,.09,age)*(1.-smoothstep(.15,1.15,age));
    float floorDust=bell(length(pile/vec2(8.+21.*puff,4.+16.*puff)))
             *smoothstep(0.,.18,puff)*(1.-smoothstep(.28,1.6,puff));
    rgb=mix(vec3(.68,.72,.75),tint,floorDust);
    float grit=smoothstep(.78,.97,noiseAt(q*1.35+vec2(age*4.,-age*19.)));
    a=(veil+.48*grit)*(.53*top+.81*floorDust);

    // Unequal chips peel from the ragged left edge of the brickwork.
    // Drop to the carpet under gravity, then rebound once and lie flat.
    float aa=clamp(fwidth(q.x)*.7,.22,1.1);
    for(int i=0;i<7;i++){
      float k=float(i);
      float seed=fract(k*.618+.23);
      float elapsed=age-k*.037;
      if(elapsed<0.) continue;
      vec2 start=vec2(589.+seed*7.,236.+1.8*k);
      vec2 land=vec2(571.+seed*23.,326.+seed*15.+mod(k,3.)*4.);
      float hit=sqrt((land.y-start.y)/339.);
      float flight=min(elapsed,hit);
      float bounce=.14+.12*seed;
      float hop=clamp(elapsed-hit,0.,bounce);
      float height=339.*(hit*hit-flight*flight+hop*(bounce-hop));
      vec2 center=vec2(mix(start.x,land.x,flight/hit)+(seed-.74)*31.*hop,land.y);
      vec2 d=q-center;
      float size=.68+2.24*fract(k*.39+.92);
      if(height<16. && max(abs(d.x),abs(d.y))<size*4.){
        float shade=bell(length(d/vec2(size*1.37,size*.59)))*bell(height/8.);
        if(shade*.68>a){rgb=vec3(.083,.058,.04);a=shade*.68;}
      }
      d.y+=height;
      if(max(abs(d.x),abs(d.y))>size*1.7+aa) continue;
      float angle=seed*6.+(flight+hop)*(seed*8.+5.);
      vec2 u=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*d;
      float spin=sin(angle*1.9);
      float settle=smoothstep(.08,bounce,hop);
      float thick=mix(.28+.48*abs(spin),.39+.18*seed,settle);
      float edge=max(abs(u.x+.41*u.y)-size,abs(u.y)-thick*(size-.47*abs(u.x)+.31*u.x));
      float mask=1.-smoothstep(-aa,aa,edge);
      vec3 face=mix(vec3(.24,.21,.19),tint,.47+.31*spin);
      face=mix(face,vec3(.44,.42,.39),.83*settle);
      rgb=mix(rgb,face*(.67+.33*smoothstep(-.5,.5,-u.y)),mask);
      a=max(a,mask);
    }
    a*=fade*(1.-smoothstep(1.19,2.08,age));
  `,
  heldSteam: `
    // A ribbon of vapour over the black pan. It shares the suspended
    // drop's clock and unravels once, with no drift during the hold.
    vec2 d=q-vec2(605.3,279.45);
    float age=max(0.,param-.09);
    float rise=24.*age+4.5*age*age;
    float h=-d.y;
    vec2 advect=vec2(d.x,h-rise);
    float twist=softNoise(advect*.084+4.)-.5;
    float fray=softNoise(advect*.23+twist)-.5;
    float crossflow=smoothstep(3.,48.,h);
    float x=d.x+crossflow*(7.+8.5*sin(advect.y*.145+.41));
    x+=2.3*twist+crossflow*(8.9*twist+3.7*fray);
    float density=0.;
    for(int i=0;i<3;i++){
      float f=float(i);
      float offset=(f-1.)*4.6+3.26*sin(.181*advect.y+2.1*f);
      float width=1.08+crossflow*(1.42+.91*f)+.66*twist;
      float wave=.64+.36*sin(.29*advect.y+f*3.);
      density+=wave*bell((x+offset)/width);
    }
    float core=smoothstep(-1.,3.9,h)*(1.-smoothstep(27.,63.,h));
    float tail=smoothstep(-3.,6.,h-.63*rise);
    vec3 base=paint(q);
    vec3 vapour=mix(vec3(1.,.82,.58),vec3(.68,.85,1.),smoothstep(7.,43.,h));
    rgb=base+(1.-base)*vapour;
    a=fade*core*tail*(.42*density+.076*bell(x/9.))*(.86+.53*fray);
    a*=1.-smoothstep(2.4,2.91,param);
  `,
  kitchenSink: `
    // The cold window breaks into bands on the brushed steel. Keep
    // the reflection inside the basin, behind the two painted cups.
    vec3 base=paint(q);
    vec2 b=q-vec2(525.,254.);
    vec2 box=abs(vec2(.55*b.x+b.y,.55*b.x-b.y));
    float basin=(1.-smoothstep(13.,18.,max(box.x,box.y)))*(1.-smoothstep(537.,541.,q.x));
    float bars=bell((b.x+.44*b.y-3.)/5.)+.57*bell((b.x+.44*b.y+5.)/2.5);
    float shine=bars*basin*(.37+.49*noiseAt(q*vec2(.71,2.3)));
    vec3 silver=vec3(.64,.89,.97);
    rgb=expose(base,silver,shine*1.5,.09);
    a=basin*.82;

    // One bead, arrested in midair. Gravity resumes with the cup.
    float fall=max(0.,param-.16);
    float hit=fall-.173;
    vec2 d=q-vec2(544.55,248.+420.*fall*fall);
    d.y/=1.28+.45*smoothstep(.01,.16,fall);
    float r=length(d);
    float bead=(1.-smoothstep(1.04,1.54,r))*(1.-step(0.,hit));
    vec3 glass=mix(base*.27,silver,.56*bell((r-1.)*3.));
    glass+=tint*bell(length(d+vec2(.44,.47))*1.68);
    rgb=mix(rgb,glass,bead);
    a=max(a,bead);

    // The reflected window trembles inside the nearer enamel rim.
    vec2 u=q-vec2(544.,260.55);
    u.y=(u.y+.19*u.x)*2.14;
    float radius=length(u);
    float water=1.-smoothstep(4.02,5.17,radius);
    float wave=step(0.,hit)*exp(-3.*max(hit,0.));
    float crest=radius-23.*hit;
    float ring=bell(crest)+.57*bell(crest+3.2);
    float shineLine=bell((u.x+.43*u.y-1.6+wave*sin(crest*1.7))/1.37);
    vec3 pool=base*vec3(.41,.53,.62)+silver*(.15+.41*shineLine+.59*wave*ring);
    rgb=mix(rgb,pool,water);
    a=max(a,water*.91);
    float jet=step(0.,hit)*bell((hit-.081)/.057);
    float splash=jet*bell(length((q-vec2(544.55,260.-5.2*jet))*vec2(.86,.48)));
    rgb=mix(rgb,tint,sqrt(splash));
    a=max(a,sqrt(splash));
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
  serviceBell: `
    // The two tocks drive alternating strokes. The clapper leads the shell.
    float beat=fract(t);
    float kick=sin(3.14159265*t)*exp(-6.*beat);
    float tilt=1.09*kick*cos(14.*beat);
    vec2 pin=q-vec2(193.,313.6);
    vec2 d=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*pin;
    float aa=clamp(.57*fwidth(q.x),.14,1.2);
    vec3 base=paint(q);
    vec2 drop=d-vec2(2.7,3.);
    float shade=bell(length((drop-vec2(0.,10.))*vec2(.13,.12)));
    vec3 wall=base*(1.-.86*shade);
    float arm=sin(3.14159265*t)*exp(-8.*beat)*cos(16.*beat);
    float clapper=length(d-vec2(21.*arm,16.3));
    float bead=1.-smoothstep(1.72-aa,1.72+aa,clapper);
    wall=mix(wall,vec3(.26,.16,.07)+.45*tint*bell(clapper),bead);
    float ring=abs(length(d*vec2(1.24,1.)-vec2(0.,1.8))-1.92);
    float hook=1.-smoothstep(.65-aa,.65+aa,ring);
    wall=mix(wall,mix(vec3(.12,.083,.048),tint,.31-.22*d.x),hook);
    float stud=length(pin-vec2(0.,.52));
    float nut=1.-smoothstep(1.07-aa,1.07+aa,stud);
    wall=mix(wall,vec3(.15,.12,.09)+.37*tint*bell(length(pin+vec2(.34,.16))*1.6),nut);
    // Turned bronze, convex shoulder and rolled lower rim.
    float y=d.y+.024*d.x*d.x;
    float width=2.3+2.24*smoothstep(3.,6.,y)+1.32*smoothstep(7.,13.,y)+2.27*smoothstep(11.,14.,y);
    float x=d.x/width;
    float shell=max(abs(d.x)-width,max(3.-y,y-15.7));
    float cover=1.-smoothstep(-aa,aa,shell);
    float line=bell((y-13.91)*1.8)+.61*bell((y-5.6)*2.3);
    float cut=.61*bell((y-11.3)*2.9)+bell((y-12.69)*2.)+.91*bell((y-15.59)*2.);
    float polish=bell((x+.35+tilt*1.26)*4.8)+.37*bell((x-.82)*10.);
    vec3 metal=mix(vec3(.21,.129,.076),vec3(.55,.36,.174),.54-.43*x);
    metal*=.74+.34*noiseAt(d*2.9)-.43*cut-.36*bell((y-7.)*.68);
    metal+=tint*(.36*line+.39*polish+.22*bell((y-4.)*1.31));
    metal+=vec3(.13,.34,.35)*bell((x+.89)*8.);
    float oxide=smoothstep(.45,.82,noiseAt(d*.84))*smoothstep(.21,.75,x);
    rgb=mix(wall,mix(metal,vec3(.105,.218,.173),.55*oxide),cover);
    a=fade*max(max(max(hook,nut),bead),max(cover,min(1.,2.5*shade)));
  `,
  wellArc: `
    // The upper window throws a soft shadow to the left of the rod.
    // Its reflected line of light turns faster than the metal itself.
    vec2 pivot=vec2(450.6,121.);
    vec2 end=projectedSwing(vec2(450.6,267.),t);
    vec2 axis=end-pivot;
    float h=q.y-pivot.y;
    float rod=q.x-pivot.x-h*axis.x/axis.y;
    float flange=bell((h-54.)*.16);
    float penumbra=(rod+10.+.077*h)/(3.1+.015*h+flange*1.5);
    float shade=bell(penumbra);
    float sweep=q.x-432.-axis.x*(1.13+.007*h)+.054*h;
    float grain=softNoise(q*vec2(.33,.8));
    sweep+=1.65*(grain-.5);
    float line=bell((sweep+grain)/2.8)+.42*bell((sweep-4.)*1.3);
    float arch=smoothstep(121.,144.,q.y)*(1.-smoothstep(227.,272.,q.y));
    float reflected=(.22*line+.081*bell(sweep*.078))*(.22+1.12*grain);
    float dark=.31*shade;
    a=fade*arch*(dark+reflected);
    rgb=(tint*reflected+vec3(.018,.034,.032)*dark)/max(.001,reflected+dark);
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
    // Sand level follows the floor plane. The hook rises clear of it
    // just before each reversal. Leave a shallow channel between the banks.
    float along=q.x-450.6;
    float across=q.y-343.-(.276/.76)*along;
    float ridge=noiseAt(vec2(.45*along,5.))-.5;
    float groove=across+.52*grains+.51*ridge;
    float extent=1.-smoothstep(10.,20.,abs(along)+2.*grains);
    float aa=max(.24,.45*fwidth(across));
    float cut=1.-smoothstep(.08,.55+aa,abs(groove)+.4*ridge);
    float bank=bell((abs(groove)-1.04-.4*ridge)/(aa+.4))*(.73+.51*grains);
    float rim=bank*extent*smoothstep(-.3,.6,groove);
    float wake=bell((delta.x+5.*cos(3.14159265*t))/6.3);
    float fresh=extent*(.48*cut+.11*bank)*(.71+.73*wake+.34*grains);
    weight+=fresh;
    rgb=mix(rgb,vec3(.38,.19,.072),extent*cut);
    float shine=rim*(.49+.28*wake);
    rgb=mix(rgb,vec3(1.,.88,.56),shine/max(.01,shine+weight));
    weight+=shine;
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
    // The brass edge skims the sand on each tock.
    if(abs(spot.x)<22. && abs(spot.y)<13.){
      float dust=0.;
      for(int j=0;j<9;j++){
        float n=float(j);
        float launch=floor(t+.5)-.19+.046*n;
        float age=(t-launch)*5.2;
        if(age>0. && age<1.){
          float side=cos(3.14159265*launch);
          vec2 seed=projectedSwing(vec2(450.6,343.),launch);
          vec2 flight=vec2((9.+5.*hash(n+13.))*side,5.*hash(n)-1.);
          flight.y+=(.276/.76)*flight.x;
          vec2 offset=q-seed-flight*age;
          offset.y+=age*(1.-age)*(8.+13.*hash(n+47.));
          dust+=bell(length(offset)/.48)*sin(3.14159265*age);
        }
      }
      rgb=mix(rgb,vec3(1.,.81,.47),min(1.,dust));
      a+=.74*dust;
    }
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
    // Five louvred lamps, set into every third riser beside the handrail.
    // Choose the nearest fitting in the painting's projection.
    vec2 pitch=vec2(27.35,-36.78);
    float aa=clamp(.5*fwidth(q.y-.397*q.x),.14,1.45);
    vec2 offset=q-vec2(530.65,440.99);
    float index=clamp(floor(dot(offset,pitch)/dot(pitch,pitch)+.5),0.,4.);
    vec2 d=offset-index*pitch;
    d.y-=.397*d.x;
    vec2 corner=abs(d)-vec2(5.,1.19);
    float dist=length(max(corner,0.))+min(max(corner.x,corner.y),0.);
    float plateMask=1.-smoothstep(.85-aa,.85+aa,dist);
    float trim=smoothstep(-.08-aa,-.08+aa,dist);
    float slit=1.-smoothstep(.52-aa,.52+aa,abs(abs(d.y)-.77));
    slit*=1.-smoothstep(3.56-aa,3.56+aa,abs(d.x));
    float pulse=.79+.15*sin(3.14159265*t-.62*index);
    vec3 bronze=mix(vec3(.14,.085,.045),vec3(.84,.56,.24),.48-.18*d.y);
    vec3 fixture=mix(vec3(.12,.065,.036),bronze,trim);
    float stud=length(vec2(abs(d.x)-4.65,d.y));
    fixture*=clamp(.79+2.7*grain,.41,1.1);
    fixture+=tint*.74*(1.-smoothstep(.32-aa,.48+aa,stud));
    fixture+=vec3(1.,.81,.47)*slit*pulse;
    float pool=bell(length((d-vec2(-2.,5.56))*vec2(.072,.31)));
    float glow=bell(length(d*vec2(.106,.19)));
    float light=pulse*(1.16*pool+.7*glow);
    rgb=mix(expose(rgb,tint,light,.28),fixture,plateMask);
    a=max(a,fade*clamp(1.16*light+plateMask,0.,1.));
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
    // Twelve swept leaves cut into the face. Work in the bob's original
    // coordinates so the cuts rotate with the metal and catch the beam.
    float turn=atan(d.y,d.x+.0001);
    float leaf=cos(12.*turn+4.*r);
    float cut=r-.565-.13*leaf;
    float aa=clamp(fwidth(r),.006,.07);
    float bevel=bell((cut-.019)/(.014+aa));
    float groove=bell((cut+.016)/(.012+aa));
    float lines=bell((r-.778)/(.007+aa))+bell((r-.386)/(.007+aa));
    float detail=(1.-smoothstep(.025,.077,aa))*(.76+.23*noiseAt(q));
    float stud=bell((r-.736)/(.018+aa))*bell((1.+leaf)*2.7);
    float lustre=.41+.63*ribbon+.18*sin(3.*turn);
    vec3 foil=mix(skylight,returnLight,smoothstep(-.73,.63,d.y));
    rgb*=1.-detail*(groove*.54+.25*stud);
    rgb+=foil*lustre*(.54*bevel*detail+.26*lines+.7*stud*detail);
    float rod=(1.-smoothstep(243.,260.,q.y))*smoothstep(.38,.88,p.x);
    rgb+=tint*.28*rod*bell((q.y-197.-87.*s)*.027);
    a=smoothstep(0.,.63,edge(p.x)*p.y);
  `,
  keyglint: `
    // Resolve the brass lip across room scales, including the overview.
    vec2 axis=vec2(cos(param),sin(param));
    vec2 offset=vec2(dot(c,axis),dot(c,vec2(-axis.y,axis.x)));
    float pixel=length(dFdx(c));
    float scale=clamp(pixel*31.,.68,3.);
    vec2 uv=offset/(scale*vec2(.131,.099));
    float aa=clamp(pixel/(.12*scale),.035,.48);
    float r=length(uv);
    float body=1.-smoothstep(1.-aa,1.+aa,r);
    float lip=smoothstep(.63-aa,.63+aa,r);
    float recess=bell(uv.y*6.)*bell(uv.x*1.8);
    float light=clamp(.48-.54*uv.y-.22*uv.x,0.,1.);
    vec3 brass=mix(vec3(.24,.107,.036),tint,light);
    brass=mix(brass,vec3(.98,.72,.34),.54*lip);
    brass*=1.-.83*recess;
    float edgeLight=bell((r-.80)/(.10+aa))*(.5-.5*uv.y);
    brass=mix(brass,vec3(1.,.944,.66),.76*edgeLight);
    float seat=1.-smoothstep(1.18-aa,1.29+aa,length(uv-vec2(.03,.14)));
    // A narrow reflection crosses the bevel and throws a streak along it.
    float sweep=pow(.5+.5*cos(t),12.);
    vec2 ray=offset-vec2(.185*sin(t),-.041)*scale;
    float core=bell(length(ray)/max(.052,1.25*pixel));
    float rayWidth=max(.021,.96*pixel);
    // Pull in the long streak at close range so it stays on the hardware.
    float falloff=mix(4.85,2.64,smoothstep(.01,.033,pixel));
    float streak=bell(ray.y/rayWidth)*bell(ray.x*falloff);
    float crossLight=bell(ray.x/rayWidth)*bell(ray.y*5.7);
    float flash=sweep*(1.38*core+1.04*streak+.56*crossLight);
    float gleam=bell(length(c)*4.4)*(.21+.46*sweep);
    rgb=mix(vec3(.09,.044,.019),brass,body);
    rgb=mix(rgb,tint,(1.-seat));
    rgb=mix(rgb,vec3(1.,.985,.83),clamp(flash,0.,1.));
    a=fade*max(.85*seat,gleam+flash);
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
  stairFans: `
    // Catch the reflected light on each bevel. Keep the mullions dark.
    vec3 pane=paint(q);
    float grain=softNoise(2.8*q);
    float gleam=bell((q.x-243.-118.*sin(t)-12.*p.y)*.028);
    float flute=bell(3.4*sin(12.56637*p.x+.08*grain));
    float sheen=(.11+.22*flute)*gleam*smoothstep(.13,.49,lum(pane));
    rgb=pane+sheen*tint;
    a=fade*.86*gleam;
    // The spokes meet at a half sun on the sloping transom rail.
    if(p.y<.212){
      vec2 v=vec2((p.x-.5)*26.,(.212-p.y)*100.);
      float r=length(v);
      float theta=atan(v.x,v.y);
      float spoke=sin(9.*theta)*r/9.;
      float ring=min(abs(r-5.34),abs(r-13.7));
      float line=min(abs(spoke),ring);
      float ray=1.-smoothstep(.21,.52,line);
      float edge=1.-smoothstep(.49,.89,line);
      float fan=smoothstep(.13,.68,v.y)*(1.-smoothstep(15.,20.3,r));
      float disk=1.-smoothstep(3.8,4.17,r);
      float facet=.5+.5*sin(9.*theta);
      vec3 glass=mix(vec3(.41,.146,.05),vec3(.95,.58,.22),facet);
      glass+=vec3(.29,.24,.12)*gleam*(.28+.93*grain);
      vec3 metal=mix(vec3(.18,.078,.037),tint,.48+.43*grain+.49*gleam);
      vec3 sun=mix(vec3(.94,.48,.16),vec3(1.,.91,.61),.21+.28*grain+.48*gleam+.22*v.y);
      vec3 lead=mix(vec3(.164,.066,.02),metal,ray);
      vec3 motif=mix(mix(glass,lead,edge),sun,disk);
      rgb=mix(rgb,motif,fan*(.52+.45*max(edge,disk)));
      a=max(a,fan*smoothstep(0.,.09,min(p.x,1.-p.x)));
    }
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
  bottleGlass: `
    // Flatten the three sloping shelves. A moving facet steers light
    // across the glass at twice the turn of the mirror ball.
    vec2 d=q-vec2(143.,310.);
    float h=d.y+.477*d.x;
    float shelf=h<0.?-1.:h>17.?1.:0.;
    float inset=min(abs(h),abs(h-17.));
    float edge=min(min(d.x,79.-d.x),min(h+30.,45.-h));
    float mask=smoothstep(0.,3.,edge)*smoothstep(.9,2.4,inset);
    vec3 base=paint(q);
    float bright=lum(base);
    float ridge=bright-.5*(lum(paint(q+vec2(1.4,0.)))+lum(paint(q-vec2(1.4,0.))));
    float glass=smoothstep(.13,.53,bright+.86*ridge);
    float a0=atan(d.x-39.,190.);
    float u=(a0-2.*t)*12.+.44*shelf+.065*sin(h*.24);
    float id=floor(u);
    float seed=hash(id+shelf*47.);
    float crossLight=fract(u)-.5+.12*(seed-.5);
    float spot=bell(5.36*crossLight);
    float core=bell(14.*crossLight);
    float flare=bell(8.*crossLight)*smoothstep(.14,.55,bright+.47*ridge);
    float stem=bell((h-7.2)*.27);
    vec3 tintGlass=mix(vec3(.12,.69,1.),vec3(1.,.36,.085),smoothstep(.25,.68,seed));
    rgb=expose(base,tintGlass,1.17+glass+1.88*core,.22);
    rgb+=flare*(.52+.42*stem)*tintGlass;
    a=mask*(.73*spot+.51*core)*(.3+.81*glass);
  `,
  mirrorBall: `
    // Reconstruct the visible hemisphere in the same tilted view as the
    // room. The tile rows turn past the lamps, the painted rim stays put.
    vec2 v = c * vec2(1.,-1.);
    float r2 = dot(v,v);
    float z = sqrt(max(.00001,1.-r2));
    float lat = asin(clamp(.905*v.y+.425*z,-1.,1.));
    float lon = atan(v.x,.905*z-.425*v.y);
    float row = floor(lat*7.);
    float count = max(8.,floor(44.*cos((row+.5)/7.)+.5));
    vec2 grid = vec2((lon-t)*count/6.2831853+.37*row,lat*7.);
    vec2 id = floor(grid);
    vec2 uv = abs(fract(grid)-.5);
    float seed = hash(mod(id.x,count)+row*47.);
    // Filter the grout as the tiles turn edge-on.
    float cover = smoothstep(.32,.93,max(fwidth(lon)*count/6.2831853,fwidth(lat)*7.));
    float bevel = mix(1.-smoothstep(.33,.51,max(uv.x,uv.y)),.72,cover);
    float angle = (id.x+.5-.37*row)*6.2831853/count+t+.07*(seed-.5);
    float lift = (row+.5)/7.+.06*(seed-.5);
    vec3 n = vec3(sin(angle)*cos(lift),sin(lift),cos(angle)*cos(lift));
    vec3 ray = reflect(vec3(0.,-.425,-.905),n);
    float ice = pow(max(0.,dot(ray,normalize(vec3(-.75,.27,.55)))),29.);
    float red = pow(max(0.,dot(ray,normalize(vec3(.95,-.14,-.22)))),18.);
    float key = pow(max(0.,dot(ray,normalize(vec3(.44,.8,.5)))),39.);
    float rail = bell(9.*(ray.y+.45))*smoothstep(-.5,.7,ray.z);
    vec3 tiles = vec3(.08,.16,.19) + rail*vec3(.26,.51,.42) + ice*vec3(.52,1.,1.4)
      + red*vec3(1.4,.23,.08) + key*vec3(1.5,1.24,.75);
    vec3 base = paint(q);
    rgb = mix(base*.48,base*.74+tiles*(.52+.58*seed),bevel);
    a = (1.-smoothstep(.8,.99,r2))*(.52+.4*max(key,max(red,ice)));
  `,
  mirrorFloor: `
    // A moving facet sweeps the reflected light through twice its own
    // angle. Unproject the parquet before laying out the diverging rows.
    vec2 d = (q-vec2(413.4,402.))*vec2(1.,1./.425);
    float radius = length(d);
    float angle = atan(d.x,d.y);
    float row = radius/41.+.62*sin(3.7*angle+1.1)+.4*sin(2.1*t+angle);
    vec2 cell = vec2((angle-2.*t)*12.+.48*floor(row),row);
    vec2 tile = floor(cell);
    float seed = hash(tile.x+tile.y*37.);
    float tintMix = hash(tile.y-tile.x*19.);
    vec2 uv = fract(cell)-.5+.33*(vec2(seed,tintMix)-.5);
    // A few panes are crooked, spreading their light across the grain.
    float skew = (seed-.5)*1.24;
    vec2 shape = abs(mat2(1.,skew,-skew,1.)*uv)*vec2(1.19,.94);
    float pane = max(shape.x,shape.y);
    float fleck = 1.-smoothstep(.022,.16+.047*seed,pane);
    float r2 = dot(uv,uv);
    float halo = exp(-30.*r2)*(1.-smoothstep(.065,.11,r2));
    vec3 b = paint(q);
    float fibre = clamp(.64+4.8*(lum(b)-lum(blurPaint(q,2.7))),.29,1.);
    vec3 light = mix(vec3(.29,.87,1.),vec3(1.,.51,.24),smoothstep(.38,.64,tintMix));
    rgb = expose(b,light,3.8,.23);
    float beat = mod(time,30.);
    float solo = smoothstep(14.,15.61,beat)*(1.-smoothstep(17.21,19.1,beat));
    float edgeFade = 1.-smoothstep(.53,1.,length((q-vec2(450.,559.))/vec2(140.,74.)));
    float grainMask = smoothstep(.012,.105,lum(b));
    edgeFade *= .54+.46*grainMask;
    a = edgeFade*(.71+.45*solo)*(.9*fleck+.39*halo)*fibre*(.25+.85*seed);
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
    if (q.y>528. && q.y<600. && q.x>410. && q.x<548.) {
      float light=smoothstep(.04,.46,beam.w);
      float shade=paperShade(q)*surround*(.44+.56*light);
      rgb=mix(rgb,b*vec3(.26,.34,.51),shade);
      a=max(a,shade*fade);
    }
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
  ballroomGlass: `
    // Same light passing through the cut glass and falling across the runner.
    bool rug=param>.5;
    vec2 d=q-vec2(681.,147.);
    d.y-=.38*d.x;
    if(rug){
      d=q-vec2(659.,226.);
      float k=(d.y-.38*d.x)/.81;
      d=vec2(d.x+k,46.-.89*k);
    }
    float pane=abs(abs(d.x)-18.)-10.6;
    float side=abs(abs(d.x)-47.)-4.1;
    float border=max(min(pane,side),abs(d.y)-46.);
    float spread=rug?7.2:1.1;
    if(border>spread)discard;
    float glass=1.-smoothstep(-spread,spread,border);
    vec3 b=paint(q);
    float leading=smoothstep(.13,.42,lum(b));
    if(rug)leading=smoothstep(.14,.61,lum(b));
    // A twelve-beat turn. The lifted hands trace a wider arc than the hips.
    float beat=mod(t,8.4)/.7;
    float bar=floor(mod(t,33.6)/8.4);
    float dip=(bar==2.?1.:0.)*smoothstep(4.24,5.67,beat)*(1.-smoothstep(6.01,7.86,beat));
    float reach=(bar==1.?1.:0.)*smoothstep(7.,8.34,beat)*(1.-smoothstep(9.67,11.3,beat));
    float theta=.78+.5235988*beat-.075*sin(2.094395*beat);
    float stepBeat=2.094395*(beat-.18);
    float lift=1.-cos(stepBeat);
    float across=sin(theta),toward=cos(theta);
    vec2 pivot=vec2(9.5*sin(.5235988*beat),-1.6*lift+4.8*dip);
    vec2 joined=pivot+vec2(29.5*toward,-25.8+1.5*cos(stepBeat)+8.*dip-6.*reach);
    vec2 shade=vec2(0.);
    for(int i=0;i<2;i++){
      float s=i==0?-1.:1.;
      float depth=s*toward;
      vec2 hip=pivot+vec2(16.*s*across,9.+depth*1.4);
      vec2 shoulder=hip+vec2(-2.*s*across+1.9*cos(stepBeat),i==0?-27.:-25.);
      vec2 head=shoulder+vec2(-1.65*s*across+1.4*sin(stepBeat),-11.6);
      if(i==1)head+=vec2(8.5*across,3.)*dip;
      vec2 face=d-head;
      float shape=length(face*vec2(1.,.84))-6.85;
      shape=min(shape,length((face+vec2(5.3*s*across,-.1))*vec2(.91,1.23))-2.35);
      if(i==1)shape=min(shape,length(face-vec2(5.6*across,-5.4))-4.24);
      vec2 stem=shoulder-head;
      shape=min(shape,length(face-stem*clamp(dot(face,stem)/dot(stem,stem),0.,1.))-3.8);
      float v=clamp((d.y-shoulder.y)/(hip.y-shoulder.y),0.,1.);
      float bodice=abs(d.x-mix(shoulder.x,hip.x,v))-mix(i==0?11.:9.,7.3,smoothstep(0.,.85,v));
      shape=min(shape,max(bodice,max(shoulder.y-d.y-3.,d.y-hip.y-2.)));
      float skirt=clamp((d.y-hip.y)/29.,0.,1.);
      float hem=abs(d.x-hip.x-skirt*(4.9*cos(theta-.34)+2.*sin(stepBeat-.74)));
      if(i==1){
        float flare=9.+skirt*skirt*(17.2+2.3*cos(stepBeat-.72)+3.1*reach);
        shape=min(shape,max(hem-flare,max(hip.y-d.y,d.y-hip.y-31.+2.*sin(.32*d.x+theta))));
      }else {
        shape=min(shape,max(abs(hem-5.6-3.7*sin(stepBeat)*skirt)-5.,hip.y-d.y));
      }
      vec2 elbow=mix(shoulder,joined,.53)+vec2(3.7*toward,6.9);
      for(int j=0;j<2;j++){
        vec2 from=j==0?shoulder:elbow;
        vec2 axis=(j==0?elbow:joined)-from;
        vec2 w=d-from;
        float h=clamp(dot(w,axis)/max(.01,dot(axis,axis)),0.,1.);
        shape=min(shape,length(w-h*axis)-(j==0?4.3:3.2));
      }
      float blur=(rug?6.8:2.45)+.96*(1.-depth);
      shade[i]=(1.-smoothstep(-blur,blur,shape))*(.87+.13*depth);
    }
    float pair=max(shade.x,shade.y);
    float red=shade.y*(1.-smoothstep(-.36,.36,-toward)*shade.x);
    vec3 pigment=mix(vec3(.22,.19,.22),vec3(.47,.12,.11),red*smoothstep(-22.,16.,d.y));
    rgb=mix(expose(b,vec3(1.,.7,.36),.62,.08),b*pigment,pair);
    a=fade*glass*leading*(rug?.68:.96);
  `,
  landingShadow: `
    // The far edge of the shaft receives the brim. Softer edges on
    // the far boards, sharper heel contact at the painted sill.
    vec2 pane=vec2(p.x,1.-p.y);
    ${silhouette}
    vec3 timber=paint(q);
    float soft=.03+.063*p.y;
    float light=smoothstep(.058,.26,timber.g)*smoothstep(-.06,.035,timber.g-timber.r);
    a=fade*light*(1.-smoothstep(-soft,soft,shape));
    rgb=timber*vec3(.51,.416,.37);
  `,
  landingPasser: `
    vec2 pane=p;
    ${silhouette}
    vec3 glass=paint(q);
    float lit=smoothstep(.095,.288,lum(glass));
    a=fade*lit*(1.-smoothstep(-.053,.053,shape));
    rgb=glass*vec3(.22,.27,.30);
  `,
  passer: `
    #ifdef HIRE_DOORS
    // The clear roundels and the two fluted sidelights reveal different
    // parts of one crossing. Keep the oak, metal and posters opaque.
    float offset=q.y-223.-.397*(q.x-682.);
    vec2 lens=vec2(min(abs(q.x-682.),abs(q.x-724.)),offset)/vec2(9.1,10.5);
    float porthole=1.-smoothstep(.89,1.02,length(lens));
    float left=1.-smoothstep(7.6,9.,abs(q.x-644.));
    float right=1.-smoothstep(4.55,5.65,abs(q.x-753.));
    float side=max(left,right)*(1.-smoothstep(65.,70.,offset));
    if(max(porthole,side)<.001)discard;
    vec2 pane=p-vec2(.5,0.);
    pane.y+=.23*(pane.y-.224);
    pane.x+=side*.017*sin(1.91*q.x+.48*softNoise(q*.11));
    ${silhouette}
    vec3 glass=paint(q);
    float pink=smoothstep(.05,.17,glass.r-glass.g)*smoothstep(.27,.53,glass.r);
    // The near pane still resolves the forward brim and bridge of the nose.
    float nose=length((v-vec2(.131,.226))*vec2(.84,1.1))-.023;
    float brim=length((v-vec2(.163,.173))*vec2(.44,2.1))-.043;
    shape=min(shape,min(nose,brim));
    float diffusion=mix(.021,.064,side);
    a=max(porthole,side)*pink*(1.-smoothstep(-diffusion,diffusion,shape));
    // Keep reflected bars of the room light on the near surface.
    float bar=q.x-(q.x<704.?679.:726.)+.15*offset;
    rgb=glass*vec3(.205,.18,.315)+vec3(.15,.1,.08)*bell(bar*.83)*porthole;
    #else
    vec2 pane=p;
    ${silhouette}
    vec3 glass=paint(q);
    float value=lum(glass);
    float diffusion=.047+.05*lum(blurPaint(q,3.));
    a=fade*(1.-smoothstep(-diffusion,diffusion,shape))*smoothstep(.11,.4,value);
    rgb=glass*vec3(.28,.33,.36);
    #endif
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
    // y measures height over the sloping floor. Keep the ears upright
    // and shorten the body as it runs away from the viewer.
    float s=mod(time+.7,18.);
    float run=speed;
    float stride=sin(phase), reach=cos(phase);
    float lift=.074*run*max(0.,stride);
    float shorten=sqrt(1.+param*param);
    vec2 v=vec2(c.x*1.9*shorten,c.y*.92);
    float aa=clamp(fwidth(v.x)*.55,.012,.15);
    float listen=1.-run;
    float perch=listen*smoothstep(1.76,2.12,s)*(1.-smoothstep(2.45,2.91,s));
    float sniff=listen*(.5+.5*sin(9.*s+.61*sin(14.*s)));
    float flick=listen*pow(.5+.5*sin(13.*s),8.);
    vec2 fur=vec2(v.x,v.y+lift+.014*sniff+.23*param*v.x);
    fur.y+=perch*(.12+.28*fur.x);
    float belly=length((fur-vec2(-.095,-.042))*vec2(.63+.052*run*reach,1.25))-.245;
    float rump=length((fur-vec2(-.228,-.054))*vec2(.93,1.12))-.236;
    float back=min(rump,belly)-.026*bell((rump-belly)*11.);
    vec2 head=v-vec2(.275+.039*reach*run-.09*perch,-.043+.094*sniff-.065*listen-lift-.208*perch);
    head.y+=param*head.x*.67+.38*perch*head.x;
    float skull=length(head*vec2(.94,1.06))-.162;
    vec2 muzzle=head-vec2(.125,.047+.035*sniff);
    float snout=length(muzzle*vec2(.63,1.14))-.102+.23*muzzle.x;
    vec2 ear=head-vec2(-.068-.073*flick,-.148+.067*flick+.035*run);
    float outer=length(ear*vec2(1.17,.94))-.112;
    float farEar=length((head-vec2(.018,-.135+.04*run))*vec2(1.32,1.))-.1;
    vec2 nose=muzzle-vec2(.107,.014);
    float tip=length(nose)-.037;
    float shape=min(min(outer,farEar),min(min(skull,snout),min(tip,back)));

    // Plant hind and fore paws on opposite beats. Curl the tail low
    // along the floor, with the tip still following the previous stride.
    vec2 hind=v-vec2(-.23-.14*reach*run,.171-run*.099*max(0.,stride));
    vec2 front=v-vec2(.226+.115*reach*run+.031*perch,.171-run*.108*max(0.,-stride)-.21*perch);
    float paws=min(length(hind*vec2(.58,1.)),length(front*vec2(.69,1.)))-.048;
    float leg=min(length((hind+vec2(.025,.076))*vec2(.95,.73)),length((front+vec2(.033,.065))*vec2(1.04,.81)))-.074;
    float along=clamp((-v.x-.353)/1.17,0.,1.);
    float wave=sin(5.7*along+phase*.24+.94*sin(3.*s));
    float tailY=.072+.075*along+.094*wave*along+.063*run*sin(phase-6.2*along)-lift*(1.-along);
    float tail=max(abs(v.y-tailY)-(.037-.026*along),abs(v.x+.923)-.596);
    float edge=min(shape,min(min(paws,leg),tail));
    float cover=1.-smoothstep(-aa,aa,edge);
    float shadow=bell(length(vec2(1.94*v.x,8.*(v.y-.206))));
    shadow+=.48*bell((v.y-.218)*16.)*bell((v.x+.72)*1.61);
    vec3 umber=vec3(.173,.124,.109);
    vec3 coat=mix(umber,vec3(.408,.319,.246),smoothstep(-.13,.22,-fur.y));
    coat*=.84+.24*noiseAt(37.*fur)+.14*softNoise(13.*fur);
    coat+=vec3(.27,.18,.104)*bell((shape+.021)*22.)*smoothstep(-.05,.18,-fur.y);
    coat+=vec3(.112,.078,.055)*bell((fur.y-.097)*19.);
    coat=mix(coat,vec3(.51,.266,.19),.93*bell(length(ear)*12.));
    coat=mix(coat,vec3(.55,.327,.22),1.-smoothstep(-aa,aa,tip));
    vec2 eye=head-vec2(.068,-.031);
    coat*=1.-.982*bell(length(eye)*17.);
    coat+=vec3(.82,.67,.49)*bell(length(eye+vec2(-.015,.023))*51.);
    vec3 limbs=mix(vec3(.162,.101,.079),vec3(.43,.262,.183),1.-smoothstep(-aa,aa,min(paws,tail)));
    rgb=mix(vec3(.032,.018,.012),mix(limbs,coat,1.-smoothstep(-aa,aa,shape)),cover);
    // Fine pale whiskers part as the nose tips up.
    float whisker=abs(abs(nose.y+.02)-.045-.32*nose.x);
    float hairs=bell(whisker/max(.012,aa))*bell((nose.x-.043)*8.2);
    rgb=mix(rgb,vec3(.78,.61,.428),.48*hairs);
    a=max(max(cover,.316*hairs),.68*shadow)*fade;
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
  honedSteel: `
    // Follow the rocker of the hanging skate. The painted blue steel
    // cuts out the leather, both arches and the space behind the toe.
    vec3 base=paint(q);
    float x=q.x-441.;
    float toe=max(0.,x-33.);
    float h=199.9+.237*x-.00194*x*x-.22*toe*toe-q.y;
    float face=x+.66*h;
    float edgeLight=bell((h-.36)*3.4);
    float lip=bell((h-1.94)*4.);
    float heel=bell((face-8.6)*.46);
    float window=bell((face-19.)*.24)+.6*bell((face-24.)*1.6);
    float wheel=bell((face-31.)*.53);
    vec3 steel=vec3(.19,.229,.25)+vec3(.42,.47,.51)*window;
    steel+=vec3(.68,.48,.26)*heel+vec3(.15,.2,.24)*bell((face-34.)*2.);
    steel*=1.-.48*bell((h-.92)*4.);
    steel+=vec3(.68,.73,.74)*edgeLight+vec3(.31,.32,.28)*lip;
    // Shallow heel and toe fasteners interrupt the long reflected bands.
    float stud=min(length(q-vec2(448.25,198.45)),length(q-vec2(475.35,202.64)));
    steel*=1.-.43*smoothstep(2.6,4.6,h)-.51*bell((stud-.43)*6.);
    steel+=vec3(.69,.61,.5)*bell(stud*3.6);
    steel+=vec3(1.,.47,.13)*param*(.32+wheel*2.9+edgeLight*.78);
    rgb=steel;
    a=smoothstep(.38,.73,base.b)*smoothstep(.015,.081,base.b-base.r);
  `,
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
  // The outside of this glass has been black since Gala night. The desk
  // lamp picks up the varnish, the heads of six nails and the worn sill.
  blackout: `
    vec2 z=q*5.12;
    float aa=clamp(fwidth(z.x)*.51,.9,4.);
    float lod=max(0.,log2(length(fwidth(z))*.71));
    vec3 oil=blurPaint(q,lod);
    vec2 d=vec2(z.x-3730.,z.y-2723.-.42*(z.x-3652.));
    float foot=d.y-278.;
    float edgeX=min(d.x+82.,86.-d.x);
    float door=smoothstep(0.,6.,edgeX)*smoothstep(-225.,-188.,d.y);
    float fleck=noiseAt(z*.61);
    float fibre=softNoise(vec2(z.x*.31,z.y*.021))-.5;
    float warm=bell((d.x-24.+.17*d.y)*.016);
    vec3 gold=vec3(1.,.69,.37);
    float sweep=bell((d.x+.21*d.y-109.*sin(.61*t))*.022);
    float nail=1e4;
    float grainLight=0.,front=0.;
    vec4 boards[3]=vec4[3](vec4(3655.,2583.,3796.,2880.),vec4(3676.,2700.,3792.,3052.),vec4(3668.,2848.,3809.,2760.));
    for(int i=0;i<3;i++){
      vec4 b=boards[i];
      vec2 axis=normalize(b.zw-b.xy),v=z-b.xy;
      float u=dot(v,axis),reach=length(b.zw-b.xy);
      float end=min(u,reach-u);
      float crosswise=dot(v,vec2(axis.y,-axis.x));
      nail=min(nail,length(vec2(end-14.,crosswise)));
      float edgeBand=bell((crosswise+(i==2?13.:10.))*.45);
      if(i<2) front=max(front,step(0.,end)*(1.-smoothstep(10.,16.,abs(crosswise))));
      grainLight+=(i==2?1.-front:1.)*smoothstep(-1.,5.,end)*(edgeBand*.18+.12*bell(crosswise*.067))*(.38+.62*noiseAt(vec2(u*.034,crosswise*.52)));
    }
    // Leave the original painted boards intact. Keep the lamp on the room
    // side of the black paint, even where a board had hidden the leading.
    float ledge=d.y-1.;
    float pane=min(min(d.x+19.,59.-d.x),-ledge);
    float leads=min(min(abs(z.x-3731.5),abs(z.x-3766.)),abs(z.y-2729.-.417*(z.x-3740.)))-3.4;
    float brush=noiseAt(vec2(z.x*.10,d.y*.62))+.5*noiseAt(vec2(z.x*.23,d.y*1.3));
    vec3 black=vec3(.034,.034,.041)+vec3(.021,.022,.024)*brush*brush;
    black+=vec3(.045,.058,.071)*sweep*bell((d.y+66.)*.009);
    float seen=smoothstep(.085,.16,oil.b);
    vec3 wood=mix(oil,black,seen*smoothstep(-1.,1.,pane));
    if(param<.5){
      wood+=gold*grainLight*(.57+.45*warm+.31*sweep);
      wood*=1.-.67*bell(nail*.14);
      wood+=vec3(.74,.63,.49)*(1.-smoothstep(2.,4.+aa,nail))*(.19+.42*fleck+.15*sweep);
    }else{
      // Restore the stiles and rails in the door's plane. Sampling above
      // and below each plank used to drag its shadows through the panels.
      float curl=softNoise(vec2(z.x*.082+fibre*.52,z.y*.0071))-.5;
      float oak=.86+.24*fibre+.23*fleck+.23*curl;
      vec3 walnut=mix(vec3(.117,.062,.045),vec3(.295,.146,.078),.24+.76*warm)*oak;
      walnut*=.71+.28*bell((d.y-69.)*.006)+.09*sweep;
      vec2 box=vec2(59.,60.)-abs(d-vec2(0.,191.));
      float groove=min(box.x,box.y);
      float lip=max(pane,groove);
      float facing=step(box.x,box.y)*step(0.,d.x)+step(box.y,box.x)*step(191.,d.y);
      walnut*=1.-.54*bell(lip*.27)-.19*smoothstep(4.,9.,lip);
      walnut+=gold*(.04+.13*facing)*bell((lip+5.)*.54)*oak;
      walnut*=1.-.28*bell((d.y-29.)*.35)-.26*bell((d.y-115.)*.35);
      walnut+=gold*.091*bell((d.y-26.)*.64)*oak;
      walnut*=1.-.36*bell((abs(d.x)-67.)*.55);
      float glass=smoothstep(-aa,aa,pane);
      vec3 lead=mix(vec3(.095,.054,.042),black,smoothstep(-aa,aa,leads));
      walnut=mix(walnut,lead,glass);
      walnut*=1.-.69*bell(nail*.25);
      walnut+=gold*.092*bell((nail-5.)*.72)*fleck;
      float restored=smoothstep(-183.,-159.,d.y)*(1.-smoothstep(-3.,1.,foot));
      wood=mix(wood,walnut,restored);
      // The left end of the hinged brass flap hangs low over its slot.
      vec2 f=d-vec2(-19.,65.);
      f.y+=.057*f.x;
      float plateEdge=max(abs(f.x)-32.,abs(f.y)-11.);
      float slot=max(abs(f.x)-25.,abs(f.y-2.)-5.);
      float hinge=max(abs(f.x)-28.,abs(f.y+8.)-2.);
      vec3 brass=gold*(.33-.012*f.y+.10*fibre+.23*sweep);
      brass*=.92-.65*bell((slot+1.)*.48);
      brass+=gold*(.24*bell((f.y+1.)*.48)+.32*bell((f.y+8.)*.81)*step(hinge,0.));
      wood*=1.-.78*(1.-smoothstep(1.,8.,plateEdge-2.));
      wood=mix(wood,brass,1.-smoothstep(-aa,aa,plateEdge));
      // Round knob, escutcheon and shot bolt with a hanging grip.
      vec2 k=z-vec2(3761.,2848.);
      float r=length(k);
      wood*=1.-.67*bell(length(k-vec2(4.,6.))*.061);
      wood+=gold*.29*bell((r-14.)*.46);
      vec3 knob=gold*(.16+.24*bell((r-9.)*.41)+.56*bell(length(k+vec2(3.,4.))*.2));
      wood=mix(wood,knob,1.-smoothstep(9.-aa,9.+aa,r));
      vec2 g=d-vec2(57.,112.);
      float bar=max(abs(g.x)-30.,abs(g.y)-4.);
      float staple=max(abs(abs(g.x)-19.)-4.,abs(g.y)-10.);
      float grip=max(abs(g.x+5.)-3.5,abs(g.y-8.)-9.);
      float bolt=min(min(bar,staple),grip);
      vec3 steel=vec3(.56,.49,.39)*(.41+.14*fleck+.21*sweep+.44*bell((g.y+2.)*.54));
      steel*=1.-.61*bell(staple*.51);
      wood*=1.-.72*(1.-smoothstep(0.,7.,bolt-2.));
      wood=mix(wood,steel,1.-smoothstep(-aa,aa,bolt));
    }
    // Cold light below the sill catches only the polished marble.
    float gap=bell((foot-1.)*.43)*(.64+.36*fleck);
    float floorLight=bell((d.x-12.+foot*.69)*.018)*bell(foot*.022);
    float shine=clamp(.21+lum(oil)*2.1,.25,1.);
    float spill=gap*.64+smoothstep(10.,24.,foot)*shine*(.41+.29*fleck+.15*sweep);
    wood+=vec3(.59,.79,.89)*floorLight*spill;
    rgb=wood;
    a=door*(1.-smoothstep(52.,78.,foot));
  `,
}
