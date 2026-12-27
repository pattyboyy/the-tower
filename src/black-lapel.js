import { filmGrain } from './film-grain.js'

// The pocket hides both names until the inspection. Leave the return
// box blank even on subsequent readings.
const slip = `
  <g transform="rotate(-8 380 156)">
    <g class="bureau-slip">
      <path fill="#070a15" opacity=".72" d="M260 64h271v172H260z"/>
      <path fill="url(#mend-card)" d="M250 56h272v169H250z"/>
      <path stroke="#365958" stroke-width="2" fill="none" d="M258 64h256v152H258zM258 99h256M258 168h256M420 168v48"/>
      <path fill="none" stroke="#396257" stroke-dasharray="3 4" d="M266 90h239M265 159h239M265 204h146"/>
      <g fill="#1d4643" font-family="Georgia,serif" text-anchor="middle">
        <text x="386" y="84" font-size="14" letter-spacing=".7">BUREAU OF BORROWED TIME</text>
        <text x="386" y="128" font-size="26" font-weight="bold">ONE (1) MINUTE</text>
        <text x="386" y="151" font-size="17" letter-spacing="2">PURPOSE: CUP</text>
        <text x="467" y="181" font-size="12" letter-spacing=".6">RETURNED</text>
      </g>
      <path fill="none" stroke="#27304a" stroke-width="2.3" d="M284 185q11-10 33-7m-16 0-11 27m12-4 2-2m20-4q23-32 11-17t-14 23q11-5 22-2l5-8-1 8q4 3 15-21-6-6-10 21 2 4 14-10-10 30-17 22t27-18q-14 16 4 2l4-5-2 9 21-5m-53-10 2-4m16 4 1-3"/>
      <path d="M268 69h59l-50 132M418 58l-7 166" stroke="#ffffc1" stroke-width="3" fill="none" opacity=".19"/>
    </g>
  </g>`

export function blackLapel(seen, motion) {
  const moving = seen && motion
  return `<svg class="black-lapel${moving ? ' playing' : ''}" viewBox="0 0 560 254" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${filmGrain('mend-grain')}
      <linearGradient id="mend-wool" x2=".7" y2=".65">
        <stop stop-color="#675e6b"/><stop offset=".44" stop-color="#2a2b37"/><stop offset="1" stop-color="#10131e"/>
      </linearGradient>
      <linearGradient id="mend-silk" x2=".93" y2="-.2">
        <stop stop-color="#181926"/><stop offset=".32" stop-color="#474450"/><stop offset=".7" stop-color="#191a27"/><stop offset="1" stop-color="#53515b"/>
      </linearGradient>
      <linearGradient id="mend-card" x2=".82" y2="1">
        <stop stop-color="#f0e4b7"/><stop offset=".48" stop-color="#bfdbb0"/><stop offset="1" stop-color="#7eaa92"/>
      </linearGradient>
      <pattern id="mend-weave" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 6 6 0M0 0l6 6" stroke="#a68c77" opacity=".2"/>
      </pattern>
      <g id="mend-hole">
        <path fill="#120f1a" stroke="#746154" d="M-9 1-7-6-2-4 2-8 5-4 10-4 8 2 3 3 0 7-4 4-9 6Z"/>
        <path d="M-7-6-10-9M-4-3-1 1M3-6 2 0M8-3l5-2M3 4l4 4" stroke="#ab9481" fill="none"/>
      </g>
    </defs>
    <rect width="560" height="254" fill="#593339"/>
    <path d="M0 95 193 3H350L560 80V254H0Z" fill="url(#mend-wool)"/>
    <rect width="560" height="254" fill="url(#mend-weave)"/>
    <path d="M109 12Q186 40 294 0L367 28 242 270H121Z" fill="#10121b" stroke="#80645c" stroke-width="3"/>
    <path d="M130 21Q226 52 327 4L250 232Z" fill="#242033"/>
    <path d="M162 46Q214 62 291 35L290 68Q226 88 169 78Z" fill="#d4b88e"/>
    ${seen ? '<text x="183" y="71" transform="rotate(-5 183 71)" fill="#2d2531" font-family="Georgia,serif" font-size="21" letter-spacing="2">T. LILJA</text>' : ''}
    <path d="M340 0 257 218 395 83 364 74 406 47Z" fill="url(#mend-silk)" stroke="#927666" stroke-width="2"/>
    <path d="M345 0 411 44 374 72 398 83 271 206" stroke="#10111b" stroke-width="5" fill="none"/>
    <path d="M141-8Q186 130 297 270H167L53 105 103 93 56 51Z" fill="url(#mend-silk)" stroke="#10111b" stroke-width="5"/>
    <path d="M135-5 69 50 119 95 66 108 173 257" stroke="#b09b88" stroke-dasharray="5 4" stroke-width="1.6" fill="none"/>
    <path d="M142 0Q199 151 286 251M340 1 260 205" stroke="#777680" stroke-width="3" fill="none"/>
    <use href="#mend-hole" x="37" y="90"/><use href="#mend-hole" x="434" y="58"/>
    <use href="#mend-hole" x="457" y="72"/><use href="#mend-hole" transform="translate(422 72) scale(.46)"/>
    <path d="M404 206 527 183 531 202 408 225Z" fill="#060813" stroke="#505160" stroke-width="3"/>
    <path d="M75 106 121 96 128 87 105 90Z" fill="#98949c" opacity=".54"/>
    <path d="M47 59 116 97 64 110 172 254 0 254 0 206 80 169 0 188 0 156 83 153 19 142 78 124 0 134 0 98Z" fill="#111322" opacity=".24"/>
    <path d="M87 58 115 80M125 60 155 80" stroke="#16151f" stroke-width="7" stroke-linecap="round"/>
    <path d="M126 64 154 83" stroke="#b29a88" stroke-width="1.6" stroke-dasharray="2 2"/>
    <path d="M87 58 115 80" stroke="#82717a" stroke-width="8" stroke-dasharray="1 3"/>
    <path d="M173 47 173 75 203 77M279 42 279 66 246 73" fill="none" stroke="#836552" stroke-dasharray="3 4" stroke-width="2"/>
    <path d="M410 115Q462 84 559 99L560 119 440 115 531 159Z" fill="#77717a" opacity=".09"/>
    <g transform="translate(-12 19)">
    <path d="M34 271C129 129 5 161 35 206S188 205 158 151 79 126 112 139 181 115 191 88" stroke="#090913" stroke-width="5" fill="none"/>
    <path d="M34 270C129 128 5 160 35 205S188 204 158 150 79 125 112 138 181 114 191 87" stroke="#64596a" stroke-width="1" fill="none"/>
    <path d="M111 194 189 81Q198 71 198 81L192 90 105 203Z" fill="#e8dcbf"/>
    <path d="M190 88 195 81M145 150l13-18" stroke="#231e2b" stroke-width="3"/>
    <path d="M119 182 143 149M164 120 187 90" fill="none" stroke="#fffbe3" stroke-width="1.8"/>
    </g>
    ${seen ? slip : ''}
    <rect width="560" height="254" fill="url(#mend-grain)" opacity=".139"/>
  </svg>`
}
