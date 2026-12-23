import * as T from 'three'

// One continuous section from the underside of the brim to the top of
// the crown. The outer rows curl up a little to leave the eyes in view.
export function beekeepersVeil(hat) {
  const straw = 0xeaba70
  const sun = 0xffdc91
  const cord = 0x99522a
  const ribbon = 0x40282b
  const rows = [
    // Radius, height, colour, shade
    [8.9, 12.1, cord, 0.63],
    [12.7, 12, straw, 0.66],
    [14.45, 12.26, cord, 0.85],
    [14.7, 12.51, straw, 1],
    [14.65, 12.79, sun, 1.12],
    [14.38, 12.96, straw, 1],
    [14.04, 12.87, 0xb8793e, 0.98],
    [13.78, 12.82, sun, 1],
    [13.25, 12.68, straw, 0.84],
    [12.62, 12.7, sun, 1],
    [12.24, 12.64, straw, 0.79],
    [11.72, 12.74, sun, 0.94],
    [11.08, 12.75, straw, 0.78],
    [10.28, 12.99, cord, 0.7],
    [10.44, 13.29, ribbon, 0.66],
    [10.32, 14.85, ribbon, 1.12],
    [10.2, 15.07, 0x77432e, 1],
    [10.01, 15.1, straw, 0.87],
  ]
  // Raised courses of plaited straw, winding closer at the crown.
  for (let i = 1; i <= 16; i++) {
    const a = (i / 16) * 1.51
    const ridge = i % 2 === 1
    const radius = (ridge ? 10.1 : 9.93) * Math.cos(a)
    const h = 15.1 + (ridge ? 6.39 : 6.26) * Math.sin(a)
    rows.push([radius, h, ridge ? sun : straw, ridge ? 1.03 : 0.76])
  }
  hat.grid(
    rows.length,
    40,
    (i, j, a) => {
      const [r, h, color, shade] = rows[i]
      const wave = Math.max(0, (r - 10) / 4.7) * (0.81 * Math.cos(a) + 0.39 * Math.sin(2 * a + 0.5))
      const weave = color === ribbon ? 1 : 1 + 0.2 * Math.cos(18 * a + i * 1.32) + 0.06 * Math.sin(a * 5)
      return hat.vertex(color, r * Math.sin(a), h + wave, r * Math.cos(a) - 0.6, shade * weave)
    },
    true,
    true,
  )
  // Folded ribbon and a small brass fastening on the left side.
  hat.oval(ribbon, 9.37, 14.04, 4.4, 0.62, 1.13, 1.84, -0.18)
  hat.oval(ribbon, 10.68, 14.12, 1.17, 0.67, 1.16, 1.71, 0.14)
  hat.oval(0xeab566, 10.41, 14.19, 2.92, 0.68, 0.7, 0.68)
  hat.finish()
  // Only the solid hat should enter the opaque shadow pass.
  hat.layers.enable(1)

  // Leave room for the hem to move beyond the cylinder when he bows.
  const cloth = new T.CylinderGeometry(13.6, 12.6, 16, 36, 4, true)
  cloth.translate(0, 4.45, -0.6)
  cloth.computeBoundingSphere()
  cloth.boundingSphere.radius += 7
  const net = new T.Mesh(
    cloth,
    new T.ShaderMaterial({
      transparent: true,
      forceSinglePass: true,
      side: T.DoubleSide,
      depthWrite: false,
      vertexShader: `
        varying vec2 cloth;
        void main() {
          cloth = uv;
          vec3 p = position;
          // The stitching follows the brim. Gravity keeps the hem level
          // as he looks down at the watch or leans into a conversation.
          vec3 up = normalize(vec3(modelMatrix[0].y, modelMatrix[1].y, modelMatrix[2].y));
          float top = .81*cos(uv.x*6.283185)+.39*sin(uv.x*12.56637+.5);
          float bottom = clamp(-dot(p.xz,up.xz)/max(.55,up.y),-5.,5.) - .15*p.z - .52;
          p.y += mix(bottom+.32*sin(uv.x*31.4159), top, uv.y);
          p.xz *= 1.+.046*sin(uv.x*62.83185+uv.y)*sin(uv.y*2.72+.42);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
        }
      `,
      fragmentShader: `
        varying vec2 cloth;
        // Blend fine threads into an even gauze at room scale.
        float thread(float x) {
          float pixel = max(.001, fwidth(x));
          float d = abs(fract(x+.5)-.5);
          float line = smoothstep(-.5,.5,(.064-d)/pixel);
          return mix(line,.128,smoothstep(.38,1.,pixel));
        }
        void main() {
          float a = cloth.x*52.+.17*sin(cloth.y*5.+cloth.x*31.4159);
          float b = cloth.y*11.;
          float net = max(thread(a+b),thread(a-b));
          float seam = thread(cloth.x*4.+.5);
          float edge = 1.-smoothstep(.025,.057,cloth.y);
          float shade = .16+.14*cloth.y*cloth.y+.43*net+.29*seam;
          vec3 ink = mix(vec3(.008,.011,.016),vec3(.034,.046,.05),seam);
          gl_FragColor = vec4(mix(ink,vec3(.041,.025,.021),edge),mix(shade,.95,edge));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    }),
  )
  net.name = 'Black net'
  net.renderOrder = 2
  hat.add(net)
  return hat
}
