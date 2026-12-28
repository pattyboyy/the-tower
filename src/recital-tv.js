// Inside the tube, the amber of the ballroom replaces the cold light
// on the floor. Keep the scene out of the markup until the tape plays.
const ballroom = `
  <g class="recital-picture">
    <path fill="url(#vhs-stage)" d="M0 0H340V168H0Z"/>
    <path d="M159 5L57 138H287L202 4" fill="#ffe7a0" opacity=".36"/>
    <path d="M30 6H316V129H30Z" fill="none" stroke="#341d27" stroke-width="6"/>
    <path d="M97 32H272M97 37H268M95 46H275M105 48V117M266 41V124" fill="none" stroke="#ffdb8c" opacity=".4"/>
    <path d="M25 125H317V151H25Z" fill="#b75b38"/>
    <ellipse cx="172" cy="130" rx="140" ry="16" fill="#ffd079"/>
    <path d="M36 132H302M47 139H273M124 125L94 145M219 125L237 144" stroke="#b75b38" opacity=".64"/>
    <path d="M238 8H321V132L287 137Q284 92 271 76Q242 50 238 8" fill="#751f27"/>
    <path d="M258 15Q258 57 287 76L302 141M274 18Q271 52 293 70L310 139" fill="none" stroke="#351529" stroke-width="10"/>
    <ellipse cx="201" cy="134" rx="92" ry="5" fill="#69312d" opacity=".79"/>
    <g fill="#221725">
      <path d="M167 86H197V75H277L270 95L259 100H190L186 95H167Z"/>
      <path d="M197 74L259 39L265 42L204 76ZM251 75L258 46H261L255 76ZM187 95H196L192 130H188ZM258 95H267L265 131H261ZM232 97H238L233 123H230Z"/>
      <path d="M208 95H216L214 117H222V121H207Z"/>
      <path d="M167 83L162 66L178 63L183 83Z"/>
      <path d="M160 67L167 82H183L177 65Z" fill="#ffeab3"/>
      <path d="M167 86H195V89H167Z" fill="#fff2c4"/>
      <path d="M172 86H193" stroke="#201323" stroke-width="3" stroke-dasharray="2 2"/>
      <path d="M168 94H194M196 78H273M204 72L261 39" fill="none" stroke="#d48648" stroke-width="2"/>
      <path d="M107 104H148V111H107ZM110 111H116V134H112ZM139 110H144V133H140Z"/>
      <path d="M123 97L153 100Q161 100 161 109L160 126L166 130V133H151L150 111L125 108Z"/>
      <path d="M120 86L128 99L151 104L146 121L153 126H138L139 110Q111 111 120 86Z" fill="#392330"/>
      <path d="M118 104Q114 89 126 70L138 69L147 78L145 101Z"/>
      <path d="M129 71L141 71L143 88Z" fill="#fff3d0"/>
      <path d="M134 74L141 77L143 73V79L134 80Z"/>
      <path d="M128 73Q126 69 125 63L135 50L148 54L147 60L150 64L147 65Q147 73 138 70L136 73Z" fill="#e09a60"/>
      <path d="M126 68Q115 60 121 50Q128 40 143 45Q150 46 151 54L142 52L134 58L132 64Q127 59 127 65Z" fill="#39202a"/>
      <path d="M122 51Q128 41 143 46" stroke="#ffcb70" stroke-width="2" fill="none"/>
      <circle cx="144" cy="59" r="1.6"/>
      <path d="M137 83L147 84L163 81L170 84H174L171 81L164 79L147 78Z" fill="#d6784d"/>
      <path d="M125 79Q124 76 130 77L146 85L163 83L164 90L143 94L125 86Z" fill="#493140"/>
      <path d="M160 83L165 82V89L161 90Z" fill="#fff4ce"/>
      <path d="M165 83Q174 80 178 86L172 85L166 87Z" fill="#f5ad6b"/>
    </g>
    <g class="recital-wings">
      <path d="M47 118L54 76L68 68L80 80L84 108Z" fill="#326065"/>
      <path d="M65 72L78 70L74 84Z" fill="#f6dfac"/>
      <path d="M64 66L68 48L88 53L90 64L94 68L91 70Q88 78 79 74L72 77Z" fill="#ffbd81"/>
      <path d="M59 85Q49 61 63 50Q77 37 90 54Q89 58 80 59L75 66Q68 60 69 70L68 82Z" fill="#48222b"/>
      <path d="M72 49L66 42L78 44L83 40L85 48Z" fill="#e3412f"/>
      <path d="M61 81Q65 87 74 92L88 76L93 82L79 101Q72 107 61 96Z" fill="#1a3849"/>
      <path d="M87 78Q85 73 91 67L101 70L93 71L97 75L92 81Z" fill="#ffc68a"/>
      <circle cx="85" cy="63" r="1.4" fill="#2b2029"/>
    </g>
    <path d="M14 6H92Q85 27 65 48Q72 112 50 145L10 154Z" fill="#821e28"/>
    <path d="M46 6L35 146M64 8Q46 39 56 57L48 138" stroke="#441626" stroke-width="12" fill="none"/>
    <path d="M82 8L62 48L60 111" stroke="#e24c2e" stroke-width="3" fill="none"/>
    <path d="M32 147Q44 128 56 145Q69 137 78 150Q93 133 104 149Q119 142 124 154L246 152Q251 137 261 147Q272 130 287 144L300 160H32Z" fill="#321524"/>
  </g>`


// The cabinet lip stays fixed while the cassette slides behind it.
const cassette = `
  <g class="recital-cassette">
    <path d="M65 174H256L275 196V213L47 216V199Z" fill="#14161f" stroke="#988a74" stroke-width="2"/>
    <path d="M47 199L65 174H256L275 196Z" fill="#484646"/>
    <path d="M51 198L69 175M272 195L254 175" stroke="#938475" stroke-width="2"/>
    <path d="M57 200L266 198V201L57 204Z" fill="#77716a"/>
    <path d="M74 178H246L255 194L66 197Z" fill="#ffebbe"/>
    <path d="M75 178H83L76 197H66Z" fill="#b54835"/>
    <text x="162" y="193" text-anchor="middle" transform="rotate(-.6 162 193)" style="fill:#542821;font:bold italic 16px Georgia,serif;letter-spacing:1px">FIRST RECITAL</text>
    <path d="M70 208L249 206" stroke="#706256" stroke-dasharray="2 3" stroke-linecap="butt" stroke-width="4"/>
    <path d="M53 207H62V212H53Z" fill="#090a11" stroke="#524450"/>
    <path d="M260 205H269V210H260Z" fill="#923e34"/>
  </g>`

const door = `
  <g class="recital-door">
    <path d="M35 174H284V185L280 187H39L35 185Z" fill="#483638"/>
    <path d="M36 174H283V178L47 181Z" fill="#211821"/>
    <path d="M43 184H277" stroke="#9e7353" stroke-width="2"/>
    <path d="M119 178H201L196 183H124Z" fill="#251e26"/>
    <path d="M47 179H58M263 179H274" stroke="#ce9e65" stroke-width="2"/>
  </g>`

const tube = 'M50 28Q157 15 268 28Q289 31 291 53Q297 88 288 132Q284 148 264 149Q161 160 49 150Q32 149 28 130Q20 88 28 47Q31 31 50 28Z'
const snow = `
  <path fill="url(#vhs-snow)" d="M18 15H302V159H18Z"/>
  <path d="M17 54L308 49M17 58L226 56M46 122L311 118" stroke="#c9ffff" stroke-width="3" opacity=".47"/>
  <path d="M17 94L311 88M53 98L253 93" stroke="#32425f" stroke-width="4" opacity=".44"/>`

export function recitalTV(read, animate) {
  return `<svg class="recital-tv${read && animate ? ' playing' : ''}" viewBox="0 0 388 222" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="vhs-glass"><path d="${tube}"/></clipPath>
      <clipPath id="vhs-slot"><path d="M32 174H287V222H32Z"/></clipPath>
      <radialGradient id="vhs-spill" cy="0" r=".53" gradientTransform="scale(1 2)">
        <stop stop-color="#ffca79"/><stop offset="1" stop-color="#ea6b31" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="vhs-light">
        <stop stop-color="#ff8a37"/><stop offset="1" stop-color="#ff5323" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="vhs-stage" cy=".64" r=".65">
        <stop stop-color="#ffdd7c"/><stop offset=".58" stop-color="#e6954e"/><stop offset="1" stop-color="#672134"/>
      </radialGradient>
      <linearGradient id="vhs-case" x2=".22" y2="1">
        <stop stop-color="#806858"/><stop offset=".18" stop-color="#3f3438"/>
        <stop offset=".62" stop-color="#241e25"/><stop offset="1" stop-color="#141420"/>
      </linearGradient>
      <radialGradient id="vhs-rim">
        <stop offset=".6" stop-color="#2f1424" stop-opacity="0"/><stop offset="1" stop-color="#190d1e" stop-opacity=".6"/>
      </radialGradient>
      <pattern id="vhs-snow" width="23" height="17" patternUnits="userSpaceOnUse">
        <path fill="#739ab4" d="M0 0H23V17H0Z"/>
        <path d="M0 1H8M11 1H16M2 5H6M8 5H11M15 5H22M0 9H3M6 9H15M14 13H21M4 15H8" stroke="#d7f2da" stroke-width="2"/>
        <path d="M0 3H3M8 4H16M21 3H23M5 7H13M16 9H21M1 11H10M0 14H4M8 14H12M16 16H23" stroke="#314664" stroke-width="2"/>
      </pattern>
      <pattern id="vhs-lines" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 0H4" stroke="#201027" stroke-width="2"/>
      </pattern>
    </defs>
    <ellipse cx="192" cy="201" rx="188" ry="12" fill="#100e17" opacity=".83"/>
    <path d="M23 185H58V206H23ZM328 185H363V206H328Z" fill="#0d0b12"/>
    <rect x="4" y="6" width="379" height="190" rx="20" fill="url(#vhs-case)" stroke="#c09060" stroke-width="2"/>
    <rect x="13" y="15" width="290" height="149" rx="29" fill="#141320" stroke="#bc855b" stroke-width="3"/>
    <g clip-path="url(#vhs-glass)">
      ${read ? ballroom : snow}
      ${read && animate ? '<g class="recital-tracking" opacity="0">' + snow + '</g>' : ''}
      <path d="${tube}" fill="url(#vhs-lines)" opacity=".29"/>
      <path d="${tube}" fill="url(#vhs-rim)"/>
      <path d="M33 100Q31 34 51 34L138 28L82 45L57 70Z" fill="#fffcde" opacity=".16"/>
    </g>
    <path d="M313 21H370V159H313Z" fill="#271e24" stroke="#806145" stroke-width="2"/>
    <g stroke="#c39663" stroke-width="2" fill="url(#vhs-case)">
      <circle cx="341" cy="54" r="22" stroke-dasharray="2 3"/>
      <circle cx="341" cy="54" r="16"/><circle cx="341" cy="101" r="12"/>
      <path d="M334 65L349 42M334 96L349 107" stroke-width="5"/>
      <path d="M323 123H360M323 130H360M323 137H360M323 144H360" stroke="#755548" stroke-width="3"/>
    </g>
    <path d="M29 170H290L294 174V187L290 191H29L26 187V174Z" fill="#100e18" stroke="#654d46" stroke-width="2"/>
    <path d="M30 172H289L284 175H35Z" fill="#43353a"/>
    <path d="M31 189L36 186H284L289 189Z" fill="#957156"/>
    <path d="M306 174H360V189H306Z" fill="#0e0e17"/>
    <path d="M311 177H356" stroke="#74554b" stroke-width="12" stroke-dasharray="10 3" stroke-linecap="butt"/>
    <path d="M311 179H356" stroke="#bb976e" stroke-width="8" stroke-dasharray="10 3" stroke-linecap="butt"/>
    <circle cx="368" cy="180" r="4" fill="#5d2823"/>
    ${read ? door : ''}
    ${!read || animate ? `
      <g${read ? ' visibility="hidden"' : ''}>
        <ellipse class="recital-shadow" cx="161" cy="211" rx="124" ry="10" fill="#090913" opacity=".83"/>
        <g clip-path="url(#vhs-slot)">${cassette}</g>
      </g>` : ''}
    ${read ? `
      <g class="recital-pilot">
        <path d="M31 164H286V188H31Z" fill="url(#vhs-spill)" opacity=".46"/>
        <path d="M339 176L345 179L339 182Z" fill="#461b19"/>
        <circle cx="368" cy="180" r="13" fill="url(#vhs-light)"/>
        <circle cx="368" cy="180" r="4" fill="#ff6336"/>
        <circle cx="367" cy="179" r="2" fill="#ffe6a1"/>
      </g>` : ''}
  </svg>`
}
