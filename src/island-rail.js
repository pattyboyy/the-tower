import { filmGrain } from './film-grain.js'

const grain = filmGrain('isle-pitting')

// The engraving belongs to the plate. Only the reflection of the real
// lantern moves over it when the porcelain switch snaps up.
const plate = `
  <rect x="36" y="47" width="339" height="173" rx="7" fill="#0a1118"/>
  <rect x="33" y="40" width="339" height="173" rx="7" fill="url(#isle-brass)" stroke="#492d24" stroke-width="3"/>
  <path d="M37 206V48Q37 44 44 44H365" stroke="#ffe29d" stroke-width="2" opacity=".72" fill="none"/>
  <path d="M42 209H368V47" stroke="#442718" stroke-width="3" opacity=".59" fill="none"/>
  <g stroke="#473926" fill="none">
    <path d="M63 51H342Q342 70 361 70V182Q342 182 342 202H63Q63 182 44 182V70Q63 70 63 51Z" stroke-width="2.6"/>
    <path d="M67 56H338Q338 74 356 74V179Q338 179 338 197H67Q67 179 49 179V74Q67 74 67 56Z"/>
    <path d="M75 103H142L181 87M223 87 262 103H330M80 110H144M257 110H324M72 151H332M154 98H176M227 98H248" stroke-width="2"/>
  </g>
  <g fill="#302a21" font-family="Georgia,serif" text-anchor="middle">
    <path d="M158 114L177 105 183 106 191 98 194 80H210L214 102 224 105 229 103 246 114ZM189 78V75H215V78ZM191 72L201 61 213 72ZM194 74V70H197V74ZM208 70H211V74Z"/>
    <path d="M201 81H205L208 102 200 99Z" fill="#e6bb75"/>
    <text x="202" y="141" font-size="24" font-weight="bold" letter-spacing="1">THE ISLAND LIGHT</text>
    <text x="202" y="176" letter-spacing="1.5" font-size="17" font-weight="bold">AFTER A PHOTOGRAPH</text>
  </g>
  ${[50,355].flatMap(x=>[56,197].map(y=>`<use href="#isle-slot" transform="translate(${x} ${y}) rotate(${x-y})"/>`)).join('')}`

export function islandRail(lit, moving) {
  const play = lit && moving
  return `<svg class="isle-rail${play ? ' playing' : ''}" viewBox="0 0 560 254" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${grain}
      <linearGradient id="isle-brass" x1=".12" x2=".92" y2=".56">
        <stop stop-color="#634326"/><stop offset=".17" stop-color="#bd8851"/><stop offset=".42" stop-color="#f0ca83"/>
        <stop offset=".65" stop-color="#c99d62"/><stop offset=".87" stop-color="#bd915d"/><stop offset="1" stop-color="#835637"/>
      </linearGradient>
      <linearGradient id="isle-iron" x2="0" y2="1">
        <stop stop-color="#405554"/><stop offset=".12" stop-color="#95a9a0"/><stop offset=".23" stop-color="#354448"/>
        <stop offset=".8" stop-color="#101820"/><stop offset="1" stop-color="#040d12"/>
      </linearGradient>
      <radialGradient id="isle-china" cx=".32" cy=".25" r=".79">
        <stop stop-color="#fffbed"/><stop offset=".61" stop-color="#e3d8be"/><stop offset="1" stop-color="#8e8b7e"/>
      </radialGradient>
      <linearGradient id="isle-flash">
        <stop stop-color="#ffe2a3" stop-opacity="0"/><stop offset=".5" stop-color="#ffe7b2" stop-opacity=".52"/><stop offset="1" stop-color="#fff3ce" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="isle-edge"><rect width="560" height="254"/></clipPath>
      <g id="isle-slot"><circle r="6.7" fill="url(#isle-brass)" stroke="#55321e" stroke-width="2"/><path d="M-5 0H5" stroke="#302420" stroke-width="2.5"/></g>
    </defs>
    <path fill="#152c33" d="M0 0H560V254H0Z"/>
    <path fill="#20424b" d="M0 37L182 14 233 18 470 4 560 14V204L403 224 179 197 0 239Z"/>
    <path fill="none" stroke="#85b1af" stroke-width="2" opacity=".52" d="M29 27L132 16 165 18 276 11M0 46L82 34M405 21L466 17 459 22 536 13M440 31L541 24M237 233L424 219 371 232 492 226M10 240L74 231M77 239L186 228 169 236 237 229"/>
    <path fill="url(#isle-iron)" d="M0 102H560V149H0Z"/>
    ${plate}
    <g transform="translate(459 126)">
      <rect x="-70" y="-78" width="140" height="166" rx="19" fill="#0a1219"/>
      <rect x="-70" y="-83" width="140" height="166" rx="19" fill="#294349" stroke="#56706e" stroke-width="4"/>
      <circle r="59" fill="url(#isle-china)" stroke="#121a1c" stroke-width="4"/>
      <circle r="45" fill="none" stroke="#b7a988" stroke-width="3"/>
      <use href="#isle-slot" transform="translate(-49 -63) rotate(28)"/>
      <use href="#isle-slot" transform="translate(49 63) rotate(-23)"/>
      <rect x="-16" y="-40" width="32" height="80" rx="16" fill="#362e25"/>
      <circle r="26" fill="url(#isle-brass)" stroke="#3c302b" stroke-width="3"/>
      <path class="isle-lever" transform="scale(1 ${lit ? -1 : 1})" d="M-8-4H8L13 52H-13Z" fill="url(#isle-brass)" stroke="#473027" stroke-width="2"/>
      <g class="isle-handle" transform="translate(0 ${lit ? -49 : 49})">
        <rect x="-19" y="-21" width="38" height="42" rx="13" fill="#792e24" stroke="#40191b" stroke-width="4"/>
        <path d="M-11 -8Q-11 -14-4 -14H8M-11 -4V5" fill="none" stroke="#e58752" stroke-width="4"/>
      </g>
    </g>
    ${lit ? '<path class="isle-lit" fill="#ffc760" opacity=".14" d="M0 9L560 72V170L0 238Z"/>' : ''}
    ${play ? '<g clip-path="url(#isle-edge)"><path class="isle-sweep" fill="url(#isle-flash)" d="M-220 0H-29L-116 254H-307Z"/></g>' : ''}
    <rect width="560" height="254" fill="url(#isle-pitting)" opacity=".14"/>
  </svg>`
}
