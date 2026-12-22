// The two banks of glass meet at the centre mullion. q is the same
// continuous painted coordinate across the split and all six panes.
export function panorama(patch) {
  const panes = [
    [178, 52, 376, 52, 376, 165, 178, 165],
    [376, 52, 548, 52, 548, 182, 376, 182],
  ].map((pane) => patch('ferry', pane, 0xffeed0, 1, 1, 0, 0).material.uniforms)
  let start
  return ({ panorama, quayMinute }, t, quiet) => {
    const open = panorama === 'struck' || panorama === 'tables'
    if (!open) start = null
    else if (quiet || start === undefined) start = -Infinity
    else if (start === null) start = t
    for (const { param, phase, speed } of panes) {
      param.value = open ? Math.min(1, Math.max(0, (t - start) / 1.04)) : 0
      phase.value = quayMinute ?? 17
      speed.value = quiet ? 0 : 1
    }
  }
}

export const crossing = `
    float x=q.x, y=q.y;
    float axis=x-342.;
    float arch=54.4+.00134*axis*axis;
    float sill=128.5+.00091*(x-346.)*(x-346.);
    float glass=smoothstep(arch,arch+2.,y)*smoothstep(y,y+2.,sill);
    float frame=min(min(abs(x-233.7),abs(x-302.6)),min(abs(x-377.),min(abs(x-448.5),abs(x-508.))));
    glass*=smoothstep(1.25,2.4,frame)*smoothstep(180.,239.,x)*(1.-smoothstep(532.,548.,x));
    // Flowers, chandelier and the coat on the piano bench are inside.
    glass*=1.-smoothstep(119.,128.,y)*smoothstep(422.,430.,x)*(1.-smoothstep(444.,449.,x));
    if(x>462.)glass*=1.-smoothstep(130.,141.,y);
    if(glass<.002)discard;
    float elapsed=mix(11.5,time,speed);
    float dark=smoothstep(.0,.3,param);
    float night=smoothstep(.18,1.,param);
    float sea=87.+.00085*(x-337.)*(x-337.);
    float water=smoothstep(-1.,1.,y-sea);
    float ripple=sin(y*3.8+.37*x-2.*elapsed)+sin(.72*x+y*1.7+elapsed*3.8);
    vec3 base=paint(q);
    vec3 wet=vec3(.028,.072,.122)+vec3(.15,.32,.41)*lum(base);
    wet+=vec3(.035,.034,.025)*ripple*water*noiseAt(q*.7);
    // The far breakwater, roofs and isolated amber pools on wet stone.
    float pier=y-sea;
    float house=floor(x*.22);
    float roof=hash(house)*7.+.8;
    float chimney=step(.8,fract(x*.22))*step(.5,hash(house+11.));
    roof=.68*roof+.71*noiseAt(q*.76)+1.9*chimney;
    float row=smoothstep(-roof-.39,-roof+.35,pier)*(1.-smoothstep(.7,1.6,pier));
    wet=mix(wet,vec3(.026,.05,.064),.85*row);
    float glow=step(.64,hash(house+5.3))*bell((fract(x*.22)-.54)*9.);
    vec3 amber=vec3(1.,.69,.31);
    wet+=row*vec3(.26,.21,.11)*smoothstep(.55,.76,noiseAt(vec2(floor(x),floor(y*.75))))*step(.47,fract(y*.75));
    wet+=glow*amber*(bell(1.9*(pier+1.5))+.32*bell((pier-4.)*.13)*water*(.64+.27*ripple));
    wet+=.08*amber*bell((pier+2.)*.15);
    // The projected ferry repeats. Behind the glass a smaller ferry
    // approaches slowly beyond the quay.
    float ferryX=mix(223.+mod(elapsed*10.7,329.),337.+19.*sin(elapsed*.083),step(.5,dark));
    float lane=mix(10.,7.4+1.7*sin(.16*elapsed),dark);
    float size=mix(1.21,.78,dark);
    vec2 b=vec2(x-ferryX,pier-lane-.21*sin(elapsed*3.))/size;
    float hull=step(-3.2,b.y)*step(b.y,.34)*step(abs(b.x),13.4-b.y*.91);
    float rail=step(abs(b.y+3.2),.29)*step(abs(b.x),16.);
    float cabin=step(abs(b.x+1.),10.6)*step(-6.9,b.y)*step(b.y,-3.);
    float bridge=step(abs(b.x-4.),4.1)*step(abs(b.y+7.7),1.21);
    float stack=step(abs(b.x+5.),1.68)*step(abs(b.y+8.9),2.24);
    float mast=step(abs(b.x-6.),.34)*step(abs(b.y+10.),3.);
    float windows=cabin*step(.35,fract(b.x*.42))*step(abs(b.y+5.22),.83);
    float lamp=bell(length(b-vec2(6.,-13.))*.87)*(.72+.28*cos(elapsed*3.1));
    float line=bell((b.y+1.56)*2.1)*step(abs(b.x),12.)*step(.53,fract(b.x*.31));
    float foam=bell((abs(b.y-1.3+.36*ripple)-max(0.,-b.x-12.)*.125)*1.4);
    float wake=foam*smoothstep(-84.,-28.,b.x)*(1.-smoothstep(-14.,-8.,b.x));
    float glint=bell((b.x+2.6*ripple)*.095)*bell((b.y-5.)*.105)*smoothstep(.5,1.65,ripple)*water;
    float chop=water*smoothstep(1.1,1.91,ripple)*noiseAt(q*.3-vec2(.4*elapsed,0.));
    vec3 boat=vec3(.054,.083,.105)+vec3(.28,.16,.072)*hull*step(-1.,b.y)
      +vec3(.32,.27,.195)*(cabin+bridge)+tint*(windows+rail+.9*line)+vec3(.58,.12,.045)*stack*step(b.y,-9.);
    float solid=clamp(hull+rail+cabin+bridge+stack+mast,0.,1.);
    rgb=mix(base,wet*mix(.34,1.,night),dark);
    rgb+=tint*(.085*chop+.46*wake+.42*glint)*mix(1.,.62,dark);
    rgb=mix(rgb,boat,.91*solid)+lamp*vec3(1.,.12,.03);
    rgb+=amber*.127*bell(b.y*.165)*bell(b.x*.085);
    rgb*=1.-.94*bell((param-.16)*12.);
    // Ticket hut, clock, bench and the waiting figure on the near quay.
    if(night>0.&&x>370.){
      vec2 h=q-vec2(404.,113.);
      float quay=h.y-.085*h.x;
      float slat=smoothstep(8.1,8.8,quay)*smoothstep(-26.,-25.,h.x)*(1.-smoothstep(22.,26.,h.x));
      vec3 stone=vec3(.058,.083,.096)+.042*lum(base);
      float grain=noiseAt(q*.78);
      stone+=amber*.47*bell(h.x*.095)*step(8.5,quay)*(.48+.38*grain+.18*sin(quay*3.1));
      stone+=.09*grain;
      stone*=1.-.72*smoothstep(11.8,12.3,quay);
      stone+=.22*bell((quay-11.7)*3.)+.22*bell((quay-15.)*3.)*step(.85,fract(h.x*.125));
      vec3 lit=mix(rgb,stone,slat);
      float hut=step(abs(h.x),9.)*step(-4.,h.y)*step(h.y,9.8);
      float eave=step(-10.+.48*abs(h.x),h.y)*step(h.y,-4.)*step(abs(h.x),11.);
      float pane=step(abs(h.x),7.4)*step(-2.,h.y)*step(h.y,4.)*step(.14,fract(h.x*.27));
      lit=mix(lit,vec3(.13,.072,.047)+amber*pane,min(1.,hut+eave));
      lit+=hut*(.08*grain+.055*sin(h.x*3.7))+.15*eave*grain;
      lit+=.2*bell((h.y+9.6-.48*abs(h.x))*3.)*step(abs(h.x),11.);
      lit*=1.-.52*hut*bell((h.y-1.)*4.);
      lit*=1.-.24*bell((h.y-3.2)*4.)*hut;
      float glowLamp=bell(length(h)*.115);
      lit+=.29*glowLamp*amber;
      vec2 dial=h+vec2(0.,7.5);
      float hour=6.283185*(10.+phase/60.)/12.;
      vec2 hand=vec2(sin(hour),-cos(hour));
      vec2 minute=vec2(sin(phase*.104719755),-cos(phase*.104719755));
      float hands=min(length(dial-hand*clamp(dot(dial,hand),0.,2.)),
                      length(dial-minute*clamp(dot(dial,minute),0.,3.1)));
      lit=mix(lit,vec3(.07,.046,.031),1.-smoothstep(4.,4.65,length(dial)));
      lit+=tint*(1.-smoothstep(3.35,3.74,length(dial)))*smoothstep(.21,.48,hands);
      vec2 girl=h-vec2(15.2,4.);
      float seat=step(abs(girl.x),5.)*step(abs(girl.y-5.),.62);
      float bag=step(abs(girl.x),2.95)*step(abs(girl.y-3.),1.48);
      float head=1.-smoothstep(1.17,1.51,length(girl+vec2(.48,3.1)));
      float coat=step(abs(girl.x),1.59+.14*girl.y)*step(abs(girl.y),2.2);
      float feet=step(abs(girl.x+3.),.61)*step(abs(girl.y-5.),2.2);
      lit=mix(lit,vec3(.04,.04,.048),max(max(head,coat),max(feet,seat)));
      lit=mix(lit,vec3(.54,.23,.072),bag);
      lit+=bag*vec3(.2,.17,.09)*step(abs(abs(girl.x)-1.83),.26);
      float posts=step(.87,fract(h.x*.159))*step(6.,quay)*step(quay,9.)*step(21.,h.x)*step(h.x,24.);
      lit*=1.-.71*posts;
      vec2 pole=h-vec2(-15.,-2.);
      float iron=step(abs(pole.x),.38)*step(abs(pole.y-5.),6.);
      lit*=1.-.7*iron;
      float pool=bell(length(pole)*.29);
      lit+=amber*(.47*pool+1.3*bell(length(pole)*1.2)+.25*bell(length(vec2(pole.x,pole.y-11.))*.2));
      rgb=mix(rgb,lit,night);
    }
    rgb+=night*.04*noiseAt(q*1.8);
    a=glass*mix(smoothstep(.001,.14,solid+lamp+wake+glint+chop),1.,dark);
`
