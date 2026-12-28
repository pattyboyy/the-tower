// The panel colours each engraving according to the state of the stop.
const signs = {
  claims: '<path d="M7 3H25M7 29H25M10 4C10 12 14 12 16 16C18 12 22 12 22 4M10 28C10 20 14 20 16 16C18 20 22 20 22 28"/><path fill="currentColor" d="M12 26L16 22L20 26ZM13 10H19L16 13Z"/>',
  clocking: '<circle cx="14" cy="14" r="11"/><path d="M14 25H24L29 29M13 14H15"/><g fill="currentColor"><circle cx="14" cy="8" r="2"/><circle cx="14" cy="20" r="2"/><circle cx="8" cy="14" r="2"/><circle cx="20" cy="14" r="2"/></g>',
  reception: '<path d="M16 12Q9 4 2 7Q2 16 10 17Q4 20 10 26L16 20L22 26Q28 20 22 17Q30 16 30 7Q23 4 16 12ZM13 5L16 11L19 5M16 12V24M6 11L10 13M26 11L22 13"/>',
  rotunda: '<path d="M3 12L28 2M7 19V13L25 11V16L28 24L24 28L9 26L6 22ZM9 20L23 21M16 13V20M16 7L17 11M12 24H14M20 25H22"/>',
  skates: '<path d="M5 4H14L17 14Q20 16 26 17L28 21H5ZM9 21V26M22 21V26M4 26H23Q29 26 29 23M11 9H15M12 13H16M14 17L17 15"/>',
  executive: '<path d="M3 27H29M6 26V12H12V7H20V12H26V26M16 7V2M12 16V26M20 16V26M16 12V22"/>',
  radio: '<rect x="11" y="3" width="10" height="17" rx="5"/><path d="M7 13V15A9 9 0 0 0 25 15V13M16 24V29M10 29H22M12 9H16M12 13H16M20 9H21M20 13H21"/>',
  landing: '<path d="M5 28V11H27V28M9 27V15H23V27ZM16 15V27M10 7L13 4L16 7M19 4L22 7L25 4"/>',
  promenade: '<path d="M2 19H30M8 18A8 8 0 0 1 24 18M16 3V6M5 7L7 9M27 7L25 9M4 23Q7 26 10 23T16 23T22 23T28 23M11 28H21"/>',
  hall: '<path d="M13 16L25 28L29 24L26 21L23 24M22 19L19 22"/><circle cx="10" cy="10" r="7"/><circle cx="9" cy="9" r="2"/>',
  postal: '<path d="M3 7H29V25H3ZM3 8L16 18L29 8M4 24L12 16M28 24L20 16"/><circle fill="currentColor" cx="16" cy="17" r="2"/>',
  pool: '<path d="M8 19V7A3 3 0 0 1 14 7M19 19V7A3 3 0 0 1 25 7M8 10H19M8 15H19M2 22Q6 25 9 22T16 22T23 22T30 22M5 27Q8 30 12 27T20 27T28 27"/>',
  lobby: '<path d="M3 23H29V27H3ZM6 22C6 4 26 4 26 22M16 9V5M13 5H19M10 18Q11 14 14 14"/>',
  tunnel: '<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="3"/><path d="M16 4V13M16 19V28M5 10L13 15M19 17L27 22M5 22L13 17M19 15L27 10"/>',
  harvest: '<path d="M16 11C4 4 1 19 10 28Q12 30 16 28Q20 30 22 28C31 19 28 4 16 11ZM16 11L13 3M17 8Q18 2 25 3Q23 9 17 8ZM10 15Q8 18 10 21"/>',
}

export function floorSign(room) {
  return `<svg class="floor-sign" aria-hidden="true" viewBox="0 0 32 32" fill="none"
    stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${signs[room]}</svg>`
}

// Stops are ordered from the top of the tower down into the basements.
// Mount the direction lamp above the dial, sharing its brass and amber.
export function liftSignal(from, to) {
  if (from < 0 || to < 0 || from === to) return ''
  const up = to < from
  return `<div class="lift-gates ${up ? 'rising' : 'descending'}" aria-hidden="true"></div>
    <svg class="lift-lamp" aria-hidden="true" viewBox="-63 -58 126 63" fill="none">
      <path d="M-60 -9A60.7 60.7 0 0 1 60 -9M-60 -24A64.7 64.7 0 0 1 60 -24"
        stroke="url(#ride-brass)" stroke-width=".6" opacity=".77"/>
      <path d="M-37 -62H37M-29 -66H29M-24 -70H24" stroke="url(#ride-brass)" stroke-width="1.1"/>
      <path d="M-6 -84H6L15 -75V-63L6 -54H-6L-15 -63V-75Z" fill="#161e1b" stroke="url(#ride-brass)" stroke-width="1.6"/>
      <path d="M-5 -81H5L12 -74V-64L5 -57H-5L-12 -64V-74Z" stroke="#ae7e41" stroke-width=".6"/>
      <circle cy="-69" r="13" stroke="none" fill="url(#ride-halo)" opacity=".53"/>
      <path transform="translate(0 -69) scale(1 ${up ? 1 : -1})"
        d="M-6 -2L0 -8 6 -2V1L0 -3 -6 1ZM-6 4L0 -1 6 4V7L0 3 -6 7Z"
        fill="#fff4bb" stroke="#ffb944" stroke-width=".5"/>
    </svg>`
}

// The current landing is omitted from the list of choices. Each button
// above its old position therefore goes up, and the rest go down.
export function callDirection(landing, button) {
  return button < landing ? 'rising' : 'descending'
}

// Two windows beside the floor dial. The needle continues to show
// the current landing while a destination is under consideration.
export function callLamps() {
  const lamp = (direction, x, sign) => `<g class="${direction}" transform="translate(${x} 20)">
    <path d="M-8 -17H8L17 -8V8L8 17H-8L-17 8V-8Z" fill="url(#call-brass)" stroke="#180e05"/>
    <path d="M-7 -14H7L14 -7V7L7 14H-7L-14 7V-7Z" fill="#091315" stroke="#654323"/>
    <circle class="call-glow" stroke="none" r="15" fill="url(#call-halo)"/>
    <path class="call-arrow" stroke="none" transform="scale(1 ${sign})" d="M-7 -2L0 -10 7 -2V2L0 -5 -7 2ZM-7 5L0 -2 7 5V9L0 3 -7 9Z"/>
  </g>`
  return `<svg class="call-lamps" aria-hidden="true" viewBox="0 0 126 40">
    <defs>
      <linearGradient id="call-brass" x2=".88" y2=".55">
        <stop stop-color="#673a1a"/><stop offset=".24" stop-color="#ffe5a9"/>
        <stop offset=".47" stop-color="#ae7238"/><stop offset=".8" stop-color="#f6d397"/>
        <stop offset="1" stop-color="#84552b"/>
      </linearGradient>
      <radialGradient id="call-halo">
        <stop stop-color="#fff8b3"/><stop offset=".56" stop-color="#ffaf3c" stop-opacity=".67"/>
        <stop offset="1" stop-color="#f58421" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path fill="none" stroke="url(#call-brass)" d="M1 20h124M7 16h112M7 24h112"/>
    ${lamp('rising', 40, 1)}${lamp('descending', 86, -1)}
  </svg>`
}
