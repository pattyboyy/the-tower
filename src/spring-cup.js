import { filmGrain } from './film-grain.js'

// A flat spiral wound from the collet out to the stud. Reuse the same
// wire at different angles, both in the bowl and through the loupe.
const wire = Array.from({ length: 113 }, (_, i) => {
  const a = i * Math.PI / 14
  const r = 3 + i * 0.24
  return (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1)
}).join('')

const springs = [
  [201, 74, 11, 1.14], [243, 68, -18, 1.08], [284, 72, 28, 1.18], [330, 75, -36, 1.1],
  [217, 94, 25, 1.16], [266, 91, -15, 1.32], [312, 92, 16, 1.16],
  [229, 69, -37, 0.92], [277, 63, 15, 0.94], [303, 80, -44, 1.04], [248, 84, 17, 1.05],
].map(([x, y, angle, size]) =>
  `<use href="#coil" transform="translate(${x} ${y}) rotate(${angle}) scale(${size} .61)"/>`
).join('')

const bench = `
  <rect width="560" height="254" fill="url(#spring-wood)"/>
  <path fill="none" stroke="#f0b567" opacity=".23" d="M0 80L445 0M379 18L0 91M35 119L532 20M189 69L560 2M457 64L559 45M0 237L345 172M560 167L110 254M365 231L560 196M560 205L456 222"/>
  <path d="M0 165L560 56V62L0 170ZM376 254L560 220V216Z" fill="#180f13" opacity=".68"/>
  <path d="M50 0H519L232 254H0V77Z" fill="#f7b354" opacity=".14"/>
  <g transform="translate(56 52) rotate(-14) scale(1 .75)">
    <circle r="67" fill="#261d1c" stroke="#110f12" stroke-width="15"/>
    <circle r="69" stroke="url(#spring-brass)" stroke-width="10" stroke-dasharray="3 3" fill="none"/>
    <circle r="58" stroke="url(#spring-brass)" stroke-width="9" fill="none"/>
    <path d="M0-55V55M-48-27L48 27M-48 27L48-27" stroke="url(#spring-brass)" stroke-width="6"/>
    <circle r="14" fill="#27191a" stroke="#c28235" stroke-width="5"/>
    <circle r="6" fill="#af4242" stroke="#ffe7a4" stroke-width="2"/>
  </g>
  <path d="M563 33L419 111L547 15ZM569 89L429 122L569 68Z" fill="#080f19" opacity=".7"/>
  <path d="M564 24L419 97L539 8ZM566 76L428 109L565 55Z" fill="url(#spring-steel)" stroke="#1a1517" stroke-width="2"/>
  <path d="M426 92L550 14M437 105L556 62" stroke="#fef3ce" stroke-width="2"/>
  <use href="#coil" transform="translate(501 187) scale(1.6 1.12)"/>
  <use href="#coil" transform="translate(455 210) rotate(29) scale(1.2 .84)"/>
  <use href="#coil" transform="translate(44 202) rotate(-12) scale(1.33 .75)"/>
  <ellipse cx="240" cy="212" rx="167" ry="37" fill="#110e15" opacity=".7"/>
  <ellipse cx="263" cy="202" rx="149" ry="39" fill="#112d64" stroke="#91693c" stroke-width="3"/>
  <ellipse cx="263" cy="198" rx="146" ry="36" fill="url(#spring-china)" stroke="#f0d597" stroke-width="2"/>
  <ellipse cx="263" cy="198" rx="133" ry="30" fill="none" stroke="#1f4386" stroke-width="6"/>
  <ellipse cx="263" cy="198" rx="133" ry="30" fill="none" stroke="#f9e4bc" stroke-dasharray="5 8" stroke-width="2"/>
  <ellipse cx="251" cy="200" rx="99" ry="21" fill="#29354a" opacity=".85"/>`

const wall = 'M152 74C155 144 191 207 266 208S377 146 380 74C376 125 156 125 152 74Z'
const china = `
  <path d="M369 100C449 51 437 171 344 172" fill="none" stroke="#392a25" stroke-width="23"/>
  <path d="M369 100C449 51 437 171 344 172" fill="none" stroke="url(#spring-china)" stroke-width="18"/>
  <path d="M371 94C446 54 425 161 345 166" fill="none" stroke="#fff2c3" stroke-width="3"/>
  <ellipse cx="266" cy="201" rx="61" ry="14" fill="#11294d" stroke="#d9c9a4" stroke-width="4"/>
  <ellipse cx="266" cy="74" rx="111" ry="35" fill="url(#spring-well)" stroke="#ebd5ad" stroke-width="6"/>
  <ellipse cx="266" cy="74" rx="106" ry="31" fill="none" stroke="#203777" stroke-width="3"/>
  ${springs}
  <path d="${wall}" fill="url(#spring-china)" stroke="#362720" stroke-width="2"/>
  <g clip-path="url(#spring-wall)">
    <path d="M154 88C180 132 354 132 378 88" stroke="#132e6b" stroke-width="15" fill="none"/>
    <path d="M154 88C180 132 354 132 378 88" stroke="#faf2d7" stroke-width="6" stroke-dasharray="6 9" fill="none"/>
    <path d="M154 100C180 144 354 144 378 100M172 160Q236 237 360 170" fill="none" stroke="#315589" stroke-width="3"/>
    <path d="M186 183Q221 171 230 159T227 127L236 128L241 146L249 134L253 136L242 160L235 172L260 177L252 181L268 190Z" fill="#173569"/>
    <path d="M189 150Q189 117 223 126Q193 130 198 159Q199 119 227 127Q209 120 208 165Q218 135 227 128Q215 143 222 153Q223 132 235 131Q256 123 259 161Q268 144 249 128Q268 132 274 154Q273 113 227 123Q192 109 189 150" fill="#224a88"/>
    <path d="M188 156Q194 134 209 129M214 156Q218 136 229 130M259 154Q258 135 244 127M265 143L269 148" fill="none" stroke="#3b6292" stroke-width="2"/>
    <path d="M253 181Q295 112 342 161M274 150L275 158M291 142V151M310 141L311 149M329 144V153" fill="none" stroke="#183977" stroke-width="5"/>
    <path d="M263 160Q294 132 339 148M240 185L289 188M261 194L317 187M285 176L301 175M309 172L344 163M271 181L325 179" fill="none" stroke="#2d5999" stroke-width="2"/>
    <path d="M325 168L349 134L377 121L378 162L329 180L338 163Z" fill="#214473"/>
    <path d="M173 100L190 109L229 214L196 188Z" fill="#fffada" opacity=".29"/>
  </g>
  <path d="M152 74C156 125 376 125 380 74" fill="none" stroke="#fdecbb" stroke-width="6"/>
  <path d="M152 74C156 125 376 125 380 74" fill="none" stroke="url(#spring-brass)" stroke-width="2"/>`

const lens = `
  <g class="spring-lens">
    <path d="M121 171L20 244" stroke="#1b1110" stroke-width="34"/>
    <path d="M121 171L20 244" stroke="url(#spring-brass)" stroke-width="22"/>
    <circle cx="186" cy="127" r="94" fill="#090912" opacity=".42"/>
    <g clip-path="url(#spring-glass)">
      <g transform="translate(189 116) scale(1.72) translate(-189 -116)">
        <use class="spring-view" href="#spring-still"/>
      </g>
      <path d="M0 0H380V254H0Z" fill="#6fcad6" opacity=".09"/>
      <path d="M81 140L211 17L175 12L69 100ZM84 159L230 18L241 16L89 173Z" fill="#fff8d6" opacity=".28"/>
    </g>
    <circle cx="189" cy="116" r="85" fill="none" stroke="#251c1b" stroke-width="16"/>
    <circle cx="189" cy="116" r="85" fill="none" stroke="url(#spring-brass)" stroke-width="11"/>
    <circle cx="189" cy="116" r="79" fill="none" stroke="#fcdf97" stroke-width="1.7"/>
    <path d="M114 75Q139 31 186 31M224 193Q259 177 271 139" stroke="#fff4bc" stroke-width="3" fill="none"/>
  </g>`

export function springCup(seen, animate) {
  return `<svg class="spring-cup${seen && animate ? ' playing' : ''}" viewBox="0 0 560 254" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${filmGrain('spring-grain')}
      <linearGradient id="spring-wood" x2=".88" y2=".36">
        <stop stop-color="#281e20"/><stop offset=".4" stop-color="#945934"/><stop offset="1" stop-color="#2d1e1d"/>
      </linearGradient>
      <linearGradient id="spring-brass" x2=".72" y2=".62">
        <stop stop-color="#643624"/><stop offset=".15" stop-color="#fff0ad"/><stop offset=".43" stop-color="#dd8a34"/><stop offset=".63" stop-color="#82411c"/><stop offset=".86" stop-color="#ffcf69"/><stop offset="1" stop-color="#90521a"/>
      </linearGradient>
      <linearGradient id="spring-steel" x2=".62" y2="1">
        <stop stop-color="#568194"/><stop offset=".35" stop-color="#fff6d9"/><stop offset=".57" stop-color="#7195ac"/><stop offset=".8" stop-color="#e1f7fd"/><stop offset="1" stop-color="#3e5266"/>
      </linearGradient>
      <linearGradient id="spring-china" x2=".91" y2=".33">
        <stop stop-color="#aea58f"/><stop offset=".21" stop-color="#fff6de"/><stop offset=".42" stop-color="#fff2c9"/><stop offset=".77" stop-color="#a4b4ba"/><stop offset="1" stop-color="#606574"/>
      </linearGradient>
      <linearGradient id="spring-well" x2="0" y2="1">
        <stop stop-color="#99a8af"/><stop offset=".37" stop-color="#324564"/><stop offset="1" stop-color="#161a29"/>
      </linearGradient>
      <clipPath id="spring-glass"><circle cx="189" cy="116" r="85"/></clipPath>
      <clipPath id="spring-wall"><path d="${wall}"/></clipPath>
      <g id="coil">
        <path id="spring-wire" d="${wire}" fill="none"/>
        <use href="#spring-wire" stroke="#101828" stroke-width="3"/>
        <use href="#spring-wire" stroke="url(#spring-steel)" stroke-width="1.55"/>
        <circle r="3" fill="#372121" stroke="#edb862" stroke-width="2"/>
      </g>
      <g id="spring-still">
        ${bench}
        ${china}
        ${seen ? `<path class="spring-chip" d="M188 100L204 104L216 104L212 113L205 111L201 114Z" fill="#212538"/>
        <path d="M188 100L199 109L207 106L215 104L216 106L212 113L205 111L201 114Z" fill="#b79b7b" stroke="#ffefd4" stroke-width="1.4"/>
        <path d="M205 111L206 117L201 120L204 129L201 136" fill="none" stroke="#44352e" stroke-width="1.5"/>` : ''}
      </g>
    </defs>
    <use href="#spring-still"/>
    ${seen ? lens : ''}
    <rect width="560" height="254" fill="url(#spring-grain)" opacity=".14"/>
  </svg>`
}
