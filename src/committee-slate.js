// A single hand for both lines in the minutes. Each stroke starts from
// the baseline. Keep the long entry stroke and turning loop on both Vs.
const letters = {
  A: [20, 'M-3 1Q6 -1 14 -22L17 -23Q13 -3 17 1L20 -1M1 -7L19 -10'],
  C: [18, 'M15 -14C28 -34 3 -21 2 -6Q2 6 18 -5'],
  D: [22, 'M2 0L8 -21M-2 -14C3 -26 27 -26 20 -11Q15 2 0 0'],
  E: [17, 'M17 -17C22 -26 1 -22 5 -14Q6 -11 12 -12C-5 -11 -4 6 16 -2'],
  H: [22, 'M-1 -16Q2 -23 7 -22L1 0M-1 -8L22 -12M23 -23Q14 0 18 0L22 -2'],
  P: [18, 'M0 2L7 -21M-3 -15C2 -25 24 -25 17 -14Q13 -8 5 -9'],
  V: [22, 'M-4 -16Q3 -26 5 -21L6 1Q17 -8 21 -21C23 -29 11 -19 19 -15L24 -14'],
  a: [13, 'M10 -10C4 -16 -3 0 2 0Q6 0 11 -12Q5 5 14 -3'],
  c: [11, 'M9 -8C13 -17 0 -12 1 -2Q2 3 12 -4'],
  d: [14, 'M10 -10C2 -15 -2 1 2 0Q9 -2 17 -23Q2 8 15 -4'],
  e: [11, 'M-1 -4C12 -7 9 -16 4 -11C-3 -4 1 5 12 -4'],
  f: [10, 'M-2 9Q5 -22 12 -22Q16 -22 11 -15M-2 -8L11 -10'],
  g: [13, 'M10 -10C4 -16 -3 1 2 0Q7 -2 11 -11C9 2 3 16 -3 10Q-6 7 14 -4'],
  h: [13, 'M0 0L8 -23Q6 -13 1 -4C12 -20 13 -10 9 -4Q7 2 14 -2'],
  i: [7, 'M4 -12Q-4 5 8 -3M6 -17L6.4 -18'],
  l: [8, 'M-1 -5C16 -21 9 -28 5 -19Q-4 5 9 -3'],
  m: [20, 'M2 -12L0 0Q12 -23 7 0C18 -20 19 -11 16 -5Q14 3 21 -3'],
  n: [14, 'M3 -12L0 0C8 -16 14 -16 10 -5Q8 3 15 -3'],
  o: [13, 'M10 -10C5 -16 -3 -4 2 -1C8 3 13 -10 8 -12Q9 -7 14 -8'],
  p: [13, 'M4 -12L-2 10M2 -6C13 -21 15 -5 6 -1Q2 1 2 -2L14 -3'],
  r: [10, 'M-1 -4Q5 -17 4 -11L2 0Q7 -15 11 -11'],
  s: [10, 'M-1 -3L8 -13C0 -7 15 -2 3 0Q0 0 0 -2'],
  t: [9, 'M7 -19Q-6 9 10 -4M-1 -11L11 -13'],
  u: [14, 'M4 -12C-4 4 3 4 12 -12Q6 5 15 -3'],
  y: [14, 'M3 -12C-4 4 4 4 12 -12C9 0 5 13 -3 10Q-9 7 15 -3'],
  ' ': [9, ''],
  '.': [6, 'M2 0l.6 -1'],
  ':': [6, 'M2 0l.6 -1M4 -10l.3 -1'],
  '’': [5, 'M5 -22l-3 6'],
  '“': [11, 'M5 -22l-3 6M11 -22l-3 6'],
  '”': [11, 'M4 -22l-3 6M10 -22l-3 6'],
}

function write(text, left, baseline, width, scale) {
  let x = 0
  const strokes = Array.from(text, (char, i) => {
    const [advance, d] = letters[char]
    const stroke = d && `<path transform="translate(${x} ${Math.round(Math.sin(1.7 * i))})" d="${d}"/>`
    x += advance
    return stroke
  })
  return `<g data-script="${text}" transform="translate(${left} ${baseline}) rotate(-1) scale(${(width / x).toFixed(3)} ${scale})">${strokes.join('')}</g>`
}

function minutes(study) {
  const script = study
    ? write('for relief’s card.', 99, 83, 312, 1.66) + write('A.V. to supply.', 92, 165, 374, 2.22)
    : write('Door: E. Vale. “He’ll open.”', 56, 65, 387, 1.28) +
      write('Carried.', 328, 100, 162, 1.24) +
      write('Photograph of doorman for relief’s card.', 44, 149, 476, 1.1) +
      write('A.V. to supply.', 111, 198, 264, 1.45)
  return `<g class="last-lines" fill="none" stroke="#ffedc6" stroke-width="1.88" stroke-linecap="round" stroke-linejoin="round">
    ${script}
    <path d="${study ? 'M80 185Q155 177 254 183L124 188' : 'M53 74L224 68M320 110Q407 99 497 105M90 206L219 199'}" stroke="#f7ba73" opacity=".84"/>
  </g>`
}

// The plate has a battered frame, old marks under the writing and chalk
// left on the lip. Before the action, only the distant scrawl is visible.
const distant = `
  <g transform="rotate(-3 256 120)" fill="none" stroke="#ffebbe" opacity=".6" stroke-width="2">
    <path d="M190 40q6 -18 8 -6t13 1l4 7q9 -14 12 -5t13 -3l3 7q10 -9 15 -4l11 -1 14 1M183 50l145 -3"/>
    <path d="M207 65q11 -16 9 -4t14 -3l5 7 6 -4 10 -2q9 12 13 2l4 7 13 -10q8 15 14 1t10 4l5 -1 22 1q12 -20 14 -5t19 3l18 -2M415 64l11 -8 -5 8 12 -4 8 5 9 -5 3 4 16 -6"/>
    <path d="M200 76l201 -1M206 84l18 -4 4 6 6 -6 12 6 15 -4 9 3 10 -5 14 4M320 84l25 -4 7 4 11 -3 17 4 31 -4 7 4 20 -6 7 6 30 -4M222 97l239 -1M183 110l29 -3 10 5 8 -6 5 4 40 -5 16 6 21 -4 8 6 12 -7 22 1 13 -4 10 6 34 -2M193 123l278 -2M211 131l43 -4 18 5 11 -5 31 3 5 -6 9 6 34 -8M190 150l76 -5 12 4 33 -4 7 5 15 -7 11 5 38 -3 6 4 8 -6 9 6 26 -4 23 3 27 -5M219 158l167 -1M194 173l33 -5 11 5 15 -4 27 2 6 -5 11 6 17 -4 9 6 53 -8M189 185l131 -1"/>
    <path d="M403 179q41 -7 86 -4l-48 5" stroke="#ed985e"/>
  </g>
  <g transform="translate(36 27) rotate(-7 76 85)">
    <path fill="#090f13" opacity=".7" d="M6 10H149L152 154L137 170L12 167Z"/>
    <path fill="url(#slate-paper)" d="M0 0L145 4L144 141L128 161L81 158L77 154L75 159L6 157Z"/>
    <path fill="#815339" d="M128 161L125 141H144Z"/>
    <path fill="#a05430" d="M5 15L143 18V22L6 19Z"/>
    <path fill="none" stroke="#5f493a" stroke-width="1.6" d="M16 36L129 38M17 56L128 57M17 76H127M18 94L129 96M18 113L130 116M19 132L126 134M89 28L86 145" opacity=".6"/>
    <path fill="none" stroke="#493d2c" stroke-width="2.3" d="M25 48l5 -6 3 7 11 -3 9 3 9 -6 10 4M24 67l18 -4 9 4 12 -3 9 4M25 84l12 -3 6 4 18 -5M30 105l9 -5 8 5 11 -4 14 6M27 124l22 -5 5 6 6 -4 11 2M101 42l-2 10m8 -10 -2 10m9 -9 -2 10m9 -10 -2 10M96 52l28 -10M99 62l-1 10m8 -10 -1 10m8 -10 -1 11M98 80v11m7 -10v10m7 -10v10m7 -11v10M96 91l28 -11M100 100l-2 10m9 -10 -2 10"/>
    <circle cx="78" cy="10" r="8" fill="#3a221c"/><circle cx="76" cy="7" r="6" fill="#ab512d"/><circle cx="74" cy="5" r="2" fill="#ffcc7b"/>
  </g>`

const frame = `
  <rect x="1" y="2" width="558" height="249" rx="5" fill="url(#slate-oak)"/>
  <path d="M3 5H557L540 20H19ZM5 6V231L19 221V20Z" fill="#dab271" opacity=".35"/>
  <path d="M5 7H554M11 11L324 12M472 12L546 10M552 9V209M8 64V218" stroke="#ffcc84" opacity=".46"/>
  <path d="M3 2L22 24M557 3L533 23M21 9L86 8M171 15L269 15M405 8H512M13 44L11 104M543 114L546 204" stroke="#351f18" opacity=".75"/>
  <rect x="17" y="17" width="526" height="210" fill="#171819" stroke="#dd9b5a" stroke-width="2"/>
  <rect x="23" y="23" width="515" height="197" fill="url(#slate-stone)"/>
  <path fill="none" stroke="#91a7a5" stroke-width="19" opacity=".09" d="M32 64Q197 92 443 46L121 106L519 63M40 174Q152 136 454 147L247 177L474 150M61 196L468 170M114 39L384 39"/>
  <path fill="none" stroke="#ffeecc" opacity=".2" d="M36 32L524 31L527 209L35 210ZM56 190L145 185M432 119L480 108M281 95L344 86M385 61L493 41M85 107L197 114"/>
  <path fill="#201918" d="M6 235L21 215H538L556 234L553 247H9Z"/>
  <path fill="#ad7344" d="M5 233L27 220H536L554 232Z"/>
  <path stroke="#efba79" stroke-width="2" d="M7 233H554"/>
  <path fill="#211816" d="M273 228L372 221L378 229L274 231ZM390 229L432 222L444 229ZM453 230L526 215L535 225L489 229Z"/>
  <path fill="#ffedc9" d="M276 217L365 213L369 223L275 226ZM392 214L423 218L426 226L388 224Z"/>
  <path fill="#ab9072" d="M275 222L367 219L369 223L275 226ZM389 221L425 223L426 226L388 224Z"/>
  <path fill="#c2643f" d="M444 217L500 212L506 221L445 227Z"/>
  <path fill="#ffb584" d="M444 217L500 212L502 215L444 221Z"/>
  <path fill="#ede1bd" d="M251 225l10 -6 6 7Zm129 -1 5 -5 -1 7Zm51 -2 5 3 -5 2Z"/>`

const light = `
  <defs>
    <linearGradient id="slate-oak" x2="1" y2=".1"><stop stop-color="#5a3628"/><stop offset=".46" stop-color="#925234"/><stop offset=".8" stop-color="#512f22"/><stop offset="1" stop-color="#ab7040"/></linearGradient>
    <linearGradient id="slate-paper" x2=".4" y2="1"><stop stop-color="#ffe9b9"/><stop offset=".61" stop-color="#dbb47e"/><stop offset="1" stop-color="#98704a"/></linearGradient>
    <radialGradient id="slate-stone" cx=".36" cy=".36" r=".76"><stop stop-color="#3c5256"/><stop offset=".72" stop-color="#1b3136"/><stop offset="1" stop-color="#101f25"/></radialGradient>
    <radialGradient id="slate-light"><stop stop-color="#ffac54" stop-opacity=".48"/><stop offset="1" stop-color="#fa9c4b" stop-opacity="0"/></radialGradient>
    <pattern id="slate-dust" width="37" height="29" patternTransform="rotate(-17) scale(.57)" patternUnits="userSpaceOnUse">
      <path stroke="#fff9cd" opacity=".32" d="M3 7h2M16 15h1M27 22h1M7 19h1M18 3h1M34 1h1M13 28h1M30 10h2M1 24h1M21 17h2"/>
      <path stroke="#04151b" opacity=".45" d="M3 21h3M16 9h2M7 16h1M25 4h1M31 17h2M9 4h1M29 25h1M21 21h1M12 13h3M17 25h1"/>
    </pattern>
  </defs>`

export function committeeSlate(read, study, reduced) {
  const motion = read && !reduced ? ' lit' : ''
  return `<svg width="560" height="252" class="minutes-slate${motion}" viewBox="0 0 560 252" aria-hidden="true">
    ${light}${frame}${read ? minutes(study) : distant}
    <rect width="560" height="252" fill="url(#slate-dust)"/>
    <ellipse class="wick-light" cx="507" cy="245" rx="272" ry="221" fill="url(#slate-light)"/>
  </svg>`
}
