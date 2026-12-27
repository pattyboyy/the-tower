// Two pieces of the same card, cut through the reinforced eye. Both
// clips use one outline so the fibres and the ink meet at the tear.
const tear = 'M110 108l19 -2 8 4 19 -7 9 4 16 -3 4 4 18 -2 13 4 28 -6 10 4 5 -3 14 3 21 -4 7 3 15 -4 6 3 12 -1 15 5 9 -6 25 2 5 -4 18 5 11 -4 17 2 12 -3 4 6 39 -4H538'

const cardStock = `
      <linearGradient id="claim-stock" x2=".85" y2=".66">
        <stop stop-color="#b37443"/><stop offset=".32" stop-color="#f2ce90"/><stop offset=".68" stop-color="#e1b274"/><stop offset="1" stop-color="#c38b56"/>
      </linearGradient>
      <linearGradient id="claim-brass" x2=".3" y2="1">
        <stop stop-color="#ffdf9d"/><stop offset=".51" stop-color="#ac682f"/><stop offset="1" stop-color="#e4ae62"/>
      </linearGradient>
      <filter id="claim-grain"><feTurbulence baseFrequency=".61" numOctaves="3" stitchTiles="stitch"/></filter>
      <clipPath id="claim-width"><rect x="132" width="368" height="198"/></clipPath>
      <clipPath id="claim-base"><path d="${tear}V203H110Z"/></clipPath>`

function half(top, matched = false) {
  return `
    <g clip-path="url(#claim-${top ? 'top' : 'base'})">
      <path d="M132 71L185 30H500V178H185L132 137Z" fill="#432921" stroke="#2c180e" stroke-width="5"/>
      <path d="M132 68L185 27H500V175H185L132 134Z" fill="url(#claim-stock)" stroke="#edc081" stroke-width="2"/>
      <path d="M144 73L188 37H490V165H188L144 129Z" fill="none" stroke="#81422e" stroke-width="2"/>
      <path d="M207 41V160M213 41V160M224 68H477M224 127H477" fill="none" stroke="#6f402b" stroke-width="1.4"/>
      <path d="M182 103L145 69M187 112L177 165M320 35L287 166" stroke="#fce4a2" opacity=".29"/>
      <g transform="translate(176 105)">
        <circle r="24" fill="#6a341b" stroke="#ffd68e" stroke-width="2"/>
        <circle r="20" fill="url(#claim-brass)"/>
        <circle r="12" fill="#24181b" stroke="#502817" stroke-width="3"/>
      </g>
      <g transform="translate(446 139) rotate(-19)" stroke="#97372a" opacity=".62" fill="none">
        <circle r="28" stroke-width="3"/><circle r="22" stroke-width="1.4"/>
        <path d="M-24 0H24M-33 -6H33M-33 6H33M-13 12H13M-13 -12H13" stroke-width="2"/>
      </g>
      <text x="351" y="60" font-family="Georgia, serif" font-size="19" font-weight="bold"
        fill="#612e1e" text-anchor="middle" letter-spacing="3">LEFT LUGGAGE</text>
      ${matched ? `<g class="claim-ink" fill="#35201b" font-family="Georgia, serif" font-weight="bold">
        <text x="348" y="116" font-size="50" letter-spacing="2" text-anchor="middle">A. VALE</text>
        <text x="226" y="152" font-size="17" letter-spacing=".6">TO BE CALLED FOR</text>
      </g>` : `<path d="M232 83H423M232 93H373M232 118H397M232 143H316" stroke="#885533" stroke-width="3" opacity=".55"/>`}
      <rect x="130" y="26" width="372" height="151" filter="url(#claim-grain)" opacity=".23"/>
      <path clip-path="url(#claim-width)" d="${tear}" stroke="${top ? '#693a26' : '#ffe4b0'}" stroke-width="${matched ? 1.05 : 3.5}" fill="none"/>
    </g>`
}

export function bedTag() {
  return `<defs>${cardStock}</defs>${half(false)}`
}

export function claimTicket(matched, companion, animate) {
  return `<svg class="claim-ticket${matched && animate ? ' fitting' : ''}" viewBox="0 0 540 210" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${cardStock}
      <path id="claim-loop" d="M175 99C148 78 95 75 85 95C82 105 118 122 173 99" fill="none"/>
      <clipPath id="claim-top"><path d="${tear}V0H110Z"/></clipPath>
    </defs>
    <rect x="2" y="2" width="536" height="206" rx="6" fill="#412820" stroke="#a47446" stroke-width="2"/>
    <rect x="10" y="10" width="520" height="190" rx="4" fill="#38241f" stroke="#b38257" stroke-width="1.8" stroke-dasharray="6 5"/>
    <rect x="4" y="4" width="532" height="202" filter="url(#claim-grain)" opacity=".21"/>
    <path d="M22 16H100V194H22Z" fill="#251716"/>
    <path d="M34 16V192M88 16V192" stroke="#805035" stroke-width="2"/>
    <rect x="31" y="44" width="60" height="115" rx="22" stroke="#59351b" stroke-width="17" fill="none"/>
    <rect x="31" y="44" width="60" height="115" rx="22" stroke="url(#claim-brass)" stroke-width="12" fill="none"/>
    <path d="M21 19H101V46Q61 61 21 46ZM21 190H101V157Q61 142 21 157Z" fill="#603822" stroke="#9a643c" stroke-width="2"/>
    ${[34, 173].map(y => `<g transform="translate(61 ${y})">
      <circle r="11" fill="#281713"/><circle r="9" fill="url(#claim-brass)"/>
      <path d="M-5 3L5 -3" stroke="#492921" stroke-width="3"/>
    </g>`).join('')}
    <g transform="rotate(-2 270 104) translate(0 -5)">
      ${half(true, matched)}
      ${matched || companion ? `<g class="claim-other" transform="${matched ? 'translate(0 0)' : 'translate(9 13) rotate(1 315 110)'}">${half(false, matched)}</g>` : ''}
      <use href="#claim-loop" stroke="#321c15" stroke-width="10"/>
      <use href="#claim-loop" stroke="#bd7f52" stroke-width="5"/>
      <use href="#claim-loop" stroke="#f6ce89" stroke-width="2.4" stroke-dasharray="3 4"/>
    </g>
  </svg>`
}
