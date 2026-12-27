import { filmGrain } from './film-grain.js'

const grain = filmGrain('quay-rain')
const facets = [42, 51, 60, 69, 78, 87].map(r =>
  `<circle r="${r}" stroke="#144f44" stroke-width="3"/><circle r="${r + 2}" stroke="#98d7b8" stroke-width="1.7"/>`,
).join('')
const towers = Array.from({ length: 10 }, (_, i) => {
  const windows = [0, 1, 2, 3, 4, 5, 6].map(j =>
    `<path d="M9 ${j * 28 + 17}h6m4 0h6m10 0h8" stroke="${(i * 7 + j * 3 + i * j + j * j) % 11 < 2 ? '#efb569' : '#41585a'}" stroke-linecap="butt" stroke-width="13"/>`,
  ).join('')
  return `<g transform="translate(${i * 59 - 8} ${(31 * i + 74) % 96 + 17})">
    <path d="M0 260V0H18V-14H23V0H53V260" fill="${i % 2 ? '#233739' : '#18292e'}"/>${windows}</g>`
}).join('')
const screws = [35, 145, 215, 325].map(a =>
  `<g transform="rotate(${a}) translate(108 0)"><circle r="7" stroke="#6c583e" stroke-width="3" fill="#d9b179"/><path d="M-4 0H4" stroke="#302324" stroke-width="3"/></g>`,
).join('')
const drops = [[-69, -36], [-41, 16], [60, 42], [43, -66], [28, -53], [-63, 38]].map(([x, y]) =>
  `<path transform="translate(${x} ${y})" d="M0-6Q-8 5 0 5Q6 4 0-6Z" fill="#073c39" stroke="#dffff1" stroke-width="1.2"/>`,
).join('')

// Open bayonet collar. The two cut-outs stay visible until the bulb seats.
const socket = `
  <ellipse rx="36" ry="15" cy="55" fill="#101a1d"/>
  <path fill="url(#quay-brass)" d="M-30 82V33H-15V46H-6V32H13V44H20V32H30V82Z"/>
  <ellipse rx="30" ry="9" cy="33" fill="#102023" stroke="#b68a52" stroke-width="3"/>
  <ellipse rx="9" ry="4" cy="34" fill="#d9aa5e"/>
  <path d="M-34 58Q0 69 34 58V96H-34Z" fill="#acc0a4" stroke="#293a35" stroke-width="4"/>`
const lit = `
  <g class="quay-core">
    <circle r="96" fill="url(#quay-green)"/>
    <path d="M-23 40C-24 12-51 11-51-23A51 51 0 0 1 51-23C51 11 24 12 23 40Z" fill="#ebffda" fill-opacity=".69" stroke="#feffde" stroke-width="5"/>
    <path d="M-18 39L-24-16L0-4L24-16L18 39" fill="none" stroke="#fffecc" stroke-width="6"/>
  </g>`

export function quayLamp(on, motion) {
  const play = on && motion
  return `<svg class="quay-lamp${play ? ' playing' : ''}" viewBox="0 0 560 246" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${grain}
      <linearGradient id="quay-brass"><stop stop-color="#322622"/><stop offset=".28" stop-color="#ffdc97"/><stop offset=".54" stop-color="#b67a43"/><stop offset="1" stop-color="#644630"/></linearGradient>
      <linearGradient id="quay-rim" x2=".7" y2="1"><stop stop-color="#b0bab0"/><stop offset=".2" stop-color="#455959"/><stop offset=".64" stop-color="#0e191c"/><stop offset="1" stop-color="#74806d"/></linearGradient>
      <radialGradient id="quay-green"><stop stop-color="#ffffdc"/><stop offset=".53" stop-color="#4afa9f"/><stop offset="1" stop-color="#02995c"/></radialGradient>
      <radialGradient id="quay-flare"><stop stop-color="#96ffba" stop-opacity=".72"/><stop offset="1" stop-color="#3ded97" stop-opacity="0"/></radialGradient>
      <pattern id="quay-wind" width="74" height="62" patternUnits="userSpaceOnUse"><path d="M17-7L6 23M67 21L54 56M37 34L32 48" stroke="#b0d2c8" stroke-width="2" opacity=".38"/></pattern>
      <clipPath id="quay-face"><circle r="94"/></clipPath>
      <clipPath id="quay-box"><rect width="560" height="246" rx="9"/></clipPath>
    </defs>
    <g clip-path="url(#quay-box)">
      <rect width="560" height="246" fill="#3c5455"/>
      <g opacity=".57" transform="skewY(-7) translate(0 29)">${towers}</g>
      <path d="M-24 207Q303 252 590 117M0 56Q229 103 608 7" stroke="#152123" stroke-width="5"/>
      <rect width="560" height="246" fill="url(#quay-wind)"/>
      <path d="M92 256V-8H136V256" fill="url(#quay-rim)" stroke="#121a1e" stroke-width="6"/>
      <path d="M84 96H207V137H84Z" fill="url(#quay-brass)" stroke="#231f1b" stroke-width="5"/>
      <g transform="translate(284 125)">
        <rect x="-130" y="-134" width="260" height="280" rx="50" fill="#101c1e" stroke="#405253" stroke-width="6"/>
        <path d="M-141-67V-116L128-147L148-69Q0-148-141-67Z" fill="url(#quay-rim)"/>
        <rect x="118" y="-37" width="29" height="74" rx="6" fill="url(#quay-brass)" stroke="#182826" stroke-width="4"/>
        <path d="M116-21H146M116 24H146" stroke="#51332d" stroke-width="5"/>
        <circle r="117" stroke="url(#quay-rim)" stroke-width="15" fill="#152323"/>
        <circle r="100" stroke="url(#quay-brass)" stroke-width="8" fill="#063b33"/>
        ${screws}
        <g clip-path="url(#quay-face)">
          ${socket}
          ${on ? lit : ''}
          <g fill="none" opacity=".24">${facets}</g>
          <path d="M-99 42L-27-101H7L-65 53ZM-44 41L23-96H32L-31 35Z" fill="#a6f8e3" opacity=".23"/>
          <path d="M-97-29L-68-10L-55-18L-26 11L-9 6L12 24L43 17L54 26L97 31M11 23L39-7L33-21L60-78" fill="none" stroke="#093c31" stroke-width="5"/>
          <path d="M-97-32L-68-13L-55-21L-26 8L-9 3L12 21L43 14L54 23L97 28M9 21L37-7L31-21L59-78" fill="none" stroke="#dcffcb" stroke-width="2"/>
          ${drops}
        </g>
        ${on ? '<ellipse class="quay-bloom" rx="261" ry="167" fill="url(#quay-flare)" opacity=".6"/>' : ''}
      </g>
      <rect width="560" height="246" fill="url(#quay-rain)" opacity=".2"/>
    </g>
  </svg>`
}
