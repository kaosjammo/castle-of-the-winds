import { voyageObjective } from './voyage.mjs?v=7.0'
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
  'Three nights ago the lighthouse went dark. This morning a silent ship drifted into Greyhaven carrying the dead home, its masthead lanterns still burning. Go beneath the harbour and bring the first beacon flame up from the flooded court.',
  'The harbour lights have come back, yet they point inland. The monks of High Tor have seen the same false stars burning under the ice. Break the winter seal before the fleet follows them.',
  'Two flames burn in the tower. Out beyond the breakwater, the drowned fleet is turning towards the living. Cross the Iron Spine and take the last flame from its king.',
]
export const missing = ['Edda’s echo', 'Tor’s echo', 'Runa’s echo']
export const rumours = [
  'Edda is standing on the quay, yet her voice still calls from Ribcage Narrows. Follow the blue lantern below to bring her echo home.',
  'The lower court floods with every tide. The beast wearing a gold mark carries the way down.',
  'The Broken Cloister will not yield its stairs until both amber seals are claimed.',
  'The Salt Widow spins her nest across the Court of Tides. Carry a cure for venom before you wake her.',
  'Iron spikes line the ice-paths of Rimefall Caverns. Watch your footing or bring a scout’s eye to disarm them.',
  'Brother Tor left part of himself on the Hanging Road. Look for a blue lantern swaying above the drop.',
  'The cold of the Twin Reliquaries preserves the dead whole. It has kept both amber seals frozen in place as well.',
  'The Hollow Abbot drains mana from across the room at the Winter Well. Keep stone pillars between you and his gaze.',
  'The king has barred the gate to his keep behind Emberfall. Follow the glow of the ember to force the way.',
  'Runa’s echo still grips a phantom wheel on the Iron Spine. Follow her blue lantern before the sea takes the rest of her.',
  'The two amber seals in the Crown of Ash were once the eyes of a bronze statue of the king. Claim them both.',
  'In the Drowned Keep the king strikes hardest on every third blow. Break his crown and light the final torch.',
]
export const bosses = ['The Salt Widow', 'The Hollow Abbot', 'The Drowned King']
export const chapter = (s) => Math.floor(s.depth / 4)
export function objective(s) {
  if (s.voyage) return voyageObjective(s)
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
