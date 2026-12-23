// Keep the watch at the front of the hand's index buffer. Unfastening it
// skips just those triangles, leaving the articulated fingers in place.
export function serviceWatch(hand) {
  const leather = 0x77432e
  const gold = 0xffcf75
  const ink = 0x261a21
  hand.loft(leather, [
    [-2.65, 2.14, 3.27, 0.18, 0.44],
    [-2.49, 2.32, 3.4, 0.18, 1.1],
    [-0.43, 2.16, 3.03, 0.06],
    [-0.27, 2.05, 2.86, 0.04, 0.55],
  ])
  for (const [y, w, d, z] of [
    [-2.26, 2.33, 3.41, 0.17],
    [-0.67, 2.19, 3.11, 0.07],
  ]) {
    hand.grid(2, 24, (r, i, a) => hand.vertex(0xdfae79, w * Math.sin(a), y + r * 0.09, z + d * Math.cos(a)))
  }

  // Build the rolled rim, inner shadow and enamel in concentric rings.
  const y = -1.45
  const z = 0.12
  const casework = [
    [1.68, 1.96, 0x452825],
    [2.14, 2.14, 0x96653b],
    [2.56, 2.14, 0xeab566],
    [2.86, 1.97, gold],
    [2.93, 1.78, gold],
    [2.87, 1.69, ink],
    [2.81, 1.62, 0xfff2c4],
    [2.81, 1.45, 0xfff2c4],
  ]
  hand.grid(
    casework.length,
    32,
    (r, i, a) => {
      const [x, radius, color] = casework[r]
      return hand.vertex(color, x, y + radius * Math.cos(a), z + radius * Math.sin(a))
    },
    true,
    true,
  )
  hand.oval(gold, 2.36, y, z + 2.19, 0.32, 0.37, 0.23, 0, 8)

  // Match the keepsake's twelve marks and vermilion seconds hand.
  function mark(color, x, angle, start, end, width) {
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    hand.panel(
      color,
      [start, end].map((r) => [
        [x, y + r * c - width * s, z + r * s + width * c],
        [x, y + r * c + width * s, z + r * s - width * c],
      ]),
    )
  }
  for (let i = 0; i < 12; i++) {
    const cardinal = i % 3 === 0
    mark(ink, 2.83, (i * Math.PI) / 6, cardinal ? 1.08 : 1.22, 1.51, cardinal ? 0.11 : 0.07)
  }
  mark(ink, 2.85, -0.93, 0, 0.92, 0.14)
  mark(ink, 2.87, 0.59, 0, 1.13, 0.1)
  mark(0xf32b27, 2.89, 2.36, -0.24, 1.28, 0.068)
  hand.oval(gold, 2.91, y, z, 0.09, 0.18, 0.18, 0, 6)

  const end = hand.triangles.length
  hand.geometry.setDrawRange(end, Infinity)
  return (worn) => hand.geometry.setDrawRange(worn ? 0 : end, Infinity)
}
