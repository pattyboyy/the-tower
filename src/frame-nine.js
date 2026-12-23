// The enlarger shows the whole exposure. The lamp only catches the middle
// of the film, keeping the corner outside the gate until the print is made.
const watcher = `
  <path fill="url(#nine-corner)" d="M0 0H56L54 166L0 171Z"/>
  <g class="second-coat" fill="var(--black)">
    <path d="M-5 41L14 36L27 39L32 45L28 49L39 51L39 53L27 54L26 61L30 66L27 68L26 75L18 76L18 81L-5 80Z"/>
    <path d="M-5 70L21 76L26 84L37 92L40 126L33 130L32 158L23 160L24 181L38 186L36 190H-7Z"/>
    <path d="M1 190L22 184L86 212H0Z" opacity=".65"/>
    <path d="M0 50L27 47L39 51L26 54M27 58L30 65L26 67L24 74M3 76L23 82L15 87L28 98L24 141M24 87L35 95L38 119M17 183L27 184"
      fill="none" stroke="var(--rim)" stroke-width="1.8"/>
    <path d="M12 83L22 81L29 93L25 127L17 131L19 100Z" fill="var(--shade)"/>
    <path d="M10 94L14 94M11 107H15M12 121H16M21 115H24M20 102H23" stroke="var(--rim)" stroke-width="2.7"/>
  </g>`

const doorway = `
  <rect width="500" height="224" fill="url(#nine-wall)"/>
  <path d="M0 0H58L55 164H0ZM73 0H81L78 161H70ZM393 0H400V169H393ZM429 0H500V172H428Z" fill="var(--shade)"/>
  <path d="M57 0L53 164M64 0L60 162M83 0L80 164M423 0V169M430 0V169" stroke="var(--rim)" opacity=".56"/>
  <path d="M57 32H221M57 63H221M56 94H221M56 125H221M56 155H221M392 32H500M392 64H500M392 96H500M392 128H500M392 160H500"
    stroke="var(--shade)" stroke-width="2"/>
  <path d="M86 6H170V80H86Z" fill="var(--shade)"/>
  <path d="M93 9H163V73H93Z" fill="url(#nine-window)"/>
  <path d="M103 9V74M124 9V74M148 9V74M92 32H164M92 59H164" stroke="var(--shade)" stroke-width="4"/>
  <path d="M89 82L173 81L162 88H82ZM431 34H500V62H431Z" fill="var(--shade)" opacity=".65"/>
  <path d="M95 73L104 46L107 70L115 33L123 76L151 35L148 73Z" fill="var(--rim)" opacity=".34"/>
  <path d="M215 168V0H406V172Z" fill="var(--shade)"/>
  <path d="M218 166V1H401V169M226 162V7H393V165" stroke="var(--rim)" opacity=".64" stroke-width="3"/>
  <path d="M233 170V12H387V171Z" fill="var(--black)"/>
  <path d="M245 162V21H375V164Z" fill="var(--shade)" stroke="var(--mid)" stroke-width="3"/>
  <path d="M257 36H362V96H257Z" fill="var(--black)" stroke="var(--rim)" stroke-width="1.4"/>
  <path d="M260 39L304 76L276 39M358 39L316 76L346 39M309 77V39M260 64L309 91L358 63M260 78L309 94L358 78"
    stroke="var(--mid)" stroke-width="1.7" opacity=".46"/>
  <path d="M249 114H370M251 158V119H367V158M259 157V126H360V158M310 126V158" stroke="var(--mid)"/>
  <path d="M289 104H330V110H289Z" fill="var(--mid)" stroke="var(--rim)"/>
  <path d="M293 107H327" stroke="var(--black)" stroke-width="3"/>
  <circle cx="255" cy="107" r="4" fill="var(--rim)"/>
  <path d="M217 164H398L415 178H208Z" fill="var(--black)"/>
  <path d="M0 171L212 161L424 165L500 169V224H0Z" fill="url(#nine-stones)"/>
  <path d="M0 189L211 180L500 185M0 210L207 200L500 206M114 163L48 224M213 161L186 224M340 165L402 224M425 166L500 207"
    stroke="var(--shade)" opacity=".72"/>
  <path d="M235 161L377 162L453 224H127Z" fill="url(#nine-spill)"/>
  <path d="M229 166L382 167L391 172L224 171Z" fill="var(--shade)"/>
  <path d="M238 160L378 161V167L238 166Z" fill="#fff4ce"/>
  <g fill="#171b21" class="threshold-shadows">
    <path d="M275 159L274 163L266 165L265 168H292L290 159Z"/>
    <path d="M315 159V168H340L339 165L330 162L329 159Z"/>
  </g>
  <path d="M262 169L278 168L242 224H203ZM318 168H340L376 224H343Z" fill="var(--shade)" opacity=".76"/>
  <path d="M153 186L212 181L181 224H45ZM164 181L132 180L70 219L109 216Z" fill="var(--black)" opacity=".53"/>
  <path d="M253 172H272M282 175H312M299 179H319M344 173H375M376 179H391M281 191H304M335 202H341M186 194H232M248 210H265M135 210H155"
    stroke="var(--glow)" stroke-width="2.1" opacity=".79"/>
  <path d="M25 196H91M34 200H54M86 195H131M107 191H117M163 198H175M183 202H211M170 207H206M225 185H267M258 190H283M305 185H360M278 211H314M318 197H348M316 218H351M384 190H418M409 194H437M425 201H472"
    stroke="var(--rim)" opacity=".51" stroke-width="1.6"/>
  <path d="M118 195L153 194M250 174H295M292 181H372M211 193H256M173 216H239M358 195H441M386 209H489" stroke="var(--shade)" stroke-width="2.4"/>
  <path d="M451 0L455 147L468 159V170M462 0L465 142L478 155V169" stroke="var(--black)" stroke-width="6"/>
  <path d="M459 0L462 143L476 158V168M448 51H471M448 119H473" stroke="var(--rim)" stroke-width="2"/>
`

const visitors = `
  <g fill="var(--black)">
    <!-- Ferry cap, loose hair, raised cuff and closed hand. -->
    <path d="M177 49Q169 44 181 39L207 34Q216 35 216 41L212 45L225 49Q217 53 209 52L209 58L214 64L210 66L208 73L201 74L200 84L178 82L182 71Q163 74 171 61L177 58Z"/>
    <path d="M176 51L212 45L214 48L180 55Z" fill="var(--mid)"/>
    <path d="M176 46L206 39L214 40M211 50Q221 50 224 49M208 54L210 59L214 64" fill="none" stroke="var(--rim)"/>
    <path d="M179 71L202 76L203 83L214 89L237 78L243 59L240 53L242 43L245 42L248 39L252 40L255 39L258 41L260 47L258 54L253 59L255 63L250 88L220 111L208 108L211 123L222 158L213 160L211 180L224 185L224 189H199L197 164H188L184 182L195 185L195 189H172L174 162L164 158L172 117L167 98L163 120L150 127L145 122L154 112L157 87L176 78Z"/>
    <path d="M176 78L195 86L201 82L195 108L191 128L178 145L187 118L179 91ZM202 94L214 100L246 80L238 93L219 106L204 100ZM171 150L180 123L176 154Z" fill="var(--shade)"/>
    <path d="M166 157L174 130L174 105M205 86L214 91L237 78L242 59L255 63M253 59L259 53L260 47L257 41L247 40L242 44M254 64L249 88L220 111M209 111L213 133L223 157L209 160M210 178L221 184M176 78L186 81M217 101L243 84M242 48L246 46L250 50"
      fill="none" stroke="var(--rim)" stroke-width="2"/>
    <path d="M201 81L188 94L174 83L174 74Z" fill="var(--mid)"/>
    <!-- The smaller figure reaches for the coat, both heels up. -->
    <path d="M121 107Q116 95 128 91Q137 88 144 99L146 105L150 110L146 111L144 117L138 118L139 123L152 119L159 115L164 118L159 127L143 136L145 146L155 165L145 168L143 181L151 188L150 191L139 190L133 185L135 169H127L126 183L134 188L133 191L122 190L116 184L118 168L109 165L118 139L109 151L104 149L114 127L125 121L126 115Z"/>
    <path d="M121 98Q111 93 110 105L106 116Q113 119 120 109L126 104Z"/>
    <path d="M119 124L139 118L144 122L127 129L121 145L119 131Z" fill="var(--mid)"/>
    <path d="M126 92Q139 87 145 103L149 109M141 122L152 118M143 136L146 147L155 164L147 166M143 170L142 180L151 188M126 171L126 182L134 188"
      fill="none" stroke="var(--rim)" stroke-width="1.9"/>
  </g>`

// Fixed emulsion, so the flecks stay put on every redraw of the dialogue.
function emulsion() {
  const marks = [[], []]
  for (let i = 0; i < 306; i++) {
    const x = (i * 191 % 773) / 10
    const y = (i * 47 + i * i * 23) % 619 / 10
    marks[i % 2].push(`M${x} ${y}h${i % 11 ? 0.35 : 2.7}`)
  }
  return `<pattern id="nine-grain" width="77.3" height="61.9" patternUnits="userSpaceOnUse">
    <path stroke="#111621" d="${marks[0].join('')}"/>
    <path stroke="#fae7c5" d="${marks[1].join('')}"/>
  </pattern>`
}

const grain = emulsion()

function stock(strip) {
  if (!strip) return `
    <path fill="url(#nine-paper)" d="M6 12L534 9L532 259L521 261L504 259L466 262L8 260Z"/>
    <path d="M7 14L534 11M10 258H223M526 255L532 36" stroke="#fff7e1" opacity=".68"/>
    <path fill="#61433a" d="M12 14L130 13L51 16L14 22L12 153Z" opacity=".4"/>`
  const holes = []
  for (let x = 9; x < 530; x += 26) holes.push(`M${x} 9h14v10h-14ZM${x} 255h14v10h-14Z`)
  return `
    <path fill="url(#nine-window)" opacity=".78" d="M2 4H537V270H2Z"/>
    <path d="M1 2H539V272H1Z${holes.join('')}" fill="#331f1b" fill-rule="evenodd"/>
    <path d="M2 23H538M2 250H538" stroke="#c2874f" stroke-width="1"/>
    <path fill="url(#nine-window)" d="M0 27H32V247H0ZM509 27H540V247H509Z"/>
    <path d="M47 124H57L61 130L57 135H47L44 130ZM60 130L59 138L51 147H47" stroke="#dfa562" stroke-width="3"/>
    <path d="M44 156L59 164L44 172Z" fill="#dfa562"/>`
}

// Only these spoken lines carry the photograph. Earlier directions, the
// alternate reply about the buffet and transcript history remain plain.
export function frameNine(beat, reduced) {
  const strip = beat === 'strip'
  if (!strip && beat !== 'print') return ''
  const palette = strip
    ? '--black:#f9e5b0;--shade:#c48751;--mid:#83472e;--rim:#452531;--glow:#311f2b'
    : '--black:#0b151e;--shade:#2c3b45;--mid:#657777;--rim:#e5d19e;--glow:#ffe6b4'
  return `<svg class="frame-nine ${strip ? 'film' : 'print'}${reduced ? '' : ' developing'}" style="${palette}"
    viewBox="0 0 540 274" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="nine-corner" x2=".9" y2=".15">
        <stop stop-color="#44464a"/><stop offset=".73" stop-color="#afaa8e"/><stop offset="1" stop-color="#686a5d"/>
      </linearGradient>
      <linearGradient id="nine-wall" x2=".87" y2=".42">
        <stop stop-color="var(--shade)"/><stop offset=".28" stop-color="var(--rim)"/>
        <stop offset=".55" stop-color="var(--mid)"/><stop offset="1" stop-color="var(--shade)"/>
      </linearGradient>
      <linearGradient id="nine-window" x2=".18" y2="1">
        <stop stop-color="var(--mid)"/><stop offset=".8" stop-color="var(--glow)"/>
      </linearGradient>
      <linearGradient id="nine-stones" x2="0" y2="1">
        <stop stop-color="var(--mid)"/><stop offset="1" stop-color="var(--black)"/>
      </linearGradient>
      <linearGradient id="nine-spill" x2="0" y2="1">
        <stop stop-color="var(--glow)"/><stop offset="1" stop-color="var(--glow)" stop-opacity=".15"/>
      </linearGradient>
      <linearGradient id="nine-paper" x2="1" y2=".23">
        <stop stop-color="#b8ae98"/><stop offset=".4" stop-color="#f4edd7"/><stop offset=".93" stop-color="#c8c4ab"/><stop offset="1" stop-color="#eee3cd"/>
      </linearGradient>
      <radialGradient id="nine-burn" r=".69" cx=".45" cy=".48">
        <stop offset=".45" stop-color="#211620" stop-opacity="0"/>
        <stop offset="1" stop-color="#170f1c" stop-opacity=".61"/>
      </radialGradient>
      <linearGradient id="nine-glaze" x2=".9" y2=".4">
        <stop stop-color="#fff1bf" stop-opacity="0"/><stop offset=".72" stop-color="#fff1bf" stop-opacity=".42"/>
        <stop offset="1" stop-color="#fff1bf" stop-opacity="0"/>
      </linearGradient>
      ${grain}
      <clipPath id="nine-gate"><rect x="${strip ? 63 : 0}" y="0" width="${strip ? 409 : 500}" height="224"/></clipPath>
    </defs>
    <g transform="rotate(${strip ? 0.38 : -1.1} 270 137)">
      ${stock(strip)}
      <g transform="translate(20 25)" clip-path="url(#nine-gate)">
        ${doorway}
        ${visitors}
        ${strip ? '' : watcher}
        <path fill="url(#nine-burn)" d="M0 0H500V224H0Z"/>
        <path fill="url(#nine-grain)" d="M0 0H500V224H0Z" opacity=".21" stroke-width="1.1"/>
        <path stroke="#efd39e" stroke-width=".9" opacity=".45" d="M101 0L103 125M103 143V213M401 21L403 97M34 0V224M288 147H307"/>
        <path class="emulsion-light" d="M-100 0H116L36 224H-180Z" fill="url(#nine-glaze)" opacity="0"/>
      </g>
      ${strip ? '' : `<path d="M21 247L493 246L520 241L518 250L462 251L435 249L363 251Z" fill="#a3b4ac" opacity=".49"/>
        <path d="M518 239Q511 253 514 257Q519 261 520 255Z" fill="#e2eee4" opacity=".89"/>`}
    </g>
  </svg>`
}
