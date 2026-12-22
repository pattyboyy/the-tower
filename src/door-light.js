import * as T from 'three'
import { point, world } from './navigation.js'

// Measure the rim in screen pixels, even in overview. Stencil bit 0 keeps the
// light on the architecture when the porter or a resident walks in front.
const fragmentShader = `
  uniform vec2 corners[24];
  uniform int count;
  uniform vec3 tint;
  uniform float strength, zoom;
  varying vec2 q;
  void main() {
    vec2 a = corners[count - 1];
    float nearest = 1e8;
    bool inside = false;
    for (int i = 0; i < count; ++i) {
      vec2 b = corners[i], ab = b - a, aq = q - a;
      vec2 edge = aq - ab * clamp(dot(aq, ab) / dot(ab, ab), 0., 1.);
      nearest = min(nearest, dot(edge, edge));
      if ((a.y > q.y) != (b.y > q.y) && aq.x < ab.x * aq.y / ab.y) inside = !inside;
      a = b;
    }
    float d = sqrt(nearest) * zoom;
    float line = 1. - smoothstep(.25, 1.35, d);
    float spill = exp(-d * .24);
    float wash = inside ? .095 + .12 * spill : 0.;
    vec3 color = mix(tint, vec3(1.), .54 * line);
    gl_FragColor = vec4(color, strength * min(1., line * .78 + .39 * spill + wash));
  }
`

export function doorLight(scene, doors) {
  const lights = doors.map(({ area, link }) => {
    const { points, x, y, width, height } = area
    const corners = new Float32Array(48)
    corners.set(points)
    const material = new T.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      stencilWrite: true,
      stencilWriteMask: 0,
      stencilFuncMask: 1,
      stencilFunc: T.EqualStencilFunc,
      uniforms: {
        corners: { value: corners },
        count: { value: points.length / 2 },
        tint: { value: new T.Color(link ? 0x87fbd9 : 0xffcc72).convertLinearToSRGB() },
        strength: { value: 0 },
        zoom: { value: 1 },
      },
      vertexShader: `
        varying vec2 q;
        void main() {
          q = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }
      `,
      fragmentShader,
    })
    const plane = new T.BufferGeometry()
    const left = x - 40,
      top = y - 40,
      right = x + width + 40,
      bottom = y + height + 40
    const rect = [
      [left, top],
      [left, bottom],
      [right, bottom],
      [right, top],
    ]
    plane.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        rect.flatMap(([a, b]) => world(point(a, b))),
        3,
      ),
    )
    plane.setAttribute('uv', new T.Float32BufferAttribute(rect.flat(), 2))
    plane.setIndex([0, 1, 2, 0, 2, 3])
    const mesh = new T.Mesh(plane, material)
    mesh.visible = false
    mesh.renderOrder = 10
    scene.add(mesh)
    return mesh
  })
  return (dt, zoom, reduced, state) => {
    lights.forEach((mesh, i) => {
      const u = mesh.material.uniforms
      const target = state?.focus === i || state?.hover === doors[i] ? 1 : state?.survey ? 0.65 : 0
      const fade = target > u.strength.value ? 32 : 19
      u.strength.value = reduced ? target : T.MathUtils.damp(u.strength.value, target, fade, dt)
      u.zoom.value = zoom
      mesh.visible = u.strength.value > 0.004
    })
  }
}
