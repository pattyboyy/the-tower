import { filmGrain } from './film-grain.js'

// The same raised panels and dark brass number plate as the East Hall door.
const door = `<rect width="560" height="254" fill="url(#eight-oak)"/>
  <path d="M24 0Q12 128 25 254M30 0Q21 186 29 227M121 245Q122 74 117 0M134 90L135 162M440 17Q437 122 444 204M457 205L452 134M495 46Q517 156 502 254M527 0L528 123" stroke="#301713" opacity=".46" fill="none" stroke-width="3"/>
  <path fill="#1d1212" d="M70 0H88V254H70ZM474 0H490V254H474Z"/>
  <path fill="none" stroke="#cc9052" stroke-width="3" opacity=".44" d="M74 0V254M92 0V254M478 0V254M493 0V254M87 212H474"/>
  <path fill="none" stroke="#190f13" stroke-width="9" d="M89 202H476"/>
  <rect width="560" height="254" fill="url(#eight-grain)" opacity=".32"/>
  <g transform="rotate(-2 280 119)">
    <rect x="146" y="63" width="270" height="121" rx="11" fill="#170f10"/>
    <rect x="148" y="58" width="264" height="115" rx="9" fill="url(#eight-brass)"/>
    <rect x="154" y="64" width="252" height="103" rx="5" fill="#201c1b" stroke="#624329" stroke-width="3"/>
    <rect x="160" y="70" width="240" height="91" rx="4" fill="none" stroke="#956a39"/>
    <path fill="url(#eight-brass)" fill-rule="evenodd" d="M248 115C215 98 245 69 269 82Q295 98 271 114C302 132 273 159 247 148Q220 133 248 115ZM257 109C277 100 268 85 256 89Q241 94 257 109ZM260 121C237 128 247 145 262 141Q281 135 260 121ZM341 100L330 101C315 72 284 113 305 135Q316 148 334 128L341 134Q330 157 304 148C267 130 291 61 339 85Z"/>
    <g fill="url(#eight-brass)"><circle cx="180" cy="115" r="7"/><circle cx="380" cy="115" r="7"/></g>
    <path stroke="#241719" stroke-width="2" d="M175 118l10-6M378 109l4 12"/>
    <rect x="150" y="58" width="260" height="115" fill="url(#eight-grain)" opacity=".18"/>
  </g>`

// Two conductors run from the ceiling to the terminals on the basket.
const room = `<rect width="560" height="254" fill="url(#eight-wall)"/>
  <path fill="url(#eight-paper)" d="M0 0H408L405 38L394 27L388 78L376 65L368 107H0Z"/>
  <path fill="#312c2a" d="M95 0L110 19L102 54L121 41L135 70L121 95L189 108L201 68L174 47L187 25L182 0Z"/>
  <path fill="#82745a" d="M109 0Q127 27 108 54L128 39Q174 63 143 79L180 57Q151 33 186 14L182 0Z"/>
  <path fill="#c1a878" d="M98 60Q124 55 126 40Q173 63 143 79L151 68Q132 87 111 75Z"/>
  <path fill="#201f21" d="M0 98L560 74V254H0Z"/>
  <path fill="#514036" d="M0 103L560 80V85L0 109Z"/>
  <path fill="url(#eight-floor)" d="M0 116L560 91V254H0Z"/>
  <g stroke="#211617" stroke-width="2" opacity=".78">
    <path d="M0 139L560 110M0 167L560 133M0 201L560 161M0 248L560 198M78 254L560 215"/>
    <path d="M281 103L301 122M118 133L108 160M451 139L508 165M202 186L214 231M330 221L362 241"/>
  </g>
  <path fill="#f3bd6b" opacity=".22" d="M188 254L262 90L292 0H389L411 254Z"/>
  <path fill="#edc27e" opacity=".12" d="M54 254L248 95H263L144 254Z"/>
  <path fill="#a28d67" d="M364 0L342 52L340 87L360 123L388 119L378 87L398 19L396 0Z"/>
  <path fill="#594d39" d="M358 15L352 87L368 110L367 62L385 4Z"/>
  <path fill="#dbc591" d="M361 96Q357 84 343 92L333 104Q350 107 352 126L389 120Q373 100 361 96Z"/>
  <rect width="560" height="254" fill="url(#eight-grain)" opacity=".18"/>
  <path d="M0 16L560 33V0H0Z" fill="#252726"/>
  <path d="M0 17L560 34" stroke="#ab9874" stroke-width="2" opacity=".67"/>
  <path d="M422 21L433 15L459 14L471 20L457 26L441 24L433 26Z" fill="#917455"/>
  <ellipse cx="447" cy="20" rx="18" ry="5" fill="#100e11"/>
  <path d="M448 20Q491 61 452 101Q416 127 406 136C365 149 397 95 475 130S401 211 357 183"
    stroke="#151217" stroke-width="6" fill="none" opacity=".48"/>
  <path id="eight-wire" d="M446 20C406 51 463 113 409 130S385 74 472 124S401 202 357 178" stroke="#130e12" stroke-width="6" fill="none"/>
  <use href="#eight-wire" transform="translate(4 -2)"/>
  <path d="M450 20C410 50 467 112 413 129S389 73 476 123S405 201 361 177" stroke="#bf622e" stroke-width="2" fill="none"/>
  <ellipse cx="279" cy="190" rx="139" ry="47" fill="url(#eight-shade)"/>
  <ellipse cx="280" cy="192" rx="65" ry="29" fill="#15181a"/>
  <path fill="url(#eight-brass)" d="M174 152H386L335 200Q280 228 225 200Z"/>
  <path fill="#342629" d="M211 177L231 197L246 201L238 178ZM253 181L260 204L299 205L304 180ZM321 180L315 201L330 197L348 174Z"/>
  <ellipse cx="280" cy="155" rx="111" ry="43" fill="#211a19"/>
  <ellipse cx="280" cy="149" rx="111" ry="43" fill="url(#eight-brass)"/>
  <ellipse cx="280" cy="149" rx="99" ry="38" fill="#181919" stroke="#684127" stroke-width="2"/>
  <g class="paper-cone">
    <ellipse cx="280" cy="149" rx="90" ry="34" fill="url(#eight-cone)" stroke="#988770" stroke-width="3"/>
    <ellipse cx="280" cy="149" rx="82" ry="30" fill="none" stroke="#212024" stroke-width="3"/>
    <ellipse cx="280" cy="151" rx="70" ry="25" fill="none" stroke="#af9e80" opacity=".41"/>
    <ellipse cx="280" cy="153" rx="32" ry="15" fill="#100f12"/>
    <ellipse cx="280" cy="149" rx="30" ry="15" fill="url(#eight-dome)"/>
    <path d="M259 142Q273 132 291 137" stroke="#e8d49f" stroke-width="2" fill="none"/>
  </g>
  <path d="M175 148h6M379 148h6M277 109h6M277 188h6" stroke="#1a1817" stroke-width="4"/>
  <ellipse cx="280" cy="149" rx="110" ry="42" fill="url(#eight-grain)" opacity=".18"/>`

export function eastRoom(read, opening, occupancy, reduced) {
  const swing = read && opening && !reduced
  const playing = read && !reduced && (!occupancy || occupancy === 'kept')
  return `<svg class="east-room${swing ? ' opening' : ''}${playing ? ' playing' : ''}" viewBox="0 0 560 254" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${filmGrain('eight-grain')}
      <radialGradient id="eight-oak" cx=".37" cy=".08" r=".8">
        <stop stop-color="#985639"/><stop offset="1" stop-color="#341a17"/>
      </radialGradient>
      <linearGradient id="eight-brass" x2=".73" y2=".93">
        <stop stop-color="#754126"/><stop offset=".35" stop-color="#ffe09a"/>
        <stop offset=".67" stop-color="#ad733c"/><stop offset="1" stop-color="#6d482c"/>
      </linearGradient>
      ${read ? `<linearGradient id="eight-wall">
        <stop stop-color="#151d20"/><stop offset=".57" stop-color="#827e61"/><stop offset="1" stop-color="#252c2c"/>
      </linearGradient>
      <pattern id="eight-paper" width="28" height="38" patternUnits="userSpaceOnUse">
        <path d="M1 0V38M24 0V38M14 0Q4 10 14 19Q24 10 14 0ZM14 19Q4 29 14 38Q24 29 14 19Z" stroke="#323c36" fill="none" opacity=".54"/>
      </pattern>
      <radialGradient id="eight-floor" cy=".65" r=".63">
        <stop stop-color="#d89751"/><stop offset=".6" stop-color="#89512e"/><stop offset="1" stop-color="#291c1e"/>
      </radialGradient>
      <radialGradient id="eight-shade">
        <stop offset=".48" stop-color="#180e13" stop-opacity=".9"/><stop offset="1" stop-color="#190f14" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="eight-cone" x2=".1" y2="1">
        <stop stop-color="#9a8467"/><stop offset=".42" stop-color="#595048"/><stop offset=".95" stop-color="#212125"/>
      </linearGradient>
      <radialGradient id="eight-dome" cx=".29" cy=".05" r=".93">
        <stop stop-color="#a19071"/><stop offset=".46" stop-color="#554b41"/><stop offset="1" stop-color="#16161a"/>
      </radialGradient>` : ''}
    </defs>
    ${read ? room : ''}
    ${swing || !read ? `<g class="east-leaf">${door}</g>` : ''}
    <rect x="2" y="2" width="556" height="250" stroke="#23191a" stroke-width="6" fill="none"/>
    <rect x="7" y="7" width="546" height="240" stroke="#ba935b" opacity=".7" fill="none"/>
  </svg>`
}
