// The marks are too small to read across the landing. Group each pencil
// into a single path, so the list doesn't need six hundred DOM nodes.
function register() {
  const type = []
  const marks = [[], [], [], []]
  for (let i = 0; i < 600; i++) {
    const x = 24 + Math.floor(i / 50) * 41.6
    const y = 61 + (i % 50) * 3
    const start = x.toFixed(1)
    const width = 11 + Math.floor(8 * (1 + Math.sin(i * 13.1 + 17 * Math.cos(i))))
    type.push(`M${start} ${y}h4m3 0h${width}`)
    // The exception in the first red run is 4B. Forty other lines
    // survive among the later entries, with gaps between the rulings.
    if (i === 201 || (i >= 240 && ((i - 240) * 97) % 360 < 40)) continue
    const pencil = i < 240 ? 0 : 1 + (Math.floor((i - 240) / 23) % 3)
    marks[pencil].push(`M${(x - 1).toFixed(1)} ${y}l${width + 10} ${((i * 7) % 13 - 6) / 10}`)
  }
  const colours = ['#a12319', '#5e5144', '#693931', '#424852']
  return `
    <text x="270" y="43" text-anchor="middle" style="fill:#412c22;font:bold 24px 'Courier New',monospace;letter-spacing:5px">TENANTS</text>
    <path d="M23 36H179m182 0H517M23 52H517M23 215H517" stroke="#603825" stroke-width="1.2"/>
    <path d="M166 36l7 -4 7 4 -7 4ZM360 36l7 -4 7 4 -7 4Z" fill="#633421"/>
    <path d="${type.join('')}" stroke="#3a261d" stroke-dasharray=".85 .81" stroke-width="1.45"/>
    ${marks.map((lines, i) => `<path d="${lines.join('')}" stroke="${colours[i]}" stroke-width="1.1"/>`).join('')}
  `
}

// The neighbouring type is out of focus. Only the entry named in the
// passage resolves. The ruler left a compressed lip, without pigment.
function impression() {
  return `
    <defs>
      <filter id="file-soft"><feGaussianBlur stdDeviation="4.6 2.45"/></filter>
      <linearGradient id="file-dent">
        <stop stop-color="#523416" stop-opacity="0"/><stop offset=".15" stop-color="#523416"/>
        <stop offset=".82" stop-color="#764928"/><stop offset="1" stop-color="#523416" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <g transform="rotate(-2 270 118)">
      <path d="M58 0V236M174 0V236M472 0V236" stroke="#96573e" stroke-width="1" opacity=".57"/>
      <g filter="url(#file-soft)" stroke="#412e24" stroke-width="6" opacity=".78">
        <path d="M79 29h16l-15 26h16m18-26v26m0-13h14l-2-12h-11m23 3l11 19
          M205 29h23m-13 2v25m22-26l8 25 13-25m9 0v24h14m12-23h19l-17 22h17
          M321 30v24m0-12h17m2-12v24m12-23h18m-18 0v23h18"/>
        <path d="M79 175h14v25h-16m32-25v25m0-14h15l-1-11h-12m32 2v18
          M204 175l2 25 15-25 4 25m13-25v25h15m15-24h18m-8 0v24m20-24v24h18
          M327 198l1-22 15 24 2-25m14 0h16l-15 24h16m12-24v24m0-14h16m1-10v24
          M417 175h16l-13 24h17"/>
        <path d="M58 39L391 36M57 189L459 192" stroke="#bc461e" opacity=".48"/>
      </g>
      <path d="M52 44L391 40M57 192L459 195" stroke="#a62e1c" stroke-width="5.4" opacity=".87"/>
      <path d="M64 40L393 37M57 190L452 191" stroke="#831c11" stroke-width="1.4" opacity=".73"/>
      <text x="78" y="137" style="fill:#2b211d;font:bold 61px 'Courier New',monospace;letter-spacing:5px">4B<tspan x="201">VALE</tspan></text>
      <path d="M40 149L468 146" stroke="url(#file-dent)" stroke-width="4" opacity=".48"/>
      <path d="M68 151L108 150.7M110 150.7L436 148" stroke="#fff6cc" stroke-width="2.2" opacity=".72"/>
      <path d="M106 154L410 152" stroke="url(#file-dent)" stroke-width=".8" opacity=".57"/>
    </g>
  `
}

export function tenantDirectory(counted, reduced) {
  return `<svg class="directory-glass${counted && !reduced ? ' catching-light' : ''}" viewBox="0 0 540 236" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="file-rim" x2="1" y2=".4">
        <stop stop-color="#6b462a"/><stop offset=".32" stop-color="#f7ce85"/><stop offset=".7" stop-color="#85532b"/>
        <stop offset=".9" stop-color="#4c2a1b"/><stop offset="1" stop-color="#ba8e4c"/>
      </linearGradient>
      <radialGradient id="file-sheet" cx=".43" cy=".27" r=".75" gradientTransform="translate(0 -.13) scale(1 1.65)">
        <stop stop-color="#fff1bc"/><stop offset=".4" stop-color="#eac489"/>
        <stop offset=".79" stop-color="#af8156"/><stop offset="1" stop-color="#604232"/>
      </radialGradient>
      <linearGradient id="file-window" x2="1" y2=".22">
        <stop stop-color="#487077" stop-opacity=".07"/><stop offset=".41" stop-color="#b6e6ec" stop-opacity=".66"/>
        <stop offset="1" stop-color="#5594a4" stop-opacity=".08"/>
      </linearGradient>
      <filter id="file-fibre">
        <feTurbulence type="fractalNoise" baseFrequency=".33 .72" numOctaves="3" seed="8"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <clipPath id="file-inside"><rect x="12" y="12" width="516" height="212"/></clipPath>
    </defs>
    <rect x="1" y="1" width="538" height="234" rx="4" fill="url(#file-rim)"/>
    <rect x="4" y="4" width="532" height="228" fill="#462d20" stroke="#331f16"/>
    <rect x="9" y="9" width="522" height="218" fill="#261e18" stroke="url(#file-rim)"/>
    <g clip-path="url(#file-inside)">
      <rect width="540" height="236" fill="url(#file-sheet)"/>
      ${counted ? impression() : register()}
      <path d="M19 25l24 2 41-3 107 2M17 207l6 3 9-1 2 2 43-1M482 26l32 1-2 36M498 211l19-4-2-65"
        stroke="#724a2f" stroke-width="1.5" opacity=".39"/>
      <rect width="540" height="236" filter="url(#file-fibre)" opacity=".37"/>
      <g class="window-glare">
        <path d="M9 239L139 0h49L58 239Zm59 0L198 0h15L83 239Z" fill="url(#file-window)" opacity=".5"/>
        <path d="M393 236L523 0h71L464 236Zm-23 0L500 0h12L382 236Z" fill="url(#file-window)" opacity=".81"/>
      </g>
      <path d="M12 12l26 1-24 9-1 24ZM529 12l-7 38-3-27-26-11Z" fill="#4c2609" opacity=".32"/>
      <path d="M13 228V13H530" stroke="#311909" stroke-width="14" opacity=".23"/>
    </g>
    <path d="M13 224H528V13" stroke="#edd395" stroke-width="1.2" opacity=".84"/>
    ${[7, 533].flatMap((x) => [7, 229].map((y) => `<g transform="translate(${x} ${y})"><circle r="3.2" fill="#e2b161"/><path d="M-2 2L2 -2" stroke="#392612"/></g>`)).join('')}
  </svg>`
}
