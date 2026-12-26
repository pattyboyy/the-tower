import { filmGrain } from './film-grain.js'

// One wax stroke per letter. The baseline keeps climbing, even inside a cell.
const crayon = {
  L: 'M1 1L.5 16L10 15',
  I: 'M2 0L1 16',
  V: 'M0 1L5 16L11 0',
  '.': 'M1 15l.6-.7',
  S: 'M10 1Q1-2 1 4C1 8 11 7 10 12Q9 18 0 15',
  T: 'M0 1L11 0M6 1L5 16',
  N: 'M0 16L1 0L11 16L10 1',
  G: 'M11 2C2-5-4 12 4 16Q8 17 11 14L11 9L6 10',
  O: 'M7 1C-1-1-2 14 4 16C12 18 14 2 6 0',
  C: 'M10 1Q2-2 1 6Q-1 17 10 15',
  K: 'M1 1V16M10 0L2 8L11 16',
  E: 'M10 1L1 0L0 16L10 15M1 8L8 7',
  3: 'M0 3C9-4 15 6 4 8C15 7 11 19 0 15',
  2: 'M0 3C6-4 15 2 7 9L0 16L11 15',
  6: 'M10 0C3 1-3 15 5 16C13 17 13 4 2 9',
  5: 'M10 0L2 1L1 8C12 3 14 18 0 16',
  0: 'M8 1C2-3-4 16 5 16C12 16 13 0 7 0',
  ':': 'M1 5l.3-.7M1 13l.4-.8',
}

function scrawl(word, x, y, width) {
  let pen = 0
  const letters = Array.from(word, (letter, i) => {
    const at = pen
    pen += 'I.: '.includes(letter) ? 7 : 15
    if (letter === ' ') return ''
    const lean = [4, -6, 1, -2, 6][i % 5]
    return `<path transform="translate(${at} ${i % 3 - 1}) rotate(${lean} 5 8)" d="${crayon[letter]}"/>`
  })
  return `<g transform="translate(${x} ${y}) rotate(-4) scale(${width / (pen - 4)} 1.25)">${letters.join('')}</g>`
}

const columns = [
  [32, 'NAME'], [120, 'FLAT'], [237, 'TICKET'], [361, 'SIZE'],
  [416, 'SKATES'], [492, 'OUT'], [568, 'IN'], [618],
]

// Closed rows are just the rhythm of ink with a line drawn through.
// No extra names, dates or ticket numbers.
function ruled(x, label, i) {
  const rule = `<path d="M${x} 14v157" stroke="#77554a" opacity=".55"/>`
  if (!label) return rule
  const width = columns[i + 1][0] - x
  const marks = [0, 1].map((j) => {
    const count = Math.floor((width - 9) / 12) - ((i + j) % 2)
    let ink = ''
    for (let n = 0; n < count; n++) {
      ink += (n + 3 * i + j) % 3 ? 'q9-9 5-2t7 2' : 'c17-22-5-4 4 3l8-3'
    }
    return `<path d="M${x + 5} ${65 + j * 24 + (i % 3)}${ink}"/>`
  })
  return `${rule}<text x="${x + width / 2}" y="37">${label}</text>
    <g fill="none" stroke="#474249" stroke-width="1.4" opacity=".78">${marks.join('')}</g>`
}

const openLine = [
  scrawl('LIV L.', 42, 117, 65),
  scrawl('VISITING', 129, 116, 99),
  scrawl('NO TICKET', 244, 115, 108),
  scrawl('33', 371, 113, 34),
  scrawl('NO. 26', 423, 112, 62),
  scrawl('23:50', 498, 111, 63),
].join('')

export function hireLine(animate) {
  return `<svg class="hire-line${animate ? ' reading' : ''}" viewBox="0 0 648 242" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${filmGrain('hire-fibre')}
      <linearGradient id="hire-stock" x2="1" y2=".18">
        <stop stop-color="#512e28"/><stop offset=".043" stop-color="#d39866"/>
        <stop offset=".16" stop-color="#f3cd93"/><stop offset=".63" stop-color="#ffe4ad"/>
        <stop offset=".92" stop-color="#ecc187"/><stop offset="1" stop-color="#a06847"/>
      </linearGradient>
      <linearGradient id="hire-brass" x2="0" y2="1">
        <stop stop-color="#805037"/><stop offset=".18" stop-color="#ffe195"/>
        <stop offset=".32" stop-color="#b98039"/><stop offset=".82" stop-color="#7b4126"/>
        <stop offset="1" stop-color="#ce9356"/>
      </linearGradient>
      <radialGradient id="hire-pool">
        <stop stop-color="#fffad1" stop-opacity=".9"/><stop offset="1" stop-color="#fff6cb" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="hire-cut"><path d="M14 12H633L636 190L608 219H14Z"/></clipPath>
      <g id="wax-strokes">${openLine}</g>
    </defs>
    <rect x="1" y="3" width="646" height="229" rx="8" fill="#562933" stroke="#251820" stroke-width="2"/>
    <path d="M13 13H637V222H12Z" fill="#7f503c" stroke="#d28e53" stroke-width="3"/>
    <g clip-path="url(#hire-cut)">
      <path d="M12 11H637V221H12Z" fill="url(#hire-stock)"/>
      <ellipse class="reading-light" cx="570" cy="125" rx="244" ry="111" fill="url(#hire-pool)"/>
      <path d="M32 44H618M32 48H618M32 98H618M32 101H618M32 148H618M32 152H618" stroke="#92412c" opacity=".8"/>
      <path d="M32 72H618M32 171H618" stroke="#746854" opacity=".57"/>
      <g fill="#463832" font-family="Georgia,serif" font-size="17" font-weight="bold" text-anchor="middle">
        ${columns.map(([x, label], i) => ruled(x, label, i)).join('')}
      </g>
      <path d="M39 63L610 56M38 89L612 80" stroke="#2d3941" stroke-width="2"/>
      <g class="red-crayon" fill="none" stroke-linejoin="round" stroke-linecap="round">
        <use href="#wax-strokes" stroke="#bb331a" stroke-width="5" opacity=".31" transform="translate(.9 .5)"/>
        <use href="#wax-strokes" stroke="#a4241a" stroke-width="3.1"/>
        <use href="#wax-strokes" stroke="#661416" stroke-width="1.5" stroke-dasharray="1 2 5 1" opacity=".55"/>
      </g>
      <path d="M29 14V215M622 14V199" stroke="#a4452c" opacity=".68"/>
      <path d="M64 198Q135 183 242 204M585 16L614 217" stroke="#ffedad" stroke-width="3" opacity=".31" fill="none"/>
      <g transform="translate(376 173) rotate(-5)" fill="#4e4442">
        <path d="M-4 17Q3 15 9 8C-1 13 16 16 5 20Q-3 21 14 13L20 1Q7 27 21 18L28 10Q18 26 33 16C50-6 37-1 33 14S48 12 50 4Q49-5 43 13T56 14M12 10L25 8M31 5L32 4
                 M72 10C65 6 56 23 65 20S73 7 69 10Q71 16 80 11Q70 31 89 10Q80 31 98 12L104 2Q90 30 110 16M93 10L112 8"
          fill="none" stroke="#484244" stroke-linecap="round" stroke-width="2.25"/>
        <path d="M-8 26Q50 19 119 24M8 28L89 23M116 10Q196 11 216-13l-2 9m2-9-12 2" stroke="#695950" stroke-width="1.6" fill="none"/>
      </g>
      <g transform="translate(510 174) rotate(-4)" fill="none" stroke="#514b4b" stroke-width="1.55" opacity=".76">
        <path d="M1 8l9-6-4 7 14-5-4 5 10-6m-2 10 10-14m0 6 7-1-4 6 8-2 6-6-3 10 5-3m5 4L68 0m-1 7 11-5-6 8 10-3"/>
        <path d="M0 23l9-6-3 7 11-3-2 5 7-5m-1 8 12-16m0 10 10-6-5 8 7-3 7-6-2 9 7-3m0 8 10-16m0 9 13-5-9 9 12-6M1 41l7-6-1 6 10-4-2 6 7-7m3 10 8-15 5 6-3 6 10-4 6-6-3 8 5-3m7 4 7-10"/>
      </g>
      <path d="M15 12H637V220H15Z" fill="url(#hire-fibre)" opacity=".17"/>
      <path d="M636 188L599 183L607 221Z" fill="#79442e" opacity=".49"/>
      <path d="M636 188L604 186L608 220Z" fill="#e7b579" stroke="#916444"/>
    </g>
    <path d="M8 7V228" stroke="#341923" stroke-width="6"/>
    <rect x="16" y="217" width="616" height="19" rx="4" fill="url(#hire-brass)" stroke="#41251a"/>
    <path d="M25 220H610" stroke="#fff4b5"/>
    <path d="M39 228H606" stroke="#562e22" stroke-width="2"/>
  </svg>`
}
