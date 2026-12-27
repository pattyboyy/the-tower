// Only the silvering has worn away. Move the glass past the eye while
// the room on the other side stays at a distance.
const oval = 'M207 124Q211 103 236 91L247 88 246 85Q280 71 319 80L329 87 333 85Q362 97 359 119L355 128 357 130Q345 156 306 161L302 165Q271 170 243 159L245 156Q216 149 207 124Z'

const frame = `<g stroke="none">
  <path fill="#321a1a" d="M0 0H84V250H0Z"/>
  <path fill="url(#silver-brass)" d="M13 0H67V250H13Z"/>
  <path fill="#602d19" d="M21 0H28V250H21ZM56 0H63V250H56Z"/>
  <path stroke="#ffde8d" stroke-width="2" d="M19 0V250M50 0V250M66 0V250"/>
  <path stroke="#2e1d23" stroke-width="5" d="M31 0V250M69 0V250"/>
  ${Array.from({length: 10}, (_, i) => `<path transform="translate(41 ${i * 28 - 14})" d="M0 26Q-14 10 0 0Q15 11 0 26" fill="#69341c" stroke="#efc17b" stroke-width="2"/>`).join('')}
</g>`

const flecks = Array.from({ length: 84 }, (_, i) => {
  const a = i * 2.4, radius = 1.04 + 0.26 * Math.sin(i * 14.7) ** 4
  const x = Math.round(283 + 76 * radius * Math.cos(a))
  const y = Math.round(121 + 46 * radius * Math.sin(a))
  return `M${x} ${y}l${1 + i % 5} -1`
}).join('')

const glass = `<g class="mirror-silver">
  <clipPath id="silver-loss"><path clip-rule="evenodd" d="M0 0H560V250H0Z${oval}"/></clipPath>
  <g clip-path="url(#silver-loss)">
    <rect width="560" height="250" fill="url(#silver-glass)"/>
    <g transform="rotate(-7 280 125)">
      <path d="M126 -12V171H400V-12M137 -12V161H389V-12" fill="none" stroke="#e6ad85" stroke-width="3" opacity=".34"/>
      <path fill="#372b36" opacity=".66" d="M42 212Q169 180 217 198T411 199L403 320H49Z"/>
      <path fill="#ffdaa4" opacity=".58" d="M59 195Q176 154 204 197Q163 181 90 230ZM195 195Q278 158 312 186L268 206Q251 174 195 195"/>
      <g transform="translate(-54 1) scale(.89)">
        <path fill="#3b303a" d="M206 21Q226 12 266 42Q307 10 331 21Q316 55 270 52Q310 83 266 60Q227 83 259 52Q221 51 206 21Z"/>
        <path stroke="#bd8662" stroke-width="3" fill="none" d="M213 25Q238 24 259 45M320 24Q303 26 275 46M268 59L266 38"/>
        <path fill="#55404a" d="M263 30L269 33 270 68 266 82 261 63Z"/>
        <path stroke="#40252b" fill="none" stroke-width="2" d="M266 36Q264 20 248 18M265 37Q268 22 284 18"/>
        <path stroke="#d8a77a" stroke-width="6" d="M232 35h2m63 0h2"/>
      </g>
    </g>
    <rect width="560" height="250" fill="url(#silver-lamp)"/>
    <ellipse cx="421" cy="215" rx="39" ry="6" fill="#311e24"/>
    <path fill="url(#silver-brass)" d="M416 117H427V157Q442 178 427 188V199L453 210V215H393V209L416 198V188Q401 178 416 157Z"/>
    <path stroke="#ffdf9c" stroke-width="3" d="M421 132V156M415 164Q405 178 418 184M403 209H437"/>
    <path fill="#ffdf9c" d="M373 122Q386 64 421 63T473 122Q425 134 373 122"/>
    <path fill="none" stroke="#ce7539" stroke-width="3" d="M378 117H466M394 120Q396 81 418 65Q413 93 414 122M431 122Q433 74 420 65Q446 77 451 120"/>
    <path fill="#fff7c4" d="M376 122Q425 113 469 122Q424 138 376 122Z"/>
    <path fill="#c8dfed" opacity=".2" d="M62 101L202 0H281L59 190ZM60 205L309 0H322L62 221ZM221 250L511 20V55L290 250Z"/>
    <path fill="none" stroke="#49373a" stroke-width="12" d="${oval}"/>
    <path fill="none" stroke="#d7b790" stroke-dasharray="7 3 11 1 20 6" stroke-width="6" d="${oval}"/>
    <path stroke="#2f2934" stroke-width="2.5" opacity=".71" d="${flecks}"/>
    <path stroke="#ffebbc" stroke-width="1.6" d="${flecks}" transform="translate(0 2)"/>
    <path fill="none" stroke="#fff2ba" stroke-width="1.5" opacity=".72" d="M171 136Q221 51 321 75M182 159Q207 113 252 89M273 180Q310 182 339 165M354 95Q396 130 338 153"/>
    ${frame}<g transform="translate(560) scale(-1 1)">${frame}</g>
  </g>
</g>`

const car = `<g class="ivory-lift">
  <rect width="560" height="250" fill="url(#silver-ivory)"/>
  <path fill="#523826" d="M0 0H42L139 174H344L545 0H560V250H0Z"/>
  <path d="M0 0H128V177L0 241ZM331 0H560V243L331 177Z" fill="#b78a58"/>
  <path stroke="#81522f" stroke-width="4" fill="none" d="M143 0V116H314V0M143 178V142H314V178M353 0V176L480 213V0"/>
  <path stroke="#ffe2a6" stroke-width="3" fill="none" d="M149 0V110H308V0M149 174V148H308V174M358 0V171L475 205V0"/>
  <path fill="#765332" d="M120 0H136V181H120ZM322 0H340V181H322Z"/>
  <path stroke="#fbe6ad" stroke-width="5" d="M130 0V176M325 0V176"/>
  <path fill="#d9bb8a" d="M0 244L132 184H329L560 249V250H0Z"/>
  <path fill="#897466" d="M5 250L128 191H330L527 250Z"/>
  <path fill="#e0cdb3" opacity=".41" d="M244 191H299L376 250H171ZM156 191H207L122 250H49Z"/>
  <path stroke="#f7edd6" stroke-width="2" opacity=".62" d="M146 209h4m9 4h2m19-16h1m52 7h3m46 21h1m-36-12h2m65-10h2m24 9h2m-55-16h11m-88 38h3"/>
  <path fill="url(#silver-dust)" d="M26 249L133 192H329L521 249Z"/>
  <path stroke="#573c2e" stroke-width="7" d="M158 127V139M302 127V139M89 138V150"/>
  <path stroke="#d19852" stroke-width="3" d="M157 127V136M301 127V136M88 138V147"/>
  <path d="M64 145L126 126H332" fill="none" stroke="#543221" stroke-width="12"/>
  <path d="M64 142L126 123H332" fill="none" stroke="#f3cb7c" stroke-width="5"/>
  <path fill="#72422b" d="M189 42H268L258 74L229 94 199 74Z"/>
  <path fill="#fffbdc" d="M194 48H263L252 69L229 80 206 69Z"/>
  <path fill="none" stroke="#c58740" stroke-width="3" d="M213 45L221 74M244 45L236 74M229 44V84"/>
  <ellipse cx="229" cy="61" rx="142" ry="132" fill="url(#silver-flare)"/>
  <rect x="362" y="37" width="86" height="138" rx="28" fill="#442415"/>
  <rect x="360" y="33" width="85" height="136" rx="28" fill="url(#silver-brass)" stroke="#ffdfa0" stroke-width="2"/>
  <path fill="#3a231e" stroke="#f6c57e" stroke-width="2" d="M402 42L408 53 402 60 396 53ZM402 161L408 150 402 143 396 150Z"/>
  <circle cx="402" cy="101" r="38" fill="#392127"/>
  <circle cx="402" cy="100" r="32" fill="#152329" stroke="#f4cc86" stroke-width="4"/>
  <path d="M374 103A29 29 0 0 1 424 81" stroke="#fff1bf" stroke-width="2" fill="none"/>
  <text class="ivory-call" x="402" y="114" text-anchor="middle" fill="#ffdfa4" font-family="Alegreya,serif" font-size="45" font-weight="500">12</text>
</g>`

export function tallMirror(seen, play) {
  return `<svg class="tall-mirror${seen ? (play ? ' inspected playing' : ' inspected') : ''}" viewBox="0 0 560 250" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <clipPath id="silver-trim"><rect width="560" height="250" rx="4"/></clipPath>
      <pattern id="silver-dust" patternUnits="userSpaceOnUse" width="61" height="24">
        <path stroke="#433339" stroke-width="2" opacity=".36" d="M5 14h2m11 5h1m29-7h4m-11 7h3m-12-12h2"/>
        <path stroke="#fbedc9" stroke-width="1.6" opacity=".58" d="M12 5h3m10 12h2m4-6h4m6-6h1m12 15h2M2 19h1"/>
      </pattern>
      <linearGradient id="silver-glass" x2=".78" y2=".64">
        <stop stop-color="#182433"/><stop offset=".45" stop-color="#88787d"/><stop offset="1" stop-color="#413341"/>
      </linearGradient>
      <linearGradient id="silver-brass">
        <stop stop-color="#7a4127"/><stop offset=".34" stop-color="#eab86a"/><stop offset=".61" stop-color="#a96a35"/><stop offset="1" stop-color="#572815"/>
      </linearGradient>
      <radialGradient id="silver-lamp" cx=".75" cy=".45" r=".32">
        <stop stop-color="#fff8c1"/><stop offset=".4" stop-color="#f69949" stop-opacity=".78"/><stop offset="1" stop-color="#c64e23" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="silver-ivory" cx=".4" cy=".17" r=".48">
        <stop stop-color="#fff9dc"/><stop offset=".6" stop-color="#ebc587"/><stop offset="1" stop-color="#9f7043"/>
      </radialGradient>
      <radialGradient id="silver-flare">
        <stop stop-color="#fffdf1" stop-opacity=".72"/><stop offset=".26" stop-color="#fff5ae" stop-opacity=".32"/><stop offset="1" stop-color="#ffdf74" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="silver-edge" r=".65">
        <stop offset=".56" stop-color="#26131a" stop-opacity="0"/><stop offset="1" stop-color="#170e18" stop-opacity=".84"/>
      </radialGradient>
    </defs>
    <g clip-path="url(#silver-trim)">
      <rect width="560" height="250" fill="url(#silver-ivory)"/>
      ${seen ? car : ''}
      ${glass}
      <rect width="560" height="250" fill="url(#silver-edge)"/>
    </g>
  </svg>`
}
