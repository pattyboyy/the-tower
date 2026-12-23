import { write } from './handwriting.js'

// A close look under the lamp. The list turns at the clip. Only the
// examples already on this page of the conversation are transcribed.
function entries(list) {
  const rows = list
    ? [['8D', 'two, arguing, Fridays.'], ['8F', 'dog, claws.'], ['4A', 'piano practice, scales only.']]
    : [['8C', 'slippers.'], ['8E', 'heels, late.'], ['4C', 'child, Saturdays.']]
  return rows.map(([flat, gait], i) => {
    const wide = i === 1
    const y = 162 + i * 37
    const width = Math.min(235, gait.length * (wide ? 13 : 10))
    return `<g stroke="${wide ? '#604039' : '#263e4c'}" stroke-width="${wide ? 2.25 : 1.82}" transform="translate(0 ${y}) skewX(${wide ? 9 : -4})">
      ${write(flat, 96, 0, 36, 1.02)}
      ${write(gait, 160, 0, width, wide ? 1.16 : 1.02)}
    </g>`
  }).join('')
}

const inks = `
  <defs>
    <radialGradient id="cue-pool" cx=".46" cy=".29" r=".67">
      <stop stop-color="#d4904a"/><stop offset=".69" stop-color="#5d3826"/><stop offset="1" stop-color="#1e1b19"/>
    </radialGradient>
    <linearGradient id="cue-stock" x1=".15" x2=".8" y2="1">
      <stop stop-color="#d8b783"/><stop offset=".18" stop-color="#fff0c5"/><stop offset=".5" stop-color="#f6dfae"/>
      <stop offset=".73" stop-color="#ebce98"/><stop offset="1" stop-color="#b69261"/>
    </linearGradient>
    <linearGradient id="cue-steel" x2=".03" y2="1">
      <stop stop-color="#42362a"/><stop offset=".18" stop-color="#baa072"/><stop offset=".23" stop-color="#fff5ca"/>
      <stop offset=".35" stop-color="#a8997b"/><stop offset=".65" stop-color="#47453c"/><stop offset=".86" stop-color="#222423"/>
      <stop offset=".91" stop-color="#bb9c63"/><stop offset="1" stop-color="#50412b"/>
    </linearGradient>
    <linearGradient id="cue-lead">
      <stop stop-color="#681d1d"/><stop offset=".26" stop-color="#b92b1a"/><stop offset=".29" stop-color="#ffb173"/>
      <stop offset=".39" stop-color="#f65330"/><stop offset=".74" stop-color="#be2318"/><stop offset=".76" stop-color="#8c2117"/><stop offset="1" stop-color="#591719"/>
    </linearGradient>
    <pattern id="cue-speck" width="43" height="29" patternTransform="rotate(21) scale(.65)" patternUnits="userSpaceOnUse">
      <path stroke="#fff7de" opacity=".42" d="M6 4h3M17 26h1M34 2h3M9 21h2M17 17h1M25 10h3M41 27h1M3 14h2M29 22h2"/>
      <path stroke="#4f291b" opacity=".39" d="M5 2h2M12 19h1M13 8h3M22 25h3M29 7h2M39 2h1M39 19h2M33 15h2M8 27h3"/>
    </pattern>
  </defs>`

const desk = `
  <rect width="560" height="266" rx="5" fill="url(#cue-pool)"/>
  <path stroke="#ac7051" opacity=".4" d="M5 49L558 24M2 53L233 43M528 71L557 68M3 241L551 213M0 189L558 163M4 195L144 188M5 82L552 51"/>
  <path fill="#16191a" d="M0 29L166 52L146 266H0Z"/>
  <path fill="#24504d" d="M0 21L163 42L140 266H0Z"/>
  <path fill="none" stroke="#c39759" stroke-width="2" d="M0 30L151 50L132 259L0 242M2 35L145 55L125 254L0 237"/>
`

const board = `
  <path fill="#281c14" d="M46 21L503 8L510 266H43Z"/>
  <path fill="#83472b" stroke="#c2884a" stroke-width="2" d="M46 15H479Q488 15 488 26V270H38V23Q38 15 46 15Z"/>
  <path fill="#3b281f" d="M46 31H482V268H47Z"/>
  <path fill="#ba8d56" d="M53 38L460 16L481 262H52Z"/>
  <path fill="#e4c390" d="M52 11L464 34L455 269H46Z"/>
  <path fill="#764e32" d="M57 49L471 20L477 266H66Z"/>
  <path fill="url(#cue-stock)" d="M62 28Q85 24 109 30L211 26L218 29L221 26L469 30L464 196L467 204L466 305H61Z"/>
  <path fill="none" stroke="#9c5639" opacity=".24" d="M73 49L74 218M456 128L456 199M458 217L453 234M102 37L186 35M81 42L153 40"/>
  <path fill="#cc9555" opacity=".17" d="M68 261L462 164L466 172L67 266Z"/>
  <path stroke="#815e4a" stroke-width="1.1" opacity=".67" d="M73 114H454M73 119H454M73 130H454M73 169H454M73 206H454M73 243H454"/>
  <path stroke="#ba5035" opacity=".56" d="M145 121L144 282M149 121L148 282"/>
  <g transform="rotate(-9 103 66)" fill="#a23f2d" opacity=".91">
    <circle cx="103" cy="67" r="24" fill="none" stroke="#a23f2d" stroke-width="2.6" stroke-dasharray="62 3 21 1 47 2"/>
    <circle cx="103" cy="67" r="19.5" stroke="#a23f2d" fill="none"/>
    <text x="103" y="79" text-anchor="middle" font-family="Georgia,serif" font-size="34" font-weight="bold">8</text>
  </g>`

const clip = `
  <path fill="#54280e" opacity=".33" d="M185 40L192 65L340 62L334 32Z"/>
  <rect x="183" y="26" width="148" height="31" rx="6" fill="url(#cue-steel)" stroke="#372c20" stroke-width="2"/>
  <path fill="url(#cue-steel)" stroke="#463c2c" stroke-width="2" fill-rule="evenodd" d="M214 44L221 13Q224 5 240 5H276Q289 6 292 16L300 44ZM239 29H276V16H239Z"/>
  <path fill="none" stroke="#ffeac0" stroke-width="1.7" d="M186 34H213M301 34H326M223 13Q228 6 244 7H277M239 29H276M187 54H324"/>
  <path stroke="#211e1a" stroke-width="3.5" d="M197 38H207M308 38H318"/>`

// Hang the cord from a rivet. The sharpened end and ferrule turn as one.
const pencil = `
  <circle cx="477" cy="32" r="7" fill="#251f17" stroke="#e6ae67" stroke-width="2"/>
  <path fill="none" stroke="#ddb57f" stroke-width="2.6" d="M477 31C481 13 535 13 524 61Q521 78 514 80"/>
  <g transform="translate(514 80)">
    <g class="cue-pencil">
      <path fill="#190f0b" opacity=".55" d="M-4 3H14L11 125L1 159L-5 127Z"/>
      <path fill="url(#cue-lead)" d="M-9 -5H9V123L1 138L-9 123Z"/>
      <path fill="#fed397" d="M-9 121L-5 125L1 119L5 123L9 121L1 154L-2 151Z"/>
      <path fill="#a8603b" d="M5 123L9 121L1 154Z"/>
      <path fill="#b6281e" d="M-3 145H3L0 156Z"/>
      <path fill="url(#cue-steel)" d="M-10 2H10V23H-10Z"/>
      <path stroke="#edba6c" stroke-width="2" d="M-10 6H10M-10 17H10M-8 27H8"/>
      <path stroke="#ffe0a1" d="M-4 35L-4 103M-4 108V118" opacity=".69"/>
      <path fill="none" stroke="#eac389" stroke-width="3" d="M-9 -2L9 2M-10 2L8 -3"/>
    </g>
  </g>`

function decision(occupancy) {
  if (occupancy === 'struck')
    return '<path class="cue-strike" d="M76 105Q238 98 450 101" pathLength="1" stroke-width="4"/>'
  if (occupancy === 'kept')
    return write('E.V.', 365, 151, 64, 1.1) + '<path d="M359 157L438 151"/>'
  if (occupancy === 'asked')
    return write('Footsteps on request.', 154, 84, 234, .91) +
      '<path d="M332 128L334 265" stroke="#3b5160" stroke-width="1.5"/>' +
      `<g stroke="#273d48">${write('Asked by', 344, 153, 94, .87)}</g>`
  return ''
}

export function cueSheet(node, occupancy, reduced) {
  const list = node === 'list'
  const motion = !reduced && (node === 'order' || node === 'struck') ? ' marking' : ''
  const type = list ? '' : `<text x="264" y="108" font-family="Courier New, monospace" font-weight="bold" font-size="17" text-anchor="middle" fill="#352b25" textLength="352" lengthAdjust="spacingAndGlyphs">MAINTAIN THE APPEARANCE OF OCCUPANCY</text>`
  const fold = list ? `<path fill="url(#cue-stock)" d="M55 0H465L470 90Q462 106 440 108L64 108Q50 100 55 80Z"/>
    <path fill="none" stroke="#926945" opacity=".61" d="M58 60H466M56 85H463M61 99H454M62 105H451"/>
    <path fill="none" stroke="#594332" stroke-width="2" d="M80 76l12 -6 2 4 8 -2 14 -5 5 6 9 -4M159 75l8 -6 4 4 11 -3 2 4 7 -3 9 3 18 -5 7 5 13 -3 4 2 11 -3 12 5 14 -6"/>` : ''
  return `<svg class="cue-board${motion}" width="560" height="266" viewBox="0 0 560 266" aria-hidden="true">
    ${inks}${desk}
    <g transform="translate(31 0)">
      ${board}
      <g transform="rotate(-1 260 128)">
        ${type}${fold}${clip}
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          ${entries(list)}
          <g stroke="#b6271e" stroke-width="2.4">${list ? '' : decision(occupancy)}</g>
        </g>
      </g>
      <g transform="translate(524 0) scale(-1 1)">${pencil}</g>
    </g>
    <rect width="560" height="266" fill="url(#cue-speck)" opacity=".44"/>
  </svg>`
}
