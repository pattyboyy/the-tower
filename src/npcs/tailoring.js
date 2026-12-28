import { fabricFor } from './atelier.js'
import { cuts, isKnit } from './patterns.js'
import { Color, Vector3, Quaternion, MathUtils } from 'three'

const { sin, cos, PI } = Math
const down = new Vector3(0, -1, 0)
const tubeColumns = 28
const sleeveStripes = { Edith: 0xe3ac59, Lune: 0xb9eaff, Marcel: 0xf4bd62, Signe: 0xf4c573 }

// The shoulder facing tapers into the elbow patch. Both are dyed into
// the same sleeve grid, so the colours follow every fold as the arm bends.
function adaSleeve(base, distance, channel) {
  if (distance <= -7.4) {
    const edge = channel + Math.max(0, distance + 14) * .32
    if (edge < 3.5) return 0x216769
    if (edge < 3.9) return 0x8b9a79
    if (edge < 4.9) return 0xe7c38d
  } else if (distance < 6.42) {
    const edge = channel + Math.max(0, Math.abs(distance) - 2.1) * .72
    if (edge < 3.1) return 0x803d29
    if (edge < 4) return 0xb96232
  }
  return base
}

// Keep the gold cross threads narrow even on the longest panels.
// Interpolate between the existing cuts, leaving the cuff rings alone.
const studioChecks = [-17, -10, -1.5, 6.42]
const cooperChecks = [-17, -10, -3.1, 3.5, 9.5]
const travellerChecks = [-17, -10, 0, 9.5]
function checkRows(rows, checks) {
  for (const check of checks) {
    for (const d of [check - 0.68, check + 0.68]) {
      const i = rows.findIndex(([height]) => height > d)
      const [a, w, z] = rows[i - 1], [b, width, depth] = rows[i]
      const t = (d - a) / (b - a)
      rows.splice(i, 0, [d, MathUtils.lerp(w, width, t), MathUtils.lerp(z, depth, t)])
    }
  }
}

// Carry the jacket check around the bend and mirror the suede elbows.
function studioSleeve(base, distance, column, side) {
  const j = side < 0 ? tubeColumns - column : column
  const edge = Math.hypot((j - 11) / 4, (distance + 0.35) / 5.7)
  if (edge < 1.1) return edge < 0.85 ? 0x704732 : 0x4a3224
  if (distance > 10) return base
  const warp = j % 7 === 1
  const weft = studioChecks.includes(distance)
  if (warp && weft) return 0x94825f
  if (warp || weft) return 0x797450
  return j % 7 > 3 && (distance < -17 || (distance > -10 && distance < -1.5) || distance > 6.42)
    ? 0x39493b : base
}

// Cut the elbow patch on the outside of the same two-bone tube.
const cooperHide = new Color(0x572919)
const cooperBinding = new Color(0xb77b44)
const cooperEdge = new Color(0x382018)
const oiledHide = [0.53, 0, 0.21]
function cooperSleeve(upper, base, distance, column, side) {
  const j = side < 0 ? tubeColumns - column : column
  const edge = Math.hypot((j - 11) / 4.1, (distance + 0.35) / 5.63)
  upper.fabric = edge < 1.1 ? oiledHide : fabricFor('Olaf')
  if (edge < 1.1) {
    const binding = Math.max(0, 1 - Math.abs(edge - 0.79) * 5.3)
    return (edge < 0.79 ? cooperHide : cooperEdge).clone().lerp(cooperBinding, binding)
  }
  const warp = j % 7 === 2
  const weft = cooperChecks.includes(distance)
  if (warp && weft) return 0xb97c43
  if (weft) return 0x9f5633
  if (warp) return 0x974c2a
  return base
}

// Three repeats of the jacket check around each arm. Mirror the
// lengthwise threads across the shoulder seams.
function travellerSleeve(base, distance, column, side) {
  const warp = cos((column * side - 1) * 6 * PI / tubeColumns)
  const weft = cos(distance * 0.72)
  if (travellerChecks.includes(distance)) return warp > 0.92 ? 0xa87c53 : 0x92623f
  if (warp > 0.92) return 0x956642
  if (warp < -0.25 && weft < -0.25) return 0x563a29
  return warp < -0.25 || weft < -0.25 ? 0x694832 : base
}

// Four lozenges around the upper arm echo the turquoise bead on
// Mira's headband. The darker elbow patch faces away from the book.
function atlasSleeve(base, d, j, side) {
  const x = Math.abs((j + 3) % 7 - 3)
  const y = Math.abs(d + 14.5)
  if (y < 5.28) {
    if (y > 4.64) return 0xcd7734
    const diamond = 1.21 * x + y
    if (diamond < 0.65) return 0x358582
    if (diamond < 1.63) return 0xf0bd71
    if (diamond < 2.68) return 0x502225
    if (diamond < 3.72) return 0xcc7734
    if (x === 3 && y > 3.46) return 0xe8b16c
    return 0x873023
  }
  const edge = Math.hypot(j - (side > 0 ? 9 : 19), d * 0.86)
  if (edge < 3.3) return 0x5b3026
  if (edge < 4.14) return 0x945135
  return base
}

// Angular distance from the outseam, dye and relief. These extra samples
// keep both cream cords and the inset orange ribbon on the bending cloth.
const beachBraid = [
  [0, 0xff892e, 0.022],
  [0.075, 0xee6121, 0.018],
  [0.094, 0xc6652e, 0.015],
  [0.119, 0xffdc91, 0.019],
  [0.157, 0xf7dfa5, 0.018],
  [0.216, 0x384432, 0],
]
function braidAngle(offset, side) {
  const k = Math.abs(offset)
  const angle = beachBraid[k]?.[0] ?? (k - (beachBraid.length - 2)) * 2 * PI / tubeColumns
  return side * PI / 2 + Math.sign(offset) * angle
}

// One continuous piece of cloth over two bones. Rows near the hinge
// follow a rounded corner. Parallel transport keeps the weave from
// twisting when the forearm crosses the chest. Distances run from the
// elbow/knee, positive toward the hand/foot.
function tube(upper, lower, length, c, rows, width, bare = false, relative = false, side = 1) {
  const leg = upper.name === 'Thigh',
    name = (relative ? upper.parent.parent : upper.parent).userData.profile
  const style = cuts[name][3]
  const stripe = !leg && sleeveStripes[name]
  const swim = !leg && name === 'Maris'
  const petraKnit = !leg && name === 'Petra'
  const facing = !leg && name === 'Ada'
  const braid = leg && name === 'Gus'
  const legTape =
    leg && style === 'track' ? { Nini: 0xf6e2a2, Maris: 0xfffbdf, Oona: 0xffbd4b }[name] : null
  if (leg && style === 'boot') {
    const start = rows.findIndex(([d]) => d === 14)
    rows.splice(
      start,
      1,
      [12.7, 4.45, 4.8, -0.3, 0.66],
      [12.84, 4.96, 5.25, -0.3],
      [13.04, 5.02, 5.3, -0.3],
      [14, 5.04, 5.33, -0.3],
      [14.15, 4.79, 5.07, -0.3],
      [15.15, 4.71, 5, -0.21],
    )
  }
  if (leg && (style === 'track' || style === 'boot' || style === 'tights')) {
    // Gather into the uppers instead of letting a flared trouser hem
    // protrude from the sides of a high-top as the ankle flexes.
    rows.splice(
      rows.findIndex(([d]) => d === 17),
      6,
      [16.3, 4.27, 4.46, 0, 0.9],
      [16.78, 4.43, 4.59],
      [17.06, 3.88, 4.19, 0, 0.71],
      [17.29, 3.82, 4.11],
      [18.2, 3.49, 3.79],
      [19.6, 3, 3.42],
      [23.1, 2.74, 3.25, 0, 0.72],
    )
  }
  if (leg && name === 'Benji') {
    // The leather gaiter and its binding bend with the lower leg.
    // Bring the ankle inside the shoe below the rolled top.
    const hide = 0x512a20
    rows.splice(
      rows.findIndex(([d]) => d === 17), 6,
      [16.9, 4.36, 4.55],
      [17.6, 4.33, 4.55, 0, 0.8],
      [17.83, 4.02, 4.31, 0, 0.62],
      [17.94, 4.22, 4.53, 0, 0.91, hide],
      [18.31, 4.28, 4.58, 0, 1.18, 0xcb874b],
      [18.98, 4.28, 4.59, 0, 1.04, 0xcc874d],
      [19.17, 4.2, 4.48, 0, 0.8, hide],
      [19.58, 4.04, 4.31, 0, 0.9, hide],
      [21.31, 3.91, 4.13, 0, 1, hide],
      [22.36, 3.62, 3.94, 0, 1, 0x703719],
      [24.42, 3.21, 3.49, 0, 0.87, 0x703719],
      [25.4, 2.94, 3.21, 0, 0.84, 0x703719],
    )
  }
  if (leg && name === 'Pearl') {
    // Keep the turned hems clear of the clog straps. The reverse of
    // the work cloth is lighter, with the red selvedge on the outside.
    const reverse = 0x737785, stocking = 0xcdb58e
    rows.splice(
      rows.findIndex(([d]) => d === 14), 7,
      [11.9, 4.68, 5.1, -.29],
      [12.9, 4.26, 4.85, -.26, .68],
      [13.14, 4.74, 5.06, -.24, .83, reverse],
      [13.5, 4.81, 5.16, -.21, 1.21, reverse],
      [14.11, 4.8, 5.1, -.19, .88, reverse],
      [16.64, 4.71, 4.91, -.13, 1, reverse],
      [17.18, 4.66, 4.82, -.12, 1.13, reverse],
      [17.6, 4.47, 4.7, -.1, .66, reverse],
      [17.81, 3.18, 3.56, 0, .42, stocking],
      [18.44, 3.04, 3.42, 0, .78, stocking],
      [19.02, 2.9, 3.33, 0, .93, stocking],
      [19.27, 2.91, 3.34, 0, .97, 0xb3392d],
      [20, 2.94, 3.31, 0, .92, 0xb3392d],
      [20.22, 2.9, 3.28, 0, .94, stocking],
      [22.38, 2.86, 3.19, .17, .79, stocking],
      [24.98, 2.75, 3.02, .32, .66, stocking],
    )
  }
  if (leg && name === 'Selma') {
    // Ease the flare into a turned satin cuff above the toe of the court shoe.
    const satin = 0x103939, thread = 0xd69e4d
    rows.splice(
      rows.findIndex(([d]) => d === 17), rows.length,
      [16.7, 4.36, 4.59],
      [17.9, 4.57, 4.82],
      [18.85, 4.26, 4.47, 0, 0.65],
      [19.1, 4.78, 4.87, 0, 0.83, satin],
      [19.28, 4.84, 4.91, 0, 1.1, thread],
      [19.48, 4.83, 4.91, 0, 1, thread],
      [19.72, 4.83, 4.91, 0, 1, satin],
      [20.68, 4.85, 4.94, 0, 1, satin],
      [21.55, 4.9, 5, 0, 1, satin],
      [21.8, 4.91, 5, 0, 1, thread],
      [22, 4.91, 5, 0, 1, thread],
      [22.24, 4.79, 4.85, 0, 0.78, satin],
      [22.34, 3.72, 3.75, 0, 0.45, satin],
    )
  }
  if (leg && name === 'Kit') {
    // Show the lighter reverse of the denim on the turned-up hems.
    const cuff = 0x69858d
    rows.splice(
      rows.findIndex(([d]) => d === 17),
      6,
      [16.8, 4.42, 4.76, 0, 0.74],
      [17.1, 4.92, 5.13, 0, 0.75, cuff],
      [17.41, 4.98, 5.16, 0, 1.15, cuff],
      [19.9, 4.92, 5.14, 0, 0.98, cuff],
      [20.21, 4.95, 5.17, 0, 1.15, cuff],
      [20.84, 4.82, 5, 0, 0.73, cuff],
      [21.04, 3.44, 3.75, 0, 0.53],
      [23.22, 3.21, 3.38],
    )
  }
  if (leg && name === 'Lune') {
    // Taper the hidden ends of the tights into the hip sockets. A full
    // thigh here came up through the waistband during the tucked spin.
    for (const row of rows) {
      const fit = 0.46 + 0.54 * MathUtils.smoothstep(row[0], -18, -12)
      row[1] *= fit
      row[2] *= fit
    }
  }
  if (leg && name === 'Ivo') {
    // Taper into the hip socket under the short jacket as he twists into
    // the solo. Leave the crease and fullness below the hem intact.
    for (const row of rows) {
      const fit = 0.68 + 0.32 * MathUtils.smoothstep(row[0], -20, -12)
      row[1] *= fit
      row[2] *= fit
    }
  }
  const ankleEase = {
    dress: 0.069,
    straight: 0.094,
    flare: 0.234,
    taper: -0.154,
    tights: -0.28,
    boot: -0.115,
    track: -0.19,
  }[style]
  const slim = style === 'tights'
  if (braid) {
    // Bias-cut darts above and below the kneecap and a gathered ankle.
    rows.splice(rows.findIndex(([d]) => d === -6), 0, [-8.6, 5.16, 5.66], [-7.4, 5.08, 5.55])
    rows.splice(rows.findIndex(([d]) => d === 9), 0, [6.2, 4.52, 4.9], [7.3, 4.61, 5])
    rows.splice(rows.findIndex(([d]) => d === 14), 0, [11, 4.64, 5.15, -0.36], [12.7, 4.53, 5, -0.24])
    rows.splice(rows.findIndex(([d]) => d === 16.3), 0, [15.2, 4.44, 4.74, -0.08])
  }
  const cols = tubeColumns + (braid ? 2 * (beachBraid.length - 2) : 0),
    start = upper.vertices.length / 3
  const rest = []
  upper.grid(
    rows.length,
    cols,
    (i, j, a) => {
      const [distance, w, d, z = 0, tone = 1, colour = c] = rows[rows.length - i - 1]
      // Sweep the tapes over the front of each shoulder, back to
      // the outside seam at the elbow.
      if (swim) a -= side * 1.1 * (1 - MathUtils.smoothstep(distance, -13, 0))
      if (braid) a = braidAngle(j - cols / 2, side)
      const knee = Math.exp(-((distance / 6) ** 2))
      const ankle = MathUtils.smoothstep(distance, 8, 21)
      const crease = distance + 1.45 * sin(a + side) + 0.6 * cos(2 * a + 0.31 * distance)
      const compression = bare
        ? 0
        : (slim && leg ? 0.12 : 1) * (0.65 * knee + 0.94 * Math.exp(-(((distance - 18) / 3) ** 2)))
      let ripple = bare
        ? 0
        : 0.024 * sin(5 * a + distance * 0.13) +
          0.016 * cos(9 * a - distance * 0.24) +
          0.077 * compression * sin(crease)
      let yarn = 1
      const cord = braid ? beachBraid[Math.abs(j - cols / 2)] : null
      if (braid) {
        const u = distance + 2.6 * cos(a) - 0.43 * side
        const dart = Math.exp(-(((Math.abs(u) - 5.1) / 2.6) ** 2))
        const gather = Math.exp(-(((distance - 14) / 2.85) ** 2))
        const pinch = 0.089 * dart * sin(1.46 * Math.abs(u)) + 0.105 * gather * sin(1.72 * distance + 2.75 * cos(a))
        // Ease each fold into the taut front of the knee and under the braid.
        const ease = cord ? 0.18 : 0.66 - 0.31 * cos(a)
        ripple += ease * pinch + (cord?.[2] ?? 0)
        yarn += (cord ? 1.6 : 6.4) * pinch
      }
      const pull = distance + 11.2 + 2.6 * sin(a * 2) + 0.85 * side * cos(a)
      const pucker = leg || bare ? 0 : 0.052 * Math.sin(pull) * Math.exp(-0.063 * pull * pull)
      const fold = leg && ['dress', 'straight', 'flare'].includes(style) && (j === 0 || j === cols / 2)
      const widthScale = leg ? 1 + ankleEase * ankle - (slim ? 0.085 : 0.015) * knee : 1
      const cap = leg || bare ? 0 : 1 - MathUtils.smoothstep(distance, -23.3, -17)
      const x = w * width * sin(a) * (1 + ripple + pucker) * widthScale - side * cap * 2.46,
        depth = z + d * cos(a) * (1 + ripple + pucker + (fold ? 0.085 : 0)) * widthScale
      const seam = !bare && (braid ? j === 0 : j === 7 || j === 21) ? 0.65 : 1
      const tape = legTape && j === (side < 0 ? 21 : 7)
      const leather = leg && style === 'boot' && distance > 12.7
      const trim = stripe && ((distance > 10.6 && distance < 11.68) || (distance > 12.52 && distance < 14))
      let cloth = trim ? stripe : leather ? (distance >= 13 && distance <= 14 ? 0x996439 : 0x362637) : colour
      // Pair the ivory stripes on the tracksuit sleeve. Keep the
      // blue seam between them as the elbow bends to bring up the goggles.
      if (swim && distance < 14) {
        const channel = Math.abs(j - (side < 0 ? 21 : 7))
        if (channel === 1) cloth = 0xffefcb
        if (channel === 2) cloth = 0xc4b79d
      }
      if (!leg && name === 'Mira') cloth = atlasSleeve(cloth, distance, j, side)
      if (!leg && name === 'Milo') cloth = travellerSleeve(cloth, distance, j, side)
      if (!leg && name === 'Frank') cloth = studioSleeve(cloth, distance, j, side)
      if (!leg && name === 'Olaf') cloth = cooperSleeve(upper, cloth, distance, j, side)
      if (!leg && name === 'Edith' && distance >= -15.43 && distance <= -9.35) {
        const x = Math.abs((j + 3) % 7 - 3)
        const dy = Math.abs(distance + 12.39)
        if (x === 0 && dy < 0.5) cloth = 0xffdba2
        else if (Math.abs(x * 0.91 + dy - 2.41) < 0.58) cloth = 0xd99c75
        else cloth = 0x411f32
      }
      if (leg && name === 'Selma') {
        // Carry the darker side braid continuously over the bent knee.
        const offset = Math.abs(j - (side < 0 ? 21 : 7))
        if (distance < 19) {
          if (offset === 0) cloth = 0x408575
          if (offset === 1) cloth = 0x113e3d
          yarn *= 1 + 0.27 * cos(6 * a) + 0.35 * compression * sin(crease + 0.66)
          if (fold) yarn *= 1.54
        } else if (distance === 20.68 && offset % 4 === 0) cloth = 0xddae68
      }
      // The satin braid follows the outside seam. The pressed line in
      // the wool breaks over the knee and into the folds above the shoe.
      if (leg && name === 'Torsten') {
        const outside = Math.abs(j - (side < 0 ? 21 : 7))
        upper.fabric = outside === 0 ? [0.31, 0, 0.41] : null
        const press = (1 - knee) * (1 - MathUtils.smoothstep(distance, 14, 20))
        if (outside === 0) cloth = 0x5e5262
        else if (outside === 1) cloth = 0x15141f
        else {
          cloth = 0x272837
          if (fold) yarn *= 1 + 1.9 * press
          if (j === (side < 0 ? 27 : 1)) yarn *= 1 - 0.48 * press
          yarn *= 1 + 0.44 * compression * sin(crease + 0.52)
          if (distance === 22.8) yarn *= 1.42
        }
      }
      if (leg && name === 'Pearl') {
        if (distance >= 13.14 && distance <= 17.6) {
          const offset = Math.abs(j - (side < 0 ? 21 : 7))
          if (offset === 0) cloth = 0xaf3424
          if (offset === 1) cloth = 0xffdda6
        }
        if (distance > 17.6) yarn *= j % 2 ? .81 : 1.09
      }
      if (petraKnit) {
        const row = distance + 0.64 * cos(2 * a) + side * 0.35 * sin(a)
        const band = cos((row + 16.83) * 0.91)
        const stitch = cos(12 * a + 0.87 * sin(1.56 * row))
        cloth = band > 0.42 ? 0x793852 : band < -0.26 ? 0x431a34 : 0x60243e
        yarn = 1 + 0.18 * stitch
      }
      if (facing) cloth = adaSleeve(cloth, distance, Math.abs(j - (side < 0 ? 21 : 7)))
      const light = leg ? 1 - 0.18 * knee * Math.max(0, -cos(a)) : 1 - 0.28 * Math.max(0, -side * sin(a))
      rest.push(x, depth)
      return upper.vertex(
        tape ? legTape : cord?.[1] ?? cloth,
        x,
        -length - distance,
        depth,
        tone * yarn * (tape ? 1 : seam) * light * (1 + (ripple + pucker) * 3.14 + (fold ? 0.19 : 0)),
      )
    },
    true,
    true,
  )
  const delta = new Quaternion(),
    bend = new Quaternion(),
    tangent = new Vector3(),
    end = new Vector3(),
    v = new Vector3()
  // A ridge forms inside the joint as cloth bunches. Store the bias
  // of the folds in pattern space so the ridges follow a turned elbow.
  const gathers = new Float32Array(rows.length * cols)
  if (!bare && !(slim && leg)) {
    for (let i = 0; i < rows.length; i++) {
      const distance = rows[rows.length - 1 - i][0]
      if (Math.abs(distance) > 9) continue
      for (let j = 0; j < cols; j++) {
        const a = braid ? braidAngle(j - cols / 2, side) : (2 * PI * j) / cols
        const u = distance + 1.3 * sin(a + side * 0.54) + 0.43 * cos(3 * a)
        gathers[i * cols + j] = 0.109 * cos(1.45 * u + 0.3) * Math.exp(-0.026 * distance * distance)
      }
    }
  }
  const dirs = rows.map(() => new Quaternion())
  const centers = rows.map(() => new Vector3())
  // There are separate normal islands on the end caps.
  return () => {
    const geo = upper.geometry,
      pos = geo.attributes.position
    if (relative) delta.copy(lower.quaternion)
    else delta.copy(upper.quaternion).invert().multiply(lower.quaternion)
    end.copy(down).applyQuaternion(delta)
    bend.setFromUnitVectors(down, end)
    const flex = MathUtils.smoothstep(1 + end.y, 0.02, 1.3)
    // The cuffs roll outwards as Marit brings both hands to her temples.
    // Ease that twist through the sleeve and leave the shoulder anchored.
    const roll = swim ? side * 1.38 * MathUtils.smoothstep(side * end.x, -0.22, 0.42) : 0
    const r = 6.4
    for (let i = 0; i < rows.length; i++) {
      const s = rows[rows.length - i - 1][0],
        q = dirs[i],
        center = centers[i]
      if (s <= -r) {
        center.copy(down).multiplyScalar(s)
        q.identity()
      } else if (s >= r) {
        center.copy(end).multiplyScalar(s * lower.scale.y)
        q.copy(bend)
      } else {
        const u = 0.5 + (0.5 * s) / r
        center
          .copy(down)
          .multiplyScalar(-r * (1 - u) ** 2)
          .addScaledVector(end, r * u * u)
        tangent.copy(down).lerp(end, u).normalize()
        q.setFromUnitVectors(down, tangent)
      }
      if (roll && s > -12) {
        const angle = roll * MathUtils.smoothstep(s, -12, 5)
        q.multiply(delta.setFromAxisAngle(down, -angle))
      }
      for (let j = 0; j < cols; j++) {
        const k = i * cols + j
        const x = rest[2 * k],
          z = rest[2 * k + 1]
        const inside = MathUtils.clamp(0.48 + 0.135 * (x * end.x + z * end.z), 0, 1)
        const scale = 1 + flex * gathers[k] * inside
        v.set(x * scale, 0, z * scale)
          .applyQuaternion(q)
          .add(center)
        v.y = v.y / upper.scale.y - length
        pos.setXYZ(start + k, v.x, v.y, v.z)
        if (!i || i === rows.length - 1)
          pos.setXYZ(start + rows.length * cols + (i ? cols : 0) + j, v.x, v.y, v.z)
      }
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
    geo.boundingSphere = null
  }
}
export function slacks(thigh, calf, c, width, side) {
  return tube(
    thigh,
    calf,
    24.9,
    c,
    [
      [-28, 1.4, 2, 0, 0.54],
      [-25, 4.43, 5.4, 0, 0.62],
      [-21, 5.25, 5.85, 0, 0.74],
      [-16, 5.56, 6.27, 0, 0.91],
      [-11, 5.34, 5.97],
      [-6, 4.92, 5.26, 0.2],
      [-4, 4.99, 5.39, 0.32],
      [-3.16, 4.7, 4.96, 0.36, 0.82],
      [-1.6, 4.78, 5, 0.55],
      [0, 4.72, 4.95, 0.58],
      [1.9, 4.6, 4.89, 0.43],
      [3.6, 4.41, 4.61, 0.22, 0.93],
      [5, 4.44, 4.85, 0.13],
      [9, 4.67, 5.21, -0.44],
      [14, 4.51, 4.96, -0.16],
      [17, 4.4, 4.64, 0, 0.93],
      [18.4, 4.7, 4.9],
      [19.6, 4.38, 4.56, 0, 0.79],
      [21.6, 4.83, 4.95],
      [22.8, 4.87, 4.97],
      [23.22, 4.69, 4.87, 0, 0.77],
    ],
    width,
    false,
    false,
    side,
  )
}
// Sample the unbent shoulder before the sleeve is sealed. Its first grid
// runs from cuff to cap. Follow both the woven ripples and the inward taper.
export function shoulderPoint(upper, drop, angle) {
  const v = upper.vertices
  const stride = tubeColumns * 3
  let row = 0
  while (v[row + stride + 1] < -drop) row += stride
  const f = MathUtils.inverseLerp(v[row + 1], v[row + stride + 1], -drop)
  const u = MathUtils.euclideanModulo(angle / (2 * PI), 1) * tubeColumns
  const j = Math.floor(u)
  const column = (index, axis) => {
    const k = row + index * 3 + axis
    return MathUtils.lerp(v[k], v[k + stride], f)
  }
  const sample = axis => MathUtils.lerp(column(j, axis), column((j + 1) % tubeColumns, axis), u - j)
  return [sample(0), -drop, sample(2)]
}

export function sleeve(upper, lower, s, o, relative = false) {
  const { short, build: b = 1, skin, shirt, trim = shirt } = o
  const name = (relative ? upper.parent.parent : upper.parent).userData.profile
  const knit = isKnit(name)
  const bands = {
    Lune: 0x448ab3,
    Nadia: 0xe6ad55,
    Ines: 0xf5c669,
    Marcel: 0xf0c766,
    Signe: 0xf6c368,
    Sylvie: 0xe0a86b,
    Kat: 0xe0ba72,
    Benji: 0xdea953,
    Dell: 0xf3c174,
    Oona: 0xe99c50,
    Petra: 0xf2eee1,
    Vera: 0xe9b665,
    Mira: 0xe4b184,
    Leon: 0xe5c084,
    Edith: 0xe9bf95,
  }
  const braid = bands[name]
  // Evenly spaced ribs cut into the turned cuff. Woven coats use
  // a flat facing with a pressed edge and a recessed button instead.
  function facing(v, a) {
    if (name === 'Lune') {
      // Eight shells echo the skirt. Keep the bound edge straight.
      const shell = 0.5 + 0.5 * cos(8 * a)
      const flare = MathUtils.smoothstep(-v[1], 15.1, 16.85)
      v[1] -= 0.73 * shell * flare
      v[0] *= 1 + flare * (0.025 + 0.07 * shell)
      v[2] *= 1 + flare * (0.025 + 0.07 * shell)
      v[3] *= 1 + flare * (0.33 * shell - 0.19)
      return
    }
    const rib = cos(18 * a)
    const r = knit ? 1 + 0.025 * rib : 1 + 0.009 * cos(6 * a)
    v[0] *= r
    v[2] *= r
    v[3] *= knit ? 0.92 + 0.19 * rib : 1
  }
  upper.fabric = lower.fabric = fabricFor(name)
  const rows = short
    ? [
        [-12, 3.54, 3.75, 0, 0.73],
        [-8, 3.63, 3.88],
        [-5, 3.42, 3.45],
        [-3, 3.18, 3.21],
        [-1.5, 3.11, 3.09],
        [0, 3.04, 3.17],
        [1.7, 3.22, 3.31],
        [3.4, 3.34, 3.52],
        [6, 3.43, 3.61],
        [9, 3.22, 3.34],
        [14, 2.43, 2.61],
        [17, 1.96, 2.25],
        [20.3, 1.79, 2.23],
      ]
    : [
        [-24.2, 1.2, 1.84],
        [-23.5, 3.08, 3.65],
        [-22, 4.39, 4.96],
        [-20, 4.73, 5.25],
        [-17, 4.79, 5.24],
        [-13, 4.46, 4.81],
        [-10, 4.2, 4.44],
        [-7.4, 4.03, 4.33],
        [-5.5, 4.24, 4.49],
        [-4.37, 3.77, 4.02, 0, 0.81],
        [-3.1, 3.97, 4.27],
        [-1.5, 3.91, 4.14],
        [0, 3.83, 4.04],
        [1.7, 3.77, 3.99],
        [3.5, 3.83, 4.08],
        [5, 3.71, 3.92, 0, 0.87],
        [6.42, 3.96, 4.14],
        [9.5, 3.69, 3.92],
        [13, 3.34, 3.59],
        [14.4, 3.42, 3.6],
        [16.48, 3.16, 3.39, 0, 0.78],
      ]
  if (short && o.sleeveCap) {
    o.sleeveCap(upper, s, skin)
  } else if (short) {
    // The sleeve hangs from the shoulder seam and narrows to the hem
    // instead of standing off the arm. Soft folds fall from the cap.
    upper.loft(
      shirt,
      [
        [-13, 4.22 * b, 4.5],
        [-11, 4.3 * b, 4.6],
        [-8.6, 4.38 * b, 4.72, 0, 0.9],
        [-6, 4.62 * b, 5.02],
        [-2, 4.94 * b, 5.34],
        [1.26, 4.7 * b, 5.08],
        [3.16, 3.92 * b, 4.41, 0, 1, -s * 1.37],
        [4.32, 2.03, 2.41, 0, 1, -s * 2.56],
      ],
      28,
      (v, a) => {
        const hang = MathUtils.smoothstep(-v[1], -2, 12)
        const drape = 1 + hang * (0.03 * cos(4 * a + s) + 0.018 * sin(7 * a))
        v[0] *= drape
        v[2] *= drape
        v[3] *= 1 + hang * (0.1 * cos(4 * a + s) + 0.05 * sin(7 * a))
      },
    )
    upper.loft(
      trim,
      [
        [-13.3, 4.36 * b, 4.6, 0, 0.76],
        [-13, 4.5 * b, 4.72],
        [-11.63, 4.56 * b, 4.82],
        [-11.31, 4.46 * b, 4.7],
      ],
      56,
      facing,
    )
    upper.loft(
      braid ?? shirt,
      [
        [-12.98, 4.55 * b, 4.82],
        [-12.68, 4.57 * b, 4.85, 0, 1.16],
      ],
      56,
      facing,
    )
    upper.fabric = null
  } else {
    if (name === 'Nadia') {
      // The turnback opens into paired wings above the brass cuff button.
      // Bring the gold edge up with each point, leaving a dark notch between.
      const bands = [
        [-17.45, 3.26, 3.61, 0x71402c, 0],
        [-17.06, 3.5, 3.75, 0xffd887, 0],
        [-16.68, 3.52, 3.79, braid, 0],
        [-16.5, 3.53, 3.8, 0x552431, 0],
        [-15.07, 3.59, 3.87, 0x652738, 0],
        [-14.72, 3.64, 3.89, 0x5a1d29, 0.23],
        [-14.59, 3.68, 3.96, braid, 0.26],
        [-14.24, 3.68, 3.96, 0xecad61, 0.31],
        [-14.07, 3.65, 3.93, 0x792536, 0.34],
        [-13.19, 3.71, 3.99, 0x712735, 0.91],
        [-13.02, 3.77, 4.05, braid, 1],
        [-12.55, 3.77, 4.05, 0xfad487, 1],
        [-12.34, 3.49, 3.74, 0x67352b, 1],
      ]
      lower.grid(bands.length, 48, (i, j, a) => {
        const [y, w, d, colour, rise] = bands[i]
        const wing = 2.21 * Math.abs(sin(2 * a))
        return lower.vertex(colour, w * b * sin(a), y + rise * wing, d * cos(a), 0.95 + 0.13 * cos(8 * a))
      }, true, true)
    } else if (name === 'Vera') {
      // Weave the film strip into the cuff so the gold dividers stay
      // evenly spaced as she turns the key in the projector light.
      const bands = [
        [-17.45, 3.26, 3.61, 0x803523],
        [-17.08, 3.48, 3.76, trim],
        [-16.81, 3.53, 3.82, 0xffe7a1],
        [-16.46, 3.56, 3.86, braid],
        [-16.29, 3.52, 3.81, 0x701b24],
        [-15.27, 3.57, 3.86, 0x91212b],
        [-15.12, 3.64, 3.92, braid],
        [-14.76, 3.64, 3.92, 0xffe19a],
        [-14.42, 3.44, 3.74, 0x9e452a],
      ]
      lower.grid(bands.length, 64, (i, j, a) => {
        const [y, w, d, colour] = bands[i]
        const divider = (i === 4 || i === 5) && j % 4 === 0
        return lower.vertex(divider ? braid : colour, w * b * sin(a), y, d * cos(a), 0.96 + 0.12 * cos(8 * a))
      }, true, true)
    } else {
      lower.loft(
        trim,
        [
          [-17.45, 3.26 * b, 3.61, 0, 0.72],
          [-17.12, 3.47 * b, 3.74],
          [-16.89, 3.48 * b, 3.75, 0, 1.16],
          [-16.69, 3.46 * b, 3.73, 0, 0.84],
          [-14.78, 3.58 * b, 3.81],
          [-14.42, 3.44 * b, 3.74, 0, 0.79],
        ],
        56,
        facing,
      )
      if (braid)
        lower.loft(
          braid,
          [
            [-15.15, 3.61 * b, 3.87],
            [-14.78, 3.64 * b, 3.89],
          ],
          56,
          facing,
        )
    }
    lower.fabric = null
    lower.loft(0xffe4bf, [
      [-18.03, 2.81 * b, 3.04],
      [-16.9, 2.91 * b, 3.19],
    ])
    if (!knit) {
      lower.oval(trim, s * 3.48 * b, -15.91, 0, 0.23, 0.76, 1.06)
      lower.oval(o.button ?? 0xc78e51, s * 3.68 * b, -15.91, 0, 0.29, 0.53, 0.54)
      for (const z of [-0.16, 0.16])
        lower.oval(0x58372c, s * (3.68 * b + 0.278), -15.91, z, 0.043, 0.082, 0.081, 0, 6)
    }
    if (!relative)
      lower.loft(skin, [
        [-20.31, 1.74, 2.26],
        [-16.63, 2.05, 2.42, 0, 0.67],
      ])
  }
  if (name === 'Edith') {
    // Mirror the four knitted diamonds around the sleeve above the elbow.
    rows.splice(rows.findIndex(([d]) => d === -13), 2,
      [-16.3, 4.78, 5.24], [-15.88, 4.79, 5.23, 0, 1, 0xcc8f70],
      [-15.43, 4.7, 5.11], [-14.57, 4.64, 5], [-13.48, 4.51, 4.88],
      [-12.39, 4.41, 4.75], [-11.3, 4.31, 4.62], [-10.21, 4.21, 4.46],
      [-9.35, 4.16, 4.42], [-8.9, 4.19, 4.46, 0, 1, 0xcc8f70], [-8.48, 4.11, 4.38])
  }
  if (name === 'Mira') {
    rows.splice(0, 7,
      [-24.6, 1.21, 1.9], [-23.7, 3.34, 3.8], [-22.4, 4.6, 5.18], [-20.12, 5.02, 5.37],
      ...[-5.25, -4.72, -4.38, -3.5, -2.49, -1.35, -0.61, 0, 0.61, 1.35, 2.49, 3.5, 4.38, 4.72, 5.25].map((row) => [
        row - 14.5, 4.72 - row * 0.06, 5.07 - row * 0.07,
      ]),
      [-8.94, 4.21, 4.49])
  }
  if (name === 'Petra') {
    // Round the outer shoulder under the apron strap. A broad repeat of
    // plum and burgundy follows the bent arm down to the ribbed cuff.
    rows.splice(0, 5,
      [-24.83, 0.84, 1.25], [-24.41, 2.71, 3.13], [-23.37, 4.24, 4.74],
      [-21.6, 4.71, 5.11], [-20.15, 5.01, 5.37], [-17, 4.98, 5.32])
    checkRows(rows, [-18.45, -14.91, -11.45, -8.69, -2.36, 4.2, 7.93, 11.26])
  }
  if (name === 'Frank') checkRows(rows, studioChecks)
  if (name === 'Olaf') checkRows(rows, cooperChecks)
  if (name === 'Milo') checkRows(rows, travellerChecks)
  if (name === 'Leon') {
    // Keep both rings on the gathered wool. The broad band crosses the
    // bicep, with one fine row of ochre towards the elbow.
    const cream = 0xf5cfa3, ochre = 0xe9b87c
    rows.splice(rows.findIndex(([d]) => d === -10), 1,
      [-12.69, 4.45, 4.78], [-12.44, 4.49, 4.8, 0, 0.86, cream],
      [-11.88, 4.45, 4.75, 0, 1, cream], [-10.54, 4.33, 4.59, 0, 1, cream],
      [-9.8, 4.21, 4.45, 0, 0.93, cream], [-9.58, 4.18, 4.42],
      [-8.86, 4.13, 4.39], [-8.65, 4.16, 4.42, 0, 1, ochre],
      [-8.15, 4.12, 4.4, 0, 1, ochre], [-7.94, 4.06, 4.35])
  }
  if (short && name === 'Tom') {
    // Warm the elbow, then taper the muscle belly into the two bones
    // above the slim wrist. The watchband sits between 14.5 and 16.5.
    const elbow = rows.findIndex(([d]) => d === -3)
    rows.splice(elbow, rows.length - elbow - 1,
      [-3, 3.18, 3.21], [-1.5, 3.11, 3.18, -0.11, 0.94, 0xc38563],
      [0, 3.08, 3.27, -0.19, 0.95, 0xc47e5a], [1.4, 3.14, 3.33, -0.11, 0.96, 0xcd8861],
      [3.15, 3.32, 3.62], [5.1, 3.49, 3.72, 0.09, 1.03],
      [7.23, 3.36, 3.49, 0.14], [9.4, 3.05, 3.21, 0.13],
      [12, 2.59, 2.88, 0.07], [14, 2.28, 2.5], [16, 2, 2.24],
      [17.36, 2.12, 2.42], [17.94, 2.01, 2.29, 0, 0.92], [18.7, 1.86, 2.18])
  }
  // Dye the bands into the sleeve so bends cannot expose a gap at the wrist.
  if (sleeveStripes[name]) {
    rows.splice(rows.findIndex(([d]) => d === 13), 1,
      [10.6, 3.56, 3.81], [10.81, 3.63, 3.85], [11.51, 3.61, 3.8],
      [11.68, 3.51, 3.72], [12.52, 3.45, 3.67], [12.72, 3.52, 3.72],
      [13.84, 3.49, 3.71], [14, 3.38, 3.61])
  }
  if (name === 'Lucian' || name === 'Frank') {
    // Catch the light on the outer edge of each woven band.
    const braid = name === 'Frank' ? 0xd4b995 : 0xe5a54a
    const thread = name === 'Frank' ? 0xfff3db : 0xffdb89
    rows.splice(-3, 1,
      [11.54, 3.49, 3.73], [11.69, 3.57, 3.78, 0, 0.92, braid],
      [12.21, 3.55, 3.75, 0, 1, thread], [12.35, 3.44, 3.67],
      [13.12, 3.37, 3.6], [13.26, 3.46, 3.67, 0, 0.92, braid],
      [13.92, 3.42, 3.6, 0, 1, thread], [14.04, 3.32, 3.48])
  }
  if (name === 'Nadia') {
    rows.splice(-3, 3, [11, 3.43, 3.55], [12.75, 3.24, 3.32], [16.48, 2.86, 2.85, 0, 0.78])
  }
  if (name === 'Lucian' || name === 'Frank' || name === 'Vera' || name === 'Lune') {
    // The rigid cuff turns with the wrist. Round off the cloth below
    // the facing so even a quarter turn keeps it inside the trim.
    rows.splice(-2, 2, [14.27, 3.17, 2.99], [14.55, 3.04, 2.85], [16.48, 2.88, 2.71, 0, 0.78])
  }
  const bend = tube(upper, lower, relative ? 18 : 19.7, short ? skin : shirt, rows, b, short, relative, s)
  upper.fabric = lower.fabric = null
  return bend
}
export function fingers(hand, skin, s) {
  const joints = (hand.userData.digits = [])
  const tips = (hand.userData.tips = [])
  hand.loft(skin, [
    [-2.14, 1.32, 2.16],
    [-1.18, 1.62, 2.63],
    [0.36, 1.78, 2.75],
    [1.65, 1.69, 2.53],
    [3.16, 1.52, 2.12],
    // Both the parcel lift and the telephone grip expose the heel of
    // the hand beyond the cuff. Round it off in the same loft.
    ...(hand.parent?.userData.profile === 'Benji' || (s > 0 && hand.parent?.userData.profile === 'Marcel')
      ? [[3.52, 1.41, 1.97], [3.86, 1.14, 1.65], [4.15, 0.71, 1.07], [4.26, 0.25, 0.36]]
      : []),
  ])
  const crease = new Color(skin).multiplyScalar(0.63)
  const nail = new Color(skin).lerp(new Color(0xffc1a2), 0.3)
  for (let i = 0; i < 4; i++) {
    joints.push(hand.vertices.length / 3)
    const z = (i - 1.5) * 1.19,
      l = [2.48, 3.09, 3.48, 3.19][i]
    const curl = 0.115 + 0.04 * (3 - i)
    hand.stroke(
      skin,
      [
        [s * 1.29, 1.73, z * 0.69, 0.15],
        [s * (1.79 - 0.18 * Math.abs(z)), 0.13, z * 0.87],
        [s * 1.31, -1.46, z, 0.1],
      ],
      0.164,
    )
    hand.oval(
      nail,
      -s * 1.71 * curl,
      -2.46 - l + curl * 0.63,
      z,
      0.43,
      0.181,
      0.33,
      -s * (0.48 - 0.24 * curl),
      8,
    )
    hand.stroke(
      crease,
      [
        [s * 0.24, -2.72, z - 0.56, 0.08],
        [s * 0.69, -2.69, z],
        [s * 0.24, -2.72, z + 0.56, 0.08],
      ],
      0.063,
    )
    hand.stroke(
      skin,
      [
        [s * 0.34, -0.79, z],
        [s * 0.29, -2.21, z * 1.05, 0.99],
        [-s * 0.59 * curl, -2.08 - 0.56 * l, z * 1.08, 0.89],
        [-s * 1.83 * curl, -2 - l + curl * 0.53, z * 1.03, 0.78],
        [-s * 2.31 * curl, -2.19 - l + curl * 0.75, z, 0.31],
      ],
      0.69,
      undefined,
      1,
      9,
    )
    tips.push(hand.vertices.length / 3 - 9)
  }
  joints.push(hand.vertices.length / 3)
  hand.oval(nail, -s * 2.95, -1.61, 2.04, 0.16, 0.55, 0.38, -s * 0.28, 9)
  hand.stroke(
    skin,
    [
      [0, 1.98, 1.34],
      [-1.12 * s, 0.74, 1.87, 1.17],
      [-1.99 * s, -0.62, 2.26, 0.9],
      [-s * 2.41, -1.84, 1.94, 0.72],
      [-s * 2.35, -2.2, 1.74, 0.22],
    ],
    0.97,
  )
}

// The two colours of the club jacket on canvas trainers. Cut the suede
// and stripe panels on the same last as the upper.
function studioTrainer(foot, canvas) {
  const navy = 0x273c58, brick = 0xb84523, suede = 0xc29970
  foot.loft(0x854728, [
    [-5.6, 4.46, 9.53, 3.65],
    [-5.1, 4.84, 9.91, 3.71],
  ], 24)
  foot.loft(0xefe1c5, [[-5.1, 4.87, 9.96, 3.71], [-4.32, 4.88, 10.08, 3.74]], 24)
  foot.loft(navy, [[-4.33, 4.89, 10.08, 3.74], [-3.96, 4.85, 10.06, 3.74]], 24)
  const rows = [
    [-4, 4.66, 9.96, 3.72],
    [-3.36, 4.73, 9.91, 3.78],
    [-2.2, 4.61, 9.67, 3.62],
    [-1.39, 4.44, 9.13, 3.34],
    [-0.48, 4.23, 8.38, 2.78],
    [0.72, 4.03, 7.04, 1.86],
    [2.05, 3.91, 5.65, 1.28],
    [3.46, 3.82, 4.57, 0.28],
  ]
  foot.loft(canvas, rows, 24)
  const surface = ([y, w, d, z], a, h) => [(w + h) * sin(a), y, z + (d + h) * cos(a)]
  const panel = (color, cut, span, count, h) =>
    foot.panel(color, cut.map((row, j) =>
      Array.from({ length: count }, (_, i) => surface(row, span(j, i / (count - 1)), h))))
  panel(suede, rows.slice(0, 5), (j, t) => (2 * t - 1) * (1 - 0.15 * j), 12, 0.14)
  panel(brick, rows, (j, t) => PI + (2 * t - 1) * (0.74 - 0.04 * j), 9, 0.14)
  panel(navy, rows.slice(3), (j, t) => (2 * t - 1) * 0.83, 9, 0.16)
  for (const side of [-1, 1]) {
    for (const stripe of [0, 1]) {
      panel(stripe ? brick : navy, rows.slice(0, 7),
        (j, t) => side * (1.94 - 0.142 * j - 0.34 * stripe + 0.228 * t), 4, 0.21)
    }
    panel(suede, rows.slice(3), (j, t) => side * (0.45 + 0.35 * t), 4, 0.27)
    for (let j = 3; j < 7; j++) {
      const eye = surface(rows[j], side * 0.56, 0.39)
      const far = surface(rows[j + 1], -side * 0.56, 0.39)
      const z = surface(rows[j], 0, 0.37)[2]
      foot.stroke(0xffebc7, [eye, [0, eye[1] + 0.56, z - 0.18], far], 0.235, undefined, 1, 5)
    }
  }
  // A woven tape doubles back from the heel to form a pull loop.
  // Angle it away from the cuff so the fabric clears the raised heel.
  const tape = [
    [-3.88, -6.48], [-2.2, -6.51], [-0.54, -5.98], [0.55, -5.53],
    [1.36, -5.65], [3.93, -7.95], [4.67, -8.23], [5.01, -7.89],
    [4.81, -7.27], [2.02, -5.13], [1.17, -4.87],
  ]
  for (const [hue, width, lift] of [[navy, 1.23, 0], [0xf3b152, 0.39, 0.08]]) {
    foot.panel(hue, tape.map(([y, z]) => [-1, 0, 1].map((s) => [
      s * width, y, z + 0.12 * (s * width) ** 2 - lift,
    ])))
  }
  for (const side of [-1, 1]) {
    const seam = rows.map((row, i) => surface(row, PI + side * (0.69 - 0.04 * i), 0.24))
    foot.stroke(0xf3b876, seam, 0.11, undefined, 1, 5, 9)
    for (let i = 0; i < 3; i++) {
      const [x, y, z] = surface(rows[2 + i], (1.95 - 0.065 * i) * side, 0.17)
      foot.oval(0x83472d, x, y, z, 0.16, 0.19, 0.24, 0, 5)
    }
  }
  // Scoop out the back of the collar around the gather of the track
  // pants. Keep the lining visible when the heel comes up.
  foot.loft(navy, [
    [2.57, 4.01, 5.37, 1.02], [3.56, 4.22, 5.14, 0.38],
    [4.74, 4.17, 4.94], [4.98, 3.92, 4.66], [4.89, 3.66, 4.37],
    [3.51, 3.49, 4.15, 0, 0.36],
  ])
  const band = [[3.75, 4.27, 5.16, 0.33], [4.24, 4.26, 5.06, 0.19]]
  foot.grid(2, 22, (j, i, a) => foot.vertex(0xe28a40, ...surface(band[j], a, 0)))
  foot.loft(navy, [
    [3.31, 2.16, 0.37, 4.93], [5.79, 2.02, 0.51, 4.28],
    [6.35, 1.74, 0.43, 4.08], [6.62, 1.38, 0.22, 4.03],
  ], 12)
}

// The toe is the pivot of Lennart's crossed foot. Keep both support
// points on the bottom ring while the upper turns with the ankle.
function bowlingShoe(foot, leather, cream) {
  const teal = 0x134b55, oxblood = 0x682021
  const sole = [
    [-5.6, 4.46, 9.53, 3.65, 0x241925],
    [-5.16, 4.79, 9.86, 3.7, 0x241925],
    [-4.82, 4.83, 9.98, 3.72, 0xbd7642],
    [-4.63, 4.84, 10, 3.73, cream],
    [-4.35, 4.82, 9.99, 3.73, cream],
    [-4.04, 4.78, 9.97, 3.72, oxblood],
  ]
  foot.grid(sole.length, 22, (i, _, a) => {
    const [y, w, d, z, colour] = sole[i]
    return foot.vertex(colour, w * sin(a), y, z + d * cos(a))
  }, true, true)
  const rows = [
    [-4.04, 4.72, 9.97, 3.72], [-3.3, 4.81, 9.91, 3.78],
    [-2.2, 4.68, 9.73, 3.62], [-1.28, 4.47, 9.17, 3.33],
    [-0.51, 4.22, 8.31, 2.73], [0.38, 4.04, 7.32, 2.12],
    [1.39, 3.97, 6.15, 1.48], [2.48, 3.66, 4.88, 1.13],
    [3.53, 3.24, 3.79, 1.04], [4.7, 2.57, 2.72, 0.94],
  ]
  const at = (j, a, h = 0) => {
    const [y, w, d, z] = rows[j]
    return [(w + h) * sin(a), y, z + (d + h) * cos(a)]
  }
  // Cut the toe, instep, flared side flash and heel strip from a single
  // last. Adjacent panels share the seam even across the narrow waist.
  const toe = [1.13, 1.08, 1.02, .91, .76, .63, .55, .51, .46, .42]
  const seams = rows.map((_, j) => {
    const stripe = 2.19 - .172 * Math.min(j, 6)
    return [0, toe[j], stripe, stripe + .37, 2.69, 2.92, PI]
  })
  // Wrap the heel and toe in one piece apiece to keep the light
  // continuous across the centre of the shoe.
  function panel(k, colour, side, n) {
    foot.grid(rows.length, n, (j, i) => {
      const a = seams[j][k], b = seams[j][k + 1]
      const lo = k === 0 ? -b : a, hi = k === 5 ? 2 * PI - a : b
      const t = i / (n - 1)
      const angle = side * (lo + (hi - lo) * (side < 0 ? 1 - t : t))
      const c = j > 7 ? teal : k === 0 && j >= 5 ? oxblood : colour
      return foot.vertex(c, ...at(j, angle), j === 0 ? .68 : 1)
    }, false)
  }
  panel(0, cream, 1, 11)
  panel(5, cream, 1, 3)
  for (const side of [-1, 1]) {
    panel(1, leather, side, 5)
    panel(2, cream, side, 2)
    panel(3, leather, side, 6)
    panel(4, teal, side, 2)
    for (let j = 4; j < 7; j++) {
      const eye = at(j, .52 * side, .19)
      const far = at(j + 1, -.52 * side, .19)
      const [x, y, z] = at(j, 0, .27)
      foot.stroke(cream, [eye, [x, y + .42, z - .46], far], .21, undefined, 1, 5, 4)
    }
  }
}

// Cut the sole lengthwise so the ball stays flat on the parquet while
// the arch rises to a separate heel. Each row is [depth, half width,
// sole height, crown height, opening] from the toe back to the counter.
function danceShoe(foot, gold) {
  const plum = 0x461526
  const last = [
    [13.3, 0.42, -4.89, -3.72],
    [12.94, 1.62, -5.12, -2.99],
    [11.83, 2.92, -5.49, -2.05],
    [10.3, 3.64, -5.6, -1.32],
    [8.34, 4.03, -5.6, -0.81],
    [7.72, 4.04, -5.6, -0.63],
    [7.45, 4, -5.6, -0.56, 1],
    [6.35, 3.88, -5.58, -0.11, 1],
    [4.22, 3.5, -5.09, 1.23, 1],
    [3.85, 3.46, -4.89, 1.5],
    [2.78, 3.32, -4.14, 2.68],
    [2.56, 3.28, -3.97, 3, 1],
    [1, 3.19, -3.16, 4.14, 1],
    [-1.1, 3.13, -2.91, 4.51, 1],
    [-2.42, 3, -2.84, 4.12, 1],
    [-2.88, 2.88, -2.8, 3.94],
    [-4.31, 2.35, -2.71, 3.08],
    [-5.14, 1.3, -2.55, 2.43],
    [-5.39, 0.44, -2.28, 1.27],
  ]
  const sole = [[0.96, 0.91], [0.97, 0.63], [0.86, 0.06], [0.54, 0], [0, 0]]
  foot.grid(
    last.length,
    24,
    (row, i, a) => {
      const [z, width, base, top, open] = last[row]
      const arc = Math.min(i, 24 - i)
      if (arc >= 8) {
        const [w, h] = sole[arc - 8]
        return foot.vertex(arc === 8 ? gold : 0x2d1720, w * width * Math.sign(sin(a)), base + h, z, 0.68)
      }
      // Curve the vamp towards the arch and rake the strap forward
      // at its roots, keeping both flush with the stocking underneath.
      const side = (1 - cos((PI * arc) / 8)) / 2
      const sweep = 1.32 * side * (1 - side ** 4) * sin((5 - z) * 0.63) * MathUtils.smoothstep(z, -4.3, -1.1)
      const x = width * sin(a) * 0.96
      const y = MathUtils.lerp(top, base + 0.91, side)
      const tint = open && arc < 5 ? 0x8a272d : open && arc === 5 ? plum : gold
      return foot.vertex(tint, x, y, z + sweep, 1.12 - arc * 0.055)
    },
    true,
    true,
  )
  foot.loft(plum, [
    [-5.6, 2.05, 1.83, -2.91],
    [-5.14, 2.09, 1.88, -2.91],
    [-3.92, 2.12, 1.97, -2.81],
    [-2.54, 2.54, 2.23, -2.51],
  ], 16)
  foot.loft(gold, [
    [-5.17, 2.14, 1.93, -2.91],
    [-4.67, 2.17, 2.05, -2.88],
  ], 16)
  // The T-bar crosses the wine tights and closes at a pearl rosette.
  foot.stroke(gold, [[0, -0.84, 8.54], [0, 0.02, 6.31], [0, 1.58, 3.74]], 0.51, [0, 1, 0], 0.53)
  for (const s of [-1, 1]) {
    foot.oval(0x992138, s * 1.48, -0.76, 9.59, 1.64, 0.78, 1.03, s * 0.22, 9)
    foot.oval(0xf34f36, s * 1.7, -0.21, 9.74, 1, 0.28, 0.61, s * 0.22, 8)
  }
  foot.oval(0xffedb2, 0, -0.15, 9.76, 0.86, 0.87, 0.86, 0, 9)
}

// The ivory vamp follows the existing last. Cut two scallops into
// the oxblood toe, then carry the dark leather around the heel.
function stageOxford(foot, start, columns) {
  const toe = [4.34, 3.89, 3.45, 3.72, 3.34, 2.39, 1.34, 0.62, 0.12]
  const heel = [6.57, 6.32, 6.08, 5.58, 4.61, 3.56, 2.51, 1.15, 0.09]
  const courses = [0, 0.25, 0.46, 0.64, 0.77, 0.86, 0.92, 0.97, 1]
  const calf = [0x211519, 0x401d20, 0x532125, 0x773030, 0x5e2323, 0x391616, 0xca8554, 0x4b2420, 0x1e1215]
  const surface = (j, h, lift) => {
    const k = start + 3 * (Math.floor(h) * columns + (columns + j) % columns)
    const sample = axis => MathUtils.lerp(foot.vertices[k + axis], foot.vertices[k + 3 * columns + axis], h % 1)
    const a = 2 * PI * j / columns
    return [sample(0) + lift * sin(a), sample(1) + lift * h * 0.23, sample(2) + lift * cos(a)]
  }
  for (const back of [false, true]) {
    foot.grid(courses.length, 17, (row, i) => {
      const j = (back ? columns / 2 : 0) + i - 8
      const h = (back ? heel : toe)[Math.abs(i - 8)] * courses[row]
      const lift = row === 8 ? 0.03 : row === 7 ? 0.18 : 0.13
      return foot.vertex(calf[row], ...surface(j, h, lift))
    }, false)
  }
  // A dark tongue beneath the crossed cord, with a piped facing on each side.
  const rows = [4.49, 4.66, 4.9, 5.18, 5.49, 5.84, 6.2, 6.58]
  foot.grid(rows.length, 7, (r, j) => {
    const edge = Math.abs(j - 3)
    const c = edge === 3 ? 0x935433 : edge === 0 ? 0x25141c : 0x451d1b
    return foot.vertex(c, ...surface(j - 3, rows[r] + 0.035 * edge, 0.16))
  }, false)
  const holes = [4.73, 5.21, 5.73, 6.23]
  for (const s of [-1, 1]) {
    for (const [i, h] of holes.entries()) {
      foot.oval(0xcc914b, ...surface(s * 2, h, 0.22), 0.31, 0.19, 0.31, 0, 6)
      if (i === 0) continue
      const last = holes[i - 1]
      foot.stroke(s < 0 ? 0x995d3f : 0xecc584, [
        surface(s * 2, last, 0.29),
        surface(0, (last + h) / 2, s < 0 ? 0.32 : 0.51),
        surface(-s * 2, h, 0.29),
      ], 0.119)
    }
  }
}

export function oxford(foot, shoe, lace) {
  const name = foot.parent.userData.profile,
    style = cuts[name][4]
  if (style === 'skate') return // Liv's boot and blade share a single fitted shell in lune.
  if (name === 'Alba') return danceShoe(foot, shoe)
  if (style === 'bowling') return bowlingShoe(foot, shoe, lace)
  if (name === 'Oona') return studioTrainer(foot, shoe)
  if (name === 'Pearl') return laundryClog(foot, shoe)
  if (name === 'Nini' || name === 'Gus') return beachTrainer(foot, shoe, name === 'Nini')
  const sole = style === 'rubber' ? 0xebe1cf : 0x211923
  const boot = style === 'boot' && cuts[name][3] === 'boot',
    court = style === 'court',
    sport = style === 'rubber' || style === 'saddle'
  const covered = !boot && cuts[name][3] !== 'tights'
  const leather = new Color(shoe).multiplyScalar(0.55)
  const accent = new Color(shoe).lerp(new Color(0xc38e5f), 0.19)
  foot.loft(sole, [
    [-5.6, 4.46, 9.53, 3.65],
    [-5.18, 4.78, 9.87, 3.71],
    [-4.38, 4.81, 10, 3.74],
  ])
  foot.loft(sport ? 0xe4c697 : 0x906045, [
    [-4.39, 4.82, 10.03, 3.74],
    [-4.01, 4.8, 10.01, 3.74],
  ])
  const upper = foot.vertices.length
  const columns = 30
  foot.loft(
    name === 'Ivo' ? 0xc5aa80 : shoe,
    [
      [-4.04, 4.63, 9.96, 3.72, 0.78],
      [-3.36, 4.73, 9.91, 3.78],
      [-2.2, 4.61, 9.67, 3.62],
      [-1.39, 4.44, 9.13, 3.34],
      [-0.78, 4.23, 8.52, 2.96],
      [0.72, 4.03, 7.04, 1.86],
      // Under a trouser leg the shoe narrows to the ankle. The calf leans
      // forward over a flat foot, so a full-width heel would show through
      // the back of the hem.
      ...(covered
        ? [
            [2.25, 3.91, 5.3, 1.31],
            [4.4, 3.2, 3.5, 1],
            [6.11, 2.6, 2.7, 1.2],
          ]
        : [
            [2.25, 3.91, 5.67, 0.94],
            [4.4, 3.74, 4.63],
            [6.11, 3.58, 4.28],
          ]),
    ],
    columns,
    (v, a, i) => {
      const toe = Math.max(0, cos(a))
      if (court) v[2] -= toe * 0.82
      v[0] *= 1 - (court ? 0.14 : 0.052) + 0.07 * toe
      if (!sport && !boot) v[1] -= Math.sin((i * PI) / 8) * 0.37 * toe
      v[3] *= 0.89 + 0.16 * toe
    },
  )
  if (court) {
    // Low instep strap and brass buckle.
    foot.stroke(
      leather,
      [
        [-3.83, 0.6, 3.1],
        [-3.13, 1.53, 5.32],
        [0, 1.79, 7.19],
        [3.13, 1.53, 5.32],
        [3.83, 0.6, 3.1],
      ],
      0.73,
      [0, 0, 1],
      0.46,
    )
    foot.oval(0xf4bd62, 0, 1.97, 7.19, 1.2, 0.57, 0.34)
    foot.oval(shoe, 0, 1.98, 7.43, 0.79, 0.32, 0.25)
    return
  }
  if (sport)
    foot.loft(
      lace ?? shoe,
      covered
        ? [
            [4.11, 3.3, 3.6, 0.9],
            [5.9, 2.9, 3, 1.1],
            [6.62, 2.8, 2.9, 1.2],
          ]
        : [
            [4.11, 3.86, 4.65],
            [5.9, 4.06, 4.81],
            [6.62, 4.12, 4.83],
          ],
    )
  if (boot)
    foot.loft(shoe, [
      [1, 4.09, 6.34, 0.41],
      [4, 4.23, 5.18],
      [6.46, 4.31, 5.17],
    ])
  if (style === 'saddle') {
    // Cut the contrast panel from the same last as the shoe upper.
    for (const side of [-1, 1]) {
      const rows = [
        [-3.97, 4.63, 9.96, 3.72],
        [-3.36, 4.73, 9.91, 3.78],
        [-2.2, 4.61, 9.67, 3.62],
        [-1.39, 4.44, 9.13, 3.34],
        [-0.78, 4.23, 8.52, 2.96],
        [0.72, 4.03, 7.04, 1.86],
        [2.25, 3.91, 5.3, 1.31],
        [3.5, 3.5, 4.26, 1.13],
      ]
      foot.grid(
        rows.length,
        10,
        (j, i) => {
          const [y, w, d, z] = rows[j],
            a = side * (1.19 + side * (i / 9 - 0.5) * 0.75 - 0.033 * j)
          return foot.vertex(
            0xedd7ad,
            (w * (0.948 + 0.07 * Math.max(0, cos(a))) + 0.08) * sin(a),
            y,
            z + (d + 0.09) * cos(a),
          )
        },
        false,
      )
    }
  }
  if (name === 'Fern') {
    gardenBoot(foot, upper, columns)
    return crossLaces(foot, false)
  }
  if (name === 'Ivo') return stageOxford(foot, upper, columns)
  if (name === 'Kat') clerkLeather(foot, upper, columns)
  if (name === 'Benji') toeCap(foot, upper, columns)
  if (name === 'Kat' || name === 'Benji') return crossLaces(foot, name === 'Benji')
  for (let i = 0; i < (boot ? 6 : 4); i++) {
    const y = 0.04 + 0.77 * i,
      z = Math.max(5.56, 9.34 - i * 1.19)
    foot.stroke(
      lace ?? 0xa7896c,
      [
        [-2.43, y - 0.34, z - 0.67],
        [0, y + 0.43, z + 0.24],
        [2.43, y, z - 0.78],
      ],
      0.167,
    )
  }
  foot.stroke(
    accent,
    [
      [-3.72, -3.7, 9.28],
      [-2.87, -1.69, 10.14],
      [0, -1.03, 11.41],
      [2.87, -1.69, 10.14],
      [3.72, -3.7, 9.28],
    ],
    0.166,
  )
}

// Canvas high-tops on the sand. Cut the heel, tape and laces on the
// same last so they follow the curve from the tread to the ankle.
function beachTrainer(foot, canvas, nina) {
  const trim = nina ? 0x06787b : 0xffe8af
  const piping = 0x234352, rubber = 0xf0dfc1
  const shade = new Color(canvas).multiplyScalar(0.59)
  // Height, half-width, half-length, offset, material.
  const rows = [
    [-5.6, 4.46, 9.53, 3.65, 0x462d26],
    [-5.31, 4.78, 9.87, 3.71, 0x8a563c],
    [-5.13, 4.85, 9.99, 3.74, rubber],
    [-4.64, 4.89, 10, 3.74, rubber],
    [-4.52, 4.9, 10, 3.74, piping],
    [-4.18, 4.9, 10, 3.74, piping],
    [-4.05, 4.86, 10, 3.74, rubber],
    [-3.58, 4.81, 9.98, 3.74, rubber],
    [-3.46, 4.73, 9.87, 3.7, shade],
    [-2.61, 4.64, 9.64, 3.58, canvas],
    [-1.37, 4.38, 9.12, 3.32, canvas],
    [-0.42, 4.27, 8.37, 2.83, canvas],
    [0.35, 4.12, 7.54, 2.16, canvas],
    [1.12, 4, 6.72, 1.64, canvas],
    [1.89, 3.84, 5.86, 1.32, canvas],
    [2.66, 3.71, 5.09, 1.13, canvas],
    [3.66, 3.65, 4.39, 0.97, canvas],
    [4.12, 3.68, 4.31, 0.91, shade],
    [4.31, 3.74, 4.34, 0.91, trim],
    [4.94, 3.72, 4.16, 0.96, trim],
    [5.12, 3.49, 3.91, 1, piping],
    [6.3, 2.58, 2.74, 1.2, piping],
  ]
  const last = (i, a, lift = 0) => {
    const [y, w, d, z] = rows[i]
    const toe = Math.max(0, cos(a))
    const cap = i === 7 || i === 8 ? 1.32 * toe ** 6 : 0
    return [(w + lift) * sin(a), y + cap, z + (d + lift) * cos(a)]
  }
  foot.grid(rows.length, 32, (i, j, a) => {
    const heel = i >= 8 && i <= 16 && cos(a) < -0.72
    const dye = heel ? trim : rows[i][4]
    return foot.vertex(dye, ...last(i, a), 0.9 + 0.12 * cos(a))
  }, true, true)
  for (const s of [-1, 1]) {
    for (const offset of [-0.16, 0.16]) {
      foot.grid(7, 4, (i, j) => {
        const angle = 1.67 - 0.11 * i + offset + (j - 1.5) * 0.067
        const edge = j === 0 || j === 3
        return foot.vertex(trim, ...last(i + 8, s * angle, edge ? 0.04 : 0.15), edge ? 0.72 : 1)
      }, false)
    }
    const counter = [8, 9, 10, 11, 12, 13, 14, 15, 16].map((i) => last(i, s * PI * 0.73, 0.04))
    foot.stroke(piping, counter, 0.12, null, 1, 4, 10)
  }
  for (let i = 12; i <= 15; i++) {
    const lace = [-3, -2, -1, 0, 1, 2, 3].map((j) => last(i, j * 0.23, 0.17))
    foot.stroke(trim, lace, 0.24, null, 1, 5, 9)
    for (const end of [lace[0], lace[6]]) foot.oval(piping, ...end, 0.38, 0.34, 0.4, 0, 6)
  }
}

// The laundry clogs keep the same contact ring as the walking shoes.
// A raised rim of rubber turns up over the toe and darkens the heel.
function laundryClog(foot, leather) {
  const rubber = 0x273637, edge = 0xf9dc9d, strap = 0x932f25
  const rows = [
    [-5.6, 4.46, 9.53, 3.65, rubber],
    [-5.23, 4.79, 9.88, 3.69, 0x162128],
    [-4.73, 4.84, 10, 3.74, 0x415152],
    [-4.63, 4.86, 10, 3.74, edge],
    [-4.27, 4.86, 10, 3.74, edge],
    [-4.15, 4.83, 9.98, 3.74, rubber],
    [-3.68, 4.78, 9.93, 3.74, rubber],
    [-3.57, 4.72, 9.89, 3.74, leather],
    [-2.41, 4.67, 9.7, 3.64, leather],
    [-1.23, 4.53, 9.18, 3.32, leather],
    [-0.42, 4.36, 8.45, 2.96, 0xe3c59b],
    [0.44, 4.14, 7.32, 2.18, 0xf0d7b5],
    [1.62, 3.91, 5.77, 1.53, leather],
    [2.7, 3.69, 4.9, 1.19, rubber],
    [2.87, 3.53, 4.69, 1.15, edge],
    [2.91, 3.24, 4.34, 1.08, 0x382725],
    [2.37, 2.83, 3.14, .36, rubber],
  ]
  function last(j, a, lift = 0) {
    const [y, w, d, z] = rows[j]
    const toe = Math.max(0, cos(a))
    const guard = j === 6 || j === 7 ? 1.34 * toe ** 6 : 0
    return [(w + lift) * sin(a), y + guard, z + (d + lift) * cos(a)]
  }
  foot.grid(rows.length, 28, (j, _, a) => foot.vertex(rows[j][4], ...last(j, a)), true, true)
  // Register the strap with the same meridians as the quarters. Both
  // rolled edges turn back into the upper, even around the tight heel.
  const band = [
    [9, .02, 0x49171c], [9, .19, 0x651d1c], [10, .24, strap],
    [11, .24, strap], [12, .16, 0xc45637], [12, .02, 0x692821],
  ]
  foot.grid(band.length, 17, (i, k) => {
    const [row, offset, dye] = band[i]
    return foot.vertex(dye, ...last(row, (6 + k) * PI / 14, offset))
  }, false)
  for (const s of [-1, 1]) {
    foot.oval(0x622429, s * 4.25, -.05, 5.15, .39, 1.42, 1.5, 0, 9)
    foot.oval(0xe3a24d, s * 4.59, -.05, 5.15, .23, .77, .79, 0, 8)
    foot.oval(0xffedb7, s * 4.75, .14, 5.31, .12, .31, .32, 0, 6)
  }
  // A short fan of vent holes above the toe guard.
  for (let k = -2; k <= 2; k++) {
    const [x, y, z] = last(11, k * .255, .07)
    foot.oval(0x614233, x, y, z, .32, .16, .47, 0, 6)
  }
}

// Polish the toe separately from the flexible leather over the instep.
// Follow the actual upper on each side so the seam turns down to the welt.
function toeCap(foot, start, cols) {
  const half = 6
  const leather = [0x512214, 0x612817, 0x77311b, 0x9e4c2c, 0x78331d, 0x451c13, 0xd99354, 0x823c24, 0x381810]
  const layers = [0.02, 0.23, 0.47, 0.7, 0.81, 0.87, 0.92, 0.97, 1]
  foot.grid(layers.length, 2 * half + 1, (r, i) => {
    const j = i - half
    const side = Math.abs(j) / half
    const edge = 4.04 - 0.7 * Math.cos(j * 0.91) - 3.31 * side ** 3
    const h = edge * layers[r]
    const k = start + 3 * (Math.floor(h) * cols + (j + cols) % cols)
    const sample = axis => MathUtils.lerp(foot.vertices[k + axis], foot.vertices[k + 3 * cols + axis], h % 1)
    const lift = r === 8 ? 0.03 : r === 7 ? 0.22 : 0.14
    const a = 2 * PI * j / cols
    return foot.vertex(leather[r], sample(0) + lift * sin(a), sample(1) + lift * h * 0.29, sample(2) + lift * cos(a))
  }, false)
}

// The clerk's burgundy quarters pick up the colour of the jacket.
// Cut the polished cap and its seam on the existing last.
function clerkLeather(foot, upper, columns) {
  const wine = 0x592b27
  const piping = 0xc08048
  const edge = []
  const side = Math.floor(columns / 4)
  const width = [1.12, 1.04, 0.91, 0.65, 0.39]
  foot.grid(width.length, 19, (r, i) => {
    const a = (i / 9 - 1) * width[r]
    const idx = upper + r * columns * 3
    const back = idx + 3 * columns / 2
    const d = (foot.vertices[idx + 2] - foot.vertices[back + 2]) / 2
    const w = foot.vertices[idx + 3 * side] / sin(2 * PI * side / columns)
    const x = (w * (1 + 0.073 * cos(a)) + 0.13) * sin(a)
    const z = foot.vertices[idx + 2] - d + (d + 0.16) * cos(a)
    const y = foot.vertices[idx + 1] + 0.07
    if (i === 0) edge.push([x, y, z])
    return foot.vertex(wine, x, y, z, 0.47 + 0.32 * r + 1.85 * cos(a * 2.4 - 0.52) ** 16)
  }, false)
  foot.stroke(piping, [...edge, [0, -0.6, 11.71], ...edge.slice().reverse().map(([x, y, z]) => [-x, y, z])], 0.12)

  // A turn of leather at the top and a tab sewn into the back seam.
  foot.loft(wine, [
    [3.86, 4.23, 5.21, 0, 0.6],
    [4.16, 4.56, 5.49],
    [5.88, 4.63, 5.56],
    [6.43, 4.59, 5.47, 0, 1.26],
    [6.74, 4.46, 5.3, 0, 1.39],
    [7.12, 4.18, 4.94, 0, 0.63],
  ], 26)
  foot.loft(0x985638, [[6.34, 4.68, 5.57], [6.63, 4.61, 5.48]], 26)
  foot.loft(piping, [[4.22, 4.6, 5.53], [4.46, 4.64, 5.57]], 26)
  foot.stroke(wine, [[0, 3, -4.9], [0, 7, -5.62], [0, 9.6, -5.8], [0, 9.7, -4.38], [0, 6.21, -4.5]], 0.94, [1, 0, 0], 0.38)
  for (const s of [-1, 1]) {
    foot.stroke(wine, [
      [3.34 * s, -3.98, -3.24], [3.84 * s, -2.3, -1.08], [3.97 * s, 0.8, 1.1], [3.91 * s, 4.5, 2.27],
    ], 0.49)
    foot.oval(piping, 4.52 * s, 5.46, 0.9, 0.34, 0.81, 0.78, 0, 8)
    foot.oval(0xffdf96, 4.78 * s, 5.64, 1.04, 0.18, 0.34, 0.33, 0, 6)
  }
}

// Rubber toe guards for wet beds. Follow the last up to the bottom
// pair of eyelets, tapering the cap at the sides of the foot.
function gardenBoot(foot, start, cols) {
  const layers = [0, 0.24, 0.48, 0.72, 0.91, 0.96, 1]
  const colour = [0x241c1b, 0x37292a, 0x443427, 0x504134, 0x352322, 0xb97f4a, 0x502f22]
  foot.grid(layers.length, 15, (i, j) => {
    const sector = j - 7
    const a = 2 * PI * sector / cols
    const h = (3.77 + 0.47 * sin(a * 3) ** 2 - 3.48 * (sector / 7) ** 2) * layers[i]
    const k = start + 3 * (Math.floor(h) * cols + (sector + cols) % cols)
    const sample = (axis) => MathUtils.lerp(foot.vertices[k + axis], foot.vertices[k + 3 * cols + axis], h % 1)
    const lift = i === 5 ? 0.27 : 0.16
    return foot.vertex(colour[i], sample(0) + lift * sin(a), sample(1) + lift * h * 0.29,
      sample(2) + lift * cos(a), 0.91 + 0.18 * sin(4.1 * j + 2.2 * i))
  }, false)
  foot.loft(0x453326, [
    [4.24, 4.32, 5.28],
    [4.6, 4.59, 5.49],
    [6.13, 4.59, 5.52],
    [6.59, 4.43, 5.32],
    [6.74, 4.21, 5.12, 0, 0.71],
    [6.69, 3.97, 4.92, 0, 0.19],
  ], 26)
  foot.loft(0xc7864f, [[4.47, 4.61, 5.55], [4.85, 4.64, 5.57]], 26)
  // A leather loop doubles back over the heel, below the trouser cuff.
  foot.stroke(0x8c462b, [
    [0, 3.4, -5.31], [0, 5.6, -5.56], [0, 8.8, -6.18],
    [0, 9.1, -5.21], [0, 7.93, -4.57], [0, 6.1, -4.81],
  ], 0.78, [1, 0, 0], 0.34, 6, 12)
  foot.oval(0xd19b53, 0, 5.69, -5.92, 0.5, 0.48, 0.2, 0, 7)
  for (const side of [-1, 1]) {
    foot.stroke(0x552b1e, [
      [4.45 * side, -3.98, 2.2], [4.36 * side, -1.94, 2.05],
      [3.93 * side, 1.15, 1.42], [4.11 * side, 4.32, 1.15],
    ], 0.43, [0, 0, 1], 0.78, 6)
    foot.oval(0xe4ac68, 4.44 * side, 5.24, 1.18, 0.26, 0.56, 0.58, 0, 7)
  }
}

function crossLaces(foot, runner) {
  // Waxed cord crosses the tongue through four pairs of brass eyelets.
  // Follow the steep change of slope at the ankle.
  const rows = runner ? [
    [-0.42, 1.87, 10.09, 11.02],
    [0.42, 1.79, 8.71, 9.55],
    [1.36, 1.7, 7.24, 8.12],
    [2.47, 1.68, 6.03, 6.88],
  ] : [
    [-0.4, 1.95, 10.34, 11.35],
    [0.79, 1.76, 8.16, 9.03],
    [2.22, 1.61, 6.21, 6.85],
    [4.31, 1.57, 4.96, 5.46],
  ]
  const point = ([y, w, z, mid], s, rise) => [w * s, y + rise, mid + (z - mid) * s * s + 0.32 * rise]
  foot.panel(0x362026, rows.map(row => [-1, -0.5, 0, 0.5, 1].map(s => point(row, s, 0))))
  for (const s of [-1, 1]) {
    foot.stroke(0x693b2e, rows.map(row => point(row, 1.12 * s, 0)), 0.29)
    rows.forEach((row, i) => {
      const [x, y, z] = point(row, s, 0.05)
      foot.oval(0xd99651, x, y, z, 0.39, 0.29, 0.38, 0, 7)
      if (i === 0) return
      const prev = rows[i - 1]
      const half = row.map((v, k) => (v + prev[k]) / 2)
      foot.stroke(s > 0 ? 0xdba671 : 0x9b6041, [
        point(prev, -s, 0.14),
        point(half, 0, s > 0 ? 0.46 : 0.12),
        point(row, s, 0.14),
      ], 0.175, [0, 1, 0], 0.92, 6)
    })
  }
}

// Reuse the embroidered panels from the existing gown. Conform the front
// to the knees as the pelvis drops. The back pools onto the leather lid.
function drapeLap(a, v, inv, level, amount, beta) {
  const { smoothstep: ease, lerp } = MathUtils
  const radius = Math.hypot(v.x, v.z)
  if (radius < 8.8 || v.y > 4) return
  const expand = 1 + 0.14 * ease(amount, 0, 0.24) * (1 - ease(Math.abs(v.y), 0, 6))
  a.x *= expand
  a.z *= expand
  const ratio = v.z / radius
  const front = ease(ratio, -0.35, 0.68)
  const h = Math.min(1, Math.max(0, -v.y / 28))
  const edge = ease(h, 0.52, 1)
  const lift = front * ease(-v.y, -5, 4)
  const back = lerp(-6.05, -13.7, ease(ratio, -0.59, 0.12)) * ease(h, 0, 0.74)
  // Spread the fabric over the staggered knees, with a valley between
  // them. The far knee drops first as the weight transfers to the case.
  const settle = ease(amount, 0.38, 0.99)
  const far = ease(v.x, -5, 6)
  const reach = ease(h, 0.11, 0.54) * front
  const knee = Math.abs(v.x) - 8.1
  const ridge = 1 - ease(Math.abs(knee), 0, 8)
  const side = ease(knee, 0, 10.6)
  const lap = settle * reach
  const fold = sin(v.x * 0.77 + h * 3.2)
  const spill = 2.4 * side + 1.35 * far + 1.55 * (1 - ridge)
  const drop = ease(h, 0.49 - 0.06 * settle, 1)
  const top =
    10.7 - 3.55 * h - 18.2 * drop - 0.017 * v.x * v.x +
    0.62 * sin(0.48 * v.x) + lap * (1.47 - spill - 1.48 * edge + 0.67 * fold)
  const raise = ease(amount, 0, 0.86)
  const tuck = ease(h, 0, 0.56) * (10.3 + (6.5 + 0.7 * h) * front) - 5.71 * front * ease(h, 0.53, 1)
  const drape = ease(-v.y, -4, 3.5)
  const breadth = 1 - 0.1 * h - 0.045 * edge - settle * (0.026 * h + 0.11 * side * (1 - front) * edge)
  const depth = v.z + tuck + lap * (ridge * 1.52 - 1.08 - 2.1 * side + 1.12 * fold + 1.28 * edge)
  // Make room at the waistband while the near thigh crosses beneath it.
  const press = ease(amount, 0, 0.19) * (1 - ease(amount, 0.48, 0.73))
  const release = press * front * (1 - ease(h, 0.06, 0.33))
  const sn = beta.s,
    cs = beta.c
  const y = lerp(back, top, lift) + 3.2 * release
  level.set(v.x * breadth, y * cs - depth * sn, depth * cs + y * sn).applyQuaternion(inv)
  a.lerp(level, ease(amount, 0, 0.13) * drape * front)
  level.set(v.x * breadth, y, depth).applyQuaternion(inv)
  a.lerp(level, raise * drape * (1 - front))
}

// Blend the coat tails toward the orientation of each thigh at the hem.
// Use the bind pose every time so scrubbing and reduced motion are exact.
export function hemMotion(body, limbs, hip, pivot) {
  const geo = body.geometry,
    p = geo.attributes.position,
    vertices = []
  if (hip < 47) return () => {}
  // The skirts on the ballroom floor and the lighting stage extend beyond a coat.
  const depthLimit = ['Alba', 'Arden'].includes(body.parent.userData.profile) ? 30 : 22
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    if (y > (pivot ? 18 : 4) || Math.abs(x) > 27 || Math.abs(z) > depthLimit) continue
    vertices.push([
      i,
      new Vector3(x, y, z),
      MathUtils.smoothstep(x, -5, 5),
      MathUtils.smoothstep(5 - y, 0, 11),
    ])
  }
  const a = new Vector3(),
    b = new Vector3(),
    inv = new Quaternion(),
    q = [new Quaternion(), new Quaternion()]
  const slope = { s: 0, c: 1 }
  const level = new Quaternion(),
    up = new Vector3(0, 1, 0)
  return (t) => {
    inv.copy(body.quaternion).invert()
    const tails = body.userData.tails
    const train = body.userData.coatTurn
    const ice = body.userData.skirt
    const sit = body.userData.caseSit
    // The staggered feet bring the near knee forward first. Follow that
    // thigh in the root frame, independently of her bow from the waist.
    if (sit) {
      const knee = limbs[0].calf.position
      const theta = MathUtils.clamp(Math.atan2(body.position.y - knee.y, knee.z - body.position.z) - 0.07, 0, 1.1)
      slope.s = sin(theta)
      slope.c = cos(theta)
    }
    if (pivot) level.setFromAxisAngle(up, body.rotation.y).premultiply(inv)
    for (let k = 0; k < 2; k++) q[k].copy(inv).multiply(limbs[k].thigh.quaternion)
    for (const [i, v, u, w] of vertices) {
      if (pivot) {
        // Lennart leans from the waist. Keep his belt on the pelvis even
        // while the shoulders twist through the release.
        const weight = 1 - MathUtils.smoothstep(v.y, -4, 18)
        a.copy(v)
          .applyQuaternion(level)
          .lerp(v, 1 - weight * 0.86)
        const tuck =
          MathUtils.smoothstep(body.rotation.x, 0.14, 0.71) *
          MathUtils.smoothstep(v.z, 0, 7) *
          MathUtils.smoothstep(12 - v.y, 0, 16)
        a.addScaledVector(b.copy(up).applyQuaternion(level), 8.7 * tuck)
        p.setXYZ(i, a.x * (1 + 0.09 * w), a.y, a.z * (1 + 0.15 * w))
        continue
      }
      const skirt = body.pattern?.[0][0] < -20 ? MathUtils.smoothstep(-v.y, 7, 20) : 0
      const factor = (ice ? 0.71 - 0.36 * ice.flare : 0.67 - 0.51 * skirt) * w
      a.copy(v)
      b.copy(v)
      a.x += 5.65
      b.x -= 5.65
      a.applyQuaternion(q[0])
      b.applyQuaternion(q[1])
      a.x -= 5.65
      b.x += 5.65
      a.lerp(b, u).lerp(v, 1 - factor)
      if (ice) {
        // Short pleats follow the loaded thigh at the hip but fly clear
        // at the hem. Their outward swing trails each change in momentum.
        const hem = MathUtils.smoothstep(-v.y, 0, 14)
        const angle = Math.atan2(v.x, v.z)
        const flutter = sin(4 * angle - (2 * Math.PI * t) / 1.5)
        const swing = hem * (0.14 * ice.twist + 0.052 * ice.pull)
        const flare = hem * (0.092 + 0.22 * ice.flare + 0.013 * flutter)
        const back = MathUtils.smoothstep(-v.z, 0, 13)
        const front = MathUtils.smoothstep(v.z, 0, 12)
        const lift = back * 5 * ice.attitude + front * (2.5 + 0.5 * ice.spin)
        p.setXYZ(
          i,
          a.x * (1 + flare) + swing * v.z + hem * (1.56 * ice.pull - 1.7 * ice.bank),
          a.y + hem * (lift + 3.1 * ice.flare + 0.63 * flutter),
          a.z * (1 + flare) - swing * v.x - hem * (1 - ice.spin),
        )
        continue
      }
      if (tails?.has(i)) {
        // Keep the top edge with the jacket. Below the vent the two
        // panels stream back and lift clear of the trailing leg.
        const hem = MathUtils.smoothstep(-v.y, 3, 27)
        const side = v.x < 0 ? -1 : 1
        const motion = body.userData.coatTurn
        const wind = hem * (motion.sweep + 0.16 * side * motion.lag)
        p.setXYZ(
          i,
          v.x + side * (0.62 * wind + hem * 0.81) + 2.61 * wind,
          v.y + 1.48 * wind + hem * side * 0.95 * motion.lag,
          v.z - 5.3 * wind - 1.18 * hem + 3.45 * motion.bow * hem,
        )
        continue
      }
      if (train && skirt) {
        // The front panel clears Ludvig's knees. The side and back
        // panels flare and lag further out as the couple speeds up.
        const hem = MathUtils.smoothstep(-v.y, 7, 38)
        const outside = MathUtils.smoothstep(15 - v.z, 0, 32)
        const fold = MathUtils.smoothstep(v.x, 2, 18) * MathUtils.smoothstep(v.z, -14, 3)
        const gather = fold * train.open * MathUtils.smoothstep(-v.y, 7, 28)
        const momentum = train.sweep * outside
        const step = (train.lag * v.x) / 24
        const turn = hem * (-0.15 * train.sweep + 0.038 * train.swing)
        const spread = 1 + w * 0.086 + hem * (0.235 * momentum + 0.052 * step)
        const lift = hem * (5.6 * momentum + 1.7 * step + 2.2 * train.dip)
        const pinch = gather * (4.7 + 2.9 * train.bow)
        p.setXYZ(
          i,
          a.x * spread + turn * v.z + 1.82 * hem * train.lag + 3.5 * gather,
          a.y + lift + pinch + 1.4 * hem * train.bow,
          a.z * spread - turn * v.x - hem * (1.76 * momentum + 2.4 * train.dip) + 2.5 * gather,
        )
        continue
      }
      if (skirt) {
        const drift = skirt * MathUtils.smoothstep(-v.y, 9, 37) * (sit ? 1 - MathUtils.smoothstep(sit, 0, 0.032) : 1)
        const swing = sin(((t - 0.26) * Math.PI) / 2.1)
        a.x += drift * (1.76 * swing + 0.12 * v.z)
        a.z -= drift * (1.16 * cos(((t - 0.19) * Math.PI) / 2.1) + 0.12 * v.x)
        a.y += drift * 0.82 * sin(v.x * 0.17 + (t * Math.PI) / 2.1)
      }
      if (sit) drapeLap(a, v, inv, b, sit, slope)
      const flare = w * (0.086 + 0.017 * sin(2 * t + v.x * 0.29))
      a.x *= 1 + flare
      a.z *= 1 + flare
      // Asta's hem already reaches the lid while she stands for the
      // photograph. Keep contact in the case frame even at zero sit.
      if (sit !== undefined) {
        a.applyQuaternion(body.quaternion).add(body.position)
        const beyond = Math.max(0, a.z + 16.1)
        const gather = 0.32 * sin(v.x * 1.13 + v.z * 0.62)
        const floor = 25.75 + gather - 0.37 * beyond * beyond
        if (a.y < floor + 1) {
          const rise = Math.max(0, a.y - floor + 1)
          a.y = floor + 0.25 * rise * rise
        }
        a.sub(body.position).applyQuaternion(inv)
      }
      p.setXYZ(i, a.x, a.y, a.z)
    }
    p.needsUpdate = true
    if (ice || tails || pivot || body.pattern?.[0][0] < -20) geo.computeVertexNormals()
  }
}

// Skin the jacket and everything sewn onto it with the same weights.
// The collar stays pinned to the neck. The shoulder seam travels with
// the arm and the chest expands independently of the hips and hem.
export function shoulderMotion(body, pivot = false) {
  const p = body.geometry.attributes.position
  const rest = p.array.slice()
  const weights = new Float32Array(p.count * 3)
  const { smoothstep } = MathUtils
  const starts = pivot ? 18 : 9
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const upper = smoothstep(y, starts, 27) * (1 - smoothstep(y, 32, 37))
    const shoulder = upper * smoothstep(Math.abs(x), 2, 13)
    const ribs = smoothstep(y, starts, 22) * (1 - smoothstep(y, 23, 33))
    weights[i * 3] = shoulder
    weights[i * 3 + 1] = ribs * x * 0.013
    weights[i * 3 + 2] = ribs * z * (z > 0 ? 0.033 : 0.013)
  }
  return (breath, left, right) => {
    const arr = p.array
    for (let k = 0; k < arr.length; k += 3) {
      if (rest[k + 1] <= starts || rest[k + 1] >= 37) continue
      const side = rest[k] < 0 ? left : right,
        w = weights[k]
      arr[k] = rest[k] + side.x * w + weights[k + 1] * breath
      arr[k + 1] = rest[k + 1] + side.y * w
      arr[k + 2] = rest[k + 2] + side.z * w + weights[k + 2] * breath
    }
    p.needsUpdate = true
    body.geometry.boundingSphere = null
  }
}

// A rigid neck stands clear of the occiput whenever the head bows, and
// shears away from the jaw on a turn. Carry each ring part of the way from
// the collar to the skull so the top stays seated inside the head.
export function neckMotion(neck, head) {
  const p = neck.geometry.attributes.position,
    n = neck.geometry.attributes.normal
  const rest = p.array.slice(),
    normals = n.array.slice()
  const pivot = head.position.clone()
  const weights = new Float32Array(p.count)
  for (let i = 0; i < p.count; i++) weights[i] = MathUtils.smoothstep(rest[3 * i + 1], 32.2, 40.4)
  const none = new Quaternion(),
    turn = new Quaternion(),
    last = new Quaternion(),
    shift = new Vector3(),
    held = new Vector3(NaN),
    v = new Vector3()
  return () => {
    shift.copy(head.position).sub(pivot)
    if (last.equals(head.quaternion) && held.equals(shift)) return
    last.copy(head.quaternion)
    held.copy(shift)
    let weight = -1
    for (let i = 0; i < p.count; i++) {
      const w = weights[i],
        k = 3 * i
      if (w !== weight) turn.copy(none).slerp(last, (weight = w))
      v.set(rest[k], rest[k + 1], rest[k + 2]).sub(pivot).applyQuaternion(turn).add(pivot).addScaledVector(shift, w)
      p.setXYZ(i, v.x, v.y, v.z)
      v.set(normals[k], normals[k + 1], normals[k + 2]).applyQuaternion(turn)
      n.setXYZ(i, v.x, v.y, v.z)
    }
    p.needsUpdate = n.needsUpdate = true
    neck.geometry.boundingSphere = null
  }
}
