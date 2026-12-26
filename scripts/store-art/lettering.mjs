// Original cut capitals on a 100-unit baseline. Widths include side bearings.
// Drawing the lettering as silhouettes keeps the Steam logo font-independent.
const letters = {
  ' ': [36, ''],
  A: [
    94,
    'M0 100L10 94L45 3L51 -7L86 94L95 100H53L61 94L54 73H29L22 94L32 100ZM33 63H51L42 35Z',
  ],
  B: [
    84,
    'M0 0H44C86 0 90 34 59 45C98 50 88 100 47 100H0L10 93V7ZM33 8V42H39C59 42 62 8 39 8ZM33 50V91H40C66 91 65 50 39 50Z',
  ],
  C: [
    85,
    'M79 -2V31L66 14C44 -5 26 14 26 49C26 90 52 107 80 73C73 116 2 113 2 50C2 9 31 -10 70 4Z',
  ],
  D: [
    91,
    'M0 0H39C107 0 103 100 38 100H0L10 93V7ZM33 8V92H37C75 92 74 8 37 8Z',
  ],
  E: [
    77,
    'M0 0H71L74 25L57 9H33V43H51L61 32V63L51 52H33V91H57L77 72L71 100H0L10 93V7Z',
  ],
  H: [
    95,
    'M0 0H43L33 7V43H61V7L51 0H94L84 7V93L94 100H51L61 93V53H33V93L43 100H0L10 93V7Z',
  ],
  L: [74, 'M0 0H43L33 7V91H54L75 70L69 100H0L10 93V7Z'],
  N: [96, 'M0 0H32L71 60V7L60 0H95L83 7V105L75 101L23 25V93L35 100H0L11 93V8Z'],
  O: [
    94,
    'M47 -2C106 -2 106 102 47 102C-13 102 -13 -2 47 -2ZM47 6C17 6 23 94 47 94C76 94 71 6 47 6Z',
  ],
  R: [
    91,
    'M0 0H44C82 0 92 37 59 52L82 93L92 100H60L36 56H33V93L43 100H0L10 93V7ZM33 8V47H39C64 47 63 8 40 8Z',
  ],
  S: [
    77,
    'M67 -2L70 28C50 -3 21 6 24 21C26 32 47 39 59 47C91 69 67 114 21 99L6 103L2 69C23 105 57 94 52 77C49 64 20 58 10 44C-8 19 16 -11 56 3Z',
  ],
  T: [85, 'M2 0H82L84 28L69 10H54V92L66 100H18L30 92V10H15L0 28Z'],
  U: [
    90,
    'M0 0H44L34 7V65C34 96 67 100 67 66V7L54 0H89L79 7V67C79 115 10 113 10 69V7Z',
  ],
  W: [
    133,
    'M0 0H41L33 7L51 66L63 30L55 7L47 0H87L78 7L96 66L114 7L104 0H134L126 7L94 103H87L68 46L48 103H41L9 7Z',
  ],
}
const ink = '#071620'
function line(word, y, height, width, gap, colour) {
  const length = [...word].reduce((sum, c) => sum + letters[c][0] + gap, -gap)
  let x = 0
  const paths = [...word]
    .map((c) => {
      const [advance, d] = letters[c]
      const glyph = d
        ? '<path transform="translate(' + x + ')" d="' + d + '"/>'
        : ''
      x += advance + gap
      return glyph
    })
    .join('')
  return `<g fill-rule="evenodd" fill="${colour}" transform="translate(${(1000 - width) / 2} ${y}) scale(${width / length} ${height / 100})">${paths}</g>`
}

export function wordmark() {
  const cut = [
    line('THE LAST', 28, 90, 752, 17, '#fff0c7'),
    line('BEACON', 155, 224, 962, 3, '#fff0c7'),
    line('UNDERTOW', 434, 69, 723, 19, '#ffb153'),
    '<path fill="#ffb153" d="M14 75L48 70L62 56L76 70L111 75L76 80L62 94L48 80ZM889 75L924 70L938 56L952 70L986 75L952 80L938 94L924 80ZM24 469L104 462L123 469L104 476ZM976 469L896 462L877 469L896 476Z"/>',
  ].join('')
  const shadow = cut.replaceAll(/fill="#[a-f0-9]+"/g, 'fill="' + ink + '"')
  return `<g stroke-linejoin="round">
    <g stroke="${ink}" stroke-width="11" transform="translate(0 7)">${shadow}</g>
    <g stroke="${ink}" stroke-width="6">${shadow}</g>
    ${cut}
  </g>`
}
