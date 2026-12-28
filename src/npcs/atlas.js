import { BackSide, Matrix4, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from 'three'
import { box, gold, hoop, ivory, PI, sides, sin, ease } from './workshop.js'

const width = 11.9
// Both shores are printed on the bound spread as well as the loose sheet.
// The recto meets the right stack. Its verso lands on the left stack.
function chart(mesh, side, moving) {
  const right = side > 0
  const at = (x, y, ink = 0, shade = 1) => [
    moving ? x : side * x,
    y,
    moving ? -side * (0.015 + ink) : -1.5 - ink,
    shade,
  ]
  const strip = (color, x0, x1, top, bottom, z, cols = 12) => {
    mesh.panel(
      color,
      [top, bottom].map((y) =>
        Array.from({ length: cols + 1 }, (_, i) => {
          const x = x0 + ((x1 - x0) * i) / cols
          return at(x, Array.isArray(y) ? y[i] : y, z, 0.65 + 0.35 * ease(x, 0, 1.7))
        }),
      ),
    )
  }
  mesh.fabric = [0.74, 0, 0.25]
  strip(ivory, 0, width, 7.8, -7.8, 0)
  strip(0x387778, 0.58, 11.37, 7.16, -5.69, 0.015)
  strip(0x569bab, 0.79, 11.16, 6.95, -5.49, 0.03)
  // Ragged inlets and a small island. Equal subdivision keeps the
  // shoreline attached when the top edge curls away from the binding.
  const shore = right
    ? [6.86, 5.8, 5.26, 3.75, 4.35, 3.6, 2.34, 2.7, 1.3, -1.9, -2.2, -3.7, -4.86]
    : [6.66, 4.7, 4.16, 2.1, 1.78, 2.35, -0.35, -1.7, -2.8, -1.74, -4.41, -4.08, -5.39]
  strip(0xe2b971, 0.79, 11.16, 6.95, shore, 0.048)
  strip(
    0x6a8054,
    0.79,
    11.16,
    6.95,
    shore.map((v) => Math.min(6.95, v + 1.96)),
    0.064,
  )
  // Shade the tidal shelf and pick out the headlands in dark ink.
  // Use the same columns as the land so the pen line curls with the page.
  const offset = (n) => shore.map((v) => Math.max(-5.49, v + n))
  strip(0xbce1cc, 0.79, 11.16, shore, offset(-0.79), 0.043)
  strip(0x526341, 0.79, 11.16, offset(0.04), offset(-0.21), 0.055)
  const north = right ? 3.14 : 8.93
  strip(0x523523, north - 0.14, north + 0.14, 6.64, 3.92, 0.083, 1)
  strip(0x523523, north - 1.45, north + 1.45, 5.44, 5.12, 0.083, 4)
  strip(0x823628, north - 0.56, north + 0.56, [5.24, 6.74, 5.24], [5.24, 3.87, 5.24], 0.089, 2)
  strip(0xffefbe, north, north + 0.56, [6.74, 5.24], [3.87, 5.24], 0.094, 1)
  for (let i = 0; i < 5; i++) {
    const x = 7.4 + i * 0.66
    strip(i % 2 ? ivory : 0x54352c, x, x + 0.66, -6.89, -7.32, 0.035, 1)
  }
  strip(0xffdf90, 1.7, 5.4, [-2.82, -2.47, -1.45, -2.19, -2.55], [-2.89, -3.5, -4.64, -3.71, -2.69], 0.05, 4)
  strip(0x815138, 1.46, 8.15, -6.16, -6.46, 0.03)
  strip(0x815138, 1.46, 6.8, -6.94, -7.15, 0.03)
  const town = right ? 9.5 : 6.5
  strip(0xb1140b, 0, town, -0.4, -0.94, 0.087)
  strip(0xb6120b, town - 0.72, town + 0.72, [-0.67, 0.25, -0.67], [-0.67, -1.59, -0.67], 0.1, 2)
  strip(0xffedcf, town - 0.26, town + 0.26, -0.45, -0.89, 0.12, 1)
  mesh.fabric = null
}

// The fore edge faces the reader when Mira raises the atlas. Build the
// folded sections between the boards and the printed margins. Recess
// alternate sections slightly so the gold catches at the lips.
function binding(book, side) {
  const x = side * 6.24
  book.fabric = [0.42, 0.04, 0.31]
  box(book, 0x104137, x, 0, 0.77, 12.5, 17, 0.56)
  box(book, 0x247369, x, 0, 0.48, 12.43, 16.88, 0.16)
  book.fabric = [0.8, 0, 0.16]
  box(book, 0x9d7045, x, 0, -0.51, 11.57, 15.92, 1.9)
  const pages = [0xffe4ae, 0xd5ae77, 0xefcc90, 0xc3976c]
  for (let i = 0; i < pages.length; i++) {
    const proud = i % 2 === 0
    box(book, pages[i], x, 0, -1.23 + i * 0.47, proud ? 11.92 : 11.84, proud ? 16.22 : 16.17, 0.47)
  }
  book.fabric = [0.29, 0.76, 0.26]
  for (const end of sides) {
    box(book, gold, side * 6.4, end * 6.8, 1.07, 9.4, 0.22, 0.1)
    box(book, gold, side * 6.4 + end * 4.7, 0, 1.07, 0.22, 13.82, 0.1)
    // Turned brass corners on the board, with the stud inset into the edge.
    box(book, 0xb37530, side * 11.62, end * 7.62, 0.75, 1.9, 1.9, 0.76)
    box(book, gold, side * 11.62, end * 7.62, 0.51, 1.8, 1.86, 0.29)
    box(book, 0x7e421b, side * 12.24, end * 7.72, 0.16, 0.46, 1.68, 0.53)
    book.oval(0xffda82, side * 12.46, end * 7.75, 0.13, 0.11, 0.24, 0.22, 0, 8)
  }
  book.fabric = null
}

export function municipalAtlas(part, root, hand) {
  const book = part(root, 'The municipal atlas', 0, 48, 16)
  const page = part(book, 'Unbound plate', 0, 0, -1.74)
  for (const s of sides) {
    binding(book, s)
    chart(book, s, false)
    chart(page, s, true)
  }
  box(book, 0x143b35, 0, 0, 0.25, 1.9, 17.2, 2)
  for (const y of [-6, -3, 3, 6]) box(book, gold, 0, y, 1.22, 2, 0.35, 0.16)
  hoop(book, gold, 6.4, 1.8, 1.1, 2.6, 0.14)
  hoop(book, gold, 6.4, 1.8, 1.1, 1.15, 0.11, 2.6)
  box(book, gold, 6.4, 1.8, 1.08, 5.2, 0.2, 0.1)
  box(book, gold, 6.4, -3.2, 1.08, 6.4, 0.5, 0.1)
  box(book, gold, 6.4, -4.3, 1.08, 4.2, 0.3, 0.1)
  // The silk marker folds over the lower lip of the boards.
  book.panel(
    0xb32022,
    [
      [-7, -1.41],
      [-8.32, -1.32],
      [-8.94, -0.67],
      [-9.61, 1.94],
      [-10.7, 4.1],
    ].map(([y, z]) => [
      [0.55, y, z],
      [1.94, y, z],
    ]),
  )
  const flat = Float32Array.from(page.vertices)
  function leaf(u, turn, lift) {
    // Only the moving leaf draws. Feed it back invisibly after release,
    // keeping the hinge continuous even across the loop boundary.
    page.visible = turn > 0 && turn < 1
    page.rotation.y = PI * (turn - ease(u, 8.26, 10.49))
    if (!page.visible) return
    const positions = page.geometry.attributes.position
    const arc = 1.31 * lift
    for (let i = 0; i < positions.count; i++) {
      const x = flat[3 * i],
        y = flat[3 * i + 1],
        f = x / width
      const bend = arc * sin(PI * f)
      positions.setXYZ(i, x - 0.38 * f * lift * lift, y, flat[3 * i + 2] + bend * (0.84 + 0.027 * y))
    }
    positions.needsUpdate = true
    page.geometry.computeVertexNormals()
  }
  return { book, page, leaf, shade: atlasShadow(book, page, hand) }
}

// Receive the moving shadows on the bound spread, just above the route
// ink and below the loose plate. The cover hides the plane from behind.
function atlasShadow(book, page, hand) {
  const tip = new Vector3(), wrist = new Vector3(), edge = new Vector3()
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: BackSide,
    uniforms: { tip: { value: tip }, wrist: { value: wrist }, edge: { value: edge } },
    vertexShader: `
      varying vec2 paper;
      void main(){
        paper=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform vec3 tip,wrist,edge;
      varying vec2 paper;
      float falloff(vec2 d){return exp(-dot(d,d));}
      vec2 castPoint(vec3 v){return v.xy+vec2(.42,-.18)*max(0.,-1.5-v.z);}
      void main(){
        float h=max(0.,-1.5-tip.z);
        vec2 start=castPoint(tip);
        vec2 ray=castPoint(wrist)-start;
        vec2 d=paper-start;
        float along=clamp(dot(d,ray)/max(.01,dot(ray,ray)),0.,1.);
        float width=.63+.32*h+1.87*along;
        float finger=falloff((d-ray*along)/width);
        float hand=(.61-.33*along)*finger/(1.+.21*h);
        hand*=smoothstep(1.5,2.1,-tip.z)*(1.-smoothstep(5.,9.,h));
        // A narrow penumbra runs away from the fold as the sheet rises.
        float end=castPoint(edge).x;
        float spread=.19+.17*abs(edge.z+1.74);
        float span=abs(paper.x-.5*end)-.5*abs(end);
        float shade=(1.-smoothstep(-spread,spread,span))*.46;
        shade*=smoothstep(.05,1.9,-edge.z-1.74);
        gl_FragColor=vec4(.043,.022,.015,hand+shade*(1.-hand));
        #include <colorspace_fragment>
      }`,
  })
  const shadow = new Mesh(new PlaneGeometry(width * 2, 15.6), material)
  shadow.name = 'Atlas shadows'
  shadow.position.z = -1.64
  book.add(shadow)
  const local = new Matrix4(), sample = new Vector3()
  return () => {
    // Both parts are children of Mira. Sample the pad after articulation.
    hand.updateMatrix()
    book.updateMatrix()
    local.copy(book.matrix).invert().multiply(hand.matrix)
    const positions = hand.geometry.attributes.position
    tip.set(0, 0, 0)
    for (let i = 0; i < 9; i++)
      tip.addScaledVector(sample.fromBufferAttribute(positions, hand.userData.tips[3] + i), 1 / 9)
    tip.applyMatrix4(local)
    wrist.setFromMatrixPosition(local)
    edge.copy(page.position)
    if (page.visible) {
      sample.fromBufferAttribute(page.geometry.attributes.position, 12).applyQuaternion(page.quaternion)
      edge.add(sample)
    }
    shadow.visible = page.visible || (tip.z < -1.5 && tip.z > -10.5 && Math.abs(tip.x) < 19)
  }
}
