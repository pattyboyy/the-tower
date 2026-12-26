import { BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial, Vector3 } from 'three'

// Both horizontal surfaces use Magnus's coordinates, including when the
// camera tracks across the lobby. The upper plane just clears the fresh ink.
export function deskLight(root, pen, pencil, slip) {
  const vertices = []
  function panel(x, y, z, w, d) {
    vertices.push(x, y, z, x, y, z + d, x + w, y, z, x + w, y, z, x, y, z + d, x + w, y, z + d)
  }
  panel(-27, 42.03, 12, 58, 31)
  panel(-20, 43.34, 17.5, 20, 15)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  const uniforms = {}
  for (const name of ['nib', 'cap', 'lead', 'rubber', 'palm', 'paper']) uniforms[name] = { value: new Vector3() }
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec3 point;
      void main(){
        point=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 point;
      uniform vec3 nib, cap, lead, rubber, palm, paper;
      float soft(vec2 v){return exp(-dot(v,v));}
      float sheet(vec2 p,vec2 size){
        vec2 d=abs(p)-size;
        return length(max(d,vec2(0.)))+min(0.,max(d.x,d.y));
      }
      vec2 project(vec3 p){return p.xz+vec2(.58,.31)*max(0.,p.y-point.y);}
      // The nib stays sharp on the paper. The raised end spreads out.
      float shaft(vec3 start,vec3 end){
        vec2 a=project(start),delta=project(end)-a;
        vec2 rel=point.xz-a;
        float t=clamp(dot(rel,delta)/max(.001,dot(delta,delta)),0.,1.);
        float h=max(0.,mix(start.y,end.y,t)-point.y);
        if(h>21.)return 0.;
        float width=.58+.19*h;
        return .59*soft((rel-t*delta)/width)*(1.-smoothstep(11.,21.,h))/(1.+.19*h);
      }
      void main(){
        vec2 q=point.xz;
        float h=max(0.,palm.y-point.y);
        float hand=.32*soft((q-project(palm))/vec2(4.2+.13*h,3.2+.18*h))*(1.-smoothstep(4.,18.,h));
        float shadow=max(shaft(nib,cap),shaft(lead,rubber));
        shadow+=hand*(1.-shadow);
        if(point.y<43.){
          float pad=sheet(q-vec2(-9.34,25.52),vec2(9.83,7.36));
          float board=.45*(1.-smoothstep(-.55,1.21,pad))+.14*(1.-smoothstep(0.,2.81,pad));
          vec2 offset=q-vec2(16.,29.5);
          vec2 local=mat2(.5403,-.84147,.84147,.5403)*offset;
          float dial=length(local/vec2(6.75,5.57));
          float phone=.62*(1.-smoothstep(.92,1.16,dial));
          float cradle=.42*soft((offset-vec2(3.96,1.73))/vec2(6.48,5.88));
          shadow=1.-(1.-shadow)*(1.-board)*(1.-phone)*(1.-cradle);
          shadow*=1.-smoothstep(-3.,0.,sheet(q-vec2(2.,27.5),vec2(29.,15.5)));
        }else{
          float lift=max(0.,paper.y-point.y);
          float blur=.46+.38*lift;
          float gap=sheet(q-project(paper),vec2(9.,5.35));
          float page=.36*(1.-smoothstep(-blur,blur,gap))*smoothstep(0.,1.2,lift)*(1.-smoothstep(2.,13.,lift));
          shadow+=page*(1.-shadow);
        }
        gl_FragColor=vec4(.022,.009,.007,shadow);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new Mesh(geometry, material)
  mesh.name = 'Telephone desk shadows'
  root.add(mesh)
  return (wrist) => {
    uniforms.palm.value.fromArray(wrist)
    uniforms.nib.value.set(0, -5, 1).applyQuaternion(pen.quaternion).add(pen.position)
    uniforms.cap.value.set(0, 8.9, -1.68).applyQuaternion(pen.quaternion).add(pen.position)
    uniforms.lead.value.set(0, 2.24, 7).applyQuaternion(pencil.quaternion).add(pencil.position)
    uniforms.rubber.value.set(0, -4.1, -12.8).applyQuaternion(pencil.quaternion).add(pencil.position)
    if (slip.visible) uniforms.paper.value.copy(slip.position)
    else uniforms.paper.value.set(0, 0, 0)
  }
}
