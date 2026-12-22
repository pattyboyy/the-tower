import * as T from 'three'
import { point, world } from './navigation.js'

// Two routes pass through ironwork baked into the print. Span the opening
// with a fitted sill, lit with the floor immediately next to it. The clock
// gallery's rear fence continues behind the opening at its original slope.
export function threshold(scene, map, name, width, height) {
  const ladder = name === 'library'
  if (!ladder && name !== 'twelve') return
  const left = ladder ? 141 : 598,
    right = ladder ? 176 : 641
  const edge = ladder ? [566, 548] : [317, 288]
  const bottom = ladder ? [604, 586] : [359, 338]
  const corners = [
    [left, edge[0]],
    [right, edge[1]],
    [right, bottom[1]],
    [left, bottom[0]],
  ]
  const g = new T.BufferGeometry()
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      corners.flatMap(([x, y]) => world(point(x, y, ladder ? 245 : -1))),
      3,
    ),
  )
  g.setAttribute('uv', new T.Float32BufferAttribute(corners.flat(), 2))
  g.setIndex([0, 1, 2, 0, 2, 3])
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { plate: { value: map }, size: { value: new T.Vector2(width, height) } },
    vertexShader: `varying vec2 p;
 void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D plate;
 uniform vec2 size;
 varying vec2 p;
 vec3 sampleAt(vec2 q){return texture2D(plate,vec2(q.x/size.x,1.-q.y/size.y)).rgb;}
 void main(){
   float edge=min(p.x-${left}.,${right}.-p.x);
   float along=(p.x-${left}.)/${right - left}.;
   float rise=mix(${bottom[0]}.,${bottom[1]}.,along)-p.y;

   ${
     ladder
       ? `
   // The top step follows the parquet and ends in a bullnose.
   vec3 wood=sampleAt(vec2(373.+p.x-141.,438.-(p.x-141.)*.52-rise*.34));
   vec3 paint=mix(vec3(.042,.02,.009),clamp(wood,.003,.174),.51);
   paint*=.8+.16*sin(31.*rise+.4*sin(p.x*.7))+.05*sin(13.4*rise);
   paint*=1.-.68*step(.92,fract((rise-3.)/8.5));
   paint*=.8+.2*smoothstep(0.,5.,edge);
   paint*=1.-.7*smoothstep(31.,36.,rise);
   if(rise<3.5)paint*=.36;
   if(abs(rise-3.5)<.48||abs(rise-28.)<.3)paint+=vec3(.2,.11,.037);
   `
       : `
   float railY=315.+(p.x-600.)*.38;
   vec3 paint=sampleAt(p-vec2(78.,30.1));
   if(p.y<railY+1.6) {
     paint=sampleAt(p);
     float y=322.7-(p.x-600.)*.65;
     float fade=smoothstep(1.7,3.7,abs(p.y-y));
     paint=mix(sampleAt(p+vec2(-10.75,-4.1)),paint,fade);
     if(p.y>railY-2.2)paint=vec3(.008,.003,.0018);
   }
   if(rise<5.5){
      paint=sampleAt(p+vec2(60.,14.))*.46;
      if(rise<1.5)paint*=.25;
      if(abs(rise-1.6)<.31||rise>5.)paint=vec3(.18,.09,.035);
   }
   // The landing meets the warm metal lip at the front corner.
   float seam=p.y-311.-(p.x-525.)*.38;
   float bevel=abs(seam)-.54;
   paint*=1.-.38*(1.-smoothstep(.0,.8,bevel));
   paint+=vec3(.072,.036,.013)*(1.-smoothstep(.0,.36,abs(seam-1.)));
   `
   }
   if(edge<1.15 && rise>2.)paint=vec3(.007,.004,.002)+vec3(.055,.035,.016)*(1.-smoothstep(.0,.3,abs(edge-.3)));
   gl_FragColor=vec4(paint,1.);
   #include <colorspace_fragment>
 }`,
  })
  const sill = new T.Mesh(g, mat)
  sill.name = name + ' • open threshold'
  scene.add(sill)
}
