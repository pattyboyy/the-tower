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
