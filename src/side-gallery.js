import { landingHeight } from './pool.js'
import * as T from 'three'
import { sin, cos, upper, world } from './navigation.js'

// Lower edge of the gilt glass rises towards the left. The wall passes
// through (300,194) on the floor, behind the grey bust.
export function mirrorPlane() {
  const normal = new T.Vector3(-0.303, 0, sin).normalize()
  const hinge = new T.Vector3(...world({ x: 300, y: 194, h: 0 }))
  return new T.Plane().setFromNormalAndCoplanarPoint(normal, hinge)
}

const gilt = `vec2 p=vec2(296.,191.)+vec2(50.,-126.)*pane;
   float x=p.x-298.;
   float h=p.y-.303*x;
   // The gilded corners, window frame, and the leaves in front of it.
   float border=min(min(x,46.-x),min(h-74.,173.-h));
   if(border<0.)discard;
   vec3 paint=texture2D(plate,vec2(p.x/800.,1.-p.y/400.)).rgb;
   float leaves=smoothstep(.002,.025,paint.g-paint.r)*smoothstep(154.,166.,p.y);
   float trim=smoothstep(168.,173.,h)*(1.-smoothstep(11.,20.,min(x,46.-x)));
   // Keep the scratches on the original silver. Sample the actual coat
   // through the opposite side of the mirror camera's horizontal axis.
   vec2 uv=vec2(1.-pane.x,pane.y);
   uv.x+=.0022*sin(2.6*p.y+2.8*sin(p.x*.56));
   vec4 echo=textureLod(silver,uv,.28);
   vec3 image=sRGBTransferOETF(vec4(echo.rgb/max(.02,echo.a),1.)).rgb;
   vec3 tarnish=sRGBTransferOETF(vec4(paint,1.)).rgb;
   float wash=smoothstep(.41,.77,tarnish.g);
   float paneMask=smoothstep(0.,1.4,border)*(1.-.84*wash)*(1.-leaves)*(1.-trim);
   vec2 local=(p-sole)/vec2(9.1,2.8);
   float shade=.58*exp(-dot(local,local));
   float alpha=.68*echo.a;
   vec3 coat=image*vec3(.76,.78,.86)+.12*tarnish;
   float ink=alpha+shade*(1.-alpha);
   gl_FragColor=vec4(mix(vec3(.065,.031,.042),coat,alpha/max(.001,ink)),ink*paneMask);`
const silveredTiles = `vec2 p=vec2(509.,254.)+vec2(124.,-68.)*pane;
   // Four pieces of glass on a common wall. Last one is cut off by
   // the changing cubicle. Leave the red notice on the second pane.
   float bay=floor((p.x-504.)/33.4);
   float left=512.6+bay*33.36;
   float x=p.x-left;
   float y=p.y-(190.45+bay*12.04)-x*.36;
   float bevel=length(max(abs(vec2(x-8.09,y-11.55))-vec2(6.68,10.08),vec2(0.)));
   float edge=1.48-bevel;
   if(bay<0.||bay>3.||edge<=0.|| (bay>2.5 && p.y>236.-.44*(p.x-612.)))discard;
   vec3 tile=texture2D(plate,vec2(p.x/800.,1.-p.y/400.)).rgb;
   vec3 silvering=sRGBTransferOETF(vec4(tile,1.)).rgb;
   float mark=smoothstep(.0,.064,silvering.r-silvering.g);
   float spots=smoothstep(.018,.26,silvering.g-silvering.r);
   vec2 uv=vec2(1.-pane.x,pane.y);
   uv.x+=.00065*sin(3.12*p.y+1.63*sin(p.x*2.14));
   vec4 echo=textureLod(silver,uv,.23);
   vec3 coat=sRGBTransferOETF(vec4(echo.rgb/max(.03,echo.a),1.)).rgb;
   float visibility=.79*smoothstep(0.,.84,edge)*(1.-mark)*(.64+.36*spots);
   gl_FragColor=vec4(coat*vec3(.77,.82,.85)+.17*silvering,visibility*echo.a);`

// The mirrors over the sinks lean forward slightly. All four panes
// use one camera. Their frames and the partition stay on the print.
export function basinPlane() {
  const normal = new T.Vector3(-0.363, 0.089, sin).normalize()
  const hinge = new T.Vector3(...world({ x: 514, y: 255.1, h: 0 }))
  return new T.Plane().setFromNormalAndCoplanarPoint(normal, hinge)
}

export function basinGlass(scene, renderer, map) {
  return reflectedGlass(scene, renderer, map, {
    wall: basinPlane(),
    center: { x: 571, y: 220, h: 0 },
    width: 124,
    height: 68,
    pixels: [372, 204],
    rise: 8.2,
    name: 'Mirrors above the basins',
    fragment: silveredTiles,
  })
}

export function galleryGlass(scene, renderer, map) {
  return reflectedGlass(scene, renderer, map, {
    wall: mirrorPlane(),
    center: { x: 321, y: 128, h: 0 },
    width: 50,
    height: 126,
    pixels: [120, 300],
    rise: 0,
    name: 'The gilt mirror',
    fragment: gilt,
  })
}

// The box of spare bulbs at (476,280) appears near (211,167). The glass
// runs parallel to the service aisle, at y + .425x = 369.7 on the print.
function ballroomPlane() {
  const normal = new T.Vector3(1, 0, 1).normalize()
  const hinge = new T.Vector3(...world({ x: 212, y: 279.6, h: 0 }))
  return new T.Plane().setFromNormalAndCoplanarPoint(normal, hinge)
}

const mothGlass = `
  vec2 p=vec2(172.,270.)+vec2(100.,-166.)*pane;
  float x=p.x-173.4;
  float h=p.y+.425*x;
  // Clear the frame and the curve under the three moths.
  float crest=max(0.,abs(x-46.)-31.);
  float edge=min(min(x,95.6-x),min(h-151.-.054*crest*crest,264.-h));
  if(edge<=0.)discard;
  vec2 uv=vec2(1.-pane.x,pane.y);
  uv.x+=.00082*sin(2.8*p.y+.71*sin(p.x*4.));
  vec4 echo=textureLod(silver,uv,.19);
  vec3 coat=sRGBTransferOETF(vec4(echo.rgb/max(.02,echo.a),1.)).rgb;
  vec3 paint=texture2D(plate,vec2(p.x/800.,1.-p.y/(1600./3.))).rgb;
  vec3 amber=sRGBTransferOETF(vec4(paint,1.)).rgb;
  // Pick out the gilt scrolls in the silver only along the lower edge.
  float gilt=smoothstep(.29,.45,amber.g)*smoothstep(.08,.16,amber.r-amber.g);
  float mask=smoothstep(0.,1.4,edge)*(1.-gilt*smoothstep(238.,251.,h));
  vec2 d=(p-sole)/vec2(13.,4.);
  float contact=.68*exp(-dot(d,d));
  float opacity=.97*echo.a;
  float coverage=opacity+contact*(1.-opacity);
  vec3 reflected=coat*vec3(1.04,.98,.91)+.054*amber;
  reflected+=vec3(.068,.034,.012)*smoothstep(.28,.85,amber.r);
  gl_FragColor=vec4(mix(vec3(.115,.047,.022),reflected,opacity/max(.001,coverage)),coverage*mask);`

export function ballroomGlass(scene, renderer, map) {
  return reflectedGlass(scene, renderer, map, {
    wall: ballroomPlane(),
    center: { x: 222, y: 187, h: 0 },
    width: 100,
    height: 166,
    pixels: [220, 366],
    rise: 0,
    name: 'The moth mirror',
    refresh: poseRefresh(scene, 0.08),
    fragment: mothGlass,
  })
}

// The dressing glass leans above the writing desk. Keep the face below the
// arched frame when Elias turns to look through the worn silver.
export function suitePlane() {
  const normal = new T.Vector3(-0.277, 0.042, sin).normalize()
  const hinge = new T.Vector3(...world({ x: 725, y: 380, h: 0 }))
  return new T.Plane().setFromNormalAndCoplanarPoint(normal, hinge)
}
const worn = `
 vec2 p=vec2(702.,325.)+vec2(46.,-94.)*pane;
 float x=p.x-705.7;
 float h=p.y-.395*x;
 float top=235.1+.042*pow(max(0.,abs(x-19.)-10.),2.);
 float edge=min(min(x,38.6-x),min(h-top,297.6-h));
 if(edge<0.)discard;
 vec3 paint=texture2D(plate,vec2(p.x/800.,1.-p.y/(1600./3.))).rgb;
 vec3 patina=sRGBTransferOETF(vec4(paint,1.)).rgb;
 vec2 uv=vec2(1.-pane.x,pane.y);
 uv.x+=.0017*sin(2.7*p.y+1.36*sin(p.x*1.8));
 vec4 echo=textureLod(silver,uv,.28);
 vec3 image=sRGBTransferOETF(vec4(echo.rgb/max(.02,echo.a),1.)).rgb;
 vec2 wear=(p-vec2(719.,275.))/vec2(5.9,7.8);
 // Keep the lamp shining through the worn patch and preserve the cup below it.
 float gap=smoothstep(.32,1.31,length(wear)+.12*sin(2.*h)+.21*sin(1.6*x+h));
 float wash=smoothstep(.39,.76,patina.g);
 float cup=smoothstep(291.,295.,p.y)*(1.-smoothstep(3.,6.,abs(x-10.6)));
 float visibility=smoothstep(0.,1.,edge)*(.96-.5*wash)*(.08+.92*gap)*(1.-cup);
 vec3 coat=image*vec3(.79,.79,.82)+.17*patina;
 gl_FragColor=vec4(coat,visibility*.89*echo.a);`

export function suiteGlass(scene, renderer, map) {
  return reflectedGlass(scene, renderer, map, {
    wall: suitePlane(),
    center: { x: 725, y: 278, h: 0 },
    width: 46,
    height: 94,
    pixels: [110, 224],
    rise: 18.7,
    name: 'The tall mirror',
    fragment: worn,
  })
}

// The glass above the washbasin is on the upper floor and tilts forward
// over the basin. The partition hides the approach from the stairs.
export function shavingPlane() {
  const normal = new T.Vector3(0.19, 0.087, sin).normalize()
  const hinge = new T.Vector3(...world({ x: 570, y: 378, h: upper }))
  return new T.Plane().setFromNormalAndCoplanarPoint(normal, hinge)
}

export function shavingGlass(scene, renderer, map) {
  const head = scene.getObjectByName('Elias')
  const pose = new T.Matrix4()
  let last = -Infinity
  return reflectedGlass(scene, renderer, map, {
    wall: shavingPlane(),
    center: { x: 569, y: 234, h: upper },
    width: 40,
    height: 88,
    pixels: [136, 300],
    rise: -35,
    name: 'The shaving glass',
    // Reuse the small reflection between subpixel shifts at rest. Repaint
    // a turn immediately, and keep blinks and scarf motion on the room clock.
    refresh(t) {
      if (!head || !Number.isFinite(t)) return true
      head.updateWorldMatrix(true, false)
      if (t >= last && t - last < 0.18 && head.matrixWorld.elements.every(
        (v, i) => Math.abs(v - pose.elements[i]) < (i < 12 ? 0.022 : 0.24),
      )) return false
      pose.copy(head.matrixWorld)
      last = t
      return true
    },
    exposure({ x, y, h }) {
      if (h !== upper) return 0
      return T.MathUtils.smoothstep(x, 527, 550) * (1 - T.MathUtils.smoothstep(x, 606, 628)) *
        (1 - T.MathUtils.smoothstep(y, 392, 410))
    },
    fragment: `
      vec2 p=vec2(549.,278.)+pane*vec2(40.,-88.);
      float x=p.x-551.6;
      float h=p.y+.413*x;
      float edge=min(min(x,34.8-x),min(h-207.,274.3-h));
      if(edge<=0.)discard;
      vec3 paint=texture2D(plate,vec2(p.x/1024.,1.-p.y/1024.)).rgb;
      vec3 patina=sRGBTransferOETF(vec4(paint,1.)).rgb;
      vec2 uv=vec2(1.-pane.x,pane.y);
      uv.x+=.0016*sin(2.3*p.y+2.8*sin(p.x*.56));
      vec4 echo=textureLod(silver,uv,.23);
      vec3 coat=sRGBTransferOETF(vec4(echo.rgb/max(.035,echo.a),1.)).rgb;
      float wear=smoothstep(.23,.55,patina.g);
      float strength=smoothstep(0.,1.3,edge)*(.93-.32*wear);
      gl_FragColor=vec4(coat*vec3(.89,.77,.69)+.19*patina,strength*echo.a*exposure);
    `,
  })
}

// Both booth windows lie in the same wall. The brass post between
// them splits the image, not the camera or the actor's stride.
export function radioGlass(scene, renderer, map) {
  const normal = new T.Vector3(-0.312, 0, sin).normalize()
  const hinge = new T.Vector3(...world({ x: 330, y: 213, h: 0 }))
  return reflectedGlass(scene, renderer, map, {
    wall: new T.Plane().setFromNormalAndCoplanarPoint(normal, hinge),
    center: { x: 392, y: 161.5, h: 0 },
    width: 126,
    height: 82,
    pixels: [252, 164],
    rise: 0,
    name: 'Radio Hall booth glass',
    refresh: poseRefresh(scene, 0.1),
    exposure(p, foot) {
      const depth = p.y - 213 - 0.312 * (p.x - 330)
      const across = Math.abs(foot.x + 512 - 392)
      return (1 - T.MathUtils.smoothstep(depth, 29, 66)) * (1 - T.MathUtils.smoothstep(across, 76, 93))
    },
    fragment: `
      vec2 q=vec2(329.,202.5)+pane*vec2(126.,-82.);
      float h=q.y-.312*(q.x-330.);
      float across=max(min(q.x-330.,391.-q.x),min(q.x-403.,454.-q.x));
      float mask=smoothstep(0.,1.7,min(across,min(h-123.,162.-h)));
      if(mask<=0.)discard;
      // Bright dials and the white lip of the sill burn through the coat.
      vec3 ink=texture2D(plate,vec2(q.x/800.,1.-q.y/400.)).rgb;
      float transmit=smoothstep(.01,.117,ink.g);
      // The second sheet returns a softer, offset edge. Sample both
      // surfaces from the same camera so the coat turns as one.
      vec2 uv=vec2(1.-pane.x,pane.y);
      float join=min(abs(q.x-334.5),abs(q.x-417.15));
      float seam=1.-smoothstep(.15,1.18,join);
      float ripple=sin(q.y*1.81+1.6*sin(q.x*.72))+.32*sin(6.1*q.y);
      uv.x+=.00049*ripple+.002*seam;
      float blur=.14+.82*(1.-exposure);
      vec4 front=textureLod(silver,uv,blur);
      vec4 back=textureLod(silver,uv+vec2(.014,-.007),blur+1.1);
      vec4 echo=mix(front,back,.22);
      vec3 coat=sRGBTransferOETF(vec4(echo.rgb/max(.035,echo.a),1.)).rgb;
      // Let the amber light on the wool show against the cold rack.
      float light=smoothstep(.19,.68,coat.r);
      vec3 image=coat*vec3(1.02,.99,1.04)+vec3(.024,.061,.087);
      float strength=(.28+.265*light)*(1.-.81*transmit)*(1.-.69*seam);
      // Keep the upper strip clear around the engineer's face.
      strength*=.48+.52*smoothstep(130.,150.,h);
      gl_FragColor=vec4(image,mask*echo.a*strength*exposure);
    `,
  })
}

function poseRefresh(scene, interval = 0.2) {
  const joints = [scene.getObjectByName('Elias'), ...scene.getObjectsByProperty('name', 'Hand')].filter(Boolean)
  const poses = joints.map(() => new T.Matrix4())
  let last = -Infinity
  // The worn surfaces hide subpixel movement. Track each step, turn
  // and gesture immediately, but reuse the image between breaths.
  return (t) => {
    if (!joints.length || !Number.isFinite(t)) return true
    let changed = t < last || t - last >= interval
    for (const [i, joint] of joints.entries()) {
      joint.updateWorldMatrix(true, false)
      changed ||= joint.matrixWorld.elements.some(
        (v, k) => Math.abs(v - poses[i].elements[k]) > (k < 12 ? 0.055 : 0.65),
      )
    }
    if (!changed) return false
    for (const [i, joint] of joints.entries()) poses[i].copy(joint.matrixWorld)
    last = t
    return true
  }
}

// The steel runs behind the jamb on the right. End the image at its
// inner edge and separate the uneven leaves at the painted join.
export function timeClockGlass(scene, renderer, map) {
  const normal = new T.Vector3(0.32, 0, sin).normalize()
  const sill = new T.Vector3(...world({ x: 53, y: 335, h: 0 }))
  return reflectedGlass(scene, renderer, map, {
    name: 'Time clock lift steel',
    wall: new T.Plane().setFromNormalAndCoplanarPoint(normal, sill),
    center: { x: 80, y: 280, h: 0 },
    width: 64,
    height: 120,
    pixels: [128, 240],
    rise: 0,
    refresh: poseRefresh(scene),
    exposure(p, foot) {
      const separation = p.y - 335 + 0.32 * (p.x - 53)
      if (p.h || separation <= 0) return 0
      const reach = 1 - T.MathUtils.smoothstep(separation, 25, 63)
      return reach * (1 - T.MathUtils.smoothstep(Math.abs(foot.x + 512 - 80), 39, 59))
    },
    fragment: `
      vec2 q=vec2(48.,340.)+pane*vec2(64.,-120.);
      float h=332.9-.32*(q.x-53.)-q.y;
      float x=q.x-53.5;
      float edge=min(min(x,49.8-x),min(h,87.2-h));
      if(edge<=0.)discard;
      float seam=x-20.95;
      vec2 uv=vec2(1.-pane.x,pane.y);
      uv.x+=.007*sign(seam)+.002*sin(x*3.4);
      vec3 stock=texture2D(plate,vec2(q.x,1024.-q.y)/1024.).rgb;
      vec3 steel=sRGBTransferOETF(vec4(stock,1.)).rgb;
      float glare=smoothstep(.43,.92,steel.g);
      vec4 echo=textureLod(silver,uv,1.12+.73*glare+1.76*smoothstep(14.,58.,332.9-.32*(sole.x-53.)-sole.y));
      vec3 coat=sRGBTransferOETF(vec4(echo.rgb/max(.035,echo.a),1.)).rgb;
      float mask=smoothstep(0.,1.2,edge)*smoothstep(.26,1.05,abs(seam));
      vec3 reflected=coat*vec3(.79,.89,.91)+.22*steel;
      gl_FragColor=vec4(reflected,mask*(.63-.35*glare)*echo.a*exposure);
    `,
  })
}

// The pool landing is a storey above the deck. Keep the projection in
// print coordinates, but reflect in the raised plane through the sill.
export function poolLiftGlass(scene, renderer, map) {
  const normal = new T.Vector3(-0.63, 0, sin).normalize()
  const sill = new T.Vector3(...world({ x: 750, y: 397, h: landingHeight }))
  return reflectedGlass(scene, renderer, map, {
    name: 'Pool lift steel',
    wall: new T.Plane().setFromNormalAndCoplanarPoint(normal, sill),
    // Align the camera depth with the gallery too. At deck level the
    // reflected head crosses the near plane as he reaches the call button.
    center: { x: 772, y: 344, h: landingHeight },
    width: 52,
    height: 144,
    pixels: [104, 288],
    rise: 0,
    refresh: poseRefresh(scene),
    exposure(p, foot) {
      if (p.h !== landingHeight) return 0
      return 1 - T.MathUtils.smoothstep(Math.abs(foot.x + 512 - 772), 39, 61)
    },
    fragment: `
      vec2 q=vec2(746.,416.)+pane*vec2(52.,-144.);
      float h=384.+.63*(q.x-750.)-q.y;
      float x=q.x-750.5-.026*h;
      float edge=min(min(x,40.4-x),min(h-1.,105.8-h));
      if(edge<=0.)discard;
      float seam=x-20.9;
      vec2 uv=vec2(1.-pane.x,pane.y);
      uv.x+=.005*sign(seam)+.004*sin(x*3.4);
      vec3 stock=texture2D(plate,vec2(q.x,1024.-q.y)/1024.).rgb;
      vec3 steel=sRGBTransferOETF(vec4(stock,1.)).rgb;
      float glare=smoothstep(.46,1.,steel.g);
      vec4 echo=textureLod(silver,uv,1.04+.76*glare+.26*cos(x*.94));
      vec3 coat=sRGBTransferOETF(vec4(echo.rgb/max(.035,echo.a),1.)).rgb;
      float mask=smoothstep(0.,1.2,edge)*smoothstep(.46,1.32,abs(seam));
      vec3 reflected=coat*vec3(.78,.87,.93)+.24*steel;
      gl_FragColor=vec4(reflected,mask*(.68-.39*glare)*(.92+.08*cos(4.3*x))*echo.a*exposure);
    `,
  })
}

// The lift banks on eight face opposite ways. Reflect the porter in the
// plane of each sill, letting the joins and scuffs break up the image.
function liftDoors(scene, renderer, map, west) {
  const x = west ? 82 : 654
  const y = west ? 350 : 356
  const slope = west ? -0.45 : 0.54
  const normal = new T.Vector3(-slope, 0, sin).normalize()
  // The door slides in front of the dark line at the back of the sill.
  const hinge = new T.Vector3(...world({ x, y: y + 5.5, h: 0 }))
  const center = { x: x + 32, y: west ? 263 : 300, h: 0 }
  return reflectedGlass(scene, renderer, map, {
    name: west ? 'West lift brass' : 'East lift brass',
    wall: new T.Plane().setFromNormalAndCoplanarPoint(normal, hinge),
    center,
    width: 70,
    height: 192,
    pixels: [105, 288],
    rise: 0,
    refresh: poseRefresh(scene),
    exposure(p, foot) {
      const across = Math.abs(foot.x + 512 - center.x)
      const away = Math.abs(p.x - x - 32)
      return (1 - T.MathUtils.smoothstep(away, 68, 146)) * (1 - T.MathUtils.smoothstep(across, 46, 66))
    },
    fragment: `
      vec2 q=vec2(${center.x - 35}.,${center.y + 96}.)+pane*vec2(70.,-192.);
      float x=q.x-${x}.;
      float h=${y}.+${slope}*x-q.y;
      float edge=min(min(x,${west ? '64.' : '60.'}-x),min(h-2.,${west ? '142.' : '146.'}-h));
      if(edge<=0.)discard;
      vec2 seam=x-vec2(${west ? '21.,49.' : '16.5,44.'});
      float gap=min(abs(seam.x),abs(seam.y));
      vec3 stock=texture2D(plate,vec2(q.x/800.,1.-q.y/533.)).rgb;
      vec3 brass=sRGBTransferOETF(vec4(stock,1.)).rgb;
      float scuff=smoothstep(.34,.65,brass.g);
      float leaves=smoothstep(.035,.135,brass.r);
      vec2 uv=vec2(1.-pane.x,pane.y);
      // Brushed vertical grain and the small step at each sliding leaf.
      uv.x+=.004*sin(2.55*x)+.004*(sign(seam.x)+sign(seam.y));
      float blur=.78+.91*scuff+.22*sin(x*.84);
      vec4 echo=textureLod(silver,uv,blur);
      vec3 coat=sRGBTransferOETF(vec4(echo.rgb/max(.035,echo.a),1.)).rgb;
      float mask=smoothstep(0.,2.,edge)*smoothstep(.42,1.6,gap);
      float silvering=mask*leaves*(1.-.76*scuff)*(.84+.16*sin(1.4*x));
      vec3 reflected=coat*vec3(.92,.83,.74)+.21*brass;
      gl_FragColor=vec4(reflected,.78*silvering*echo.a*exposure);
    `,
  })
}

export function landingGlass(scene, renderer, map) {
  const east = liftDoors(scene, renderer, map, false)
  const west = liftDoors(scene, renderer, map, true)
  return (p, time) => {
    east(p, time)
    west(p, time)
  }
}

function reflectedGlass(scene, renderer, map, { wall, center, width, height, pixels, rise, name, fragment, exposure, refresh }) {
  const flip = (v) => v.addScaledVector(wall.normal, -2 * wall.distanceToPoint(v))
  const at = flip(new T.Vector3(...world(center)))
  const eye = new T.Vector3(0, sin, cos).reflect(wall.normal)
  const glass = new T.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 1, 1000)
  glass.position.copy(at).addScaledVector(eye, 480)
  if (rise) {
    // Keep the reflected verticals aligned to the wall and
    // allow for the height of the fixture.
    glass.up.set(0, cos, -sin).reflect(wall.normal)
    glass.top += rise
    glass.bottom += rise
    glass.updateProjectionMatrix()
  }
  glass.lookAt(at)
  glass.layers.set(1)
  const target = new T.WebGLRenderTarget(...pixels, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter })
  const geometry = new T.PlaneGeometry(width, height / sin).rotateX(-Math.PI / 2)
  const sole = new T.Vector2()
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    stencilWrite: true,
    stencilWriteMask: 0,
    stencilFuncMask: 1,
    stencilRef: 0,
    stencilFunc: T.EqualStencilFunc,
    uniforms: { exposure: { value: 1 }, sole: { value: sole }, silver: { value: target.texture }, plate: { value: map } },
    vertexShader: `
 varying vec2 pane;
 void main(){
   pane=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
    fragmentShader: `
 uniform sampler2D silver,plate;
 uniform vec2 sole;
 uniform float exposure;
 varying vec2 pane;
 void main(){
   ${fragment}
 }`,
  })
  material.addEventListener('dispose', () => target.dispose())
  const surface = new T.Mesh(geometry, material)
  surface.name = name
  surface.position.set(...world(center))
  surface.renderOrder = -6
  scene.add(surface)
  const foot = new T.Vector3()
  return (p, t) => {
    flip(foot.set(...world(p)))
    if (exposure) material.uniforms.exposure.value = exposure(p, foot)
    surface.visible = material.uniforms.exposure.value > 0 &&
      Math.abs(foot.x + 512 - center.x) < width / 2 + (exposure ? 48 : 30)
    if (!surface.visible || (refresh && !refresh(t))) return
    sole.set(foot.x + 512, 700 + sin * foot.z)
    const bg = scene.background,
      alpha = renderer.getClearAlpha(),
      previous = renderer.getRenderTarget()
    try {
      scene.background = null
      renderer.setClearAlpha(0)
      renderer.setRenderTarget(target)
      renderer.render(scene, glass)
    } finally {
      renderer.setRenderTarget(previous)
      renderer.setClearAlpha(alpha)
      scene.background = bg
    }
  }
}
