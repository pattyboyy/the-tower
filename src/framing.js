// Neutral feet-to-crown projection of the unscaled porter in the apartment.
// Each painting supplies one standing height in its own navigation coordinates.
const baseHeight = 104
export function playerScaleFor(standingHeight) {
  return standingHeight / baseHeight
}

export function focusY(feetY, playerScale) {
  return feetY - (baseHeight * playerScale) / 2
}

// Scale the orthographic view inversely to the model, keeping the apartment's
// framing and screen-space walking speed through every change of scenery.
export function followScale(playerScale, width, height) {
  return Math.min(height, width * 1.35) / (620 * playerScale)
}

// On phones the clock and location can share a plate above the actors.
// Stay between its lower edge and the moving top of the transcript.
export function conversationFrame(bottom, top, opening, player, actor, unit) {
  if (opening > 0) {
    // Keep both heads inside the gap. Once the shot has room below
    // the corner plates, use their full lower edge as the new ceiling.
    const span = Math.abs(player.x - actor.x) + 38 * unit
    const rise = Math.abs(player.y - actor.y) + (baseHeight + 46) * unit
    top = Math.min(top, Math.max(0, bottom - opening * rise / span))
  }
  return { height: Math.max(1, bottom - top), center: (bottom + top) / 2 }
}

// The camera centres on the midpoint of the two standing figures. Add
// room for gestures on both sides, and a margin above and below them.
export function conversationScale(player, actor, unit, width, height, margin = 23) {
  return Math.min(
    width / (Math.abs(actor.x - player.x) + 100 * unit),
    height / (Math.abs(actor.y - player.y) + (baseHeight + 2 * margin) * unit),
  )
}

// Frank and Malte have fixed conversation marks even while they walk.
// Frame the moving figure with the porter. A smooth minimum span keeps
// the lens from snapping in as they pass or changing speed at a cutoff.
export function twoShotScale(player, actor, unit, width, height) {
  const span = Math.hypot(actor.x - player.x, 176 * unit) + 74 * unit
  const rise = Math.hypot(actor.y - player.y, 80 * unit) + 128 * unit
  return Math.min(width / span, height / rise)
}

// Record the bottom edge of the walkable floors once in print units.
// Each strip covers the entire edge between survey points, including
// diagonal runs. No floor sampling or DOM measurements during movement.
export function floorProfile({ center, extent }, floors) {
  const bins = 32
  const start = center[0] - extent[0]
  const step = (extent[0] * 2) / bins
  const heights = Array(bins).fill(-Infinity)
  const index = (x) => Math.min(bins - 1, Math.max(0, Math.floor((x - start) / step)))
  for (const { boundary } of floors) {
    for (let j = 0; j < boundary.length; j++) {
      let a = boundary[j],
        b = boundary[(j + 1) % boundary.length]
      if (a.x > b.x) [a, b] = [b, a]
      const end = index(b.x)
      for (let i = index(a.x); i <= end; i++) {
        const edge = start + (b.y > a.y ? i + 1 : i) * step
        const x = Math.max(a.x, Math.min(b.x, edge))
        const y = a.x === b.x ? Math.max(a.y, b.y) : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x)
        heights[i] = Math.max(heights[i], y)
      }
    }
  }
  return heights.flatMap((y, i) => (Number.isFinite(y) ? [{ x: start + i * step, y, width: step, height: 0 }] : []))
}

// Centre on the porter in both modes. The whole painted extent stays
// visible. Keep the floor and doorways clear of the controls.
export function overviewScale({ center, extent, coverage = [] }, cx, cy, width, height) {
  const [x, y] = center
  const [w, h] = extent
  const halfW = width / 2,
    halfH = height / 2
  let scale = Math.min(halfW / (w + Math.abs(x - cx)), halfH / (h + Math.abs(y - cy)))
  // Follow the responsive breakpoints in style.css. Widths include
  // the button hit areas, their inset, and a margin around the diamonds.
  const phone = width <= 630
  const small = width <= 980 || height <= 650
  const inset = phone ? 16 : small ? 22 : Math.min(62, width * 0.031)
  const edge = phone ? 21 : small ? 23 : Math.max(22, Math.min(58, height * 0.045))
  const portrait = phone ? 61 : small ? 72 : Math.max(82, Math.min(124, width * 0.074))
  const status = phone ? 149 : small ? 191 : portrait + 66 + 5 * Math.max(15, Math.min(24, width * 0.0134))
  const actions = phone ? (width < 380 ? 178 : 240) : small ? 276 : 352
  const tools = phone ? 150 : small ? 184 : 221
  const left = halfW - inset - status - 5
  const right = halfW - inset - actions - 4
  const bottom = halfH - edge - (phone ? 76 : small ? 85 : 102)
  const base = halfH - edge - portrait - 5
  const top = halfH - edge - 48
  // If controls extend across the centre, clear them vertically. Never
  // let a corner force the camera to zoom through zero on a tiny screen.
  for (const box of coverage) {
    const west = cx - box.x
    const east = box.x + box.width - cx
    const south = box.y + box.height - cy
    const north = cy - box.y
    if (south > 0) {
      if (west > 0 || left <= 0)
        scale = Math.min(scale, Math.max(left / Math.max(1, west), Math.max(8, base) / south))
      if (east > 0 || right <= 0)
        scale = Math.min(scale, Math.max(right / Math.max(1, east), Math.max(8, bottom) / south))
    }
    if (!box.height) continue
    const clock = halfW - inset - tools
    if (north > 0 && (east > 0 || clock <= 0))
      scale = Math.min(scale, Math.max(clock / Math.max(1, east), Math.max(8, top) / north))
  }
  return scale
}
