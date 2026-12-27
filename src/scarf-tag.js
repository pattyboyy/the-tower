import { filmGrain } from './film-grain.js'

// Each occupied square is two strands of red thread pulled through the tape.
const letters = ['1000/1000/1000/1000/1111', '111/010/010/010/111',
  '10001/10001/10001/01010/00100', '00/00/00/00/00', '1000/1000/1000/1000/1111', '0/0/0/0/1']
let offset = 0
const embroidery = letters.map(letter => {
  const grid = letter.split('/')
  const thread = grid.map((line, j) => [...line].map((bit, i) =>
    bit === '1' ? `M${offset + 9 * i} ${9 * j}l8 8m-8 0 8-8` : '').join('')).join('')
  offset += (grid[0].length + 1) * 9
  return thread
}).join('')
const tag = `<g class="scarf-name">
  <g transform="translate(277 129) rotate(-7)">
    <rect x="-180" y="-49" width="360" height="110" rx="6" fill="#421018"/>
    <path fill="#ffe9c1" stroke="#fff4cf" stroke-width="3" d="M-178-54Q-66-58 13-54T176-54L180 53Q42 48-32 54T-179 53Z"/>
    <path stroke="#a67857" stroke-dasharray="7 6" fill="none" stroke-width="2" d="M-171-46H168V44H-171Z"/>
    <path transform="translate(-111 -23)" fill="none" stroke="#9c2524" stroke-linecap="round" stroke-width="4.5" d="${embroidery}"/>
    <path d="M-170 45q-22 3-7 17t-16 13" stroke="#ffe4b8" fill="none" stroke-width="3"/>
  </g></g>`

const clasp = `<g transform="translate(274 94) rotate(-6)">
  <path d="M2-95V28V80C2 131 83 122 79 61" stroke="#392119" stroke-width="30" fill="none"/>
  <path d="M2-95V28V80C2 131 83 122 79 61" stroke="url(#wool-gold)" stroke-width="19" fill="none"/>
  <circle cx="79" cy="61" r="19" fill="url(#wool-gold)" stroke="#503421" stroke-width="3"/>
  <path d="M-5 78Q5 143 77 98" stroke="#170e10" stroke-width="11" fill="none" opacity=".39"/>
  <ellipse fill="#41251b" cy="3" rx="96" ry="65"/>
  <ellipse fill="#e4d5a9" rx="92" ry="57" stroke="url(#wool-gold)" stroke-width="8"/>
  <ellipse fill="none" rx="81" ry="48" stroke="#4b3830" stroke-width="2"/>
  <path fill="none" stroke="#2b2423" stroke-width="9" stroke-linecap="round" d="M-49-17C-43-41 1-31-16-6L-49 26H-12V18M43-25Q9-35 8 7C7 34 44 36 46 13C49-6 24-12 9 5"/>
</g>`

export function scarfTag(read, moving) {
  return `<svg class="scarf-tag${read && moving ? ' playing' : ''}" viewBox="0 0 560 246" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${filmGrain('wool-grain')}
      <pattern id="wool-purl" patternUnits="userSpaceOnUse" width="16" height="13">
        <path fill="none" stroke="#460f14" stroke-width="5" d="M1 0Q0 9 8 12Q16 8 15 0"/>
        <path fill="none" stroke="#ff9867" stroke-width="3" d="M3-1Q3 7 8 9L13 2"/>
      </pattern>
      <linearGradient id="wool-red"><stop stop-color="#38141a"/><stop offset=".16" stop-color="#ba3024"/><stop offset=".32" stop-color="#67131a"/><stop offset=".58" stop-color="#d6472c"/><stop offset=".82" stop-color="#881c25"/><stop offset="1" stop-color="#381217"/></linearGradient>
      <linearGradient id="wool-gold"><stop stop-color="#775324"/><stop offset=".32" stop-color="#ffe4a0"/><stop offset=".68" stop-color="#996339"/><stop offset="1" stop-color="#ffcb74"/></linearGradient>
      <clipPath id="wool-frame"><rect width="560" height="246" rx="8"/></clipPath>
    </defs>
    <g clip-path="url(#wool-frame)">
      <rect width="560" height="246" fill="#243732"/>
      <path d="M0 92L560 24M0 226L560 158" stroke="#735638" stroke-width="18"/>
      <g transform="rotate(${read ? -7 : 8} 280 130)">
        <rect x="39" y="-51" width="482" height="360" rx="62" fill="url(#wool-red)"/>
        <rect x="42" y="-52" width="476" height="359" rx="62" fill="url(#wool-purl)" opacity=".24"/>
        <path d="M76-53V304M487-51V307" stroke="#4a1418" stroke-width="9" opacity=".5"/>
        <path d="M114-40C198 87 101 95 164 313M402-56C363 71 463 131 400 303" stroke="#2e0e10" opacity=".31" stroke-width="21" fill="none"/>
        <path d="M99-40C183 87 86 95 149 313M383-56C344 71 444 131 381 303" stroke="#ffb260" opacity=".23" stroke-width="9" fill="none"/>
      </g>
      ${read ? tag : clasp}
      <rect width="560" height="246" fill="url(#wool-grain)" opacity=".16"/>
    </g>
  </svg>`
}
