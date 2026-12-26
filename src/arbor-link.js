// The connection only becomes visible when Elias follows the wire.
// In the gallery the dial is on the right, seen from behind.
export function arborLink(followed, animate) {
  const studs = Array.from({ length: 12 }, (_, i) =>
    `<g transform="rotate(${i * 30})"><path d="M-5 -61Q0 -63 5 -61" stroke="#29191b" stroke-width="6" stroke-linecap="round"/>
      <circle cx="15" cy="-58" r="2.3" fill="#ffe4a1" stroke="#77401d"/></g>`,
  ).join('')
  const clip = `<g transform="translate(88 94)">
    <circle r="68" fill="#110f13" stroke="#965a31" stroke-width="3"/>
    <circle r="63" fill="none" stroke="url(#link-metal)" stroke-width="12"/>
    <circle r="70" fill="none" stroke="#c78a4b" stroke-width="5" stroke-dasharray="3 4.33"/>
    ${studs}
    <circle r="52" fill="url(#link-glass)" stroke="#eed099" stroke-width="3"/>
    <g fill="none" stroke="#633d27">
      <path d="M-52 0H52M0 -52V52M-37 -37L37 37M-37 37L37 -37" stroke-width="4"/>
      <circle r="41" stroke-width="2"/>
      <circle r="30" stroke="#371c0f" stroke-width="7"/>
    </g>
    <g class="link-clip">
      <path d="M-8 -21L5 -45L19 -42L16 -16Z" fill="url(#link-metal)" stroke="#331c15" stroke-width="3"/>
      <circle cx="11" cy="-43" r="8.5" fill="#26171a" stroke="#f8ba62" stroke-width="4"/>
      <circle r="26" fill="url(#link-metal)" stroke="#f8c78d" stroke-width="2"/>
      <circle r="18.5" fill="#391e13" stroke="#633917" stroke-width="2"/>
      <circle r="14" fill="url(#link-bronze)"/>
      <path d="M-6 -4L2 -9L9 -4V5L0 9L-7 4Z" fill="#3e2a23" stroke="#fee7a4" stroke-width="1.4"/>
    </g>
  </g>`
  const bell = `<g>
    <path fill="#15191a" stroke="#a7794b" stroke-width="2" d="M223 12H249V156H223Z"/>
    <path stroke="#906839" stroke-width="3" d="M228 13V155M243 13V155"/>
    <circle cx="236" cy="51" r="17" fill="url(#link-metal)" stroke="#382221" stroke-width="3"/>
    <circle cx="236" cy="51" r="10" fill="#130c10" stroke="#563219" stroke-width="2"/>
    <path d="M319 149V142L340 82L353 92V136H503L513 146V151Z" fill="#39251e" stroke="#9a6843" stroke-width="3"/>
    <path d="M340 137H509M322 146H511" stroke="#e6ab66" stroke-width="3"/>
    <path d="M434 47V33H425Q419 28 425 23H458Q464 28 458 33H449V47" fill="url(#link-bronze)" stroke="#3c2418" stroke-width="3"/>
    <path d="M434 40H449" stroke="#ffd690" stroke-width="2"/>
    <rect x="393" y="128" width="96" height="8" rx="3" fill="url(#link-bronze)" stroke="#391d0e" stroke-width="2"/>
    <g class="bell-dome">
      <path d="M382 120Q393 114 394 93C396 55 415 44 441 44S486 55 488 93Q489 114 500 120Z" fill="url(#link-bronze)" stroke="#f5c478" stroke-width="2"/>
      <path d="M399 78Q428 84 484 78M395 102Q439 110 487 102" fill="none" stroke="#75421d" stroke-width="2"/>
      <path d="M399 81Q428 87 484 81M395 105Q439 113 487 105" fill="none" stroke="#ffe09a" stroke-width="2"/>
      <path d="M474 91Q472 55 446 49Q469 60 467 91Z" fill="#fff2bf" opacity=".8"/>
      <rect x="379" y="117" width="124" height="11" rx="5" fill="url(#link-metal)" stroke="#572c14" stroke-width="2"/>
    </g>
    <g class="link-hammer">
      <path d="M342 51V92L363 127" fill="none" stroke="#211414" stroke-width="11"/>
      <path d="M342 51V92L363 127" fill="none" stroke="#d1a46c" stroke-width="6"/>
      <circle cx="342" cy="51" r="6" fill="#301b16" stroke="#f2c585" stroke-width="3"/>
      <circle cx="363" cy="127" r="9" stroke="#301516" fill="url(#link-metal)" stroke-width="2"/>
    </g>
    <circle cx="342" cy="91" r="9" fill="url(#link-metal)" stroke="#311e19" stroke-width="2"/>
    <path d="M338 95L346 87" stroke="#51352c" stroke-width="3"/>
  </g>`
  const gallery = `<g transform="translate(88 94)" fill="none" stroke="#f5c478" opacity=".32">
    <circle r="107" stroke-width="2"/>
    <circle r="111"/>
    <circle r="132" stroke-width="10" stroke-dasharray="1.7 12.12"/>
    <circle r="144" stroke-width="2"/>
    <path d="M0 0L194 -80M0 0L194 0M0 0L194 80" stroke-width="3"/>
  </g>`
  const line = followed ? 'M99 51L342 51' : 'M99 51Q214 98 365 68'
  return `<svg class="arbor-link${followed && animate ? ' pulling' : ''}" viewBox="0 0 540 174" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="link-metal" x2=".28" y2="1">
        <stop stop-color="#fff1c6"/><stop offset=".27" stop-color="#d69042"/><stop offset=".55" stop-color="#6f3720"/>
        <stop offset=".82" stop-color="#edba68"/><stop offset="1" stop-color="#97512b"/>
      </linearGradient>
      <linearGradient id="link-bronze">
        <stop stop-color="#54291b"/><stop offset=".28" stop-color="#b26630"/><stop offset=".55" stop-color="#e9aa50"/>
        <stop offset=".75" stop-color="#fff0a6"/><stop offset="1" stop-color="#8a4b25"/>
      </linearGradient>
      <radialGradient id="link-glass"><stop stop-color="#fff3b5"/><stop offset=".65" stop-color="#ffda8f"/><stop offset="1" stop-color="#e99344"/></radialGradient>
      <pattern id="link-grid" width="22" height="22" patternUnits="userSpaceOnUse">
        <path d="M0 22V0H22" fill="none" stroke="#e7d091" opacity=".21"/>
      </pattern>
      <clipPath id="link-frame"><rect x="6" y="6" width="528" height="162" rx="3"/></clipPath>
    </defs>
    <rect x="2" y="2" width="536" height="170" rx="5" fill="#152e32" stroke="#b38951" stroke-width="2"/>
    <g clip-path="url(#link-frame)">
      <rect width="540" height="174" fill="url(#link-grid)"/>
      <g transform="translate(540 0) scale(-1 1)">
        <g transform="${followed ? 'translate(0)' : 'translate(10 -44) scale(1.56)'}">
          ${followed ? '' : gallery}
          ${clip}
          ${followed ? bell : ''}
          <g class="link-wire" fill="none" stroke-linecap="round">
            <path d="${line}" stroke="#2d1512" stroke-width="6"/>
            <path d="${line}" stroke="#f5c478" stroke-width="3"/>
            <path d="${line}" stroke="#9c622f" stroke-dasharray="1 6" stroke-width="3"/>
          </g>
        </g>
      </g>
    </g>
    <rect x="6" y="6" width="528" height="162" rx="3" fill="none" stroke="#dfb673" opacity=".58"/>
  </svg>`
}
