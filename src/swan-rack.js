import { filmGrain } from './film-grain.js'

const grain = filmGrain('swan-dust')

// A second boot hangs further back on the same laces. Keep both runners
// visible below the heel, with a thin line of window light on the steel.
const boot = `
  <g id="swan-boot" stroke-linejoin="round">
    <path fill="none" stroke="#d8b17d" stroke-width="3" d="M-48 62Q-49 15 0 0Q-12 27 6 70"/>
    <path fill="#171d20" d="M-68 149H-15L-23 180H-67Z"/>
    <path fill="url(#swan-ice)" stroke="#141c24" stroke-width="2" fill-rule="evenodd" d="M-69 177H-21V182Q-36 182-34 198H28Q39 168 22 167L23 159H91V167Q76 168 80 189Q92 184 98 174Q101 198 72 204Q44 211-85 208V198H-59Q-53 185-69 182ZM44 197L70 193Q67 169 59 168Q48 167 44 197"/>
    <path fill="none" stroke="#eafaff" stroke-width="2.6" d="M-83 206Q47 209 72 202Q90 198 96 186M-57 198L-52 183M37 195L45 170"/>
    <path fill="#432e27" stroke="#12181b" stroke-width="3" d="M-70 149Q-34 145 0 152T99 146L96 161Q69 174 11 164T-68 161Z"/>
    <path fill="currentColor" stroke="#191f24" stroke-width="3" d="M-65 154Q-74 142-66 114L-68 51Q-46 42-5 51Q-3 80 21 98L45 116C64 124 100 119 99 148Q79 164 18 154Q-32 146-65 154Z"/>
    <path fill="url(#swan-glaze)" d="M-65 154Q-74 142-66 114L-68 51Q-46 42-5 51Q-3 80 21 98L45 116C64 124 100 119 99 148Q79 164 18 154Q-32 146-65 154Z"/>
    <path fill="#120f19" opacity=".46" d="M-66 55Q-37 50-5 56L-2 66Q-40 60-66 66ZM-65 153L-67 115Q-28 106-11 149ZM45 155Q48 129 73 124Q92 124 96 147Z"/>
    <path stroke="#e7b780" stroke-width="1.8" opacity=".83" fill="none" stroke-dasharray="3 3" d="M-63 119Q-35 110-16 144M50 152Q53 131 75 127M-66 69L-33 67Q-22 118 35 131"/>
    <path stroke="#fce7bc" fill="none" stroke-width="2" d="M-65 53Q-46 46-8 52M48 119Q91 122 95 136M-64 157Q-37 149 17 159T96 154"/>
    <path stroke="#171920" stroke-width="9" fill="none" d="M-17 52Q-10 101 43 121"/>
    ${[[-20, 63], [-16, 76], [-10, 89], [-1, 99], [10, 108], [22, 115], [35, 121]].map(([x,y]) =>
      `<g transform="translate(${x} ${y})"><circle r="4" fill="#252628" stroke="#bc8956" stroke-width="2"/><path d="M0 0q8 1 16-9" fill="none" stroke="#eed8a7" stroke-width="3"/></g>`
    ).join('')}
  </g>`

// The lettering and handwritten initials appear only on the paid side.
const docket = `
  <g class="swan-paid" text-anchor="middle" fill="#303637" font-family="Georgia,serif">
    <path stroke="#995538" fill="none" stroke-width="2" d="M-97 28H97V144H-97ZM-91 34H91V138H-91ZM-91 76H91M-91 104H91"/>
    <text font-weight="bold" font-size="20" letter-spacing="1.6" y="55">BLACK SWAN</text>
    <text font-size="16" letter-spacing="2.6" y="72">BLADE SHOP</text>
    <text font-size="15" y="95" letter-spacing=".45">TO BE CALLED FOR</text>
    <g transform="translate(-45 122) rotate(-7)" fill="#a73926">
      <rect x="-34" y="-14" width="68" height="27" fill="none" stroke="#a73926" stroke-width="2"/>
      <text font-size="22" font-weight="bold" letter-spacing="2" y="8">PAID</text>
    </g>
    <path class="swan-initials" fill="none" stroke="#153950" stroke-linecap="round" stroke-width="3.1" d="M36 111C14 105 4 122 25 118 6 119 2 141 35 126M41 130h.6M55 114Q69 109 78 111M69 111 57 132M48 134 70 128M77 129h.6"/>
  </g>`

export function swanRack(read, moving) {
  const play = read && moving
  return `<svg class="swan-rack${play ? ' playing' : ''}" viewBox="0 0 560 254" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${grain}
      <radialGradient id="swan-wall" cx=".38" cy=".33" r=".73">
        <stop stop-color="#658078"/>
        <stop offset=".62" stop-color="#26404b"/>
        <stop offset="1" stop-color="#111d29"/>
      </radialGradient>
      <linearGradient id="swan-ice" x2=".93" y2=".4">
        <stop stop-color="#546770"/>
        <stop offset=".32" stop-color="#dae3de"/>
        <stop offset=".52" stop-color="#69727c"/>
        <stop offset=".71" stop-color="#fff0cd"/>
        <stop offset="1" stop-color="#829da4"/>
      </linearGradient>
      <linearGradient id="swan-glaze" x1=".3" y1="0" x2=".05" y2=".9">
        <stop stop-color="#ffe2ac" stop-opacity=".32"/>
        <stop offset=".37" stop-color="#fff3d1" stop-opacity="0"/>
        <stop offset=".75" stop-color="#182131" stop-opacity=".42"/>
        <stop offset=".92" stop-color="#94b5bb" stop-opacity=".19"/>
        <stop offset="1" stop-color="#110e18" stop-opacity=".38"/>
      </linearGradient>
      <linearGradient id="swan-manila" x2=".47" y2="1">
        <stop stop-color="#e4ae69"/>
        <stop offset=".48" stop-color="#ffe8b1"/>
        <stop offset=".96" stop-color="#d69d5f"/>
      </linearGradient>
      ${boot}
    </defs>
    <path fill="url(#swan-wall)" d="M0 0H560V254H0Z"/>
    <path fill="none" stroke="#162028" opacity=".48" stroke-width="4" d="M40 0V254M182 0V254M325 0V254M468 0V254"/>
    <path fill="#432f28" d="M0 5H560V33H0Z"/>
    <path fill="none" stroke="#936440" stroke-width="4" d="M0 8H560M0 25H560"/>
    <path fill="none" stroke="#e8bd86" stroke-width="2" d="M0 8H560M110 20Q280 77 450 20"/>
    <g transform="translate(110 19)">
      <g class="swan-boots">
        <use href="#swan-boot" color="#111c22" transform="rotate(7) scale(.86)"/>
        <use href="#swan-boot" color="#513533" transform="rotate(-5)"/>
      </g>
      <circle r="6" fill="#dca66b" stroke="#32241f" stroke-width="3"/>
    </g>
    <g transform="translate(450 19) scale(-.91 .91)">
      <g class="swan-boots">
        <use href="#swan-boot" color="#ae9781" transform="rotate(10) scale(.86)"/>
        <use href="#swan-boot" color="#ffedcc" transform="rotate(-6)"/>
      </g>
      <circle r="6" fill="#dca66b" stroke="#32241f" stroke-width="3"/>
    </g>
    <g transform="translate(280 55)">
      <g class="swan-tag" transform="${read ? 'rotate(0)' : 'rotate(-9) scale(.56)'}">
        <path fill="#080e13" opacity=".55" transform="translate(4 9)" d="M-108 25-77-4H77L108 25V155H-108Z"/>
        <path fill="url(#swan-manila)" stroke="#6f4026" stroke-width="2" d="M-108 25-77-4H77L108 25V155H-108Z"/>
        <circle cy="11" r="9" fill="#603c26" stroke="#cc9451" stroke-width="3"/>
        <path d="M-7-11Q-11 12 0 11T4-12" fill="none" stroke="#f7d29a" stroke-width="4"/>
        ${!read || play ? '<g class="swan-blank" fill="#392e2b"><path d="M-54 67Q-35 77-21 54Q-3 88 28 81C48 81 12 30 55 39L69 51L52 49C26 50 77 99 21 110Q-18 120-54 67Z"/><path d="M-67 115H48M-22 123H68M-96 23V142H96V23" fill="none" stroke="#8f5933" stroke-width="4"/></g>' : ''}
        ${read ? docket : ''}
      </g>
    </g>
    <rect width="560" height="254" fill="url(#swan-dust)" opacity=".115"/>
  </svg>`
}
