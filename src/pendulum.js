import * as T from 'three'

// One projected swing for the metal, hook shadow and reflected light.
export const wellProjection = `
  vec2 projectedSwing(vec2 q, float time){
    const vec2 hinge=vec2(450.6,121.);
    mat2 basis=mat2(.76,.276,0.,.905);
    float theta=.143*sin(3.14159265*time);
    mat2 turn=mat2(cos(theta),-sin(theta),sin(theta),cos(theta));
    return hinge+basis*turn*inverse(basis)*(q-hinge);
  }
`

// Section widths on the brass shaft, suspension ring, bob and hook. Each
// triple gives the height row and both edges in the artist's projection.
const outline = [
  [122, 448.6, 452.7],
  [164.5, 448.4, 452.9],
  [166, 446.7, 454.2],
  [169, 447.3, 453.4],
  [170, 448.5, 452.9],
  [242, 448.5, 453.1],
  [245, 449, 454],
  [248, 449, 454],
  [253, 448.5, 454.8],
  [256, 445, 455],
  [259, 443, 457],
  [264, 442, 458.4],
  [269, 443, 458.6],
  [272, 445, 458],
  [274.2, 448, 456],
  [276, 445, 457.5],
  [278.8, 442.4, 458.2],
  [280.5, 442, 458.4],
  [282, 437.9, 461.1],
  [284, 434, 463.6],
  [287, 430.9, 466.8],
  [291, 428.5, 469.7],
  [296, 427, 472.3],
  [301, 426.6, 474],
  [306, 426.9, 475.1],
  [311, 427.8, 475.3],
  [316, 429.5, 475],
  [321, 432.3, 473.6],
  [325, 435, 472.2],
  [329, 438.9, 469.8],
  [332, 443, 466.4],
  [334.5, 448.1, 461],
  [335.8, 449, 456],
  [336.7, 448, 450],
  [338, 449, 451.1],
  [340, 447, 451.6],
  [342, 447.5, 451.4],
  [343, 450, 451.4],
]

// The pivot is fixed. Rotate about the horizontal axle in the clock's
// vertical plane, then project back to the same orthographic camera.
const vertex = `
  ${wellProjection}
  varying vec2 p,q;
  uniform float time,param;
  void main(){
    p=uv;
    q=vec2(position.x+512.,position.z*.425+700.);
    vec2 pos=projectedSwing(q,param*time);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pos.x-512.,0.,(pos.y-700.)/.425,1.);
  }
`
export function pendulum({ patch, rect }) {
  // A narrow stationary strip continues the back wall and the sand behind
  // the original mechanism. Give its edge a small overlap for antialiasing.
  for (const moving of [0, 1]) {
    // Lay the light and shadow on the restored wall and sand.
    // Draw the moving brass over both to keep its silhouette sharp.
    if (moving) {
      patch('serviceBell', rect(193, 325, 44, 38), 0xffc376, 1, 1, 0, 0)
      patch('wellArc', rect(444, 193, 110, 166), 0xffda95, 1, 1, 0, 0)
      patch('copperHatch', rect(674, 201, 182, 182), 0xffb65f, 0.92, 1, 0, 0)
      patch('copperSteps', [634, 249, 705, 279, 568, 481, 496, 447], 0xffc179, 0.96, 1, 0, 0)
      patch('wellShadow', rect(433, 338, 172, 97), 0x4f2b18, 0.91, 1, 0, 0)
      patch('wellReturn', rect(451, 344, 124, 77), 0xffbc51, 0.95, 1, 0, 0)
      patch('wellShaft', rect(311, 391, 220, 79, -45), 0xffd096, 0.85, 1, 0, 0)
    }
    const margin = moving ? 0 : 2.6
    const mesh = patch(moving ? 'brassBob' : 'well', [0, 0, 1, 0, 1, 1, 0, 1], 0xffda88, 1, 1, moving, 0)
    const points = [],
      uv = [],
      triangles = []
    for (const [y, left, right] of outline) {
      const n = points.length / 3
      const z = (y - 700) / 0.425
      const extra = moving ? 0 : Math.max(0, Math.min(1, (y - 240) / 40, (342 - y) / 12))
      const a = left - margin + extra * (423 - left)
      const b = right + margin + extra * (477 - right)
      points.push(a - 512, 0, z, b - 512, 0, z)
      uv.push(0, b - a, 1, b - a)
      if (n) triangles.push(n - 2, n - 1, n, n, n - 1, n + 1)
    }
    mesh.geometry.dispose()
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(triangles)
    mesh.geometry = geo
    mesh.frustumCulled = false
    mesh.material.vertexShader = vertex
  }
}
