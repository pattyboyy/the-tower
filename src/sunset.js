import { Vector3 } from 'three'
import { sin, cos } from './navigation.js'

// Light from the west windows travels along the bars already painted
// on the marble. One unit of height casts this offset on the floor.
const castX = 0.59, castY = 0.49

export function hallSun(scene, { patch }, scale) {
  const glass = patch('westGlass', [229, 146, 521, 23, 521, 148, 229, 271], 0xffb465, 1)
  // The navigation stencil stops short of the painted floor. Follow the
  // inlay itself and keep the default actor stencil across the whole span.
  const stone = patch('westMarble', [162, 319, 607, 130, 735, 185, 290, 374], 0xffcb85, 1)
  // The floor camera already has a softly filtered image of the coat.
  // Only the two worn leaves, excluding the jambs, pick it up.
  const mirror = scene.getObjectByName('Porter reflection')
  if (mirror) {
    const lift = patch('westLift', [83.4, 279.3, 112.5, 267.6, 112.8, 338.2, 83.9, 349.8], 0xffbf70, 1)
    const { reflection, feet, scale: size } = mirror.material.uniforms
    Object.assign(lift.material.uniforms, { reflection, feet, scale: size })
  }
  return {
    clock: glass.material.uniforms.time,
    update: windowShadow(scene, stone, scale, castX, castY, 0),
  }
}

// Follow the animated joints. Subtract the height of the receiving floor
// before projecting, so a planted boot always meets its own shadow.
export function windowShadow(scene, surface, scale, dx, dy, floor) {
  const head = scene.getObjectByName('Elias')
  const boots = scene.getObjectsByProperty('name', 'Boot')
  const joints = [
    [head, 6, 9.6],
    [head?.parent, 29, 15.5],
    [head?.parent, 1, 13],
    [boots[0], 0, 5.8],
    [boots[1], 0, 5.8],
  ]
  const shadow = joints.map(() => new Vector3(-1000, -1000, 0))
  surface.material.uniforms.sunShadow = { value: shadow }
  const point = new Vector3()
  return () => {
    for (let i = 0; i < joints.length; i++) {
      const [joint, height, radius] = joints[i]
      if (!joint) continue
      const { x, y, z } = joint.localToWorld(point.set(0, height, 0))
      const above = y - floor
      shadow[i].set(x + 512 + dx * above, 700 + sin * z - cos * floor + dy * above, scale * radius)
    }
  }
}

// Flatten the diagonal corridor along the Greek key border. The two
// stone piers cast much broader shadows than the brass window frames.
export const westLight = `
  float westCloud(float along,float seconds){
    float drift=sin(.023*along-.38*seconds)+.42*sin(.057*along-.49*seconds);
    return .57+.43*smoothstep(-.96,.81,drift);
  }
  float westPane(vec2 site,float seconds){
    float span=site.y+.425*site.x;
    float x=site.x-.794*(span-410.);
    float band=min(abs(x-322.)-10.,abs(x-435.)-9.);
    float fine=min(min(abs(x-256.),abs(x-286.)),min(abs(x-362.),abs(x-392.)));
    fine=min(fine,min(min(abs(x-455.),abs(x-480.)),min(abs(x-500.),abs(x-535.))));
    float gate=smoothstep(202.,254.,x)*(1.-smoothstep(550.,597.,x));
    float blur=3.1+.041*max(0.,span-396.);
    float clear=smoothstep(-blur,blur,min(band,fine-3.9));
    return gate*clear*westCloud(x,seconds);
  }
`

export const westCoat = `
  vec2 site=floorPt+actorWorld.y*vec2(${castX},${castY});
  float path=site.y+.425*site.x;
  float width=smoothstep(363.,412.,path)*(1.-smoothstep(508.,558.,path));
  float hall=width*smoothstep(175.,272.,site.x)*(1.-smoothstep(617.,674.,site.x));
  vec3 ray=normalize(vec3(-${castX},1.,-${castY / sin}));
  float transmitted=westPane(site,westTime)*hall;
  color*=mix(vec3(1.),vec3(.47,.57,.72),hall);
  color+=vec3(1.,.58,.24)*transmitted*(5.52*response(n,viewRay,ray,base,finish,rim)+.31*base+1.05*rim*sqrt(base));
`

export const shadowProjection = `
  uniform vec3 sunShadow[5];
  float castStrip(vec2 spot,vec3 top,vec3 foot,float blur){
    vec2 offset=spot-top.xy;
    vec2 axis=foot.xy-top.xy;
    float u=clamp(dot(offset,axis)/max(.01,dot(axis,axis)),0.,1.);
    float edge=length(offset-axis*u)-mix(top.z,foot.z,u);
    return 1.-smoothstep(-blur,blur,edge);
  }
`

export const marbleProjection = westLight + shadowProjection

export const westMarble = `
  vec3 b=paint(q);
  float span=q.y+.425*q.x;
  float end=q.y-.425*q.x;
  // Allow for the raised panelling and the foreground planter.
  float panel=smoothstep(270.,290.,q.x)*(1.-smoothstep(370.,405.,q.x));
  float leaves=smoothstep(508.,546.,q.x)*(1.-smoothstep(570.,615.,q.x));
  float limit=484.-20.*panel-17.*leaves;
  float runner=smoothstep(396.,411.,span)*(1.-smoothstep(limit-18.,limit,span));
  runner*=smoothstep(-124.,-91.,end)*(1.-smoothstep(217.,247.,end));
  float occlusion=0.;
  vec2 nearHip=q-sunShadow[2].xy;
  if(dot(nearHip,nearHip)<4096.){
    occlusion=max(castStrip(q,sunShadow[0],sunShadow[1],3.5),castStrip(q,sunShadow[1],sunShadow[2],4.1));
    occlusion=max(occlusion,max(castStrip(q,sunShadow[2],sunShadow[3],2.9),castStrip(q,sunShadow[2],sunShadow[4],2.9)));
  }
  float sun=westPane(q,time);
  float sheen=smoothstep(.24,.77,lum(b));
  float gleam=.67+.33*noiseAt(q*vec2(.93,2.3));
  vec3 shade=b*vec3(.73,.79,.88);
  vec3 lit=expose(b,tint,1.47*gleam,.064);
  rgb=mix(shade,lit,sun*(1.-.96*occlusion));
  float veins=abs(lum(blurPaint(q,4.4))-lum(b));
  float polish=(1.-smoothstep(.86,1.,lum(b)))*(1.-.34*smoothstep(.05,.19,veins));
  a=runner*(.37+.53*sheen)*(.43+.57*polish);
`

export const westGlass = `
  vec3 b=paint(q);
  float span=q.y+.425*q.x;
  float light=westCloud(q.x+48.,time);
  float clear=smoothstep(.23,.65,lum(b))*smoothstep(.05,.24,b.r-b.b);
  float sun=bell((q.y-114.)/26.)*bell((q.x-376.)/119.);
  float glow=.51+.49*softNoise(vec2(q.x*.018-.11*time,q.y*.033));
  rgb=expose(b,tint,light*(.69+3.48*sun*glow),.14);
  a=fade*clear*smoothstep(243.,268.,span)*(1.-smoothstep(338.,365.,span));
`

export const westLift = `
  // Two imperfect sheets. Break the image at the dark lip of each one.
  vec3 b=paint(q);
  float seam=q.x-94.8-.008*(q.y-300.);
  float edgeLight=bell((seam-1.16)/.28)+.68*bell((seam+1.08)/.27);
  float leaf=smoothstep(.65,1.1,abs(seam));
  float grain=noiseAt(q*vec2(1.85,.19))-.5;
  float brass=clamp(.86+3.2*(lum(b)-lum(blurPaint(q,3.))),.24,1.2);
  float distanceToWall=feet.y+.4*feet.x-383.;
  // A compressed, reversed return on brushed metal. Keep the stride
  // tied to the floor sample as the porter moves away from the seam.
  vec2 foot=feet-vec2(.87,.64)*distanceToWall;
  vec2 d=(q-foot)*vec2(-1.16,-1.03)/scale;
  d.x+=1.7*sign(seam)+2.2*grain;
  vec2 uv=(d+vec2(48.,24.))/vec2(96.,160.);
  vec4 coat=textureLod(reflection,uv,2.54+.51*grain);
  vec3 dyed=sRGBTransferOETF(vec4(coat.rgb/max(.01,coat.a),1.)).rgb;
  float shadow=coat.a*(1.-smoothstep(22.,54.,distanceToWall));
  float beam=bell((q.x+.45*q.y-237.+grain)/5.4)*westCloud(283.,time);
  rgb=expose(b,tint,beam*.72,.09);
  rgb=mix(rgb,.17*b+dyed*vec3(.61,.51,.4),shadow*.96);
  rgb+=tint*(.34+.38*beam)*edgeLight;
  a=fade*leaf*brass;
`
