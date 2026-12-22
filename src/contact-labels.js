// Keep the point of the speech tag on the speaker as the camera follows
// Elias. The location, clock, portrait and actions occupy the corners.
export function placeContact(
  { x, head, feet, width, height, side, aisle },
  screen,
  corners,
  requestedLeft,
  lift = 0,
) {
  const inset = 11
  // Allow room beside a face at the current zoom. Large
  // figures can use the space between the two top corners of the HUD.
  const stature = feet - head
  const clearance = Math.max(22, Math.min(88, stature * 0.21))
  const close = Math.min(1, Math.max(0, (stature - 110) / 100))
  function topLimit(left) {
    let limit = inset
    for (const rect of corners) {
      if (!rect.width || rect.top >= screen.height / 2) continue
      const gap = Math.max(rect.left - left - width, left - rect.right)
      limit = Math.max(limit, rect.bottom + 13 - close * Math.max(0, gap - 12))
    }
    return limit
  }
  let ceiling = topLimit(x - width / 2)
  // Approach the open side before the tag reaches a corner. Keep the
  // same side when the speaker crosses the middle of the screen.
  const above = head - 9 - height
  const t = Math.max(0, Math.min(1, (ceiling + 14 - above) / (26 + close * 11)))
  if (!t) side = 0
  else if (!side || x < width + inset + clearance || x > screen.width - width - inset - clearance)
    side = x < screen.width / 2 ? 1 : -1
  const center = x + side * (width / 2 + clearance) * t * t * (3 - 2 * t)
  const left = Math.max(inset, Math.min(requestedLeft ?? center - width / 2, screen.width - width - inset))
  // Check the final span too. The arrow can lead the tag under a corner.
  if (close) ceiling = Math.max(ceiling, topLimit(left))
  let floor = screen.height - inset
  for (const rect of corners) {
    if (!rect.width || rect.top < screen.height / 2) continue
    const gap = Math.max(rect.left - left - width, left - rect.right, 0)
    floor = Math.min(floor, rect.top - 13 + Math.max(0, gap - 12))
  }
  let top = Math.max(ceiling, Math.min(above, floor - height) - lift)
  let pointer = x < left ? 'left' : x > left + width ? 'right' : 'down'
  const tip = Math.max(10, Math.min(width - 10, x - left))
  // Once the whole tag has left the frame, only show it on keyboard
  // focus. A visible sliver becomes a complete, clickable edge label.
  const distant = x < -width / 2 || x > screen.width + width / 2 || feet < 0 || head > screen.height + height + 9
  // Point up from the empty row when the usual position would cover
  // the door. Near the bottom HUD, leave the door clear from the side.
  if (aisle && !distant && left < aisle[0] + 8 && top + height > aisle[1] - 8) {
    if (feet + 10 >= ceiling && feet + 10 + height <= floor) {
      top = feet + 10
      pointer = 'up'
    } else if (aisle[0] + 8 + width <= screen.width - inset) {
      return placeContact({ x, head, feet, width, height, side }, screen, corners, aisle[0] + 8)
    } else top = Math.max(ceiling, aisle[1] - height - 8)
  }
  return { left, top, pointer, tip, distant, side }
}

// Two names can share one sight line. Leave space between the speakers
// for Elias, and turn the high tags outwards to clear both faces.
export function arrangeContacts(items, screen, corners) {
  for (const item of items) item.tag = placeContact(item, screen, corners)
  if (items.length < 2) return
  const visible = items.filter((item) => !item.tag.distant).sort((a, b) => a.x - b.x)
  for (let i = 1; i < visible.length; i++) {
    const a = visible[i - 1],
      b = visible[i]
    // Let neighbouring names make room before they reach the same row.
    // This is a function of separation so pausing or reversing is exact.
    const dy = Math.abs(a.tag.top - b.tag.top)
    const rows = dy - Math.max(a.height, b.height)
    const edge = screen.width - 11 - b.width
    // A tag pinned against a narrow screen can cover the other speaker.
    // Start raising it before the hat reaches the edge of the button.
    const room = b.tag.top > a.tag.top ? edge - a.x : b.x - 11 - a.width
    const nearEdge = Math.min(1, Math.max(0, (74 - room) / 40))
    const lift = nearEdge * Math.min(1, Math.max(0, (136 - dy) / 44))
    if (rows >= 50 && !lift) continue
    const space = Math.min(52, Math.max(14, (b.x - a.x) * 0.54))
    const gap = Math.min(space, screen.width - 22 - a.width - b.width)
    const overlap = a.tag.left + a.width + gap - b.tag.left
    if (overlap <= 0 && !lift) continue
    const u = Math.max(lift, Math.min(1, (50 - rows) / 40))
    const weight = u * u * (3 - 2 * u)
    const top = Math.min(a.tag.top, b.tag.top)
    // Keep a side tag on its side when the other name has space to slide.
    // Crossing the speaker's face is worse than shifting the lower tag.
    if (
      !lift &&
      a.tag.pointer === 'left' &&
      b.tag.pointer === 'down' &&
      a.tag.left + a.width + 16 <= b.x &&
      b.tag.left + overlap <= edge
    ) {
      b.tag = placeContact(b, screen, corners, b.tag.left + weight * overlap)
      continue
    }
    if (
      !lift &&
      b.tag.pointer === 'right' &&
      a.tag.pointer === 'down' &&
      b.tag.left - 16 >= a.x &&
      a.tag.left - overlap >= 11
    ) {
      a.tag = placeContact(a, screen, corners, a.tag.left - weight * overlap)
      continue
    }
    const split = Math.max(11, Math.min(a.tag.left - overlap / 2, edge - a.width - gap))
    const left = Math.min(placeContact({ ...a, side: -1 }, screen, corners).left, split)
    const right = Math.max(placeContact({ ...b, side: 1 }, screen, corners).left, split + a.width + gap)
    a.tag = placeContact(a, screen, corners, a.tag.left + weight * (left - a.tag.left), lift * (a.tag.top - top))
    b.tag = placeContact(b, screen, corners, b.tag.left + weight * (right - b.tag.left), lift * (b.tag.top - top))
  }
}

// At room scale there is often more space outside the painting than
// above the speaker. Prefer its nearer margin and keep the previous
// direction while walking unless it would cover a person or a door.
export function roomContacts(items, screen, corners, room) {
  const { left, right, top, bottom, doors, player } = room
  const padding = 12
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
  const blocks = [...doors, player, ...corners.filter((b) => b.width)]
  for (const item of items) {
    const { x, head, feet } = item
    blocks.push({ left: x - 15, right: x + 15, top: head - 4, bottom: feet + 4 })
  }
  for (const item of items) {
    const { x, head, feet, width: w, height: h } = item
    const narrow = screen.width < screen.height || right - left > (bottom - top) * 1.29
    const east = x > (left + right) / 2
    const south = (head + feet) / 2 > (top + bottom) / 2
    const y = head + (feet - head) * 0.24
    let best
    function tryAt(dir, x0, y0, cost) {
      const u = clamp(x0, padding, screen.width - w - padding)
      const v = clamp(y0, padding, screen.height - h - padding)
      const dx = x - clamp(x, u, u + w)
      const dy = y - clamp(y, v, v + h)
      const d = Math.hypot(dx, dy)
      if (d < 15) cost += 800
      // Avoid drawing the leader across the porter's face.
      for (let i = 1; i < 5; i++) {
        const px = x - (dx * i) / 5,
          py = y - (dy * i) / 5
        if (px > player.left && px < player.right && py > player.top && py < player.bottom) {
          cost += 58
          break
        }
      }
      if (item.dir === dir) cost -= 140
      cost += d * 0.26 + 0.45 * (Math.abs(x0 - u) + Math.abs(y0 - v))
      for (const box of blocks) {
        const dw = Math.min(u + w, box.right) - Math.max(u, box.left)
        const dh = Math.min(v + h, box.bottom) - Math.max(v, box.top)
        if (dw > -6 && dh > -6) cost += dw > 0 && dh > 0 ? 1400 + dw * dh : 120
      }
      if (best && cost >= best.cost) return
      const sx = clamp(x, u, u + w),
        sy = clamp(y, v, v + h)
      const radius = Math.min(20, Math.max(11, (feet - head) * 0.32))
      const stop = dy < 0 ? Math.min((radius * d) / Math.max(1, Math.abs(dx)), ((feet - y + 6) * d) / -dy) : radius
      best = {
        left: u,
        top: v,
        dir,
        cost,
        sx: sx - u,
        sy: sy - v,
        length: Math.max(0, d - stop),
        angle: Math.atan2(dy, dx),
      }
    }
    for (const s of [-1, 1]) {
      const horizontal = (narrow ? 110 : 0) + (s > 0 === east ? 0 : 50)
      const vertical = (narrow ? 0 : 48) + (s > 0 === south ? 0 : 30)
      const margin = s > 0 ? right - x : x - left
      const gap = clamp(margin + 10, 45, 125)
      const out = s > 0 ? x + gap : x - gap - w
      const drop = s > 0 ? feet + clamp(bottom - feet + 6, 26, 98) : head - h - clamp(head - top + 6, 28, 98)
      for (const shift of [0, -1, 1]) {
        const extra = Math.abs(shift) * 30
        tryAt('x' + s + ':' + shift, out, y - h * 0.5 + shift * (h + 13), horizontal + extra)
        tryAt('y' + s + ':' + shift, x - w * 0.5 + shift * (w * 0.62), drop, vertical + extra)
      }
    }
    item.tag = best
    item.dir = best.dir
    blocks.push({ left: best.left, right: best.left + w, top: best.top, bottom: best.top + h })
  }
}

export function contactLabels(game) {
  const hud = game.querySelectorAll('.location, .tools, #character, .actions')
  const sizes = new Map()
  let corners = []
  const screen = { width: innerWidth, height: innerHeight }
  let dirty = false
  let overview = null
  function layout(frame = overview) {
    if (!!frame !== !!overview || (frame && frame.left !== overview?.left)) dirty = true
    overview = frame
    if (!dirty) return
    dirty = false
    const items = Array.from(sizes.values()).filter((item) => item.width && item.x !== undefined)
    if (overview) roomContacts(items, screen, corners, overview)
    else arrangeContacts(items, screen, corners)
    for (const item of items) position(item)
  }
  function position(item) {
    const { btn, tag } = item
    const { left, top, pointer, tip, distant, side } = tag
    item.side = side
    btn.style.left = left + 'px'
    btn.style.top = top + 'px'
    btn.classList.toggle('overview', !!overview)
    if (overview) {
      btn.classList.remove('distant')
      delete btn.dataset.pointer
      btn.style.setProperty('--stem-x', tag.sx - 1 + 'px')
      btn.style.setProperty('--stem-y', tag.sy - 1 + 'px')
      btn.style.setProperty('--stem', tag.length + 'px')
      btn.style.setProperty('--angle', tag.angle + 'rad')
      return
    }
    item.dir = null
    btn.style.setProperty('--tip', tip + 'px')
    if (btn.dataset.pointer !== pointer) btn.dataset.pointer = pointer
    btn.classList.toggle('distant', distant)
  }
  // Read layout only when the screen, type or controls change size.
  const observer = new ResizeObserver((entries) => {
    for (const { target, borderBoxSize } of entries) {
      const item = sizes.get(target)
      if (item) {
        item.width = borderBoxSize[0].inlineSize
        item.height = borderBoxSize[0].blockSize
      }
    }
    screen.width = innerWidth
    screen.height = innerHeight
    corners = Array.from(hud, (node) => node.getBoundingClientRect())
    dirty = true
    layout()
  })
  observer.observe(game)
  for (const node of hud) observer.observe(node)
  return {
    add(btn) {
      sizes.set(btn, { btn })
      observer.observe(btn)
    },
    remove(btn) {
      observer.unobserve(btn)
      sizes.delete(btn)
      dirty = true
      btn.remove()
    },
    move(btn, x, head, feet, aisle) {
      const item = sizes.get(btn)
      if (item.x === x && item.head === head && item.feet === feet) return
      Object.assign(item, { x, head, feet, aisle })
      dirty = true
    },
    layout,
  }
}
