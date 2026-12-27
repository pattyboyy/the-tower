// An unmarked upright. Only the three type blocks below record discoveries.
const upright = `<svg viewBox="0 0 84 52" aria-hidden="true" focusable="false">
  <path fill="#527374" d="M1 47 28 41l33-1 22 7-39 4Z"/>
  <path fill="#161f22" d="M10 47h65l-8 3H16Z"/>
  <path fill="#482c27" stroke="#ce9659" stroke-width="1.3" d="M12 10h58v34H12Z"/>
  <path fill="#84462f" d="M13 11h56v12H13Zm4 23h48v7H17Z"/>
  <path stroke="#fad394" d="M9 9h64M14 13h53M10 24h62M14 42h54M20 35v5m42-5v5"/>
  <path fill="#231e20" stroke="#d79455" d="M9 26h64v5H9zm3 6h5v14h-5zm53 0h5v14h-5z"/>
  <path fill="#ffe6ae" d="M11 25h60v5H11Z"/>
  <path stroke="#221d1d" stroke-width="2" d="M15 25v3m4-3v3m8-3v3m4-3v3m4-3v3m8-3v3m4-3v3m8-3v3m4-3v3m4-3v3"/>
  <path fill="#f8deb3" d="M29 14q6-2 12 1 6-3 12-1v9q-6-1-12 1-6-2-12-1Z"/>
  <path stroke="#925e44" d="M41 15v8m-10-6h7m-7 3h5m8-3h7m-7 3h5"/>
  <path stroke="#f8d88d" stroke-width="2.2" d="m39 42-2 4m6-4 2 4M23 46h6m26 0h5"/>
  <path fill="#85b8a4" stroke="#e2c891" d="m53 5 3-4h10l3 4Z"/>
  <path stroke="#f9db94" d="M61 5v4m-3-1h6"/>
</svg>`.replace(/>\s+</g, '><')

export function pianoPhrase(found) {
  const marks = found.map((note) => {
    const known = note === '—' ? '' : ' known'
    return `<span class="tone${known}">${note}</span>`
  })
  return `<div class="label phrase">${upright}<span>Piano phrase &nbsp; · &nbsp; </span><span class="keybed">${marks.join(' &nbsp; ')}</span></div>`
}

// Count the papers without identifying any evidence still missing.
export function proofTally(count) {
  if (!count) return ''
  const slips = '<i class="filed"></i>'.repeat(count) + '<i></i>'.repeat(10 - count)
  return (
    '<div class="label proof-tally">Proof that she came &nbsp; · &nbsp; ' +
    count +
    ' of 10<span aria-hidden="true">' + slips + '</span></div>'
  )
}
