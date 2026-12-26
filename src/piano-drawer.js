import { filmGrain } from './film-grain.js'

// Leave the keyboard unmarked until each of Ida’s clues has been read.
const blackKeys = [0, 1, 3, 4, 6, 7, 8, 10, 11].map((i) =>
  `<g transform="translate(${50 + i * 40} 10)">
    <path d="M0 0H25L28 56H4Z" fill="#3e251d" opacity=".48"/>
    <path d="M0 0H20V50L18 53H2L0 50Z" fill="#110f13"/>
    <path d="M2 1H17L18 43L15 46H3Z" fill="url(#piano-ebony)"/>
    <path d="M2 2L3 44H15" stroke="#9d7953" fill="none"/>
  </g>`,
).join('')

function keyboard(known) {
  return Array.from({ length: 13 }, (_, i) => {
    const mark = [3, 5, 7].indexOf(i)
    const worn = mark >= 0 && known[mark]
    const wear = ['rotate(-12 19 62)', 'translate(37 8) scale(-.89 .9)', 'translate(4 -2) rotate(22 19 62) scale(.8 1)'][mark]
    return `<g transform="translate(${20 + 40 * i} 12)">
      <g class="piano-key key-${i}">
        <rect width="38.5" height="88" rx="2" fill="#8c6544"/>
        <rect width="38.5" height="77" rx="2" fill="url(#piano-bone)"/>
        <path d="M3 75H35M5 20V42" stroke="#fff5cc" opacity=".72"/>
        ${worn ? `<g class="ivory-wear" transform="${wear}">
          <path d="M8 70Q4 58 14 54Q29 48 31 59L27 69L19 67L13 72Z" fill="#c79a62"/>
          <path d="M11 67Q8 62 15 57Q22 52 28 59L24 65L20 63L16 68Z" fill="#865235"/>
          <path d="M15 62L24 58M16 66L19 62" stroke="#eabf88"/></g>` : ''}
      </g>
    </g>`
  }).join('') + blackKeys
}

// Match the clipped edges, steamer and two paper colours of the inventory pair.
const stub = (color, x, y, tilt) => `<g transform="translate(${x} ${y}) rotate(${tilt})">
  <path d="M3 5H181V75H3Z" opacity=".54" fill="#190f11"/>
  <path d="M0 0H178V28a7 7 0 0 0 0 14V70H0V42a7 7 0 0 0 0-14Z" fill="${color}" stroke="#3f3021" stroke-width="2"/>
  <path d="M11 6H166V64H11ZM16 10H119M16 58H119" stroke="#654b34" fill="none"/>
  <path d="M128 0V70" stroke="#5c493a" stroke-width="2" stroke-dasharray="4 3"/>
  <g fill="#243942">
    <path d="M18 33H68L59 44H25ZM29 24H55V31H29ZM34 16H40V23H34Z"/>
    <path d="M17 48Q24 44 30 48T43 48T56 48T69 48" fill="none" stroke="#243942" stroke-width="2"/>
    <path d="M141 17V51M145 17V51M153 17V51M157 17V51" stroke="#614c36" stroke-width="2"/>
    <text x="73" y="40" font-family="Georgia,serif" font-size="19" font-weight="bold">23:40</text>
  </g>
</g>`

const contents = `<g class="ferry-stubs">
  <path fill="#0e0c11" d="M41 106H519V233H41Z"/>
  <path fill="#543021" d="M54 121H506L512 234H48Z"/>
  <path fill="#170e12" opacity=".55" d="M68 145L335 121L413 189L286 231L71 223Z"/>
  <g transform="translate(336 121) rotate(6)">
    <path d="M0 0H145V75L129 92H0Z" fill="#e9d6b4"/>
    <path d="M145 75L126 72L129 92Z" fill="#ac916b"/>
    <path d="M10 47L144 45" stroke="#a3987d"/>
    <path d="M33 21q14-14 8 2t16-5q-6 11 17 1t7 3M22 34q15-8 12 0l20-5q-2 8 8 4t18-2l34 2M25 60q1-14 7 2t12-4l27 1q8-6 10 2t11-1l24-2M66 74q19-17 13-3t22-4" fill="none" stroke="#595348" stroke-width="2"/>
  </g>
  ${stub('#d4a769', 72, 146, -7)}
  ${stub('#95c6bb', 164, 131, 5)}
  <rect x="46" y="109" width="468" height="43" fill="url(#piano-shadow)"/>
</g>`

export function pianoDrawer(known, solved, play) {
  const playing = solved && play
  return `<svg class="piano-drawer${playing ? ' playing' : ''}" viewBox="0 0 560 254" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${filmGrain('piano-grain')}
      <radialGradient id="piano-walnut" cx=".24" cy=".15" r=".89">
        <stop stop-color="#995336"/><stop offset=".67" stop-color="#582a1c"/><stop offset="1" stop-color="#201519"/>
      </radialGradient>
      <linearGradient id="piano-bone" x2="0" y2="1">
        <stop stop-color="#744d36"/><stop offset=".34" stop-color="#dcc098"/><stop offset="1" stop-color="#faeac4"/>
      </linearGradient>
      <linearGradient id="piano-ebony">
        <stop stop-color="#715241"/><stop offset=".22" stop-color="#312522"/><stop offset="1" stop-color="#1b1519"/>
      </linearGradient>
      <linearGradient id="piano-shadow" x2="0" y2="1">
        <stop stop-color="#0b070a" stop-opacity=".88"/><stop offset="1" stop-color="#0b070a" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="560" height="254" rx="4" fill="url(#piano-walnut)"/>
    ${solved ? contents : ''}
    <g class="piano-front"${solved ? ' transform="translate(0 105)"' : ''}>
      <rect x="40" y="115" width="480" height="126" rx="5" fill="url(#piano-walnut)" stroke="#180e0f" stroke-width="5"/>
      <path d="M48 123H512V233H48ZM52 129H508V229H52Z" stroke="#c18b4d" fill="none"/>
      <path d="M55 168Q80 137 158 158T319 175T505 150M55 163Q80 132 160 154T319 170T506 146M66 218Q156 175 217 208T444 211" stroke="#291717" stroke-width="2" opacity=".35" fill="none"/>
      <path d="M189 177H371M207 183H353" stroke="#c28b4e" stroke-width="2"/>
      <ellipse cx="280" cy="183" rx="43" ry="26" fill="#261817" stroke="#c18b4d" stroke-width="3"/>
      <path d="M248 183L270 176L280 163L290 176L312 183L290 189L280 203L270 189Z" fill="#e1b479"/>
      <path d="M262 183L280 177L298 183L280 189Z" fill="#814527"/>
      <circle cx="280" cy="183" r="3" fill="#ffe6ae"/>
    </g>
    <path d="M17 9H543V111H17Z" fill="#271a1b"/>
    ${keyboard(known)}
    <path d="M8 11H552M15 112H545" stroke="#b97645" stroke-width="3"/>
    <rect width="560" height="254" fill="url(#piano-grain)" opacity=".095"/>
    <rect x="2" y="2" width="556" height="250" fill="none" stroke="#27171a" stroke-width="5"/>
  </svg>`
}
