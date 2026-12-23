// Forty straw nests seen from above. Pluck bulbs from the near end first,
// leaving an irregular edge where work on the chandelier stopped.
const missing = new Set([14, 15, 22, 23, 29, 30, 31, 38, 39])

function crate() {
  const straw = [[], [], []]
  const sockets = []
  for (let i = 0; i < 40; i++) {
    const x = 34 + (i % 8) * 41
    const y = 35 + Math.floor(i / 8) * 41
    for (let j = 0; j < 17; j++) {
      const angle = i * 4.2 + j * 2.4
      const radius = 17 + 3 * Math.sin(i * 11 + j * 3.8)
      const a = Math.round(x + radius * Math.cos(angle))
      const b = Math.round(y + radius * Math.sin(angle))
      const dx = Math.round(10 * Math.sin(angle + 0.5 * Math.cos(i + j)))
      const dy = Math.round(-10 * Math.cos(angle + 0.4 * Math.cos(j)))
      straw[j % 3].push(`M${a} ${b}l${dx} ${dy}`)
    }
    const tilt = Math.round(47 + 18 * Math.sin(3.9 * i) + 9 * Math.cos(i))
    sockets.push(`<g transform="translate(${x} ${y})">
      <circle r="17" fill="url(#crate-nest)"/>
      ${missing.has(i) ? '' : `<use href="#pearl-lamp" transform="rotate(${tilt})"/>`}
    </g>`)
  }
  return straw.map((lines, i) =>
    `<path d="${lines.join('')}" stroke="${['#704427', '#b0793d', '#dcae61'][i]}" stroke-width="${1.8 - 0.49 * i}"/>`,
  ).join('') + sockets.join('')
}

export function bulbDocket(reduced) {
  return `<svg class="bulb-docket${reduced ? '' : ' unpacked'}" viewBox="0 0 540 236" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="crate-nest">
        <stop stop-color="#180d0a"/><stop offset=".72" stop-color="#28160c"/><stop offset="1" stop-color="#382414" stop-opacity=".35"/>
      </radialGradient>
      <radialGradient id="pearl-opal" cx=".31" cy=".27" r=".78">
        <stop stop-color="#fffde6"/><stop offset=".36" stop-color="#ebdcb1"/><stop offset=".74" stop-color="#949988"/>
        <stop offset=".94" stop-color="#576761"/><stop offset="1" stop-color="#d2af76"/>
      </radialGradient>
      <linearGradient id="pearl-cap">
        <stop stop-color="#512f1e"/><stop offset=".27" stop-color="#fcd786"/><stop offset=".6" stop-color="#ad7336"/>
        <stop offset=".87" stop-color="#62442b"/><stop offset="1" stop-color="#b69b60"/>
      </linearGradient>
      <linearGradient id="crate-paper" x2=".54" y2="1">
        <stop stop-color="#b88c52"/><stop offset=".28" stop-color="#ecd199"/><stop offset=".61" stop-color="#d2ae73"/><stop offset=".62" stop-color="#e3c285"/><stop offset="1" stop-color="#c59b63"/>
      </linearGradient>
      <clipPath id="crate-edge"><path d="M10 11H345V224H10Z"/></clipPath>
      <linearGradient id="crate-shine">
        <stop stop-color="#fff5ce" stop-opacity="0"/><stop offset=".59" stop-color="#fff5ce" stop-opacity=".34"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0"/>
      </linearGradient>
      <g id="pearl-lamp">
        <ellipse cy="1" rx="14" ry="20" fill="#120e0c" opacity=".8"/>
        <path d="M-6 11Q-6 8-10 3A13 13 0 1 1 10 3Q6 8 6 11Z" fill="url(#pearl-opal)"/>
        <path d="M-10 -8Q-10 -14-4 -15Q-3 -11-10 -8" fill="#ffffef"/>
        <path d="M-5 8H5V17H-5ZM-7 11H7V13H-7Z" fill="url(#pearl-cap)"/>
        <path d="M-5 10H5M-4 17H4" stroke="#462817" stroke-width="1.4"/>
        <path d="M-3 18H3" stroke="#d9c897"/>
      </g>
    </defs>
    <path fill="#86552d" d="M3 9L348 3 356 229 10 234Z"/>
    <path fill="#39200e" stroke="#c59558" stroke-width="2" d="M10 11H345V224H10Z"/>
    ${crate()}
    <g clip-path="url(#crate-edge)">
      <path class="opal-sheen" fill="url(#crate-shine)" opacity="0" d="M52 12H180L111 222H-17Z"/>
    </g>
    <g transform="translate(352 26) rotate(-5 85 92)">
      <path fill="url(#crate-paper)" d="M0 19L19 0H168V179L159 177 153 181 126 178 117 180 0 179Z"/>
      <path fill="none" stroke="#7f4a29" stroke-width="1.6" d="M7 23L23 7H161V171H7ZM15 99H153M15 103H153"/>
      <circle cx="24" cy="24" r="7" fill="#332319" stroke="#af7636" stroke-width="3"/>
      <path fill="none" stroke="#e7c68b" stroke-width="2" d="M24 25Q-5 42-8 -5Q10 -24 24 25"/>
      <path fill="none" stroke="#7e4a28" stroke-width="2" d="M84 12V32M57 24Q84 43 111 24M66 29V37M102 29V37M54 21H60M108 21H114M63 39H69M99 39H105M84 34V44"/>
      <g text-anchor="middle" font-family="Georgia,serif" font-weight="bold" fill="#44251b">
        <text x="84" y="62" font-size="15" letter-spacing="2">FOR THE</text>
        <text x="84" y="94" font-size="37" letter-spacing="2">GALA</text>
        <g transform="rotate(3 84 135)" fill="#8e3122">
          <text x="84" y="125" font-size="15" letter-spacing="2">FITTED BY</text>
          <text x="84" y="158" font-size="35">23:45</text>
        </g>
      </g>
    </g>
  </svg>`
}
