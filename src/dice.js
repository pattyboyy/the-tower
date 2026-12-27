// Pip positions run left to right on a 3 by 3 face. A turn of the
// cube preserves handedness as well as the sum of opposite sides.
const pips = ['', '5', '37', '357', '1379', '13579', '134679']

function die(front) {
  const top = [0, 2, 3, 1, 1, 3, 2][front]
  const right = [0, 3, 1, 2, 5, 6, 4][front]
  const sides = [front, top, right, 7 - front, 7 - top, 7 - right]
  return (
    '<span class="die">' +
    sides
      .map(
        (n) =>
          '<span class="facet">' +
          [...pips[n]].map((pos) => '<i class="pip p' + pos + '"></i>').join('') +
          '</span>',
      )
      .join('') +
    '</span>'
  )
}

// The equation beside these faces is also the accessible, numeric result.
// The only inputs here are the two values already stored by the game.
export function dicePair(a, b) {
  if (!Number.isInteger(a) || !Number.isInteger(b) || !pips[a] || !pips[b]) return ''
  return '<span class="pair" aria-hidden="true">' + die(a) + die(b) + '</span>'
}

// A column for each sum, from two to twelve. There are only 36 equally
// likely throws, so the displayed whole percent identifies the exact count.
// Start at double six so the end columns also honour critical rolls.
export function oddsChart(chance, locked = false) {
  let wins = Math.round((chance * 36) / 100)
  let minimum = 0
  const paths = ['', '']
  for (let sum = 12; sum >= 2; sum--) {
    const height = 6 - Math.abs(7 - sum)
    // Read the first winning column from the same chart. A critical
    // double can change this threshold even when the stat is unchanged.
    if (wins > 0) minimum = sum
    for (let i = 0; i < height; i++) {
      paths[Number(wins > 0)] += `M${2 + 12 * (sum - 2)} ${27 - 5 * i}h9`
      wins--
    }
  }
  let target = `Roll ${minimum}+`
  if (locked) target = 'Locked'
  else if (!minimum) target = 'No roll wins'
  else if (minimum === 2) target = 'Any roll'
  else if (minimum === 12) target = 'Roll 12'
  return (
    '<svg class="throws" viewBox="0 0 133 30" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
    `<path d="${paths[0]}" stroke="#77898a"/><path d="${paths[1]}" stroke="currentColor"/></svg>` +
    ` <strong class="roll-target">${target}</strong>`
  )
}
