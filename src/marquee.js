import { Vector2 } from 'three'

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

  const cold = patch('cabinet', rect(316, 124, 32, 66, 8), 0xd6ffff, 0.9).material.uniforms
  const cups = patch('coupe', rect(340, 205, 111, 92, 26), 0x78f2e8, 0.75).material.uniforms
  cups.mark = steps.mark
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
  const door = lights.find((l) => l.x === 605 && l.y === 246)
  return (t, player, reduced) => {
    shoes.set(player.x, player.y)
    const pink = rose(t)
    strip.amount.value = 1.14 * pink
    steps.amount.value = 0.97 * pink
    const cool = starter(t)
    cold.amount.value = cool
    cups.amount.value = 0.88 * cool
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
  if (kind === 'pinkSteps' || kind === 'coupe') return 'uniform vec2 mark;\n'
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
  roseTube: `
    vec3 base=paint(q);
    float socket=smoothstep(.19,.58,base.r)*smoothstep(.075,.53,base.b);
    float halo=bell(c.x*2.21);
    float core=bell(c.x*6.8);
    rgb=expose(base,tint,1.76,.21)+vec3(.22,.3,.31)*socket*core;
    a=(.34*halo+.57*core)*smoothstep(.0,.13,edge(p.y))*(.38+.62*socket);
  `,
  cabinet: `
    // Two panes separated by the red transom. Retain the lettering and stock.
    vec2 d=q-vec2(306.,99.7);
    float y=d.y-.501*d.x;
    float u=d.x/18.2;
    float frame=smoothstep(-.05,.05,u)*(1.-smoothstep(.94,1.05,u));
    float pane=(1.-smoothstep(4.7,6.5,abs(y-5.1)))+.88*(1.-smoothstep(4.5,6.5,abs(y-18.9)));
    vec3 b=paint(q);
    float glass=frame*pane;
    float streak=bell((d.x+.26*y-11.2)*.81)+.56*bell((d.x+.26*y-14.)*1.86);
    rgb=expose(b,tint,1.67+.54*streak,.094)+.062*tint*streak;
    a=fade*(.78*glass+.19*bell(length(c)*1.56))*smoothstep(.038,.33,lum(b));
  `,
  coupe: `
    // Diffuse cyan return in the worn floor. Small highlights pick out
    // abandoned glasses and a longer dark print sits behind each stem.
    vec3 b=paint(q);
    vec2 d=q-vec2(316.,171.);
    float v=d.y-.49*d.x;
    float spot=bell((d.x+.46*v)*.05)*bell((v-20.)*.037)*smoothstep(.6,5.,v);
    float stria=softNoise(q*vec2(.5,1.5));
    float abrasion=clamp(.74+2.3*(lum(b)-lum(blurPaint(q,2.9))),.18,1.1);
    float stem=0.,rim=0.;
    for(int j=0;j<3;j++){
      vec2 centre=j==0?vec2(321.6,182.9):j==1?vec2(352.6,197.2):vec2(365.5,190.7);
      vec2 r=q-centre;
      stem+=bell((r.x-r.y*.69)*.32)*bell((r.y-2.6)*.26)*smoothstep(-1.,1.,r.y);
      r.y+=8.35;
      float bowl=length(vec2(r.x,r.y*2.14));
      rim+=bell((bowl-(j==2?2.1:4.18))*1.28)*smoothstep(.12,.55,lum(b))*(1.-smoothstep(-2.,2.8,r.x));
    }
    float shade=bell(length((q-mark)*vec2(.069,.16)));
    float wash=spot*(.39+.83*stria)*abrasion*(1.-.92*shade);
    rgb=expose(b,tint,1.74*wash,.108)+rim*.37*vec3(1.,.99,.73);
    rgb*=1.-.59*min(1.,stem);
    a=fade*clamp(2.4*wash+rim*2.+stem,0.,1.);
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
    a=mask;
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
