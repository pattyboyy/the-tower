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
  const glass = patch('loungeRail', [233, 330.5, 449, 435.2, 595.5, 376.4, 595.5, 397.7, 449, 456.5, 233, 352], cool, 0.91)
  const boards = patch('harbourParquet', rect(387, 357, 240, 128, -40), cool, 0.9)
  const grate = patch('marbleHearth', rect(591, 319, 57, 44, 11), warm, 0.96)
  const pool = patch('fireReturn', rect(575, 361, 97, 75, 19), warm, 0.96)
  const dining = patch('diningHearth', rect(317, 491, 42, 41, 0), warm, 0.96)
  const foot = new Vector2()
  Object.assign(boards.material, { stencilFuncMask: 5, stencilRef: 4 })
  for (const mesh of [glass, pool, boards]) mesh.material.uniforms.contactPoint = { value: foot }
  const storm = panes.material.uniforms.param
  for (const mesh of [piano, boards, glass]) mesh.material.uniforms.param = storm
  pool.material.uniforms.param = grate.material.uniforms.param
  const sky = windowLight(327, 218, 417, 391, 193, 225, cool, 0)
  const hearth = windowLight(591, 302, 552, 387, 43, 107, warm, 0)
  sky.modulated = hearth.modulated = true
  return (time, reduced, player) => {
    flash = reduced ? 0 : lightning(time)
    storm.value = flash
    panes.visible = piano.visible = flash > 0.0001
    dining.material.uniforms.param.value = diningFire(time)
    const heat = firelight(time)
    grate.material.uniforms.param.value = heat
    foot.set(player.x, player.y)
    const upstairs = Math.min(1, Math.max(0, (player.h - 83) / 35))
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
