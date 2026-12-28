import { bell } from './locks.js'

// A small engraving from the first page of each thought. Never use what it becomes.
// Inlay the ivory silhouette first, then the copper face and the dark cuts.
const cuts = {
  refundable: [
    'M-12-7H12V-3a3 3 0 0 0 0 6V7H-12V3a3 3 0 0 0 0-6Z',
    'M4-6H11V-4Q6 0 11 4V6H4Z',
    'M4-7v2m0 4v2m0 4v2M-6-2h6M-6 2h4',
  ],
  'one-of-those': [
    'M-11 8Q-10-1-4-2L0 3 4-2Q10-1 11 8L0 11ZM-4-7a4 4 0 1 0 8 0 4 4 0 1 0-8 0Z',
    'M-6 0 0 4 6 0 5 7 0 10-5 7Z',
    'M-6 1 0 5 6 1M0 5V10',
  ],
  'all-correct': [
    'M-9-11H4L9-6V11H-9Z',
    'M4-11V-6H9ZM-9 7H9V11H-9Z',
    'M-5-2l4 4 8-8M-5 6H4',
  ],
  'safe-hands': [
    'M-1-6a5.4 5.4 0 1 0-4 5L6 10 11 5 8 2 6 4 4 2 6 0Z',
    'M-5-1 6 10 10 6 8 4 6 6-2-2Z',
    'M-8-6a1.7 1.7 0 1 0 3.4 0 1.7 1.7 0 1 0-3.4 0ZM-3-1 5 7',
  ],
  'arvids-boy': [
    'M-12 3 0-2 12 3 8 10H-8Z',
    'M-9 3-5 1 0 7 5 1 9 3 4 9H-4Z',
    'M-5 1 0 7 5 1M0 7V10',
    'M-3-7a3 3 0 1 1 3 3v2',
  ],
  occupancy: [
    'M-11-4h5l8-6V10L-6 4h-5Z',
    'M-5-2 1-8V8L-5 2Z',
    'M-6-4v8',
    'M5-5q5 5 0 10M8-8q8 8 0 16',
  ],
  loaf: [
    'M-12 6Q-14 1-7-5T7-9Q13-7 12-1 11 4 4 8T-12 6Z',
    'M-12 4Q-2 9 12-3Q13 3 5 7T-12 6Z',
    'M-8-3l4 4M-3-7l4 4M3-9l3 4',
  ],
  'never-asked': [
    'M-11 7H-5V1H1V-5H7V-10H11V10H-11Z',
    'M-3 4H4V-2H11V10H-3Z',
    'M-2 6H9M5 1H9',
    'M-10 1 0-9M-10-6H-5M-7.5-8.5V-3.5',
  ],
  'two-short': [
    'M-12-3h4v6h-4ZM-5-3h4v6h-4ZM2-3H12V3H2Z',
    'M2-3H12V3H2Z',
    '',
    'M-8-8H8M-8 8H8',
  ],
  'return-by-hand': [
    'M-12-8H12V8H-12Z',
    'M-12-8 0 2 12-8Z',
    'M-12-7 0 2 12-7M-12 8-4 0M12 8 4 0',
  ],
  'high-c': [
    'M-2-8 10-11V5C9 10 0 11 2 6Q3 3 7 3V-5L-1-3V7C-2 12-12 13-10 8Q-9 5-4 5V-7Z',
    'M-4-7 10-11V-6L-4-2Z',
    'M-3-4 9-8',
  ],
}

function ink(t) {
  if (t.worn) return 'worn'
  if (t.left == null) return 'offered'
  return t.at > bell ? 'late' : 'turning'
}

export function pigeonholes(held, size) {
  const slots = Array.from({ length: size }, (_, i) => {
    const t = held[i]
    return `<g transform="translate(${i * 30} 0)" class="${t ? ink(t) : 'vacant'}">
      <path d="M2 12V6H26V12" fill="#251e30" stroke-opacity=".72"/>
      ${t ? '<path fill="currentColor" d="M5 12 4 3 22 1 23 12ZM7 12 8 6 24 8 23 12"/><path d="M8 6 24 8" stroke="#292334"/>' : ''}
      <path fill="#352739" d="M1 10H27V21H1Z"/>
      <path d="M2 14v-3h3m18 0h3v3" stroke-width="1.6"/>
      ${t ? '<path fill="currentColor" d="M8 13h12v5H8z"/><path stroke="#292334" d="M11 15h6"/>' : '<path d="M10 14q4 6 8 0" stroke-opacity=".72"/>'}
    </g>`
  })
  return `${held.length} of ${size}<svg class="pigeonholes" aria-hidden="true" viewBox="0 0 ${size * 30} 22">${slots.join('')}</svg>`
}

function pin(kind, arc) {
  // A diamond of green enamel, a clock face while it turns, and a
  // burnished octagon once it wears in. The clock stops at the bell.
  if (kind === 'offered') return `
    <path fill="#163133" d="M-8-19H8L23 0 8 19H-8L-23 0Z"/>
    <path fill="#326062" stroke="none" d="M-7-17H7L15-7-16 5-20 0Z"/>
    <path d="M-16-5-7-17H7L11-12" stroke="#fff1cb" stroke-width="1"/>
    <path d="M-18 0h1M17 0h1" stroke-width="2"/>`
  if (kind === 'worn') return `
    <path fill="#9b6138" d="M-9-21H9L21-9V9L9 21H-9L-21 9V-9Z"/>
    <path stroke="none" fill="#f5d899" d="M-9-20H9L20-9-20 9V-9Z"/>
    <circle fill="#4d3025" stroke="#2c1c21" r="17.5"/>
    <circle r="16" stroke-width="1"/>`
  return `
    <circle fill="#17141f" stroke-opacity=".46" r="20"/>
    <circle fill="currentColor" fill-opacity=".15" r="15" stroke="none"/>
    <path d="M0-22v5M0 22v-5M-22 0h5M22 0h-5"/>
    ${arc ? `<circle r="20" transform="rotate(-90)" pathLength="100" stroke-dasharray="${arc} 100" stroke-width="3.5"/>` : ''}
    ${kind === 'late' ? '<path d="M-16-12l-3-5 6 1M16-12l3-5-6 1" fill="currentColor"/>' : ''}`
}

// Reuse the same engraving in the action list, including the current
// clock arc. The title and cost beside it remain the accessible label.
export function thoughtSeal(t, reduced) {
  return `<svg class="thought-seal ${ink(t)}${reduced ? ' still' : ''}" aria-hidden="true" viewBox="-24 -24 48 48"><use href="#thought-${t.id}"/></svg>`
}

export function thoughtHeading(t, state) {
  const kind = ink(t)
  const arc = kind === 'turning' ? Math.max(0, Math.min(100, Math.round(100 * (1 - t.left / t.minutes)))) : 0
  const [shape, face, lines, accent] = cuts[t.id] ?? ['M0-8 8 0 0 8-8 0Z']
  return `<summary class="${kind}"><svg aria-hidden="true" viewBox="-24 -24 48 48">
    <g id="thought-${t.id}">
      ${pin(kind, arc)}
      <g stroke="#261f22" stroke-width="1.28" transform="scale(1.09)">
        <path fill="#ffebbb" d="${shape}"/>
        ${face ? `<path stroke="none" fill="#dc8853" d="${face}"/>` : ''}
        ${lines ? `<path d="${lines}"/>` : ''}
        ${accent ? `<path stroke="#fff0c4" stroke-width="1.85" d="${accent}"/>` : ''}
      </g>
    </g></svg><span><small>${state}</small>${t.title}</span></summary>`
}

// The illustration contains no hints about the next thought.
export function emptyRack(reduced) {
  return `<svg class="night-files${reduced ? ' still' : ''}" viewBox="0 0 420 118" aria-hidden="true">
  <defs>
    <linearGradient id="file-sky" x2="0" y2="1">
      <stop stop-color="#19172d"/><stop offset=".68" stop-color="#605075"/><stop offset="1" stop-color="#b97165"/>
    </linearGradient>
    <pattern id="file-lights" width="9" height="10" patternUnits="userSpaceOnUse">
      <path d="M3 2v4" stroke="#b198ac" stroke-width="2"/>
    </pattern>
    <radialGradient id="file-halo">
      <stop stop-color="#ffca8d" stop-opacity=".58"/><stop offset="1" stop-color="#ed936e" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="file-wood" x1="0" x2=".22" y2="1">
      <stop stop-color="#b66751"/><stop offset=".46" stop-color="#794045"/><stop offset="1" stop-color="#3c2333"/>
    </linearGradient>
    <linearGradient id="file-inlay" x2="1" y2=".48">
      <stop stop-color="#b66e53"/><stop offset=".38" stop-color="#ffe9a7"/>
      <stop offset=".64" stop-color="#d88c58"/><stop offset="1" stop-color="#edbc78"/>
    </linearGradient>
    <g id="file-letter">
      <path fill="#24172c" opacity=".65" d="M-20-10h40v25h-40z"/>
      <path fill="#db946b" stroke="#fff1ba" d="M-20-12h40v24h-40z"/>
      <path fill="#ffdda2" d="M-20-12-3 2-20 12ZM20-12 3 2 20 12Z"/>
      <path fill="#e8ac7f" stroke="#a45848" d="M-19 11-3-2H3L19 11"/>
      <path fill="#ffe6ae" stroke="#a45b49" d="M-20-12 0 4 20-12"/>
      <path stroke="#fff8cc" stroke-width="1.6" d="M-20-12h40"/>
      <circle cy="3" r="4.5" fill="#8d323a"/>
      <circle cy="2" r="3.4" fill="#d34c38"/>
      <path stroke="#ffc27d" stroke-width="1.4" d="M-2 2Q-2 0 0 0"/>
    </g>
  </defs>
  <path fill="url(#file-sky)" d="M1 1h418v116H1z"/>
  <g stroke="#a28db2" opacity=".47">
    <path d="M1 42h45m-38 4h22m5-17h41m65 37h75m-131-11h77m119-25h63m-19 5h53m-123 9h42"/>
    <path stroke-width="4" d="M1 51h20m133 9h29m210-19h26M131 42h16"/>
  </g>
  <circle cx="104" cy="43" r="66" fill="url(#file-halo)"/>
  <path fill="#ffdfa0" d="M107 11a31 31 0 1 0 29 38A28 28 0 0 1 107 11"/>
  <path d="M90 18Q72 41 93 64" stroke="#fff8ca" stroke-width="2" fill="none"/>
  <path stroke="#edc791" stroke-width=".7" fill="#fae1a9" d="M63 12v8m-3-4h6M146 19v7m-3-3h6m107-8v7m-3-4h6m107-6v9m-4-5h8M194 40v5m-2-3h4"/>
  <path stroke="#eacfd3" stroke-dasharray=".1 21 1 33 1 8" d="M22 20l350 3M101 40l300 12"/>
  <path fill="#3f3858" d="M1 92V68h24v5h24V58h20v13h10v-4h32v9h19V62h14v8h28v-5h12v19h36v-7h14v19h185v21H1"/>
  <path fill="#201e37" d="M1 116V83h35V55h9V40h6V29h6v11h6v15h9v40h14V78h13V55h5V43h6V30h7v13h7v12h6v33h17V73h16v14h20v12h21V89h19v28Z"/>
  <path fill="url(#file-lights)" d="M1 86h32v31H1zM39 59h29v55H39zM102 55h25v58h-25zM153 76h8v38h-8z"/>
  <path stroke="#ffc77b" stroke-width="2.5" d="M54 37v12m60-15v15m-11 13v5m9 15v5m9 5v5m-81-25v5m18-15v5m0 25v5m-9-15v5m107-5v5m-135 5v5"/>
  <path stroke="#e7b388" d="M54 20v14m60-21v20m-19 22h37m-98 0h40m17 25h41M1 109h83m48-7h34m-23 6h50m-23-4h42m-88 9h31"/>
  <g fill="none" stroke="#e9ab78">
    <path d="M38 58h29M46 43h16m-15 4h15M100 58h28m-22-11h16m-15 4h14"/>
    <path stroke="#ffdf95" stroke-width="1.5" d="M41 62v15m25-15v13m36 11v9m22-37v15"/>
    <path d="M5 97h27m48-14h13m43 2h10m19-12h14m6 21h18" opacity=".7"/>
  </g>
  <path fill="#15142a" d="M1 102Q65 111 131 101L210 91 419 100V117H1Z"/>
  <path stroke="#95708c" d="M1 110h34m-21 4h33m50-8h48m-23 5h46m1-11h51m-47 6h24m-15 5h55"/>
  <path stroke="#efa677" stroke-width="1.6" d="M49 109h16m-20 4h12m33-5h31m-21 4h28m-35 3h21m45-11h8"/>
  <path fill="none" stroke="#f2bb80" stroke-dasharray="2 5" d="M132 58Q192-13 263 39T345 58"/>
  <path fill="#100e20" d="M181 117l56-16 156-10 26 9v17Z"/>
  <path fill="#82444a" stroke="#db925e" d="M228 69l62-19h95v42l-62 21h-95Z"/>
  <path fill="#291a30" stroke="#ffe19b" stroke-width="2" d="M230 69l60-18h93l-60 19Z"/>
  <path fill="#4d2637" d="M245 67l46-13v13Z"/>
  <path stroke="#d98262" d="M283 55v11m7-13v11M317 64l31-9m-21 10 29-9"/>
  <g class="file-wind">
    <g transform="translate(189 23) rotate(-16) scale(.55)"><use href="#file-letter"/></g>
    <g transform="translate(239 27) rotate(12) scale(.76)"><use href="#file-letter"/></g>
    <g transform="translate(295 57) rotate(27)"><use href="#file-letter"/></g>
  </g>
  <g stroke="#dc965c" stroke-linejoin="round">
    <path fill="#301a30" d="M323 70l62-20v42l-62 21Z"/>
    <path fill="url(#file-wood)" d="M328 74l52-17v30l-52 18Z"/>
    <path fill="#4e2838" stroke="#321c30" d="M331 77l46-15v22l-46 16Z"/>
    <path stroke="#985348" d="M334 81l30-10m-18 10 29-10m-41 21 37-12m-10-1 11-4m-22 15 21-7"/>
    <path fill="url(#file-wood)" d="M228 69h95v44h-95Z"/>
    <path fill="#372034" d="M234 75h83v32h-83z"/>
    <path fill="url(#file-wood)" stroke="#160f20" stroke-width="2" d="M236 77h79v28h-79Z"/>
    <path stroke="#ffe2a0" stroke-width="1.6" d="M228 70h95l61-19M236 76h79"/>
    <path stroke="#2c1829" stroke-width="3" d="M229 113h94l62-21"/>
    <path fill="url(#file-inlay)" stroke="#391d2c" d="M228 69h15v4h-10v9h-5ZM323 69h-14v4h9v9h5ZM228 112h14v-4h-9v-8h-5ZM323 112h-14v-4h9v-8h5Z"/>
    <path fill="#2e1525" stroke="none" d="M253 83h45v19h-45Z"/>
    <path fill="url(#file-inlay)" stroke="#ffcc82" d="M256 80h39l3 3v13l-3 3h-39l-3-3V83Z"/>
    <path fill="#351e2c" stroke="#7f3c34" d="M260 84h31v10h-31Z"/>
    <path stroke="#f9da92" d="M245 88v4m61-4v4M255 81h39"/>
    <path fill="none" stroke="#271625" stroke-width="4" d="M264 96q11 18 23 0"/>
    <path fill="none" stroke="url(#file-inlay)" stroke-width="2.6" d="M264 95q11 16 23 0"/>
  </g>
  <path stroke="#d8a774" stroke-width="1.4" d="M1 1h418v116H1Z"/>
</svg>`
}
