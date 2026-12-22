import { railings } from './railings.js'
import { clamp, cos, sin } from './navigation.js'

// Evaluate the rails at the porter's elevation, in his local walking
// frame. Use independent limits so he can still stride along a railing
// and swing the arm on its open side. Reuse the buffers between frames.
export function railPose(name, scale) {
  const spans = []
  for (const { points, drop, h, levels } of railings[name] ?? []) {
    const line = points.map(([x, y], i) => ({ x, y: y + drop, h: levels?.[i] ?? h }))
    for (let i = 1; i < line.length; i++) spans.push([line[i - 1], line[i]])
  }
  if (!spans.length) return
  const pose = { left: 0, right: 0, ahead: Infinity, behind: Infinity }
  return (p, yaw) => {
    pose.left = pose.right = 0
    pose.ahead = pose.behind = Infinity
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    for (const [a, b] of spans) {
      const dx = b.x - a.x,
        dy = (b.y - a.y) / sin
      const t =
        a.h !== b.h
          ? clamp((p.h - a.h) / (b.h - a.h), 0, 1)
          : clamp(((p.x - a.x) * dx + ((p.y - a.y) * dy) / sin) / (dx * dx + dy * dy), 0, 1)
      const dh = (a.h + t * (b.h - a.h) - p.h) / scale
      if (Math.abs(dh) > 24) continue
      const x = (a.x + dx * t - p.x) / scale
      const z = ((a.y - p.y) / scale + dh * cos) / sin + (dy * t) / scale
      // Fade out at the ends of a flight instead of snapping at the landing.
      const gap = Math.hypot(x, z) + Math.abs(dh) * 1.6
      if (gap >= 56) continue
      const side = (c * x - s * z) / (Math.hypot(x, z) || 1)
      const forward = (s * x + c * z) / (Math.hypot(x, z) || 1)
      const amount = clamp((41 - gap) / 20, 0, 1)
      const tuck = amount * amount * (3 - 2 * amount)
      pose.right = Math.max(pose.right, tuck * clamp(1 + side, 0, 1))
      pose.left = Math.max(pose.left, tuck * clamp(1 - side, 0, 1))
      // Project the toe box onto the contact normal. A parallel rail
      // imposes no limit on forward travel.
      if (Math.abs(forward) > 0.08) {
        const limit = Math.max(0, gap - 10 * Math.abs(side) - 1) / Math.abs(forward)
        if (forward > 0) pose.ahead = Math.min(pose.ahead, limit)
        else pose.behind = Math.min(pose.behind, limit)
      }
    }
    return pose
  }
}
