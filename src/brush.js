// The brush. There is no painting of anywhere outside the tower, so those places
// are made in code: a flat picture first, gone over again in short strokes of
// whatever colour is found under them. quay.js and lighthouse.js draw with it.
export const W = 1600
export const H = 1000
// Every random thing out here is the same every night.
export function chance(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })
export function shape(c, fill, ...points) {
  c.fillStyle = fill
  c.beginPath()
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.closePath()
  c.fill()
}
export const fade = (c, x0, y0, x1, y1, ...stops) => {
  const g = c.createLinearGradient(x0, y0, x1, y1)
  for (const [at, colour] of stops) g.addColorStop(at, colour)
  return g
}
export function glow(c, x, y, r, colour, flat = 1) {
  c.save()
  c.translate(x, y)
  c.scale(1, flat)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
  g.addColorStop(0, colour)
  g.addColorStop(1, colour.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(-r, -r, 2 * r, 2 * r)
  c.restore()
}

// --- the brush ---------------------------------------------------------------
// Broad strokes everywhere, then narrower ones only where what is on the canvas
// is not yet what it should be. They lie along an edge if there is one, and otherwise the way
// that part of the picture runs. People are gone over more carefully.
export function paint(draw, grain, people) {
  const flat = sheet(W, H)
  draw(flat.getContext('2d'))
  const out = sheet(W, H)
  const c = out.getContext('2d', { willReadFrequently: true })
  const random = chance(41)
  const read = (blur) => {
    const s = sheet(W, H)
    const t = s.getContext('2d', { willReadFrequently: true })
    if (blur) t.filter = 'blur(' + blur + 'px)'
    t.drawImage(flat, 0, 0)
    return t.getImageData(0, 0, W, H).data
  }
  c.filter = 'blur(14px)'
  c.drawImage(flat, 0, 0)
  c.filter = 'none'
  c.lineCap = 'round'
  const luma = (d, i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]
  const spot = (x, y) => 4 * (Math.min(H - 1, Math.max(0, y | 0)) * W + Math.min(W - 1, Math.max(0, x | 0)))
  for (const [size, blur, keep] of [[30, 9, 0], [15, 5, 30], [7, 2, 34], [3.4, 0, 38]]) {
    const seen = read(blur)
    const under = c.getImageData(0, 0, W, H).data
    const step = size * 0.72
    const at = []
    for (let y = 0; y < H + step; y += step) for (let x = 0; x < W + step; x += step) at.push([x + (random() - 0.5) * step * 1.6, y + (random() - 0.5) * step * 1.6])
    for (let i = at.length - 1; i > 0; i--) {
      const j = (random() * (i + 1)) | 0
      ;[at[i], at[j]] = [at[j], at[i]]
    }
    for (const [x, y] of at) {
      const i = spot(x, y)
      const off = Math.abs(seen[i] - under[i]) + Math.abs(seen[i + 1] - under[i + 1]) + Math.abs(seen[i + 2] - under[i + 2])
      const near = people.some(([left, top, right, foot]) => x > left && x < right && y > top && y < foot)
      if (off < (near && size < 20 ? 12 : keep)) continue
      const gx = luma(seen, spot(x + size * 0.6, y)) - luma(seen, spot(x - size * 0.6, y))
      const gy = luma(seen, spot(x, y + size * 0.6)) - luma(seen, spot(x, y - size * 0.6))
      const a = (Math.hypot(gx, gy) > 7 ? Math.atan2(gx, -gy) : grain(x, y)) + (random() - 0.5) * 0.36
      let long = size * (1.5 + 2.2 * random()) * (size < 5 ? 0.8 : 1) * (near ? 0.7 : 1)
      // A stroke stops where the thing it is painting stops.
      const [ex, ey] = [Math.cos(a) * long * 0.5, Math.sin(a) * long * 0.5]
      if ([spot(x + ex, y + ey), spot(x - ex, y - ey)].some((j) => Math.abs(luma(seen, j) - luma(seen, i)) > 16)) long = size * 0.4
      const shift = (random() - 0.5) * 13
      const warm = (random() - 0.5) * 6
      c.strokeStyle = 'rgba(' + (seen[i] + shift + warm) + ',' + (seen[i + 1] + shift) + ',' + (seen[i + 2] + shift - warm) + ',' + (0.62 + 0.3 * random()) + ')'
      c.lineWidth = size * (0.65 + 0.5 * random())
      const bend = (random() - 0.5) * size * 0.7
      const [dx, dy] = [Math.cos(a) * long * 0.5, Math.sin(a) * long * 0.5]
      c.beginPath()
      c.moveTo(x - dx, y - dy)
      c.quadraticCurveTo(x - dy * (bend / long), y + dx * (bend / long), x + dx, y + dy)
      c.stroke()
    }
  }
  return out
}

// --- what is in more than one of them ----------------------------------------
export function sky(c, line, top, low) {
  c.fillStyle = fade(c, 0, 0, 0, line, [0, top], [0.62, '#16262e'], [1, low])
  c.fillRect(0, 0, W, line)
  const random = chance(7)
  for (let i = 0; i < 46; i++) {
    const y = random() * line * 0.86
    c.globalAlpha = 0.05 + 0.1 * random()
    c.fillStyle = random() < 0.4 ? '#3a4a4c' : '#0b1318'
    c.beginPath()
    c.ellipse(random() * W, y, 130 + 260 * random(), 12 + 34 * random(), -0.12, 0, 7)
    c.fill()
  }
  c.globalAlpha = 1
}
// A head and a coat, from the collar down. He stands as he has been taught to.
export function person(c, x, y, tall, { coat, light, hair, skin, lean = 0, way = 1, collar, back }) {
  const u = tall / 100
  const at = (dx, dy) => [x + way * dx * u + lean * dy * u, y - dy * u]
  shape(c, '#0d0f10', at(-9, 0), at(-8, 34), at(9, 34), at(8, 0), at(2, 0), at(1, 22), at(-1, 22), at(-3, 0))
  shape(c, coat, at(-15, 22), at(-14, 58), at(-13, 80), at(-6, 86), at(7, 86), at(13, 79), at(13, 56), at(16, 21))
  // The side of him that is turned to the lamps.
  shape(c, light, at(7, 86), at(13, 79), at(13, 56), at(16, 21), at(9, 21), at(8, 60))
  shape(c, coat, at(-13, 80), at(-17, 60), at(-13, 44), at(-8, 46), at(-9, 76))
  if (collar) shape(c, light, at(-7, 85), at(-6, 93), at(1, 88), at(8, 93), at(9, 85), at(1, 82))
  c.fillStyle = skin
  c.beginPath()
  c.ellipse(...at(1.5, 94), 5.2 * u, 6.6 * u, 0, 0, 7)
  c.fill()
  c.fillStyle = hair
  c.beginPath()
  c.ellipse(...at(-0.4, 96.4), 6.2 * u, 5.9 * u, 0, 0, 7)
  if (back) c.ellipse(...at(0.6, 94.4), 6 * u, 6.8 * u, 0, 0, 7)
  c.fill()
  // The deck lamp, on the side of a head.
  if (back) shape(c, '#6b5138', at(2.6, 101), at(5.6, 98.6), at(6.8, 95), at(6.2, 90), at(4.4, 89), at(4.8, 95))
  if (!back) shape(c, skin, at(2.5, 90), at(6.8, 91), at(6.9, 97), at(3.4, 98.4))
}
export function seated(c, x, y, tall, { coat, light, hair, skin, way = 1, collar }) {
  const u = tall / 100
  const at = (dx, dy) => [x + way * dx * u, y - dy * u]
  shape(c, '#0d0f10', at(6, 26), at(24, 26), at(25, -9), at(17, -9), at(15, 14), at(6, 14))
  shape(c, coat, at(-12, 14), at(-13, 40), at(-10, 58), at(-4, 64), at(7, 64), at(12, 56), at(13, 32), at(25, 29), at(24, 14))
  shape(c, light, at(7, 64), at(12, 56), at(13, 32), at(25, 29), at(23, 23), at(9, 27), at(6, 48))
  if (collar) shape(c, light, at(-6, 63), at(-5, 71), at(1, 66), at(8, 71), at(9, 63), at(1, 60))
  c.fillStyle = skin
  c.beginPath()
  c.ellipse(...at(1.6, 72), 5.2 * u, 6.6 * u, 0, 0, 7)
  c.fill()
  c.fillStyle = hair
  c.beginPath()
  c.ellipse(...at(-0.3, 74.4), 6.2 * u, 5.9 * u, 0, 0, 7)
  c.fill()
  shape(c, skin, at(2.6, 68), at(6.8, 69), at(6.9, 75), at(3.4, 76.4))
}

// The two of them, by whatever light there is.
export const porter = { coat: '#5e4329', light: '#a87a45', hair: '#1a1412', skin: '#a87a58' }
export const sister = { coat: '#4b5354', light: '#a08a66', hair: '#1b1512', skin: '#b78a66', collar: true }
