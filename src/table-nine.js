import { filmGrain } from './film-grain.js'

const reservation = `
  <g class="vale-front" fill="#502b31" text-anchor="middle" font-family="Georgia,serif">
    <path fill="none" stroke="#a85439" stroke-width="2" d="M-94-86H94V86H-94ZM-88-80H88V80H-88ZM-70-25H70M-70 33H70"/>
    <path fill="#ab5734" d="M-12-62 0-55 12-62 7-50 0-54-7-50Z"/>
    <text font-size="20" letter-spacing="3" y="-32">RESERVED</text>
    <text font-size="38" letter-spacing="5" x="2" y="15">VALE</text>
    <text font-size="21" y="61">2 · 22:00</text>
  </g>`

// Ten pencil ticks. The last entry is still open. Keep the years
// indistinct, as only the recurring reservation needs to be legible.
const entries = Array.from({ length: 11 }, (_, i) => `
  <g class="vale-entry" transform="translate(0 ${i * 17 - 84}) rotate(${(i * 7) % 5 - 2})" opacity="${.74 + (i % 3) * .09}">
    <path d="M-89 7H88" stroke="#ab875c"/>
    <path d="M-78 2l4-6-1 7 5-7 2 7 2-2m5-6-3 10 4-8 4 4 4-3-2 5 6-3m3-6-2 10m4-2 5-6-2 7 6-5 2 5" stroke="#5b4f45" stroke-width="1.5" fill="none"/>
    <text x="-17" y="4" font-size="17" font-style="italic" font-family="Georgia,serif" fill="#3a3540">Vale 2</text>
    ${i < 10 ? `<path class="vale-tick" stroke="#47353a" stroke-width="2.8" fill="none" d="M${52 + i % 4} 0l5 4 ${11 + i % 5}-12"/>` : ''}
  </g>`).join('')

const china = `
  <g id="vale-setting">
    <ellipse cx="6" cy="12" rx="79" ry="78" fill="#1f1120" opacity=".64"/>
    <circle r="78" fill="url(#vale-pottery)" stroke="#a96d3b" stroke-width="3"/>
    <circle r="69" stroke="#234c54" stroke-width="8" fill="none"/>
    <circle r="69" stroke="#efbd72" stroke-width="3" stroke-dasharray="2 10" fill="none"/>
    <circle r="56" fill="none" stroke="#a59272" stroke-width="2"/>
    <ellipse cx="4" cy="5" rx="54" ry="51" fill="#614343" opacity=".55"/>
    <path d="M33 21Q86 20 71 48T26 42" stroke="#b07b43" fill="none" stroke-width="15"/>
    <path d="M33 18Q86 17 71 45T26 39" stroke="#efe2b6" fill="none" stroke-width="10"/>
    <circle r="49" fill="#ede5c8" stroke="#c89142" stroke-width="4"/>
    <circle r="44" fill="url(#vale-bowl)"/>
    <path d="M-47-15A49 49 0 0 1 13-47" stroke="#fff8c7" stroke-width="3" fill="none"/>
  </g>`

export function tableNine(seen, motion) {
  const play = seen && motion
  return `<svg class="ninth-table${play ? ' playing' : ''}" viewBox="0 0 560 254" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${filmGrain('vale-dust')}
      <linearGradient id="vale-cloth" x2=".8" y2="1">
        <stop stop-color="#9c6260"/><stop offset=".51" stop-color="#622e36"/><stop offset="1" stop-color="#2c2031"/>
      </linearGradient>
      <linearGradient id="vale-pottery" x2=".84" y2=".92">
        <stop stop-color="#fff5ce"/><stop offset=".6" stop-color="#e7cc97"/><stop offset="1" stop-color="#97846d"/>
      </linearGradient>
      <radialGradient id="vale-bowl" cx=".68" cy=".69" r=".76">
        <stop stop-color="#fff1ce"/><stop offset=".5" stop-color="#e6c496"/><stop offset=".89" stop-color="#8e6d5b"/><stop offset="1" stop-color="#644543"/>
      </radialGradient>
      <linearGradient id="vale-brew" x2=".47" y2="1">
        <stop stop-color="#341921"/><stop offset="1" stop-color="#ae5d25"/>
      </linearGradient>
      <pattern id="vale-flower" patternUnits="userSpaceOnUse" width="40" height="40">
        <path fill="none" stroke="#faaf79" d="M0 20 20 0 40 20 20 40ZM20 20Q-4 18 20 11 41 16 20 20 44 22 20 29-3 22 20 20Z"/>
      </pattern>
      ${china}
    </defs>
    <rect width="560" height="254" fill="url(#vale-cloth)"/>
    <rect width="560" height="254" fill="url(#vale-flower)" opacity=".14"/>
    <path fill="#b4b8b3" opacity=".18" d="M0 18 175 0 32 254 0 254ZM189 0H355L211 254H45Z"/>
    <g transform="translate(85 144)">
      <use href="#vale-setting" transform="scale(-1 1)"/>
      <path d="M-36 6A36 36 0 0 0 31 18M-30-20A35 35 0 0 1 16-33" fill="none" stroke="#85432a" stroke-width="3" opacity=".7"/>
      <path fill="#673223" d="M-20 15Q-16 19-8 16L2 17Q12 11 14 15L21 7Q20 18 13 21T-20 15Z"/>
      <path d="M-12 20l3 1m13 0 6-1m3-7 5-7" stroke="#361e1d" stroke-width="3"/>
      ${seen ? '<path class="vale-rouge" fill="#a22839" d="M-40-23Q-36-39-25-39L-15-46-6-43Q-13-37-23-34L-30-27-34-28Z"/>' : ''}
    </g>
    <g transform="translate(475 113)">
      <use href="#vale-setting"/>
      <circle r="43" fill="url(#vale-brew)" stroke="#4c261d" stroke-width="2"/>
      <path d="M-35 8Q-41-23-21-27L1-36Q35-31 36-10T27 23L5 34-18 27Z" fill="#ac8955" opacity=".37"/>
      <path d="M-33 8Q-32 23-17 25L-4 31 18 27M-16-22-5-27 11-31" stroke="#f5c988" stroke-width="2" fill="none" opacity=".6"/>
      <path d="M-31-15-16-28-8-22-21-12ZM-13-30 2-35 5-31-6-25Z" fill="#ffefcb"/>
    </g>
    <g transform="translate(282 124) rotate(-6)">
      <path class="vale-shade" d="M-94-85H111V112H-94Z" opacity=".48" fill="#190f1d"/>
      <g class="vale-paper">
        <path d="M-102-97H102V97H-102Z" fill="url(#vale-pottery)"/>
        ${!seen || play ? reservation : ''}
        ${seen ? '<g class="vale-reverse">' + entries + '</g>' : ''}
      </g>
    </g>
    <rect width="560" height="254" fill="url(#vale-dust)" opacity=".13"/>
  </svg>`
}
