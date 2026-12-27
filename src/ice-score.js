import { filmGrain } from './film-grain.js'

const frost = filmGrain('ice-specks')
const cut = 'M-15 221C75 224 123 173 94 135C130 148 223 93 169 76C111 57 115 167 231 169Q261 172 277 198C265 168 346 167 326 120'
const exit = 'M326 120C305 55 478 115 584 11'
const wool = 'M304 131Q311 124 317 126C337 135 342 118 346 115C361 97 335 100 329 109Q319 119 334 120Q346 118 354 109'
const flecks = Array.from({ length: 48 }, (_, i) => {
  const x = (i * 103 + i * i * 11) % 119 - 58
  const y = (i * 23 + i * i * 5) % 71 - 36
  return `M${x} ${y}l${i % 4 + 1} -1`
}).join('')

const nicks = Array.from({ length: 33 }, (_, i) => {
  const x = (i * 67 + 109) % 318 + 158
  const y = (i * i * 3 + 71 * i) % 167 + 36
  return `M${x} ${y}q${i + 11} ${i % 3 * 16 - 20} ${42 + i} ${i % 3 * 31 - 36}`
}).join('')

function groove(d) {
  return `<g fill="none" stroke-linecap="round">
    <path d="${d}" stroke="#123140" stroke-width="6" opacity=".72"/>
    <path d="${d}" stroke="#e2fffa" stroke-width="2.6" transform="translate(0 2)"/>
    <path d="${d}" stroke="#afdae4" stroke-width="1.2" transform="translate(0 -2)"/>
    <path d="${d}" stroke="#d1fff6" stroke-width=".8" stroke-dasharray="16 4 3 9"/>
  </g>`
}

const thread = `<g class="ice-thread" stroke-linecap="round" fill="none">
  <path d="${wool}" stroke="#14384c" stroke-width="5" opacity=".52" transform="translate(-.7 2.3)"/>
  <path d="${wool}" stroke="#771d26" stroke-width="4.6"/>
  <path d="${wool}" stroke="#ec3829" stroke-width="3.2" transform="translate(0 -.6)"/>
  <path d="${wool}" stroke="#ff9c68" stroke-dasharray="3 2 1.6 2.7" stroke-width="1.02" transform="translate(0 -1.2)"/>
  <path d="M321 126Q312 118 300 130M318 125Q311 125 299 136M318 127Q313 132 309 130M333 120Q341 120 348 110M346 116L358 112M351 113L359 105M331 106Q342 98 346 104M309 128Q330 134 335 126M346 115Q347 104 354 107M329 109Q320 111 326 118" stroke="#da4438" stroke-width=".51"/>
</g>`

// The existing visit and the later skating decision are independent.
// Keep the new stroke attached to the old stop through the close-up.
export function iceScore(found, continued, approach) {
  const play = found && approach
  return `<svg class="ice-score${play ? ' playing' : ''}" viewBox="0 0 560 246" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${frost}
      <linearGradient id="ice-sheet" x1=".1" y1="0" x2=".8" y2="1">
        <stop stop-color="#262b40"/><stop offset=".34" stop-color="#496785"/><stop offset=".63" stop-color="#7ea2b4"/><stop offset="1" stop-color="#373d5a"/>
      </linearGradient>
      <radialGradient id="ice-halo"><stop stop-color="#d2f4e7" stop-opacity=".59"/><stop offset="1" stop-color="#9ed1d9" stop-opacity="0"/></radialGradient>
      <clipPath id="ice-window"><rect width="560" height="246" rx="9"/></clipPath>
    </defs>
    <g clip-path="url(#ice-window)">
      <g class="ice-surface"${found ? ' transform="translate(280 123) scale(3.6) translate(-326 -120)"' : ''}>
        <rect width="560" height="246" fill="url(#ice-sheet)"/>
        <path d="M42 246L252 0H293L82 246ZM123 246L334 0H344L137 246ZM319 246L521 0H584L386 246Z" fill="#eff5d4" opacity=".12"/>
        <path d="M0 25Q157 66 339 0M0 29Q157 70 339 4M131 246Q237 156 417 153T652 25M126 246Q231 151 414 150M203 0Q356 104 104 231M435 246Q394 164 553 76M49 0Q128 201 218 79" stroke="#b9e8ea" fill="none" opacity=".45"/>
        <ellipse cx="311" cy="108" rx="130" ry="102" fill="url(#ice-halo)"/>
        ${groove(cut)}
        ${continued ? groove(exit) : ''}
        <path d="M322 123L309 116L301 118L276 107L300 115L310 113L325 119L316 102L317 96L310 76L320 99L319 104L328 114L341 97L338 104L359 97L342 106L332 116L352 122L336 121L362 143L333 127L336 143L327 128L319 135Z" fill="#defff5" opacity=".76"/>
        <path d="M320 123L326 111L336 115L330 129L320 128Z" fill="#427889" opacity=".76"/>
        ${found ? thread : '<path d="M322 121l6 -4l4 3l-8 4Z" fill="#a73635"/>'}
        <path d="${flecks}" transform="translate(328 120)" stroke="#edfff8" opacity=".74"/>
        <path d="M299 136L316 130L323 116L329 118L339 111L312 140L286 149Z" fill="#d8f6fa" opacity=".23"/>
        <path d="${nicks}" stroke="#e5ffff" stroke-width=".43" fill="none" opacity=".42"/>
        <path d="M274 154L324 109L317 117L306 132ZM359 89L339 120L334 123Z" fill="#d2fff8" opacity=".28"/>
      </g>
      <rect width="560" height="246" fill="url(#ice-specks)" opacity=".22"/>
    </g>
  </svg>`
}
