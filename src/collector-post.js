// Grand Lobby. The flat silver key, red cord and three teeth match the
// keepsake. Even the tag stays out of the DOM until the post is searched.
const key = `<g class="post-key" transform="rotate(-5 322 112)">
  <path d="M272 117l18 -23h193l5 47H291Z" fill="#190d12"/>
  <path d="M272 112l18 -23h193l-2 45H291Z" fill="url(#post-paper)" stroke="#79482b" stroke-width="2"/>
  <path d="M304 95h171v34H304" fill="none" stroke="#915446"/>
  <circle cx="292" cy="111" r="7" fill="#45261f" stroke="#a16b3c" stroke-width="4"/>
  <text x="389" y="120" text-anchor="middle" fill="#3a2521" font-family="Georgia,serif" font-weight="bold" font-size="20">4 · COLLECTOR</text>
  <path d="M292 111Q244 60 227 123Q233 145 248 119Q235 72 292 111" fill="none" stroke="#c33f28" stroke-width="4"/>
  <g transform="rotate(10 228 121)" fill="none">
    <defs><path id="post-teeth" d="M248 121H355M318 122v18M335 122v13M351 122v18"/></defs>
    <use href="#post-teeth" stroke="#211a1b" stroke-width="15"/>
    <use href="#post-teeth" stroke="#aac4c7" stroke-width="10"/>
    <ellipse cx="228" cy="121" rx="23" ry="20" stroke="#211a1b" stroke-width="15"/>
    <ellipse cx="228" cy="121" rx="23" ry="20" stroke="#aac4c7" stroke-width="10"/>
    <path d="M205 121q1 -22 27 -20M256 118h97M315 127v13M348 126v14" stroke="#fff9cd" stroke-width="3"/>
    <path d="M234 95l-3 13m8 -12l-3 13" stroke="#ab3826" stroke-width="4"/>
  </g>
</g>`

function label(y, title) {
  return `<g transform="translate(133 ${y})">
    <rect width="274" height="42" rx="7" y="3" fill="#1f1010"/>
    <rect width="274" height="40" rx="5" fill="url(#post-brass)" stroke="#da9e58"/>
    <path d="M21 5H253V34H21Z" fill="url(#post-paper)" stroke="#523322" stroke-width="3"/>
    <path d="M23 8H251" stroke="#622920" opacity=".6" stroke-width="3"/>
    <g fill="#472522" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="20" letter-spacing="2">
      <text x="137" y="27">${title}</text>
      <circle cx="10" cy="20" r="5"/><circle cx="264" cy="20" r="5"/>
      <path d="M7 23l6 -6M260 18l8 4" stroke="#deb268" stroke-width="2"/>
    </g>
  </g>`
}

export function collectorPost(found, animate) {
  return `<svg class="post-rack${found ? ' open' : ''}${found && animate ? ' playing' : ''}" viewBox="0 0 540 232" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="post-paper" x2=".32" y2="1">
        <stop stop-color="#b37f54"/><stop offset=".5" stop-color="#fce2ae"/><stop offset="1" stop-color="#dba96f"/>
      </linearGradient>
      <linearGradient id="post-brass" x2=".95" y2=".2">
        <stop stop-color="#603626"/><stop offset=".29" stop-color="#ffc276"/><stop offset=".42" stop-color="#9c602f"/>
        <stop offset=".81" stop-color="#72472e"/><stop offset="1" stop-color="#ebad5d"/>
      </linearGradient>
      <linearGradient id="post-wood" x2=".1" y2="1">
        <stop stop-color="#130f16"/><stop offset=".67" stop-color="#41211b"/><stop offset="1" stop-color="#935234"/>
      </linearGradient>
      <pattern id="post-grain" patternUnits="userSpaceOnUse" width="136" height="23">
        <path d="M0 13Q40 20 88 11T136 13M18 6l97 -4M10 20h46" fill="none" stroke="#f69143" opacity=".14"/>
      </pattern>
      <clipPath id="post-frame"><rect x="3" y="3" width="534" height="226" rx="10"/></clipPath>
    </defs>
    <g clip-path="url(#post-frame)">
      <path fill="#683420" d="M0 0H540V232H0Z"/>
      <path fill="url(#post-wood)" d="M27 0H513V26H27ZM27 73H513V176H27Z"/>
      <path fill="#d98e4a" d="M24 0h4v175h-4zM510 0h4v175h-4zM0 27h540v3H0ZM0 175h540v4H0Z"/>
      <path fill="url(#post-grain)" d="M0 0H540V232H0Z"/>
      <path d="M185 24l4 -13 163 -5 4 17Z" fill="url(#post-paper)" stroke="#3d2520" stroke-width="3"/>
      ${label(30, 'NIGHT MANAGER')}
      ${found ? key : ''}
      <g class="post-bundle">
        <path d="M100 123L483 109l-3 68H100Z" fill="#190f17" opacity=".67"/>
        <path d="M61 97L435 82l11 70 -365 28Z" fill="#281514" stroke="#1e1315" stroke-width="6"/>
        <path d="M82 109L430 85l-11 22 -307 53Z" fill="#cc875a"/>
        <path d="M47 89l323 19 -4 52 -317 -4Z" fill="#eabe84" stroke="#623624" stroke-width="3"/>
        <path d="M78 113l351 -19 9 77H89Z" fill="#ac6d45" stroke="#4f2823" stroke-width="3"/>
        <path d="M118 109l356 -7 -6 71 -354 4Z" fill="#f1d79e" stroke="#633021" stroke-width="3"/>
        <path d="M453 102l-61 40 59 29" fill="none" stroke="#a77c50" stroke-width="3"/>
        <g transform="rotate(-5 240 138)">
          <path d="M87 94h307v86H87Z" fill="url(#post-paper)" stroke="#4e251b" stroke-width="4"/>
          <path d="M87 179l149 -65 158 65" fill="#ca955b" stroke="#9e6437" stroke-width="2"/>
          <path d="M87 96l149 59 158 -59" fill="#f5daa0" stroke="#86542e" stroke-width="3"/>
          <path d="M105 102l72 27m109 -3l83 -26M136 111l29 11m-8 -5l46 16" stroke="#ffefc6" stroke-width="2" opacity=".74"/>
          <path d="M117 155l17 -3m-28 6l13 -2m141 11l42 -4m-11 6l63 -4m-11 -23l34 15" stroke="#935539" opacity=".5"/>
          <path fill="#912417" stroke="#661919" stroke-width="3" d="M219 144q4 -14 18 -11t16 15q-1 13 -16 15t-18 -19"/>
          <circle cx="236" cy="148" r="10" fill="none" stroke="#dc5c34" stroke-width="3"/>
          <path fill="#f98958" d="M222 145q4 -10 15 -8l-6 2ZM228 142l8 4 7 -5 -3 7 3 4 -7 -1 -7 2 3 -5Z"/>
        </g>
      </g>
      <path d="M0 177H540V232H0Z" fill="#582a1c"/>
      <path d="M0 177H540V232H0Z" fill="url(#post-grain)"/>
      <path d="M0 178H540" stroke="url(#post-brass)" stroke-width="5"/>
      ${label(183, 'COLLECTOR')}
    </g>
    <rect x="3" y="3" width="534" height="226" rx="10" stroke="#bd8852" stroke-width="3" fill="none"/>
  </svg>`
}
