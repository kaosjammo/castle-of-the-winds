// A discipline overlays the hero's original calling. Master one and carry its
// passive into a second discipline. No extra state is needed on old heroes.
import { dirs, width, height } from './world.mjs?v=7.0'

const paths = {
  'Blood Knight': [
    'Recover health on kills',
    'Spend blood to strike through a line of foes.',
    'Red harvest',
  ],
  'Plague Doctor': [
    'Deal extra damage to infected foes',
    'Spread fever between neighbours for four turns.',
    'Distil antidote',
  ],
  Stormcaller: [
    'Hit harder on water',
    'Flood bare ground and arc lightning through connected water.',
    'Squall',
  ],
  Necromancer: [
    'Recover mana on kills',
    'Raise fallen enemies within three steps and command the dead.',
    'Bone shield',
  ],
  Chronomancer: [
    'Gain extra armour while warded',
    'Rewind your position, health and wounds. Your echo fights where you stood. The world and spent resources stay changed.',
    'Still time',
  ],
  Berserker: [
    'Gain attack as health falls',
    'Burn health to cleave adjacent enemies.',
    'Last stand',
  ],
  Mimic: [
    'Hit marked enemies harder',
    'Steal powers by slaying marked foes. Choose a stolen power in battle.',
    'Mirror blow',
  ],
  'Merchant King': [
    'Earn extra gold on kills',
    'Hire a company in town. Spend gold to fight at range.',
    'Hazard pay',
  ],
  'Cursed Saint': [
    'Gain damage per worn curse',
    'Swear up to three vows. Each costs one armour and empowers your strikes. Lift vows in town.',
    'Absolution',
  ],
  Beastmaster: [
    'Hit wounded prey harder',
    'Tame beasts at half health or 7 HP within three steps. Breed the first two in town and evolve your leader.',
    'Pack hunt',
  ],
  'Rune smith': [
    'Gain armour with a shield',
    'Lay a trap underfoot. Draw enemies back over the rune.',
    'Detonate runes',
  ],
  'Lantern keeper': [
    'Hit burning foes harder',
    'Brand the nearest foe with fire and recover mana.',
    'Beacon flare',
  ],
}
const powers = [
  'Widow venom',
  'Abbot’s tithe',
  'Three crowns',
  'Winter breath',
  'Breakwater',
  'Cutpurse',
  'Kindle oil',
  'Stolen breath',
  'Blind the watch',
]
// The three gaolers in each sound share a pulse. Its stolen form targets
// the foe whose defence the hero wants to break.
const pulse = [4, 0, 5, 4, 1, 6, 7, 2, 8, 1]
const signatures = {
  'Blood Knight': 'Drain several foes to restore health.',
  'Plague Doctor': 'Purge fever for damage and mend your wounds.',
  Stormcaller: 'Flood the chamber and shock the shallows.',
  Necromancer: 'Sacrifice one risen for stone skin and a second life.',
  Chronomancer: 'Freeze every foe in sight.',
  Berserker: 'Drop to one third health for a crushing blow and a second life.',
  Mimic: 'Turn the nearest attack back on its owner and gain a ward.',
  'Merchant King': 'Pay 5 gold for a volley from the company.',
  'Cursed Saint': 'Turn curses into health and a ward. This lifts your vows.',
  Beastmaster: 'Every beast in your pack attacks.',
  'Rune smith': 'Explode all your runes at once.',
  'Lantern keeper': 'Scorch every foe in sight. Burning foes flee.',
}
// A cross keeps the first parent's frame (reach) and the second's instinct.
const breeds = ['Rat', 'Spider', 'Wolf', 'Slime', 'Dragon', 'Bat', 'Elemental']
const reach = [2, 3, 2, 2, 4, 4, 3]
const traits = ['Fang', 'Venom', 'Pack', 'Moss', 'Ember', 'Leech', 'Rime']
const orders = ['Hunt', 'Guard', 'Cull']
const near = (a, b) =>
  Math.abs((a % width) - (b % width)) +
  Math.abs(Math.floor(a / width) - Math.floor(b / width))
const open = (s, i) => !!s.map[i] && s.map[i] !== '#'
const rank = (d, name = d.name) =>
  1 + Number(d.practice[name] >= 4) + Number(d.practice[name] >= 12)
const trained = (d, name) => d.name === name || d.legacy === name
const curses = (s) =>
  Object.values(s.gear).filter((id) => s.relics[id]?.cursed).length
const water = (s, pos) => s.terrain[pos] === 'water'
const seal = (s) =>
  [s.world, s.depth, Number(!!s.branch), s.voyage?.floor ?? 0].join('.')
const party = (d) => {
  switch (d.name) {
    case 'Necromancer':
      return d.dead
    case 'Merchant King':
      return d.crew
    case 'Beastmaster':
      return d.stable.length ? 1 : 0
    default:
      return 0
  }
}
const beastName = (b) =>
  traits[b.trait] +
  ' ' +
  breeds[b.breed] +
  ' · ' +
  ['young', 'grown', 'elder'][b.stage] +
  ' · reach ' +
  reach[b.breed]
const train = (s, api) => {
  const d = s.discipline
  const old = rank(d)
  d.practice[d.name] = Math.min(12, (d.practice[d.name] || 0) + 1)
  if (rank(d) !== old)
    api.note(
      s,
      d.name +
        (old === 1
          ? ' learnt ' + paths[d.name][2] + '.'
          : ' mastered. Carry this gift into another path in town.'),
    )
}

function begin(name) {
  return {
    name,
    practice: {},
    legacy: '',
    order: 'Hunt',
    dead: 0,
    crew: 0,
    stable: [],
    powers: [],
    vows: 0,
    frames: [],
    echo: null,
    ready: 0,
  }
}

export function disciplineStatus(s) {
  const d = s.discipline
  if (!d)
    return 'Choose an advanced discipline in town. Keep your calling and change disciplines freely in town.'
  const [passive, hint, skill] = paths[d.name]
  const r = rank(d)
  const text = [
    d.name + ' · rank ' + r + '/3',
    passive + '. ' + hint,
    r === 3
      ? 'Mastered.'
      : (d.practice[d.name] || 0) +
        '/' +
        (r === 1
          ? '4 victories to unlock ' + skill + '.'
          : '12 victories to master this gift.'),
  ]
  if (r >= 2) text.push(skill + ' · ' + signatures[d.name])
  if (d.legacy) text.push('Legacy · ' + paths[d.legacy][0] + '.')
  if (d.name === 'Necromancer') text.push(d.dead + '/' + (2 + r) + ' risen.')
  if (d.name === 'Merchant King')
    text.push(d.crew + '/' + (1 + r) + ' mercenaries.')
  if (d.name === 'Cursed Saint')
    text.push(curses(s) + ' worn curses and ' + d.vows + ' vows.')
  if (d.name === 'Beastmaster' && d.stable.length)
    text.push(
      'Leader · ' +
        beastName(d.stable[0]) +
        '. ' +
        d.stable[0].wins +
        ' victories.',
    )
  if (party(d))
    text.push(
      d.order +
        ' · ' +
        {
          Hunt: 'attack the nearest foe',
          Cull: 'finish the weakest foe',
          Guard: 'protect you instead of attacking',
        }[d.order] +
        '.',
    )
  return text.join(' ')
}

// Capture only personal history. Keep the provisional frame outside the save
// until the engine confirms that this action actually spent a turn.
const pending = new WeakMap()
export function beforeAction(s) {
  const d = s.discipline
  if (d?.name !== 'Chronomancer' || s.end) return
  pending.delete(s)
  if (s.town) {
    d.frames = []
    d.echo = null
    return
  }
  const { pos, hp, poison, injury, turn } = s
  pending.set(s, { pos, hp, poison, injury, turn, seal: seal(s) })
}
function canReturn(s, frame) {
  return (
    frame.seal === seal(s) &&
    open(s, frame.pos) &&
    !s.foes.some((f) => f.pos === frame.pos) &&
    frame.turn < s.turn
  )
}
export function echoPosition(s) {
  const e = s.discipline?.echo
  return !s.town && e && e.seal === seal(s) && open(s, e.pos) ? e.pos : null
}

function townOptions(s, d) {
  const rows = []
  if (d) {
    if (d.name === 'Merchant King')
      rows.push([
        'Hire',
        'Recruit a mercenary · 15 gold',
        s.gold < 15 || d.crew >= 1 + rank(d),
      ])
    if (d.name === 'Cursed Saint' && d.vows)
      rows.push(['Release', 'Lift all vows'])
    if (d.name === 'Beastmaster') {
      const [b, mate] = d.stable
      if (b) {
        if (b.stage < 2)
          rows.push([
            'Evolve',
            'Evolve leader · 2 herbs and 3 victories',
            s.herbs < 2 || b.wins < 3,
          ])
        rows.push([
          'Breed',
          'Breed first pair · 4 herbs',
          !mate || s.herbs < 4 || d.stable.length >= 4,
        ])
        if (d.stable.length === 4)
          rows.push(['Wild', 'Free last beast · ' + beastName(d.stable[3])])
        d.stable.forEach((beast, i) =>
          rows.push(['Lead' + i, 'Lead with ' + beastName(beast), !i]),
        )
      }
    }
    for (const name of Object.keys(paths)) {
      if (name !== d.name && rank(d, name) === 3)
        rows.push(['Keep:' + name, 'Carry gift · ' + name, d.legacy === name])
    }
    if (d.legacy) rows.push(['Forget', 'Set aside carried gift'])
  }
  for (const [name, [gift]] of Object.entries(paths))
    if (name !== d?.name) rows.push(['Learn:' + name, name + ' · ' + gift])
  return rows
}

function fieldOptions(s, d) {
  if (!d) return []
  const r = rank(d)
  const rows = []
  function spell(id, label, cost, blocked = false) {
    rows.push([id, label + ' · ' + cost + ' MP', blocked || s.mp < cost])
  }
  switch (d.name) {
    case 'Blood Knight':
      rows.push(['Blood', 'Blood lance · 4 HP', s.hp <= 4])
      break
    case 'Plague Doctor':
      spell('Fever', 'Seed fever', 3)
      break
    case 'Stormcaller':
      spell('Flood', 'Flood the ground', 3)
      spell('Arc', 'Fork lightning', 4)
      break
    case 'Necromancer':
      spell(
        'Raise',
        'Raise a corpse',
        3,
        d.dead >= 2 + r || !s.corpses.some((c) => near(c.pos, s.pos) <= 3),
      )
      break
    case 'Chronomancer':
      for (let i = 0; i < r; i++) {
        const f = d.frames[i]
        if (i && !f) continue
        spell(
          'Rewind' + i,
          'Rewind ' +
            (i + 1) +
            (i ? ' turns' : ' turn') +
            (f ? ' · ' + f.hp + ' HP' : ''),
          5,
          !f || !canReturn(s, f) || !!echoPosition(s),
        )
      }
      break
    case 'Berserker':
      rows.push(['Cleave', 'Cleave · 2 HP', s.hp <= 2])
      break
    case 'Mimic':
      spell('Copy', 'Copy the nearest attack', 3)
      for (const id of d.powers) spell('Stolen' + id, powers[id], 5)
      break
    case 'Merchant King':
      rows.push(['Volley', 'Hire a marksman · 3 gold', s.gold < 3])
      break
    case 'Cursed Saint':
      rows.push(['Vow', 'Swear a vow · 3 HP', d.vows >= 3 || s.hp <= 3])
      spell('Judgement', 'Pass judgement', 4)
      break
    case 'Beastmaster':
      spell('Snare', 'Tame wounded beast', 3, d.stable.length >= 4)
      break
    case 'Rune smith':
      spell('Rune', 'Inscribe a rune', 3, !!s.glyphs[s.pos])
      break
    case 'Lantern keeper':
      rows.push(['Brand', 'Brand a foe · 2 HP', s.hp <= 2])
      break
  }
  if (r >= 2) {
    const wait = d.ready - s.turn
    const paid = d.name === 'Merchant King'
    spell(
      'Master',
      paths[d.name][2] +
        (paid ? ' · 5 gold' : '') +
        (wait > 0 ? ' · ready in ' + wait : ''),
      6,
      wait > 0 || (paid && s.gold < 5),
    )
  }
  if (party(d))
    for (const order of orders)
      rows.push(['Order:' + order, order, order === d.order])
  return rows
}
export function disciplineOptions(s) {
  if (s.end || s.daily || s.custom) return []
  const rows = s.town
    ? townOptions(s, s.discipline)
    : fieldOptions(s, s.discipline)
  return rows.map(([id, title, disabled = false]) => [
    'Path:' + id,
    title,
    disabled,
  ])
}

function townAction(s, id, api) {
  const [, choice] = id.split(':')
  if (id.startsWith('Learn:')) {
    const d = (s.discipline ??= begin(choice))
    d.name = choice
    if (d.legacy === choice) d.legacy = ''
    d.frames = []
    d.echo = null
    api.note(s, 'You take the path of the ' + choice + '.')
    return
  }
  const d = s.discipline
  const [b, mate] = d.stable
  if (id.startsWith('Lead'))
    d.stable.unshift(...d.stable.splice(Number(id.at(-1)), 1))
  if (id.startsWith('Keep:')) d.legacy = choice
  if (id === 'Forget') d.legacy = ''
  if (id === 'Hire') {
    s.gold -= 15
    d.crew++
  }
  if (id === 'Release') d.vows = 0
  if (id === 'Evolve') {
    s.herbs -= 2
    b.wins -= 3
    b.stage++
    api.note(s, 'Your companion has grown into a ' + beastName(b) + '.')
  }
  if (id === 'Breed') {
    s.herbs -= 4
    // Body and hunting instinct pass down independently.
    d.stable.unshift({ breed: b.breed, trait: mate.trait, stage: 0, wins: 0 })
    api.note(s, 'A ' + beastName(d.stable[0]) + ' joins your pack.')
  }
  if (id === 'Wild') d.stable.pop()
}

export function enhance(s, v) {
  const d = s.discipline
  if (!d) return
  if (trained(d, 'Chronomancer') && s.ward) v.Armour += 2
  if (trained(d, 'Rune smith') && s.gear.Shield)
    v.Armour += rank(d, 'Rune smith')
  if (trained(d, 'Berserker') && s.hp > 0)
    v.Attack += Math.floor(
      (Math.max(0, v.HP - s.hp) * (2 + rank(d, 'Berserker'))) / 10,
    )
  if (d.name === 'Cursed Saint') v.Armour -= d.vows
  if (d.order === 'Guard') v.Armour += party(d) + Number(party(d) > 0)
}
export function onHit(s, f, damage) {
  const d = s.discipline
  if (!d) return damage
  if (trained(d, 'Stormcaller') && (water(s, f.pos) || water(s, s.pos)))
    damage += 2 + rank(d, 'Stormcaller')
  if (trained(d, 'Mimic') && f.mark) damage += 2 * rank(d, 'Mimic')
  if (trained(d, 'Cursed Saint'))
    damage +=
      (curses(s) + (d.name === 'Cursed Saint' ? d.vows : 0)) *
      rank(d, 'Cursed Saint')
  if (trained(d, 'Lantern keeper') && f.burn)
    damage += 2 + rank(d, 'Lantern keeper')
  if (trained(d, 'Plague Doctor') && f.fever) damage += rank(d, 'Plague Doctor')
  if (trained(d, 'Beastmaster') && f.hp * 2 <= f.max)
    damage += 2 * rank(d, 'Beastmaster')
  return damage
}
export function onKill(s, f, api) {
  const d = s.discipline
  if (!d) return
  train(s, api)
  if (trained(d, 'Blood Knight') && s.hp > 0)
    s.hp = Math.min(api.stats(s).HP, s.hp + 2 + rank(d, 'Blood Knight'))
  if (trained(d, 'Necromancer'))
    s.mp = Math.min(api.stats(s).MP, s.mp + rank(d, 'Necromancer'))
  if (trained(d, 'Merchant King')) s.gold += rank(d, 'Merchant King') + 2
  if (d.name === 'Beastmaster' && d.stable.length) {
    const b = d.stable[0]
    b.wins = Math.min(6, b.wins + 1)
  }
  if (d.name === 'Mimic' && f.mark) {
    const power =
      { v: 0, h: 1, k: 2, a: 0, w: 1, s: 2 }[f.type] ??
      pulse[Math.floor(Number(f.type.slice(4)) / 3)] ??
      3
    if (!d.powers.includes(power)) {
      d.powers.push(power)
      api.note(s, 'Stolen power · ' + powers[power] + '.')
    }
  }
}

function flood(s, radius) {
  const basin = new Set([s.pos])
  for (const i of basin) {
    if (!s.terrain[i]) s.terrain[i] = 'water'
    for (const step of dirs) {
      const pos = i + step
      if (
        open(s, pos) &&
        near(pos, s.pos) <= radius &&
        (!s.terrain[pos] || water(s, pos))
      )
        basin.add(pos)
    }
  }
}
function arc(s, foes, api, power) {
  const pool = new Set()
  for (const pos of [s.pos, ...foes.map((f) => f.pos)])
    if (water(s, pos)) pool.add(pos)
  for (const pos of pool)
    for (const dir of dirs) if (water(s, pos + dir)) pool.add(pos + dir)
  for (const foe of [...s.foes])
    if (foes.includes(foe) || pool.has(foe.pos)) api.strike(s, foe, power)
}
const inReach = (s, target, radius, api, from = s.pos) => {
  if (from === target) return true
  if (near(from, target) > radius) return false
  const steps = api.path(s, from, target).length
  return steps > 0 && steps <= radius
}
function tameable(f, api) {
  if (
    f.mark ||
    f.ghost ||
    f.inherited ||
    f.rivalName ||
    f.retainer ||
    f.raid !== undefined ||
    f.captor !== undefined ||
    f.omen ||
    f.pursuer ||
    f.boss ||
    f.elite
  )
    return -1
  if (f.type === 'r') return 0
  if (f.type === 'a') return 1
  return { 0: 2, 3: 3, 6: 4, 10: 5, 11: 6 }[api.monsters[f.type][5]] ?? -1
}

function special(s, api, targets, r) {
  const d = s.discipline
  const v = api.stats(s)
  const [first] = targets
  const hit = (f, n) => api.strike(s, f, n)
  const fail = 'No foe in sight and range.'
  switch (d.name) {
    case 'Blood Knight':
      if (!first) return fail
      for (const f of targets.slice(0, r + 1)) {
        s.hp = Math.min(v.HP, s.hp + Math.min(f.hp, 3))
        hit(f, 3 * r + v.Strength)
      }
      break
    case 'Plague Doctor': {
      const sick = s.foes.filter((f) => f.fever)
      if (!sick.length && !s.poison && !s.injury)
        return 'Infect a foe or suffer a wound first.'
      s.poison = s.injury = 0
      s.hp = Math.min(v.HP, s.hp + 5 + sick.length * r)
      for (const f of sick) {
        delete f.fever
        hit(f, v.Intelligence + 4 * r)
      }
      break
    }
    case 'Stormcaller':
      if (!first) return fail
      flood(s, r + 1)
      arc(s, targets.slice(0, r), api, v.Intelligence + r * 3)
      break
    case 'Necromancer':
      if (!d.dead) return 'Raise a corpse before binding bone.'
      d.dead--
      s.stone = Math.max(s.stone, 2 + r)
      s.effects.revive = Math.max(s.effects.revive || 0, r * 4)
      break
    case 'Chronomancer':
      if (!first) return fail
      for (const f of targets) f.ice = Math.max(f.ice, r)
      break
    case 'Berserker':
      if (!first) return fail
      s.effects.revive = Math.max(s.effects.revive || 0, 2 * r)
      s.hp = Math.min(s.hp, Math.ceil(v.HP / 3))
      hit(first, api.stats(s).Attack * 2)
      break
    case 'Mimic':
      if (!first) return fail
      s.ward = Math.max(s.ward, 3)
      hit(first, api.monsters[first.type][3] * (r + 1))
      break
    case 'Merchant King':
      if (!first || !d.crew)
        return 'Bring a hired company into sight of an enemy.'
      if (s.gold < 5) return 'Your company asks for 5 gold.'
      s.gold -= 5
      for (const f of targets.slice(0, d.crew + 1)) hit(f, 4 + d.crew * r)
      break
    case 'Cursed Saint': {
      const burden = curses(s) + d.vows
      if (!burden) return 'Wear a curse or swear a vow first.'
      s.hp = Math.min(v.HP, s.hp + burden * 5)
      s.ward = Math.max(s.ward, 2 + burden)
      d.vows = 0
      break
    }
    case 'Beastmaster':
      if (!first || !d.stable.length)
        return 'Bring a beast within sight of an enemy.'
      for (const b of d.stable) {
        const prey = targets.find((f) => s.foes.includes(f))
        if (prey) bite(s, b, prey, api)
      }
      break
    case 'Rune smith': {
      const runes = Object.keys(s.glyphs).map(Number)
      if (!runes.length) return 'Inscribe a rune first.'
      for (const pos of runes) {
        for (const f of [...s.foes])
          if (inReach(s, f.pos, r, api, pos)) hit(f, s.glyphs[pos])
        delete s.glyphs[pos]
      }
      break
    }
    case 'Lantern keeper':
      if (!first) return fail
      for (const f of targets) {
        const flaring = f.burn > 0
        f.burn = 3
        if (flaring) f.fear = r
        hit(f, v.Intelligence + (flaring ? 5 * r : r))
      }
      break
  }
}

// Resolve eligibility before spending resources. The same list guards stale
// controller events, direct actions and the visible controls.
export function disciplineAction(s, action, api) {
  if (typeof action !== 'string' || !action.startsWith('Path:')) return false
  const option = disciplineOptions(s).find(([a]) => a === action)
  if (!option || option[2]) return 'free'
  const id = action.slice(5)
  if (s.town) {
    townAction(s, id, api)
    return 'free'
  }
  const d = s.discipline
  const r = rank(d)
  if (id.startsWith('Order:')) {
    d.order = id.slice(6)
    return 'free'
  }
  if (id.startsWith('Rewind')) {
    const frame = d.frames[Number(id.at(-1))]
    d.echo = { pos: s.pos, seal: seal(s), life: r + 1 }
    s.pos = frame.pos
    s.hp = Math.min(api.stats(s).HP, frame.hp)
    s.poison = frame.poison
    s.injury = frame.injury
    s.mp -= 5
    d.frames = []
    pending.delete(s)
    api.note(s, 'You retrace your steps. Your echo stands watch.')
    return 'free'
  }
  const fail = (text) => {
    api.note(s, text)
    return 'free'
  }
  const foes = api.targets(s, 5)
  const [first] = foes
  const v = api.stats(s)
  const empty = 'No foe in sight and range.'
  const hit = (f, n) => api.strike(s, f, n)
  switch (id) {
    case 'Blood': {
      if (!first) return fail(empty)
      s.hp -= 4
      const dx = (first.pos % width) - (s.pos % width)
      const dy = Math.floor(first.pos / width) - Math.floor(s.pos / width)
      for (const f of foes) {
        const x = (f.pos % width) - (s.pos % width)
        const y = Math.floor(f.pos / width) - Math.floor(s.pos / width)
        if (dx * y === dy * x && x * dx + y * dy > 0) hit(f, v.Attack + 5 * r)
      }
      break
    }
    case 'Fever':
      if (!first) return fail(empty)
      s.mp -= 3
      first.fever = 4
      break
    case 'Flood':
      s.mp -= 3
      flood(s, r + 1)
      break
    case 'Arc':
      if (!first) return fail(empty)
      s.mp -= 4
      arc(s, [first], api, v.Intelligence + 3 * r)
      break
    case 'Raise': {
      const i = s.corpses.findIndex((c) => inReach(s, c.pos, 3, api))
      if (i < 0) return fail('Stand within three steps of a corpse.')
      s.mp -= 3
      s.corpses.splice(i, 1)
      d.dead++
      break
    }
    case 'Cleave':
      if (!first || near(s.pos, first.pos) > 1)
        return fail('Close to melee range first.')
      s.hp -= 2
      for (const f of foes)
        if (near(s.pos, f.pos) === 1) hit(f, v.Attack + r * 3)
      break
    case 'Copy':
      if (!first) return fail(empty)
      s.mp -= 3
      hit(first, api.monsters[first.type][3] + v.Intelligence + 2 * r)
      break
    case 'Stolen0':
    case 'Stolen1':
    case 'Stolen2':
    case 'Stolen3':
    case 'Stolen4':
    case 'Stolen5':
    case 'Stolen6':
    case 'Stolen7':
    case 'Stolen8':
      if (!first) return fail(empty)
      s.mp -= 5
      if (id === 'Stolen0') for (const f of foes) f.fever = 4
      if (id === 'Stolen1') {
        s.mp = Math.min(v.MP, s.mp + 2 * r)
        hit(first, v.Intelligence + 6)
      }
      if (id === 'Stolen2') {
        for (let i = 0; i < 3 && s.foes.includes(first); i++)
          hit(first, 3 + 2 * r)
      }
      if (id === 'Stolen3') for (const f of foes) f.ice = r + 1
      if (id === 'Stolen4') {
        first.ice = Math.max(1, first.ice)
        hit(first, 7 + 3 * r)
      }
      if (id === 'Stolen5') {
        if (!first.pilfered) {
          first.pilfered = true
          s.gold += 3
        }
        hit(first, v.Dexterity + 2 * r)
      }
      if (id === 'Stolen6') {
        for (const f of foes) {
          if (s.terrain[f.pos] === 'oil') {
            delete s.terrain[f.pos]
            hit(f, 10 + 4 * r)
          }
          f.burn = 4
        }
      }
      if (id === 'Stolen7') {
        s.hp = Math.min(v.HP, s.hp + Math.min(6, first.hp))
        hit(first, 6 + r)
      }
      if (id === 'Stolen8') {
        s.effects.hide = r + 1
        first.fear = r + 2
      }
      break
    case 'Volley':
      if (!first) return fail(empty)
      s.gold -= 3
      hit(first, 9 + 3 * r + d.crew)
      break
    case 'Vow':
      s.hp -= 3
      d.vows++
      break
    case 'Judgement':
      if (!first) return fail(empty)
      s.mp -= 4
      for (const f of foes.slice(0, 1 + curses(s) + d.vows))
        hit(f, v.Intelligence + 4 * r)
      break
    case 'Snare': {
      const prey = foes.find(
        (f) =>
          tameable(f, api) >= 0 &&
          near(s.pos, f.pos) <= 3 &&
          (f.hp * 2 <= f.max || f.hp <= 7),
      )
      if (!prey)
        return fail(
          'Find a wild beast within three steps at half health or 7 HP.',
        )
      const breed = tameable(prey, api)
      d.stable.unshift({ breed, trait: breed, stage: 0, wins: 0 })
      s.foes.splice(s.foes.indexOf(prey), 1)
      s.mp -= 3
      train(s, api)
      api.note(s, api.monsters[prey.type][0] + ' joins the pack.')
      break
    }
    case 'Rune':
      s.mp -= 3
      s.glyphs[s.pos] = v.Intelligence + 10 * r
      break
    case 'Brand':
      if (!first) return fail(empty)
      s.hp -= 2
      s.mp = Math.min(v.MP, s.mp + 2 * r)
      first.burn = 4
      hit(first, v.Intelligence + 3)
      break
    case 'Master': {
      const reason = special(s, api, foes, r)
      if (reason) return fail(reason)
      s.mp -= 6
      d.ready = s.turn + 5
      break
    }
    default:
      return 'free'
  }
  api.note(s, option[1].split(' · ')[0] + '.')
  return 'turn'
}

function bite(s, b, f, api) {
  let damage = 2 + b.stage * 2 + rank(s.discipline)
  switch (traits[b.trait]) {
    case 'Fang':
      damage += 2
      break
    case 'Venom':
      f.fever = 3
      break
    case 'Pack':
      damage += s.discipline.stable.length
      break
    case 'Moss':
      s.ward = Math.max(s.ward, 2)
      break
    case 'Ember':
      f.burn = 3
      break
    case 'Leech':
      s.hp = Math.min(api.stats(s).HP, s.hp + 1)
      break
    case 'Rime':
      if (s.turn % 3 === 0) f.ice = 1
      break
  }
  api.strike(s, f, damage)
}

export function onTurn(s, api) {
  const d = s.discipline
  if (!d || s.hp <= 0) return
  // Newly infected neighbours start ticking next turn, never recursively.
  const sick = s.foes.filter((f) => f.fever)
  for (const f of sick) {
    if (!s.foes.includes(f)) continue
    for (const other of s.foes)
      if (!sick.includes(other) && near(f.pos, other.pos) === 1) other.fever = 3
    api.strike(s, f, 2 + Number(d.name === 'Plague Doctor'))
    if (--f.fever === 0) delete f.fever
  }
  if (d.name === 'Chronomancer') {
    const frame = pending.get(s)
    if (frame && frame.turn + 1 === s.turn && frame.seal === seal(s)) {
      d.frames = [
        frame,
        ...d.frames.filter((f) => f.seal === frame.seal),
      ].slice(0, rank(d))
    }
    pending.delete(s)
    if (d.echo) {
      const pos = echoPosition(s)
      const foe =
        pos !== null && s.foes.find((f) => inReach(s, f.pos, 2, api, pos))
      if (foe) api.strike(s, foe, 4 + rank(d) * 2)
      if (pos === null || --d.echo.life === 0) d.echo = null
    }
  }
  if (!party(d) || d.order === 'Guard') return
  const range =
    d.name === 'Merchant King'
      ? 4
      : d.name === 'Beastmaster'
        ? reach[d.stable[0].breed]
        : 2
  const targets = api.targets(s, range)
  if (d.order === 'Cull') targets.sort((a, b) => a.hp - b.hp)
  for (let i = 0; i < party(d); i++) {
    const f = targets.find((target) => s.foes.includes(target))
    if (!f) break
    if (d.name === 'Beastmaster') bite(s, d.stable[0], f, api)
    else api.strike(s, f, 1 + rank(d))
  }
}

export function validDiscipline(s) {
  const d = s.discipline
  const int = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max
  const object = (x) => !!x && typeof x === 'object' && !Array.isArray(x)
  const path = (name) => typeof name === 'string' && Object.hasOwn(paths, name)
  const bounded = (list, max, check) =>
    Array.isArray(list) && list.length <= max && list.every(check)
  const located = (f) =>
    object(f) &&
    int(f.pos, width + 1, width * (height - 1) - 2) &&
    f.pos % width > 0 &&
    f.pos % width < width - 1 &&
    typeof f.seal === 'string' &&
    /^\d{1,13}\.\d{1,2}\.[01]\.\d{1,13}$/.test(f.seal)
  for (const floor of [s, ...Object.values(s.visited || {}), s.branch]) {
    if (
      floor &&
      (!Array.isArray(floor.foes) ||
        floor.foes.some((f) => f?.fever !== undefined && !int(f.fever, 1, 4)))
    )
      return false
  }
  if (d === undefined) return true
  return (
    object(d) &&
    path(d.name) &&
    object(d.practice) &&
    Object.entries(d.practice).every(
      ([name, n]) => path(name) && int(n, 0, 12),
    ) &&
    (d.legacy === '' ||
      (path(d.legacy) && d.legacy !== d.name && rank(d, d.legacy) === 3)) &&
    orders.includes(d.order) &&
    int(d.dead, 0, 5) &&
    int(d.crew, 0, 4) &&
    int(d.vows, 0, 3) &&
    int(d.ready, 0, s.turn + 5) &&
    bounded(d.powers, powers.length, (n) => int(n, 0, powers.length - 1)) &&
    new Set(d.powers).size === d.powers.length &&
    bounded(
      d.stable,
      4,
      (b) =>
        object(b) &&
        int(b.breed, 0, breeds.length - 1) &&
        int(b.trait, 0, traits.length - 1) &&
        int(b.wins, 0, 6) &&
        int(b.stage, 0, 2),
    ) &&
    (d.echo === null ||
      (d.name === 'Chronomancer' &&
        located(d.echo) &&
        int(d.echo.life, 1, 4))) &&
    bounded(
      d.frames,
      d.name === 'Chronomancer' ? rank(d) : 0,
      (f) =>
        located(f) &&
        int(f.hp, 1, 1e12) &&
        int(f.turn, 0, s.turn - 1) &&
        int(f.poison, 0, 1e12) &&
        int(f.injury, 0, 1e12),
    )
  )
}
