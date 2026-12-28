// The small cuts and their key labels stay together in reading order.
const controls = [
  ['Walk', 'Click or tap',
    'M5 3H12V10Q13 13 18 13Q21 13 21 17V19H4V15L5 11ZM5 16H21M12 11L10 12M12 7H9'],
  ['Run', 'Double-click or double-tap',
    'M2 7H7M1 11H5M2 16H6M11 3L17 6L15 10Q15 13 20 15Q23 16 21 20H14L6 13ZM8 11L15 17H21M16 12L13 13M15 9L13 8'],
  ['Investigate', 'Select an object',
    'M16 10A6.5 6.5 0 1 1 3 10A6.5 6.5 0 1 1 16 10ZM14 15L20 21L22 19L16 13M7 9Q7 7 10 7'],
  ['Talk', 'Select a person or name',
    'M3 4H21V16H12L6 21V16H3ZM7 9H17M7 12H13'],
  ['Highlight doors and objects', '<kbd>Tab</kbd> or eye icon',
    'M2 12Q12 -1 22 12Q12 25 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z'],
  ['Choose a highlighted exit', '<kbd>← / →</kbd> then <kbd>Enter</kbd>',
    'M4 20V3H15V7M15 17V20H4M4 3L10 6V22L4 20M13 12H22M18 8L22 12L18 16'],
  ['Porter’s routes', '<kbd>R</kbd>',
    'M12 22V2M6 4H19L22 7L19 10H6ZM18 12H5L2 15L5 18H18Z'],
  ['Zoom', 'Scroll or pinch',
    'M3 8V3H8M16 3H21V8M21 16V21H16M8 21H3V16M7 12H17M12 7V17'],
  ['Reset zoom', '<kbd>Space</kbd>',
    'M5 9A8 8 0 1 1 5 16M5 4V10H11M10 11H15V16H10Z'],
  ['Full room', '<kbd>0</kbd>',
    'M2 9L12 3L22 9V16L12 22L2 16ZM2 9L12 15L22 9M12 15V22'],
  ['Journal / Character', '<kbd>J / C</kbd>',
    'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20M16 5V12L18 10L20 12V5'],
  ['What you have / On your mind', '<kbd>I / M</kbd>',
    'M3 7H21V20H3ZM8 7V4H16V7M3 12H10V15H14V12H21M7 8V19M17 8V19'],
  ['Hide or show interface', '<kbd>H</kbd>',
    'M2 12Q6 7 10 6M15 7Q19 8 22 12Q19 16 15 18M10 18Q5 16 2 12M4 3L20 21M9 10Q7 15 14 15'],
  ['Choose a reply', 'Number keys',
    'M3 11L11 4V8Q21 8 21 20Q18 14 11 14V18Z'],
  ['Back / Pause', '<kbd>Esc</kbd>',
    'M4 4H20V20H4ZM10 8V16M14 8V16'],
]

export const controlGuide = '<section class="control-guide"><dl>' +
  controls.map(([action, input, cut]) =>
    '<div><dt><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + cut +
    '"/></svg>' + action + '</dt><dd>' + input + '</dd></div>'
  ).join('') + '</dl></section>'

// A waterfront behind the existing tower seal on the wider pause sheet.
export const harbour = `<svg class="harbour" viewBox="0 0 320 96" aria-hidden="true" focusable="false" fill="none" stroke-linejoin="round">
  <g stroke="#c39c64" stroke-width=".85">
    <path d="M122 50a38 38 0 0 1 76 0M127 50a33 33 0 0 1 66 0" opacity=".68"/>
    <path d="M160 9V2m-13 13-3-8m-8 14-7-11m-2 20-14-11m7 22-15-6m10 18-9-1m67-37 3-8m8 14 7-11m2 20 14-11m-7 22 15-6m-10 18 9-1"/>
    <path d="M5 61h309M46 31h34m-14-4h30m127-5h15m-6 3h34m17 17h28M11 39h24" opacity=".53"/>
    <path d="M26 61V47h6l5-6 6 6h8V35h9v18h7v-8h16v16m13 0V43l7-4 6 4v18m97 0V44h10V34h7v14h7v13m36 0V46l10 4v11m6 0V45h7v16" fill="#295053" stroke="#658d84"/>
    <path d="M54 39v3m3-3v3m12 7v3m5-3v3m26-6v4m5-4v4m114-11v3m0 2v3m-9 1v4m61-2v3m14-5v3" stroke="#ecc07d" stroke-width="1.65"/>
  </g>
  <g fill="#102528" stroke="#c6985d" stroke-width="1.12">
    <path d="M83 61l2-21h10l2 21m-14-21h14v-3H83Zm2-3v-8l5-5 5 5v8M90 24v-5"/>
    <path d="M86 30h8v6h-8z" fill="#f7cc80"/>
    <path d="M86 31 21 21l65 14m8-4 38-6-38 10" stroke="none" fill="#f8c378" opacity=".24"/>
    <path d="M24 61v-6l15-3 10 3h13l10-7 10 7v6m-22-6h22m-74 6h103"/>
    <path d="M108 61v-9h6v-9h6v-6h5v6h6v18m57 0V46h7v-8h7v23"/>
    <path d="M205 60h15V49h12v-7h12v6h13v10l26-4-11 13h-55Z"/>
    <path d="M225 32q-4-3-1-6t-2-7m-1 12q-4-3-1-7" stroke="#86aaa1" opacity=".67" fill="none"/>
    <path d="M220 54h37m-31-5v-8h-3v-6h6v6h-3m19 7V31m0 1 9 2-9 3M237 42V30m-3 12h9"/>
    <path d="M216 60h39l22-3m-58 7h51" stroke="#ecd394"/>
    <path d="M224 52h29m-32 10h31" stroke="#ffc979" stroke-width="2.2" stroke-dasharray="3 3"/>
  </g>
  <g stroke="#7aa39a" stroke-linecap="round">
    <path d="M14 66h44m13 0h26m5 0h26m62 0h11m75 0h26M42 72h30m5 0h11m14-1h31m54 1h33m40 1h34M67 77h11m31 0h13m10-2h11m31 0h20m22 3h17m18 1h21M119 83h20m36 0h34m-61 6h26" opacity=".71"/>
    <path d="M82 64h16m-12 4h9m-14 2h8m1 4h5m-10 4h7m-4 4h2m148-12h28m-44 1h12m-4 4h22m-14 4h7m-13 3h6M144 80h29m-25 4h13m2 0h9m-16 4h6" stroke="#e1b268" stroke-width="1.5"/>
  </g>
</svg>`

export const cameraMark = `<svg class="pause-mark" viewBox="0 0 40 24" aria-hidden="true" focusable="false">
  <g fill="none" stroke="#f0c68c" stroke-width="1.45" stroke-linejoin="round">
    <path d="M5 9V3h7m16 0h7v6m0 6v6h-7m-16 0H5v-6"/>
    <circle cx="20" cy="12" r="9" fill="#132425"/>
    <circle cx="20" cy="12" r="6" fill="#226565" stroke="#98d6c5"/>
  </g>
  <path d="m20 8 4 4-4 4-4-4Z" fill="#ffdf96" stroke="#7d5031"/>
</svg>`

export const restartMark = `<svg class="pause-mark" viewBox="0 0 40 24" aria-hidden="true" focusable="false">
  <g stroke-linejoin="round" stroke-width="1.35">
    <path fill="#8e4234" stroke="#eac493" d="M17 4h15v17H17a2 2 0 0 1-2-2V6q0-2 2-2Z"/>
    <path fill="#e3c498" d="M31 17H17a1.5 1.5 0 0 0 0 3h14Z"/>
    <path fill="none" stroke="#f0c896" d="M19 4v13m3-8h7m-7 3h5"/>
    <path fill="none" stroke="#ffa481" stroke-width="2" d="M11 20Q3 12 11 5"/>
  </g>
  <path fill="#ffa481" d="M4 4l9-2-1 9Z"/>
</svg>`
