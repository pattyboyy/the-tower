// One small brass sign for each known passage. The two arrowheads
// remain the same whichever end the player is standing at.
const signs = {
  pipes: [
    'M4 9h13q9 0 9 9v8h-8v-7q0-2-3-2H4ZM4 6v14M15 26h14',
    'M9 7v12M16 21h12M14 12h3',
  ],
  sheets: [
    'M4 20h20l4 3-4 4H4a3.5 3.5 0 0 1 0-7ZM6 19a3.5 3.5 0 0 1 0-7h19l3 4-3 3ZM8 11a3.5 3.5 0 0 1 0-7h15l4 4-4 3Z',
    'M7 23h12M10 15h11M10 7h8',
  ],
  mirror: [
    'M6 27V13a10 10 0 0 1 20 0v14ZM10 25V13a6 6 0 0 1 12 0v12',
    'M12 18l6-6m-3 10 5-5M3 29h26',
  ],
  guard: [
    'M4 16Q16 1 28 16 16 31 4 16ZM21 16a5 5 0 1 0-10 0 5 5 0 0 0 10 0Z',
    'M16 3v3M6 6l2 3m16 0 2-3M16 15v2M13 27h6',
  ],
  booth: [
    'M5 14h16v11H5ZM21 17l8-4v13l-8-4ZM13 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM25 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
    'M8 8h.2M20 8h.2M9 18h7M7 29h12',
  ],
  tide: [
    'M3 18h26M7 18a9 9 0 0 1 18 0M5 23q3-3 6 0t6 0 6 0 6 0',
    'M16 3v3M3 9l3 2M29 9l-3 2M9 28h14',
  ],
  towels: [
    'M4 5h16q4 0 4 4v18H10V9a3 3 0 0 0-6 0v12h6M1 11h9m14 0h6',
    'M12 21h10M12 24h10M19 9v7',
  ],
  pins: [
    'M7 28C2 17 10 14 9 10C4 0 19 0 14 10Q13 13 16 17M27 22a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM7 28h8',
    'M9 12h5M8 15h7M18 20h.2M22 19h.2M21 23h.2',
  ],
  hymn: [
    'M3 26V13l6-3v16m4 0V6l6-3v23m4 0V13l6-3v16M3 29h26',
    'M4 20h4M14 20h4M24 20h4',
  ],
  steam: [
    'M28 16a12 12 0 1 1-24 0 12 12 0 0 1 24 0ZM20 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    'M16 4v8m0 8v8M6 10l6 4m8 4 6 4M6 22l6-4m8-4 6-4',
  ],
  bees: [
    'M12 13Q1 1 2 13q0 7 10 4M20 13Q31 1 30 13q0 7-10 4M16 28Q4 17 16 9q12 8 0 19Z',
    'M13 5l3 4 3-4M12 16h8M12 20h8',
  ],
  toys: [
    'M4 10l12-6 12 6v13l-12 6-12-6ZM4 10l12 6 12-6M16 16v13',
    'M8 21l2-5 2 7M8 20l4 2M21 18l3-2m-3 6 3-2M14 10h4',
  ],
  cable: [
    'M3 10l26-7M8 13h16l4 6v7H4v-7ZM5 21h22',
    'M12 13v8M20 13v8M16 7v5M11 29h10',
  ],
  parcels: [
    'M4 12h24v15H4ZM16 12Q-1 3 11 4q5 0 5 8ZM16 12Q33 3 21 4q-5 0-5 8Z',
    'M16 12v15M5 17h22M20 22h4',
  ],
  weight: [
    'M4 25h24L23 12H9ZM20 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    'M12 21l2-5M16 21l2-5M7 29h18',
  ],
  breakfast: [
    'M4 12h19v6a9 9 0 0 1-9 9h-1a9 9 0 0 1-9-9ZM23 14q10 0 4 6l-5 1M4 28h22',
    'M10 8q-3-3 0-5M16 8q-3-3 0-5',
  ],
  books: [
    'M16 10Q9 5 3 7v17q6-2 13 3 7-5 13-3V7q-6-2-13 3ZM16 10v17',
    'M7 12l5 2M7 16l5 2M20 14l5-2M20 18l5-2',
  ],
  drain: [
    'M4 22v-6a12 12 0 0 1 24 0v6M3 26q3-3 6 0t6 0 6 0 6 0',
    'M10 10v10m6-12v12m6-10v10M5 16h22',
  ],
  air: [
    'M11 8a5 5 0 0 1 10 0v7a5 5 0 0 1-10 0ZM7 14a9 9 0 0 0 18 0M16 23v5m-5 0h10',
    'M12 9h3m2 0h3m-8 4h3m2 0h3',
  ],
  car: [
    'M5 22V9q0-5 5-5h12q5 0 5 5v13l-4 3H9ZM5 16h22M16 5v11',
    'M9 20h2m10 0h2M11 25l-4 4M21 25l4 4M9 9h14',
  ],
}

// Lead with a crossing in this room, then keep the order of the list.
// The strip is decorative. The full names and stops stay in the rows.
function routeBadges(signed, room) {
  const here = ({ a, b }) => a[0] === room || b[0] === room
  const preview = [...signed.filter(here), ...signed.filter((link) => !here(link))]
  return preview.slice(0, 6).map((link) => {
    const [shape, detail] = signs[link.id]
    return `<svg viewBox="0 0 32 32"${here(link) ? ' class="here"' : ''}>
      <title>${link.title}</title>
      <path d="${shape}"/><path d="${detail}"/>
    </svg>`
  }).join('')
}

function indicator(id) {
  const [shape, detail] = signs[id]
  return `<svg class="route-arrow" viewBox="0 0 72 32" role="img" aria-label="↔">
    <path d="M9 11 3 16l6 5M63 11l6 5-6 5M3 16h13m40 0h13"/>
    <g transform="translate(20 0)">
      <path class="route-symbol" d="${shape}"/>
      <path class="route-detail" d="${detail}"/>
    </g>
  </svg>`
}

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
      ({ id, title, a, b }) =>
        `<section class="route-row"><strong>${title}</strong>
      <div>${end(a)}${indicator(id)}${end(b)}</div></section>`,
    )
    .join('')
  return `<div class="route-punches" aria-hidden="true">${punches}</div>
    <div class="route-sheet">
      <div class="route-note">
        <svg aria-hidden="true" viewBox="0 0 48 60">
          <path fill="#192f33" stroke="#f8d698" stroke-width="2" d="M24 2 46 14V46L24 58 2 46V14Z"/>
          <path fill="#a44934" stroke="#e2af69" d="M24 6 42 16V32H6V16Z"/>
          <circle cx="23" cy="23" r="10" fill="#ffcf73" stroke="none"/>
          <path fill="#112328" stroke="#ebbc7d" d="M6 31H13V24L19 21V16L24 12 29 16V25L36 29V34H42V43L24 53 6 43Z"/>
          <path stroke="#fad69a" stroke-width="2" d="M24 12V7M22 18V30M26 18V27M17 26V33M32 29V32"/>
          <path stroke="#80c3b4" stroke-width="3" d="M8 42H16V38H24V34H32V30H40"/>
          <path fill="#ffdb8e" stroke="none" d="M24 39 28 43 24 47 20 43Z"/>
        </svg>
        ${advice}
      </div>
      <details class="route-list"><summary>Known crossings (${signed.length})<span class="route-badges" aria-hidden="true">${routeBadges(signed, room)}</span></summary>${rows}</details>
    </div>`
}
