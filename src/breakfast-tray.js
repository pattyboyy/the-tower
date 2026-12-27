import { filmGrain } from './film-grain.js'

// Both settings share the same china. Keep the covers over the contents
// until inspection, then lift them in order from left to right.
const fittings = `
  <g id="tray-cup">
    <ellipse rx="46" ry="25" cy="8" fill="#291f24" opacity=".64"/>
    <ellipse rx="44" ry="23" cy="4" fill="url(#tray-ivory)" stroke="#ae7b44" stroke-width="2"/>
    <ellipse rx="37" ry="18" cy="4" fill="none" stroke="#7d6955" stroke-width="2"/>
    <path d="M20 2Q50-18 46 3Q42 18 19 13" stroke="#ead5ac" stroke-width="6" fill="none"/>
    <path d="M-28-9Q-26 18 0 18T28-9" fill="url(#tray-ivory)" stroke="#473126" stroke-width="2"/>
    <ellipse rx="27" ry="14" cy="-8" fill="#453129" stroke="#ffe5b1" stroke-width="4"/>
    <ellipse rx="23" ry="10" cy="-6" fill="#2d1b18"/>
    <path d="M-19-4Q-12 4 5 1L2-4L-8-9Z" fill="#99cce6" opacity=".71"/>
    <path d="M-18-10L-4-4M-15-12L0-6" stroke="#fff5d1" stroke-width="1.5"/>
  </g>
  <g id="tray-jar">
    <ellipse rx="21" ry="9" cy="14" fill="#20141a" opacity=".65"/>
    <path d="M-16-10H16V12Q2 24-16 13Z" fill="#712623" stroke="#351922" stroke-width="3"/>
    <path d="M-12-6V11L-5 14V-4Z" fill="#ec6a40"/>
    <path d="M-5-1L12-3V9L-5 11Z" fill="#fae0ae"/>
    <path d="M0 6L3 1L7 6L3 9Z" fill="#963626"/>
    <path d="M-18-14H18V-7Q0 3-18-7Z" fill="url(#tray-brass)" stroke="#43231e"/>
    <ellipse rx="18" ry="7" cy="-14" fill="#c38e45" stroke="#ffebac" stroke-width="2"/>
    <ellipse rx="13" ry="4" cy="-14" fill="none" stroke="#794620"/>
  </g>
  <g id="tray-linen">
    <path d="M-12-51H12L20 45L-14 49Z" fill="#181b21" opacity=".5" transform="translate(4 5)"/>
    <path d="M-13-51L11-49L8-8L16 44L-5 51L-18 43L-8-5Z" fill="url(#tray-ivory)" stroke="#5f4f40"/>
    <path d="M-8-49L-1 1L-4 48M9 45L2-3L7-50" stroke="#9b8f76" fill="none" stroke-width="2"/>
    <path d="M-14 38L-4 43L14 37M-11-44L9-42" stroke="#8c3728" fill="none" stroke-width="2"/>
    <path d="M-13-10Q0-3 13-10V9Q0 16-13 9Z" fill="url(#tray-brass)" stroke="#473022" stroke-width="2"/>
    <path d="M-13-6Q0 1 13-6M-13 6Q0 13 13 6" stroke="#f8d390" fill="none" stroke-width="2"/>
  </g>
  <g id="tray-dish">
    <ellipse rx="110" ry="68" cy="7" fill="#1d1519" opacity=".78"/>
    <ellipse rx="107" ry="64" fill="url(#tray-ivory)" stroke="#e2b976" stroke-width="3"/>
    <ellipse rx="99" ry="58" fill="none" stroke="#314360" stroke-width="4"/>
    <ellipse rx="99" ry="58" fill="none" stroke="#e9c785" stroke-width="2" stroke-dasharray="3 7"/>
    <ellipse rx="83" ry="47" fill="#d5b995" stroke="#fff2c8" stroke-width="2"/>
    <ellipse rx="79" ry="44" fill="url(#tray-ivory)"/>
  </g>
  <g id="tray-egg">
    <ellipse cx="4" cy="4" rx="28" ry="17" fill="#865131" opacity=".5"/>
    <path d="M-26-3Q-26-21-8-20T16-13Q37-5 20 10T-8 16Q-36 17-26-3" fill="#fff6ce" stroke="#d9a566" stroke-width="2"/>
    <ellipse rx="14" ry="11" fill="#ea8012" stroke="#ca5911" stroke-width="2"/>
    <ellipse rx="12" ry="8" cy="-2" fill="#ffb917"/>
    <ellipse rx="5" ry="3" cx="-4" cy="-5" fill="#fff3ab"/>
  </g>
  <g id="tray-butter">
    <path d="M-16 2Q-15-12 8-10Q22-8 13 3L1 10L-15 9Z" fill="#e9a63b" stroke="#bb7e2f"/>
    <path d="M-7 7C-26-8 16-15 12-4Q8 5-2 1Q-5-3 5-5" stroke="#fff1a5" fill="none" stroke-width="5"/>
  </g>
  <g id="tray-cover">
    <ellipse rx="115" ry="68" cy="5" fill="#1e181d" opacity=".82"/>
    <ellipse rx="113" ry="67" fill="url(#tray-steel)" stroke="#202132" stroke-width="4"/>
    <path d="M-109 0Q-109-103 0-110Q104-107 109 0C96 77-92 77-109 0" fill="url(#tray-dome)" stroke="#47414a" stroke-width="2"/>
    <path d="M-107-9Q-78-36-53-28Q-15-17 22-38Q62-60 102-30Q85-84 17-105Q-92-111-107-9" fill="#c7e8f5" opacity=".19"/>
    <path d="M-94-42Q-78-83-22-98L-29-74Q-62-70-94-42M-18-97Q0-104 29-98L25-75L-24-75Z" fill="#e7fbff" opacity=".87"/>
    <path d="M-67-64Q-80-35-75-6L-36-19L-29-69ZM-24-70L-30-20L19-34L24-70ZM31-71L28-39Q57-52 71-41L64-70Z" fill="#b6e7ff" opacity=".38"/>
    <path d="M-60 25Q-41-6-18 2T26 13L30 47L-42 44Z" fill="#281b23" opacity=".56"/>
    <ellipse cx="68" cy="7" rx="31" ry="38" fill="url(#tray-lamp)"/>
    <path d="M-108 4C-97 73 95 84 109 0" fill="none" stroke="#e4e7d9" stroke-width="3"/>
    <path d="M-97 31Q-57 67 8 62" fill="none" stroke="#8ab4df" stroke-width="2"/>
    <ellipse cy="-102" rx="19" ry="6" fill="#202531"/>
    <path d="M-10-122H10L7-106L14-102H-14L-7-106Z" fill="url(#tray-brass)" stroke="#3b2c29" stroke-width="2"/>
    <ellipse cy="-122" rx="13" ry="6" fill="url(#tray-steel)" stroke="#211f24" stroke-width="2"/>
  </g>`

const plates = `
  <g transform="translate(152 145)">
    <use href="#tray-dish"/>
    <path d="M-40-14L-18-30L-7-26L-4-18L-10-14L-11-7L-18-5L-17 1L-29 6Z" fill="#b1692b" stroke="#72401f" stroke-width="3"/>
    <path d="M-34-13L-17-25L-10-22L-24 0Z" fill="#e4a147"/>
    <path d="M11 4Q6-9 27-14T56-6L49-1L46 5L41 1L31 10L20 8Q12 13 11 4" fill="#fff6cd" stroke="#d3aa6b" stroke-width="2"/>
    <path d="M26-7Q38-11 42-4L36 2L17 7L-6 23L11 7Z" fill="#eca121"/>
    <path d="M-43 17Q-32 11-15 12L-33 17L-18 19L-32 23Z" fill="#ffde75"/>
    <path d="M-49-1L-43 0L-44 5ZM-3-6L0-9L3-5ZM34 14L39 17L30 18ZM-20 27L-14 29L-14 24ZM-25-11L-22-14L-21-10Z" fill="#91512c"/>
    <path d="M-78-43L-64-33L-62-28L-33 1Q-27 9-39 3L-66-23L-72-24L-83-36Z" fill="url(#tray-steel)" stroke="#4d4645"/>
  </g>
  <g transform="translate(408 145)">
    <use href="#tray-dish"/>
    <path d="M-60-6Q-74-16-60-22L-24-32Q-8-33-9-24L8 0L-44 17Z" fill="#a65229" stroke="#753719" stroke-width="3"/>
    <path d="M-55-8Q-68-17-54-20L-22-28Q-12-28-14-21L0-2L-42 11Z" fill="#e9b257"/>
    <path d="M-49-13L-23-20M-44-8L-19-15M-40-2L-15-9" stroke="#a65a21" stroke-linecap="round" stroke-width="3"/>
    <use href="#tray-egg" x="31" y="-5"/>
    <use href="#tray-butter" x="-13" y="23"/>
  </g>
  <g class="office-card" transform="translate(441 64) rotate(7)">
    <path d="M-3 7H93L100 47H-8Z" fill="#3d2321" opacity=".66"/>
    <path d="M0 0H90L95 39H-6Z" fill="#fff0be" stroke="#7c5338" stroke-width="2"/>
    <path d="M4 4H86L90 35H-1Z" fill="none" stroke="#aa7745"/>
    <text x="45" y="17" text-anchor="middle" font-size="12" font-weight="bold" font-family="Georgia, serif" fill="#3c2119">FOR<tspan x="45" dy="13" font-size="11">HEAD OFFICE</tspan></text>
  </g>`

export function breakfastTray(seen, animate) {
  const moving = seen && animate
  return `<svg class="silver-tray${moving ? ' playing' : ''}" viewBox="0 0 560 254" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${filmGrain('tray-grain')}
      <linearGradient id="tray-ivory" x2=".95" y2=".36">
        <stop stop-color="#afbac2"/><stop offset=".32" stop-color="#fff5d8"/><stop offset=".64" stop-color="#f4dbb0"/><stop offset="1" stop-color="#988875"/>
      </linearGradient>
      <linearGradient id="tray-brass" x2="1" y2=".14">
        <stop stop-color="#87432c"/><stop offset=".3" stop-color="#ffe9a9"/><stop offset=".62" stop-color="#9e6433"/><stop offset="1" stop-color="#ebae59"/>
      </linearGradient>
      <linearGradient id="tray-steel" x2=".96" y2=".1">
        <stop stop-color="#2b2f40"/><stop offset=".2" stop-color="#c5ecff"/><stop offset=".38" stop-color="#51667c"/><stop offset=".58" stop-color="#292735"/><stop offset=".85" stop-color="#ebd2a0"/><stop offset="1" stop-color="#4c4746"/>
      </linearGradient>
      <radialGradient id="tray-dome" cx=".53" cy=".7" r=".72">
        <stop stop-color="#231e27"/><stop offset=".38" stop-color="#393243"/><stop offset=".66" stop-color="#536d86"/><stop offset=".89" stop-color="#9dcce5"/><stop offset="1" stop-color="#c9edff"/>
      </radialGradient>
      <radialGradient id="tray-lamp">
        <stop stop-color="#fff9ca"/><stop offset=".11" stop-color="#ffd389"/><stop offset=".32" stop-color="#f5a34b" stop-opacity=".52"/><stop offset="1" stop-color="#c87532" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="tray-cloth" x2=".44" y2="1">
        <stop stop-color="#2b3842"/><stop offset=".32" stop-color="#7a919a"/><stop offset=".63" stop-color="#54494a"/><stop offset="1" stop-color="#261d24"/>
      </linearGradient>
      ${fittings}
    </defs>
    <rect width="560" height="254" fill="url(#tray-cloth)"/>
    <path d="M-5 9H565M-5 243H565" stroke="url(#tray-brass)" stroke-width="8"/>
    <path d="M4 42L234 226L12 176ZM290 17L535 225L217 19ZM470 25L560 176V77Z" fill="#cde5f5" opacity=".12"/>
    <use href="#tray-cup" transform="translate(65 54) scale(-1 1)"/>
    <use href="#tray-cup" x="495" y="54"/>
    ${seen ? plates : ''}
    ${!seen || moving ? `<g transform="translate(152 145)"><use class="tray-left" href="#tray-cover"/></g>
    <g transform="translate(408 145)"><use class="tray-right" href="#tray-cover"/></g>` : ''}
    <use href="#tray-linen" transform="translate(30 167) rotate(8)"/>
    <use href="#tray-linen" transform="translate(530 167) rotate(-8)"/>
    <use href="#tray-jar" x="251" y="210"/>
    <use href="#tray-jar" x="309" y="210"/>
    <rect width="560" height="254" fill="url(#tray-grain)" opacity=".15"/>
  </svg>`
}
