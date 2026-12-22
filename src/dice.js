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
