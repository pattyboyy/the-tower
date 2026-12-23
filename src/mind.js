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
