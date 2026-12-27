// A tilted stack on the night desk. The old sheet carries pressure marks,
// so the high lip of the groove catches the light opposite the shadow.
const definitions = `<defs>
  <clipPath id="blot-frame"><rect width="560" height="240" rx="5"/></clipPath>
  <linearGradient id="blot-brass" x1="0" y1=".85" x2=".87" y2="0">
    <stop stop-color="#673621"/><stop offset=".36" stop-color="#e1a75a"/><stop offset=".56" stop-color="#ffe6a3"/>
    <stop offset=".82" stop-color="#a46730"/><stop offset="1" stop-color="#673721"/>
  </linearGradient>
  <linearGradient id="blot-paper" x2=".69" y2="1">
    <stop stop-color="#21443b"/><stop offset=".51" stop-color="#547b5c"/><stop offset="1" stop-color="#193b37"/>
  </linearGradient>
  <radialGradient id="blot-lamp" cx=".25" cy=".24" r=".84">
    <stop stop-color="#f9dc87" stop-opacity=".45"/><stop offset=".47" stop-color="#f2bd67" stop-opacity=".14"/>
    <stop offset="1" stop-color="#1d0e20" stop-opacity=".48"/>
  </radialGradient>
  <linearGradient id="blot-glow">
    <stop stop-color="#fff0a7" stop-opacity="0"/><stop offset=".49" stop-color="#fff4b9" stop-opacity=".33"/>
    <stop offset="1" stop-color="#ffdb74" stop-opacity="0"/>
  </linearGradient>
  <pattern id="blot-grain" width="57" height="37" patternUnits="userSpaceOnUse">
    <path d="M2 5l4 -1m4 12h2m7 -9l4 1m9 -4h6m12 4h1M1 25h3m6 8l2 -1m6 -6h3m10 -10h1m10 11l3 -1m4 9h2" stroke="#100f20" opacity=".21" stroke-width="1.5"/>
    <path d="M3 19h3m8 -9l1 1m5 10h1m4 13h1m11 -19l3 -1m-13 -12h1m-4 25h3m5 -6h1m19 -7h4M40 33l2 -2" stroke="#f9e9a9" opacity=".24" stroke-width="1.6"/>
  </pattern>
  <path id="blot-edge" d="M18 11L177 8 245 11 319 9 337 12 515 8 513 155 511 165 512 204 286 206 272 204 255 207 78 206 18 204Z"/>
</defs>`

const paper = `<g transform="rotate(-4 282 122)">
  <path fill="#180f18" d="M8 35L521 14 527 232 19 242Z"/>
  ${Array.from({ length: 6 }, (_, i) => `<use href="#blot-edge" x="${i % 3 * 3}" y="${26 - 4 * i}" fill="${i % 2 ? '#486453' : '#665538'}" stroke="#192222" stroke-width="2"/>`).join('')}
  <use href="#blot-edge" fill="url(#blot-paper)" stroke="#c9ae70" stroke-width="1.6"/>
  <use href="#blot-edge" fill="url(#blot-grain)"/>
  <path d="M25 193L186 197M341 199L438 198M508 70L506 148M80 14H210" fill="none" stroke="#ceb06e" opacity=".54"/>
  <g fill="#171929" opacity=".63">
    <path d="M55 66C65 57 47 50 66 49S81 59 79 64L94 72 78 70Q78 87 64 75L54 91 60 73 42 74Z"/>
    <circle cx="44" cy="88" r="4"/><circle cx="88" cy="47" r="2.5"/><circle cx="52" cy="35" r="2"/>
    <circle cx="417" cy="165" r="5"/><circle cx="425" cy="156" r="2.7"/><circle cx="434" cy="178" r="1.7"/>
  </g>
  <path d="M221 10A61 46 0 0 0 329 14M224 16Q229 35 247 36" fill="none" stroke="#533625" stroke-width="4" opacity=".39"/>
</g>`

const pen = `<g transform="translate(404 58) rotate(-19)">
  <path fill="#201923" opacity=".6" d="M-15 13L66 -4H189V34H60Z"/>
  <path fill="url(#blot-brass)" stroke="#573428" stroke-width="2" d="M0 0Q21 -1 41 -15L72 -11V11L41 15Q25 2 0 0Z"/>
  <path fill="#352331" d="M1 0L33 -1A4 4 0 1 1 33 1Z"/>
  <path fill="none" stroke="#795133" stroke-width="2" d="M27 -5L42 -11 53 0 42 11 27 5"/>
  <path fill="#211923" d="M56 -14L114 -11 122 -17H211V17H122L114 11 56 14Z"/>
  <path fill="url(#blot-brass)" d="M55 -15H61V15H55ZM107 -13H113V13H107ZM118 -17H124V17H118Z"/>
  <path stroke="#c5956e" stroke-width="4" opacity=".65" d="M63 -8L101 -6M129 -10H210"/>
</g>`

// Hand-drawn capitals in a single registration for both sides of each indentation.
const impression = `<g class="blotter-impression" transform="translate(86 104) scale(.97 1) rotate(-5) skewX(-12)" stroke-linecap="round" stroke-linejoin="round" fill="none">
  <defs><path id="blot-hand" d="
    M-6 14C3 6 21 -13 17 9L10 52Q16 65 28 57L42 55
    M54 5L76 3M65 4L61 54M50 57L74 54
    M83 56L89 3Q92 -3 94 6L118 55L124 0
    M141 6L137 56M134 5C190 -13 189 54 134 56
    M193 2L188 55M226 0L221 57M184 32L229 26
    M266 2C244 -5 232 23 237 43S271 60 277 28Q281 3 261 1
    M297 0L290 57Q302 52 321 55
    M331 56L340 0 357 44 383 0Q376 27 380 55L392 51"/></defs>
  <use href="#blot-hand" transform="translate(1 3.5)" stroke="#e6cb88" stroke-width="6"/>
  <use href="#blot-hand" stroke="#172e25" stroke-width="5.5"/>
  <path d="M0 75Q192 63 356 74L386 75" stroke="#d9b86d" stroke-width="4" opacity=".7"/>
  <path d="M0 73Q192 61 356 72L386 73" stroke="#182d29" stroke-width="3"/>
</g>`

export function deskBlotter(seen, motion) {
  return `<svg class="desk-blotter${seen && motion ? ' playing' : ''}" viewBox="0 0 560 240" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    ${definitions}
    <g clip-path="url(#blot-frame)">
      <rect width="560" height="240" fill="#522e23"/>
      <path d="M0 12L566 -22M0 230L563 194M0 238L563 202" stroke="#af6231" stroke-width="3"/>
      ${paper}
      ${seen ? impression : ''}
      <rect width="560" height="240" fill="url(#blot-lamp)"/>
      ${seen ? '<g class="blotter-ray" transform="translate(73)"><rect width="255" height="240" transform="skewX(31)" fill="url(#blot-glow)"/></g>' : ''}
      <g class="blotter-cover"${seen ? ' opacity="0"' : ''}>
        <g transform="rotate(-4 282 122)">
          <use href="#blot-edge" y="7" fill="#172225"/>
          <use href="#blot-edge" y="5" fill="#887145" stroke="#563521"/>
          <use href="#blot-edge" y="2" fill="#123634"/>
          <use href="#blot-edge" fill="url(#blot-paper)" stroke="#c8b872" stroke-width="2"/>
          <use href="#blot-edge" fill="url(#blot-grain)"/>
          <path d="M26 194L383 196M26 20L26 130" stroke="#d7ce94" stroke-width="2" opacity=".54"/>
          <path fill="#171727" d="M313 84Q302 67 324 69L342 63 331 73Q347 102 318 90L297 98Z" opacity=".78"/>
          <circle cx="349" cy="95" r="5" fill="#141827"/>
          <circle cx="334" cy="101" r="2.7" fill="#141827"/>
        </g>
        <path d="M97 86L208 76M129 96L225 90M83 157Q146 137 180 146T346 137" stroke="#1c3034" fill="none" stroke-width="5" stroke-dasharray="7 5 19 4 5 9" opacity=".42"/>
        <path d="M407 184Q464 165 487 113L495 184Z" fill="#18201d" opacity=".74"/>
        <path d="M415 184Q479 175 512 112Q503 172 415 184" fill="#b5b76d"/>
        <use href="#blot-edge" transform="rotate(-4 282 122)" fill="url(#blot-lamp)"/>
      </g>
      <g class="blotter-pen"${seen ? ' opacity="0"' : ''}>${pen}</g>
    </g>
  </svg>`
}
