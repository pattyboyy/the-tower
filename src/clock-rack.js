import { filmGrain } from './film-grain.js'

// The brass lips hide the lower lines of the cards. The nameplates
// and the vacant pocket are legible only after reading the rack.
function pocket(y, label, tilt) {
  return `<g transform="translate(21 ${y})">
    <rect width="217" height="96" rx="4" fill="#12191a" stroke="#93765a"/>
    <g transform="translate(13 10) rotate(${tilt} 93 32)">
      <path fill="url(#clock-paper)" d="M0 10L10 0H191V73H0Z"/>
      <path d="M3 10L12 2H189M6 14V65" fill="none" stroke="#fff6cb"/>
      <path d="M12 12H180M12 49H180M65 12V49" stroke="#647a70"/>
      <text x="24" y="38" fill="#365653" font-size="21" font-weight="bold">IN</text>
      <use href="#clock-in" transform="translate(78 40) rotate(-2)"/>
    </g>
    <use href="#clock-lip" y="64"/>
    ${label ? plate(label, 18, 68) : ''}
  </g>`
}

function plate(label, x, y) {
  return `<g transform="translate(${x} ${y})">
    <rect width="181" height="24" rx="2" fill="#191817" stroke="#daba78"/>
    <rect x="3" y="2" width="175" height="20" fill="#dbc599"/>
    <text x="90" y="18" text-anchor="middle" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#362e28">${label}</text>
  </g>`
}

function card(read) {
  return `<g class="clock-card${read ? '' : ' seated'}">
    <g transform="translate(260 11) rotate(-2.5 157 92) scale(.95)">
      <path fill="#100e13" opacity=".72" d="M5 24L23 8H319V194H5Z"/>
      <path fill="url(#clock-paper)" stroke="#fff2c6" d="M0 16L17 0H314V170L300 186H0Z"/>
      <path fill="#ad824f" d="M300 186L297 170H314Z"/>
      <path d="M11 24V174" stroke="#533c2c" stroke-width="8" stroke-dasharray="6 12"/>
      <path d="M22 9V176M25 9V176" stroke="#a54832" opacity=".8"/>
      <path d="M26 46H302M26 76H302M26 124H302M26 128H302M26 166H296M162 46V124" stroke="#496661" fill="none"/>
      <path d="M27 47H302M27 125H302" stroke="#fff7c9"/>
      <path fill="#734821" opacity=".14" d="M1 108L92 134L4 115M311 22L288 12L313 17M32 185L59 127L42 185"/>
      <text x="76" y="69" font-size="21" font-weight="bold" fill="#2e5554">IN</text>
      <use href="#clock-in" transform="translate(39 115) rotate(-4) scale(1.13)"/>
      ${read ? `<text x="39" y="34" font-size="28" font-weight="bold" fill="#182f32">VOSS, A.</text>
        <text x="216" y="34" font-family="Georgia,serif" font-size="26" font-style="italic" fill="#6c4730">Talent</text>
        <text x="210" y="69" font-size="21" font-weight="bold" fill="#2e5554">OUT</text>
        <text x="35" y="159" transform="rotate(-1 32 159)" font-size="23" font-family="Georgia,serif" font-style="italic" fill="#3a3838">Lobby, brochure, 23:20 —</text>` : ''}
      <path fill="url(#clock-grain)" opacity=".135" d="M0 16L17 0H314V170L300 186H0Z"/>
    </g>
  </g>`
}

export function clockRack(read, animate) {
  return `<svg class="clock-rack${read && animate ? ' lifting' : ''}" viewBox="0 0 586 258" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" font-family="monospace">
    <defs>
      ${filmGrain('clock-grain')}
      <linearGradient id="clock-paper" x2=".25" y2="1">
        <stop stop-color="#bc905c"/><stop offset=".15" stop-color="#f7e4b0"/>
        <stop offset=".72" stop-color="#e7ca90"/><stop offset="1" stop-color="#c29967"/>
      </linearGradient>
      <linearGradient id="clock-iron" x2=".1" y2="1">
        <stop stop-color="#7c715b"/><stop offset=".2" stop-color="#485351"/>
        <stop offset=".85" stop-color="#282e30"/><stop offset="1" stop-color="#10181c"/>
      </linearGradient>
      <linearGradient id="clock-brass" x2="1" y2=".08">
        <stop stop-color="#89613d"/><stop offset=".24" stop-color="#f4dc98"/>
        <stop offset=".56" stop-color="#bc8c47"/><stop offset="1" stop-color="#745238"/>
      </linearGradient>
      <text id="clock-in" fill="#932f20" font-weight="bold" font-size="32">18:00</text>
      <g id="clock-lip">
        <rect width="217" height="32" rx="3" fill="url(#clock-iron)"/>
        <path d="M0 0H217V5H0Z" fill="url(#clock-brass)"/>
        <path d="M1 1H117M178 1H207" stroke="#fff6c3"/>
        <path d="M2 6H216M2 31H213" stroke="#1b181a"/>
        <circle cx="9" cy="18" r="4" fill="#b59b65"/><circle cx="208" cy="18" r="4" fill="#856840"/>
        <path d="M7 21L11 15M205 17L211 19" stroke="#402f24" stroke-width="2"/>
      </g>
    </defs>
    <rect x="3" y="17" width="561" height="237" rx="9" fill="url(#clock-iron)" stroke="#997e56"/>
    <rect x="10" y="23" width="547" height="222" rx="5" fill="#202426" stroke="#191919" stroke-width="4"/>
    ${pocket(32, read && 'LIND, K. Colour', -1)}
    ${pocket(140, read && 'BROMAN, F. Stills', 1.5)}
    <rect x="250" y="31" width="296" height="205" fill="#101518" stroke="#76614c"/>
    <rect x="250" y="94" width="296" height="142" fill="url(#clock-iron)"/>
    <rect x="263" y="170" width="268" height="42" rx="4" fill="#090f14" stroke="#877758"/>
    <path d="M250 161H546V167H250ZM250 204H546V210H250Z" fill="url(#clock-brass)"/>
    <rect x="5" y="18" width="557" height="232" rx="6" fill="url(#clock-grain)" opacity=".135"/>
    ${read ? plate('HOLM, V. Continuity', 307, 213) : ''}
    ${card(read)}
    ${read ? '' : '<path fill="url(#clock-brass)" d="M250 159H546V165H250Z"/><rect x="250" y="165" width="296" height="71" fill="url(#clock-iron)"/>'}
  </svg>`
}
