import { Vector2, Vector3, Vector4 } from 'three'
import { sin } from './navigation.js'

// The tubes, their return on the stair nosings and the light falling
// on the coat share one ballast. The cabinet has its own cold starter.
export function rose(t) {
  return 0.76 + 0.17 * Math.sin(1.25 * t) + 0.07 * Math.sin(4.7 * t)
}
export function starter(t) {
  const hum = 0.5 + 0.5 * Math.cos(1.1 * t - 4.4)
  return 0.93 + 0.04 * Math.cos(2.6 * t) - 0.55 * hum ** 24 * (0.77 + 0.23 * Math.sin(14 * t))
}

export function passageLights(scene, { patch, rect, lamp }, lights) {
  const strip = scene.getObjectByName('Atmosphere • roseTube').material.uniforms
  // Bound the fragment work to the flight. Each corner is the
  // intersection of one rail and one line parallel to the nosings.
  const corners = [[300, 0], [300, 64], [107, 64], [107, 0]].flatMap(([run, width]) => {
    const x = 92 + 0.557 * (300 - run) + width
    return [x, run + 0.515 * x]
  })
  const steps = patch('pinkSteps', corners, 0xff367a, 0.97).material.uniforms
  const shoes = new Vector2()
  steps.mark = { value: shoes }
  lights.find((l) => l.x === 146 && l.y === 200).style = rose
  lamp(115, 286, 95, 0xfe1857, 0.35, rose)
  lamp(182, 202, 98, 0xf91e7b, 0.39, rose)
  patch('posterWax', [673, 294, 768, 341.5, 768, 353, 673, 400], 0xffe0b9, 0.95)

  const cold = patch('cabinet', rect(327, 134, 66, 111, 4), 0xd6ffff, 0.9).material.uniforms
  const cups = patch('coupe', rect(337, 201, 106, 99, 14), 0x78f2e8, 0.75).material.uniforms
  cups.mark = steps.mark
  // Lip centre, height above the foot and radius, measured on the painted plate.
  cups.drinks = {
    value: [
      new Vector4(321.7, 173.49, 8.65, 4.23),
      new Vector4(352.88, 187.49, 9.06, 4.43),
      new Vector4(365.52, 177.88, 7.83, 2.01),
    ],
  }
  const imageFoot = new Vector3()
  scene.getObjectByName('Atmosphere • posterGlass').material.uniforms.imageFoot = { value: imageFoot }
  const visitor = new Vector2()
  cold.visitor = { value: visitor }
  lamp(316, 125, 82, 0x9bfff4, 0.48, starter)
  lamp(326, 190, 92, 0x66dcd5, 0.19, starter)
  for (const [x, y] of [
    [405, 106.4],
    [481.5, 143.6],
  ]) {
    patch('pictureLight', rect(x, y + 30, 54, 77), 0xffbf6d, 0.84, 1, y, x)
    lamp(x, y + 24, 83, 0xffae57, 0.24)
  }
  const shadow = patch('aisleShadow', rect(562, 254, 192, 194, 48), 0x230e13, 0.8)
  const crossing = new Vector2()
  shadow.material.uniforms.crossing = { value: crossing }
  // A loose leaf against the gallery rail. Both reflections use the same
  // light values as the stair and cold cabinet, including during a pause.
  const page = patch('clubSheet', rect(321, 251, 32, 25), 0xa0f4fc, 1, 1, 0, 0)
  const paper = page.material.uniforms
  paper.lift = { value: 0 }
  paper.cool = cold.amount
  // Both panes catch the stair neon and cabinet light across the landing.
  const windows = patch('clubGlass', rect(235.3, 132.8, 51, 37, -27.54), 0xffffff, 1, 1, 0, 0).material.uniforms
  windows.mark = steps.mark
  windows.rose = steps.amount
  windows.cool = cold.amount
  const rail = patch('clubRail', rect(341, 243.78, 144, 7, 36.72), 0xffffff, 1, 1, 0, 0).material.uniforms
  rail.rose = steps.amount
  rail.cool = cold.amount
  rail.mark = steps.mark
  // Hood centres measured along the wood strip below the posters.
  // Share their pitch with the tread reflections, in print coordinates.
  const mounts = new Vector4(129.5, 285.7, 36, -46.1)
  const { x, y, z, w } = mounts
  const hood = patch('stepLamp', rect(x, y, 3 * z, 45, 1.5 * w), 0xffbe5d, 1, 1, 0, 0)
  steps.mounts = hood.material.uniforms.mounts = { value: mounts }
  const door = lights.find((l) => l.x === 605 && l.y === 246)
  return (t, player, reduced) => {
    shoes.set(player.x, player.y)
    // Reflect the foot across the poster wall in ground space. The
    // slope is measured on the print, so undo the depth compression.
    const slope = 0.503
    const offset = player.y - 294 - slope * (player.x - 675)
    const distance = 2 * offset / (slope * slope + sin * sin)
    imageFoot.set(
      player.x + slope * distance,
      player.y - sin * sin * distance,
      player.h === 87 ? Math.exp(-((offset / 79) ** 2)) : 0,
    )
    const pink = rose(t)
    strip.amount.value = 1.14 * pink
    steps.amount.value = 0.97 * pink
    // Compress the passing figure into the cabinet's dull metal return.
    const dx = player.x - 332
    const dy = player.y - 236
    visitor.set(341.5 + 0.245 * dx - 0.14 * dy, Math.exp(-((dx / 70) ** 2 + (dy / 54) ** 2)))
    const cool = starter(t)
    cold.amount.value = cool
    cups.amount.value = 0.88 * cool
    const gust = (t + 0.36) % 8.4 - 4.2
    const lift = Math.exp(-((gust / 0.43) ** 2)) + 0.35 * Math.exp(-(((gust - 0.79) / 0.21) ** 2))
    paper.lift.value = reduced ? 0 : lift
    page.visible = paper.lift.value > 0.035
    // A shadow starts on the boards inside the door and lengthens
    // across the carpet. Trace the light back to the sill at its slope.
    const age = (t + 0.9) % 17
    const x = 610 + 36 * (age - 3.18)
    crossing.set(x, age * 5.27)
    shadow.visible = !reduced && x > 522 && x < 698
    const depth = (player.y - 242.6 - 0.507 * (player.x - 582)) / 1.04
    const u = player.x + depth
    const spill = Math.max(0, Math.min(1, (u - 574) / 16, (646 - u) / 16, (87 - depth) / 22))
    // The moving visitor only intercepts the light reaching the coat.
    // Keep the brightness of the source itself independent of Elias.
    door.transmission = shadow.visible ? 1 - 0.87 * spill * Math.exp(-(((u - x) / 13) ** 2)) : 1
  }
}

export function marqueeUniforms(kind) {
  if (kind === 'clubSheet') return 'uniform float lift, cool;\n'
  if (kind === 'clubRail' || kind === 'clubGlass') return 'uniform float rose, cool; uniform vec2 mark;\n'
  if (kind === 'posterGlass') return 'uniform vec3 imageFoot;\n'
  if (kind === 'stepLamp') return 'uniform vec4 mounts;\n'
  if (kind === 'pinkSteps') return 'uniform vec4 mounts; uniform vec2 mark;\n'
  if (kind === 'cabinet' || kind === 'coupe')
    return `
    ${kind === 'cabinet' ? 'uniform vec2 visitor;' : 'uniform vec2 mark; uniform vec4 drinks[3];'}
    float panel(float x,float a,float b,float blur){
      return smoothstep(a-blur,a+blur,x)*(1.-smoothstep(b-blur,b+blur,x));
    }
  `
  if (kind === 'aisleShadow')
    return `
    uniform vec2 crossing;
    float limb(vec2 p,vec2 a,vec2 b,float radius) {
      vec2 d=b-a;
      return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-radius;
    }
  `
  return ''
}

export const marqueeFragments = {
  clubGlass: `
    // Tall panes on the two leaves of the padded doors.
    float side=step(235.,q.x);
    vec2 d=q-mix(vec2(222.2,135.95),vec2(248.4,121.55),side);
    vec2 p=vec2(1.23*d.x,d.y+.54*d.x);
    vec2 corners=max(vec2(0.),abs(p)-vec2(2.04,2.32));
    float r=length(corners);
    float aa=clamp(.42*fwidth(q.x),.09,.53);
    float rim=1.-smoothstep(3.42-aa,3.42+aa,r);
    float pane=1.-smoothstep(1.38-aa,1.38+aa,r);
    float bevel=bell((r-2.3)/(.25+aa));
    float w=clamp(.51-.1*p.y-.046*p.x,.0,1.);
    float angle=p.x+.46*p.y;
    float flutes=cos(6.*p.x)*(1.-smoothstep(.1,.36,aa));
    float shade=bell((q.x-mark.x+13.)*.05)*bell((mark.y-197.)*.033);
    vec3 gold=vec3(1.,.55,.17);
    vec3 cold=vec3(.17,.7,1.);
    vec3 roseLight=vec3(1.,.16,.39);
    vec3 light=mix(cold,gold,.49+.47*cos(.87*t-.088*q.x));
    vec3 metal=vec3(.12,.052,.029)+bevel*(gold*(.15+.51*w)+roseLight*.22*rose)+cold*.39*bell((r-3.03)/(.17+aa))*w;
    vec3 window=light*(.19+.32*w+.052*flutes+.18*bell((p.y-2.)*.68));
    window+=roseLight*rose*bell((angle+2.)*1.4)*.6;
    window+=cold*cool*bell((angle-2.7)*2.6)*.5;
    window*=1.-.57*shade;
    vec3 base=paint(q);
    float fall=bell(p.x/(4.1+.24*max(0.,p.y)))*bell((p.y-5.)*.096)*smoothstep(1.,6.,p.y);
    vec3 glow=light*(.12*bell(length(p)*.126)+.33*fall);
    metal+=base*.35;
    rgb=mix(base+glow,mix(metal,window,pane),rim);
    a=fade*max(max(rim,1.-smoothstep(5.,11.,length(p))),fall);
  `,
  clubSheet: `
    // Follow the printed crease. The free edge curls back far enough
    // for the underside to hide the top. Solve both sides of that bend.
    mat2 sheet=mat2(9.1,4.,-8.45,4.93);
    vec2 origin=vec2(319.4,251.05);
    vec2 uv=inverse(sheet)*(q-origin);
    // This coordinate stays constant along the projection of a curled fibre.
    float across=uv.x-.48*uv.y;
    float bend=.015+lift*(1.18+.63*smoothstep(-.33,.53,across)+.084*sin(6.*across+8.*t));
    float disc=1.-4.*bend*uv.y;
    float root=sqrt(max(0.,disc));
    float front=2.*uv.y/(1.+root);
    float back=(1.+root)/(2.*bend);
    bool under=back<=1.&&uv.x+.48*(back-uv.y)<1.;
    float v=under?back:front;
    float u=uv.x+.48*(v-uv.y);
    float edgePage=min(min(u,1.-u),min(v,1.-v));
    float aa=clamp(.06*fwidth(q.x),.009,.063);
    float leaf=smoothstep(-aa,aa,edgePage)*smoothstep(-aa,aa,disc);
    float resting=1.-smoothstep(.5-aa,.5+aa,max(abs(uv.x-.5),abs(uv.y-.5)));
    float shade=bell((uv.y-.53)*2.45)*bell((uv.x-.58)*1.9);
    vec3 base=paint(q);
    vec3 paper=paint(origin+sheet*clamp(vec2(u,v),.08,.90));
    float ink=clamp(lum(paper)*1.85,.56,1.05);
    float curl=2.*bend*v;
    float glow=bell((curl-.67)*2.2);
    vec3 page=mix(vec3(.55,.55,.49),tint,.25*cool);
    page*=ink*(.88-.48*smoothstep(.45,1.07,curl)+.32*glow);
    if(under){
      float column=1.-smoothstep(.18,.22,abs(fract(u*2.)-.5)*.5);
      float bars=smoothstep(.14,.34,fract(15.*v+.31))*column;
      float body=smoothstep(.015,.12,edgePage)*bars;
      float fold=bell((u-.5)*47.);
      page=mix(vec3(.31,.24,.19),vec3(.71,.65,.53),smoothstep(.75,1.,v));
      page*=.90+.16*softNoise(vec2(34.*u,51.*v))-.29*body-.14*fold;
      page+=tint*.11*cool;
    }
    page+=vec3(.27,.42,.36)*bell((1.-v)*29.)*cool;
    rgb=mix(base*(1.-lift*(.54*shade+.25*resting)),page,leaf);
    float post=smoothstep(.62,.85,abs(q.x-314.52))*smoothstep(.69,.94,abs(q.x-332.36));
    a=fade*post*smoothstep(.035,.27,lift)*min(1.,leaf+resting+shade*2.);
  `,
  clubRail: `
    float d=q.y-209.1-.51*(q.x-273.);
    float w=clamp(.41*fwidth(d),.14,.58);
    float top=bell(d/w);
    float rim=bell((d-1.02)/(w+.05));
    vec3 b=paint(q);
    float scuff=smoothstep(.09,.4,lum(b));
    float body=bell((q.x-mark.x)*.041)*bell((q.y-mark.y)*.018);
    float glow=bell((q.x-349.)*.038);
    float pink=bell((q.x-287.)*.032);
    float flash=.28+.83*scuff;
    vec3 streak=vec3(1.,.27,.25)*pink*rose+vec3(.58,1.1,1.28)*cool*glow*(1.-.91*body);
    rgb=b+streak*flash*(.79*top+.28*rim);
    a=fade*min(1.,5.*(top+rim));
  `,
  roseTube: `
    vec3 base=paint(q);
    float socket=smoothstep(.19,.58,base.r)*smoothstep(.075,.53,base.b);
    float halo=bell(c.x*2.21);
    float core=bell(c.x*6.8);
    rgb=expose(base,tint,1.76,.21)+vec3(.22,.3,.31)*socket*core;
    a=(.34*halo+.57*core)*smoothstep(.0,.13,edge(p.y))*(.38+.62*socket);
  `,
  cabinet: `
    // The front and return of the enamel case have opposite vanishing lines.
    vec2 d=q-vec2(306.,99.7);
    float y=d.y-.501*d.x;
    float sideY=q.y-110.3+.497*(q.x-332.5);
    float front=panel(d.x,-2.8,26.45,.32)*panel(y,-2.4,65.,.43);
    float side=panel(q.x,332.5,351.,.38)*panel(sideY,.1,68.,.43);
    float pane=panel(d.x,0.,18.25,.22)*(panel(y,0.,10.5,.3)+panel(y,14.,23.6,.28));
    float glow=bell((d.x-9.)*.082)*bell((y-11.)*.054);
    vec3 b=paint(q);
    float grainValue=softNoise(q*vec2(1.2,2.6));
    // The cold strip catches the packet edges and the lip of the delivery slot.
    float streak=d.x+.33*y-12.2;
    float stripe=bell(streak*.86)+.38*bell((streak-2.15)*1.9);
    float lip=panel(d.x,6.,15.2,.25)*bell((y-49.85)*4.6);
    float trim=panel(d.x,-.1,18.4,.26)*(bell((y-10.9)*4.8)+bell((y-24.3)*4.6));
    float edgeLight=panel(sideY,5.,41.,6.)*bell((q.x-332.74)*3.1);
    float seam=panel(q.x,332.7,351.,.3)*bell((sideY-48.73+.013*(q.x-333.))*3.5);
    // Soft, compressed reflection of a passing coat in the worn metal.
    float x=q.x-visitor.x+.43*(grainValue-.5);
    float coat=bell(x*.23)*panel(sideY,20.,61.,5.)+bell(x*.39)*bell((sideY-15.)*.19);
    float shadow=side*visitor.y*clamp(coat,0.,1.);
    float gloss=side*bell((sideY-12.)*.034)*(.4+.6*grainValue);
    float returnLight=gloss*(.14+.68*bell((q.x-335.)*.46)+.24*bell((q.x-348.1)*1.41));
    vec3 cool=vec3(.38,.94,1.);
    float ballast=smoothstep(.42,.91,amount);
    rgb=b*(1.-.58*shadow);
    rgb+=cool*(returnLight*.34*(1.-shadow)+.58*edgeLight+.32*seam);
    rgb+=vec3(1.,.68,.36)*.23*gloss*visitor.y*bell((x-3.6)*.74);
    rgb+=front*(.4*glow*vec3(.6,.89,.98)+.13*bell((d.x-1.)*.12)*vec3(.48,.17,.23));
    rgb+=cool*(.61*lip+.36*trim);
    vec3 lit=expose(b,tint,1.31+.48*stripe,.08)+cool*.18*stripe;
    rgb=mix(rgb,mix(b*.37,lit,ballast),pane);
    a=fade*clamp(.96*pane+.73*front+.95*side+lip+trim+edgeLight,0.,1.);
  `,
  coupe: `
    vec3 b=paint(q);
    vec2 d=q-vec2(316.,171.);
    float v=d.y-.49*d.x;
    float spot=bell((d.x+.41*v)*.048)*bell((v-21.)*.033)*smoothstep(.5,6.,v);
    float stria=softNoise(q*vec2(.63,1.73));
    float abrasion=clamp(.74+2.3*(lum(b)-lum(blurPaint(q,2.9))),.18,1.1);
    float shade=bell(length((q-mark)*vec2(.062,.108)));
    float wash=spot*(.33+.85*stria)*abrasion*(1.-.94*shade);
    vec3 cool=vec3(.47,.95,1.);
    vec3 warm=vec3(1.,.56,.21);
    float contact=0.,glint=0.,amber=0.,shine=0.;
    // Both stems are vertical on the print. The far drink is a straight
    // tumbler with a much smaller mouth and no stalk.
    for(int j=0;j<3;j++){
      vec4 cup=drinks[j];
      vec2 r=q-cup.xy;
      float foot=r.y-cup.z;
      float radius=cup.w;
      float halfWidth=j==2?1.97:2.49;
      float face=length(r*vec2(1.,2.1));
      float rim=bell((face-radius)*2.87);
      float base=length(vec2(r.x,foot*2.14));
      float crescent=bell((base-halfWidth)*2.76);
      float flash=bell((r.x+.71*radius)*1.16);
      glint+=rim*(.29+flash)+crescent*(.24+.52*bell((r.x+1.68)*1.16));
      amber+=rim*.68*bell((r.x-.66*radius)*1.4)+crescent*.3*bell((r.x-1.5)*1.7);
      contact+=.45*bell(base*.39)+.77*bell((r.x-foot*.81)*.4)*bell((foot-2.8)*.32)*smoothstep(-1.,1.,foot);
      if(j<2){
        glint+=bell((r.x+.22)*4.4)*panel(r.y,2.28,cup.z-.18,.49)*(.46+.43*bell((r.y-2.9)*.65));
        float bowl=panel(r.y,.12,3.03,.64)*.67;
        glint+=bowl*bell((r.x+radius-.65-r.y*.51)*2.6);
        amber+=bowl*bell((r.x-radius+.38+r.y*.59)*2.8);
        shine+=bell((r.y-.82)*2.7)*bell(r.x*.41);
      }else{
        glint+=panel(r.y,.15,cup.z,.45)*bell((r.x+1.82-.045*r.y)*4.35);
        amber+=panel(r.y,2.72,cup.z-.9,.46)*bell((r.x-.57)*1.17)*.57;
      }
    }
    // Bottle neck, stopper and green shade between the two coupes.
    vec2 f=q-vec2(330.3,184.6);
    float crosswise=f.y-.33*f.x;
    glint+=panel(f.x,0.,5.52,.43)*bell((crosswise+.44)*3.4);
    contact+=panel(f.x,-2.,9.,1.)*bell((crosswise-2.07)*.69);
    vec2 green=q-vec2(337.8,188.5);
    glint+=bell((length(green*vec2(1.,1.25))-3.25)*2.92)*panel(green.y,-3.,.6,.39)*.54;
    contact+=bell(length((green-vec2(.9,8.2))*vec2(.36,.69)));
    // A little liquid caught in the pile. Break up the reflected windows
    // at the edges, keeping the carpet pattern visible through the spill.
    vec2 s=q-vec2(323.7,190.3);
    float pool=length(vec2(s.x+.95*s.y,s.y*1.36))+.72*softNoise(q*.76)+.92*stria;
    float wet=1.-smoothstep(6.1,7.,pool);
    float bead=bell((pool-6.32)*2.6)*smoothstep(.3,.86,stria);
    float pane=bell((s.x+.75*s.y+1.)*.45)*(.16+.84*stria);
    float dash=wet*pane+bead*.61;
    float flicker=smoothstep(.37,.79,amount);
    vec3 light=cool*(.73*glint+.26*shine+.45*dash)+warm*amber*.54;
    rgb=expose(b,tint,1.74*wash,.14);
    rgb*=1.-.76*min(1.,contact+.74*wet);
    rgb+=light*(.49+.51*flicker)*(1.-.46*shade);
    a=fade*clamp(2.5*wash+2.*(glint+amber+shine)+contact+wet+bead,0.,1.);
  `,
  pictureLight: `
    // Top lip of the little spun brass shade and a broad pool on the bill.
    vec3 base=paint(q);
    float h=q.y-param;
    float x=q.x-phase;
    float cone=bell(x/(4.+.32*max(0.,h)))*bell((h-19.)*.033);
    float pool=cone*smoothstep(.0,1.9,h);
    float rim=bell((h-.5-.055*x)*1.58)*bell(x*.25);
    float grain=clamp(.78+1.73*(lum(base)-lum(blurPaint(q,2.8))),.3,1.1);
    rgb=expose(base,tint,2.07*pool*grain,.074)+tint*.77*rim;
    a=fade*min(1.,pool*2.51+rim*3.);
  `,
  aisleShadow: `
    // Inverse projection onto the sloping line of the sill. Negative
    // depth is the painted floor visible through the doorway.
    float z=(q.y-242.6-.507*(q.x-582.))/1.04;
    float u=q.x+z;
    float gap=mix(q.x,u,smoothstep(-6.,0.,z));
    float aperture=smoothstep(581.,586.,gap)*(1.-smoothstep(633.,638.,gap));
    float s=sin(crossing.y);
    float bob=1.65*s*s;
    vec2 v=vec2((u-crossing.x)/(1.+.006*max(z,0.)),z);
    float hip=6.+bob;
    float head=length((v-vec2(2.7,62.+bob))*vec2(1.21,1.))-8.6;
    float brim=length((v-vec2(4.3,65.+bob))*vec2(.69,3.4))-8.5;
    float torso=length((v-vec2(1.6,29.+bob))*vec2(1.,.385))-10.1;
    float shape=min(head,min(brim,torso));
    shape=min(shape,max(abs(v.x-2.)-4.,abs(z-53.-bob)-6.));
    for(int j=0;j<2;j++){
      float side=j==0?-1.:1.;
      // The feet are out of sight behind the return wall. Only the
      // converging shadows of the legs reach the illuminated boards.
      vec2 foot=vec2(side*13.5*s,-86.);
      vec2 knee=vec2(1.+.68*foot.x+3.1*max(0.,side*cos(crossing.y)),-29.);
      vec2 thigh=vec2(side*2.6,hip);
      vec2 shoulder=vec2(2.,45.+bob);
      vec2 elbow=vec2(1.-side*10.*s,25.+bob);
      vec2 cuff=vec2(6.-side*17.6*s,8.3+bob+5.2*s*s);
      shape=min(shape,limb(v,foot,knee,3.55));
      shape=min(shape,limb(v,knee,thigh,4.7));
      shape=min(shape,limb(v,shoulder,elbow,4.2));
      shape=min(shape,limb(v,elbow,cuff,3.2));
    }
    float softness=2.23+max(0.,z+12.)*.037;
    float shadow=1.-smoothstep(-softness,softness,shape);
    vec3 base=paint(q);
    rgb=base*vec3(.39,.27,.34);
    a=fade*aperture*shadow*(1.-smoothstep(62.,86.,z)*.32)*smoothstep(-70.,-48.,z);
  `,

  stepLamp: `
    vec2 d=q-mounts.xy;
    d-=mounts.zw*clamp(floor(d.x/mounts.z+.5),-1.,1.);
    vec2 wall=vec2(d.x*1.12,d.y+.51*d.x);
    float r=length(wall);
    float wear=softNoise(q*3.5);
    float stud=bell(length(vec2(abs(wall.x)-3.94,wall.y+.43))*2.31);
    float cone=bell(wall.x/(3.7+.52*max(wall.y,0.)))*smoothstep(-1.,4.,wall.y)*bell(wall.y*.072);
    float wash=(.32*bell(r*.102)+.83*cone)*smoothstep(0.,.17,edge(p.y));
    vec3 b=paint(q);
    vec3 gold=tint;
    float frame=1.-smoothstep(4.32,4.84,r);
    float ring=bell((r-4.18)*4.2);
    float lower=smoothstep(-.52,.1,wall.y);
    float glass=lower*(1.-smoothstep(3.08,3.48,r));
    float crown=bell((r-3.1)*2.)*bell((wall.x+1.81)*.68);
    vec3 hood=vec3(.17,.069,.04)+gold*(.56*ring+.64*crown)+vec3(.52,.12,.09)*bell(wall.y*3.);
    hood=hood*(.52+.65*wear)+gold*(.64*stud+.53*bell(wall.y*3.7)*bell(wall.x*.31));
    float ribs=.5+.5*cos(wall.x*4.9);
    vec3 lens=mix(vec3(.68,.26,.08),vec3(1.18,.91,.48),.37+.61*bell(r*.42)+.23*ribs);
    rgb=mix(b*(1.-.62*bell((r-4.68)*.91))+wash*(b*.71+.23*gold),mix(hood,lens,glass),frame);
    rgb+=.13*gold*bell(r*.19);
    a=fade*min(1.,frame+3.1*wash);
  `,
  pinkSteps: `
    // Project parallel to the painted edges. The dark joint trails the lip
    // by two print units. The wall and the rail follow a different pitch.
    float run=q.y-.515*q.x;
    float rib=(run-108.1)/14.39;
    float stepNo=floor(rib+.15);
    float dist=(rib-stepNo)*14.39;
    float span=q.x-(92.+.557*(300.-run));
    float mask=smoothstep(0.,3.5,span)*(1.-smoothstep(58.,64.,span))
         *smoothstep(107.,112.,run)*(1.-smoothstep(295.,300.,run));
    vec3 base=paint(q);
    float rough=clamp(.78+3.3*(lum(base)-lum(blurPaint(q,3.))),.1,1.23);
    float edgeGlow=bell((dist+.22)*1.2);
    float red=bell((span-17.)*.061)+.26*bell((span-35.)*.16);
    float shine=bell((span-19.+1.8*sin(stepNo*8.6))*.21);
    float spill=(.63+.31*sin(stepNo*.23));
    float sheen=(.51*red+.29*shine)*smoothstep(2.2,8.,dist)*(1.-smoothstep(10.8,12.15,dist));
    float front=.16*bell((span-8.)*.034);
    float worn=softNoise(q*vec2(.96,1.71));
    float glow=(.34+1.61*red+1.14*shine)*edgeGlow*(.29+worn);
    vec2 ray=q-mark;
    float shade=bell((ray.y-.44*ray.x)*.089)*bell((ray.x-11.)*.047)*smoothstep(-8.,5.,ray.x);
    float strength=(glow+front+sheen)*spill*rough*(1.-.84*shade);
    rgb=expose(base,tint,1.77*strength,.084);
    // The hood casts down onto the carpet, below the centre of the lens.
    vec2 axis=vec2(-.515,1.);
    float beam=run-dot(mounts.xy,axis)-13.7;
    float spacing=-dot(mounts.zw,axis);
    beam-=spacing*clamp(floor(beam/spacing+.5),-1.,1.);
    float footlight=bell(beam*.069)*bell((span-7.)*.05)*(1.-.86*shade);
    float pool=.12+.65*smoothstep(3.,7.,dist)+1.28*edgeGlow;
    rgb+=footlight*pool*(.42+.58*rough)*vec3(.41,.19,.048);
    a=mask;
  `,
  posterGlass: `
    // A narrow bevel and two cooler streaks of light on the curved pane.
    vec3 base=paint(q);
    float grain=noiseAt(q*1.87)-.5;
    float x=p.x+.046*sin(3.14*p.y);
    float seam=min(edge(p.x),edge(p.y)*2.4);
    float frost=bell((seam-.064)*41.);
    float band=x+.67*p.y+.09*floor((q.x-677.)/33.);
    float sheen=.44*bell((band-.68)*5.6)+.65*bell((band-.45)*31.)+.18*bell((band-.52)*60.);
    float warm=bell((x-.93)*19.)*bell((p.y-.63)*3.1);
    // The dark silhouette cuts the bright return and picks up a trace of red at the neck.
    vec2 v=q-imageFoot.xy;
    v.x+=.33*grain+.6*sin(.12*q.y);
    float head=length((v+vec2(0.,60.))*vec2(1.15,1.))-7.4;
    float coat=length((v+vec2(0.,34.))*vec2(1.,.48))-10.3;
    float legs=length(vec2(abs(v.x)-4.2,(v.y+13.)*.29))-3.7;
    float shape=imageFoot.z*(1.-smoothstep(-1.8,3.7,min(legs,min(head,coat))));
    vec3 sky=vec3(.40,.76,1.)*(.075+.94*sheen+.57*frost);
    rgb=expose(base,sky+vec3(1.,.67,.19)*.46*warm,1.+.22*grain,.32);
    vec3 scarf=vec3(.34,.04,.025)*bell((v.y+51.)*.24);
    rgb=mix(rgb,.62*base+vec3(.036,.018,.031)+scarf,.86*shape);
    a=smoothstep(0.,.052,seam);
  `,
  posterWax: `
    // Tarnished reflections of the three painted posters in the landing.
    float h=q.y-296.-.5*(q.x-675.);
    float side=q.y+.51*q.x;
    float mask=smoothstep(1.,8.,h)*smoothstep(673.,681.,q.x)*(1.-smoothstep(757.,768.,q.x))*(1.-smoothstep(729.,742.,side));
    float broken=softNoise(q*vec2(.55,1.7));
    float dust=cloud(q*vec2(.13,.42));
    vec2 source=vec2(q.x+3.*(broken-.53)+8.*(dust-.52),q.y-2.39*h-3.);
    vec3 poster=blurPaint(source,3.32+.03*max(h,0.));
    vec3 base=paint(q);
    float energy=(.33+.81*broken*dust)*bell((h-6.)*.023);
    float m=clamp(.72+3.2*(lum(base)-lum(blurPaint(q,3.))),.2,1.3);
    rgb=base+poster*poster*(.085+.29*m)*energy;
    a=mask;
  `,
  bulbs: `
    // A string of warm glass bulbs just underneath the cornice.
    float i=clamp(floor((q.x-540.5)/7.),0.,16.);
    vec2 centre=vec2(544.,132.6)+i*vec2(7.,3.51);
    vec2 d=q-centre;
    float size=length(d*vec2(1.11,1.));
    float aa=clamp(fwidth(size),.23,1.25);
    float socket=1.-smoothstep(1.74-aa*.45,1.74+aa*.45,size);
    float core=1.-smoothstep(.99-.49*aa,.99+.49*aa,size);
    float glint=bell(length(d+vec2(.31,.41))*1.83);
    float warmth=.5+.5*cos(.52*i-1.66*time);
    float light=.47+.46*warmth*warmth+.17*hash(i);
    if(i==3.||i==15.)light*=.19;
    vec3 brass=mix(vec3(.25,.083,.045),vec3(.83,.47,.22),.51+.44*sin(d.y*1.9+d.x*.69));
    vec3 glass=vec3(1.,.54+.34*light,.23+.43*light)*min(1.,1.4*light)+glint*.5;
    vec3 b=paint(q);
    vec3 glow=expose(b,tint,1.31*light*bell(size*.28),.21);
    rgb=mix(glow,brass,socket);
    rgb=mix(rgb,glass,core);
    a=fade*max(socket,1.-smoothstep(2.,6.,size));
  `,
}
