import { Vector2, Vector3 } from 'three'
import { cos, sin } from './navigation.js'

// Low light from the tall window reaches the books between the stacks.
// The wider pane is strong enough to light the moving coat.
export function stackLight(scene, { patch, windowLight }) {
  // Follow the panes diagonally, then narrow to just the lower rails.
  const outline = [107, 660, 262, 594, 262, 729, 202, 755, 221, 854, 180, 854, 162, 773, 107, 797]
  const mesh = patch('bookSpines', outline, 0xffb95e, 0.94, 1, 0, 0)
  const points = Array.from({ length: 7 }, () => new Vector2(-500, -500))
  mesh.material.uniforms.reader = { value: points }
  windowLight(302, 668, 109, 751, 49, 69, 0xffbc76, 0.32)

  const porter = scene.getObjectByName('Elias • night porter')
  const head = porter?.getObjectByName('Elias')
  if (!head) return
  const torso = head.parent
  const hands = torso.getObjectsByProperty('name', 'Hand')
  const boots = porter.getObjectsByProperty('name', 'Boot')
  if (hands.length < 2 || boots.length < 2) return
  const sample = new Vector3()
  // Project a joint onto the shelves behind the ladder, along the window ray.
  function project(joint, y, index) {
    joint.localToWorld(sample.set(0, y, 0))
    points[index].set(512 + sample.x - 24, 700 + sin * sample.z - cos * sample.y + 10.3)
  }
  return (p) => {
    if (p.x > 360 || p.y < 548) {
      points[0].set(-500, -500)
      return
    }
    project(torso, -5, 0)
    project(torso, 26, 1)
    project(head, 7, 2)
    for (let i = 0; i < 2; i++) {
      project(hands[i], -3, 3 + i)
      project(boots[i], -2, 5 + i)
    }
  }
}

export const bookSpines = `
  vec2 d=q-vec2(201.,848.);
  // The angle of the stiles and the rise follow the painted lower run.
  float rail=d.x-d.y*(3./14.);
  float along=d.y+.43*d.x;
  // Leave the actual treads above the fourteenth rung unobscured.

  vec3 b=paint(q);
  const float pitch=14.+.43*3.;
  float stepY=mod(along+.5*pitch,pitch)-.5*pitch;
  float stile=abs(rail)-10.35;
  float run=smoothstep(642.,658.,q.y)*(1.-smoothstep(836.,851.,q.y));
  float upright=1.-smoothstep(1.,2.4,abs(stile));
  float tread=(1.-smoothstep(1.35,2.71,abs(stepY)))*(1.-smoothstep(9.,11.,abs(rail)));
  float timber=run*max(upright,tread);
  // Cast the ladder across the book spines. Light passes between the rungs.
  float side=abs(rail+15.4)-10.35;
  float shade=max(bell(side*.36),.84*bell(stepY*.36)*(1.-smoothstep(-.2,3.,side)))*run;
  float cover=0.;
  if(abs(q.x-reader[0].x)<58. && abs(q.y-reader[0].y)<100.){
    float gap=length(q-reader[2])-8.5;
    for(int i=0;i<5;i++){
      vec2 origin=i<3 ? reader[1] : reader[0];
      vec2 link=(i==0 ? reader[0] : reader[i+2])-origin;
      vec2 delta=q-origin;
      float k=clamp(dot(delta,link)/max(.1,dot(link,link)),0.,1.);
      float width=i==0 ? 13.5 : mix(i<3 ? 9. : 7.,4.,k);
      gap=min(gap,length(delta-k*link)-width);
    }
    cover=1.-smoothstep(-3.,6.,gap);
  }
  float y=q.y-720.+.43*(q.x-181.);
  float grain=noiseAt(q*.54)-.5;
  float sun=(1.-smoothstep(15.,38.,abs(y+grain*3.)))+.68*(1.-smoothstep(4.,12.,abs(y+52.+grain)));
  float arc=bell((q.x-175.)*.011)*smoothstep(108.,128.,q.x)*(1.-smoothstep(235.,260.,q.x));
  float clouds=.89+.18*softNoise(q*.018+vec2(time*.083,.2));
  float panes=arc*sun*clouds;
  float blocked=max(.84*shade,.95*cover);
  float light=panes*(1.-blocked)*1.46;
  float edge=bell((stile-.42)*1.53)+.77*bell((stepY+1.)*1.27);
  float wear=(.39+.71*smoothstep(.065,.36,lum(b)))*(.89+.38*grain);
  light=mix(light,.39+panes*(.78+.82*edge),timber);
  rgb=expose(b,tint,light*wear*1.92,.104);
  rgb*=1.-.48*blocked*(1.-timber)*min(1.,panes+.15*arc);
  // Pin heads beside the worn tread. Catch the light on the top edge.
  float pin=length(vec2(stile,stepY))-.66;
  float shine=bell((stepY+.43)*1.9)*(.51+.49*bell((stile-.27)*1.82));
  vec3 brass=vec3(.42,.26,.14)+vec3(.54,.48,.29)*shine*(.73+.42*panes);
  rgb=mix(rgb,brass,run*(1.-smoothstep(-.28,.39,pin)));
  a=max(timber,arc*min(1.,sun))*smoothstep(-211.,-204.,along);
`
