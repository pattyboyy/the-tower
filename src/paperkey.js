import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat } from 'three'

// A small hand-lettered plate covering 28 by 14 units of unfolded tissue.
// Bake the ink once on discovery. Mips keep the five lines from flickering
// when the camera pulls out to show the rest of the apartment.
function handwriting() {
  const scale = 10,
    width = 28 * scale,
    height = 14 * scale
  const bytes = new Uint8Array(width * height)
  function stroke(radius, x, y, ...segments) {
    for (const [cx, cy, u, v] of segments) {
      const count = Math.ceil(scale * (Math.hypot(cx - x, cy - y) + Math.hypot(u - cx, v - cy)))
      for (let k = 0; k <= count; k++) {
        const t = k / count,
          s = 1 - t
        const a = scale * (s * s * x + 2 * t * s * cx + t * t * u)
        const b = scale * (s * s * y + 2 * t * s * cy + t * t * v)
        const r = scale * radius * (1 + 0.14 * Math.sin(a * 0.36 + b * 0.21))
        for (let j = Math.floor(b - r); j <= b + r + 1; j++) {
          for (let i = Math.floor(a - r); i <= a + r + 1; i++) {
            const d = Math.hypot(i + 0.5 - a, j + 0.5 - b)
            const index = i + width * j
            bytes[index] = Math.max(bytes[index], Math.min(255, 255 * (r + 0.52 - d)))
          }
        }
      }
      x = u
      y = v
    }
  }
  for (let i = 0; i < 5; i++) {
    const y = 2.03 + 1.1 * i
    stroke(0.145, 2, y, [7, y - 0.21, 12, y + 0.03], [21, y + 0.16, 26, y - 0.07])
  }
  stroke(0.26, 2.34, 1.76, [2.05, 3, 2.22, 6.6])
  stroke(0.26, 26.1, 1.74, [25.87, 4, 26, 6.65])
  // Middle C on its own ledger line.
  stroke(0.215, 14.6, 7.68, [17, 7.51, 19.65, 7.68])
  stroke(0.71, 16.33, 7.86, [16.77, 7.45, 17.74, 7.37])
  stroke(0.31, 18, 7.52, [17.94, 5.25, 18.22, 1.56])
  // Start
  stroke(
    0.19,
    4.25,
    9.42,
    [4.19, 8.35, 2.37, 9.26],
    [1.21, 10.12, 3.3, 10.6],
    [4.68, 11.3, 2.86, 11.91],
    [1.35, 12.38, 1.48, 11.55],
  )
  stroke(0.17, 5.13, 9, [4.03, 12.33, 4.93, 11.86], [5.25, 11.77, 5.8, 11.18])
  stroke(0.15, 4.17, 10.14, [4.82, 10, 5.85, 10])
  stroke(
    0.18,
    7.1,
    10.27,
    [6.02, 9.7, 5.66, 11.49],
    [5.66, 12.79, 7.25, 10.18],
    [6.31, 13.6, 8.28, 10.19],
    [7.82, 12.91, 8.34, 11.15],
    [8.58, 9.82, 9.52, 10.12],
  )
  stroke(0.2, 10.5, 8.94, [9.11, 13.86, 11.08, 11.2])
  stroke(0.16, 9.6, 9.99, [10.43, 9.77, 11.2, 9.87])
  // on
  stroke(
    0.19,
    13.09,
    10.15,
    [12.22, 9.99, 12.15, 11.59],
    [12.66, 12.65, 13.38, 10.95],
    [13.4, 9.71, 12.94, 10.17],
    [13.63, 10.82, 14.26, 10.23],
    [13.65, 13.47, 14.33, 11.23],
    [15.86, 8.5, 15.23, 11.49],
    [15.17, 11.99, 15.86, 11.53],
  )
  // C, Eli.
  stroke(0.42, 19.79, 9.78, [19, 8.63, 17.54, 10.12], [16.22, 11.8, 17.84, 12.31], [18.82, 12.59, 19.96, 11.5])
  stroke(0.18, 20.64, 11.77, [20.65, 12.43, 20.15, 12.86])
  stroke(
    0.21,
    23.66,
    9.16,
    [22.44, 8.37, 21.76, 9.92],
    [21.55, 10.57, 23.1, 10.37],
    [21.63, 10.24, 21.47, 11.59],
    [21.63, 12.66, 23.86, 11.41],
    [25.48, 8.39, 24.57, 8.65],
    [23.12, 11.96, 24.17, 11.97],
    [24.5, 11.96, 25.34, 10.36],
    [24.5, 12.61, 25.73, 11.56],
  )
  stroke(0.23, 25.52, 9.31, [25.53, 9.27, 25.57, 9.23])
  stroke(0.21, 26.5, 11.87, [26.54, 11.84, 26.6, 11.84])
  const ink = new DataTexture(bytes, width, height, RedFormat)
  ink.generateMipmaps = true
  ink.minFilter = LinearMipmapLinearFilter
  ink.magFilter = LinearFilter
  ink.needsUpdate = true
  return ink
}

// The time parameter runs once, from the tucked paper to the open score.
// The common atmosphere clock drives the steam, independently of discovery.
export function dinnerTable(patch, rect) {
  const paper = patch('napkin', rect(342, 661, 68, 78), 0xffecd1, 1, 1, 0, 0)
  const { param } = paper.material.uniforms
  const music = { value: null }
  paper.material.uniforms.music = music
  paper.material.addEventListener('dispose', () => music.value?.dispose())
  let read, start
  return (known, t, reduced) => {
    if (!known || reduced) start = undefined
    else if (read === false) start = t
    if (known) music.value ??= handwriting()
    read = known
    param.value = start === undefined ? +!!known : Math.min(1, Math.max(0, (t - start) / 1.35))
    if (param.value === 1) start = undefined
  }
}

export const napkin = `
    float px=clamp(fwidth(q.x),.19,1.2);
    // Two ribbons rise from the painted blue rim. They drift together
    // near the lip and break apart as they cool.
    vec2 mug=q-vec2(331.4,677.1);
    float h=-mug.y;
    float vapor=0.;
    if(h>-.5 && abs(mug.x)<22.){
      vec2 flow=vec2(mug.x*.19,h*.094-t*.92);
      float gust=cloud(flow);
      float swish=sin(.29*h-2.28*t+.91*sin(1.2*t));
      float drift=smoothstep(0.,23.,h);
      float x=mug.x-drift*(.15*h+3.4*swish+6.*(gust-.5));
      float w=1.28+.059*h;
      float side=sin(.22*h-1.82*t+2.7);
      float plume=bell((x+1.18+2.1*side*drift)/w)+.63*bell((x-1.8-4.2*drift*side)/(.74*w));
      vapor=(plume*(.09+.29*gust)+.115*bell(.34*x/w)*gust)
        *smoothstep(-.5,3.,h)*(1.-smoothstep(6.,47.,h));
    }
    if(q.y<662.||q.x<317.){
      gl_FragColor=vec4(tint,vapor*fade);
      return;
    }
    // The fold runs across the tabletop. Move both leaves clear of the
    // cup before turning over the top leaf around the crease.
    float slide=smoothstep(.015,.56,param);
    float turn=smoothstep(.37,.93,param);
    float lift=sin(3.14159*turn);
    float settle=sin(3.14159*smoothstep(.91,1.,param));
    vec2 hinge=mix(vec2(338.,683.4),vec2(350.,685.1),slide);
    hinge.y+=.65*sin(slide*3.14159);
    vec2 pos=q-hinge;
    // The leading corners curl away from the wood, especially in flight.
    pos.y+=.63*bell(.36*(pos.x+12.))+.42*bell(.35*(pos.x-16.))
      +.14*sin(.52*pos.x+.14*pos.y)+lift*(.94*sin(.35*pos.x)+.82*sin(.51*pos.y));
    vec2 along=vec2(1.,mix(-.24,-.29,slide));
    vec2 across=vec2(.73,.77);
    vec2 wing=-cos(3.14159*turn)*along-vec2(.03,.91)*lift-vec2(0.,.043)*settle;
    mat2 base=inverse(mat2(along,across));
    vec2 pageUV=base*pos;
    float det=wing.x*across.y-wing.y*across.x;
    vec2 flap=vec2(across.y*pos.x-across.x*pos.y,wing.x*pos.y-wing.y*pos.x);
    flap/=abs(det)<.001?.001:det;
    float grainy=noiseAt(q*3.6)-.5;
    float fibres=grainy*.14+.13*sin(.95*q.x+.7*q.y);
    vec2 bottom=vec2(abs(pageUV.x+7.)-7.,abs(pageUV.y)-6.8);
    float leaf=max(bottom.x,bottom.y)+fibres;
    float top=max(abs(flap.x-7.)-7.,abs(flap.y)-6.8)+fibres;
    float paper=1.-smoothstep(-px,px,leaf);
    float front=(1.-smoothstep(-px,px,top))*smoothstep(.0,.045,abs(det));
    bool facing=det>0.;
    vec2 uv=mix(pageUV,flap,step(.5,front));
    float crease=bell(uv.x*1.5);
    float rim=min(14.-abs(uv.x),6.8-abs(uv.y));
    float nick=abs(uv.x)+abs(uv.y)-18.5;
    float tip=smoothstep(-.37,.25,nick)*step(0.,uv.x*uv.y);
    float tooth=.5+.5*sin(5.6*uv.x+1.7*uv.y)*cos(5.6*uv.y);
    float emboss=bell(3.1*(rim-1.))*(.35+.65*tooth);
    float edgeLight=.15*bell(4.*(rim-.39))-.091*bell(3.*rim);
    float tone=.94+.13*grainy+.028*sin(uv.x*1.1+uv.y*.28)+edgeLight-.094*crease
               -.08*emboss+.06*bell((uv.x-.83)*1.9)-.27*tip;
    tone+=front*(.26*lift*sign(det)-.07);
    tone-=.1*bell((pageUV.x+11.)*.35)*(1.-slide);
    vec3 tissue=vec3(1.,.703,.478)*tone;
    // A partial tea ring stays on the outside of the fold.
    vec2 ring=uv-vec2(7.,-1.);
    float stain=bell(2.8*(length(ring)-4.1))*(.5+.47*sin(atan(ring.y,ring.x)*3.));
    if(!facing)tissue-=vec3(.08,.22,.19)*stain*front;
    if(param>0.){
      float show=facing?1.:1.-front;
      vec2 pen=(uv+vec2(14.,7.))/vec2(28.,14.);
      float ink=texture2D(music,pen).r;
      float initial=smoothstep(2.,3.,uv.x)*(1.-smoothstep(6.,7.,uv.x))*smoothstep(1.,2.,uv.y);
      tissue=mix(tissue,mix(vec3(.191,.081,.099),vec3(.55,.065,.028),initial),ink*show);
    }
    // Separate the low contact shadow and the higher, softer turning leaf.
    vec2 shade=abs(base*(pos-vec2(.42,.69))+vec2(7.,0.))-vec2(7.2,6.8);
    float shadow=.49*(1.-smoothstep(-.5,1.48,max(shade.x,shade.y)));
    vec2 shadeUV=pageUV-vec2(7.*wing.x+lift*3.,1.+lift*3.);
    vec2 diff=abs(shadeUV)-vec2(7.*abs(wing.x),6.8);
    shadow=max(shadow,(.51-.31*lift)*(1.-smoothstep(-.6,1.4+lift*3.,max(diff.x,diff.y))));
    float cup=1.-smoothstep(.83,1.04,length((mug-vec2(-.33,1.04))*vec2(.245,.199)));
    float cloth=max(paper,front)*(1.-cup);
    shadow*=1.-cup;
    tissue*=1.-.38*bell(length((mug-vec2(2.,5.8))*vec2(.16,.28)));
    a=cloth+(1.-cloth)*shadow;
    rgb=mix(vec3(.151,.047,.044),tissue,cloth/max(.001,a));
    rgb=mix(rgb,tint,vapor/max(.001,vapor+(1.-vapor)*a));
    a=(vapor+(1.-vapor)*a)*fade;
`
