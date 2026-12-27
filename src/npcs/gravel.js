import { makeShadow } from '../porter.js'
import { box, sides, sin, cos, ease } from './workshop.js'

// The tray is a fixed part of Ada's mark. Reuse the same soft falloff
// under the frame and at the four points where the rubber touches the rug.
function stand(table) {
  const [pad, foot] = makeShadow(table)
  pad.position.set(-1.2, -44.3, 1.8)
  pad.scale.set(1.04, 0.67, 1)
  pad.material.opacity = 0.37
  foot.rotation.z = 0
  foot.scale.set(0.145, 0.145, 1)
  foot.material.opacity = 0.62
  for (const s of sides) {
    box(table, 0x3e3530, 0, -31, 7 * s, 30, 1.24, 1.24)
    box(table, 0x3e3530, 15 * s, -31, 0, 1.24, 1.24, 14)
    for (const q of sides) {
      const x = s * 15, z = q * 7
      const shadow = s === -1 && q === -1 ? foot : foot.clone()
      shadow.position.set(x, -44.35, z)
      if (shadow !== foot) table.add(shadow)
      table.fabric = [0.52, 0.38, 0.16]
      table.loft(0x423936, [
        [-44, 1.01, 1.01, z, 0.57, x], [-29, 1.16, 1.16, z, 1.1, x],
        [-6, 1.28, 1.28, z, 0.97, x], [-2, 1.39, 1.39, z, 0.5, x],
      ], 8)
      for (const y of [-31, -6.5])
        table.loft(0xba8c4e, [[y - 0.7, 1.5, 1.5, z, 0.55, x], [y + 0.7, 1.5, 1.5, z, 1, x]], 8)
      table.fabric = null
      table.loft(0x2b2222, [[-45, 1.68, 1.68, z, 0.54, x], [-42.6, 1.41, 1.41, z, 1, x]], 8)
      table.stroke(0x413333, [[x * 0.48, -2.7, z], [x, -14.2, z]], 0.62)
    }
  }
  box(table, 0x463025, 0, -1, 0, 37, 4, 19)
  for (const q of sides) {
    box(table, 0x895434, 0, 0, 9.4 * q, 38.6, 4.4, 1.2)
    box(table, 0x865330, 18.7 * q, 0, 0, 1.2, 4.4, 20)
    box(table, 0xc58e54, 0, 2.19, 9.4 * q, 38.6, 0.35, 1.32)
    box(table, 0xc58e54, 18.7 * q, 2.19, 0, 1.32, 0.35, 18.2)
    box(table, 0x553523, 0, -1.95, 9.4 * q, 38.6, 0.66, 1.28)
    for (const s of sides) {
      table.fabric = [0.54, 0.53, 0.1]
      box(table, 0x686057, s * 17.8, 0, 10 * q, 3.2, 4.52, 0.3)
      box(table, 0x686057, s * 19.3, 0, 8.6 * q, 0.27, 4.52, 3.1)
      box(table, 0xe4b76d, s * 17.36, 0.41, 10.2 * q, 0.78, 0.78, 0.42)
      box(table, 0xe4b76d, s * 19.5, 0.41, 8.07 * q, 0.42, 0.78, 0.78)
      table.fabric = null
    }
  }
}

// Low, irregular crowns sit in a dark bed. The sides below the gravel
// line never show, even when the sound artist lays the halves down.
export function gravelTray(table) {
  stand(table)
  const stones = []
  const chance = (i, k) => {
    const v = sin(i * 12.9898 + k * 78.233) * 43758.5453
    return v - Math.floor(v)
  }
  const palette = [0x82796e, 0x987c60, 0x545155, 0xaaa08b, 0x63645d, 0x8a8272, 0xb59f83]
  const profile = [[0.76, 0.88, 0.28], [1.23, 1, 0.64], [1.91, 0.72, 0.96], [2.24, 0.025, 1.08]]
  const start = table.vertices.length
  for (let i = 0; i < 98; i++) {
    const row = Math.floor(i / 14)
    const x = (i % 14 - 6.5) * 2.46 + (row % 2 ? 0.44 : -0.44) + 1.23 * (chance(i, 1) - 0.5)
    const z = (row - 3) * 2.39 + 1.54 * (chance(i, 2) - 0.5)
    const pigment = palette[Math.floor(palette.length * chance(i, 4))]
    const w = 1.04 + 0.92 * chance(i, 3)
    const h = 0.52 + 0.68 * chance(i, 5)
    const d = 1.31 + 0.49 * chance(i, 7)
    const edge = 1 - 0.32 * Math.max(ease(Math.abs(x), 13, 17), ease(Math.abs(z), 5, 8))
    // At the bottom of a step the rim is just behind the centre of the tray.
    // Stones inside the cut sink a little, those at the edge kick out and fall back.
    const dx = x - Math.sign(x) * 8.8
    const dz = z + 2.7
    const radius = Math.hypot(dx, dz)
    const kick = edge * (1 - ease(Math.abs(radius - 6.2), 0.35, 2.1)) * (0.3 + 0.9 * chance(i, 8))
    stones.push({
      x: x + table.position.x, z: z + table.position.z, light: -1,
      side: x < 0 ? 0 : 1, kick, sink: 0.53 * (1 - ease(radius, 4.4, 6.1)),
      dx: dx / 7, dz: dz / 7, lift: 0, spread: 0,
      start: 0.4 + 0.06 * chance(i, 9), duration: 0.19 + 0.16 * kick,
    })
    table.grid(profile.length, 7, (r, j, a) => {
      const [y, radius, shade] = profile[r]
      const R = radius * (0.85 + 0.31 * chance(i, j + 10))
      const u = a + 4.37 * i
      return table.vertex(pigment, x + R * w * sin(u), 0.76 + (y - 0.76) * h + 0.17 * R * cos(u),
        z + R * d * cos(u), shade * edge)
    })
  }
  const end = table.vertices.length
  let base, bed
  return (halves, strokes) => {
    const position = table.geometry.attributes.position
    bed ??= position.array.slice(start, end)
    const attr = table.geometry.attributes.color
    base ??= attr.array.slice(start, end)
    const stride = (end - start) / stones.length
    let changed = false, moved = false
    for (let i = 0; i < stones.length; i++) {
      const stone = stones[i]
      const stroke = strokes[stone.side]
      const flight = (stroke.phase - stone.start) / stone.duration
      const spread = flight > 0 && flight < 1 ? 4 * flight * (1 - flight) * stroke.strength * stone.kick : 0
      const lift = spread * 1.81 - stroke.pressure * stone.sink
      if (lift !== stone.lift || spread !== stone.spread) {
        // Move the entire pebble rigidly, retaining the original normals.
        stone.lift = lift
        stone.spread = spread
        for (let j = i * stride; j < (i + 1) * stride; j += 3) {
          position.array[start + j] = bed[j] + spread * stone.dx
          position.array[start + j + 1] = bed[j + 1] + lift
          position.array[start + j + 2] = bed[j + 2] + spread * stone.dz
        }
        moved = true
      }
      // Cast from the high studio window. Follow the lifted pebbles,
      // tightening the contact underneath the white lip as it lands.
      const px = stone.x + spread * stone.dx
      const pz = stone.z + spread * stone.dz
      let shade = 1
      for (const shell of halves) {
        const { x, y, z } = shell.position
        const gap = Math.max(0, y - table.position.y - 7.6 - lift)
        const dx = px - x, dz = pz - z
        const penumbra = 1 + 0.17 * gap
        const cast = (dx + gap * 0.36) ** 2 + (dz - gap * 0.42) ** 2
        const umbra = 1 - ease(cast, (5.9 - penumbra) ** 2, (6.8 + penumbra) ** 2)
        const contact = (1 - ease(gap, 0, 8)) * (1 - ease(dx * dx + dz * dz, 16, 66))
        shade *= (1 - 0.81 * umbra) * (1 - 0.68 * contact)
      }
      if (shade === stone.light) continue
      stone.light = shade
      // A little cool fill survives in the window shadow.
      const red = 1.23 * shade, green = 0.023 + 1.09 * shade, blue = 0.095 + 0.86 * shade
      for (let j = i * stride; j < (i + 1) * stride; j += 3) {
        attr.array[start + j] = base[j] * red
        attr.array[start + j + 1] = base[j + 1] * green
        attr.array[start + j + 2] = base[j + 2] * blue
      }
      changed = true
    }
    if (moved) {
      position.clearUpdateRanges()
      position.addUpdateRange(start, end - start)
      position.needsUpdate = true
    }
    if (changed) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(start, end - start)
      attr.needsUpdate = true
    }
  }
}
