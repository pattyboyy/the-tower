import { filmGrain } from './film-grain.js'

// A tide mark and the smaller beads where the juice dried on the slope.
const juice = `
  <ellipse rx="113" ry="72" fill="url(#dish-well)" stroke="#c6ac87" stroke-width="2"/>
  <ellipse rx="109" ry="69" fill="none" stroke="#fff7df" stroke-width="3" opacity=".7"/>
  <g transform="rotate(-7)">
    <path fill="#c08b32" fill-opacity=".17" stroke="#ac6222" stroke-width="2" stroke-opacity=".48"
      d="M-79 -9Q-72 -39 -26 -44C19 -52 73 -30 77 -11Q81 -3 78 6Q66 35 26 41L18 40Q-43 48 -75 18Q-86 9 -79 -9Z"/>
    <path d="M-74 -18Q-47 -53 13 -44M22 -43Q64 -37 76 -14M77 -7Q81 28 30 39Q-18 50 -51 32M-61 28Q-86 12 -80 -5"
      stroke="#9e5721" stroke-width="3" stroke-dasharray="27 2 11 4 1 1" fill="none" opacity=".68"/>
    <path d="M75 3Q64 37 15 40Q-24 46 -56 30Q-16 45 3 37L11 38C31 38 66 24 75 3" fill="#b16b25" opacity=".6"/>
    <path fill="#935020" opacity=".76" d="M43 42q-7 -7 -3 -9t10 1q5 6 -7 8M-64 -26l-18 -7 8 -1 13 5ZM-88 -35l4 -1 -1 3Z"/>
    <ellipse cx="58" cy="39" rx="5" ry="3" fill="#b6752d"/>
    <path stroke="#ffeabc" d="M39 37l5 3M56 39l3 1M-74 6q3 13 19 19M22 35l20 -5"/>
  </g>`

// The pencil lines are drawn on the cloth, with their own uneven baseline.
const plaster = `
  <ellipse cy="4" rx="118" ry="71" fill="#676352" opacity=".56"/>
  <ellipse cy="-3" rx="118" ry="71" fill="url(#dish-lip)" stroke="#ebe4cd" stroke-width="3"/>
  <ellipse cy="-3" rx="109" ry="64" fill="url(#dish-well)" stroke="#af906b" stroke-width="3"/>
  <ellipse cy="-4" rx="114" ry="69" fill="none" stroke="#976435" stroke-dasharray="2 10 8 2 19 27" opacity=".45" stroke-width="2"/>
  <g transform="rotate(-6)">
    <title>FOR THE DOOR</title>
    <path fill="#52321e" opacity=".53" d="M-97 -23L98 -25L102 29L-100 32Z"/>
    <path fill="url(#dish-cloth)" stroke="#9c652e" d="M-101 -28L98 -30L96 -25L101 -19L98 -16L102 -11L97 -8L100 1L97 5L101 11L98 15L100 20L98 27L-101 30L-97 23L-102 17L-99 10L-101 4L-98 0L-101 -9L-98 -11L-102 -16L-97 -20Z"/>
    <path d="M-99 -25L94 -27M-98 27L95 24" stroke="#ffda8e" stroke-width="1.6" opacity=".72"/>
    <path stroke="#7f451b" stroke-dasharray="1.1 2" stroke-width="49" d="M-98 0L98 -2" opacity=".21"/>
    <path d="M-97 -18L94 -21M-97 21L95 18" stroke="#7d4d24" stroke-dasharray="2 3" opacity=".52" fill="none"/>
    <g transform="translate(-87 12) skewX(-7)" fill="none" stroke="#372d25" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.7">
      <path d="M1 0L0 -22L11 -23M1 -11L8 -12M21 -24C12 -23 12 1 21 1C30 0 30 -24 21 -24M34 0L33 -23C49 -26 47 -12 34 -11L46 0"/>
      <path d="M56 -23L70 -24M63 -23L64 -1M76 -24L75 -2M76 -13L86 -13M86 -25L87 -1M103 -24L93 -23L94 -2L104 -3M94 -13L101 -14"/>
      <path d="M115 -2L114 -24C130 -25 130 -4 115 -2M137 -25C128 -24 129 -1 137 -2C146 -3 145 -26 137 -25M153 -25C145 -25 144 -2 154 -2C163 -3 161 -26 153 -25M166 -2L165 -25C180 -26 179 -13 166 -13L178 -2"/>
    </g>
  </g>`

const counter = `
  <rect x="2" y="21" width="556" height="214" rx="6" fill="url(#dish-wood)" stroke="#725138"/>
  <path d="M4 41Q231 65 364 39T556 43M4 46Q236 70 366 43T555 47M9 175Q127 160 268 190T553 173M7 178Q130 163 264 193T550 178M26 200Q192 193 328 216T536 194"
    stroke="#25181c" stroke-width="2" fill="none" opacity=".44"/>
  <path d="M3 26H557M4 226H556M4 229H556M21 97L123 103M417 145L496 137" stroke="#f8be76" opacity=".49"/>
  <path d="M12 32H548V219H12ZM16 36H544V215H16Z" stroke="#c39152" fill="none" opacity=".58"/>
  <rect x="5" y="22" width="550" height="210" fill="url(#dish-grain)" opacity=".16"/>
  <ellipse class="saucer-shade" cx="289" cy="143" rx="213" ry="103" fill="url(#dish-shadow)"/>`

export function deskSaucer(read, animate) {
  const turn = read && animate
  return `<svg class="desk-saucer${turn ? ' lifting' : ''}" viewBox="0 0 560 254" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${filmGrain('dish-grain')}
      <radialGradient id="dish-wood" cx=".19" cy=".1" r=".91">
        <stop stop-color="#ac7042"/><stop offset=".53" stop-color="#6f3d24"/><stop offset="1" stop-color="#321e1c"/>
      </radialGradient>
      <radialGradient id="dish-shadow">
        <stop offset=".46" stop-color="#130f12" stop-opacity=".88"/><stop offset="1" stop-color="#24130e" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="dish-lip" x2=".7" y2="1">
        <stop stop-color="#fff5d1"/><stop offset=".48" stop-color="#eee5d3"/><stop offset=".78" stop-color="#c9c9bc"/><stop offset="1" stop-color="#849391"/>
      </linearGradient>
      <linearGradient id="dish-well" x2=".3" y2="1">
        <stop stop-color="#948f7b"/><stop offset=".32" stop-color="#e1d7bd"/><stop offset="1" stop-color="#fff8dd"/>
      </linearGradient>
      <linearGradient id="dish-cloth">
        <stop stop-color="#a9723b"/><stop offset=".17" stop-color="#ecc584"/><stop offset=".72" stop-color="#cd9e5d"/><stop offset="1" stop-color="#a16b37"/>
      </linearGradient>
    </defs>
    ${counter}
    <g transform="translate(280 123)">
      <g class="saucer-body">
        <ellipse cy="8" rx="171" ry="108" fill="#716b5b"/>
        <ellipse cy="5" rx="172" ry="109" fill="#b6a47e"/>
        <ellipse rx="172" ry="108" fill="url(#dish-lip)" stroke="#fff4d3" stroke-width="3"/>
        <ellipse rx="161" ry="101" fill="none" stroke="#aa844e" stroke-width="2" opacity=".72"/>
        <path d="M-151 -29Q-125 -80 -42 -93M143 48Q108 87 32 97" fill="none" stroke="white" opacity=".74" stroke-width="3"/>
        ${!read || turn ? `<g class="saucer-face">${juice}</g>` : ''}
        ${read ? `<g class="saucer-base">${plaster}</g>` : ''}
        <ellipse rx="170" ry="106" fill="url(#dish-grain)" opacity=".15"/>
      </g>
    </g>
  </svg>`
}
