import { filmGrain } from './film-grain.js'

const grain = filmGrain('hive-dust')
const slats = [0, 1, 2].map((i) => `<g transform="translate(0 ${47 * i})">
  <path d="M280 67H540V106H280Z" fill="url(#hive-cedar)"/>
  <path d="M282 67H540M283 99H540" stroke="#ffc376" stroke-width="3"/>
  <path d="M305 77h54m74 7h68m-200 5h83" stroke="#54271b" stroke-width="3"/>
  <path d="M327 77h33v7h-33zM446 77h33v7h-33z" fill="#341815"/>
</g>`).join('')

const hat = `<g class="hive-hat" transform="translate(141 70) rotate(-7)">
  <ellipse cy="12" rx="102" ry="27" fill="#221713" opacity=".61"/>
  <path d="M-80 3Q-75 48 -90 102Q-61 130 82 112Q68 67 79 0" fill="#13181b" opacity=".74"/>
  <path d="M-80 3Q-75 48 -90 102Q-61 130 82 112Q68 67 79 0Z" fill="url(#hive-net)" stroke="#171518" stroke-width="5"/>
  <path d="M-60 23L-64 110M60 15L57 111M-28 13L-29 117" fill="none" stroke="#121013" stroke-width="7" opacity=".6"/>
  <path d="M-89 100Q-58 126 81 110" stroke="#948370" stroke-width="2" fill="none"/>
  <ellipse rx="104" ry="29" fill="url(#hive-straw)" stroke="#4b2818" stroke-width="5"/>
  <ellipse rx="100" ry="26" fill="url(#hive-braid)" stroke="#e9ae64" stroke-width="3"/>
  <path d="M-57 -3L-48 -37Q-47 -53 -16 -51Q44 -56 49 -37L57 -5Q34 21 -57 -3" fill="url(#hive-straw)" stroke="#66331c" stroke-width="3"/>
  <path d="M-57 -3L-48 -37Q-47 -53 -16 -51Q44 -56 49 -37L57 -5Q34 21 -57 -3" fill="url(#hive-braid)"/>
  <path d="M-53 -19Q-8 0 54 -21L57 -4Q8 19 -57 -4Z" fill="#352126"/>
  <path d="M-47 -40Q-14 -61 36 -45M12 27Q75 26 96 10" fill="none" stroke="#ffdf87" stroke-width="4"/>
  <path d="M30 -16l17 -8l-4 19l-15 -4l-10 13l-6 -17z" fill="#843824"/>
</g>`

// From the hook to the view through the net. Keep the same light,
// bed rail and window behind both layers so the mesh reads as cloth.
export function hiveVeil(borrowed, moving) {
  return `<svg class="hive-veil${borrowed && moving ? ' playing' : ''}" viewBox="0 0 560 242" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="hive-light" x2=".91" y2=".5"><stop stop-color="#261f20"/><stop offset=".46" stop-color="#60432e"/><stop offset="1" stop-color="#df873a"/></linearGradient>
      <linearGradient id="hive-cloth"><stop stop-color="#625645"/><stop offset=".42" stop-color="#e4cea4"/><stop offset=".74" stop-color="#978363"/><stop offset="1" stop-color="#fff1bf"/></linearGradient>
      <linearGradient id="hive-straw"><stop stop-color="#86401d"/><stop offset=".49" stop-color="#e4a759"/><stop offset="1" stop-color="#ffe290"/></linearGradient>
      <linearGradient id="hive-cedar" x2=".77" y2=".67"><stop stop-color="#ffac45"/><stop offset=".55" stop-color="#9e4c20"/><stop offset="1" stop-color="#552719"/></linearGradient>
      <radialGradient id="hive-sun"><stop stop-color="#fffacc"/><stop offset="1" stop-color="#f89d33" stop-opacity="0"/></radialGradient>
      <pattern id="hive-net" width="13" height="18" patternUnits="userSpaceOnUse"><path d="M0 0L13 18M13 0L0 18" fill="none" stroke="#100f12" stroke-width="1.6"/></pattern>
      <pattern id="hive-braid" width="10" height="6" patternUnits="userSpaceOnUse"><path d="M-2 5H12M4 0L0 5" stroke="#723a1f" stroke-width="1.5" opacity=".64"/></pattern>
      <pattern id="hive-close" href="#hive-net" patternTransform="rotate(-4) scale(1.47)"/>
      ${grain}
    </defs>
    <path fill="url(#hive-light)" d="M0 0H560V242H0Z"/>
    <path d="M10 0V242M205 0V242M231 0V242" stroke="#38201a" stroke-width="10"/>
    <path d="M16 0V242M211 0V242M237 0V242" stroke="#a56837" stroke-width="4"/>
    <path d="M268 -6H548V221H268Z" fill="#fff4be" stroke="#301b16" stroke-width="16"/>
    ${slats}
    <path d="M277 0V206H543M401 0V210M276 60H542" stroke="#532e1a" stroke-width="14" fill="none"/>
    <path d="M286 0V198H540M410 0V200M277 50H542" stroke="#ffc070" stroke-width="4" fill="none"/>
    <path d="M326 70L334 59L339 53M335 64L349 58M495 90L488 101L503 117M489 102L483 105" stroke="#745027" fill="none" stroke-width="2"/>
    <path d="M238 194H560V221H224Z" fill="#ae6030" stroke="#572c1a" stroke-width="4"/>
    <path d="M243 195H560L521 204H237" fill="#ffcd7c"/>
    <circle cx="467" cy="41" r="124" fill="url(#hive-sun)" opacity=".86"/>
    <path d="M135 0V39Q134 48 145 46L150 35" stroke="#191416" fill="none" stroke-width="11"/>
    <path d="M138 0V36Q138 47 147 39" stroke="#c4783a" fill="none" stroke-width="3"/>
    <path d="M127 45L46 93H220L149 44" fill="none" stroke="#341b13" stroke-width="8"/>
    <path d="M119 57L49 88Q27 96 26 156L11 242H238L229 116Q229 89 203 83L155 56L136 108Z" fill="url(#hive-cloth)" stroke="#493528" stroke-width="4"/>
    <path d="M122 57L99 100L136 125L173 98L156 56L136 99Z" fill="#f7db9d" stroke="#735a44" stroke-width="4"/>
    <path d="M53 104L68 131L46 242H72L76 166L88 242M131 117L135 242H143L140 117M191 97L186 231L208 242Z" fill="#604536" opacity=".76"/>
    <path d="M145 144H181V190L153 194L145 176Z" fill="#cbaf81" stroke="#614638" stroke-width="3"/>
    <path d="M145 147H181M209 93L222 128M46 110L34 170" stroke="#ffedb6" stroke-width="4"/>
    <path d="M72 123Q65 110 48 110M152 155L175 152M146 143L184 141M226 171L215 164L210 133M105 136L110 229" fill="none" stroke="#76593b" stroke-width="3"/>
    <path d="M83 118L86 170L76 219M125 158L111 195L123 222M172 204L157 231L180 221M198 136L194 162L217 241L206 178Z" fill="#34201e" opacity=".29"/>
    <path d="M127 67L139 104L147 82M146 67L165 105M82 146L76 181" fill="none" stroke="#fff1c5" stroke-width="2"/>
    <path d="M250 242V157Q250 135 281 135H338Q362 135 363 157V242M303 136V242M279 143V242M333 140V242" stroke="#30211b" stroke-width="9" fill="none"/>
    <path d="M254 161Q251 140 278 138H335M306 145V240" stroke="#f7ba65" stroke-width="3" fill="none"/>
    <path d="M235 242L347 187L414 201L444 242" fill="#656f5b"/>
    <path d="M253 242L346 193L371 206L341 209L302 242" fill="#bcb28b"/>
    ${borrowed ? `<g class="veil-view">
      <rect y="-22" width="560" height="264" fill="#101822" opacity=".36"/>
      <rect width="560" height="242" fill="url(#hive-close)" opacity=".62"/>
      <path d="M0 -22H560V54Q318 -3 0 66Z" fill="#322218"/>
      <path d="M0 -22H560V46Q318 -8 0 58Z" fill="url(#hive-braid)"/>
      <path d="M0 60Q318 -6 560 48M43 49Q36 133 29 242M492 33Q491 142 519 242" stroke="#171419" stroke-width="10" fill="none"/>
    </g>` : hat}
    <rect width="560" height="242" fill="url(#hive-dust)" opacity=".27"/>
  </svg>`
}
