import { PlaneGeometry, MathUtils } from 'three'
import { windowShadow, shadowProjection } from './sunset.js'
import { sin, cos } from './navigation.js'

const { smoothstep } = MathUtils

// The two pulls wind the web onto the barrel and let it back out. The
// pawl meets the stop on the third sound. No integration or frame history.
export function rollerAngle(time) {
  const s = time % 23
  const impact = Math.max(0, s - 6.53)
  return (
    1.51 * (smoothstep(s, 5, 5.76) - smoothstep(s, 5.85, 6.53)) -
    0.127 * Math.sin(impact * 21) * Math.exp(-5.5 * impact) * (1 - smoothstep(impact, 0.92, 1.36))
  )
}

// The top batten falls along the wall in world Z. Build a hanging sheet in
// that plane. UVs remain in the unstrained cloth as the bottom takes up.
function hang(drop) {
  const cloth = new PlaneGeometry(1, 1, 84, 54)
  const { position, uv } = cloth.attributes
  for (let i = 0; i < position.count; i++) {
    const x = 225.4 + 283.3 * uv.getX(i)
    const bottom = 442.3 - 0.539 * (x - 225.4)
    position.setXYZ(i, x - 512, (uv.getY(i) * 196.1) / cos, (bottom - 700) / sin)
  }
  drop.geometry.dispose()
  drop.geometry = cloth
  drop.material.vertexShader = `
  uniform float time,param;
  varying vec2 p,q;
  varying vec4 clothLight;
  void main(){
    p=vec2(uv.x,1.-uv.y);
    q=vec2(position.x+512.,position.z*.425+700.-${cos}*position.y);
    float along=p.x, down=p.y;
    float pin=smoothstep(0.,.056,min(along,1.-along))*sin(3.14159265*down);
    float s=mod(time,23.);
    float pull=s-5.-(1.-down)*.6-along*.37;
    float jolt=s-6.53-(1.-down)*.89-along*.35;
    float wave=sin(8.2*pull)*exp(-2.2*max(0.,pull))*smoothstep(0.,.1,pull)
          -sin(11.3*jolt)*exp(-2.63*max(0.,jolt))*smoothstep(0.,.094,jolt);
    float edge=sin(3.14159265*along);
    float gust=.49+.22*sin(.76*time-5.1*along)+.28*sin(.49*time+3.6*down);
    float seam=along*40.+.86*sin(down*5.+along*7.+time*.47);
    float fold=.77*sin(seam)+.4*sin(1.76*seam+.4)+.17*sin(3.02*seam+1.);
    float bow=pin*(gust*(3.*edge+fold)+3.6*wave+param*(1.62+.51*fold));
    vec3 v=position+vec3(.785,0.,.619)*bow;
    v.y+=pin*(param*4.18*down+wave*1.14);
    // Follow the shafts (62 across for 238 down), including the lift
    // at the hem. Keep q in the unstrained painting for colour lookup.
    vec2 site=vec2(v.x+512.,v.z*.425+700.-${cos}*v.y)-vec2(296.,198.);
    float beam=(site.x*238.-site.y*62.)/(238.+.539*62.);
    clothLight=vec4(bow,pin*(gust+param*.44)*(cos(seam)+.82*cos(seam*1.76+.4)),wave*pin,beam);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
  }`
}

export function scenicLoft(fx) {
  const { patch, rect, lamp } = fx
  const soft = 0xffe3b6
  const drop = patch('paintedDrop', rect(367, 268, 285, 198, -76.5), soft, 1, 1, 0, 0)
  hang(drop)
  const gain = new Float32Array(3)
  drop.material.uniforms.windowGain = { value: gain }
  // Sit beneath the window beams, grain and the painted gulls.
  drop.renderOrder = -116
  const roller = patch('calico', rect(369, 374.6, 293, 22, -79), soft, 1, 1, 0, 0)
  const cord = patch('hemp', rect(219, 365, 10, 169), soft, 1, 1, 0, 0)
  const wheel = patch('windlass', rect(229, 455, 43, 36), soft, 1, 1, 0, 0)
  const pools = []
  fx.paintingFloor = pools
  for (let i = 0; i < 3; i++) {
    const x = 358 + 81 * i,
      y = 436 - 43.7 * i
    const pool = patch('loftSun', rect(x, y, 120, 87, 25), soft, 0.85, 1, 0, i)
    Object.assign(pool.material, { stencilFuncMask: 5, stencilRef: 4 })
    pools.push(pool)
    lamp(x, y - 11, 98, soft, 0.17, (t) => windowSun(t, i))
  }
  const spot = patch('loftSpot', rect(699, 359, 114, 143), 0xffc178, 1, 1, 0, 0)
  const driven = [drop, roller, cord, wheel]
  return (time) => {
    const angle = rollerAngle(time)
    spot.material.uniforms.param.value = angle
    for (const mesh of driven) mesh.material.uniforms.param.value = angle
    for (let i = 0; i < pools.length; i++) {
      const strength = windowSun(time, i)
      gain[i] = strength
      pools[i].material.uniforms.param.value = strength
    }
  }
}
function windowSun(time, i) {
  return 0.73 + 0.22 * Math.sin(0.48 * time - i * 1.15) + 0.13 * Math.cos(0.77 * time - 1.4 * i)
}

// The high end window looks along the gallery. Its stiles fall almost
// parallel to the boards, while the transom crosses the landing.
const level = 136, dx = 0.96, dy = 0.42

// The lower floor receives three windows above the canvas. Project
// once for all three panes, separately from the high gallery window.
const paintX = 0.31, paintY = 0.2
export function gallerySun(scene, { patch, paintingFloor }, scale) {
  const boards = patch('loftGallery', [595, 145, 733, 221, 733, 280, 595, 204], 0xffe6ae, 1, 1, 0, 0)
  const project = windowShadow(scene, boards, scale, dx, dy, level)
  const lower = windowShadow(scene, paintingFloor[0], scale, paintX, paintY, 0)
  // Reproject each step into the lower window's shadow plane. The
  // gallery uses a different direction and keeps its own silhouette.
  const stair = patch('loftStair', [488, 422, 637, 215, 678, 237, 529, 444], 0xffdfa0, 1, 1, 0, 0)
  stair.material.uniforms.sunShadow = paintingFloor[0].material.uniforms.sunShadow
  stair.material.uniforms.param = paintingFloor[2].material.uniforms.param
  const weight = { value: 0 }
  for (const pool of paintingFloor) {
    pool.material.uniforms.sunShadow = paintingFloor[0].material.uniforms.sunShadow
    pool.material.uniforms.floorWeight = weight
  }
  return {
    clock: boards.material.uniforms.time,
    update(p) {
      boards.material.uniforms.param.value = smoothstep(p.h ?? 0, level - 12, level)
      if (boards.material.uniforms.param.value > 0) project()
      weight.value = 1 - smoothstep(p.h ?? 0, 0, 12)
      lower()
    },
  }
}

export const galleryWindow = `
  float paintWindow(vec2 c){
    // The three clerestories each have three lights separated by narrow stiles.
    vec2 z=vec2(c.x-.31*c.y,c.y+.16*c.x);
    vec2 falloff=z*vec2(1.31,1.82);
    float gain=exp(-dot(falloff,falloff));
    float frame=1.-smoothstep(.46,.67,abs(z.x));
    float pane=smoothstep(.015,.078,abs(abs(z.x+.04*z.y)-.187));
    float head=1.-smoothstep(.31,.56,abs(z.y-.025*sin(14.*z.x)));
    float slot=frame*head*(.22+.78*pane);
    return .32*gain+slot*(.71+.61*gain);
  }
  float daylight(vec2 site,float seconds){
    float u=site.y-${dy / dx}*site.x+78.;
    float v=site.x+.92*u;
    float window=smoothstep(-20.,-13.,u)*(1.-smoothstep(9.,19.,u));
    float frame=smoothstep(.5,3.4,abs(abs(u)-5.6));
    float bar=smoothstep(.9,4.1,abs(v-646.));
    float sky=.76+.17*sin(.48*seconds-2.3+.031*u)+.09*cos(.77*seconds-2.8);
    return window*(.16+.84*frame)*(.22+.78*bar)*sky;
  }
`
export const galleryProjection = galleryWindow + shadowProjection + `
  vec3 jointOnBoards(vec3 joint){ return vec3(joint.x,joint.y/${sin},joint.z); }
  float porterShadow(vec2 q){
    // Measure penumbra in floor space. Keep the neck narrower than
    // the head and split the coat into individual legs below its hem.
    vec2 pt=vec2(q.x,q.y/${sin});
    vec3 head=jointOnBoards(sunShadow[0]);
    vec3 shoulder=jointOnBoards(sunShadow[1]);
    vec3 hips=jointOnBoards(sunShadow[2]);
    vec3 neck=mix(head,shoulder,.48);
    neck.z=.51*head.z;
    float shadow=max(castStrip(pt,head,neck,4.8),castStrip(pt,neck,shoulder,4.5));
    shadow=max(shadow,castStrip(pt,shoulder,hips,3.8));
    hips.z*=.57;
    shadow=max(shadow,castStrip(pt,hips,jointOnBoards(sunShadow[3]),2.6));
    shadow=max(shadow,castStrip(pt,hips,jointOnBoards(sunShadow[4]),2.6));
    return shadow;
  }
`

export const galleryCoat = `
  if(actorAnchor.y<12.){
    vec2 site=floorPt+actorWorld.y*vec2(${paintX},${paintY});
    float i=clamp(floor((site.x-358.)/81.+.5),0.,2.);
    vec2 delta=site-vec2(358.+81.*i,436.-43.7*i);
    vec2 uv=vec2(delta.x/60.,(delta.y-25.*delta.x/60.)/43.5);
    float edge=1.-smoothstep(.52,.67,abs(uv.x));
    float strength=.73+.22*sin(.48*gallerySunTime-i*1.15)+.13*cos(.77*gallerySunTime-1.4*i);
    float floorLine=site.y-449.+.539*(site.x-230.);
    float gate=(1.-smoothstep(0.,12.,actorAnchor.y))*edge*smoothstep(18.,36.,floorLine);
    float sun=gate*strength*paintWindow(uv);
    vec3 ray=normalize(vec3(-${paintX},1.,-${paintY / sin}));
    float shine=rim*smoothstep(-.42,.52,dot(ray,n));
    color+=vec3(1.,.81,.52)*sun*(3.15*response(n,viewRay,ray,base,finish,rim)+.15*base+1.05*shine*sqrt(base));
  }
  if(actorAnchor.y>${level - 12}.){
    float rise=actorWorld.y-${level}.;
    vec2 site=q+rise*vec2(${dx},${dy + cos});
    float landing=smoothstep(${level - 12}.,${level}.,actorAnchor.y);
    float gate=landing*smoothstep(549.,591.,floorPt.x)*(1.-smoothstep(680.,724.,floorPt.x));
    vec3 ray=normalize(vec3(-${dx},1.,-${dy / sin}));
    float transmitted=daylight(site,gallerySunTime)*gate;
    float edgeLight=rim*smoothstep(-.33,.44,dot(ray,n));
    color*=mix(vec3(1.),vec3(.67,.75,.86),gate);
    color+=vec3(1.,.81,.49)*transmitted*(4.4*response(n,viewRay,ray,base,finish,rim)+.22*base+1.23*edgeLight*sqrt(base));
  }
`

export const scenicFragments = {
  loftStair: `
    // Distance up the flight is constant across each painted nosing.
    float climb=(439.-q.y+.54*(q.x-505.))/287.46;
    float side=q.x-505.+.72*(q.y-439.);
    float mask=smoothstep(-24.,-20.,side)*(1.-smoothstep(15.+4.*climb,19.+4.*climb,side));
    mask*=smoothstep(.045,.13,climb)*(1.-smoothstep(.91,1.,climb));
    vec2 site=q+clamp(climb,0.,1.)*136.*vec2(${paintX},${paintY+cos});
    // Window bars break across the risers. Keep the shadow of a
    // moving foot continuous on the incline, even between two steps.
    float tread=fract(climb*(26.58+.58*climb)+.01);
    float offset=2.6*(smoothstep(.0,.39,tread)-tread);
    float along=site.x+.73*site.y-896.+offset;
    float pane=1.-smoothstep(30.,51.,abs(along));
    float steel=smoothstep(.52,3.34,abs(abs(along)-14.));
    float rail=smoothstep(.6,3.5,abs(site.y-.27*site.x-232.));
    vec3 stock=paint(q);
    float wear=lum(stock)-lum(blurPaint(q,2.3));
    float wood=smoothstep(.012,.23,lum(stock)+.57*wear);
    float sun=param*pane*(.19+.81*steel)*(.24+.76*rail);
    float shine=sun*(.22+1.12*wood)*(.84+.32*softNoise(q*1.04));
    vec3 lit=expose(stock,tint,shine,.078)+tint*.055*shine;
    float shade=porterShadow(site)*(.48+.52*pane);
    rgb=mix(lit,stock*vec3(.55,.58,.68),shade);
    a=mask*fade;
  `,
  loftGallery: `
    float depth=q.y-.55*q.x;
    float clear=smoothstep(-176.,-171.,depth)*(1.-smoothstep(-135.,-125.,depth));
    float span=smoothstep(597.,616.,q.x)*(1.-smoothstep(689.,726.,q.x));
    float sun=daylight(q,time);
    float shadow=param>0.?porterShadow(q):0.;
    vec3 stock=paint(q);
    float glint=.88+.33*noiseAt(vec2(q.x*.24,depth*2.2));
    vec3 lit=expose(stock,tint,1.23*glint,.074);
    vec3 cool=stock*vec3(.63,.71,.82);
    float blocker=shadow*param*(.59+.41*sun);
    rgb=mix(cool,lit,sun)*(1.-blocker*vec3(.65,.61,.49));
    a=clear*span*.9;
  `,
  paintedDrop: `
   vec3 stock=paint(q);
   float high=smoothstep(.0,.115,p.y)*(1.-smoothstep(.81,1.,p.y));
   float toward=clothLight.y;
   float grain=clamp(lum(stock)-lum(blurPaint(q,2.8)),-.16,.16);
   float pleat=.18*toward+.055*clothLight.x+.24*clothLight.z;
   float lit=smoothstep(.05,.82,p.x)*high;
   float panel=sin(6.2831853*p.x*9.);
   float seam=bell((abs(panel)-.98)*23.)*.018;
   vec3 cloth=stock*(1.+clamp(pleat,-.4,.43)-seam);
   // Transmitted light picks up the strokes on the cloud bank and
   // thins to cooler blue-grey in the troughs of the painted waves.
   float cloudBank=smoothstep(.0,.07,stock.r-stock.b+.012);
   float through=bell((p.y-.39-.13*sin(4.7*p.x+time*.24))*4.6);
   float sky=through*(.57+.36*sin(time*.44+p.x*5.))+max(0.,toward*.11);
   vec3 sun=mix(vec3(.31,.66,.78),vec3(1.,.67,.36),cloudBank);
   rgb=expose(cloth,sun,max(0.,sky*(.51+grain)*(.53+lit)),.019);
   // Project the window stiles onto the moving sheet. The feather at
   // the lower edge widens with the distance from the clerestory.
   float column=clamp(floor((clothLight.w+41.)/81.),0.,2.);
   float across=abs(clothLight.w-column*81.-step(.5,column)*2.);
   float feather=1.4+9.6*p.y;
   float frame=1.-smoothstep(16.-feather,16.+feather,across);
   float bars=smoothstep(.12,1.2+feather,abs(across-5.4));
   float light=column<.5?windowGain.x:column<1.5?windowGain.y:windowGain.z;
   float facing=clamp(.81+.52*toward+2.4*grain,.05,1.42);
   float reach=.81+.085*cos(column*3.1)+.052*toward;
   float veil=frame*(.17+.83*bars)*light*(1.-smoothstep(.03,reach,p.y));
   rgb=expose(rgb,vec3(1.,.88,.65),veil*facing*.56,.11);
   a=smoothstep(0.,.02,min(edge(p.x),edge(p.y)));
 `,
  calico: `
   float x=q.x;
   float y=q.y-449.+.539*(x-230.);
   float u=clamp(y/7.52,-.98,.98);
   float theta=asin(u);
   float fibre=theta+param;
   float side=cos(theta);
   vec3 stock=paint(q);
   float ring=bell(9.*sin(fibre*2.6+x*.024));
   float highlight=bell(12.*sin(fibre*2.6+x*.024-.16));
   float thread=noiseAt(vec2(x*.71,fibre*24.));
   // A doubled edge on the rolled linen. Let it disappear around
   // the cylinder as the web is drawn up, with its stitches attached.
   float selvage=fibre-.54-.046*sin(x*.12);
   float stitches=smoothstep(.09,.47,cos(x*2.23))*bell(selvage*16.);
   float hem=.22*bell((selvage-.076)*13.)-.33*bell((selvage+.018)*14.);
   float l=.062*sin(fibre*14.)+.11*(thread-.5)+.2*highlight-.17*ring+hem+.24*stitches;
   rgb=stock*(1.+l)+vec3(1.,.85,.63)*(.092*bell((u+.38)*3.1)+.028*side);
   float tins=smoothstep(274.,301.,x)*(1.-smoothstep(369.,375.,x))*smoothstep(-6.2,-4.8,y);
   float trestle=smoothstep(422.,426.,x)*(1.-smoothstep(459.,467.,x));
   a=fade*(1.-smoothstep(5.6,7.3,abs(y)))*(1.-max(tins,trestle))*.92;
 `,
  hemp: `
   float d=q.x-218.88+(q.y-291.)*.004;
   float n=(q.y-286.)/160.;
   float spring=max(0.,mod(time,23.)-6.53);
   float vib=sin(23.*spring)*exp(-3.25*spring);
   float bow=sin(n*3.14159)*(.86*param+1.3*vib);
   float cord=d-bow;
   vec3 wall=paint(q+vec2(-2.1,0.));
   float bands=.53+.47*cos((q.y+7.6*param)*4.27+2.2*cord)*(1.-smoothstep(.25,.73,fwidth(q.y)));
   vec3 rope=vec3(.13,.11,.066)+vec3(.39,.35,.25)*bands*bell((cord+.32)*1.45);
   rgb=mix(wall,rope,1.-smoothstep(.41,.85,abs(cord)));
   a=fade*max(1.-smoothstep(.52,.96,abs(d)),1.-smoothstep(.52,.93,abs(cord)));
 `,
  windlass: `
   vec2 d=q-vec2(218.92,453.73);
   vec2 v=vec2(d.x/6.31,(d.y-.505*d.x)/7.32);
   float r=max(.001,length(v));
   float aa=clamp(fwidth(r)*.58,.025,.103);
   float phi=atan(v.y,v.x)-param-.14;
   float crossbar=sin(3.*phi)*r/3.;
   float spoke=1.-smoothstep(.061-aa,.064+aa,abs(crossbar));
   float ridge=bell(22.*(crossbar+.028));
   float band=1.-smoothstep(.063-aa,.069+aa,abs(r-.939));
   float hub=1.-smoothstep(.228-aa,.235+aa,r);
   float edgeLight=clamp(.48-.29*v.x-.63*v.y,0.,1.);
   vec3 brass=vec3(.87,.71,.49);
   vec3 steel=vec3(.066,.064,.06);
   vec3 face=steel+brass*(.14+.34*ridge)*(.42+.64*edgeLight);
   face=mix(face,steel+brass*(.21+.58*edgeLight)*(.18+.82*bell((r-.91)*21.)),band);
   face=mix(face,steel+brass*(.19+.62*bell((r-.18)*24.))*(.71-v.y*2.),hub);
   vec2 locked=mat2(cos(param),-sin(param),sin(param),cos(param))*v;
   float tooth=mix(noiseAt(locked*19.4),.51,smoothstep(.062,.102,aa));
   float pitted=smoothstep(.36,.72,tooth);
   float spokeEdge=bell((crossbar+.043)*47.);
   float worn=bell((r-.95)*38.)+.71*spokeEdge;
   float glaze=(.35+.65*edgeLight)*worn;
   face=face*(.55+.68*tooth)+vec3(.61,.59,.53)*pitted*glaze;
   face+=vec3(.42,.38,.29)*bell((r-.205)*48.)*smoothstep(-.1,.17,-v.y);
   face=mix(face,steel*(.46+1.17*tooth),1.-smoothstep(.083,.128,r));
   float gap=1.-smoothstep(.99-aa,1.+aa,r);
   vec3 base=paint(q);
   vec3 boards=paint(q+vec2(-10.3,-4.78));
   vec3 axle=mix(vec3(.095,.074,.065),paint(q+vec2(3.6,-2.)),.49);
   vec3 inside=mix(boards,axle,smoothstep(-.5,2.6,d.x-d.y*.85));
   float mask=max(hub,max(spoke,band));
   rgb=mix(inside,face,mask);
   // Oil on the axle and a crank pin catch the window on the turn.
   float pin=length(v-.78*vec2(cos(param+.14),sin(param+.14)));
   vec3 handle=brass*(.28+.63*bell((pin-.085)*28.))*(.78+.42*tooth);
   rgb=mix(rgb,handle,1.-smoothstep(.103,.159,pin));
   a=gap;
   // Project the rim down the direction of the boarded floor. The bottom
   // of the ellipse stays attached to the foot of the wheel.
   vec2 shadowPoint=d-vec2(12.2,10.37);
   vec2 sh=mat2(-3.05,-3.2,12.2,6.3)*shadowPoint/19.825;
   float mapped=length(sh);
   float bars=abs(sin(3.*(atan(sh.y,sh.x)-param-.14)))*mapped;
   float shadow=.39*bell(3.4*bars)+.52*bell(6.1*(mapped-.92));
   shadow+=.48*bell(mapped*3.7);
   vec3 clear=paint(q+vec2(-2.4,6.4));
   if(mapped<1.35&&d.x>2.){
      float blend=smoothstep(2.,7.,d.x)*(1.-smoothstep(.91,1.32,mapped));
      rgb=mix(base,clear*.81,.45)*(1.-.73*min(1.,shadow));
      a=blend;
   }
 `,
  loftSpot: `
    // The work light above the switches throws an oval on the
    // work stool. Let the beam move with the fly rail.
    vec2 d=q-vec2(690.18,311.2);
    vec2 face=vec2(dot(d,vec2(.75,.66)),dot(d,vec2(-.66,.75)));
    float lens=1.-smoothstep(.49,1.2,length(face*vec2(.739,.426)));
    float y=d.y;
    float x=d.x-(.165-.016*param)*y;
    float width=2.9+.266*max(0.,y);
    float cone=bell(x/width)*smoothstep(1.,12.,y)*(1.-smoothstep(59.,91.,y));
    vec2 seat=q-vec2(701.6,375.8);
    float leather=bell(length(seat*vec2(.128,.238)));
    float stool=1.-smoothstep(.8,1.18,length((q-vec2(701.3,388.))*vec2(.099,.195)));
    vec2 floorPt=q-vec2(706.,392.);
    floorPt.y+=.18*floorPt.x;
    float pool=bell(length(floorPt*vec2(.031,.071)))*(1.-stool);
    vec3 stock=paint(q);
    float fleck=clamp(.58+3.*(lum(stock)-lum(blurPaint(q,2.7))),.12,1.12);
    float beam=cone*(.76+.46*softNoise(q*.13+vec2(-.22,.06)*time));
    float glimmer=smoothstep(.85,.97,softNoise(q*1.61+vec2(.52,-.79)*time));
    float energy=.79*beam+.72*leather+.93*pool;
    rgb=expose(stock,tint,energy*fleck,.18);
    rgb+=tint*((.079+.131*glimmer)*beam+.19*bell(length(d)*.174));
    rgb=mix(rgb,vec3(1.,.93,.68),lens);
    a=fade*smoothstep(0.,.24,energy+bell(length(d)*.072));
  `,
  loftSun: `
   float sun=paintWindow(c);
   vec3 stock=paint(q);
   float fleck=clamp(lum(stock)-lum(blurPaint(q,3.65)),-.14,.14);
   float timber=.75+.45*softNoise(q*.16)+fleck;
   float light=param*sun*timber;
   float shade=floorWeight>0.?floorWeight*porterShadow(q):0.;
   vec3 cooled=stock*vec3(.78,.83,.91);
   vec3 lit=expose(stock,vec3(.99,.88,.67),light*1.51,.06);
   rgb=mix(lit,cooled,shade*smoothstep(.02,.43,sun));
   float boards=q.y-449.+.539*(q.x-230.);
   float stair=505.-(q.y-439.)*.72-q.x;
   a=fade*smoothstep(18.,36.,boards)*smoothstep(19.,43.,stair);
 `,
}
