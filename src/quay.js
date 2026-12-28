// Outside. There is no painting of the quay, so this one is made here: a flat
// picture of the place, gone over again in short strokes of whatever colour it
// finds under the brush. What moves is laid over it: windows, water and rain.
//   quay   the foot of the tower, across the berth. Two people at a rail
//   shut   the same, on a night when nobody has opened the side door
//   early  the same an hour before, two people on a suitcase, and no boat
//   in     and then the boat
//   step   a shut door with somebody at it
//   alley  and then both of them
//   relief an open one with somebody in it
//   sea    the whole of the tower from the stern, once the rope is off
// and the inside of the boat, which is not the quay at all:
//   saloon also standing, piano, late, up and asleep, and whoever else is
//          aboard after the name: 'saloon signe'
// Where the boat goes has a list of its own, in lighthouse.js.
import { chance, fade, glow, H, paint, person, porter, seated, shape, sheet, sister, sky, W } from './brush.js'
import { atRail, deckLight, sternLight } from './stern.js'
import { fire, gap, island, lantern, lens, light, match, room } from './lighthouse.js'

// --- the two pictures --------------------------------------------------------

function ferry(c) {
  // The boat, with every light on. Most of it is behind whoever is talking.
  shape(c, fade(c, 0, 420, 0, 690, [0, '#a3a18e'], [0.5, '#8c8d7e'], [1, '#5d625a']), [1010, 470], [1600, 430], [1600, 690], [1040, 690])
  shape(c, '#c9c3aa', [1006, 462], [1600, 420], [1600, 432], [1010, 472])
  shape(c, '#4c544f', [1022, 528], [1600, 512], [1600, 517], [1022, 534])
  shape(c, '#151a1c', [980, 640], [1600, 640], [1600, 860], [1052, 860])
  shape(c, fade(c, 1186, 0, 1296, 0, [0, '#c08c48'], [0.4, '#a87539'], [1, '#6e4c27']), [1190, 250], [1290, 246], [1296, 440], [1186, 446])
  shape(c, '#14110f', [1188, 218], [1292, 214], [1291, 252], [1190, 256])
  for (let i = 0; i < 12; i++) {
    c.fillStyle = '#ffd68a'
    c.fillRect(1052 + 46 * i, 536 - i, 27, 32)
    c.fillRect(1064 + 46 * i, 478 - 1.6 * i, 20, 20)
    glow(c, 1066 + 46 * i, 552 - i, 40, '#ffca7a40')
  }
  c.strokeStyle = '#e9e2c9'
  c.lineWidth = 4
  c.beginPath()
  c.moveTo(1000, 604)
  c.lineTo(1600, 588)
  c.stroke()
  // Lifejackets, in racks along the rail.
  for (let i = 0; i < 20; i++) {
    c.fillStyle = i % 2 ? '#d2622e' : '#b34c22'
    c.fillRect(1016 + 29 * i, 608 - 0.7 * i, 17, 26)
  }
  // The gangway, and the light on the end of it.
  shape(c, '#5a4a33', [872, 772], [910, 752], [1052, 652], [1070, 668], [930, 786])
  shape(c, '#2c251b', [872, 772], [930, 786], [930, 800], [872, 786])
  c.lineWidth = 5
  c.strokeStyle = '#b89a66'
  c.beginPath()
  c.moveTo(882, 712)
  c.lineTo(1048, 594)
  c.moveTo(884, 712)
  c.lineTo(884, 772)
  c.moveTo(966, 652)
  c.lineTo(966, 716)
  c.stroke()
  glow(c, 884, 704, 90, '#ffcf8066')
  c.fillStyle = '#fff0c0'
  c.beginPath()
  c.arc(884, 706, 8, 0, 7)
  c.fill()
}
const door = { x: 392, y: 566, w: 40, h: 82 }
function quay(c, { open, early, seat, signe, gone }) {
  const ground = 648
  sky(c, 700, '#070d12', '#2b3a39')
  // The other side of the harbour, and rain in front of it.
  const random = chance(19)
  for (let x = -20; x < W; ) {
    const w = 40 + 90 * random()
    c.fillStyle = '#14201f'
    c.fillRect(x, 588 - 40 * random(), w, 90)
    x += w
  }
  // The tower goes out of the top of the picture. Its lit side faces the boat.
  shape(c, fade(c, 250, 0, 640, 0, [0, '#1a1d1c'], [0.45, '#2c2a25'], [1, '#3a3329']), [262, 0], [628, 0], [640, ground], [236, ground])
  shape(c, '#0f1413', [262, 0], [150, 0], [104, 626], [236, ground])
  for (let i = 0; i < 9; i++) {
    const x = 276 + 42 * i
    shape(c, i % 2 ? '#25231f' : '#453b2d', [x, 0], [x + 9, 0], [x + 7 + (i - 4), 520], [x - 3 + (i - 4), 520])
  }
  for (let row = 0; row < 11; row++)
    for (let i = 0; i < 8; i++) {
      const x = 290 + 42 * i + (i - 3.5) * row * 0.35
      const lit = random() < 0.13
      c.fillStyle = lit ? (random() < 0.4 ? '#f0b860' : '#b9803f') : random() < 0.3 ? '#1f2e30' : '#12191a'
      c.fillRect(x, 14 + row * 46, 19, 29)
      if (lit) glow(c, x + 9, 28 + row * 46, 44, '#d08a3c44')
    }
  shape(c, '#54462f', [240, 522], [638, 522], [640, 540], [238, 540])
  shape(c, '#2b2620', [238, 540], [640, 540], [640, ground], [236, ground])
  // The buttress a man could stand behind.
  shape(c, '#1c1a17', [628, 430], [676, 452], [690, ground + 6], [634, ground])
  // Wet stone, with whatever is above it in it.
  c.fillStyle = fade(c, 0, ground, 0, 860, [0, '#2a2f2b'], [0.4, '#1d2424'], [1, '#121a1b'])
  c.fillRect(0, ground, W, H - ground)
  for (let i = 0; i < 210; i++) {
    const y = ground + 6 + 190 * random() ** 1.3
    c.globalAlpha = 0.16 + 0.2 * random()
    c.fillStyle = random() < 0.5 ? '#0d1314' : '#435049'
    c.fillRect(random() * W, y, 30 + 90 * random(), 2 + 3 * random())
  }
  c.globalAlpha = 1
  const { x, y, w, h } = door
  shape(c, '#3a3126', [x - 26, ground + 2], [x + w + 26, ground + 2], [x + w + 34, ground + 14], [x - 34, ground + 14])
  shape(c, '#4b3f30', [x - 14, ground - 8], [x + w + 14, ground - 8], [x + w + 22, ground + 3], [x - 22, ground + 3])
  c.fillStyle = '#16130f'
  c.fillRect(x - 7, y - 9, w + 14, h + 4)
  if (open) {
    glow(c, x + w / 2, y + h / 2, 170, '#e79a4066')
    c.fillStyle = fade(c, 0, y, 0, y + h, [0, '#ffd98c'], [1, '#eba24a'])
    c.fillRect(x, y, w, h - 6)
    c.fillStyle = '#7b4a22'
    c.fillRect(x + w - 9, y, 9, h - 6)
    // It makes a shape on the ground.
    shape(c, fade(c, 0, ground, 0, 800, [0, '#e2a04fd8'], [1, '#c07c3808']), [x - 2, ground + 10], [x + w + 2, ground + 10], [x + w + 104, 800], [x - 66, 800])
  } else {
    c.fillStyle = '#2a211a'
    c.fillRect(x, y, w, h - 6)
    c.fillStyle = '#0b0d0d'
    c.fillRect(x + 9, y + 10, 22, 26)
  }
  // Navy, and a cap with a white top. She is thirty yards off.
  if (signe) {
    const [sx, sy, tall] = open ? [x + 17, y + h - 5, 70] : [x + w + 6, ground - 6, 74]
    person(c, sx, sy, tall, { coat: '#1b2a3d', light: open ? '#26384e' : '#4a5a6c', hair: '#3a2417', skin: '#b98a68', way: -1 })
    const u = tall / 100
    shape(c, '#e6dfc8', [sx - 9 * u, sy - 101 * u], [sx + 8 * u, sy - 101 * u], [sx + 6 * u, sy - 108 * u], [sx - 7 * u, sy - 108 * u])
    shape(c, '#10151b', [sx - 11 * u, sy - 97 * u], [sx + 7 * u, sy - 98 * u], [sx + 8 * u, sy - 102 * u], [sx - 9 * u, sy - 102 * u])
    // The hand that has just come down, or an armful of boards.
    if (open) shape(c, '#6b4a2a', [sx - 21 * u, sy - 40 * u], [sx + 8 * u, sy - 66 * u], [sx + 12 * u, sy - 60 * u], [sx - 17 * u, sy - 33 * u])
    else shape(c, '#26384e', [sx - 12 * u, sy - 78 * u], [sx - 26 * u, sy - 70 * u], [sx - 24 * u, sy - 64 * u], [sx - 10 * u, sy - 68 * u])
  }
  // The ticket hut, one hatch, and the clock on top of it.
  glow(c, 800, 588, 150, '#d9964855')
  shape(c, '#3b4a43', [726, 536], [874, 536], [874, 664], [726, 664])
  shape(c, '#24302c', [712, 540], [800, 498], [890, 540])
  c.fillStyle = '#ffcf7c'
  c.fillRect(764, 566, 66, 40)
  c.fillStyle = '#6a4a28'
  c.fillRect(756, 606, 82, 7)
  c.fillStyle = '#20180f'
  c.fillRect(789, 570, 15, 36)
  c.beginPath()
  c.ellipse(797, 574, 9, 11, 0, 0, 7)
  c.fill()
  c.fillStyle = '#e9dcb4'
  c.beginPath()
  c.arc(800, 484, 20, 0, 7)
  c.fill()
  c.strokeStyle = '#1c1a17'
  c.lineWidth = 3
  c.beginPath()
  // Twenty to, or five to and an hour before it.
  for (const [dx, dy] of early ? [[-7, -13], [-5, -8]] : [[-13, 8], [-7, -6]]) {
    c.moveTo(800, 484)
    c.lineTo(800 + dx, 484 + dy)
  }
  c.stroke()
  shape(c, fade(c, 0, 664, 0, 800, [0, '#d79a4f90'], [1, '#d79a4f00']), [766, 666], [830, 666], [872, 800], [738, 800])
  if (!early) ferry(c)
  // Black water, between the stone and the boat.
  shape(c, '#0a1012', [0, 868], [900, 868], [early ? 980 : 1040, early ? 652 : 700], [1600, early ? 646 : 700], [1600, 1000], [0, 1000])
  if (early) {
    // An empty berth. There is a light in it, a long way out.
    for (let i = 0; i < 260; i++) {
      const d = random()
      c.globalAlpha = 0.12 + 0.2 * random()
      c.fillStyle = random() < 0.6 ? '#2c403e' : '#04080a'
      c.fillRect(1000 + 640 * random(), 664 + 330 * d ** 1.4, 24 + 120 * d, 2 + 5 * d)
    }
    c.globalAlpha = 1
    glow(c, 1330, 600, 74, '#ffe2a866')
    c.fillStyle = '#fff3cf'
    c.fillRect(1326, 596, 9, 9)
    for (let i = 0; i < 9; i++) {
      c.globalAlpha = 0.6 - 0.06 * i
      c.fillStyle = '#d9b377'
      c.fillRect(1322 - 3 * i + 8 * random(), 662 + 15 * i, 18 + 5 * i, 4)
    }
    c.globalAlpha = 1
  }
  for (let i = 0; i < 90; i++) {
    c.globalAlpha = 0.14 + 0.25 * random()
    c.fillStyle = random() < 0.5 ? '#33453f' : '#b88445'
    const wy = 884 + 110 * random()
    c.fillRect(620 + (early ? 330 : 980) * random(), wy, 24 + 80 * random(), 2.5)
  }
  c.globalAlpha = 1
  for (let i = 0; i < (early ? 0 : 12); i++)
    for (let j = 0; j < 7; j++) {
      c.globalAlpha = 0.5 - 0.06 * j
      c.fillStyle = '#d9a254'
      c.fillRect(1050 + 46 * i + 12 * (random() - 0.5), 872 + 17 * j + 6 * random(), 20 + 14 * random(), 5)
    }
  c.globalAlpha = 1
  shape(c, '#3c4039', [0, 846], [904, 846], [912, 870], [0, 870])
  // Two people and a suitcase.
  const case_ = (cx, cy, k) => {
    shape(c, '#6d4526', [cx - 34 * k, cy - 34 * k], [cx + 34 * k, cy - 34 * k], [cx + 35 * k, cy], [cx - 35 * k, cy])
    shape(c, '#a87540', [cx + 20 * k, cy - 34 * k], [cx + 34 * k, cy - 34 * k], [cx + 35 * k, cy], [cx + 22 * k, cy])
    c.fillStyle = '#d3a45a'
    c.fillRect(cx - 17 * k, cy - 34 * k, 5 * k, 34 * k)
    c.fillRect(cx + 12 * k, cy - 34 * k, 5 * k, 34 * k)
  }
  c.globalAlpha = 0.6
  c.fillStyle = '#080c0d'
  c.beginPath()
  c.ellipse(560, 846, 190, 15, 0, 0, 7)
  c.fill()
  c.globalAlpha = 1
  if (gone) {
    case_(640, 842, 1.25)
    person(c, 596, 842, 208, { ...sister, way: -1, lean: 0.03 })
    shape(c, '#0d0f10', [596, 800], [618, 786], [648, 802], [634, 812], [612, 806])
    // He has run. He is on the outside of it, with her.
    person(c, x + w + 42, ground + 4, 80, { ...porter, way: -1 })
  } else if (seat) {
    case_(556, 842, 1.7)
    seated(c, 518, 790, 216, porter)
    seated(c, 592, 790, 204, sister)
  } else {
    person(c, 470, 842, 226, porter)
    case_(640, 842, 1.25)
    person(c, 596, 842, 208, { ...sister, way: -1, lean: 0.03 })
    // One foot up on it.
    shape(c, '#0d0f10', [596, 800], [618, 786], [648, 802], [634, 812], [612, 806])
  }
  // The rail they are at.
  c.lineCap = 'round'
  for (const [ry, colour, thick] of [[770, '#8a7550', 7], [806, '#5b4e39', 5]]) {
    c.strokeStyle = colour
    c.lineWidth = thick
    c.beginPath()
    c.moveTo(seat ? 676 : 690, ry)
    c.lineTo(868, ry)
    c.moveTo(0, ry)
    c.lineTo(gone ? 560 : seat ? 420 : 396, ry)
    c.stroke()
  }
  for (const px of [58, 196, 334, 700, 784, 866]) {
    c.fillStyle = '#6f5f43'
    c.fillRect(px - 5, 758, 10, 92)
  }
}

// --- from the stern -----------------------------------------------------------
const tower = { x: 432, top: 96, foot: 628, w: 148 }
// The book's order, from the top. The two under the ground come out as gratings.
const stops = ['1440', '1001', '318', '87', '54', '12', '10', '8', '6', '4', '3', '2', 'G']
const band = (tower.foot - tower.top - 46) / stops.length
const windows = []
const shades = ['255,214,142,', '244,178,92,', '222,146,66,', '250,196,112,']
{
  const random = chance(4017)
  stops.forEach((floor, i) => {
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 11; col++)
        windows.push({
          floor,
          col,
          x: tower.x + 10 + col * 11.7 + 2.4 * random(),
          y: tower.top + 33 + i * band + row * (band / 4.25) + 1.8 * random(),
          w: 4.8 + 2.6 * random(),
          h: band / 7 + 1.6 * random(),
          n: random(),
          k: random(),
        })
  })
  // Forty-one flats, of all of them.
  windows
    .slice()
    .sort((a, b) => a.n - b.n)
    .slice(0, 41)
    .forEach((w) => (w.home = true))
}
function sea(c) {
  const line = 628
  sky(c, line, '#060b10', '#223231')
  const random = chance(23)
  for (let x = 0; x < W; ) {
    const w = 30 + 100 * random()
    const near = Math.abs(x - 500) < 330
    c.fillStyle = '#0e1718'
    c.fillRect(x, line - (near ? 26 : 12) - 24 * random(), w, 60)
    x += w
  }
  glow(c, 506, 600, 330, '#8a642f40', 0.4)
  for (let i = 0; i < 70; i++) {
    const x = 500 + (random() - 0.5) * 900 * random() ** 0.5
    c.fillStyle = random() < 0.7 ? '#d99a4c' : '#8fb7a2'
    c.fillRect(x, line - 6 - 20 * random(), 3, 3)
  }
  const { x, top, foot, w } = tower
  shape(c, fade(c, x, 0, x + w, 0, [0, '#1a1e1d'], [0.4, '#2a2924'], [1, '#383126']), [x, top + 22], [x + 22, top], [x + w - 22, top], [x + w, top + 22], [x + w + 4, foot], [x - 4, foot])
  shape(c, '#0f1514', [x, top + 22], [x - 30, top + 40], [x - 38, foot], [x - 4, foot])
  shape(c, '#4b3e2b', [x + 54, top], [x + 74, top - 62], [x + 94, top])
  c.fillStyle = '#54462f'
  for (let i = 0; i <= stops.length; i += 3) c.fillRect(x - 2, top + 26 + i * band, w + 4, 3)
  // Black water, and what the boat has done to it.
  c.fillStyle = fade(c, 0, line, 0, H, [0, '#1b2827'], [0.25, '#101a1c'], [1, '#070c0f'])
  c.fillRect(0, line, W, H - line)
  for (let i = 0; i < 520; i++) {
    const d = random()
    const y = line + 4 + (H - line) * d ** 1.6
    c.globalAlpha = 0.1 + 0.2 * random()
    c.fillStyle = random() < 0.55 ? '#2f4442' : '#060a0c'
    c.fillRect(random() * W, y, 14 + 130 * d, 1.5 + 5 * d)
  }
  c.globalAlpha = 1
  for (let i = 0; i < 260; i++) {
    const d = random()
    const y = line + 14 + (H - line) * d
    const spread = 10 + 250 * d
    const side = random() < 0.5 ? -1 : 1
    c.globalAlpha = (0.12 + 0.35 * random()) * (0.35 + 0.65 * d)
    c.fillStyle = random() < 0.7 ? '#8fa49a' : '#cfd6c4'
    c.fillRect(506 + side * spread * (0.72 + 0.4 * random()), y, 10 + 60 * d, 1.5 + 3 * d)
  }
  for (let i = 0; i < 130; i++) {
    const d = random()
    c.globalAlpha = 0.1 + 0.3 * random() * (1 - d)
    c.fillStyle = '#c8883f'
    c.fillRect(x + 6 + (w - 40) * random(), line + 4 + 210 * d, 12 + 26 * random(), 2.5)
  }
  c.globalAlpha = 1
  // The stern, and the two of them with their backs to it.
  shape(c, '#2b2a24', [0, 930], [1600, 906], [1600, 1000], [0, 1000])
  c.lineCap = 'round'
  for (const [y, colour, thick] of [[782, '#d9d2b8', 10], [838, '#8e8a78', 6], [888, '#8e8a78', 6]]) {
    c.strokeStyle = colour
    c.lineWidth = thick
    c.beginPath()
    c.moveTo(0, y)
    c.lineTo(1600, y - 24)
    c.stroke()
  }
  for (let px = 70; px < W; px += 148) {
    c.fillStyle = '#b9b39c'
    c.fillRect(px - 5, 776 - px * 0.015, 10, 156)
  }
  deckLight(c)
  person(c, 238, 962, 286, { ...porter, light: '#8a6a45', back: true })
  person(c, 330, 962, 262, { ...sister, coat: '#566062', light: '#7d8885', way: -1, back: true })
  atRail(c)
}

// --- the saloon ---------------------------------------------------------------
// Cut away along its length, with the bow to the left. Cream paint, varnish and
// brass, and four square windows with the night in them.
const panes = [136, 326, 516, 706].map((x) => ({ x, y: 338, w: 140, h: 226 }))
const lamps = [301, 491, 681, 871]
// The revolving light enters through the four saloon panes. The brass
// takes a sharp glint while the polished boards break it into short strokes.
export function saloonBeam(c, t, late) {
  const pass = (t + 3) % 12
  if (pass >= 4.32) return
  const centre = -260 + (W * 0.72 + 520) * pass / 4.32
  c.save()
  for (const { x, y, w, h } of panes) {
    const mid = x + w / 2
    const offset = (centre - mid) / 156
    if (Math.abs(offset) >= 2) continue
    const strength = Math.exp(-offset * offset * 1.4) * (late ? 1 : 0.72)
    const at = mid + 22 * offset
    c.globalAlpha = strength
    glow(c, mid, 463, 244, '#accfd432', 1.54)
    const glass = fade(c, at - 90, 460, at + 90, 476,
      [0, '#a3d4ec00'], [0.44, '#b5dee857'], [0.59, '#d8e2d34c'], [1, '#a3d4ec00'])
    c.fillStyle = glass
    c.fillRect(x, y, w, h)
    c.fillStyle = '#ffe09f83'
    c.fillRect(x - 4, y + h + 2, w + 8, 3)
    c.fillRect(x - 4, y, 2, h)
    // The sea breaks the shaft at the horizon. Keep the moving flecks
    // inside the pane, even towards the end of the sweep.
    glow(c, at, 478, 64, '#e4f2dc99', 0.23)
    c.fillStyle = '#e9f4db'
    for (let i = 0; i < 11; i++) {
      const drift = Math.sin(4 * pass + i * 2.4)
      const u = at + drift * (6 + i * 0.66)
      c.globalAlpha = strength * (0.42 - i * 0.026)
      c.fillRect(u - 12, 478 + i * 6.7 + drift, 17 + 6 * drift, 2.2)
    }
    const light = fade(c, 0, 470, 0, 864, [0, '#c3e0e000'], [0.27, '#cbe6e0a8'], [1, '#d6e6dd00'])
    c.globalAlpha = strength * 0.042
    for (let i = 0; i < 6; i++) {
      const inset = 6 * i
      shape(c, light, [x + inset, 470], [x + w - inset, 470],
        [x + w + 178 - 2 * inset, 864], [x + 91 + 2 * inset, 864])
    }
    c.globalAlpha = strength
    glow(c, at + 84, 865, 122, '#94cce33e', 0.56)
    c.fillStyle = '#e4e0bd'
    for (let j = 1; j <= 6; j++) {
      const u = j / 6
      c.globalAlpha = strength * (0.29 - u * 0.25)
      c.fillRect(at + 38 + j * 4, 844 + 2.8 * j ** 1.95, 54 + 13 * Math.sin(3.4 * j), 3.4)
    }
  }
  c.restore()
}

function saloon(c, { state, clear, signe, malte }) {
  const slept = state === 'asleep'
  const up = state === 'up'
  const late = slept || up || state === 'late'
  const random = chance(61)
  const floor = 768
  // The night, and a deck to keep it off, with a boat on it in a canvas cover.
  sky(c, 190, '#070d12', '#1b2a2c')
  c.fillStyle = late ? '#6f6b58' : '#a39d84'
  for (let x = 34; x < W; x += 118) c.fillRect(x, 78, 6, 92)
  for (const y of [78, 108, 138]) c.fillRect(0, y, W, y === 78 ? 7 : 3)
  shape(c, late ? '#3c3f36' : '#6d6f5f', [150, 112], [196, 84], [470, 84], [520, 112], [486, 154], [186, 154])
  shape(c, late ? '#56584a' : '#9c9a80', [196, 84], [470, 84], [520, 112], [150, 112])
  c.fillStyle = late ? '#2a2c26' : '#4c4f45'
  for (const x of [214, 446]) c.fillRect(x, 70, 7, 104)
  c.fillStyle = late ? '#5f5b48' : '#cfc7a8'
  c.fillRect(0, 170, W, 15)
  c.fillStyle = late ? '#2b2719' : '#5d4f31'
  c.fillRect(0, 185, W, 14)
  // Under it a low ceiling, with a knee under every beam.
  c.fillStyle = fade(c, 0, 199, 0, 268, [0, late ? '#2d2a1c' : '#7d6c45'], [1, late ? '#454029' : '#a9966a'])
  c.fillRect(0, 199, W, 69)
  for (let i = 0; i < 9; i++) {
    const x = 26 + 190 * i
    shape(c, late ? '#1b1810' : '#5e4e2e', [x, 199], [x + 28, 199], [x + 23, 268], [x + 5, 268])
    shape(c, late ? '#39331f' : '#bfa873', [x, 199], [x + 6, 199], [x + 9, 268], [x + 5, 268])
  }
  // Cream above, varnish below, and a brass rail where they meet.
  c.fillStyle = fade(c, 0, 268, 0, 600, [0, late ? '#4b4530' : '#b7a474'], [1, late ? '#3a3626' : '#a08d60'])
  c.fillRect(0, 268, W, 340)
  c.fillStyle = fade(c, 0, 606, 0, floor, [0, late ? '#36200f' : '#855026'], [1, late ? '#1f130b' : '#4d2c15'])
  c.fillRect(0, 606, W, floor - 606)
  for (let x = 6; x < W; x += 27) {
    c.fillStyle = late ? '#180e07' : '#3f2411'
    c.fillRect(x, 612, 3, floor - 612)
    c.fillStyle = late ? '#442912' : '#a46b35'
    c.fillRect(x + 5, 612, 3, floor - 640)
  }
  c.fillStyle = late ? '#6b5227' : '#d5a850'
  c.fillRect(0, 600, W, 8)
  // Boards, with a good deal of polish on them and what is over them in that.
  c.fillStyle = fade(c, 0, floor, 0, H, [0, late ? '#2a1a0f' : '#6d4322'], [1, late ? '#0f0a07' : '#26170c'])
  c.fillRect(0, floor, W, H - floor)
  for (let i = 0; i < 9; i++) {
    c.fillStyle = late ? '#150d07' : '#3b2210'
    c.fillRect(0, floor + 8 + 3.2 * i ** 1.95, W, 2 + i * 0.4)
  }
  for (const x of lamps) {
    c.globalAlpha = late ? 0.1 : 0.36
    c.fillStyle = '#e0a24e'
    for (let i = 0; i < 9; i++) c.fillRect(x - 36 + 20 * random(), floor + 12 + 24 * i, 52 + 20 * random(), 6)
  }
  c.globalAlpha = 1
  // The windows. Out there it is the quay, or the tower going away, or nothing.
  for (const [i, { x, y, w, h }] of panes.entries()) {
    c.fillStyle = late ? '#4a3318' : '#6e4320'
    c.fillRect(x - 13, y - 13, w + 26, h + 26)
    c.fillStyle = late ? '#7b5c2a' : '#c99a49'
    c.fillRect(x - 6, y - 6, w + 12, h + 12)
    c.fillStyle = fade(c, 0, y, 0, y + h, [0, '#0a1318'], [0.6, '#17282c'], [0.62, '#0b1518'], [1, '#0a1114'])
    c.fillRect(x, y, w, h)
    c.save()
    c.beginPath()
    c.rect(x, y, w, h)
    c.clip()
    if (state === 'standing' && (i === 1 || i === 2)) {
      // Too near to see how much of it there is.
      const from = i === 1 ? x + 26 : x
      const to = i === 1 ? x + w : x + 96
      c.fillStyle = '#2b2720'
      c.fillRect(from, y, to - from, h * 0.86)
      for (let a = from + 10; a < to - 14; a += 23)
        for (let b = y + 8; b < y + h * 0.8; b += 27) {
          const on = random() < 0.36
          c.fillStyle = on ? (random() < 0.5 ? '#f0b860' : '#c88a42') : '#11191b'
          c.fillRect(a, b, 11, 16)
          if (on) glow(c, a + 6, b + 8, 26, '#d08a3c44')
        }
    } else if (!late && state !== 'standing' && i === 3) {
      // And then small enough to see all of it.
      c.fillStyle = '#2d2a22'
      c.fillRect(x + 82, y + 34, 26, 104)
      shape(c, '#4b3e2b', [x + 92, y + 34], [x + 95, y + 18], [x + 98, y + 34])
      for (let b = 0; b < 15; b++)
        for (let a = 0; a < 4; a++) {
          if (random() < 0.52) continue
          c.fillStyle = random() < 0.5 ? '#ffd27c' : '#d99a4c'
          c.fillRect(x + 85 + 5.8 * a, y + 39 + 6.4 * b, 3.4, 3.6)
        }
      glow(c, x + 95, y + 92, 62, '#c8883f4c')
      for (let b = 0; b < 8; b++) {
        c.fillStyle = '#b37a3a'
        c.fillRect(x + 84 + 6 * random(), y + 146 + 9 * b, 20 - b, 2.6)
      }
    }
    for (let b = 0; b < 16; b++) {
      c.globalAlpha = 0.5
      c.fillStyle = random() < 0.5 ? '#26393b' : '#060b0d'
      c.fillRect(x + w * random(), y + h * 0.63 + h * 0.36 * random(), 20 + 40 * random(), 2.4)
    }
    c.globalAlpha = 1
    // What the lamps do to the inside of the glass.
    shape(c, late ? '#8a6a3a14' : '#e8c07a1c', [x + 18, y], [x + 56, y], [x + 20, y + h], [x - 18, y + h])
    c.restore()
    // Lockers under them, forty a side, with a number on each.
    c.fillStyle = late ? '#5a4a30' : '#cbb27a'
    c.fillRect(x + 50, 646, 40, 17)
  }
  // Brass brackets between the windows.
  for (const [i, x] of lamps.entries()) {
    const on = !late || (i === 2 && !slept)
    c.fillStyle = '#8f6a2e'
    c.fillRect(x - 3, 402, 6, 34)
    shape(c, on ? '#ffe2a0' : '#6d5e3f', [x - 17, 366], [x + 17, 366], [x + 11, 404], [x - 11, 404])
    if (on) {
      glow(c, x, 386, 230, late ? '#e09a4440' : '#f0b25a55')
      glow(c, x, 386, 60, '#ffe0a0aa')
    }
  }
  // A luggage rack, and the coil of a hose.
  c.fillStyle = late ? '#5d4722' : '#b98d42'
  c.fillRect(96, 296, 780, 5)
  for (let x = 110; x < 880; x += 95) c.fillRect(x, 276, 4, 24)

  // The counter: an urn, thick white cups, and a man who is also the purser.
  const dim = (bright, dark) => (late ? dark : bright)
  c.fillStyle = dim('#6a4a27', '#2a1d10')
  c.fillRect(896, 318, 300, 290)
  for (const y of [420, 500]) {
    c.fillStyle = dim('#9a6c36', '#43301a')
    c.fillRect(902, y, 290, 8)
    for (let i = 0; i < 11; i++) {
      c.fillStyle = dim(i % 2 ? '#e9e0c8' : '#d8cdb0', '#6f6851')
      c.fillRect(914 + 26 * i, y + (y === 420 ? 12 : -17), 15, 16)
    }
  }
  // The brass clock. Ten to, or two minutes to, or twenty past, or two.
  c.fillStyle = dim('#c99a49', '#7b5c2a')
  c.beginPath()
  c.arc(944, 356, 31, 0, 7)
  c.fill()
  c.fillStyle = dim('#f1e6c6', '#a99c76')
  c.beginPath()
  c.arc(944, 356, 24, 0, 7)
  c.fill()
  c.strokeStyle = '#1c1a17'
  c.lineWidth = 4
  c.beginPath()
  for (const [dx, dy] of up || slept ? [[0, -19], [11, -7]] : late ? [[16, 10], [2, -12]] : state === 'standing' ? [[-17, -10], [-2, -12]] : [[-4, -19], [-1, -12]]) {
    c.moveTo(944, 356)
    c.lineTo(944 + dx, 356 + dy)
  }
  c.stroke()
  if (!late) {
    // His white jacket, and the cloth.
    shape(c, '#c9c0a6', [916, 690], [922, 560], [936, 540], [974, 540], [988, 560], [994, 690])
    shape(c, '#e8e0c8', [958, 540], [974, 540], [988, 560], [994, 690], [966, 690])
    shape(c, '#22303a', [946, 540], [966, 540], [956, 566])
    c.fillStyle = '#b07f5c'
    c.beginPath()
    c.ellipse(954, 518, 16, 20, 0, 0, 7)
    c.fill()
    c.fillStyle = '#8b8577'
    c.beginPath()
    c.ellipse(957, 507, 18, 12, 0, 0, 7)
    c.fill()
    shape(c, '#c9c0a6', [922, 562], [904, 640], [932, 668], [940, 650], [926, 632], [940, 590])
  }
  shape(c, dim('#b9a272', '#4a4028'), [1040, 676], [1040, 566], [1060, 540], [1104, 540], [1124, 566], [1124, 676])
  shape(c, dim('#efd9a0', '#6c5c38'), [1052, 670], [1052, 570], [1064, 556], [1072, 556], [1066, 670])
  c.fillStyle = dim('#a86f35', '#442b14')
  c.fillRect(884, 676, 320, 20)
  c.fillStyle = dim('#5d3517', '#21130a')
  c.fillRect(892, 696, 312, 122)
  c.fillStyle = dim('#8a5427', '#33200f')
  for (let x = 906; x < 1200; x += 74) c.fillRect(x, 712, 56, 88)
  if (late && !up) {
    // He has left one lamp there.
    glow(c, 936, 650, 150, '#e79a4050')
    shape(c, '#ffd58a', [928, 676], [930, 648], [942, 648], [944, 676])
  }

  // The piano, end on, against the forward wall, with two straps on it.
  const open = state === 'piano'
  shape(c, dim('#2f1c0f', '#120b06'), [22, 838], [22, 604], [104, 604], [104, 838])
  shape(c, dim('#5b371b', '#231409'), [86, 838], [86, 604], [104, 604], [104, 838])
  c.fillStyle = dim('#7a4c26', '#2f1c0d')
  c.fillRect(14, 594, 98, 12)
  shape(c, dim('#4a2c15', '#1b1007'), [100, 742], [150, 742], [150, 766], [132, 838], [120, 838], [122, 770], [100, 770])
  if (open) {
    c.fillStyle = '#efe6cf'
    c.fillRect(104, 734, 46, 8)
    shape(c, '#7a4c26', [100, 734], [108, 734], [118, 676], [111, 674])
  } else {
    c.fillStyle = dim('#7a4c26', '#2f1c0d')
    c.fillRect(100, 730, 52, 13)
    // By order.
    c.fillStyle = dim('#d5a850', '#6b5227')
    c.fillRect(104, 664, 7, 34)
  }
  c.fillStyle = dim('#15130f', '#0a0907')
  c.fillRect(20, 650, 86, 7)
  c.fillRect(20, 794, 86, 7)

  // Benches, back to back, and other people's coats have polished them.
  const bench = (x, way) => {
    const at = (d) => x + way * d
    for (const y of [668, 700, 732]) shape(c, dim('#8f5c2c', '#3a2411'), [at(0), y], [at(9), y], [at(11), y + 20], [at(2), y + 20])
    shape(c, dim('#4b2c14', '#1a0f07'), [at(-3), 652], [at(4), 652], [at(12), 838], [at(4), 838])
    shape(c, dim('#b57a3e', '#4a2f17'), [at(6), 786], [at(98), 780], [at(98), 793], [at(6), 799])
    shape(c, dim('#4b2c14', '#1a0f07'), [at(84), 792], [at(93), 792], [at(95), 846], [at(87), 846])
  }
  for (const [x, way] of [[352, 1], [344, -1], [738, -1], [746, 1]]) bench(x, way)
  // Somebody lying along the wall, on their back, with their head to one side.
  const asleep = (x, way, long, { coat, light, hair, skin }, over) => {
    const at = (dx, dy) => [x + way * dx, 782 - dy]
    shape(c, '#0d0f10', at(-long - 2, 0), at(-long + 2, 36), at(-long + 20, 36), at(-long + 30, 0))
    shape(c, over ?? coat, at(-long + 18, 0), at(-long + 22, 30), at(-long * 0.52, 44), at(-long * 0.3, 52), at(-34, 50), at(-20, 34), at(-20, 0))
    shape(c, over ? '#a59a72' : light, at(-long + 22, 30), at(-long * 0.52, 44), at(-long * 0.3, 52), at(-34, 50), at(-32, 43), at(-long * 0.3, 44), at(-long * 0.52, 36), at(-long + 24, 23))
    c.fillStyle = skin
    c.beginPath()
    c.ellipse(...at(-9, 57), 17, 14, 0, 0, 7)
    c.fill()
    c.fillStyle = hair
    c.beginPath()
    c.ellipse(...at(0, 60), 16, 15, 0, 0, 7)
    c.fill()
  }
  const dull = (who) => (late ? { ...who, coat: '#33271b', light: '#6b5031' } : who)
  if (malte) {
    seated(c, 296, 826, 278, { coat: '#6c6a62', light: '#a19a86', hair: '#8b8577', skin: '#b88c6a', way: -1 })
    // One of his own.
    shape(c, '#2f7a57', [279, 648], [306, 644], [310, 660], [292, 668], [280, 686], [274, 662])
    shape(c, '#2c1f14', [214, 742], [262, 742], [262, 776], [214, 776])
    shape(c, '#3f9a6c', [222, 742], [252, 742], [248, 734], [228, 735])
  }
  if (signe) {
    seated(c, 794, 826, 262, { coat: '#1b2a3d', light: '#41556d', hair: '#3a2417', skin: '#b98a68' })
    shape(c, '#e6dfc8', [780, 622], [812, 620], [815, 606], [778, 608])
    shape(c, '#10151b', [777, 632], [822, 630], [814, 620], [779, 621])
  }

  // The table by the window.
  const table = () => {
    c.fillStyle = dim('#3b2210', '#160c06')
    c.fillRect(538, 742, 16, 106)
    c.fillRect(514, 844, 64, 8)
    shape(c, dim('#b98043', '#52351b'), [466, 730], [626, 730], [632, 744], [460, 744])
    c.fillStyle = dim('#efe7d2', '#9b927a')
    if (!late && !clear)
      for (const x of [496, 588]) {
        c.fillRect(x - 12, 712, 24, 15)
        c.fillRect(x - 18, 726, 36, 4)
        c.fillRect(x + (x < 540 ? 11 : -17), 715, 6, 8)
      }
  }
  const metronome = (x, y, k = 1) => {
    shape(c, dim('#6a3d1c', '#2f1b0c'), [x - 13 * k, y], [x + 13 * k, y], [x + 6 * k, y - 44 * k], [x - 6 * k, y - 44 * k])
    shape(c, dim('#d9b066', '#7a6236'), [x - 8 * k, y - 6 * k], [x + 8 * k, y - 6 * k], [x + 4 * k, y - 38 * k], [x - 4 * k, y - 38 * k])
  }
  const luggage = (x, y) => {
    shape(c, dim('#6d4526', '#2c1b0e'), [x - 48, y - 46], [x + 48, y - 46], [x + 49, y], [x - 49, y])
    c.fillStyle = dim('#d3a45a', '#6b5227')
    c.fillRect(x - 28, y - 46, 7, 46)
    c.fillRect(x + 20, y - 46, 7, 46)
  }
  const brother = dull({ ...porter, light: '#b58a52' })
  const pianist = { ...sister, coat: '#5a6263', light: '#b59b73' }
  if (state === 'piano') {
    // A stool, and the two of them, and something counting.
    c.fillStyle = '#2a180b'
    c.fillRect(196, 790, 58, 10)
    c.fillRect(202, 798, 8, 50)
    c.fillRect(240, 798, 8, 50)
    seated(c, 224, 828, 284, { ...pianist, way: -1 })
    shape(c, '#5a6263', [212, 690], [160, 728], [150, 724], [148, 736], [168, 742], [222, 716])
    person(c, 292, 858, 300, { ...brother, way: -1 })
    metronome(62, 594, 1.1)
    luggage(664, 858)
    table()
  } else if (late) {
    // Asleep, with her head on the case. It was all she had to put it on.
    c.fillStyle = '#5a3a1c'
    c.fillRect(478, 782, 262, 12)
    c.fillStyle = '#1a0f07'
    for (const x of [488, 604]) c.fillRect(x, 794, 9, 54)
    luggage(692, 782)
    asleep(684, 1, 190, { ...pianist, coat: '#56605f', light: '#97906f' })
    if (slept) {
      c.fillStyle = '#5a3a1c'
      c.fillRect(352, 782, 130, 12)
      asleep(344, -1, 118, brother, '#5f3a34')
    } else {
      seated(c, 398, 826, 290, brother)
      // A blanket, on the end of the bench. He does not say who it is for.
      if (!up) {
        shape(c, '#5f3a34', [430, 782], [430, 762], [474, 760], [476, 782])
        shape(c, '#a59a72', [430, 772], [430, 768], [475, 766], [475, 770])
      }
    }
  } else {
    luggage(664, 858)
    seated(c, 690, 826, 278, { ...pianist, way: -1 })
    if (state !== 'standing') seated(c, 398, 826, 290, brother)
    table()
    metronome(542, 730)
    // By the door, where he can see to it.
    if (state === 'standing') person(c, 262, 872, 318, { ...brother, way: 1 })
  }
  if (up) {
    // He has put it on the floor, between his feet.
    seated(c, 566, 838, 284, { coat: '#26333c', light: '#8d8a72', hair: '#8b8577', skin: '#b07f5c', way: -1 })
    glow(c, 470, 842, 190, '#f0a04e70')
    shape(c, '#ffe0a0', [460, 852], [462, 826], [478, 826], [480, 852])
  }
  // Somebody's bench, nearer than all of that.
  c.fillStyle = late ? '#070504' : '#150d07'
  for (const y of [936, 966]) c.fillRect(0, y, W, 20)
  for (let x = 60; x < W; x += 250) c.fillRect(x, 928, 16, 72)
}

const upright = (x, y) => (y > 648 ? 0 : x > 236 && x < 640 ? Math.PI / 2 : -0.12)
const rail = [
  [380, 590, 720, 850],
  [370, 550, 500, 660],
]
const sources = {
  quay: [(c) => quay(c, { open: true }), upright, rail],
  relief: [(c) => quay(c, { open: true, signe: true }), upright, rail],
  shut: [(c) => quay(c, { open: false }), upright, rail],
  step: [(c) => quay(c, { open: false, signe: true }), upright, rail],
  alley: [(c) => quay(c, { open: false, signe: true, gone: true }), upright, rail],
  early: [(c) => quay(c, { open: true, seat: true, early: true }), upright, rail],
  in: [(c) => quay(c, { open: true, seat: true }), upright, rail],
  sea: [sea, () => 0, [[180, 660, 390, 970]]],
  ...island,
}
const inside = ['saloon', 'standing', 'piano', 'late', 'up', 'asleep']
const plank = (x, y) => (y > 606 && y < 768 ? Math.PI / 2 : 0)
function source(name) {
  const known = sources[name] ?? room(name)
  if (known) return known
  const [state, ...who] = name.split(' ')
  return [(c) => saloon(c, { state, clear: who.includes('clear'), signe: who.includes('signe'), malte: who.includes('malte') }), plank, [[0, 560, 860, 870], [880, 320, 1130, 700]]]
}
// A dozen of them are enough to be going on with. After that the one that has
// been longest without anybody looking at it is painted over.
const pictures = new Map()
function picture(name) {
  const dry = pictures.get(name) ?? paint(...source(name))
  pictures.delete(name)
  pictures.set(name, dry)
  if (pictures.size > 12) pictures.delete(pictures.keys().next().value)
  return dry
}
// What there is to look at in each: across, and from how far up to how far down.
const framed = { sea: [470, 20, 700], landing: [540, 100, 880], morning: [500, 100, 880], sill: [500, 250, 940], hearth: [637, 300, 920], standing: [560, 300, 920], lamp: [500, 90, 950], gallery: [500, 380, 960], dawn: [500, 380, 960] }
// And what it sounds like.
const sounds = { landing: 'island', morning: 'island', sill: 'island', gallery: 'island', dawn: 'island', hearth: 'cottage', lamp: 'lamproom' }
const indoors = (name) => inside.includes(name?.split(' ')[0])

export function quayside(under, still) {
  const canvas = sheet(1, 1)
  canvas.id = 'quay'
  canvas.hidden = true
  canvas.setAttribute('aria-hidden', 'true')
  under.after(canvas)
  const c = canvas.getContext('2d')
  const random = chance(5)
  const rain = Array.from({ length: 150 }, () => [random() * W, random() * H, 0.5 + random()])
  let stern,
    name,
    lit = new Map(),
    frame = 0,
    last = 0
  const kind = () => name.split(' ')[0]
  const on = (now, floor, n) => {
    const since = lit.get(floor)
    // Not all at once. People have to find the switch.
    return since === undefined ? 0 : Math.min(1, Math.max(0, (now - since - 2400 * n) / 420))
  }
  function overlay(now) {
    // With the motion turned down it is three seconds past, and stays there: the
    // beam is round the other side.
    const t = still() ? 3 : now / 1000
    if (name === 'sea') {
      stern ??= sternLight()
      stern.begin()
      for (const w of windows) {
        const up = w.k < 0.74 ? on(now, w.floor, w.k) : 0
        const a = Math.max(w.home ? 0.85 : 0, up)
        if (a) stern.pane(c, w, a)
        c.fillStyle = a ? 'rgba(' + shades[(w.n * 97) % 4 | 0] + a * (0.8 + 0.16 * Math.sin(t * 0.7 + 40 * w.k)) + ')' : '#0c1314b0'
        c.fillRect(w.x, w.y, w.w, w.h)
      }
      // The boiler floor and the orchard are under it.
      ;['B1', 'B7'].forEach((floor, i) => {
        const a = on(now, floor, 0)
        if (a) glow(c, tower.x + 44 + 62 * i, tower.foot + 7, 46, (i ? '#a9d08a' : '#f0a04e') + Math.round(150 * a).toString(16).padStart(2, '0'), 0.32)
      })
      // Once in twelve seconds, from behind the boat.
      const beam = Math.max(0, Math.cos((t / 12) * 2 * Math.PI)) ** 26
      stern.water(c, tower, t, beam)
      if (beam > 0.01) {
        const pale = (a) => 'rgba(214,226,206,' + a * beam + ')'
        c.fillStyle = fade(c, 0, 380, 0, H, [0, pale(0)], [0.4, pale(0.07)], [0.5, pale(0.13)], [1, pale(0.05)])
        c.fillRect(0, 380, W, H - 380)
      }
    } else if (indoors(name)) return within(t)
    else if (keeping[kind()]) return keeping[kind()](t)
    else {
      for (let i = 0; i < 26; i++) {
        c.fillStyle = 'rgba(214,166,92,' + (0.07 + 0.06 * Math.sin(t * 1.1 + i * 2)) + ')'
        c.fillRect((name === 'early' ? 560 : 880) + ((i * 173) % (name === 'early' ? 400 : 700)) + 6 * Math.sin(t + i), 880 + ((i * 47) % 110), 40 + ((i * 31) % 60), 2.4)
      }
    }
    downpour(t)
  }
  // The night is on the other side of the glass. The light comes in at the
  // first window, goes along the wall, and goes out at the last.
  function within(t) {
    c.save()
    c.beginPath()
    c.rect(0, 0, W, 170)
    for (const { x, y, w, h } of panes) c.rect(x, y, w, h)
    c.clip()
    downpour(t)
    c.restore()
    const late = ['late', 'up', 'asleep'].includes(name.split(' ')[0])
    saloonBeam(c, t, late)
    if (name.startsWith('standing')) return
    // The lamps swing a little, and what is on the boards swings with them.
    for (const [i, x] of lamps.entries()) {
      if (late && (i !== 2 || name.startsWith('asleep'))) continue
      glow(c, x + 4 * Math.sin(t * 0.8 + i), 386, 96 + 3 * Math.sin(t * 2.1 + 2 * i), '#ffdc9a22')
    }
  }
  // It is not raining on the island. Something is alight there, or going round.
  const keeping = {
    landing: ashore,
    morning(t) {
      for (let i = 0; i < 34; i++) {
        c.fillStyle = 'rgba(255,236,190,' + (0.12 + 0.12 * Math.sin(t * 1.1 + i * 2)) + ')'
        c.fillRect(((i * 233) % W) + 6 * Math.sin(t * 0.8 + i), 746 + ((i * 29) % 110), 26 + ((i * 31) % 50), 2.4)
      }
    },
    sill(t) {
      // It goes over the roof, and the whole of the wall has a look at you.
      const over = Math.max(0, Math.cos(((t + 2) / 12) * 2 * Math.PI)) ** 18
      c.fillStyle = 'rgba(226,232,206,' + 0.1 * over + ')'
      c.fillRect(0, 0, W, H)
      glow(c, 190, 466, 150 + 6 * Math.sin(t * 2.3), '#f2b45c18')
      if (name.includes('open')) return
      // Somebody in there shifts his weight.
      c.fillStyle = '#ffdf9a'
      c.fillRect(gap.x + 60, gap.y - 8, 110, 9)
      c.fillStyle = '#130f0a'
      for (const foot of gap.feet) c.fillRect(gap.x + foot + 3 * Math.sin(t * 0.5), gap.y - 9, 30, 11)
    },
    hearth(t) {
      const lick = Math.sin(t * 5.3) + 0.6 * Math.sin(t * 8.9 + 1)
      glow(c, fire.x, fire.y, 150 + 14 * lick, '#ff9a4430')
      for (let i = 0; i < 5; i++) {
        const up = (t * 0.7 + i * 0.37) % 1
        c.fillStyle = 'rgba(255,190,90,' + 0.7 * (1 - up) + ')'
        c.fillRect(822 + 13 * i + 3 * Math.sin(t * 3 + i), 706 - 44 * up, 7, 12)
      }
      // And the kettle has something to say.
      for (let i = 0; i < 6; i++) {
        const up = (t * 0.4 + i / 6) % 1
        glow(c, 892 + 22 * up + 6 * Math.sin(t + i), 508 - 80 * up, 9 + 20 * up, '#f3ead8' + Math.round(46 * (1 - up)).toString(16).padStart(2, '0'))
      }
      if (!name.includes('morning')) glow(c, 548, 402, 120 + 4 * Math.sin(t * 2.1), '#ffe2a01c')
    },
    lamp(t) {
      // One panel of it goes by, and then the next one, and the beam with them.
      const turn = (t % 6) / 6
      const at = lens.x + 118 * Math.cos(Math.PI * turn)
      const [from, to] = [Math.max(426, at - 40), Math.min(654, at + 40)]
      c.fillStyle = fade(c, at - 40, 0, at + 40, 0, [0, '#fff8dc00'], [0.5, '#fff8dc88'], [1, '#fff8dc00'])
      if (to > from) c.fillRect(from, 160, to - from, 428)
      for (const side of [0, Math.PI]) {
        const a = Math.PI * turn + side
        const wide = 26 + 90 * Math.abs(Math.sin(a))
        const end = lens.x + Math.cos(a) * 1300
        c.fillStyle = fade(c, lens.x, 0, end, 0, [0, 'rgba(255,238,190,.24)'], [0.5, 'rgba(240,234,200,.09)'], [1, 'rgba(230,232,206,0)'])
        c.beginPath()
        c.moveTo(lens.x, lens.y - 30)
        c.lineTo(end, lens.y - wide * 2)
        c.lineTo(end, lens.y + wide * 1.4)
        c.lineTo(lens.x, lens.y + 30)
        c.fill()
      }
    },
    gallery(t) {
      // It goes out over their heads, and does not touch either of them.
      const a = (t / 12) * 2 * Math.PI
      const [reach, near] = [Math.cos(a), Math.max(0, Math.sin(a))]
      c.fillStyle = fade(c, 800, 0, 800 + reach * 1500, 0, [0, 'rgba(255,240,200,' + (0.1 + 0.14 * near) + ')'], [1, 'rgba(220,230,206,0)'])
      c.beginPath()
      c.moveTo(800, -60)
      c.lineTo(800 + reach * 1700, 120 + 260 * near)
      c.lineTo(800 + reach * 1500 + 200, 320 + 240 * near)
      c.fill()
      for (let i = 0; i < 14; i++) {
        c.fillStyle = 'rgba(224,162,80,' + (0.12 + 0.1 * Math.sin(t * 1.4 + 2 * i)) + ')'
        c.fillRect(match.x - 8 - i + 4 * Math.sin(t + i), 600 + 9 * i, 14 + 2 * i, 2.2)
      }
    },
    dawn(t) {
      for (let i = 0; i < 40; i++) {
        c.fillStyle = 'rgba(255,224,180,' + (0.1 + 0.1 * Math.sin(t * 1.1 + i * 2)) + ')'
        c.fillRect(((i * 211) % W) + 7 * Math.sin(t * 0.7 + i), 602 + ((i * 41) % 130), 30 + ((i * 31) % 60), 2.2)
      }
    },
  }
  // It goes over, a long way up.
  function ashore(t) {
    for (const turn of [0, Math.PI]) {
      const a = (t / 12) * 2 * Math.PI + turn
      const [reach, towards] = [Math.cos(a) * 1500, Math.sin(a)]
      const wide = 34 + 150 * Math.abs(towards)
      const bright = 0.05 + 0.13 * Math.max(0, towards) ** 3
      const end = light.x + reach
      const fall = 60 + 210 * Math.max(0, towards)
      c.fillStyle = fade(c, light.x, 0, end, 0, [0, 'rgba(255,240,196,' + (bright + 0.2) + ')'], [0.25, 'rgba(236,238,206,' + bright + ')'], [1, 'rgba(214,226,206,0)'])
      c.beginPath()
      c.moveTo(light.x, light.y - 9)
      c.lineTo(end, light.y - wide + fall * 0.2)
      c.lineTo(end, light.y + wide + fall)
      c.lineTo(light.x, light.y + 9)
      c.fill()
    }
    glow(c, lantern.x, lantern.y, 92 + 5 * Math.sin(t * 3.1) + 3 * Math.sin(t * 7.3), '#f5a95433')
    for (let i = 0; i < 22; i++) {
      c.fillStyle = 'rgba(206,204,170,' + (0.06 + 0.06 * Math.sin(t * 1.2 + i * 2)) + ')'
      c.fillRect(620 + ((i * 97) % 130) + 5 * Math.sin(t + i), 752 + ((i * 53) % 130), 26 + ((i * 31) % 44), 2.4)
    }
  }
  function downpour(t) {
    c.strokeStyle = 'rgba(190,206,200,.13)'
    c.lineWidth = 1.3
    c.beginPath()
    for (const [x, y, v] of rain) {
      const fall = (y + t * 620 * v) % (H + 40)
      c.moveTo(x - fall * 0.1, fall - 26 * v)
      c.lineTo(x - fall * 0.1 - 2.6 * v, fall)
    }
    c.stroke()
  }
  function draw(now) {
    if (canvas.hidden) return (frame = 0)
    frame = requestAnimationFrame(draw)
    // Rain does not need sixty of these a second.
    if (now - last < 32) return
    last = now
    const ratio = Math.min(devicePixelRatio || 1, 1.5)
    const w = Math.round(innerWidth * ratio),
      h = Math.round(innerHeight * ratio)
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
    // The panel has the right of it, or the bottom on a small screen. What there
    // is to look at goes in the middle of what is left.
    const narrow = innerWidth <= 760
    const [middle, from, to] = framed[name.endsWith('standing') ? 'standing' : kind()] ?? (indoors(name) ? [500, 250, 880] : [556, 420, 890])
    const free = narrow ? w : w - Math.min(486 * ratio, 0.47 * w)
    const k = narrow ? Math.max((0.34 * h) / (to - from), w / W) : Math.max(w / W, h / H)
    const x = Math.min(0, Math.max(w - W * k, free / 2 - middle * k))
    const y = narrow ? -from * k : Math.min(0, Math.max(h - H * k, h / 2 - 560 * k))
    // The soft edges of the ferry paintings have partial alpha. Clear
    // the previous frame there, including when motion is held.
    if (narrow || name === 'sea' || indoors(name)) {
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.fillStyle = '#0a1013'
      c.fillRect(0, 0, w, h)
    }
    c.setTransform(k, 0, 0, k, x, y)
    c.drawImage(picture(name), 0, 0)
    overlay(now)
  }
  return {
    // `up` is the floors that are already lit when he turns round.
    show(next, up) {
      if (up) lit = new Map([...up].map((floor) => [floor, -1e6]))
      if (name === next && !canvas.hidden) return
      name = next
      canvas.hidden = false
      frame ||= requestAnimationFrame(draw)
    },
    floor(stop) {
      if (!lit.has(stop)) lit.set(stop, performance.now())
    },
    hide() {
      canvas.hidden = true
    },
    // Where that is, for whoever is doing the weather.
    shown: () => !canvas.hidden && (name.startsWith('asleep') ? 'bunk' : indoors(name) ? 'saloon' : (sounds[kind()] ?? 'quay')),
    // One at a time, and not in the middle of anything.
    prepare(names) {
      const [first, ...rest] = names.filter((x) => !pictures.has(x))
      if (!first) return
      setTimeout(() => {
        picture(first)
        this.prepare(rest)
      }, 700)
    },
  }
}
