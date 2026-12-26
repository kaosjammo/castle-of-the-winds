import { recordPassage } from './journal.mjs?v=7.0'
import * as arsenal from './arsenal.mjs?v=7.0'
import * as disciplines from './disciplines.mjs?v=7.0'
import * as frontier from './frontier.mjs?v=7.0'
import * as settlers from './settlers.mjs?v=7.0'
import * as havoc from './havoc.mjs?v=7.0'
import {
  embark,
  descend,
  voyageMonsters,
  voyageTurn,
  voyageTitle,
} from './voyage.mjs?v=7.0'
import { searchTrail } from './errands.mjs?v=7.0'
import { bond, coast, tick, people } from './story.mjs?v=7.0'
import {
  init,
  remember,
  decorate,
  see,
  modify,
  learn,
  find,
  terrain,
  cast,
  upkeep,
  extra,
  distance,
} from './adventure.mjs?v=7.0'
import { magic, beasts, tomes } from './codex.mjs?v=7.0'
import {
  generate,
  width,
  dirs,
  chapter,
  random,
  objective,
  floors,
  towns,
} from './world.mjs?v=7.0'
export const monsters = {
  ...beasts,
  ...voyageMonsters,
  r: ['Grave rat', 1, 7, 3, 'Bites at close range'],
  s: ['Bone guard', 2, 16, 6, 'Blocks 2 melee damage'],
  a: ['Crypt spider', 4, 12, 4, 'Poisons for three turns'],
  n: ['Ash priest', 3, 14, 5, 'Casts through clear air up to four tiles'],
  w: ['Wraith', 5, 20, 6, 'Drains 2 mana on contact'],
  v: ['Salt Widow', 4, 44, 8, 'Inflicts venom through armour'],
  h: ['Hollow Abbot', 3, 65, 9, 'Ranged bolts sap mana'],
  k: ['Drowned king', 6, 92, 12, 'Every third blow deals 5 extra damage'],
}
export const items = {
  ...arsenal.newItems,
  Widowfang: ['Weapon', 'Attack', 10, 9],
  Winterheart: ['Neck', 'Constitution', 7, 7],
  'Crown of dawn': ['Head', 'Intelligence', 10, 4],
  'Iron sword': ['Weapon', 'Attack', 3, 0],
  'Hand axe': ['Weapon', 'Attack', 5, 1],
  'Kite shield': ['Shield', 'Armour', 2, 2],
  'Salt mail': ['Body', 'Armour', 2, 3],
  'Iron helm': ['Head', 'Armour', 1, 4],
  'Rune band': ['Ring', 'Intelligence', 2, 5],
  'Wolf boots': ['Feet', 'Dexterity', 2, 6],
  'Bone charm': ['Neck', 'Constitution', 2, 7],
  'War gloves': ['Hands', 'Strength', 2, 8],
  Frostbrand: ['Weapon', 'Attack', 8, 9],
  Kingsguard: ['Shield', 'Armour', 4, 10],
  'Cinder robe': ['Body', 'Intelligence', 4, 11],
  'Fathom plate': ['Body', 'Armour', 5, 3],
  'Witch iron': ['Head', 'Intelligence', 5, 4],
  'Sun cleaver': ['Weapon', 'Attack', 12, 1],
  'Storm boots': ['Feet', 'Dexterity', 6, 6],
  'Sea glass': ['Neck', 'Constitution', 5, 7],
  'Giant grip': ['Hands', 'Strength', 5, 8],
  Starfall: ['Weapon', 'Attack', 15, 9],
  'Beacon ring': ['Ring', 'Intelligence', 7, 5],
  Bloodstone: ['Ring', 'Strength', 4, 12],
}
export const spells = [
  ['Fire bolt', 4, 'Hits the nearest visible enemy within 5 steps.'],
  [
    'Hoarfrost',
    6,
    'Damages and freezes all foes within 3 steps for two turns.',
  ],
  ['Mend', 5, 'Restores health and cures poison.'],
  ['Ward', 3, 'Reduces incoming hits by 4 for five turns.'],
  ['Chain lightning', 8, 'Strike up to three visible foes within five steps.'],
  ['Leech', 6, 'Steal health from the nearest visible enemy.'],
  ['Purify', 8, 'Break all known curses and cure venom.'],
  ['Stone skin', 7, 'Gain 7 armour for eight turns.'],
  ['Sunburst', 12, 'Scorch all visible enemies within five steps.'],
  [
    'Second wind',
    9,
    'Restore half your health and freeze nearby enemies for a turn.',
  ],
]
spells.push(...tomes)
export const roles = {
  Warden: 'Resist 1 damage from each hit.',
  Seer: 'Regain 3 mana whenever you slay a foe.',
  Scout: 'Ignore spikes and gain 15% critical chance.',
}
export const attrs = ['Strength', 'Intelligence', 'Constitution', 'Dexterity']
export function stats(s) {
  const v = { ...s.base, Attack: 0, Armour: 0 }
  for (const name of Object.values(s.gear))
    if (name) {
      const [, key, value] = item(s, name)
      if (s.relics[name]?.cursed) v.Armour -= 2
      v[key] += value
    }
  if (s.role === 'Warden') v.Armour++
  v.Attack += v.Strength
  v.HP = 14 + 4 * v.Constitution
  v.MP = 4 + 3 * v.Intelligence
  v.crit = Math.min(90, v.Dexterity * 4 + (s.role === 'Scout' ? 15 : 0))
  arsenal.enhance(s, v)
  disciplines.enhance(s, v)
  modify(s, v)
  return v
}
function note(s, message) {
  s.log.unshift(message)
  s.log.length = Math.min(24, s.log.length)
}

export function item(s, id) {
  return items[s.relics[id]?.name ?? id]
}
export function label(s, id) {
  const r = s.relics[id]
  return !r
    ? id
    : !r.known
      ? 'Sealed ' + items[r.name][0].toLowerCase() + ' #' + r.number
      : (r.cursed ? 'Cursed ' : '') + r.name
}
// Pass the same combat and reward rules to every expansion system. A voyage
// first builds the underlying map, then calls prepare once its objectives exist.
const api = Object.freeze({
  enter,
  stats,
  note,
  monsters,
  items,
  spells,
  strike,
  targets,
  path,
  prepare,
})
function prepare(s) {
  if (!s.daily && !s.custom) {
    arsenal.onFloor(s, api)
    if (s.voyage) settlers.onFloor(s, api)
    frontier.onFloor(s, api)
    havoc.onFloor(s, api)
  }
  see(s)
}
export function inherit(previous, next) {
  frontier.inherit(previous, next, api)
}
export function enter(s, depth) {
  init(s)
  if (!s.voyage && s.map && depth !== s.depth) {
    s.bounties[chapter(s)] = s.bounty
    remember(s)
  }
  if (!s.voyage && s.visited[depth]) {
    Object.assign(s, structuredClone(s.visited[depth]))
    s.depth = depth
    s.bounty = s.bounties[chapter(s)] ?? 0
    s.town = false
    see(s)
    return
  }
  const map = (s.map = s.custom || generate(s.world, depth)),
    pick = random(s.world ^ ((depth + 1) * 7919))
  s.depth = depth
  s.pos = map.indexOf('@')
  s.foes = []
  s.loot = {}
  s.havoc = false
  s.traps = []
  s.remaining = depth % 4 === 2 ? 2 : 1
  s.ward = s.stone = 0
  s.town = false
  const act = chapter(s)
  if (depth % 4 === 0) s.bounty = 0
  const pool = [
    [
      'Kite shield',
      'Salt mail',
      'Rune band',
      'Wolf boots',
      'War gloves',
      'Bone charm',
    ],
    [
      'Cinder robe',
      'Frostbrand',
      'Kingsguard',
      'Bloodstone',
      'Sea glass',
      'Storm boots',
    ],
    [
      'Sun cleaver',
      'Witch iron',
      'Fathom plate',
      'Giant grip',
      'Beacon ring',
      'Starfall',
    ],
  ][act]
  let number = s.voyage
    ? Object.values(s.relics).reduce((n, r) => Math.max(n, r.number), 24)
    : depth * 2
  for (let i = 0; i < map.length; i++) {
    const mark = map[i] === '!'
    const type = mark ? (depth % 4 === 3 ? 'vhk'[act] : 'saw'[act]) : map[i]
    if (monsters[type]) {
      const hp = monsters[type][2] + depth * 2 + (mark ? 10 : 0)
      s.foes.push({ pos: i, type, hp, max: hp, mark, ice: 0, hits: 0 })
    }
    if (type === 'C') {
      const id = 'relic' + ++number
      s.relics[id] = {
        number,
        name: pool[pick(pool.length)],
        known: false,
        cursed: pick(4) === 0,
      }
      s.loot[i] = id
    }
    if (type === '*') s.loot[i] = 'Ember'
    if (type === '?') s.loot[i] = 'Survivor'
    if (type === '^') s.traps.push(i)
  }
  if (!s.custom) decorate(s)
  else {
    s.seen = []
    s.charted = []
    s.terrain = {}
    s.glyphs = {}
    s.corpses = []
  }
  const ghost = s.history.findLast((h) => !h.alive && h.depth === depth)
  if (ghost && !s.voyage && !s.daily && !s.custom) {
    const pos = [...s.map].findIndex(
      (c, i) =>
        c === '.' && distance(i, s.pos) > 5 && !s.loot[i] && !s.terrain[i],
    )
    if (pos > 0)
      s.foes.push({
        type: 'beast7t2',
        ghost: ghost.name,
        inherited: ghost.gear,
        pos,
        hp: 20,
        ice: 0,
        hits: 0,
      })
  }
  for (const f of s.foes) {
    if (beasts[f.type]) f.hp = monsters[f.type][2] + depth * 2
    f.hp += s.cycle * 6 + (f.inherited?.length ?? 0) * 2
    f.max = f.hp
  }
  if (!s.voyage) {
    prepare(s)
    note(s, objective(s) + '.')
  }
}
export function fresh(seed = Math.floor(Math.random() * 4294967296)) {
  const s = {
    role: 'Warden',
    started: false,
    rescues: [],
    turn: 0,
    base: { Strength: 4, Intelligence: 4, Constitution: 5, Dexterity: 3 },
    points: 2,
    level: 1,
    xp: 0,
    gear: {
      Weapon: 'Iron sword',
      Shield: null,
      Head: 'Iron helm',
      Body: null,
      Hands: null,
      Feet: null,
      Neck: null,
      Ring: null,
    },
    pack: ['Hand axe', 'Bone charm'],
    flasks: 2,
    tonics: 1,
    embers: 0,
    poison: 0,
    ward: 0,
    log: [],
    seed: seed >>> 0,
    world: seed >>> 0,
    gold: 35,
    kills: 0,
    relics: {},
    known: spells.slice(0, 4).map((x) => x[0]),
    bounty: 0,
    stone: 0,
    rested: false,
  }
  enter(s, 0)
  s.town = true
  s.hp = stats(s).HP
  s.mp = stats(s).MP
  return s
}
export function path(s, start, goal, blocked = []) {
  const queue = [[start]],
    seen = new Set([...blocked, start])
  for (const route of queue) {
    const p = route.at(-1)
    if (p === goal) return route.slice(1)
    for (const d of dirs) {
      const next = p + d
      if (s.map[next] && s.map[next] !== '#' && !seen.has(next)) {
        seen.add(next)
        queue.push([...route, next])
      }
    }
  }
  return []
}
function clear(s, a, b) {
  const dx = (b % width) - (a % width),
    dy = Math.floor(b / width) - Math.floor(a / width)
  const n = Math.max(Math.abs(dx), Math.abs(dy))
  for (let i = 1; i < n; i++)
    if (
      s.map[a + Math.round((dx * i) / n) + width * Math.round((dy * i) / n)] ===
      '#'
    )
      return false
  return true
}
export function targets(s, range = 5) {
  return s.foes
    .map((f) => ({ f, d: path(s, s.pos, f.pos).length }))
    .filter((t) => t.d <= range && clear(s, s.pos, t.f.pos))
    .sort((a, b) => a.d - b.d)
    .map((t) => t.f)
}
function strike(s, f, damage) {
  // Cascades can remove a target which was alive when a spell began.
  if (!s.foes.includes(f)) return
  damage = arsenal.onHit(s, f, damage, api)
  damage = disciplines.onHit(s, f, damage, api)
  damage = havoc.onHit(s, f, damage, api)
  if (s.gear.Weapon === 'Widowfang' && f.hp <= damage)
    s.hp = Math.min(stats(s).HP, s.hp + 5)
  const name =
    f.rivalName || (f.ghost ? 'Echo of ' + f.ghost : monsters[f.type][0])
  f.hp -= damage
  note(s, name + ' takes ' + damage + ' damage.')
  if (f.hp > 0) return
  s.foes.splice(s.foes.indexOf(f), 1)
  if (f.inherited?.length) {
    s.pack.push(...f.inherited)
    note(s, 'Recovered the fallen hero’s equipment.')
  }
  const xp = f.type === 'r' ? 5 : 10
  s.xp += xp
  if (f.mark && s.remaining) s.remaining--
  s.corpses.push({ pos: f.pos, type: f.type })
  s.ore += Number(s.kills % 3 === 0)
  s.herbs += Number(s.kills % 2 === 0) + Number(s.talents.includes('Forager'))
  s.kills++
  if (s.role === 'Seer') s.mp = Math.min(stats(s).MP, s.mp + 3)
  if (s.bounty >= 0) s.bounty++
  const coins = f.mark ? 25 : 5 + chapter(s) * 2
  s.gold += coins
  const drop = {
    r: 'Healing flask',
    s: 'War gloves',
    a: 'Wolf boots',
    n: 'Mana tonic',
    w: 'Mana tonic',
    k: 'Bloodstone',
    v: 'Frostbrand',
    h: 'Witch iron',
  }[f.type]
  if (!s.loot[f.pos] && s.map[f.pos] !== '>')
    s.loot[f.pos] = drop ?? (s.kills % 2 ? 'Mana tonic' : 'Healing flask')
  arsenal.onKill(s, f, api)
  disciplines.onKill(s, f, api)
  frontier.onKill(s, f, api)
  if (s.voyage) settlers.onKill(s, f, api)
  havoc.onKill(s, f, api)
  note(s, name + ' slain. +' + xp + ' XP, +' + coins + ' gold.')
  if (s.xp >= 15 * s.level) {
    s.xp -= 15 * s.level++
    s.training++
    s.points += 2
    s.hp = stats(s).HP
    s.mp = stats(s).MP
    note(
      s,
      'Level ' +
        s.level +
        '! Health and mana restored. Spend two attribute points.',
    )
  }
}
function collect(s) {
  const name = s.loot[s.pos]
  if (!name) return
  delete s.loot[s.pos]
  if (find(s, name, note)) {
    if (name !== 'Book') note(s, 'Found ' + name + '.')
    return
  }
  if (name === 'Survivor') {
    s.rep[chapter(s)] += 3
    s.rescues.push(chapter(s))
    s.points++
    s.flasks++
    const id = [0, 24, 8][chapter(s)]
    bond(s, id).trust += 3
    return note(
      s,
      people[id].name +
        '’s echo is free. +3 trust, +1 attribute point and a healing flask.',
    )
  }
  if (name === 'Ember') {
    s.embers++
    s.remaining--
  } else if (name === 'Healing flask') s.flasks++
  else if (name === 'Mana tonic') s.tonics++
  else s.pack.push(name)
  note(s, 'Recovered ' + label(s, name) + '.')
}
function enemies(s, v) {
  arsenal.onTurn(s, api)
  if (s.poison) {
    s.hp--
    s.poison--
    note(s, 'Venom costs 1 health.')
  }
  let killer
  if (s.voyage) voyageTurn(s, api)
  disciplines.onTurn(s, api)
  frontier.onTurn(s, api)
  if (s.voyage) settlers.onTurn(s, api)
  havoc.onTurn(s, api)
  upkeep(s, v, strike)
  if (s.coast?.ally >= 0) {
    const victim = s.foes.find((f) => distance(s.pos, f.pos) <= 2)
    if (victim) {
      note(s, people[s.coast.ally].name + ' covers you.')
      strike(
        s,
        victim,
        2 +
          Number(s.coast.bonds[s.coast.ally].quest === 3) +
          Math.min(4, Math.floor(s.coast.bonds[s.coast.ally].trust / 4)),
      )
    }
  }
  for (const f of [...s.foes]) {
    if (!s.foes.includes(f)) continue
    const species = monsters[f.type][5],
      tier = monsters[f.type][6]
    if (s.glyphs[f.pos]) {
      strike(s, f, s.glyphs[f.pos])
      delete s.glyphs[f.pos]
      if (f.hp <= 0) continue
    }
    if (f.burn) {
      f.burn--
      strike(s, f, 2)
      if (f.hp <= 0) continue
    } else if (species === 2) f.hp = Math.min(f.max, f.hp + 3)
    if (s.effects.hide) continue
    if (f.ice) {
      f.ice--
      continue
    }
    if (havoc.enemyAction(s, f, api)) continue
    const route = path(
      s,
      f.pos,
      s.pos,
      s.foes.map((o) => o.pos),
    )
    if (f.fear || (species === 1 && f.hp < f.max / 2 && route.length < 4)) {
      if (f.fear) f.fear--
      const away = dirs
        .map((d) => f.pos + d)
        .find(
          (i) =>
            s.map[i] !== '#' &&
            !s.foes.some((o) => o.pos === i) &&
            distance(i, s.pos) > distance(f.pos, s.pos),
        )
      if (away !== undefined) {
        f.pos = away
        continue
      }
    }
    if (species === 5 && !f.raised && route.length <= 5) {
      const corpse = s.corpses.find(
        (c) => c.pos !== s.pos && !s.foes.some((o) => o.pos === c.pos),
      )
      if (corpse) {
        f.raised = true
        s.corpses.splice(s.corpses.indexOf(corpse), 1)
        s.foes.push({
          type: 's',
          hp: 12,
          max: 12,
          pos: corpse.pos,
          hits: 0,
          ice: 0,
        })
        note(s, 'A corpse rises.')
        continue
      }
    }
    const [name, , , power] = monsters[f.type]
    if (
      route.length === 1 ||
      ((['n', 'h'].includes(f.type) || [1, 6, 11].includes(species)) &&
        route.length <= 4 &&
        route.length &&
        clear(s, f.pos, s.pos))
    ) {
      f.hits++
      if (tier === 1) s.poison = 2
      if (tier === 2 || species === 11) s.mp = Math.max(0, s.mp - 1)
      if (species === 9) s.gold = Math.max(0, s.gold - 2)
      const pack =
        species === 0
          ? s.foes.filter(
              (o) =>
                o !== f &&
                monsters[o.type][5] === 0 &&
                distance(o.pos, f.pos) < 4,
            ).length
          : 0
      if (['a', 'v'].includes(f.type)) s.poison = 3
      if (['w', 'h'].includes(f.type)) s.mp = Math.max(0, s.mp - 2)
      const hit = Math.max(
        1,
        power +
          Math.floor((f.inherited?.length ?? 0) / 3) +
          pack +
          s.cycle +
          Number(s.mode === 'Classic') +
          (tier === 4 ? 2 : 0) +
          (species === 7 && f.hp < f.max / 2 ? 3 : 0) +
          Math.floor(s.depth / 3) +
          (f.type === 'k' && f.hits % 3 === 0 ? 5 : 0) -
          v.Armour -
          (s.stone ? 7 : 0) -
          (s.ward ? 4 : 0),
      )
      if (s.hp > 0 && hit >= s.hp) killer = f
      s.hp -= hit
      note(s, (f.rivalName || name) + ' hits for ' + hit + '.')
    } else if (route.length && route.length <= (species === 10 ? 10 : 5))
      f.pos = route[0]
  }
  if (s.ward) s.ward--
  if (s.stone) s.stone--
  if (s.hp <= 0 && s.effects.revive) {
    s.hp = Math.min(v.HP, s.effects.revive)
    s.effects.revive = 0
    note(s, 'Life returns.')
  }
  if (s.hp > 0 && s.hp < 5 && !s.injury) {
    s.injury = 1
    note(s, 'Injured. Seek the inn or cast Cleanse.')
  }
  if (s.gear.Neck === 'Winterheart' && s.poison) s.poison = 0
  if (s.gear.Head === 'Crown of dawn' && s.turn % 3 === 0)
    s.mp = Math.min(v.MP, s.mp + 1)
  if (s.hp <= 0) {
    s.hp = 0
    frontier.onDeath(s, killer, api)
    s.end =
      'You fell in ' +
      (s.voyage ? voyageTitle(s) : floors[s.depth]) +
      (s.mode === 'Ironman'
        ? '. Your watch is over.'
        : '. Return to the last checkpoint or start again.')
  }
}
export function act(s, a) {
  init(s)
  const turn = s.turn
  const life = coast(s)
  const depth = s.depth
  const floor = s.voyage?.floor
  if (!s.end) disciplines.beforeAction(s, a, api)
  perform(s, a)
  if (!s.voyage) life.furthest = Math.max(life.furthest, s.depth)
  if (depth !== s.depth || floor !== s.voyage?.floor) tick(s)
  const v = stats(s)
  s.hp = Math.min(v.HP, s.hp)
  s.mp = Math.max(0, Math.min(v.MP, s.mp))
  if (s.turn !== turn && s.turn % 25 === 0) tick(s)
  if (s.turn !== turn || a === 'Depart' || a === 'Breach') see(s)
  if (s.voyage) recordPassage(s)
  if (s.charted.length > 100) s.charted = [...new Set(s.charted)]
}
function perform(s, a) {
  if (s.end) return
  const v = stats(s)
  if (attrs.includes(a)) {
    if (s.points) {
      s.points--
      s.base[a]++
      s.hp += stats(s).HP - v.HP
      s.mp += stats(s).MP - v.MP
    }
    return
  }
  if (Object.hasOwn(s.gear, a) || s.pack.includes(a)) {
    const slot = item(s, a)?.[0] ?? a
    const old = s.gear[slot]
    if (s.relics[old]?.cursed)
      return note(s, 'Bound by a curse. Seek the shrine or cast Purify.')
    if (s.relics[a]) {
      s.relics[a].known = true
      note(
        s,
        'Equipped ' +
          label(s, a) +
          (s.relics[a].cursed ? '! Bound, −2 armour.' : '.'),
      )
    }
    if (old) s.pack.push(old)
    s.gear[slot] = a === slot ? null : s.pack.splice(s.pack.indexOf(a), 1)[0]
    s.hp = Math.min(s.hp, stats(s).HP)
    s.mp = Math.min(s.mp, stats(s).MP)
    return
  }
  if (typeof a === 'string' && a.startsWith('Quick:')) {
    const id = s.belt[Number(a.split(':')[1])]
    if (id) {
      extra(s, a, note, stats)
      perform(s, id)
    }
    return
  }
  if (
    s.voyage &&
    typeof a === 'string' &&
    /^(Branch|Rumour|Travel|Visit)(:|$)/.test(a)
  )
    return note(s, 'The tide has closed the coast road.')
  if (typeof a === 'string' && !s.daily && !s.custom) {
    if (a === 'Voyage:campaign' || a === 'Voyage:abyss') {
      if (s.town && !s.voyage && !s.branch) embark(s, a.split(':')[1], api)
      return
    }
    if (
      frontier.frontierAction(s, a, api) ||
      (s.voyage && settlers.settlersAction(s, a, api)) ||
      arsenal.forgeAction(s, a, api)
    )
      return
    const move = disciplines.disciplineAction(s, a, api)
    if (move === 'free') return
    if (!s.town && (move === 'turn' || havoc.havocAction(s, a, api))) {
      s.turn++
      enemies(s, stats(s))
      return
    }
  }
  const branch = s.branch
  if (extra(s, a, note, stats)) {
    if (!branch && s.branch) {
      s.havoc = false
      prepare(s)
    }
    if (a === 'Search') {
      const clue = searchTrail(s)
      if (clue) note(s, clue)
    }
    if (!s.town && ['Search', 'Breach', 'Collapse'].includes(a)) {
      s.turn++
      enemies(s, v)
    }
    return
  }
  if (s.town) return trade(s, a)
  if (a === 'Town') {
    if (s.foes.some((f) => path(s, s.pos, f.pos).length <= 3))
      return note(s, 'Move more than three steps from enemies to travel.')
    s.town = true
    note(s, 'Returned to ' + towns[chapter(s)] + '.')
    return
  }
  const scroll = a === 'Scroll' && s.scrolls.length
  if (scroll) a = s.scrolls[0]
  const custom = magic[a]
  const spell = spells.find(([name]) => name === a)
  if (spell) {
    if (!scroll && !s.known.includes(a))
      return note(s, 'Learn this spell from the sage.')
    const foes = targets(s, a === 'Hoarfrost' ? 3 : custom?.range || 5)
    if (!scroll && s.mp < spell[1]) return note(s, 'Insufficient mana.')
    if (
      !foes.length &&
      [
        'Fire bolt',
        'Hoarfrost',
        'Chain lightning',
        'Leech',
        'Sunburst',
      ].includes(a)
    )
      return note(s, 'No target in sight and range.')
    if (a === 'Mend' && s.hp === v.HP && !s.poison)
      return note(s, 'Already at full health.')
    if (a === 'Purify' && !s.poison && !bound(s).length)
      return note(s, 'No known curses or venom.')
    if (custom?.count && !foes.length) return note(s, 'No target in sight.')
    if (scroll) s.scrolls.shift()
    else s.mp -= spell[1]
    v.Intelligence += Number(s.furniture.includes('Desk'))
    const school = custom?.school ?? 'Foundations'
    s.mastery[school] = (s.mastery[school] || 0) + 1
    v.Intelligence +=
      Math.min(5, Math.floor(s.mastery[school] / 8)) +
      (s.talents.includes('Archmage') ? 5 : 0) +
      (s.focus === school ? 3 : 0)
    havoc.onCast(s, a, api)
    if (custom) {
      cast(s, custom, foes, v, strike, path, note)
      arsenal.followThrough(s, custom, foes, api)
    }
    if (
      ['Fire bolt', 'Spark', 'Inferno', 'Forked flame'].includes(a) &&
      foes[0]
    )
      foes[0].burn = 4
    for (const i of Object.keys(s.terrain).map(Number))
      if (distance(i, s.pos) <= 3) {
        if (
          (a === 'Hoarfrost' || custom?.kind === 'frost') &&
          ['water', 'lava'].includes(s.terrain[i])
        )
          s.terrain[i] = 'ice'
        if (
          (a === 'Fire bolt' || custom?.kind === 'fire') &&
          s.terrain[i] === 'oil'
        ) {
          delete s.terrain[i]
          for (const f of s.foes) if (distance(i, f.pos) <= 2) f.burn = 4
        }
      }
    if (a === 'Purify') cleanse(s)
    if (a === 'Stone skin') s.stone = 9
    if (a === 'Second wind') {
      s.hp = Math.min(v.HP, s.hp + Math.ceil(v.HP / 2))
      for (const f of targets(s, 3)) f.ice = 2
    }
    if (a === 'Leech') {
      const amount = Math.min(foes[0].hp, 7 + v.Intelligence)
      strike(s, foes[0], amount)
      s.hp = Math.min(v.HP, s.hp + amount)
    }
    if (a === 'Chain lightning')
      for (const f of foes.slice(0, 3)) strike(s, f, 6 + 2 * v.Intelligence)
    if (a === 'Sunburst')
      for (const f of foes) strike(s, f, 12 + 3 * v.Intelligence)
    note(s, 'Cast ' + a + '.')
    if (a === 'Fire bolt') strike(s, foes[0], 5 + 2 * v.Intelligence)
    if (a === 'Hoarfrost')
      for (const f of foes) {
        f.ice = 3
        strike(s, f, v.Intelligence)
      }
    if (a === 'Mend') {
      s.hp = Math.min(v.HP, s.hp + 8 + v.Intelligence)
      s.poison = 0
    }
    if (a === 'Ward') s.ward = 6
  } else if (a === 'Vial' && s.vials.length) {
    const kind = s.vials.shift()
    if (kind === 0) s.hp = Math.min(v.HP, s.hp + 18)
    if (kind === 1) s.mp = v.MP
    if (kind === 2) s.poison = 3
    note(s, ['Healing vial.', 'Mana restored.', 'Poison!'][kind])
  } else if (a === 'Flask') {
    if (!s.flasks || s.hp === v.HP) return
    s.flasks--
    s.hp = Math.min(v.HP, s.hp + 18)
    note(s, 'Drank a healing flask.')
  } else if (a === 'Tonic') {
    if (!s.tonics || s.mp === v.MP) return
    s.tonics--
    s.mp = Math.min(v.MP, s.mp + 12)
    note(s, 'Drank a mana tonic.')
  } else if (a === 'Wait') {
    s.mp = Math.min(v.MP, s.mp + 1 + Number(s.talents.includes('Channel')))
    note(s, 'You wait and gather mana.')
  } else {
    if (!dirs.includes(a) || s.map[s.pos + a] === '#') return
    const f = s.foes.find((f) => f.pos === s.pos + a)
    if (f) {
      s.seed = (1664525 * s.seed + 1013904223) >>> 0
      const crit = s.seed % 100 < v.crit
      if (crit) note(s, 'Critical strike!')
      const species = monsters[f.type][5]
      const weapon = s.gear.Weapon || 'Unarmed'
      s.gearSkills[weapon] = (s.gearSkills[weapon] || 0) + 1
      s.wear++
      strike(
        s,
        f,
        Math.max(
          1,
          v.Attack * (crit ? 2 : 1) -
            (f.type === 's' || species === 8 ? 2 : 0) -
            (monsters[f.type][6] === 3 ? 2 : 0) -
            s.injury,
        ),
      )
      if (species === 3 && f.hp > 3 && !f.split && !f.mark && !f.rivalName) {
        const pos = dirs
          .map((d) => f.pos + d)
          .find(
            (i) =>
              s.map[i] !== '#' &&
              i !== s.pos &&
              !s.foes.some((o) => o.pos === i),
          )
        if (pos) {
          f.split = true
          f.hp = Math.ceil(f.hp / 2)
          s.foes.push({ ...f, pos })
        }
      }
    } else {
      s.pos += a
      collect(s)
      terrain(s, note)
      if (s.traps.includes(s.pos)) {
        s.traps.splice(s.traps.indexOf(s.pos), 1)
        const damage =
          s.role === 'Scout'
            ? 0
            : Math.min(s.hp, Math.max(1, 7 - Math.floor(v.Dexterity / 2)))
        s.hp -= damage
        note(
          s,
          damage
            ? 'Spikes! Lost ' + damage + ' health.'
            : 'You disarm the spikes.',
        )
      }
      if (s.map[s.pos] === '>' && s.hp > 0) {
        if (s.remaining) note(s, objective(s) + ' first.')
        else {
          s.turn++
          if (s.voyage) return descend(s, api)
          if (s.branch) {
            const c = chapter(s),
              prize = ['Widowfang', 'Winterheart', 'Crown of dawn'][c]
            s.branches.push(c)
            s.pack.push(prize)
            extra(s, 'Return', note, stats)
            note(s, 'Recovered ' + prize + '.')
            return
          }
          if (s.depth === 11 || s.custom) {
            s.end = s.custom
              ? 'Trial complete.'
              : 'The fleet is safe for now. The lens awaits your decision.'
            return
          }
          const first = !s.visited[s.depth + 1]
          enter(s, s.depth + 1)
          if (first) s.rested = false
          if (first && s.depth % 4 === 0) {
            s.town = true
            s.hp = v.HP
            s.mp = v.MP
            s.poison = 0
          }
          return
        }
      }
    }
  }
  s.turn++
  if (!s.town) enemies(s, stats(s))
}

export function bound(s) {
  return Object.values(s.relics).filter((r) => r.known && r.cursed)
}
function cleanse(s) {
  for (const r of bound(s)) r.cursed = false
  s.poison = 0
}
export function stock(s) {
  const offers = {
    'Healing flask': 8,
    'Mana tonic': 10,
    'Kite shield': 19,
    'Salt mail': 22,
    'Rune band': 23,
  }
  if (chapter(s) > 0)
    Object.assign(offers, {
      Frostbrand: 39,
      Kingsguard: 40,
      'Cinder robe': 42,
      'Sea glass': 48,
    })
  if (chapter(s) > 1)
    Object.assign(offers, {
      'Sun cleaver': 65,
      'Fathom plate': 69,
      'Giant grip': 60,
      'Storm boots': 54,
    })
  for (const [name] of spells.slice(4, 6 + 2 * chapter(s)))
    if (!s.known.includes(name)) offers[name] = 25 + chapter(s) * 5
  for (const [id, m] of Object.entries(magic))
    if (m.tier <= chapter(s) && !s.known.includes(id))
      offers[id] = 15 + m.tier * 12
  if (s.rep[chapter(s)] >= 5)
    for (const key of Object.keys(offers))
      offers[key] = Math.max(5, offers[key] - 3)
  return offers
}
export function price(s, id) {
  if (s.relics[id]?.cursed || s.relics[id]?.known === false) return 2
  return 4 + Math.floor(item(s, id)[2] / 2)
}
function trade(s, a) {
  if (!s.started && Object.hasOwn(roles, a)) {
    s.role = a
    return
  }
  if (a === 'Depart') {
    if (!s.havoc && s.mode === 'Mayhem') prepare(s)
    s.created = true
    s.started = true
    s.town = false
    return
  }
  if (a === 'Bounty' && s.bounty >= 8) {
    s.gold += 35
    s.rep[chapter(s)] += 2
    s.bounty = -1
    return note(s, 'Bounty paid. +35 gold.')
  }
  if (typeof a !== 'string') return
  const [kind, id] = a.split(':')
  const pay = (cost) => {
    if (s.gold < cost) {
      note(s, 'Insufficient gold.')
      return false
    }
    s.gold -= cost
    return true
  }
  if (kind === 'Sell' && s.pack.includes(id)) {
    const value = price(s, id)
    s.gold += value
    s.pack.splice(s.pack.indexOf(id), 1)
    return note(s, 'Sold ' + label(s, id) + ' for ' + value + ' gold.')
  }
  if (
    kind === 'Identify' &&
    s.pack.includes(id) &&
    s.relics[id]?.known === false &&
    pay(4)
  ) {
    s.relics[id].known = true
    return note(s, 'The sage reveals ' + label(s, id) + '.')
  }
  if (a === 'Shrine' && bound(s).length && pay(12)) {
    cleanse(s)
    return note(s, 'All known curses lifted.')
  }
  if (
    a === 'Rest' &&
    pay(s.rested && !s.furniture.includes('Hearth') ? 8 : 0)
  ) {
    s.hp = stats(s).HP
    s.mp = stats(s).MP
    s.poison = 0
    s.injury = 0
    tick(s, 4 - coast(s).slot)
    s.rested = true
    return note(s, 'Rested at the inn. Health and mana restored.')
  }
  const offers = stock(s)
  if (kind === 'Buy' && Object.hasOwn(offers, id) && pay(offers[id])) {
    if (id === 'Healing flask') s.flasks++
    else if (id === 'Mana tonic') s.tonics++
    else if (items[id]) s.pack.push(id)
    else learn(s, id)
    note(s, 'Acquired ' + id + '.')
  }
}
