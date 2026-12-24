export const floors = ['The Salt Vault', 'Chapel of Ash', 'The Drowned Keep']
export const maps = [
  [
    '#################',
    '#.....#....#...>#',
    '#..C..#..s.#.C..#',
    '#.....#....#....#',
    '#..@....#.....s.#',
    '#.....#####.#####',
    '#....r#...#.....#',
    '###.###.C...a...#',
    '#.......###.....#',
    '#..r....#.....*.#',
    '#################',
  ],
  [
    '#################',
    '#....C#....#..*.#',
    '#..a..#.n..#.w..#',
    '#.....#....#....#',
    '###.####.###.####',
    '#.......s.......#',
    '#.##.######.###.#',
    '#..#...#....#...#',
    '#@.#.C.#.a..#n.>#',
    '#......#....#...#',
    '#################',
  ],
  [
    '#################',
    '#..C..#.....#..>#',
    '#..w..#..n..#...#',
    '#.....#.....#.k.#',
    '###.#####.###...#',
    '#...............#',
    '#..##.###.#######',
    '#...#...#...#...#',
    '#.@.#.s.#.w...C.#',
    '#...#...#...#...#',
    '#################',
  ],
].map((rows) => rows.join(''))
export const width = 17,
  dirs = [-17, 1, 17, -1]
export const monsters = {
  r: ['Grave rat', 1, 7, 3, 'Bites at close range'],
  s: ['Bone guard', 2, 16, 6, 'Blocks 2 melee damage'],
  a: ['Crypt spider', 4, 12, 4, 'Poisons for three turns'],
  n: ['Ash priest', 3, 14, 5, 'Casts through clear air up to four tiles'],
  w: ['Wraith', 5, 20, 6, 'Drains 2 mana on contact'],
  k: ['Drowned king', 6, 48, 9, 'Every third blow deals 5 extra damage'],
}
export const items = {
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
]
export const attrs = ['Strength', 'Intelligence', 'Constitution', 'Dexterity']
export function stats(s) {
  const v = { ...s.base, Attack: 0, Armour: 0 }
  for (const name of Object.values(s.gear))
    if (name) {
      const [, key, value] = items[name]
      v[key] += value
    }
  v.Attack += v.Strength
  v.HP = 14 + 4 * v.Constitution
  v.MP = 4 + 3 * v.Intelligence
  v.crit = v.Dexterity * 4
  return v
}
function note(s, message) {
  s.log.unshift(message)
  s.log.length = Math.min(24, s.log.length)
}
function enter(s, depth) {
  const map = maps[depth]
  s.depth = depth
  s.pos = map.indexOf('@')
  s.foes = []
  s.loot = {}
  let chest = 0
  const drops = [
    ['Kite shield', 'Rune band', 'Salt mail'],
    ['Cinder robe', 'Frostbrand'],
    ['Kingsguard', 'Bloodstone'],
  ]
  for (let i = 0; i < map.length; i++) {
    const type = map[i]
    if (monsters[type])
      s.foes.push({ pos: i, type, hp: monsters[type][2], ice: 0, hits: 0 })
    if (type === 'C') s.loot[i] = drops[depth][chest++]
    if (type === '*') s.loot[i] = 'Ember'
  }
  note(
    s,
    'Entered ' +
      floors[depth] +
      '. ' +
      (depth === 2
        ? 'Slay the king and reach the beacon.'
        : 'Find the ember and take the stairs.'),
  )
}
export function fresh() {
  const s = {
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
    seed: 127,
  }
  enter(s, 0)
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
      if (maps[s.depth][next] !== '#' && !seen.has(next)) {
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
      maps[s.depth][
        a + Math.round((dx * i) / n) + width * Math.round((dy * i) / n)
      ] === '#'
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
  const name = monsters[f.type][0]
  f.hp -= damage
  note(s, name + ' takes ' + damage + ' damage.')
  if (f.hp > 0) return
  s.foes.splice(s.foes.indexOf(f), 1)
  const xp = f.type === 'r' ? 5 : 10
  s.xp += xp
  const drop = {
    r: 'Healing flask',
    s: 'War gloves',
    a: 'Wolf boots',
    n: 'Mana tonic',
    w: 'Mana tonic',
    k: 'Bloodstone',
  }[f.type]
  if (!s.loot[f.pos] && maps[s.depth][f.pos] !== '>') s.loot[f.pos] = drop
  note(s, name + ' slain. +' + xp + ' XP.')
  if (s.xp >= 15 * s.level) {
    s.xp -= 15 * s.level++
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
  if (name === 'Ember') s.embers++
  else if (name === 'Healing flask') s.flasks++
  else if (name === 'Mana tonic') s.tonics++
  else s.pack.push(name)
  note(s, 'Recovered ' + name + '.')
}
function enemies(s, v) {
  if (s.poison) {
    s.hp--
    s.poison--
    note(s, 'Venom costs 1 health.')
  }
  for (const f of s.foes) {
    if (f.ice) {
      f.ice--
      continue
    }
    const route = path(
      s,
      f.pos,
      s.pos,
      s.foes.map((o) => o.pos),
    )
    const [name, , , power] = monsters[f.type]
    if (
      route.length === 1 ||
      (f.type === 'n' &&
        route.length <= 4 &&
        route.length &&
        clear(s, f.pos, s.pos))
    ) {
      f.hits++
      if (f.type === 'a') s.poison = 3
      if (f.type === 'w') s.mp = Math.max(0, s.mp - 2)
      const hit = Math.max(
        1,
        power +
          (f.type === 'k' && f.hits % 3 === 0 ? 5 : 0) -
          v.Armour -
          (s.ward ? 4 : 0),
      )
      s.hp -= hit
      note(s, name + ' hits for ' + hit + '.')
    } else if (route.length && route.length <= 5) f.pos = route[0]
  }
  if (s.ward) s.ward--
  if (s.hp <= 0) {
    s.hp = 0
    s.end =
      'You fell in ' +
      floors[s.depth] +
      '. Start a new expedition to try again.'
  }
}
export function act(s, a) {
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
    const slot = items[a]?.[0] ?? a
    const old = s.gear[slot]
    if (old) s.pack.push(old)
    s.gear[slot] = a === slot ? null : s.pack.splice(s.pack.indexOf(a), 1)[0]
    s.hp = Math.min(s.hp, stats(s).HP)
    s.mp = Math.min(s.mp, stats(s).MP)
    return
  }
  const spell = spells.find(([name]) => name === a)
  if (spell) {
    const foes = targets(s, a === 'Hoarfrost' ? 3 : 5)
    if (s.mp < spell[1]) return note(s, 'Insufficient mana.')
    if (!foes.length && ['Fire bolt', 'Hoarfrost'].includes(a))
      return note(s, 'No target in sight and range.')
    if (a === 'Mend' && s.hp === v.HP && !s.poison)
      return note(s, 'Already at full health.')
    s.mp -= spell[1]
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
    s.mp = Math.min(v.MP, s.mp + 1)
    note(s, 'You wait and gather mana.')
  } else {
    if (!dirs.includes(a) || maps[s.depth][s.pos + a] === '#') return
    const f = s.foes.find((f) => f.pos === s.pos + a)
    if (f) {
      s.seed = (1664525 * s.seed + 1013904223) >>> 0
      const crit = s.seed % 100 < v.crit
      if (crit) note(s, 'Critical strike!')
      strike(s, f, v.Attack * (crit ? 2 : 1) - (f.type === 's' ? 2 : 0))
    } else {
      s.pos += a
      collect(s)
      if (maps[s.depth][s.pos] === '>') {
        if (s.embers < Math.min(2, s.depth + 1))
          note(s, 'Find the amber ember first.')
        else if (s.depth < 2) {
          s.turn++
          enter(s, s.depth + 1)
          return
        } else if (s.foes.some((f) => f.type === 'k'))
          note(s, 'The king guards the beacon.')
        else {
          s.turn++
          s.end = 'The beacon burns. The fleet is safe!'
          return
        }
      }
    }
  }
  s.turn++
  enemies(s, stats(s))
}
