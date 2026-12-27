import { filmGrain } from './film-grain.js'

// The fore-edges face the room. Only the thickness and a silk marker
// distinguish the building ledger before the player pulls it free.
const books = [
  [22, 44, 48, '#704431'], [67, 26, 62, '#213e45'], [126, 50, 39, '#9b492e'],
  [162, 38, 46, '#533f32'], [205, 14, 117, '#185351'], [319, 37, 48, '#79422e'],
  [364, 48, 31, '#67342d'], [393, 29, 56, '#284a50'], [446, 58, 34, '#b07540'],
  [477, 31, 61, '#532624'],
]
const shelf = `
  <rect x="10" y="12" width="540" height="210" rx="4" fill="#20181a"/>
  <path d="M8 209H552L558 222V236H2V222Z" fill="url(#shift-oak)"/>
  <path d="M5 223H555M20 231H546" stroke="#d49b5e" opacity=".57" stroke-width="2"/>
  ${books.map(([x, top, w, cover], i) => {
    const h = 213 - top
    const main = i === 4
    const side = main ? 11 : 5
    const edge = w - side
    return `<g transform="translate(${x} ${top})">
      <path fill="#110f10" d="M3 4H${w + 5}V${h + 4}H1Z"/>
      <rect width="${w}" height="${h}" rx="3" fill="${cover}"/>
      <path fill="url(#shift-leaves)" d="M${side} 6Q${w / 2} 10 ${edge} 5V${h - 5}L${side} ${h - 6}Z"/>
      <path d="M${side} 10V${h - 7}M${edge - 3} 7V${h - 7}" stroke="#654527" stroke-width="2" opacity=".64"/>
      <rect x="${side}" y="8" width="${edge - side}" height="${h - 14}" fill="url(#shift-fibres)" opacity=".5"/>
      ${i === 2 || i === 7 ? `<path d="M8 18L${w-5} 11V33L7 39Z" fill="#fff7c8" opacity=".61"/>` : ''}
      <path fill="url(#shift-wear)" d="M0 0H${w}V${h}H0Z"/>
      ${main ? `<path d="M0 0H12V22L0 33ZM117 0H105V21L117 33ZM0 198H12V178L0 168ZM117 198H105V178L117 168Z" fill="#deaa57"/>
        <path d="M45 7Q49 74 41 134L52 125L61 135L63 7Z" fill="#682919" opacity=".5"/>
        <path d="M48 3Q54 76 44 126L55 116L64 127Q73 69 66 3Z" fill="#ad3521"/>
        <path d="M51 6Q57 62 48 115M64 5Q68 76 62 117" stroke="#feae58" fill="none"/>
        <path fill="#ffc876" d="M57 78l5 8-6 8-5-8Z"/>` : ''}
    </g>`
  }).join('')}
  <rect x="11" y="12" width="536" height="200" fill="url(#shift-speckle)" opacity=".19"/>`

const sheet = `
  <path d="M0 0Q-65 -19 -222 -2L-224 178Q-112 164 0 184Z" fill="url(#shift-paper)" stroke="#986236"/>
  <path d="M-9 8Q-105 -10 -212 5M-10 166Q-110 148 -213 164" stroke="#88442a" fill="none" stroke-width="2"/>
  <path fill="none" stroke="#885027" d="M-188 6V163M-184 6V163M-47 3V159"/>
  <path fill="none" stroke="#46545a" opacity=".72" stroke-width="1.4"
    d="${Array.from({ length: 5 }, (_, i) => `M-212 ${30 + i * 29}Q-110 ${19 + i * 29} -12 ${31 + i * 29}`).join('')}"/>
  <path d="M-208 17L-198 10L-189 17L-199 23Z" fill="#775132"/>
  <path d="M-164 11H-72M-154 17H-87" stroke="#744929" stroke-width="3"/>
  <path d="M-35 8Q-43 21 -21 19A10 10 0 1 1 -35 8Z" fill="#294a51"/>
  <path d="M0 0Q-65 -19 -222 -2L-224 178Q-112 164 0 184Z" fill="url(#shift-speckle)" opacity=".21"/>`

// A hand-lettered E. Vale repeats down the night column. Vary the angle
// and pressure just enough to break up the repeats at phone size.
const signed = `<path d="M17 -17C19 -25 2 -20 7 -12L13 -10C-3 -10 -1 8 17 -2L24 -5M24 0l1 -1M30 -20Q37 -26 36 0Q47 -20 55 -21M57 -10C50 -15 42 0 50 0Q54 -1 58 -10Q51 6 66 -4C90 -34 65 -23 65 -5Q65 4 77 -4C91 -13 78 -15 76 -7C74 2 83 0 95 -5" fill="none" stroke="#29292b" stroke-width="2.6" stroke-linecap="round"/>`
const entries = [
  'M113 65l18 -5 -8 12 19 -10 3 7 7 -5 4 5 16 -6 8 -3 9 5 15 -6',
  'M116 69q10 -14 14 -4l12 -6 -4 10 15 -11q-3 12 7 4l10 -4 -4 8 24 -6 5 2 13 -2',
  'M119 68l6 -8 5 6 11 -9 -1 12 17 -8 -3 7 9 -6 6 3 11 -9 4 6 17 -3',
  'M116 67l14 -11 -4 14 10 -9 3 4 10 -6 3 8 11 -8 5 6 19 -5 4 4 12 -4',
]
const line = (n) => `<g transform="translate(0 ${n * 29})" opacity="${[.79, .95, .71, .85][n]}">
  <path d="M72 69l8 -10 6 9 ${entries[n]} M253 58l-8 10 14 -5M306 60l6 9 12 -11M477 69l8 -10 2 9 9 -7" fill="none" stroke="#51402d" stroke-width="2.2"/>
  <g transform="translate(${344 + n % 3 * 3} 76) skewX(${-6 - n * 3}) scale(1.18 .86)">${signed}</g>
</g>`

const register = `<g transform="rotate(-2 280 114)">
  <path fill="#170f11" d="M27 36Q135 9 281 33Q427 8 533 34L540 219L283 238L23 222Z"/>
  <path fill="#184446" stroke="#b47a39" stroke-width="4" d="M33 24L527 24V217H313Q279 231 247 217H33Z"/>
  <path d="M42 28H517V205H42Z" fill="#a06c42" stroke="#f9c87c" stroke-width="3"/>
  <path fill="#eed1a1" d="M45 35Q160 1 280 38Q406 3 513 35V197L284 216L46 194Z"/>
  <path d="M42 200L271 209M301 207L519 200" stroke="#623c25" stroke-width="2" stroke-dasharray="92 3 24 1"/>
  <g transform="translate(280 28)">${sheet}<g transform="scale(-1 1)">${sheet}</g></g>
  ${[0,1,2,3].map(line).join('')}
  <path d="M37 51V28H60L53 34L44 42ZM524 174V214H496L509 208L519 192Z" fill="#f0b956"/>
  <path d="M496 26L500 51L502 48L507 53L506 31Z" fill="#985832" opacity=".68"/>
  <path d="M484 24L510 28L501 45Z" fill="#ffedb6" stroke="#b4824b" stroke-width="1.4"/>
  <path d="M278 28Q283 119 278 212" stroke="#613522" stroke-width="3" fill="none"/>
  <path fill="#9b3320" d="M227 18H244L240 163L230 151L221 164Z"/>
  <path d="M230 20L225 151M241 21L237 150" stroke="#ec994d"/>
  <path class="ledger-red" pathLength="1" d="M305 105Q372 102 498 87L320 102Q386 92 449 94" fill="none" stroke="#b32117" stroke-width="5" stroke-linecap="round"/>
</g>`

export function shiftLedger(read, animate) {
  return `<svg class="shift-ledger${read && animate ? ' playing' : ''}" viewBox="0 0 560 248" aria-hidden="true" focusable="false">
    <defs>
      ${filmGrain('shift-speckle')}
      <linearGradient id="shift-paper">
        <stop stop-color="#b87d48"/><stop offset=".08" stop-color="#e7bd81"/><stop offset=".61" stop-color="#ffebba"/><stop offset=".89" stop-color="#dca968"/><stop offset="1" stop-color="#926038"/>
      </linearGradient>
      <linearGradient id="shift-leaves">
        <stop stop-color="#ac7c4a"/><stop offset=".27" stop-color="#f4d6a3"/><stop offset=".87" stop-color="#c69962"/><stop offset="1" stop-color="#56331e"/>
      </linearGradient>
      <linearGradient id="shift-wear" x2="0" y2="1">
        <stop stop-color="#371d16" stop-opacity=".65"/><stop offset=".25" stop-color="#e09d3d" stop-opacity=".08"/><stop offset=".89" stop-color="#24131a" stop-opacity=".16"/><stop offset="1" stop-color="#371716" stop-opacity=".65"/>
      </linearGradient>
      <linearGradient id="shift-oak" x2="0" y2="1">
        <stop stop-color="#392121"/><stop offset=".53" stop-color="#b57538"/><stop offset="1" stop-color="#46211b"/>
      </linearGradient>
      <pattern id="shift-fibres" width="9" height="100" patternUnits="userSpaceOnUse">
        <path d="M1 0V100M6 0l-1 42 1 58" stroke="#79472a" fill="none"/>
        <path d="M3 0V70M7 19V100" stroke="#fff3bb"/>
      </pattern>
    </defs>
    ${read ? register : shelf}
  </svg>`
}
