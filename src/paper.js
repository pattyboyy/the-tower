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
      float seam=-position.y*5.58;
      vec3 lip=origin+vec3(seam,0.,seam);
      vec3 tip=vec3(-8.7,-2.1-4.3*reach,8.7)*reach;
      pos=mix(lip+tip,pos,smoothstep(.25,.64,seconds));
    #endif
    pos.y=max(pos.y,.19);
    height=pos.y;
    if(param>0.) {
      pos.x+=pos.y*.19;
      pos.y=.05;
    }
    q=vec2(pos.x+512.,pos.z*.425+700.-.905*pos.y);
    facing=cos(bank)*cos(pitch);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
  }
`
export function flyingLetter(patch, from, to, height, width, period, phase, fromSlot = false) {
  const ground = ([x, y], h) => new T.Vector3(x - 512, h, (y - 700) / 0.425)
  for (const shadow of [1, 0]) {
    const mesh = patch('letter', [0, 0, 1, 0, 1, 1, 0, 1], 0xffedc9, 1, 1 / period, shadow, phase)
    mesh.geometry.dispose()
    mesh.geometry = new T.PlaneGeometry(1, 1, 12, 1)
    mesh.frustumCulled = false
    mesh.material.vertexShader = fromSlot ? '#define MAIL_SLOT\n' + vertex : vertex
    Object.assign(mesh.material.uniforms, {
      origin: { value: ground(from, height) },
      landing: { value: ground(to, 0.2) },
      width: { value: width },
    })
  }
}
