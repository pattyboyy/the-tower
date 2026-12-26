import { LatheGeometry, Mesh, ReplaceStencilOp, ShaderMaterial, Vector2, Vector3 } from 'three'

// One source reaches the room, the actors and the painted shelf. The four
// individual flames lean together in a draught, then recover separately.
export function vaultBooth({ lamp, patch, rect }) {
  const glow = (t) => 0.92 + 0.13 * Math.sin(5.7 * t) + 0.06 * Math.sin(11.8 * t) - 0.21 * Math.max(0, Math.sin(1.87 * t)) ** 8
  const flame = lamp(245, 244, 22, 0xff9a39, 0.76, glow)
  lamp(248, 252, 83, 0xffc16a, 0.27, glow)
  const shelf = patch('vaultWax', rect(246, 259, 44, 55), 0xffb551, 1, 1, 0, 0)
  shelf.material.uniforms.param = flame
}

export const vaultWax = `
  vec3 base=paint(q);
  float light=param/.76;
  float gust=pow(max(0.,sin(1.87*t)),8.);
  float grainy=softNoise(q*3.15)-.5;
  float aa=clamp(fwidth(q.y)*.58,.07,.56);
  vec2 oak=(q-vec2(246.,251.))*vec2(.079,.054);
  float pool=exp(-dot(oak,oak));
  rgb=expose(base,tint,pool*(.29+.65*light),.067);

  if(q.y<256.){
    // Rebuild the glow around the tall candle from adjoining oak so
    // the painted highlight cannot read as a second, stationary flame.
    vec2 glare=q-vec2(243.24,242.49);
    float fixedLight=1.-smoothstep(.55,1.34,length(glare*vec2(.75,.49)));
    vec3 wood=paint(q-vec2(2.4,0.));
    rgb=mix(rgb,expose(wood,tint,.8*light,.14),fixedLight);
    float spill=bell(length((q-vec2(247.,251.42))*vec2(.17,.75)));
    rgb*=1.-vec3(.04,.18,.39)*spill*smoothstep(.61,.88,lum(base));
    // Wick position, width of the wax and distance down to the shelf.
    for(int i=0;i<4;i++){
      vec4 candle=vec4(235.54,245.02,.48,3.39);
      if(i==1)candle=vec4(244.72,243.69,.78,5.71);
      if(i==2)candle=vec4(248.48,245.39,1.06,5.25);
      if(i==3)candle=vec4(252.53,249.3,.43,2.4);
      vec2 v=q-candle.xy;
      float k=float(i)*1.46;
      float radius=candle.z;
      float top=.17*sin(v.x*4.1+k);
      float body=max(abs(v.x)-radius,max(top-v.y,v.y-candle.w));
      float run=bell((v.x+radius*.41)*5.);
      float bead=bell((v.y-1.5-k*.24)*3.)*run;
      vec3 wax=mix(vec3(.52,.253,.124),vec3(1.,.89,.57),
        .43+.23*cos(2.7*v.x/radius)+.22*bell(v.y*.49)+.18*run+.15*bead+.11*grainy);
      rgb=mix(rgb,wax,(1.-smoothstep(-aa,aa,body))*.94);
      float fuse=max(abs(v.x)-.105,abs(v.y+.25)-.43);
      rgb=mix(rgb,vec3(.24,.082,.024),1.-smoothstep(-aa,aa,fuse));
      float h=2.26+.51*radius+.34*sin(7.8*t+k)+.25*cos(12.2*t-k)-.61*gust;
      float u=clamp((-v.y-.32)/h,0.,1.);
      float bend=u*u*(.52*sin(5.3*t+k)+.28*sin(2.55*t-k)+1.49*gust);
      float dx=v.x-bend;
      float width=(.59+.21*radius)*sqrt(max(0.,sin(u*3.14159)))*(1.21-.81*u);
      float tongue=max(abs(dx)-width,max(v.y+.32,-v.y-.32-h));
      float halo=bell(length(vec2(dx,v.y+1.45))*.55);
      rgb=expose(rgb,vec3(1.,.51,.092),halo*(.87+.78*light),.39);
      vec3 core=mix(vec3(1.,.55,.086),vec3(1.,.989,.76),bell(dx*2.5));
      rgb=mix(rgb,core,1.-smoothstep(-aa,aa,tongue));
    }
  }

  // Preserve the painted silhouette and shadows. Pick out the mottled
  // skin, a hot edge and a small reflected flame on the pear's shoulder.
  vec2 f=q-vec2(253.13,275.72);
  float shoulder=length((f-vec2(.2,-4.39))*vec2(.435,.306));
  float fruit=min(shoulder,length(f*vec2(.241,.225)));
  float mask=(1.-smoothstep(.94,1.09,fruit))*smoothstep(.14,.36,base.g);
  float fleck=smoothstep(.81,.96,softNoise(q*2.18));
  float blush=bell(length((f-vec2(2.7,-.65))*vec2(.35,.239)));
  vec3 peel=mix(vec3(.697,.647,.171),vec3(.86,.142,.03),blush*.97);
  peel*=.58+.45*lum(base)+.13*grainy-.31*fleck;
  float sheen=bell(length((f+vec2(1.6,1.9))*vec2(1.34,.83)));
  float rim=bell((fruit-.89)*11.)*smoothstep(.0,2.,-f.x);
  peel+=vec3(1.,.82,.46)*light*(.34*sheen+.32*rim+.11);
  rgb=mix(rgb,peel,mask*.89);
  float bounce=bell(length((f-vec2(-2.,5.1))*vec2(.2,.82)));
  rgb=expose(rgb,tint,bounce*.92*light,.09);
  vec2 sprig=q-vec2(253.22,267.76);
  float curve=.19*sprig.y+.064*sprig.y*sprig.y;
  float stalk=max(abs(sprig.x-curve)-.16,abs(sprig.y+1.96)-2.47);
  rgb=mix(rgb,vec3(.226,.115,.048),1.-smoothstep(-aa,aa,stalk));
  vec2 leaf=mat2(.91,.414,-.414,.91)*(sprig+vec2(2.22,2.24));
  float line=leaf.y+.31-.066*leaf.x*leaf.x;
  float hull=abs(line)-.93*max(0.,1.-.134*leaf.x*leaf.x);
  float blade=1.-smoothstep(-aa,aa,max(hull,abs(leaf.x)-2.7));
  vec3 green=mix(vec3(.136,.173,.037),vec3(.37,.41,.073),1.-smoothstep(-.1,.1,line));
  green+=vec3(.58,.41,.17)*light*(.47*bell(line*9.)+.58*bell((hull+.09)*8.)*step(line,0.));
  rgb=mix(rgb,green+.069*grainy,blade);
  a=fade;
`

// The guard wires stay opaque and share Olaf's material. The globe has
// its own light source behind them, so its centre stays bright at any yaw.
export function inspectionGlobe(lamp, bulb) {
  const glass = new LatheGeometry([
    new Vector2(4.4, -5.1),
    new Vector2(4.95, -3.3),
    new Vector2(5.2, -0.3),
    new Vector2(5, 2.7),
    new Vector2(4.4, 5.5),
  ], 24)
  const flame = new Vector2()
  const material = new ShaderMaterial({
    uniforms: { flame: { value: flame } },
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: ReplaceStencilOp,
    vertexShader: `
      varying vec2 globe;
      varying vec2 facing;
      void main() {
        vec3 eye = mat3(modelViewMatrix) * position;
        globe = vec2(eye.x / length(modelViewMatrix[0].xyz), position.y);
        facing = normalize(normalMatrix * normal).xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 globe;
      varying vec2 facing;
      uniform vec2 flame;
      float bell(float x){return exp(-x*x);}
      void main() {
        float y=globe.y;
        float rise=smoothstep(-3.,3.,y);
        float x=globe.x-flame.x*(.21+1.38*rise*rise);
        float belly=bell(.23*x)*bell(.23*(y+.55));
        float wick=bell(x*(.53+.64*rise))*bell((y+.32)*.36/flame.y);
        float edge=1.-smoothstep(.05,.62,facing.y);
        float stripe=bell((facing.x+.68)*16.)+.42*bell((facing.x-.82)*21.);
        vec3 glass=mix(vec3(.51,.16,.033),vec3(1.,.63,.135),belly*flame.y);
        glass=mix(glass,vec3(1.,.985,.76),smoothstep(.035,.69,wick));
        glass+=vec3(.56,.48,.3)*(stripe+.36*edge)*bell(.18*y);
        gl_FragColor=vec4(glass,1.);
      }`,
  })
  const globe = new Mesh(glass, material)
  globe.name = 'Inspection glass'
  globe.position.copy(bulb.position)
  globe.renderOrder = lamp.renderOrder
  lamp.add(globe)
  return (t, inspection) => {
    const flutter = Math.sin(7.1 * t + 0.47 * Math.sin(4.4 * t))
    const power = 1 + 0.047 * flutter + 0.024 * Math.sin(12.67 * t)
    flame.set(0.45 * Math.sin(4.8 * t) + 0.17 * flutter, power)
    bulb.intensity = 246 * power
    bulb.userData.inspection = inspection
  }
}

// Both the staves and Olaf's clothes see the same lamp. Read its transform
// after the handoff to the firkin so the light stays with the glass.
export function inspectionLight(scene, { patch, rect }) {
  const bulb = scene.getObjectByName('Inspection flame')
  if (!bulb) return null
  const head = scene.getObjectByName('Mallet head')
  const spill = patch('lantern', rect(512, 700, 118, 103), 0xffac53, 0)
  const shadow = patch('knock', rect(512, 700, 18, 14), 0x170c07, 0)
  const position = new Vector3()
  const lamp = {
    position, range: bulb.distance, color: bulb.color, power: 0,
    update() {
      bulb.getWorldPosition(position)
      lamp.power = bulb.intensity / 246
      spill.position.copy(position)
      const { amount, phase, param } = spill.material.uniforms
      const m = bulb.matrixWorld.elements
      phase.value = Math.atan2(m[8], m[10])
      param.value = bulb.userData.inspection ?? 0
      amount.value = lamp.power * 0.76
      const contact = head?.userData.contact ?? 0
      shadow.visible = contact > 0
      if (!shadow.visible) return
      head.localToWorld(shadow.position.set(0, 5.65, 0))
      shadow.position.y -= 0.93
      shadow.position.x -= 0.6
      shadow.scale.setScalar(1.38 - 0.52 * contact)
      shadow.material.uniforms.amount.value = 0.69 * contact
    },
  }
  return lamp
}
