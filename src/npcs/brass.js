import { DoubleSide, ReplaceStencilOp, ShaderMaterial, Vector3 } from 'three'
import { ground } from '../navigation.js'

// Reflections of the piano, the lit boards and the bandstand lamps in the
// polished tubing. The broad room tones stay fixed as the player turns.
const vertexShader = `
  varying vec3 axis,base;
  attribute float bore;
  varying float cavity;
  void main(){
    base=color.rgb;
    axis=mat3(modelMatrix)*normal;
    cavity=bore;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`

const fragmentShader = `
  varying vec3 axis,base;
  varying float cavity;
  uniform vec3 stage;
  void main(){
    vec3 N=normalize(axis)*(gl_FrontFacing?1.:-1.);
    vec3 V=vec3(0.,.425,.905);
    vec3 ray=reflect(-V,N);
    float rim=1.-abs(dot(N,V));
    float warm=smoothstep(.015,.39,base.r-base.b);
    vec3 tint=mix(vec3(.78,.83,.87),vec3(1.,.7,.29),warm);
    float sky=smoothstep(.16,.87,ray.y);
    float wood=1.-smoothstep(-.62,-.18,ray.y);
    vec3 club=vec3(.15,.066,.083)+wood*vec3(.51,.24,.095)+sky*vec3(.62,.51,.44);
    float band=dot(ray,vec3(-.57,.50,.65))-.32;
    float width=.047+min(.44,.34*fwidth(band));
    float piano=exp(-band*band/(width*width))*.047/width;
    float key=pow(max(0.,dot(ray,normalize(vec3(-.85,.45,.36)))),11.);
    float red=pow(max(0.,dot(ray,normalize(vec3(.62,.4,-.61)))),7.);
    float blue=pow(max(0.,dot(ray,normalize(vec3(-.95,.06,-.29)))),16.);
    vec3 shine=club+piano*vec3(.91,.92,.79)+key*vec3(1.42,1.19,.8)+red*vec3(1.,.19,.19)+blue*vec3(.36,.73,1.15);
    vec3 c=(.67+.36*stage)*shine*tint+.29*sqrt(base)+.33*rim*rim*tint;
    c*=.53+.47*smoothstep(.025,.56,max(base.r,base.g));
    c=mix(c,vec3(.116,.035,.021),.94*cavity);
    gl_FragColor=vec4(c,1.);
  }
`

export function stageBrass(scene, beams) {
  const horn = scene.getObjectByName('B flat • brass and nickel')
  const bell = horn?.getObjectByName('Flare')
  if (!bell) return
  const stage = new Vector3()
  const material = new ShaderMaterial({
    name: 'Bandstand brass and nickel',
    vertexColors: true,
    side: DoubleSide,
    stencilWrite: true,
    stencilZPass: ReplaceStencilOp,
    stencilRef: 1,
    uniforms: { stage: { value: stage } },
    vertexShader,
    fragmentShader,
  })
  material.defaultAttributeValues.bore = [0]
  horn.traverse((piece) => {
    if (piece.isMesh) piece.material = material
  })
  const at = new Vector3()
  return (time) => {
    // The same transverse drift, width and phase as the beams falling
    // on Ivar's jacket. Sample once at the bell rather than per pixel.
    const p = ground(bell.localToWorld(at.set(0, 8, 0)))
    sampleStage(beams, time, p.x, p.y, stage)
  }
}

// Reuse the shaft angles and phases at a point in the painting.
export function sampleStage(beams, time, px, py, stage) {
  stage.set(0.24, 0.22, 0.2)
  for (const b of beams) {
    const dx = b.u - b.x,
      dy = b.v - b.y,
      len = Math.hypot(dx, dy)
    const x = px - b.x,
      y = py - b.y
    const h = Math.max(0, Math.min(1, (x * dx + y * dy) / (len * len)))
    const swing = b.moving ? 0.44 * b.end * Math.sin(0.64 * (time * b.speed + b.phase)) : 0
    const d = (x * dy - y * dx) / len - swing * h
    const width = 0.5 * (b.start + (b.end - b.start) * h) + 2
    const w = 1.6 * b.power * Math.exp(-1.27 * (d / width) ** 2)
    stage.x += w * b.color.r
    stage.y += w * b.color.g
    stage.z += w * b.color.b
  }
}
