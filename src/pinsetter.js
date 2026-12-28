import * as T from 'three'
import { point, world, sin, cos } from './navigation.js'

// Positions are measured on the plate. The rightmost pin is struck by a
// neighbour at the second sound. Delay, heading, kick, flight duration.
const marks = [
  [268.1, 430.4, -0.06, -0.53, 17, 0.23],
  [275.8, 431.3, -0.042, 0.16, 13, 0.27],
  [260.3, 429.5, 0.007, -1.41, 10, 0.19],
  [283.1, 432.1, 0.137, 0.61, 7, 0.16],
  [265.1, 425.7, 0.053, -0.16, 17, 0.21],
  [272.8, 426.6, 0.072, -0.89, 15, 0.25],
  [280.2, 427.4, 0.101, 0.38, 11, 0.21],
  [257.6, 424.2, 0.083, -0.73, 13, 0.22],
  [270.5, 421.9, 0.133, -0.23, 14, 0.18],
  [278.5, 422.5, 0.149, 0.17, 15, 0.17],
]

const profile = [
  [0, 0],
  [1.62, 0],
  [1.84, 0.32],
  [2.29, 3.9],
  [2.31, 5.6],
  [2.09, 7.73],
  [1.44, 10.07],
  [1.02, 12.27],
  [0.96, 13.13],
  [1.02, 14.84],
  [1.27, 16.37],
  [1.45, 17.52],
  [1.37, 18.39],
  [1.09, 19.14],
  [0.6, 19.55],
  [0, 19.66],
]
const fascia = `
  // The overhanging sign and both dividers clip everything in the pit.
  float opening(vec2 d) {
    float lip=d.y-(277.-.37*(d.x-216.));
    float left=d.x-216.-.018*(355.-d.y);
    float right=d.y-(280.+.50*(d.x-335.));
    float top=clamp((d.x-321.)*2.63,0.,46.);
    float edge=355.+.50*(d.x-218.)-d.y;
    return min(min(lip-top,left),min(edge,right+max(0.,335.-d.x)*2.78));
  }
`

// Transparent ordering keeps the original print visible until contact.
// Depth still resolves the tumbling pins against one another and the ball.
function rack(scene) {
  const geo = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    16,
  )
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    depthTest: true,
    uniforms: { gain: { value: 0 } },
    vertexShader: `
      varying vec3 n,w;
      varying float h;
      void main(){
        vec4 at=modelMatrix*instanceMatrix*vec4(position,1.);
        n=mat3(modelMatrix*instanceMatrix)*normal;
        w=at.xyz;
        h=position.y;
        gl_Position=projectionMatrix*viewMatrix*at;
      }
    `,
    fragmentShader:
      fascia +
      `
      varying vec3 n,w;
      varying float h;
      uniform float gain;
      void main(){
        vec2 px=4.*(vec2(w.x+512.,700.+w.z*.425-w.y*.905)-vec2(200.,343.));
        if(opening(px)<.2) discard;
        vec3 N=normalize(n);
        vec3 V=vec3(0.,.425,.905);
        vec3 L=normalize(vec3(-.87,.64,-.45));
        float rim=pow(1.-clamp(dot(N,V),0.,1.),2.);
        float gloss=pow(max(0.,dot(N,normalize(L+V))),57.);
        float broad=smoothstep(-.48,.77,dot(N,L));
        vec3 glaze=mix(vec3(.51,.423,.36),vec3(1.26,1.17,.94),broad);
        float band=min(abs(h-12.3),abs(h-13.77));
        glaze*=mix(vec3(.65,.13,.085),vec3(1.),smoothstep(.31,.56,band));
        glaze+=vec3(1.,.86,.52)*(.63*rim+.67*gloss+.20*smoothstep(.37,.88,N.x));
        glaze*=.58+.42*smoothstep(.1,3.7,w.y);
        glaze*=.51+.49*smoothstep(0.,49.,opening(px));
        gl_FragColor=vec4(glaze,gain);
      }
    `,
  })
  const pins = new T.InstancedMesh(geo, material, marks.length)
  pins.name = 'Maple pins'
  pins.renderOrder = 0
  pins.frustumCulled = false
  pins.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(pins)
  return pins
}

// The blue resin picks up cool fluorescent strips along the lane and a
// much warmer return at the rack. The veins travel with the sphere.
function lacquer(ball) {
  ball.material = new T.ShaderMaterial({
    uniforms: { bores: { value: ball.userData.bores } },
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: T.ReplaceStencilOp,
    vertexShader: `
      varying vec3 n,w,local;
      void main(){
        vec4 at=modelMatrix*vec4(position,1.);
        n=mat3(modelMatrix)*normal;
        w=at.xyz;
        local=position;
        gl_Position=projectionMatrix*viewMatrix*at;
      }
    `,
    fragmentShader: `
      uniform vec4 bores;
      varying vec3 n,w,local;
      void main(){
        // Keep the lip of the left divider in front as the ball drops.
        if(w.y<0.||w.x+512.<254.5)discard;
        vec3 N=normalize(n);
        vec3 V=vec3(0.,.425,.905);
        vec3 R=reflect(-V,N);
        float lane=w.x+512.;
        float rack=1.-smoothstep(278.,376.,lane);
        float rim=1.-clamp(dot(V,N),0.,1.);
        // Mineral colour runs through the mould, so the swirl follows the spin.
        vec3 p=normalize(local);
        vec3 veins=3.7*p+vec3(.8,.55,.69)*sin(4.1*p.yzx+1.5*sin(p.zxy*3.3));
        float flow=sin(veins.x-2.4*veins.y)+.64*sin(1.7*veins.z+1.25*veins.x);
        float fold=flow+.18*sin(veins.z*4.+flow*5.);
        float aa=clamp(.6*fwidth(fold),.02,.72);
        vec3 ink=mix(vec3(.052,.169,.247),vec3(.042,.463,.527),smoothstep(-.68-aa,.76+aa,fold));
        float seam=1.-smoothstep(.04,.12+aa,abs(fold-.37));
        ink+=vec3(.4,.36,.24)*seam*.12/(aa+.12);
        ink+=vec3(.28,.24,.155)*smoothstep(1.-aa,1.57+aa,flow);
        float lit=clamp(.45+.46*N.y-.29*N.x,.12,1.);
        vec3 rgb=ink*(.42+.71*lit);
        rgb+=vec3(.011,.015,.039)+vec3(.13,.36,.37)*pow(rim,2.);
        float bar=dot(R,vec3(.78,0.,-.63));
        float strip=exp(-250.*pow(abs(bar+.36),2.))*smoothstep(.26,.68,R.y);
        float reflected=exp(-480.*pow(abs(bar-.43),2.))*smoothstep(.37,.7,R.y);
        rgb+=vec3(.72,.92,1.)*(.79*strip+.4*reflected);
        float gold=pow(max(0.,dot(R,normalize(vec3(-.76,.62,-.15)))),8.);
        rgb+=vec3(1.,.61,.24)*(gold*(.42+.52*rack)+.22*rack*lit);
        rgb+=vec3(.25,.13,.065)*smoothstep(.55,1.,-R.y);
        rgb*=.53+.47*smoothstep(-.89,-.32,N.y);
        rgb*=.43+.57*smoothstep(254.5,264.,lane);
        // Recessed finger holes on the grip side with a narrow bevel.
        vec2 pair=vec2(local.y,abs(local.z))-bores.xy;
        vec2 thumb=local.yz-bores.zw;
        vec2 hole=length(pair)<length(thumb)?pair:thumb;
        float d=length(hole);
        float feather=clamp(.52*fwidth(d),.05,.37);
        if(local.x<0.){
          float bore=1.-smoothstep(.68-feather,.68+feather,d);
          float lip=1.-smoothstep(.74,.86+feather,d);
          rgb+=lip*vec3(.32,.36,.4)*smoothstep(-.55,.5,-hole.x);
          rgb=mix(rgb,vec3(.026,.041,.073)+.085*smoothstep(.12,.63,hole.x),bore);
        }
        gl_FragColor=vec4(rgb,1.);
      }
    `,
  })
  // Continue into the pit as the rack breaks. The original lane prop
  // remains on its return schedule and is hidden at the sound cue.
  const pit = new T.Mesh(ball.geometry, ball.material)
  pit.name = 'Ball in pit'
  ball.parent.add(pit)
  return (t) => {
    pit.visible = t >= 0 && t < 0.19
    if (!pit.visible) return
    const f = t / 0.19
    pit.position.set(-15 - 0.7 * f, 7.7 - 15.7 * f * f, 414 + 21 * f - 5 * f * f)
    pit.rotation.x = (390 + 21 * f - 5 * f * f) / 7.59
    pit.quaternion.multiply(ball.userData.release)
  }
}

export function bindPinsetter(scene, { patch, rect, quadBatch }) {
  // Follow each sloping bezel individually, sharing a single draw.
  const screens = quadBatch('laneScore', [
    [474.6, 470.1, 499.2, 459.6, 492.8, 474.8, 471.3, 482.6],
    [521.9, 451.6, 547.1, 441.1, 541.2, 457.4, 517.9, 466.1],
    [570, 434.2, 595.4, 424, 588.5, 439.6, 566, 447.3],
    // The return monitor above the drinks case faces the other way.
    [920.9, 513.8, 940.5, 523.9, 940.5, 539.4, 920.6, 529.1],
  ], 0xffffff, 0.96)
  // The back housing is live. The front one only catches its reflection.
  const lights = patch('laneTubes', rect(320, 330, 154, 130), 0xffffff, 1, 1, 0, 0)
  lights.material.blending = T.AdditiveBlending
  const age = { value: 5 }
  screens.material.uniforms.param = age
  const ball = scene.getObjectByName('Sea glass • drilled resin')
  const lane = scene.getObjectByName('Atmosphere • mapleLane')
  const delivery = new T.Vector3()
  if (lane) Object.assign(lane.material.uniforms, { delivery: { value: delivery }, age })
  if (!ball) return
  const inPit = lacquer(ball)
  const deck = patch('pinDeck', rect(275, 424, 77, 76), 0xffffff, 1, 1, 0, 0)
  const bar = patch('sweepBar', rect(275, 424, 77, 76), 0xffffff, 1, 1, 0, 0)
  deck.renderOrder = -1
  bar.renderOrder = 1
  const pins = rack(scene)
  const center = new T.Vector2()
  deck.material.uniforms.center = { value: center }
  const fade = pins.material.uniforms.gain
  const feet = marks.map(() => new T.Vector3())
  const ends = marks.map(() => new T.Vector2())
  deck.material.uniforms.ends = { value: ends }
  Object.assign(deck.material.uniforms, { age, gain: fade, feet: { value: feet } })
  bar.material.uniforms.age = age
  const home = marks.map(([x, y]) => new T.Vector3(...world(point(x, y))))
  const pose = new T.Object3D()
  const axis = new T.Vector3()
  const ease = T.MathUtils.smoothstep
  return () => {
    const a = (ball.userData.deliveryTime ?? 8) - 3
    // Use the live sphere so the hook, release and a stopped game all agree.
    if (lane && ball.visible && a < 0) {
      ball.getWorldPosition(delivery)
      const { x, y, z } = delivery
      delivery.set(x + 512, 700 + z * sin + y * cos, 1 - ease(y, 7, 17))
    } else delivery.z = 0
    inPit(a)
    age.value = a
    deck.visible = a > -1.2 && a < 1.86
    pins.visible = deck.visible && (a < 0.94 || a > 1.13)
    bar.visible = a > 0.18 && a < 1.81
    if (!deck.visible) return
    center.set(265.3 - 68 * a, 433.0 - 38 * a)
    fade.value = ease(a, -1.2, -0.18) * (1 - ease(a, 1.52, 1.86))
    const sweep = ease(a, 0.52, 0.94)
    const lower = 1 - ease(a, 1.13, 1.54)
    for (let i = 0; i < marks.length; i++) {
      const [, , delay, yaw, speed, flight] = marks[i]
      const dt = Math.max(0, a - delay)
      const fall = dt / flight
      const heading = yaw + 0.29 * Math.sin(4.13 * i) * ease(dt, 0.11, 0.41)
      const dx = Math.sin(heading),
        dz = -Math.cos(heading)
      const roll = Math.min(1, fall)
      const rebound = Math.max(0, fall - 1)
      // Tip about the heel, then skip off the maple and slide. The
      // exponential decay damps both the rocking and the second bounce.
      const decay = Math.exp(-3.6 * rebound)
      const angle = 1.57 * roll + 0.39 * Math.sin(rebound * 6) * decay
      const travel = speed * (1 - Math.exp(-3.9 * dt))
      const bounce = 3.2 * roll * (1 - roll) + 2.1 * Math.abs(Math.sin(rebound * 6)) * decay
      pose.position.copy(home[i])
      if (a < 1) {
        pose.position.x += dx * travel - 26 * sweep
        pose.position.z += dz * travel - 38 * sweep
        pose.position.y = 2.32 * Math.sin(angle) + bounce + Math.max(0, -19 * Math.cos(angle))
        pose.quaternion.setFromAxisAngle(axis.set(dz, 0, -dx), angle)
      } else {
        pose.position.y = lower * 32
        pose.quaternion.identity()
      }
      pose.updateMatrix()
      pins.setMatrixAt(i, pose.matrix)
      const p = pose.position
      feet[i].set(p.x + 512, p.z * 0.425 + 700, 1 - ease(p.y, 3, 13))
      const length = a < 1 ? 17 * Math.sin(angle) : 0
      ends[i].set(length * dx, length * dz * 0.425)
    }
    pins.instanceMatrix.needsUpdate = true
  }
}

export const deckUniforms =
  'uniform float age,gain; uniform vec2 center; uniform vec3 feet[10]; uniform vec2 ends[10];\n' + fascia
export const deckFragments = {
  laneTubes: `
    vec2 back=q-vec2(324.,297.46);
    vec2 nearLamp=q-vec2(271.,315.4);
    float d=back.y-.548*back.x;
    float front=nearLamp.y-.549*nearLamp.x;
    float along=back.x+.4*d;
    float end=min(along,47.-along);
    float socket=smoothstep(.4,1.32,end);
    float wear=noiseAt(vec2(along*.86,9.))+noiseAt(q*1.53)-1.;
    float ends=smoothstep(1.4,6.4,end+.9*wear);
    float coating=.55+.38*ends+.13*wear;
    float edge=max(.14,.52*fwidth(d));
    float filament=(1.-smoothstep(.55-edge,.55+edge,abs(d)))*socket;
    float metal=bell((d+2.55)*2.5)*socket;
    // The painted suspension cable cuts across the tube and its halo.
    float cable=smoothstep(.36,.87,abs(q.x-357.05+.06*d));
    float plasma=.88+.051*sin(.94*t)+.031*sin(2.46*t);
    float gas=plasma*coating;
    float pool=bell(d*.073)*bell((along-23.)*.035);
    float spill=bell(d*.32)*smoothstep(-3.,1.,end);
    float lip=bell((front+.33)*1.86)*smoothstep(.4,3.,min(nearLamp.x,85.-nearLamp.x));
    vec3 light=vec3(.43,.84,1.)*(.17*pool+.32*spill+.27*metal)*gas*cable;
    light+=vec3(.59,.86,1.)*lip*(.11+.23*smoothstep(274.,350.,q.x))*(.68+.57*wear+.19*sin(nearLamp.x*.41));
    light+=vec3(.56,.32,.14)*socket*(1.-ends)*bell(d*.81);
    rgb=light+vec3(.73,.79,.69)*gas*filament*cable;
    a=fade;
  `,
  mapleLane: `
    // Cross-grain distance and distance along the boards. The overhead
    // tubes break into streaks where oil catches on the grain.
    float crossBoard=q.y-474.-.516*(q.x-400.);
    vec2 board=vec2(q.x+crossBoard*.95,crossBoard);
    float grainLine=noiseAt(board*vec2(.26,3.6))-.5;
    float wear=noiseAt(board*vec2(.07,.93))-.5;
    vec3 wood=paint(q);
    float fleck=clamp(1.+2.23*grainLine+1.34*wear+7.*(lum(wood)-lum(blurPaint(q,2.))),.07,2.14);
    float s=board.x+5.*wear+2.*grainLine;
    float blue=bell((s-389.)*.034)*(.38+.62*bell((board.y-18.)*.078));
    float tube=bell((s-384.)*.19)+.7*bell((s-398.)*.25);
    float lamp=bell((s-316.)*.047)*bell((board.y-12.)*.081);
    // Occlusion from the sweep bar briefly cuts the amber return.
    float sweep=smoothstep(.18,.51,age)*(1.-smoothstep(1.37,1.81,age));
    vec3 light=vec3(.39,.82,1.)*(.82*blue+.76*tube)+vec3(1.,.58,.28)*(.68-.49*sweep)*lamp;
    rgb=expose(wood,light*fleck,.94,.19);

    // The room and ball are already on the same orthographic projection.
    // Blur the inverted turquoise underside where it meets the varnish.
    vec2 d=q-delivery.xy;
    d.y+=grainLine*1.25;
    float footprint=delivery.z*bell(length(d*vec2(.121,.10)));
    float core=delivery.z*(1.-smoothstep(3.,8.,length(d)));
    rgb=mix(rgb,vec3(.012,.23,.29),.54*footprint+.38*core);
    rgb+=vec3(.21,.65,.8)*core*(.43+.34*grainLine)*bell((d.x+.32*d.y-1.9)*.61);
    a=smoothstep(0.,.05,min(edge(p.x),edge(p.y)))*smoothstep(.085,.27,lum(wood));
  `,
  laneScore: `
    // Four bowed score tubes. The outside two still carry the painted
    // score cards. The centre and lounge repeat the same signal.
    vec2 glass=c*(1.+.043*c.yx*c.yx);
    float rim=max(abs(glass.x),abs(glass.y));
    float facing=1.-2.*step(900.,q.x);
    float side=facing<0.?0.:step(510.,q.x)+step(560.,q.x)-1.;
    float tick=floor(t*22.);
    float grit=noiseAt(floor(p*vec2(71.,33.))+tick);
    float roll=bell((fract(p.y*.62-.32*t+.23*side)-.5)*6.);
    float scan=1.-smoothstep(.32,.94,fwidth(p.y)*27.);
    float raster=.94+.077*scan*sin(170.*p.y)+.13*roll+.056*(grit-.5);
    vec3 ink=vec3(.068,.114,.146);
    vec3 paper=paint(q);
    if(side==0.){
      // Row of four towards the pit, head pin nearest the player.
      float row=clamp(floor((glass.y+.62)/.36+.5),0.,3.);
      float col=clamp(floor(glass.x/.36+2.-.5*row),0.,3.-row);
      vec2 d=glass-vec2((col+.5*row-1.5)*.36,row*.36-.62);
      float r=length(d*vec2(1.36,1.));
      float hit=(3.-row)*.047+.026*abs(col+.5*row-1.5)-.039;
      float outAt=smoothstep(hit,hit+.16,param);
      float reset=smoothstep(1.27,1.61,param);
      float lamp=1.-outAt*(1.-reset);
      // Allow for the foreshortened diagonal on the tilted face.
      float diagonal=abs(abs(glass.x)*1.42-abs(glass.y));
      diagonal*=1.+.27*facing*clamp(glass.x*glass.y*35.,-1.,1.);
      float strike=smoothstep(.31,.56,param)*(1.-smoothstep(1.04,1.35,param));
      float x=(1.-smoothstep(.089,.18,diagonal))*(1.-smoothstep(.57,.72,abs(glass.y)));
      rgb=ink+.11*paper+vec3(.25,.82,.78)*(.32*bell(4.*r)+.87*bell(9.*r))*(.09+.91*lamp);
      rgb+=vec3(.94,.52,.19)*strike*(x+.33*bell(diagonal*4.));
    }else{
      vec3 dye=side<0.?vec3(1.,.67,.44):vec3(.39,.86,.96);
      float rule=bell(27.*(glass.y-.21));
      float boxes=bell(9.*(fract(2.84*glass.x)-.5))*smoothstep(.17,.29,glass.y);
      rgb=ink+dye*(.42*lum(paper)+.19*rule+.18*boxes)+.25*paper;
    }
    rgb*=raster*(1.1-.19*dot(c,c));
    float strip=bell(18.*(c.y+.71+.14*facing*c.x-.21*c.x*c.x))*bell(1.6*(facing*c.x+.29));
    float bezel=bell(23.*(rim-.89))*smoothstep(-.15,.86,-c.y);
    rgb=mix(rgb,vec3(.09,.082,.106),smoothstep(.78,1.,rim));
    rgb+=vec3(.79,.91,1.)*(.36*strip+.19*bezel)+vec3(.31,.13,.081)*bell((facing*c.x-.81)*11.);
    a=1.-smoothstep(.88,1.02,rim);
  `,
  pinDeck: `
    vec2 px=4.*(q-vec2(200.,343.));
    float row=dot(px-vec2(277.,339.),vec2(.49,.87));
    vec3 wood=paint(q+vec2(35.,17.5));
    float pool=bell(length((px-vec2(288.,334.))*vec2(.008,.013)));
    rgb=mix(wood,vec3(1.,.66,.35),.28)*(.60+.47*pool);
    rgb*=.26+.74*smoothstep(-51.,41.,row);
    rgb+=vec3(.11,.044,.011)*pool;
    float contact=0.;
    for(int i=0;i<10;i++){
      vec2 d=(q-feet[i].xy)*vec2(.33,.74);
      vec2 line=ends[i]*vec2(.33,.74);
      d-=line*clamp(dot(d,line)/max(.001,dot(line,line)),0.,1.);
      contact=max(contact,feet[i].z*exp(-dot(d,d)));
    }
    float reset=smoothstep(1.23,1.55,age);
    rgb+=vec3(.4,.33,.22)*pool*(1.-smoothstep(.02,.52,age)+reset);
    vec2 below=(q-center)*vec2(.14,.30);
    float ballShadow=exp(-dot(below,below))*(1.-smoothstep(.05,.18,age));
    rgb*=1.-max(.57*contact,.8*ballShadow);
    a=fade*gain*smoothstep(-1.,2.,opening(px))*(1.-smoothstep(343.,401.,px.x));
  `,
  sweepBar: `
    vec2 px=4.*(q-vec2(200.,343.));
    float down=smoothstep(.18,.51,age)*(1.-smoothstep(1.37,1.81,age));
    float push=smoothstep(.55,.94,age)*(1.-smoothstep(1.,1.34,age));
    vec2 at=px+push*vec2(39.,20.);
    float rail=at.y-(279.-.37*(at.x-216.))+29.-down*145.;
    float across=min(at.x-219.,397.-at.x);
    float rake=min(across,13.-abs(rail));
    float stripe=fract((at.x+rail*.57)/26.);
    rgb=mix(vec3(.093,.121,.116),vec3(.36,.49,.53),bell((rail+11.)*.6));
    rgb+=vec3(.67,.39,.11)*smoothstep(.46,.54,stripe)*(1.-smoothstep(5.,6.,abs(rail)));
    rgb+=vec3(.38,.33,.21)*bell(length(vec2(across-5.,rail-8.))*.62);
    a=fade*smoothstep(-1.,1.,min(opening(px),rake));
  `,
}
