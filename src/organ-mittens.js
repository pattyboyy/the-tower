// A closer look at the lowest manual. The repair and the worn thumb
// belong to the answer, so leave both out of the first impression.
const definitions = `<defs>
  <clipPath id="loft-print"><rect width="560" height="252" rx="4"/></clipPath>
  <linearGradient id="loft-ivory" x2="0" y2="1">
    <stop stop-color="#643f29"/><stop offset=".6" stop-color="#e3bf88"/><stop offset=".93" stop-color="#f4dfb2"/><stop offset="1" stop-color="#ab794a"/>
  </linearGradient>
  <radialGradient id="loft-wool" cx=".4" cy=".32" r=".73">
    <stop stop-color="#da6b53"/><stop offset=".62" stop-color="#b53e39"/><stop offset=".91" stop-color="#8c1b28"/><stop offset="1" stop-color="#510f1a"/>
  </radialGradient>
  <pattern id="loft-knit" width="7" height="6" patternUnits="userSpaceOnUse">
    <path d="M0 0L3 5 6 0" fill="none" stroke="#5a0f22" stroke-width="1.8"/>
    <path d="M1 0L3 3" stroke="#ffa46e" stroke-width="1.65"/>
  </pattern>
  <pattern id="loft-keys" x="140" width="336" height="186" patternUnits="userSpaceOnUse">
    ${Array.from({ length: 7 }, (_, i) => `<g transform="translate(${48 * i})">
      <rect width="46" height="182" rx="3" fill="#805131"/>
      <rect width="46" height="167" rx="3" fill="url(#loft-ivory)"/>
      <path d="M2 159L43 158M2 128V154" stroke="#fff1bf" stroke-width="2" opacity=".73"/>
    </g>`).join('')}
    ${[1, 2, 4, 5, 6].map((i) => `<g transform="translate(${48 * i - 14})">
      <path fill="#2c1815" opacity=".66" d="M0 0H35L42 116 8 119Z"/>
      <rect width="29" height="112" rx="3" fill="#171519"/>
      <path fill="#493436" d="M2 2H27L25 97H3Z"/>
      <path stroke="#b3896b" d="M3 1V96H21"/>
    </g>`).join('')}
  </pattern>
  <radialGradient id="loft-falloff" r=".68">
    <stop offset=".45" stop-color="#180f13" stop-opacity="0"/><stop offset="1" stop-color="#180f13" stop-opacity=".69"/>
  </radialGradient>
</defs>`

const palm = 'M-39 66C-48 38-56-15-52-43C-49-83-17-96 7-92C44-85 55-60 49-12Q68-52 85-37C101-24 82 15 58 40L42 67Z'
const darn = `<g class="orange-darn" fill="none" stroke-linecap="round">
  <path fill="#9d391d" d="M65-35L81-40 91-22 83-7 62-12Z"/>
  <path stroke="#eb7422" stroke-width="5" d="M62-19L76-38M66-12L84-34M73-10L89-26M77-7L88-18"/>
  <path stroke="#ffb449" stroke-width="3" d="M66-32Q78-20 86-17M65-24L81-11M75-36L86-23M64-14L76-13"/>
  <path stroke="#e7792c" stroke-width="2" d="M74-15Q65 8 60-7Q60-14 70-9T55-5"/>
</g>`
const hole = `<g class="worn-thumb">
  <path fill="#511122" d="M63-18L67-34 82-39 89-31 88-16 78-9Z"/>
  <path fill="#25171c" d="M68-21L70-31 77-28 82-36 88-27 83-18 77-14Z"/>
  <path stroke="#e8886b" fill="none" stroke-width="2" d="M87-23Q92-8 83-8L77-16M60-25L69-23M65-15Q76-11 73-19M82-14L84-19M70-31L73-34M85-39Q94-45 91-29L87-26"/>
</g>`

function glove(transform, detail) {
  return `<g transform="${transform}">
    <path d="${palm}" transform="translate(4 8)" fill="#361617" opacity=".63"/>
    <path d="${palm}" fill="url(#loft-wool)" stroke="#591224" stroke-width="3"/>
    <path d="${palm}" fill="url(#loft-knit)" opacity=".58"/>
    <path fill="#640e21" opacity=".6" d="M49-12Q38 15 16 21Q48 13 53 0ZM-41 35Q-4 53 55 33L37 64H-39Z"/>
    <path fill="none" d="M-49-53Q-30-104 16-85M54-17L64-32" stroke="#ffb487" stroke-width="3" opacity=".67"/>
    <path d="M-44-18Q-37 0-42 28M-19 40Q6 33 13 25M47-6Q41 9 28 12M54-20Q69-43 80-39"
      fill="none" stroke="#f28968" stroke-width="2.5" stroke-dasharray="5 3" opacity=".62"/>
    <path d="M47 3Q59-13 56-16M34 33L48 20M-9 45L18 30" stroke="#640e21" stroke-width="2" opacity=".48"/>
    ${detail}
    <rect x="-46" y="48" width="93" height="60" rx="10" fill="#671026" stroke="#441019" stroke-width="3"/>
    ${Array.from({ length: 11 }, (_, i) => `<path d="M${8 * i - 40} 53l2 49" stroke="${i % 2 ? '#ad2734' : '#8c182b'}" stroke-width="6" stroke-linecap="round"/>`).join('')}
    <path d="M-42 53H42M-41 98H44" stroke="#ef8463" opacity=".57" stroke-width="2" stroke-dasharray="4 3"/>
  </g>`
}

const hymnal = `<g transform="translate(54 83) rotate(-13 64 65)">
  <rect x="4" y="9" width="140" height="158" rx="7" fill="#251018" opacity=".67"/>
  <rect width="132" height="160" rx="6" fill="#102622"/>
  <path fill="#d7b478" d="M12 141H130V153H12Z"/>
  <path stroke="#835331" d="M36 145H129M20 149H102"/>
  <rect width="135" height="142" rx="5" fill="#284a40" stroke="#101e21" stroke-width="4"/>
  <path fill="none" stroke="#b28b4d" stroke-width="2" d="M22 9H126V133H22Z M12 0V143"/>
  <path stroke="#c9b77c" fill="none" d="M26 31V14H55M118 105V126H91M17 4V61M18 85V130"/>
  <path fill="#ceab63" d="M70 36H78V58H95V65H78V106H70V65H52V58H70Z"/>
  <path stroke="#eace89" d="M72 37V58H55M72 66V99"/>
</g>`

export function organMittens(seen, play) {
  return `<svg class="organ-mittens${seen ? (play ? ' inspected playing' : ' inspected') : ''}" viewBox="0 0 560 252" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    ${definitions}
    <rect width="560" height="252" fill="#402021" rx="4"/>
    <g clip-path="url(#loft-print)">
      <g class="lowest-manual">
        <g transform="rotate(-4 280 126) translate(0 20)">
          <rect x="140" width="460" height="185" fill="url(#loft-keys)"/>
          <path fill="#542c22" d="M-15 0H138V189H-15Z"/>
          <path stroke="#a26039" fill="none" stroke-width="3" d="M0 12H122V176H0M134 0V183"/>
          <path fill="#24171a" d="M-14 24H110V150H-14Z"/>
          <path fill="#a88753" d="M8 45H84V72H8Z"/>
          <path fill="#5c4227" d="M20 49H24V68H20ZM67 49H71V68H67Z"/>
          <path fill="#53413c" opacity=".55" d="M140 0H186V184H140Z"/>
          <path stroke="#b67337" stroke-width="3" d="M-12-5H580M-10 203H580M-10 208H580"/>
        </g>
        ${glove('translate(176 117) rotate(8)', seen ? darn : '')}
        ${glove('translate(383 124) rotate(-11) scale(-1 1)', seen ? hole : '')}
        ${hymnal}
      </g>
      <rect width="560" height="252" fill="url(#loft-falloff)"/>
    </g>
  </svg>`
}
