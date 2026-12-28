import { skyCurtain, sunriseArc, sunriseBeam } from './tank-sky.js'
import { Color, MathUtils } from 'three'
import { sin as pitch, world, point } from './navigation.js'

const amber = 0xffd395
const x = 359.7, y = 126.95
const reach = 329
const [originX, , originZ] = world(point(x, y))

// Only the model tank receives the sweep. Use its actual wave normals, so
// the streaks break up on the same crests that distort the orange sky.
export function tankWater(mesh, sweep, sky) {
  mesh.material.uniforms.tankSky = sky
  mesh.material.uniforms.islandLight = sweep
  mesh.material.fragmentShader = 'uniform vec3 islandLight; uniform vec2 tankSky;\n#define ISLAND_LIGHT\n' + mesh.material.fragmentShader
}

export function tankLamp({ patch, rect, lamp }, beams, sweep) {
  const lantern = patch('islandGlass', rect(x, y, 52, 43), amber, 1, 1, 0, 0)
  const beam = patch('islandCone', rect(x, y, 40, 40), amber, 1, 1, 0, 0)
  beam.renderOrder = lantern.renderOrder - 0.2
  beam.frustumCulled = false
  beam.visible = false
  const pos = beam.geometry.attributes.position
  const light = { x, y, u: x + reach, v: y, start: 5, end: 69, color: new Color(amber), power: 0, rotating: true }
  beams.push(light)
  let lit, start = -Infinity, power = 0, facing = 0
  lamp(x, y, 68, amber, 0.91, () => power * (0.18 + 0.82 * facing))

  return (time, on, quiet) => {
    // Re-enter a lit room at full strength. Warm the filament only on the
    // original switch action. A quiet view always shows the settled state.
    if (lit === false && on) start = time
    if (quiet || time < start) start = -Infinity
    lit = on
    power = on ? MathUtils.smoothstep(time - start, 0, 0.61) : 0
    const theta = ((time % 12) * Math.PI) / 6
    const dx = Math.cos(theta), dz = Math.sin(theta)
    facing = Math.max(0, dz) ** 24
    sweep.value.set(dx, dz, power)
    for (const mesh of [lantern, beam]) {
      mesh.material.uniforms.param.value = power
      mesh.material.uniforms.phase.value = theta
    }
    light.power = power * 0.48
    beam.visible = power > 0
    if (!beam.visible) return
    light.u = x + reach * dx
    light.v = y + reach * pitch * dz
    const k = pitch / Math.hypot(dx, pitch * dz)
    light.start = 5 * k
    light.end = 69 * k
    // Rotate a tight trapezoid in world space. Its projected width changes
    // through a turn, just like the light on the visitor's clothes.
    for (let i = 0; i < 4; i++) {
      const far = i === 1 || i === 2
      const along = far ? reach : 0
      const across = (i >= 2 ? 1 : -1) * (far ? 57 : 6)
      pos.setXYZ(i, originX + along * dx - across * dz, 0, originZ + along * dz + across * dx)
    }
    pos.needsUpdate = true
  }
}

export const tankReflection = `
    #ifdef ISLAND_LIGHT
      vec2 axis=islandLight.xy;
      vec2 ray=(q-vec2(359.7,174.))/vec2(1.,.425);
      float across=dot(ray,vec2(-axis.y,axis.x));
      float along=dot(ray,axis);
      float path=bell((across+10.*n.x+4.*grainWave)/(8.+.13*abs(along)));
      // Capillary ripples ride up the long slopes. Break the specular
      // return into narrow flecks without moving the reflected image.
      float chop=noiseAt(q*vec2(.53,1.84)+n*2.7+vec2(.46,-.89)*t);
      float crest=smoothstep(.47,.83,chop+.22*n.y+.21*grainWave);
      crest*=.42+.58*smoothstep(-.23,.53,n.y);
      float trail=path*(.061+.85*crest)*clamp(.34+3.65*edgeLight,.23,.84);
      float buoy=smoothstep(5.,9.,length((q-vec2(214.,158.))*vec2(1.,.61)));
      float gain=islandLight.z*buoy*smoothstep(0.,16.,along)*(1.-smoothstep(147.,249.,along));
      float rail=167.+.319*(q.x-162.)-q.y;
      float shore=q.y-166.-.31*(q.x-231.)+2.8*n.x;
      float openWater=smoothstep(0.,6.,rail)*mix(1.,smoothstep(0.,8.,shore),smoothstep(207.,249.,q.x)*(1.-smoothstep(324.,366.,q.x)));
      float sheen=bell((q.x-455.+n.x*15.)/40.);
      float clearWater=openWater*smoothstep(.035,.115,lum(still))*(1.-smoothstep(467.,502.,q.x));
      rgb*=mix(vec3(1.),vec3(.22,.57,.91),tankSky.y*openWater);
      rgb+=vec3(1.,.61,.22)*tankSky.x*clearWater*(.14+.86*sheen)*(.18+.69*crest+.21*edgeLight);
      rgb=expose(rgb,vec3(1.,.82,.56),openWater*gain*trail*1.57,.32);
      // The little brass marker stands above the waves. Keep its painted
      // edge still while a narrow highlight travels over the curved face.
      vec2 marker=q-vec2(214.35,154.65);
      if(abs(marker.x)<22. && marker.y<30.){
        float stem=1.-smoothstep(.63,1.14,abs(marker.x-.38));
        float face=length(vec2((marker.x+.16)/3.43,marker.y/3.94));
        float brass=1.-smoothstep(.91,1.08,face);
        float shaft=stem*smoothstep(2.6,4.,marker.y)*(1.-smoothstep(14.6,16.1,marker.y));
        float mask=max(brass,shaft);
        vec2 line=(vec2(214.35,154.65)-vec2(359.7,126.95))/vec2(1.,.425);
        float offset=dot(line,vec2(-axis.y,axis.x))/16.;
        float flash=islandLight.z*step(0.,dot(line,axis))*bell(offset);
        float facet=bell((marker.x+.31*marker.y-2.9*offset-1.)*1.08);
        float crescent=bell((face-.82)*9.)*smoothstep(-1.4,2.4,marker.x-marker.y);
        float collar=bell((marker.y-8.6)*2.4)+.54*bell((marker.y-7.7)*2.8);
        float rod=shaft*(.11+.51*collar+.23*(1.-smoothstep(6.,10.,marker.y)));
        float gleam=brass*(.11+.71*facet+.45*crescent)+rod;
        vec3 fire=vec3(1.,.66,.24);
        rgb=mix(rgb,still,mask);
        float rimLight=(.28+.45*tankSky.x)*(brass*crescent+.32*rod);
        rgb=expose(rgb,fire,rimLight+1.49*flash*gleam,.27);
        rgb+=fire*flash*(.18*bell(face*.51)+.51*brass*facet);
        // The foot interrupts each wave. Carry a broken image of the brass
        // across the crests, fading before the tiled lip of the tank.
        vec2 foot=(marker-vec2(.38,15.67))/vec2(1.,.425);
        float radius=length(foot)+.79*n.x+.43*grainWave;
        float arc=bell((radius-2.35)*1.45)+.54*bell((radius-4.86-.35*n.y)*1.33);
        float swellRing=pow(max(0.,cos(1.42*radius-t*3.)),4.)*bell(radius*.108);
        float reachWater=smoothstep(.6,2.5,radius)*smoothstep(0.,3.,rail);
        float shard=bell((foot.x+3.6*n.x+1.2*grainWave)/2.55)*bell((foot.y-7.)*.086)*smoothstep(0.,3.,foot.y);
        vec3 sheenTint=mix(vec3(.42,.79,.91),fire,clamp(.37*tankSky.x+flash,0.,1.));
        rgb+=reachWater*(sheenTint*(.21*arc+.19*swellRing)*(.16+1.28*chop)
          +fire*shard*(.11+.16*tankSky.x+.94*flash)*(.13+.94*crest));
      }
      // The wave front folds into the two coves at the foot of the model.
      float shelf=173.+.315*(q.x-226.)+6.*smoothstep(318.,337.,q.x)
        -27.*smoothstep(386.,422.,q.x)+16.*smoothstep(429.,462.,q.x)
        -13.*smoothstep(477.,500.,q.x);
      float gap=q.y-shelf;
      float shallows=smoothstep(221.,244.,q.x)*(1.-smoothstep(479.,505.,q.x))
        *smoothstep(0.,4.,rail)*smoothstep(-2.,1.,gap)*(1.-smoothstep(11.,19.,gap));
      // The steep edge travels ahead of the broken foam as the water draws back.
      float swell=t*1.86+.052*q.x+.83*sin(.095*q.x-.73*t);
      float rush=.5+.5*sin(swell);
      float lip=gap-1.1-6.7*rush+3.3*grainWave+1.72*n.x+1.17*sin(q.x*.41+1.3*t);
      float lace=softNoise(vec2(.34*q.x,.64*q.y)+1.6*n+vec2(t*.61,-.91*t));
      float fringe=lip+.98*(chop-.5);
      float edgeFoam=bell(fringe*1.47)*(.13+.87*smoothstep(.25,.92,lace+grainWave));
      float beads=bell((lip+1.3)*.37)*smoothstep(.61,.92,.58*chop+.42*lace+.33*grainWave);
      vec3 froth=mix(vec3(.51,.72,.75),vec3(1.,.87,.62),clamp(tankSky.x+.71*gain*path,0.,1.));
      froth*=mix(vec3(1.),vec3(.49,.71,.93),tankSky.y*(1.-gain*path));
      float wash=shallows*(.59+.34*cos(swell))*(edgeFoam+.74*beads);
      rgb=mix(rgb,froth,clamp(wash,0.,.76));
    #endif
`

export const tankFragments = {
  tankSky: skyCurtain,
  sunriseArc,
  sunriseBeam,
  winch: `
    // Cast-iron stand sits on the near edge of the tiled tank.
    vec2 local=q-vec2(412.7,279.51);
    vec2 d=vec2(local.x,local.y-.315*local.x);
    float aa=max(.095,.58*fwidth(d.y));
    float grainY=noiseAt(q*3.1)-.5;
    vec3 iron=vec3(.081,.101,.096);
    vec3 rim=vec3(.54,.37,.206);
    vec3 key=vec3(.95,.8,.55);
    vec3 ink=vec3(.059,.048,.045);
    float lit=.70+phase*.41-param*.14;
    float shadow=bell((d.x-2.)*.074)*bell((d.y-.8)*.28);
    float gate=0.;
    rgb=paint(q)*(.99-.72*shadow);
    a=shadow*fade;
    // Cast guide and the wire descending into the apron.
    vec2 lug=d+vec2(14.8,.7);
    float post=max(abs(lug.x)-2.63,abs(lug.y)-1.12);
    float cable=max(abs(lug.x+.34*lug.y)-.28,abs(lug.y+6.1)-6.1);
    gate=1.-smoothstep(-aa,aa,min(post,cable));
    rgb=mix(rgb,iron+vec3(.29)*bell((lug.y+1.)*3.)+vec3(.21)*bell((lug.x+.34*lug.y-.22)*5.),gate);
    a=max(a,gate);
    // Two feet, with bright rims and a wide, flared heel.
    for(int j=-1;j<2;j+=2){
      float x=d.x-float(j)*9.1;
      float wid=1.4+1.74*smoothstep(-9.,-.3,d.y);
      float leg=max(abs(x)-wid,abs(d.y+8.9)-9.);
      gate=1.-smoothstep(-aa,aa,leg);
      vec3 metal=iron*(1.+.43*x)+vec3(.26,.24,.175)*bell((x+wid-.64)*2.2);
      metal*=1.-.58*smoothstep(-6.,-1.,d.y);
      rgb=mix(rgb,metal,gate);
      a=max(a,gate);
      float shoe=max(abs(x)-3.85,abs(d.y)-.97);
      gate=1.-smoothstep(-aa,aa,shoe);
      rgb=mix(rgb,ink+vec3(.24)*bell((d.y+.61)*2.9),gate);
      a=max(a,gate);
      rgb+=vec3(.52,.43,.31)*bell((abs(x)-2.54)*2.35)*bell((d.y+.84)*3.);
    }
    // Drum, end plates and several turns of wire rope.
    vec2 drum=d+vec2(0.,14.6);
    float axle=max(abs(drum.x)-11.7,abs(drum.y)-4.3);
    float grooves=.75+.25*(1.-smoothstep(.26,.7,fwidth(drum.x)))*cos(6.1*drum.x+.24*drum.y+param*15.);
    gate=1.-smoothstep(-aa,aa,axle);
    float gleam=.31*bell((drum.y+2.2)*.6)+.14*bell((drum.y+3.66)*3.4);
    vec3 shell=(iron+gleam)*grooves;
    shell=mix(shell,rim*(.35+gleam*4.),smoothstep(8.6,9.,abs(drum.x)));
    rgb=mix(rgb,shell,gate);
    a=max(a,gate);
    // The hand wheel turns as the shutters open.
    vec2 wheel=local-vec2(12.55,-11.);
    wheel=vec2(wheel.x*1.32,wheel.y+.33*wheel.x);
    float r=length(wheel);
    float theta=atan(wheel.y,wheel.x+.0001);
    float spin=smoothstep(.02,.96,param)*10.48-.9;
    float arms=abs(sin(2.5*(theta-spin)))*r*.4;
    float circle=min(abs(r-9.1)-.98,min(r-2.34,max(arms-.64,r-8.86)));
    gate=1.-smoothstep(-aa,aa,circle);
    float bright=.48-.25*sin(theta)-.2*cos(theta);
    vec3 hub=mix(iron*.72,rim,bright*.77)+key*(.63*bell((r-8.61)*2.67)*bright+.65*bell((r-1.41)*3.));
    rgb=mix(rgb,hub,gate);
    a=max(a,gate);
    vec2 handle=wheel-9.*vec2(cos(spin),sin(spin));
    handle.x-=clamp(handle.x,0.,3.41);
    float knob=length(handle);
    gate=1.-smoothstep(1.24-aa,1.24+aa,knob);
    rgb=mix(rgb,vec3(.26,.111,.06)+.43*key*bell((handle.y+.59)*2.21),gate);
    a=max(a,gate);
    // Brass document holder over the winding drum.
    vec2 card=(d+vec2(3.61,24.47))*vec2(1.15,1.22);
    vec2 corners=abs(card)-vec2(10.54,7.18);
    float edgeD=max(corners.x,corners.y);
    float bevel=max(abs(card.x-1.1)-10.6,abs(card.y+.66)-7.34);
    gate=1.-smoothstep(-aa,aa,bevel);
    rgb=mix(rgb,mix(ink,vec3(.43,.39,.31),smoothstep(6.1,8.3,-card.y)),gate);
    a=max(a,gate);
    float border=1.-smoothstep(-aa,aa,edgeD);
    vec3 metal=rim*(.72-.034*card.x-.026*card.y)+key*.55*bell((edgeD+.58)*3.2);
    vec3 paper=vec3(.86,.74,.52)*(.91-.012*card.x-.009*card.y-.06*bell((card.y+5.3)*1.5));
    vec2 lines=abs(card-vec2(0.,-.62));
    float stroke=1.-smoothstep(-aa,aa,max(lines.x-6.7+.96*sin(floor((card.y+.72)*.7)),lines.y-3.19));
    float rows=bell(sin(card.y*2.2)*1.9);
    paper=mix(paper,ink,stroke*rows*(.14+.61*noiseAt(q*3.56)));
    paper=mix(paper,vec3(.36,.11,.051),.89*bell((card.y+4.1)*2.1)*step(abs(card.x),6.8));
    float pen=card.y-3.25+.59*sin(card.x*4.47+sin(card.x*2.36))+.19*card.x+.55*sin(card.x*1.61);
    paper=mix(paper,ink,.79*bell(pen*2.9)*smoothstep(-.1,2.,card.x)*(1.-smoothstep(6.,8.,card.x)));
    metal=mix(metal,paper,1.-smoothstep(-1.8,-1.3,edgeD));
    vec2 stud=abs(card)-vec2(9.49,6.28);
    metal=mix(metal,ink,1.-smoothstep(.31,.69,length(stud)));
    metal+=.82*key*bell(length(stud+vec2(.1,.2))*4.);
    // Rolled clip on the top edge.
    metal=mix(metal,vec3(.29,.14,.09),1.-smoothstep(-aa,aa,max(abs(card.x)-2.34,abs(card.y+6.19)-.86)));
    metal+=.55*key*bell((card.y+6.68)*3.)*step(abs(card.x),2.3);
    rgb=mix(rgb,metal,border);
    a=max(a,border);
    // Pencil tethered to the frame, swinging only as the wheel turns.
    vec2 peg=d-vec2(6.81,-29.55);
    gate=1.-smoothstep(-aa,aa,max(abs(peg.x+1.18)-2.31,abs(peg.y)-.44));
    rgb=mix(rgb,rim,gate);
    a=max(a,gate);
    float lean=.076+.34*sin(param*22.)*sin(3.14159*param)*(1.-param);
    vec2 pencil=mat2(cos(lean),-sin(lean),sin(lean),cos(lean))*peg;
    float thread=max(abs(pencil.x)-.19,abs(pencil.y-1.81)-1.81);
    gate=1.-smoothstep(-aa,aa,thread);
    rgb=mix(rgb,key*.7,gate);
    a=max(a,gate);
    pencil.y-=8.65;
    gate=1.-smoothstep(-aa,aa,max(abs(pencil.x)-.58*(1.-smoothstep(3.76,5.31,pencil.y)),abs(pencil.y)-5.11));
    rgb=mix(rgb,mix(vec3(.82,.17,.07),key,smoothstep(3.96,4.88,abs(pencil.y)))+.23*bell((pencil.x+.32)*4.),gate);
    a=max(a,gate);
    rgb*=vec3(.93,.99,1.04)*(lit+grainY*.15+.07*(noiseAt(q*.94)-.5));
    rgb+=vec3(.038,.077,.088)*smoothstep(.17,.65,lum(rgb));
  `,
  islandGlass: `
    vec2 d=q-vec2(359.7,126.95);
    vec3 stock=paint(q);
    float side=d.x/4.39;
    float v=d.y+.62*side*side;
    float mask=(1.-smoothstep(3.96,4.6,abs(d.x)))*(1.-smoothstep(1.73,2.16,abs(v)));
    float bar=smoothstep(.1,.38,abs(d.x-.47));
    float panes=.7+.3*bar;
    float pulse=pow(max(0.,sin(phase)),24.);
    float fresnel=bell((d.x-3.42*cos(phase))*1.08);
    float bands=.91+.09*cos(10.*v);
    vec3 off=stock*vec3(.15,.22,.28)+vec3(.014,.02,.028);
    vec3 glass=mix(off,vec3(1.,.64,.27)+vec3(.1,.31,.56)*(fresnel+pulse),param);
    vec3 base=mix(stock,glass*panes*bands,mask);
    float halo=bell(length(d)*.19)*(.4+.84*pulse)+.57*pulse*bell(length(d)*.067);
    float glare=bell(d.y*1.3)*bell(d.x*.072)*pulse;
    rgb=expose(base,tint,param*(halo+glare*.93),.32);
    float glassFade=1.-smoothstep(4.6,6.7,length(d*vec2(1.,1.44)));
    a=fade*max(glassFade,param*pulse*bell(length(d)*.075));
  `,
  islandCone: `
    vec2 ray=(q-vec2(359.7,126.95))/vec2(1.,.425);
    vec2 axis=vec2(cos(phase),sin(phase));
    float along=dot(axis,ray);
    float side=dot(ray,vec2(-axis.y,axis.x));
    float scale=1.83+.093*max(0.,along);
    float u=side/scale;
    float column=bell(u*1.46)+.19*bell(u*.83);
    float haze=softNoise(q*vec2(.098,.173)+time*vec2(-.54,.11));
    float sky=q.y-36.-.315*(q.x-265.);
    float farWall=smoothstep(0.,9.,sky)*smoothstep(259.,268.,q.x)*(1.-smoothstep(600.,610.,q.x));
    float skirting=smoothstep(.0,.19,edge(p.x));
    float water=smoothstep(118.,164.,q.y);
    float limit=1.-smoothstep(234.,326.,along);
    float foot=1.-smoothstep(95.,156.,along);
    float fog=column*(.34+.22*haze+.25*foot);
    float painted=bell((sky-57.)*.021)*farWall;
    float hot=column*painted*.41;
    float glimmer=bell(u*6.8)*(.35+.51*foot);
    vec3 base=paint(q);
    rgb=expose(base,vec3(1.,.83,.55),.96+hot,.27);
    a=param*(fog+hot+.31*glimmer)*max(farWall,water)*limit*skirting*smoothstep(2.,8.,along);
  `,
}
