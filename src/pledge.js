// Thirty-four stopped watches. Each dial reads 11:40, even when the
// case lies at an angle. The name only shows after counting the tray.
export function velvetTray(counted) {
  const watches = Array.from({ length: 34 }, (_, i) => {
    const col = i % 7,
      row = Math.floor(i / 7)
    const a = Math.round(9 * Math.sin(i * 4.44))
    const x = 46 + col * 69 + 1.25 * Math.sin(i * 3.4)
    const y = 53 + row * 63 + 1.9 * Math.cos(i * 1.76)
    const metal = ['#daad69', '#bdc1b7', '#ca8855', '#dcba78', '#9eaaaf'][i % 5]
    const last = counted && i === 33
    const chain = last ? 'M0 -28Q28 -34 34 -13T58 -19' : 'M0 -28Q17 -34 21 -26T26 -23'
    return `<g transform="translate(${x} ${y}) rotate(${a})" color="${metal}">
      <path d="${chain}" stroke="#b4986f" stroke-width="1.05" fill="none"/>
      <use href="#bureau-case"/>
      <circle r="${14.8 + 1.22 * Math.sin(i * 9)}" fill="${['#d7c494', '#f0deae', '#c6beac', '#f1d5a8'][i % 4]}"/>
      <use href="#bureau-hands"/>
      ${last ? '' : `<use href="#bureau-stub" transform="translate(25 -23) rotate(${-12 + 16 * Math.sin(i * 5)})"/>`}
    </g>`
  }).join('')
  return `<svg aria-hidden="true" class="velvet-tray" viewBox="0 0 520 340">
    <defs>
      <linearGradient id="bureau-edge" x1=".18" y1="0" x2=".7" y2="1">
        <stop stop-color="#e3b780"/><stop offset=".22" stop-color="#643d29"/>
        <stop offset=".49" stop-color="#bc8852"/><stop offset=".73" stop-color="#422322"/>
        <stop offset=".95" stop-color="#b27841"/><stop offset="1" stop-color="#603825"/>
      </linearGradient>
      <radialGradient id="bureau-velvet" cx=".41" cy=".45" r=".65">
        <stop stop-color="#9b4138"/><stop offset=".63" stop-color="#70242a"/><stop offset="1" stop-color="#2f131b"/>
      </radialGradient>
      <linearGradient id="bureau-glint" x2=".9" y2=".67">
        <stop stop-color="#fff8c2" stop-opacity=".04"/><stop offset=".21" stop-color="#fff8c2" stop-opacity=".77"/>
        <stop offset=".32" stop-color="#fff8c2" stop-opacity=".17"/><stop offset=".58" stop-color="#602e25" stop-opacity=".24"/>
        <stop offset=".78" stop-color="#321d21" stop-opacity=".53"/><stop offset=".9" stop-color="#f9d68e" stop-opacity=".25"/>
      </linearGradient>
      <g id="bureau-case">
        <ellipse cy="4" cx="1" rx="23" ry="21" fill="#180e16" opacity=".78"/>
        <circle cy="-27" r="4.5" stroke="currentColor" stroke-width="1.8" fill="none"/>
        <path stroke="currentColor" stroke-width="6" d="M0 -25v8"/>
        <circle r="21" fill="currentColor" stroke="#29171a" stroke-width="1.3"/>
        <circle r="20.2" fill="url(#bureau-glint)"/>
        <circle r="16.9" stroke="#fff5c4" stroke-width=".53" fill="#453029"/>
      </g>
      <g id="bureau-hands">
        <circle r="13.2" fill="none" stroke="#4a2e28" stroke-dasharray=".86 6.05" stroke-width="2.4"/>
        <path d="M-11.1 6.4L2 -1.16M0 1L-1.91 -10.8" fill="none" stroke="#321f1b" stroke-width="1.55"/>
        <circle r="1.4" fill="#976332"/>
        <path d="M-13 2 Q-12 -14 5 -12L-7 5Z" fill="#fff8e4" opacity=".24"/>
      </g>
      <g id="bureau-stub">
        <path d="M0 -3L5 0V17H-5V0Z" fill="#dec28f" stroke="#51302b" stroke-width=".61"/>
        <circle cy="0" r="1.1" fill="#654435"/>
        <path d="M-4 3H4M-3 6H3M-3 8H3M-3 10H2" stroke="#8c4836" stroke-width=".92"/>
      </g>
    </defs>
    <rect x="3" y="3" width="514" height="334" rx="6" fill="url(#bureau-edge)"/>
    <rect x="9" y="9" width="502" height="322" rx="3" fill="url(#bureau-velvet)" stroke="#211821" stroke-width="3"/>
    ${[82, 145, 208, 271].map((y) => `<path d="M12 ${y}H508" stroke="#41151e" stroke-width="2" opacity=".48"/>`).join('')}
    ${watches}
    ${
      counted
        ? `<g transform="translate(420 281) rotate(-5)">
      <path d="M-7 20L2 1H81V42H2Z" fill="#f0d297" stroke="#6d3829" stroke-width="2"/>
      <circle cx="2" cy="18" r="2.7" fill="#854e32"/>
      <text x="41" y="17" text-anchor="middle" style="stroke:none;text-shadow:none;fill:#863527;font:bold 13px Georgia;letter-spacing:.45px">PLEDGED</text>
      <text x="42" y="34" text-anchor="middle" style="stroke:none;text-shadow:none;fill:#291c19;font:bold 16px Georgia;letter-spacing:0">VALE, A.</text>
    </g>`
        : ''
    }
  </svg>`
}
