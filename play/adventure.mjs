import { width, height, dirs, random, chapter, generate } from './world.mjs?v=6.6'
import { magic, talents, backgrounds, beasts } from './codex.mjs?v=5.4'
import { portraitCount } from './portraits.mjs?v=6.6'

export const startBase = {
  Strength: 4,
  Intelligence: 4,
  Constitution: 5,
  Dexterity: 3,
}

export function init(s) {
  const defaults = {
    bounties: {},
    enchants: {},
    name: 'Rowan',
    portrait: 0,
    background: 'Sailor',
    mode: 'Story',
    created: Boolean(s.started || s.turn > 0 || s.custom || s.daily || s.cycle),
    cycle: 0,
    seen: [],
    visited: {},
    chest: [],
    sack: [],
    belt: [],
    museum: [],
    talents: [],
    herbs: 0,
    ore: 0,
    fish: 0,
    keys: 1,
    books: [],
    bestiary: [],
    heroics: [],
    house: 0,
    rep: [0, 0, 0],
    companion: '',
    blessing: 0,
    injury: 0,
    wear: 0,
    forge: 0,
    training: 0,
    mastery: {},
    gearSkills: {},
    vials: [],
    scrolls: [],
    weather: 'Clear',
    route: 0,
    branches: [],
    history: [],
    flags: {},
    effects: {},
    terrain: {},
    corpses: [],
    glyphs: {},
    custom: '',
    focus: '',
    furniture: [],
    daily: '',
    papers: [],
    charted: [],
    hotbar: s.known.slice(0, 10),
  }
  for (const [k, v] of Object.entries(defaults)) s[k] ??= v
  return s
}
export const floorKeys = [
  'map',
  'pos',
  'foes',
  'loot',
  'traps',
  'remaining',
  'seen',
  'terrain',
  'corpses',
  'glyphs',
  'rested',
  'charted',
]
export function remember(s) {
  if (s.branch) return
  s.visited[s.depth] = structuredClone(
    Object.fromEntries(floorKeys.map((k) => [k, s[k] ?? false])),
  )
}
export function travel(s, id) {
  if (
    s.branch ||
    !s.town ||
    !Object.hasOwn(s.visited, id) ||
    Number(id) === s.depth
  )
    return
  remember(s)
  s.bounties[chapter(s)] = s.bounty
  Object.assign(s, structuredClone(s.visited[id]))
  s.depth = Number(id)
  s.bounty = s.bounties[chapter(s)] ?? 0
  s.town = true
}
export function decorate(s) {
  const pick = random(s.world + 415 * s.depth)
  s.seen = []
  s.charted = []
  s.terrain = {}
  s.corpses = []
  s.glyphs = {}
  const free = [...s.map].flatMap((c, i) => (c === '.' ? [i] : []))
  const take = () => free.splice(pick(free.length), 1)[0]
  for (const kind of [
    'water',
    'oil',
    'plate',
    'cache',
    'vault',
    'rubble',
    'lava',
    'lever',
  ]) {
    if (free.length) s.terrain[take()] = kind
  }
  for (const id of ['Book', 'Scroll', 'Vial', 'Key'])
    if (free.length) s.loot[take()] = id
  for (let i = 0; i < s.foes.length; i++) {
    const f = s.foes[i]
    if (!f.mark && s.depth > 0 && i % 2 === 0) {
      const family = pick(s.depth < 3 ? 5 : 12)
      f.type =
        'beast' + family + 't' + pick(Math.min(5, 1 + Math.floor(s.depth / 2)))
    }
  }
}
export const distance = (a, b) =>
  Math.abs((a % width) - (b % width)) +
  Math.abs(Math.floor(a / width) - Math.floor(b / width))
export function view(s) {
  const radius =
    (s.effects.sight ? 10 : 5) + (s.talents.includes('Tracker') ? 2 : 0)
  const live = new Set([s.pos])
  const todo = [[s.pos, 0]]
  for (const [p, d] of todo)
    if (d < radius)
      for (const diff of dirs) {
        const n = p + diff
        if (live.has(n)) continue
        live.add(n)
        if (s.map[n] !== '#') todo.push([n, d + 1])
      }
  return live
}
export function see(s) {
  const visible = view(s)
  s.seen = [...new Set([...s.seen, ...visible])]
  for (const f of s.foes)
    if (visible.has(f.pos) && !s.bestiary.includes(f.type))
      s.bestiary.push(f.type)
}
export function mass(s) {
  const weigh = (id) =>
    /mail|plate|shield|guard/i.test(s.relics[id]?.name ?? id) ? 4 : 1
  return (
    s.pack.reduce((n, id) => n + weigh(id), 0) + s.sack.length + s.belt.length
  )
}
export function capacity(s) {
  return 20 + s.base.Strength * 3 + (s.furniture.includes('Rack') ? 10 : 0)
}
export function modify(s, v) {
  const has = (id) => s.talents.includes(id)
  v.Armour +=
    Number(has('Bulwark')) +
    Number(s.blessing > 0) +
    Number(s.companion === 'Guard')
  v.Attack +=
    (s.enchants[s.gear.Weapon] || 0) +
    s.forge +
    (s.effects.edge ? 6 : 0) +
    (has('Riposte') ? 3 : 0) +
    Math.min(5, Math.floor((s.gearSkills[s.gear.Weapon] || 0) / 12))
  if (s.wear >= 40) v.Attack = Math.max(1, v.Attack - 3)
  v.HP += Number(has('Titan')) * 16
  v.MP += Number(has('Scholar')) * 8
  v.crit = Math.min(95, v.crit + (has('Deadeye') ? 20 : 0))
  if (mass(s) > capacity(s)) v.crit = 0
}
export function learn(s, id) {
  if (!s.known.includes(id)) {
    s.known.push(id)
    if (s.hotbar.length < 10) s.hotbar.push(id)
  }
}
export function find(s, name, note) {
  const roll = random(s.world + s.turn * 19 + s.pos)
  if (name === 'Key') {
    s.keys++
    return true
  }
  if (name === 'Vial') {
    s.flags.appraised = false
    s.vials.push(roll(3))
    return true
  }
  if (name === 'Scroll') {
    s.flags.appraised = false
    s.scrolls.push(Object.keys(magic)[roll(48)])
    return true
  }
  if (name === 'Book') {
    const pool = Object.keys(magic).filter(
      (id) => !s.known.includes(id) && magic[id].tier <= chapter(s),
    )
    if (pool.length) {
      const id = pool[roll(pool.length)]
      learn(s, id)
      note(s, 'A spellbook teaches you ' + id + '.')
    } else s.gold += 25
    return true
  }
  return false
}
export function terrain(s, note) {
  const t = s.terrain[s.pos]
  if (!t) return
  if (t === 'lava') {
    s.hp -= 4
    note(s, 'Lava burns you for 4.')
    return
  }
  if (t === 'water') {
    s.mp = Math.max(s.mp, Math.min(s.mp + 1, 4 + s.base.Intelligence * 3))
    note(s, 'Cold water restores a little mana.')
    return
  }
  if (t === 'ice' || t === 'oil') {
    note(s, t === 'ice' ? 'Frozen crossing.' : 'Oil pools underfoot.')
    return
  }
  if (t === 'plate') {
    if (!s.flags['lever' + s.depth]) {
      s.hp -= 3
      note(s, 'A dart strikes you for 3.')
    }
  }
  if (t === 'lever') {
    s.flags['lever' + s.depth] = true
    note(s, 'The pressure plate clicks off.')
  }
  if (t === 'vault') {
    if (!s.keys) {
      note(s, 'Locked. Find a brass key.')
      return
    }
    s.keys--
    s.gold += 32
    s.ore += 3
    note(s, 'Vault opened. +32 gold and 3 ore.')
  }
  if (t === 'rubble') {
    s.ore += 2
    note(s, 'Recovered two pieces of ore.')
  }
  if (t === 'cache') {
    s.herbs += 3
    s.gold += 10
    note(s, 'Hidden cache! +3 herbs and 10 gold.')
  }
  delete s.terrain[s.pos]
}
export function cast(s, m, foes, power, hit, path, note) {
  const fx = s.effects
  const chosen = foes.slice(0, m.count)
  for (const f of chosen) {
    if (m.kind === 'sleep') f.ice = m.power + 1
    if (m.kind === 'fear') f.fear = m.power
    if (m.kind === 'frost') f.ice = 3
    if (m.kind === 'fire') f.burn = 4
    if (m.kind === 'banish') {
      const tiles = [...s.map].flatMap((c, i) =>
        c === '.' && !s.foes.some((o) => o.pos === i) && i !== s.pos ? [i] : [],
      )
      f.pos =
        tiles.sort((a, b) => distance(b, s.pos) - distance(a, s.pos))[0] ??
        f.pos
    }
    if (['hit', 'drain', 'frost', 'fire'].includes(m.kind)) {
      const dmg = m.power + power.Intelligence
      if (m.kind === 'drain')
        s.hp = Math.min(power.HP, s.hp + Math.min(dmg, f.hp))
      hit(s, f, dmg)
    }
  }
  switch (m.kind) {
    case 'armour':
      s.stone = m.power + 1
      break
    case 'shield':
      s.ward = m.power + 1
      break
    case 'heal':
      s.hp = Math.min(power.HP, s.hp + m.power + power.Intelligence)
      break
    case 'cure':
      s.poison = s.injury = 0
      break
    case 'home':
      s.pos = s.map.indexOf('@')
      break
    case 'town':
      s.town = true
      break
    case 'glyph':
      s.glyphs[s.pos] = m.power
      break
    case 'reveal':
      s.seen = [
        ...new Set([
          ...s.seen,
          ...[...s.map].flatMap((_, i) =>
            distance(i, s.pos) <= m.power ? [i] : [],
          ),
        ]),
      ]
      break
    case 'treasure':
      s.charted.push(...Object.keys(s.loot).map(Number))
      break
    case 'traps':
      s.charted.push(...s.traps, ...Object.keys(s.terrain).map(Number))
      break
    case 'identify': {
      const id = s.pack.find((x) => s.relics[x]?.known === false)
      if (id) {
        s.relics[id].known = true
        note(s, 'Identified ' + s.relics[id].name + '.')
      }
      break
    }
    case 'blink': {
      const target =
        s.foes.find((f) => f.mark)?.pos ??
        Number(
          Object.keys(s.loot).find((i) => s.loot[i] === 'Ember') ??
            s.map.indexOf('>'),
        )
      const route = path(s, s.pos, target)
        .slice(0, m.power)
        .filter(
          (i) =>
            i !== target &&
            !s.foes.some((f) => f.pos === i) &&
            !s.loot[i] &&
            !s.terrain[i] &&
            !s.traps.includes(i),
        )
      s.pos = route.at(-1) ?? s.pos
      break
    }
    default:
      if (!m.count) fx[m.kind] = m.kind === 'revive' ? m.power : m.power + 1
  }
}
export function upkeep(s, v, hit) {
  if (s.effects.regen) s.hp = Math.min(v.HP, s.hp + 3)
  if (s.effects.summon || s.companion === 'Wolf') {
    const victim = s.foes.find((f) => distance(s.pos, f.pos) <= 2)
    if (victim) hit(s, victim, s.effects.summon ? 5 : 2)
  }
  if (s.blessing) s.blessing--
  for (const k of Object.keys(s.effects))
    if (k !== 'revive' && s.effects[k] > 0) s.effects[k]--
}
export function extra(s, a, note, stats) {
  if (typeof a !== 'string') return false
  const [kind, key, arg] = a.split(':')
  const n = Number(key)
  const pay = (cost, ore = 0) => {
    if (s.gold < cost || s.ore < ore) {
      note(s, 'Insufficient gold or ore.')
      return false
    }
    s.gold -= cost
    s.ore -= ore
    return true
  }
  const msg = (text) => {
    note(s, text)
    return true
  }
  if (kind === 'Focus' && s.town) {
    s.focus = key
    return msg('Specialised in ' + key + '.')
  }
  if (kind === 'Quick' && s.belt[n]) {
    const id = s.belt.splice(n, 1)[0]
    s.pack.push(id)
    return msg('Moved ' + id + ' to your pack.')
  }
  if (a === 'Collapse' && !s.town && s.ore >= 2) {
    for (const d of dirs) {
      const i = s.pos + d
      if (
        s.map[i] !== '.' ||
        s.corpses.some((c) => c.pos === i) ||
        s.glyphs[i] ||
        s.loot[i] ||
        s.terrain[i] ||
        s.foes.some((f) => f.pos === i) ||
        s.traps.includes(i)
      )
        continue
      const test = s.map.slice(0, i) + '#' + s.map.slice(i + 1),
        seen = new Set([s.pos])
      for (const p of seen)
        for (const step of dirs) if (test[p + step] !== '#') seen.add(p + step)
      if (seen.size === test.replaceAll('#', '').length) {
        s.map = test
        s.ore -= 2
        return msg('The roof falls. Your route remains open.')
      }
    }
    return msg('No safe wall site here.')
  }
  if (a === 'Return' && s.branch) {
    Object.assign(s, s.branch)
    delete s.branch
    s.town = true
    return msg('Back at the harbour.')
  }
  if (
    kind === 'Pin' &&
    s.known.includes(key) &&
    Number(arg) >= 0 &&
    Number(arg) < s.hotbar.length
  ) {
    const old = s.hotbar.indexOf(key)
    if (old >= 0) s.hotbar[old] = s.hotbar[+arg]
    s.hotbar[+arg] = key
    return msg('Prepared ' + key + '.')
  }
  if (kind === 'Move') {
    const [from, to] = arg.split('-')
    const allowed = [
      'pack',
      'belt',
      'sack',
      ...(s.town ? ['chest', 'museum'] : []),
    ]
    if (!allowed.includes(from) || !allowed.includes(to) || !s[from][n])
      return true
    if (
      (to === 'belt' && s.belt.length >= 2) ||
      (to === 'sack' && s.sack.length >= 8)
    )
      return msg('Container full.')
    s[to].push(...s[from].splice(n, 1))
    return msg('Moved to ' + to + '.')
  }
  if (kind === 'Talent' && s.training && talents[key]) {
    const next = talents[key].find((id) => !s.talents.includes(id))
    if (next) {
      s.talents.push(next)
      s.training--
      return msg('Learnt ' + next + '.')
    }
  }
  if (kind === 'Background' && !s.started && backgrounds[key]) {
    s.background = key
    return true
  }
  if (
    kind === 'Portrait' &&
    !s.started &&
    key !== '' &&
    Number.isInteger(n) &&
    n >= 0 &&
    n < portraitCount
  ) {
    s.portrait = n
    return true
  }
  if (kind === 'Mode' && !s.started && ['Story', 'Ironman'].includes(key)) {
    s.mode = key
    return true
  }
  if (
    kind === 'Refund' &&
    !s.started &&
    !s.cycle &&
    Object.hasOwn(startBase, key) &&
    s.base[key] > startBase[key]
  ) {
    const old = stats(s)
    s.base[key]--
    s.points++
    s.hp = Math.min(stats(s).HP, Math.max(1, s.hp + stats(s).HP - old.HP))
    s.mp = Math.min(stats(s).MP, Math.max(0, s.mp + stats(s).MP - old.MP))
    return true
  }
  if (a === 'Create') {
    s.created = true
    return true
  }
  if (a === 'Search' && !s.town) {
    const found = Object.keys(s.terrain)
      .map(Number)
      .filter((i) => distance(s.pos, i) <= 4)
    const secret = dirs
      .map((d) => s.pos + d)
      .find(
        (i) =>
          s.map[i] === '#' &&
          i >= width &&
          i < (height - 1) * width &&
          i % width > 0 &&
          i % width < width - 1 &&
          dirs.filter((d) => s.map[i + d] !== '#').length >= 2,
      )
    if (secret !== undefined && !s.flags['secret' + s.depth]) {
      s.map = s.map.slice(0, secret) + '.' + s.map.slice(secret + 1)
      s.flags['secret' + s.depth] = true
      s.terrain[secret] = 'cache'
      s.charted.push(secret)
      return msg('A loose stone slides aside. A hidden passage!')
    }
    s.charted.push(...found)
    return msg(found.length ? 'You mark nearby features.' : 'Nothing nearby.')
  }
  if (a === 'Breach' && !s.town) {
    const wall = dirs
      .map((d) => s.pos + d)
      .find(
        (i) =>
          s.map[i] === '#' &&
          i >= width &&
          i < width * (height - 1) &&
          i % width > 0 &&
          i % width < width - 1,
      )
    if (wall === undefined || !s.ore)
      return msg('Stand beside an interior wall with one ore.')
    s.map = s.map.slice(0, wall) + '.' + s.map.slice(wall + 1)
    s.ore--
    return msg('Stone gives way to a new passage.')
  }
  if (!s.town) return false
  if (a === 'Appraise' && pay(3)) {
    s.flags.appraised = true
    return msg('The sage labels your supplies.')
  }
  if (kind === 'Mentor' && !s.flags.mentor && pay(20)) {
    s.flags.mentor = true
    s.training++
    return msg('A retired hero teaches you.')
  }
  if (a === 'Enchant' && s.gear.Weapon && pay(25)) {
    const id = s.gear.Weapon
    s.enchants[id] = (s.enchants[id] || 0) + 2
    return msg('Weapon enchanted. +2 attack.')
  }
  if (a === 'Rumour') {
    s.flags['rumour' + chapter(s)] = true
    return msg(
      [
        'Sailors swear the wrecked brig still holds Widowfang, a blade that drinks vitality from every foe it fells.',
        'The monks whispered that Winterheart still lies inside the Silent Abbey, a charm cold enough to freeze venom in the vein.',
        'Old charts say the Crown of Dawn survived the fire in the Dragon Ruins, quietly refilling its bearer’s mana as they walk.',
      ][chapter(s)],
    )
  }
  if (a === 'Quest') {
    const c = chapter(s),
      res = ['fish', 'herbs', 'ore'][c],
      cost = [2, 4, 4][c]
    if (s.flags['quest' + c] || s[res] < cost)
      return msg('Bring ' + cost + ' ' + res + '.')
    s[res] -= cost
    s.flags['quest' + c] = true
    s.rep[c] += 5
    s.gold += 35
    s.training++
    return msg('The village rallies. +35 gold and one training point.')
  }
  if (
    a === 'Branch' &&
    !s.custom &&
    !s.branch &&
    !s.branches.includes(chapter(s))
  ) {
    const c = chapter(s)
    s.created = true
    s.started = true
    s.branch = structuredClone(
      Object.fromEntries(floorKeys.map((k) => [k, s[k]])),
    )
    s.map = generate(s.world + 91, s.depth)
    s.pos = s.map.indexOf('@')
    s.terrain = {}
    s.glyphs = {}
    s.corpses = []
    s.seen = []
    s.charted = []
    s.traps = []
    s.loot = {}
    s.remaining = 1
    s.town = false
    const type = ['beast4t1', 'beast8t2', 'beast6t4'][c],
      hp = beasts[type][2] + 16 + c * 10
    const dest = [...s.map].findIndex((ch) => '!*'.includes(ch))
    s.foes = [{ pos: dest, type, hp, max: hp, mark: true, ice: 0, hits: 0 }]
    see(s)
    return msg('Hunt the guardian and claim the relic at the stairs.')
  }
  if (kind === 'Travel') {
    travel(s, n)
    return true
  }
  if (kind === 'Hire' && pay(20)) {
    s.companion = key
    return msg(key + ' joins you.')
  }
  if (a === 'Repair' && pay(s.background === 'Smith' ? 3 : 6)) {
    s.wear = 0
    return msg('Your weapon is repaired.')
  }
  if (a === 'Forge' && s.forge < 6 && pay(12, 2)) {
    s.forge++
    s.wear = 0
    return msg('Your weapon training improves by one.')
  }
  if (a === 'Brew' && s.herbs >= 2) {
    s.herbs -= 2
    s.flasks += s.background === 'Herbalist' ? 2 : 1
    return msg('Healing draught brewed.')
  }
  if (a === 'Bless' && pay(12)) {
    s.blessing = 50
    return msg('Blessed for 50 turns.')
  }
  if (a === 'Home' && !s.house && pay(65)) {
    s.house = 1
    return msg('The harbour cottage is yours.')
  }
  if (kind === 'Furnish' && s.house && !s.furniture.includes(key) && pay(20)) {
    s.furniture.push(key)
    return msg(key + ' installed.')
  }
  if (a === 'Supper' && s.fish) {
    s.fish--
    s.hp = Math.min(stats(s).HP, s.hp + 10)
    return msg('Fish stew restores health.')
  }
  if (kind === 'Visit' && n <= chapter(s)) {
    const roll = random(s.world + s.route++ * 213)
    const event = roll(5)
    if (event === 0) {
      s.herbs += 2
      return msg('Gathered mountain herbs.')
    }
    if (event === 1) {
      s.ore++
      return msg('A miner gives you one ore.')
    }
    if (event === 2 && s.gold >= 3) {
      s.gold -= 3
      s.tonics++
      return msg('A travelling merchant trades a tonic for 3 gold.')
    }
    if (event === 3) {
      s.hp = Math.max(1, s.hp - 4)
      return msg('An ambush costs four health.')
    }
    return msg('The road is quiet.')
  }
  return false
}
