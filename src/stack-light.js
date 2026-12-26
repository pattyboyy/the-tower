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

// The painted lamp and loose papers stay in place. Diffuse the white
// highlights into warm paper fibres, then lay a book along the desk edge.
// param is the same bulb intensity that illuminates the moving figures.
export const libraryDesk = `
  vec3 base=paint(q);
  float grain=noiseAt(q*1.63)-.5;
  float light=param*4.;
  vec2 delta=q-vec2(725.,650.);
  float pool=exp(-dot(delta*vec2(.018,.037),delta*vec2(.018,.037)));
  float white=smoothstep(.53,.96,lum(base));
  vec3 vellum=vec3(.99,.845,.595)*(.91+.075*light+.094*grain);
  rgb=mix(base,vellum,white*.88);
  rgb=mix(rgb,expose(rgb,tint,.41*light,.083),pool*(1.-white));
  a=fade*min(1.,pool*2.4);

  // The rolled edge of the enamel shade runs diagonally across the print.
  vec2 shade=mat2(.91,.415,-.415,.91)*(q-vec2(714.,622.));
  float edge=max(abs(shade.x)-7.87-.31*shade.y,abs(shade.y)-7.41);
  float shell=1.-smoothstep(-.6,.42,edge);
  float patina=lum(base);
  vec3 enamel=vec3(.027,.127,.119)+vec3(.15,.46,.34)*patina;
  enamel+=vec3(.65,.53,.32)*pow(patina,4.)+.06*grain;
  float rim=bell((shade.y-6.59)*1.3)+bell((shade.y+6.73)*1.7);
  float flare=bell((shade.y-8.31)*.59)*(1.-smoothstep(8.,11.5,abs(shade.x)));
  rgb=mix(rgb,mix(enamel,vec3(1.,.79,.38)*(.51+patina),rim),shell*.91);
  rgb=expose(rgb,tint,light*flare*1.86,.19);
  a=max(a,max(shell,flare));

  // The projected half-width and depth vectors are (18,4.9) and
  // (-10,5.5). Work in those axes so ink, leaf edges and shadows agree.
  float scale=1./max(.001,fwidth(q.x));
  if(q.x>699. && q.x<799. && q.y>628.){
    mat2 page=mat2(5.5,-4.9,10.,18.)/148.;
    vec2 d=q-vec2(753.,655.6);
    vec2 st=page*d;
    vec2 board=page*(d-vec2(0.,2.55));
    float bevel=max(abs(board.x),abs(board.y));
    float shadeBook=max(abs(board.x-.104),abs(board.y+.027));
    float foot=1.-smoothstep(1.,1.28,shadeBook);
    rgb*=1.-.61*foot;
    a=max(a,foot);
    float cover=1.-smoothstep(1.048,1.121,bevel);
    vec3 leather=vec3(.36,.094,.064)*(.91+.25*grain)+vec3(.74,.47,.14)*bell((bevel-1.03)*42.);
    rgb=mix(rgb,leather,cover);
    a=max(a,cover);
    // A gilt fore-edge between the leather and the top sheet.
    vec2 lower=page*(d-vec2(0.,2.06));
    float block=max(max(-st.x,-st.y),max(lower.x,lower.y));
    float pages=1.-smoothstep(.99,1.05,block);
    rgb=mix(rgb,vec3(.72,.45,.18)*(.88+.21*sin(6.*(d.y-.273*d.x))+.39*grain),pages);
    a=max(a,pages);

    // A draught lifts one far corner and the paper settles in two beats.
    float gust=mod(t,9.8);
    float curl=bell((gust-2.61)*3.32)+.47*bell((gust-3.27)*4.8);
    float corner=smoothstep(.71,1.83,st.x-st.y);
    float lift=4.73*curl*corner;
    // The next leaf stays flat. Its cast shadow widens as the tip lifts.
    float under=1.-smoothstep(.96,1.012,max(abs(st.x),abs(st.y)));
    vec3 sheet=vec3(.94,.81,.59)*(.89+.13*grain-.24*corner*curl);
    rgb=mix(rgb,sheet,under);
    float crown=1.35*sin(3.14159*min(1.,abs(st.x)));
    vec2 uv=page*(d+vec2(0.,crown+lift));
    uv.x+=.17*curl*corner*corner;
    uv+=grain*vec2(.017,.037);
    float u=abs(uv.x);
    float leaf=1.-smoothstep(.96,1.026,max(u,abs(uv.y)));
    float gutter=bell(uv.x*12.);
    float bounce=.80+.11*light-.36*gutter+.17*sin(3.14159*u)-.154*uv.x;
    vec3 paper=vec3(1.,.891,.67)*(bounce+.19*grain);
    paper+=vec3(.12,.1,.066)*curl*corner;
    float row=(uv.y+.71)*5.6;
    float jag=hash(floor(row)+12.*sign(uv.x));
    float letters=noiseAt(vec2(41.*uv.x,3.*floor(row)));
    float ink=bell((fract(row)-.5)*5.4)*smoothstep(.11,.17,u)*(1.-smoothstep(.58+.25*jag,.94,u));
    ink*=smoothstep(-.78,-.68,uv.y)*(1.-smoothstep(.59,.76,uv.y));
    paper=mix(paper,vec3(.17,.08,.055),ink*(.31+.59*letters)*smoothstep(.87,1.98,scale));
    float header=bell((uv.y+.777)*23.)*smoothstep(.11,.27,u)*(1.-smoothstep(.59,.8,u));
    float rule=bell((u-.89)*64.)*(1.-smoothstep(.75,.87,abs(uv.y)));
    paper=mix(paper,vec3(.54,.08,.041),.88*header+.63*rule);
    rgb=mix(rgb,paper,leaf);
    a=max(a,leaf);

    // A narrow ribbon runs down the gutter and over the desk lip.
    float end=smoothstep(1.,3.2,d.y)*(1.-smoothstep(28.,28.8,d.y));
    float hang=max(0.,d.y-19.);
    float x=d.x+min(10.,1.72*d.y)+.36*clamp(d.y-5.8,0.,13.2)-.11*hang-.36*sin(.55*hang+.2)-curl*.11*hang;
    float ribbon=end*(1.-smoothstep(.66,1.19,abs(x)));
    float shadeRibbon=end*bell((x-1.3)*.62);
    rgb*=1.-.4*shadeRibbon;
    rgb=mix(rgb,vec3(.69,.085,.053)*(.71+.41*bell(x+.46)+.16*grain),ribbon);
    a=max(a,max(ribbon,shadeRibbon));
  }
`
