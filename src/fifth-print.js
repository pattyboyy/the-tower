import { filmGrain } from './film-grain.js'

// Each exposure keeps the same shoreline. Bring up the line
// of light across the water a little later than the sky.
const plates = [
  ['101520', '2c3545', '121724', '080f1a'],
  ['142139', '526480', '243049', '0c1927'],
  ['293a52', '98a5b3', '38465a', '152434'],
  ['485875', 'e5c1b2', '4a5365', '1b2b3b'],
  ['5e6a83', 'ffb3a7', '636372', '2a3044'],
  ['a26a77', 'ffda99', '956455', '422c34'],
  ['7290a4', 'fff0b0', 'b78454', '5a3930'],
]

function gradient(i) {
  const [sky, band, water] = plates[i]
  return `<linearGradient id="bay-${i}" x2="0" y2="1">
    <stop stop-color="#${sky}"/><stop offset=".55" stop-color="#${band}"/>
    <stop offset=".64" stop-color="#${band}"/><stop offset="1" stop-color="#${water}"/>
  </linearGradient>`
}

// On the right bank the tall firs and boathouse break the skyline.
const bay = `
  <path fill="#fff6d3" opacity=".23" d="M0 27L41 30L15 31H0M84 14L51 19L84 17M1 49L60 45L45 49Z"/>
  <path d="M0 72L10 68L23 66L34 69L51 67L84 59V77H0Z" opacity=".31"/>
  <path d="M0 73L17 72L24 70L35 73L63 69L84 69V76H0Z" opacity=".53"/>
  <path d="M0 78L14 77L26 77L42 75L39 78L20 79H0M34 74L42 72L48 71L55 69L69 70L84 63V81L66 79L58 80L39 77Z"/>
  <defs><g id="bay-fir">
    <path d="M0 0L-2 10L-1 9L-4 16L-2 16L-6 23L-2 21L-7 28L-1 27V32H1V26L6 27L3 22L6 23L2 15L4 17L1 9L2 10Z"/>
  </g></defs>
  <use href="#bay-fir" transform="translate(69 39) scale(.86 1.16)"/>
  <use href="#bay-fir" transform="translate(60 48) scale(.76 .87)"/>
  <use href="#bay-fir" transform="translate(79 51) scale(.97 .83)"/>
  <path d="M28 75V69L34 65L42 66L46 70V75M45 75V65L51 59L59 65V75"/>
  <path d="M24 69L34 64L44 65L47 69M43 65L51 58L63 60L67 65"/>
  <path d="M29 70L34 66L37 69V74H29ZM47 65L51 61L54 65V73H47Z" fill="#ffebc3" opacity=".57"/>
  <path d="M32 75V71H35V75M49 73V66H52V73"/>
  <path d="M55 66H57V69H55M38 70H40V72H38M60 67H62V69H60" fill="#ffcd74"/>
  <path opacity=".52" d="M38 80L84 79V82L64 83L75 85L53 84L59 82ZM46 87L69 86L55 89ZM66 91L84 89V92L60 93Z"/>
  <path d="M0 83L25 82M27 86L47 85M2 90L19 89M25 93L54 92M0 100L38 98M8 106H20M29 113L68 110M50 98L84 96M42 102H65M5 118L48 117"
    stroke="currentColor" fill="none" opacity=".58"/>
  <path stroke="#fff8d7" opacity=".62" d="M3 79H19M12 81H23M17 84H31M9 86H20M22 88H36M14 92L23 91M5 94H17M19 96H39M12 103L29 102M22 106H47M4 112L26 111M47 95H63M53 87H63"/>
  <path d="M0 102L84 98V99L0 104ZM0 109L39 107L12 110ZM16 122L50 119L35 122ZM51 114L84 112V114Z" opacity=".55"/>
`

const thumb = `<g transform="translate(74 106) rotate(28)">
  <ellipse rx="12" ry="17" fill="url(#bay-wear)"/>
  <path d="${Array.from({ length: 9 }, (_, j) => {
    const r = j + 2
    return `M${-r} 3C${-r - 1} ${-2 * r} ${r} ${-2 * r} ${r} 0l-1 8`
  }).join('')}" stroke="#fffee3" fill="none" stroke-width=".68" opacity=".87"/>
</g>`

function exposure(i) {
  const ink = '#' + plates[i][3]
  return `<g class="bay-view" clip-path="url(#bay-mask)">
    <rect width="84" height="124" fill="url(#bay-${i})"/>
    <use href="#bay-shore" fill="${ink}" color="${ink}"/>
    <rect width="84" height="124" fill="#050916" opacity="${[0.82, 0.53, 0.27, 0.12, 0, 0, 0][i]}"/>
    ${i === 4 ? thumb : ''}
    <rect width="84" height="124" opacity=".105" fill="url(#bay-grain)"/>
  </g>`
}

export function fifthPrint(seen, animate) {
  const strip = plates.map((_, i) => `
    <g transform="translate(${18 + i * 75} 55)">
      <rect x="-2" y="-2" width="76" height="110" rx="2" fill="#0e141a" stroke="#a99772"/>
      <g transform="scale(.85)">${seen && i === 4 ? '<rect width="84" height="124" fill="#fff6cf"/>' : exposure(i)}</g>
    </g>`).join('')
  const print = seen ? `<g class="bay-mount">
    <g transform="translate(171 9) rotate(-3 109 103)">
      <rect x="-12" y="6" width="252" height="207" rx="3" fill="#0a1017" opacity=".76"/>
      <rect x="-17" width="252" height="207" rx="3" fill="#e2c9a2" stroke="#ffebc6"/>
      <rect x="-17" width="252" height="207" fill="url(#bay-grain)" opacity=".18"/>
      <rect x="42" y="6" width="134" height="171" fill="#211b20"/>
      <g transform="translate(53 9) scale(1.33)">${exposure(4)}</g>
      <path stroke="#695844" d="M-7 9H35M-7 12H21M184 168H225M184 171H207"/>
      <text x="109" y="196" text-anchor="middle" fill="#402931" font-family="Georgia,serif" font-size="17" font-style="italic" font-weight="bold">F.B. · FERRY STEPS · 05:52</text>
    </g>
  </g>` : ''
  return `<svg class="fifth-print${seen && animate ? ' lifting' : ''}" viewBox="0 0 558 228" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${plates.map((_, i) => gradient(i)).join('')}
      ${filmGrain('bay-grain')}
      <radialGradient id="bay-wear"><stop stop-color="#ffffe8" stop-opacity=".74"/><stop offset="1" stop-color="#fffddd" stop-opacity="0"/></radialGradient>
      <linearGradient id="bay-metal" x2="0" y2="1">
        <stop stop-color="#988772"/><stop offset=".12" stop-color="#504a46"/>
        <stop offset=".74" stop-color="#212328"/><stop offset=".94" stop-color="#756657"/><stop offset="1" stop-color="#37312c"/>
      </linearGradient>
      <clipPath id="bay-mask"><rect width="84" height="124" rx="1.7"/></clipPath>
      <g id="bay-shore">${bay}</g>
    </defs>
    <rect x="1" y="36" width="556" height="152" rx="5" fill="url(#bay-metal)" stroke="#17191c"/>
    <rect x="1" y="36" width="556" height="152" rx="5" fill="url(#bay-grain)" opacity=".22"/>
    <rect x="11" y="47" width="536" height="122" fill="#fff3b7" stroke="#342e2a" stroke-width="4"/>
    ${strip}
    <path d="M13 175H545M12 38H546" stroke="#f2dbb8" opacity=".6"/>
    <path d="M10 182H548" stroke="#252129" stroke-width="3"/>
    ${print}
  </svg>`
}
