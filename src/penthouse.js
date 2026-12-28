import { Vector2 } from 'three'

// The long gas grate is set into the marble plinth. Use the same
// fluctuating heat for its halo, the floor and the near side of the coat.
export function firelight(t) {
  return 0.83 + 0.23 * Math.sin(5.8 * t) + 0.15 * Math.sin(12.7 * t + 0.8 * Math.sin(1.6 * t))
}

export function diningFire(time) {
  return firelight(time + 4.9)
}

export function highWindows({ patch, lamp, windowLight, rect }, lightning) {
  const cool = 0x9edaff, warm = 0xff903e
  let flash = 0
  lamp(297, 265, 334, cool, 0.36, () => flash)
  lamp(402, 417, 534, cool, 0.21, () => flash)
  const panes = patch('harbourSky', [186, 250, 475, 130, 475, 255, 186, 376], cool, 1)
  const piano = patch('pianoLid', [273, 314, 303, 321, 315, 329, 313, 336, 293, 339, 262, 337, 264, 324, 274, 323], cool, 1)
  const lampShade = patch('pianoLamp', rect(265, 326, 46, 52), warm, 1)
  const glass = patch('loungeRail', [233, 330.5, 449, 435.2, 595.5, 376.4, 595.5, 397.7, 449, 456.5, 233, 352], cool, 0.91)
  const boards = patch('harbourParquet', rect(387, 357, 240, 128, -40), cool, 0.9)
  const grate = patch('marbleHearth', rect(591, 319, 57, 44, 11), warm, 0.96)
  const pool = patch('fireReturn', rect(575, 361, 97, 75, 19), warm, 0.96)
  const dining = patch('diningHearth', rect(317, 491, 42, 41, 0), warm, 0.96)
  const gold = 0xffb658
  const tapers = patch('diningTapers', rect(262, 514, 102, 68, 21), gold, 1)
  const supper = windowLight(262, 508, 246, 566, 44, 94, gold, 0)
  supper.modulated = true
  const tug = patch('harbourTug', rect(165, 316, 125, 30), 0xffb95e, 0.91, 1, 0, 0)
  const foot = new Vector2()
  Object.assign(boards.material, { stencilFuncMask: 5, stencilRef: 4 })
  for (const mesh of [glass, pool, boards]) mesh.material.uniforms.contactPoint = { value: foot }
  const storm = panes.material.uniforms.param
  for (const mesh of [piano, lampShade, boards, glass, tug]) mesh.material.uniforms.param = storm
  pool.material.uniforms.param = grate.material.uniforms.param
  const sky = windowLight(327, 218, 417, 391, 193, 225, cool, 0)
  const hearth = windowLight(591, 302, 552, 387, 43, 107, warm, 0)
  sky.modulated = hearth.modulated = true
  return (time, reduced, player) => {
    flash = reduced ? 0 : lightning(time)
    storm.value = flash
    // Clear the wake behind the roof before another boat enters from the pier.
    const tugX = 255 - 6.8 * ((time + 6) % 36)
    tug.material.uniforms.phase.value = tugX
    tug.visible = tugX > 63 && tugX < 238
    panes.visible = piano.visible = flash > 0.0001
    dining.material.uniforms.param.value = diningFire(time)
    const heat = firelight(time)
    grate.material.uniforms.param.value = heat
    foot.set(player.x, player.y)
    const upstairs = Math.min(1, Math.max(0, (player.h - 83) / 35))
    // The lower table is directly below the piano gallery.
    const light = 0.82 + 0.15 * Math.sin(5.4 * time) + 0.08 * Math.sin(9.7 * time + Math.sin(2.2 * time))
    tapers.material.uniforms.param.value = light
    supper.power = (1 - upstairs) * (0.1 + 0.24 * light)
    sky.power = upstairs * (0.12 + 0.44 * flash)
    hearth.power = upstairs * (0.11 + 0.31 * heat)
  }
}

export const penthouseFragments = {
  harbourSky: `
    // Cut the two stone piers, three narrow frames and the sculptures
    // out of the light. The harbour is already painted into each pane.
    float x=q.x;
    float gap=min(abs(x-237.)-11.,abs(x-432.)-10.);
    gap=min(gap,min(abs(x-283.),min(abs(x-332.5),abs(x-381.)))-2.5);
    vec3 b=paint(q);
    float bare=smoothstep(0.,1.3,gap)*smoothstep(.075,.22,lum(b));
    // Books and the small bronze sit in front of the skyline.
    bare*=1.-smoothstep(284.,289.,q.y)*bell((x-345.)/10.);
    float high=bell((q.y-209.)/77.)*bell((x-334.)/108.);
    rgb=expose(b,tint,param*(.76+1.34*high),.12);
    a=bare*fade*.84;
  `,
  harbourTug: `
    // The marble pier, roof, two mullions and the dock cranes are
    // in front of the water. Keep their painted edges in silhouette.
    vec3 b=paint(q);
    float gap=min(226.-q.x,q.x-103.4-.47*(331.6-q.y));
    gap=min(gap,min(abs(q.x-134.6),abs(q.x-183.8))-2.87);
    float dock=smoothstep(316.,317.,q.y)*(1.-smoothstep(174.,181.,q.x));
    float water=smoothstep(0.,.62,gap)*mix(1.,smoothstep(.32,.46,lum(b)),dock);
    vec2 d=q-vec2(phase,317.4-.085*(phase-180.));
    float aa=max(.22,.56*fwidth(d.x));
    float r=noiseAt(q*vec2(.42,2.38)-vec2(.42*time,0.));
    float y=d.y+.085*d.x;
    float trail=smoothstep(6.,11.,d.x)*(1.-smoothstep(11.,34.,d.x));
    float froth=bell((abs(y)-.13*d.x+.47*r)/(.45+aa));
    float shine=bell((d.x+2.+1.7*(r-.5))/1.6)*bell(y/4.);
    float wash=smoothstep(-.6,.6,y)*bell(d.x/7.)*bell(y/3.);
    rgb=mix(b,vec3(.28,.22,.21),wash*(.52+.35*r));
    rgb+=tint*shine*r*.86+vec3(.33,.25,.18)*froth*trail*r;
    // Sheer rises towards the bow. Break the waterline with reflected sky.
    float deck=2.08+.65*smoothstep(3.,8.,-d.x);
    float hull=max(abs(d.x-.21*d.y)-6.97+.56*d.y,max(d.y+.42*r,-deck-d.y));
    float bowWave=bell((d.x+6.3)/2.13)*bell((y-.23)/.55);
    rgb+=vec3(.57,.48,.31)*r*bowWave;
    float cabin=max(abs(d.x+1.8)-3.2,abs(d.y+3.2)-1.25);
    float stack=max(abs(d.x-2.6)-.81,abs(d.y+3.8)-1.85);
    float roof=max(abs(d.x+1.8)-3.68,abs(d.y+4.53)-.22);
    float mast=max(abs(d.x+2.)-.24,abs(d.y+5.43)-1.76);
    float ship=1.-smoothstep(-aa,aa,min(min(hull,stack),min(min(cabin,roof),mast)));
    vec3 iron=mix(vec3(.21,.18,.2),vec3(.52,.27,.14),.74*bell((d.y+.83)/.39));
    float ports=bell((d.y+3.51)/.54)*bell((d.x+2.)/3.45);
    iron+=vec3(.23,.09,.04)*bell((d.y+4.7)/.39)*bell((d.x-2.6)/.95);
    iron+=tint*ports*(.58+.3*cos(3.8*d.x));
    rgb=mix(rgb,iron,ship*.83);
    rgb+=tint*bell(length(d-vec2(-2.,-7.1))/(.43+aa));
    float soot=bell((d.y+5.51+.2*(d.x-3.))/(.48+max(0.,d.x-3.)*.14));
    float plume=soot*smoothstep(2.4,4.,d.x)*(1.-smoothstep(5.,17.,d.x));
    rgb*=1.-plume*(.06+.28*noiseAt(d*.54-vec2(time,0.)));
    rgb=expose(rgb,vec3(.62,.85,1.),.8*param*smoothstep(186.,189.,q.x),.12);
    a=water*fade*(1.-smoothstep(8.,11.,abs(y)))*smoothstep(-11.,-9.,d.x)*(1.-smoothstep(32.,35.,d.x));
  `,
  pianoLamp: `
    // Brass piano lamp on the near cheek. A cool line in the enamel
    // answers the lightning behind the glass, while the bulb stays lit.
    vec2 d=q-vec2(269.5,336.1);
    vec2 u=d+vec2(4.8,15.2);
    vec2 h=vec2(dot(u,vec2(.918,-.397)),dot(u,vec2(.397,.918)));
    vec3 brass=vec3(.57,.306,.106);
    vec3 gleam=vec3(1.,.86,.56);
    vec3 b=paint(q);
    float pool=bell((d.x+5.)*.112)*bell((d.y+4.)*.128);
    float fall=bell((h.y-2.)*.3)*bell(h.x*.12);
    b=expose(b,vec3(1.,.56,.18),pool*1.14+fall*.74,.13);
    float foot=length(vec2(d.x,2.42*d.y));
    float base=1.-smoothstep(2.54,3.27,foot);
    vec3 metal=brass*(.57+.35*sign(-d.y))+.61*gleam*bell((foot-2.38)*2.8);
    b=mix(b,metal,base);
    vec2 arm=d+vec2(0.,12.7);
    float post=length(vec2(d.x,d.y-clamp(d.y,-12.7,0.)));
    float neck=length(arm+vec2(4.8,2.5)*clamp(dot(arm,vec2(-4.8,-2.5))/29.29,0.,1.));
    float pivot=length(arm);
    float stem=min(min(post,neck),pivot-.64);
    b=mix(b,brass*.83+gleam*(.48*bell((d.x+.21)*5.)+.38*bell((pivot-.7)*4.)),1.-smoothstep(.24,.69,stem));
    // A short beaded switch hangs from the outer end.
    vec2 chain=u-vec2(-4.7,1.9);
    float bead=length(vec2(chain.x,(chain.y-6.35)*.69));
    float cord=length(vec2(chain.x,chain.y-clamp(chain.y,0.,6.3)));
    float beads=.5+.5*sin(6.3*chain.y);
    b=mix(b,brass*(.48+.65*beads)+.47*gleam*bell((bead-.39)*5.),1.-smoothstep(.09,.42,min(cord,bead-.29)));
    float cap=length(vec2(max(abs(h.x)-4.75,0.),h.y));
    float skirt=1.-smoothstep(2.04,2.49,cap);
    float rim=bell((h.y-1.63)*2.8);
    vec3 glass=vec3(.025,.117,.084)+vec3(.036,.28,.116)*bell((h.y-.78)*.92);
    glass+=vec3(.41,.86,.81)*bell((h.y+1.58)*2.25)*(.15+.41*param+.3*bell((h.x-2.)*.82));
    glass+=gleam*rim*.85+vec3(.069,.129,.084)*bell((h.x+.35*h.y+3.)*2.);
    float bevel=bell((cap-2.02)*4.4);
    float band=bell((abs(h.x)-4.67)*4.6);
    vec3 crown=brass*(.28+.77*bell((h.y+.91)*1.25))+.51*gleam*bevel;
    glass=mix(glass,crown,smoothstep(4.94,5.32,abs(h.x)))+.57*gleam*band;
    glass*=.89+.21*softNoise(q*vec2(2.,3.));
    b=mix(b,glass,skirt);
    rgb=b+gleam*(.11*fall+.17*bell((h.y-1.83)*1.2)*bell(h.x*.21));
    a=fade*max(1.-smoothstep(4.5,8.,length(vec2(d.x+1.8,max(abs(d.y+8.)-8.,0.)))),min(1.,3.*pool+3.*fall+skirt));
  `,
  pianoLid: `
    vec3 b=paint(q);
    float rim=bell((q.y-314.-.22*(q.x-273.))/1.4);
    float sky=bell((q.x+.43*q.y-434.)/13.);
    rgb=expose(b,tint,param*(.66+2.1*sky),.12)+param*tint*.44*rim;
    a=.83;
  `,
  loungeRail: `
    // The two runs meet at the corner post. The coat is reflected
    // below the handrail as the porter walks along the gallery.
    float top=min(330.5+.485*(q.x-233.),435.2-.401*(q.x-449.));
    float h=q.y-top;
    float cap=bell((h-.86)*1.27);
    float joint=bell((q.x-449.)*.96);
    vec3 b=paint(q);
    float body=bell((q.x-contactPoint.x)/10.4)*bell((top-contactPoint.y+5.)/23.);
    float reflection=body*bell((h-9.)/10.);
    float shine=bell((q.x-376.)/62.)*(.21+param);
    rgb=mix(b,vec3(.65,.38,.16),.53*reflection);
    rgb=expose(rgb,tint,shine*.67,.07)+tint*(cap+.38*joint)*(.09+.42*param);
    a=1.-smoothstep(19.,21.4,h);
  `,
  harbourParquet: `
    vec3 b=paint(q);
    float span=q.y+.41*q.x-446.;
    float x=q.x-.54*span;
    float bar=min(abs(x-333.),min(abs(x-381.),abs(x-283.)));
    float panes=(.29+.71*smoothstep(1.,9.,bar))*bell((x-344.)/89.);
    float grainLight=noiseAt(q*vec2(.74,2.));
    float sky=panes*(.38+grainLight*.48+1.3*lum(b))*(.51+1.42*param);
    vec2 d=q-contactPoint;
    float shade=bell((d.x-.51*d.y)/10.5)*bell((d.y-7.)/15.);
    rgb=expose(b,tint,sky,.106);
    // Feather off the projection on each side of the piano stool.
    // The floor mask steps around its legs.
    float sill=max(q.x-329.,q.y+.5*q.x-514.);
    float seat=max(351.-q.x,q.y-.49*q.x-181.);
    float lane=max(seat,482.-q.y-.423*q.x);
    float soft=smoothstep(0.,12.,min(sill,lane))*smoothstep(10.,25.,span);
    a=fade*soft*bell((span-43.)/51.)*(1.-shade);
  `,
  diningTapers: `
    // Keep each flame rooted on its own painted stem. All the wicks
    // lean with the same draught but flutter at different phases.
    vec2 wick=q.x<239.7?vec2(237.8,491.4):
              q.x<242.6?vec2(241.3,490.6):
              q.x<246.6?vec2(243.6,489.7):
              q.x<260.?vec2(249.4,494.2):
              q.x<274.?vec2(271.6,508.6):
              q.x<277.7?vec2(276.1,512.):
              q.x<279.65?vec2(279.,504.5):
              q.x<282.5?vec2(280.4,511.3):vec2(284.7,512.4);
    float draft=sin(3.1*time)+.31*sin(7.7*time);
    float beat=sin(8.1*time+2.7*wick.x+draft);
    float h=(wick.y-q.y)/(1.69+1.14*param+.43*beat);
    float aa=max(.11,.55*fwidth(q.x));
    float x=q.x-wick.x-.48*h*h*draft;
    float width=.78*(1.-.85*clamp(h,0.,1.));
    float flame=(1.-smoothstep(width-aa,width+aa,abs(x)))*
      smoothstep(-.15,.19,h)*(1.-smoothstep(.81,1.07,h));
    vec2 left=q-vec2(244.,493.), right=q-vec2(279.,509.);
    float pool=bell(left.x/10.)*bell(left.y/7.)+bell(right.x/10.)*bell(right.y/7.);
    float linen=(bell(left.x/14.)+bell(right.x/14.))*bell((left.y-21.-.44*left.x)/8.);
    vec3 b=paint(q);
    float glass=smoothstep(.44,.86,lum(b));
    rgb=expose(b,tint,param*(1.04*pool+.48*linen*glass),.2);
    rgb+=tint*(.035+.056*param)*pool;
    vec3 fire=mix(vec3(1.,.45,.08),vec3(1.,1.,.81),bell(x/.48)*bell((h-.36)/.47));
    rgb=mix(rgb,fire,flame);
    a=fade*clamp(flame+pool*2.+linen*glass,0.,1.);
  `,
  diningHearth: `
    // Follow the lower edge of the marble opening. The two decanters
    // stand a little in front of the lip, clear of the burner.
    float x=q.x-300.;
    float h=483.95+.487*x-q.y;
    float slot=smoothstep(3.,6.,x)*(1.-smoothstep(29.,32.,x));
    float bend=noiseAt(vec2(.31*x,.48*h-5.6*time))-.5;
    float jet=x+.35*h*bend+.3*sin(.34*h+2.8*time);
    float core=noiseAt(vec2(1.45*jet,.2*h-3.9*time));
    float gust=noiseAt(vec2(.34*jet,2.1*time));
    float tip=1.4+param*(4.9*gust+2.4*core)+1.4*bend;
    float bead=.5+.5*cos(5.3*x);
    float flame=slot*smoothstep(-.63,.96,h)*(.71+.29*core)*(1.-smoothstep(tip-1.5,tip+.4,h));
    float ember=slot*bell((h-.1)/.78)*(.32+.7*bead)*(.51+.49*core);
    vec3 b=paint(q);
    float bounce=bell((h+6.)/3.6)*smoothstep(.3,.61,lum(b));
    vec3 coal=vec3(1.,.32,.055)+vec3(0.,.61,.63)*bell((h-.84)/1.8);
    rgb=expose(b,tint,param*(.96+2.6*bounce),.21);
    rgb=mix(rgb,coal,clamp(flame+ember,0.,1.));
    float reflection=bell((h+5.7)/1.38)*bounce;
    rgb+=tint*(.18+.41*core)*reflection*param;
    a=fade*max(flame+ember,slot*max(.84*bounce,.91*bell((h-.2)/8.8)));
  `,
  marbleHearth: `
    vec3 b=paint(q);
    float h=313.1+.404*(q.x-574.)-q.y;
    // Tongues of light rising along the continuous slot.
    float x=q.x-574.;
    float drift=noiseAt(vec2(.42*x,time*4.3));
    float root=smoothstep(-1.,3.,x)*(1.-smoothstep(28.,32.,x));
    float wave=sin(1.26*x+.36*h+3.7*time+4.*drift);
    float tip=2.2+3.8*param+3.1*wave+3.*drift;
    float flame=root*smoothstep(-.6,1.1,h)*(1.-smoothstep(tip-2.,tip+2.,h));
    float stone=bell((h+7.1)/6.)*smoothstep(.18,.64,lum(b));
    rgb=expose(b,tint,param*(.53+.96*stone),.074);
    rgb=mix(rgb,vec3(1.,.56,.15)+vec3(0.,.4,.67)*bell((h-2.4)/4.2),flame*.88);
    a=fade*max(flame,.71*bell((h-1.)/12.));
  `,
  fireReturn: `
    float z=q.y-339.-.414*(q.x-596.);
    float x=q.x+.38*z-595.;
    vec3 b=paint(q);
    float grainLight=noiseAt(vec2(q.x*.61,z*2.2));
    float streaks=bell((x+9.)/2.5)+.71*bell((x-4.)/4.)+.8*bell((x-11.)/1.85);
    float sheen=(.81+.82*streaks)*(.48+grainLight)*param;
    float pool=bell(x/18.)*bell((z-9.)/23.);
    float edgeLight=bell((z-3.)/1.35)*bell((x+3.)/14.);
    float lip=smoothstep(0.,15.,q.x+.67*q.y-793.)*(1.-smoothstep(604.,618.,q.x));
    vec2 d=q-contactPoint;
    float shadow=bell((d.x+.42*d.y)/11.)*bell((d.y-7.)/16.);
    rgb=expose(b,tint,.39+sheen,.148)+tint*edgeLight*.16*param;
    a=fade*lip*pool*smoothstep(.3,3.,z)*(1.-shadow);
  `,
}
