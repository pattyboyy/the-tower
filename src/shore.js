import { MathUtils, ShaderMaterial, Vector2, Vector3, Vector4 } from 'three'
import { sin } from './navigation.js'

// Anchor the wash to the moving props in this scene. Sample the actual
// pose, including the held pose when the player requests reduced motion.
export function bindShore(scene, uniforms) {
  const ball = scene.getObjectByName('Beach ball')
  const soles = []
  scene.traverse(node => {
    if (node.name === 'Shore contact') soles.push(node)
  })
  const point = new Vector3()
  const shade = new Vector3(-1000, 0, 0)
  const shoes = Array.from({ length: 4 }, () => new Vector4(-1000, 0, 0, 1))
  uniforms.ballOverSand = { value: shade }
  uniforms.soles = { value: shoes }
  return () => {
    if (ball) {
      ball.getWorldPosition(point)
      shade.set(point.x + 512, point.z * sin + 700, point.y)
    }
    for (let i = 0; i < soles.length && i < shoes.length; i++) {
      const sole = soles[i]
      sole.getWorldPosition(point)
      const yaw = sole.parent.rotation.y + sole.rotation.z
      shoes[i].set(point.x + 512, point.z * sin + 700, Math.sin(yaw), Math.cos(yaw))
    }
  }
}

// Direction of the shadows per unit of height, in world X and Z.
export const sunX = -0.43, sunZ = 0.76

// Ease out of the pier lighting and into the same sunlight as the volley.
export function shoreShadow(pos, slope) {
  const x = pos.x - 405
  const distance = pos.y - (457 - 0.00119 * x ** 2 - 0.000000026 * x ** 4)
  const gain = (1 - MathUtils.smoothstep(Math.abs(x), 105, 165)) * (1 - MathUtils.smoothstep(distance, 15, 59))
  slope.x += (sunX - slope.x) * gain
  slope.y += (sunZ - slope.y) * gain
}

// Both the foam on the painting and the reflected light on the players
// follow this curved strand. Keep the broad wave independent of the small
// eddies at the toes so the light can climb smoothly up a moving sleeve.
export const waterline = `
    float shore=457.-.00119*x*x-.000000026*x*x*x*x;
`
export const swell = `
    float swell=sin(t+.012*x)+.23*sin(t*2.-.05*x);
`

export const beachLight = `
    float t=surfTime*surfSpeed+surfPhase;
    float x=floorPt.x-405.;
    ${waterline}
    ${swell}
    float sand=floorPt.y-shore;
    float wet=sand-5.4*swell;
    float shallows=(1.-smoothstep(15.,59.,sand))*(1.-smoothstep(105.,165.,abs(x)));

    // Hot strip on the sand below the artificial sun. The far shoulder,
    // curls and the rolling ball catch its light against the dark water.
    vec3 sun=normalize(vec3(${-sunX},1.,${-sunZ}));
    float glow=shallows*(.59+.61*bell((x-46.+.38*sand)/49.));
    vec3 amber=vec3(1.,.64,.28);
    float turn=smoothstep(-.32,.48,dot(n,sun));
    color*=mix(vec3(1.),vec3(.55,.66,.77),shallows);
    color+=amber*glow*(3.18*response(n,viewRay,sun,base,finish,rim)+1.05*rim*turn*(.23+sqrt(base)));

    // A scalloped arc of green light rises from the foam. Its highest
    // point lags the breaking crest and fades out before reaching a face.
    float band=.11*height+.22*wet+.84*sin(.28*x-1.7*t)+.38*sin(.65*x+.84*t);
    float trace=bell(3.4*sin(band));
    float reach=shallows*(1.-smoothstep(12.,37.,wet))*(1.-smoothstep(23.,86.,height));
    vec3 reflected=normalize(vec3(-.66,-.35,-.82));
    color+=vec3(.38,.88,.77)*reach*(.44+1.54*trace)*
      (response(n,viewRay,reflected,base,finish,rim)+(.09+.53*rim)*(.12+sqrt(base)));
    float wash=shallows*(1.-smoothstep(-2.5,1.4,wet))*(1.-smoothstep(0.,4.6,height));
    color=mix(color,vec3(.59,.76,.65),wash*.68);
`

// Project the articulated pose into the existing ground plane. The knees
// stay sharp, while fingers and hair are farther from the sand and diffuse.
// All distances here are in the player's local model units.
export function beachShadow(cast, body, head, limbs) {
  const root = body.parent
  const joints = Array.from({ length: 14 }, () => new Vector2())
  const crown = new Vector3()
  cast.name = 'Volley shadow'
  cast.material.dispose()
  cast.material = new ShaderMaterial({
    uniforms: { joints: { value: joints } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 sand;
      void main(){
        sand=(uv-.5)*vec2(173.,-174.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform vec2 joints[14];
      varying vec2 sand;
      float segment(vec2 a,vec2 b,float r,float blur){
        vec2 axis=b-a;
        float f=clamp(dot(sand-a,axis)/max(.01,dot(axis,axis)),0.,1.);
        return 1.-smoothstep(r-blur,r+blur,length(sand-a-f*axis));
      }
      void main(){
        float shade=.72*segment(joints[0],joints[0],10.,9.);
        shade=max(shade,.84*segment(joints[0],joints[1],11.,7.));
        for(int i=2;i<14;i+=6){
          shade=max(shade,.83*segment(joints[i],joints[i+1],5.,4.));
          shade=max(shade,segment(joints[i+1],joints[i+2],4.4,2.7));
          shade=max(shade,.64*segment(joints[i+3],joints[i+4],5.6,7.));
          shade=max(shade,.57*segment(joints[i+4],joints[i+5],4.6,7.));
        }
        gl_FragColor=vec4(.09,.063,.059,.47*shade);
      }`,
  })
  cast.scale.set(173 / 61, 174 / 54, 1)
  return () => {
    const c = Math.cos(root.rotation.y), s = Math.sin(root.rotation.y)
    const dx = sunX * c - sunZ * s, dz = sunX * s + sunZ * c
    cast.position.set(dx * 52, 0.6, dz * 52)
    let i = 0
    function project(p, lift = 0) {
      const h = p.y + lift - 52
      joints[i++].set(p.x + h * dx, p.z + h * dz)
    }
    crown.set(0, 7, 0).applyQuaternion(head.quaternion).add(head.position)
      .applyQuaternion(body.quaternion).add(body.position)
    project(crown)
    project(body.position)
    for (const limb of limbs) {
      project(limb.thigh.position)
      project(limb.calf.position)
      project(limb.foot.position, -5.6)
      project(limb.upper.position)
      project(limb.lower.position)
      project(limb.hand.position)
    }
  }
}
