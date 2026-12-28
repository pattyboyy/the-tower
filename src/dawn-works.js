import { PlaneGeometry, MathUtils, Vector2, Vector3 } from 'three'
import { sin, cos } from './navigation.js'
import { pulse } from './cues.js'

const { smoothstep, lerp } = MathUtils
const rows = 10
const mouth = [244.24, 253.72]
const startHeight = (284 - mouth[1]) / cos
const paperLength = 15.9
const paperWidth = 9.18

// The two rollers present the leading edge, then let go on the paper cue.
// Build the bent stock and its shadow from the same cross-sections. Use
// scene coordinates so the trailing edge leaves the mouth of the clock.
function timeCard({ patch, rect }) {
  function sheet(shadow) {
    const mesh = patch('punchCard', rect(244, 254, 1, 1), 0xffedc8, 1, 0, Number(shadow), 0)
    mesh.geometry.dispose()
    mesh.geometry = new PlaneGeometry(1, 1, 1, rows)
    mesh.frustumCulled = false
    if (shadow) Object.assign(mesh.material, { stencilFuncMask: 5, stencilRef: 4 })
    return mesh
  }
  const shade = sheet(true),
    card = sheet(false)
  const pos = card.geometry.attributes.position,
    uv = card.geometry.attributes.uv
  const floor = shade.geometry.attributes.position
  const face = card.material.uniforms,
    dark = shade.material.uniforms
  return (beat, reduced) => {
    const age = beat - 1.32
    card.visible = shade.visible = !reduced && age > -0.26 && age < 6.4
    if (!card.visible) return
    const feed = smoothstep(age, -0.26, 0)
    const flight = Math.min(1, Math.max(0, age / 2.46))
    const settle = smoothstep(flight, 0.79, 1)
    // Ease the last few inches of travel as the edge catches the floor.
    const glide = flight + settle * (1 - flight)
    const falling = 1 - settle
    const sway = Math.sin(Math.PI * glide)
    const flutter = flight * 14.3
    const turn = smoothstep(flight, 0, 0.29)
    const yaw = 0.695 + 1.61 * glide + 0.69 * sway * Math.sin(flutter * 0.77)
    const pitch =
      lerp(0.13, Math.PI / 2, turn) + sway * (0.69 * Math.sin(flutter) + 0.22 * Math.sin(2 * flutter))
    const roll = 0.77 * sway * Math.sin(flutter + 1.04)
    const px = Math.sin(yaw),
      pz = Math.cos(yaw)
    const reach = paperLength * feed
    const cx =
      lerp(mouth[0], 284.8, glide) +
      5.4 * sway * Math.sin(flutter) +
      px * reach * 0.5 * Math.sin(0.13) * (1 - turn)
    const cz =
      lerp((284 - 700) / sin, (325 - 700) / sin, glide) +
      7.7 * sway * Math.cos(flutter * 0.73) +
      pz * reach * 0.5 * Math.sin(0.13) * (1 - turn)
    const height =
      lerp(startHeight - reach * 0.5 * Math.cos(0.13), 0.24, glide * glide * 0.59 + glide * 0.41) +
      2.34 * sway * Math.sin(flutter * 1.41)
    const sp = Math.sin(pitch),
      cp = Math.cos(pitch),
      sr = Math.sin(roll),
      cr = Math.cos(roll)
    for (let j = 0; j <= rows; j++) {
      const u = j / rows
      const down = reach * (u - 0.5)
      const bend =
        feed *
        (1.26 * falling * Math.sin(u * 3.84 + flutter) * sway +
          0.75 * (1 - turn) * u * u +
          0.16 * settle * u * u)
      for (let k = 0; k < 2; k++) {
        const i = j * 2 + k
        const across = paperWidth * (k - 0.5)
        const rise = bend + sr * across
        const depth = down * sp + rise * cp
        const x = cx - 512 + depth * px + across * cr * pz
        const z = cz + depth * pz - across * cr * px
        const h = Math.max(0.17, height - down * cp + rise * sp)
        pos.setXYZ(i, x, h, z)
        floor.setXYZ(i, x - h * 0.25, 0.03, z + h * 0.16)
        uv.setY(i, 1 - (1 - u) * feed)
      }
    }
    face.phase.value = 0.71 + 0.13 * Math.cos(pitch - 0.72) * cr + 0.08 * Math.sin(yaw)
    face.amount.value = 1 - smoothstep(age, 4.7, 6.4)
    dark.amount.value = face.amount.value * (0.16 + 0.54 * Math.exp(-height * 0.16))
    pos.needsUpdate = floor.needsUpdate = uv.needsUpdate = true
  }
}

export function dawnWorks(fx) {
  const { patch, rect, lamp } = fx
  const pilot = patch('punchPilot', rect(243.24, 243.54, 23, 28, -3.86), 0xff6325, 1)
  const draw = timeCard(fx)
  // Local horizontal axis runs along the top of the aluminium channel.
  const glass = patch('transparencies', rect(546.38, 112.09, 164, 45, -27.96), 0xffefce, 1)
  const reflection = patch('printSpill', rect(561, 211.3, 225, 93, -38.81), 0xffca8d, 1)
  Object.assign(reflection.material, { stencilFuncMask: 5, stencilRef: 4 })
  // Carry the same exposure across the varnished bench and the old paint tin.
  const seat = patch('printBench', [
    516, 223, 540, 223, 540, 238, 706, 180, 706, 196, 536, 258, 516, 258,
  ], 0xffca8d, 1)
  seat.material.uniforms.param = reflection.material.uniforms.param
  const boots = reflection.parent.getObjectsByProperty('name', 'Boot')
  const feet = [new Vector2(), new Vector2()]
  const sample = new Vector3()
  const contactPoints = { value: feet }
  for (const { material } of [reflection, seat]) {
    material.uniforms.feet = contactPoints
    material.fragmentShader = 'uniform vec2 feet[2];\n' + material.fragmentShader
  }
  const colours = [0x94dfee, 0xc8ecff, 0xffefbf, 0xffdf9e, 0xffb0a4, 0xff9349, 0xff7031]
  const bulbs = new Float32Array(7)
  for (let i = 0; i < 7; i++) {
    lamp(483.62 + 20.98 * i, 133.32 - 7.14 * i, 89, colours[i], 0.66, () => bulbs[i])
  }
  return (t, contact, reduced, player) => {
    // The room clock pauses at its last exposure. Hold the lamps and
    // the reflection together while clearing the brief feed animation.
    const clock = t % 16
    draw(clock, reduced)
    pilot.material.uniforms.param.value = reduced
      ? 0
      : smoothstep(clock, 0.99, 1.063) * (1 - smoothstep(clock, 1.34, 1.68))
    glass.material.uniforms.param.value = reflection.material.uniforms.param.value = clock
    seat.visible = reflection.visible = clock > 1 && clock < 13.8
    // Hold the exposure under reduced motion. Foot contact
    // still moves when the player walks through a held exposure.
    if (reflection.visible) {
      for (let i = 0; i < 2; i++) {
        const boot = boots[i]
        if (boot) {
          boot.updateWorldMatrix(true, false)
          sample.set(0, -3, 0).applyMatrix4(boot.matrixWorld)
          feet[i].set(512 + sample.x, 700 + sin * sample.z)
        } else feet[i].set(player.x + (i ? 3 : -3), player.y)
      }
    }
    for (let i = 0; i < 7; i++) bulbs[i] = pulse(clock, 1 + i * 1.6, 3.2)
  }
}

// The hand-painted bay remains the image source. Model only the light
// behind the stock, the turned metal edges and the reflection on the deck.
export const dawnFragments = {
  punchCard: `
    vec2 sheet=p*vec2(9.18,15.9);
    float bevel=smoothstep(-.16,.18,sheet.x+sheet.y-1.47);
    float notch=length(sheet-vec2(1.52,3.28));
    float aa=min(.48,.46*fwidth(notch));
    float cut=bevel*smoothstep(.45-aa,.45+aa,notch);
    if(param>.5){
      rgb=vec3(.039,.019,.013);
      a=cut;
    }else{
      float lint=noiseAt(floor(sheet*vec2(7.,8.)));
      float row=fract((sheet.y-.36)*.67);
      float rule=1.-smoothstep(.02,.08+min(.21,fwidth(sheet.y)*.39),abs(row-.5));
      float grid=step(4.,sheet.y)*step(sheet.y,14.98)*step(.53,sheet.x)*step(sheet.x,8.73);
      float bar=1.-smoothstep(.06,.19,abs(sheet.x-4.64));
      float stripe=1.-smoothstep(.16,.36,abs(sheet.y-1.29));
      float tab=(1.-smoothstep(.51,.66,abs(sheet.y-3.18)))*step(3.,sheet.x)*step(sheet.x,8.52);
      vec3 stock=tint*(.92+.114*lint);
      stock*=1.-.54*grid*max(rule,bar);
      float ticks=step(.46,noiseAt(floor(sheet*vec2(3.,5.))))*step(sheet.x,3.97);
      stock*=1.-.58*ticks*step(.28,row)*step(row,.71)*grid;
      stock=mix(stock,vec3(.58,.155,.076),.9*stripe+.82*tab);
      stock*=1.-.21*smoothstep(7.9,9.18,sheet.x);
      float rim=1.-smoothstep(0.,.05,min(edge(p.x),edge(p.y)));
      float warmth=clamp(lum(blurPaint(q,3.))+.58,.68,1.04);
      rgb=stock*phase*warmth+vec3(.14,.095,.04)*rim;
      a=cut;
    }
  `,
  punchPilot: `
    vec2 d=q-vec2(243.22,243.69);
    d.y+=.34*d.x;
    vec3 base=paint(q);
    float lamp=bell(length(d*vec2(1.08,1.41)));
    float shade=1.-smoothstep(.64,.95,length(d*vec2(1.13,1.27)));
    float bloom=bell(length(d)*.41)+.31*bell(length(d)*.15);
    float pin=bell(length(d+vec2(.19,.31))*3.3);
    float slot=bell((d.y-10.05)*2.15)*(1.-smoothstep(3.32,4.08,abs(d.x-1.01)));
    float rim=bell((d.y-9.58)*5.)*(1.-smoothstep(3.24,3.99,abs(d.x-1.01)));
    rgb=base*(1.-.85*slot)+(.14+.29*param)*rim*vec3(1.,.81,.49);
    rgb+=tint*(.24+.76*param)*(.21*bloom+1.21*lamp);
    rgb+=vec3(.95,.76,.38)*(.29+.53*param)*(pin+.45*shade);
    a=fade;
  `,
  transparencies: `
    float frame=(q.x-483.62)/20.98;
    float idx=clamp(floor(frame+.5),0.,6.);
    float offset=(frame-idx)*20.98;
    float v=q.y-133.35+.3403*(q.x-483.62);
    float key=clamp((param-1.-1.6*idx)/3.2,0.,1.);
    float light=sin(3.141593*key);
    light*=light;
    vec2 d=vec2(offset,v);
    float aa=clamp(.6*fwidth(q.x),.12,.68);
    float pane=(1.-smoothstep(9.06-aa,9.06+aa,abs(offset)))*(1.-smoothstep(14.1-aa,14.1+aa,abs(v)));
    vec3 base=paint(q);
    float l=lum(base);
    vec3 tone=mix(vec3(.51,.85,1.),vec3(1.,.57,.19),smoothstep(0.,6.,idx));
    float fifth=step(abs(idx-4.),.2);
    tone=mix(tone,vec3(1.,.51,.58),fifth);
    float border=bell((abs(v)-14.39)*2.47)*step(abs(offset),9.67);
    float side=bell((abs(offset)-9.36)*2.88)*step(abs(v),14.38);
    float wick=bell((v-1.4)*.064)*bell(offset*.082);
    float veil=.035+.09*smoothstep(.04,.42,l);
    vec3 stock=base*(.795+.16*light);
    stock=mix(stock,vec3(lum(stock)) * vec3(1.,.936,.966),.46*fifth*light);
    vec3 fadeUp=expose(stock,tone,light*(1.32+.63*wick),veil);
    // The worn corner of the fifth transparency passes more light.
    vec2 thumb=mat2(.91,-.42,.42,.91)*(d-vec2(6.3,10.36));
    float r=length(thumb*vec2(.39,.27));
    float ridge=.48+.43*cos(26.*r+.6*sin(thumb.x*3.));
    float printMask=(1.-smoothstep(.54,1.23,r))*(.58+.37*ridge)*fifth;
    fadeUp=mix(fadeUp,vec3(1.,.97,.86),printMask*(.71+.29*light));
    rgb=mix(base,fadeUp,pane);
    rgb+=tone*light*(.22*border+.18*side+.07*bell((abs(v)-14.3)*.37));
    a=fade;
  `,
  printBench: `
    float travel=(param-2.6)/1.6;
    float endFade=smoothstep(-1.,0.,travel)*(1.-smoothstep(6.,7.,travel));
    float panel=483.62+20.98*travel;
    vec3 tone=mix(vec3(.48,.78,1.),vec3(1.,.55,.21),smoothstep(0.,6.,travel));
    tone=mix(tone,vec3(1.,.57,.52),bell((travel-4.)*1.7));
    vec3 base=paint(q);
    // Follow the long grain up to the rolled lip. Split the highlight
    // over the near edge and leave the underside of the board in shadow.
    float v=q.y-248.1+.352*(q.x-517.);
    float dx=q.x-panel-34.;
    float fleck=softNoise(vec2(.25*q.x,1.8*v));
    float grain=(.43+1.24*fleck)*(.21+.79*smoothstep(.012,.062,lum(base)));
    float width=bell(dx*.031)+.57*bell(dx*.087);
    float board=smoothstep(.12,.92,v)*(1.-smoothstep(8.28,9.66,v));
    board*=smoothstep(517.,520.,q.x)*(1.-smoothstep(673.,704.,q.x));
    // Stop at the mitred end beside the first leg.
    float corner=q.y-248.1-.326*(q.x-517.);
    board*=1.-smoothstep(-1.13,-.18,corner);
    float streak=bell((v-7.72)*1.43)+.92*bell((v-1.46)*1.15);
    float glow=board*width*grain*(1.38+1.91*streak);
    // As the lamps pass, a fine line of light travels around the tin.
    vec2 d=q-vec2(529.8,229.4);
    float r=length(d*vec2(.121,.416));
    float lid=1.-smoothstep(.94,1.13,r);
    float edgeTin=bell((r-.91)*7.6);
    float can=(1.-smoothstep(7.72,8.47,abs(d.x)))*smoothstep(-.54,.57,d.y)
      *(1.-smoothstep(19.,20.3,d.y+.023*d.x*d.x));
    float glint=bell((d.x-5.62*sin(.022*(panel-529.8)))*1.15);
    float faceLight=bell((panel-510.)*.018)*(.37+.71*fleck);
    float band=bell((d.y-3.06+.021*d.x*d.x)*1.85)+bell((d.y-16.57+.022*d.x*d.x)*1.76);
    float metal=faceLight*(.64*lid+1.67*edgeTin+can*(.45+1.83*glint+band*.67));
    glow*=1.-smoothstep(-8.,-6.,d.x)*(1.-smoothstep(6.,10.,d.x));
    float shadow=0.;
    for(int i=0;i<2;i++){
      vec2 stepAt=feet[i];
      float depth=stepAt.y-187.55+.345*(stepAt.x-540.);
      float ray=mix(panel,q.x,clamp(depth/61.,0.,1.));
      shadow=max(shadow,bell((ray-stepAt.x)*.104)*smoothstep(-5.,11.,depth)*(1.-smoothstep(59.,74.,depth)));
    }
    float power=(glow+metal)*(1.-.72*shadow)*endFade;
    rgb=expose(base,tone,power,.138);
    a=smoothstep(.001,.06,power);
  `,
  printSpill: `
    float travel=(param-2.6)/1.6;
    float v=q.y-187.55+.345*(q.x-540.);
    float x=(q.x-483.62-.45*v)/20.98;
    float idx=clamp(floor(x+.5),0.,6.);
    float a0=clamp(1.-abs(travel-idx),0.,1.);
    float strength=.5-.5*cos(3.141593*a0);
    vec3 tone=mix(vec3(.48,.78,1.),vec3(1.,.55,.21),smoothstep(0.,6.,travel));
    tone=mix(tone,vec3(1.,.57,.52),bell((travel-4.)*1.7));
    vec3 base=paint(q);
    float grain=clamp(.95+3.6*(lum(base)-lum(blurPaint(q,3.34))),.34,1.33);
    float fleck=noiseAt(vec2(q.x*1.19,v*2.7));
    float dx=(x-idx)*20.98+fleck-.5;
    float beam=(1.-smoothstep(5.8,10.4,abs(dx)))*bell((v-11.4)*.087);
    float stain=bell((x-travel)*.88)*bell((v-13.)*.068);
    float line=bell((v-2.2)*.7)+.26*bell((v-18.)*.51);
    float power=grain*((.89*beam+.47*line*bell(dx*.08))*strength+.44*stain);
    // Beyond the polished strip the same panes spread across the runner.
    // The wool scatters more of the warm light than the metal edging.
    float penumbra=smoothstep(18.,68.,v);
    float spill=bell((v-38.)*.041);
    float grainEdge=noiseAt(vec2(q.x*.38,v*.81));
    // Adjacent bulbs crossfade. Resolve both soft edges instead of
    // assigning each floor fragment to the nearest bulb.
    float slot=clamp(floor(travel),0.,5.);
    float scatter=0.;
    for(int i=0;i<2;i++){
      float panel=slot+float(i);
      float gap=abs((x-panel)*20.98+2.*(grainEdge-.5));
      float distanceInTime=min(1.,abs(travel-panel));
      float slit=1.-smoothstep(4.7-penumbra*3.,12.9+penumbra*9.,gap);
      scatter+=slit*(.5+.5*cos(3.141593*distanceInTime));
    }
    float endFade=smoothstep(-1.,0.,travel)*(1.-smoothstep(6.,7.,travel));
    float field=bell((x-travel)*.74);
    float bounce=(.45*field*endFade+.73*scatter)*spill*grain;
    float cut=0.;
    for(int i=0;i<2;i++){
      vec2 d=q-feet[i];
      float depth=d.y+.345*d.x;
      float across=d.x-.45*depth;
      float shade=bell(across/(4.+.18*max(depth,0.)));
      cut=max(cut,shade*smoothstep(-2.,3.,depth)*(1.-smoothstep(6.,29.,depth)));
    }
    power=(power*endFade+bounce)*(1.-.96*cut);
    rgb=expose(base,tone,power*(.71+.54*fleck),.041);
    a=fade*smoothstep(-.9,2.1,v)*smoothstep(.001,.06,power);
  `,
}
