// At the height of the little shelf in the first cask. The second
// flute belongs to the later pour. Only the nearer foot wears a ring.
function flute(taste) {
  return `<ellipse cx="-55" cy="203" rx="103" ry="10" fill="#260f1b" opacity=".72"/>
    <ellipse cx="0" cy="201" rx="44" ry="11" fill="#261320"/>
    ${taste ? `<g class="perry-wear" fill="none" stroke="#ffedc6">
      <ellipse cy="199" rx="45" ry="12" stroke-width="4.5" stroke-dasharray="26 6 84 4 15 6 59" opacity=".93"/>
      <path d="M-43 204Q-21 219 27 211M10 185Q37 184 46 196" stroke-width="1.5"/>
    </g>` : ''}
    <ellipse cy="199" rx="40" ry="9.5" fill="url(#perry-crystal)" stroke="#efb879" stroke-width="1.6"/>
    <path d="M-38 200Q-18 211 9 206L-12 204ZM12 197L36 201L19 204Z" fill="#fff6d8"/>
    <path d="M-21 198Q-4 195 -4 184V145Q-4 136 -18 127C-46 108 -46 61 -38 20H38C46 61 46 108 18 127Q4 136 4 145V184Q4 195 21 198Q0 204 -21 198" fill="url(#perry-crystal)" stroke="#fff1ce" stroke-width="1.6"/>
    <path d="M-38 41C-43 94 -31 127 0 130C31 127 43 94 38 41Z" fill="url(#perry-juice)"/>
    <path d="M-37 42Q-42 108 -6 124Q-28 115 -22 38Z" fill="#9b4b16" opacity=".58"/>
    <path d="M-35 82Q-21 123 14 118L3 128Q-24 124 -35 82" fill="#fff9a5"/>
    <ellipse cy="41" rx="38" ry="6.5" fill="#ffd768" stroke="#fff8ba" stroke-width="2"/>
    <path d="M-36 41Q-17 48 29 42Q19 48 -21 46Z" fill="#a15e19"/>
    <ellipse cy="20" rx="38" ry="7" fill="#ffcb7b" fill-opacity=".1" stroke="#ffedc9" stroke-width="2"/>
    ${taste ? `<g class="perry-bead" transform="translate(6 58)">
      <circle r="5.8" fill="#ae571a" stroke="#ffef84" stroke-width="1.8"/>
      <circle cx="-1.4" cy="-1.9" r="1.85" fill="#fff"/>
      <path d="M-3 2Q0 5 3 1" stroke="#ffffce" stroke-width="1.6" fill="none"/>
    </g>` : ''}
    <path d="M-37 25Q-45 81 -31 105L-34 55L-31 28ZM-28 29L-29 65L-24 28ZM27 43Q39 61 24 105Q39 86 34 46Z" fill="#fffada" opacity=".73"/>
    <path d="M-32 16L-18 14M-35 36L-37 67M35 75L33 91M-19 123L-8 131M-2 149V185L-6 192" stroke="#fff" stroke-width="2.5" fill="none"/>
    <path d="M18 87Q9 78 19 57Q24 81 18 87M16 89L26 92L20 94L21 113L17 111Z" fill="#fffbc0"/>
    <path d="M-6 142L1 135L7 143L-2 149Z" fill="#ffefc7"/>`
}

export function tastingGlass(tasted, poured, approach) {
  const play = tasted && approach
  return `<svg class="tasting-glass${play ? ' playing' : ''}" viewBox="0 0 560 236" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="perry-crystal">
      <stop stop-color="#f6d596"/><stop offset=".17" stop-color="#493447" stop-opacity=".63"/>
      <stop offset=".53" stop-color="#d49771" stop-opacity=".18"/><stop offset=".79" stop-color="#fff8c4" stop-opacity=".88"/><stop offset="1" stop-color="#8b553a"/>
    </linearGradient>
    <linearGradient id="perry-juice" x2=".23" y2="1">
      <stop stop-color="#9a4613"/><stop offset=".36" stop-color="#dc8615"/><stop offset=".76" stop-color="#ffe659"/><stop offset="1" stop-color="#f7af17"/>
    </linearGradient>
    <radialGradient id="perry-plush" cx=".64" cy=".38" r=".63">
      <stop stop-color="#c77860"/><stop offset=".47" stop-color="#713343"/><stop offset="1" stop-color="#241329"/>
    </radialGradient>
    <linearGradient id="perry-oak" x2=".88" y2=".26">
      <stop stop-color="#281321"/><stop offset=".45" stop-color="#783c29"/><stop offset=".81" stop-color="#e29a4a"/><stop offset="1" stop-color="#854224"/>
    </linearGradient>
    <radialGradient id="perry-pear" cx=".68" cy=".39" r=".6">
      <stop stop-color="#fff5a1"/><stop offset=".46" stop-color="#f6c957"/><stop offset=".76" stop-color="#bd892a"/><stop offset="1" stop-color="#574124"/>
    </radialGradient>
    <pattern id="perry-pile" patternUnits="userSpaceOnUse" width="37" height="15">
      <path d="M1 4l7 -2M12 14l14 -4M22 6l9 -3M5 11l6 -2" stroke="#ffc892" opacity=".078"/>
      <path d="M3 8l15 -5M30 13l5 -2" stroke="#160e23" opacity=".17"/>
    </pattern>
  </defs>
  <rect width="560" height="236" fill="#241321"/>
  <path d="M0 58Q247 -68 560 36V192H0" fill="url(#perry-plush)"/>
  <path d="M0 62Q247 -64 560 40" fill="none" stroke="#da8d64" stroke-width="3"/>
  <path d="M70 34L89 141M165 8L180 122M286 0L290 121M396 7L389 130M503 25L487 141" stroke="#351524" opacity=".65" stroke-width="5"/>
  <path d="M75 34L94 141M170 8L185 122M291 0L295 121M401 7L394 130" stroke="#f59668" opacity=".3" stroke-width="2"/>
  <path d="M0 144Q232 54 560 143V204H0" fill="url(#perry-plush)" stroke="#341628" stroke-width="8"/>
  <path d="M0 151Q223 62 560 151" stroke="#da866f" stroke-width="3" fill="none" opacity=".55"/>
  <path d="M0 64Q247 -62 560 42V196H0" fill="url(#perry-pile)"/>
  <path d="M407 132L560 78V202L407 224" fill="#3d1d25"/>
  <path d="M407 132L560 78V99L419 144Z" fill="url(#perry-oak)" stroke="#ecae69" stroke-width="2"/>
  <ellipse cx="478" cy="112" rx="30" ry="4.8" transform="rotate(-17 478 112)" fill="#3c1919" opacity=".84"/>
  <path d="M485 37C482 66 438 82 458 107Q470 120 488 113C533 106 497 63 494 46Q491 38 485 37" fill="url(#perry-pear)"/>
  <path d="M468 81l-4 6M473 75l-2 3M471 91l-3 3M499 100l4 -4M495 104l-2 2M475 98l1 -2" stroke="#79441c" stroke-width="2" opacity=".54"/>
  <path d="M490 43Q490 26 479 17" fill="none" stroke="#371e1c" stroke-width="5"/>
  <path d="M486 26Q454 12 431 41Q471 44 486 26" fill="#616631" stroke="#b1803b"/>
  <path d="M481 26L440 38M497 64L503 78M505 80L506 86" stroke="#fff49a" stroke-width="2.5"/>
  <path d="M0 178L560 142V236H0" fill="url(#perry-oak)" stroke="#441927" stroke-width="5"/>
  <path d="M0 180L560 144M0 196Q89 185 171 186T440 166L560 163M0 220C180 193 310 216 560 185M0 234L216 221L490 215L560 209" stroke="#ffd379" stroke-width="2" fill="none" opacity=".45"/>
  <path d="M0 207L560 176M0 229Q188 210 300 217T560 195M385 236L560 219" fill="none" stroke="#370f1c" opacity=".7" stroke-width="3"/>
  <path d="M0 180L560 144V236H0" fill="url(#perry-pile)"/>
  ${poured ? `<g transform="translate(343 15) scale(.81)">${flute(false)}</g>` : ''}
  <g transform="translate(${poured ? 201 : 253} 0)">${flute(tasted)}</g>
  </svg>`
}
