import { writeNapkin } from './ida-note.js'

// The plate in the room and this closer view share every pen stroke.
// Keep the stave, the red initial and the writing out of the folded state.
function ink() {
  let marks = ''
  const pen = colour => (radius, x, y, ...curves) => {
    const d = curves.map(segment => 'Q' + segment.join(' ')).join('')
    marks += `<path d="M${x} ${y}${d}" stroke="${colour}" stroke-width="${radius * 2}"/>`
  }
  writeNapkin(pen('#391c22'), pen('#ad3022'))
  return `<g class="dinner-ink" fill="none" stroke-linecap="round" transform="scale(10)">${marks}</g>`
}

const tissue = `
  <path d="M-4 2L86 -5L140 0L214 -4L278 -2L284 130L277 142L214 139L139 144L-5 138L1 104L-2 46Z" fill="#ffebc1" stroke="#9f6636" stroke-width="2"/>
  <path d="M-2 4L139 1L139 143L-4 138L1 106Z" fill="url(#tea-paper)"/>
  <path d="M140 1L272 -1L283 132L207 138L142 143Z" fill="url(#tea-weft)"/>
  <path d="M139 1L137 84L139 143" fill="none" stroke="#aa6b37" opacity=".36" stroke-width="3"/>
  <path d="M142 1L140 86L143 143" fill="none" stroke="#fff7d6" stroke-width="3"/>
  <path d="M4 8L135 5L265 6M4 8L3 72L4 132L140 137L275 132L272 8" fill="none" stroke="#bd7f4a" stroke-width="2" opacity=".68" stroke-dasharray="2 4"/>
  <path d="M266 139L282 129L268 123Z" fill="#c49b66"/>`

const reverse = `
  <path d="M140 0L139 144L-4 138L2 57L-4 1L87 -4Z" fill="url(#tea-paper)" stroke="#b97f50" stroke-width="2"/>
  <path d="M140 0L139 144L-4 138L2 57L-4 1L87 -4Z" fill="url(#tea-weft)"/>
  <path d="M6 8L133 6V136L4 130Z" fill="none" stroke="#bb8356" stroke-width="2" stroke-dasharray="2 4"/>
  <path d="M43 12C116 -8 135 84 79 103C24 125 -9 50 32 19" fill="none" stroke="#a55824" opacity=".42" stroke-width="4"/>
  <path d="M101 19Q151 86 76 103Q36 111 21 80" fill="none" stroke="#8e4b21" opacity=".52" stroke-width="2"/>
  <path d="M130 5L142 1L140 21Z" fill="#fff7d7"/>
  <circle cx="94" cy="111" r="4" fill="#b97948"/><circle cx="104" cy="119" r="2" fill="#ac714b"/>`

function napkin(read) {
  return `<g transform="translate(176 57) rotate(-6 140 70)">
    <g class="dinner-draw">${read ? `
      <g clip-path="url(#tea-left)"><g transform="translate(5 9)" opacity=".47"><path d="M-1 1H279V141H-1Z" fill="#2f1311"/></g><use href="#tea-face"/></g>
      <g class="dinner-leaf" clip-path="url(#tea-right)"><use href="#tea-face"/></g>` : ''}
      <g class="dinner-back">${reverse}</g>
    </g>
  </g>`
}

// A blue glaze inside the cup. The cold milk at the near setting
// catches a wrinkled reflection instead of the light in the steam.
function cup(hot) {
  return `<g transform="${hot ? 'translate(128 84)' : 'translate(60 147) scale(.76)'}">
    <ellipse cx="7" cy="39" rx="58" ry="19" fill="#31131a" opacity=".62"/>
    <path d="M-37 4C-83 -17 -74 51 -31 27" stroke="#6f3527" stroke-width="17" fill="none"/>
    <path d="M-37 1C-80 -15 -71 49 -31 24" stroke="#ffdf98" stroke-width="10" fill="none"/>
    <path d="M-45 0Q-40 45 -21 45Q3 53 23 44Q41 40 45 0Z" fill="url(#tea-body)" stroke="#622828" stroke-width="2"/>
    <path d="M-40 18Q-1 46 41 17L39 24Q-2 51 -39 23Z" fill="#215769"/>
    <path d="M-26 32Q0 45 30 31" fill="none" stroke="#b55932" stroke-width="2"/>
    <path d="M-33 14L-30 20M-29 26L-27 30" stroke="#fff5d8" opacity=".8" stroke-width="3" stroke-linecap="round"/>
    <ellipse rx="46" ry="23" fill="#ffdf98" stroke="#643025" stroke-width="2"/>
    <ellipse rx="42" ry="20" fill="#1e4050"/>
    <path d="M-41 1Q-36 -18 4 -15Q28 -14 41 2Q33 20 -2 20Q-36 19 -41 1" fill="#317184"/>
    <ellipse cy="5" rx="38" ry="14" fill="${hot ? '#482122' : '#d18f57'}"/>
    ${hot ? `
      <path d="M-32 6C-24 -6 9 -8 24 0C-6 -3 -27 4 -14 10Z" fill="#c36b3a"/>
      <path d="M6 13Q27 14 33 4M-29 8L-25 9" stroke="#f6bc6b" fill="none" stroke-width="2"/>
      <g class="dinner-steam" stroke="#ffe9bf" fill="none" stroke-linecap="round">
        <path d="M-8 3C-49 -35 21 -29 -11 -65" stroke-width="7" opacity=".38"/>
        <path d="M2 -9C-35 -33 22 -37 0 -70" stroke-width="3" opacity=".52"/>
        <path d="M14 -4Q-3 -14 17 -32Q29 -43 16 -52" stroke-width="4" opacity=".58"/>
      </g>` : `
      <path d="M-35 4Q-20 -12 13 -7L34 2L29 10L17 11L6 18L-17 14L-31 8Z" fill="#ffe1a2"/>
      <path d="M-30 3L-19 2L-14 7L-11 3L9 7L24 1M0 15L8 9L19 11" stroke="#dba264" stroke-width="2" fill="none"/>`}
    <path d="M-39 11Q-2 34 36 13" stroke="#fff4ca" stroke-width="2" fill="none"/>
    <path d="M-40 -6Q-25 -24 8 -21" stroke="#fff4ca" stroke-width="3" fill="none"/>
  </g>`
}


export function dinnerNote(read, animate) {
  return `<svg class="dinner-note${read ? ' open' : ''}${read && animate ? ' playing' : ''}" viewBox="0 0 476 226" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="tea-body">
        <stop stop-color="#873927"/><stop offset=".23" stop-color="#f3ac63"/>
        <stop offset=".42" stop-color="#ffe2a1"/><stop offset=".76" stop-color="#c17543"/><stop offset="1" stop-color="#843c30"/>
      </linearGradient>
      <linearGradient id="tea-paper" x2="1" y2=".14">
        <stop stop-color="#d9a26a"/><stop offset=".08" stop-color="#f9d6a0"/>
        <stop offset=".7" stop-color="#fff0c9"/><stop offset="1" stop-color="#dcb476"/>
      </linearGradient>
      <radialGradient id="tea-light">
        <stop stop-color="#b76a36"/><stop offset=".62" stop-color="#8a4027"/><stop offset="1" stop-color="#703121" stop-opacity="0"/>
      </radialGradient>
      <pattern id="tea-grain" patternUnits="userSpaceOnUse" width="131" height="23" patternTransform="rotate(-6)">
        <path d="M0 7C38 8 56 1 89 5L131 7M0 16Q59 10 131 16M11 18Q52 12 97 17" stroke="#502429" stroke-width="2" fill="none"/>
        <path d="M45 9L78 8M88 9L123 10M9 15L44 13" stroke="#ffc673" stroke-width="2"/>
      </pattern>
      <pattern id="tea-weft" patternUnits="userSpaceOnUse" width="5" height="7">
        <path d="M0 3L5 4M2 6V0" fill="none" stroke="#965431" stroke-width=".55" opacity=".38"/>
      </pattern>
      ${read ? `
        <clipPath id="tea-left"><path d="M-12 -10H140V157H-12Z"/></clipPath>
        <clipPath id="tea-right"><path d="M140 -10H295V157H140Z"/></clipPath>
        <g id="tea-face"><path d="M2 4L280 2L290 140L260 148L145 151L1 144Z" fill="#30151b" opacity=".65"/>${tissue}${ink()}</g>` : ''}
    </defs>
    <ellipse cx="231" cy="131" rx="235" ry="95" fill="url(#tea-light)"/>
    <ellipse cx="231" cy="131" rx="179" ry="69" fill="url(#tea-grain)" opacity=".2"/>
    <g class="dinner-setting">
      <path d="M36 157Q47 193 95 184L162 179M96 192L155 186" fill="none" stroke="#613020" stroke-width="2" opacity=".47"/>
      ${napkin(read)}
      <g transform="translate(128 163) rotate(-15) scale(1 .68)">
        <circle r="23" fill="#803521"/><circle cy="-5" r="22" fill="#fbda8e"/>
        <circle cy="-5" r="18" fill="#da822d"/>
        <path d="M-18 -5H18M0 -23V13M-13 -18L13 8M-13 8L13 -18" stroke="#ffe696" stroke-width="2"/>
        <circle cy="-5" r="4" fill="#ffe696"/>
      </g>
      ${cup(true)}
      ${cup(false)}
    </g>
  </svg>`
}
