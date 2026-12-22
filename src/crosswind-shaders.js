// The car waits at the landing. Headlights down on the street travel across
// its wet thresholds. The narrow upper strip catches only the rail and loops.
export function cabinLights({ patch, rect }) {
  patch('sill', [105, 452, 184, 411, 307, 465, 192, 522], 0xffa757, 0.87, 1, 0, 0)
  patch('sill', [414, 312, 491, 273, 626, 336, 512, 396], 0x99eaff, 0.87, 1, 0, 3.1)

  patch('railLight', rect(374, 152, 284, 54, -72), 0xffde96, 0.82, 1, 0, 0)
  patch('railLight', rect(548, 181, 32, 42), 0xffda88, 0.78, 1, 1, 0)
  patch('plinth', rect(681, 299, 98, 45, 6), 0x120b11, 0.88)
}

export function cabinFixture(x) {
  if (x !== 155 && x !== 458) return
  const offset = x === 155 ? 0 : 3.1
  return (t) => 0.89 + 1.12 * Math.exp(-((((t + offset) % 9) - 4.5) ** 2) / 1.3)
}

export function motorLights({ patch, rect, lamp }) {
  // Pipe above the stove, lit ropes, enamel and the two floor reflections.
  patch('exhaust', rect(554, 205, 132, 130), 0xaedbe0, 0.79)
  patch('ropeLight', [385, 190, 481, 187, 424, 324, 379, 317], 0x92dbe4, 0.92)
  patch('relay', rect(318.2, 338.8, 9, 10, 1), 0xff642c, 0.85)
  patch('stove', rect(551, 368, 78, 72, 8), 0xff9d40, 0.82)
  patch('ironLight', rect(477, 310, 172, 178), 0xff9953, 0.84)
  lamp(511, 355, 138, 0xff924c, 0.51, (t) => 0.17 + 0.65 * Math.exp(-((((t % 12.8) - 4.44) / 0.32) ** 2)))
}

export const crosswind = {
  exhaust: `
    float age=mod(time,12.8)-4.3;
    a=0.;
    if(age>0. && age<3.1){
      vec2 v=vec2(579.-q.x,265.-q.y);
      // Pressure carries the leading edge left, then buoyancy lifts it.
      float h=max(0.,dot(v,vec2(.66,.77)));
      float birth=age-.0059*h-.000069*h*h;
      float front=smoothstep(-.03,.09,birth)*(1.-smoothstep(.45,1.03,birth));
      float w=1.25+.23*h+.0007*h*h;
      float x=.82*h-.0039*h*h;
      vec2 st=(v-age*vec2(35.,66.))*.052;
      float curls=cloud(st+1.47*cloud(st+3.1));
      float lateral=(v.x-x)/w+1.86*(curls-.48);
      float steam=bell(lateral*1.38)*(.27+.95*curls);
      float body=front*(1.-smoothstep(19.,123.,h))*smoothstep(-.25,2.,h);
      rgb=mix(tint,vec3(1.,.9,.69),.51*bell(h/42.));
      a=fade*body*steam;
    }
  `,
  ropeLight: `
    vec3 b=paint(q);
    float strand=smoothstep(.064,.33,lum(b))*smoothstep(-.018,.05,b.b-b.r);
    float stroke=mod(time+.31,3.2);
    float u=(q.y-253.+.92*(q.x-423.))*.021;
    float sweep=bell((u-.7+stroke*2.3)*3.7)*smoothstep(0.,.18,stroke);
    float glint=.36+.22*cos(u*8.+time*1.96)+1.5*sweep;
    rgb=expose(b,tint,glint,.23);
    a=fade*strand;
  `,
  relay: `
    float stroke=mod(time+.28,3.2);
    float hot=smoothstep(.04,.25,stroke)*(1.-smoothstep(.33,.66,stroke));
    rgb=mix(tint,vec3(1.,.73,.39),bell(length(c)*4.));
    a=fade*hot*bell(length(c)*1.59);
  `,
  stove: `
    vec3 b=paint(q);
    float coal=bell(length((q-vec2(556.,359.))/vec2(8.,6.)));
    vec2 d=q-vec2(542.,383.);
    float spill=bell(length(vec2((d.x+.41*d.y)/18.,d.y/8.)));
    float heat=.71+.17*sin(time*7.)+.12*sin(time*12.44);
    rgb=expose(b,tint,heat*(3.4*coal+2.7*spill),.14);
    a=fade*smoothstep(.043,.26,lum(b));
  `,
  ironLight: `
    vec3 b=paint(q);
    float age=mod(time,12.8)-4.1;
    float strike=bell((age-.31)*5.4)*(.79+.19*cos(27.*age));
    float hub=bell(length((q-vec2(484.,284.))/vec2(43.,37.)));
    float spill=bell(length((q-vec2(493.,339.))/vec2(32.,19.)));
    float glow=(1.48*hub+spill)*strike;
    rgb=expose(b,tint,3.*glow,.082);
    a=fade*smoothstep(.01,.14,lum(b));
  `,
  plinth: `
    float edgeDistance=length(max(abs(c)-vec2(.41,.17),0.));
    a=fade*(.68*bell(edgeDistance*3.7)+.34*bell(length(c)*1.35));
  `,
  railLight: `
    vec3 b=paint(q);
    float seconds=mod(time,18.);
    float ring=bell((seconds-3.07)*6.)+.82*bell((seconds-3.67)*6.);
    float pass=mod(time,9.)/9.;
    float sun=bell((p.x*1.15+.2-1.68*pass)*6.);
    float shine=mix(.32+sun+bell((seconds-7.18)*3.)*.52,ring+.11,param);
    float gold=smoothstep(.012,.08,b.r-b.b)*smoothstep(.12,.46,lum(b));
    rgb=expose(b,tint,3.2*shine,.12);
    a=fade*gold;
  `,
  sill: `
    vec3 base=paint(q);
    float wet=smoothstep(.045,.29,lum(base));
    vec2 surface=q*vec2(.11,.59);
    float n=softNoise(surface)+.47*softNoise(surface*2.7);
    float h=p.y;
    float d=c.x+.12*(n-.8);
    float travel=(mod(t,9.)-4.5)*.6;
    float r=bell((d-travel-.26)*6.)+.84*bell((d-travel+.26)*6.);
    float shimmer=.3+1.4*smoothstep(.42,1.28,n);
    float shaft=(.48+.67*wet)*bell(d*1.72)+r*shimmer;
    float pool=(1.-smoothstep(.05,.98,h))*smoothstep(0.,.14,h);
    float rain=0.;
    if(h<.46){
      float k=floor(p.x*6.)+phase;
      float age=t*(.86+.22*hash(k))+k*7.4;
      float cycle=floor(age)+41.*k;
      float life=fract(age);
      vec2 center=vec2((floor(p.x*6.)+.41+.18*hash(cycle))/6.,.12+.26*hash(cycle+2.4));
      float radius=length((p-center)*vec2(1.,1.9));
      rain+=bell((radius-.071*life)*139.)*(1.-life);
    }
    float light=(.57+.76*shimmer)*pool*shaft+1.54*rain;
    rgb=expose(base,tint,light,.116);
    a=fade*smoothstep(.018,.11,lum(base));
  `,
}
