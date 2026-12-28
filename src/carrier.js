import { pulse, ringTimes } from './cues.js'

// A double ring on the first line and a reply from the other end of the
// corridor. The ringer lifts the receiver a fraction against its cradle.
// Read the sound clock directly so a skipped frame cannot lose a strike.
export function phoneRelay({ patch, rect, lamp }, line) {
  const [x, y] = line ? [467, 218.5] : [225, 144]
  const start = ringTimes[2 * line], repeat = ringTimes[2 * line + 1]
  let power = 0
  const handset = patch('handset', rect(x - 4, y, 36, 22), 0xffbd66, 1, 0, 0, line)
  const uniforms = handset.material.uniforms
  const pool = patch('spill', rect(x - 6, y + 61, 82, 37, 11), 0xffbc59, 0)
  lamp(x, y, 52, 0xffbc59, .69, () => power)
  return (t, contact, reduced) => {
    const clock = t % 18
    const age = clock - (clock >= repeat ? repeat : start)
    const live = !reduced && age >= 0 && age < .76
    power = live ? pulse(age, 0, .44) : 0
    const decay = live ? Math.exp(-4 * age) : 0
    uniforms.param.value = power
    uniforms.speed.value = decay * (Math.sin(age * 65) + .32 * Math.sin(age * 109))
    pool.visible = power > 0
    pool.material.uniforms.amount.value = .29 * power
  }
}

// Brass radio badge, recessed glass and a separate peak telltale.
// The two boards share a face, but the housings sit at different heights.
export const airMeter = `
    vec2 v=p*vec2(54.,14.)-vec2(12.,7.);
    float level=clamp(param,0.,1.);
    vec3 base=paint(q);
    vec3 red=vec3(1.,.194,.064);
    vec3 amber=vec3(1.,.54,.22);
    float lens=length(v*vec2(1.,1.06));
    float ridges=bell((lens-3.39)*2.5)+bell((lens-2.07)*2.92);
    float light=bell(lens*.77)+.42*ridges;
    float x=(v.x-8.21)/2.;
    float i=clamp(floor(x),0.,14.);
    float lit=clamp(15.*level-i,0.,1.);
    float mark=step(abs(i-floor(14.*phase)),.1);
    float dx=x-i-.5;
    float d=v.y-.37;
    float slot=(1.-smoothstep(.21,.45,abs(dx)))*(1.-smoothstep(.99,1.91,abs(d)));
    float tube=bell(dx*3.1)*bell(d*.95);
    float recess=(1.-smoothstep(14.8,16.,abs(v.x-23.21)))*bell(d*.37);
    float power=max(lit,.78*mark);
    vec3 lamp=mix(amber,red,smoothstep(6.,11.,i));
    rgb=base*(1.-.64*recess)+red*(.19+.32*level)*bell(lens*.153);
    rgb+=light*mix(red,amber,.5)*(.79+.81*level);
    rgb+=slot*(.1*red+power*lamp*.91)+tube*power*mix(vec3(1.,.8,.49),red,smoothstep(6.,12.,i))*.53;
    rgb+=recess*power*red*.19;
    rgb+=bell((d+2.65)*2.)*recess*vec3(.38,.21,.135);
    a=fade;
`

export const handset = `
    vec2 v=q-mix(vec2(225.,144.),vec2(467.,218.5),phase);
    // The handset runs diagonally along the left of the keypad. Hold
    // the keys, the cabinet and its feet fixed as the cord takes up slack.
    float x=v.x+.86*v.y+7.9;
    float tip=length((v-vec2(-8.8,.81))/vec2(2.34,1.81));
    float rest=length((v-vec2(-4.1,-5.11))/vec2(3.52,1.75));
    float grip=min(min(tip,rest),max(abs(x)*.43,abs(v.y+2.33)*.263));
    float wire=bell((v.x+12.6)*.27)*bell((v.y-3.44)*.39);
    float handle=1.-smoothstep(.76,1.28,grip);
    vec2 shift=handle*vec2(-.76,1.34)*speed+wire*vec2(.71,.5)*speed;
    vec3 base=paint(q+shift);
    float shade=bell((x-2.27)*.98)*bell((v.y+2.)*.29);
    vec3 bronze=vec3(.98,.51,.21);
    float reflection=bell((x+.79)*1.25)*handle*(.58+.41*speed);
    vec2 cell=vec2(v.x-3.98,v.y-3.09+.51*(v.x-3.98));
    float lens=length(cell*vec2(.78,1.14));
    float shine=bell(lens*.34)+.27*bell(lens*.14);
    float edge=bell((v.y-6.3-.24*v.x)*1.8)*bell((v.x+4.)*.19);
    rgb=base*(1.-.48*shade*abs(speed))+bronze*(.4*reflection+.36*edge)*param;
    // A dark inset lens and its rolled brass rim remain between rings.
    float seat=1.-smoothstep(.88,1.24,lens);
    vec3 inset=vec3(.174,.056,.022)+bronze*bell((lens-.87)*6.)*(.42-.26*cell.y);
    inset+=vec3(.31,.27,.18)*bell(length(cell+vec2(.22,.29))*4.);
    rgb=mix(rgb,inset,seat);
    rgb+=bronze*param*(.51*shine+.28*bell((v.x+3.)*.11)*bell((v.y+1.)*.18));
    rgb+=vec3(1.,.91,.65)*bell(lens*1.34)*param*1.43;
    a=fade*(1.-smoothstep(13.,20.,length(v)));
`

export const booth = `
    // One continuous crossing behind the two panes. Keep the original
    // pace, with the shoulder turning out of phase with the head.
    float walk=mod(t,21.)-3.;
    float x=303.+walk*26.;
    float gait=walk*5.1;
    float dx=q.x-x;
    float y=q.y-134.-(x-327.)*.312-.86*sin(gait*2.);
    vec2 skull=vec2(dx+.14*y,y+.06*dx);
    float hair=length((skull+vec2(1.4,2.2))/vec2(7.35,6.94));
    float crown=length((skull+vec2(1.6,6.1))/vec2(5.48,3.62));
    hair=min(hair,crown);
    float brow=6.4-.045*pow(max(0.,-skull.y-1.),2.)-.62*bell((skull.y+.58)*1.98);
    float nose=7.64-abs(skull.y-2.08)*1.07-.58*(skull.y-2.08);
    float mouth=5.7+.68*bell((skull.y-4.52)*2.6)+.39*bell((skull.y-5.5)*2.);
    float cheek=skull.y<-.62?brow:max(nose,mouth);
    float chin=length((skull-vec2(3.54,7.1))/vec2(2.06,2.25));
    float face=max(1.+.2*(skull.x-cheek),length(skull/vec2(9.,8.4)));
    face=min(face,chin);
    float neck=length(vec2((dx+3.3)/4.35,(y-10.)/8.));
    float roll=1.47*sin(gait);
    float coat=length(vec2((dx+4.4+roll*.4+.1*y)/13.8,(y-32.)/19.6));
    float collar=length(vec2((dx+5.35)/8.32,(y-14.8-.21*dx)/3.37));
    float arm=length(vec2((dx+9.+roll+.43*sin(gait)*(y-19.))/5.81,(y-30.)/14.2));
    float body=min(min(arm,coat),collar);
    float shell=min(min(body,neck),min(face,hair));
    float ear=length((skull+vec2(2.65,.09))/vec2(3.28,4.15));
    vec3 base=paint(q);
    vec3 glow=vec3(.28,.65,.77);
    float rim=bell((shell-.94)*11.);
    float outline=smoothstep(-4.,7.,dx);
    vec3 figure=vec3(.041,.046,.059)+glow*rim*(.046+.27*outline);
    float skin=smoothstep(-1.,5.5,skull.x)*(1.-smoothstep(.83,1.05,face));
    figure+=vec3(.23,.123,.068)*skin*(.48+.52*smoothstep(-5.,-.1,skull.y));
    figure*=1.-.65*bell((skull.x-4.21)*.94)*bell((skull.y+.62)*2.);
    figure+=vec3(.078,.119,.129)*bell((arm-.85)*8.)*smoothstep(15.,24.,y);
    figure+=vec3(.18,.11,.069)*bell((y-14.52-.19*dx)*1.66)*smoothstep(-7.,2.,dx);
    // The pivot sits at the temple. A leather headband rolls back
    // over the crown and a loose lead runs into the jacket.
    float mask=1.-smoothstep(.94,1.09,shell);
    if(abs(dx)<19. && y<29.){
      vec2 cup=skull+vec2(2.65,.09);
      float headband=cup.x+.18*cup.y-.029*cup.y*cup.y;
      float strap=(1.-smoothstep(.61,1.11,abs(headband)))*smoothstep(1.,3.,-cup.y);
      vec3 brass=vec3(.91,.56,.22);
      float brush=softNoise(3.1*skull);
      figure=mix(figure,vec3(.18,.093,.051)+glow*.27*bell((headband-.58)*2.9),strap);
      float arc=bell((ear-1.04)*8.);
      float leather=1.-smoothstep(.94,1.17,ear);
      figure=mix(figure,vec3(.029,.025,.031)+glow*.18*arc,leather);
      float cap=length(cup*vec2(1.12,.96));
      float shine=.61-.32*cup.y+.15*cup.x;
      figure+=brass*(.65+.35*brush)*clamp(shine,.21,1.)*bell((cap-2.46)*2.55);
      figure+=vec3(.24,.096,.035)*(1.-smoothstep(1.69,2.23,cap));
      figure+=glow*.51*bell(length(cup+vec2(.39,.61))*1.68);
      float hang=cup.y-3.;
      float cord=cup.x+.056*hang+1.03*sin(.28*hang)+.054*hang*roll;
      float lead=smoothstep(2.51,3.67,cup.y)*(1.-smoothstep(20.,24.,cup.y));
      mask=max(mask,lead*bell(cord*1.64));
      figure*=1.-lead*.93*bell(cord*1.86);
      figure+=glow*.32*lead*bell((cord-.38)*3.4);
      // Wire spectacles catch the light from the rack as he passes it.
      vec2 lens=skull-vec2(4.85,-.59);
      float wire=length(lens*vec2(1.38,1.))-1.98;
      float temple=bell((lens.y+.1*lens.x+.31)*2.72)*smoothstep(.1,1.21,skull.x)*(1.-smoothstep(3.41,4.27,skull.x));
      figure+=vec3(.19,.073,.045)*bell(length(lens-vec2(-.7,3.1))*.52);
      figure*=1.-.68*bell((lens.y+1.5+.24*lens.x)*1.95)*bell((lens.x+.83)*.66);
      figure+=brass*(.32*bell(wire*3.33)+.24*temple);
      figure+=glow*(.22+.45*param)*bell(length(lens-vec2(.55,-1.46))*1.46);
    }
    // The rack and the speaker sit behind the crossing, the glancing
    // light of the corridor and the two vertical joins in front.
    vec2 driver=q-vec2(436.2,164.6);
    float cone=length(vec2(driver.x+.32*driver.y,.74*driver.y));
    float thrum=param*(.32*sin(t*37.)+.58);
    vec2 rack=q-vec2(412.,157.);
    float rows=bell((rack.y+.5*rack.x-1.1)*1.29);
    float bulbs=bell((fract((rack.x+.2)/2.68)-.5)*3.5)*rows*(1.-smoothstep(4.,6.,abs(rack.x)));
    base+=vec3(1.,.49,.16)*bulbs*step(rack.x,10.*param-5.)*.88;
    base+=glow*(.065+.14*thrum)*bell((cone-5.5-.48*thrum)*1.52);
    float beam=bell((q.x+.34*q.y-438.)*.053);
    float joint=bell((q.x-334.5)*.97)+bell((q.x-417.15)*1.03);
    float lint=softNoise(q*vec2(2.4,.56));
    rgb=mix(base,figure,.99*mask)+glow*(.017+.088*beam+.087*joint+.027*bell((p.y-.96)*19.))*(.76+.48*lint);
    a=fade;
`

// A ray from the studio falls left across the runner. Project each
// surface back to the wall, including the wide post and two thin joins.
export const boothLight = `
  // The Foley door stands ajar. Project the two jambs across the
  // marble and runner, broadening the penumbra away from the sill.
  float foleyLight(vec2 foot,float height){
    float depth=foot.y-258.5-.312*(foot.x-522.);
    float x=foot.x-532.+.85*depth;
    float penumbra=.52+.086*max(0.,depth);
    float reach=depth+.36*height;
    float beam=1.-smoothstep(-penumbra,penumbra,abs(x)-9.9-.13*depth);
    return beam*smoothstep(-.4,1.,depth)*(1.-smoothstep(14.,72.,reach));
  }
  float boothLight(vec2 foot,float height){
    float depth=foot.y-213.-.312*(foot.x-330.);
    float x=foot.x+.94*depth;
    float rise=depth+.35*height;
    float span=max(min(x-330.,391.-x),min(x-403.,454.-x));
    float edge=smoothstep(-7.,6.,span);
    float joint=min(abs(x-334.5),abs(x-417.15));
    float clear=.63+.37*smoothstep(.7,3.9,joint);
    float light=smoothstep(8.,22.,rise)*(1.-smoothstep(32.,49.,rise));
    return light*edge*clear*mix(.58,1.,smoothstep(365.,430.,x));
  }
`

export const boothCarpet = `
    float light=boothLight(q,0.);
    vec2 d=q-contactPoint;
    float along=d.y-.312*d.x;
    float lateral=d.x+.94*along;
    float shadow=(1.-smoothstep(5.,15.,abs(lateral)))*smoothstep(-4.,3.,along)
      *(1.-smoothstep(17.,36.,along));
    vec3 wool=paint(q);
    float nap=.74+.43*softNoise(q*vec2(3.1,5.6));
    rgb=expose(wool,tint,1.62*nap,.078);
    a=fade*light*(1.-.86*shadow);
    float gold=foleyLight(q,0.);
    if(gold>0.){
      float depth=q.y-258.5-.312*(q.x-522.);
      float stone=1.-smoothstep(17.,20.,depth);
      float cut=1.-smoothstep(4.,10.+.13*max(0.,along),abs(d.x+.85*along));
      float shade=cut*smoothstep(-4.,4.,along)*(1.-smoothstep(27.,49.,along));
      vec3 amber=vec3(1.,.49,.21);
      rgb=expose(wool,amber,(1.72+.31*stone)*nap,.11+.12*stone);
      a=fade*gold*(1.-.95*shade);
    }
`
