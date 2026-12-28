import { Color, Vector3 } from 'three'
import { ground } from './navigation.js'

// Follow the head, scarf and shoulders in the same projected coordinates
// as the gap in the carved doors. No additional depth pass is required.
export function bindDoorGlass(scene, uniforms, scale) {
  const head = scene.getObjectByName('Elias')
  const samples = [
    [head, 6, 9.3],
    [head?.parent, 30, 14.7],
    [head?.parent, 13, 13.5],
  ]
  const shade = samples.map(() => new Vector3())
  uniforms.silhouette = { value: shade }
  if (!head) return
  const point = new Vector3()
  return () => {
    head.updateWorldMatrix(true, false)
    for (const [i, [joint, height, r]] of samples.entries()) {
      const { x, y } = ground(point.set(0, height, 0).applyMatrix4(joint.matrixWorld))
      shade[i].set(x, y, r * scale)
    }
  }
}

// For each wick record the base of the flame in the print and the distance
// down to its reflection. A zero marks a candle above unpolished stone.
const candles = [
  [
    [280, 570.13, 16],
    [283.75, 572.13, 12],
    [286, 560.63, 20.25],
  ],
  [
    [297.25, 561.63, 14],
    [302.75, 561.13, 10.75],
    [304.75, 566.88, 6.25],
  ],
  [
    [327, 543.13, 13.25],
    [330.25, 545.63, 8.5],
    [334, 545.88, 7],
  ],
  [
    [337.75, 541.88, 10.75],
    [341.5, 537.88, 13],
    [345, 536.63, 11.75],
  ],
  [
    [355.25, 529.13, 12],
    [362.5, 523.63, 12.75],
    [368.75, 524.13, 11.25],
  ],
  [
    [414, 493.88, 10.75],
    [415.25, 490.38, 14.5],
    [417.75, 494.13, 9.5],
  ],
  [
    [420, 486.38, 15],
    [421.75, 487.63, 13.75],
    [431, 480.13, 18.5],
  ],
  [
    [509.75, 445.63, 20.25],
    [517.5, 442.38, 26.75],
    [512.75, 445.13, 22.25],
  ],
  [
    [523.25, 440.13, 0],
    [530.75, 433.88, 0],
    [534.5, 436.38, 0],
  ],
  [
    [581.5, 485.63, 15.5],
    [594.5, 478.88, 0],
    [587.5, 466.88, 0],
  ],
  [
    [564.6, 394.1, 0],
    [568, 399.5, 0],
    [572.2, 400.9, 0],
  ],
  [
    [598, 419.3, 0],
    [599.8, 415.3, 0],
    [604, 419.1, 0],
  ],
  [
    [607.2, 395.3, 0],
    [611, 396.9, 0],
    [615.8, 400.5, 0],
  ],
  [
    [469, 377.7, 0],
    [471.6, 378, 0],
    [475, 377.7, 0],
  ],
  [
    [513.8, 366.4, 0],
    [518.4, 365.7, 0],
    [520.4, 366.9, 0],
  ],
]

// The soup kitchen is beyond the playable aisle. Keep these flames
// out of the actor light list and on the painted side of the slate.
function kitchenLights({ rect, quadBatch }) {
  const wicks = [
    [619.92, 605.47],
    [622.07, 601.76],
    [625.39, 606.05],
    [627.54, 606.45],
    [630.47, 606.25],
    [631.64, 608.2],
    [634.38, 602.34],
    [636.52, 610.74],
    [641.02, 608.4],
    [641.02, 612.3],
    [625.59, 614.06],
    [641.21, 616.41],

    [671.68, 627.2],
    [675.59, 620.31],
    [679.04, 624.98],
    [678.32, 637.7],
    [681.64, 637.5],
    [684.38, 637.89],
    [688.09, 637.11],
    [692.77, 634.77],
    [696.48, 637.3],
    [699.02, 635.74],
    [690.04, 643.36],
    [681.05, 646.68],
    [685.94, 647.85],
    [693.75, 650.59],
    [684.18, 660.94],
    [687.89, 660.74],
  ]
  quadBatch('kitchenWicks', wicks.map(([x, y]) => rect(x, y, 18, 24)), 0xff862a, 1)

  // The pointed ends of the windows land furthest from the sill.
  // Both floor prints share the pane UVs, reversed along the long edge.
  const panes = []
  for (const [x, y] of [[652.8, 570], [679.1, 582.8]]) {
    panes.push(rect(x, y, 14, 44, 3.5))
    const u = x - 43, v = y + 65
    panes.push([u - 9, v - 4.5, u + 9, v + 4.5, u - 45, v + 31.5, u - 63, v + 22.5])
  }
  quadBatch('kitchenGlass', panes, 0x86ceff, 1)
}

// Use one draw and one light per group. The lamp in the actor shader and
// the reflection on the stone share the same flicker, even during a pause.
export function lightCandles(fx, lights) {
  const { patch, rect } = fx
  const groups = candles.map((row, i) => {
    const x = row[1][0],
      y = row[1][1]
    const phase = i * 3.73
    const left = Math.min(...row.map(([u]) => u)) - 16
    const right = Math.max(...row.map(([u]) => u)) + 16
    const top = Math.min(...row.map(([, v]) => v)) - 17
    const base = Math.max(...row.map(([, v, drop]) => v + Math.max(16, drop + 11)))
    const bounds = rect((left + right) / 2, (top + base) / 2, right - left, base - top)
    const light = patch('votive', bounds, 0xffa84a, 0.24, 1, 0, phase)
    const uniforms = light.material.uniforms
    uniforms.wicks = { value: row.map((w) => new Vector3(...w)) }
    uniforms.draft = { value: 0 }
    const glow = (t) => {
      const s = phase + t
      return (
        0.89 +
        0.14 * Math.sin(s * 6.17 + 0.84 * Math.sin(t * 3.62)) +
        0.09 * Math.sin(s * 11.07) +
        0.054 * Math.sin(s * 18.6)
      )
    }
    lights.push({
      x,
      y,
      size: 23,
      power: 0.244,
      color: new Color(0xff9a3e),
      intensity: uniforms.amount,
      style: glow,
    })
    return { x, y, draft: uniforms.draft, glow: uniforms.amount }
  })
  kitchenLights(fx)
  // Each rank follows the polished pipe faces down to the mouths. The
  // last patch covers the score and manuals beneath the centre tower.
  const pipes = [
    [173.75, 508.46, 1.76, 40.82], [176.09, 508.26, 1.76, 43.16],
    [179.9, 506.02, 2.34, 47.27], [182.24, 506.02, 1.95, 43.75],
    [185.37, 500.45, 1.95, 22.85], [187.71, 499.18, 1.56, 24.61],
    [190.05, 499.18, 1.95, 24.61], [192.5, 498.01, 1.37, 25],
    [201.48, 481.11, 2.93, 47.85], [205.88, 479.26, 2.73, 50],
    [211.05, 480.14, 2.54, 59.18], [215.45, 478.96, 4.3, 61.91],
    [218.77, 477.11, 1.56, 49.22], [221.11, 481.02, 1.95, 27.73],
    [223.45, 479.94, 1.95, 26.76], [225.89, 478.57, 1.76, 27.54],
    [228.04, 477.11, 1.37, 26.95], [229.9, 475.35, 1.56, 25.39],
    [234.88, 472.32, 2.15, 40.82], [238.2, 472.03, 2.54, 39.84],
    [240.84, 470.76, 1.95, 42.77], [243.28, 470.96, 2.15, 47.46],
    [211, 564, 92, 65],
  ]
  const rank = fx.quadBatch('chapelPipes', pipes.map(row => rect(...row)), 0xffd696, 1, 0.28)
  rank.material.uniforms.phase.value = 1.17
  // Fit the six lights to the raking sills. Each rose sits higher
  // than the pointed arches and has its own foreshortened outline.
  const panes = [
    rect(307.1, 340.6, 6.8, 148, -1.8), rect(320.4, 332, 10.5, 152, -2.8),
    rect(335.8, 323.2, 11.1, 153, -3), rect(401.5, 284.6, 10.6, 150, -2.8),
    rect(415.9, 277, 11.3, 152, -3), rect(431.2, 268.6, 11.5, 153, -3),
    rect(321.2, 230.6, 24, 34, -6.6), rect(416.1, 176.2, 25, 35, -7),
  ]
  const glass = fx.quadBatch('naveGlass', panes, 0xffb535, 1, 0.28)
  glass.material.uniforms.phase = rank.material.uniforms.phase
  glass.renderOrder = -101
  // Keep the brass fitting and its glint on top of the pipes.
  rank.renderOrder = -101
  // The candles on either side of the altar pick out the spun gold.
  const cloth = patch('altarCloth', rect(581, 429, 28, 29, 14.8), 0xffc66e, 1, 1, 0, 0)
  const uniforms = cloth.material.uniforms
  uniforms.param = groups.find(group => group.x === 568).glow
  uniforms.phase = groups.find(group => group.x === 599.8).glow
  let last, px, py
  return (t, p, reduced) => {
    const dt = t - last
    if (!reduced && dt > 0) {
      const speed = Math.max(-1, Math.min(1, (p.x - px - 0.52 * (p.y - py)) / (74 * dt)))
      for (const { x, y, draft } of groups) {
        // The votives sit beside the aisle. Let the wake travel just
        // behind the walker, then draw each flame upright again.
        const range = ((x - p.x) / 45) ** 2 + ((y + 12 - p.y) / 30) ** 2
        const gust = speed * Math.exp(-range)
        draft.value +=
          (gust - draft.value) * (1 - Math.exp(-dt * (Math.abs(gust) > Math.abs(draft.value) ? 9 : 3.7)))
      }
    }
    last = t
    px = p.x
    py = p.y
  }
}

// Evaluate the same glass on the floor and along rays through the visitor.
// Only the cloud cover drifts. The tracery is fixed to the wall.
export const lancetPattern = `
 // The amber centre falls on an existing roundel in the marble.
 vec4 roseBeam(vec2 c,float t){
   float r=length(c);
   if(r>=1.)return vec4(0.);
   // Fold eight teardrop lights about the boss. Frosted outer panes
   // catch the spill even where the lead interrupts the inner ring.
   float theta=atan(c.y,c.x+.0001)+.23;
   float arch=cos(8.*theta);
   float outside=.61+.095*arch;
   float petals=smoothstep(.19,.31,r)*(1.-smoothstep(outside-.09,outside+.08,r));
   float rib=smoothstep(-1.,-.35,arch);
   float pin=bell((r-.795)*20.);
   float heart=bell(r*5.6);
   float tips=bell((r-.64)*14.)*smoothstep(.27,.9,arch);
   float rim=bell((r-.845)*8.)*(.51+.49*cos(24.*theta));
   vec3 ruby=vec3(1.,.115,.18), glassBlue=vec3(.12,.45,1.);
   vec3 gold=vec3(1.,.83,.37);
   vec3 glass=mix(glassBlue,ruby,smoothstep(-.74,.61,cos(4.*theta)));
   glass=mix(glass,gold,clamp(.08+pin+heart+tips+.38*rim,0.,1.));
   float clouds=.53+.53*softNoise(c*1.83+vec2(.23*t,.13*t));
   float light=.67*heart+.39*pin+.84*petals*rib+.24*tips+.21*rim+.135*radial(c);
   return vec4(glass,light*clouds*smoothstep(0.,.12,1.-r));
 }

 float lancetCloud(float x,float y,float t){
   return softNoise(vec2(x*4.+t*.19,y*.75-t*.07));
 }

 vec4 lancetBeam(vec2 c,float t){
   float u=c.x*3.1+c.y*.54;
   float y=c.y-.13*c.x;
   float lane=floor(u+.5);
   float x=u-lane;
   float cut=abs(x)+.36*smoothstep(.16,.81,y);
   float open=(1.-smoothstep(.34,.49,cut))*smoothstep(-.92,-.59,y)*(1.-smoothstep(.56,.85,y));
   float bar=abs(fract(y*2.34+.17)-.5);
   vec2 lead=vec2(x*2.5+y*2.11,x*2.5-y*2.11);
   vec2 seam=abs(fract(lead)-.5);
   float panes=.36+.64*smoothstep(.008,.16,min(seam.x,seam.y));
   vec3 amber=vec3(1.,.66,.24);
   vec3 ruby=vec3(1.,.115,.097);
   vec3 blue=vec3(.14,.42,1.);
   float border=smoothstep(.19,.38,abs(x));
   float medallion=length(vec2(x,.99*y+.1));
   vec3 tone=mix(blue,ruby,smoothstep(-.35,.13,sin(lane*2.2+1.6)));
   tone=mix(tone,amber,border*.69+.09);
   tone=mix(tone,vec3(1.,.91,.61),.87*bell(medallion*5.)+.74*bell((medallion-.28)*32.));
   float sky=.56+.44*lancetCloud(c.x,y,t);
   float aperture=(.06+1.23*open*panes*(.21+.79*smoothstep(.005,.13,bar)))*sky;
   return vec4(tone,radial(c)*aperture);
 }
`

export const votiveFragments = {
  naveGlass: `
    bool east=q.x>370.;
    bool rose=q.y+.55*q.x<425.;
    vec3 base=paint(q);
    float value=lum(base);
    // Invert the projected lane coordinates. Tall pieces near the
    // springing cast their colour furthest into the aisle.
    float lane=floor((q.x-(east?416.:320.))*.067+.5)+(east?1.:-1.);
    float y=rose?.83:-.8*c.y;
    float x=(lane+.37*c.x-.54*y)/3.1702;
    float sky=lancetCloud(x,y,t);
    float arch=abs(c.x)+.8*smoothstep(.81,1.,-c.y);
    float frame=rose?radial(c):1.-smoothstep(.82,1.,arch);
    // Ivy climbs over the low west light, with one spray reaching
    // the edge of the next opening. Its leaves are lit from behind.
    if(q.x<318.){
      float leaves=smoothstep(335.,345.,q.y)*(1.-smoothstep(395.,400.,q.y));
      frame*=1.-leaves*(1.-smoothstep(315.,318.,q.x));
    }
    // Follow the original enamels and let the lead interrupt the light.
    float lead=smoothstep(.22,.52,value);
    float amber=smoothstep(.025,.22,base.g-base.b);
    float red=smoothstep(.06,.27,base.r-base.g);
    vec3 colour=mix(vec3(.075,.38,1.),tint,amber);
    colour=mix(colour,vec3(1.,.095,.034),red);
    // Let the edges of passing clouds pick out small bright facets.
    float clear=smoothstep(.28,.76,sky);
    float fire=bell((sky-.62)*12.)*smoothstep(.41,.77,value);
    rgb=expose(base,colour,.4+2.3*clear+1.4*fire,.085);
    a=fade*frame*lead;
  `,
  chapelPipes: `
    vec3 metal=paint(q);
    float value=lum(metal);
    // Return the lancet colours around the cylindrical faces. Cloud
    // shadows pass along the whole rank on the same clock as the aisle.
    float x=(q.x-211.)*.019;
    float lane=(q.y-485.+.44*(q.x-211.))*.033;
    float cloud=softNoise(vec2(x*2.1+t*.19,lane*.75-t*.07));
    if(q.y<531.){
      float tilt=.32*sin(x*.65+t*.77)+.07*sin(t*.87+.32*lane);
      float arc=c.x-tilt;
      vec4 pane=lancetBeam(vec2(.39*arc+.15*x,.81*lane),t);
      float reflection=bell(arc*2.2);
      float line=bell((arc-.37)*8.);
      float glint=.44+.56*cloud;
      vec3 blue=vec3(.19,.63,1.);
      vec3 colour=mix(blue,tint,smoothstep(-.48,.62,lane+.23*x));
      float polished=smoothstep(.018,.29,value);
      float strength=(.34+.58*polished)*glint;
      vec3 base=expose(metal,colour,strength*(.8*reflection+1.62*line),.17);
      rgb=expose(base,pane.rgb,1.86*pane.a,.13);
      a=fade*smoothstep(.006,.058,value);
    }else{
      // The spill broadens across the paper and breaks on the black keys.
      vec2 d=q-vec2(211.,562.);
      float band=bell((d.x+.52*d.y+10.*sin(t*.86))*.059);
      float keys=bell((d.y+.48*d.x-4.)*.081);
      float pages=bell(length((d+vec2(2.,10.))*vec2(.083,.12)));
      float light=(.19+.69*band)*(.62+.72*cloud);
      rgb=expose(metal,mix(tint,vec3(.31,.69,1.),pages),light,.079);
      a=fade*min(1.,keys+pages)*smoothstep(.017,.31,value);
    }
  `,
  kitchenWicks: `
    vec2 d=c*vec2(9.,12.);
    vec2 wick=q-d;
    float phaseOffset=dot(wick,vec2(.37,.61));
    float wind=sin(5.7*t+.19*wick.x+.08*wick.y);
    float beat=sin(9.4*t+phaseOffset+.74*wind);
    float heat=.9+.19*beat+.13*wind;
    float rise=1.6+1.8*heat+.55*sin(phaseOffset);
    float h=clamp(-d.y/rise,0.,1.);
    float lean=(.76*wind+.47*beat)*h*h;
    float x=d.x-lean;
    float radius=.69*sqrt(max(0.,sin(3.14159*h)))*(1.-.69*h);
    float edgeWidth=max(.23,.48*fwidth(d.x));
    float tongue=1.-smoothstep(-edgeWidth,edgeWidth,max(abs(x)-radius,max(d.y,-rise-d.y)));
    vec3 base=paint(q);
    float r=length(d+vec2(0.,1.));
    float glow=.72*bell(.35*r)+.24*bell(.18*r);
    float streak=bell((d.x+.23*beat)*1.2)*bell((d.y-7.)*.31)*smoothstep(.27,.59,lum(base));
    vec3 flame=mix(vec3(1.,.74,.31),vec3(1.,1.,.81),bell(1.7*x)*bell((h-.34)*2.54));
    rgb=mix(expose(base,tint,heat*(glow+streak),.12),flame,tongue);
    a=fade*max(tongue,smoothstep(.045,.18,lum(base))*min(1.,1.38*glow+streak));
  `,
  kitchenGlass: `
    bool stone=q.y>620.;
    float rightPane=stone?step(954.,q.y+.5*q.x):step(666.,q.x);
    vec2 centre=vec2(652.8,570.)+rightPane*vec2(26.3,12.8);
    vec2 uv=vec2(c.x,stone?-c.y:c.y);
    vec2 source=centre+vec2(7.*uv.x,22.*uv.y+3.5*uv.x);
    vec3 base=paint(q);
    // Diffuse the lead lines on the worn flags. Keep the same clouds
    // on both surfaces so the coloured pools breathe with their windows.
    vec3 pane=stone?mix(paint(source),blurPaint(source,3.1),.56):base;
    float daylight=.74+.37*softNoise(source*.074+vec2(-.23,.18)*t);
    float edgeCut=abs(uv.x)+.74*smoothstep(.54,1.1,-uv.y);
    float frame=(1.-smoothstep(.66,.9,edgeCut))*(1.-smoothstep(.77,.95,uv.y));
    float lead=smoothstep(.088,.27,lum(pane));
    vec3 glass=clamp((pane-.092)*4.3,.02,1.)*tint;
    float relief=1.;
    if(stone){
      float wear=.74+.54*softNoise(q*.45);
      relief=wear*smoothstep(.047,.21,lum(base))*(1.-smoothstep(.61,1.,c.y));
    }
    rgb=expose(base,glass,stone?2.13:2.9,.16);
    a=fade*frame*daylight*relief*(.12+.88*lead);
  `,
  naveAir: `
    float h=p.y;
    float u=c.x*1.65;
    float lane=floor(u+.5);
    float x=u-lane;
    float beam=bell(3.61*x)+.27*bell((x-.27)*17.)+.18*bell((x+.31)*28.);
    float density=.45+.63*softNoise(q*.026+vec2(-.31*t,.12*t));
    float rays=.47+.53*softNoise(vec2(c.x*39.,phase));
    float band=bell((x+.12)*12.);
    vec3 glass=mix(vec3(1.,.46,.28),vec3(.36,.65,1.),smoothstep(-.4,.5,lane));
    rgb=mix(glass,tint,.42+band*.38);
    a=(.19+beam*rays)*density*fade*smoothstep(.05,.38,h)*(1.-smoothstep(.47,1.,h));
 `,
  doorGlass: `
    vec2 d=q-vec2(675.,126.);
    float path=dot(d,vec2(-.606,.796));
    float across=dot(d,vec2(.796,.606));
    float w=9.+.17*max(0.,path);
    float u=across/w;
    float gate=smoothstep(-2.,34.,path)*(1.-smoothstep(148.,334.,path));
    float dust=.63+.30*softNoise(q*.018+vec2(-.16,.12)*t);
    float warm=bell(1.73*u)+.51*bell((u-.35)*16.)+.31*bell((u+.38)*27.);
    float cold=bell((across+.14*path+12.)/(4.+.06*max(0.,path)));
    float thread=softNoise(vec2(31.*u,1.71));
    float light=gate*(.43*warm*(.57+.43*thread)+.22*cold)*dust;
    // Project each occluder down the widening shaft. Keep a little
    // reflected light in the shadow as the porter reaches the door.
    float shadow=0.;
    for(int i=0;i<3;i++){
      vec2 pt=silhouette[i].xy-vec2(675.,126.);
      float along=dot(pt,vec2(-.606,.796));
      float side=dot(pt,vec2(.796,.606));
      float behind=path-along;
      float penumbra=2.2+.056*max(0.,behind);
      float gap=abs(side-u*(9.+.17*along))-silhouette[i].z;
      float cover=1.-smoothstep(-penumbra,penumbra,gap);
      shadow=max(shadow,cover*smoothstep(0.,26.,behind)*smoothstep(0.,26.,along));
    }
    float through=1.-.87*shadow;
    // Fine dust is visible only in the open strip of light.
    vec2 cell=vec2(q.x-.83*time+.9*sin(.88*time+.06*q.y),q.y+1.93*time)/12.;
    vec2 seed=floor(cell);
    vec2 delta=fract(cell)-.18-.64*vec2(noiseAt(seed),noiseAt(seed+17.));
    float dustDot=bell(length(delta)*21.)*smoothstep(.32,.94,noiseAt(seed-27.));
    float flare=bell(length(d*vec2(.061,.023)));
    float spill=bell(length((q-vec2(675.,250.))*vec2(.062,.033)));
    // Keep the colours of the high pane separate until dust scatters the light.
    float farPane=1.-smoothstep(72.,227.,path);
    float plum=bell((u-.16)*5.8);
    float honey=bell((u+.24)*5.);
    float blue=bell((u+.64)*6.);
    float lead=1.-.32*bell((u+.057)*18.)-.28*bell((u-.42)*22.);
    vec3 panes=vec3(.42,.68,1.)*blue+vec3(1.,.66,.18)*honey+vec3(1.,.40,.34)*plum;
    rgb=mix(tint,vec3(.41,.7,1.),smoothstep(.04,1.,cold)*.84);
    rgb=mix(rgb,panes,.47*farPane*gate);
    a=fade*((light*(1.+.38*farPane)*lead+1.26*dustDot*gate*bell(u))*through+.31*flare+.23*spill);
    // The tall panel foreshortens onto two rows of worn flagstones.
    if(path>234. && path<378. && abs(u)<1.){
      float run=path+across*.23;
      float glass=smoothstep(259.,273.,run)*(1.-smoothstep(327.,343.,run));
      float bar=1.-.86*bell((run-304.)*.34);
      float strength=glass*bar*lead*through*fade;
      vec3 stone=paint(q);
      float wear=.59+.31*softNoise(q*.27)+.63*lum(stone);
      vec3 colour=vec3(.11,.47,1.)*blue+vec3(1.,.64,.18)*honey+vec3(1.,.19,.11)*plum;
      vec3 floorLight=expose(stone,colour,wear*2.28,.12);
      float shine=.72*strength*max(blue,max(honey,plum));
      rgb=mix(rgb,floorLight,shine/max(.0001,a+shine));
      a+=shine;
    }
 `,
  lancets: `
    vec3 base=paint(q);
    #ifdef SANCTUARY
    vec4 pane=roseBeam(c,t);
    #else
    vec4 pane=lancetBeam(c,t);
    #endif
    float relief=clamp(.97+1.62*(lum(base)-lum(blurPaint(q,3.))),.47,1.23);
    rgb=expose(base,pane.rgb,2.52*relief,.058);
    a=1.15*pane.a*smoothstep(.08,.36,lum(base));
 `,
  altarCloth: `
    // Unskew the face of the panel just under the marble lip.
    float x=q.x-580.6;
    float y=q.y-421.5-.526*x;
    float aa=clamp(fwidth(y)*.53,.08,.58);
    float u=x+.16*sin(1.09*x+.18*y)+.12*sin(.5*x-.24*y);
    float hem=y+.3*abs(u)-15.23;
    // Short twists of bullion hang below the pointed hem.
    float cord=fract(u*1.12)-.5;
    float end=1.22+.24*cos(floor(u*1.12)*2.7);
    float fringe=(1.-smoothstep(.18,.48,abs(cord)))*smoothstep(-.28,.18,hem);
    float edge=max(abs(u)-8.3,max(-y,hem-end*fringe));
    float border=min(8.3-abs(u),-hem);
    float band=bell((border-.58)*3.1)+.78*bell((border-1.34)*5.2);
    // Eight petals follow the window rose on the stone below.
    vec2 d=vec2(u*1.16,y-7.4);
    float r=length(d);
    float angle=atan(d.x,d.y+.001);
    float arc=mod(angle+.3927,.7854)-.3927;
    float seed=length(vec2(r*sin(arc)*1.65,r*cos(arc)-2.74));
    float rose=bell((seed-1.53)*3.3)+bell((r-4.95)*3.4)+bell((r-1.03)*3.4);
    float brass=length(vec2(abs(u)-6.8,y-1.25));
    float thread=softNoise(q*3.2);
    float folds=.78+.13*sin(1.47*u+.08*y)+.066*sin(3.*u-.19*y)+.11*thread;
    float light=mix(param,phase,smoothstep(-8.,8.,x));
    vec3 silk=vec3(.44,.092,.062);
    float blue=smoothstep(.1,.8,cos(4.*angle));
    silk=mix(silk,vec3(.18,.31,.34),blue*(1.-smoothstep(1.3,1.65,seed)));
    float stitch=max(max(band,fringe),max(rose,1.-smoothstep(.5,.95,brass)));
    vec3 gold=tint*(.48+1.21*light+.21*thread);
    vec3 cloth=mix(silk,gold,min(1.,stitch))*folds*(.63+1.38*light);
    cloth+=tint*.47*bell((brass-.36)*4.);
    cloth*=.62+.38*smoothstep(0.,2.,y);
    float shade=1.-smoothstep(.24,1.67,edge);
    rgb=mix(paint(q)*(1.-.44*shade),cloth,1.-smoothstep(-aa,aa,edge));
    a=fade*shade;
  `,

  votive: `
    vec3 base=paint(q);
    float reflected=0.,flame=0.,glow=0.;
    for(int i=0;i<3;i++){
      vec2 d=q-wicks[i].xy;
      float s=t+2.27*float(i);
      float rise=3.27+.68*sin(7.63*s)+.32*cos(13.8*s);
      float h=-d.y/rise;
      float wind=.43*sin(9.65*s)+.17*cos(14.9*s)+1.94*draft;
      float tip=clamp(h,0.,1.);
      float x=d.x-wind*tip*tip;
      float tongue=bell(x/(.69-.41*tip))*smoothstep(-.15,.23,h)*(1.-smoothstep(.58,1.13,h));
      flame=max(flame,tongue);
      glow+=.41*bell(length(vec2(d.x,d.y+1.))*.24)+.17*bell(length(d)*.087);
      if(wicks[i].z>0. && abs(d.x)<3.5){
        float v=d.y-wicks[i].z;
        float streak=bell((d.x+.32*wind+.24*sin(4.4*q.y))*.78)*bell(v*.16);
        reflected+=streak*(.25+.75*softNoise(q*vec2(.61,1.6)));
      }
    }
    float glint=reflected*smoothstep(.18,.53,lum(base));
    vec3 bounce=expose(base,tint,1.42,.11);
    rgb=mix(bounce,vec3(1.,.963,.69),clamp(flame*1.18+glint*.69,0.,1.));
    a=fade*4.15*(glow+flame+.79*glint);
 `,
}
