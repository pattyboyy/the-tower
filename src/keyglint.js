// Brass fittings in painting coordinates. The last value is the slope
// of the local edge. Keep the optical center inside the original doorway
// without moving its interaction outline, approach or arrival.
const fittings = {
  laundry: [682, 476, 0.47], // Coin return below the red display
  linen: [202, 325, 0.45], // Front rim of the wire basket
  suite: [720, 276, 0.28],
  penthouse: [654, 354, 0.51],
  executive: [184, 259, -0.4],
  security: [653, 454, 0.52],
  horizon: [464, 264, -0.48],
  beach: [304, 289, -0.04],
  organ: [337, 321, -0.43],
  chapel: [221, 476, -0.55],
  boiler: [349, 223, -0.47],
  cider: [392, 229, -0.54],
  beekeeper: [244, 438, -0.64],
  greenhouse: [275, 549, -0.59],
  daycare: [403, 396, 0.35],
  foley: [608, 279, 0.48],
  dispatch: [373, 319, -0.49], // First meter on the bank
  pendulum: [193, 309, -0.35],
  minute: [513, 212, 0.46],
  collector: [242, 334, -0.67],
  library: [606, 196, 0], // Portrait rail
  archive: [465, 290, 0.45],
  storage: [622, 493, 0.5],
  pool: [657, 450, 0.53],
  jazz: [589, 359, 0.55],
  studio: [420, 258, -0.51],
  gondola: [597, 149, 0.18],
  reception: [568, 128, -0.44],
}

const speed = 1.36
// The reflected light on the painting and porter peaks as the moving
// highlight reaches the center of the fitting. Both use the room clock.
function reflection(time) {
  return 0.18 + 0.82 * (0.5 + 0.5 * Math.cos(time * speed)) ** 12
}

export function keyGlint(name, room, { patch, rect, lamp }) {
  for (const door of room.doors) {
    if (!door.link || door.link.signed) continue
    const [x, y, slope = 0] = fittings[name] ?? door.mark
    const size = Math.max(40, 62 * room.playerScale)
    patch('keyglint', rect(x, y, size, size), 0xffce74, 1, speed, Math.atan(slope), 0)
    lamp(x, y, size * 1.28, 0xffc26a, 0.25, reflection)
  }
}
