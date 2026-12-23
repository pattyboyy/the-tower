// Fixed emulsion, so the flecks stay put on every redraw of the dialogue.
export function filmGrain(id) {
  const marks = [[], []]
  for (let i = 0; i < 306; i++) {
    const x = (i * 191 % 773) / 10
    const y = (i * 47 + i * i * 23) % 619 / 10
    marks[i % 2].push(`M${x} ${y}h${i % 11 ? 0.35 : 2.7}`)
  }
  return `<pattern id="${id}" width="77.3" height="61.9" patternUnits="userSpaceOnUse">
    <path stroke="#111621" d="${marks[0].join('')}"/>
    <path stroke="#fae7c5" d="${marks[1].join('')}"/>
  </pattern>`
}
