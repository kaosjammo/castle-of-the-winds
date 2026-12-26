import { validHavoc } from './havoc.mjs?v=7.0'
import { validVoyage, voyageTitle } from './voyage.mjs?v=7.0'
import { validDiscipline } from './disciplines.mjs?v=7.0'
import { validSettlers } from './settlers.mjs?v=7.0'
import { validFrontier } from './frontier.mjs?v=7.0'
import { people, scenes, endings } from './story.mjs?v=7.0'
import { items, spells, roles, monsters, stats } from './game.mjs?v=7.0'
import { width, height, dirs, chapter, floors, towns } from './world.mjs?v=7.0'
import { portraitCount } from './portraits.mjs?v=7.0'

const limit = 2000000
const safe = (ok) => {
  if (!ok)
    throw Error(
      'Invalid or incompatible campaign. Your current game is unchanged.',
    )
}
function inspect(x, depth = 0) {
  safe(depth < 16)
  if (x === null || typeof x === 'boolean') return
  if (typeof x === 'number')
    return safe(Number.isSafeInteger(x) && Math.abs(x) < 1e13)
  if (typeof x === 'string')
    return safe(x.length <= 2000 && !/[<"&\x00-\x08]/.test(x))
  safe(typeof x === 'object')
  for (const [key, val] of Object.entries(x)) {
    safe(
      /^[\w .'-]{1,64}$/.test(key) &&
        !Object.hasOwn(Object.prototype, key) &&
        key !== 'prototype',
    )
    inspect(val, depth + 1)
  }
}
function floor(f) {
  safe(validHavoc(f))
  safe(
    typeof f.map === 'string' &&
      f.map.length === width * height &&
      /^[#.a-zA-Z@>!*?^]+$/.test(f.map),
  )
  const open = (i) => Number.isInteger(i) && !!f.map[i] && f.map[i] !== '#'
  const seen = new Set([f.pos])
  safe(open(f.pos) && f.map.includes('@') && f.map.includes('>'))
  for (const i of seen) for (const d of dirs) if (open(i + d)) seen.add(i + d)
  for (let i = 0; i < f.map.length; i++)
    if (open(i)) {
      safe(
        i >= width &&
          i < width * (height - 1) &&
          i % width > 0 &&
          i % width < width - 1 &&
          seen.has(i),
      )
    }
  safe(
    Array.isArray(f.foes) &&
      f.foes.length <= width * height &&
      f.foes.every(
        (m) =>
          open(m.pos) &&
          Object.hasOwn(monsters, m.type) &&
          m.hp > 0 &&
          m.max >= m.hp,
      ),
  )
  safe(
    typeof f.terrain === 'object' &&
      f.terrain !== null &&
      typeof f.glyphs === 'object' &&
      f.glyphs !== null,
  )
  safe(
    Array.isArray(f.seen) &&
      Array.isArray(f.charted) &&
      Array.isArray(f.corpses),
  )
  safe(
    Object.values(f.terrain).every((t) =>
      [
        'water',
        'oil',
        'ice',
        'lava',
        'plate',
        'cache',
        'vault',
        'lever',
        'rubble',
      ].includes(t),
    ),
  )
  safe(
    f.corpses.every(
      (c) => c && Number.isInteger(c.pos) && Object.hasOwn(monsters, c.type),
    ),
  )
  safe(
    [...f.seen, ...f.charted].every(
      (i) => Number.isInteger(i) && i >= 0 && i < f.map.length,
    ),
  )
  safe(Number.isInteger(f.remaining) && f.remaining >= 0 && f.remaining <= 2)
  safe(
    Array.isArray(f.traps) &&
      f.traps.every(open) &&
      Object.keys(f.loot).every((i) => open(+i)),
  )
}
export function validate(s) {
  inspect(s)
  safe(
    s &&
      Number.isInteger(s.depth) &&
      s.depth >= 0 &&
      s.depth < 12 &&
      Object.hasOwn(roles, s.role),
  )
  for (const n of [
    'world',
    'seed',
    'turn',
    'level',
    'gold',
    'hp',
    'mp',
    'flasks',
    'tonics',
    'points',
    'xp',
    'kills',
    'remaining',
  ])
    safe(Number.isInteger(s[n]) && s[n] >= 0)
  safe(
    typeof s.name === 'string' &&
      s.name.length > 0 &&
      s.name.length <= 20 &&
      ['Story', 'Ironman', 'Classic', 'Mayhem'].includes(s.mode),
  )
  safe(['Smith', 'Sailor', 'Herbalist'].includes(s.background))
  safe(typeof s.started === 'boolean' && typeof s.town === 'boolean')
  safe(s.created === undefined || typeof s.created === 'boolean')
  for (const n of [
    'cycle',
    'fish',
    'wear',
    'forge',
    'training',
    'keys',
    'ore',
    'herbs',
    'injury',
    'blessing',
    'route',
    'poison',
    'ward',
    'stone',
  ])
    safe(Number.isInteger(s[n]) && s[n] >= 0)
  safe(s.level > 0 && s.level < 10000 && s.remaining <= 2)
  for (const stat of ['Strength', 'Intelligence', 'Constitution', 'Dexterity'])
    safe(Number.isInteger(s.base[stat]) && s.base[stat] > 0)
  safe(
    Array.isArray(s.log) &&
      s.log.every((x) => typeof x === 'string') &&
      Array.isArray(s.rescues),
  )
  safe(
    Array.isArray(s.known) &&
      s.known.every((id) => spells.some(([name]) => name === id)),
  )
  const valid = (id) =>
    typeof id === 'string' &&
    (Object.hasOwn(items, id) || Object.hasOwn(s.relics, id))
  for (const [id, r] of Object.entries(s.relics))
    safe(
      /^relic\d+$/.test(id) &&
        Object.hasOwn(items, r.name) &&
        Number.isInteger(r.number),
    )
  for (const pack of [
    s.pack,
    s.chest ?? [],
    s.sack ?? [],
    s.belt ?? [],
    s.museum ?? [],
  ])
    safe(Array.isArray(pack) && pack.every(valid))
  safe(Object.keys(s.gear).length === 8)
  for (const slot of [
    'Weapon',
    'Shield',
    'Head',
    'Body',
    'Hands',
    'Feet',
    'Neck',
    'Ring',
  ]) {
    const id = s.gear[slot]
    safe(
      id === null || (valid(id) && items[s.relics[id]?.name ?? id][0] === slot),
    )
  }
  safe(
    Array.isArray(s.hotbar) &&
      s.hotbar.length > 0 &&
      s.hotbar.length <= 10 &&
      s.hotbar.every((id) => s.known.includes(id)),
  )
  safe(
    Number.isInteger(s.portrait) &&
      s.portrait >= 0 &&
      s.portrait < portraitCount,
  )
  for (const field of [
    'talents',
    'furniture',
    'branches',
    'rep',
    'history',
    'bestiary',
    'vials',
    'scrolls',
  ])
    safe(Array.isArray(s[field]))
  safe(s.rep.length === 3 && s.rep.every(Number.isInteger))
  safe(s.vials.every((n) => [0, 1, 2].includes(n)))
  safe(
    s.history.every(
      (h) =>
        typeof h.name === 'string' &&
        Array.isArray(h.gear) &&
        h.gear.every(valid),
    ),
  )
  safe(s.bestiary.every((type) => Object.hasOwn(monsters, type)))
  safe(s.scrolls.every((id) => spells.some(([name]) => name === id)))
  for (const key of [
    'effects',
    'flags',
    'bounties',
    'mastery',
    'gearSkills',
    'enchants',
    'visited',
    'relics',
  ])
    safe(s[key] && typeof s[key] === 'object' && !Array.isArray(s[key]))
  safe(Object.keys(s.visited).every((i) => /^([0-9]|1[01])$/.test(i)))
  for (const f of [
    s,
    ...Object.values(s.visited),
    ...(s.branch ? [s.branch] : []),
  ]) {
    if (f !== s)
      safe(
        Object.keys(f).every((k) =>
          [
            'map',
            'pos',
            'foes',
            'loot',
            'traps',
            'remaining',
            'seen',
            'terrain',
            'havoc',
            'corpses',
            'glyphs',
            'rested',
            'charted',
          ].includes(k),
        ),
      )
    floor(f)
    safe(
      f.foes.every(
        (m) =>
          !m.inherited ||
          (Array.isArray(m.inherited) && m.inherited.every(valid)),
      ),
    )
    for (const id of Object.values(f.loot))
      safe(
        valid(id) ||
          [
            'Ember',
            'Survivor',
            'Healing flask',
            'Mana tonic',
            'Scroll',
            'Vial',
            'Book',
            'Key',
          ].includes(id),
      )
  }
  if (s.coast !== undefined) {
    const c = s.coast
    const within = (n, max) => Number.isInteger(n) && n >= 0 && n <= max
    safe(
      c && within(c.furthest, 11) && within(c.slot, 3) && within(c.day, 1e10),
    )
    for (const field of [
      'choices',
      'history',
      'plots',
      'stock',
      'pets',
      'decor',
      'events',
      'pairs',
    ])
      safe(Array.isArray(c[field]))
    safe(
      c.pairs.every((pair) => typeof pair === 'string') &&
        c.history.every(
          (h) => h && typeof h.text === 'string' && typeof h.title === 'string',
        ),
    )
    for (const field of ['meals', 'produce', 'flowers'])
      safe(within(c[field], 1e10))
    safe(
      c.plots.length <= 6 &&
        c.plots.every((n) => n === null || within(n, 1e10)),
    )
    safe(c.afterword === undefined || typeof c.afterword === 'string')
    safe(c.bonds && typeof c.bonds === 'object' && !Array.isArray(c.bonds))
    for (const [id, b] of Object.entries(c.bonds)) {
      safe(
        within(+id, people.length - 1) &&
          b &&
          within(b.friend, 14) &&
          within(b.quest, 3),
      )
      for (const field of ['trust', 'respect', 'resent', 'attraction'])
        safe(within(b[field], 1e10))
    }
    if (c.tracking !== undefined)
      safe(
        within(c.tracking, people.length - 1) &&
          c.bonds[c.tracking]?.quest === 1,
      )
    safe(c.partner === -1 || (within(c.partner, 12) && c.bonds[c.partner]))
    safe(
      c.ally === -1 || (within(c.ally, people.length - 1) && c.bonds[c.ally]),
    )
    for (const field of ['notes', 'arrivals']) {
      const records = c[field]
      if (records === undefined) continue
      safe(records && typeof records === 'object' && !Array.isArray(records))
      for (const [floor, value] of Object.entries(records)) {
        safe(within(+floor, 11))
        if (field === 'notes')
          safe(
            typeof value === 'string' &&
              decodeURIComponent(value).length <= 200,
          )
        else safe(within(value, 1e10))
      }
    }
    if (c.ink !== undefined)
      safe(
        c.ink &&
          typeof c.ink === 'object' &&
          !Array.isArray(c.ink) &&
          Object.entries(c.ink).every(
            ([k, v]) =>
              within(+k, Math.min(11, c.choices.length - 1)) && within(v, 1),
          ),
      )
    safe(c.choices.length <= scenes.length)
    safe(
      c.choices.length === scenes.length
        ? within(c.ending, endings.length - 1)
        : c.ending === -1,
    )
    safe(
      c.choices.every((flag, i) =>
        i === scenes.length - 1
          ? flag === endings[c.ending][1]
          : scenes[i].slice(4).some((option) => option[1] === flag),
      ),
    )
  }
  if (s.shipLog !== undefined) {
    safe(
      s.voyage &&
        Array.isArray(s.shipLog) &&
        s.shipLog.length <= 70 &&
        s.shipLog.every(
          (p) =>
            p &&
            typeof p.title === 'string' &&
            typeof p.text === 'string' &&
            Number.isInteger(p.day) &&
            p.day >= 0 &&
            typeof p.note === 'string' &&
            decodeURIComponent(p.note).length <= 200,
        ),
    )
  }
  safe(validVoyage(s) && validSettlers(s) && validDiscipline(s))
  safe(validFrontier(s, items, monsters))
  safe(!s.voyage || (!s.daily && !s.custom && !s.branch && s.started))
  const v = stats(s)
  safe(s.hp <= v.HP && s.mp <= v.MP && (s.hp > 0 || typeof s.end === 'string'))
  return s
}
// A voyage can revisit the same supply depth on different maps. The seed
// and depth alone also cannot distinguish a side trip from the coast.
function sameFloor(s, cp) {
  return (
    cp &&
    cp.hp > 0 &&
    !cp.end &&
    cp.turn <= s.turn &&
    cp.world === s.world &&
    cp.depth === s.depth &&
    cp.mode === s.mode &&
    cp.cycle === s.cycle &&
    cp.custom === s.custom &&
    cp.daily === s.daily &&
    !!cp.branch === !!s.branch &&
    cp.voyage?.kind === s.voyage?.kind &&
    cp.voyage?.floor === s.voyage?.floor &&
    cp.voyage?.below === s.voyage?.below
  )
}

export function bundle(state, checkpoint = null) {
  if (!sameFloor(state, checkpoint)) checkpoint = null
  return { format: 'LastBeacon', version: 1, state, checkpoint }
}
async function digest(bytes) {
  return Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
    (v) => v.toString(16).padStart(2, '0'),
  ).join('')
}
export async function backup(data) {
  // Named slots saved by earlier versions can carry a stale checkpoint.
  const payload = JSON.stringify(
    data.checkpoint && !sameFloor(data.state, data.checkpoint)
      ? { ...data, checkpoint: null }
      : data,
  )
  const hash = await digest(new TextEncoder().encode(payload))
  return '{"data":' + payload + ',"hash":"' + hash + '"}'
}
async function compress(bytes, stream) {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader(),
    chunks = []
  let length = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    length += value.length
    if (length > limit) {
      await reader.cancel()
      safe(false)
    }
    chunks.push(value)
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer())
}
export async function code(data) {
  const zipped = await compress(
    new TextEncoder().encode(await backup(data)),
    new CompressionStream('gzip'),
  )
  let raw = ''
  for (const byte of zipped) raw += String.fromCharCode(byte)
  return 'LB1-' + btoa(raw).replaceAll('+', '-').replaceAll('/', '_')
}
export async function decode(input) {
  safe(typeof input === 'string' && input.length <= limit)
  let text = input.trim()
  if (text.startsWith('LB1-')) {
    const raw = atob(
      text
        .slice(4)
        .replace(/\s/g, '')
        .replaceAll('-', '+')
        .replaceAll('_', '/'),
    )
    const bytes = await compress(
      Uint8Array.from(raw, (c) => c.charCodeAt(0)),
      new DecompressionStream('gzip'),
    )
    text = new TextDecoder().decode(bytes)
  }
  const { data, hash } = JSON.parse(text)
  safe(data?.format === 'LastBeacon' && data.version === 1)
  safe(hash === (await digest(new TextEncoder().encode(JSON.stringify(data)))))
  validate(data.state)
  if (data.checkpoint) {
    validate(data.checkpoint)
    if (!sameFloor(data.state, data.checkpoint)) data.checkpoint = null
  }
  return data
}

export function saveLocation(s) {
  if (s.voyage) return voyageTitle(s)
  if (s.custom) return 'Custom trial'
  const place = s.branch
    ? ['The Shipwreck', 'Silent Abbey', 'Dragon Ruins'][chapter(s)]
    : floors[s.depth]
  return s.town ? towns[chapter(s)] + ' / ' + place : place
}
