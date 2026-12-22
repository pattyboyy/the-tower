// Small inventory studies in the palette of the porter and the hotel.
// Coordinates use a 64 unit square. The item name beside each drawing
// is the accessible label. No game state or event handlers live here.
const ink = '#352920',
  brass = '#d69a52',
  gold = '#ffe1a0',
  paper = '#eed9af',
  shadow = '#956541'
const ivory = '#fff1cf',
  dark = '#18232a',
  jade = '#639c95',
  red = '#bd4430',
  blue = '#345661'

const shape = (d, fill, stroke = ink, w = 1.35) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const wash = (d, c) => shape(d, c, 'none')
const pen = (d, c = ink, w = 1.35) => shape(d, 'none', c, w)
const oval = (x, y, r, h, fill, stroke = ink, w = 1.3) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const dot = (x, y, r, c, stroke = 'none') => oval(x, y, r, r, c, stroke)
const group = (transform, art) => `<g transform="${transform}">${art}</g>`
const tilt = (a, art) => group('rotate(' + a + ' 32 32)', art)
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const pair = (art) => art + group('translate(64 0) scale(-1 1)', art)
const thread = (c) => pair(pen('M13 39l6 1M20 43l7-3M23 54l1-8M13 17l3 3', c, 1.2))

function coat(id) {
  const dinner = id === 'dinner-jacket',
    shirt = id === 'shirtsleeves',
    wool = !dinner && !shirt
  const cloth = wool ? '#a95c35' : dinner ? '#f8e6c4' : '#93b6b6'
  const light = wool ? '#e69c5c' : ivory
  const seam = wool ? '#633927' : dinner ? '#aa8761' : '#47767d'
  return tilt(
    -5,
    shape(
      'M25 7L12 14Q9 17 8 26L5 44L13 47L18 27L18 38L14 56Q29 63 50 56L46 38L46 27L51 47L59 44L55 20Q54 14 46 12L39 7Z',
      cloth,
    ) +
      wash('M12 17L21 12L16 18L9 41ZM20 26L23 35L20 55L17 54Z', light) +
      wash('M46 18L50 25L55 43L52 44L46 26ZM44 21L42 39L47 56L32 58L36 38Z', seam) +
      shape('M24 7Q32 3 40 7L32 30Z', wool ? '#57251c' : ivory) +
      pair(shape('M25 6L18 15L23 16L20 20L32 32Z', dinner ? dark : light, seam)) +
      (wool
        ? shape('M26 8L32 12L39 8L34 19L31 25Z', red, '#722b22')
        : dinner
          ? shape('M27 10L32 12L37 10V16L32 14L27 16Z', ink)
          : '') +
      pen('M32 30V58M13 19L17 26M51 19L47 26', seam) +
      thread(seam) +
      (wool ? shape('M18 34H46V38H18Z', '#6f4329') + shape('M29 33H36V39H29Z', gold) : '') +
      pair(dot(28, 31, 1.35, gold, ink) + dot(28, 43, 1.35, gold, ink)),
  )
}
function badge(bent) {
  return tilt(
    bent ? 18 : -9,
    shape('M6 21H58V43H6Z', '#82502e') +
      shape('M5 19H57V40H5Z', brass) +
      wash('M6 20L36 20L21 39H6Z', gold) +
      pen('M8 22H54V37H8Z', '#6e411e', 1.3) +
      pen('M16 27H46M16 31H29M31 31H37M40 31H46M20 34H43', ink, 1.9) +
      dot(11, 29, 1.3, ivory) +
      dot(51, 29, 1.3, ivory) +
      (bent ? shape('M27 20L38 12L34 44L24 40Z', shadow) + pen('M38 13L34 43', ivory, 2) : ''),
  )
}
function watch() {
  return tilt(
    17,
    shape('M24 3H40L42 56L37 61H27L22 56Z', '#77452e') +
      pen('M27 4L26 55M37 4L38 55', '#dfae79', 1) +
      shape('M48 28H54V34H48Z', brass) +
      dot(32, 33, 19, shadow, ink) +
      dot(32, 31, 18, gold, ink) +
      dot(32, 31, 15, paper, shadow) +
      repeat(12, (i) => tilt(i * 30, pen('M32 18v3', ink, 1.4))) +
      pen('M24 25L32 31L38 22', dark, 2) +
      pen('M32 31L40 39', red, 1) +
      dot(32, 31, 2, brass, ink),
  )
}
function footwear(id) {
  const ice = id === 'skates',
    boot = id === 'orchard-boots',
    leather = boot ? ivory : ice ? '#4b3530' : '#81472f'
  const shoe =
    shape('M9 41L52 39L56 46Q47 53 25 50L23 48L10 49Z', dark) +
    shape(
      (boot ? 'M9 9Q18 14 30 9L28 33' : ice ? 'M9 18L26 15L28 30' : 'M9 29Q18 34 26 25L30 32') +
        'L39 36Q55 34 55 44Q45 49 27 46L10 45Q7 41 9 32Z',
      leather,
    ) +
    wash('M10 31L14 34L18 44L10 43Z', shadow) +
    pen('M15 32L23 35L28 43M35 40Q46 37 50 40', gold, 1.2) +
    (boot
      ? pen('M10 14Q19 18 29 14M10 19L25 21', shadow)
      : pen('M22 30L28 28M25 33L31 31M28 36L34 34', paper, 1.8)) +
    (ice ? pen('M17 49V55M42 50V55M7 55L48 55Q57 55 58 50', '#c2d4d7', 2.6) : '')
  return group('translate(1 -4) scale(.86)', tilt(-17, shoe)) + group('translate(4 6) scale(.95)', tilt(7, shoe))
}
const veil =
  shape('M13 24L10 53Q34 63 54 53L50 24Z', blue) +
  repeat(6, (i) => pen('M' + (14 + i * 6) + ' 26l3 28M14 ' + (29 + 4 * i) + 'l37 2', jade, 0.9)) +
  oval(32, 25, 28, 8, brass) +
  shape('M14 24Q16 5 33 6Q48 5 50 24Q32 29 14 24Z', paper) +
  pen('M16 18Q31 22 48 18', shadow, 4) +
  pen('M8 25Q31 34 55 25', gold, 1.8)

const button =
  dot(32, 33, 23, shadow, ink) +
  dot(32, 31, 22, gold, ink) +
  dot(32, 31, 19, '#813630', ink) +
  dot(32, 31, 15, red, brass) +
  shape('M19 37L20 28L26 31V25L31 28V20H36V32L43 29V37Z', paper) +
  pen('M22 41H41', gold, 1.6) +
  wash('M45 14L49 22L53 19Z', ink)

const saucer =
  oval(32, 46, 28, 10, paper) +
  oval(32, 43, 28, 10, ivory) +
  oval(32, 43, 24, 7, 'none', jade) +
  oval(32, 43, 15, 4, '#ebce98', brass)
const pear =
  saucer +
  shape('M31 13C22 13 26 22 17 31C5 48 48 55 47 38C47 30 38 28 38 19Q37 13 31 13Z', '#c1a444') +
  wash('M36 17Q34 29 41 33Q46 45 26 46Q50 50 46 36C42 28 39 29 36 17', '#9a5727') +
  pen('M20 36Q27 30 29 21', '#f7de75', 3) +
  pen('M31 16Q31 9 37 5', ink, 2.7) +
  shape('M33 11Q21 12 19 4Q30 2 33 11', '#799657')
const cocoa =
  saucer +
  pen('M47 20C65 13 60 38 45 35', ink, 6) +
  pen('M47 20C65 13 60 38 45 35', paper, 3.4) +
  shape('M12 17Q13 45 26 45H37Q49 40 49 17Z', paper) +
  wash('M16 24L21 25Q23 40 29 42L24 41Q19 36 16 24Z', ivory) +
  pen('M16 30Q30 36 45 30', blue, 3) +
  oval(30.5, 17, 18.5, 6, ivory) +
  oval(31, 18, 15.8, 4, '#703922') +
  pen('M19 18Q23 15 35 16', brass, 2)
const cider =
  oval(32, 55, 15, 4, '#8eaaaa') +
  pen('M32 34V54', paper, 5) +
  shape('M15 9H49L47 28Q45 39 32 40Q17 39 16 28Z', '#a8bec3', ivory) +
  shape('M17 17H47L45 28Q41 43 25 36Q18 34 17 17Z', '#b45721', brass) +
  oval(32, 18, 15, 4, '#fab544', ivory) +
  pen('M21 13L23 29L26 33M26 54H31', ivory, 2.6) +
  pen('M37 33Q42 31 42 23', gold, 2)
const jug =
  pen('M39 18C60 13 56 39 47 38', shadow, 7) +
  pen('M39 17C58 13 55 35 46 37', paper, 3) +
  shape('M26 5H38V16H26Z', shadow) +
  shape('M23 12H41L40 21Q51 26 50 36L48 54Q32 62 16 54L14 34Q13 27 24 21Z', '#c0976b') +
  wash('M16 34Q32 41 49 34L48 52Q30 59 17 53Z', paper) +
  pen('M18 39Q32 45 47 39', blue, 3) +
  pen('M25 15H39M26 25Q19 29 20 34L22 50', ivory, 2.7)
const scarf = tilt(
  -16,
  shape('M19 18L41 12L49 47L35 50Z', '#8e2e2d') +
    shape('M16 11Q28 4 44 11L46 26L32 30L27 51L10 45L16 26Z', red) +
    wash('M18 13L25 10L21 24L14 43L22 46L27 22L42 17L40 12Z', '#e15a39') +
    pen('M13 39L27 44M15 35L28 40M36 42L48 39', gold, 2) +
    repeat(5, (i) =>
      pen('M' + (12 + i * 3) + ' ' + (45 + i) + 'l-3 8M' + (36 + i * 3) + ' ' + (49 - i * 0.6) + 'l2 7', red, 2),
    ),
)
const prybar = tilt(
  36,
  pen('M29 56L33 48V14C33 5 20 4 20 15', ink, 8) +
    pen('M29 56L33 48V14C33 5 20 4 20 15', '#849a9c', 5) +
    pen('M32 42V14Q32 6 24 9', ivory, 1.5) +
    pen('M33 23V36', red, 5) +
    pen('M29 56L31 52', dark, 1),
)
const bulbs =
  shape('M6 23L22 12L58 20V49L40 57L6 48Z', shadow) +
  repeat(
    4,
    (i) => dot(16 + i * 10, 20 + (i % 2) * 4, 8, paper, shadow) + dot(14 + i * 10, 17 + (i % 2) * 4, 2, ivory),
  ) +
  shape('M6 23L40 32L58 23V49L40 57L6 48Z', brass) +
  wash('M40 32L57 24V49L40 56Z', shadow) +
  shape('M12 31L34 36V48L12 43Z', paper) +
  pen('M16 35L31 39M16 39L25 41', red, 2)

function key(tag, metal) {
  const ring = oval(18, 17, 11, 10, 'none', ink, 8) + oval(18, 17, 11, 10, 'none', metal, 5)
  return (
    (tag
      ? shape('M32 12L54 14L59 20L50 45L29 38L26 26Z', paper) +
        pen('M35 29L50 34M34 33L44 36', shadow) +
        dot(37, 21, 2, ink) +
        pen('M37 21Q30 3 15 16', red, 2)
      : '') +
    pen('M25 24L53 52M40 40L32 48M46 46L40 52M51 51L43 59', ink, 8) +
    pen('M25 24L53 52M40 40L32 48M46 46L40 52M51 51L43 59', metal, 5) +
    ring +
    pen('M9 17Q10 8 19 9M27 24L52 49', ivory, 1.6)
  )
}
const seal = dot(42, 41, 7, red, '#853c20') + dot(42, 41, 4, 'none', brass)
function sheet(tone, rule) {
  return (
    shape('M12 5H44L53 14V58H12Z', tone) +
    wash('M13 54H52V57H13Z', '#49322330') +
    shape('M44 5V14H53Z', ivory, shadow, 1) +
    pen('M18 15H36M18 19H31', rule, 2.8) +
    pen('M18 26H45M18 30H42M18 34H45M18 41H30M18 45H27', shadow, 1.2)
  )
}
const envelope = tilt(
  -13,
  shape('M5 14H59V50H5Z', paper) +
    shape('M5 50L32 27L59 50Z', '#d3b68c') +
    shape('M5 14H59L32 37Z', ivory) +
    dot(32, 34, 6, red, ink),
)
const ticket = (tone) =>
  shape('M5 18H59V28Q52 32 59 36V47H5V36Q11 32 5 28Z', tone) +
  pen('M44 20V24M44 27V31M44 34V38M44 41V45M13 25H36M13 40H28M49 24V41', ink, 1.6) +
  shape('M14 31L35 31L31 36H18Z', blue) +
  pen('M21 29H29', red, 2)
const book = tilt(
  8,
  shape('M11 7H51V57H11Z', paper) +
    shape('M9 4H50V54H9Z', blue) +
    pen('M15 5V53M20 46H42', jade, 2) +
    shape('M19 14H44V31H19Z', paper) +
    pen('M23 20H39M23 25H34', red, 2),
)
const tag = tilt(
  24,
  shape('M16 19L24 8H28V15L31 11L33 16L37 8H41L48 19V58H16Z', '#d6a162') +
    dot(32, 21, 5, gold, shadow) +
    dot(32, 21, 3, ink) +
    pen('M21 31H43M21 35H39M21 46H43M21 50H31', shadow, 2),
)
const harbour = tilt(
  -11,
  shape('M6 8L22 12L42 7L58 10V54L41 51L22 56L6 52Z', paper) +
    wash('M8 20L20 28L34 22L45 14L57 18L57 49L41 46L30 39L17 45L8 44Z', jade) +
    pen('M22 12V55M42 9V50', shadow, 1) +
    pen('M14 21L23 32L37 31L49 44', red, 2.9) +
    dot(49, 44, 3, red),
)
function token(house) {
  return (
    (house ? '' : pen('M32 19C56 8 32 0 18 9Q15 14 32 19', shadow, 2)) +
    dot(32, 37, 23, shadow, ink) +
    dot(32, 35, 22, brass, ink) +
    dot(32, 35, 19, 'none', gold) +
    dot(32, 19, 2, dark) +
    pair(shape('M32 29Q16 17 23 33L29 34L26 37L32 35Z', shadow, ink, 1)) +
    pen('M23 41Q29 37 29 42L23 49H30M41 39Q32 40 35 48Q42 52 41 44H35', ink, 2.4)
  )
}
const photos = tilt(
  12,
  shape('M18 3H46V60H18Z', paper) +
    repeat(3, (i) =>
      group(
        'translate(0 ' + i * 18 + ')',
        wash('M21 6H43V22H21Z', blue) + dot(32 + i, 12, 4, ink) + wash('M23 22Q31 8 41 22Z', dark),
      ),
    ),
)
const print = tilt(
  -8,
  shape('M4 10H60V54H4Z', paper) +
    wash('M7 13H57V49H7Z', blue) +
    shape('M24 16H48V44H24Z', dark) +
    pen('M24 44H48', gold, 2) +
    dot(18, 28, 4, ink) +
    pen('M18 30V45M18 35L26 29', ink, 4),
)
const recorder = tilt(
  10,
  pen('M11 32Q32 -19 52 32', shadow, 3) +
    shape('M8 15H56V54H8Z', blue) +
    shape('M11 18H53V39H11Z', dark) +
    pair(
      dot(22, 28, 9, paper, shadow) +
        dot(22, 28, 3, ink) +
        dot(22, 22, 1.5, shadow) +
        dot(27, 31, 1.5, shadow) +
        dot(17, 31, 1.5, shadow),
    ) +
    pen('M15 45H33M15 49H33', jade, 1.7) +
    dot(45, 46, 4, red, ink),
)
const mittens = pair(
  tilt(
    -8,
    shape('M8 38L7 19Q10 4 21 11Q25 12 25 25Q31 16 31 28L24 40Z', red) +
      shape('M7 39H25V51H7Z', '#983527') +
      pen('M8 43H25M8 47H25', gold, 1.8),
  ),
)
const drawings = {
  greatcoat: coat('greatcoat'),
  shirtsleeves: coat('shirtsleeves'),
  'dinner-jacket': coat('dinner-jacket'),
  badge: badge(false),
  'bent-badge': badge(true),
  'committee-button': button,
  'service-watch': watch(),
  shoes: footwear('shoes'),
  skates: footwear('skates'),
  'orchard-boots': footwear('orchard-boots'),
  veil,
  cocoa,
  cider,
  jug,
  pear,
  saucer,
  prybar,
  scarf,
  bulbs,
  'union-letter': envelope,
  'nora-card': tilt(
    -8,
    shape('M5 14H59V50H5Z', paper) + pen('M6 23H58', red, 2) + pen('M10 29H43M10 34H50M10 39H35', ink, 1.6),
  ),
  settlement: tilt(6, sheet(paper, ink) + seal),
  'bell-box-key': key(true, brass),
  'collector-key': key(true, '#aac4c7'),
  'committee-key': key(false, gold),
  'temperature-book': book,
  tickets: tilt(11, ticket(brass)) + tilt(-13, ticket('#95c6bb')),
  plate: harbour,
  'luggage-tag': tag,
  'skate-ticket': tilt(-8, ticket('#a8c9d5')),
  slip: tilt(12, sheet(paper, blue)),
  'time-card': tilt(-6, sheet('#d8ab77', red) + pen('M34 23V52M41 23V52', shadow, 1)),
  'blank-slip': tilt(-9, sheet('#a7c8aa', blue)),
  lease: tilt(-9, sheet(paper, red)),
  'door-print': print,
  recorder,
  mittens,
  token: token(false),
  'house-token': token(true),
  'claim-slip': tilt(7, sheet('#a7c8aa', blue) + seal),
  photographs: photos,
}

export function keepsake(id) {
  const drawing = drawings[id]
  if (!drawing) return ''
  return (
    '<svg aria-hidden="true" focusable="false" class="keepsake" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round">' +
    drawing +
    '</svg>'
  )
}
