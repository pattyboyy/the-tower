import { MathUtils, Vector4 } from 'three'
import { sin } from './navigation.js'
import { score } from './cues.js'

const lamps = [
  [255, 73],
  [349, 112],
  [442, 153],
  [538, 193],
  [639, 238],
]
const [[period, impact, mark]] = score.pears
const { smoothstep, clamp } = MathUtils

export function pearGallery({ patch, rect, scatter, shaft, quadBatch }) {
  // Draw beneath the lamp shafts and the drifting petals.
  for (const [x, y] of lamps) {
    const pool = patch('orchardPool', rect(x - 53, y + 185, 124, 82, 26), 0xffe0a3, 1, 1, 0, 0)
    Object.assign(pool.material, { stencilFuncMask: 5, stencilRef: 4 })
  }
  for (const [x, y] of lamps) {
    shaft(x, y, x - 53, y + 185, 15, 103, 0xffe8b0, 0.14, 0.4)
    scatter(x - 32, y + 110, 94, 186, x < 500 ? 13 : 4, x < 500 ? 0xffede2 : 0xffc572, 'petal')
  }
  // The painted mouths sit slightly off the five shaft anchors.
  quadBatch('orchardBulbs', [
    rect(255.9, 74.1, 42, 36),
    rect(351.9, 114.8, 42, 36),
    rect(447.8, 156, 42, 36),
    rect(543.1, 196.1, 42, 36),
    rect(641.6, 237.2, 42, 36),
  ], 0xffca79, 1)
  // Composite on top of the orchard pools, which repaint the floor.
  patch('hiveGlass', rect(298, 223, 27, 29, 5), 0xffd47e, 1, 1, 0, 0)
  const spill = patch('hiveTiles', rect(259, 285.6, 89, 54), 0xffda87, 1, 1, 0, 0)
  const west = patch('orchardDoor', rect(110, 204, 132, 174), 0xffdb8d, 1, 1, 0, 0)
  west.material.uniforms.contactPoint = spill.material.uniforms.contactPoint
  Object.assign(spill.material, { stencilFuncMask: 5, stencilRef: 4 })
}

// The Beekeeper's four panes throw a widening patch across the path.
// Express a point in the frame of the door, then trace it back to the
// glass. Use the same opening at ankle height and on the shoulder.
export const hiveWindow = `
  // Trace the two green casements and the gap in the west doors along
  // the painted sun stripes. The bottom rail rises to the right.
  vec2 westDoor(vec2 site){
    vec2 d=site-vec2(77.,219.);
    float depth=d.y+.55*d.x;
    return vec2(d.x-.81*max(0.,depth),depth);
  }
  float westBeam(vec2 door,float h,float seconds){
    float pane=abs(abs(door.x-6.)-6.9);
    float glass=1.-smoothstep(2.7,4.5,pane);
    float openDoor=1.-smoothstep(3.3,4.4,abs(door.x+11.));
    float rail=door.y+h*.86;
    float sill=smoothstep(-76.,-47.,rail)*(1.-smoothstep(44.,81.,rail));
    float drift=sin(.71*seconds)+.54*sin(1.13*seconds+.09*door.x);
    return max(glass,openDoor)*sill*(.83+.13*drift);
  }
  vec2 jamb(vec2 site){
    vec2 d=site-vec2(298.,269.);
    float across=(d.y+.425*d.x)/.795;
    return vec2(across,across-d.x);
  }
  float honeyLight(vec2 local,float seconds,float blur){
    vec2 p=abs(local);
    vec2 frame=1.-smoothstep(vec2(5.86,7.06)-blur,vec2(5.86,7.06)+blur,p);
    vec2 bar=smoothstep(vec2(.45,.42)-blur,vec2(.45,.42)+blur,abs(local+vec2(.53,.21)));
    float limb=local.y-.23*local.x+2.72+.41*sin(.83*seconds+.6*local.x);
    float shade=(1.-smoothstep(.37,1.+blur,abs(limb)))*(1.-smoothstep(-3.,.5,local.x));
    return frame.x*frame.y*(.14+.86*bar.x*bar.y)*(1.-.68*shade);
  }
  float hiveRay(vec2 uv,float height,float seconds){
    vec2 glass=vec2(uv.x,uv.y+height*.84-39.)/(1.+.029*uv.y);
    return honeyLight(glass,seconds,.27+.011*uv.y);
  }
`

// A single orchard light pattern. Trace the light on each coat seam or
// brick back through the branches between it and its own ceiling lamp.
export const orchardMask = `
  vec2 canopy(sampler2D art,vec2 size,vec2 site,vec2 bulb,float seconds){
    vec2 d=site-bulb+vec2(53.,-185.);
    float axial=d.y-.423*d.x;
    vec2 footprint=vec2(d.x+.6*axial,axial*1.8);
    float phase=(bulb.x-255.)/94.;
    vec2 branch=bulb+vec2(0.,76.)+footprint*vec2(.77,.57);
    branch+=vec2(2.4*sin(.68*seconds+phase+d.y*.05),1.6*cos(.43*seconds+phase));
    vec2 uv=vec2(branch.x,size.y-branch.y)/size;
    vec3 leaves=sRGBTransferOETF(textureLod(art,uv,3.45)).rgb;
    float gap=smoothstep(.107,.39,dot(leaves,vec3(.24,.66,.1)));
    float spot=exp(-dot(footprint,footprint)*.000441);
    return vec2(gap,spot);
  }
`

// Analytic placement makes a cold room entry and a frame skipped over an
// impact agree. The stem rotates about the twig until it lets go.
export function pearPose(time, fruit, contact) {
  const landed = (time % period) - impact
  const falling = landed + 0.77
  const u = clamp(falling / 0.77, 0, 1)
  const after = Math.max(0, landed)
  const hop = clamp(after / 0.32, 0, 1)
  const second = clamp((after - 0.32) / 0.154, 0, 1)
  const height = 141 * (1 - u * u) + 30 * hop * (1 - hop) + 6 * second * (1 - second)
  const swing = Math.sin(4 * falling + 0.7) * (0.1 + 0.19 * smoothstep(falling, -1.4, 0))
  const run = 15.6 * (1 - Math.exp(-1.79 * after))
  const squash = Math.exp(-18 * after) * Math.sin(47 * after)
  const angle =
    swing * (1 - u) +
    0.61 * u +
    run * 0.32 -
    0.56 * smoothstep(after, 0.65, 1.29) +
    0.21 * Math.exp(-3.4 * after) * Math.sin(18 * after) +
    0.23 * Math.sin(12 * (after - 0.74)) * Math.exp(-3.2 * Math.max(0, after - 0.74)) * smoothstep(after, 0.61, 0.78)
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const x = mark + run - (4.7 + 5.91 * Math.sin(swing)) * (1 - u)
  const floor = 399 + 0.34 * run
  // The profile has two lobes. Use the lower of the cheek and the
  // narrower neck as support, including the first impact's compression.
  const neck = -0.25 * s - 2.35 * c + 1.86 * Math.hypot(s / 1.22, c / 0.91)
  const radius = Math.max(2.84, neck) / (1 + 0.22 * squash)
  const y = floor - radius - height - 5.91 * (1 - Math.cos(swing)) * (1 - u)
  fruit.set(x, y, c, s)
  contact.set(floor, height, squash, smoothstep(falling, -5.8, -3.9) * (1 - smoothstep(falling, 4.33, 5.46)))
}

export function windfall({ patch, rect }) {
  const mesh = patch('windfall', rect(mark, 399, 68, 86), 0xefaf35, 1, 1, 0, 0)
  const fruit = new Vector4(),
    contact = new Vector4()
  Object.assign(mesh.material.uniforms, { pear: { value: fruit }, landing: { value: contact } })
  return (time) => {
    pearPose(time, fruit, contact)
    // Crop the draw to the fruit and the last stretch of its cast shadow.
    mesh.position.set(fruit.x - mark - 10, 0, (fruit.y + 28 - 399) / sin)
    mesh.visible = contact.w > 0
  }
}

export const orchardFragments = {
  orchardDoor: `
    vec2 door=westDoor(q),foot=westDoor(contactPoint);
    float behind=door.y-foot.y;
    float shadow=bell((door.x-foot.x)/(5.3+.071*max(0.,behind)));
    shadow*=smoothstep(-4.,4.,foot.y)*smoothstep(-3.,5.,behind)*(1.-smoothstep(29.,59.,behind));
    vec3 base=paint(q);
    float value=lum(base);
    float tile=smoothstep(-.6,2.,door.y)*smoothstep(.24,.61,value);
    float shaft=bell((q.x-87.+.18*door.y)*.049)*bell((door.y+18.)*.025);
    float sky=westBeam(door,0.,t);
    float veil=sky*(.12+.62*smoothstep(.085,.56,value))+.14*shaft;
    float block=shadow*tile;
    float light=veil*(1.-block)*(1.-.48*smoothstep(0.,18.,door.y));
    vec3 sun=expose(base,tint,1.13,.29);
    rgb=(sun*light+base*vec3(.44,.48,.67)*block)/max(.001,light+block);
    a=fade*(light+block);
  `,
  hiveGlass: `
    vec2 d=q-vec2(298.1,223.25);
    d.y-=.378*d.x;
    vec3 wood=paint(q);
    // The green channel separates the old glass from the painted
    // branches, dark leading and oak. Keep the splits in the left pane.
    float clear=smoothstep(.105,.31,wood.g)*smoothstep(-.081,.011,wood.g-wood.r);
    float aperture=honeyLight(d,time,.32);
    float glow=bell(length(d*vec2(.125,.106)));
    rgb=expose(wood,tint,2.21*clear*aperture+.29*glow,.22);
    a=fade;
  `,
  hiveTiles: `
    vec2 uv=jamb(q),foot=jamb(contactPoint);
    float depth=max(0.,uv.y);
    float beam=hiveRay(vec2(uv.x,depth),0.,time);
    float halo=bell(length((uv-vec2(0.,39.))*vec2(.059,.047)));
    float width=1.+.029*depth;
    float cone=uv.x/width-foot.x/max(.7,1.+.029*foot.y);
    float cut=bell(cone*.165)*smoothstep(-2.,5.,foot.y)*smoothstep(foot.y-2.,foot.y+3.,depth);
    vec3 floorColor=paint(q);
    float grout=clamp(.87+4.2*(lum(floorColor)-lum(blurPaint(q,3.))),.12,1.22);
    rgb=expose(floorColor,tint,2.06*grout,.15);
    a=fade*(.88*beam+.18*halo)*(1.-.94*cut);
  `,
  orchardPool: `
    vec2 delta=vec2(62.*c.x,41.*c.y+26.*c.x);
    vec2 bulb=q-delta+vec2(53.,-185.);
    vec2 mask=canopy(plate,dimensions,q,bulb,time);
    float obstruction=mask.x,spot=mask.y;
    float castLight=(.14+.86*obstruction)*spot;
    vec3 tile=paint(q);
    float seams=clamp(.82+3.*(lum(tile)-lum(blurPaint(q,3.))),.18,1.19);
    vec3 exposed=tile*(1.-vec3(.27,.25,.14)*(1.-obstruction)*spot);
    rgb=expose(exposed,tint,castLight*seams*1.47,.14);
    a=fade;
  `,
  windfall: `
    vec2 pos=vec2(pear.x,landing.x);
    vec2 spin=pear.zw;
    float h=landing.y,squash=landing.z;
    vec2 local=q-pear.xy;
    local*=vec2(1.-.17*squash,1.+.22*squash);
    vec2 v=vec2(dot(local,spin),dot(local,vec2(-spin.y,spin.x)));
    float width=2.84-.118*sin(1.71*v.x+.3*v.y);
    vec2 small=(v+vec2(.25,2.35))*vec2(1.22,.91);
    float body=length(v)-width,neck=length(small)-1.86;
    float joinEdge=max(1.77-abs(body-neck),0.);
    float d=min(body,neck)-.14*joinEdge*joinEdge;
    float stem=max(abs(v.x+.37+.31*(v.y+4.))-.165,abs(v.y+4.81)-1.09);
    float aa=max(.12,.53*length(dFdx(q)));
    float flesh=1.-smoothstep(-aa,aa,d);
    float stalk=(1.-smoothstep(-aa,aa,stem))*smoothstep(-.13,.4,pos.y-q.y);
    float fruit=max(flesh,stalk);
    // The lamp stays over the branch while the pores rotate with the skin.
    vec2 curve=mix(small/1.95,v/2.95,smoothstep(-3.35,-1.09,v.y));
    vec2 n=vec2(curve.x*spin.x-curve.y*spin.y,dot(curve,spin.yx));
    float z=sqrt(max(0.,1.-dot(n,n)));
    float key=clamp(dot(vec3(n,z),vec3(-.43,-.79,.43)),0.,1.);
    float sparkle=bell(5.7*length(n+vec2(.26,.48)));
    float freckle=noiseAt(v*2.7);
    float flush=softNoise(v*.84);
    vec3 skin=mix(vec3(.37,.097,.028),vec3(.94,.49,.137),key*.69+flush*.34);
    skin*=.48+.52*z+.22*key-.37*smoothstep(.78,.92,freckle);
    skin=expose(skin,vec3(1.,.93,.69),.42*key+1.29*sparkle,.35);
    skin+=vec3(.19,.066,.022)*smoothstep(.74,1.,n.x);
    skin=mix(vec3(.18,.085,.04),skin,flesh);
    // The ceiling lamp throws the pear down the aisle. The cast
    // separates and softens with height, but stays on the grout.
    vec2 tile=q-pos;
    vec2 offset=tile+vec2(3.6+.31*h,-1.34-.12*h);
    float blur=1.+.026*h;
    vec2 ground=vec2(offset.x+.47*offset.y,offset.y*2.06);
    float cheek=bell(length(ground)/(5.02*blur));
    float tip=bell(length(ground-2.72*vec2(spin.y,-spin.x))/(3.12*blur));
    float shadow=max(cheek,.89*tip)*bell(.027*h);
    float foot=bell(length(tile*vec2(.29,.77)))*bell(h*.63);
    float shade=min(.94,.79*foot+.74*shadow);

    // Pick up the lamp on the glaze below the swinging fruit. Leave
    // the mortar and dark pits in the tile unpolished.
    vec3 brick=paint(q);
    float glaze=smoothstep(.12,.4,lum(brick)+3.2*(lum(brick)-lum(blurPaint(q,2.))));
    vec2 light=tile-vec2(.6,3.8+.68*h);
    light.x-=.29*light.y;
    float glint=bell(length(light*vec2(.289,.215)))*bell(.063*h)*smoothstep(0.,2.,tile.y);
    vec3 bounce=vec3(.91,.45,.12);
    float shine=glint*(.075+.39*glaze);
    float coverage=shade+shine*(1.-shade);
    vec3 floorInk=mix(vec3(.049,.014,.012),bounce,shine*(1.-shade)/max(.001,coverage));
    rgb=mix(floorInk,skin,fruit);
    a=max(fruit,coverage)*landing.w*fade;
  `,
}
