import * as T from 'three'
import { world, point, sin, cos } from './navigation.js'

// Each warp thread runs from the clipped edge to a point along the hem.
// Preserve the bends in the painted silhouette and the overlap at the rod.
const towels = [
  [
    [421, 91, 413.1, 149.1], [425, 94, 416.4, 152], [429, 97, 420, 152.9],
    [434, 100, 425, 156], [438, 105, 431.4, 159.3], [442, 105, 436.8, 160.4],
    [445, 103, 440, 163], [447.8, 105, 446, 166.7], [449, 106, 450.1, 168.3],
  ],
  [
    [464, 114, 456.1, 156.1], [467, 116, 461.5, 158], [470, 118, 466.3, 160.4],
    [473, 120, 471, 162.1], [476, 121, 474.4, 163.8], [479, 122, 478.5, 169.9],
    [482, 122.5, 482.1, 170.4], [484, 122, 486.4, 172], [486, 122, 489.7, 172.5],
  ],
  [
    [500.5, 130, 500.5, 209.1], [503, 131, 503, 211.4], [506, 132, 507, 214.1],
    [509, 133, 510.5, 215.6], [512, 134, 514, 216.8], [515, 135, 517, 217.6],
    [518, 136, 520.5, 218.7], [520, 136.6, 523.4, 219.2], [522, 137, 524, 218.9],
    [523, 137.4, 524.4, 212.4], [525, 138, 527, 214], [527, 139, 530, 215.5],
    [529, 140, 534, 216.8], [532, 148.8, 538, 217.1], [535, 147.8, 541.8, 217.3],
    [538, 146, 544.6, 217.5], [541, 144.4, 546.3, 218.4],
  ],
]

const vertex = `
  attribute vec2 paper;
  attribute vec3 dry;
  varying vec2 p,q;
  varying float light;
  void main(){
    p=vec2(uv.x,1.-uv.y);
    q=paper;
    light=dot(normal-dry,vec3(-.76,.29,.55));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`

function drape(patch, outline, index) {
  const rows = 17, cols = (outline.length - 1) * 2, stride = cols + 1
  const geo = new T.PlaneGeometry(1, 1, cols, rows)
  const pos = geo.attributes.position
  const paper = new T.BufferAttribute(new Float32Array(pos.count * 2), 2)
  const mix = T.MathUtils.lerp
  for (let j = 0; j <= cols; j++) {
    const lo = outline[Math.floor(j / 2)], hi = outline[Math.ceil(j / 2)]
    const [ax, ay, bx, by] = lo.map((n, k) => (n + hi[k]) / 2)
    const pleat = 1.25 * Math.sin(j * .73) + .6 * Math.cos(j * 1.39)
    for (let i = 0; i <= rows; i++) {
      const v = i / rows, k = i * stride + j
      const x = mix(ax, bx, v) + Math.sin(Math.PI * v) * (.33 * pleat - (index === 2 ? .85 : 0))
      const y = mix(ay, by, v)
      const h = 196 + (ay - y + sin * (.83 * (x - ax) + pleat)) / cos
      pos.setXYZ(k, ...world(point(x, y, h)))
      paper.setXY(k, x, y)
    }
  }
  geo.setAttribute('paper', paper)
  geo.computeVertexNormals()
  geo.setAttribute('dry', geo.attributes.normal.clone())
  const rest = pos.array.slice()
  pos.setUsage(T.DynamicDrawUsage)
  const panel = patch('lineDry', [0, 0, 1, 0, 1, 1, 0, 1], 0xffffff, 1, 1, index, 0)
  panel.geometry.dispose()
  panel.geometry = geo
  panel.frustumCulled = false
  panel.material.vertexShader = vertex

  // A puff at the copper valve reaches the far sheet last. Turn successive
  // segments about the clothesline, conserving length while the hem rises.
  return (t) => {
    for (let j = 0; j <= cols; j++) {
      const u = j / cols
      for (let i = 1; i <= rows; i++) {
        const v = i / rows
        const delay = t - .27 * index - .62 * v - .2 * u
        const age = (delay + 5.2) % 11.2
        const puff = age < 2.5 ? 1.9 * Math.sin(3.7 * age) * Math.exp(-1.16 * age) : 0
        const wave = Math.sin(1.83 * delay + .38 * Math.sin(1.17 * delay)) + .38 * Math.sin(3.4 * delay + u)
        const flutter = Math.sin(4.5 * delay - 6 * u) + .56 * Math.sin(6 * delay + 11 * u)
        const bend = (index === 2 ? .127 : .108) * v * (wave + puff + .35 * v * flutter)
        const c = Math.cos(bend), s = Math.sin(bend)
        const k = 3 * (i * stride + j), prev = k - stride * 3
        const dx = rest[k] - rest[prev], dy = rest[k + 1] - rest[prev + 1], dz = rest[k + 2] - rest[prev + 2]
        const along = -.8 * dx + .6 * dz
        const d = along * (c - 1) - dy * s
        pos.array[k] = pos.array[prev] + dx - .8 * d
        pos.array[k + 1] = pos.array[prev + 1] + dy * c + along * s
        pos.array[k + 2] = pos.array[prev + 2] + dz + .6 * d
      }
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
    return pos.getX(rows * stride + cols) - rest[3 * (rows * stride + cols)]
  }
}

export function dryingLine({ patch, rect }) {
  const tiles = patch('dryingLight', rect(378, 351, 292, 181), 0xfff8d8, 1, 1, 0, 0)
  const window = patch('linenGlass', rect(524, 184, 84, 108), 0xdfeac9, 1, 1, 0, 0)
  const cloth = towels.map((towel, i) => drape(patch, towel, i))
  const gauge = patch('pressGauge', rect(251, 166, 65, 68), 0xe8c57a, 1, 1, 0, 0)
  const valve = patch('pressSteam', rect(396.5, 103.5, 102, 108), 0xfff5d6, .87, 1, 0, 0)
  patch('pressLinen', rect(533, 299, 110, 110), 0xfff8df, 1, 1, 0, 0)
  const roll = patch('pressSteam', rect(549, 243, 119, 89, 30), 0xfff8df, .54, 1, 1, 0)
  let last, quiet
  return (time, contact, reduced) => {
    const t = reduced ? 2.7 : time
    if (last === t && quiet === reduced) return
    quiet = reduced
    last = t
    let edge
    for (const panel of cloth) edge = panel(t)
    tiles.material.uniforms.param.value = window.material.uniforms.param.value = edge
    const age = t % 11.2 - 6
    // Release pressure as the valve opens, then let the spring settle
    // before the next slow climb. Keep the reading when motion stops.
    const elapsed = age < 0 ? age + 11.2 : age
    if (!reduced) {
      const load = 1 - T.MathUtils.smoothstep(elapsed, 0, 1.17)
        + T.MathUtils.smoothstep(elapsed, 1.35, 11.2)
      const bounce = elapsed - 1.17
      const kick = bounce > 0 ? .14 * Math.exp(-3.7 * bounce) * Math.sin(13 * bounce) : 0
      gauge.material.uniforms.param.value = 3.34 * load - 1.62 - kick
    }
    valve.visible = !reduced && age >= 0 && age < 3
    roll.visible = !reduced
  }
}

export const washFragments = {
  pressGauge: `
    // Rectify the dial to the plane of the tiled wall.
    vec2 v=q-vec2(254.6,172.5);
    vec2 d=vec2(v.x/.81,v.y+.41*v.x);
    float r=length(d);
    float aa=clamp(fwidth(r)*.58,.21,1.28);
    float back=length(d+vec2(4.1,4.));
    float stem=abs(v.x+3.2);
    float height=v.y+.23*(v.x+3.2);
    float joiner=smoothstep(-27.,-25.5,height)*(1.-step(-9.,height));
    float nut=smoothstep(-26.,-25.,height)*(1.-smoothstep(-21.,-20.,height));
    float pipe=joiner*(1.-smoothstep(2.3-aa,2.3+aa,stem-1.42*nut));
    float shadow=bell(length((d+vec2(7.,-.4))*.055));
    vec3 metal=vec3(.69,.43,.19);
    vec3 base=paint(q)*(1.-.72*shadow);
    float patina=softNoise(q*1.1);
    vec3 neck=metal*(.24+.51*bell((v.x+2.)*.95)+.18*nut);
    neck*=.36+.46*smoothstep(-26.,-21.,height)+.42*bell(height+22.);
    vec3 casework=metal*(.17+.09*sin(.57*v.y)+.29*bell((v.y+11.)*.25)+.06*patina);
    rgb=mix(base,neck,pipe);
    rgb=mix(rgb,casework,1.-smoothstep(15.-aa,15.+aa,back));
    float angle=atan(d.x,-d.y+.001);
    float shine=.5+.5*cos(angle-.56);
    vec3 rim=metal*(.21+.31*shine+.37*bell((r-14.)*2.1));
    rim+=vec3(.47,.43,.32)*bell((r-14.2)*1.4)*pow(shine,14.);
    rim*=.42+.62*smoothstep(10.9,12.6,r);
    float band=1.-smoothstep(2.1,2.2,abs(angle));
    float ticks=band*pow(.5+.5*cos(30.*angle),3.)*smoothstep(8.1,9.,r);
    vec3 enamel=vec3(.7,.65,.48)*(.92-.4*smoothstep(7.,11.5,length(d-vec2(.2,1.4))));
    enamel*=1.-.8*ticks;
    enamel*=1.-.48*band*bell((r-7.3)*3.5);
    enamel=mix(enamel,vec3(.58,.14,.07),band*smoothstep(1.5,1.57,angle)*smoothstep(7.1,8.,r));
    vec2 hand=vec2(sin(param),-cos(param));
    float needle=length(d-hand*clamp(dot(d,hand),-2.45,8.4));
    enamel=mix(enamel,vec3(.14,.082,.058),1.-smoothstep(.66-aa,.66+aa,needle));
    enamel=mix(enamel,metal*.43,1.-smoothstep(1.1,1.92,r));
    enamel+=vec3(.2,.23,.24)*bell((d.x+.41*d.y-.037*d.y*d.y+6.2)*.78);
    enamel+=vec3(.36,.26,.16)*bell(length(d-vec2(.49,-.64))*1.55);
    vec3 dial=mix(rim,enamel,1.-smoothstep(10.8-aa,10.8+aa,r));
    rgb=mix(rgb,dial,1.-smoothstep(15.-aa,15.+aa,r));
    rgb*=1.+(.22*patina-.11)*(1.-smoothstep(15.,17.,r));
    a=fade;
  `,

  pressLinen: `
    // Unfold the sheet about the painted table lip. One coordinate follows
    // the weft on both faces so the selvage bends over the same edge.
    float x=q.x-481.;
    float depth=q.y-277.2-.521*x;
    float hang=smoothstep(-2.,2.,depth);
    float u=x+.905*min(0.,depth);
    float v=depth*(1.+.11*(1.-hang));
    float w=u+.41*sin(.53*u+.19*depth)*hang;
    float f=v+hang*(.76*sin(.43*u)+.36*sin(u*.91));
    float across=abs(w-38.2);
    float edge=(1.-smoothstep(35.9,37.4,across))*smoothstep(-28.,-25.4,depth)*(1.-smoothstep(27.4,30.,depth));
    float flow=f-time*6.1;
    float band=mod(flow+29.,58.)-29.;
    float ink=bell((across-33.4)*1.6)+.68*bell((across-31.9)*3.5);
    float tape=bell(band*1.09)+.74*bell((band-2.35)*2.97);
    // The same two-colour moth appears on each fresh length.
    float b=mod(flow+18.,58.)-29.;
    float wing=length(vec2((across-3.5)*.33,(b+1.1+.46*(across-3.5))*.42));
    float skirt=length(vec2((across-2.59)*.53,(b-1.8-.34*(across-2.59))*.48));
    float body=length(vec2(across*1.37,b*.26));
    float spot=length(vec2(across-4.28,b+1.67));
    float moth=(1.-smoothstep(.77,1.08,min(wing,min(skirt,body))))*smoothstep(.45,.97,spot);
    float hem=max(moth,max(ink,tape));
    float starch=.57+.31*cos(.71*w+.04*flow)+.16*sin(1.7*w+.26*flow);
    vec3 cloth=paint(q);
    vec3 weave=cloth*(.995+.083*starch+.038*softNoise(vec2(w,flow)*1.7));
    rgb=mix(weave,weave*vec3(.69,.17,.17),.94*hem);
    a=fade*edge;
  `,

  lineDry: `
    vec3 linen=paint(q);
    float hot=smoothstep(433.,548.,q.x);
    float shear=clamp(-light*1.3,-.23,.27);
    float folds=.53+.24*cos(21.*p.x+p.y*2.)+.21*sin(35.*p.x-3.*p.y);
    float seam=bell((p.y-.959)*110.)+.65*bell((p.y-.977)*130.);
    float glow=hot*(.29+.51*folds+shear)+.38*shear;
    vec3 beam=vec3(1.,.91,.65);
    float edgeLight=bell(44.*(p.x-.98))+.38*bell((p.x-.024)*48.);
    float thread=noiseAt(q*vec2(3.,1.43));
    rgb=linen*(1.06+shear+.054*thread)+beam*(.29*glow+.044*seam+.13*edgeLight*hot);
    // Narrow woven borders dip with the hem.
    float border=bell((p.y-.9)*51.)+.69*bell((p.y-.862)*106.);
    if(param<1.5)rgb*=1.-vec3(.12,.53,.52)*border;
    rgb=mix(linen,rgb,smoothstep(.03,.36,p.y));
  `,

  dryingLight: `
    // Lay the bars of both windows along the grout lines. Only the
    // penumbra of the nearer cloth moves when the steam reaches it.
    vec2 d=q-vec2(378.,351.);
    float span=.5*d.x+.87*d.y;
    float reach=-.5*d.x+.87*d.y;
    float pool=(1.-smoothstep(47.,61.,abs(span)))*(1.-smoothstep(61.,85.,abs(reach)));
    float edge=param*1.73+6.2*sin(.085*reach+.027*param)+.15*reach;
    float shadow=(1.-smoothstep(8.,21.,abs(span-edge)))*smoothstep(-28.,-5.,reach);
    float mullion=smoothstep(.71,4.8,abs(span+5.))*smoothstep(.2,3.4,abs(abs(span+5.)-27.));
    float slat=smoothstep(.3,3.7,abs(abs(reach+12.)-23.));
    float beam=mullion*slat*(1.-shadow);
    float daylight=pool*(.12+.88*beam);
    vec3 floorColor=paint(q);
    float glaze=smoothstep(.13,.75,lum(floorColor));
    rgb=mix(vec3(.054,.14,.13),tint,daylight);
    a=fade*pool*(.08+.15*glaze+.11*shadow);
  `,

  linenGlass: `
    // Continue the panes under the free edges, including the dark
    // strip above the hinge. The line casts a moving shadow onto tile.
    float v=smoothstep(144.,218.,q.y);
    float lo=500.3+.38*v;
    float hi=540.8+4.85*v;
    float hem=209.+min(9.,(q.x-500.)*.4);
    vec3 tile=paint(q);
    vec3 under=paint(vec2(492.7+.47*(q.x-500.),q.y));
    vec3 wall=paint(vec2(554.+.63*(q.x-546.),q.y));
    vec3 dark=blurPaint(vec2(q.x,226.+(q.x-530.)*.41),3.2);
    vec3 backing=mix(under,wall,smoothstep(508.,534.,q.x));
    backing=mix(backing,dark,smoothstep(205.,219.,q.y)*smoothstep(503.,513.,q.x));
    float hidden=smoothstep(lo-1.,lo,q.x)*(1.-smoothstep(hi,hi+1.6,q.x))*
      (1.-smoothstep(hem-.35,hem+1.,q.y))*smoothstep(145.,152.,q.y);
    float shade=bell((q.x-hi-3.-param*.8)*.136)*smoothstep(153.,185.,q.y)*(1.-smoothstep(211.,224.,q.y));
    rgb=mix(tile,backing,hidden)*(1.-.24*shade);
    a=fade;
  `,

  pressSteam: `
    float lift=1.-p.y;
    float age=mod(t,11.2)-6.;
    float jet=age-1.43*lift;
    float breath=smoothstep(0.,.17,jet)*(1.-smoothstep(.36,1.42,jet));
    vec2 z=vec2(p.x*4.1,p.y*4.5+t*1.34);
    float curl=cloud(z+1.36*cloud(z*.81+t*.19));
    float w=cloud(z*1.64+vec2(2.5*curl,.32*t));
    float axis=param<.5?-.15+.68*lift:.28*sin(1.83*t+lift*3.9);
    float d=c.x-axis+(.12+.86*lift)*(curl-.5);
    float plume=bell(d/(.036+.62*lift))*breath;
    float roll=.15+.63*bell(1.51*d)+.17*sin(8.*p.x+t*1.6);
    float vapor=mix(plume,roll,param)*smoothstep(.02,.12,lift)*(1.-smoothstep(.31,1.,lift));
    rgb=mix(tint,vec3(.85,.97,1.),lift);
    a=fade*vapor*(.11+.89*smoothstep(.32,.77,.24*curl+.76*w));
  `,
}
