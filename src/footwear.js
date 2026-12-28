// One mesh per ankle. The shaft follows the shin through bootFlex, while
// both tread blocks keep the heel and toe pivots used by gait.js.
export function orchardBoot(foot, s) {
  const rubber = 0xe3ddc4,
    edge = 0xaa9c79,
    sole = 0x302625
  foot.loft(edge, [
    [14.77, 5.61, 5.95, -0.65],
    [15.41, 5.66, 6, -0.64],
  ])
  foot.loft(0xf4edce, [
    [15.5, 5.62, 5.99, -0.64, 0.6],
    [16.0, 5.91, 6.19, -0.61],
    [16.94, 5.85, 6.13, -0.55, 1.14],
    [17.2, 5.41, 5.89, -0.54, 0.84],
  ])
  foot.stroke(
    edge,
    [
      [5.09 * s, 8.0, 0],
      [5.22 * s, 10.0, -0.25],
      [5.53 * s, 15.0, -0.46],
    ],
    0.22,
  )
  foot.stroke(
    0x926136,
    [
      [5.7 * s, 15.6, -1],
      [6.01 * s, 18.3, -1],
      [5.3 * s, 18.8, -0.94],
      [4.85 * s, 16.9, -0.89],
    ],
    0.7,
    [1, 0, 0],
    0.35,
  )
  // The moulded heel patch is thickest at the back. It disappears
  // into the sides just above the welt.
  foot.loft(0xc2b699, [
    [-3.42, 4.77, 5.04, -1.4, 0.85],
    [-1.91, 4.81, 5.01, -1.58],
    [0.29, 4.62, 4.99, -1.09],
    [1.26, 3.78, 4.61, -1.12],
  ])
  foot.stroke(
    0xb09466,
    [
      [0, 1.02, -5.62],
      [0, 4.36, -5.46],
      [0, 8, -5.73],
      [0, 14.85, -6.64],
    ],
    0.54,
    [0, 0, 1],
    0.32,
  )
  foot.loft(sole, [
    [-6, 4.3, 4.29, -1.7],
    [-4, 4.6, 4.71, -1.7],
  ])
  foot.loft(sole, [
    [-6, 4.66, 5.22, 8.14],
    [-4.29, 4.69, 5.8, 8.1],
  ])
  foot.loft(0x46352c, [
    [-5.05, 4.72, 9.92, 3.81],
    [-4.15, 5.12, 10.43, 3.85],
    [-3.7, 5.1, 10.38, 3.84, 1.4],
  ])
  foot.loft(edge, [
    [-4, 5.11, 10.41, 3.86],
    [-3.21, 5.03, 10.32, 3.86],
  ])
  foot.loft(rubber, [
    [-3.38, 4.94, 10.13, 3.87, 0.77],
    [-2, 4.91, 10.19, 3.86],
    [-0.41, 4.72, 9.68, 3.57, 1.04],
    [0.65, 4.51, 8.05, 2.63, 1.12],
    [1.3, 4.85, 6.32, 1],
    [2.18, 5.08, 5.59, 0.25, 0.76],
    [3.05, 5.39, 5.52, 0.16, 1.08],
    [4.62, 5.2, 5.35, 0, 0.86],
    [5.47, 5.37, 5.6, 0, 1.07],
    [7.92, 5.04, 5.32, -0.4, 0.82],
    [13.7, 5.52, 5.86, -0.7],
    [16.3, 5.62, 5.88, -0.61],
  ])
  foot.stroke(
    edge,
    [
      [-4.1, -3, 9.29],
      [-3, 0.16, 9],
      [0, 0.86, 8.8],
      [3, 0.16, 9],
      [4.1, -3, 9.29],
    ],
    0.17,
  )
}

export function rinkSkate(foot, s) {
  const hide = 0x56352d,
    steel = 0xc2d4d7
  foot.loft(0x936342, [
    [7.76, 5.41, 5.59, -0.4],
    [8.73, 5.52, 5.76, -0.4],
  ])
  foot.loft(0x241a19, [
    [-2.84, 4.36, 9.68, 3.8],
    [-1.86, 4.71, 10.07, 3.8],
  ])
  foot.loft(0x956241, [
    [-2.1, 4.75, 10.12, 3.8],
    [-1.55, 4.79, 10.15, 3.8],
  ])
  foot.loft(hide, [
    [-1.57, 4.68, 10, 3.8],
    [0.14, 4.53, 9.72, 3.86],
    [1.5, 4.11, 8.5, 3.05, 1.21],
    [2, 4.5, 6.59, 1.49],
    [3.8, 5.28, 5.52, 0.16],
    [5.1, 5.16, 5.4, 0],
    [8.43, 5.24, 5.59, -0.4],
  ])
  // Ankle quarters, stitched along the outer side of the vamp.
  foot.stroke(
    0xa7784e,
    [
      [4.19 * s, -1.19, 7.13],
      [4.61 * s, 0.37, 4.77],
      [4.71 * s, 1.93, 2.37],
      [5.37 * s, 3.98, -0.15],
      [4.69 * s, 5.53, -2.32],
    ],
    0.18,
  )
  foot.stroke(
    0x362026,
    [
      [-3.8, -1.37, 9.37],
      [-2.98, 0.52, 9.04],
      [0, 1.85, 9.26],
      [2.98, 0.52, 9.04],
      [3.8, -1.37, 9.37],
    ],
    0.19,
  )
  for (let i = 0; i < 6; i++) {
    const z = [8.24, 7, 6.12, 5.52, 5.45, 5.27][i],
      y = 2.02 + i * 1.07

    for (const side of [-1, 1]) foot.oval(0xe9b967, side * 2.36, y, z - 0.63, 0.38, 0.39, 0.31, 0, 6)
    foot.stroke(
      0xd8b992,
      [
        [-2.35, y, z - 0.62],
        [0, y + 0.38, z + 0.35],
        [2.35, y, z - 0.62],
      ],
      0.24,
    )
  }
  for (const z of [-2.84, 8.72])
    foot.loft(
      steel,
      [
        [-5.38, 0.68, 1.21, z],
        [-3.17, 0.96, 1.69, z],
        [-2.71, 2.69, 3.35, z],
      ],
      12,
    )
  // The edge meets the same plane as the leather shoes. Curl the
  // tip up only beyond the last point of contact during toe-off.
  const runner = [
    [-6.88, -5.18],
    [-6, -5.46],
    [1, -5.46],
    [9.1, -5.46],
    [13.36, -5.46],
    [14.17, -4.58],
    [14.6, -3.08],
  ]
  foot.grid(
    runner.length,
    6,
    (j, i) => {
      const [z, y] = runner[j],
        x = [-0.39, -0.26, 0.26, 0.39, 0.39, -0.39][i]
      return foot.vertex(
        steel,
        x,
        y + [-0.33, -0.54, -0.54, -0.33, 0.52, 0.52][i],
        z,
        [0.6, 1.6, 1.6, 0.6, 0.95, 0.95][i],
      )
    },
    true,
    true,
  )
}

// Pull the trouser break inside a tall upper. Use the unmodified cut
// on each change so switching back to low shoes restores it exactly.
export function trouserFit(knee, foot) {
  const { geometry } = knee
  const p = geometry.attributes.position
  const cloth = p.array.slice()
  // Low shoes lift the front edge of the cloth on a planted heel and
  // carry its back edge on toe-off. Fade the bend out under the calf.
  const weights = new Float32Array(p.count)
  for (let i = 0; i < p.count; i++) {
    const t = Math.min(1, Math.max(0, (-p.getY(i) - 12) / 10))
    weights[i] = t * t * (3 - 2 * t)
  }
  let last = 0
  let tucked = false
  function bend() {
    if (tucked) return
    const { x, y, z, w } = foot.quaternion
    const pitch = Math.max(-0.45, Math.min(0.45, 2 * (w * x - y * z)))
    if (Math.abs(pitch - last) < 0.002) return
    last = pitch
    for (let i = 0; i < p.count; i++) {
      if (!weights[i]) continue
      const k = weights[i] * pitch * 0.58
      const y = cloth[i * 3 + 1]
      const z = cloth[i * 3 + 2]
      p.setY(i, y - k * z)
      p.setZ(i, z + k * (y - foot.position.y))
    }
    p.needsUpdate = true
    geometry.computeVertexNormals()
  }
  function tuck(inside) {
    tucked = inside
    p.array.set(cloth)
    if (inside) {
      for (let i = 0; i < p.count; i++) {
        const t = Math.min(1, Math.max(0, (-p.getY(i) - 15) / 5))
        const k = 1 - 0.46 * t
        p.setX(i, p.getX(i) * k)
        p.setZ(i, p.getZ(i) * k)
      }
    }
    p.needsUpdate = true
    geometry.computeVertexNormals()
    last = 0
  }
  return { tuck, bend }
}
