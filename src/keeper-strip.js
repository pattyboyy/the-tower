import { filmGrain } from './film-grain.js'

// Four adjoining exposures from Vera's reel. The lens turns behind the
// keeper as his weight shifts and the oil can swings ahead of his wrist.
const frames = [
  { rise: 0, leg: 22, hand: 17, tilt: -14, light: 44, radius: 67, left: 30, right: 64 },
  { rise: -2, leg: 14, hand: 21, tilt: -5, light: 61, radius: 99, left: 26, right: 54 },
  { rise: -3, leg: 6, hand: 25, tilt: 6, light: 79, radius: 85, left: 46, right: 36 },
  { rise: -1, leg: -4, hand: 28, tilt: 12, light: 91, radius: 57, left: 59, right: 16 },
]

function exposure({ rise, leg, hand, tilt, light, radius, left, right }, i) {
  return `<g transform="translate(${4 + 155 * i} 20)" clip-path="url(#keeper-aperture)">
    <use href="#keeper-gallery"/>
    <ellipse class="keeper-beam" style="--delay:${i * 210}ms" cx="${light}" cy="43" rx="${radius}" ry="77" fill="url(#keeper-lamp)"/>
    <path fill="none" d="M0 ${left}L59 42L146 ${right}" stroke="#ffe9ab" stroke-width="16" opacity=".23"/>
    <g transform="translate(${30 + 17 * i} ${rise})" fill="#12191c">
      <path stroke="#12191c" stroke-width="16" d="M-7 89l${leg} 46M-7 92l${-leg} 39"/>
      <path d="M-19 90L-16 52Q-15 41 -5 37L-4 30L-7 24Q-8 9 5 10Q17 11 17 25L20 30L16 31L14 38L6 37L6 42Q12 48 9 62L6 92L-20 94Z"/>
      <path d="M-9 18L18 20L18 25L-9 23Z" fill="#283438"/>
      <path fill="none" stroke="#e2b674" stroke-width="1.6" d="M-6 14Q7 2 16 17M-9 18L18 20M18 25L20 30L16 31M14 37L6 37M-18 51Q-16 43 -8 41"/>
      <path stroke="#364244" stroke-width="5" d="M-8 37L9 41M-19 89L6 87"/>
      <path stroke="#5d5d51" stroke-width="1.25" opacity=".72" d="M-16 54L-18 84M-14 50L-15 84M-11 47L-12 84M-8 45L-9 84M-4 45L-5 84M0 45L-1 84M4 46L3 84M7 51L6 78"/>
      <path stroke="#171e21" stroke-width="11" stroke-linecap="round" d="M-7 51L-4 69L${hand} 75"/>
      <path fill="none" stroke="#77674b" stroke-width="2" d="M-12 51L-9 72L${hand - 5} 79"/>
      <g transform="translate(${hand} 76) rotate(${tilt})">
        <path d="M-8 10V5Q-1 -4 8 5V10" fill="none" stroke="#181d1e" stroke-width="3"/>
        <path d="M-11 11Q0 5 11 11L11 15L23 6H26L10 23V33H-11Z"/>
        <path stroke="#e4b77d" stroke-width="2" d="M-11 11H10M-8 13V31H9V16M11 16L24 6M-8 17H8M-8 26H8"/>
      </g>
    </g>
    <path stroke="#14171a" stroke-width="6" d="M0 115L146 121M21 116V126M128 120V126"/>
    <path stroke="#c89856" d="M0 112L146 118"/>
    <rect width="146" height="126" fill="url(#keeper-gate)"/>
    <path stroke="#fbf5c2" opacity=".3" stroke-width=".8" d="M${128 + i} 1v124M12 10v47M103 21v4M98 111v2"/>
  </g>`
}

export function keeperStrip(beat, reducedMotion) {
  if (beat !== 'sit') return ''
  const rings = Array.from({ length: 12 }, (_, i) => `M37 ${18 + i * 5}q26 5 52 0`).join('')
  return `<svg aria-hidden="true" focusable="false" class="keeper-strip${reducedMotion ? '' : ' projecting'}" viewBox="0 0 620 166">
    <defs>
      ${filmGrain('keeper-grain')}
      <linearGradient id="keeper-storm" x2="0" y2="1">
        <stop stop-color="#132530"/>
        <stop offset=".67" stop-color="#95b6b0"/>
        <stop offset="1" stop-color="#364041"/>
      </linearGradient>
      <radialGradient id="keeper-lamp">
        <stop stop-color="#fffde5"/>
        <stop offset=".34" stop-color="#ffe8a9"/>
        <stop offset=".65" stop-color="#eead66" stop-opacity=".63"/>
        <stop offset="1" stop-color="#c78051" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="keeper-gate" r=".71">
        <stop offset=".55" stop-color="#1e100c" stop-opacity="0"/>
        <stop offset="1" stop-color="#0f0e11" stop-opacity=".95"/>
      </radialGradient>
      <clipPath id="keeper-aperture"><rect width="146" height="126" rx="5"/></clipPath>
      <pattern id="keeper-holes" width="31" height="166" patternUnits="userSpaceOnUse">
        <rect width="31" height="166" fill="#261d1a"/>
        <rect x="8" y="5" width="15" height="10" rx="2" fill="#947c59"/>
        <rect x="8" y="151" width="15" height="10" rx="2" fill="#947c59"/>
      </pattern>
      <g id="keeper-gallery">
        <rect width="146" height="126" fill="url(#keeper-storm)"/>
        <path fill="#eae1c4" opacity=".38" d="M-5 43l48 -16 -21 9 51 -14 -61 22zM89 13L155 -1v4zM100 43l61 -28v9z"/>
        <path fill="#23404b" d="M0 80l32 -8 8 4 36 -6 19 9 23 -1 28 -8v60H0"/>
        <path stroke="#eedcbd" opacity=".63" d="M1 89h20m-17 -5h6m94 0h41m-22 3h11m-26 -7h14"/>
        <path stroke="#293034" stroke-width="4" d="M19 0v126M115 0v126M144 0v126M0 61h146"/>
        <path fill="#262326" d="M32 0h62l-5 15v64l9 7v40H29V83l8 -6V15Z"/>
        <rect x="38" y="16" width="50" height="59" rx="8" fill="#e4ab69"/>
        <path stroke="#563d2b" fill="none" stroke-width="2" d="${rings}"/>
      </g>
    </defs>
    <rect width="620" height="166" rx="6" fill="url(#keeper-holes)"/>
    ${frames.map(exposure).join('')}
    <path d="M4 18H616M4 148H616" stroke="#c7905e" opacity=".48"/>
    <path d="M0 9L36 1H82L42 4L0 19ZM420 161L544 156L497 160L458 161ZM587 7L620 3V10Z" fill="#ffc784" opacity=".18"/>
    <rect width="620" height="166" rx="6" fill="url(#keeper-grain)" opacity=".13" stroke-width="1.1"/>
  </svg>`.replace(/>\s+</g, '><')
}
