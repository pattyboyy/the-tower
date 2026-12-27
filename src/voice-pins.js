// The row supplies the metal colour from the voice level. Keep the cuts
// broad enough to survive the smallest character sheet.
const metal = d => `<path fill="currentColor" stroke="none" d="${d}"/>`
const cut = d => `<path fill="#172627" stroke="none" d="${d}"/>`
const glint = d => `<path fill="#fff0c5" stroke="none" d="${d}"/>`

const pins = {
  Observation:
    metal('M0 12Q12 -2 24 12Q12 26 0 12ZM5 3L9 5L6 6ZM12 0L14 4H10ZM19 3L18 6L15 5Z') +
    cut('M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12') +
    glint('M10 9H13V12H10Z'),
  Attention:
    '<circle cx="12" cy="12" r="8" stroke-width="2.2"/>' +
    metal('M11 0H13V8H11ZM11 16H13V24H11ZM0 11H8V13H0ZM16 11H24V13H16Z') +
    glint('M12 9L15 12L12 15L9 12Z'),
  Instinct:
    metal('M12 1L16 8L23 12L16 16L12 23L8 16L1 12L8 8Z') +
    cut('M2 22L9 9L22 2L15 15Z') +
    glint('M10 10L23 1L14 14Z') + metal('M10 10L14 14L1 23Z'),
  Appetite:
    metal('M2 15Q3 7 10.5 6V4H8V1H16V4H13.5V6Q21 7 22 15ZM0 17H24L21 20H3ZM6 21H18V23H6Z') +
    cut('M5 14Q6 9 12 8L10 10Q8 11 8 14Z') + glint('M12 8Q18 8 19 13L16 10Z'),
  Composure:
    '<path d="M12 4V20M2 7L12 5L22 7M1 15L5 7L9 15M15 15L19 7L23 15"/>' +
    metal('M0 14H10Q5 22 0 14ZM14 14H24Q19 22 14 14ZM5 23L8 20H16L19 23Z') +
    glint('M12 0L15 4L12 7L9 4Z'),
  Memory:
    metal('M1 4Q7 3 11 6V21Q7 18 1 19ZM13 6Q17 3 23 4V19Q17 18 13 21Z') +
    cut('M4 8L9 9V11L4 10ZM4 12L9 13V15L4 14ZM16 4H21V15L18.5 12L16 15Z') +
    glint('M16 2H21V12L18.5 9L16 12Z'),
  Arithmetic:
    '<path d="M3 6H21M3 12H21M3 18H21" stroke-width="1.1"/>' +
    metal('M1 2H4V22H1ZM20 2H23V22H20ZM6 3H9V9H6ZM11 3H14V9H11ZM6 15H9V21H6Z') +
    glint('M14 9H18V15H14Z'),
  Duty:
    metal('M12 1L22 5L21 14Q19 20 12 23Q5 20 3 14L2 5Z') +
    cut('M12 2L15 5L12 8L9 5ZM6 7L12 10L18 7V10L12 13L6 10ZM6 12L12 15L18 12V15L12 18L6 15Z') +
    glint('M12 3L14 5L12 6L10 5Z'),
}

export function engraving(voice) {
  return Object.hasOwn(pins, voice)
    ? `<svg aria-hidden="true" viewBox="0 0 24 24">${pins[voice]}</svg>`
    : ''
}
