import { filmGrain } from './film-grain.js'

// Clippings in the conversation log. Only the current passage owns an
// illustration. The text and the choice of envelope come from the story.
const postage = `<g transform="translate(324 12) rotate(4)">
  <rect width="57" height="66" fill="#f9edca" stroke="#f9edca" stroke-width="4" stroke-dasharray="3 3"/>
  <path fill="#236064" d="M3 3H54V63H3Z"/>
  <path fill="#e4ce90" d="M6 31L27 14L51 22L27 19ZM21 48L25 20H31L35 48ZM22 20V14L28 9L34 14V20Z"/>
  <path fill="#103d47" d="M28 23H31L34 46H28ZM25 15H31V18H25ZM10 50L20 42L33 43L47 53Z"/>
  <path fill="none" stroke="#e5d49f" d="M6 6H51V60H6ZM8 46L17 45M39 46H49M9 49H24M33 51H48M12 54H34M27 57H43"/>
</g>
<g fill="none" stroke="#2c3736" opacity=".71">
  <circle cx="310" cy="53" r="31" stroke-width="2.4"/>
  <circle cx="310" cy="53" r="25" stroke-dasharray="2 4" stroke-width="4"/>
  <path d="M288 44H332M288 63H332M336 41q14 -9 30 1t34 0M340 50q14 -9 30 1t34 0M338 59q14 -9 30 1t34 0" stroke-width="2"/>
</g>`

function bundle(tied) {
  const edges = Array.from({ length: 10 }, (_, i) =>
    `<path class="post-edge" transform="translate(${6 * Math.sin(i * 1.7)} ${19 - i * 1.65}) rotate(${4 * Math.cos(2 * i)} 200 106)"
      fill="url(#post-stock)" stroke="#644831" stroke-width="1.7" d="M1 0L396 -1L399 203L0 206Z"/>`).join('')
  return `<g transform="translate(${tied ? 116 : -97} 26) rotate(${tied ? -4 : -12} 199 100)">
    ${edges}
    <path fill="url(#post-stock)" stroke="#937556" d="M0 0L396 2L398 200L3 202Z"/>
    <path fill="url(#post-grain)" opacity=".12" d="M0 0H396V200H0Z"/>
    ${postage}
    <g transform="rotate(-2 190 100)" fill="#422d25" font-family="Alegreya,serif" font-style="italic" font-size="26">
      <text x="132" y="95">The Night Porter,</text>
      <text x="162" y="126">by the side door</text>
      <path stroke="#57402c" fill="none" d="M135 132Q222 128 308 133"/>
    </g>
    <g transform="translate(172 164) rotate(-7)" fill="#9d3822">
      <rect width="202" height="30" stroke="#9d3822" fill="none" stroke-width="2.4"/>
      <text x="101" y="22" text-anchor="middle" font-size="20" font-weight="700" textLength="186" lengthAdjust="spacingAndGlyphs">NOT AT THIS DOOR</text>
    </g>
    ${tied ? `<g fill="none" stroke-linecap="round">
      <path id="post-knot" d="M86 -6Q82 91 91 220M94 -6L91 220M-5 57L401 51M91 58C29 41 27 99 90 59C149 7 165 72 89 58Q65 127 19 135M93 59Q145 93 96 154"/>
      <use href="#post-knot" y="3" stroke="#482115" stroke-width="6" opacity=".45"/>
      <use href="#post-knot" stroke="#982e1a" stroke-width="5"/>
      <use href="#post-knot" stroke="#f49360" stroke-width="1.8" stroke-dasharray="2 4"/>
    </g>` : ''}
  </g>`
}

// Break each line where the nib leaves the page. These are pen strokes,
// never an extra transcription of what the porter has read.
function cursive(count) {
  return Array.from({ length: count }, (_, i) => {
    let d = ''
    const length = i === count - 1 ? 12 : 23 + (i * 5 % 6)
    for (let j = 0; j < length; j++) {
      const n = 7 * i + 13 * j + i * j
      if ((n * 11 + i) % 17 < 3 || (j + i) % 9 === 2) continue
      d += `M${26 + 12 * j} ${34 + 18 * i + Math.round(1.4 * Math.sin(n * 0.53))}q${5 + n % 6} -${n % 5 === 0 ? 21 : 6 + n % 6} 5 -2t8 -${n % 3 + 1}`
    }
    return `<path d="${d}"/>`
  }).join('')
}

function sheet(beat) {
  const blank = beat === 'first'
  const dots = [[47, 36], [58, 62], [84, 121], [46, 183]]
  const ink = blank
    ? dots.map(([x, y], i) => `<path class="nib" transform="translate(${x} ${y}) rotate(${i * 27})" fill="#192431" d="M-4 0Q-3 -5 2 -3L8 -6L3 1Q-1 6 -4 0"/>`).join('')
    : `<g class="handwriting" stroke="#283740" stroke-linecap="round" stroke-width="1.85" fill="none">${cursive(beat === 'middle' ? 5 : 11)}</g>`
  return `<g transform="translate(213 4) rotate(5 200 110)">
    <g class="post-sheet">
      <path fill="#110f0b" opacity=".46" d="M-4 11L393 3L397 253L-9 249Z"/>
      <path fill="url(#post-stock)" stroke="#e2d0a9" d="M0 0L388 2L390 81L388 159L391 240L2 241L0 161L2 79Z"/>
      <path fill="url(#post-fold)" d="M0 0H388V240H2Z"/>
      <path stroke="#fff4d0" d="M2 81L389 82M1 160L388 160"/>
      ${ink}
      <path fill="url(#post-grain)" opacity=".12" d="M0 0H388V240H2Z"/>
    </g>
  </g>`
}

export function returnedPost(beat, reduced) {
  if (!['stack', 'first', 'middle', 'notyet', 'last', 'again'].includes(beat)) return ''
  const tied = beat === 'stack'
  const sealed = beat === 'notyet'
  const animate = !reduced && !tied && !sealed && beat !== 'again'
  return `<svg aria-hidden="true" focusable="false" class="returned-post${animate ? ' opening' : ''}" viewBox="0 0 630 276">
    <defs>
      ${filmGrain('post-grain')}
      <linearGradient id="post-stock" x2=".91" y2=".4">
        <stop stop-color="#b8986f"/><stop offset=".15" stop-color="#edd7a7"/>
        <stop offset=".68" stop-color="#f5e1b9"/><stop offset="1" stop-color="#c7ad85"/>
      </linearGradient>
      <linearGradient id="post-fold" x2="0" y2="1">
        <stop stop-color="#fff5ce" stop-opacity=".18"/><stop offset=".333" stop-color="#705039" stop-opacity=".27"/>
        <stop offset=".34" stop-color="#fff7da" stop-opacity=".48"/><stop offset=".656" stop-color="#fff7da" stop-opacity="0"/>
        <stop offset=".67" stop-color="#775033" stop-opacity=".23"/><stop offset="1" stop-color="#fff8dc" stop-opacity=".25"/>
      </linearGradient>
    </defs>
    ${bundle(tied)}
    ${sealed ? `<g transform="translate(207 20) rotate(4 190 102)">
      <rect width="396" height="212" fill="url(#post-stock)"/>
      <path fill="#ac8d69" d="M0 0H396L202 132Z"/>
      <path stroke="#866043" stroke-width="2" fill="url(#post-stock)" d="M0 211L183 74H211L396 212M0 0L186 118Q200 128 217 117L396 0"/>
      <rect width="396" height="212" fill="url(#post-grain)" opacity=".12"/>
    </g>` : tied ? '' : sheet(beat)}
  </svg>`
}
