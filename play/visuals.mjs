// The same motion policy applies to the battle canvas and the painted interludes.
export function still() {
  return (
    document.documentElement.classList.contains('power-save') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function finalBeacon(s) {
  return s.voyage
    ? s.voyage.kind === 'campaign' && s.voyage.floor === 60
    : s.depth === 11 && !s.custom && !s.branch
}

const strains = [
  'none',
  'hue-rotate(55deg)',
  'hue-rotate(180deg)',
  'grayscale(90%)',
  'sepia(70%)',
  'saturate(40%) brightness(135%)',
  'sepia(65%) hue-rotate(310deg)',
  'hue-rotate(145deg) saturate(130%)',
  'hue-rotate(88deg) saturate(160%)',
  'hue-rotate(200deg) brightness(118%)',
  'grayscale(75%) sepia(38%)',
  'hue-rotate(230deg) saturate(155%)',
  'hue-rotate(320deg) saturate(160%)',
  'sepia(90%) saturate(220%) hue-rotate(335deg)',
  'sepia(42%) contrast(145%)',
  'grayscale(65%) hue-rotate(240deg)',
  'saturate(55%) hue-rotate(175deg) brightness(128%)',
]
export function creatureFilter(tier = 0) {
  return strains[tier % strains.length] ?? 'none'
}

// Small engraved marks are drawn from paths rather than font glyphs. The
// same line weight and silhouettes survive font fallback on Android.
const paths = new Map()
function ink(ctx, path, colour, weight = 4) {
  if (!paths.has(path)) paths.set(path, new Path2D(path))
  ctx.strokeStyle = colour
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.lineWidth = weight
  ctx.stroke(paths.get(path))
}

// Regional heraldry, hung on bare stretches of wall between sconces.
const flags = [
  ['#144952', 'M24 6V38M16 16H32M8 26Q24 48 40 26'], // anchor
  [
    '#394429',
    'M24 41V16M24 36Q6 30 8 15Q23 18 24 36M24 30Q42 24 40 8Q24 10 24 30',
  ], // reeds
  [
    '#482b44',
    'M24 7V40M10 14H38M10 14L4 30Q10 36 16 30ZM38 14L32 30Q38 36 44 30Z',
  ], // scales
  ['#2b4869', 'M24 4V44M8 14L40 34M8 34L40 14M17 10L24 17L31 10'], // ice
  ['#453a35', 'M24 6L38 20L24 42L10 20ZM10 20H38M24 6V42'], // reliquary
  ['#64261a', 'M4 14H44L34 27H23L16 36H33L26 27M4 14L10 22H17'], // anvil
  ['#53233b', 'M24 41V14M24 30L8 19V10M24 36L40 21V8M30 22L40 22'], // orchard
  ['#584421', 'M24 8A16 16 0 1 1 23.9 8M24 14V24L31 30'], // clock
  ['#2e2355', 'M24 4L29 19L44 24L29 29L24 44L19 29L4 24L19 19Z'], // north star
  ['#12333e', 'M12 21V17A12 12 0 0 1 36 17V21M8 21H40V40H8ZM24 27V33'], // lock
]
export function pennant(ctx, floor, x, y) {
  const [cloth, thread] = flags[Math.floor((floor - 1) / 6) % flags.length]
  ctx.save()
  ctx.translate(x + 16, y + 12)
  ctx.fillStyle = cloth
  ctx.beginPath()
  ctx.moveTo(3, 0)
  ctx.lineTo(45, 0)
  ctx.lineTo(45, 46)
  ctx.lineTo(24, 61)
  ctx.lineTo(3, 46)
  ctx.fill()
  ink(ctx, 'M0 0H48M6 4V44L24 57L42 44V4', '#af9268', 2)
  ink(ctx, thread, '#ecd8a8', 3)
  ctx.restore()
}

const bell =
  'M19 11A5 5 0 1 1 29 11M6 36Q13 30 12 23C12 6 36 6 36 23Q35 30 42 36ZM20 41Q24 45 28 41'
const signs = {
  rescue: ['#ffdb83', bell],
  bell: ['#ff8d61', bell + 'M4 19L1 15M44 19L47 15'],
  barrel: [
    '#ffa86e',
    'M12 8H36Q43 24 36 40H12Q5 24 12 8ZM10 15H38M10 33H38M20 21L28 27M28 21L20 27',
  ],
  nest: [
    '#ccf27d',
    'M8 18Q24 44 40 18M7 27Q24 50 41 27M17 17C17 2 31 2 31 17A7 7 0 0 1 17 17',
  ],
  fire: [
    '#ff9853',
    'M22 42Q2 37 11 17L17 24Q26 14 21 5Q48 20 35 36L29 26Q22 33 22 42Z',
  ],
  steam: [
    '#cbe7f0',
    'M10 40C24 29 1 21 13 10M23 36C37 25 14 17 26 6M35 40C49 29 26 21 38 10',
  ],
  shock: ['#82eaff', 'M26 6L9 27H24L20 42L39 20H24Z'],
  fracture: ['#ff6754', 'M30 5L15 24L29 21L16 43M7 12L14 18M34 28L42 35'],
  Iron: ['#deedff', 'M8 7L24 11L40 7V24Q37 35 24 42Q11 35 8 24Z'],
  Cinder: ['#ff9453', 'M10 34L24 7L38 34L24 42ZM24 25V42'],
  Leech: ['#ff7392', 'M24 6Q10 22 10 29A14 14 0 1 0 38 29Q38 22 24 6Z'],
}

// Don't reveal a nest in an unvisited room, nor cover a monster or a pickup
// with a full-sized icon. Keep the boss's warning visible over every layer.
export function warningSigns(entries, visible, occupied) {
  const byCell = new Map()
  for (const sign of entries) {
    if (!visible.has(sign.pos) || !Object.hasOwn(signs, sign.kind)) continue
    const group = byCell.get(sign.pos) ?? new Set()
    group.add(sign.kind)
    byCell.set(sign.pos, group)
  }
  const result = []
  for (const [pos, group] of byCell) {
    const small = group.size > 1 || occupied.has(pos)
    // Reserve the left edge for enemy traits, even on overlapping hazards.
    // Inspection carries the complete list. Show immediate dangers first.
    const priority = [
      'fracture',
      'fire',
      'shock',
      'steam',
      'rescue',
      'barrel',
      'bell',
      'nest',
    ]
    const icons = priority.filter((kind) => group.has(kind)).slice(0, 2)
    for (const [index, kind] of icons.entries())
      result.push({ pos, kind, small, index })
  }
  return result
}

function sigil(ctx, kind, x, y, size) {
  if (!Object.hasOwn(signs, kind)) return
  const [colour, path] = signs[kind]
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 48, size / 48)
  ctx.fillStyle = '#110e11ee'
  ctx.beginPath()
  ctx.arc(24, 24, 26, 0, 2 * Math.PI)
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = colour + '77'
  ctx.stroke()
  ink(ctx, path, colour, size < 36 ? 6 : 4)
  ctx.restore()
}

export function warningMark(ctx, { kind, small, index }, x, y) {
  if (kind === 'fracture') {
    ctx.save()
    ctx.translate(x, y)
    const corners = 'M5 25V5H25M55 5H75V25M5 55V75H25M55 75H75V55'
    ink(ctx, corners, '#330700', 10)
    ink(ctx, corners, '#ff7252', 6)
    ctx.restore()
  }
  if (small) sigil(ctx, kind, x + 47, y + 2 + index * 33, 30)
  else sigil(ctx, kind, x + 15, y + 15, 50)
}

const masonry = {
  water: [
    '#105376b8',
    '#8adefa',
    'M5 17Q13 10 23 17T43 17M5 29Q13 22 23 29T43 29',
  ],
  oil: [
    '#0c0b12cb',
    '#bf9cce',
    'M24 5Q10 22 10 29A14 14 0 1 0 38 29Q38 22 24 5ZM17 29Q17 34 22 35',
  ],
  ice: ['#428cc7b3', '#cef3ff', flags[3][1]],
  lava: [
    '#bd400cc4',
    '#ffda6a',
    'M4 40L18 23L26 35L34 24L44 40ZM15 7L20 15M32 7L27 16',
  ],
  plate: ['#634a32ba', '#e9c294', 'M3 24L24 6L45 24L24 42ZM24 17V24M24 31V32'],
  cache: ['#907737ce', '#ffe68c', flags[8][1]],
  vault: ['#6a4828ca', '#f4cb7f', flags[9][1]],
  lever: [
    '#594337c9',
    '#e7bb7e',
    'M8 39H40L34 30H14ZM24 30L33 15M29 11A5 5 0 1 1 39 11A5 5 0 1 1 29 11',
  ],
  rubble: [
    '#504844b3',
    '#dfcfc3',
    'M6 36L13 22L26 20L34 37ZM23 12L36 9L42 24L36 27',
  ],
}

// Let neighbouring pools run together, with the paving still showing through.
export function terrainTile(ctx, terrain, i, x, y, width) {
  const kind = terrain[i]
  const [base, rim, mark] = masonry[kind]
  const liquid = ['water', 'lava', 'oil', 'ice'].includes(kind)
  const joins = (d) => liquid && terrain[i + d] === kind
  const left = joins(-1) ? 0 : 5,
    right = joins(1) ? 80 : 75
  const top = joins(-width) ? 0 : 5,
    bottom = joins(width) ? 80 : 75
  const cut = (a, b) => (a && b ? (liquid ? 9 + (i % 5) : 8) : 0)
  const nw = cut(left, top),
    ne = cut(80 - right, top)
  const sw = cut(left, 80 - bottom),
    se = cut(80 - right, 80 - bottom)
  ctx.save()
  ctx.translate(x, y)
  ctx.beginPath()
  ctx.moveTo(left + nw, top)
  ctx.lineTo(right - ne, top)
  ctx.lineTo(right, top + ne)
  ctx.lineTo(right, bottom - se)
  ctx.lineTo(right - se, bottom)
  ctx.lineTo(left + sw, bottom)
  ctx.lineTo(left, bottom - sw)
  ctx.lineTo(left, top + nw)
  ctx.closePath()
  ctx.fillStyle = base
  ctx.fill()
  if (!liquid) {
    ctx.lineWidth = 3
    ctx.strokeStyle = '#120e11bf'
    ctx.stroke()
    ctx.lineWidth = 1
    ctx.strokeStyle = rim + 'a0'
    ctx.stroke()
  } else {
    ctx.clip()
    const light = ctx.createRadialGradient(36, 30, 8, 40, 40, 50)
    light.addColorStop(0, rim + '32')
    light.addColorStop(0.6, rim + '04')
    light.addColorStop(1, '#07080d45')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, 80, 80)
  }
  ctx.translate(19, 19)
  ctx.scale(0.88, 0.88)
  ink(ctx, mark, '#110d11a6', 8)
  ink(ctx, mark, rim, 4)
  ctx.restore()
}

export function foeDetails(ctx, f, x, y) {
  ctx.save()
  ctx.translate(x, y)
  if (f.faction === 'Ash' || f.faction === 'Tide') {
    const ash = f.faction === 'Ash'
    const crest = ash ? 'M5 66L13 55L21 66' : 'M5 55L13 66L21 55'
    ink(ctx, crest, '#110f12', 9)
    ink(ctx, crest, ash ? '#ff995f' : '#67dff6', 5)
  }
  if (f.fever > 0) {
    ctx.fillStyle = '#bdff71'
    for (const [cx, cy] of [
      [7, 36],
      [16, 28],
      [16, 44],
    ]) {
      ctx.beginPath()
      ctx.arc(cx, cy, 4, 0, 2 * Math.PI)
      ctx.fill()
    }
  }
  if (f.raid != null || f.captor != null || f.omen) {
    const watch = 'M8 33V6L31 14L8 22'
    ink(ctx, watch, '#061120', 10)
    ink(ctx, watch, '#67bdff', 5)
  }
  if (f.elite) sigil(ctx, f.elite, 0, 0, 31)
  if (f.mark || f.pursuer || f.rivalName) {
    const red = f.pursuer || f.rivalName || f.phase >= 2
    const crown = 'M24 4L33 12L40 3L47 12L56 4L53 18H27Z'
    ink(ctx, crown, '#1a0a0a', 9)
    ink(ctx, crown, red ? '#ff7762' : '#ffdc81', 4)
    if (f.phase >= 2) ink(ctx, 'M32 25H48', '#ff7762', 5)
  }
  ctx.restore()
}
