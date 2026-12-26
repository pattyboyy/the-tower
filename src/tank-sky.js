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
