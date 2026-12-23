const { sin, cos, PI } = Math

// The band sits diagonally over a short, loose crop. Leave a ridge of
// curls above it, with the fringe brushed across from Ada's left.
export function copperCrop(head, hair) {
  head.fabric = [0.57, 0, 0.49]
  head.oval(0x4d211a, 0, 10.19, -1.08, 7.23, 6.74, 7.49, 0, 22)
  head.oval(hair, 0.61, 13.15, -1.72, 6.63, 4.48, 6.92, 0.16, 21)

  // Taper the outer edge of each wave. A broken copper thread catches
  // the same side of the light all the way around the bend.
  const chestnut = [0x542218, 0x6c2917, 0x411918, 0x76301c]
  const copper = [0x9e4221, 0xad4f27, 0x90361b, 0xb45a28]
  function wave(path, radius, normal, tone) {
    head.stroke(chestnut[tone], path, radius, normal, 0.84, 7)
    const shine = path
      .filter((_, j) => j % 3 !== 1 || j === path.length - 1)
      .map(([x, y, z, w = 1], j, points) => {
        const offset = 0.81 * radius * w
        const taper = !j || j === points.length - 1 ? 0.04 : w * (0.71 + 0.29 * sin(j * 2.07 + tone))
        return [x + normal[0] * offset, y + normal[1] * offset, z + normal[2] * offset, taper]
      })
    head.stroke(copper[tone], shine, 0.126 * radius, normal, 0.57, 4)
  }

  // The ends spring up in little spirals, with an irregular outer row
  // rising from the edge of the band. Shorter loops fill in the crown.
  for (let i = 0; i < 18; i++) {
    const outer = i < 12
    const a = i * PI / (outer ? 6 : 3) + 0.22 + 0.12 * sin(4 * i)
    const x = sin(a), z = cos(a)
    const h = outer ? 14.08 + 2.53 * z + 0.75 * sin(8 * a) : 17.16 + 0.59 * cos(3 * a)
    const radius = outer ? 6.89 - 1.79 * Math.max(z, 0) : 2.54
    const turn = i % 3 ? 1 : -1
    const path = Array.from({ length: 11 }, (_, j) => {
      const t = j / 10
      const phase = t * 7.24 - 1.84 + sin(7 * i)
      const u = turn * (1.85 * cos(phase) + 1.12 * (t - 0.5))
      const dy = (1.68 + 0.32 * sin(i)) * sin(phase)
      const r = radius + 1.24 * (t - 0.5) + 0.46 * cos(phase + i * 4) + (outer ? 0.52 : 0.08) * dy
      return [x * r + z * u, h + dy - 0.48 + t, z * r - x * u - 0.95,
        [0.17, 0.79, 1, 1.04, 1.09, 1, 0.96, 0.88, 0.71, 0.44, 0.035][j]]
    })
    wave(path, 1.04 + 0.13 * sin(i * 7), [x * 0.77, 0.63, z * 0.77], i % 4)
  }
  // The parting continues in two S-shaped waves over the back.
  for (const s of [-1, 1]) {
    wave([[0, 16.32, 1.14, 0.43], [2.8 * s, 18.05, -0.82],
      [3.24 * s, 18.71, -2.56], [1.65 * s, 18.33, -4.29],
      [1.94 * s, 17.41, -5.88], [3.73 * s, 15.89, -6.24, 0.87],
      [5.22 * s, 15, -5.19, 0.49], [4.65 * s, 15.48, -3.92, 0.05]],
      1.32, [0.37 * s, 0.85, -0.39], s < 0 ? 3 : 0)
  }
  wave([[-2.61, 16.49, -1, 0.41], [-4.46, 17.62, -1.76],
    [-5.69, 17.14, -3.48], [-5.94, 16.07, -4.48],
    [-4.87, 15.63, -5.58, 0.91], [-3.51, 16.02, -5.34, 0.56],
    [-3.71, 16.54, -4.39, 0.04]], 1.05, [-0.68, 0.68, -0.24], 1)
  // Roll the ends under at the nape, just above the listening set.
  for (let i = 0; i < 10; i++) {
    const a = 1.91 + 0.274 * i
    const x = sin(a), z = cos(a)
    const low = 4.58 + 1.09 * cos(4.6 * i)
    const path = [[6.9, 10, 0, 0.48], [7.9, 8.5, -0.9, 1], [8.46, 6.4, 0, 1.13],
      [8.86, low + 0.61, 1.41, 0.85], [8.54, low - 0.41, 0.3, 0.56],
      [8.14, low, -0.89, 0.31], [8.57, low + 0.98, -1.24, 0.04]]
    wave(path.map(([r, y, u, w]) => [x * r + z * u, y, z * r - x * u, w]),
      1.19, [x, 0.08, z], i % 4)
  }

  // The striped silk presses the crown in at the sides.
  const startBand = head.vertices.length / 3
  head.fabric = [0.56, 0, 0.58]
  const rows = [
    [-1.85, 7.13, 0x172c27], [-1.74, 8.39, 0x113532], [-1.41, 8.67, 0x235551],
    [-0.53, 8.78, 0x1d4743], [-0.21, 8.73, 0x133938], [-0.15, 8.77, 0x9eaf7d],
    [0.27, 8.81, 0xb6c491], [0.38, 8.8, 0x193431], [0.86, 8.83, 0x255750],
    [1.5, 8.66, 0x18443e], [1.72, 8.29, 0x102e2d], [1.71, 6.61, 0x122522],
  ]
  head.grid(rows.length, 56, (i, j, a) => {
    const [h, radius, color] = rows[i]
    const ripple = sin(4 * a + 0.48) + 0.43 * cos(7 * a + 0.3 * h)
    const r = radius + 0.096 * ripple - 1.37 * Math.max(0, cos(a)) ** 2
    const y = 11.14 + 2.97 * cos(a) + 0.39 * sin(a) + h + 0.19 * ripple
    return head.vertex(color, r * sin(a), y, r * cos(a) - 0.4, 0.91 + 0.09 * ripple)
  })
  head.userData.headband = [startBand, head.vertices.length / 3]

  head.fabric = [0.57, 0, 0.49]
  head.oval(0x481d15, 0, 11.84, 4.96, 5.39, 1.85, 2.02, 0, 18)
  wave([[4.98, 11.1, 4.25, 0.36], [3.53, 12.46, 5.55], [1.41, 12.44, 6.67],
    [-0.87, 10.79, 7.41], [-3.02, 10.51, 6.96], [-4.96, 11.31, 5.95, 0.64],
    [-5.04, 12.21, 5.42, 0.05]], 0.95, [0, 0.12, 1], 1)
  wave([[2.94, 12.56, 6.37, 0.52], [1.88, 11.93, 7.06], [0.71, 9.76, 7.45],
    [-0.88, 9.32, 7.37, 0.74], [-2.59, 9.68, 7.08, 0.22], [-4, 9.37, 6.2, 0.05]],
    0.54, [0, 0, 1], 0)
  head.userData.tendrils = []
  for (const s of [-1, 1]) {
    const first = head.vertices.length / 3
    const side = (path, r, n, tone) => wave(path.map(([x, y, z, w]) => [x * s, y, z, w]), r, n, tone)
    side([[3.62, 12.59, 4.98, 0.29], [5.32, 10.74, 5.41], [6.02, 9.29, 5.16],
      [7.45, 8.51, 4.37, 0.89], [8.76, 8.85, 3.1, 0.7], [9.44, 9.88, 2.37, 0.28],
      [10.37, 9.85 + s * 0.61, 2.21, 0.04]], 0.92, [s * 0.55, 0.13, 0.82], s < 0 ? 0 : 2)
    side([[4.52, 12.43, 5, 0.24], [5.43, 10.35, 5.33], [5.17, 8.52, 5.55],
      [5.96, 7.26, 5.12, 0.79], [6.11, 5.81 + s * 0.6, 4.84, 0.44],
      [5.4, 5.25 + s * 0.7, 4.56, 0.06]], 0.37, [s * 0.5, 0, 0.85], 3)
    side([[6.81, 11.51, 0.56, 0.55], [7.67, 8.96, 1.67], [9.36, 7.82, 1.23],
      [10.46, 8.36, 0.32, 0.68], [10.13, 9.27, -0.61, 0.34], [9.64, 8.74, -0.98, 0.06]],
      0.45, [s * 0.8, 0.4, 0.32], 3)
    side([[7.24, 11.39, 1.05, 0.53], [7.57, 8.71, 2.21], [8.85, 7.49, 1.11],
      [9.27, 6.21, -0.76, 0.71], [8.21, 5.24, -1.55, 0.32], [7.66, 6.1, -1.37, 0.04]],
      0.66, [s, 0, 0.12], 1)
    head.stroke(0x87341c, [
      [s * 5.75, 10.83, 4.26, 0.42], [s * 6.41, 8.13, 4.79],
      [s * 7.85, 7.72, 4.51], [s * 9.39, 8.33, 3.42, 0.81],
      [s * 10.38, 8.19, 2.55, 0.31], [s * 10.65, 7.16, 2.26, 0.04],
    ], 0.18, undefined, 1, 5)
    head.userData.tendrils.push([first, head.vertices.length / 3])
  }
  head.fabric = null
}
