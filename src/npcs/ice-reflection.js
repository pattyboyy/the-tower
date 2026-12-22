import {
  BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial,
  Vector3, DoubleSide, EqualStencilFunc, DynamicDrawUsage,
} from 'three'
import { sin, cos } from '../navigation.js'

// Frost softens the reflected image very quickly. Paint the main masses
// as strokes on the ice, with the sharpest edges nearest the blade.
export function iceReflection(root, body, limbs) {
  const count = 2 + 4 * limbs.length
  const geo = new BufferGeometry()
  const position = new Float32BufferAttribute(new Float32Array(count * 12), 3).setUsage(DynamicDrawUsage)
  const tint = new Float32BufferAttribute(new Float32Array(count * 16), 4).setUsage(DynamicDrawUsage)
  const uv = [], indices = []
  for (let i = 0; i < count; i++) {
    const a = i * 4
    indices.push(a, a + 1, a + 2, a, a + 2, a + 3)
    uv.push(-1, -1, 1, -1, 1, 1, -1, 1)
  }
  geo.setIndex(indices)
  geo.setAttribute('position', position)
  geo.setAttribute('tint', tint)
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  const image = new Mesh(geo, new ShaderMaterial({
    transparent: true,
    side: DoubleSide,
    forceSinglePass: true,
    depthWrite: false,
    stencilWrite: true,
    stencilWriteMask: 0,
    stencilFunc: EqualStencilFunc,
    stencilFuncMask: 1,
    stencilRef: 0,
    vertexShader: `
      attribute vec4 tint;
      varying vec4 ink;
      varying vec2 st;
      varying float row;
      void main(){
        st=uv;
        ink=tint;
        row=(modelMatrix*vec4(position,1.)).z;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec4 ink;
      varying vec2 st;
      varying float row;
      void main(){
        float frost=sin(row*1.23)+.65*sin(row*3.72);
        vec2 p=st+vec2(.044*frost,0.);
        float coverage=1.-smoothstep(.025,1.,dot(p,p));
        gl_FragColor=vec4(ink.rgb,ink.a*coverage*(.94+.14*frost));
        #include <colorspace_fragment>
      }`,
  }))
  image.name = 'Skater reflection'
  image.renderOrder = -2
  image.scale.copy(root.scale)
  image.frustumCulled = false
  root.parent.add(image)
  const a = new Vector3(), b = new Vector3()
  const blue = [0.016, 0.064, 0.126], navy = [0.007, 0.014, 0.044], ivory = [0.59, 0.65, 0.68]
  let i
  // The origin follows the skater, but the reflected vertical always
  // points down the print. Project after the entire turn, including roll.
  function project(out, joint, y = 0, z = 0) {
    out.set(0, y, z).applyQuaternion(joint.quaternion).add(joint.position).applyQuaternion(root.quaternion)
    out.z = out.z * sin + out.y * cos
    return out
  }
  function stroke(from, to, radius, colour, opacity) {
    const dx = to.x - from.x, dz = to.z - from.z
    const length = Math.hypot(dx, dz)
    const u = length ? dx / length : 1, v = length ? dz / length : 0
    const height = (from.y + to.y) * 0.5
    const width = radius + height * 0.095
    const alpha = opacity * Math.max(0, 1 - height / 91) * (colour === ivory ? 1 - Math.min(0.76, height / 90) : 1)
    for (let j = 0; j < 4; j++) {
      const end = j === 1 || j === 2
      const p = end ? to : from
      const along = end ? width : -width
      const side = j < 2 ? -width : width
      position.setXYZ(i, p.x + along * u - side * v, 0.14, (p.z + along * v + side * u) / sin)
      tint.setXYZW(i++, colour[0], colour[1], colour[2], alpha)
    }
  }
  return () => {
    image.visible = root.visible
    image.position.copy(root.position)
    i = 0
    stroke(project(a, body), project(b, body, 27), 16, blue, 0.55)
    stroke(project(a, body, -14), project(b, body, -5), 19, navy, 0.62)
    for (const { thigh, calf, foot } of limbs) {
      stroke(project(a, thigh), project(b, calf), 7, navy, 0.65)
      stroke(project(a, calf), project(b, foot, 6), 6, navy, 0.68)
      stroke(project(a, foot, 6), project(b, foot, -3), 4.9, ivory, 0.32)
      stroke(project(a, foot, -3.6, -4), project(b, foot, -3.6, 12), 4.2, ivory, 0.51)
    }
    position.needsUpdate = tint.needsUpdate = true
  }
}
