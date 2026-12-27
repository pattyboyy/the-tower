// Use the decoded HUD painting. The standalone image can be several
// megabytes, so keep its data URL out of the conversation history.
export function reflectPorter(paper, portrait) {
  const water = paper.querySelector('.basin-face')
  if (!water || !portrait) return
  const paint = () => {
    if (!water.isConnected || !portrait.naturalWidth) return
    const ctx = water.getContext('2d')
    if (!ctx) return
    ctx.save()
    ctx.translate(water.width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(portrait, 0, 0, water.width, water.height)
    // Lose the edges of the reflection in the glaze, especially near the drain.
    const edge = ctx.createRadialGradient(218, 140, 63, 211, 140, 211)
    edge.addColorStop(0, '#000')
    edge.addColorStop(1, 'transparent')
    ctx.globalCompositeOperation = 'destination-in'
    ctx.fillStyle = edge
    ctx.fillRect(0, 0, water.width, water.height)
    ctx.restore()
  }
  if (portrait.complete) paint()
  else portrait.addEventListener('load', paint, { once: true })
}

const tap = `
  <ellipse cx="129" cy="54" rx="31" ry="9" fill="#3f2821" opacity=".53"/>
  <ellipse cx="138" cy="49" rx="18" ry="7" fill="#60341c"/>
  <ellipse cx="138" cy="46" rx="17" ry="6" fill="#ffda84"/>
  <path d="M126 46L130 31V18H146V32L151 46Q140 54 126 46" fill="url(#basin-brass)"/>
  <path d="M138 33Q149 22 168 35L183 49Q189 56 187 66" stroke="#4c2417" stroke-width="16" fill="none"/>
  <path d="M138 32Q149 21 168 34L183 48Q189 55 187 66" stroke="#bc7433" stroke-width="12" fill="none"/>
  <path d="M138 29Q150 18 168 32L186 49" stroke="#f6c86d" stroke-width="4" fill="none"/>
  <path d="M147 25Q156 22 164 29M169 33L179 42" fill="none" stroke="#fff8ba" stroke-width="2.5"/>
  <rect x="177" y="58" width="19" height="11" fill="url(#basin-brass)" rx="2"/>
  <ellipse cx="186.5" cy="69" rx="9.5" ry="3" fill="#301e1c" stroke="#e8b255" stroke-width="1.5"/>
  <path d="M113 23L160 13" stroke="#4a281b" stroke-width="10" stroke-linecap="round"/>
  <path d="M113 21L160 11" stroke="#e09a40" stroke-width="6" stroke-linecap="round"/>
  <path d="M114 19L159 9" stroke="#ffebac" stroke-width="2.4"/>
  <ellipse cx="138" cy="17" rx="10" ry="7" fill="#7c431f"/>
  <ellipse cx="138" cy="14" rx="9" ry="5" fill="#fff4c6" stroke="#cd923d" stroke-width="2"/>
  <g class="basin-drop">
    <path d="M186 70Q177 83 186 84Q196 84 186 70" fill="#a5e5f3" stroke="#33616b"/>
    <circle cx="184" cy="80" r="1.9" fill="white"/>
  </g>
`

const drain = `
  <ellipse cx="188" cy="144" rx="26" ry="14" fill="#245056" opacity=".55"/>
  <ellipse cx="186" cy="139" rx="25" ry="13" fill="#ba8742" stroke="#f5df9a" stroke-width="2"/>
  <ellipse cx="186" cy="139" rx="20" ry="10" fill="#513823"/>
  <ellipse cx="186" cy="141" rx="18" ry="9" fill="#1a2428"/>
  <path d="M168 139H204M177 131V147M186 130V149M195 131V147" stroke="#bd9156" stroke-width="3"/>
  <path d="M172 138H199M176 134V138M185 133V140" stroke="#fae7ad" stroke-width="1.3"/>
`

export function washbasin(washed, first, still) {
  const state = still ? ' still' : washed && first ? ' playing' : ''
  return `<svg class="porcelain${state}" viewBox="0 0 460 238" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="basin-brass">
        <stop stop-color="#3a201b"/><stop offset=".19" stop-color="#c28034"/><stop offset=".31" stop-color="#ffe193"/>
        <stop offset=".48" stop-color="#a65b24"/><stop offset=".76" stop-color="#58291b"/><stop offset="1" stop-color="#f4b954"/>
      </linearGradient>
      <linearGradient id="basin-clay" x2=".35" y2="1">
        <stop stop-color="#875434"/><stop offset=".19" stop-color="#d6935f"/><stop offset=".82" stop-color="#f5dbac"/><stop offset="1" stop-color="#b07c55"/>
      </linearGradient>
      <linearGradient id="basin-water" x2=".05" y2="1">
        <stop stop-color="#252c32"/><stop offset=".38" stop-color="#355b60"/><stop offset="1" stop-color="#a2cac3"/>
      </linearGradient>
      <clipPath id="basin-pool">
        <path d="M57 106Q60 72 97 72H364Q399 72 403 106L390 155Q384 177 345 177H116Q80 177 71 154Z"/>
      </clipPath>
    </defs>
    <path d="M15 64L38 200Q40 228 80 230H381Q418 230 422 204L445 64" fill="#5a3327"/>
    <path d="M20 72L41 195Q45 219 87 221H376Q412 221 417 197L439 72" fill="#995d40"/>
    <path d="M15 69Q10 28 57 28H403Q451 28 445 69L422 176Q418 207 372 207H87Q44 207 38 176Z" fill="url(#basin-clay)" stroke="#efba77" stroke-width="3"/>
    <path d="M44 85Q40 55 85 55H375Q421 55 416 85L400 155Q392 188 352 188H110Q69 188 61 155Z" fill="#815237" stroke="#f9d49f" stroke-width="3"/>
    <path d="M53 92Q50 68 85 67H375Q405 67 407 92L391 157Q378 182 352 182H110Q79 182 69 157Z" fill="#b4865b"/>
    <g clip-path="url(#basin-pool)">
      <rect x="52" y="70" width="359" height="110" fill="url(#basin-water)"/>
      ${washed ? `<g class="basin-settle">
        <foreignObject x="187" y="54" width="215" height="176" opacity=".64">
          <canvas xmlns="http://www.w3.org/1999/xhtml" class="basin-face" width="430" height="352" style="width:215px;height:176px"></canvas>
        </foreignObject>
      </g>` : ''}
      <path d="M53 81L163 70L97 183H64ZM264 60L178 189H192L291 60M399 66L336 183H362L438 69" fill="#d2fff4" opacity=".15"/>
      <path d="M76 100L133 98M100 105L124 104M225 91L278 90M306 102L390 101M294 158L381 154M260 161H296M220 135L273 133M101 157H136" stroke="#f8fada" stroke-width="2.1" opacity=".48"/>
      ${drain}
      <g transform="translate(186 122)" fill="none">
        <g class="basin-wave">
          <ellipse rx="66" ry="26" stroke="#254f53" stroke-width="4"/>
          <ellipse cy="-2" rx="66" ry="26" stroke="#d6fffd" stroke-width="2"/>
          <ellipse rx="47" ry="19" stroke="#e4f4e9" stroke-width="1.6"/>
        </g>
      </g>
    </g>
    <path d="M134 48L130 56L138 63L129 69L134 78L149 82L145 95L157 102L156 111L180 128M145 95L139 97L136 109" fill="none" stroke="#482c27" stroke-width="1.8" opacity=".85"/>
    <path d="M138 78L151 81L148 93M160 111L181 126M86 195Q91 197 146 197H256M279 197H344M25 72L41 151" fill="none" stroke="#fff6d2" stroke-width="2" opacity=".69"/>
    <path d="M33 89l-3 -16m9 24l2 11m18 73l8 7m10 4l4 1m207 11l82 -2m17 -3l10 -4m31 -136l-7 -11" fill="none" stroke="#84492b" opacity=".65" stroke-width="2"/>
    <path d="M108 44l10 -4m-7 5l6 -1m36 -1l10 3m-9 1l5 2m-37 5l-8 -2" stroke="#497461" opacity=".57" stroke-width="2"/>
    ${tap}
  </svg>`
}
