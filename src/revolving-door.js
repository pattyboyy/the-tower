import { filmGrain } from './film-grain.js'

// A quarter turn brings an identical leaf back to the same piece of marble.
const glass = `
  <path d="M0 0H149V132H0Z" fill="url(#turn-pane)" stroke="#301f18" stroke-width="5"/>
  <path d="M9 9H139V122H9Z" fill="none" stroke="#caefe3" stroke-opacity=".64" stroke-width="1.6"/>
  <path d="M10 11H138L132 17H16L14 115L10 121ZM48 10L13 61V37L32 10ZM100 10L18 122H43L126 10ZM133 58L88 122H97L133 71Z" fill="#e6fbee" opacity=".21"/>
  <path d="M2 61H149M2 71H149M2 126H149" stroke="#37221b" stroke-width="7"/>
  <path d="M2 60H149M2 70H149M2 125H149" stroke="url(#turn-rail)" stroke-width="4"/>
  <path d="M2 58H149M2 68H149M2 123H149" stroke="#f7d788"/>
  <path d="M2 2H153" stroke="url(#turn-rail)" stroke-width="6"/>`

const jamb = `
  <path d="M1 1H129V192L3 225Z" fill="url(#turn-stone)"/>
  <path d="M11 184L115 160V13H11ZM17 176L109 156V19H17Z" fill="none" stroke="#9c7744" stroke-width="2"/>
  <path d="M38 28V148M65 28V141M92 28V135M17 55H109" stroke="#241c19" stroke-width="2"/>
  <path d="M47 68L64 54L81 68V131L64 146L47 131Z" fill="#36241c" stroke="#ce9f5d" stroke-width="3"/>
  <path d="M52 73L64 61L76 73V126L64 136L52 126Z" fill="url(#turn-lamp)" stroke="#eaba6e"/>
  <path d="M52 76L64 89L76 76M52 117L64 104L76 117M64 64V133" stroke="#88431f" fill="none" stroke-width="2"/>
  <circle cx="64" cy="96" r="62" fill="url(#turn-halo)"/>
  <path d="M1 201L125 175V190L1 231Z" fill="#130f11" stroke="#c49857" stroke-width="2"/>
  <path d="M108 32H128V180H108Z" fill="url(#turn-post)" stroke="#2a1f17" stroke-width="3"/>
  <path d="M103 171H134V186H103Z" fill="url(#turn-rail)" stroke="#2f211b" stroke-width="3"/>`

// The near panel must cover the far one on each side, even after
// reaching the edge-on position at 90 degrees.
const hub = `
      <rect x="-10" y="0" width="20" height="132" fill="url(#turn-post)" stroke="#301d14" stroke-width="2"/>
      <path d="M-15 116H15V134H-15Z" fill="url(#turn-post)" stroke="#482811" stroke-width="2"/>
      <ellipse cy="117" rx="15" ry="4" fill="#eaba66"/>`
const leaves = [2, 1, 3, 0]

export function revolvingDoor(animate) {
  return `<svg class="brass-door${animate ? ' playing' : ''}" viewBox="0 0 560 254" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <g id="turn-end"><rect x="-5" width="10" height="132" rx="2" fill="url(#turn-post)" stroke="#382319" stroke-width="2"/><path d="M-2 6V127" stroke="#ffe7af" stroke-width="1.5"/></g>
      <g id="turn-leaf">${glass}</g>
      ${filmGrain('turn-grain')}
      <linearGradient id="turn-stone" x2=".7" y2="1">
        <stop stop-color="#152329"/><stop offset=".5" stop-color="#62523c"/><stop offset="1" stop-color="#2e2725"/>
      </linearGradient>
      <linearGradient id="turn-rail">
        <stop stop-color="#92562b"/><stop offset=".32" stop-color="#f7ce7c"/><stop offset=".63" stop-color="#9e6c38"/><stop offset="1" stop-color="#e4b35f"/>
      </linearGradient>
      <linearGradient id="turn-post">
        <stop stop-color="#6a3821"/><stop offset=".29" stop-color="#ffdd87"/><stop offset=".5" stop-color="#c28b45"/><stop offset=".81" stop-color="#6a3e29"/><stop offset="1" stop-color="#ae7b3d"/>
      </linearGradient>
      <linearGradient id="turn-pane" x2=".7" y2="1">
        <stop stop-color="#102532" stop-opacity=".76"/><stop offset=".62" stop-color="#4c8d87" stop-opacity=".32"/><stop offset="1" stop-color="#18363c" stop-opacity=".84"/>
      </linearGradient>
      <radialGradient id="turn-lamp">
        <stop stop-color="#fffbe0"/><stop offset="1" stop-color="#ffb84b"/>
      </radialGradient>
      <radialGradient id="turn-halo">
        <stop stop-color="#ffba43" stop-opacity=".61"/><stop offset="1" stop-color="#ec702f" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="turn-light" cx=".34" cy=".73" r=".71">
        <stop stop-color="#d0ecce"/><stop offset=".52" stop-color="#618d89"/><stop offset="1" stop-color="#132531"/>
      </radialGradient>
      <pattern id="turn-floor" width="110" height="34" patternUnits="userSpaceOnUse">
        <path fill="#243235" d="M0 0H110V34H0Z"/>
        <path fill="#979676" d="M0 17L55 0L110 17L55 34Z"/>
        <path stroke="#e6cca0" opacity=".53" d="M6 18L34 13L61 16L98 7M31 13L46 8" fill="none"/>
      </pattern>
    </defs>
    <rect x="1" y="2" width="558" height="250" fill="#181719"/>
    <path d="M2 154H558V252H2Z" fill="url(#turn-floor)"/>
    <path d="M102 14H458V164H102Z" fill="url(#turn-light)"/>
    <path d="M116 140V92L151 76V107H200V54L229 42V133H302V87H346V75H418V92H458V146Z" fill="#173540" opacity=".81"/>
    <path d="M161 115h11m8 0h7m22 -40h9m0 9h-9m106 21h11m9 0h11m6 -12h9m14 0h11m8 0h9" stroke="#ffda88" stroke-width="6"/>
    <path d="M144 106L168 61M156 115L168 94M188 83L222 15M239 147L268 97M287 96L317 40M351 134L378 84M395 113L419 69" stroke="#dbf5d9" stroke-width="2" opacity=".65"/>
    <path d="M28 250L62 211L101 202L61 238L81 235L59 252ZM530 250L498 211L469 205L505 239L484 235L506 252Z" fill="#e69c4b" opacity=".44"/>
    <path d="M47 238l32 -21M70 232l-18 16M493 220l22 16m-11 -2l11 12" stroke="#ffdd89" stroke-width="4" opacity=".6"/>
    <ellipse cx="280" cy="176" rx="172" ry="55" fill="#162326" stroke="url(#turn-rail)" stroke-width="5"/>
    <ellipse cx="280" cy="173" rx="156" ry="49" fill="url(#turn-light)" stroke="#ab8143" stroke-width="2"/>
    <g transform="translate(280 173) scale(1 .31)">
      <circle r="138" stroke="#26484b" stroke-width="12" fill="none"/>
      <circle r="138" stroke="#e3c17b" stroke-width="5" stroke-dasharray="3 9" fill="none"/>
      <circle r="52" fill="#1f363a" stroke="#e2b767" stroke-width="4"/>
      <g class="door-shadow"><path d="M-150 0H150M0 -150V150" stroke="#152829" stroke-width="21" opacity=".55"/></g>
    </g>
    <g transform="translate(280 41)">
      ${leaves.map(i => `
      ${i === 0 ? hub : ''}<g class="door-wing" style="--leaf:${i * 90 + 32}deg"><use href="#turn-leaf"/><use href="#turn-end"/></g>`).join('')}
    </g>
    ${jamb}<g transform="translate(560 0) scale(-1 1)">${jamb}</g>
    <path d="M103 32Q280 -28 457 32V48C409 105 151 105 103 48Z" fill="#2e221e" stroke="#c6944c" stroke-width="3"/>
    <path d="M108 34C151 85 409 85 452 34" fill="none" stroke="url(#turn-rail)" stroke-width="14"/>
    <path d="M108 34C151 85 409 85 452 34" fill="none" stroke="#63391c" stroke-width="7" stroke-dasharray="2 5"/>
    <path d="M109 29Q280 -19 451 29C408 74 152 74 109 29Z" fill="url(#turn-stone)" stroke="#deb37a" stroke-width="2"/>
    <path d="M280 14L307 45L280 77L253 45Z" fill="#19282a" stroke="#e4b96a" stroke-width="3"/>
    <path d="M266 49L280 27L294 49M271 54L280 40L289 54M280 44V62" stroke="#efbf75" fill="none" stroke-width="3"/>
    <rect x="2" y="2" width="556" height="250" fill="url(#turn-grain)" opacity=".21" stroke="#96663e" stroke-width="3"/>
  </svg>`
}
