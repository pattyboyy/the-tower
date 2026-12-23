import * as T from 'three'
import { point, sin, world } from './navigation.js'

// The platform is open to the rain. The cabin still has water running down glass.
export const platformRain = `
  float gust=.5+.5*sin(time*1.68);
  float rain=0.;
  for(int i=0;i<3;i++){
    float k=float(i);
    vec2 st=vec2(q.x+(.25+.057*k)*q.y,q.y);
    st.x+=2.1*sin(time*1.68+k*.31);
    st/=vec2(5.7+2.6*k,42.+21.*k);
    float col=hash(floor(st.x)+31.*k);
    st.y-=time*(3.16+.78*col-.28*k)+19.*col;
    float id=noiseAt(floor(st));
    vec2 z=fract(st)-vec2(.15+.7*id,.5);
    float width=max(.047,fwidth(st.x)*.66);
    rain+=bell(z.x/width)*(.047/width)*bell(z.y*(6.+k))*smoothstep(.34,.98,id)*(.32+.12*k);
  }
  rgb=tint;
  a=rain*fade*(.58+.32*gust);
`

// Continue the dark building uprights beneath the moving sleeve. Limit the
// repair to the cloth silhouette and keep the signal, wires and lit panes.
export const platformSky = `
  float x=q.x;
  float tail=1.-smoothstep(408.,421.,x);
  float y=142.2-7.9*tail+1.8*smoothstep(451.,464.,x);
  float width=mix(5.05,7.8,smoothstep(422.,447.,x))-1.1*tail;
  float mask=1.-smoothstep(width-1.25,width,abs(q.y-y));
  vec3 below=paint(vec2(x,154.+.18*(q.y-y)));
  rgb=mix(below,blurPaint(vec2(x,154.),3.),.42)*vec3(.78,.81,.81);
  float brace=abs(q.y-(147.+1.24*(x-463.35)));
  float lead=abs(q.y-(134.35+.203*(x-418.)-1.36*smoothstep(436.,441.,x)+.84*max(0.,x-441.)));
  float wire=max(smoothstep(463.,464.,x)*(1.-smoothstep(.09,.28,brace)),1.-smoothstep(.035,.18,lead));
  rgb=mix(rgb,vec3(.043,.026,.026),wire);
  a=mask*smoothstep(408.7,410.1,x)*(1.-smoothstep(467.7,468.6,x));
`

const rings = 48
const facets = 20
const { sin: wave, cos, PI } = Math

// Rings run away from the viewer, from the rigid hoop to the open tail.
// Integrate unit tangents so gusts bend the sleeve without stretching its seams.
function shape(geometry, t) {
  const { position, normal } = geometry.attributes
  let x = 0, y = 0, z = 0
  for (let i = 0; i <= rings; i++) {
    const u = Math.max(0, i - 1) / (rings - 1)
    const delay = t - 0.72 * u
    const wind = 0.5 + 0.5 * wave(1.68 * delay)
    const ripple = 6.8 * delay - 3.7 * u
    const yaw = 0.69 + 0.075 * u * wave(3.7 * delay - 4 * u)
    const pitch = 0.17 * cos(10 * u) + u * (0.33 * wind - 0.11 + 0.25 * wave(ripple) + 0.14 * wave(10 * delay - 8 * u)) + 0.51 * u ** 8
    const h = cos(pitch), v = wave(pitch)
    const dx = wave(yaw), dz = cos(yaw)
    if (i > 1) {
      const step = 84 / (rings - 1)
      x -= step * dx * h
      y += step * v
      z -= step * dz * h
    }
    const radius = i ? 5.69 - 3.65 * u - 1.23 * u ** 10 : 0.001
    for (let j = 0; j <= facets; j++) {
      const a = 2 * PI * j / facets
      const fold = 1 + u * (0.15 * wave(3 * a + ripple) + 0.068 * wave(6 * a + 4.4 * delay))
      const across = wave(a) * fold
      const up = cos(a) * fold * (1 - 0.32 * u * (1 - wind))
      const rx = across * dz + up * dx * v
      const ry = up * h
      const rz = -across * dx + up * dz * v
      const index = j * (rings + 1) + i
      position.setXYZ(index, x + radius * rx, y + radius * ry, z + radius * rz)
      normal.setXYZ(index, rx, ry, rz)
    }
  }
  position.needsUpdate = normal.needsUpdate = true
}

export function windsock(scene, patch, rect, glass) {
  const sky = patch('platformSky', rect(438, 142, 62, 24), 0xffffff, 1)
  // Cover the scatter from the painted stripes before adding the signal glow.
  sky.renderOrder = -9
  glass.renderOrder = -8.5
  const geometry = new T.PlaneGeometry(1, 1, rings, facets)
  geometry.attributes.position.setUsage(T.DynamicDrawUsage)
  geometry.attributes.normal.setUsage(T.DynamicDrawUsage)
  const material = new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    stencilWrite: true, stencilWriteMask: 0, stencilFuncMask: 1, stencilFunc: T.EqualStencilFunc,
    uniforms: { time: sky.material.uniforms.time },
    vertexShader: `
      varying vec2 cloth, local;
      varying vec3 n;
      void main(){
        n=normal;
        cloth=uv;
        local=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 cloth, local;
      varying vec3 n;
      void main(){
        float u=(cloth.x*${rings}. - 1.)/${rings - 1}.;
        float band=u*7.6+.66;
        float d=abs(fract(band*.5)*2.-1.);
        float aa=clamp(fwidth(band)*.55,.013,.39);
        float white=1.-smoothstep(.5-aa,.5+aa,d);
        vec3 N=normalize(n);
        float light=smoothstep(-.34,.89,N.y-.16*N.x);
        vec3 red=mix(vec3(.27,.065,.036),vec3(.51,.238,.124),light);
        vec3 linen=mix(vec3(.36,.255,.187),vec3(.72,.926,.886),light);
        vec3 rgb=mix(red,linen,white);
        float seam=abs(fract(band)-.5);
        rgb*=.90+.11*N.z+.063*sin(61.*u+cloth.y*37.)+.03*sin(117.*u-90.*cloth.y);
        rgb*=1.-.27*(1.-smoothstep(.0,.045+aa*.55,seam));
        if(u<0.){
          float r=cloth.x*${rings}.;
          float wire=1.-smoothstep(.09,.28,abs(local.y+1.24*local.x+2.9));
          rgb=vec3(.065,.033,.027)+vec3(.081,.032,.015)*r*r;
          rgb*=1.-.79*wire;
          rgb+=vec3(.38,.235,.115)*smoothstep(.91,.98,r)*max(0.,N.y);
        }
        gl_FragColor=vec4(rgb,1.);
      }
    `,
  })
  const sleeve = new T.Mesh(geometry, material)
  sleeve.name = 'Platform windsock'
  sleeve.position.set(...world(point(463.35, 144.1)))
  sleeve.rotation.x = -Math.asin(sin)
  sleeve.renderOrder = sky.renderOrder + 0.25
  sleeve.frustumCulled = false
  scene.add(sleeve)
  return (reduced) => {
    sleeve.visible = sky.visible = !reduced
    if (!reduced) shape(geometry, material.uniforms.time.value)
  }
}
