import { chance, glow, shape, sheet } from './brush.js'

// The two coats in the deck light. Paint them before the brush pass so
// their edges break up like the rail behind them.
export function deckLight(c) {
  glow(c, 287, 956, 258, '#f6c88635', 0.24)
  for (const x of [238, 330]) {
    glow(c, x, 960, 73, '#100e0ddc', 0.19)
    shape(c, '#17141482', [x - 26, 958], [x + 24, 958], [x + 39, 1000], [x - 33, 1000])
  }
}

export function atRail(c) {
  // Elias. Turned collar, rain cape and the weight below the half belt.
  shape(c, '#392819', [203, 746], [212, 828], [202, 893], [223, 897], [234, 793])
  shape(c, '#57331e', [230, 814], [234, 897], [244, 898], [238, 811])
  shape(c, '#331f19', [193, 770], [200, 815], [211, 833], [210, 777], [207, 746])
  shape(c, '#936137', [207, 727], [202, 748], [203, 785], [192, 792], [195, 747])
  shape(c, '#4b311f', [207, 801], [257, 806], [270, 799], [270, 816], [208, 813])
  shape(c, '#93633a', [208, 801], [262, 804], [269, 801], [268, 809], [207, 809])
  shape(c, '#39271d', [203, 769], [221, 776], [263, 777], [269, 741], [252, 726], [211, 735])
  shape(c, '#805333', [205, 732], [220, 718], [256, 715], [274, 737], [262, 768], [202, 764])
  shape(c, '#bd8951', [244, 720], [262, 720], [276, 739], [269, 781], [263, 753])
  shape(c, '#402719', [212, 707], [252, 704], [263, 720], [229, 736], [213, 732])
  shape(c, '#d29d61', [211, 708], [253, 702], [258, 709], [229, 717], [214, 715])
  shape(c, '#583722', [211, 742], [222, 798], [213, 833], [205, 829], [212, 797])
  shape(c, '#c6935b', [243, 757], [257, 753], [268, 769], [256, 758])
  shape(c, '#553622', [234, 731], [230, 764], [236, 765])
  shape(c, '#a66b38', [258, 811], [268, 834], [273, 895], [261, 881])
  shape(c, '#e7b06b', [211, 800], [218, 802], [217, 808], [210, 808])
  shape(c, '#392421', [216, 681], [222, 670], [240, 664], [253, 675], [239, 671])
  shape(c, '#211d1a', [215, 942], [233, 956], [228, 967], [200, 965], [201, 959])
  shape(c, '#0c1115', [246, 938], [259, 949], [271, 956], [270, 965], [246, 965])
  // Ida. A cream wool collar lying across the blue shoulder.
  shape(c, '#333e44', [316, 786], [326, 835], [316, 905], [297, 906])
  shape(c, '#3c474a', [358, 763], [370, 831], [355, 820], [353, 866], [340, 798])
  shape(c, '#9baca2', [352, 744], [364, 753], [372, 797], [365, 807], [355, 773])
  shape(c, '#43494a', [304, 785], [352, 784], [359, 795], [337, 806], [306, 797])
  shape(c, '#718080', [302, 750], [312, 739], [352, 746], [356, 786], [308, 793])
  shape(c, '#c3b99a', [306, 733], [312, 720], [331, 728], [349, 723], [354, 743], [335, 752], [303, 744])
  shape(c, '#eee0b7', [307, 731], [340, 737], [351, 730], [355, 738], [328, 744])
  shape(c, '#413126', [349, 704], [334, 693], [323, 700], [332, 704], [340, 716])
  shape(c, '#414e52', [343, 772], [352, 786], [348, 796], [342, 786])
  shape(c, '#798785', [349, 782], [354, 815], [362, 841], [370, 826], [361, 809])
  shape(c, '#393c3c', [308, 948], [319, 957], [320, 965], [299, 965], [298, 959])
  shape(c, '#1f1e20', [340, 951], [353, 938], [363, 962], [361, 965], [339, 965])
  glow(c, 271, 741, 106, '#eab37424')
}

// Each column of windows casts a broken path along the water. Keep the
// original timing of every flat, including the forty-one already awake.
export function sternLight() {
  const random = chance(617)
  const flecks = Array.from({ length: 230 }, (_, i) => ({
    column: i % 11, distance: random() ** 1.35, phase: random() * 2 * Math.PI,
    size: 4 + random() * 16, rate: 1.3 + random() * 1.7,
  }))
  const halo = sheet(40, 40)
  glow(halo.getContext('2d'), 20, 20, 20, '#ff91235e')
  const energy = new Float32Array(11)
  return {
    begin() { energy.fill(0) },
    pane(c, w, a) {
      energy[w.col] += a
      c.globalAlpha = a * 0.37
      c.drawImage(halo, w.x - 17, w.y - 17)
      c.globalAlpha = 1
    },
    water(c, tower, t, beam) {
      const mid = tower.x + tower.w / 2
      const foot = tower.foot
      const total = energy.reduce((a, b) => a + b, 0) / 430
      c.save()
      c.globalAlpha = Math.min(1, 0.21 + total * 0.77)
      glow(c, mid, foot + 43, 141, '#f29a366c', 0.55)
      glow(c, mid, foot - 179, 188, '#f5aa431e', 1.52)
      for (const { column, distance: d, phase, rate, size } of flecks) {
        const crest = Math.sin(t * rate + phase)
        const x = mid + (column - 5) * 11.7 + (7 + d * 22) * Math.cos(phase + t * 1.1)
        const y = foot + 6 + d * 130 + 2.7 * d * crest
        const w = size * (0.46 + d) * (1 + 0.48 * crest)
        c.globalAlpha = (0.11 + Math.min(0.68, energy[column] / 48)) * (1 - d * 0.76) * (0.6 + 0.4 * crest)
        c.fillStyle = phase > 3.6 ? '#ffe19a' : '#ffa144'
        c.fillRect(x - w * 0.5, y, w, 1.35 + d * 2)
      }
      // Two lines of foam, tapering into the distance and catching
      // the same lighthouse sweep that passes over the stern.
      c.fillStyle = '#bacfc6'
      for (const side of [-1, 1]) {
        for (let i = 0; i < 76; i++) {
          const d = i / 76
          const swell = Math.sin(38 * d + t * 2.2 + side)
          const x = mid + side * (17 + d * 83 + 6 * swell + 11 * d * Math.sin(i * 1.7))
          const y = foot + 7 + 126 * d + d * 3 * swell
          c.globalAlpha = (0.15 + beam * 0.24) * d * (1 + swell)
          c.fillRect(x - 8, y, 3 + 24 * d * Math.abs(Math.cos(i * 0.83)), 1 + d * 2)
        }
      }
      c.restore()
    },
  }
}
