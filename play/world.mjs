export const width = 23,
  height = 15,
  dirs = [-width, 1, width, -1]
export const floors = [
  'The Salt Vault',
  'Ribcage Narrows',
  'The Broken Cloister',
  'Court of Tides',
  'Rimefall Caverns',
  'The Hanging Road',
  'Twin Reliquaries',
  'The Winter Well',
  'Emberfall',
  'The Iron Spine',
  'The Crown of Ash',
  'The Drowned Keep',
]
export const towns = ['Greyhaven', 'High Tor', 'Stormgate']
export const lore = [
  'Three nights ago the lighthouse went dark. This morning a ship brought the dead home. The lanterns on its masts are still burning. Bring the first beacon flame up from the flooded court.',
  'The harbour lights have come back, but they point inland. The monks of High Tor have seen the same false stars burning under the ice. Break the winter seal before the fleet follows them.',
  'Two flames burn in the tower. Out beyond the breakwater, the drowned fleet is turning towards the living. Cross the Iron Spine and take the last flame from its king.',
]
export const missing = ['Edda’s echo', 'Tor’s echo', 'Runa’s echo']
export const rumours = [
  'Edda is home, yet her voice calls from Ribcage Narrows. Follow the blue lantern to recover her echo.',
  'The court floods at high tide. The beast wearing a gold mark holds the key.',
  'The old cloister opens only when both amber seals are touched.',
  'The Salt Widow waits in her web. Bring a cure for venom.',
  'The mountain path is lined with iron spikes. A scout can disarm them.',
  'Brother Tor lost part of himself on the Hanging Road. Find the echo beside a blue lantern.',
  'The cold preserves the dead. It has also preserved both seals.',
  'The Hollow Abbot drains mana from a distance. Keep stone between you.',
  'The king has barred the gate to his keep. Follow the glow of the ember.',
  'Runa’s echo still holds the wheel on the Iron Spine. Follow her blue lantern.',
  'The two seals were once the eyes of a bronze statue of the king.',
  'The Drowned King strikes hardest every third blow. Light the torch after he falls.',
]
export const bosses = ['The Salt Widow', 'The Hollow Abbot', 'The Drowned King']
export const chapter = (s) => Math.floor(s.depth / 4)
export function objective(s) {
  if (s.end)
    return !s.hp
      ? 'Fallen in battle'
      : s.custom
        ? 'Trial complete'
        : s.coast?.ending >= 0
          ? s.coast.choices.at(-1)
          : 'The lens awaits'
  if (s.branch)
    return s.remaining ? 'Slay the guardian' : 'Claim the relic at the stairs'
  if (s.custom) return s.remaining ? 'Recover the ember' : 'Reach the exit'
  if (s.remaining === 0)
    return s.depth === 11 ? 'Light the beacon' : 'Take the stairs'
  return [
    'Recover the ember',
    'Hunt the marked beast',
    'Gather both seals · ' + (2 - s.remaining) + '/2',
    'Slay ' + bosses[chapter(s)],
  ][s.depth % 4]
}
export function random(seed) {
  let n = seed >>> 0
  return (limit) => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0
    return Math.floor((n / 4294967296) * limit)
  }
}
// Each branch starts at an existing room. Jitter and reflected axes vary the geometry.
const plans = [
  ['bfeijgcdh', 'fg', 'jk'],
  ['aefbcghlk', 'fj', 'cg'],
  ['eabdhlkje', 'bf', 'kg'],
  ['jfg', 'fa', 'gd', 'gl', 'fi', 'gk'],
  ['ibfjkgch', 'fe', 'hl'],
  ['aefbcgkjilh', 'cd'],
  ['efbcgh', 'fj', 'gk', 'ea', 'hl'],
  ['bcdhlkjieab', 'fgk', 'bf'],
  ['aeijfgklhd', 'fb', 'gc'],
  ['ieabfjkgcdhl'],
  ['ebchke', 'bfj', 'cgk', 'ei', 'hl'],
  ['efgh', 'fba', 'fji', 'gcd', 'gkl'],
]
export function generate(seed, depth) {
  const pick = random(seed + Math.imul(depth + 1, 0x9e3779b9)),
    map = Array(width * height).fill('#')
  const flipX = pick(2),
    flipY = pick(2),
    rooms = {}
  const carve = (x, y) => {
    if (x > 0 && x < width - 1 && y > 0 && y < height - 1)
      map[x + y * width] = '.'
  }
  function room(letter) {
    if (rooms[letter]) return rooms[letter]
    const i = letter.charCodeAt(0) - 97
    let x = [3, 8, 14, 19][i % 4] + pick(3) - 1,
      y = [3, 7, 11][Math.floor(i / 4)] + pick(3) - 1
    if (flipX) x = width - 1 - x
    if (flipY) y = height - 1 - y
    const rx = 2 + pick(2),
      ry = 1 + pick(2),
      shape = pick(3)
    for (let u = -rx; u <= rx; u++)
      for (let v = -ry; v <= ry; v++) {
        const r = Math.abs(u) / rx + Math.abs(v) / ry
        if (!u || !v || r < 1.15 + shape * 0.19 + pick(3) * 0.09)
          carve(x + u, y + v)
      }
    return (rooms[letter] = [x, y])
  }
  for (const chain of plans[depth]) {
    let [x, y] = room(chain[0])
    for (const id of chain.slice(1)) {
      const [a, b] = room(id)
      while (x !== a || y !== b) {
        if (x !== a && (y === b || pick(2))) x += Math.sign(a - x)
        else y += Math.sign(b - y)
        carve(x, y)
      }
    }
  }
  const [x, y] = room(plans[depth][0][0]),
    start = x + y * width
  const dist = { [start]: 0 },
    queue = [start]
  for (const p of queue)
    for (const d of dirs)
      if (map[p + d] === '.' && dist[p + d] === undefined) {
        dist[p + d] = dist[p] + 1
        queue.push(p + d)
      }
  map[start] = '@'
  map[queue.at(-1)] = '>'
  const available = queue.filter((i) => map[i] === '.' && dist[i] > 2)
  const take = (min = 0) => {
    const candidates = available.filter((i) => dist[i] >= min)
    const pool = candidates.length ? candidates : available
    return available.splice(available.indexOf(pool[pick(pool.length)]), 1)[0]
  }
  const far = Math.floor(dist[queue.at(-1)] * 0.63)
  if (depth % 2 === 0) map[take(far)] = '*'
  if (depth % 4 === 2) map[take(5)] = '*'
  if (depth % 2 === 1) map[take(far)] = '!'
  if (depth % 4 === 1) map[take(5)] = '?'
  map[take()] = 'C'
  map[take(5)] = 'C'
  const types = ['rrssa', 'rassn', 'sawn', 'anws'][
    Math.min(3, Math.floor(depth / 3))
  ]
  for (let i = 0; i < 4 + Math.floor(depth / 2); i++)
    map[take(5)] = types[pick(types.length)]
  for (let i = 0; i < Math.min(5, depth); i++) map[take()] = '^'
  return map.join('')
}
