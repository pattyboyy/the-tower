import { managerFace } from './lilja.js'
import { cornea } from './eyes.js'
import { expressionMotion } from './performance.js'
import { Color, MathUtils } from 'three'

// Jaw, cheek, nose projection, eye opening, brow lift, smile, age lines, iris.
const profiles = {
  Nadia: [4.85, 6.73, 1.04, 0.58, 0.52, 0.24, 0, 0x684032],
  Pearl: [5.26, 6.91, 1.2, 0.57, 0.29, 0.09, 1, 0x665438],
  Otto: [6, 6.64, 1.5, 0.5, -0.14, 0.06, 2, 0x486369],
  Ada: [4.4, 6.25, 0.93, 0.78, 0.18, 0.44, 0, 0x66462b],
  Leon: [5.48, 6.55, 1.11, 0.56, 0.11, -0.12, 1, 0x512e20],
  Edith: [4.55, 6.45, 1.21, 0.49, 0.64, 0.4, 2, 0x5f8065],
  Dell: [5.94, 6.72, 1.2, 0.55, -0.12, -0.08, 1, 0x5b392d],
  Maris: [4.83, 6.58, 1.04, 0.52, 0.23, -0.05, 1, 0x527372],
  Fern: [4.84, 6.81, 0.86, 0.72, 0.51, 0.57, 0, 0x7e5428],
  Olaf: [6.3, 7, 1.34, 0.53, -0.15, 0.24, 2, 0x507486],
  Raoul: [5.88, 6.84, 1.09, 0.54, 0.26, -0.06, 1.36, 0x613924],
  Sora: [4.24, 6.63, 0.89, 0.54, 0.24, 0.5, 0, 0x684123],
  Arden: [4.26, 6.42, 1.17, 0.7, 0.69, 0.25, 1, 0x638677],
  Frank: [5.1, 6.41, 1.52, 0.51, 0.5, -0.22, 2, 0x6d593b],
  Nini: [4.1, 6.67, 0.93, 0.65, 0.48, 0.55, 0, 0x773f26],
  Gus: [5.47, 6.97, 1.04, 0.73, 0.19, 0.21, 0, 0x588794],
  Lucian: [6.24, 6.93, 1.33, 0.58, 0.23, 0.11, 1.21, 0x5a4b33],
  Alba: [4.25, 6.53, 1.02, 0.61, 0.62, 0.59, 0, 0x64402b],
  Lune: [4.46, 6.32, 0.94, 0.71, 0.32, 0.41, 0, 0x4a7d84],
  Benji: [5.85, 6.66, 1.05, 0.7, 0.19, 0.42, 0, 0x553624],
  Kat: [4.72, 6.52, 1.15, 0.61, 0.48, 0.13, 0, 0x5e837a],
  Milo: [5.83, 6.62, 1.4, 0.69, 0.47, -0.19, 1, 0x688980],
  Sylvie: [4.7, 6.72, 1.04, 0.53, 0.38, 0.37, 2, 0x77492e],
  Kit: [4.82, 6.4, 0.91, 0.77, 0.08, 0.13, 0, 0x577051],
  Vera: [4.43, 6.63, 1.06, 0.51, 0.49, 0.29, 1, 0x582f22],
  Basil: [5.5, 6.45, 1.45, 0.59, 0.18, -0.13, 2, 0x798579],
  Ines: [4.82, 6.25, 1.32, 0.57, 0.24, 0.32, 1, 0x573b24],
  Petra: [4.38, 6.7, 1.09, 0.72, 0.58, 0.45, 0, 0x5a776b],
  Marcel: [5.53, 6.51, 1.31, 0.56, 0.11, -0.06, 1.67, 0x59654e],
  Noor: [4.44, 6.52, 1.25, 0.68, 0.46, 0.1, 0, 0x7c4928],
  Tom: [5.47, 6.44, 1.55, 0.43, 0.19, -0.16, 2, 0x567268],
  Len: [6.1, 7.06, 1.29, 0.56, -0.22, 0.27, 1, 0x795031],
  Mira: [4.47, 6.43, 1.06, 0.68, 0.48, 0.25, 0, 0x505b37],
  Oona: [4.22, 6.47, 0.95, 0.58, 0.25, 0.39, 0, 0x633b29],
  Ivo: [5.62, 6.64, 1.06, 0.55, 0.32, 0.39, 2, 0x573323],
  Selma: [4.1, 6.42, 1.13, 0.63, 0.74, 0.46, 1, 0x79633e],
  Signe: [4.64, 6.41, 1.09, 0.62, 0.38, 0.23, 0, 0x506364],
  Torsten: [5.32, 6.34, 1.5, 0.44, 0.22, -0.17, 2.5, 0x6b7f8c],
}
// Silhouette in three-quarter view, nose width and tip, canthal tilt,
// lip fullness, mouth width and the set of the brows at rest.
const features = {
  Nadia: [1.04, 1.07, 1.19, 0.08, 0.21, 1.34, 1.08, 0.21],
  Pearl: [1.08, 1.07, 1.29, -0.07, 0.04, 1.32, 1.03, -0.09],
  Otto: [1.02, 1.13, 0.97, -0.23, -0.08, 0.86, 0.93, -0.21],
  Ada: [1.08, 1.02, 1.09, 0.21, 0.07, 1.13, 1, 0.13],
  Leon: [1.05, 1.12, 1.32, -0.03, 0.15, 1.32, 1.04, 0.26],
  Edith: [1.01, 1.12, 0.87, -0.13, -0.08, 0.92, 0.94, 0.04],
  Dell: [1.08, 1.06, 1.18, 0.02, -0.12, 1.2, 1.04, -0.22],
  Maris: [1.07, 1.04, 1.04, 0.07, 0.13, 1.04, 1.06, 0.17],
  Fern: [1.12, 1.04, 1.28, 0.25, 0.07, 1.09, 1.11, 0.21],
  Olaf: [1.08, 1.07, 1.26, -0.18, -0.13, 0.88, 1.02, -0.2],
  Raoul: [1.08, 1.09, 1.23, 0.03, 0.07, 1.06, 1.04, -0.09],
  Sora: [1.09, 1.01, 1.03, 0.23, 0.26, 1.08, 0.93, 0.11],
  Arden: [1.01, 1.13, 0.86, 0.14, 0.29, 1.39, 1.03, 0.23],
  Frank: [0.99, 1.14, 0.93, -0.26, -0.17, 0.88, 0.9, -0.04],
  Nini: [1.08, 1.04, 1.16, 0.14, 0.19, 1.18, 1.15, 0.28],
  Gus: [1.12, 1.01, 1.11, 0.05, 0.06, 1.01, 1.09, 0.07],
  Lucian: [1.09, 1.16, 1.16, -0.05, 0.13, 1.15, 1.01, -0.045],
  Alba: [1.05, 1.07, 1.05, 0.12, 0.28, 1.28, 1.06, 0.14],
  Lune: [1.09, 1.02, 0.92, 0.22, 0.12, 1.01, 0.91, 0.15],
  Benji: [1.11, 1.03, 1.29, 0.16, 0.11, 1.29, 1.17, 0.25],
  Kat: [1.01, 1.12, 0.92, -0.08, 0.17, 1.06, 1, -0.14],
  Milo: [1, 1.13, 1.08, -0.23, -0.17, 0.89, 1, -0.16],
  Sylvie: [1.1, 1.05, 1.32, -0.04, 0.12, 1.35, 1.04, 0.13],
  Kit: [1.09, 1.03, 1.18, 0.28, -0.05, 1.03, 1.1, 0.11],
  Vera: [1.06, 1.07, 0.98, 0.13, 0.24, 1.27, 0.92, 0.2],
  Basil: [1.08, 1.04, 1.21, -0.19, 0.05, 0.99, 0.89, -0.17],
  Ines: [1.03, 1.11, 1.09, -0.05, 0.1, 1.15, 1.05, 0.08],
  Petra: [1.09, 1.04, 1.04, 0.22, 0.16, 1.2, 0.97, 0.11],
  Marcel: [1.04, 1.12, 1.18, -0.02, 0.03, 0.91, 1.03, 0.11],
  Noor: [1.02, 1.09, 0.91, -0.12, 0.18, 1.22, 0.97, -0.04],
  Tom: [1, 1.13, 1.12, -0.31, 0.16, 0.87, 1.03, 0.22],
  Len: [1.11, 1.05, 1.22, -0.04, 0.03, 1.15, 1.1, -0.25],
  Mira: [1.05, 1.08, 1.05, -0.05, 0.18, 1.2, 0.96, 0.12],
  Oona: [1.07, 1.06, 0.98, 0.17, 0.29, 1.17, 0.94, 0.1],
  Ivo: [1.03, 1.11, 1.39, -0.03, 0.01, 1.32, 1.1, -0.03],
  Selma: [1.01, 1.12, 0.93, 0.07, 0.24, 1.42, 1.02, 0.27],
  Signe: [1.06, 1.08, 0.97, 0.11, 0.13, 1.19, 0.99, 0.12],
  Torsten: [1.05, 1.1, 1.09, -0.32, 0.04, 0.82, 0.99, 0.14],
}
const bell = (x) => Math.exp(-x * x)
const mix = (c, d, t) => new Color(c).lerp(new Color(d), t)
export function portrait(h, eyes, o) {
  const name = h.userData.profile
  const [j, k, n, open, arch, smile, lines, iris] = profiles[name]
  const { skin, hair, brow = hair, cheek = k, jaw = j, nose = n } = o
  const [sx, sy, bridge, tip, tilt, full, span, browTilt] = features[name]
  h.scale.set(sx, sy, 1.039)
  const cx = 2.85 + 0.36 * (cheek - 6.55) - 0.13 * (bridge - 1)
  const half = 1.64 + 0.21 * (open - 0.63) + 0.15 * (span - 1)
  Object.assign(eyes.userData, {
    center: cx,
    half,
    iris,
    radius: 0.762 + 0.14 * (open - 0.63),
    patches: [],
    lids: [],
  })
  const lip = o.mouth ?? mix(skin, 0x942536, jaw < 5 ? 0.82 : 0.55)
  const shadow = mix(skin, 0x45171a, 0.64)
  const stubble = { Basil: 1, Len: 0.57, Leon: 1, Olaf: 0.44, Otto: 0.91, Ivo: 0.57 }[name]
  const hairInk = mix(brow, 0x211316, 0.53)
  const lash = 0x28171b
  // Cross sections from chin to crown. Shape features into the same surface,
  // including the bridge, orbital recesses, philtrum and cheek pads.
  const rings = [
    [-2.64, 0.9, 1.3, 4.25],
    [-2.36, 2.14, 2.54, 3.56],
    [-1.86, 2.76 + 0.26 * (jaw - 4), 4.08, 2.42],
    [-1.05, jaw * 0.84, 5.36, 1.36],
    [0, jaw, 6.08, 0.68],
    [0.55, jaw + 0.15, 6.29, 0.49],
    [1.42, 0.72 * jaw + 0.28 * cheek, 6.64, 0.32],
    [2.4, 0.45 * jaw + 0.55 * cheek, 6.83, 0.17],
    [3.4, cheek - 0.29, 6.81, 0.19],
    [4.65, cheek, 7, 0],
    [5.42, cheek, 7.06, -0.12],
    [6.32, cheek - 0.11, 7.13, -0.24],
    [7.15, cheek, 7.26, -0.19],
    [8.02, cheek + 0.1, 7.4, -0.15],
    [9.8, cheek + 0.11, 7.21, -0.16],
    [11.6, cheek - 0.31, 6.68, -0.21],
    [13.14, cheek - 1.41, 5.39, -0.25],
    [14.2, 3.4, 3.61, -0.25],
    [14.65, 1.48, 1.74, -0.24],
    [14.74, 0.17, 0.17, -0.28],
  ]
  function section(y) {
    const i = Math.max(
      1,
      rings.findIndex((r) => r[0] >= y),
    )
    const a = rings[i - 1],
      b = rings[i]
    const prev = rings[i - 2] ?? a,
      next = rings[i + 1] ?? b
    const span = b[0] - a[0],
      t = (y - a[0]) / span
    return a.map(
      (v, l) =>
        MathUtils.lerp(v, b[l], t * t * (3 - 2 * t)) +
        span *
          t *
          (1 - t) *
          (((1 - t) * (b[l] - prev[l])) / (b[0] - prev[0]) - (t * (next[l] - v)) / (next[0] - a[0])),
    )
  }
  const cheekPad = (x, y) => bell((Math.abs(x) - 3.86) / 1.76) * bell((y - 4.45) / 1.38)
  const orbit = (x, y) => bell((Math.abs(x) - cx) / 1.65) * bell((y - 6.28) / 0.91)
  function relief(x, y) {
    return (
      // The orbital rim rises above the cheek. Older faces have a
      // deeper hollow under the rim and a longer crease beside the nose.
      (0.42 + 0.21 * smile) * cheekPad(x, y) +
      (0.1 + 0.06 * lines) * bell((Math.abs(x) - 2.96) / 1.29) * bell((y - 5.45) / 0.35) -
      (0.04 + 0.075 * lines) * bell((Math.abs(x) - 3.06) / 1.31) * bell((y - 5.09) / 0.28) -
      (0.03 + 0.065 * lines) *
        bell((Math.abs(x) - 1.74 - 0.58 * (3.35 - y)) / 0.34) *
        bell((y - 2.63) / 1.16) -
      0.33 * orbit(x, y) +
      0.29 * bell((y - 7.87) / 0.65) * bell((Math.abs(x) - 2.88) / 1.81) -
      (0.09 + 0.074 * lines) * bell((Math.abs(x) - 4.47) / 1.05) * bell((y - 2) / 1.32) +
      (0.94 * nose * bell((y - 5.21) / 2.22) + 0.32 * bell((y - 7.25) / 1.23)) * bell(x / (0.81 * bridge)) +
      1.51 * nose * bell((y - 3.99 - tip) / 0.77) * bell(x / (0.97 * bridge)) +
      0.84 * bell((y - 3.67 - 0.4 * tip) / 0.51) * bell((Math.abs(x) - 1.02 * bridge) / (0.54 * bridge)) +
      0.26 * bell((y - 1.74) / 1.2) * bell(x / 2.63) -
      0.13 * bell(x / 0.27) * bell((y - 2.64) / 0.48) +
      0.36 * bell((y + 1.12) / 0.76) * bell(x / 1.91) -
      0.13 * bell((y - 0.48) / 0.42) * bell(x / 1.78)
    )
  }
  const front = (x, y) => {
    const [, w, d, z] = section(y)
    return z + d * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) + relief(x, y)
  }
  if (name === 'Kit') {
    // A streak from the mixing dish skips over the curve of her cheek.
    for (const [x, y, w, height, colour] of [
      [4.18, 4.39, 0.52, 0.36, 0x244c85], [3.68, 4.15, 0.32, 0.19, 0x327795],
      [4.64, 4.78, 0.19, 0.15, 0x338db1], [3.28, 4.02, 0.1, 0.09, 0x1b5188],
      [4.74, 3.92, 0.14, 0.17, 0xcc5b2a], [2.84, 2.23, 0.15, 0.12, 0x803926],
    ]) h.oval(colour, x, y, front(x, y) + 0.07, w, height, 0.17, 0.36, 8)
  }
  if (name === 'Petra') {
    h.oval(0x623023, 3.86, 3.66, front(3.86, 3.66), 0.34, 0.32, 0.2, 0, 7)
    for (let j = 0; j < 5; j++) {
      const x = -4.46 + j * 0.73,
        y = 4.3 + 0.45 * Math.sin(j * 2)
      h.oval(0x9b503f, x, y, front(x, y), 0.18, 0.18, 0.12, 0, 6)
    }
  }
  if (name === 'Nadia') {
    h.oval(0x50251f, 3.32, 3.4, front(3.32, 3.4) + 0.04, 0.23, 0.22, 0.16, 0, 7)
    for (const [x, y, r] of [
      [-3.86, 4.45, 0.13], [-4.3, 4.87, 0.1], [-2.86, 4.12, 0.09], [3.91, 4.49, 0.11], [4.44, 4.33, 0.08],
    ]) h.oval(0x793b29, x, y, front(x, y), r, r, 0.1, 0, 5)
  }
  if (name === 'Pearl') {
    h.oval(0x75351e, -3.94, 2.23, front(-3.94, 2.23) + 0.06, 0.26, 0.27, 0.18, 0, 7)
    for (const [x, y] of [[-2.25, 4.11], [-4.19, 3.9], [3.67, 4.15], [3.3, 3.53], [1.77, 4.6]])
      h.oval(0xaf5a38, x, y, front(x, y), 0.13, 0.1, 0.12, 0, 6)
  }
  if (name === 'Mira') h.oval(0x56281e, 4.17, 2.33, front(4.17, 2.33), 0.24, 0.25, 0.14, 0, 7)
  if (name === 'Sylvie') h.oval(0x4e2823, 4.07, 2.44, front(4.07, 2.44), 0.26, 0.23, 0.14, 0, 7)
  if (name === 'Ada') h.oval(0x5d291c, -4.26, 2.23, front(-4.26, 2.23), 0.25, 0.23, 0.16, 0, 7)
  if (name === 'Ines') {
    h.oval(0x58271b, 4.19, 2.46, front(4.19, 2.46), 0.26, 0.25, 0.14, 0, 7)
    for (const [x, y, r] of [
      [-4.27, 4.49, 0.12], [-3.49, 4.21, 0.13], [-2.6, 4.84, 0.1],
      [2.47, 4.12, 0.11], [3.12, 4.67, 0.15], [4.42, 4.34, 0.12],
    ]) h.oval(0xa96143, x, y, front(x, y), r, r * 0.84, 0.08, 0, 5)
  }
  if (name === 'Sora') h.oval(0x632e1f, 4.22, 2.91, front(4.22, 2.91), 0.25, 0.23, 0.16, 0, 7)
  if (['Benji', 'Oona', 'Sora', 'Mira', 'Ada', 'Signe', 'Nini', 'Gus'].includes(name)) {
    // Sun freckles on the tops of the cheeks, following the nose relief.
    for (const [x, y, r] of [
      [-4.38, 4.83, 0.14], [-3.63, 4.22, 0.18], [-3.31, 4.91, 0.1], [-2.35, 4.56, 0.12],
      [-1.23, 4.32, 0.1], [0.43, 4.7, 0.13], [2.12, 4.18, 0.12], [3.03, 4.65, 0.14],
      [3.65, 4.03, 0.11], [4.34, 4.59, 0.18], [4.91, 4.27, 0.09],
    ]) h.oval(0x984727, x, y, front(x, y), r, r * 0.86, 0.085, 0, 6)
  }
  if (name === 'Oona') {
    for (const [x, y, r] of [[-4.25, 2.45, 0.19], [-4.9, 4.15, 0.13], [-2.74, 3.79, 0.11], [-1.86, 4.83, 0.1]]) {
      h.oval(0x702f21, x, y, front(x, y), r, r * 0.86, 0.1, 0, 6)
    }
  }
  const heights = rings.flatMap(([y], i) =>
    i === 0
      ? [y]
      : Array.from({ length: y > 0 && y < 8.1 ? 4 : 3 }, (_, u) =>
          MathUtils.lerp(rings[i - 1][0], y, (u + 1) / (y > 0 && y < 8.1 ? 4 : 3)),
        ),
  )
  h.grid(
    heights.length,
    76,
    (r, i, a) => {
      const y = heights[r],
        [, w, d, z] = section(y)
      a -= 0.63 * Math.sin(a)
      const x = w * Math.sin(a),
        v = Math.cos(a),
        f = Math.max(v, 0)
      const warm = f * (0.39 * cheekPad(x, y) + 0.16 * bell((y - 3.95) / 0.87) * bell(x / 1.58))
      const c = mix(skin, 0xb43827, warm)
      if (stubble) {
        // Close stubble follows the moving jaw. Leave a clean strip
        // along the upper lip and a little light on the point of the chin.
        const edge = 0.75 + 0.091 * x * x + 0.12 * Math.sin(13 * x)
        const grain = 0.5 + 0.09 * Math.sin(37 * x + 57 * y) - 0.19 * bell(x / 2)
        c.lerp(hairInk, stubble * grain * MathUtils.smoothstep(edge - y, 0, 1.55))
      }
      const temple = bell((Math.abs(x) - 5.46) / 1.32) * bell((y - 6.94) / 2.33)
      c.lerp(shadow, 0.19 * temple + 0.15 * bell((y + 1.8) / 1.4))
      c.lerp(new Color(0xffcc92), 0.044 * f * bell((y - 4.96) / 0.8) * bell((Math.abs(x) - 3.9) / 1.44))
      const shade =
        1 -
        0.22 * bell((y + 2.6) / 1.3) -
        f *
          (0.47 * orbit(x, y) +
            0.29 * bell((y - 3.16) / 0.38) * bell(x / 1.52) +
            0.15 * bell((y - 0.66) / 0.42) * bell(x / 1.34)) -
        0.14 * Math.max(0, (y - 9) / 6)
      // Taper toward the chin and raise the angle of the jaw below
      // each ear. Keep the centre of the mouth at the original depth.
      const jawEdge = (1 - f) * bell((y + 0.65) / 2.5)
      const hollow = bell((y - 2.52) / 1.59) * (1 - f * f)
      const contour = 1 - (0.052 + 0.013 * lines) * hollow - 0.045 * jawEdge
      const height = y + (0.68 + 0.16 * (jaw - 4)) * jawEdge
      return h.vertex(
        c,
        x * contour,
        height,
        z + d * v + (v > 0 ? relief(x, y) : 0),
        shade * (1 - 0.138 * jawEdge),
      )
    },
    true,
    true,
  )
  const stroke = (m, c, xy, r, d = 0.05) =>
    m.stroke(
      c,
      xy.map(([x, y, t]) => [x, y, front(x, y) + d, t]),
      r,
    )
  if (name === 'Len') {
    // A small mole below his left cheekbone and a furrow under each eye.
    h.oval(0x723d2d, 4.05, 3.71, front(4.05, 3.71) + .044, .29, .31, .19, 0, 8)
    for (const s of [-1, 1]) {
      stroke(h, shadow, [[s * 1.67, 5.45, .09], [s * 3.13, 5.1], [s * 5.3, 5.95, .05]], .081)
      stroke(h, shadow, [[s * .41, 8.11, .12], [s * .81, 8.92], [s * .74, 9.63, .08]], .098)
    }
  }
  if (name === 'Tom') {
    // Tension gathers at the inner brows. Shallow grooves follow the
    // receding forehead, leaving the temple clear of the loupe barrel.
    const crease = mix(skin, 0x59271d, 0.41)
    for (const s of [-1, 1]) {
      stroke(h, crease, [[0.31 * s, 8.42, 0.08], [0.61 * s, 8.97], [0.68 * s, 9.65], [1.04 * s, 10.13, 0.06]], 0.082)
      stroke(h, shadow, [[1.47 * s, 5.52, 0.12], [2.62 * s, 5.12], [3.77 * s, 5.28], [4.6 * s, 5.72, 0.04]], 0.068)
      stroke(h, 0xc8ac86, [[1.59 * s, 7.79, 0.16], [2.76 * s, 8.33], [4.18 * s, 8.53, 0.06]], 0.117, 0.42)
    }
    for (let i = 0; i < 2; i++) {
      const y = 9.77 + 0.97 * i
      stroke(h, crease, [
        [-4.48, y + 0.54, 0.06], [-3.16, y + 0.21], [-1.21, y + 0.1],
        [0.53, y - 0.08], [2.36, y + 0.22], [4.21, y + 0.49, 0.04],
      ], 0.088, 0.025)
    }
    for (const [x, y, r] of [
      [-2.11, 12.32, 0.16], [-1.3, 12.81, 0.1], [1.69, 11.74, 0.15],
      [0.08, 13.18, 0.12], [3.72, 10.92, 0.17], [-4.17, 8.96, 0.12],
    ]) h.oval(0xa76042, x, y, front(x, y), r, r * 0.71, 0.105, 0.33, 6)
  }
  const width = (1.99 + 0.36 * smile + 0.055 * jaw) * span
  h.userData.mouthWidth = width
  eyes.userData.tilt = tilt
  // Model the two vermilion borders as curved sheets tapering together
  // at the corners. The lower lip rolls out to catch a narrow highlight.
  const crease = (u) => 1.52 + smile * u * u + 0.09 * u + 0.062 * bell((Math.abs(u) - 0.34) / 0.2)
  const lips = (h.userData.lips = {})
  for (const sign of [-1, 1]) {
    lips[sign > 0 ? 'upper' : 'lower'] = h.vertices.length / 3
    h.grid(
      6,
      27,
      (i, j) => {
        const u = j / 13 - 1,
          t = sign === 1 ? i / 5 : 1 - i / 5
        const size = (1 - u * u) ** 0.76
        const y =
          crease(u) +
          sign * t * size * full * (sign > 0 ? 0.33 + 0.135 * bell((Math.abs(u) - 0.29) / 0.22) : 0.47)
        const z = front(u * width, y) + 0.042 + full * size * (0.3 * (1 - t) + 0.19 * Math.sin(t * Math.PI))
        const color = sign > 0 ? lip : mix(lip, skin, 0.19)
        return h.vertex(color, u * width, y, z, (sign > 0 ? 0.78 : 1.12) * (0.7 + 0.3 * size))
      },
      false,
    )
  }
  // A narrow dark inner surface revealed as the lower lip drops.
  lips.inside = h.vertices.length / 3
  h.grid(
    2,
    27,
    (row, j) => {
      const u = j / 13 - 1,
        x = u * width,
        y = crease(u)
      const z = front(x, y) + 0.04 + full * (1 - u * u) ** 0.76 * 0.27
      return h.vertex(0x30131b, x, y + (row - 0.5) * 0.04, z)
    },
    false,
  )
  lips.end = h.vertices.length / 3
  const mouth = Array.from({ length: 17 }, (_, i) => {
    const u = i / 8 - 1,
      x = u * width,
      y = crease(u),
      size = (1 - u * u) ** 0.76
    return [x, y, front(x, y) + 0.073 + full * size * 0.3, 0.3 + 0.7 * size]
  })
  h.stroke(mix(0x230b15, lip, 0.09), mouth, 0.089)
  for (const s of [-1, 1]) {
    const ear = cheek - 0.07
    h.oval(skin, s * ear, 4.48, -0.04, 1.13, 2.06, 1.03, -s * 0.25, 16)
    h.oval(shadow, s * (ear + 0.35), 4.68, 0.78, 0.49, 1.17, 0.23, -s * 0.21)
    h.stroke(
      mix(skin, 0xee9761, 0.1),
      [
        [s * (ear + 0.37), 3.73, 0.96, 0.21],
        [s * (ear + 0.18), 4.52, 1],
        [s * (ear + 0.62), 5.18, 0.99, 0.39],
      ],
      0.23,
    )
    stroke(
      h,
      mix(shadow, 0x260b12, 0.58),
      [
        [0.51 * s * bridge, 3.39 + tip * 0.43, 0.13],
        [0.91 * s * bridge, 3.49 + tip * 0.43],
        [1.36 * s * bridge, 3.45 + tip * 0.43, 0.06],
      ],
      0.151,
      0.041,
    )
    const bx = [
      [1.16, 7.86 + arch * 0.35 - browTilt, 0.25],
      [1.72, 8.07 + arch * 0.22 - browTilt, 0.97],
      [3.37, 8.13 + arch + 0.135 * s, 0.88],
      [4.26, 8.08 + arch * 0.94 + browTilt, 0.64],
      [5.32, 7.63 + arch * 0.5 + browTilt, 0.08],
    ]
    stroke(
      h,
      hairInk,
      bx.map(([x, y, t]) => [s * x, y, t]),
      (o.browSize ?? (jaw > 5 ? 0.69 : 0.5)) * 0.62,
      0.09,
    )
    // Individual tapered hairs soften the ridge at both ends of the brow.
    for (let i = 0; i < 12; i++) {
      const u = i / 12,
        k = Math.floor(3 * u),
        a = bx[k],
        b = bx[k + 1]
      const x = MathUtils.lerp(a[0], b[0], 3 * u - k),
        y = MathUtils.lerp(a[1], b[1], 3 * u - k)
      const rise = 0.36 - 0.54 * u
      stroke(
        h,
        mix(hairInk, skin, 0.12 + 0.09 * Math.cos(i * 2)),
        [
          [s * x, y - 0.21, 0.12],
          [s * (x + 0.22), y + 0.02, 0.88],
          [s * (x + 0.49), y + rise, 0.03],
        ],
        0.055,
        0.36,
      )
    }
    const lid = (u, v) => tilt * u + (1 - u * u) * (v > 0 ? open * 1.17 * v : open * 0.84 * v)
    const eyeZ = (u, v) =>
      front((cx + u * half) * s, 6.31 + lid(u, v)) + 0.08 + 0.46 * (1 - u * u) * (1 - 0.38 * v * v)
    const start = eyes.vertices.length / 3
    eyes.grid(
      13,
      31,
      (r, i) => {
        const u = i / 15 - 1,
          v = r / 6 - 1
        return eyes.vertex(
          mix(0xfff2df, shadow, 0.13 + 0.26 * u * u),
          s * (cx + u * half),
          lid(u, v),
          eyeZ(u, v),
          0.97 - 0.34 * Math.max(0, v) - 0.15 * u * u,
        )
      },
      false,
    )
    eyes.userData.patches.push([start, eyes.vertices.length / 3])
    if (s < 0) {
      // Both eyes must have the same winding for normal-based shading.
      for (let i = eyes.triangles.length - 12 * 30 * 6; i < eyes.triangles.length; i += 3) {
        const t = eyes.triangles
        ;[t[i], t[i + 1]] = [t[i + 1], t[i]]
      }
    }
    for (const v of [-1, 1]) {
      // The inner edge rides on the lashes. The outside attaches to the
      // orbital rim, rolling over the eye as the lids close.
      const begin = eyes.vertices.length / 3
      eyes.grid(
        5,
        31,
        (r, j) => {
          const t = r / 4,
            u = (j / 15 - 1) * v * s,
            x = s * (cx + u * half)
          const y = lid(u, v) + v * (v > 0 ? 0.58 : 0.43) * (1 - u * u) * t
          const z =
            MathUtils.lerp(eyeZ(u, v) + 0.026, front(x, y + 6.31) - 0.035, t) +
            0.12 * Math.sin(Math.PI * t) * (1 - u * u)
          return eyes.vertex(
            mix(skin, shadow, (v > 0 ? 0.37 : 0.21) * (1 - t)),
            x,
            y,
            z,
            1 + 0.13 * Math.sin(Math.PI * t),
          )
        },
        false,
      )
      eyes.userData.lids.push(begin)
      const path = Array.from({ length: 9 }, (_, i) => {
        const u = i / 4 - 1
        return [s * (cx + u * half), lid(u, v), eyeZ(u, v) + 0.018, 0.19 + (0.92 + 0.21 * u) * (1 - u * u)]
      })
      eyes.stroke(v === 1 ? lash : shadow, path, v === 1 ? (jaw < 5 ? 0.139 : 0.105) : 0.052)
    }
    stroke(
      h,
      shadow,
      [
        [s * 1.58, 6.76, 0.05],
        [s * 2.94, 6.77 + open],
        [s * 4.62, 6.73, 0.05],
      ],
      0.052,
    )
    if (lines) {
      stroke(
        h,
        shadow,
        [
          [s * 1.93, 5.63, 0.09],
          [s * 3.15, 5.37],
          [s * 4.63, 5.76, 0.06],
        ],
        0.06 * lines,
      )
      stroke(
        h,
        shadow,
        [
          [s * 1.43, 3.42, 0.04],
          [s * 2.21, 2.69],
          [s * 2.62, 1.07, 0.07],
        ],
        0.049 * lines,
      )
      if (lines === 2)
        for (let i = 0; i < 2; i++)
          stroke(
            h,
            shadow,
            [
              [s * 4.39, 6.18, 0.2],
              [s * 4.88, 6.12 - i * 0.1],
              [s * 5.59, 6.37 - i * 0.49, 0.05],
            ],
            0.067,
          )
    }
    if (['Signe', 'Kit', 'Fern', 'Nadia', 'Len', 'Lune', 'Oona', 'Maris'].includes(name))
      for (let i = 0; i < 10; i++) {
        const x = s * (1.56 + 3.39 * Math.abs(Math.sin(8.2 * i + s))),
          y = 4.65 + 0.66 * Math.cos(i * 7.89 + s)
        h.oval(shadow, x, y, front(x, y) + 0.031, 0.083, 0.072, 0.052, 0, 6)
      }
  }
  if (name === 'Otto') {
    const crease = mix(skin, 0x59271d, 0.49)
    for (const s of [-1, 1])
      stroke(h, crease, [[s * 0.38, 8.21, 0.08], [s * 0.56, 8.91], [s * 0.91, 9.58, 0.06]], 0.11)
    for (let i = 0; i < 3; i++) {
      const y = 9.36 + 0.91 * i
      stroke(h, crease, [
        [-4.73, y + 0.64, 0.06], [-3.32, y + 0.18], [-1.24, y + 0.19],
        [0.32, y], [2.51, y + 0.13], [4.41, y + 0.49, 0.04],
      ], 0.095, 0.028)
    }
    // A dense brush under the nose. Keep the bristles on the moving
    // cheeks, with the long outside hairs falling past the lip corners.
    h.fabric = [0.57, 0, 0.54]
    for (const s of [-1, 1]) {
      const tuft = [[0.07, 2.74, 0.71], [1.34, 2.62, 1], [2.54, 2.25, 1], [3.66, 1.7, 0.74], [4.65, 0.67, 0.04]]
      // Continue the lip surface under the nose instead of growing
      // the shortest hairs from the projecting tip.
      const lipDepth = (x, y) => front(x, Math.min(2.56, y))
      const ridge = tuft.map(([u, y, w]) => [s * u, y, lipDepth(s * u, y) + 0.41, w])
      h.stroke(0x675349, ridge, 1.04, [0, 0, 1], 0.85, 9)
      for (let i = 0; i < 14; i++) {
        const u = i / 13, x = 0.12 + 3.48 * u, y = 2.99 - 1.03 * u * u
        const hairAt = (dx, dy, z, w) => {
          const a = s * (x + dx)
          return [a, y + dy, lipDepth(a, y + dy) + z, w]
        }
        h.stroke([0x857267, 0xc8b79f, 0x958474][i % 3], [
          hairAt(-0.03, 0.1, 0.54, 0.16),
          hairAt(0.28, -0.19, 1.32, 1),
          hairAt(0.51 + 0.24 * u, -0.71, 1.31, 0.87),
          hairAt(0.63 + 0.46 * u, -1.23 + 0.13 * Math.sin(i * 2 + s), 0.83, 0.05),
        ], 0.205, undefined, 1, 3, 4)
      }
    }
    h.fabric = null
  }
  if (name === 'Olaf') {
    // The blond moustache clears the drinking rim. Its roots stay in
    // the face range so the ends follow his cheeks when he smiles.
    h.fabric = [0.57, 0, 0.54]
    for (const s of [-1, 1]) {
      const shape = [[0.05, 2.79, 0.69], [1.12, 2.68, 1], [2.44, 2.32, 1], [3.54, 1.79, 0.91], [4.49, 1.35, 0.63], [5.29, 1.37, 0.06]]
      function lock(d, rise) {
        return shape.map(([u, level, w]) => {
          const x = s * (u - 0.28 * d * w)
          const y = level + 0.8 * d * w
          return [x, y, front(x, y) + 0.34 + rise * w, w]
        })
      }
      h.stroke(0x98602d, lock(0, 0), 1.06, [0, 0, 1], 0.83, 9)
      for (let i = -4; i <= 4; i++) {
        const d = i * 0.21
        const strand = lock(d, 0.88 - 0.39 * d * d)
        strand[5][0] += s * 0.42 * Math.sin(2.8 * i)
        strand[5][1] += 0.5 * d
        h.stroke(i % 3 ? 0xd9a458 : 0xf1d18c, strand, 0.17)
      }
    }
    h.fabric = null
    h.oval(0x864328, -4.43, 3.77, front(-4.43, 3.77), 0.28, 0.32, 0.24, 0, 8)
  }
  if (name === 'Leon') {
    // Follow the cheek surface down either side of the mouth. Keep
    // the lip boundary free through the speaking and listening poses.
    h.fabric = [0.64, 0, 0.54]
    for (const s of [-1, 1]) {
      const tuft = (points, size) => h.stroke(hair, points.map(([x, y, w]) =>
        [s * x, y, front(x, y) + 0.16, w]), size, [0, 0, 1], 0.84, 8)
      tuft([[0.03, 2.69, 0.67], [0.76, 2.62, 1], [1.91, 2.22, 0.96], [2.81, 1.64, 0.75], [3.08, 0.67, 0.12]], 0.52)
      tuft([[0, -1.69, 1], [1.24, -1.63, 0.96], [2.44, -1.18, 0.73], [3.02, 0.48, 0.11]], 0.77)
      tuft([[0, 0.29, 1], [0.61, 0.14, 0.71], [1.01, -0.16, 0.09]], 0.32)
    }
    h.fabric = null
  }
  if (name === 'Raoul' || name === 'Lucian') {
    for (const y of [9.45, 10.18]) {
      stroke(h, mix(shadow, skin, 0.46), [[-3.8, y + 0.24, 0.06], [-1.2, y], [1.3, y + 0.09],
        [3.87, y + 0.25, 0.06]], 0.068)
    }
    // Fit the two halves to the cheek relief before building the smile
    // and jaw shapes, keeping the centre split and upper lip visible.
    h.fabric = [0.57, 0, 0.53]
    const line = name === 'Lucian'
      ? [[0.07, 2.84, 0.6], [0.92, 2.69, 1], [2.19, 2.17, 0.92], [2.94, 1.82, 0.7], [3.68, 1.38, 0.08]]
      : [[0.06, 2.67, 0.54], [0.87, 2.61, 1], [1.94, 2.36, 0.97], [2.71, 1.91, 0.74], [3.53, 1.32, 0.13]]
    for (const s of [-1, 1]) {
      const tuft = (v, lift) => line.map(([u, y, w]) => {
        const x = s * (u - v * 0.16 * w)
        const level = y + 0.46 * v * w
        return [x, level, front(x, level) + 0.18 + lift * w, w]
      })
      h.stroke(hair, tuft(0, 0), 0.58, [0, 0, 1], 0.77, 9)
      for (const v of [-0.72, -0.31, 0.12, 0.71])
        h.stroke(v > 0 ? 0x563628 : 0x201719, tuft(v, 0.46 - 0.16 * v * v), 0.078)
    }
    h.fabric = null
    h.oval(0x773b25, 3.54, 4.07, front(3.54, 4.07), 0.17, 0.17, 0.12, 0, 6)
  }
  if (name === 'Ivo') {
    // Part the whiskers over the mouthpiece. The lower tufts travel
    // with the jaw as he releases the note and starts to speak.
    h.fabric = [0.57, 0, 0.53]
    for (const s of [-1, 1]) {
      const tuft = (points, radius) => h.stroke(hair, points.map(([x, y, w]) =>
        [s * x, y, front(s * x, y) + 0.12, w]), radius, [0, 0, 1], 0.72, 7)
      tuft([[0.11, 2.69, 0.49], [0.86, 2.64, 0.91], [2.07, 2.27, 1], [3.12, 1.76, 0.67],
        [3.53, 1.29, 0.07]], 0.56)
      tuft([[0, 0.27, 1], [0.62, 0.19, 0.73], [1.04, -0.09, 0.08]], 0.3)
      tuft([[0, -1.78, 1], [0.89, -1.78, 0.93], [2.21, -1.62, 0.61], [3.04, -1.14, 0.07]], 0.73)
    }
    h.fabric = null
    h.oval(0x71321f, 4.23, 4.11, front(4.23, 4.11), 0.19, 0.2, 0.14, 0, 6)
  }
  if (o.hair !== undefined && o.nape !== false) nape(h, o.hair, o.nape ?? {})
  h.userData.lobe = cheek - 0.29
  h.userData.faceCount = h.vertices.length / 3
  if (name === 'Marcel') {
    // Keep the mole and the under-eye creases on the sculpted cheek.
    const x = -4.33, y = 3.49
    h.oval(0x693d31, x, y, front(x, y) + 0.04, 0.19, 0.21, 0.13, 0, 7)
    for (const side of [-1, 1]) {
      const crease = Array.from({ length: 7 }, (_, j) => {
        const u = j / 6
        const arc = Math.sin(Math.PI * u)
        const px = side * (1.6 + 3.26 * u)
        const py = 5.45 - 0.26 * arc + 0.12 * u
        return [px, py, front(px, py) + 0.042, 0.14 + 0.86 * arc]
      })
      h.stroke(0xb5836e, crease, 0.092, [0, 0, 1], 0.74, 5)
    }
  }
  if (name === 'Torsten') managerFace(h, front, section, hair)
  // Cropped hair around the back and sides of the skull, from one temple
  // to the other. Every cut starts from this layer, so a bowed head never
  // shows a bare occiput under a bun, a row of curls or the band of a hat.
  // It belongs to the face range of the mesh: roots stay put when loose
  // hair sways.
  // A bald head passes a narrower spread: with no hair above it, the band
  // has to stop at the ear, where the side tuft covers its end.
  function nape(m, c, { top = 10.4, low = -0.85, burn = jaw < 5 ? 5.7 : 4.5, spread = 1.9 } = {}) {
    const { smoothstep } = MathUtils
    const surface = (y, a, lift) => {
      const [, w, d, z] = section(y)
      const v = Math.cos(a),
        f = Math.max(v, 0)
      const jawEdge = (1 - f) * bell((y + 0.65) / 2.5),
        hollow = bell((y - 2.52) / 1.59) * (1 - f * f)
      const contour = 1 - (0.052 + 0.013 * lines) * hollow - 0.045 * jawEdge
      return [
        (w + lift) * Math.sin(a) * contour,
        y + (0.68 + 0.16 * (jaw - 4)) * jawEdge,
        z + (d + lift) * v,
      ]
    }
    const over = Math.min(top - 0.6, 6.9)
    // The hairline dips at the centre, climbs behind each ear, passes over
    // it and comes down again as a short sideburn.
    const edge = (angle) => {
      const b = Math.abs(angle)
      const behind = low + (over - low) * Math.min(1, b / 1.36) ** 2.6
      const ragged = (0.15 * Math.cos(7.3 * angle) + 0.09 * Math.sin(17 * angle + 1)) * (1 - smoothstep(b, 1, 1.3))
      return behind + ragged - (over - burn) * smoothstep(b, 1.71, 1.85)
    }
    const cols = 67
    const ridge = (i) => 0.5 + 0.5 * Math.cos(i * 2.1 + 1.3 * Math.sin(i * 0.9))
    m.userData.faceCount = 1
    m.grid(
      12,
      cols,
      (j, i) => {
        const u = (2 * i) / (cols - 1) - 1,
          t = j / 11,
          angle = spread * u
        const y = MathUtils.lerp(top, edge(angle), t)
        const lift =
          0.025 +
          0.3 *
            (0.78 + 0.34 * ridge(i)) *
            smoothstep(t, 0, 0.3) *
            (1 - 0.66 * smoothstep(t, 0.8, 1)) *
            (1 - smoothstep(Math.abs(u), 0.9, 1))
        return m.vertex(c, ...surface(y, Math.PI + angle, lift), (0.84 + 0.16 * ridge(i)) * (1 - 0.24 * t * t))
      },
      false,
    )
    // Short tapered ends soften the hem where it lies against the neck.
    for (let k = 0; k < 17; k++) {
      const angle = 1.22 * ((k - 8) / 8) + 0.05 * Math.sin(k * 5.3),
        a = Math.PI + angle
      const end = edge(angle),
        reach = 0.34 + 0.16 * Math.cos(k * 3.7),
        curl = 0.08 * Math.sin(k * 2.9)
      const p0 = surface(end + 1.7, a, 0.31),
        p1 = surface(end + 0.5, a + 0.5 * curl, 0.27),
        p2 = surface(end - 0.12, a + curl, 0.13)
      const tip = p2.map((q, axis) => q + reach * (q - p1[axis]))
      const path = [
        [...p0, 0.3],
        [...p1, 1],
        [...p2, 0.7],
        [...tip, 0.08],
      ]
      m.stroke(c, path, 0.36 + 0.07 * Math.cos(k * 6.1), [Math.sin(a), 0, Math.cos(a)], 0.36, 5)
    }
  }
}

// Shift the iris more than the corners of the eye. At the change of focus
// the gaze leads the head. Blink down quickly and open more slowly.
export function eyeMotion(eyes, phase) {
  const p = eyes.geometry.attributes.position,
    rest = p.array.slice()
  const gaze = cornea(eyes)
  const { center, half, lids } = eyes.userData
  const travel = new Float32Array(p.count).fill(1)
  for (const start of lids)
    for (let r = 0; r <= 4; r++) travel.fill(1 - r / 4, start + 31 * r, start + 31 * (r + 1))
  const smooth = MathUtils.smoothstep
  const expression = expressionMotion(eyes.parent, phase)
  // Personal blink intervals and brief refixations. A fast downstroke
  // and a slower release keep repeated blinks from reading like a wink.
  const period = 17.8 + 1.82 * Math.cos(phase * 1.64)
  const times = [0.09, 0.29, 0.45, 0.73, 0.91].map(
    (fraction, i) => period * fraction + 0.61 * Math.sin(phase + 2.37 * i),
  )
  const duration = 0.19 + 0.032 * Math.sin(3 * phase)
  const double = Math.cos(phase * 2.83) > 0.28
  return (t, focus, reduced, cue = {}, attention = {}) => {
    const open = expression(t, cue, attention, reduced)
    const cycle = (t + phase) % (9.7 + 0.67 * Math.sin(phase))
    const beat = (t + phase * 1.78) % period
    const blink = (u) => smooth(u, 0, duration * 0.34) * (1 - smooth(u, duration * 0.46, duration))
    let close = 0
    for (const start of times) close += blink(beat - start)
    if (double) close += 0.79 * blink(beat - times[3] - 0.305)
    const lock = (t + 0.71 * phase) % (3.11 + 0.56 * Math.sin(phase))
    const scan =
      smooth(lock, 0.49, 0.566) -
      smooth(lock, 0.91, 1.01) -
      smooth(lock, 1.47, 1.54) +
      smooth(lock, 2.21, 2.3)
    const shut = reduced ? 0 : Math.max(close, eyes.parent.userData.blink ?? 0, cue.blink ?? 0)
    const glance =
      smooth(cycle, 0.87, 0.97) -
      smooth(cycle, 2.19, 2.32) -
      smooth(cycle, 4.65, 4.76) +
      smooth(cycle, 5.4, 5.52)
    const task = 1 - (attention.watch ?? 0) * (attention.focus ?? 1)
    const dx = reduced
      ? 0
      : MathUtils.clamp(
          (0.146 * glance + 0.086 * scan + 0.36 * (cue.x ?? 0)) * task + 0.31 * focus,
          -0.48,
          0.48,
        )
    const dy = reduced ? 0 : 0.236 * (cue.y ?? 0) * task + 0.036 * scan
    gaze.set(dx, dy)
    for (let i = 0; i < p.count; i++) {
      const x = rest[3 * i],
        y = rest[3 * i + 1],
        u = (Math.abs(x) - center) / half
      const closure = Math.max(shut, x < 0 && !reduced ? (cue.wink ?? 0) : 0)
      const rim = eyes.userData.tilt * u
      const falloff = Math.max(0, 1 - u * u)
      const seam = rim - 0.16 * falloff
      const raised = rim + (y - rim) * open + 0.34 * dy * falloff
      const target = MathUtils.lerp(raised, seam, 0.995 * closure)
      p.setY(i, y + travel[i] * (target - y))
      p.setZ(i, rest[3 * i + 2] + travel[i] * falloff * closure * 0.09)
    }
    p.needsUpdate = true
  }
}
