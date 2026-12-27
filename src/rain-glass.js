import { strokes } from './clef.js'

// Use the actual curves left in the room. Keep them out of the markup
// until the porter has breathed on the glass.
function writing() {
  return strokes.map(([x, y, ...curves], i) => {
    const d = 'M' + x + ' ' + y + 'C' + curves.flat().join(' ')
    const w = [2.94, 3.18, 2.28, 3.6][i]
    return `<g class="fog-mark" style="--trail:${i}">
      <path d="${d}" stroke="#effaf2" stroke-width="${w + 0.8}" transform="translate(0 .35)" opacity=".7"/>
      <path d="${d}" stroke="#243239" stroke-width="${w}"/>
    </g>`
  }).join('')
}

const ledge = `
  <path d="M0 186L442 181V212H0Z" fill="#372623"/>
  <path d="M0 187L442 181V188L0 197Z" fill="#a69273"/>
  <path d="M0 193L442 182V201L0 205Z" fill="#65453a"/>
  <path d="M72 191L343 184M224 201L376 197" stroke="#f3cb8b" opacity=".52"/>
  <g fill="#211c1c">
    <use href="#sill-fly" transform="translate(152 191) rotate(12)"/>
    <use href="#sill-fly" transform="translate(195 195) rotate(-25)"/>
    <use href="#sill-fly" transform="translate(212 189) rotate(188)"/>
    <use href="#sill-fly" transform="translate(264 188) rotate(20)"/>
  </g>
  <path d="M-4 211L-4 164Q20 188 56 164Q82 190 107 218" fill="#4e3330"/>
  <path d="M57 210Q63 151 112 111M78 211Q65 145 37 136M53 214L78 134" fill="none" stroke="#4d502e" stroke-width="4"/>
  <use href="#sill-bloom" transform="translate(41 122) rotate(-32) scale(1.26)" color="#b3532a"/>
  <use href="#sill-bloom" transform="translate(107 112) rotate(23) scale(.85)" color="#df832b"/>
  <use href="#sill-bloom" transform="translate(77 136) rotate(-14)" color="#ffb934"/>
  <path d="M32 214L47 179Q64 174 86 176L99 214Z" fill="#683f31"/>
  <path d="M47 179L58 178L53 205L39 207ZM80 178L83 202L90 208Z" fill="#d49158"/>
  <path d="M333 216Q362 169 414 166Q386 197 353 198M371 215Q394 187 402 113Q426 164 410 204M410 205L446 119V212" fill="#1c3528"/>
  <path d="M369 183Q317 177 316 149Q358 147 369 183M399 172Q366 158 358 120Q403 134 399 172M411 181Q404 138 440 115Q443 166 411 181" fill="#526136"/>
  <path d="M328 155L365 180M365 129L394 163M415 166L435 132" stroke="#a4a963" stroke-width="2"/>
`

export function rainGlass(read, animate) {
  return `<svg class="rain-glass${read && animate ? ' playing' : ''}" viewBox="0 0 440 212" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="night-pane" x2=".24" y2="1">
        <stop stop-color="#111e26"/><stop offset=".54" stop-color="#38434a"/><stop offset="1" stop-color="#22232b"/>
      </linearGradient>
      <radialGradient id="sill-light"><stop stop-color="#ffd08a"/><stop offset=".3" stop-color="#fa9e46" stop-opacity=".64"/><stop offset="1" stop-color="#cf6729" stop-opacity="0"/></radialGradient>
      <radialGradient id="sill-haze"><stop stop-color="#e4f5f3"/><stop offset=".57" stop-color="#afcbca" stop-opacity=".95"/><stop offset="1" stop-color="#91b0bf" stop-opacity="0"/></radialGradient>
      <pattern id="sill-speck" width="53" height="43" patternTransform="rotate(23)" patternUnits="userSpaceOnUse">
        <path d="M4 8h1m21 16h2m-14 7h1m13-26h1m-11 9h1" stroke="#e0eded" stroke-width="1.6" stroke-linecap="round" opacity=".24"/>
        <path d="M8 22h2m21-7h1" stroke="#193143" stroke-width="2.2" opacity=".25"/>
      </pattern>
      <g id="sill-fly"><ellipse rx="4" ry="1.8"/><path d="M-2 0Q-10 -8 -3 -4L2 0L6 -4L4 0" stroke="#2c1c18" fill="#b9a78b"/></g>
      <g id="sill-bloom">
        <path d="M-25 3Q-26 -6 -18 -6Q-23 -21 -10 -16Q-6 -30 8 -15Q21 -23 18 -9Q37 -6 19 10Q18 18 10 12Q3 31 -13 16Z" fill="currentColor"/>
        <path d="M-22 3L-4 9L-12 -4L1 3L12 -9L9 5L21 -2L17 12L-6 22Z" fill="#682d20" opacity=".55"/>
        <path d="M-18 -7L-13 -15L-7 -10L-8 -2ZM-4 -21L2 -13L2 -7L-5 -12ZM10 -11L16 -14L15 -9L6 -5Z" fill="#ffe38a" opacity=".73"/>
        <path d="M-22 3Q-18 12 -12 11M-13 6Q-7 19 2 16M9 13Q17 13 22 3M-7 -6Q-4 -13 3 -5Q8 -10 14 -8M-5 1Q0 -4 5 1" fill="none" stroke="#ffdc75" opacity=".63" stroke-width="2"/>
      </g>
      <clipPath id="sill-pane"><rect width="440" height="212"/></clipPath>
    </defs>
    <g clip-path="url(#sill-pane)">
    <rect width="440" height="212" fill="url(#night-pane)"/>
    <g fill="url(#sill-light)">
      <circle cx="36" cy="70" r="70"/><circle cx="384" cy="53" r="41"/><circle cx="343" cy="96" r="18"/>
      <circle cx="292" cy="79" r="28"/><circle cx="143" cy="124" r="49"/><ellipse cx="144" cy="160" rx="19" ry="62"/>
    </g>
    <path d="M54 -5L21 157M127 0L96 113M181 2L156 192M242 -4L227 183M274 -9L241 194M348 -4L322 186M419 -4L400 182" stroke="#cadaec" stroke-width="6" opacity=".075"/>
    <path d="M165 105Q213 165 279 89Q233 182 165 105" fill="#e8e8d6" opacity=".47"/>
    ${read ? `<g class="fog-writing">
      <ellipse class="sill-mist" cx="234" cy="96" rx="149" ry="111" fill="url(#sill-haze)"/>
      <g transform="translate(237 93) rotate(-7) scale(2.72)" stroke-linecap="round" stroke-linejoin="round" fill="none">${writing()}</g>
    </g>` : ''}
    <rect width="440" height="189" fill="url(#sill-speck)"/>
    ${[32, 59, 81, 129, 162, 192, 249, 304, 327, 359, 401].map((x, i) =>
      `<g transform="translate(${x} ${18 + (i * 57) % 142})"><g class="sill-bead" opacity=".65" style="--drip:${i}">
        <path d="M2 -133L0 -84Q-5 -51 1 -41T0 0" fill="none" stroke="#d6f4f9" stroke-width="1.4" opacity=".38"/>
        <ellipse rx="2.5" ry="4.3" fill="#152533"/><path d="M-1.6 1Q0 5.4 1.7 1" fill="none" stroke="#fffbe3" stroke-width="1.6"/>
      </g></g>`).join('')}
    ${ledge}
    </g>
  </svg>`
}
