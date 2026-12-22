import { Vector3, Vector4 } from 'three'
import { sin, cos } from './navigation.js'

// Keep the film's original leader even if other effects are reordered.
export const leader = 1.73
export function beacon(time) {
  const frame = Math.floor((time + leader) * 18)
  return Math.max(0, Math.cos(0.93 * (frame / 18))) ** 23
}

// Trace from the booth lens to the oblique canvas. Height is measured
// from the auditorium floor. The lower rail sits 44 above the stage.
const lensHeight = 196
const railHeight = 53 + 44
export const filmOptics = `
 uniform vec4 obstruction[6];
 float shadowOnFilm(vec2 xy){
   if(obstruction[0].w==0.)return 0.;
   const vec3 lens=vec3(185.-512.,${lensHeight}.,(304.-700.+${cos}*${lensHeight}.)/${sin});
   float bottom=374.+(xy.x-566.)*(67./137.);
   float height=${railHeight}.+(bottom-xy.y)/${cos};
   vec3 end=vec3(xy.x-512.,height,(bottom-700.+${cos}*${railHeight}.)/${sin});
   vec3 ray=end-lens;
   float span=length(ray);
   ray/=span;
   float shade=0.;
   for(int i=0;i<6;i++){
     vec3 d=obstruction[i].xyz-lens;
     float h=dot(ray,d);
     float radius=obstruction[i].w;
     float gap=span-h;
     float blur=.94+.019*max(0.,gap);
     float edgeDistance=length(d-h*ray)-radius;
     float cut=1.-smoothstep(-blur,blur,edgeDistance);
     shade=max(shade,cut*smoothstep(-radius,radius,gap)*step(0.,h));
   }
   return shade;
 }
`

export function bindProjector(scene, uniforms, scale) {
  const head = scene.getObjectByName('Elias')
  const body = head?.parent
  const samples = [
    [head, 0, 6, 0, 9.4],
    [head, 1.76, 12.7, 2.95, 6.5],
    [body, 0, 35, 0, 8.5],
    [body, -11.8, 28, 0, 9.2],
    [body, 11.8, 28, 0, 9.2],
    [body, 0, 20, 0, 15.1],
  ]
  const obstruction = samples.map(() => new Vector4(0, 0, 0, 0))
  uniforms.obstruction = { value: obstruction }
  const at = new Vector3()
  return (p) => {
    // Below the stage the beam passes overhead. The booth is behind
    // the lens. Keep the stage stairs continuous through the landing.
    if (!head || p.x < 450 || p.h <= 0) {
      obstruction[0].w = 0
      return
    }
    head.updateWorldMatrix(true, false)
    for (let i = 0; i < samples.length; i++) {
      const [part, x, y, z, r] = samples[i]
      at.set(x, y, z).applyMatrix4(part.matrixWorld)
      obstruction[i].set(at.x, at.y, at.z, r * scale)
    }
  }
}

// Catch light only where the paint describes an upward-facing lip of
// velvet or a pale scratch on the boards, retaining the print underneath.
export const reflectedFilm = `
    float sec=floor(t*18.)/18.;
    float angle=sec*.93;
    float peak=pow(max(0.,cos(angle)),23.);
    float scan=sin(angle);
    vec3 base=paint(q);
    float l=lum(base);
    float relief=max(0.,l-lum(blurPaint(q,3.4)));
    if(param<.5){
      vec2 wood=vec2(q.x*.09,(q.y-.46*q.x)*1.18);
      float fleck=softNoise(wood+vec2(0.,.25*sec));
      float u=c.x-.48*c.y;
      float ripple=.09*(fleck-.5)+.021*sin(wood.y+sec*1.7);
      float moon=bell((u-.29+ripple)*4.7);
      float lamp=bell((u+.26-.66*scan+ripple)*5.1);
      float streaks=.4+fleck*.89+relief*3.;
      a=radial(c)*(.22*moon+lamp*(.15+.65*peak))*streaks;
      rgb=expose(base,tint,1.8,.054);
    }else{
      float velvet=smoothstep(.031,.18,base.r-base.g);
      float roll=max(0.,l-lum(paint(q+vec2(.4,2.1))));
      float crest=clamp(5.*relief+5.*roll,0.,1.);
      float distanceAlong=c.x+.54*c.y;
      float sweep=bell((distanceAlong+.08-1.42*scan)*1.93);
      float back=1.-smoothstep(.15,.99,c.y);
      a=radial(c)*back*velvet*(.11+1.18*crest)*(.32+sweep*(.4+.77*peak));
      rgb=expose(base,tint,1.68,.095);
    }
`
