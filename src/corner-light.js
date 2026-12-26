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
