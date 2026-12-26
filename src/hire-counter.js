import { Vector3 } from 'three'
import { cos, sin } from './navigation.js'

// The worktop is the horizontal cut in foreground.js. Store the projected
// point on it and the height above it, for both the shadow and the image.
export function hireCounter(scene, patch) {
  const boot = scene.getObjectByName('Rental no. 26')
  if (!boot) return
  const hands = boot.parent.getObjectsByProperty('name', 'Fingers').slice(0, 2)
  const desk = patch('hireDesk', [205, 170, 418, 252, 418, 277, 205, 195], 0xffffff, 1, 1, 0, 0)
  const points = Array.from({ length: 5 }, () => new Vector3(-500, -500, 0))
  desk.material.uniforms.hirePoints = { value: points }
  const local = new Vector3()
  function project(index, joint, x, y) {
    joint.localToWorld(local.set(x, y, 0))
    points[index].set(local.x + 512, 700 + sin * local.z - cos * 44.5, local.y - 44.5)
  }
  return () => {
    project(0, boot, -9.6, 0.75)
    project(1, boot, 9.8, 1.1)
    project(2, boot, -5, 15)
    for (let i = 0; i < hands.length; i++) project(3 + i, hands[i], 0, -2)
  }
}

export const hireDesk = `
  vec3 heel=hirePoints[0], toe=hirePoints[1], collar=hirePoints[2];
  float depth=q.y-.386*q.x;
  float top=smoothstep(91.2,92.7,depth)*(1.-smoothstep(109.2,110.9,depth));
  top*=smoothstep(211.,222.,q.x)*(1.-smoothstep(399.,412.,q.x));
  // The standing cards and the till sit above the light.
  top*=smoothstep(3.9,5.6,length((q-vec2(353.,230.))*vec2(.86,.81)));
  top*=1.-smoothstep(387.,390.,q.x)*(1.-smoothstep(100.,103.,depth));
  // Keep the little brass desk set and the upright on its left in front.
  vec2 brass=q-vec2(303.4,215.6);
  top*=smoothstep(2.8,3.9,length(vec2(max(0.,abs(brass.x)-3.6),brass.y-.13*brass.x)));
  top*=max(smoothstep(.24,.67,abs(q.x-298.4)),smoothstep(216.,217.,q.y));
  float height=.5*(heel.z+toe.z);
  float nearDesk=1.-smoothstep(15.,32.,height);
  float shade=0.;
  // Rose light from the drawers falls across both wrists.
  for(int i=3;i<5;i++){
    vec3 palm=hirePoints[i];
    vec2 v=q-palm.xy-vec2(-.22,.28)*palm.z;
    shade+=bell(length(v*vec2(.85,1.45))/(6.+.21*max(0.,palm.z)))*.29*(1.-smoothstep(13.,36.,palm.z));
  }
  vec2 span=toe.xy-heel.xy;
  float d2=max(.01,dot(span,span));
  vec2 d=q-heel.xy-vec2(-.22,.28)*height;
  float u=clamp(dot(d,span)/d2,0.,1.);
  shade+=nearDesk*.53*bell(length(d-span*u)/(1.6+.27*max(0.,height)));
  rgb=paint(q)*vec3(.28,.18,.36);
  a=min(.8,shade)*top;
  // The brushed surface holds a short, broken reflection in the varnish.
  // Mirror each end of the blade, the sole above it and the pale cuff.
  float fleck=noiseAt(q*vec2(1.1,3.8))-.5;
  vec2 glint=q+fleck*vec2(.66,1.52);
  vec2 left=heel.xy+vec2(0.,heel.z*.905);
  vec2 right=toe.xy+vec2(0.,toe.z*.905);
  vec2 edge=right-left;
  float along=clamp(dot(glint-left,edge)/max(.01,dot(edge,edge)),0.,1.);
  vec2 delta=glint-left-along*edge;
  float steel=bell(length(delta*vec2(.69,1.))*.87);
  float sole=bell(length((delta-vec2(0.,2.55))*vec2(.54,1.))*.69);
  vec2 ankle=collar.xy+vec2(0.,.905*collar.z);
  vec2 seam=ankle-left;
  vec2 offset=glint-left;
  float rise=clamp(dot(offset,seam)/max(.01,dot(seam,seam)),.39,1.);
  float suede=bell(length(offset-rise*seam)*.192)+.77*bell(length((delta-vec2(0.,5.5))*vec2(.76,1.))*.38);
  float wash=top*nearDesk*(.77+.34*fleck)*(1.-smoothstep(7.,17.,height));
  float sheen=wash*clamp(.47*steel+.59*sole+.42*suede,0.,.8);
  vec3 ghost=mix(vec3(1.,.77,.69),vec3(.21,.12,.18),sole);
  ghost=mix(ghost,vec3(.71,.73,.84),steel);
  float cover=a*(1.-sheen)+sheen;
  rgb=mix(rgb,ghost,sheen/max(cover,.0001));
  a=cover;
`
