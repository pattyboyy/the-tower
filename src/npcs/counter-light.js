import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, ShaderMaterial, Vector3 } from 'three'
import { point, world, sin, cos } from '../navigation.js'

// A single draw across the stepped desk. The paper follows the painted
// corners, while the shadows are measured on the actual horizontal surfaces.
export function counterLight(scene, base, book, hand) {
  const positions = []
  const panel = (a, b, c, d) => {
    for (const p of [a, b, c, a, c, d]) positions.push(...p)
  }
  const counter = (x, y) => world(point(x, y, 36.84))
  panel(counter(409, 201), counter(445, 201), counter(445, 216), counter(409, 216))
  const onBook = (x, z, y) => book.localToWorld(new Vector3(x, y, z)).toArray()
  // Book, socket and open pages. The upper plane receives the nib shadow.
  for (const [w, d, y] of [[19, 13, -1.12], [11.65, 7.45, 2.14]]) {
    panel(onBook(-w, -d, y), onBook(w, -d, y), onBook(w, d, y), onBook(-w, d, y))
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  const pen = book.getObjectByName('Fountain pen')
  const palm = new Vector3(), nib = new Vector3()
  const bell = base.getWorldPosition(new Vector3())
  const reflection = brassReflection(base)
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    forceSinglePass: true,
    uniforms: {
      bell: { value: bell },
      ledger: { value: book.matrixWorld.clone().invert() },
      palm: { value: palm },
      nib: { value: nib },
    },
    vertexShader: `
      varying vec3 p;
      void main(){
        p=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec3 p;
      uniform vec3 bell, palm, nib;
      uniform mat4 ledger;
      float soft(vec2 v){return exp(-dot(v,v));}
      float line(float d,float width){
        float aa=max(.07,.53*fwidth(d));
        return 1.-smoothstep(width-aa,width+aa,abs(d));
      }
      void main(){
        vec3 ink=vec3(.051,.021,.015);
        float h=max(0.,palm.y-p.y);
        vec2 offset=p.xz-palm.xz+vec2(.48,-.21)*h;
        float hand=.34*soft(offset/(5.1+.22*h))*(1.-smoothstep(13.,36.,h));
        float shade=0.;
        if(p.y<40.){
          vec2 q=vec2(p.x+512.,700.+p.z*${sin}-p.y*${cos});
          vec2 d=p.xz-bell.xz;
          float r=length(d);
          shade=.68*(1.-smoothstep(6.8,8.38,r));
          shade+=.39*soft((d+vec2(4.27,-1.24))/vec2(7.96,6.49));
          shade+=.26*soft((q-vec2(436.97,204.01))/vec2(6.3,2.17));
          // A folded envelope on the blotter, with the moth from the fanlight.
          vec2 uv=q-vec2(417.97,206.91);
          uv.y+=.095*uv.x;
          float rim=max(abs(uv.x)-8.14,abs(uv.y)-3.18);
          float fold=line(uv.y+.47*abs(uv.x)-.48,.093);
          float seam=line(uv.y-.45*abs(uv.x)+.58,.077)*smoothstep(1.7,3.7,abs(uv.x));
          float paper=1.-smoothstep(-.08,.12,rim);
          shade+=paper*(.05+.29*fold+.15*seam+.16*line(rim,.12));
          vec2 wax=(uv-vec2(0.,.32))*vec2(1.,1.39);
          float radius=length(wax)+.067*sin(7.*wax.x)*sin(4.1*wax.y);
          float seal=1.-smoothstep(1.61,1.93,radius);
          float raised=line(radius-1.35,.12);
          vec2 wing=vec2(abs(wax.x),wax.y);
          float mark=soft((wing-vec2(.54,-.45+.46*(.7-wing.x)))/vec2(.52,.38))
            +soft((wing-vec2(.42,.28))/vec2(.35,.41))+soft(wax/vec2(.16,.92));
          vec3 red=mix(vec3(.069,.005,.011),vec3(.34,.023,.007),.46+.21*wax.x-.14*wax.y);
          red+=vec3(.39,.166,.04)*(smoothstep(.33,.84,mark)+.32*raised);
          ink=mix(ink,red,seal);
          shade=mix(shade+hand,.98,seal);
          shade*=smoothstep(409.,410.2,q.x)*(1.-smoothstep(443.,445.,q.x))
            *smoothstep(203.1,203.6,q.y+.12*(q.x-409.))*(1.-smoothstep(211.,214.7,q.y));
          // Contact at the rack, then a softer shadow away from the lamp.
          vec2 tray=q-vec2(431.07,200.19);
          vec2 edge=abs(vec2(.95*tray.x-.72*tray.y,.13*tray.x+.95*tray.y))-vec2(4.,.84);
          shade+=.64*(1.-smoothstep(-.24,.83,max(edge.x,edge.y)));
          shade+=.25*soft((tray+vec2(2.25,-.58))/vec2(5.3,1.55));
        }else{
          vec3 b=(ledger*vec4(p,1.)).xyz;
          if(b.y<0.){
            vec2 edge=abs(b.xz+vec2(1.05,-.49))-vec2(12.5,8.29);
            shade=.63*(1.-smoothstep(-.45,2.61,max(edge.x,edge.y)));
            shade+=.54*soft((b.xz+vec2(14.73,-2.8))/vec2(3.2,2.91));
            shade+=hand;
            shade*=1.-smoothstep(.87,1.,max(abs(b.x)/19.,abs(b.z)/13.));
          }else{
            float lift=max(0.,nib.y-p.y);
            vec2 delta=p.xz-nib.xz+vec2(.6,-.23)*lift;
            shade=hand+.48*soft(delta/(.99+.4*lift))*(1.-smoothstep(.31,4.1,lift));
            shade*=1.-smoothstep(.77,1.,max(abs(b.x)/11.65,abs(b.z)/7.45));
          }
        }
        gl_FragColor=vec4(ink,min(.98,shade));
        #include <colorspace_fragment>
      }`,
  })
  const patch = new Mesh(geometry, material)
  patch.name = 'Desk lamp shadows'
  patch.renderOrder = -2
  scene.add(patch)
  return () => {
    hand.getWorldPosition(palm)
    pen.getWorldPosition(nib)
    reflection(palm)
  }
}

// The reflected hand contracts towards the crown as the fingers lift.
// Only change the vertex colours while the hand is near the brass.
function brassReflection(base) {
  const bell = base.matrixWorld.clone().invert()
  const local = new Vector3()
  let original, last = 0
  return (palm) => {
    local.copy(palm).applyMatrix4(bell)
    const distance = Math.hypot(local.x, local.y - 6, local.z)
    const weight = Math.min(1, Math.max(0, (23 - distance) / 14))
    if (!weight && !last) return
    const { position, color } = base.geometry.attributes
    original ??= color.array.slice()
    const center = local.x * 0.29
    for (let i = 0; i < position.count; i++) {
      if (position.getY(i) < 1 || position.getZ(i) < 0) continue
      const dx = position.getX(i) - center
      const dy = position.getY(i) - 4.45
      const shadow = weight * Math.exp(-(dx * dx * 0.092 + dy * dy * 0.24))
      color.setXYZ(i, original[3 * i] * (1 - 0.64 * shadow),
        original[3 * i + 1] * (1 - 0.77 * shadow), original[3 * i + 2] * (1 - 0.7 * shadow))
    }
    color.needsUpdate = true
    last = weight
  }
}
