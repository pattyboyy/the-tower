// A brass passage plate. Shutters part over a lit stair. Nothing on the
// plate is a control, so the two numbered choices keep their usual order.
const passage = `<svg class="door-engraving" viewBox="0 0 100 80" aria-hidden="true">
  <g stroke="#af8753" stroke-width="1">
    <path d="M1 37H19V24L50 2L81 24V37H99M4 44H23V27L50 8L77 27V44H96"/>
    <path d="M12 34V29L50 2L88 29V34M15 47V55L31 64M85 47V55L69 64" opacity=".65"/>
    <path d="M29 68V25L50 12L71 25V68Z" fill="#13262b"/>
    <path d="M35 65V29L50 20L65 29V65Z" fill="#eeb865"/>
    <path d="M40 63V32L50 26L60 32V63" fill="#fff2bd" stroke="#ffe7a3"/>
    <path d="M35 60L50 42L65 60" fill="#b17740"/>
    <path d="M34 60V56H40V51H45V46H55V51H60V56H66V60" fill="#273539"/>
    <path d="M40 51H60M34 56H66"/>
  </g>
  <g fill="#182828" stroke="#e5ba76" stroke-width="1.2">
    <path class="door-leaf" d="M35 29L50 20V60H35ZM39 32L46 28V55H39Z"/>
    <path class="door-leaf" d="M65 29L50 20V60H65ZM61 32L54 28V55H61Z"/>
  </g>
  <path stroke="#f1c578" d="M28 61H72M24 65H76M19 70H81M34 75H66"/>
  <path fill="#ffe5a1" stroke="none" d="M50 2L54 8L50 14L46 8Z"/>
  <path class="door-light" fill="#ffe5a1" stroke="none" d="M48 60H52L66 78H34Z"/>
</svg>`

const bolt = `<svg class="door-engraving" viewBox="0 0 100 80" aria-hidden="true">
  <g stroke-width="1.2" stroke="#dea568" fill="#341f1e">
    <path d="M50 3L78 19V60L50 77L22 60V19ZM50 9L73 22V57L50 71L27 57V22Z" fill-rule="evenodd" fill="#855036"/>
    <path d="M45 33V26Q50 20 55 26V33M34 34V22L50 13L66 22V34"/>
    <path d="M16 28H26V49H16ZM74 28H84V49H74Z"/>
    <path d="M2 38H15M85 38H98M35 51V55L50 65L65 55V51"/>
    <g class="door-bolt">
      <path d="M18 34H82V43H18Z" fill="#965b39"/>
      <path d="M20 36H80" stroke="#ffda93"/>
      <circle cx="50" cy="39" r="11" fill="#e1ad69"/>
      <path d="M48 40A4 4 0 1 1 52 40L54 46H46Z" fill="#301b18" stroke="none"/>
    </g>
    <path d="M27 29H35V48H27ZM65 29H73V48H65Z" fill="#5f3730"/>
  </g>
</svg>`

export function discoveredPassage(from, to, story, reduced) {
  const stop = ({ floor, title }, current) =>
    `<span class="passage-end"${current ? ' aria-current="location"' : ''}><b>${floor}</b>${title}</span>`
  return `<div class="door-plate${reduced ? '' : ' moving'}">
    ${stop(from, true)}${passage}${stop(to, false)}
  </div><p>${story}</p><p class="gain">Both entrances marked in your journal.</p>`
}

// A refusal may precede discovery. Only the reason belongs on this side.
export function shutDoor(reason, reduced) {
  return `<div class="door-plate${reduced ? '' : ' moving'}">${bolt}</div><p>${reason}</p>`
}
