import { MathUtils } from 'three'

// The tower and the rocks stand in front of a skewed cloth flat.
// Stage the cue once when the order is signed. A saved visit, including
// one in reduced motion, starts on the final exposure.
export function tankSky(patch, state, lamp, lantern) {
  const winch = patch('winch', [391, 241, 440, 241, 440, 295, 391, 295], 0xffffff, 1, 1, 0, 0)
  const cloth = patch('tankSky', [264.7, 35.6, 607, 146.8, 607, 236, 264.7, 128.5], 0xffffff, 1, 1, 0, 0)
  cloth.renderOrder = lantern.renderOrder - 0.5
  cloth.visible = false
  lamp(447, 212, 385, 0xffbe73, 0.54, () => state.value.x)
  const { uniforms } = cloth.material
  const shaft = patch('sunriseBeam', [403, 86, 553, 86, 553, 272, 403, 272], 0xffffff, 1, 1, 0, 0)
  const arc = patch('sunriseArc', [410, 245, 457, 245, 457, 302, 410, 302], 0xffffff, 1, 1, 0, 0)
  shaft.visible = false
  const power = arc.material.uniforms.phase
  for (const mesh of [arc, shaft]) {
    Object.assign(mesh.material.uniforms, { param: uniforms.param, speed: uniforms.speed, phase: power })
  }
  let previous, start
  return (order, fifth, time, reduced) => {
    const mode = order === 'notice' ? 1 : order === 'struck' ? -1 : 0
    if (reduced || !mode) start = undefined
    else if (previous === 0) start = time
    previous = mode
    const duration = mode > 0 ? 3.1 : 2.65
    const progress = start === undefined ? 1 : MathUtils.clamp((time - start) / duration, 0, 1)
    if (progress === 1) start = undefined
    // Only the open shutters pull the cable. The arc lamp changes the
    // light on the brass without winding the drum.
    winch.material.uniforms.param.value = mode < 0 ? progress : 0
    winch.material.uniforms.phase.value = mode > 0 ? progress : 0
    cloth.visible = !!mode && progress > 0
    uniforms.param.value = progress
    uniforms.phase.value = mode
    uniforms.speed.value = fifth ? 1 : 0
    // The arc cools before the morning settles. Restored and reduced
    // visits skip straight to that exposure without a burst of light.
    power.value = mode > 0
      ? MathUtils.smoothstep(progress, 0, 0.22) * (1 - MathUtils.smoothstep(progress, 0.8, 1))
      : 0
    shaft.visible = power.value > 0
    state.value.set(mode > 0 ? MathUtils.smoothstep(progress, 0.5, 1) : 0,
      mode < 0 ? MathUtils.smoothstep(progress, 0.1, 0.94) : 0)
  }
}

export const skyCurtain = `
    vec3 stock=paint(q);
    float u=p.x, v=p.y;
    float grain=noiseAt(q*2.9)-.5;
    // Keep the lamp, balcony, roof and the taper of the tower clear.
    float dx=abs(q.x-359.7);
    float width=clamp(6.1+.077*(q.y-134.),6.1,8.6);
    width=mix(width,8.45,1.-smoothstep(131.5,132.,q.y));
    float roof=120.3+.55*dx;
    float tower=(1.-smoothstep(width-.3,width+.32,dx))*smoothstep(roof-.48,roof+.3,q.y);
    tower=max(tower,(1.-smoothstep(.2,.62,dx))*smoothstep(117.,118.5,q.y));
    float edgeLight=smoothstep(.0,.003,min(u,1.-u))*smoothstep(0.,.009,min(v,1.-v));
    a=(1.-tower)*edgeLight;
    if(phase>0.){
      // The arc lamp passes through ink, slate and the fifth gel. The
      // warm light moves from the painted horizon up the existing folds.
      float development=param-.21*(.81-v);
      float lumCloud=lum(stock);
      vec3 gel=mix(vec3(.018,.024,.046),vec3(.11,.12,.32),smoothstep(.04,.22,development));
      gel=mix(gel,vec3(.41,.49,.63),smoothstep(.21,.38,development));
      vec3 fifth=mix(vec3(1.,.37,.51),vec3(.83,.64,.79),speed);
      gel=mix(gel,fifth,smoothstep(.36,.53,development));
      gel=mix(gel,vec3(1.12,.67,.23),smoothstep(.55,.78,development));
      float sun=bell((u-.58)*13.)*bell((v-.795)*9.);
      float bank=bell((v-.79)*4.);
      float sea=smoothstep(.78,.838,v);
      float textureLight=(lumCloud-lum(blurPaint(q,5.2)))*.68;
      vec3 morning=gel*(.34+1.11*lumCloud+textureLight+.22*bank)+stock*.21;
      morning+=vec3(1.,.91,.59)*sun*smoothstep(.59,.88,param);
      morning*=1.-.41*sea;
      morning+=vec3(.22,.23,.22)*smoothstep(.68,.98,development)*(.7+lumCloud)*(1.-sea);
      rgb=mix(stock,morning+grain*.027,smoothstep(.0,.11,param));
    }else{
      // Lift the cloth, then fold back the two shutter banks. A few rows
      // of lamps pick out the distant quay and break up in the black sea.
      float lift=smoothstep(.03,.62,param);
      float opening=smoothstep(.38,.98,param);
      float frame=abs(u-.5)*2.;
      float ripple=noiseAt(vec2(q.x*.48,v*117.));
      float water=smoothstep(.64,.65,v);
      vec3 night=mix(vec3(.018,.025,.049),vec3(.105,.182,.244),smoothstep(.04,.69,v));
      night*=.62+.43*cloud(vec2(u*5.,v*2.7));
      night=mix(night,vec3(.025,.056,.084)*(.41+ripple),water);
      float site=u*51.;
      float building=hash(floor(site*.5)+13.);
      float roofline=.637-.072*building-.012*hash(floor(site*2.));
      float city=smoothstep(roofline-.005,roofline+.003,v)*(1.-smoothstep(.642,.653,v));
      night=mix(night,vec3(.016,.026,.046),city);
      float lamp=hash(floor(site)+6.);
      float lane=.648+.014*sin(floor(site)*.49);
      float r=fract(site)-.5;
      vec3 light=mix(vec3(.43,.76,.97),vec3(1.,.61,.21),step(.41,lamp));
      float dotLight=bell(r*7.)*bell((v-lane)*185.)+.22*bell(r*2.3)*bell((v-lane)*37.);
      float glint=bell((r+.38*(ripple-.5))*4.5)*water*smoothstep(.43,.89,ripple)*exp(-12.*abs(v-lane));
      night+=light*(dotLight+.57*glint)*smoothstep(.24,.48,lamp);
      float panes=abs(fract(6.*u)-.5);
      night*=1.-.86*smoothstep(.465,.49,panes);
      night+=vec3(.048,.058,.069)*bell((panes-.467)*125.);
      float folds=fract(8.*(frame-opening)/max(.09,1.-opening));
      vec3 shutter=vec3(.086,.106,.132)*(.46+.33*folds+.86*bell((folds-.08)*17.));
      night=mix(night,shutter,smoothstep(-.004,.004,frame-opening+.034));
      float bottom=1.-.97*lift;
      vec3 cloth=paint(q+vec2(0.,lift*87.));
      cloth*=1.-.17*bell((v-bottom+.061)*44.);
      cloth=mix(cloth,vec3(.19,.15,.104),smoothstep(bottom-.03,bottom-.024,v));
      rgb=mix(cloth,night+grain*.024,smoothstep(bottom-.005,bottom+.003,v));
      rgb=mix(stock,rgb,smoothstep(.0,.09,param));
    }
`

// Both ends of the beam follow the same exposure stops as the cloth.
const arcColour = `
    float development=param;
    vec3 gel=mix(vec3(.29,.35,.56),vec3(.36,.43,.82),smoothstep(.04,.22,development));
    gel=mix(gel,vec3(.65,.79,.91),smoothstep(.21,.38,development));
    vec3 fifth=mix(vec3(1.,.37,.51),vec3(.83,.64,.79),speed);
    gel=mix(gel,fifth,smoothstep(.36,.53,development));
    gel=mix(gel,vec3(1.,.72,.34),smoothstep(.55,.78,development));
    gel=mix(gel,vec3(1.,.91,.68),smoothstep(.78,.96,development));
`

export const sunriseBeam = arcColour + `
    // Broad fan from the hood to the cloth, feathered at the top seam.
    vec2 ray=q-vec2(443.4,255.4);
    float h=-ray.y;
    float side=ray.x-.28*h;
    float width=4.1+.38*max(0.,h);
    float u=side/width;
    float cut=1.-smoothstep(.75,1.18,abs(u));
    float cloth=smoothstep(0.,36.,q.y-36.-.325*(q.x-265.));
    float smoke=cloud(q*vec2(.084,.16)+time*vec2(.45,.14));
    float falloff=1.-smoothstep(18.,189.,h);
    float streak=softNoise(vec2(14.*u+time*.11,.038*h));
    float body=cut*(.14+.41*smoke+.16*streak+.39*bell(3.*u));
    float dust=pow(noiseAt(q*1.33+vec2(-.91,1.27)*time),19.);
    float glow=bell(length(ray)*.058);
    rgb=mix(gel,vec3(1.,.97,.83),.53*glow);
    a=phase*fade*cloth*(.49*glow+smoothstep(-1.,4.,h)*falloff*(body*.66+cut*dust));
`

export const sunriseArc = arcColour + `
    vec2 d=q-vec2(440.6,261.);
    float aa=max(.1,.62*fwidth(d.x));
    vec3 brass=vec3(.72,.45,.21);
    vec3 steel=vec3(.34,.42,.42);
    vec3 iron=vec3(.047,.065,.072);
    vec3 key=vec3(1.,.88,.63);
    vec2 foot=d-vec2(0.,27.);
    foot.y-=.31*foot.x;
    vec2 box=d-vec2(-12.6,31.2);
    box.y-=.3*box.x;
    float heel=max(abs(box.x+.8)-8.,0.);
    float contact=bell(heel*.32)*bell((box.y-.63)*.55);
    float shadow=max(contact,bell(foot.y*.24)*bell((foot.x+3.)*.079));
    rgb=paint(q)*(.97-.74*shadow);
    a=shadow*fade;
    // Two feet on the camera rails and a telescoping steel column.
    float flex=d.x+3.9+1.97*sin(.34*d.y);
    float cable=max(abs(flex)-.45,abs(d.y-15.6)-10.3);
    float post=max(abs(d.x)-1.24,abs(d.y-14.)-9.);
    float brace=max(abs(abs(d.x)-.64*(d.y-16.))-.9,abs(d.y-21.)-5.3);
    float strut=min(cable,min(post,brace));
    float gate=1.-smoothstep(-aa,aa,strut);
    vec3 metal=iron+steel*(.51*bell((strut+.43)*3.)+.8*bell((d.x+.56)*4.));
    metal=mix(metal,iron+steel*.26*bell((flex+.32)*3.2),step(cable,min(post,brace)));
    metal+=brass*.58*bell((d.y-14.4)*1.25)*step(abs(d.x),1.5);
    rgb=mix(rgb,metal,gate);
    a=max(a,gate);
    float base=max(abs(d.x)-8.6,abs(foot.y+1.6)-1.34);
    float wheels=length(vec2(abs(d.x)-6.7,foot.y));
    gate=1.-smoothstep(-aa,aa,min(base,wheels-1.76));
    rgb=mix(rgb,iron+brass*.53*bell(wheels*1.64)+steel*.66*bell((foot.y+2.74)*4.),gate);
    a=max(a,gate);
    // Ribbed housing, tilted up on a brass trunnion. Keep the back in shadow.
    vec2 drum=mat2(.91,-.415,.415,.91)*d;
    float shell=length(vec2(drum.x,max(0.,abs(drum.y)-3.35)*1.38));
    float rib=abs(mod(drum.y+.6,2.25)-1.125);
    float profile=min(shell-6.36,max(abs(drum.x)-6.78,abs(drum.y)-3.72));
    gate=1.-smoothstep(-aa,aa,profile);
    float edgeKey=bell((drum.x+4.9)*.72);
    metal=iron+steel*(.73*edgeKey+.51*bell((drum.x-5.8)*1.45));
    metal*=.71+.43*smoothstep(.04,.63,rib);
    metal+=brass*.63*bell((drum.y-4.5)*2.4);
    metal+=gel*phase*.36*bell((drum.y+4.)*.38);
    rgb=mix(rgb,metal,gate);
    a=max(a,gate);
    // A worn stirrup wraps around the pivot and meets the post.
    float bracket=max(abs(d.x-1.1+.14*d.y)-1.18,abs(d.y-5.)-4.2);
    gate=1.-smoothstep(-aa,aa,bracket);
    rgb=mix(rgb,iron+steel*.62*bell((bracket+.26)*3.2),gate);
    a=max(a,gate);
    float hub=length(drum-vec2(1.28,1.34));
    gate=1.-smoothstep(2.22-aa,2.22+aa,hub);
    rgb=mix(rgb,brass*(.17+.55*bell((hub-1.63)*3.))+key*.8*bell(hub*2.1),gate);
    a=max(a,gate);
    vec2 lens=drum+vec2(0.,6.21);
    float ring=length(lens*vec2(1.,2.27));
    gate=1.-smoothstep(6.9-aa,6.9+aa,ring);
    vec3 glass=iron+steel*.4*bell((ring-3.9)*1.2);
    glass+=brass*(.48+.34*bell((lens.x+4.)*.48))*bell((ring-5.96)*1.8);
    glass+=key*.64*bell((ring-6.5)*3.1)*step(lens.y,0.);
    glass+=phase*(gel+.57*key)*bell(ring*.158);
    rgb=mix(rgb,glass,gate);
    a=max(a,gate);
    // Five staggered gel frames in a shallow case by the stand.
    vec2 endCap=vec2(box.x-11.15,box.y+3.4+.98*(box.x-11.15));
    gate=1.-smoothstep(-aa,aa,max(abs(endCap.x)-1.43,abs(endCap.y)-2.35));
    rgb=mix(rgb,iron+steel*.44*bell((endCap.y+2.1)*2.9),gate);
    a=max(a,gate);
    for(int j=0;j<5;j++){
      float i=float(j);
      vec2 pane=box-vec2(2.38*i-4.76,-8.2+.82*i);
      pane.x-=pane.y*(i*.089-.14);
      float edgeD=max(abs(pane.x)-4.38,abs(pane.y)-5.7);
      gate=1.-smoothstep(-aa,aa,edgeD);
      vec3 filterCol=j==0?iron:j==1?vec3(.12,.18,.41):j==2?steel:j==3?fifth:vec3(.95,.54,.13);
      vec3 frame=filterCol*(.46-.033*pane.y+.27*bell((pane.x+pane.y*.34)*1.5));
      frame=mix(frame,iron+.8*brass*bell((pane.y+5.55)*4.),smoothstep(-1.42,-.73,edgeD));
      rgb=mix(rgb,frame,gate);
      a=max(a,gate);
    }
    float crate=max(abs(box.x)-10.,abs(box.y+1.62)-2.24);
    gate=1.-smoothstep(-aa,aa,crate);
    vec3 wood=iron+brass*(.16+.26*bell((box.y+3.61)*3.)+.41*bell((abs(box.x)-8.4)*2.));
    wood+=key*.51*bell((abs(box.x)-8.4)*3.3)*bell((box.y+2.7)*3.7);
    wood+=steel*.75*bell(max(abs(box.x)-1.52,0.)*2.)*bell((box.y+1.74)*1.29);
    rgb=mix(rgb,wood,gate);
    a=max(a,gate);
    rgb*=vec3(.87,.93,.99)*(.78+.21*noiseAt(q*2.6)+.18*softNoise(q*1.33));
    rgb+=gel*phase*(.23*bell(length(d)*.081)+.16*bell((box.y+7.5)*.093));
`
