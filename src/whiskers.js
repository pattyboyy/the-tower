import { sin } from './navigation.js'

// Retain the two dashes and listening pause. Travel drives each bound,
// so the feet and tail slow down as the mouse approaches its stop.
function ramp(value) {
  const u = Math.max(0, Math.min(1, value))
  return u * u * (3 - 2 * u)
}

export function floorMouse(fx, scale, x, y, width, rise) {
  const unit = 11.7 * scale
  const slope = (2 * rise) / width
  const half = 1.9 * unit
  const strip = fx.rect(x, y, 2 * half, 1.84 * unit, slope * half)
  const mesh = fx.patch('scurry', strip, 0x120e0c, 1, 0, slope, 0)
  const u = mesh.material.uniforms
  const distance = Math.hypot(width, (2 * rise) / sin) / unit

  return (time, reduced) => {
    const sec = reduced ? 2.18 : (time + 0.7) % 18
    const first = (sec - 0.3) / 1.33
    const second = (sec - 3.08) / 1.64
    const fraction = 0.43 * ramp(first) + 0.68 * ramp(second) - 0.047
    mesh.visible = fraction > 0 && fraction < 1
    if (!mesh.visible) return
    const offset = (fraction - 0.5) * width
    mesh.position.set(offset, 0, (slope * offset) / sin)
    u.amount.value = ramp(Math.min(fraction, 1 - fraction) * 15)
    u.phase.value = fraction * distance * 2.17
    const step = first < 1 ? first : second
    u.speed.value = ramp(7 * step) * ramp(7 * (1 - step))
  }
}
