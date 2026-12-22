import * as T from 'three'
import { sin } from './navigation.js'

// A single static enamel dial. Only the needle, lever and hardwood key
// move, and they all take their time from the same decision.
function enamel() {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext?.('2d')
  if (!ctx?.fillText) return null
  ctx.translate(256, 256)
  ctx.fillStyle = '#e4c99b'
  ctx.fillRect(-256, -256, 512, 512)
  const arc = (radius, a, b, color, width) => {
    ctx.beginPath()
    ctx.arc(0, 0, radius, a - Math.PI / 2, b - Math.PI / 2)
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.stroke()
  }
  arc(227, -2.4, 2.4, '#4f301d', 3)
  arc(206, -1.85, -1.38, '#58898c', 27)
  arc(206, -0.44, 0.1, '#677649', 27)
  arc(206, 1.25, 2.37, '#af3727', 29)
  for (let i = -24; i <= 24; i++) {
    ctx.save()
    ctx.rotate(i * 0.098)
    ctx.fillStyle = '#241b13'
    ctx.fillRect(i % 4 ? -2 : -5, -221, i % 4 ? 4 : 10, i % 4 ? 19 : 40)
    ctx.restore()
  }
  ctx.textAlign = 'center'
  for (const [name, angle] of [
    ['SUMMER', -1.63],
    ['WINTER', -0.17],
    ['GALA', 1.04],
  ]) {
    ctx.save()
    ctx.rotate(angle)
    ctx.fillStyle = name === 'GALA' ? '#8e2718' : '#28201a'
    ctx.font = 'bold 34px Georgia'
    ctx.fillText(name, 0, -130, 159)
    ctx.restore()
  }
  ctx.fillStyle = '#783920'
  ctx.font = 'bold 27px Georgia'
  ctx.fillText('600', 0, 118)
  arc(132, 2.62, 3.66, '#93482c', 4)
  const texture = new T.CanvasTexture(canvas)
  texture.flipY = false
  return texture
}

// Entering a room with a recorded decision shows its final state immediately.
// Start a one-shot only when the order changes in front of the player.
export function boilerWorks(fx, leaks) {
  const { patch, rect } = fx
  const plate = patch('relief', rect(592, 580, 66, 55), 0xffd490, 1, 0, 0, 0)
  const material = plate.material
  const dial = enamel()
  if (dial) {
    // The room's material disposal also owns its map.
    material.map = dial
    material.uniforms.enamelMap = { value: dial }
    material.fragmentShader = '#define ENAMEL\nuniform sampler2D enamelMap;\n' + material.fragmentShader
  }
  const key = patch('hardwood', rect(581, 593.32, 26, 26), 0xffce78, 1, 0, 0, 0)
  const vent = patch('vapor', rect(605, 542, 67, 102), 0xfff3d5, 0, 1.76, 0.57, 0)
  const leakLevels = leaks.map((m) => [m.material.uniforms.amount, m.material.uniforms.amount.value])
  const u = material.uniforms
  const b = key.material.uniforms
  let old,
    start = -Infinity,
    seen = false
  return (choice, t, quiet) => {
    if (quiet || !seen || t < start) start = -Infinity
    else if (choice !== old) start = t
    seen = true
    old = choice
    const struck = choice === 'struck',
      winter = choice === 'tenants'
    const release = struck || winter
    const age = Math.min(t - start, 12)
    const ease = Math.min(1, age / 1.25)
    const turn = ease * ease * (3 - 2 * ease)
    const travel = winter ? turn : age === 12 ? 1 : 1 - Math.exp(-0.79 * age)
    const angle = 1.596 - (release ? (winter ? 1.766 : 3.736) * travel : 0)
    u.param.value = angle + (quiet ? 0 : 0.014 * Math.sin(35 * t) * (release ? 1 - travel : 1))
    const lift = 1 - Math.exp(-9 * age) * (Math.cos(15 * age) + 0.6 * Math.sin(15 * age))
    u.phase.value = struck ? 0.48 * lift : winter ? 0.098 * turn + 0.156 * Math.sin(Math.PI * turn) : 0
    u.speed.value = choice === 'kept' ? Math.min(1, age * 1.7) : 0

    // The leading edge clears the handle before the first impact. Project
    // the vertical displacement through the same ground plane as the room.
    let x = 0,
      y = 0,
      spin = 0,
      roll = 0,
      fly = 0
    if (struck) {
      fly = Math.min(age / 0.49, 1)
      const rebound = Math.max(0, age - 0.49)
      const skid = 1 - Math.exp(-5 * rebound)
      x = -20 * fly - 13 * skid
      y = 69.6 * fly * fly - 4 * fly - Math.abs(Math.sin(13 * rebound)) * 14 * Math.exp(-6 * rebound)
      spin = 5.96 * fly + 0.17 * skid
    } else if (winter) {
      roll = Math.max(0, Math.min(1, (turn - 0.18) / 0.64))
      x = -8 * Math.sin(Math.PI * turn)
      spin = -0.04 * roll
    }
    key.position.set(x, 0, y / sin)
    b.speed.value = spin
    b.param.value = fly
    b.phase.value = roll
    const breath = release ? Math.min(1, age * 7) * Math.max(0, 1 - age / 3.55) ** 2 : 0
    vent.visible = breath > 0
    vent.material.uniforms.amount.value = breath * (struck ? 2.5 : 1.05)
    for (const [level, initial] of leakLevels)
      level.value = initial * (release ? 1 - (struck ? 1 : 0.55) * Math.min(1, travel * 1.1) : 1)
  }
}

export const stokerFragments = {
  relief: `
    vec2 v=q-vec2(599.1,572.14);
    v.y=(v.y+.068*v.x)*1.12;
    float r=length(v),aa=max(.085,fwidth(r)*.78);
    float grit=noiseAt(q*4.5);
    float edge=atan(v.x,-v.y);
    float heat=.58+.32*dot(v,vec2(-.86,.5))/max(1.,r)+.18*grit;
    vec3 brass=vec3(.94,.586,.249)*heat;
    vec3 base=paint(q);
    vec3 steel=vec3(.17,.138,.104);
    rgb=base*(1.-.66*(1.-smoothstep(11.,15.,length(v-vec2(.42,1.36)))));
    float band=.23+.72*bell((r-11.61)*2.34)+.37*bell((r-10.23)*2.35);
    vec3 rim=brass*band+vec3(.51,.37,.2)*bell((r-11.64)*3.)*bell((edge+1.03)*2.63);
    float pin=length(vec2(r-10.97,fract(edge*1.27324+.5)-.5)*vec2(1.,7.8));
    rim*=1.-.76*bell(pin*1.88);
    rgb=mix(rgb,rim,1.-smoothstep(12.2-aa,12.2+aa,r));
    vec3 paper=vec3(.88,.76,.53);
    #ifdef ENAMEL
      paper=texture2D(enamelMap,.5+v/19.3).rgb;
    #endif
    paper*=.86+.085*grit-.25*smoothstep(7.,9.46,r)+.071*softNoise(.74*q);
    vec2 dir=vec2(sin(param),-cos(param));
    vec2 axis=vec2(dot(v,dir),dot(v,vec2(-dir.y,dir.x)));
    float hand=max(abs(axis.y)-(.61-axis.x*.049),abs(axis.x-2.64)-5.94);
    paper*=1.-.38*bell((axis.y-.49)*1.92)*(1.-smoothstep(8.,9.,axis.x))*smoothstep(-3.,0.,axis.x);
    paper=mix(paper,vec3(.54,.062,.031),1.-smoothstep(-.13,aa,hand));
    paper=mix(paper,steel+brass*.47*bell((r-.59)*3.6),1.-smoothstep(.96,1.34,r));
    paper+=vec3(.094,.136,.158)*bell((v.x+.44*v.y+4.3)*.62);
    rgb=mix(rgb,paper,1.-smoothstep(9.31-aa,9.31+aa,r));
    float tab=max(abs(v.x-10.15)-2.19,abs(v.y-.12)-.88);
    rgb=mix(rgb,brass*1.19,1.-smoothstep(-.15,.22,tab));
    // Two pencil initials, traced onto a worn metal slip by the stop.
    vec2 tag=v-vec2(14.64,2.76);
    tag.x+=tag.y*.16;
    tag.y-=tag.x*.05;
    float slip=max(abs(tag.x)-3.74,abs(tag.y)-2.04);
    if(speed<=0.)slip=20.;
    float written=1.-smoothstep(6.6*speed-3.8,6.6*speed-3.2,tag.x);
    float e=max(abs(tag.x+2.47)-.14,abs(tag.y)-1.16);
    e=min(e,max(abs(tag.x+1.79)-.79,min(abs(abs(tag.y)-1.13),abs(tag.y))-.13));
    float vee=max(abs(abs(tag.x-1.06)-.46+.39*tag.y)-.154,abs(tag.y)-1.22);
    float dots=length(vec2(abs(tag.x-1.1)-1.47,tag.y-1.04))-.185;
    float marks=1.-smoothstep(-.105,.107,min(e,min(vee,dots)));
    vec3 ticket=vec3(.81,.64,.4)*(.8+.25*grit-.21*smoothstep(-.41,.01,slip));
    ticket*=1.-.58*bell(length(tag+vec2(3.16,1.44))*3.);
    rgb=mix(rgb,mix(ticket,vec3(.352,.062,.033),written*marks),1.-smoothstep(-.1,.12,slip));
    // A painted counterweight at the end of the pivoting arm.
    vec2 d=q-vec2(599.,588.6);
    vec2 arm=vec2(-d.x*cos(phase)-d.y*sin(phase),d.y*cos(phase)-d.x*sin(phase));
    float bar=max(abs(arm.x-10.)-11.,abs(arm.y)-1.22+.017*arm.x);
    float cap=max(abs(arm.x-19.84)-4.31,abs(arm.y)-1.76);
    vec3 enamel=vec3(.46,.137,.066)*(.78-.24*arm.y+.23*grit+.24*softNoise(q*1.7));
    float hub=length(d);
    float tool=min(min(bar,cap),hub-2.56);
    rgb*=1.-.55*bell((tool-.6)*.8);
    vec3 rod=mix(steel+brass*bell((arm.y+.8)*3.1),enamel,1.-smoothstep(-.22,.22,cap));
    rod=mix(rod,brass*(.26+.68*bell((hub-1.81)*3.)),1.-smoothstep(2.3,2.61,hub));
    float ribs=bell((fract(arm.x*1.4)-.5)*5.)*smoothstep(16.1,16.7,arm.x)*(1.-smoothstep(22.5,23.2,arm.x));
    rod*=1.-.28*ribs;
    rod+=brass*.58*bell((arm.x-16.1)*3.8)*bell(arm.y*.69);
    float ledge=max(abs(d.x+17.)-8.,abs(d.y-7.28)-1.21);
    rgb=mix(rgb,steel+brass*.46*bell((d.y-6.41)*2.),1.-smoothstep(-.21,.19,ledge));
    rgb=mix(rgb,rod,1.-smoothstep(-.17,.21,tool));
    float mask=min(min(r-12.8,slip),min(ledge,tool));
    a=fade*(1.-smoothstep(.29,2.3,mask));
  `,
  hardwood: `
    vec2 v=c*13.;
    vec2 d=mat2(cos(speed),-sin(speed),sin(speed),cos(speed))*v;
    // Quarter turn about the long edge reveals the polished adjacent face.
    float tilt=phase*1.570796;
    float seam=2.24-(4.91+.206*d.x)*cos(tilt);
    float top=seam-7.11*sin(tilt);
    float bevel=abs(d.x)-7.06;
    float shape=max(bevel,max(top-d.y,d.y-2.24));
    float grain=softNoise(vec2(d.x*.32,d.y*3.71+.24*sin(.73*d.x)));
    float side=smoothstep(4.66,4.93,d.x);
    vec3 walnut=mix(vec3(.55,.21,.061),vec3(.96,.55,.216),grain);
    walnut*=.58+.13*noiseAt(d*3.)+.48*bell((d.y-top-.26)*2.27)-.31*side;
    walnut+=vec3(.35,.24,.13)*bell((d.x-4.82)*4.);
    float polished=1.-smoothstep(seam-.1,seam+.1,d.y);
    walnut+=polished*(vec3(.11,.074,.042)+vec3(.18,.12,.069)*bell((d.y-top-1.32)*.93));
    walnut+=vec3(.24,.13,.042)*bell((d.y-seam)*3.)*sin(2.*tilt);
    float shade=bell((v.y-2.62+.12*param*v.x)*.92)*bell(v.x*.117)*(1.-.93*sin(3.14159*param));
    rgb=mix(vec3(.035,.018,.012),walnut,1.-smoothstep(-.19,.21,shape));
    a=max(.72*shade,1.-smoothstep(-.14,.26,shape));
  `,
}
