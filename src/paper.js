import * as T from 'three'

// A strip of paper curls across its width as it tumbles. The same vertices
// are projected onto the ground for a shadow that meets it at touchdown.
const vertex = `
  varying float height,facing;
  varying vec2 p, q;
  uniform vec3 origin, landing;
  uniform float time, speed, phase, param, width;
  void main(){
    p=uv;
    #ifdef TYPEWRITER
      // The lower edge stays in the carriage until the paper cue. The
      // roller advances in two steps, then the free edge catches the air.
      float elapsed=fract(time*speed+phase)/speed;
      float clock=elapsed>10.8 ? elapsed-1./speed : elapsed;
      float release=max(0.,clock);
      float feed=smoothstep(-.95,-.83,clock)*.58+smoothstep(-.72,-.61,clock)*.42;
      float turn=smoothstep(0.,.72,release);
      float s=min(1.,release/2.78);
      float draft=sin(3.14159*s);
      float wave=release*5.8;
      float stride=s+.052*draft*sin(wave);
      vec3 center=mix(origin,landing,stride);
      center.x+=draft*(9.+10.*sin(wave));
      center.z+=draft*11.*cos(.77*wave);
      center.y+=draft*(7.4+2.1*cos(1.8*wave));
      // Lift the trailing edge clear of the keys before tipping forward.
      center.y+=11.6*smoothstep(0.,.33,release)*(1.-smoothstep(.38,1.07,release));
      float yaw=.81+2.1*s+.55*draft*sin(wave*.61);
      float pitch=mix(1.82,.77*cos(.83*wave)*draft,turn);
      float bank=.72*sin(wave)*draft;
      float v=position.y+.5;
      float flex=.26*(1.-turn)+.54*draft*sin(wave+.9);
      float lean=pitch+flex*v;
      float lengthwise=width*(.45+.23*feed)*v;
      float up=lengthwise*sin(lean)-turn*width*.34*sin(pitch);
      float back=lengthwise*cos(lean)-turn*width*.34*cos(pitch);
      float across=position.x*width;
      float side=across*cos(bank)-up*sin(bank);
      float rise=across*sin(bank)+up*cos(bank)+width*.042*position.x*position.x;
      vec3 pos=center+vec3(side*cos(yaw)+back*sin(yaw),rise,back*cos(yaw)-side*sin(yaw));
      float bankLight=abs(cos(lean)*cos(bank));
    #elif defined(CASE_LETTER)
      // The long edge slides out of the gap above the green suitcase.
      // Keep it pinned there while the exposed flap catches the draft.
      float elapsed=fract(time*speed+phase)/speed;
      float clock=elapsed>11. ? elapsed-1./speed : elapsed;
      float reveal=.23*smoothstep(-1.46,-1.13,clock)+.77*smoothstep(-.78,0.,clock);
      float release=max(clock,0.);
      float along=max(0.,p.y+reveal-1.);
      p.y=1.-reveal+along;
      float freeEnd=smoothstep(0.,.46,release);
      float s=min(release/3.21,1.);
      float drift=smoothstep(0.,1.,s);
      float gust=sin(3.14159*s);
      float wave=release*5.6;
      float settle=max(0.,release-3.21);
      float recoil=sin(min(settle*13.,3.14159));
      vec3 center=mix(origin,landing,drift);
      center.x+=gust*(10.*sin(wave)-3.);
      center.z+=gust*12.*cos(.72*wave);
      center.y+=gust*(2.1*cos(2.*wave)-2.8)+.5*recoil;
      float yaw=.82+3.04*drift+.58*gust*sin(.67*wave);
      float bank=gust*1.43*sin(.8*wave-1.5)+.059*recoil;
      float pitch=mix(-.08-.5*along*reveal,1.15*gust*cos(.81*wave+.96),freeEnd);
      pitch+=gust*.26*sin(wave+3.*along)-.05*recoil;
      float across=width*position.x;
      float reach=.64*width*(along-.5*freeEnd);
      float back=reach*cos(pitch);
      float up=reach*sin(pitch)+width*position.x*position.x*(.052+.23*gust*sin(wave));
      float side=across*cos(bank)-up*sin(bank);
      float rise=across*sin(bank)+up*cos(bank);
      vec3 pos=center+vec3(side*cos(yaw)+back*sin(yaw),rise,back*cos(yaw)-side*sin(yaw));
      if(param<0.)pos+=vec3(.5,-.28,.54)*(1.+along*1.7);
      float bankLight=abs(cos(bank)*cos(pitch));
    #elif defined(TICKET)
      // Let the teeth pull the stock in two strokes. Until it tears,
      // the back edge stays inside the slot on the painted counter.
      float elapsed=fract(time*speed+phase)/speed;
      float clock=elapsed>12. ? elapsed-1./speed : elapsed;
      float feed=.56*smoothstep(-.65,-.46,clock)+.44*smoothstep(-.37,-.14,clock);
      float release=max(0.,clock);
      float s=min(1.,release/2.13);
      float freeEnd=smoothstep(0.,.42,release);
      float flutter=sin(3.14159*s);
      float wave=release*7.6;
      vec3 center=mix(origin,landing,s);
      center.x+=flutter*(7.3*sin(wave)-2.1);
      center.z+=flutter*6.9*cos(wave*.83);
      center.y+=flutter*(4.3+2.3*cos(1.31*wave));
      float yaw=.8+2.74*s+flutter*.53*sin(.64*wave);
      float bank=flutter*1.12*sin(wave+.6);
      float along=max(0.,p.x+feed-1.);
      float pitch=mix(.09-.44*along,.84*flutter*cos(wave+.2),freeEnd);
      pitch+=flutter*.47*sin(wave*.71+along*3.2);
      float lengthwise=width*(along-.5*freeEnd);
      float outward=lengthwise*cos(pitch);
      float lift=lengthwise*sin(pitch);
      float across=width*.54*position.y;
      float side=across*cos(bank)-lift*sin(bank);
      float rise=lift*cos(bank)+across*sin(bank)+width*.042*position.x*position.x;
      vec3 pos=center+vec3(side*sin(yaw)-outward*cos(yaw),rise,side*cos(yaw)+outward*sin(yaw));
      if(param<0.) {
        // Light from the lamp directly above the roll.
        pos.x-=.24+.64*along;
        pos.y-=.19+.79*along;
        pos.z+=.31+.74*along;
      }
      float bankLight=abs(cos(pitch)*cos(bank));
    #else
    float age=fract(time*speed+phase);
    float seconds=age/speed;
    float duration=clamp(1.1+.188*sqrt(origin.y),1.75,4.4);
    float s=min(1.,seconds/duration);
    float flying=1.-smoothstep(.79,1.,s);
    float cycle=seconds*5.8+phase*19.;
    float flutter=sin(3.14159*s);
    float drift=s+.045*flutter*sin(cycle);
    vec3 center=mix(origin,landing,drift);
    center.x+=flutter*width*.84*sin(cycle);
    center.z+=flutter*width*.76*cos(cycle*.77);
    center.y=mix(origin.y,landing.y,s*(1.-.33*(1.-s)))+flutter*width*.14*cos(2.*cycle);
    float pitch=flying*(.56*sin(cycle*.78)+.32);
    float bank=flying*(.81*cos(cycle)+.18);
    float yaw=phase*19.+s*2.1+.52*cos(cycle*.54)*flying;
    float x=position.x*width;
    float z=position.y*width*.68;
    float bend=width*(.12*cos(cycle+position.x*4.)*flying+.038*position.x*position.x);
    float y=bend+z*sin(pitch)+x*sin(bank);
    x*=cos(bank);
    z*=cos(pitch);
    vec3 pos=center+vec3(x*cos(yaw)+z*sin(yaw),y,z*cos(yaw)-x*sin(yaw));
    #ifdef MAIL_SLOT
      // The folded edge stays on the lip while the free end sags out.
      // As the crease opens give the whole sheet back to the draft.
      float feed=smoothstep(0.,.31,seconds);
      float reach=(position.x+.5)*feed;
      // Reveal the leading edge first so the seal slides out at full size.
      p.x=1.-feed+reach;
      float seam=-position.y*5.58;
      vec3 lip=origin+vec3(seam,0.,seam);
      vec3 tip=vec3(-8.7,-2.1-4.3*reach,8.7)*reach;
      pos=mix(lip+tip,pos,smoothstep(.25,.64,seconds));
    #endif
    float bankLight=cos(bank)*cos(pitch);
    #endif
    pos.y=max(pos.y,.19);
    height=pos.y;
    if(param>0.) {
      pos.x+=pos.y*.19;
      pos.y=.05;
    }
    q=vec2(pos.x+512.,pos.z*.425+700.-.905*pos.y);
    facing=bankLight;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
  }
`
export function flyingLetter(patch, from, to, height, width, period, phase, feed = null) {
  const ground = ([x, y], h) => new T.Vector3(x - 512, h, (y - 700) / 0.425)
  // The sill and the suitcase catch a short shadow before release.
  // Only the ground projection uses the floor stencil.
  const segments = { case: [10, 12], ticket: [16, 4], roller: [4, 12] }[feed] ?? [12, 1]
  const layers = feed === 'ticket' || feed === 'case' ? [1, -1, 0] : [1, 0]
  for (const shadow of layers) {
    const mesh = patch('letter', [0, 0, 1, 0, 1, 1, 0, 1], 0xffedc9, 1, 1 / period, shadow, phase)
    mesh.geometry.dispose()
    mesh.geometry = new T.PlaneGeometry(1, 1, ...segments)
    mesh.frustumCulled = false
    if (feed === 'case') mesh.material.defines.CASE_LETTER = 1
    if (feed === 'ticket') mesh.material.defines.TICKET = 1
    if (feed === 'roller') mesh.material.defines.TYPEWRITER = 1
    if (feed === 'slot') mesh.material.defines.MAIL_SLOT = 1
    mesh.material.vertexShader = vertex
    Object.assign(mesh.material.uniforms, {
      origin: { value: ground(from, height) },
      landing: { value: ground(to, 0.2) },
      width: { value: width },
    })
  }
}
