import * as T from 'three'

// One draw for all drifting material. Positions and travel distances use the
// same painting units as the architecture. Only time and pixel scale change.
export function particles(scene, clouds, scale, map, dimensions) {
  const origins = [],
    motion = [],
    colors = []
  let seed = 47
  const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  for (const { x, y, w, h, count, color, mode } of clouds) {
    const tint = new T.Color(color).convertLinearToSRGB()
    const type = { dust: 0, ember: 1, leaf: 2, moth: 3, petal: 4, firefly: 5, bee: 6 }[mode]
    for (let i = 0; i < count; i++) {
      const ox = x + (random() - 0.5) * w
      const phase = random(), rate = random(), span = random()
      // Pair each petal with a footprint in the same draw, without
      // advancing the seed or shifting any other particle's timing.
      if (mode === 'petal') {
        origins.push(ox, y, 7)
        motion.push(phase, h, rate, span)
        colors.push(0.12, 0.046, 0.028)
      }
      origins.push(ox, y, type)
      motion.push(phase, h, rate, span)
      colors.push(...tint.toArray())
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(origins, 3))
  geometry.setAttribute('motion', new T.Float32BufferAttribute(motion, 4))
  geometry.setAttribute('tint', new T.Float32BufferAttribute(colors, 3))
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    stencilWrite: true,
    stencilWriteMask: 0,
    stencilFunc: T.EqualStencilFunc,
    stencilFuncMask: 1,
    stencilRef: 0,
    uniforms: {
      plate: { value: map },
      dimensions: { value: dimensions },
      time: { value: 0 },
      scale: { value: scale },
      pixels: { value: 1 },
      porter: { value: new T.Vector2() },
      eddies: { value: Array.from({ length: 4 }, () => new T.Vector4(0, 0, 0, 0)) },
    },
    vertexShader: `
      uniform float time,scale,pixels;
      uniform sampler2D plate;
      uniform vec2 porter,dimensions;
      uniform vec4 eddies[4];
      attribute vec4 motion;
      attribute vec3 tint;
      varying vec3 rgb;
      varying float flutter,resting;
      varying float alpha,angle,mode;
      void main(){
        mode=position.z;
        resting=0.;
        float altitude=0.;
        vec2 pt=position.xy;
        float s=time+motion.z*27.;
        float size=1.25+motion.w*1.94;
        float age=fract(time*(.043+.052*motion.z)+motion.x);
        rgb=mix(tint,vec3(1.),.22);
        angle=s;
        if(mode==0.){
          pt.y+=(.5-age)*motion.y;
          pt.x+=scale*(13.*sin(.55*s)+6.*cos(1.2*s)+age*11.);
          vec2 away=(pt-porter)/scale;
          float gust=exp(-dot(away,away)*.00072);
          pt+=scale*gust*(away*.82+vec2(4.*sin(3.*s),-9.));
          alpha=(.17+.42*motion.z)*(.7+.3*sin(s*2.))+.2*gust;
          size*=1.+.27*gust;
        }else if(mode==1.){
          age=fract(time*(.33+.4*motion.z)+motion.x);
          pt.y+=(.5-age)*motion.y;
          pt.x+=scale*age*(15.*sin(s*2.8)+8.);
          alpha=.99-.7*age;
          angle=.3*sin(s*2.8);
          size*=1.72;
          rgb=mix(vec3(.87,.26,.037),tint,1.-age);
        }else if(mode==4.||mode==7.){
          // A draught travels down the row. As a petal clears the bough
          // it rolls, drifts out over the path and settles on the tile.
          age=fract(time*(.074+.056*motion.z)+motion.x);
          float progress=min(1.,age/.84);
          float air=1.-smoothstep(.71,1.,progress);
          float wind=1.19*time-.032*pt.x;
          float roll=3.16*s+.83*sin(wind);
          float drift=scale*(31.*sin(wind)+16.*sin(roll)*motion.w);
          pt.x+=drift*air+scale*(16.+61.*motion.w)*progress;
          // The leading edge catches once. The blade then skates
          // along the tile as the trailing edge drops.
          float slide=clamp((age-.84)/.046,0.,1.);
          float tip=4.*slide*(1.-slide);
          pt.x+=scale*(2.1+4.5*motion.w)*slide*(2.-slide);
          float tile=169.+.425*pt.x+31.*motion.z;
          float start=pt.y-.47*motion.y;
          altitude=max(0.,(tile-start)*(1.-progress)/scale-air*7.*sin(roll))+(1.1+1.72*motion.w)*tip;
          pt.y=tile-scale*altitude;
          angle=mix(.4+2.7*motion.z,1.23*sin(roll)+.83*sin(wind)+1.4*progress,air);
          angle+=(.25+.38*motion.z)*tip+(3.4*motion.w-1.83)*slide;
          size=5.8+5.6*motion.w;
          alpha=.95;
          rgb=tint*(.93+.14*motion.w);
        }else if(mode==2.){
          age=fract(time*(.081+.062*motion.z)+motion.x);
          pt.y+=(age-.5)*motion.y+scale*6.*sin(s*2.2);
          pt.x+=scale*(27.*sin(s*1.12)+49.*age);
          size=5.+motion.w*7.;
          alpha=.83;
          angle=.86*sin(2.2*s)+s*.51;
          rgb=tint*(.44+.54*motion.w);
        }else if(mode==5.){
          pt.y+=(motion.x-.5)*motion.y;
          pt+=scale*vec2(29.*sin(s*.88)+11.*cos(s*1.81),16.*sin(s*1.41)+5.*sin(s*2.72));
          size=7.+8.*motion.w;
          alpha=.28+.71*pow(.5+.5*sin(s*3.),2.);
        }else{
          float dash=.5+.5*sin(s*1.8);
          pt.y+=(motion.x-.5)*motion.y;
          pt+=scale*vec2(11.*sin(s*2.2)+dash*7.*cos(s*4.6),9.*sin(s*2.4)+3.*sin(s*6.2));
          alpha=.92;
          angle=atan(cos(s*2.4),cos(s*2.2)-1.4*dash*sin(s*4.6)) + 1.57;
          size=mode==6.?5.+motion.w*2.:8.+motion.w*4.;
          rgb=tint;
        }
        // A short history of the coat's passage. The two sides of the wake
        // rotate in opposite directions, carrying nearby motes behind it.
        if(mode!=1.){
          vec2 push=vec2(0.);
          float strength=0.;
          for(int i=0;i<4;i++){
            vec2 v=eddies[i].zw;
            vec2 d=(pt-eddies[i].xy)/scale;
            vec2 normal=vec2(-v.y,v.x);
            float side=tanh(dot(d,normal)*.17);
            float weight=exp(-dot(d,d)/1150.)*(1.-float(i)*.16);
            push+=weight*(side*normal*13.+v*(7.-float(i)*3.));
            strength+=weight*length(v);
          }
          pt+=scale*push*(mode==0.?1.:.75);
          if(mode==0.)alpha+=.21*strength;
          else angle+=strength*.91;
          if(mode==4.||mode==7.){
            // A passing coat turns up the loose edge. Move the
            // footprint with the draught but keep it on the path.
            float lift=7.*smoothstep(.04,1.2,strength)*(1.-smoothstep(0.,16.,altitude));
            altitude+=lift;
            pt.y-=scale*lift;
            resting=1.-smoothstep(0.,7.,altitude);
            size*=1.-.16*resting;
            if(mode==7.){
              float blur=smoothstep(0.,27.,altitude);
              pt+=scale*vec2(-.26*altitude,altitude+1.18+.08*altitude);
              size*=1.35+1.06*blur;
              alpha=(.93-.73*blur)*(1.-smoothstep(17.,39.,altitude));
              rgb=tint;
            }
          }
        }
        vec3 light=textureLod(plate,vec2(pt.x,dimensions.y-pt.y)/dimensions,4.).rgb;
        float illum=dot(light,vec3(.24,.66,.10));
        if(mode==0.){
          alpha*=.23+1.31*smoothstep(.012,.39,illum);
          rgb=mix(rgb,sqrt(light),.23);
        }
        // The same ivory wings go russet in silhouette against a lampshade.
        if(mode==3.)rgb=mix(tint,vec3(.75,.45,.23),smoothstep(.14,.68,illum));
        if(mode==4.||mode==7.){
          if(mode==4.)rgb*=.78+.4*smoothstep(.012,.36,illum);
          alpha*=smoothstep(.01,.17,age)*(1.-smoothstep(.88,1.,age));
        }else if(mode<5.)alpha*=smoothstep(0.,.2,age)*smoothstep(0.,.25,1.-age);
        alpha*=smoothstep(.0003,.005,illum);
        flutter=sin(s*(mode==6.?78.:mode==3.?37.:3.6));
        if(mode==4.)flutter=mix(flutter,.1+.51*motion.w,smoothstep(.68,.84,age));
        vec3 origin=vec3(pt.x-512.,0.,(pt.y-700.)/.425);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(origin,1.);
        gl_PointSize=clamp(size*pixels*scale,1.,48.);
      }`,
    fragmentShader: `
      varying float angle,alpha,mode;
      varying vec3 rgb;
      varying float flutter,resting;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        float a=alpha;
        vec3 col=rgb;
        if(mode==4.)q.y*=1.+.71*resting;
        vec2 p=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*q;
        if(mode==0.) a*=exp(-5.*dot(q,q));
        else if(mode==7.){
          vec2 oval=q*vec2(1.,1.83);
          a*=exp(-dot(oval,oval)*(3.6+1.3*resting));
        }
        else if(mode==5.) a*=exp(-dot(q,q)*74.)+.19*exp(-dot(q,q)*5.);
        else if(mode==1.){
          a*=exp(-dot(p*p,vec2(46.,7.)))+.23*exp(-dot(p,p)*4.);
        }else if(mode==4.){
          float u=p.x;
          float v=(p.y+.18*u*u)/(.68+.26*flutter);
          float notch=.22*exp(-52.*v*v)*(1.-smoothstep(-.72,-.28,u));
          float curve=length(vec2((u+.13-notch)*1.39,v*(1.61+.57*u)));
          float edge=clamp(fwidth(curve)*.52,.06,.49);
          float rib=exp(-19.*abs(v+.08*u));
          float fold=smoothstep(-.23,.3,v);
          col=mix(rgb*vec3(.86,.65,.59),rgb*1.19,fold);
          col+=vec3(.14,.095,.085)*(rib+.58*smoothstep(.57,1.,curve));
          col+=resting*(vec3(.14,.17,.13)-vec3(.29,.25,.22)*smoothstep(.55,1.08,curve));
          a*=1.-smoothstep(1.-edge,1.+edge,curve);
        }else if(mode==2.){
          float u=p.x;
          float v=p.y/(.6+.31*flutter)+.14*(u*u-.37);
          float profile=1.-u*u*1.54;
          float shape=profile*(.41+.054*sin(23.*u));
          float blade=smoothstep(-.085,.08,shape-abs(v));
          float rib=exp(-abs(v)*21.);
          col*=.82+.22*flutter+.25*sign(v)+.31*rib;
          a*=blade;
        }else if(mode==3.){
          // Two overlapping fans, like the silk moth on the hat. Bank
          // the outer wing into the turn and let the tips trail the fold.
          float bank=.06*sin(angle)*sign(p.x);
          float u=abs(p.x)/(.68+.26*flutter+bank);
          float v=p.y+u*(.29-.12*flutter+bank);
          float fore=length(vec2((u-.47)*2.2,(v+.07)*3.45))+.34*u*v;
          float hind=length(vec2((u-.33)*3.27,(v-.24)*4.22));
          float edge=min(fore,hind);
          float eye=length(vec2(u-.59,v+.04));
          float bar=abs(u-.79+.56*v*v);
          vec3 silk=rgb*(.88+.12*flutter+bank);
          silk*=1.-.37*smoothstep(.57,.97,edge)-.21*(1.-smoothstep(.01,.08,bar));
          silk+=vec3(.11,.09,.07)*(1.-smoothstep(.16,.68,hind));
          silk=mix(silk,vec3(.29,.15,.12),1.-smoothstep(.056,.135,eye));
          float body=1.-smoothstep(.53,1.19,length(p*vec2(8.9,2.05)));
          col=mix(silk,vec3(.27,.14,.09),body);
          a*=max(body,1.-smoothstep(.81,1.1,edge));
        }else{
          float f=.66+.29*flutter;
          vec2 w=vec2(abs(p.x)/f,p.y);
          float fore=length((w-vec2(.46,-.18+.25*flutter))*vec2(2.4,3.7));
          float hind=length((w-vec2(.29,.20))*vec2(3.45,4.7));
          float wing=1.-smoothstep(.71,1.09,min(fore,hind));
          float body=1.-smoothstep(.63,1.17,length(p*vec2(4.9,2.35)));
          vec3 shell=vec3(.55,.29,.05)*(.51+.46*sin(24.*p.y));
          col=mix(mix(rgb,vec3(.93,.88,.76),.53)*(.76+.17*flutter),shell,body);
          a*=max(body,wing*.49);
        }
        gl_FragColor=vec4(col,a);
      }`,
  })
  const mesh = new T.Points(geometry, material)
  mesh.name = 'Atmosphere • suspended particles'
  mesh.frustumCulled = false
  mesh.renderOrder = 3
  scene.add(mesh)
  const history = material.uniforms.eddies.value.map((e) => e.clone())
  let last, previous
  return (t, pixels, p, reduced) => {
    if (!reduced) {
      const y = p.y - 47 * scale
      material.uniforms.porter.value.set(p.x, y)
      const dt = last === undefined ? 1 : t - last
      if (dt > 0.42 || dt < 0) for (const e of history) e.set(p.x, y, 0, 0)
      if (dt >= 0.085 || dt < 0) {
        const dx = (p.x - history[0].x) / (170 * scale * Math.max(dt, 0.085))
        const dy = (y - history[0].y) / (115 * scale * Math.max(dt, 0.085))
        for (let i = 3; i > 0; i--) history[i].copy(history[i - 1])
        history[0].set(p.x, y, Math.tanh(dx), Math.tanh(dy))
        last = t
      }
      const amount = 1 - Math.exp(-Math.max(0, t - (previous ?? t)) * 15)
      material.uniforms.eddies.value.forEach((e, i) => e.lerp(history[i], amount))
      previous = t
    }
    material.uniforms.time.value = t
    material.uniforms.pixels.value = pixels
  }
}
