import { filmGrain } from './film-grain.js'

// A close view just below the freezer seam in 4B.
const door = `<g class="enamel-door">
  <rect width="560" height="254" fill="url(#enamel)"/>
  <path d="M0 18H560" stroke="#161917" stroke-width="9"/>
  <path d="M17 25H543M33 37V238" fill="none" stroke="#b8cab1" stroke-width="2" opacity=".48"/>
  <path d="M60 122H198L190 145L81 158Q49 158 46 139Z" fill="#131818" opacity=".66"/>
  <rect x="44" y="86" width="82" height="56" rx="17" fill="#1c2122"/>
  <rect x="47" y="81" width="76" height="53" rx="14" fill="url(#nickel)"/>
  <path d="M65 99L202 96Q221 97 207 114L77 123Q57 121 65 99Z" fill="url(#nickel)" stroke="#37271f" stroke-width="3"/>
  <path d="M71 104L202 100" stroke="#fff5db" stroke-width="3"/>
  <g transform="translate(114 166) rotate(8)">
    <rect width="146" height="116" fill="#d3c3a2"/>
    <rect x="7" y="7" width="132" height="93" fill="#974c36"/>
    <circle cx="111" cy="34" r="17" fill="#ffd791"/>
    <path d="M7 63L39 51L60 61L97 48L139 68V94H7Z" fill="#4c3231"/>
    <path d="M31 57L34 27H40L44 57M30 26L37 19L44 26Z" fill="#f2c098"/>
    <path d="M8 68L139 73M89 78H125" stroke="#d78254" stroke-width="4"/>
  </g>
  <g transform="rotate(-6 364 136)">
    <path d="M246 78H498V210L470 237H246Z" fill="#18221d" opacity=".7"/>
    <path d="M239 64H489V198L463 223H239Z" fill="#f2d996"/>
    <path d="M463 223L459 194L489 198Z" fill="#bc925c"/>
    <path d="M248 148H478M248 193H457" stroke="#ba8266" opacity=".55"/>
    <g fill="#353134" font-family="Georgia,serif" font-style="italic" font-size="38" text-anchor="middle">
      <text x="356" y="141">For the</text><text x="358" y="186">night shift.</text>
    </g>
  </g>
  <g transform="translate(278 24) rotate(4)">
    <path d="M8 46H145L123 80H34Z" fill="#422420" opacity=".65"/>
    <path d="M42 37L37 3H54L59 37Z" fill="#a43925" stroke="#391e1b" stroke-width="4"/>
    <path d="M28 44V24H78V13H109V44Z" fill="#efe3b9" stroke="#442d22" stroke-width="4"/>
    <path d="M34 33H100" stroke="#25424a" stroke-width="7" stroke-dasharray="10 6"/>
    <path d="M2 41H139L119 70H25Z" fill="#192d3c" stroke="#2a211c" stroke-width="4"/>
    <path d="M18 57H127L118 69H26Z" fill="#d95736"/>
    <path d="M7 43H137" stroke="#ffce80" stroke-width="4"/>
  </g>
</g>`

const apple = `<g class="apple-slice">
  <path d="M140 139L310 95L418 143L307 188Z" fill="#775032" opacity=".68"/>
  <path d="M158 88L393 96L396 151L314 179L156 132Z" fill="#884222"/>
  <path d="M161 90L316 124L312 172L163 127Z" fill="#eaa94e"/>
  <path d="M166 98L311 132M167 123L308 162" fill="none" stroke="#faca78" stroke-width="5"/>
  <path d="M151 85L330 38Q387 48 402 95L314 129Z" fill="#ac521e" stroke="#7c351a" stroke-width="5"/>
  <path d="M163 85L327 44Q377 54 393 91L314 121Z" fill="#de8135"/>
  ${[4, 3, 2, 1, 0].map((i) => `<g transform="translate(${192 + i * 35} ${80 - i * 7}) rotate(${7 - i * 3}) scale(${0.51 + i * 0.14})">
    <path d="M-1 -4Q6 48 54 37L59 31Q20 25 11 -6Z" fill="#823719"/>
    <path d="M2 -6Q15 41 59 31Q24 19 14 -9Z" fill="#ffd382" stroke="#ba4e20" stroke-width="3"/>
    <path d="M9 1Q21 28 47 30" fill="none" stroke="#ffecab" stroke-width="5"/>
  </g>`).join('')}
  <path d="M173 84L188 82M197 89L201 90M230 73L238 73M283 55L292 53M306 107L318 109M315 53L309 54M328 112L340 107M375 67L378 72" stroke="#ffe2a3" stroke-width="3"/>
  <path d="M319 141L357 129L382 117L388 137L365 144L343 156L320 158Z" fill="#ba5f22"/>
  <path d="M325 148L333 144M343 142L355 136M371 130L377 129" stroke="#ffb65b" stroke-width="5"/>
  <path d="M183 109l7 5m25 0l4 6m28 13l8 -3m-6 16l4 -2m33 7l4 -6m18 7l-5 -6" stroke="#ac612d" stroke-width="5"/>
</g>`

function shelf(first) {
  return `<g class="wax-paper">
    <rect width="560" height="254" fill="#151d21"/>
    <rect x="9" width="542" height="254" fill="url(#icebox)"/>
    <path fill="#292c24" d="M0 0H560V22H0ZM0 149H560V254H0Z" opacity=".48"/>
    <path d="M45 145H515L560 207H0Z" fill="#58635c"/>
    <path stroke="#d8d6b2" stroke-width="5" d="${Array.from({ length: 19 }, (_, i) => `M${46 + i * 26} 145L${i * 31} 207`).join('')}"/>
    <rect y="203" width="560" height="15" fill="url(#nickel)"/>
    <path d="M64 182L166 127L413 132L498 160L310 209Z" fill="#18221e" opacity=".62"/>
    <path d="M64 176L140 115L124 74L188 98L386 67L470 82L450 115L509 152L407 171L325 204L178 181Z" fill="#ede0ba" opacity=".89"/>
    <path d="M64 176L153 143L124 74L193 135L275 166L178 181ZM409 170L470 82L358 126Z" fill="#b6986a" opacity=".58"/>
    <path d="M157 130L312 97L406 144L319 185Z" fill="#ac732d" opacity=".25"/>
    <path d="M173 154l8 3m95 9l8 2m16 -29l7 -2m65 21l12 -2m-142 -33l6 3m80 -9l4 3" stroke="#965328" stroke-width="6"/>
    ${first ? apple : ''}
    <path d="M108 156L168 130L287 167L344 158L325 204L170 177Z" fill="#fff6d5" opacity=".48"/>
    <path d="M123 155L168 130L287 167L344 158M406 170L450 115L482 130" fill="none" stroke="#fff2d4" stroke-width="3"/>
  </g>`
}

export function refrigerator(open, first, reduced) {
  const playing = open && first && !reduced
  return `<svg class="green-fridge${playing ? ' playing' : ''}" viewBox="0 0 560 254" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${filmGrain('frost-grain')}
      <linearGradient id="enamel"><stop stop-color="#0e1919"/><stop offset=".08" stop-color="#3d5950"/><stop offset=".42" stop-color="#436b5c"/><stop offset=".91" stop-color="#23473f"/><stop offset="1" stop-color="#08221f"/></linearGradient>
      <linearGradient id="nickel" x2="0" y2="1"><stop stop-color="#46413b"/><stop offset=".27" stop-color="#fff7dc"/><stop offset=".53" stop-color="#92877a"/><stop offset=".68" stop-color="#392d2b"/><stop offset="1" stop-color="#beac90"/></linearGradient>
      <radialGradient id="icebox" cx=".6" cy=".09" r=".87"><stop stop-color="#fff6c5"/><stop offset=".54" stop-color="#9ca690"/><stop offset="1" stop-color="#27403b"/></radialGradient>
    </defs>
    ${open ? shelf(first) : ''}
    ${!open || playing ? door : ''}
    <rect width="560" height="254" fill="url(#frost-grain)" opacity=".13"/>
    <rect x="2" y="2" width="556" height="250" stroke="#21161a" stroke-width="5" fill="none"/>
  </svg>`
}
