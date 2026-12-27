import { filmGrain } from './film-grain.js'

const grain = filmGrain('marble-grit')
const laces = [0, 12, 24].map((y) => `<g transform="translate(0 ${y})">
  <path d="M-17 97h34" stroke="#cb9354" stroke-dasharray="4 26" stroke-width="6"/>
  <path d="M-15 97l30 10m0-10-30 10" stroke="#180f12" stroke-width="5"/>
  <path d="M-15 96l30 10m0-10-30 10" stroke="#ae7144" stroke-width="2"/>
</g>`).join('')

// Use the same last for the polished depression and the porter's cap toe.
const sole = 'M-39 86C-46 48-29 23-5 22C27 20 43 38 40 75C38 98 28 120 33 148C40 192 24 207 1 208C-39 209-36 183-34 151Q-30 123-39 86Z'

function tread(right, stood) {
  return `<g transform="translate(${right ? '359 19' : '201 11'}) rotate(${right ? 10 : -13} 0 155)">
    <path d="${sole}" transform="translate(0 4)" fill="#fff5d3"/>
    <path d="${sole}" fill="url(#marble-wear)" stroke="#926948" stroke-width="2"/>
    <path d="M-35 87Q-44 46-13 28M-33 166Q-35 194-14 201" stroke="#614338" stroke-width="4" fill="none"/>
    <path d="M29 45Q41 69 28 100M28 184Q27 198 9 201" stroke="#fff5d4" stroke-width="3" fill="none"/>
    <path d="M-21 64l16-5m-12 13 32-12m-21 15 12-5m-25 108 25-8m-23 15 11-5" stroke="#ffe6ae" stroke-width="2" opacity=".47"/>
    <path d="M-16 41Q1 30 20 43M-24 106L-29 88M17 183L7 193" stroke="#72543f" stroke-width="2" stroke-dasharray="7 2 14" fill="none"/>
    ${stood ? `<g class="marble-step">
      <path d="${sole}" transform="translate(8 8)" fill="#453124" opacity=".65"/>
      <path d="${sole}" fill="url(#marble-calf)" stroke="#23171b" stroke-width="6"/>
      <path d="M-36 77Q-11 60 37 70M-27 87Q-6 78 21 82M-15 94Q-9 90 14 90" fill="none" stroke="#311b19" stroke-width="4"/>
      <path d="M-34 73Q-9 57 35 67" fill="none" stroke="#f0bb76" stroke-dasharray="4 3" stroke-width="2"/>
      <path d="M-31 54Q-26 28 4 31L-4 37L1 39Z" fill="#ffda95"/>
      <path d="M-27 91L-17 87H16L27 99L20 147H-23Z" fill="#432121"/>
      ${laces}
      <path d="M-44 129Q-3 146 43 127L46 278H-48Z" fill="#22232c"/>
      <path d="M-43 134L-20 160L-40 184L-29 193L-42 258L-48 273Z" fill="#626052"/>
      <path d="M-5 145L30 137L6 164L11 261H-3Z" fill="#444347"/>
      <path d="M-43 136Q-10 153 42 134" stroke="#797262" stroke-width="4" fill="none"/>
    </g>` : ''}
  </g>`
}

export function wornMarble(stood, moving) {
  return `<svg class="worn-marble${stood && moving ? ' playing' : ''}" viewBox="0 0 560 242" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${grain}
      <linearGradient id="marble-slab" x2=".97" y2=".24">
        <stop stop-color="#82644e"/><stop offset=".35" stop-color="#edd2a7"/><stop offset=".75" stop-color="#ffeccc"/><stop offset="1" stop-color="#a78862"/>
      </linearGradient>
      <linearGradient id="marble-wear" x2=".45" y2=".83">
        <stop stop-color="#54392c"/><stop offset=".38" stop-color="#b4946b"/><stop offset=".78" stop-color="#a47f57"/><stop offset="1" stop-color="#dfc293"/>
      </linearGradient>
      <radialGradient id="marble-calf" cx=".32" cy=".1" r=".74">
        <stop stop-color="#e7a559"/><stop offset=".31" stop-color="#91452a"/><stop offset=".66" stop-color="#48231c"/><stop offset="1" stop-color="#201619"/>
      </radialGradient>
      <pattern id="marble-key" width="37" height="36" patternUnits="userSpaceOnUse">
        <path d="M0 0H37V36H0Z" fill="#272720"/>
        <path d="M0 5H31V24H16V17H22M6 5V31H37" fill="none" stroke="#e1bf85" stroke-width="4"/>
      </pattern>
    </defs>
    <rect width="560" height="242" fill="url(#marble-slab)"/>
    <path d="M0 8H560V23H0ZM0 27H560" fill="#534332" stroke="#fff4c9" stroke-width="3"/>
    <path d="M0 23L143 21L91 242H0ZM429 23H560V242H467Z" fill="#303832"/>
    <path d="M69 22H107V254H69Z" transform="skewX(-13) translate(35)" fill="url(#marble-key)"/>
    <path d="M429 22H466V254H429Z" transform="skewX(10)" fill="url(#marble-key)"/>
    <path d="M0 142L165 66L222 57L331 0L271 48L183 81L111 96ZM294 242L373 190L412 181L560 75L469 156L384 192Z" fill="#79523e" opacity=".37"/>
    <path d="M97 127L201 71L230 66L305 22M211 73L190 108L149 142M396 183L475 181L560 125M314 242L365 208L371 194" fill="none" stroke="#5b4131" stroke-width="2" opacity=".62"/>
    <path d="M91 0H149L267 242H187ZM163 0H180L301 242H279ZM338 0H396L536 242H438Z" fill="#ffdf96" opacity=".34"/>
    <path d="M125 209L164 174L202 169L284 128L323 112L336 103L385 89L309 124L294 125L175 183ZM292 125L280 97L266 91L251 57L287 99Z" fill="#945733" opacity=".32"/>
    <path d="M123 212L161 180L207 172L296 130L311 125L379 91M276 142L256 166L248 193L225 214" stroke="#fffeea" stroke-width="2" fill="none" opacity=".8"/>
    ${tread(false, stood)}
    ${tread(true, stood)}
    <rect width="560" height="242" fill="url(#marble-grit)" opacity=".24"/>
  </svg>`
}
