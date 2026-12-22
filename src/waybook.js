// Only pass the crossings the porter has learned. Punches count them
// in groups of five without suggesting the position of an unknown link.
export function waybook(signed, total, locations, room, advice) {
  const punches = Array.from({ length: total }, (_, i) =>
    i < signed.length ? '<i class="marked"></i>' : '<i></i>',
  ).join('')
  function end([key]) {
    const { floor, title } = locations[key]
    return `<span class="route-stop"${key === room ? ' aria-current="location"' : ''}><b>${floor}</b>${title}</span>`
  }
  const rows = signed
    .map(
      ({ title, a, b }) =>
        `<section class="route-row"><strong>${title}</strong>
      <div>${end(a)}<span class="route-arrow">↔</span>${end(b)}</div></section>`,
    )
    .join('')
  return `<div class="route-punches" aria-hidden="true">${punches}</div>
    <div class="route-sheet">
      <div class="route-note">
        <svg aria-hidden="true" viewBox="0 0 48 60">
          <path d="M24 1 46 14V46L24 59 2 46V14Z M6 30V16L24 6 42 16V30 M10 46 24 54 38 46"/>
          <path d="M10 39V26L17 22V35M20 31V16L24 12 28 16V26M31 22V18L38 22"/>
          <path stroke-width="3" d="M8 43h8v-5h8v-5h8v-5h8"/>
          <path fill="currentColor" d="m24 39 3 4-3 4-3-4z"/>
        </svg>
        ${advice}
      </div>
      <details class="route-list"><summary>Known crossings (${signed.length})</summary>${rows}</details>
    </div>`
}
