import * as T from 'three'
import { world, point } from './navigation.js'
import { Section } from './porter-mesh.js'

// The head of the table is inside the existing dining room obstacle.
// Keep the back to the hall, even after the successful check.
export function ownersChair(scene) {
  const chair = new T.Group()
  scene.add(chair)
  chair.name = 'Chair on twelve'
  const foot = point(319.25, 542)
  scene.userData.chairFocus = foot
  chair.position.set(...world(foot))
  chair.rotation.y = -2.13
  chair.scale.set(0.84, 0.93, 0.84)
  const walnut = 0x3c211a,
    bead = 0x985232,
    piping = 0x9e6540,
    leather = 0x50251e,
    gilt = 0xe4ac62
  const mat = new T.MeshStandardMaterial({
    color: 0xffeee1,
    vertexColors: true,
    roughness: 0.81,
    side: T.DoubleSide,
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: T.ReplaceStencilOp,
  })
  const shell = new Section(chair, mat, 'Walnut and oxblood')
  const sides = [-1, 1]
  for (const s of sides) {
    for (const z of sides) {
      const leg = (h, w, f = 1) => [h, w, w, z * (9.8 - 0.06 * h), f, s * (9.2 - 0.048 * h)]
      shell.loft(
        walnut,
        [leg(0.1, 0.54, 0.43), leg(1, 0.63), leg(2, 0.56), leg(7, 0.69), leg(8.4, 0.94), leg(11, 1.1)],
        10,
      )
      shell.loft(gilt, [leg(0.1, 0.58, 0.57), leg(1, 0.64), leg(1.42, 0.61, 1.36)], 10)
    }
    shell.stroke(
      walnut,
      [
        [s * 9, 10, 8.6],
        [s * 9.45, 16.1, 8.4],
        [s * 9.7, 17.87, 7.8],
        [s * 9.7, 19.47, 4.3],
        [s * 9.7, 20.17, -8],
      ],
      0.77,
    )
    shell.stroke(
      leather,
      [
        [s * 9.7, 19.09, 6.9, 0.73],
        [s * 9.7, 19.78, 4],
        [s * 9.7, 20.27, -2.1],
        [s * 9.7, 20.72, -8],
      ],
      1.14,
      [1, 0, 0],
      0.69,
      10,
    )
    shell.stroke(
      gilt,
      [
        [s * 9.76, 17.33, 8.25],
        [s * 9.7, 18.37, 7.48],
        [s * 9.7, 18.67, 6.7],
      ],
      0.8,
    )
  }

  // A rounded rectangular pad inside the walnut rails.
  const seatStart = shell.vertices.length / 3
  const seat = (h, w, d, f) => [h, w, d, 0, f ?? 1]
  const square = (v, a) => {
    v[0] *= Math.pow(Math.max(0.001, Math.abs(Math.sin(a))), -0.45)
    v[2] *= Math.pow(Math.max(0.001, Math.abs(Math.cos(a))), -0.45)
  }
  shell.loft(walnut, [seat(8.8, 9.7, 10, 0.55), seat(11.1, 10, 10.3), seat(11.55, 9.7, 10.25)], 32, square)
  shell.loft(
    leather,
    [
      seat(11.29, 9.6, 10),
      seat(12.49, 9.84, 10.23),
      seat(13.7, 9.8, 10.18),
      seat(14.6, 9.18, 9.58),
      seat(14.92, 7.9, 8.4),
    ],
    32,
    square,
  )
  shell.loft(piping, [seat(13.53, 9.86, 10.24), seat(13.77, 9.86, 10.24)], 32, square)
  const seatEnd = shell.vertices.length / 3

  // A shallow concave back with a raised crest.
  function at(u, h, z = 0) {
    const w = 9.24 + 0.038 * h
    const rise = Math.max(0, (h - 40) / 9)
    return [w * u, h + 2.33 * rise * rise * (1 - u * u), -8.33 - 0.088 * (h - 12) + 1.87 * u * u + z]
  }
  const levels = [10, 13, 24, 36, 44, 47, 49],
    across = Array.from({ length: 17 }, (_, i) => i / 8 - 1)
  for (const side of sides) {
    shell.grid(
      levels.length,
      across.length,
      (r, i) => {
        const u = across[i],
          h = levels[r]
        return shell.vertex(
          leather,
          ...at(u, h, side * (0.77 + 0.72 * (1 - u * u))),
          (0.82 + 0.27 * u + 0.16 * Math.sin(u * 3) + 0.065 * Math.cos(i * 19 + r * 3)) * (r === 0 ? 0.51 : 1),
        )
      },
      false,
    )
    shell.stroke(
      walnut,
      levels.map((h) => at(side, h)),
      1.14,
      [0, 0, 1],
      1,
      10,
    )
    shell.stroke(
      bead,
      levels.map((h) => at(side * 1.04, h, -1.04)),
      0.24,
    )
    shell.stroke(
      piping,
      levels.map((h) => at(side * 0.89, h, -1.03)),
      0.16,
    )
    for (let h = 14; h < 49; h += 2.6) shell.oval(gilt, ...at(side * 0.83, h, -1.06), 0.22, 0.22, 0.19, 0, 6)
  }
  shell.stroke(
    walnut,
    across.map((u) => at(u, 49)),
    1.16,
    [0, 0, 1],
    1.11,
    10,
  )
  shell.stroke(
    gilt,
    across.map((u) => at(u, 48.63, -1.14)),
    0.18,
  )
  shell.stroke(
    piping,
    across.map((u) => at(0.86 * u, 46.83, -1.13 - 0.48 * (1 - u * u))),
    0.15,
  )
  shell.oval(0x10090a, 0.5, 14.9, 1, 8.7, 0.14, 8.8)
  shell.finish()
  const dye = shell.geometry.attributes.color,
    base = dye.array.slice(seatStart * 3, seatEnd * 3)
  // The seat stays in shadow until Elias has been round to the front.
  // The receiver is lying alongside the cradle, not on its forks.
  const black = 0x171519,
    brass = 0xca8e4b,
    oil = 0x2d2422
  const casework = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.34,
    side: T.DoubleSide,
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: T.ReplaceStencilOp,
  })
  const phone = new Section(chair, casework, 'House telephone', 0.58, 14.98, 2.1)
  phone.rotation.y = 1.68
  phone.oval(0x1f0f11, 0, 0.05, 0.31, 6.6, 0.19, 5.7)
  phone.loft(
    black,
    [
      [0.18, 5.66, 4.48, 0, 0.4],
      [0.63, 5.88, 4.54],
      [1.54, 5.26, 4.25],
      [4.12, 3.86, 3.3, -0.5],
      [4.62, 3.65, 3.19, -0.65],
    ],
    28,
    (v, a) => (v[1] -= 0.25 * Math.cos(a)),
  )
  phone.loft(
    brass,
    [
      [0.61, 5.92, 4.56],
      [0.8, 5.83, 4.54],
    ],
    28,
  )
  for (const s of sides) {
    phone.oval(oil, s * 3.48, 4, -2.45, 1.24, 1.12, 1.34)
    for (const z of sides)
      phone.stroke(
        black,
        [
          [s * 3.46, 3.86, -2.45],
          [s * 3.68, 5, -2.45 + 0.98 * z],
          [s * 3.81, 6.57, -2.45 + 1.32 * z, 0.62],
        ],
        0.58,
      )
  }
  function dial(c, x, y, z, r, h, n = 22) {
    phone.loft(
      c,
      [
        [y, r, r, z, 0.62, x],
        [y + h, r, r, z, 1, x],
      ],
      n,
      (v) => {
        v[1] -= v[2] * 0.43 - 0.56
      },
    )
  }
  dial(black, 0, 4, 1, 3.51, 0.45)
  dial(brass, 0, 4.43, 1, 3.16, 0.26)
  dial(oil, 0, 4.7, 1, 1.64, 0.11)
  dial(0xf7dfb4, 0, 4.82, 1, 1.26, 0.11)
  for (let j = 0; j < 10; j++) {
    const a = j * 0.531 + 0.39
    dial(black, 2.42 * Math.cos(a), 4.67, 1 + 2.42 * Math.sin(a), 0.44, 0.09, 8)
  }
  phone.stroke(
    black,
    [
      [-5.88, 1.1, 4.83],
      [-3.4, 1.97, 5.4],
      [0.2, 2.08, 6.06],
      [4.36, 1.76, 5.97],
      [5.8, 1.5, 5.83],
    ],
    0.91,
  )
  for (const s of sides) {
    const x = s * 5.34,
      z = 5.58 + s * 0.63
    phone.oval(black, x, 1.3, z, 1.85, 1.64, 1.73)
    phone.oval(0x92623d, x, 0.65, z, 1.97, 0.24, 1.89)
    phone.oval(black, x, 0.4, z, 2.05, 0.49, 1.97)
  }
  phone.finish()

  // Drop the lead over the near edge and through the rug.
  const line = new Section(chair, casework, 'Telephone lead')
  line.stroke(
    black,
    [
      [6.1, 15.77, 6.8],
      [8.8, 15.18, 3.8],
      [10.25, 14.2, 1.7],
      [11.06, 11.28, 0.2],
      [11.4, 5.3, -1.15],
      [11.45, 1.05, -2.21],
      [11.3, 0.33, -3.88],
      [9.7, 0.24, -5.72],
    ],
    0.36,
  )
  line.stroke(
    black,
    [
      [1.3, 15.4, 5.3],
      [1.5, 15.4, 7.52],
      [3.1, 15.33, 8.41],
      [5.3, 15.5, 8.06],
      [6.1, 16, 6.8],
    ],
    0.25,
  )
  line.oval(black, 9.7, 0.19, -5.72, 1, 0.19, 1)
  line.finish()

  // Use a local fill so the painted candlelight and the porter stay unchanged.
  let amount
  scene.userData.chairLight = (seen, dt, quiet) => {
    const target = seen ? 1 : 0
    if (amount === target) return
    if (quiet || amount === undefined) amount = target
    else amount = T.MathUtils.clamp(amount + (seen ? dt / 1.28 : -dt), 0, 1)
    const lit = T.MathUtils.smoothstep(amount, 0, 1)
    casework.metalness = 1 - lit
    casework.color.setScalar(lit * 1.12)
    casework.emissive.setRGB(0.0026, 0.00123, 0.00097).multiplyScalar(1 - lit)
    for (let i = 0; i < base.length; i++) dye.array[seatStart * 3 + i] = base[i] * (0.135 + 0.77 * lit)
    dye.clearUpdateRanges()
    dye.addUpdateRange(seatStart * 3, base.length)
    dye.needsUpdate = true
    casework.roughness = 0.98 - 0.64 * lit
  }

  // One soft pool with a smaller contact patch at each foot.
  const shade = new T.Mesh(
    new T.PlaneGeometry(46, 45),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 p;void main(){float a=exp(-3.6*dot(p,p)); vec2 d=abs(p)-vec2(.4,.435);gl_FragColor=vec4(.059,.018,.014,.56*a+.74*exp(-116.*dot(d,d)));}',
    }),
  )
  shade.raycast = () => {}
  shade.position.y = 0.17
  shade.rotation.x = -Math.PI / 2
  chair.add(shade)
}
