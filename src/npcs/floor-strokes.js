import {
  BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial,
  DoubleSide, EqualStencilFunc, DynamicDrawUsage,
} from 'three'
import { sin, cos } from '../navigation.js'

// Project soft strokes into one dynamic mesh per figure. Geometry and
// pigment follow the joints while the surface texture stays in the room.
export function floorStrokes(root, count, name, finish, plate) {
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
    uniforms: { plate: { value: plate ?? null } },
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
      varying vec2 floorPoint;
      void main(){
        st=uv;
        ink=tint;
        floorPoint=(modelMatrix*vec4(position,1.)).xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D plate;
      varying vec4 ink;
      varying vec2 st;
      varying vec2 floorPoint;
      void main(){
        ${finish}
        #include <colorspace_fragment>
      }`,
  }))
  image.name = name
  image.renderOrder = -2
  image.scale.copy(root.scale)
  image.frustumCulled = false
  root.parent.add(image)
  let i
  // The origin follows each dancer, but the reflected vertical always
  // points down the print. Project after the entire turn, including roll.
  function project(out, joint, y = 0, z = 0) {
    return transform(out.set(0, y, z), joint)
  }
  function transform(out, joint) {
    out.applyQuaternion(joint.quaternion).add(joint.position).applyQuaternion(root.quaternion)
    out.z = out.z * sin + out.y * cos
    return out
  }
  function stroke(from, to, radius, colour, opacity) {
    const dx = to.x - from.x, dz = to.z - from.z
    const length = Math.hypot(dx, dz)
    const u = length ? dx / length : 1, v = length ? dz / length : 0
    const height = (from.y + to.y) * 0.5
    const width = radius + height * 0.095
    const alpha = opacity * Math.max(0, 1 - height / 91)
    for (let j = 0; j < 4; j++) {
      const end = j === 1 || j === 2
      const p = end ? to : from
      const along = end ? width : -width
      const side = j < 2 ? -width : width
      position.setXYZ(i, p.x + along * u - side * v, 0.14, (p.z + along * v + side * u) / sin)
      tint.setXYZW(i++, colour[0], colour[1], colour[2], alpha)
    }
  }
  function begin() {
    image.visible = root.visible
    image.position.copy(root.position)
    i = 0
  }
  function end() {
    position.needsUpdate = tint.needsUpdate = true
  }
  return { begin, project, transform, stroke, end }
}
