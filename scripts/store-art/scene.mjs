import { wordmark } from './lettering.mjs'

const ink = '#061621'
const foam = '#d5e4ca'
const copper = '#f79c44'
const blue = '#177280'
const gold = '#ffe7a9'
const path = (colour, d, attrs = '') =>
  `<path fill="${colour}" d="${d}" ${attrs}/>`
const group = (x, y, scale, body) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`
const circle = (x, y, r, colour) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}"/>`
const repeat = (count, fn) =>
  Array.from({ length: count }, (_, i) => fn(i)).join('')

// The origin is the lamp. The western face of the tower catches the last sun.
function lighthouse() {
  return [
    path(
      ink,
      'M-66 363L-48 94L-76 60V43H-48V-31H-63Q-16 -62 -9 -78L0 -123L9 -78Q24 -58 63 -31H48V43H76V60L48 94L76 371Z',
    ),
    path(copper, 'M-50 -36L-8 -70L-20 -47Z'),
    path(gold, 'M-39 -24H39V36H-39Z'),
    path(copper, 'M-39 -24H-22V36H-39ZM22 -24H39V36H22Z'),
    path(ink, 'M-22 -28H-17V40H-22ZM17 -28H22V40H17Z'),
    path(copper, 'M-77 48H65L-77 55ZM-69 64H39L-55 71Z'),
    path('#dd904a', 'M-44 90L29 94L8 331L-58 345Z'),
    path(gold, 'M-43 92L-18 93L-31 331L-57 352Z'),
    path('#275256', 'M7 94L40 91L52 331L-12 340Z'),
    path(ink, 'M-49 152L48 188L49 238L-50 195ZM-53 260L48 296L49 337L-56 303Z'),
    path(
      '#ae412d',
      'M-49 155L-3 173L-6 216L-53 197ZM-55 263L-10 280L-13 322L-58 304Z',
    ),
    repeat(20, (i) =>
      path(
        ink,
        `M${i % 2 ? -44 : 12} ${100 + i * 11}l${i % 2 ? 30 : 25} 1l-9 2Z`,
        'opacity=".55"',
      ),
    ),
    path(
      ink,
      'M-22 152V123Q-16 105 -10 123V152ZM-31 255V227Q-25 210 -19 227V255Z',
    ),
    path(
      ink,
      'M-96 42V8H-90V14H90V8H96V42ZM-90 20V37H90V20Z',
      'fill-rule="evenodd"',
    ),
    repeat(8, (i) => path(ink, `M${-84 + i * 24} 17h4v22h-4Z`)),
    path(gold, 'M-56 39H45L-56 43Z'),
    path(ink, 'M-204 384L-185 317L-127 263L-83 307L-75 378Z'),
    path(ink, 'M-218 330L-122 247L-56 292L-114 270Z'),
    path(copper, 'M-213 326L-123 249L-162 289Z'),
    path(gold, 'M-155 322H-141V344H-155ZM-134 322H-120V344H-134Z'),
    path(
      ink,
      'M-495 577L-375 442L-306 418L-291 394L-189 347L-104 348L-57 310L16 322L88 298L117 337L218 375L243 432L356 466L512 591Z',
    ),
    path(
      '#164652',
      'M-376 467L-301 421L-188 370L-260 436L-208 427L-349 521ZM-203 451L-162 368L-101 357L-168 444L-139 441L-259 558ZM-68 343L-35 329L-55 428L-132 498ZM76 318L99 366L93 414L33 447ZM130 358L199 382L210 418L167 404L211 471Z',
    ),
    path(
      blue,
      'M-360 452L-212 376L-289 427ZM-199 430L-163 369L-130 368ZM-71 350L-57 335L-92 418ZM82 334L88 401L72 426Z',
    ),
    path(
      copper,
      'M-336 435L-200 354L-128 354L-182 365ZM-101 351L-57 311L12 326L-49 321Z',
    ),
  ].join('')
}

// A breaker runs down the lee side of the reef. Nested, tapered strokes
// follow the water, then split into fingers of spindrift at the crest.
function breaker(random) {
  return [
    path(
      '#0c3e4e',
      'M-130 433Q106 387 198 196C256 69 385 -28 526 43Q460 30 471 53Q527 52 560 122Q504 87 485 111Q543 115 530 168Q477 113 431 172C363 266 512 408 839 398Q570 418 492 606H-140Z',
    ),
    path(
      blue,
      'M-60 457Q115 394 235 181Q321 29 451 61C339 85 268 241 257 306Q324 149 387 125Q287 278 332 395Q279 326 311 216Q202 410 -60 457Z',
    ),
    path(
      '#4b9f9b',
      'M-15 424Q108 386 211 187Q262 91 358 66Q272 99 203 251Q275 143 338 120Q260 175 227 272Q107 413 -15 424Z',
    ),
    repeat(11, (i) =>
      path(
        '#56a69f',
        `M${430 + i * 5} ${132 - i * 5}Q${278 + i} ${227 - i * 5} ${396 - i * 4} ${389 + i * 6}Q${270 + i} ${215 - i * 5} ${430 + i * 5} ${132 - i * 5}Z`,
      ),
    ),
    path(
      foam,
      'M135 294Q204 208 215 144L219 166Q260 70 324 45L308 64Q362 -1 466 12L440 20Q493 11 533 55Q454 30 474 58Q526 49 559 123Q513 84 483 115Q540 107 530 169Q503 127 477 151Q490 155 487 177Q453 145 416 194Q427 147 457 136Q422 127 395 153Q422 107 456 103Q415 82 361 125Q379 89 405 79Q334 90 301 148Q329 69 378 56Q282 86 242 188L240 172Q213 241 135 294Z',
    ),
    path(
      '#90c4b6',
      'M414 37Q341 30 306 81Q358 44 414 37ZM263 143Q269 108 304 91ZM406 111Q460 74 484 88ZM496 72L530 89L504 83Z',
    ),
    repeat(75, () => {
      const a = random() * 3.6 - 3.4,
        r = 115 + random() * 102
      return circle(
        408 + Math.cos(a) * r,
        151 + Math.sin(a) * r,
        1 + random() ** 3 * 7,
        foam,
      )
    }),
    path(
      ink,
      'M-90 515Q134 493 266 325Q188 439 78 479Q216 458 304 375Q243 469 143 494Q254 481 332 427Q440 455 511 428Q351 397 393 215Q422 383 660 400Q558 420 465 687H-90Z',
    ),
    path(
      '#35858b',
      'M365 251Q408 404 605 399Q385 427 365 251ZM40 493Q155 459 215 417Q166 476 40 493Z',
    ),
  ].join('')
}

function wreck() {
  return `<g transform="rotate(-21)">${path(ink, 'M-139 0H141L89 47H-83ZM-4 0V-251H4V0ZM-78 -175L78 -178V-171L-78 -169ZM-135 -121H108V-114H-135ZM-70 -169Q-45 -135 -86 -129L-51 -121H56L48 -134L79 -121L63 -169ZM-92 -111Q-37 -72 -124 -39L-86 -51L-61 -44L-31 -58L40 -44L50 -55L86 -37L66 -111ZM-8 -240L-88 -213L-50 -214L-39 -208L-2 -218Z')}${path('#185362', 'M-64 -166Q-46 -149 -62 -135L-23 -136ZM-80 -105Q-54 -84 -84 -60L-32 -72ZM-80 11L51 9L-50 18Z')}</g>`
}

function background(random, w, lamp, y, icon) {
  const end = y + 410
  const sky = [
    '<rect width="100%" height="100%" fill="#061621"/>',
    `<rect width="${w}" height="${end}" fill="url(#sky)"/>`,
    circle(lamp, y + 94, icon ? 282 : 245, 'url(#moon)'),
    repeat(30, (i) =>
      path(
        ink,
        `M${lamp - 245} ${y + 100 + i * 6}h${70 + random() * 128}l-70 2Z`,
        'opacity=".22"',
      ),
    ),
    repeat(120, () =>
      circle(random() * w, random() * end, random() * 2.4, foam),
    ),
    repeat(22, () => {
      const x = random() * (w + 480) - 480
      const h = 30 + random() * end
      return path(
        '#0a2230',
        `M${x} ${h}q130 -44 232 -22l55 -8l236 22l-202 -4l-51 8Z`,
        'opacity=".38"',
      )
    }),
    path(
      '#153643',
      `M0 ${end}v-117l162 -5l79 -89l94 80l130 -20l348 144L${w} ${end - 49}v102H0Z`,
    ),
    path(
      '#092635',
      `M${w} ${end}v-195l-58 -22l-31 41l-136 82l-14 -40l-205 123Z`,
    ),
    group(
      lamp,
      y,
      1,
      path(
        '#ffc14c',
        'M-25 -14L-2300 -692L-2300 -276L-25 20ZM26 -14L1500 30L1500 319L26 21Z',
        'opacity=".75"',
      ) +
        path(
          '#fff8c4',
          'M-23 0L-2270 -632L-2310 -454ZM-22 5L-2270 -381L-2270 -360ZM23 0L1500 57L1500 190ZM29 5L1500 243L1500 264Z',
          'opacity=".9"',
        ),
    ),
    `<rect y="${end - 26}" width="${w}" height="300" fill="#115361"/>`,
    repeat(180, () => {
      const x = random() * w,
        yy = end - 20 + random() * 176
      return path(
        Math.abs(lamp - x) < 300 ? copper : '#4d9394',
        `M${x} ${yy}l${20 + random() * 135} -3l-18 6Z`,
      )
    }),
    group(lamp, y, 1, lighthouse()),
    circle(lamp, y, icon ? 166 : 124, 'url(#halo)'),
    group(
      lamp,
      y,
      1,
      path('#fffedf', 'M-104 4L-12 -3L0 -41L10 -4L105 4L12 11L0 54L-12 11Z'),
    ),
  ]
  return sky.join('')
}

export function artwork({ width, height, layout }) {
  let state = 1939
  function random() {
    state = Math.imul(state, 1664525) + 1013904223
    return (state >>> 0) / 4294967296
  }
  const portrait = layout === 'portrait',
    icon = layout === 'icon'
  const h = layout === 'logo' ? 544 : portrait ? 1460 : icon ? 764 : 900
  const w = (width / height) * h
  const centred = portrait || icon
  const lamp = centred ? w / 2 : layout === 'hero' ? w * 0.61 : w * 0.754
  const y = portrait ? 250 : icon ? 215 : 231
  const print = `<pattern id="print" width="230" height="170" patternUnits="userSpaceOnUse">${repeat(560, (i) => path(i % 2 ? '#fff5cd' : ink, `M${random() * 230} ${random() * 170}l${random() * 7 + 1} -0.8l-1 ${random() * 2 + 0.5}Z`))}</pattern>`
  const defs = `<defs>
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#061621"/><stop offset=".54" stop-color="#225965"/><stop offset="1" stop-color="#e88e4f"/>
    </linearGradient>
    <linearGradient id="moon" x2="0" y2="1">
      <stop stop-color="#ffeab0"/><stop offset="1" stop-color="#e76730"/>
    </linearGradient>
    <linearGradient id="shade">
      <stop stop-color="${ink}"/><stop offset=".73" stop-color="${ink}" stop-opacity=".94"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="depth" x2="0" y2="1">
      <stop stop-color="${ink}" stop-opacity="0"/><stop offset="1" stop-color="${ink}"/>
    </linearGradient>
    <radialGradient id="halo">
      <stop stop-color="#fff8ac"/><stop offset=".4" stop-color="#ffb635" stop-opacity=".48"/><stop offset="1" stop-color="#ff9d28" stop-opacity="0"/>
    </radialGradient>
    ${print}
  </defs>`
  let scene
  if (layout === 'logo') scene = wordmark()
  else {
    const sea = [
      background(random, w, lamp, y, icon),
      layout === 'hero' && group(lamp - 590, y + 376, 0.77, wreck()),
      layout === 'hero' && group(lamp - 935, y + 374, 1.29, wreck()),
      !icon &&
        !portrait &&
        layout !== 'hero' &&
        `<rect width="${w * 0.693}" height="932" fill="url(#shade)"/>`,
      path(ink, `M0 736Q${lamp} 890 ${w} 689V${h}H0Z`),
      group(
        centred ? -130 : -288,
        centred ? 447 : 695,
        centred ? 0.77 : 1.04,
        breaker(random),
      ),
      `<g transform="translate(${w + (centred ? 196 : 259)} ${centred ? 360 : 345}) scale(-1 1)">${breaker(random)}</g>`,
      layout === 'hero' && group(lamp - 732, 573, 0.82, breaker(random)),
      !centred &&
        layout !== 'hero' &&
        group(lamp - 545, 693, 0.82, breaker(random)),
      repeat(19, (i) => {
        const x = random() * w
        return path(
          i % 4 ? blue : foam,
          `M${x - 218} ${777 + random() * 162}q134 -1 233 -53q-69 51 -233 53Z`,
          'opacity=".76"',
        )
      }),
      !icon &&
        [
          [-238, 111, 0.56],
          [-188, 142, 0.76],
          [-156, 101, 0.39],
          [-115, 129, 0.42],
          [112, 69, 0.58],
          [175, 88, 0.4],
          [158, 47, 0.34],
        ]
          .map(([x, dy, scale]) =>
            group(
              lamp + x,
              y + dy,
              scale,
              path(
                ink,
                'M-40 -14Q-12 -12 0 0Q16 -19 40 -16Q10 -7 0 9Q-18 -7 -40 -14Z',
              ),
            ),
          )
          .join(''),
    ].filter(Boolean)
    if (portrait) {
      const size = Math.min(w * 0.89, 1070)
      sea.push(
        `<rect y="714" width="${w}" height="202" fill="url(#depth)"/><rect y="916" width="${w}" height="${h - 916}" fill="${ink}"/>`,
      )
      sea.push(
        group(
          (w - size) / 2,
          824 + (1070 - size) * 0.24,
          size / 1000,
          wordmark(),
        ),
      )
    }
    if (!centred && layout !== 'hero') {
      const size = Math.min(w * 0.521, 1140)
      sea.push(
        group(w * 0.293 - size / 2, 400 - size * 0.27, size / 1000, wordmark()),
      )
    }
    sea.push(
      '<rect width="100%" height="100%" fill="url(#print)" opacity=".115"/>',
    )
    scene = sea.join('')
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${w} ${h}">
    <title>The Last Beacon: Undertow</title>
    ${defs}
    ${scene}
  </svg>\n`
}
