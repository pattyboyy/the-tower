import { filmGrain } from './film-grain.js'

// Keep the ninth line empty. The punch shows the wood beneath the paper.
const marks = [
  '<path d="M-3-11Q2-19 6-8C6-3 15 0 13 9Q11 17-1 15C-18 17-17 4-10-1Q-4-5-3-11ZM1-11L3-20M1-15Q-8-13-10-21Q-1-23 1-15"/>',
  '<g transform="rotate(-22)"><path d="M0-9C-11-29-26-4-7 0M0-9C9-29 25-5 7 0M-7 4L-16 9M7 4L16 10M-3-10L-7-15M3-10L7-15"/><ellipse cy="4" rx="8" ry="12"/><path d="M-7 0H7M-7 7H7"/></g>',
  '<circle r="12" fill="#251711" stroke="#ad774c" stroke-width="3"/><path d="M-10 7Q1 18 10 7" stroke="#ffd899"/>',
  '<rect x="-17" y="-14" width="34" height="28" fill="#842b1c" stroke="#d78860"/><path d="M-13-10H13V10H-13ZM-9-5H9M-9 0H5M-9 5H8" stroke="#edab77" stroke-width="2"/>',
  '<path stroke-width="1.2" d="M-19-9H19M-19-4H19M-19 1H19M-19 6H19M-19 11H19"/><path d="M-16 5L-10-3M-3 5L3-3M10 5L16-3" stroke-width="5"/>',
  '<path d="M-16-9L-12 12H12L16-9M-15-3Q-11-8-7-3T1-3T9-3T15-3M-6 5H6"/>',
  '<path d="M-7 16C-15 0-3 0-5-10C-10-23 11-23 5-10C2 0 16 0 7 16ZM-5-7H5M-5-2H5"/>',
  '<path d="M8-10C-11-20-21 5-8 12S21 6 11-9L7-12M-9 14Q-18 8-14-4"/>',
]

const signatures = marks.map((mark, i) =>
  `<g transform="translate(${86 + i * 48.5} 159)">${mark}</g>`,
).join('')

const grain = filmGrain('cask-grain')

const rim = '<path d="M-44 58L-31-35H31L44 58ZM-29-35Q0-44 29-35Q0-27-29-35M-43 55Q0 66 43 55" stroke="#bedcce" fill="url(#cask-glass)" stroke-width="3"/><path d="M-29 46L-19-26M-21 21L-18-7M27 43L21 7" stroke="#fff2c5" stroke-width="4"/><path d="M-30-28Q0-19 30-28M-40 48Q0 54 40 48M-39 39Q0 46 39 39" stroke="#fcdf9a" stroke-width="2" fill="none"/><path d="M-6 9L0-1 6 9 0 17Z" fill="#ffe2ae" opacity=".6"/><ellipse cy="61" rx="46" ry="6" opacity=".37" fill="#190e08"/>'
const glasses = `
  <g transform="translate(162 131)">${rim}</g>
  <g transform="translate(284 146)">${rim}</g>
  <g transform="translate(406 126)">${rim}</g>`

const broached = `
  <g class="cask-tap" transform="translate(178 94)" stroke="#30221b" stroke-width="4">
    <ellipse fill="#866135" rx="35" ry="38"/>
    <ellipse fill="#433123" rx="27" ry="30"/>
    <path fill="#c49248" d="M-14-14H18L49 14Q58 20 58 42H36V27L-15 12Z"/>
    <path fill="#f2c875" d="M10 3V-32H24V13ZM-15-35H49V-25H-15Z"/>
    <path d="M36 42H59M-15-34H46" stroke="#ffe7ac" stroke-width="3"/>
  </g>
  <g class="cask-lamp" transform="translate(349 115)">
    <ellipse cy="77" rx="82" ry="10" fill="#271910"/>
    <circle r="129" fill="url(#cask-halo)"/>
    <path d="M-35-44C-42-105 42-105 35-44" stroke="#42261f" stroke-width="7" fill="none"/>
    <path d="M-34-39Q-49 6-32 55H32Q49 6 34-39Z" fill="#f6a033" stroke="#5f432b" stroke-width="6"/>
    <ellipse cy="11" rx="24" ry="40" fill="#ffe897"/>
    <path d="M-5 47Q-20 36 0-11Q21 30 8 47Z" fill="#fffee1"/>
    <path d="M-21-43Q-35 7-19 57M0-43V58M21-43Q35 7 19 57M-41-12Q0-4 41-12M-42 29Q0 37 42 29" stroke="#573620" fill="none" stroke-width="4"/>
    <path d="M-45-37L-33-52H-21L-18-65H18L21-52H33L45-37ZM-43 53H43L51 76H-51Z" fill="#79522f" stroke="#33261c" stroke-width="5"/>
    <path d="M-39-40H39M-40 58H40M-46 72H46" stroke="#f0c478" stroke-width="3"/>
  </g>`

const firkin = `
  <ellipse cx="282" cy="200" rx="241" ry="43" fill="#1f1514"/>
  <ellipse cx="282" cy="193" rx="235" ry="38" fill="#6c3b23" stroke="#c18c51" stroke-width="5"/>
  <path d="M80 208L451 170M143 223L505 185M58 190L306 164" stroke="#291e19" stroke-width="3"/>`

const notice = `
  <path d="M36 33L524 24 531 215 489 232 41 225Z" fill="#150f10"/>
  <path d="M33 28L521 19 525 201 491 225 41 217Z" fill="url(#cask-paper)" stroke="#ad7753" stroke-width="3"/>
  <path d="M36 32L521 23M49 204L481 213M259 29L269 217" stroke="#ffc276" stroke-width="2" opacity=".3"/>
  <path d="M525 201L489 199 491 225Z" fill="#c69159"/>
  <g class="cask-signatures" fill="none" stroke="#f7dda6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <g fill="#ffebc7" stroke="none" font-family="Georgia,serif" transform="rotate(-1 280 87)" text-anchor="middle" font-weight="bold">
      <text x="280" y="74" font-size="31" textLength="379" lengthAdjust="spacingAndGlyphs">NOT TO BE BROACHED</text>
      <text x="280" y="108" font-size="27" textLength="424" lengthAdjust="spacingAndGlyphs">TILL THE DISPUTE ENDS</text>
    </g>
    <path d="M72 119L485 117" stroke-width="2" opacity=".7"/>
    ${signatures}
    <path d="M68 186l36-1m12 1h36m13 0l36 1m12-1h36m13 1l36-1m12 0h36m13 0l36-1m12 1h36m13 0h36" stroke-width="2.7"/>
  </g>`

export function caskBill(read, moving, tapped) {
  const play = read && moving
  return `<svg class="cask-bill${play ? ' playing' : ''}" viewBox="0 0 560 246" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${grain}
      <radialGradient id="cask-halo">
        <stop stop-color="#ffe58a" stop-opacity=".96"/><stop offset="1" stop-color="#fd952a" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="cask-glass">
        <stop stop-color="#ceefd9" stop-opacity=".48"/><stop offset=".16" stop-color="#5ab3af" stop-opacity=".29"/>
        <stop offset=".48" stop-color="#15313b" stop-opacity=".54"/><stop offset=".8" stop-color="#84c7b9" stop-opacity=".22"/>
        <stop offset="1" stop-color="#fdcd88" stop-opacity=".49"/>
      </linearGradient>
      <linearGradient id="cask-wood" x2="0" y2="1">
        <stop stop-color="#251b18"/><stop offset=".6" stop-color="#713c23"/><stop offset="1" stop-color="#281710"/>
      </linearGradient>
      <linearGradient id="cask-paper" x2="1" y2=".25">
        <stop stop-color="#613824"/><stop offset=".53" stop-color="#915c37"/><stop offset="1" stop-color="#4e3025"/>
      </linearGradient>
      <linearGradient id="cask-light">
        <stop stop-color="#fbb74a" stop-opacity="0"/><stop offset=".52" stop-color="#ffda79" stop-opacity=".31"/><stop offset="1" stop-color="#fbb74a" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="cask-edge"><rect width="560" height="246" rx="8"/></clipPath>
    </defs>
    <g clip-path="url(#cask-edge)">
      <rect width="560" height="246" fill="url(#cask-wood)"/>
      <path d="M0 48H560M0 113H560M0 180H560" stroke="#241714" stroke-width="7"/>
      <path d="M0 52H560M0 117H560M0 184H560M123 84Q165 67 203 78T364 71M169 24Q239 14 292 22T437 25M32 166Q118 153 207 162T469 163" fill="none" stroke="#c67c3d" opacity=".46" stroke-width="2"/>
      <circle cx="280" cy="223" r="276" fill="none" stroke="#191718" stroke-width="26"/>
      <circle cx="280" cy="223" r="267" fill="none" stroke="#bd8755" stroke-width="3"/>
      ${read ? notice : firkin + (tapped ? broached : glasses)}
      ${play ? '<path class="cask-shine" fill="url(#cask-light)" d="M72 0H417L337 246H-8Z"/>' : ''}
      <rect width="560" height="246" fill="url(#cask-grain)" opacity=".14"/>
    </g>
  </svg>`
}
