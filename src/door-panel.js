// The shutters only reveal a route's emblem after discovery. Each design
// fits a 40-unit square, with the same brass, ivory and dark enamel inlays.
const engravings = {
  sheets: `
    <path d="M16 0V8M24 0V8M5 35V14L12 8H28L35 14V35" stroke="#ffdb8e" stroke-width="2.5" fill="none"/>
    <path d="M10 20Q7 16 11 14H29Q33 16 30 20Q34 24 30 27Q33 30 30 34H10Q6 30 10 27Q6 24 10 20Z" fill="#fff4c6"/>
    <path d="M10 20H26M14 27H30" fill="none"/>
    <path d="M2 34H38V38H2Z"/>`,
  mirror: `
    <path d="M16 32L12 37H28L24 32M20 1C2 1 3 33 20 33S38 1 20 1Z"/>
    <ellipse cx="20" cy="17" rx="9.5" ry="12.5" fill="#669992"/>
    <path d="M12 20L24 8M16 24L27 13" stroke="#fff6d1" stroke-width="2.4"/>`,
  guard: `
    <path d="M20 2L35 8V19Q33 31 20 38Q7 31 5 19V8Z"/>
    <path d="M20 6L31 11V19Q29 28 20 33Q11 28 9 19V11Z" fill="#1e4544"/>
    <path d="M20 9L23 16L30 17L25 22L26 29L20 25L14 29L15 22L10 17L17 16Z" fill="#fff1bd"/>`,
  tide: `
    <circle cx="20" cy="16" r="10"/>
    <path d="M20 0V4M5 4L9 8M35 4L31 8M1 15H6M34 15H39" stroke="#ffe4a9" fill="none"/>
    <path d="M2 19H38V24H2Z" fill="#183535" stroke="none"/>
    <path d="M3 23Q7 27 12 23T21 23T30 23T38 23M6 30Q10 34 15 30T24 30T33 30" stroke="#d2ffec" fill="none" stroke-width="2.6"/>`,
  hymn: `
    <path d="M5 30V14H10V30M11 30V8H17V30M17 30V2H23V30M23 30V8H29V30M30 30V14H35V30M4 30H36V35H4Z"/>
    <path d="M6 20H9M12 14H16M18 9H22M24 14H28M31 20H34"/>
    <path fill="#fff1c9" d="M10 31H30V36H10Z"/>`,
  steam: `
    <g fill="none" stroke="#ffdd91" stroke-width="3">
      <circle cx="20" cy="20" r="14"/>
      <path d="M20 3V37M5 11L35 29M5 29L35 11"/>
    </g>
    <path d="M14 17L20 13L26 17V23L20 27L14 23Z" fill="#c67d43"/>
    <circle cx="20" cy="20" r="2" fill="#fff3b9" stroke="none"/>`,
  bees: `
    <path d="M18 18Q7 -1 2 14Q0 23 14 21Q1 23 8 30L19 23M22 18Q33 -1 38 14Q40 23 26 21Q39 23 32 30L21 23" fill="#d0f7dd"/>
    <path d="M18 10L14 3M22 10L26 3" stroke="#ffe29c"/>
    <path d="M20 37Q8 23 15 15Q13 9 20 8Q27 9 25 15Q32 23 20 37Z"/>
    <path d="M15 15H25M13 21H27M14 27H26" stroke-width="3"/>`,
  toys: `
    <path d="M20 3L36 12V29L20 38L4 29V12Z"/>
    <path fill="#be7146" d="M20 21L36 12V29L20 38Z"/>
    <path fill="#fff4c8" d="M4 12L20 3L36 12L20 21Z"/>
    <path d="M9 28L12 20L16 32M10 26L15 29" stroke-width="2" fill="none"/>
    <circle cx="28" cy="25" r="3.4" fill="#ffebac"/>`,
  weight: `
    <path d="M20 4A4 4 0 0 0 16 8Q8 10 8 22L4 29H36L32 22Q32 10 24 8A4 4 0 0 0 20 4Z"/>
    <path d="M13 21Q13 14 17 13" stroke="#fff2bd" stroke-width="3"/>
    <path d="M8 25H32M15 31Q20 41 25 31Z"/>`,
  breakfast: `
    <path d="M9 35V20Q-3 10 15 7Q33 3 34 14L31 18V35Z" fill="#bc6b3f"/>
    <path d="M6 36V23Q-3 11 17 11Q38 11 28 23V36Z"/>
    <path d="M12 19L21 17L23 23L14 26Z" fill="#fff0bb"/>
    <path d="M17 31L24 29"/>`,
  books: `
    <path d="M2 12L17 16V35L2 30ZM38 12L23 16V35L38 30Z"/>
    <path d="M4 7Q13 6 20 12Q27 6 36 7V28Q26 27 20 33Q14 27 4 28Z" fill="#fff0c4"/>
    <path d="M20 12V33M8 14L15 16M8 20L15 22M25 16L32 14M25 22L32 20" fill="none"/>`,
  drain: `
    <path d="M4 26V18A16 16 0 0 1 36 18V26H29V18A9 9 0 0 0 11 18V26Z"/>
    <path d="M4 18H11M29 18H36M20 2V9M8 7L14 12M32 7L26 12"/>
    <path d="M3 30Q8 34 13 30T23 30T33 30M13 36Q18 32 23 36T31 36" fill="none" stroke="#c1f0df" stroke-width="2.6"/>`,
  air: `
    <circle cx="20" cy="19" r="16"/>
    <g fill="#163431" stroke="none">
      <circle cx="20" cy="10" r="4"/><circle cx="12" cy="23.5" r="4"/><circle cx="28" cy="23.5" r="4"/>
      <circle cx="20" cy="19" r="2.2"/>
    </g>
    <path d="M20 35H37" stroke="#ffe6ae" stroke-width="2.2"/>`,
  car: `
    <path d="M20 20C2 -4 -5 13 9 23Q2 32 13 33L20 26L27 33Q38 32 31 23C45 13 38 -4 20 20Z"/>
    <path d="M3 11L18 23L9 23M37 11L22 23L31 23" fill="#b4603a"/>
    <path d="M20 36L16 17L20 11L24 17Z" fill="#fff4c2"/>
    <path d="M20 14L13 4M20 14L27 4" stroke="#ffe0a1"/>`,
}

function passage(id) {
  const emblem = engravings[id] ?? '<path d="M3 32V26H10V19H17V12H24V5H34V32Z"/>'
  return `<svg class="door-engraving door-reveal" viewBox="0 0 100 80" aria-hidden="true" fill="none">
    <g stroke="#cc9757" stroke-width="1">
      <path d="M1 30H10V21L50 2L90 21V30H99M1 46H10V57L29 67H71L90 57V46H99"/>
      <path d="M6 34H14V24L50 7L86 24V34H94M6 42H14V54L31 63H69L86 54V42H94"/>
      <path d="M26 59V20L50 9L74 20V59L50 66Z" fill="#35706b" stroke="#ffe3a2" stroke-width="2"/>
      <path d="M29 56V22L50 13L71 22V56L50 62Z" fill="#122b2b"/>
    </g>
    <g transform="translate(30 18)" fill="#f8c476" stroke="#13292b" stroke-width="1.65" stroke-linejoin="round">
      ${emblem}
    </g>
    <g fill="#163337" stroke="#e1b064" stroke-width="1.3" stroke-linejoin="round">
      <g class="door-leaf">
        <path d="M27 20L50 9V61H27Z"/>
        <path d="M30 23L45 16V56H30Z" fill="#805236"/>
        <path d="M32 25L43 20V54H32Z" fill="#102428"/>
        <path d="M35 48V28L40 26V48L37.5 52Z" fill="#bd874c"/>
        <path d="M47 13V60" stroke="#fff0ad"/>
      </g>
      <g class="door-leaf">
        <path d="M73 20L50 9V61H73Z"/>
        <path d="M70 23L55 16V56H70Z" fill="#805236"/>
        <path d="M68 25L57 20V54H68Z" fill="#102428"/>
        <path d="M65 48V28L60 26V48L62.5 52Z" fill="#bd874c"/>
        <path d="M53 13V60" stroke="#fff0ad"/>
      </g>
    </g>
    <path stroke="#e3ac68" d="M26 63H74M21 67H79M30 71H70"/>
    <path fill="#ffe8af" d="M50 1L55 6L50 11L45 6Z"/>
    <g class="door-light">
      <path fill="#f3ba61" opacity=".55" d="M39 62H61L82 78H18Z"/>
      <path fill="#ffdd88" opacity=".8" d="M43 62H57L69 78H31Z"/>
      <path fill="#fff2c7" d="M47 62H53L57 78H43Z"/>
    </g>
  </svg>`
}

// The slide passes under both guides. Only the inner plug turns against
// the stop, leaving the bezel and its reflected light upright.
const bolt = `<svg class="door-engraving" viewBox="0 0 100 80" aria-hidden="true">
  <defs>
    <linearGradient id="lock-brass" x2=".46" y2="1">
      <stop stop-color="#a55d31"/><stop offset=".26" stop-color="#ffe6a4"/>
      <stop offset=".52" stop-color="#d39850"/><stop offset=".83" stop-color="#96502b"/>
      <stop offset="1" stop-color="#f2bf72"/>
    </linearGradient>
    <linearGradient id="lock-enamel" x2=".3" y2="1">
      <stop stop-color="#4b2825"/><stop offset=".53" stop-color="#201b1e"/>
      <stop offset="1" stop-color="#74362a"/>
    </linearGradient>
  </defs>
  <path d="M50 5L80 22V60L50 79L20 60V22Z" fill="#150e13"/>
  <path d="M50 2L80 20V59L50 77L20 59V20Z" fill="url(#lock-brass)" stroke="#e4ab69"/>
  <path d="M50 7L76 22V57L50 72L24 57V22Z" fill="url(#lock-enamel)" stroke="#552719" stroke-width="2"/>
  <path d="M50 10L72 23V55L50 68L28 55V23Z" fill="none" stroke="#eabb76"/>
  <path d="M48 21L50 13L52 21L50 25ZM35 23L44 21L46 25ZM65 23L56 21L54 25Z
    M39 56L50 62L61 56L50 65Z" fill="#edb56b"/>
  <path d="M2 40L10 31H90L98 40L90 49H10Z" fill="#693425" stroke="#eeb366"/>
  <path d="M7 40L12 33H88L93 40L88 47H12Z" fill="#160f15"/>
  <path d="M7 40H12M88 40H93" stroke="#efa555" stroke-width="2"/>
  <g class="door-bolt">
    <path class="lock-bar" d="M16 34H81L84 37V43L81 46H16Z" fill="url(#lock-brass)"/>
    <path d="M16 36H81" stroke="#ffe7a4" stroke-width="2"/>
    <path d="M16 43H83" stroke="#74391b" stroke-width="3"/>
    <circle class="lock-core" cx="50" cy="40" r="15" fill="url(#lock-brass)" stroke="#261417" stroke-width="2"/>
    <circle cx="50" cy="40" r="12" fill="#884222" stroke="#ffe39a"/>
    <g class="lock-plug">
      <circle cx="50" cy="40" r="10.5" fill="#ffdc93"/>
      <path d="M47.6 40.5A4.8 4.8 0 1 1 52.4 40.5L54 47.5H46Z" fill="#211620"/>
      <path d="M41 40H43M57 40H59" stroke="#995025" stroke-width="1.6"/>
    </g>
  </g>
  <g fill="url(#lock-brass)" stroke="#3b1e19" stroke-width="1.4">
    <rect class="lock-guide-left" x="12" y="26" width="10" height="28" rx="2"/>
    <rect class="lock-guide-right" x="78" y="26" width="10" height="28" rx="2"/>
    <path d="M17 30V50M83 30V50" stroke="#8c4326" stroke-width="3"/>
    <path d="M17 33V45M83 33V45" stroke="#ffe4a2"/>
  </g>
</svg>`

export function discoveredPassage(from, to, story, reduced, id) {
  const stop = ({ floor, title }, current) =>
    `<span class="passage-end"${current ? ' aria-current="location"' : ''}><b>${floor}</b>${title}</span>`
  return `<div class="door-plate${reduced ? '' : ' moving'}">
    ${stop(from, true)}${passage(id)}${stop(to, false)}
  </div><p>${story}</p><p class="gain">Both entrances marked in your journal.</p>`
}

// A refusal may precede discovery. Only the reason belongs on this side.
export function shutDoor(reason, reduced) {
  return `<div class="door-plate${reduced ? '' : ' moving'}">${bolt}</div><p>${reason}</p>`
}
