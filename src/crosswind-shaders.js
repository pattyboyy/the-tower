// The car waits at the landing. Headlights down on the street travel across
// its wet thresholds. The narrow upper strip catches only the rail and loops.
export function cabinLights({ patch, rect }) {
  patch('sill', [105, 452, 184, 411, 307, 465, 192, 522], 0xffa757, 0.87, 1, 0, 0)
  patch('sill', [414, 312, 491, 273, 626, 336, 512, 396], 0x99eaff, 0.87, 1, 0, 3.1)

  patch('railLight', rect(374, 152, 284, 54, -72), 0xffde96, 0.82, 1, 0, 0)
  patch('railLight', rect(548, 181, 32, 42), 0xffda88, 0.78, 1, 1, 0)
  patch('plinth', rect(684, 299, 98, 45, -4.4), 0x120b11, 0.88)
}

// The terminal's last steel upright passes the car once, as the
// conductor takes it out. Each opening clips the same moving structure.
// Coordinates follow the paint, including the two narrow front lights.
export function departureLights({ patch }) {
  const openings = [
    [687, 137, 702, 130, 702, 181, 687, 175],
    [648, 115, 680, 100, 680, 174, 648, 159],
    [570, 76, 612, 96, 612, 145, 570, 140],
    [526, 92, 554, 86, 554, 140, 526, 144],
    [426, 135, 485, 112, 485, 263, 426, 293],
    [341, 151, 376, 134, 376, 221, 341, 237],
    [293, 175, 328, 158, 328, 243, 293, 259],
    [246, 198, 279, 182, 279, 269, 246, 287],
    [216, 214, 233, 205, 233, 293, 216, 301],
    [119, 265, 175, 237, 175, 415, 119, 443],
  ]
  const windows = openings.map((points) => patch('lineTower', points, 0xffc17a, 0.94, 0, 0, 0))
  const pool = patch('lineSpill', [111, 444, 612, 209, 733, 288, 231, 535], 0xffbf79, 0.85, 0, 0, 0)
  const set = (mesh, x, visible) => {
    mesh.visible = visible
    if (visible) mesh.material.uniforms.phase.value = x
  }
  for (const patch of [...windows, pool]) patch.visible = false
  let moving = false
  return (age) => {
    const running = age > 1.07 && age < 6.5
    if (!moving && !running) return
    moving = running
    const u = Math.max(0, age - 1.07)
    const x = 770 - 185 * (u - 0.81 * (1 - Math.exp(-u / 0.81)))
    for (let i = 0; i < windows.length; i++) {
      const [left, , right] = openings[i]
      set(windows[i], x, running && x > left - 96 && x < right + 96)
    }
    set(pool, x, running && x > -45 && x < 759)
  }
}

export function cabinFixture(x) {
  if (x !== 155 && x !== 458) return
  const offset = x === 155 ? 0 : 3.1
  return (t) => 0.89 + 1.12 * Math.exp(-((((t + offset) % 9) - 4.5) ** 2) / 1.3)
}

export function motorLights({ patch, rect, lamp }) {
  // Pipe above the stove, lit ropes, enamel and the two floor reflections.
  patch('exhaust', rect(554, 205, 132, 130), 0xaedbe0, 0.79)
  patch('ropeLight', [385, 190, 481, 187, 424, 324, 379, 317], 0x92dbe4, 0.92)
  patch('relay', rect(318.2, 338.8, 9, 10, 1), 0xff642c, 0.85)
  patch('stove', rect(551, 368, 78, 72, 8), 0xff9d40, 0.82)
  patch('ironLight', rect(477, 310, 172, 178), 0xff9953, 0.84)
  lamp(511, 355, 138, 0xff924c, 0.51, (t) => 0.17 + 0.65 * Math.exp(-((((t % 12.8) - 4.44) / 0.32) ** 2)))
}

export const crosswind = {
  exhaust: `
    float age=mod(time,12.8)-4.3;
    a=0.;
    if(age>0. && age<3.1){
      vec2 v=vec2(579.-q.x,265.-q.y);
      // Pressure carries the leading edge left, then buoyancy lifts it.
      float h=max(0.,dot(v,vec2(.66,.77)));
      float birth=age-.0059*h-.000069*h*h;
      float front=smoothstep(-.03,.09,birth)*(1.-smoothstep(.45,1.03,birth));
      float w=1.25+.23*h+.0007*h*h;
      float x=.82*h-.0039*h*h;
      vec2 st=(v-age*vec2(35.,66.))*.052;
      float curls=cloud(st+1.47*cloud(st+3.1));
      float lateral=(v.x-x)/w+1.86*(curls-.48);
      float steam=bell(lateral*1.38)*(.27+.95*curls);
      float body=front*(1.-smoothstep(19.,123.,h))*smoothstep(-.25,2.,h);
      rgb=mix(tint,vec3(1.,.9,.69),.51*bell(h/42.));
      a=fade*body*steam;
    }
  `,
  ropeLight: `
    vec3 b=paint(q);
    float strand=smoothstep(.064,.33,lum(b))*smoothstep(-.018,.05,b.b-b.r);
    float stroke=mod(time+.31,3.2);
    float u=(q.y-253.+.92*(q.x-423.))*.021;
    float sweep=bell((u-.7+stroke*2.3)*3.7)*smoothstep(0.,.18,stroke);
    float glint=.36+.22*cos(u*8.+time*1.96)+1.5*sweep;
    rgb=expose(b,tint,glint,.23);
    a=fade*strand;
  `,
  relay: `
    float stroke=mod(time+.28,3.2);
    float hot=smoothstep(.04,.25,stroke)*(1.-smoothstep(.33,.66,stroke));
    rgb=mix(tint,vec3(1.,.73,.39),bell(length(c)*4.));
    a=fade*hot*bell(length(c)*1.59);
  `,
  stove: `
    vec3 b=paint(q);
    float coal=bell(length((q-vec2(556.,359.))/vec2(8.,6.)));
    vec2 d=q-vec2(542.,383.);
    float spill=bell(length(vec2((d.x+.41*d.y)/18.,d.y/8.)));
    float heat=.71+.17*sin(time*7.)+.12*sin(time*12.44);
    rgb=expose(b,tint,heat*(3.4*coal+2.7*spill),.14);
    a=fade*smoothstep(.043,.26,lum(b));
  `,
  ironLight: `
    vec3 b=paint(q);
    float age=mod(time,12.8)-4.1;
    float strike=bell((age-.31)*5.4)*(.79+.19*cos(27.*age));
    float hub=bell(length((q-vec2(484.,284.))/vec2(43.,37.)));
    float spill=bell(length((q-vec2(493.,339.))/vec2(32.,19.)));
    float glow=(1.48*hub+spill)*strike;
    rgb=expose(b,tint,3.*glow,.082);
    a=fade*smoothstep(.01,.14,lum(b));
  `,
  lineTower: `
    // Riveted lattice, two enamel shades, backlight through sea mist.
    vec3 base=paint(q);
    float x=q.x-phase;
    float y=q.y+.41*q.x-399.;
    float z=mod(y+12.,24.)-12.;
    float truss=min(abs(x-z*.64),abs(x+z*.64));
    float strut=abs(abs(x)-7.6);
    float steel=1.-smoothstep(.42,1.62,min(truss,strut-1.08));
    float joint=1.-smoothstep(1.1,2.6,length(vec2(strut,abs(z)-12.)));
    float lit=bell((strut-.9)*2.)+.55*bell((truss-.49)*3.);
    vec3 iron=vec3(.067,.075,.084)+lit*vec3(.143,.12,.087)+.042*softNoise(.42*q);
    iron+=joint*vec3(.16,.13,.096);
    float v=min(abs(y),abs(y+43.));
    float h=x+12.;
    float bar=(1.-smoothstep(.3,1.7,v))*step(abs(x+6.),10.);
    float hood=1.-smoothstep(3.8,5.1,length(vec2(h,v*1.85)));
    float opal=1.-smoothstep(1.3,2.9,length(vec2(h,v*.74)));
    float fog=bell(length(vec2(h*.72,v))*.04);
    float flame=bell(length(vec2(h,v))*.137);
    float metal=max(max(steel,joint),max(bar,hood));
    rgb=mix(base,iron,metal);
    rgb=expose(rgb,tint,(1.19-.78*metal)*fog+5.7*flame,.18);
    rgb=mix(rgb,vec3(1.,.955,.78),opal);
    a=smoothstep(0.,.054,min(edge(p.x),edge(p.y)))*max(metal,smoothstep(.0,.08,fog));
  `,
  lineSpill: `
    // Light breaks across the varnished floor as the steel goes by.
    vec3 base=paint(q);
    float h=p.y;
    float u=q.x-120.*h;
    float x=u-phase+12.;
    float wet=smoothstep(.08,.29,lum(base));
    float n=softNoise(q*vec2(.15,.52));
    float d=x+(n-.5)*12.;
    float line=bell(d*.086)+.36*bell((d-19.)*.115);
    float light=(.52*bell(x*.018)+line*(.43+n))*(.7+wet);
    float mask=smoothstep(.016,.15,lum(base))*bell((h-.48)*2.);
    rgb=expose(base,tint,light,.11);
    a=fade*mask*(1.-smoothstep(67.,123.,abs(x)));
  `,
  plinth: `
    float edgeDistance=length(max(abs(c)-vec2(.41,.17),0.));
    a=fade*(.68*bell(edgeDistance*3.7)+.34*bell(length(c)*1.35));
  `,
  railLight: `
    vec3 b=paint(q);
    float seconds=mod(time,18.);
    float ring=bell((seconds-3.07)*6.)+.82*bell((seconds-3.67)*6.);
    float pass=mod(time,9.)/9.;
    float sun=bell((p.x*1.15+.2-1.68*pass)*6.);
    float shine=mix(.32+sun+bell((seconds-7.18)*3.)*.52,ring+.11,param);
    float gold=smoothstep(.012,.08,b.r-b.b)*smoothstep(.12,.46,lum(b));
    rgb=expose(b,tint,3.2*shine,.12);
    a=fade*gold;
  `,
  sill: `
    vec3 base=paint(q);
    float wet=smoothstep(.045,.29,lum(base));
    vec2 surface=q*vec2(.11,.59);
    float n=softNoise(surface)+.47*softNoise(surface*2.7);
    float h=p.y;
    float d=c.x+.12*(n-.8);
    float travel=(mod(t,9.)-4.5)*.6;
    float r=bell((d-travel-.26)*6.)+.84*bell((d-travel+.26)*6.);
    float shimmer=.3+1.4*smoothstep(.42,1.28,n);
    float shaft=(.48+.67*wet)*bell(d*1.72)+r*shimmer;
    float pool=(1.-smoothstep(.05,.98,h))*smoothstep(0.,.14,h);
    float rain=0.;
    if(h<.46){
      float k=floor(p.x*6.)+phase;
      float age=t*(.86+.22*hash(k))+k*7.4;
      float cycle=floor(age)+41.*k;
      float life=fract(age);
      vec2 center=vec2((floor(p.x*6.)+.41+.18*hash(cycle))/6.,.12+.26*hash(cycle+2.4));
      float radius=length((p-center)*vec2(1.,1.9));
      rain+=bell((radius-.071*life)*139.)*(1.-life);
    }
    float light=(.57+.76*shimmer)*pool*shaft+1.54*rain;
    rgb=expose(base,tint,light,.116);
    a=fade*smoothstep(.018,.11,lum(base));
  `,
}
