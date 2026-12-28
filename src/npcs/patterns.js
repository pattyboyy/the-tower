import { Color, MathUtils } from 'three'
const { cos, sin, abs } = Math
const { smoothstep: fade, lerp } = MathUtils
const peak = (u) => Math.exp(-u * u)

// Chest, waist and hip ease, followed by the trouser silhouette and
// shoe last. The coat is fitted with all its attached trim at once.
export const cuts = {
  Nadia: [0.98, 0.92, 1, 'taper', 'court'],
  Pearl: [1.03, 1.13, 1.08, 'straight', 'rubber'],
  Otto: [1.03, 1.14, 1.02, 'straight', 'boot'],
  Ada: [1, 0.94, 1.08, 'flare', 'saddle'],
  Leon: [1.03, 1.02, 0.98, 'straight', 'saddle'],
  Edith: [0.98, 1.03, 1.04, 'straight', 'court'],
  Dell: [1.04, 1.14, 1.04, 'straight', 'boot'],
  Maris: [1, 0.89, 1, 'track', 'rubber'],
  Fern: [1, 1.04, 1.1, 'boot', 'boot'],
  Olaf: [1.06, 1.17, 1.08, 'boot', 'boot'],
  Raoul: [1.02, 0.95, 0.97, 'dress', 'lace'],
  Sora: [0.98, 0.96, 1.05, 'flare', 'saddle'],
  Arden: [1.01, 0.93, 1.03, 'tights', 'court'],
  Frank: [1, 1.04, 1.02, 'straight', 'boot'],
  Nini: [0.97, 0.92, 0.98, 'track', 'rubber'],
  Gus: [1.07, 1.19, 1.03, 'track', 'rubber'],
  Lucian: [1.05, 0.93, 0.94, 'dress', 'lace'],
  Alba: [1, 0.9, 1, 'tights', 'court'],
  Lune: [0.97, 0.95, 1, 'tights', 'skate'],
  Benji: [1.03, 1.06, 1, 'straight', 'boot'],
  Kat: [0.98, 0.92, 1.05, 'boot', 'boot'],
  Milo: [1.01, 0.99, 1, 'dress', 'lace'],
  Sylvie: [1, 1.08, 1.02, 'dress', 'court'],
  Kit: [0.99, 1.02, 1.08, 'straight', 'rubber'],
  Vera: [0.99, 0.95, 1.06, 'taper', 'court'],
  Basil: [1.04, 1.15, 1.02, 'boot', 'boot'],
  Ines: [1, 0.95, 1.04, 'dress', 'boot'],
  Petra: [0.97, 0.92, 1.09, 'taper', 'saddle'],
  Marcel: [1.04, 0.95, 0.95, 'dress', 'lace'],
  Noor: [0.99, 0.89, 1.09, 'taper', 'court'],
  Tom: [1.02, 1.1, 1.04, 'straight', 'saddle'],
  Len: [1.02, 1.09, 1.01, 'straight', 'bowling'],
  Mira: [0.97, 0.96, 1.07, 'flare', 'saddle'],
  Oona: [1, 1, 1.01, 'track', 'rubber'],
  Ivo: [1, 0.97, 1, 'dress', 'lace'],
  Selma: [1, 0.91, 1.08, 'flare', 'court'],
  Signe: [1, 0.95, 1.03, 'straight', 'boot'],
  Torsten: [1, 0.99, 1, 'dress', 'lace'],
}

export function fitCoat(m, name) {
  const [chest, waist, hip] = cuts[name]
  const v = m.vertices
  for (let i = 0; i < v.length; i += 3) {
    const y = v[i + 1]
    const k = lerp(lerp(hip, waist, fade(y, -3, 10)), chest, fade(y, 10, 23))
    const fit = (k - 1) * (1 - fade(y, 23, 33)) * fade(y, -22, -9)
    v[i] *= 1 + fit
    v[i + 2] *= 1 + 0.76 * fit
  }
}

export const edithYoke = (a) => 22.7 - 3.3 * cos(a) ** 2

// Asta's six sprays use 24 columns each. Follow the pointed leaves
// with the cloth itself so no trim can sink into a fold as she sits.
function stageWeave(i, d) {
  const x = ((i + 12) % 24) - 12
  const k = abs(x)
  const bud = Math.max(0, 1 - abs(d - 14.6) / 5.1)
  const leaf = Math.max(0, 1 - abs(d - 14.2) / 3.6)
  const drop = Math.max(0, 1 - abs(d - 12.1) / 2.6)
  const spine = 0.54 + 1.68 * bud
  const band = 0.34 + 0.51 * bud
  const wing = 3.15 + 3.23 * fade(d, 9, 19) + 0.68 * leaf
  const width = 0.3 + 1.12 * leaf
  let offset = k
  let gold = 0
  if (k === 0) gold = Math.max(fade(bud, 0.7, 0.98), 1 - fade(abs(d - 22), 0.8, 1.85))
  if (k >= 1 && k <= 3) {
    offset = spine + (k - 2) * band
    if (k === 2) gold = fade(bud, 0, 0.18)
  }
  if (k === 4) offset = (spine + band + wing - width) / 2
  if (k >= 5 && k <= 7) {
    offset = wing + (k - 6) * width
    if (k === 6) gold = 0.88 * fade(leaf, 0, 0.25)
  }
  if (k === 8) offset = (wing + width + 9) / 2
  if (k === 11) offset = 11.64 - 1.18 * drop
  if (k === 12) gold = 0.96 * fade(drop, 0, 0.28)
  const fit = fade(d, 8, 9.65) * (1 - fade(d, 19.6, 21.6))
  return [Math.sign(x) * (offset - k) * fit, gold]
}

// Design in cloth coordinates, before folds or animation. Repeat counts
// are integral around the circumference, so both ends meet at the seam.
function scallop(name, a) {
  return (name === 'Lune' ? 1.32 : 1.69) * cos(a * (name === 'Arden' ? 12 : 16))
}

function textile(name, base, hem) {
  const fabric = new Color(base)
  const tint = (color, weight) => fabric.clone().lerp(new Color(color), weight)
  const light = tint(0xffdeae, 0.24),
    dark = fabric.clone().multiplyScalar(0.43)
  const snow = tint(0xe7f9ff, 0.75),
    gold = tint(0xffbb5a, 0.72)
  if (name === 'Len') {
    // The silk inserts wrap over the shoulder and follow the waist tuck.
    // Keep clear of the three embroidered pins in the centre of the back.
    const ivory = new Color(0xffefcd)
    const border = new Color(0x124754)
    return (a, y) => {
      const side = abs(sin(a))
      const d = abs(side - 0.602 - 0.21 * fade(y, 27, 34))
      if (d < 0.112) return ivory
      if (d < 0.147) return gold
      if (d < 0.183) return border
      if (y < -3.7 || y > 32.6) return dark
      return fabric.clone().lerp(dark, 0.29 * fade(side, 0.73, 1))
    }
  }
  if (name === 'Mira') {
    // Two courses of linked diamonds under a scalloped yoke. All
    // three follow the same folds as the ribbed waist of her jumper.
    const amber = tint(0xf4a547, 0.81)
    const cream = tint(0xffdeb1, 0.73)
    return (a, y) => {
      const h = y + 3.3 * cos(a) ** 2
      const column = abs(cos(6 * a))
      if (abs(h - 29) < 0.65 || abs(h - 12) < 0.58) return amber
      if (h < 13 || h > 28) return fabric
      const diamond = column + abs(sin((h - 16.36) * 0.39))
      if (diamond < 0.4) return cream
      if (diamond < 0.78) return dark
      if (diamond < 1.07) return amber
      return diamond > 1.79 ? cream : fabric
    }
  }
  const motley = ['Vera', 'Ada', 'Oona', 'Petra', 'Lune', 'Selma']
  const plaid = ['Milo', 'Basil', 'Tom', 'Frank', 'Otto']
  const stripe = [
    'Lucian',
    'Signe',
    'Marcel',
    'Nadia',
    'Sylvie',
    'Raoul',
    'Ines',
    'Benji',
    'Kit',
    'Dell',
    'Kat',
    'Ivo',
  ]
  const blend = (a, b, t) => a.clone().lerp(b, t)
  const hemDesign = hem < -20 || (name === 'Lune' && hem === -14)
  const iceBlue = name === 'Lune' && new Color(0x71aac6)
  const velvet = name === 'Arden' && new Color(0x511832)
  const wine = name === 'Alba' && new Color(0x590f29)
  if (hemDesign)
    return (a, y, course) => {
      const d = y - hem
      const border = d - 6.8 + scallop(name, a)
      const thread = name === 'Lune' ? snow : gold
      const strength = Math.max(1 - fade(abs(border), 0.32, 0.64), 1 - fade(abs(border + 1.44), 0.14, 0.46))
      const ground = blend(dark, fabric, fade(border, -0.4, 0.36))
      if (velvet && d < 31) {
        // Leave wine-coloured velvet visible through the open goldwork.
        const inset = abs(d - 14.6) * 0.14 + abs(sin(3 * a)) * 2.2
        const dye = 0.76 * (1 - fade(d, 9, 28))
        ground.lerp(velvet, dye + (1 - dye) * (1 - fade(inset, 0.42, 1.52)))
      }
      if (wine && d < 32) {
        // Garnet at the turn of the hem. Eight pairs of leaves follow
        // alternate scallops and catch the light as the dancer turns.
        ground.lerp(wine, 0.82 * (1 - fade(d, 4, 31)))
        const stem = sin(4 * a)
        const width = abs(stem)
        const bud = abs(d - 18) / 2.4 + width * 5.2
        const leaf = abs(d - 11.6 - 5.6 * width) / 1.6 + abs(width - 0.35) * 2.85
        const stalk = (1 - fade(width, 0, 0.14)) * fade(d, 6, 8) * (1 - fade(d, 15.8, 18))
        const thread = Math.max(0.58 * stalk, 0.85 * (1 - fade(bud, 0.47, 1.17)), 0.67 * (1 - fade(leaf, 0.35, 1.08)))
        ground.lerp(gold, thread)
      }
      if (name === 'Lune') {
        // Eight pairs of pinions point up from the double line of the hem.
        // Cut the quills and the tiny drops into the same moving pleats.
        // Follow only part of the border's rise to keep the tips smooth.
        const rise = course - hem + 0.18 * (y - course)
        const wing = abs(sin(4 * a))
        const quill = abs(rise - 8.1 - 7.4 * wing) * 0.65 + abs(wing - 0.43) * 1.68
        const barb = abs(rise - 6.56 - 7.3 * wing) * 1.18 + abs(wing - 0.52) * 2.51
        const drop = abs(rise - 12.17) * 0.61 + wing * 3.65
        const bead = abs(rise - 9) * 0.7 + abs(cos(4 * a)) * 3.9
        const plume = Math.max(1 - fade(quill, 0.47, 1.2), 0.53 * (1 - fade(barb, 0.4, 1.06)))
        ground.lerp(iceBlue, plume * fade(border, 0.72, 1.62))
        const shaft = (1 - fade(wing, 0.015, 0.133)) * fade(rise, 6.8, 7.7) * (1 - fade(rise, 10.56, 11.2))
        ground.lerp(iceBlue, 0.56 * shaft)
        ground.lerp(snow, Math.max(0.67 * (1 - fade(drop, 0.38, 1.13)), 0.79 * (1 - fade(bead, 0.38, 1.18))))
        ground.lerp(iceBlue, 0.29 * (1 - fade(abs(border + 4.2), 0.24, 0.94)))
      }
      return blend(ground, thread, strength)
    }
  if (name === 'Edith') {
    // Small lozenges follow the yoke and the two rows of hem stitching.
    // Twelve repeats give each motif eight samples around the body.
    const rose = tint(0xf5a177, 0.42)
    const pearl = tint(0xffdeb1, 0.69)
    return (a, y) => {
      const band = abs(y - edithYoke(a))
      const stitch = abs(sin(6 * a))
      const diamond = band / 3.6 + stitch
      if (abs(band - 4.2) < 0.48 || abs(y - 0.8) < 0.44) return rose
      if (abs(band - 5.5) < 0.4 || abs(y - 2.24) < 0.39) return dark
      if (band < 3.64) {
        const thread = 1 - fade(abs(diamond - 0.81), 0.07, 0.33)
        return blend(dark, rose, thread).lerp(pearl, 1 - fade(diamond, 0.12, 0.42))
      }
      return base
    }
  }
  if (name === 'Leon') {
    // Repeat twelve lozenges across the folded yoke, with a narrow
    // ochre border matching the small stripe on each sleeve.
    const wool = tint(0xffe4b6, 0.83)
    const honey = tint(0xe9b87c, 0.86)
    return (a, y) => {
      const depth = y + 2.7 * cos(a) ** 2 - 26.1
      const d = abs(depth)
      const rib = 0.92 + 0.09 * cos(34 * a)
      // Eight knit columns per repeat. A straight diagonal leaves room
      // for the ochre stitch enclosed by each burgundy diamond.
      const repeat = 6 * a / Math.PI
      const column = abs(repeat - Math.round(repeat))
      const diamond = d + 5.16 * column
      const stitch = blend(dark, wool, fade(diamond, 1.94, 2.49))
      stitch.lerp(honey, 1 - fade(diamond, 0.37, 1.08))
      const stripe = blend(stitch, fabric, fade(d, 2.54, 2.99))
      stripe.lerp(honey, 0.88 * peak((depth + 4.01) / 0.44))
      stripe.lerp(honey, 0.59 * peak((depth - 3.78) / 0.42))
      // Ribbing gathers the hem into a deep waistband.
      const band = 1 - fade(y - hem, 3.66, 4.37)
      stripe.lerp(dark, band * (0.41 - 0.39 * cos(32 * a)))
      return stripe.multiplyScalar(rib)
    }
  }
  if (motley.includes(name))
    return (a, y) => {
      const phase = a
      const h = y + 3.3 * cos(a) ** 2
      const diamond = abs(cos(6 * a)) + abs(sin((h - 16) * 0.41))
      const trim = ['Lune', 'Oona'].includes(name) ? snow : gold
      if (name === 'Petra') {
        // Tonal cables around the apron. Both sides roll into shadow
        // without a bright stripe cutting across the sleeve head.
        const rib = 0.5 + 0.5 * cos(36 * a + 0.74 * sin(0.66 * h))
        const cable = peak((abs(sin(10 * a)) - 0.49 - 0.27 * sin(0.62 * h)) * 4.3)
        return tint(0xad5871, 0.18 * cable).multiplyScalar(0.76 + 0.31 * rib)
      } else if (name === 'Oona' || name === 'Ada') {
        if (name === 'Ada') {
          // Stitch Ada's teal bands into the wool so their wrinkles and
          // shoulder motion are shared all the way to the back hem.
          const position = abs(sin(a))
          const centre = 0.56 + 0.1 * cos(a) + 0.39 * fade(y, 26, 33)
          const d = abs(position - centre)
          if (d < 0.122 && y < 33.8) {
            if (d > 0.085) return 0x17373b
            if (d > 0.05) return 0x44817c
            return 0x255457
          }
        }
        const v = y - 17 - abs(sin(phase)) * 9
        return blend(
          blend(v > 0 ? dark : fabric, gold, 1 - fade(abs(v), 0.88, 1.46)),
          snow,
          1 - fade(abs(v + 2.51), 0.37, 0.78),
        )
      } else if (name === 'Selma') {
        if (cos(12 * a + abs(y - 13) * 0.48) > 0.93 && y > 8 && y < 24) return gold
      } else if (name === 'Lune') {
        const span = abs(sin(a))
        const wing = y - 16.45 - 9.1 * span ** 1.4
        const throat = fade(y, 26.3 + 4.2 * span, 28.6 + 3.1 * span)
        const bodice = blend(dark, fabric, fade(wing, -1.4, 0.34))
        bodice.lerp(snow, 0.6 * (1 - fade(abs(wing), 0.35, 1.26)))
        bodice.lerp(snow, 0.76 * (1 - fade(abs(wing + 2.33), 0.15, 0.83)))
        return bodice.lerp(dark, 0.65 * throat)
      } else {
        if (cos(phase) > 0.17 && h > 11 && h < 26 && diamond > 1.83) return trim
        if (abs(h - 12) < 0.57 || abs(h - 25) < 0.57) return light
      }
      return base
    }
  if (plaid.includes(name))
    return (a, y) => {
      const v = cos(8 * a),
        u = cos(y * 0.72)
      if (v > 0.96 || u > 0.979) return tint(0xfcb46c, 0.14)
      if (u < -0.25 && v < -0.25) return dark
      return v < -0.25 || u < -0.25 ? fabric.clone().multiplyScalar(0.77) : base
    }
  if (stripe.includes(name))
    return (a, y) => {
      if (name === 'Kit') return cos(y * 1.09) < -0.29 ? 0x2d5260 : base
      if (name === 'Sylvie') {
        if (y > 26.3 + 1.6 * cos(a)) return 0x162b43
        if (abs(y - 3.7) < 1.23) return 0x2e2226
        return cos(a * 16) > 0.91 ? 0x33536b : base
      }
      if (name === 'Benji') {
        if (y > 20 + 6 * cos(a)) return 0x204757
        return abs(y - 3) < 0.64 ? 0xc59759 : base
      }
      if (name === 'Dell') return y > 24 + 2 * cos(a) ? dark : base
      if (name === 'Marcel' && abs(y - 5) < 0.7) return gold
      return cos(a * 24) > 0.99 ? fabric.clone().multiplyScalar(0.7) : base
    }
  if (name === 'Maris') return (a, y) => blend(fabric, dark, fade(y - 1.5 * cos(2 * a), 22, 26))
  if (name === 'Nini') return (a, y) => blend(fabric, dark, fade(y + 1.42 * sin(6 * a), 19.9, 20.9))
  if (name === 'Gus') {
    const red = new Color(0xa43f26)
    const cream = tint(0xffecc0, 0.92)
    return (a, y, course) => {
      const w = course - 7
      if (w > 2.6) return fabric
      const sea = blend(red, fabric, fade(w, -1, 2))
      const line = Math.max(1 - fade(abs(w - 1.22), 0.55, 1.12), 1 - fade(abs(w + 1.38), 0.25, 0.87))
      sea.lerp(gold, line)
      return sea.lerp(cream, 1 - fade(abs(w + 3.36), 0.27, 0.92))
    }
  }
  if (name === 'Pearl' || name === 'Sora' || name === 'Fern')
    return (a, y) => (cos(a * 12 + y * 0.28) + cos(y * 0.89) > 1.79 ? light : base)
  if (name === 'Olaf') {
    const stripe = fabric.clone().multiplyScalar(0.71)
    const thread = tint(0xe7ad6b, 0.16)
    return (a, y) => {
      const u = cos(a * 8), v = cos(y * 0.73)
      if (u > 0.96 || v > 0.974) return thread
      if (u < -0.25 && v < -0.21) return dark
      return u < -0.25 || v < -0.21 ? stripe : base
    }
  }
  return () => base
}

export const isKnit = (name) =>
  ['Gus', 'Leon', 'Ada', 'Vera', 'Oona', 'Edith', 'Mira', 'Maris', 'Nini', 'Lune', 'Petra'].includes(name)

// Add rows before shaping the cloth. Keep original horizontal seams,
// and sample the old fold function in its original row coordinates.
export function garment(m, c, rows, detail, sculpt) {
  const name = m.parent.userData.profile
  // These panels have no fine knit motif. The wave on the swimming
  // jacket is sewn on separately, so preserve seam rows and thin the rest.
  const plain = name === 'Ines' || name === 'Maris'
  const grid = []
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i],
      count = Math.max(1, Math.ceil((b[0] - a[0]) / (plain ? (b[0] <= 0 ? 1.65 : 0.94) : 0.67)))
    for (let k = 0; k < count; k++) {
      const t = k / count
      grid.push([0, 1, 2, 3, 4].map((j) => lerp(a[j] ?? +(j === 4), b[j] ?? +(j === 4), t)).concat(i - 1 + t))
    }
  }
  const [y, w, d, z = 0, tone = 1] = rows.at(-1)
  grid.push([y, w, d, z, tone, rows.length - 1])
  const edge = rows[0][0]
  const lining = {
    Arden: 0xf2ab49,
    Alba: 0xffbd75,
    Lune: 0x96ddf9,
    Marcel: 0xffbe59,
    Kat: 0x6d2526,
    Signe: 0x0b1729,
  }[name]
  const knit = isKnit(name)
  const pleats = edge < -20 || (name === 'Lune' && edge === -14)
  // Concentrate rings along the design. Each loop through the hem
  // follows the scallop so its outlines stay smooth as the skirt turns.
  if (pleats) {
    for (const d of [4.72, 5.24, 5.72, 6.16, 6.44, 6.8, 7.16, 7.44]) {
      const i = grid.findIndex((row) => row[0] >= edge + d)
      const a = grid[i - 1],
        b = grid[i]
      if (b[0] - edge - d > 0.04 && edge + d - a[0] > 0.04)
        grid.splice(
          i,
          0,
          a.map((n, k) => lerp(n, b[k], (edge + d - a[0]) / (b[0] - a[0]))),
        )
    }
  }
  const cols = name === 'Arden' && pleats ? 6 * 24 : Math.max(pleats ? 144 : plain ? 68 : 96, detail)
  const silk = name === 'Arden' && pleats && new Color(0xffc76a)
  const pattern = textile(name, c, edge)
  const start = m.vertices.length
  // Bands are cut on the same folded surface. Retain its indices only
  // during construction, before final fitting and shoulder deformation.
  if (!m.bandSurface) m.bandSurface = { start, cols, grid }
  const fitted = !knit && !pleats && name !== 'Len'
  const uniform = ['Signe', 'Nadia', 'Sylvie', 'Ines', 'Marcel', 'Kat', 'Benji', 'Dell'].includes(name)
  m.grid(
    grid.length,
    cols,
    (r, i, a) => {
      const [h, width, depth, offset, value, order] = grid[r]
      let thread = 0
      if (silk && h - edge > 8 && h - edge < 25) {
        const [shift, weight] = stageWeave(i, h - edge)
        a += shift * (2 * Math.PI / cols)
        thread = weight
      }
      // Bend the rows with the waves so their edges follow the knit.
      const surf = name === 'Gus' ? -1.5 * sin(6 * a) * fade(h, -1, 3) * (1 - fade(h, 10, 14)) : 0
      const drift = pleats
        ? -scallop(name, a) *
          fade(h - edge, 1.1, 4.8) *
          (1 - fade(h - edge, 7.7, 12))
        : surf
      const flare = drift * (name === 'Lune' ? 0.48 : 0.29)
      const point = [(width - flare) * sin(a), h + drift, offset + (depth - flare) * cos(a), value]
      sculpt?.(point, a, order)
      const side = abs(sin(a)),
        front = cos(a)
      const stress = peak((h - 9) / 6.4) * (0.14 + 0.86 * side)
      const crease = h * 0.98 + 3 * sin(2 * a + 0.7) + 2.7 * sin(a - 0.42)
      const ribs = sin(a * 12 + h * 0.084 + sin(a * 4))
      const waist = (0.25 * sin(crease) - 0.19 * peak((sin(crease) - 0.85) * 4)) * stress
      const drape = pleats ? (0.87 * ribs + 0.25 * sin(a * 23)) * (1 - fade(h, edge, -1)) : 0
      const ripple = 0.24 * ribs * peak((h - edge) / 9) + 0.11 * sin(7 * a + 0.36 * h)
      const shoulder = fade(h, 25, 31) * (1 - fade(h, 31, 34)) * side ** 3
      const radius = (waist + ripple + drape) * (1 - 0.91 * peak((h - (name === 'Lune' ? 7 : 11)) / 2.6))
      point[0] += (radius + 1.16 * shoulder) * sin(a)
      // Paired folds radiate from the armhole. Keep them shallow at
      // centre front where the buttons and lapel edges are sewn down.
      const pull = h - 15.4 - 7.5 * side * side - 0.65 * sin(a)
      const reach = fade(front, 0.03, 0.47) * fade(side, 0.15, 0.7)
      const tuck = (u) => peak(u / 1.06) - 0.94 * peak((u + 0.99) / 0.72)
      const tension = reach * (tuck(pull) + 0.54 * tuck(pull - 3.7 + 1.2 * side))
      const relief = knit ? 0.37 : 0.23
      point[2] += radius * front + relief * tension
      point[1] += 0.67 * shoulder
      // A turned yoke and princess seams sculpt the back panels. Taper
      // the darts out before the waist so they don't run onto the skirt.
      const back = fade(-front, 0.03, 0.53)
      const dart = side - 0.54 + 0.09 * peak((h - 11) / 7)
      const yoke = h - (uniform ? 24.25 : 25.6) - 2.45 * side ** 2
      const join = fitted ? back * peak(dart / 0.047) * fade(h, 2, 9) * (1 - fade(yoke, -5, 0)) : 0
      const welt = fitted ? back * (peak((yoke - 0.59) / 0.48) - 0.79 * peak((yoke + 0.27) / 0.43)) : 0
      point[2] += 0.21 * join - 0.25 * welt
      const neck = fade(h, 27, 33) * peak(point[0] / 6.6)
      // Shading at armholes, hem turn, side seams and the back vent.
      const seam = i === cols / 4 || i === (3 * cols) / 4 || (!knit && i === cols / 2)
      const under = peak((h - 22) / 6.9) * side ** 6
      const trim = lining && (r === 1 || (pleats && r === 3))
      const band = knit && (h - edge < 2.44 || h > 32.1)
      if (name === 'Milo' && front > 0) point[2] += 2.37 * fade(-h, 0, 13) * front
      const shade =
        (seam ? 0.71 : 1) *
        (band ? 0.79 + 0.18 * cos(32 * a) : 1) *
        (0.99 -
          0.31 * under -
          0.25 * peak((h - edge - 1.42) / 0.54) +
          0.15 * stress * sin(crease) +
          0.14 * drape +
          0.28 * ripple +
          0.145 * tension)
      point[3] *= shade * (1 - 0.29 * neck - 0.36 * join + 0.3 * welt)
      const dye = trim ? lining : pattern(a, h + drift, h)
      return m.vertex(thread ? dye.lerp(silk, thread) : dye, ...point)
    },
    true,
    true,
  )
  if (!pleats || name === 'Arden' || name === 'Alba') embroidery(m, name, grid, cols, start, uniform)
}

// Sample the actual folded surface for raised thread. Coordinates are
// fractional back width and height above the waist, before fitting.
function embroidery(m, name, grid, cols, start, uniform) {
  const onBack = ([x, y, size = 1], lift = 0) => {
    const v = cols * (0.5 - Math.asin(x) / (2 * Math.PI))
    const j = Math.floor(v)
    const r = grid.findIndex((row) => row[0] >= y)
    const t = (y - grid[r - 1][0]) / (grid[r][0] - grid[r - 1][0])
    const at = (i, axis) => {
      const k = start + 3 * (i * cols + j) + axis
      return lerp(m.vertices[k], m.vertices[k + 3], v - j)
    }
    const coord = (axis) => lerp(at(r - 1, axis), at(r, axis), t)
    return [coord(0), coord(1), coord(2) - 0.1 - lift, size]
  }
  const stitch = (color, path, radius = 0.19) => {
    m.stroke(color, path.map((p) => onBack(p)), radius, [0, 0, 1], 0.72)
  }
  const gold = 0xe5b068,
    cream = 0xfbe9c2,
    ice = 0xa2d9f0
  const mirror = (color, p, w) => {
    stitch(color, p, w)
    stitch(
      color,
      p.map(([x, y, size]) => [-x, y, size]),
      w,
    )
  }
  if (name === 'Nini') {
    // Pick up the ball's sun and double breaker in her jersey. Follow
    // each folded column around the body, including the side seams.
    const wave = (height, width, dye) => {
      m.grid(3, cols, (row, i, a) => {
        const y = height - 1.42 * sin(6 * a) + (row - 1) * width
        const r = grid.findIndex(([h]) => h >= y)
        const t = (y - grid[r - 1][0]) / (grid[r][0] - grid[r - 1][0])
        const k = start + 3 * (r * cols + i)
        const at = (axis) => lerp(m.vertices[k - 3 * cols + axis], m.vertices[k + axis], t)
        const lift = row === 1 ? 0.21 : 0.13
        return m.vertex(dye, at(0) + lift * sin(a), at(1), at(2) + lift * cos(a), row === 0 ? 0.76 : 1)
      })
    }
    wave(20.4, 0.84, cream)
    wave(17.9, 0.56, 0x8ce4df)
    const colors = [0xd93718, 0xf15419, 0xffbb2c, 0xffdb55, 0xffeca0, 0xd66a1d]
    const disk = [0.01, 1.24, 1.64, 2.41]
    m.grid(6, 40, (r, i, a) => {
      const radius = disk[r] ?? ((i % 4 === 0 ? 3.98 : 2.54) + (r - 4) * 0.26)
      const x = -0.562 + 0.067 * radius * cos(a)
      const y = 25.98 + radius * sin(a)
      const [u, v, z] = onBack([x, y], 0.15)
      return m.vertex(colors[r], u, v, z)
    })
  }
  if (name === 'Frank') {
    // A pair of deep pleats under the shoulder yoke, caught into a
    // buttoned half belt so he can bring both arms up to the finder.
    const seam = [[0, 24.3], [0.27, 24.9], [0.56, 26], [0.81, 27, 0.83], [0.96, 27.9, 0.1]]
    mirror(0x373c31, seam, 0.34)
    mirror(0x9c936d, seam.map(([x, y, size]) => [x, y + 0.43, size]), 0.18)
    const folds = [[5.6, 0.47, 0.3], [9, 0.49, 0.67], [14, 0.52, 0.94], [20, 0.56, 1], [23, 0.59, 0.94], [26, 0.61, 0.58]]
    for (const side of [-1, 1]) {
      m.panel(0x5a644c, folds.map(([y, x, depth]) =>
        [[-0.19, 0.02, 0.84], [-0.054, 0.78, 1.19], [0, 1.05, 1.34], [0.037, 0.28, 0.37], [0.104, 0.19, 0.69], [0.16, 0.01, 1]]
          .map(([u, z, light]) => onBack([side * (x + u), y, light], z * depth))))
    }
    const across = Array.from({ length: 17 }, (_, i) => (i - 8) * 0.113)
    m.panel(0x656346, [[4, 0.08, 0.32], [4.36, 0.9, 0.65], [4.76, 0.93, 1.56], [5.07, 0.98, 0.77], [6.94, 1.05, 1.04], [7.31, 0.81, 1.95], [7.38, 0.1, 0.8]]
      .map(([y, z, light]) => across.map((x) => onBack([x, y + 1.24 * x * x, light], z))))
    for (const side of [-1, 1]) {
      const [x, y, z] = onBack([side * 0.61, 6.2], 1.08)
      m.oval(0x281c1a, x, y, z, 1.23, 1.28, 0.51, 0, 9)
      m.oval(0xbf9859, x, y, z - 0.44, 0.94, 0.93, 0.32, 0, 9)
      m.oval(0x423125, x, y, z - 0.68, 0.52, 0.48, 0.14, 0, 7)
    }
  }
  if (name === 'Len') {
    // A second line of silk just inside each broad insert.
    const piping = [[.404, -3.9], [.404, 1], [.404, 7], [.404, 13], [.404, 21], [.404, 27], [.516, 30.8], [.57, 32.2, .18]]
    mirror(cream, piping, .29)
    mirror(gold, [[0, 1.81, .15], [.17, 2.12], [.33, 3.54], [.4, 5.21, .15]], .22)
    mirror(gold, [[0, 29.5], [.16, 29.8], [.39, 30.52], [.56, 31.8, .16]], .32)
    // The gold arcs frame the raised pin badge from below.
    mirror(gold, [[0, 4.3], [0.14, 4.6], [0.27, 5.7], [0.39, 7.8, 0.25]], 0.32)
    mirror(cream, [[0.28, 8.8, 0.18], [0.35, 9.6], [0.392, 10.9, 0.21]], 0.26)
    mirror(gold, [[0.11, 24, 0.16], [0.22, 25.7], [0.25, 27.8, 0.15]], 0.28)
    mirror(cream, [[0.29, 23, 0.21], [0.36, 24.1], [0.41, 25.4, 0.14]], 0.22)
  } else if (uniform) {
    const thread = { Benji: cream, Dell: 0x7fa6ac, Kat: 0xca7355, Signe: 0xb79361 }[name] ?? gold
    stitch(
      thread,
      [-0.78, -0.61, -0.42, -0.21, 0, 0.21, 0.42, 0.61, 0.78].map((x) => [x, 24.91 + 2.45 * x * x]),
      0.143,
    )
    if (name === 'Benji') {
      for (let i = 0; i < 3; i++) {
        const y = 20.4 - 1.5 * i
        mirror(gold, [[0.36, y], [0.52 - i * 0.03, y + 0.3], [0.73 - i * 0.08, y + 1.19, 0.28]], 0.37)
      }
      stitch(
        cream,
        [
          [-0.32, 21],
          [0, 21],
          [0.32, 21],
          [0.32, 16],
          [0, 16],
          [-0.32, 16],
          [-0.32, 21],
        ],
        0.21,
      )
      mirror(
        cream,
        [
          [0, 18],
          [0.18, 19.7],
          [0.32, 21],
        ],
        0.23,
      )
    } else if (name === 'Sylvie') {
      mirror(gold, [[0, 22.87], [0.195,20], [0,17.13]],0.39)
      mirror(0xbe452e, [[0,21.46], [0.09,20], [0,18.54]],0.5)
      for(let j=0; j<3;j++){
        const y = 21.07 - 1.39*j
        mirror(gold,[[0.22,y], [0.39, y+0.22], [0.63-0.09*j, y+0.93,0.14]],0.34)
      }
      stitch(0x935539,[-0.91,-0.76,-0.55,-0.32,0,0.32,0.55,0.76,0.91].map(x=>[x,4.72]),0.26)
    } else if (name === 'Signe' || name === 'Ines') {
      stitch(
        thread,
        [
          [0, 22],
          [0, 16.5],
        ],
        0.28,
      )
      stitch(
        thread,
        [
          [-0.16, 20.6],
          [0, 20.6],
          [0.16, 20.6],
        ],
        0.21,
      )
      mirror(
        thread,
        [
          [0, 16.5],
          [0.21, 17.6],
          [0.33, 19, 0.2],
        ],
        0.3,
      )
    } else {
      mirror(
        thread,
        [
          [0, 22],
          [0.14, 20],
          [0, 18],
        ],
        0.23,
      )
      mirror(
        thread,
        [
          [0.17, 20],
          [0.34, 20.6],
          [0.52, 21.7, 0.1],
        ],
        0.28,
      )
      mirror(
        thread,
        [
          [0.14, 19],
          [0.27, 19.3],
          [0.41, 19.9, 0.1],
        ],
        0.18,
      )
    }
  }
  if (name === 'Oona') {
    // Work the sound levels in overlapping runs of thread. Catch the
    // folded fabric at every pass, including the high ridge at the spine.
    const bars = [1.7, 3, 2.2, 4.5, 6, 3.3, 1.6, 3.2, 1.7]
    bars.forEach((h, i) => {
      const x = (i - 4) * 0.087
      const path = Array.from({ length: 9 }, (_, j) => [
        x, 25.23 + (j - 4) * h * 0.144, j === 0 || j === 8 ? 0.63 : 1,
      ])
      stitch(i === 4 ? cream : gold, path, 0.37)
    })
    // Paired broadcast arcs in the two colours of the chevron.
    for (let j = 0; j < 2; j++) {
      const arc = Array.from({ length: 13 }, (_, i) => {
        const a = (i - 6) / 6
        return [0.44 + 0.102 * j + (0.11 + 0.038 * j) * cos(1.67 * a),
          25.74 + a * (2.26 + 0.98 * j), 1 - 0.64 * a ** 4]
      })
      mirror(j ? gold : cream, arc, 0.37)
    }
  }
  if (name === 'Lune') {
    for (let i = 0; i < 3; i++) {
      const y = 17.6 + 2.08 * i
      mirror(i === 2 ? cream : ice, [
        [0.025 + i * 0.14, y, 0.18], [0.24 + i * 0.14, y + 1.84, 0.76],
        [0.48 + i * 0.115, y + 3.94], [0.65 + i * 0.085, y + 5.88, 0.54],
        [0.8 + i * 0.054, y + 7.9, 0.12],
      ], 0.66)
    }
  }
  if (name === 'Lune' || name === 'Arden' || name === 'Alba') {
    const color = name === 'Lune' ? ice : gold
    const center = name === 'Lune' ? 25 : 22
    const count = { Lune: 6, Arden: 8, Alba: 12 }[name]
    for (let i = 0; i < count; i++) {
      const angle = (i * 2 * Math.PI) / count
      const ray = (r, a = 0, w = 1) => [r * 0.076 * sin(angle + a), center + r * cos(angle + a), w]
      stitch(color, [ray(0.65, 0, 0.3), ray(2.4), ray(4 + (i % 2) * 1.6, 0, 0.12)], 0.27)
      if (name === 'Lune') for (const s of [-1, 1]) stitch(cream, [ray(1.94), ray(3, s * 0.29, 0.2)], 0.16)
    }
  }
  if (name === 'Fern' || name === 'Pearl') {
    // Tied apron with two differently weighted tails.
    const ribbon = name === 'Fern' ? 0x894327 : cream
    if (name !== 'Pearl')
      mirror(
        ribbon,
        [
          [0.43, 28],
          [0.38, 24],
          [0.27, 18],
          [0.06, 9.6],
        ],
        0.97,
      )
    stitch(
      ribbon,
      [-0.97, -0.84, -0.6, -0.3, 0, 0.3, 0.6, 0.84, 0.97].map((x) => [x, 9.5 + x * x]),
      1.13,
    )
    // The laundress has a separate bow with two moving ties in hotel-work.js.
    if (name === 'Pearl') return
    mirror(
      ribbon,
      [
        [0, 9.5],
        [0.32, 11.4],
        [0.41, 10.4],
        [0.27, 9.2],
        [0, 9.45],
      ],
      0.64,
    )
    stitch(
      ribbon,
      [
        [0, 9.4],
        [-0.14, 7.1],
        [-0.26, 3.1],
      ],
      0.81,
    )
    stitch(
      ribbon,
      [
        [0, 9.4],
        [0.19, 7.6],
        [0.34, 5.1],
      ],
      0.73,
    )
  }
}
