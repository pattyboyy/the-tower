import { AdditiveBlending, Vector2 } from 'three'
import { pulse, signal } from './cues.js'

// The lightning precedes the thunder. The spark gap answers the three
// identification notes on the same clock as the existing sound effects.
export function storm(t) {
  return pulse(t % 19, 7, 0.44) + pulse(t % 19, 7.59, 0.92)
}
export function discharge(t) {
  return pulse(t % 12, 0.58, 0.45) + pulse(t % 12, 1.18, 0.21)
}

export function transmission({ patch, rect, lamp, windowLight, relayPanes }) {
  const blue = 0x90dcff,
    amber = 0xffbc59,
    red = 0xff3216
  let surge = 0,
    flash = 0,
    level = 0
  const pane = patch('relayGlass', rect(249, 374, 220, 209, 58.85), blue, 1)
  for (const { material } of relayPanes) {
    material.defines = { RELAY_RAIN: 1 }
    material.uniforms.param = pane.material.uniforms.param
  }
  const coil = patch('coilLight', rect(373, 302, 102, 105, 21), blue, 0)
  lamp(361, 278, 134, blue, 0.92, () => surge)
  lamp(287, 106, 224, blue, 0.53, () => flash)
  lamp(223, 334, 136, blue, 0.28, () => flash + 0.31 * surge)
  const arc = patch('arc', rect(358.6, 275.8, 16, 20, 4.6), 0x84cbff, 0)
  const sparks = patch('sparks', rect(358, 301, 131, 104), 0x93ddff, 0.98, 1, 12, -0.59)
  const scopes = [
    [279, 239, 9, 7],
    [294, 233, 12, 8],
    [336, 136, 9, 9],
  ].map(([x, y, w, h]) => patch('scope', rect(x, y, w, h, -1), 0x86ffe5, 0.92).material.uniforms.param)
  const bank = patch('relayBank', rect(533, 179, 91, 88, 23), amber, 1)
  const meters = patch('relayMeters', rect(332, 354, 46, 21, 12.2), amber, 1)
  const indicators = patch('relayTubes', rect(289, 406, 36, 52, 9.54), amber, 1)
  indicators.material.blending = AdditiveBlending
  const pilot = patch('relayIndicators', rect(322, 416, 17, 15, 4.5), red, 1)
  const lower = patch('anodeBank', rect(547, 344, 59, 59, 15), red, 0.97)
  const valves = patch('glassValves', rect(472, 330, 68, 39, 18), amber, 0.96)
  lamp(521, 178, 145, red, 0.42, () => level)
  // The valve bank supplies steady signal light. Only the glass reflects the arc.
  lamp(465, 330, 103, amber, 0.42, () => level)
  const metal = patch('steelFlight', [527, 434.1, 593, 469.08, 704, 349.9, 638, 314.92], amber, 1)
  // A pair on the fascia and a third where the walkway turns.
  for (const [x, y] of [
    [435, 266.5],
    [493, 297.5],
    [410, 402],
  ]) {
    lamp(x, y, 64, amber, 0.32)
    patch('bulkhead', rect(x, y, 64, 34, 16.96), amber, 1, 1, x === 410 ? 22 : 30)
  }
  patch('walkway', rect(449, 468, 116, 57, 13), amber, 0.93)
  const foot = new Vector2()
  metal.material.uniforms.contactPoint = { value: foot }
  // Match the two hot valves in the foreground, the lamp over the
  // oscilloscope and the three tall racks across the gallery.
  const heaters = windowLight(390, 181, 425, 125, 29, 65, amber, 0)
  const skylight = windowLight(323, 92, 431, 166, 55, 84, blue, 0)
  const rack = windowLight(531, 173, 509, 263, 89, 132, 0xff8038, 0)
  for (const beam of [heaters, skylight, rack]) beam.modulated = true
  const tubes = patch('galleryTubes', rect(392, 178, 69, 42, 17.9), amber, 1)
  const tiles = patch('galleryTiles', rect(532, 249, 76, 66, 20.14), 0xff923c, 0.89)
  Object.assign(tiles.material, { stencilFuncMask: 5, stencilRef: 4 })
  tubes.material.uniforms.lightning = pane.material.uniforms.param
  for (const mesh of [tubes, tiles]) mesh.material.uniforms.contactPoint = metal.material.uniforms.contactPoint
  const grilles = patch('heaterGrilles', rect(453, 236, 65, 62, 17.16), amber, 1)
  const animated = [grilles, bank, lower, valves, metal, pilot, indicators, meters, tubes, tiles]
  return (t, contact, reduced, player) => {
    flash = reduced ? 0 : storm(t)
    surge = reduced ? 0 : discharge(t)
    level = signal(t)
    heaters.power = 0.085 + 0.18 * level
    skylight.power = 0.23 + 0.16 * flash
    rack.power = 0.15 + 0.22 * level
    const u = pane.material.uniforms
    u.param.value = flash
    u.phase.value = surge
    arc.visible = coil.visible = surge > 0
    arc.material.uniforms.amount.value = Math.min(1, 2 * surge)
    coil.material.uniforms.amount.value = 0.88 * surge
    sparks.visible = !reduced && t % 12 >= 0.59 && t % 12 < 1.78
    for (const target of scopes) target.value = level
    for (const mesh of animated) {
      mesh.material.uniforms.param.value = level
      mesh.material.uniforms.phase.value = surge
    }
    foot.set(player.x, player.y)
  }
}

// A slow four-blade fan behind the louvres at the Foley Room door.
// The moving bars, reflection and light on the coat use the same frozen
// clock in reduced motion. The window already carries the lightning cue.
export function coolingFan({ patch, rect, windowLight, relayPanes }) {
  const speed = 0.83
  const blue = 0x91dfff
  const fan = patch('relayFan', rect(117, 321, 110, 214), blue, 1, speed, 0, 0)
  const flash = relayPanes[0].material.uniforms.param
  fan.material.uniforms.param = flash
  const beam = windowLight(92, 246, 126, 388, 30, 53, blue, 0)
  beam.modulated = true
  return (t) => {
    beam.power = 0.21 + 0.058 * Math.sin(4 * speed * t + 0.27) + 0.11 * flash.value
  }
}

export const transmissionFragments = {
  heaterGrilles: `
    vec3 base=paint(q);
    // Unskew the three cabinets and cut away the handrail. The blue
    // highlights of the painted mesh occlude the warm wire behind it.
    float bay=clamp(floor((q.x-426.)/18.45),0.,2.);
    float dx=q.x-435.-bay*18.45;
    float y=q.y-194.2-.528*(q.x-427.);
    float inside=(1.-smoothstep(7.16,8.,abs(dx)))*smoothstep(1.,4.,y)*(1.-smoothstep(54.,57.,y));
    float rail=smoothstep(.65,1.17,abs(y-41.5));
    float backing=1.-smoothstep(.02,.145,base.b);
    float current=.41+.27*param+.11*phase+.12*sin(time*.92-bay*1.7);
    float h=y-23.1+.528*dx+1.1*cos(2.6*bay);
    float halo=bell(dx/5.1)*bell(h/15.);
    float strip=bell((abs(dx)-2.54)/.74)*(1.-smoothstep(11.,14.,abs(h)));
    // Fade to the mean heat when a turn of the coil approaches one pixel.
    float winding=(h+dx*.5)*2.47;
    float wire=.5+.5*cos(winding)*(1.-smoothstep(1.6,3.6,fwidth(winding)));
    float mount=bell((abs(h)-13.4)/.73)*bell(dx/4.);
    float collar=bell((abs(h)-15.1)/1.3)*bell((abs(dx)-2.)/.69);
    float coil=bell(dx/3.5)*(1.-smoothstep(10.,13.,abs(h)))*(.12+.88*wire);
    float heat=(.38*halo+.28*strip+.93*coil)*current*(.96-.25*sin(.25*h+bay));
    vec3 amber=mix(vec3(.96,.099,.013),vec3(1.,.62,.17),min(heat,1.));
    rgb=base+amber*heat+vec3(1.,.45,.15)*(.23*mount+.09*collar)*(.66+current);
    a=fade*inside*rail*(.2+.8*backing);
  `,
  relayFan: `
    // The open louvres slope up towards the equipment gallery.
    vec2 inlet=q-vec2(92.35,245.9);
    inlet.y+=.53*inlet.x;
    vec3 base=paint(q);
    float flash=param;
    float turn=t;
    if(abs(inlet.x)<19.&&abs(inlet.y)<11.){
      vec2 hub=inlet/vec2(14.6,17.4);
      float radius=length(hub);
      float angle=atan(hub.y,hub.x+.0001)+.62*radius-turn;
      float blade=smoothstep(-.22,.21,cos(4.*angle));
      blade=max(blade,1.-smoothstep(.16,.26,radius));
      float opening=(1.-smoothstep(17.,18.4,abs(inlet.x)))*
        (1.-smoothstep(8.3,9.8,abs(inlet.y)))*smoothstep(.17,.54,lum(base));
      float rotor=blade*(1.-smoothstep(.84,1.,radius));
      rgb=mix(expose(base,tint,1.1+flash,.08),base*vec3(.10,.15,.21),rotor);
      a=opening;
    }else{
      // Trace light through the moving blades into the dusty air.
      float u=clamp((q.y-246.)/142.,0.,1.);
      float x=(q.x-92.-34.*u)/(16.+13.*u);
      float shadow=.5+.5*sin(4.*turn+5.2*x+.27);
      float shade=.37+.63*smoothstep(.07,.94,shadow);
      float bars=.49+.34*cos(12.3*x-.26*u)+.17*cos(25.1*x+.52);
      vec2 flow=vec2(q.x-q.y*.24-t*.73,q.y-t*6.1);
      float air=softNoise(flow*vec2(.081,.027));
      float w=1.-smoothstep(.68,1.08,abs(x));
      float light=w*shade*bars*(.56+.93*air)*smoothstep(248.,267.,q.y+.53*inlet.x)*(1.-smoothstep(342.,398.,q.y));
      vec2 d=q-vec2(121.,385.);
      vec2 tile=vec2((d.x-.31*d.y)/32.,(d.y+.53*d.x)/19.);
      float pool=radial(tile);
      float line=.5+.5*cos(16.*tile.y-1.21*tile.x);
      float steel=clamp(1.+2.6*(lum(base)-lum(blurPaint(q,2.9))),.21,1.36);
      float glint=pool*steel*shade*(.18+.82*line);
      rgb=expose(base,tint,2.27,.24);
      a=(.405*light+.62*glint)*(1.+.56*flash)*fade;
    }
  `,
  bulkhead: `
    // A pressed steel surround, amber ribbed lens and wire guard.
    vec2 d=c*vec2(32.,17.);
    float x=d.x,y=d.y;
    vec3 b=paint(q);
    float grain=softNoise(q*3.);
    float aa=clamp(fwidth(x)*.5,.1,.61);
    vec2 r=vec2(max(0.,abs(x)-3.34),y);
    float rim=length(r);
    float shade=length(vec2(max(0.,abs(x-1.2)-3.7),y-1.6));
    float halo=bell(length(d*vec2(.061,.087)));
    vec3 pool=expose(b,tint,1.9*halo,.091);
    pool*=.4+.6*smoothstep(4.,7.75,shade);
    float tube=abs(y+.64);
    float pipe=(1.-smoothstep(.42,.62+aa,tube))*(1.-smoothstep(param-.53,param+.05,abs(x)));
    float clip=bell((abs(x)-15.4)/.65)+bell((abs(x)-param+1.2)/.61);
    vec3 gunmetal=vec3(.062,.057,.058)+grain*.033;
    vec3 line=gunmetal+vec3(.23,.18,.137)*bell((y+.95)/.32);
    pool=mix(pool,line*(1.+clip),max(pipe,clip*(1.-smoothstep(.54,1.43,tube))));
    vec3 bezel=gunmetal+vec3(.43,.3,.18)*bell((rim-4.14)/.52)*(.76-.22*y);
    float ribs=.78+.16*sin(x*5.6)+.11*grain;
    vec3 lens=mix(vec3(.93,.38,.13),vec3(1.,.96,.67),bell(y*.44)*ribs);
    lens+=vec3(.14,.1,.073)*grain;
    float wireX=abs(abs(x)-3.05);
    float wireY=abs(abs(y)-1.4);
    float wire=1.-smoothstep(.09,.22+aa,min(wireX,wireY));
    lens=mix(lens,vec3(.24,.124,.068),wire*.89);
    bezel=mix(bezel,lens,1.-smoothstep(3.1-aa,3.1+aa,rim));
    vec2 bolt=vec2(abs(x)-8.4,y);
    float screw=length(bolt);
    bezel=mix(bezel,gunmetal+vec3(.49,.39,.24)*bell((y+.37)/.25),1.-smoothstep(.38,.82,screw));
    float casing=min(rim-5.,screw-1.25);
    rgb=mix(pool,bezel,1.-smoothstep(-aa,aa,casing));
    rgb+=vec3(.11,.057,.017)*bell(rim*.23);
    rgb*=.95+.081*grain;
    a=fade*min(1.,max(max(pipe,clip),2.7*halo));
  `,
  walkway: `
    vec3 b=paint(q);
    vec2 d=q-vec2(432.,466.);
    float light=bell(length(d*vec2(.017,.039)));
    float chips=softNoise(q*.63);
    float path=q.y-447.-.53*(q.x-417.);
    float edge=bell((path-2.)*.47);
    float hatch=1.-smoothstep(.205,.263,abs(fract((q.x+.63*path)/8.2)-.5));
    float limit=smoothstep(413.,420.,q.x)*(1.-smoothstep(480.,487.,q.x));
    float concrete=smoothstep(.021,.088,lum(b));
    float steel=(1.-smoothstep(2.4,3.36,abs(path-2.)))*hatch*limit;
    float scuff=smoothstep(.19,.81,chips);
    vec3 worn=mix(b,vec3(.78,.54,.18),steel*(.31+.35*scuff));
    vec3 warm=expose(worn,tint,light*1.86,.05);
    rgb=warm+vec3(.12,.061,.031)*edge*limit*scuff;
    a=fade*concrete*smoothstep(0.,.48,light+.65*steel);
  `,
  relayGlass: `
    // Remove the slope of the observation window in print space. Its
    // mullions turn into longer, softer shadows beyond the steel sill.
    vec3 base=paint(q);
    float y=q.y-.535*(q.x-228.);
    float pane=smoothstep(288.,292.,y)*(1.-smoothstep(342.,346.,y));
    float h=max(0.,y-349.);
    float floorLight=smoothstep(1.,13.,h)*(1.-smoothstep(78.,110.,h));
    float x=q.x-.49*h;
    float post=min(min(abs(x-186.),abs(x-222.)),min(abs(x-253.),abs(x-277.)));
    float frame=smoothstep(.87,2.7+h*.075,post);
    float span=smoothstep(159.,179.,x)*(1.-smoothstep(284.,299.,x));
    float beam=bell((x-223.)/56.);
    float frost=softNoise(vec2(x*.36,y*.054));
    float glass=beam*frame*pane*(.38+.52*frost);
    float reflection=floorLight*beam*mix(.26,1.,frame);
    float glint=bell((y-346.)/1.12)*frame;
    float light=(.18+.82*param)*glass + param*(reflection+.4*glint);
    // A much shorter return from the spark between the insulators.
    float kick=phase*bell((x-271.)/22.)*frame;
    light+=kick*(.51*pane+.77*glint+.63*floorLight*bell(h/51.));
    rgb=expose(base,vec3(.47,.78,1.),2.*light,.11);
    a=smoothstep(.022,.15,lum(base))*span*fade;
    // A stencilled lightning flash on the inspection glass. Keep the
    // two narrow bands on the glass side of the painted uprights.
    if(y>299. && y<332. && q.x>227. && q.x<276.){
      vec2 d=vec2((q.x-239.86)*1.23,y-315.4);
      float stripe=abs(d.y);
      float rail=bell((stripe-2.45)*2.88)+.39*bell((stripe-3.38)*4.17);
      float paneMask=smoothstep(227.7,228.32,q.x)*(1.-smoothstep(275.,275.59,q.x))*smoothstep(.98,1.39,abs(q.x-253.));
      float radius=abs(d.x)+abs(d.y)*.89;
      float rim=bell((radius-11.06)*2.17)+.71*bell((radius-12.36)*3.2);
      float field=1.-smoothstep(9.35,9.73,radius);
      float lead=max(abs(d.x+.43*d.y+1.65)-1.46,abs(d.y+3.1)-3.5);
      float barb=max(abs(d.x+.57*d.y-.65)-max(.0,1.53-.19*d.y),abs(d.y-3.)-4.4);
      float bar=max(abs(d.y+.24)-.81,abs(d.x+.23)-2.25);
      float bolt=1.-smoothstep(-.16,.18,min(bar,min(barb,lead)));
      float scratch=softNoise(q*2.72);
      float chip=smoothstep(.12,.33,scratch+.14*softNoise(q*.68));
      float band=1.-smoothstep(1.16,1.71,abs(mod(d.x-.73*d.y,5.5)-2.75));
      float enamel=.44*band*(1.-smoothstep(1.6,1.94,stripe));
      float inkCoverage=clamp(max(field,max(rim,(rail+enamel)*smoothstep(12.5,13.1,radius))),0.,1.);
      float mask=paneMask*inkCoverage*(.71+.18*scratch)*(.32+.68*chip);
      vec3 brass=vec3(.84,.54,.19)*(.65+.24*scratch+.21*param+.08*phase);
      brass=mix(brass,vec3(.81,.79,.62),.39*param+.15*phase);
      vec3 printInk=mix(brass,vec3(.055,.088,.103),bolt);
      rgb=mix(rgb,printInk,mask);
      a=max(a,mask);
    }
  `,
  coilLight: `
    vec3 b=paint(q);
    vec2 d=q-vec2(358.4,275.);
    float flash=bell(length(d*vec2(.044,.063)));
    float porcelain=bell((q.x-352.)/1.27)+bell((q.x-365.)/1.27);
    float copper=bell((q.x-388.)/6.3)*smoothstep(279.,289.,q.y)*(1.-smoothstep(321.,329.,q.y));
    float rim=bell((q.x-382.1)/.83)*bell((q.y-276.)/15.);
    float glow=flash+.82*copper+.83*porcelain*bell((d.y-17.)/16.);
    rgb=expose(b,tint,2.9*glow,.058)+tint*(.39*rim+.13*flash);
    a=fade*smoothstep(.021,.135,lum(b));
  `,
  relayMeters: `
    // Two inset scales under the gallery rail. The larger instrument
    // at the right also picks up the discharge from the coil.
    float rightMeter=step(332.,q.x);
    vec2 d=q-mix(vec2(319.95,349.),vec2(343.66,358.52),rightMeter);
    d.y-=.53*d.x;
    vec2 v=d/mix(vec2(4.23,2.48),vec2(6.,2.94),rightMeter);
    float edge=max(abs(v.x),abs(v.y));
    float aa=clamp(fwidth(v.x)+fwidth(v.y),.05,.64);
    float mask=1.-smoothstep(.88-.32*aa,.96+.32*aa,edge);
    vec2 p=vec2(v.x*1.42,0.84-v.y);
    float r=length(p);
    float angle=atan(p.x,max(.01,p.y));
    float level=clamp(param*(1.-.26*rightMeter)+.33*phase*rightMeter,.04,.98);
    float needle=bell((p.x*cos(1.52*level-.76)-p.y*sin(1.52*level-.76))/(.038+.25*aa));
    float graduation=bell((r-1.27)/(.045+.19*aa));
    float marks=bell((r-1.39)/.17)*pow(.5+.5*cos(angle*41.),4.);
    vec3 card=mix(vec3(.94,.69,.38),vec3(.64,.84,.69),rightMeter);
    card*=.41+.31*bell(v.x)*bell(v.y-.51)+.095*param+.075*noiseAt(q*3.);
    card=mix(card,vec3(.64,.14,.04),smoothstep(.37,.45,angle)*bell((r-1.28)/.12));
    card*=1.-.66*max(graduation,marks)*(1.-smoothstep(.77,.98,abs(angle)));
    card*=1.-.91*max(needle*(1.-smoothstep(1.21,1.43,r)),bell(r/.28));
    card*=1.-.33*smoothstep(.46,1.,edge);
    card+=vec3(.81,.58,.23)*bell(r/.095);
    card+=vec3(.25,.41,.51)*bell((v.x+.69+.27*v.y)*10.)*.63;
    rgb=mix(paint(q)+tint*.071*bell(edge*.73),card,mask);
    a=fade*(1.-smoothstep(1.15,1.64,edge));
  `,
  relayTubes: `
    // Five pilot tubes under the observation window, aligned with the
    // painted white caps. Each responds to a different signal threshold.
    vec3 base=paint(q);
    vec2 d=q-vec2(282.68,392.81);
    d.y-=.53*d.x;
    float column=clamp(floor(d.x/3.22+.5),0.,4.);
    float x=d.x-column*3.22;
    float hot=.07+.84*smoothstep(-.15,.18,param-.17*column)+.14*phase;
    vec3 amber=vec3(1.,.44,.103);
    float panel=bell((d.x-6.42)/10.7)*bell(d.y/6.2);
    float shade=1.-smoothstep(1.64,2.34,abs(d.y));
    float glass=bell(x/.86)*shade;
    float wire=bell(x/.245)*(1.-smoothstep(1.24,1.76,abs(d.y)));
    float rim=bell((x+.69)/.14)*shade;
    vec3 light=expose(base,amber,panel*(.31+.69*param),.055)-base;
    light+=amber*hot*(.54*glass+.21*bell(x/1.69)*bell(d.y/2.66));
    light+=vec3(1.,.78,.41)*hot*wire*.81+vec3(.45,.7,.92)*.34*rim;
    // Broken reflections in the tile glaze below the sill.
    float h=d.y-10.51;
    float tile=smoothstep(.069,.21,lum(base))*(.33+.67*softNoise(q*.89));
    float pool=bell((h-9.)/9.)*smoothstep(1.,4.,h)*bell((x+.24*softNoise(q*1.52))/1.08);
    light+=amber*tile*pool*hot*.44;
    rgb=light;
    a=fade;
  `,
  relayIndicators: `
    vec3 b=paint(q);
    float green=length(q-vec2(323.8,413.6));
    float red=length(q-vec2(320.3,417.));
    float amber=length(q-vec2(324.8,418.8));
    vec3 emit=vec3(.32,.99,.63)*(1.-phase)*(.52+.36*param)*(bell(green/.75)+.24*bell(green/2.8));
    emit+=tint*phase*(bell(red/.9)+.38*bell(red/3.));
    emit+=vec3(1.,.46,.09)*param*(bell(amber/.76)+.31*bell(amber/2.7));
    rgb=b+emit;
    a=fade;
  `,
  relayBank: `
    vec3 b=paint(q);
    float col=clamp(floor((q.x-513.4)/17.8),0.,2.);
    float x=q.x-516.36-17.8*col;
    float i=clamp(floor(x/5.27+.5),0.,2.);
    float dx=x-i*5.27;
    float y=q.y-135.76-(q.x-516.36)*.495;
    // The three groups of instrument faces are almost a row apart.
    float level=clamp(mix(param,.5+.5*sin(time*4.-col-i*.43),.16)+.08*phase,0.,1.);
    float face=1.-smoothstep(.79,1.06,length(vec2(dx*.56,y*.72)));
    float pivot=y-1.24;
    float needle=bell((dx+pivot*(level-.48)*1.38)/max(.17,fwidth(dx)*.67))*step(y,1.21);
    float brass=bell((y+.86)/.27);
    float meter=face*smoothstep(.28,.72,lum(b));
    // Use the lit parts of the actual lenses as the mask. The dark
    // spaces between sockets and the panel joints must stay dark.
    float socket=smoothstep(.43,.88,b.r)*smoothstep(.09,.38,b.r-b.b);
    float row=smoothstep(36.,42.,y)*(1.-smoothstep(56.,61.,y));
    float u=(q.x-513.6)/52.;
    float signalLight=1.-smoothstep(level-.05,level+.05,u);
    float ladder=row*smoothstep(-.02,.01,u)*(1.-smoothstep(.98,1.,u));
    float heat=ladder*signalLight+.39*bell((q.x-501.)/8.)*level;
    vec3 tone=mix(tint,vec3(1.,.16,.028),smoothstep(.66,.97,u));
    vec3 bulbs=expose(b,tone,heat*1.48,.075)+tone*.09*heat;
    bulbs*=1.-.41*ladder*(1.-signalLight);
    vec3 paper=mix(b,vec3(.99,.78,.48),.38)+brass*.07;
    paper=mix(paper,vec3(.15,.049,.02),needle);
    rgb=mix(bulbs,paper,meter);
    a=fade*max(meter,socket);
  `,
  anodeBank: `
    vec3 base=paint(q);
    float y=q.y-352.-.518*(q.x-551.);
    float lens=smoothstep(.65,.99,base.r)*smoothstep(.17,.62,base.r-base.b);
    float row=bell((y-2.)/8.);
    float on=1.-smoothstep(param-.04,param+.04,p.x);
    rgb=expose(base,tint,2.34*on+1.56*phase,.21)+on*vec3(.17,.09,.035);
    rgb*=1.-.48*(1.-on)*(1.-phase);
    a=fade*row*lens;
  `,
  glassValves: `
    vec3 b=paint(q);
    float i=q.x<460.?0.:q.x<483.?1.:2.;
    vec2 center=i==0.?vec2(448.5,318.1):i==1.?vec2(472.8,331.1):vec2(494.6,342.);
    vec2 d=q-center;
    float glass=bell(d.x/6.4)*bell(d.y/10.);
    float filaments=(bell((abs(d.x)-1.82)/.35)+.77*bell(d.x/.34))*bell(d.y/4.9);
    float edgeLight=bell((d.x+4.27)/.33)*bell((d.y+2.9)/4.6);
    float level=.23+.73*param+.081*sin(time*4.1+i);
    rgb=expose(b,tint,level*1.1,.092)+vec3(1.,.68,.22)*filaments*level*.66;
    rgb+=vec3(.42,.74,.99)*(edgeLight*(.38+.55*phase)+.36*phase*glass);
    a=fade*max(glass,edgeLight);
  `,
  // Hot tubes sit at different heights among the unpowered glass.
  // Fit each envelope to its own silhouette on the print.
  galleryTubes: `
    vec3 bulb = q.x < 369. ? vec3(364.6,178.4,2.2)
      : q.x < 379. ? vec3(373.5,175.7,3.46)
      : q.x < 388.7 ? vec3(385.1,172.2,4.65)
      : q.x < 396. ? vec3(390.6,183.8,2.64)
      : q.x < 408. ? vec3(401.8,186.1,4.51)
      : vec3(414.6,189.,5.02);
    vec2 d=(q-bulb.xy)/bulb.z;
    float wall=length(vec2(d.x,max(abs(d.y)-1.,0.)));
    float glass=1.-smoothstep(.86,1.09,wall);
    float hot=float((q.x>=379.&&q.x<388.7)||q.x>=408.);
    float level=.24+.77*param;
    vec3 base=paint(q);
    // Vertical heaters sit behind a dark collar. Leave the other
    // envelopes cool, with just the neighbouring glow on their rims.
    float wire=abs(abs(d.x)-.39);
    float lines=bell(wire/.091)+.82*bell(d.x/.082);
    float filament=lines*smoothstep(.05,.44,d.y)*(1.-smoothstep(1.33,1.62,d.y));
    float core=hot*bell((d.y-.89)*1.27);
    vec3 lit=expose(base,tint,.9*level*core,.14);
    lit+=vec3(1.,.84,.43)*hot*filament*level*.93;
    float warm=bell((d.x-.78)*6.)*bell((d.y-.49)*.85);
    lit+=tint*warm*(.19+.24*param);
    // The window and the moving coat slide across the curved shoulder.
    float rim=bell((d.x+.75+.07*d.y*d.y)/.105)*bell((d.y+.36)*.83);
    float crown=bell((wall-.84)*12.)*smoothstep(.68,1.52,-d.y);
    float glint=.59*rim+.44*crown;
    float passing=bell((contactPoint.y-bulb.y+8.)/26.);
    float angle=(contactPoint.x-bulb.x)/29.;
    float coat=bell((d.x-.63*angle-.07*d.y)*3.4)*bell(d.y+.35)*bell(angle)*passing;
    lit=mix(lit,vec3(.63,.36,.18),coat*.53);
    lit+=vec3(.45,.84,1.)*glint*(.66+.59*lightning+.37*phase);
    rgb=lit;
    a=glass*fade;
  `,
  // Broken reflections from the switches run down the metal tiles.
  galleryTiles: `
    float depth=q.y-218.-.53*(q.x-528.);
    float x=q.x+.72*depth;
    float column=clamp(floor((x-496.)/17.8+.5),0.,4.);
    float center=x-496.-column*17.8;
    float grainLight=noiseAt(q*vec2(.51,1.6));
    float strip=bell((center+1.8*(grainLight-.5))/(3.8+.072*max(0.,depth)));
    float band=smoothstep(0.,16.,depth)*(1.-smoothstep(33.,58.,depth));
    band*=smoothstep(498.,509.,q.x)*(1.-smoothstep(553.,565.,q.x));
    float glow=bell((x-537.)/50.);
    vec3 base=paint(q);
    float metal=smoothstep(.15,.86,grainLight+.71*lum(base));
    float shine=strip*(.21+1.12*metal)*(.52+.95*param);
    vec2 delta=q-contactPoint;
    float shade=bell((delta.x-.27*delta.y)/12.)*bell((delta.y-1.)/7.);
    rgb=expose(base,tint,.36+shine,.096);
    a=fade*band*glow*(1.-shade);
  `,
  steelFlight: `
    vec3 b=paint(q);
    float run=450.-q.y+.53*(q.x-557.);
    float side=q.x-560.3-.621*run;
    float index=clamp(floor((run-6.5)/8.66+.5),0.,18.);
    float nose=6.43+index*(8.31+.018*index)-.016*side;
    float line=run-nose;
    float steel=bell(line/1.14);
    float grinding=softNoise(vec2(side*.37,index*7.2));
    float wear=smoothstep(.19,.78,grinding);
    float oldPaint=1.-smoothstep(1.28,2.05,abs(abs(side)-21.));
    float toe=bell((line-.25)/1.9)*oldPaint;
    float kick=bell(length((q-contactPoint)*vec2(.081,.167)));
    float edge=smoothstep(-28.,-22.,side)*(1.-smoothstep(26.,29.,side));
    float mask=smoothstep(.058,.142,lum(b))*edge*(1.-.93*kick);
    float warm=bell((side+22.)/24.)*bell((run-74.)/82.);
    vec3 cove=mix(vec3(.38,.71,.92),vec3(.99,.43,.14),warm);
    rgb=expose(b,cove,(1.03+.56*param)*steel,.087);
    rgb=mix(rgb,vec3(.87,.59,.23)*(.57+lum(b)),toe*(.47+.53*wear));
    a=fade*mask*(.66+.34*wear);
  `,
}
