import * as T from 'three'
import { sin } from './navigation.js'
import { strapWindows } from './hand-straps.js'

// The car waits at the landing. Headlights down on the street travel across
// its wet thresholds. The narrow upper strip catches only the rail and loops.
export function cabinLights({ patch, quadBatch, rect }, scene) {
  const front = patch('sill', [105, 452, 184, 411, 307, 465, 192, 522], 0xffa757, 0.87, 1, 0, 0)
  const rear = patch('sill', [414, 312, 491, 273, 626, 336, 512, 396], 0x99eaff, 0.87, 1, 0, 3.1)

  patch('railLight', rect(374, 152, 284, 54, -72), 0xffde96, 0.82, 1, 0, 0)
  patch('railLight', rect(548, 181, 32, 42), 0xffda88, 0.78, 1, 1, 0)
  // The eight prints above the grab rail sit in separate pieces of glass.
  quadBatch('carPrints', [
    [287.2, 134.6, 306.9, 124.9, 306.9, 143.6, 287.2, 153.2],
    [312.1, 121.9, 337.8, 109.3, 337.8, 127.2, 312.1, 139.8],
    [341.2, 107.8, 362, 97.4, 362, 115.2, 341.2, 125.7],
    [367.3, 94.8, 400, 78.4, 400, 95.5, 367.3, 111.9],
    [410.1, 73.1, 435.8, 60.3, 435.8, 77.8, 410.1, 90.7],
    [439.5, 58.2, 466.4, 44.8, 466.4, 62, 439.5, 75.4],
    [470.1, 42.6, 492.4, 31.4, 492.4, 48.9, 470.1, 60.1],
    [495.8, 29.9, 514.4, 20.6, 514.4, 37.7, 495.8, 47.1],
  ], 0xffd18b, 0.92)
  quadBatch('behindStrap', strapWindows(rect), 0xffffff, 1)
  patch('upholstery', [217, 298, 391, 212, 423, 285, 232, 381], 0xff9354, 0.88, 1, 0, 0)
  patch('saloon', [207, 409, 404, 312, 415, 433, 221, 529], 0xff854a, 0.81, 1, 0, 0)
  patch('plinth', rect(684, 299, 98, 45, -4.4), 0x120b11, 0.88)
  quadBatch('bowGlass', bowPanes, 0xffdfa9, 0.95)
  const reflected = quadBatch('bowBench', [
    [528, 155, 612, 155, 612, 237, 528, 220],
    [646, 164, 697, 191, 697, 260, 646, 244],
    [523, 267, 654, 295, 616, 334, 504, 326],
  ], 0xffdfb4, 0.89)
  // Keep the footfall ripples and the bell ahead of the reflection.
  reflected.renderOrder = rear.renderOrder - 0.5
  // Both landings share the two newest footfalls. The painted sill
  // clips each ripple, including ones from a boot just outside the puddle.
  const rings = [new T.Vector3(0, 0, -1), new T.Vector3(0, 0, -1)]
  const soles = scene.getObjectsByProperty('name', 'Boot')
  const feet = [new T.Vector2(), new T.Vector2()]
  const sample = new T.Vector3()
  for (const sill of [front, rear]) {
    sill.material.uniforms.impacts = { value: rings }
    sill.material.uniforms.feet = { value: feet }
  }
  let previous, next = 0
  return (t, contact, reduced, p) => {
    for (const [i, foot] of feet.entries()) {
      const boot = soles[i]
      if (boot) {
        boot.localToWorld(sample.set(0, -3, 2))
        foot.set(sample.x + 512, sample.z * sin + 700)
      } else foot.set(p.x + (i ? 3 : -3), p.y)
    }
    if (reduced) for (const ring of rings) ring.z = -1
    if (contact && contact !== previous) {
      previous = contact
      if (reduced) return
      rings[next].set(contact.x, contact.y, t)
      next = 1 - next
    }
  }
}

// The terminal's last steel upright passes the car once, as the
// conductor takes it out. Each opening clips the same moving structure.
// Coordinates follow the paint, including the two narrow front lights.
const bowPanes = [
  [687, 137, 702, 130, 702, 181, 687, 175],
  [648, 115, 680, 100, 680, 174, 648, 159],
  [570, 76, 612, 96, 612, 145, 570, 140],
  [526, 92, 554, 86, 554, 140, 526, 144],
]

export function departureLights({ patch }) {
  const openings = [
    ...bowPanes,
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
  const panel = patch('relay', rect(314, 348, 43, 39, 8), 0xff642c, 1, 0)
  patch('stove', rect(556, 331, 94, 152), 0xff9d40, 0.82)
  patch('ironLight', rect(477, 310, 172, 178), 0xff9953, 0.84)
  lamp(511, 355, 138, 0xff924c, 0.51, (t) => 0.17 + 0.65 * Math.exp(-((((t % 12.8) - 4.44) / 0.32) ** 2)))

  // The gauges, pipe and oil share the stroke even when the clock is parked.
  const oil = [
    panel,
    patch('sightGlass', rect(217.5, 294, 41, 53), 0xffad47, 0.88, 0),
    patch('feedPipe', rect(203, 342, 50, 60), 0xffbd66, 0.82, 0),
    patch('oilSpill', rect(240, 418, 104, 52, 25), 0xffae55, 0.75, 0),
    patch('galleryLamp', [658, 103, 721, 103, 749, 261, 641, 247], 0xffbf70, 1, 0),
    patch('hatchLight', rect(112, 416, 88, 132), 0xffbb6c, 1, 0),
  ].map((mesh) => mesh.material.uniforms)
  lamp(694, 188, 58, 0xffce8a, 0.24, () => 1 - 0.33 * panel.material.uniforms.param.value)
  return (time) => {
    const age = (time + 0.16) % 3.2
    const pressure = Math.min(1, age / 0.18) ** 2 * Math.exp(-2.55 * Math.max(0, age - 0.18))
    for (const u of oil) {
      u.phase.value = age
      u.param.value = pressure
    }
  }
}

// In rail UVs the glint travels a little beyond both ends. Map it back
// onto the painted seat and aisle, easing in its penumbra at the loop.
const railSweep = '(1.68*mod(time,9.)/9.-.2)/1.15'
const headlights = `
    float travel=232.+284.*${railSweep};
    float entering=smoothstep(0.,.8,mod(time,9.));`

// The rear doorway peaks at 1.4 s in the nine-second headlight cycle.
// A cooler second reflection crosses the return side of the curved bench.
const bowBeam = `
    float u=q.x-.11*(q.y-140.);
    float sweep=mod(time,9.)-1.4;
    float ray=u-571.-sweep*56.;
    float beam=bell(ray*.032)+.63*bell((ray+14.)*.17)+.54*bell((ray-12.)*.21);
    beam*=smoothstep(-1.4,-.93,sweep);
    vec3 hue=mix(vec3(1.,.57,.24),vec3(.51,.76,1.),smoothstep(612.,646.,u));`

export const crosswind = {
  galleryLamp: `
    vec3 b=paint(q);
    vec2 d=q-vec2(688.,123.1);
    float power=1.-.33*param;
    float sway=.04*param*sin(phase*17.);
    float x=d.x-(.16+sway)*d.y;
    float bulb=bell(d.x*.19)*bell((d.y+.04*d.x*d.x)*1.36);
    float halo=bell(d.x*.077)*bell(d.y*.093);
    float down=smoothstep(-.3,2.,d.y);
    float cone=down*(1.-smoothstep(7.+.21*d.y,11.+.41*d.y,abs(x)));
    float mist=cone*bell(d.y*.019);
    // The grate turns across the light, so its holes stay dark.
    float sill=d.y-86.-.41*d.x;
    float bars=smoothstep(.016,.115,lum(b));
    float pool=bell((x+7.+.53*sill)*.034)*bell((sill-11.)*.057);
    float wet=pool*bars;
    float steel=cone*bell(x*.048)*bell((d.y-40.)*.022);
    // Light grazes the rivets but leaves the inset inspection window cool.
    vec2 pane=q-vec2(704.,148.3);
    pane.y-=.41*pane.x;
    float window=1.-smoothstep(.85,1.05,max(abs(pane.x)/4.7,abs(pane.y)/5.7));
    float energy=.58*halo+.34*mist+.67*steel+2.25*wet;
    energy*=1.-.87*window;
    rgb=expose(b,tint,power*energy,.14);
    rgb+=vec3(.16,.31,.36)*window*bell((pane.x+.27*pane.y+2.+8.*sway)*.85);
    rgb+=vec3(1.,.78,.42)*bulb*power;
    a=fade*max(smoothstep(0.,.12,energy),max(window,bulb));
  `,
  hatchLight: `
    // The filament dips as the winding motor takes the load. The return
    // glances along the rim of the black shade and the wet threshold.
    vec3 b=paint(q);
    vec2 d=q-vec2(102.45,373.3);
    float y=d.y;
    float x=d.x-.27*y;
    float voltage=1.-.24*param;
    float swing=.038*sin(phase*18.)*param;
    x-=swing*y;
    float lamp=bell(d.x*.093)*bell(y*.16);
    float wire=bell((y+.037*d.x*d.x)*1.4)*bell(d.x*.133);
    float light=smoothstep(-.9,2.1,y)*(1.-smoothstep(6.+.45*y,11.+.69*y,abs(x)));
    float cone=light*bell(x*.034)*bell(y*.032);
    float warm=light*bell(x*.024)*bell((y-32.)*.026);
    // The top lip shades the recessed side of the hatch.
    vec2 jamb=q-vec2(119.2,423.5);
    float arch=length(vec2(jamb.x,(jamb.y-.43*jamb.x)*.733))-32.6;
    float rim=bell(arch*.94);
    float recess=(1.-smoothstep(-4.,-.4,arch))*(1.-smoothstep(99.,107.,q.x));
    vec2 latch=q-vec2(126.6,412.7);
    float shadow=bell((latch.x-.48*latch.y)*.47)*bell((latch.y-4.)*.2)*smoothstep(0.,2.,latch.y);
    float sill=bell((q.y-461.-.42*d.x)*.19)*bell(d.x*.042);
    float glow=.47*lamp+1.24*cone+.66*warm+.54*rim*light+1.38*sill;
    glow*=1.-.68*recess-.85*shadow;
    rgb=expose(b,tint,voltage*glow,.13);
    rgb=expose(rgb,vec3(1.,.8,.5),voltage*(4.65*wire+.81*lamp+2.9*bell(d.x*.45)*bell((y-.39)*.89)),.34);
    a=fade;
  `,
  sightGlass: `
    vec2 d=q-vec2(217.5,301.7);
    float x=d.x/16.7;
    float rim=sqrt(max(0.,1.-x*x));
    float surge=param*sin(12.*t-1.+2.3*x);
    float level=d.y+1.8*param+1.25*surge;
    float face=7.1*rim;
    float base=6.15+7.4*rim;
    float glass=(1.-smoothstep(.94,1.04,abs(x)))*(1.-smoothstep(base-1.,base+.2,d.y));
    float oil=smoothstep(-face-1.,-face+.55,level);
    float front=smoothstep(face-.8,face+.5,level);
    // Bend the painted window in the oil. Keep the standing white streak
    // visible in front of the liquid and the cold reflection on the crown.
    vec3 b=paint(q);
    vec3 bent=paint(q+vec2(2.3*x+surge,1.8*surge-1.4));
    vec3 body=bent*vec3(1.11,.82,.55)+vec3(.093,.023,.003);
    body=mix(body,body*vec3(.71,.56,.45),front);
    float glint=bell((level-face)*1.8)*(.14+.86*bell((x-.53+surge*.46)*3.));
    glint+=.55*bell((level+face)*1.4)*bell((x+.37-surge*.3)*2.);
    float lens=bell((x-.77+.11*surge)*6.)+.42*bell((x+.64)*7.);
    body=expose(body,tint,.18+1.9*glint+(.63+param)*lens+.46*param,.22);
    float window=bell((x+.47)*4.7)*smoothstep(.27,.57,lum(b))+.6*smoothstep(.85,1.,abs(x));
    // Separate, rising air pockets. A ring widens where each meets the oil.
    for(int i=0;i<4;i++){
      float n=float(i);
      float u=(t-.14-.092*n)/(.36+.08*n);
      if(u>0. && u<1.55){
        float dx=d.x-sin(n*4.+.45)*(1.+5.*u)-.64*sin(u*7.+n);
        float dy=level-1.1-10.*(1.-u*u);
        float r=.85-.12*n;
        float edgeDist=length(vec2(dx,dy))-r;
        float bead=bell(edgeDist*2.4)*(.28-.26*clamp((dy+.72*dx)/r,-1.,1.));
        bead-=.21*bell((edgeDist+r)*2.1);
        float wave=length(vec2(dx,(level-1.1)*2.45))-12.*(u-1.);
        body+=vec3(1.,.82,.49)*(bead*smoothstep(0.,.24,u)*(1.-smoothstep(.89,1.,u))
          +.25*bell(wave*1.65)*(.6+.4*sin(1.1*dx+.3*level))*smoothstep(.95,1.1,u)*(1.-smoothstep(1.1,1.55,u)));
      }
    }
    rgb=mix(body,b,.73*window);
    float flash=bell((x-.65+.14*surge)*12.)*bell((d.y+13.)*.105)*param;
    rgb=mix(expose(b,vec3(.61,.95,1.),flash*1.35,.2),rgb,oil);
    a=glass*max(oil,flash);
  `,
  feedPipe: `
    vec2 d=q-vec2(217.4,351.);
    vec3 b=paint(q);
    float stem=bell((d.x+1.2)*.32)*smoothstep(-36.,-32.,d.y)*(1.-smoothstep(2.,6.,d.y));
    float crossPipe=bell((d.y+.47*d.x+1.)*.28)*smoothstep(-33.,-26.,d.x)*(1.-smoothstep(-7.,-3.,d.x));
    float pulse=smoothstep(0.,.065,t)*bell((d.y-1.6*d.x+204.*t-14.)*.09);
    float flicker=bell((d.x+1.5+1.8*sin(d.y*.5-10.*t))*.8)*param;
    rgb=expose(b,tint,.43+1.6*pulse+flicker+.6*param,.1);
    a=fade*max(stem,crossPipe)*smoothstep(.06,.22,lum(b));
  `,
  oilSpill: `
    vec3 b=paint(q);
    float u=q.x-231.+1.87*(q.y-416.);
    float v=q.x-231.-1.87*(q.y-416.);
    float band=bell((u+3.*param*sin(.16*v-8.*t))*.033)*bell(v*.027);
    float caustic=bell((u-11.*param+3.*sin(.21*v+10.*t)*param)*.18);
    rgb=expose(b,tint,.42+.81*param+caustic*(.39+.85*param),.055);
    a=fade*band*smoothstep(.105,.3,lum(b));
  `,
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
    // The round faces are seen obliquely on the sloping panel.
    vec2 d=q-vec2(318.2,338.8);
    vec3 b=paint(q);
    float stroke=mod(phase+.12,3.2);
    float hot=smoothstep(.04,.25,stroke)*(1.-smoothstep(.33,.66,stroke));
    float lens=length(vec2(d.x*1.19,d.y-.42*d.x));
    vec3 brass=vec3(.92,.58,.23);
    vec3 glass=vec3(.31,.042,.016)+vec3(.98,.18,.04)*hot;
    glass+=vec3(.97,.73,.21)*hot*bell(lens*.63);
    glass+=vec3(.55,.36,.23)*bell(length(d+vec2(.64,1.38))*1.74);
    rgb=mix(b,glass,1.-smoothstep(2.03,2.76,lens));
    rgb+=brass*bell((lens-2.68)*3.1)*(.24+.31*hot);
    rgb+=tint*hot*(.314*bell(lens*.18)+.112*bell(lens*.077));
    for(int i=0;i<3;i++){
      vec2 center=i==0?vec2(302.84,343.8):vec2(323.04,i==1?351.94:360.37);
      vec2 v=q-center;
      v=vec2(1.24*v.x,v.y-.43*v.x);
      float r=length(v);
      // A little drag in the two lower movements as the pressure rises.
      float lag=.069*float(i);
      float fall=param*(.98-.083*float(i))*smoothstep(lag,lag+.148,phase);
      float angle=-1.07+.18*float(i)+2.17*fall+.145*sin(24.*(phase-lag))*fall;
      vec2 dial=vec2(dot(v,vec2(cos(angle),sin(angle))),dot(v,vec2(sin(angle),-cos(angle))));
      float pin=bell(dial.x*4.5)*smoothstep(-.7,.15,dial.y)*(1.-smoothstep(1.35,1.84,dial.y));
      float marks=bell((r-1.79)*3.9)*smoothstep(-.6,.3,-v.y)*(.6+.4*cos(18.*atan(v.y,v.x)));
      vec3 paper=mix(vec3(.92,.71,.39),vec3(.98,.49,.15),smoothstep(1.,2.13,r));
      if(i==0) paper=mix(paper,vec3(.58,.81,.75),.59);
      paper*=.65+.23*fall;
      paper*=1.-.89*max(marks,max(pin,bell(r*2.37)));
      paper+=vec3(.23,.27,.28)*bell((v.x+.68+.34*v.y)*2.14);
      rgb=mix(rgb,paper,1.-smoothstep(1.95,2.31,r));
      rgb+=brass*(.33-.085*v.y)*bell((r-2.66)*3.8)+brass*(.09+.064*fall)*bell(r*.19);
    }
    float trim=bell((d.x+8.1)*1.63)*bell((d.y-3.1)*.23);
    rgb+=brass*(.12+.38*hot)*trim;
    a=fade;
  `,
  stove: `
    vec3 b=paint(q);
    float coal=bell(length((q-vec2(556.,359.))/vec2(8.,6.)));
    vec2 s=q-vec2(542.,383.);
    float spill=bell(length(vec2((s.x+.41*s.y)/18.,s.y/8.)));
    float heat=.71+.17*sin(time*7.)+.12*sin(time*12.44);
    vec3 enamel=expose(b,tint,heat*(3.4*coal+2.7*spill),.14);
    b=mix(b,enamel,smoothstep(.043,.26,lum(b)));
    // The steam rises from the rear pan and leans into the draught.
    // Let the low edge catch the fire and the upper curls catch the skylight.
    vec2 d=q-vec2(562.,322.);
    float h=-d.y;
    float height=smoothstep(0.,52.,h);
    float rim=length(vec2(d.x*.93,d.y*1.94));
    float glow=bell((rim-7.3)*.82)*smoothstep(-2.,3.,d.y);
    float pool=bell(length((d-vec2(0.,.8))/vec2(6.4,2.6)));
    b+=vec3(.31,.14,.054)*(.4*pool+.78*glow)*(.61+.39*heat);
    float breath=sin(h*.261-time*4.28);
    float x=d.x+(3.5+height*5.)*sin(h*.15-time*1.8)*smoothstep(0.,24.,h)+height*(11.+4.*cos(.93*time));
    float plume=0.;
    for(int i=0;i<2;i++){
      float k=float(i);
      float twist=sin(h*.34-time*3.24+k*2.8);
      float width=1.12+.54*k+height*5.6;
      float u=x+3.*k-1.5+twist*(1.2+height*4.);
      float fine=noiseAt(vec2(.68*u+10.*k,h*.25-time*5.));
      plume+=bell((u+2.*fine-1.)/width)*(.19+.5*fine+.19*twist);
    }
    float veil=smoothstep(-1.2,3.,h)*(1.-height)*(.75+.25*breath);
    vec3 col=mix(vec3(.89,.73,.49),vec3(.63,.83,.92),smoothstep(0.,14.,h));
    rgb=b+col*plume*veil*.56;
    a=fade;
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
  upholstery: `
    // Headlights cross the welts on the seat. The divisions in the panes
    // stay put while a pair of highlights travels behind them.
    float y=q.y+.49*q.x;
    float h=smoothstep(411.,417.,y)*(1.-smoothstep(477.,486.,y));
    float seat=smoothstep(450.,458.,y);
    float across=q.x-.68*max(0.,y-454.);
    float window=smoothstep(221.,239.,across)*(1.-smoothstep(377.,392.,across));
    ${headlights}
    float gap=abs(fract((across-244.)/47.)-.5);
    float pane=1.-smoothstep(.28,.51,gap);
    float r=across-travel;
    float source=entering*(.63*bell(r*.021)+.37*bell((r+12.)*.066)+.7*bell((r-12.)*.073));
    vec3 base=paint(q);
    float worn=softNoise(q*vec2(.45,1.35));
    float gloss=smoothstep(.052,.25,lum(base));
    float roll=bell(.138*(y-471.+(worn-.5)*4.));
    float seam=bell(.36*(y-416.))+.43*bell(.42*(y-479.));
    float energy=(.44+.55*seat+.81*roll+seam)*(.41+gloss)*(.58+.64*worn);
    float fill=source*(.34+.66*pane)+.08;
    vec3 copper=mix(tint,vec3(.63,.87,1.),smoothstep(309.,364.,across));
    rgb=expose(base,copper,energy*(.82+fill*.28),.12);
    a=h*window*fade*smoothstep(.034,.102,lum(base))*min(1.,1.3*fill);
    // The umbrella lies along the welt. Keep the passing reflection on
    // the folds and ferrule, with the leather in shadow underneath.
    vec2 p=q-vec2(262.,345.);
    p.y+=.49*p.x;
    float aa=clamp(fwidth(p.y)*.6,.16,1.2);
    if(abs(p.y)<20. && p.x> -20. && p.x<96.){
      float u=clamp((p.x-10.)/70.,0.,1.);
      float tie=p.x-41.+.26*p.y;
      float v=p.y-.52*sin(u*6.);
      float w=1.16+(1.-u)*(7.42-.82*cos(10.*u)-bell(tie*.29));
      float hem=9.+1.8*sin(p.y*.96)+.34*p.y;
      float crease=v/w;
      float weave=noiseAt(1.81*q)-.5;
      float panel=crease*10.+1.24*sin(5.*u+2.*crease)+.28*weave;
      panel+=.83*sin(.21*p.x+4.*crease)+.78*bell(.18*tie);
      float edge=max(abs(v)-w+.36*sin(7.*u),max(hem-p.x,p.x-80.));
      float fabric=1.-smoothstep(-aa,aa,edge);
      float rib=.5+.5*cos(panel);
      float shine=pow(rib,4.)*(.46+.54*worn+.24*weave);
      float ridge=bell((crease+.68)*11.);
      float stitch=bell((p.x-hem-1.)*1.6);
      vec3 silk=vec3(.075,.235,.244)*(.68+.51*rib-.32*crease+.36*worn);
      silk+=vec3(.22,.38,.41)*shine*(.31+.45*fill);
      silk+=copper*(.073+.29*shine+.12*ridge)*fill+vec3(.52,.33,.12)*stitch;
      float strap=1.-smoothstep(2.-aa,2.+aa,abs(tie));
      vec3 belt=vec3(.53,.245,.104)*(.78-.31*crease+.17*fill+.2*worn);
      belt+=vec3(.53,.37,.16)*bell((abs(tie)-1.52)*3.);
      belt+=vec3(.77,.58,.24)*bell(length(vec2(tie,v+.45))*1.3);
      silk=mix(silk,belt,strap);
      // Beads pick up the moving headlight along the upper folds.
      float cell=floor(p.x/10.);
      float seed=hash(cell+2.);
      vec2 bead=vec2(mod(p.x,10.)-2.4-seed*5.2,v+.21*w+2.12*sin(cell*5.));
      float drop=bell(length(bead)*(1.26+seed*1.41))*smoothstep(1.,4.,w);
      silk+=drop*(vec3(.31,.52,.59)+.44*fill);
      float shaft=1.-smoothstep(.74-aa,.87+aa,max(abs(v),max(-p.x,p.x-88.)));
      vec2 d=p+vec2(.4,5.44);
      float bend=length(d)-5.44;
      float lip=max(abs(bend)-1.46,d.x-.13);
      float curve=1.-smoothstep(-aa,aa,min(lip,length(p-vec2(.2,-10.88))-1.52));
      float wood=1.-smoothstep(-aa,aa,max(abs(p.y)-1.38,max(-p.x,p.x-5.)));
      float gleam=mix(bell((p.y+.63)*2.4),bell((bend+.43)*2.3),curve);
      vec3 horn=vec3(.44,.225,.085)*(.78+.36*worn+.51*fill);
      horn+=vec3(.56,.364,.15)*(gleam+.25*bell((p.x-5.)*1.5));
      horn=mix(horn,vec3(.63,.53,.37)*(.62+fill),step(78.,p.x));
      float frame=max(curve,max(wood,shaft));
      float shade=bell((v-3.4)/(w+.31))*smoothstep(-6.,9.,p.x)*(1.-smoothstep(78.,88.,p.x));
      shade=max(shade,.62*bell((length(d-vec2(.94,2.6))-5.44)*.45)*smoothstep(-2.,2.,-d.x));
      float opacity=max(frame,fabric);
      float under=mix(amount*a,1.,shade*.76);
      float cover=mix(under,1.,opacity);
      vec3 layer=rgb*amount*a*(1.-shade*.76);
      rgb=mix(layer,mix(horn,silk,fabric),opacity)/max(.001,cover);
      a=cover/amount;
    }
  `,
  saloon: `
    float y=q.y+.49*q.x;
    vec2 noise=q*vec2(.29,.94);
    float graininess=.68*softNoise(noise)+.32*softNoise(.34*noise);
    float along=q.x+(graininess-.5)*11.;
    float bar=abs(fract((along-244.)/47.)-.5);
    float light=1.-smoothstep(.23,.49,bar);
    ${headlights}
    float r=along-travel;
    float source=entering*(.48*bell(r*.023)+.62*bell((r+12.)*.078)+.84*bell((r-12.)*.12));
    float band=bell(.033*(y-576.))+bell(.044*(y-539.))*.46;
    vec3 base=paint(q);
    float shiny=smoothstep(.046,.27,lum(base));
    float wet=.35+.84*shiny+.8*graininess;
    float glass=light*band*(.1+source)*wet;
    vec3 copper=mix(tint,vec3(.53,.82,1.),smoothstep(309.,364.,along));
    rgb=expose(base,copper,1.4,.1);
    a=min(1.,glass*.89)*fade*smoothstep(.025,.1,lum(base))*smoothstep(222.,257.,q.x)*(1.-smoothstep(372.,396.,q.x));
  `,
  plinth: `
    float edgeDistance=length(max(abs(c)-vec2(.41,.17),0.));
    a=fade*(.68*bell(edgeDistance*3.7)+.34*bell(length(c)*1.35));
  `,
  behindStrap: `
    // Follow the diagonal window bars except at the dark vertical post.
    float dx=(p.x-.5)*14.;
    float radius=mix(2.6,5.8,smoothstep(.14,.54,p.y));
    float offset=q.x<230. ? -1.55*smoothstep(.2,.61,p.y) : .1;
    float d=dx-offset;
    // At the forward end the curved transom replaces the sloping bar.
    vec2 rail=vec2(1.,q.x>517. ? .11 : -.48);
    vec3 left=paint(q-rail*(6.4+d));
    vec3 right=paint(q+rail*(6.4-d));
    rgb=mix(left,right,smoothstep(-6.,6.,d));
    // The third grip sits next to a mullion. Borrow only from the clear pane.
    if(q.x>290.&&q.x<310.)rgb=right;
    if(q.x>252.&&q.x<310.){
      vec3 street=paint(q+vec2(0.,7.-24.*(p.y-.77)));
      rgb=mix(rgb,street,smoothstep(.77,.97,p.y));
    }
    if(q.x>327.&&q.x<344.)rgb=paint(q+vec2(0.,26.));
    if(q.x<230.){
      rgb=left;
      radius=max(radius,4.9*smoothstep(.05,.3,p.y));
    }
    a=fade*(1.-smoothstep(radius-1.,radius,abs(d)));
  `,
  bowGlass: `
    // Pauses between runs let the drops collect on the old curved glass.
    vec3 base=paint(q);
    float lane=floor(q.x/8.);
    float seed=hash(lane);
    float age=seed*12.+time*(.095+.13*seed);
    float slide=age-.145*sin(age*6.283);
    float row=q.y/64.-slide;
    vec2 d=vec2(mod(q.x,8.)-2.3-3.4*seed,(fract(row)-.68)*64.);
    d.x+=.56*sin(q.y*.16+31.*seed)+.18*sin(q.y*.58+lane);
    float size=.64+.77*noiseAt(vec2(lane,floor(row)));
    float w=bell(length(d*vec2(.95,.65))/size);
    float thread=bell(d.x*2.5)*bell((d.y+9.)*.086)*smoothstep(0.,2.,-d.y);
    thread*=.56+noiseAt(vec2(lane,5.))*(.5+.5*cos(6.283*age));
    float spark=bell(length((d/size-vec2(.22,.67))*1.97));
    vec2 dots=q/vec2(5.,9.);
    vec2 spray=(fract(dots)-.18-.64*vec2(noiseAt(floor(dots)),noiseAt(floor(dots)+8.)))*vec2(5.,9.);
    float fine=bell(length(spray)*2.7)*smoothstep(.3,.9,noiseAt(floor(dots)+3.));
    vec3 under=paint(q+clamp(d,-1.,1.)*1.76);
    ${bowBeam}
    rgb=mix(base,under,.94*w);
    rgb=expose(rgb,hue,.34*beam+.14,.085);
    rgb+=hue*(.67+.42*beam)*(.78*spark+.24*thread+.36*fine);
    // The short rail cuts across only the outermost pane.
    float post=q.y-151.-.4*(q.x-687.);
    a=fade*(q.x>686.?smoothstep(1.7,3.4,abs(post)):1.);
  `,
  bowBench: `
    vec3 base=paint(q);
    ${bowBeam}
    float grain=softNoise(q*vec2(.36,1.1));
    // Split the reflection on the boards at the walnut partition.
    if(q.y>262.){
      float gap=smoothstep(8.,20.,abs(q.x+.41*(q.y-267.)-628.));
      float wet=smoothstep(.052,.25,lum(base));
      float line=bell((ray-4.+13.*grain)*.21);
      float energy=gap*beam*(.38+wet+.65*line)*(.36+1.27*grain);
      rgb=expose(base,hue,energy,.15);
      float pool=bell((p.y-.44)*3.7)*bell((p.x-.51)*2.4);
      a=fade*min(1.,1.34*pool)*smoothstep(.01,.19,energy);
    }else{
      float welt=bell((p.y-.77)*18.);
      float leather=smoothstep(.032,.17,lum(base));
      float polish=leather*(.32+grain*.85)+.56*welt;
      rgb=expose(base,hue,(.23+1.95*beam)*polish,.11);
      float metal=smoothstep(.06,.18,base.r-base.b);
      a=fade*(1.-.73*metal);
    }
  `,
  carPrints: `
    ${headlights}
    vec3 b=paint(q);
    float margin=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
    float rim=smoothstep(.005,.055,margin);
    // Three curved rail brackets sit in front of the prints.
    float post=min(abs(q.x-315.-.34*(q.y-116.)),abs(q.x-359.-.31*(q.y-94.)));
    post=min(post,abs(q.x-433.-.31*(q.y-55.)));
    rim*=smoothstep(2.15,2.9,post);
    float r=q.x-travel-5.*(p.y-.5);
    float warmth=entering*bell(r/35.);
    float pane=bell((r-9.)/2.2)+.48*bell((r+7.)/1.3);
    float ink=smoothstep(.02,.2,lum(b));
    rgb=expose(b,tint,(.76+1.24*warmth)*(.54+.9*ink),.023);
    rgb+=vec3(.53,.76,.91)*entering*pane*(.14+.14*ink);
    float lip=bell((p.y-.09)*26.)*ink;
    rgb+=tint*(.05+.16*warmth)*lip;
    a=fade*rim;
  `,
  railLight: `
    vec3 b=paint(q);
    float seconds=mod(time,18.);
    float ring=bell((seconds-3.07)*6.)+.82*bell((seconds-3.67)*6.);
    float sun=bell((p.x-${railSweep})*1.15*6.);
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
    // A broken reflection of the warm windows and the blue transom.
    // Smear vertically across the print, keeping the wet plank grain.
    float split=phase>0.?1.:0.;
    float grainShift=2.*n-1.48;
    float pane=p.x+.23*(h-.3)+.048*grainShift+.011*sin(2.3*q.y+1.1*q.x);
    float streak=bell((pane-.31)*22.)+.62*bell((pane-.47)*36.)+.29*bell((pane-.33)*6.);
    float transom=bell((pane-.68)*18.)+.53*bell((pane-.77)*33.);
    vec3 street=mix(vec3(1.,.48,.18),vec3(.58,.81,.99),split);
    float gloss=smoothstep(.03,.24,lum(base))*(.41+.75*shimmer)*(1.-.72*smoothstep(.41,.77,lum(base)));
    vec3 reflection=street*streak+.58*vec3(.58,.92,1.)*transom;
    float boots=0.,wake=0.;
    for(int i=0;i<2;i++){
      vec2 d=q-feet[i];
      float leg=bell((d.x+2.1*grainShift)*.17)*smoothstep(-1.,6.,d.y)*bell(d.y*.037);
      boots=max(boots,leg);
      float age=time-impacts[i].z;
      if(impacts[i].z>=0.&&age>=0.&&age<.76){
        float ripple=length((q-impacts[i].xy)*vec2(1.,2.35))+.86*grainShift-4.-34.*age;
        wake+= (bell(ripple*.64)+.47*bell((ripple+5.)*.82))*(1.-smoothstep(.06,.76,age));
      }
    }
    rgb+=.47*pool*gloss*reflection;
    rgb=mix(rgb,base*.42,boots*.87);
    rgb+=vec3(.62,.82,.91)*wake*.5*gloss;
    a=fade*smoothstep(.018,.11,lum(base));
  `,
}

// The two open doors admit wind-blown rain. Only the four closed panes
// carry beads and trails. The near door looks past a slate roof at the
// windows below. Hold the lamp bloom back from the iron grab handle.
export const roofLights = `
  vec2 d=q-vec2(155.45,418.25);
  float edgeLight=bell(length(d*vec2(.088,.109)));
  float glow=bell(length(d*.32));
  vec3 lamp=vec3(1.,.56,.17);
  vec3 city=base+lamp*(.34*edgeLight+.29*glow);
  float x=q.x-139.;
  float roof=q.y-291.-.87*x;
  float slate=smoothstep(1.,6.,roof)*(1.-smoothstep(25.,29.,roof))*smoothstep(-1.,5.,x+7.+.54*(q.y-285.));
  float mist=softNoise(vec2(q.x*.05+time*.18,q.y*.045));
  float shine=bell((x-11.-11.*sin(.69*time)+.56*roof)*.079);
  float fleck=softNoise(vec2(.58*x,2.2*roof));
  city+=vec3(.33,.53,.62)*slate*(.05+.25*shine)*(.07+fleck*fleck);
  city+=vec3(.05,.095,.15)*mist*bell((q.y-305.)*.036);

  // Two floors with opposite schedules. A shade briefly cuts the light
  // behind the centre mullion before passing into the next room.
  for(int i=0;i<2;i++){
    vec2 centre=i==0?vec2(154.8,370.8):vec2(133.2,343.);
    vec2 z=q-centre;
    z.y-=.59*z.x;
    float jamb=max(abs(z.x)-1.86,abs(z.y)-5.05);
    float pane=1.-smoothstep(-.28,.43,jamb);
    float frame=smoothstep(.09,.49,abs(z.x))*smoothstep(.14,.6,abs(z.y+1.8));
    float beat=mod(time+float(i)*7.4,15.);
    float light=i==0?.95:.21+.79*smoothstep(2.,2.6,beat)*(1.-smoothstep(9.,10.,beat));
    float body=z.x-(beat-4.8)*5.;
    float shade=bell(length(vec2(body,z.y+.47))*.98)+bell(body*.57)*smoothstep(-.15,1.5,z.y);
    float lit=light*(1.-.88*min(1.,shade));
    float curtain=.61+.31*bell((z.y-1.8)*.38)+.08*sin(5.*z.x);
    vec3 reveal=vec3(.24,.115,.082)+lamp*lit*curtain*(.12+.89*frame);
    city*=1.-.23*bell((jamb-.37)*1.55);
    city=mix(city,reveal,pane*.9);
    city+=lamp*.18*lit*bell(length(z*vec2(.14,.107)));
  }
  float clear=1.-smoothstep(167.,170.,q.x)*smoothstep(307.,310.,q.y)*(1.-smoothstep(395.,400.,q.y));
  rgb=city+tint*rain*(.32+.41*edgeLight);
  a=fade*clear;
`

// The moving lane replaces the print under the same rain streaks.
export const streetTraffic = `
  rgb=base+tint*.63*rain;
  a=.62*fade*smoothstep(.025,.21,lum(blurPaint(q,2.)));
  if(param>0. && q.y>205.){
    // Two cabs seen through the rear door. Follow the bend in
    // the street from the far parapet to the lip of the wet threshold.
    float x=q.x-457.2+.68*(q.y-231.3);
    float y=q.y-231.3-.26*(q.x-457.2);
    float wet=softNoise(vec2(x*1.7,y*.37));
    vec3 asphalt=mix(vec3(.155,.136,.142),vec3(.244,.167,.142),smoothstep(-7.,62.,y));
    asphalt+=.046*(wet-.5)+.039*(softNoise(vec2(.32*x,.067*y))-.5);
    asphalt+=.072*bell((x+6.1)*2.)+.12*bell((x-4.8)*2.2)*smoothstep(-.21,.24,cos(y*.36));
    float bend=smoothstep(6.,38.,y);
    float lane=x-1.-bend*6.;
    vec3 road=mix(base,asphalt,1.-smoothstep(10.5,14.,abs(lane)));
    // The leading car passes under the sill at the peak of its nine-second sweep.
    float cycle=mod(time,9.);
    for(int i=0;i<2;i++){
      // Sample the two original cabs, including their pools of light.
      bool amber=i==0;
      vec2 source=amber?vec2(457.2,231.3):vec2(443.45,262.);
      float h=195.+mod(cycle+(amber?3.27:5.99),9.)*12.;
      vec2 front=vec2(457.2-.68*(h-231.3)+7.1*smoothstep(232.,268.,h),h);
      vec2 d=q-front;
      float across=d.x+.57*d.y;
      float along=d.y-.25*d.x;
      float side=abs(across);
      float car=(1.-smoothstep(5.1,7.,side))*smoothstep(-14.8,-12.8,along)*(1.-smoothstep(2.,4.,along));
      float beam=bell((d.x+.12*d.y)*.119)*bell((along-4.5)*.157);
      float glow=bell((abs(d.x)-3.)*.95)*bell((d.y-5.)*.26);
      float visible=smoothstep(204.,216.,h);
      vec3 light=amber?vec3(1.,.87,.66):vec3(.65,.79,1.);
      vec3 cab=paint(source+d);
      road=mix(road,cab,visible*max(car,min(1.,beam*1.12+glow*.72)));
      road+=visible*light*(.175*beam+.23*glow)*(.3+.99*wet);
    }

    float curb=1.-smoothstep(12.,16.,abs(lane));
    float stepEdge=294.-.49*(q.x-426.)-q.y;
    float bridge=smoothstep(-22.,-19.4,y);
    road*=.36+.64*smoothstep(-22.,-11.,y);
    float mask=curb*bridge*smoothstep(.8,2.,stepEdge)*fade;
    road+=tint*.63*rain*a;
    rgb=mix(rgb,road,mask);
    a=mix(a,1.,mask);
  }
`
