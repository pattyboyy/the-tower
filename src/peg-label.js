// The name has two hands. A ruler-straight L and I, then several uncertain
// passes over the V. Keep the reverse out of the page until he reads it.
const crayon = 'M167 93L166 155L215 153 M231 90L260 90M246 90L245 153M230 154L261 154 M278 97L287 122L291 129L300 151L303 159L310 139L316 129L321 114L337 86M333 94L310 130L305 141L301 152L294 139L284 98'
const pencil = 'M192 109C179 91 160 113 160 133C161 154 177 149 189 132M177 130L191 128L189 149 M202 149L223 101L233 147M210 133L231 131 M254 100L249 146L278 144 M290 145L310 99L322 144M298 129L318 127'

function writing(read) {
  const mark = read ? pencil : crayon
  const ink = read ? '#453932' : '#ac2816'
  return `
    <path d="${mark}" stroke="#fff4c8" transform="translate(0 2)" stroke-width="${read ? 4 : 11}"/>
    <path d="${mark}" stroke="${ink}" stroke-width="${read ? 3.3 : 10.8}" opacity=".8"/>
    <path d="${mark}" stroke="${ink}" stroke-width="${read ? 1.4 : 5}" transform="translate(-1 -1)"/>
    <path d="${mark}" stroke="${ink}" stroke-width="${read ? 1 : 2}" transform="translate(2 1)"/>
    ${read ? '' : `<text x="243" y="191" text-anchor="middle" style="font:bold 24px 'Courier New',monospace;letter-spacing:3px;fill:#a7311c">(VISITING)</text>`}
  `
}

// Twist short tufts around the loop. Combine the fibres in three paths.
function wool() {
  const point = (i, radius) => {
    const a = i * Math.PI / 20
    const x = (43 + radius + 4 * Math.cos(3 * a)) * Math.cos(a)
    const y = (68 + radius + 5 * Math.sin(4 * a)) * Math.sin(a)
    return (x + 88 + y * 0.26).toFixed(1) + ' ' + (y + 141).toFixed(1)
  }
  const join = (f) => Array.from({ length: 40 }, (_, i) => f(i)).join('')
  const loop = 'M' + point(0, 0) + join((i) => 'L' + point(i + 1, 0)) + 'Z'
  const strand = (shift, r) => join((i) => {
    const a = i + shift + 0.13 * Math.cos(i * 3.5)
    return 'M' + point(a - 0.42, -r) + 'Q' + point(a + 0.86, 0) + ' ' + point(a + 0.42, r)
  })
  return `
    <path d="${loop}" transform="translate(1 7)" stroke="#100f0e" stroke-width="25" opacity=".51"/>
    <path d="${loop}" stroke="#833012" stroke-width="22"/>
    <path d="${loop}" stroke="#e66213" stroke-width="18"/>
    <path d="${loop}" stroke="#fa9127" stroke-width="11" transform="translate(-2 -4)"/>
    <path d="${strand(0, 10)}" stroke="#7c250f" stroke-width="3.2" opacity=".64"/>
    <path d="${strand(0.33, 9)}" stroke="#ffbc5f" stroke-width="2" opacity=".53"/>
    <path d="${strand(0.54, 13)}" stroke="#ffa036" stroke-width="1.2" opacity=".61"/>
    <path d="M34 91q10-29 38-29m10 136q-22-24-26-50m69 54q36-13 33-45M82 68q22-6 31 18" stroke="#fcb956" opacity=".66"/>
  `
}

// The cut edge reverses with the tag. Counter the reflection on the
// pencil side only so the writing reads forwards on both faces.
export function pegLabel(read, turn) {
  const reverse = read ? ' transform="translate(486 0) scale(-1 1)"' : ''
  return `<svg aria-hidden="true" viewBox="0 0 540 246" class="peg-label${read && turn ? ' turning' : ''}" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="peg-stock" x2=".4" y2="1">
        <stop stop-color="#e4b96a"/><stop offset=".23" stop-color="#fdefc0"/>
        <stop offset=".73" stop-color="#f0ce8e"/><stop offset="1" stop-color="#bb8946"/>
      </linearGradient>
      <filter id="peg-grain"><feTurbulence type="fractalNoise" baseFrequency=".61 .32" numOctaves="3" stitchTiles="stitch"/></filter>
      <path id="peg-cut" d="M97 71L128 40L215 41L222 44L226 41L356 39L389 69L390 199L386 212L261 210L258 207L253 211L98 213L99 152L103 148L98 141Z"/>
      <clipPath id="peg-edge"><use href="#peg-cut"/></clipPath>
    </defs>
    ${wool()}
    <g transform="translate(84 0) rotate(-5 243 61)">
      <path d="M246 64Q241 -13 227 20L240 61" stroke="#7d5635" stroke-width="6"/>
      <path d="M246 64Q241 -13 227 20L240 61" stroke="#dec48c" stroke-width="3"/>
      <g class="peg-paper">
        <g${reverse}>
          <use href="#peg-cut" fill="#090c0e" transform="translate(2 10)" opacity=".65"/>
          <use href="#peg-cut" fill="url(#peg-stock)" stroke="#76492b" stroke-width="2"/>
          <g clip-path="url(#peg-edge)">
            <use href="#peg-cut" stroke="#8e5417" stroke-width="12" opacity=".2"/>
            <path d="M95 198L378 60L112 211ZM104 150L327 40L301 40Z" fill="#fff9d9" opacity=".26"/>
            <path d="M97 141l51-9M355 41l12 167M102 157l117 23M224 42l14 42" stroke="#7e5326" opacity=".22"/>
            <path d="M94 202l27-14 2 24m242 0l29-17v20" fill="#9e5f1e" opacity=".32"/>
            <path d="M246 61L250 210" stroke="#FFFAE5" stroke-width="3" opacity=".4"/>
            ${read && turn ? '<g class="peg-front">' + writing(false) + '</g>' : ''}
            <g${reverse}>
              <g class="peg-ink">${writing(read)}</g>
            </g>
            <rect width="420" height="222" filter="url(#peg-grain)" opacity=".48"/>
          </g>
        </g>
        <circle cx="243" cy="60" r="14" fill="#a96832" stroke="#efd7a3"/>
        <circle cx="243" cy="60" r="7" fill="#131311" stroke="#673d29" stroke-width="2"/>
      </g>
      <path d="M243 60Q257 7 232 14" stroke="#5b3c22" stroke-width="6"/>
      <path d="M242 59Q256 7 232 14" stroke="#f1d496" stroke-width="3"/>
    </g>
  </svg>`
}
