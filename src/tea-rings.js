import { filmGrain } from './film-grain.js'

const glaze = filmGrain('tea-specks')

// Follow the centres and worn rims in the kitchen painting from a
// steeper angle. The light picks out the three times only on inspection.
const deposits = [[190, 78, -13], [286, 164, 64], [387, 98, 19]]
const ticks = Array.from({ length: 12 }, (_, i) =>
  `<path d="M0 -70v${i % 3 ? 5 : 10}" transform="rotate(${30 * i})"/>`).join('')

function wetRing([x, y, turn], i, read) {
  const clock = read ? `<g class="tea-hour" style="--tea-delay:${i * 270}ms">
    <circle r="73" fill="#41190e" opacity=".57"/>
    <g stroke="#ffe39c" stroke-width="3.3" opacity=".88">${ticks}</g>
    <g stroke="#321608" stroke-width="2.5" fill="#fff6c8">
      <path d="M0 14L-6.5 -28L0 -47L6.5 -28Z" transform="rotate(${240 + i * 2.5})"/>
      <path d="M0 15L-5.2 -47L0 -67L5.2 -47Z" transform="rotate(${30 * i})"/>
      <circle r="6.4"/>
    </g>
    <circle r="2.7" fill="#a45320"/>
  </g>` : ''
  return `<g transform="translate(${x} ${y}) scale(1 .74)">
    <g transform="rotate(${turn})">
      <circle r="81" fill="url(#tea-dried)" stroke="#33160e" stroke-width="4.5" stroke-dasharray="77 3 12 3 38 8 49 5 121 9 16 3"/>
      <path d="M-54 -61Q-9 -99 43 -70M-72 -36Q-91 10 -72 34M23 78Q59 70 72 34" stroke="#522109" stroke-width="7" fill="none" opacity=".6"/>
      <circle r="84" stroke="#260e07" fill="none" stroke-width="2" stroke-dasharray="11 5 2 11 16 2 5 1" opacity=".75"/>
      <path d="M59 -54Q89 -12 80 13L78 -6Q76 -32 59 -54M-52 59Q-27 80 11 76Q-24 89 -52 59" fill="#d47932"/>
      <path d="M-87 -17q-11 -4 -5 -12q9 1 5 12M67 58q19 8 9 -8zM38 82q-11 8 -14 3z" fill="#5a2410"/>
    </g>
    <path d="M-73 -22Q-57 -74 -4 -77M-74 -16L-75 -10M4 -78L19 -76" fill="none" stroke="#ffe2a7" opacity="${.48 + .19 * i}" stroke-width="3.5"/>
    ${clock}
  </g>`
}

export function teaRings(read, inspect) {
  return `<svg class="counter-rings${read && inspect ? ' playing' : ''}" viewBox="0 0 560 242" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="tea-counter" x2=".9" y2=".34">
      <stop stop-color="#443433"/><stop offset=".29" stop-color="#90745a"/><stop offset=".61" stop-color="#a68356"/><stop offset="1" stop-color="#453738"/>
    </linearGradient>
    <radialGradient id="tea-dried">
      <stop stop-color="#713309" stop-opacity=".07"/><stop offset=".87" stop-color="#7c2804" stop-opacity=".28"/>
      <stop offset=".95" stop-color="#ac4a0c" stop-opacity=".73"/><stop offset="1" stop-color="#3f210e"/>
    </radialGradient>
    <linearGradient id="tea-silver" x1="0" x2=".9" y2=".25">
      <stop stop-color="#443432"/><stop offset=".33" stop-color="#d0bea2"/><stop offset=".7" stop-color="#4f4235"/><stop offset="1" stop-color="#87afaf"/>
    </linearGradient>
    ${glaze}
  </defs>
  <rect width="560" height="242" fill="url(#tea-counter)"/>
  <path d="M19 0H183L37 242H0V193ZM201 0H278L132 242H55Z" fill="#a0d8d2" opacity=".27"/>
  <path d="M322 0H560V105L518 92L431 59Z" fill="#311616" opacity=".54"/>
  <path d="M367 0L560 72V0" fill="#4c2014"/>
  <path d="M394 0L560 56V0" fill="#96502a"/>
  <path d="M411 0L549 48V0" fill="#241612" stroke="#df954c" stroke-width="4"/>
  <path d="M428 0L540 39V0" fill="#694728" stroke="#261916" stroke-dasharray="3 4" stroke-width="8"/>
  <path d="M487 164l6 -7l7 5l-3 8zM513 151l-3 -7l8 -1l2 4zM508 170l5 2l-1 5l-6 -2Z" fill="#514239" stroke="#38232a" stroke-width="2"/>
  <path d="M484 161l6 -7l7 5l-3 8zM510 148l-3 -7l8 -1l2 4zM505 167l5 2l-1 5l-6 -2Z" fill="#ffe5ae"/>
  <path d="M484 161l7 1l3 5M510 148l3 -5M505 167l4 7" stroke="#ffffff" stroke-width="2" fill="none"/>
  <path d="M0 210L70 242H0M473 242L560 178V242" fill="#302125"/>
  <path d="M0 209L71 241M477 242L560 181" stroke="#e1b881" stroke-width="3"/>
  ${deposits.map((centre, i) => wetRing(centre, i, read)).join('')}
  <rect width="560" height="242" fill="url(#tea-specks)" opacity=".2"/>
  <g transform="translate(75 66) rotate(-22)">
    <path d="M-16 19Q-47 -12 -35 -36Q-20 -77 5 -47Q34 -18 -4 19L6 142Q19 183 -4 181Q-25 176 -12 145Z" fill="#302021" opacity=".64"/>
    <path d="M-4 0Q-42 -40 -9 -67Q17 -85 27 -44Q33 -18 4 0L8 121Q10 136 15 154Q17 178 2 179Q-14 178 -11 155L-5 116Z" fill="url(#tea-silver)" stroke="#fae0a6" stroke-width="2"/>
    <ellipse cy="-37" rx="21" ry="30" fill="#433431"/>
    <path d="M-18 -24Q-10 -5 12 -17Q24 -36 14 -57Q10 -31 -18 -24" fill="#739698"/>
    <path d="M-19 -46L-15 -54L-2 -59M1 4L4 129" stroke="#fffacb" stroke-width="4" fill="none"/>
    <path d="M-6 149Q-14 177 5 174M-3 157L4 144" fill="none" stroke="#fff1cd" stroke-width="2.4"/>
  </g>
  </svg>`
}
