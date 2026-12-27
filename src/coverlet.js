import { bedTag } from './claim-ticket.js'

// The open edge of the coverlet falls over the floorboards. Keep the card
// out of the first view entirely, including when the player skips motion.
export function coverlet(found, animate) {
  const quilt = 'M81 -12Q114 35 120 98T171 189Q181 171 218 181Q287 204 335 181T451 176Q514 186 569 139V-12Z'
  return `<svg class="coverlet${found ? ' lifted' : ''}${found && animate ? ' playing' : ''}" viewBox="0 0 540 210" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <clipPath id="bed-view"><rect x="3" y="3" width="534" height="204" rx="9"/></clipPath>
      <linearGradient id="bed-walnut" x2=".42" y2="1">
        <stop stop-color="#241618"/><stop offset=".57" stop-color="#46242a"/><stop offset="1" stop-color="#b36433"/>
      </linearGradient>
      <linearGradient id="bed-ticking" x2=".1" y2="1">
        <stop stop-color="#f9d695"/><stop offset=".54" stop-color="#b87a50"/><stop offset="1" stop-color="#633626"/>
      </linearGradient>
      <linearGradient id="bed-wine" x2=".95" y2=".16">
        <stop stop-color="#622021"/><stop offset=".11" stop-color="#ce6544"/><stop offset=".23" stop-color="#973227"/>
        <stop offset=".41" stop-color="#551920"/><stop offset=".61" stop-color="#af4530"/><stop offset=".83" stop-color="#842529"/><stop offset="1" stop-color="#48141b"/>
      </linearGradient>
      <pattern id="bed-stitch" width="65" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(-9)">
        <path d="M0 23L32.5 0 65 23 32.5 46Z" fill="none" stroke="#36141b" stroke-width="4" opacity=".36"/>
        <path d="M0 24L32.5 1 65 24 32.5 47Z" fill="none" stroke="#ffbd79" stroke-dasharray="4 3" opacity=".68"/>
        <path d="M25 23Q33 14 40 23Q32 32 25 23" fill="#571718"/><circle cx="32" cy="22" r="2.7" fill="#eb9964"/>
      </pattern>
      <filter id="bed-fibres"><feTurbulence baseFrequency=".52" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <g clip-path="url(#bed-view)">
      <rect width="540" height="210" fill="url(#bed-walnut)"/>
      <g transform="skewY(-6)">
        <path d="M0 150H540M0 211H540M87 150V211M427 211V270" fill="none" stroke="#221417" stroke-width="4"/>
        <path d="M0 153H540M0 214H540M21 183Q46 181 162 185M148 198L212 196M319 226L529 221M400 202L513 197" stroke="#f3b37c" opacity=".53" fill="none"/>
        <path d="M10 186L163 126H320M58 213L235 133H273" stroke="#e39c65" stroke-width="2.5" opacity=".44" fill="none"/>
      </g>
      <path d="M0 12H531V72L22 116 0 104Z" fill="#281619" stroke="#120d12" stroke-width="7"/>
      <path d="M-12 0L82 18Q127 65 199 54L551 14V51L45 94Q12 99 -12 71Z" fill="url(#bed-ticking)"/>
      <path d="M1 80Q29 96 67 86L535 46" stroke="#f3c197" fill="none" stroke-dasharray="3 4" stroke-width="3"/>
      <path d="M31 100H62L58 163Q44 178 35 166Z" fill="#211518" stroke="#100d11" stroke-width="4"/>
      <path d="M37 107L40 164M34 152L58 150" stroke="#ae693f" stroke-width="4"/>
      <path d="M-8 0V54Q53 43 98 80L142 39 329 13 331 -7Z" fill="#e9c9a1"/>
      <path d="M-8 52Q55 24 103 72L73 32 25 18 110 31 175 8 92 49 100 83Q48 48 -8 58Z" fill="#a6664d"/>
      ${found ? `<g class="tag-half" transform="translate(31 50) rotate(-6 223 94) scale(.72)">
        <path d="M132 117L185 36H500V180H185L132 140Z" fill="#190f13" opacity=".62" transform="translate(2 6)" clip-path="url(#claim-base)"/>
        <path d="M177 100C141 82 68 86 64 108S114 145 109 161" fill="none" stroke="#432519" stroke-width="9"/>
        <path d="M177 100C141 82 68 86 64 108S114 145 109 161" fill="none" stroke="#f6ce89" stroke-width="4" stroke-dasharray="5 2"/>
        <path d="M109 158l9 9m-9 -9l-2 12m2 -12l4 13" fill="none" stroke="#f5bf7f" stroke-width="2"/>
        ${bedTag()}
      </g>` : ''}
      <g class="quilt-fold">
        <path d="${quilt}" transform="translate(-9 11)" fill="#170c0f" opacity=".58"/>
        <path d="${quilt}" fill="url(#bed-wine)" stroke="#45141b" stroke-width="7"/>
        <path d="${quilt}" fill="url(#bed-stitch)"/>
        <path d="M130 87Q147 133 166 158Q245 145 336 168Q273 112 258 41Q293 112 368 147L513 92 287 170 177 170Z" fill="#300e1b" opacity=".34"/>
        <path d="M92 1Q124 36 132 98T175 176Q208 164 235 175T333 171Q378 154 474 168L549 142" stroke="#ee9964" stroke-width="3.5" fill="none"/>
      </g>
      <rect width="540" height="210" filter="url(#bed-fibres)" opacity=".18"/>
    </g>
    <rect x="3" y="3" width="534" height="204" rx="9" fill="none" stroke="#a07749" stroke-width="3"/>
  </svg>`
}
