import * as T from 'three'
import { cos, world, point } from './navigation.js'
import { committeeSlate } from './committee-slate.js'

// Keep the distant copy illegible even when the camera is zoomed in.
// The oak frame casts a narrow shadow down the side-room wall.
export function slateSource() {
  const art = committeeSlate(false, false, true)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="580" height="282" viewBox="-10 -6 580 282">
    <rect x="0" y="6" width="570" height="264" rx="10" fill="#090f17" opacity=".54"/>
    <rect x="0" y="2" width="564" height="258" rx="4" fill="#140f0d"/>
    ${art}
  </svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

export function hangSlate(map) {
  // Follow the dado to the left of the door. Both verticals are plumb,
  // just in front of the wall cutout at projection height 590.
  const geometry = new T.PlaneGeometry()
  const xyz = geometry.attributes.position
  const colors = []
  for (let i = 0; i < 4; i++) {
    const right = i % 2, bottom = i >= 2
    const h = bottom ? 0 : 17.5
    xyz.setXYZ(i, ...world(point(501 + right * 31, 585.6 - right * 15.5 - h * cos, 592 + h)))
    const tint = new T.Color(right ? 0xd4b496 : 0x85b9ce)
    colors.push(...tint.multiplyScalar(bottom ? 0.46 : 0.83).toArray())
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  map.colorSpace = T.SRGBColorSpace
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({
    map, vertexColors: true, transparent: true, depthWrite: false,
  }))
  mesh.name = 'The committee blackboard'
  return mesh
}
