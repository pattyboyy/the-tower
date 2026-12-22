import { chance, fade, glow, H, person, porter, seated, shape, sister, sky, W } from './brush.js'

// The island, and what is on it. Everything out of doors is black or white,
// because that is all that the light has to go on, until the last of them.
//   landing  a slip, at three in the morning, and somebody with a lantern
//   sill     a shut door from the outside. Also 'sill open'
//   hearth   the one room. Also standing, coat, morning and asleep
//   lamp     what is at the top of the stair
//   gallery  the outside of that, and how far away the tower is. Also alone
//   dawn     the same, with a colour in it
//   morning  the slip again, and everybody on it. Also flag
// Any but the first may have what he has on after it: white, shirt or jersey.
// 'coat' means that it is on the peg, and that he has on what was under it, and
// 'jacket' that the other one is.
export const lantern = { x: 478, y: 672 }
export const light = { x: 676, y: 190 }
const keeper = { coat: '#2f3a34', light: '#c2a562', hair: '#1c2022', skin: '#c08d64' }
const clothes = {
  coat: { coat: '#4c4a45', light: '#b7a27c' },
  white: { coat: '#b9b19a', light: '#f3e9cd' },
  shirt: { coat: '#7f8078', light: '#d6c9a4' },
  jersey: { coat: '#46574b', light: '#a3a883' },
}
// The same colour with less light on it, or more.
const dull = (hex, k) => '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('')
const turned = (who, k) => who && { coat: dull(who.coat, k), light: dull(who.light, k) }
const jersey = { coat: '#26333f', light: '#5d6a6c', hair: '#c9c4b4', skin: '#c08d64' }
const line = (c, colour, wide, ...points) => {
  c.strokeStyle = colour
  c.lineWidth = wide
  c.lineCap = c.lineJoin = 'round'
  c.beginPath()
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.stroke()
}
const box = (c, colour, x, y, w, h) => {
  c.fillStyle = colour
  c.fillRect(x, y, w, h)
}
const round = (c, colour, x, y, rx, ry = rx, a = 0) => {
  c.fillStyle = colour
  c.beginPath()
  c.ellipse(x, y, rx, ry, a, 0, 7)
  c.fill()
}
function stars(c, low, seed) {
  const random = chance(seed)
  for (let i = 0; i < 90; i++) {
    c.globalAlpha = 0.2 + 0.5 * random()
    box(c, '#cdd6cc', W * random(), low * random(), 2.2, 2.2)
  }
  c.globalAlpha = 1
}
const cap = (c, x, y, k = 1) => shape(c, '#12181b', [x - 12 * k, y], [x - 6 * k, y - 10 * k], [x + 8 * k, y - 10 * k], [x + 14 * k, y - 1 * k], [x + 20 * k, y + 3 * k], [x - 12 * k, y + 5 * k])
// It is on a post, and there is a tin flag on the side of it.
function letters(c, x, foot, tall, { up, day }) {
  const k = tall / 100
  box(c, day ? '#6b5a42' : '#262b27', x - 3 * k, foot - 66 * k, 6 * k, 66 * k)
  shape(c, day ? '#b8402c' : '#4a2a22', [x - 20 * k, foot - 64 * k], [x - 20 * k, foot - 94 * k], [x - 12 * k, foot - 102 * k], [x + 12 * k, foot - 102 * k], [x + 20 * k, foot - 94 * k], [x + 20 * k, foot - 64 * k])
  box(c, day ? '#f4efdf' : '#a9ab9c', x - 13 * k, foot - 90 * k, 26 * k, 5 * k)
  if (up) {
    box(c, '#d8d2bf', x + 21 * k, foot - 122 * k, 3 * k, 52 * k)
    shape(c, '#e9c04a', [x + 23 * k, foot - 122 * k], [x + 44 * k, foot - 116 * k], [x + 23 * k, foot - 106 * k])
  } else shape(c, day ? '#e9c04a' : '#5c5638', [x + 20 * k, foot - 74 * k], [x + 48 * k, foot - 72 * k], [x + 48 * k, foot - 66 * k], [x + 20 * k, foot - 68 * k])
}

// --- the slip ----------------------------------------------------------------
export function landing(c, day, on) {
  const low = 660
  const t = (dark, bright) => (day ? bright : dark)
  if (day) {
    c.fillStyle = fade(c, 0, 0, 0, low + 78, [0, '#8fa9b8'], [0.55, '#c5cdc6'], [0.86, '#efd9a4'], [1, '#f1c37a'])
    c.fillRect(0, 0, W, low + 78)
    const random = chance(31)
    for (let i = 0; i < 26; i++) {
      c.globalAlpha = 0.22
      round(c, random() < 0.5 ? '#f6e6c4' : '#7c93a2', W * random(), 60 + 430 * random(), 90 + 210 * random(), 8 + 16 * random(), -0.08)
    }
    c.globalAlpha = 1
  } else {
    sky(c, low + 78, '#04080b', '#16211f')
    stars(c, 430, 83)
  }
  const random = chance(83)
  // Rock, in two pieces, with grass on it that only shows when it is looked at.
  shape(c, t('#0d1413', '#5d5a49'), [150, 740], [214, 640], [330, 596], [420, 540], [560, 500], [760, 488], [900, 520], [1040, 600], [1240, 640], [1600, 690], [1600, 780], [150, 780])
  shape(c, t('#1b2522', '#7d8a4c'), [420, 540], [560, 500], [760, 488], [900, 520], [1000, 580], [800, 560], [620, 566], [470, 600], [352, 640], [330, 596])
  // The tower. It is white, for the same reason that the stones are.
  const wall = day ? [[0, '#fdf3da'], [0.4, '#efe6cf'], [1, '#a7a99c']] : [[0, '#737a70'], [0.35, '#cfd2c0'], [1, '#5d655f']]
  shape(c, fade(c, 626, 0, 730, 0, ...wall), [630, 512], [646, 236], [706, 236], [724, 512])
  shape(c, t('#1a201f', '#33424a'), [640, 330], [712, 330], [715, 372], [637, 372])
  for (const [x, y] of [[668, 290], [672, 420], [668, 468]]) box(c, t('#10171a', '#2a343a'), x, y, 10, 17)
  shape(c, '#20282a', [634, 236], [718, 236], [714, 224], [638, 224])
  box(c, '#0f1517', 652, 158, 48, 66)
  box(c, t('#ffe9b0', '#b9c9c6'), 657, 164, 38, 54)
  for (const x of [667, 683]) box(c, '#1a2224', x, 160, 3, 62)
  shape(c, '#1a2224', [646, 160], [706, 160], [688, 134], [664, 134])
  box(c, '#1a2224', 674, 112, 4, 24)
  if (!day) glow(c, light.x, light.y, 170, '#ffe6ac66')
  // A house against the foot of it, and one window.
  shape(c, t('#8b8f82', '#f3ead3'), [508, 520], [508, 462], [636, 462], [636, 516])
  shape(c, t('#232a28', '#5a6166'), [496, 464], [522, 420], [626, 420], [646, 464])
  box(c, t('#ffc469', '#3b474c'), 548, 476, 24, 20)
  if (!day) glow(c, 560, 486, 70, '#e79a4066')
  box(c, t('#141a19', '#3d5a52'), 598, 474, 20, 42)
  box(c, t('#5b5d52', '#a49a86'), 530, 396, 14, 34)
  if (day) for (let i = 0; i < 7; i++) round(c, '#e8e2d2', 540 + 10 * i, 388 - 9 * i, 9 + 3 * i, 5 + 1.6 * i)
  // The path down, with whitewashed stones along both sides of it.
  const path = [[606, 522], [560, 548], [588, 580], [520, 612], [452, 640], [470, 684], [400, 722]]
  for (let i = 1; i < path.length; i++) line(c, t('#3a4540', '#b3a582'), 9 + 4.6 * i, path[i - 1], path[i])
  for (let i = 1; i < path.length; i++)
    for (let j = 0; j < 6; j++) {
      const [ax, ay] = path[i - 1]
      const [bx, by] = path[i]
      const d = j / 6
      const wide = (9 + 4.6 * (i - 1 + d)) * 0.62
      const long = Math.hypot(bx - ax, by - ay)
      const [nx, ny] = [(-(by - ay) / long) * wide, ((bx - ax) / long) * wide]
      const r = 2.4 + 0.75 * (i + d)
      for (const side of [-1, 1]) round(c, t('#d5d8c8', '#fbf5e4'), ax + (bx - ax) * d + side * nx, ay + (by - ay) * d + side * ny, r * 1.3, r)
    }
  // Water, with whatever there is on it.
  c.fillStyle = day ? fade(c, 0, low + 60, 0, H, [0, '#d8bd86'], [0.24, '#8fa3a0'], [1, '#3f5f6b']) : fade(c, 0, low + 60, 0, H, [0, '#131d1d'], [1, '#05090b'])
  c.fillRect(0, low + 76, W, H - low - 76)
  for (let i = 0; i < 380; i++) {
    const d = random()
    c.globalAlpha = day ? 0.16 + 0.26 * random() : 0.1 + 0.22 * random()
    box(c, random() < 0.5 ? t('#2c3d3b', '#f0d79c') : t('#04070a', '#4a6a74'), W * random(), low + 82 + 250 * d ** 1.3, 16 + 110 * d, 1.6 + 4 * d)
  }
  if (!day)
    for (let i = 0; i < 90; i++) {
      const d = random()
      c.globalAlpha = 0.5 * (1 - 0.7 * d)
      box(c, '#c9c39c', light.x - 40 - 26 * d + 100 * random(), low + 84 + 240 * d, 16 + 40 * random(), 2.6)
    }
  c.globalAlpha = 1
  // The slip, and a tarred shed.
  shape(c, t('#59605a', '#b9b29c'), [286, 716], [470, 716], [600, 838], [330, 850])
  shape(c, t('#363c38', '#7d7868'), [330, 850], [600, 838], [600, 858], [330, 870])
  for (let i = 0; i < 6; i++) shape(c, t('#3f4641', '#958f7c'), [296 + 6 * i, 730 + 19 * i], [482 + 20 * i, 729 + 18 * i], [485 + 20 * i, 733 + 18 * i], [297 + 6 * i, 734 + 19 * i])
  shape(c, t('#2a2f2c', '#3a3733'), [180, 734], [180, 632], [322, 632], [322, 726])
  shape(c, t('#4a4636', '#5d5548'), [262, 730], [262, 632], [322, 632], [322, 726])
  shape(c, t('#6e736a', '#6f726e'), [166, 640], [204, 586], [312, 586], [338, 640])
  for (let i = 0; i < 6; i++) shape(c, t('#51564f', '#595d5a'), [184 + 25 * i, 640], [188 + 25 * i, 640], [216 + 18 * i, 586], [213 + 18 * i, 586])
  box(c, t('#10150f', '#1d1b18'), 206, 656, 40, 74)
  letters(c, 366, 734, 92, { up: day === 'flag', day })
  if (day) {
    // His rope, her suitcase, a man in an apron, and somebody in a jersey.
    person(c, 552, 806, 196, { coat: '#d8d0ba', light: '#f7efd9', hair: '#8b8577', skin: '#b07f5c', way: -1 })
    person(c, 424, 780, 186, { ...jersey, light: '#8a9596' })
    cap(c, 425, 603, 1.25)
    person(c, 488, 814, 198, { ...porter, light: '#c79a63', ...turned(on, 1.2), way: -1 })
    person(c, 330, 806, 180, { ...sister, light: '#b9ac8c' })
    shape(c, '#6d4526', [276, 806], [276, 772], [318, 770], [318, 804])
    line(c, '#cbb98c', 5, [446, 704], [520, 760], [640, 872])
  } else {
    // An oilskin, and a cap that he has had for a long time.
    glow(c, lantern.x, lantern.y, 150, '#f0a04e66')
    person(c, 436, 726, 150, keeper)
    cap(c, 436, 582)
    line(c, '#4b513f', 10, [452, 622], [lantern.x, lantern.y - 16])
    box(c, '#fff0c0', lantern.x - 6, lantern.y - 11, 12, 20)
    box(c, '#2a211a', lantern.x - 8, lantern.y - 15, 16, 4)
    box(c, '#2a211a', lantern.x - 8, lantern.y + 9, 16, 4)
  }
  // The bow of the boat.
  shape(c, t('#c9c3aa', '#efe8d2'), [0, 932], [1600, 896], [1600, 918], [0, 954])
  shape(c, t('#1d1f1c', '#2f4a4c'), [0, 954], [1600, 918], [1600, 1000], [0, 1000])
  for (let px = 40; px < W; px += 170) box(c, t('#a9a48e', '#e3dcc6'), px, 866 - px * 0.022, 10, 80)
  line(c, t('#d9d2b8', '#fff8e6'), 9, [0, 868], [1600, 832])
}

// --- the step ----------------------------------------------------------------
// The light is along the bottom of it, and there are two gaps in the light.
export const gap = { x: 470, y: 842, w: 214, feet: [76, 124] }
export function sill(c, { open, on }) {
  const random = chance(57)
  sky(c, 400, '#04080b', '#0f1918')
  // Whitewash, on rough stone, at three in the morning.
  c.fillStyle = fade(c, 0, 120, 0, 860, [0, '#2e3937'], [0.6, '#3d4844'], [1, '#2a3331'])
  c.fillRect(0, 130, W, 730)
  for (let i = 0; i < 260; i++) {
    c.globalAlpha = 0.14 + 0.2 * random()
    round(c, random() < 0.5 ? '#56625b' : '#1d2725', W * random(), 140 + 700 * random(), 26 + 50 * random(), 12 + 18 * random())
  }
  c.globalAlpha = 1
  // Tar, along the foot of it, to keep the sea out.
  box(c, '#141b1b', 0, 846, W, 90)
  shape(c, '#12191a', [0, 0], [W, 0], [W, 116], [0, 138])
  for (let x = -20; x < W; x += 62) shape(c, '#1f2928', [x, 0], [x + 50, 0], [x + 54, 124], [x + 4, 126])
  shape(c, '#0a0f10', [0, 138], [W, 116], [W, 140], [0, 164])
  // The window, with the lamp a long way back in it, and a pear.
  box(c, '#161d1c', 116, 368, 148, 196)
  c.fillStyle = fade(c, 0, 380, 0, 556, [0, '#f0b45a'], [1, '#c57a34'])
  c.fillRect(128, 380, 124, 172)
  box(c, '#231c13', 186, 380, 8, 172)
  box(c, '#231c13', 128, 462, 124, 8)
  shape(c, '#7c4a22', [128, 380], [156, 380], [144, 552], [128, 552])
  shape(c, '#7c4a22', [252, 380], [226, 380], [238, 552], [252, 552])
  shape(c, '#f6e6c0', [202, 552], [236, 552], [232, 543], [206, 543])
  shape(c, '#a9a13e', [211, 543], [212, 526], [219, 514], [226, 526], [228, 543])
  box(c, '#59625c', 106, 562, 168, 14)
  glow(c, 190, 466, 260, '#e79a4038')
  // The door, and the step up to it.
  const { x, y, w, feet } = gap
  box(c, '#1a2220', x - 26, 268, w + 52, y - 262)
  if (open) {
    c.fillStyle = fade(c, 0, 290, 0, y, [0, '#ffd890'], [1, '#e39a48'])
    c.fillRect(x, 290, w, y - 284)
    glow(c, x + w / 2, 560, 420, '#f0a95066')
    // What there is of the room, behind him.
    box(c, '#8a5a2c', x + 12, 420, 70, 150)
    for (const s of [446, 488, 530]) box(c, '#d99f56', x + 12, s, 70, 6)
    shape(c, '#29453f', [x + w - 40, 286], [x + w + 4, 290], [x + w + 4, y + 2], [x + w - 40, y + 26])
    person(c, x + 108, y + 2, 500, { ...jersey, light: '#8b7a55', way: -1 })
    line(c, '#26333f', 34, [x + 150, 460], [x + 184, 560])
    round(c, '#c08d64', x + 186, 566, 13)
  } else {
    c.fillStyle = fade(c, 0, 290, 0, y, [0, '#233733'], [0.75, '#2c443d'], [1, '#4d4531'])
    c.fillRect(x, 290, w, y - 296)
    for (let i = 1; i < 5; i++) box(c, '#16221f', x + (i * w) / 5 - 2, 290, 4, y - 300)
    box(c, '#1c2a26', x + 6, 366, w - 12, 16)
    box(c, '#1c2a26', x + 6, 700, w - 12, 16)
    // The paint has gone, along the bottom, where things have been put down.
    for (let i = 0; i < 36; i++) {
      c.globalAlpha = 0.5
      box(c, '#6a5a3d', x + 6 + (w - 30) * random(), 770 + 60 * random(), 8 + 18 * random(), 4 + 8 * random())
    }
    c.globalAlpha = 1
    line(c, '#8b8f7e', 9, [x + w - 34, 560], [x + w - 34, 604])
    line(c, '#8b8f7e', 9, [x + w - 40, 580], [x + w - 14, 580])
    box(c, '#ffdf9a', x + 4, y - 8, w - 8, 9)
    for (const foot of feet) box(c, '#130f0a', x + foot, y - 9, 30, 11)
  }
  shape(c, '#6b726a', [x - 60, y + 4], [x + w + 60, y + 4], [x + w + 84, y + 42], [x - 84, y + 42])
  shape(c, '#3c4440', [x - 84, y + 42], [x + w + 84, y + 42], [x + w + 84, y + 76], [x - 84, y + 76])
  c.fillStyle = fade(c, 0, y + 70, 0, H, [0, '#1f2826'], [1, '#0d1312'])
  c.fillRect(0, y + 76, W, H)
  // It makes a shape on the stone. So do they.
  if (open) shape(c, fade(c, 0, y, 0, H, [0, '#eeb25cdd'], [1, '#c07c3820']), [x - 4, y + 4], [x + w + 4, y + 4], [x + w + 120, H], [x - 130, H])
  else {
    shape(c, fade(c, 0, y, 0, y + 90, [0, '#e7b364cc'], [1, '#c07c3800']), [x, y + 2], [x + w, y + 2], [x + w + 30, y + 90], [x - 30, y + 90])
    for (const foot of feet) shape(c, '#39403b', [x + foot, y + 2], [x + foot + 30, y + 2], [x + foot + 34, y + 44], [x + foot - 6, y + 44])
  }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) round(c, '#aeb4a4', x + w / 2 + s * (196 + 34 * i), y + 86 + 26 * i, 15 + 3 * i, 8 + 2 * i)
  // He is out here, and it is not his turn to open it.
  person(c, 372, 962, 560, { ...porter, light: '#c08a4c', ...turned(on ?? { coat: '#5e4329', light: '#c08a4c' }, open ? 1 : 0.58), back: true })
}

// --- the room ----------------------------------------------------------------
const flame = { x: 548, y: 402 }
export const fire = { x: 850, y: 690 }
export function hearth(c, { standing, coat, jacket, on, morning, asleep }) {
  const random = chance(23)
  const t = (dark, bright) => (morning ? bright : dark)
  c.fillStyle = fade(c, 0, 0, W, 0, [0, t('#4b3a26', '#a89c82')], [0.5, t('#7a5d38', '#c3b493')], [1, t('#5a4128', '#a08f70')])
  c.fillRect(0, 0, W, 760)
  for (let i = 0; i < 150; i++) {
    c.globalAlpha = 0.1 + 0.1 * random()
    round(c, random() < 0.5 ? t('#93744a', '#ded2b4') : t('#3a2b1b', '#8b7d62'), W * random(), 750 * random(), 30 + 60 * random(), 10 + 20 * random())
  }
  c.globalAlpha = 1
  // Beams, and a floor in squares.
  for (const y of [96, 210]) shape(c, t('#24180f', '#5c4a35'), [0, y], [W, y - 12], [W, y + 24], [0, y + 36])
  c.fillStyle = fade(c, 0, 760, 0, H, [0, t('#4f4231', '#9b927e')], [1, t('#241c14', '#665d4d')])
  c.fillRect(0, 760, W, H - 760)
  for (let i = 0; i < 9; i++) line(c, t('#2b2219', '#7b725f'), 4, [i * 200 - 160, 760], [i * 290 - 520, H])
  for (const y of [800, 862, 944]) line(c, t('#2b2219', '#7b725f'), 4, [0, y], [W, y])
  // The way in, and three pegs beside it.
  box(c, t('#1d1610', '#6b5b45'), 28, 316, 132, 452)
  c.fillStyle = fade(c, 40, 0, 148, 0, [0, t('#24382f', '#4f7066')], [1, t('#34503f', '#6b9083')])
  c.fillRect(40, 330, 108, 434)
  for (const x of [66, 94, 122]) box(c, t('#182620', '#3d594f'), x, 330, 3, 434)
  line(c, '#a99b70', 7, [128, 548], [144, 548])
  box(c, t('#3a2716', '#7a5f3e'), 178, 372, 204, 15)
  const worn = (x, colour, lit, long) => {
    shape(c, colour, [x - 10, 392], [x + 12, 392], [x + 34, 420], [x + 38, 400 + long], [x - 36, 402 + long], [x - 32, 420])
    shape(c, lit, [x + 12, 392], [x + 34, 420], [x + 38, 400 + long], [x + 20, 401 + long], [x + 12, 440])
  }
  worn(212, t('#3d3f24', '#6f7038'), t('#8f8543', '#b7b161'), 250)
  if (!asleep) worn(348, t('#4b5354', '#74807f'), t('#8b7f63', '#b0aa95'), 222)
  if (jacket) worn(280, t('#a9a087', '#cfc8b2'), t('#efe3c4', '#fffaf0'), 196)
  if (coat) worn(280, t('#5e4329', '#8a6a45'), t('#a87a45', '#c39c69'), 262)
  for (const x of [212, 280, 348]) round(c, '#c9a96a', x, 384, 6)
  // The middle one has a name on.
  box(c, t('#b28c45', '#caa860'), 254, 352, 52, 17)
  box(c, t('#d9c08a', '#e4d3a6'), 258, 355, 44, 11)
  for (let i = 0; i < 5; i++) box(c, '#4a3218', 262 + 8 * i, 357, 5, 7)
  // Tide tables, and where the cup was.
  box(c, t('#3b2614', '#7d6040'), 414, 352, 172, 408)
  box(c, t('#241609', '#5a432b'), 424, 364, 152, 214)
  for (const [i, y] of [[0, 424], [1, 494], [2, 566]]) {
    box(c, t('#6b4826', '#a5855a'), 420, y, 160, 9)
    if (i === 0) for (let j = 0; j < 11; j++) box(c, j % 2 ? t('#c9b98d', '#ece2c4') : t('#9f8f68', '#cfc3a2'), 432 + 12 * j, y - 40 + (j % 3) * 3, 9, 40 - (j % 3) * 3)
    if (i === 1) {
      shape(c, t('#8c6b45', '#b99669'), [440, y], [440, y - 28], [512, y - 28], [512, y])
      box(c, t('#a98758', '#d3b384'), 436, y - 34, 80, 9)
    }
    if (i === 2) {
      round(c, t('#d8cfb4', '#f5eedb'), 456, y - 17, 15, 17)
      shape(c, t('#7e8a86', '#a9b7b2'), [494, y], [494, y - 30], [520, y - 30], [520, y])
    }
  }
  for (const x of [434, 506]) box(c, t('#5a3c20', '#96754b'), x, 594, 60, 152)
  // A saucer on the windowsill, with something on it.
  box(c, t('#2a1d11', '#7a6547'), 628, 350, 122, 168)
  c.fillStyle = morning ? fade(c, 0, 360, 0, 506, [0, '#b7c9cf'], [0.7, '#efdcb0'], [1, '#93a9a8']) : fade(c, 0, 360, 0, 506, [0, '#0a1216'], [1, '#17262a'])
  c.fillRect(638, 360, 102, 146)
  box(c, t('#3b2a18', '#8c7552'), 686, 360, 6, 146)
  box(c, t('#3b2a18', '#8c7552'), 638, 430, 102, 6)
  box(c, t('#7b5a34', '#c9ad7c'), 618, 512, 142, 12)
  if (!morning) {
    shape(c, '#e8dfc4', [668, 512], [704, 512], [710, 505], [662, 505])
    shape(c, '#a89a3c', [676, 505], [675, 492], [682, 478], [686, 472], [690, 478], [698, 492], [696, 505])
  }
  // The range. It has been seen to.
  box(c, t('#1c1712', '#3b352d'), 770, 470, 190, 296)
  box(c, t('#0c0a08', '#25211c'), 762, 560, 206, 14)
  shape(c, t('#1c1712', '#3b352d'), [838, 0], [898, 0], [898, 470], [838, 470])
  box(c, '#0a0807', 798, 600, 104, 118)
  c.fillStyle = fade(c, 0, 616, 0, 712, [0, '#ffb44c'], [1, '#c2461c'])
  c.fillRect(808, 640, 84, 68)
  for (let i = 0; i < 6; i++) box(c, '#120d09', 816 + 14 * i, 636, 4, 76)
  line(c, '#b48f4e', 6, [774, 582], [956, 582])
  shape(c, t('#3f4a4a', '#6c7a79'), [800, 560], [796, 522], [814, 504], [850, 504], [866, 522], [862, 560])
  line(c, t('#3f4a4a', '#6c7a79'), 7, [864, 536], [890, 512])
  line(c, '#1a1714', 6, [806, 506], [832, 478], [858, 506])
  glow(c, fire.x, fire.y, 260, t('#f0863c66', '#f0863c33'))
  // The clock, and a nail next to it.
  round(c, t('#6d4c26', '#94713f'), 926, 402, 36)
  round(c, t('#efe3c0', '#fbf3dc'), 926, 402, 28)
  line(c, '#1c1a17', 4, [926, 402], morning ? [914, 414] : [914, 382])
  line(c, '#1c1a17', 4, [926, 402], morning ? [926, 380] : [942, 410])
  // The other door, and a stair behind it.
  box(c, '#17110b', 1006, 352, 118, 414)
  for (let i = 0; i < 6; i++) shape(c, i % 2 ? '#2c241a' : '#3d3224', [1012, 752 - 46 * i], [1118, 748 - 46 * i], [1118, 712 - 46 * i], [1012, 720 - 46 * i])
  shape(c, t('#3c5145', '#6e8a7e'), [1124, 340], [1176, 322], [1176, 800], [1124, 768])

  // Who is where. There are only the two chairs.
  const table = () => {
    if (!morning) {
      line(c, '#1c150d', 5, [flame.x, 200], [flame.x, 340])
      shape(c, '#46573f', [flame.x - 44, 372], [flame.x - 16, 338], [flame.x + 16, 338], [flame.x + 44, 372])
      shape(c, '#ffe9b0', [flame.x - 24, 374], [flame.x + 24, 374], [flame.x + 15, 398], [flame.x - 15, 398])
      glow(c, flame.x, flame.y, 420, '#f6bc6644')
      glow(c, flame.x, flame.y, 110, '#ffe2a0aa')
    }
    box(c, t('#2b1a0d', '#5f4831'), 440, 730, 18, 146)
    box(c, t('#2b1a0d', '#5f4831'), 640, 730, 18, 146)
    shape(c, t('#c08a4a', '#d8ba88'), [410, 708], [688, 708], [702, 732], [396, 732])
    shape(c, t('#6b4320', '#9d7c52'), [396, 732], [702, 732], [702, 746], [396, 746])
    const cup = (x, y, tall, colour) => box(c, colour, x - tall / 2, y - tall, tall, tall)
    cup(496, 718, 24, t('#f1e8d0', '#fffaf0'))
    cup(610, 716, 28, t('#8ba39b', '#b8cdc6'))
    if (morning) {
      // It has been moved.
      cup(552, 720, 23, '#fffaf0')
      shape(c, '#fbf6e8', [636, 722], [672, 722], [678, 715], [630, 715])
      shape(c, '#c5b956', [644, 715], [643, 702], [650, 688], [654, 682], [658, 688], [666, 702], [664, 715])
    } else shape(c, '#e8dcc0', [528, 716], [576, 716], [582, 722], [524, 722])
  }
  const chair = (x, way) => {
    const wood = t('#3d2612', '#7a5b39')
    line(c, wood, 11, [x - way * 46, 612], [x - way * 40, 872])
    line(c, wood, 11, [x + way * 44, 768], [x + way * 46, 872])
    line(c, wood, 12, [x - way * 42, 764], [x + way * 48, 764])
    for (const y of [630, 664, 698]) line(c, wood, 8, [x - way * 46, y], [x - way * 43, y + 2])
  }
  const him = { ...jersey, coat: t('#26333f', '#3c4f5e'), light: t('#8b6c44', '#8fa0a5') }
  const brother = { ...porter, ...(on ? turned(on, t(1, 1.3)) : { coat: t('#5e4329', '#7d5e3c'), light: '#c2915a' }) }
  const her = { ...sister, coat: t('#59606a', '#7d8894'), light: t('#b79d72', '#c3bda9') }
  chair(352, 1)
  chair(752, -1)
  if (standing) {
    table()
    person(c, 690, 872, 336, { ...him, way: -1 })
    person(c, 494, 884, 306, { ...her, way: -1 })
    person(c, 300, 902, 344, { ...brother, way: -1, back: true })
  } else if (asleep) {
    // With his hands on his knees.
    seated(c, 756, 852, 322, { ...him, coat: '#74807f', light: '#b0aa95', way: -1 })
    table()
    person(c, 494, 896, 312, { ...her, way: 1 })
    person(c, 322, 912, 344, brother)
  } else if (morning) {
    table()
    person(c, 822, 880, 336, { ...him, back: true })
    person(c, 700, 886, 308, her)
    person(c, 322, 912, 344, brother)
  } else {
    seated(c, 360, 852, 312, her)
    seated(c, 748, 856, 330, { ...brother, way: -1 })
    table()
    // Standing up, with the lid of a flask.
    person(c, 906, 884, 344, { ...him, way: -1 })
    box(c, '#c9b98d', 866, 664, 22, 18)
  }
}

// --- the top of the stair ----------------------------------------------------
export const lens = { x: 540, y: 372 }
export function lamproom(c, on) {
  const random = chance(71)
  c.fillStyle = fade(c, 0, 0, 0, 760, [0, '#0a1013'], [1, '#172124'])
  c.fillRect(0, 0, W, 760)
  stars(c, 560, 12)
  // Iron, in diamonds, and the night on the other side of it.
  for (let x = -400; x < W + 400; x += 176) {
    line(c, '#2f3a38', 11, [x, 60], [x + 352, 660])
    line(c, '#2f3a38', 11, [x + 352, 60], [x, 660])
  }
  box(c, '#3a4642', 0, 40, W, 26)
  box(c, '#3a4642', 0, 648, W, 26)
  shape(c, '#1a2221', [0, 0], [W, 0], [W, 40], [0, 40])
  for (let x = 40; x < W; x += 130) box(c, '#59655e', x, 654, 12, 12)
  // Iron plates, underfoot.
  c.fillStyle = fade(c, 0, 674, 0, H, [0, '#39423d'], [1, '#161c1a'])
  c.fillRect(0, 674, W, H - 674)
  for (let i = 0; i < 300; i++) {
    c.globalAlpha = 0.22
    box(c, random() < 0.5 ? '#6b7466' : '#0e1312', W * random(), 690 + 300 * random(), 12, 4)
  }
  c.globalAlpha = 1
  // What it turns on, and what turns it.
  shape(c, '#2d3a37', [430, 700], [650, 700], [672, 742], [408, 742])
  shape(c, '#47544d', [470, 612], [610, 612], [634, 702], [446, 702])
  shape(c, '#1f2826', [446, 742], [634, 742], [646, 900], [434, 900])
  shape(c, '#0e1312', [474, 766], [606, 766], [610, 868], [470, 868])
  for (const [x, y, r] of [[512, 806, 30], [560, 826, 22], [574, 790, 14]]) {
    round(c, '#b28c45', x, y, r)
    round(c, '#5d451f', x, y, r * 0.72)
    round(c, '#caa55c', x, y, r * 0.24)
  }
  for (let y = 868; y < H; y += 16) round(c, '#8b8f7e', 540, y, 4, 7)
  line(c, '#9ca08e', 13, [640, 800], [706, 800], [706, 748])
  line(c, '#6b4826', 18, [700, 748], [742, 748])
  // Glass, taller than either of them, in rings.
  glow(c, lens.x, lens.y, 560, '#ffd98a55')
  shape(c, '#b28c45', [424, 612], [656, 612], [646, 588], [434, 588])
  shape(c, '#b28c45', [436, 156], [644, 156], [604, 104], [476, 104])
  for (let i = 0; i < 17; i++) {
    const y = 162 + 25 * i
    const half = 118 - 26 * (Math.abs(y + 12 - lens.y) / 214) ** 2.2
    const glass = fade(c, lens.x - half, 0, lens.x + half, 0, [0, '#5f7f74'], [0.24, '#e8d9a0'], [0.5, i % 2 ? '#fff6d6' : '#ffeab0'], [0.76, '#d9c98e'], [1, '#4f6d66'])
    shape(c, glass, [lens.x - half, y], [lens.x + half, y], [lens.x + half - 3, y + 21], [lens.x - half + 3, y + 21])
  }
  for (const r of [86, 62, 40]) {
    c.strokeStyle = r === 62 ? '#b9a56a' : '#8f9c80'
    c.lineWidth = 5
    c.beginPath()
    c.arc(lens.x, lens.y, r, 0, 7)
    c.stroke()
  }
  round(c, '#fffbe8', lens.x, lens.y, 30)
  glow(c, lens.x, lens.y, 200, '#fff0c0dd')
  for (const x of [430, 640]) box(c, '#9a7838', x, 156, 10, 444)
  // The hour, and two initials.
  line(c, '#4a3a20', 6, [160, 60], [160, 330])
  line(c, '#4a3a20', 6, [300, 60], [300, 330])
  box(c, '#6b4826', 96, 328, 268, 262)
  box(c, '#121815', 106, 338, 248, 242)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 15; j++) {
      if (i === 3 && j > 11) continue
      c.globalAlpha = 0.5 + 0.4 * random()
      box(c, '#d9dbcb', 116 + 60 * i, 350 + 15 * j, 24, 4)
      box(c, '#d9dbcb', 146 + 60 * i, 350 + 15 * j, 13, 4)
    }
  c.globalAlpha = 1
  for (let i = 1; i < 4; i++) box(c, '#5d655a', 108 + 60 * i, 342, 2, 234)
  box(c, '#8a5f33', 92, 590, 276, 10)
  box(c, '#f4f1e2', 300, 582, 26, 7)
  person(c, 770, 934, 372, { ...porter, light: '#d2a566', ...on, way: -1 })
  person(c, 334, 928, 356, { ...jersey, light: '#a79b74' })
  // He has brought the lantern up, though there was no need of it.
  line(c, '#26333f', 18, [366, 690], [392, 742])
  shape(c, '#ffe6a8', [380, 786], [383, 752], [403, 752], [406, 786])
  box(c, '#2a211a', 377, 746, 32, 6)
  box(c, '#2a211a', 376, 786, 34, 7)
  glow(c, 393, 770, 90, '#f0a04e66')
}

// --- outside it --------------------------------------------------------------
// A tower, about as tall as a match.
export const match = { x: 668, y: 520, w: 9, h: 74 }
export function gallery(c, { day, alone, on }) {
  const low = 594
  const random = chance(97)
  if (day) {
    // The fifth one, and it does not last.
    c.fillStyle = fade(c, 0, 0, 0, low, [0, '#33465c'], [0.42, '#66788f'], [0.7, '#a79fb4'], [0.86, '#d9b7ae'], [0.96, '#f2cf97'], [1, '#f7dfa6'])
    c.fillRect(0, 0, W, low)
    for (let i = 0; i < 34; i++) {
      c.globalAlpha = 0.2
      const y = 80 + 480 * random()
      round(c, y > 380 ? '#f3c9b0' : '#8f9ab0', W * random(), y, 90 + 260 * random(), 5 + 14 * random(), -0.04)
    }
    c.globalAlpha = 1
  } else {
    sky(c, low + 30, '#04080b', '#1a2724')
    stars(c, 520, 61)
  }
  // The other side of it, all the way along.
  shape(c, day ? '#5f6a7c' : '#101a1b', [0, 584], [240, 578], [470, 586], [760, 582], [1100, 588], [1600, 580], [1600, low + 4], [0, low + 4])
  c.fillStyle = day ? fade(c, 0, low, 0, H, [0, '#c9ae9f'], [0.18, '#8b94a4'], [1, '#33485a']) : fade(c, 0, low, 0, H, [0, '#16211f'], [1, '#05090b'])
  c.fillRect(0, low, W, H - low)
  for (let i = 0; i < 420; i++) {
    const d = random()
    c.globalAlpha = day ? 0.14 + 0.2 * random() : 0.1 + 0.2 * random()
    box(c, random() < 0.5 ? (day ? '#efc9ad' : '#33453f') : day ? '#5a6f83' : '#04070a', W * random(), low + 4 + 380 * d ** 1.6, 8 + 130 * d, 1.2 + 5 * d)
  }
  c.globalAlpha = 1
  const { x, y, w, h } = match
  box(c, day ? '#6a5f63' : '#3a3024', x - w / 2, y, w, h)
  box(c, day ? '#6a5f63' : '#3a3024', x - 1, y - 11, 2, 12)
  if (!day) {
    for (let i = 0; i < 15; i++)
      for (let j = 0; j < 2; j++) if (random() < 0.78) box(c, random() < 0.6 ? '#ffd27c' : '#d99a4c', x - 3 + 4 * j, y + 3 + 4.6 * i, 2.4, 2.8)
    glow(c, x, y + 40, 74, '#e0a04e55')
    for (let i = 0; i < 12; i++) {
      c.globalAlpha = 0.5 - 0.035 * i
      box(c, '#d99a4c', x - 5 - i + 4 * random(), low + 5 + 9 * i, 9 + 1.6 * i, 2.4)
    }
    c.globalAlpha = 1
  }
  // What you hold on to.
  shape(c, day ? '#8d8f86' : '#2b3532', [0, 930], [W, 906], [W, H], [0, H])
  shape(c, day ? '#c4bfae' : '#48544d', [0, 920], [W, 896], [W, 908], [0, 932])
  const rail = day ? '#e6dfcb' : '#7b867a'
  for (let px = 30; px < W; px += 150) line(c, rail, 9, [px, 924 - px * 0.015], [px, 742 - px * 0.01])
  person(c, alone ? 470 : 512, 946, 404, { ...porter, coat: on?.coat ?? porter.coat, light: day ? '#d8a98a' : '#8f8a66', back: true })
  if (!alone) person(c, 376, 946, 388, { ...jersey, light: day ? '#a9a39f' : '#7d8a80', back: true })
  // One of them has the telescope, and the other has the string.
  if (!day) {
    const px = alone ? 494 : 536
    line(c, '#b28c45', 11, [px + 2, 572], [px + 62, 560])
    line(c, '#d8b466', 14, [px + 2, 572], [px + 26, 567])
    line(c, dull(on?.coat ?? porter.coat, 0.78), 24, [px - 22, 644], [px + 20, 584])
    if (!alone) line(c, '#c9c4b4', 3, [px + 6, 578], [470, 640], [404, 612])
  }
  line(c, rail, 14, [0, 742], [W, 726])
  line(c, rail, 8, [0, 826], [W, 808])
}

const slope = (x, y) => (y > 736 ? 0 : x > 630 && x < 730 ? Math.PI / 2 : -0.1)
const door = [[110, 360, 280, 580], [440, 280, 720, 900], [260, 400, 470, 960]]
const boards = (x, y) => (y > 850 ? 0 : x > 440 && x < 710 ? Math.PI / 2 : 0.1)
const ashore = [[260, 560, 620, 830], [500, 380, 740, 530]]
export const island = {
  landing: [(c) => landing(c), slope, [[400, 560, 500, 740], [170, 570, 330, 740], [500, 410, 740, 530], [340, 630, 420, 740]]],
}
// And the ones that depend on who is where, and in what.
export function room(name) {
  const [state, ...more] = name.split(' ')
  const has = (word) => more.includes(word)
  const on = clothes[more.find((word) => clothes[word])]
  if (state === 'sill') return [(c) => sill(c, { open: has('open'), on }), boards, door]
  if (state === 'hearth')
    return [
      (c) => hearth(c, { standing: has('standing'), coat: has('coat'), jacket: has('jacket'), on, morning: has('morning'), asleep: has('asleep') }),
      (x, y) => (y > 760 ? 0 : 0.05),
      [[170, 330, 400, 680], [410, 340, 600, 600], [600, 340, 980, 740], [250, 440, 960, 900]],
    ]
  if (state === 'lamp') return [(c) => lamproom(c, on), (x, y) => (y > 680 ? 0 : 0.6), [[90, 320, 380, 610], [400, 90, 760, 900], [240, 560, 420, 940], [690, 540, 860, 940]]]
  // If it is staying where it is, he is lent something.
  if (state === 'morning') return [(c) => landing(c, has('flag') ? 'flag' : 'day', has('coat') ? clothes.jersey : on), slope, ashore]
  if (state === 'gallery' || state === 'dawn')
    return [(c) => gallery(c, { day: state === 'dawn', alone: has('alone'), on }), () => 0, [[320, 520, 640, 950], [630, 490, 710, 700]]]
}
