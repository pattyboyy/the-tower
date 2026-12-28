// One projection for the runner and for points on the porter projected
// back down along the ray. The two bars stay dark as the light slides by.
export const cornerProjection = `
uniform vec2 sashPhase;
float cornerSash(vec2 pt){
  vec2 d = pt-vec2(462.,282.);
  float drift = sashPhase.x;
  vec2 carpet = vec2(d.x+(.36-.15*drift)*d.y-13.*drift,d.y+.18*d.x);
  float edgeFade = (1.-smoothstep(28.,43.,abs(carpet.x)))*(1.-smoothstep(42.,63.,abs(carpet.y)));
  float post = smoothstep(1.,5.7,abs(carpet.x-1.5));
  float crossBar = smoothstep(1.,6.,abs(carpet.y-18.));
  return edgeFade*(.09+.91*post*crossBar);
}
`

export const cornerCoat = `
    vec2 reach = vec2(-.42+.14*sashPhase.x,.26);
    float sweep = cornerSash(floorPt+actorWorld.y*reach);
    vec3 windowRay = normalize(vec3(-reach.x,1.,-reach.y/.425));
    float sashRim = rim*smoothstep(-.52,.44,dot(n,windowRay));
    vec3 lit = 3.15*response(n,viewRay,windowRay,base,finish,rim);
    color += vec3(.23,.62,1.)*sweep*(.19+.95*sashPhase.y)*(lit+.9*sashRim*(.15+sqrt(base)));
`

export const chairThrow = `
      // The wool folds over the near arm of the chair. Work in the
      // coordinates of the sloping rail so the checks turn with the cloth.
      if (q.x>479. && q.x<528. && q.y>213. && q.y<273.) {
        vec2 arm=q-vec2(506.,235.);
        float y=arm.y+.156*arm.x;
        float back=min(0.,y);
        float bunch=smoothstep(1.,8.,-back);
        float x=arm.x-.69*back-.078*max(y,0.);
        x+=bunch*1.16*sin(.51*x+.39*y);
        float belly=smoothstep(0.,16.,y);
        float fold=sin(.68*x-.13*y)+.48*sin(1.59*x+.16*y);
        float width=10.85+.47*fold-.09*abs(back);
        float fringe=smoothstep(14.,20.,y);
        float nap=fringe*(.38*sin(1.53*t+.18*x)+.23*sin(3.21*x));
        float warp=x+.81*fold+.06*belly*y+nap+.23*bunch*y;
        float hem=17.3+.61*fold+1.91*sin(.24*x+1.)-.29*x;
        float top=-8.1+1.14*sin(.43*x)+.72*cos(x*.94)+.18*x;
        float crest=bell((y-top-1.22)*.87);
        float tuck=bell((y-top-2.82)*1.07);
        float cut=max(abs(x+nap)-width,max(top-y,y-hem));
        float aa=min(.6,.43*fwidth(q.x));
        float wool=1.-smoothstep(-.31-aa,.27+aa,cut);
        float castEdge=max(abs(x-1.53)-width,max(top-y+.82,y-hem-2.));
        float shade=.74*(1.-smoothstep(-.94,2.25,castEdge));

        // Ease only the loose ends and merge the tassels at room scale.
        float thread=(x+nap+.09*(y-hem))*.94;
        float strand=abs(fract(thread)-.5);
        float tail=1.-smoothstep(1.55,2.24,y-hem+.81*sin(floor(thread)*17.));
        float fibres=mix(1.-smoothstep(.04,.44,strand),.44,smoothstep(.095,.43,aa));
        float tuft=fibres*tail*smoothstep(-.7,.1,y-hem);
        tuft*=1.-smoothstep(-.7,.25,abs(x)-width);

        // Rust and indigo bands under a fine gold overcheck.
        vec2 cell=vec2(warp,y+.54*fold+back*.96+.93*crest-.73*tuck);
        vec2 dist=abs(fract((cell+2.)/9.)-.5)*9.;
        vec2 stripe=1.-smoothstep(vec2(.95-aa),vec2(1.42+aa),dist);
        vec2 silk=1.-smoothstep(vec2(.02),vec2(.41+aa),abs(dist-2.12));
        vec3 yarn=mix(vec3(.68,.225,.117),vec3(.08,.11,.17),.49*(stripe.x+stripe.y));
        yarn=mix(yarn,vec3(1.,.73,.33),.52*max(silk.x,silk.y)/(1.+2.1*aa));
        yarn=mix(yarn,vec3(.92,.64,.35),.8*bell((y-hem+1.15)*2.7));
        float rib=.72+.22*fold+.16*cos(.7*x-.14*y)+.19*crest-.36*tuck;
        float rim=bell((y+.46)*.73);
        float fuzz=.98+(.58-.74*aa)*(noiseAt(q*2.6)-.5);
        float lamp=pass*bell((x+4.-drift*15.)*.086);
        vec3 cloth=mix(yarn,vec3(.92,.62,.33),tuft)*rib*fuzz;
        cloth=cloth*(.72+.22*rim)+blue*(.155+.25*lamp)*fuzz*(rim+.24+.18*fold+.7*crest+.27*bunch);
        vec3 ground=mix(base,rgb,a);
        rgb=mix(ground*(1.-shade),cloth,max(wool,tuft));
        a=1.;
      }
`

export const windowFlowers = `
      // Three anthuriums grow out of the foliage under the sill.
      if (q.x>453. && q.x<492. && q.y>124. && q.y<194.) {
        vec3 plant=mix(base,rgb,a);
        float aa=clamp(.52*fwidth(q.x),.12,.84);
        float grain=noiseAt(q*2.61)-.5;
        float air=.88*sin(t*1.58)+.37*sin(t*3.19);
        for(int i=0;i<5;i++){
          // Throat, inclination of the pointed end and length of the bract.
          bool leaf=i>=3;
          vec4 flower=i==0?vec4(476.,138.,.68,9.6):
            i==1?vec4(467.9,153.,-.68,11.4):
            i==2?vec4(483.,164.,-.07,9.7):
            i==3?vec4(475.,169.,-1.6,12.4):vec4(478.,178.,1.23,10.9);
          float n=float(i);
          float sway=(air+.44*sin(t*2.03+n))*(1.-.17*n);
          vec2 throat=flower.xy+vec2(sway,.24*sway*flower.z);
          float u=clamp((q.y-throat.y)/(192.-throat.y),0.,1.);
          float bend=(i==1?-17.:11.)*u*(1.-u);
          float dx=q.x-mix(throat.x,478.,u)+.18*grain-bend;
          float stem=(1.-smoothstep(.39-aa,.54+aa,abs(dx)))
            *smoothstep(-.2,.32,q.y-throat.y)*(1.-smoothstep(.41,1.,u));
          vec3 jade=mix(vec3(.035,.082,.06),vec3(.32,.49,.35),smoothstep(-.13,.39,dx));
          plant=mix(plant,jade*(.86+.34*grain),stem*(1.-.71*smoothstep(.1,.26,grainLight)));
          vec2 p=q-throat;
          if(abs(p.x)>14. || p.y>14. || p.y< -10.)continue;
          vec2 axis=normalize(vec2(flower.z+.059*sway,1.));
          float y=dot(p,axis)/flower.w;
          float x=dot(p,vec2(axis.y,-axis.x))+.77*sin(y*4.1+n)*smoothstep(.01,.6,y);
          float span=flower.w*(leaf?.36:i==2?.42:.56);
          x+=.16*grain+.13*sin(19.*y+n);
          y+=.034*sin(x*.87+n)+.065*x/span*sin(n-1.);
          float r=x/span;
          r*=1.-.12*sin(y*5.+n)*sign(r);
          float lobe=length(vec2(abs(r)-.45,(y-.035)*1.7))-.55;
          float tip=abs(r)+pow(max(0.,y),1.4)-1.;
          float edge=(y<.035?lobe:tip)*span+.2*grain;
          float petal=1.-smoothstep(-aa,aa,edge);
          float rib=bell(x*2.86);
          float curl=.79+.34*sin(5.*r-.8)+.15*cos(11.*r+2.*y)-.28*bell(x*1.19);
          float groove=sin(29.*(y-.42*abs(r)-.19*r*r)+n);
          float vein=.065*groove+.071*pow(.5+.5*groove,6.);
          vec3 pigment=leaf?mix(vec3(.018,.077,.068),vec3(.11,.31,.19),.48+.46*r):
            mix(vec3(.41,.037,.082),vec3(.77,.165,.121),.62+.38*r);
          vec3 wax=pigment*(curl+.31*grain+vein+.46*rib);
          float glint=bell((r-.32+.25*y)*8.)*bell((y-.23)*4.);
          float rim=bell((edge+.32)*2.6)*smoothstep(-.8,.83,r-y+.7);
          float sheen=.91+grain+.29*groove;
          wax+=blue*(.32*glint+.39*rim+.12*rib)*(.57+pass)*sheen*(leaf?.56:1.);
          plant*=1.-.61*(1.-smoothstep(-.05,1.,edge))*(1.-.77*smoothstep(.09,.4,grainLight));
          plant=mix(plant,wax,petal);
          if(leaf)continue;
          // Gently tilted pollen spike, warm at the base.
          vec2 rod=vec2(i==1?-3.85:2.72,i==0?-6.8:-5.5);
          float h=clamp(dot(p,rod)/dot(rod,rod),0.,1.);
          vec2 offset=p-h*rod;
          offset.x+=h*(1.-h)*(i==1?-2.3:1.62);
          float d=length(offset)-mix(.79,.38,h)+.17*grain;
          vec3 ivory=mix(vec3(.86,.46,.08),vec3(1.,.95,.73),h);
          plant=mix(plant,ivory*(.82+.26*offset.x+.48*grain)+.1*blue,1.-smoothstep(-aa,aa,d));
        }
        rgb=plant;
        a=1.;
      }
`

export const cornerLight = `
    float pass = sashPhase.y;
    float drift = sashPhase.x;
    vec3 base = paint(q);
    float grainLight = lum(base);
    vec3 blue = vec3(.38,.77,1.);
    float level = 0.;

    if (q.x>492. && q.y<156.) {
      // Two portions of the window, with the painted sash between them.
      float y = q.y-.38*(q.x-497.);
      float pane = smoothstep(496.2,498.4,q.x)*(1.-smoothstep(517.,519.3,q.x))
        *smoothstep(68.,71.,y)*(1.-smoothstep(138.,141.,y));
      float sky = smoothstep(496.3,499.,q.x)*(1.-smoothstep(527.,529.,q.x))
        *smoothstep(34.,38.,y)*(1.-smoothstep(57.,61.,y));
      vec2 v = vec2(q.x-496.,y-68.);
      vec2 bend = vec2(softNoise(q*.38)-.5,softNoise(q*.22+17.)-.5);
      vec2 d = v+bend*2.;
      float flare = bell((d.x-10.-drift*23.)/8.);
      float bright = bell((d.y-37.)/25.)*flare*pass;
      float dots = 0.;
      for(int i=0;i<3;i++){
        float f = float(i);
        vec2 off = d-vec2(4.+f*7.,55.-f*2.8);
        float radius = length(off);
        dots += (.58*bell(radius/2.1)+.22*bell((radius-2.4)/1.2)+.2*bell(radius/5.))*smoothstep(.23,.9,hash(18.+f)+.13);
      }
      vec3 reflected = base*vec3(.72,.82,.91) + blue*(.035+.34*bright);
      reflected += vec3(.82,.37,.09)*dots*(.31+.25*pass);
      rgb=mix(reflected,base*(.88+.12*pass)+blue*.07,sky);
      a=max(pane,sky)*smoothstep(.14,.52,grainLight);
    } else {
      if(q.y<244. && q.x<490.){
        vec2 wall = vec2(q.x-439.-10.*drift, q.y-154.+.47*(q.x-439.)-7.*drift);
        wall.x+=.075*wall.y;
        float mask = (1.-smoothstep(22.,32.,abs(wall.x)))*(1.-smoothstep(43.,58.,abs(wall.y)));
        float bars = smoothstep(1.,5.,abs(wall.x-2.))*smoothstep(.7,4.7,abs(wall.y+26.));
        // The return of the wall catches a narrower wedge of light.
        float corner = smoothstep(451.,455.,q.x)*(1.-smoothstep(461.,469.,q.x));
        float slats = mask*(.12+.88*bars);
        level = (.26+1.54*pass)*slats*(1.-.69*corner);
      }
      if(q.y>184.){
        // Keep the bottom of the reflection on the sill side of the cutaway.
        float inside=1.-smoothstep(-5.,1.,q.y-295.-.89*(q.x-455.));
        inside=max(inside,1.-smoothstep(-5.,0.,q.y-294.+.78*(q.x-459.)));
        float light=cornerSash(q)*inside;
        // Interrupt the ray below the boots, even when the light is held still.
        vec2 fromBoot=q-contactPoint;
        float shadow = bell((fromBoot.x+.44*fromBoot.y)/(9.+.12*abs(fromBoot.y)))
          *smoothstep(-7.,4.,fromBoot.y)*(1.-smoothstep(9.,55.,fromBoot.y));
        float legs=1.-.86*shadow;
        float chair=smoothstep(193.,227.,q.y);
        float place=(.31+1.5*pass)*light*legs*chair;
        level+=place*(.52+.81*grainLight+.25*noiseAt(q*.73));
        level+=pass*.34*smoothstep(184.,204.,q.y)*bell((q.x-495.)/21.)*bell((q.y-208.)/30.);
      }
      rgb=expose(base,blue,level,.126);
      a=smoothstep(376.,395.,q.x)*(1.-smoothstep(517.,534.,q.x))*smoothstep(.012,.09,grainLight);
      a*=smoothstep(0.,.055,level);
      ${windowFlowers}
      ${chairThrow}
    }
`

// The two lit pendants hang at different heights along the diagonal pipe.
// Split the pools along the runner, away from the cold window.
export const sconceLight = `
    vec3 base = paint(q);
    float grainLight = lum(base);
    float along = q.x + q.y;
    float ground = smoothstep(641.,661.,along)*(1.-smoothstep(717.,735.,along));
    float energy = 0.;
    float glass = 0.;
    float split = q.x-q.y+49.+.39*(along-534.);
    vec2 bulb = split<0. ? vec2(191.55,340.5) : vec2(294.,242.8);
    vec2 d = q-bulb;
    float pulse = .95+.05*sin(t*1.7+step(0.,split)*3.)+.025*sin(t*3.2);
    if(ground<1.){
      // The glass lip is just above the filament. Catch the near edge
      // and the warm reflection under the large copper elbow.
      vec2 bowl = (d+vec2(0.,8.4))/vec2(10.1,5.9);
      float lip = bell((length(bowl)-1.)/.104)*smoothstep(-.3,.65,bowl.y);
      float halo = bell(length(d*vec2(1.,.81))/13.);
      glass += (.4*lip+.41*halo+.84*bell(length(d)/2.9))*pulse;
      float copper = bell((d.x+d.y+55.)/3.)*bell((d.x+20.)/23.);
      energy += .72*copper*pulse*smoothstep(.11,.41,grainLight);
      float wash = bell((d.x+21.)/36.)*bell((d.y-30.+.61*d.x)/54.);
      float lift = smoothstep(-17.,1.,d.y)*(1.-smoothstep(84.,129.,d.y));
      float radius = 7.+.36*max(d.y,0.);
      float beam = (1.-smoothstep(.54,1.2,abs(d.x-.14*d.y)/radius))*lift;
      float haze = .74+.26*noiseAt(q*.09+vec2(.08,-.12)*t);
      energy += pulse*(.3*wash + .48*beam*haze)*(1.-ground);
    }
    if(ground>0.){
      // Spread over the weave. The porter interrupts each pool in the
      // direction away from its own lamp, including when time is held.
      vec2 centre = bulb+vec2(44.,103.);
      vec2 floorDelta = q-centre;
      vec2 ellipse = vec2(floorDelta.x-floorDelta.y, floorDelta.x+floorDelta.y)/vec2(75.,33.);
      float radius2 = dot(ellipse,ellipse);
      vec2 axis = contactPoint-bulb-vec2(-4.,86.);
      axis /= max(1.,length(axis));
      vec2 boot = q-contactPoint;
      float reach = dot(boot,axis);
      float shadow = bell(dot(boot,vec2(axis.y,-axis.x))/(8.+.15*abs(reach)))
        *smoothstep(-6.,3.,reach)*(1.-smoothstep(17.,56.,reach));
      float pool = .94*exp(-2.4*radius2)+.24*bell((radius2-.66)/.23);
      float weave = .72+.43*noiseAt(q*.94);
      energy += pool*weave*pulse*ground*(1.-.96*shadow);
    }
    float border = smoothstep(144.,160.,q.x)*(1.-smoothstep(350.,380.,q.x))
      *smoothstep(462.,483.,along)*(1.-smoothstep(475.,504.,q.y));
    rgb = expose(base,tint,energy,.097);
    rgb += (1.-rgb)*vec3(1.,.76,.35)*min(glass,1.);
    a = border*smoothstep(0.,16.,abs(split))*smoothstep(.018,.105,grainLight)*smoothstep(0.,.03,energy+glass);
`
