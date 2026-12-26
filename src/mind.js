import { bell } from './locks.js'

// A small engraving from the first page of each thought. Never use what it becomes.
const cuts = {
  refundable: 'M-12-7H12V-3a3 3 0 0 0 0 6V7H-12V3a3 3 0 0 0 0-6ZM4-7v2m0 4v2m0 4v2M-6-2h6M-6 2h4',
  'one-of-those': 'M-10 8Q-11 1-8-2L-5-5M10 8Q11 1 8-2L5-5M-6 6l6 4 6-4M-4-8a4 4 0 1 0 8 0 4 4 0 1 0-8 0Z',
  'all-correct': 'M5-10H-9v20H8V0M-5-3l4 4 11-11M-5 6H4',
  'safe-hands': 'M-3-7a5 5 0 1 0-1 6l11 11 4-4-3-3-2 2-2-2 2-2-7-6ZM-7-6l1 1',
  'arvids-boy': 'M-3-8a3 3 0 1 1 3 3v3M-11 3 0-2 11 3 8 9H-8ZM-5 1l5 6 5-6',
  occupancy: 'M-11-4h5l7-6v20l-7-6h-5ZM-6-4v8M5-5q5 5 0 10M8-8q8 8 0 16',
  loaf: 'M-11 6Q-14 2-8-4T6-8Q12-7 12-1 12 3 5 7T-11 6ZM-8-3l4 4M-3-7l4 4M3-8l3 3',
  'never-asked': 'M-10 10h6V4h6v-6h6v-6h4M-10 2 2-10M-9-7h5M-7-9v5',
  'two-short': 'M-11-3v6M-6-3v6M0-3v6h11v-6ZM-9 8h17M-9-8h17',
  'return-by-hand': 'M-11-7H11V7H-11ZM-11-7 0 2 11-7M-11 7l8-7M11 7 3 0',
  'high-c': 'M-9 7c0-4 7-6 7-2s-7 6-7 2ZM-2 5V-7L9-10V2c0 4-7 6-7 2s7-6 7-2M-2-3l11-3',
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
      <path d="M2 12V5H26V12" opacity=".5"/>
      ${t ? '<path fill="currentColor" d="M5 12 4 3 22 1 23 12ZM7 12 8 6 24 8 23 12"/><path d="M8 6 24 8" stroke="#292334"/>' : ''}
      <path fill="#241f2a" d="M1 11H27V21H1Z"/>
      ${t ? '<path d="M11 16h6" stroke-width="2.5"/>' : ''}
    </g>`
  })
  return `${held.length} of ${size}<svg class="pigeonholes" aria-hidden="true" viewBox="0 0 ${size * 30} 22">${slots.join('')}</svg>`
}

export function thoughtHeading(t, state) {
  const kind = ink(t)
  const arc = kind === 'turning' ? Math.max(0, Math.min(100, Math.round(100 * (1 - t.left / t.minutes)))) : 0
  const rim = kind === 'worn'
    ? '<path d="M0-22 16-16 22 0 16 16 0 22-16 16-22 0-16-16Z"/><circle r="17" opacity=".6"/>'
    : kind === 'offered'
      ? '<path d="M-4-18H4L22 0 4 18H-4L-22 0Z"/>'
      : '<circle r="20" opacity=".35"/><path d="M0-22v4M0 22v-4M-22 0h4M22 0h-4"/>' +
        (arc ? `<circle r="20" transform="rotate(-90)" pathLength="100" stroke-dasharray="${arc} 100" stroke-width="3"/>` : '')
  return `<summary class="${kind}"><svg aria-hidden="true" viewBox="-24 -24 48 48">
    ${rim}<path d="${cuts[t.id] ?? 'M0-8 8 0 0 8-8 0Z'}"/></svg>
    <span><small>${state}</small>${t.title}</span></summary>`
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
    <linearGradient id="file-brass" x2="0" y2="1">
      <stop stop-color="#f3cb8e"/><stop offset="1" stop-color="#b76e54"/>
    </linearGradient>
  </defs>
  <path fill="url(#file-sky)" d="M1 1h418v116H1z"/>
  <g stroke="#a28db2" opacity=".47">
    <path d="M1 42h45m-38 4h22m5-17h41m65 37h75m-131-11h77m119-25h63m-19 5h53m-123 9h42"/>
    <path stroke-width="4" d="M1 51h20m133 9h29m210-19h26M131 42h16"/>
  </g>
  <path fill="#ffdc9e" d="M107 11a31 31 0 1 0 29 38A28 28 0 0 1 107 11"/>
  <path stroke="#edc791" stroke-width=".7" fill="#fae1a9" d="M63 12v8m-3-4h6M146 19v7m-3-3h6m107-8v7m-3-4h6m107-6v9m-4-5h8M194 40v5m-2-3h4"/>
  <path stroke="#eacfd3" stroke-dasharray=".1 21 1 33 1 8" d="M22 20l350 3M101 40l300 12"/>
  <path fill="#3f3858" d="M1 92V68h24v5h24V58h20v13h10v-4h32v9h19V62h14v8h28v-5h12v19h36v-7h14v19h185v21H1"/>
  <path fill="#201e37" d="M1 116V83h35V55h9V40h6V29h6v11h6v15h9v40h14V78h13V55h5V43h6V30h7v13h7v12h6v33h17V73h16v14h20v12h21V89h19v28Z"/>
  <path fill="url(#file-lights)" d="M1 86h32v31H1zM39 59h29v55H39zM102 55h25v58h-25zM153 76h8v38h-8z"/>
  <path stroke="#ffc77b" stroke-width="2.5" d="M54 37v12m60-15v15m-11 13v5m9 15v5m9 5v5m-81-25v5m18-15v5m0 25v5m-9-15v5m107-5v5m-135 5v5"/>
  <path stroke="#e7b388" d="M54 20v14m60-21v20m-19 22h37m-98 0h40m17 25h41M1 109h83m48-7h34m-23 6h50m-23-4h42m-88 9h31"/>
  <path stroke="#f2bb80" stroke-dasharray="2 5" d="M133 56Q189-5 248 34T331 68"/>
  <path fill="#171626" d="M191 117l40-13h170l18 5v8Z"/>
  <path stroke="#eec68f" fill="#603b45" d="M233 71l57-17h92v39l-59 19h-90Z"/>
  <path stroke="#eec68f" fill="#211c2d" d="M233 71l57-17h92l-59 18Z"/>
  <g class="file-wind">
    <g transform="translate(185 28) rotate(-21)">
      <path fill="#e1c2a2" d="M-11-6h22V6h-22Z"/><path stroke="#976760" d="M-10-5 0 1 10-5"/>
    </g>
    <g transform="translate(241 30) rotate(16)">
      <path fill="#e1b79a" d="M-15-9h30V9h-30Z"/><path stroke="#995a52" d="M-14-8 0 1 14-8M-14 8l10-9m8 0 10 9"/>
    </g>
    <g transform="translate(286 53) rotate(23)">
      <path fill="#ffdda8" d="M-19-12h38v24h-38Z"/><path stroke="#ae6758" d="M-18-11 0 1 18-11M-18 11l14-12m8 0 14 12"/>
    </g>
  </g>
  <g stroke="#eec68f">
    <path fill="#362639" d="M323 72l59-18v39l-59 19Z"/>
    <path fill="#77444a" d="M233 71h90v41h-90Z"/>
    <path fill="#472d39" stroke-width=".85" d="M239 77h78v29h-78zM327 77l50-16v28l-50 16Z"/>
    <path fill="url(#file-brass)" d="M258 83h39v17h-39z"/>
    <path fill="#2e2334" d="M263 87h29v8h-29z"/>
    <path d="M269 96q8 11 17 0M244 82v2m68-2v2"/>
  </g>
  <path stroke="#d8a774" stroke-width="1.4" d="M1 1h418v116H1Z"/>
</svg>`
}
