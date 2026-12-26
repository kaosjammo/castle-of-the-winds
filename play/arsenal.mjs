// The forge and the dungeon draw from the same catalogue. IDs are names, as
// with the original gear, so no save migration or new inventory type is needed.
import { cast, distance } from './adventure.mjs?v=7.0'
import { random } from './world.mjs?v=7.0'
import { beasts } from './codex.mjs?v=7.0'

export function followThrough(s, m, foes, api) {
  if (!m.rider) return
  // Never retarget a banishment or a curse when the first blow killed its
  // victim. Self effects still apply on a killing blow.
  const living = foes.slice(0, m.count).filter((f) => s.foes.includes(f))
  cast(s, m.rider, living, api.stats(s), api.strike, api.path, api.note)
}

const near = (s, f) => distance(s.pos, f.pos) === 1
const cold = (s, f) => f.ice || s.terrain[f.pos] === 'ice'
const allied = (a, b) => a !== b && a.faction === b.faction
const wear = (s, key, turns) => {
  s.effects[key] = Math.max(s.effects[key] || 0, turns)
}

// Each ordinary piece bears one sign. Each legendary piece bears the native
// sign of its slot plus a second power. Effects must not invoke strike again.
const signs = [
  {
    name: 'Flint',
    text: '+3 against unhurt foes',
    hit: (s, f) => (f.hp === f.max ? 3 : 0),
  },
  {
    name: 'Reeds',
    text: '+2 armour while standing in water',
    stat: (s, v) => {
      if (s.terrain[s.pos] === 'water') v.Armour += 2
    },
  },
  {
    name: 'Bells',
    text: '+2 armour while warded',
    stat: (s, v) => {
      if (s.ward) v.Armour += 2
    },
  },
  {
    name: 'Thorns',
    text: '+3 attack while poisoned',
    stat: (s, v) => {
      if (s.poison) v.Attack += 3
    },
  },
  {
    name: 'Embers',
    text: '+3 against burning foes',
    hit: (s, f) => (f.burn ? 3 : 0),
  },
  {
    name: 'Rooks',
    text: '+2 against distant foes',
    hit: (s, f) => (!near(s, f) ? 2 : 0),
  },
  {
    name: 'Salt',
    text: '+3 against frozen foes',
    hit: (s, f) => (cold(s, f) ? 3 : 0),
  },
  {
    name: 'Tides',
    text: '+1 MP on a kill',
    kill: (s, f, v) => {
      s.mp = Math.min(v.MP, s.mp + 1)
    },
  },
  {
    name: 'Bones',
    text: '+2 HP on a kill',
    kill: (s, f, v) => {
      if (s.hp > 0) s.hp = Math.min(v.HP, s.hp + 2)
    },
  },
  {
    name: 'Sails',
    text: '+3 against marked foes',
    hit: (s, f) => (f.mark ? 3 : 0),
  },
]
const legends = [
  {
    name: 'the Red Wake',
    text: 'Kills set a 16 damage glyph beneath you',
    kill: (s) => {
      s.glyphs[s.pos] = Math.max(16, s.glyphs[s.pos] || 0)
    },
  },
  {
    name: 'the Keel',
    text: 'Kills call a revenant for four turns',
    kill: (s) => wear(s, 'summon', 5),
  },
  {
    name: 'the Viper',
    text: 'Purge venom and recover 2 HP per dose',
    turn: (s, v) => {
      if (s.poison && s.hp > 0) {
        s.hp = Math.min(v.HP, s.hp + 2 * s.poison)
        s.poison = 0
      }
    },
  },
  {
    name: 'the Last Light',
    text: 'Slay a marked foe to earn one revival at 18 HP',
    kill: (s, f) => {
      if (f.mark) wear(s, 'revive', 18)
    },
  },
  {
    name: 'the Wolf Moon',
    text: 'Kills panic adjacent foes for two turns',
    kill: (s, f) => {
      for (const other of s.foes)
        if (distance(f.pos, other.pos) === 1)
          other.fear = Math.max(2, other.fear || 0)
    },
  },
  {
    name: 'the First Snow',
    text: 'Freeze unhurt foes on impact',
    impact: (s, f) => {
      if (f.hp === f.max) f.ice = Math.max(f.ice || 0, 2)
    },
  },
  {
    name: 'the Candle',
    text: 'Wounded foes ignite on hits of 5 or more',
    impact: (s, f, damage) => {
      if (f.hp < f.max && damage >= 5) f.burn = Math.max(f.burn || 0, 4)
    },
  },
  {
    name: 'the Gate',
    text: 'Kills grant stone skin for two turns',
    kill: (s) => {
      s.stone = Math.max(3, s.stone)
    },
  },
  {
    name: 'the Gallows',
    text: 'Execute unmarked foes at one fifth health',
    impact: (s, f) => {
      if (!f.mark && f.hp * 5 <= f.max) return f.hp
    },
  },
  {
    name: 'the Hollow',
    text: 'Kills conceal you for one turn',
    kill: (s) => wear(s, 'hide', 2),
  },
  {
    name: 'the Shroud',
    text: 'At half health, gain armour equal to your missing mana divided by four',
    stat: (s, v) => {
      if (2 * s.hp <= v.HP) v.Armour += Math.floor(Math.max(0, v.MP - s.mp) / 4)
    },
  },
  {
    name: 'the Leviathan',
    text: 'Kills turn bare ground under the victim to water',
    kill: (s, f) => {
      if (!s.terrain[f.pos] && s.map[f.pos] === '.') s.terrain[f.pos] = 'water'
    },
  },
  {
    name: 'the Compass',
    text: 'Kills reveal traps and grant true sight for eight turns',
    kill: (s) => {
      s.charted = [...new Set([...s.charted, ...s.traps])]
      wear(s, 'sight', 9)
    },
  },
]
// Slot, noun, primary attribute, increment per grade, atlas tile.
const slots = [
  ['Weapon', 'glaive', 'Attack', 3, 9],
  ['Shield', 'buckler', 'Armour', 1, 2],
  ['Body', 'mail', 'Armour', 1, 3],
  ['Head', 'circlet', 'Intelligence', 1, 4],
  ['Hands', 'gauntlets', 'Strength', 1, 8],
  ['Feet', 'greaves', 'Dexterity', 1, 6],
  ['Neck', 'torc', 'Constitution', 1, 7],
  ['Ring', 'signet', 'Intelligence', 1, 5],
]
const metals = [
  'Copper',
  'Bronze',
  'Silver',
  'Blacksteel',
  'Star iron',
  'Legendary',
]
const gradeCount = metals.length - 1
const recipes = new Map()
const stock = Array.from({ length: metals.length }, () => [])
export const newItems = {}

function recipeId(slot, grade, sign) {
  const noun = slots[slot][1]
  if (grade === gradeCount)
    return noun[0].toUpperCase() + noun.slice(1) + ' of ' + legends[sign].name
  return metals[grade] + ' ' + noun + ' of ' + signs[sign].name
}
for (const [slot, [place, , stat, increment, icon]] of slots.entries()) {
  for (let grade = 0; grade < metals.length; grade++) {
    const legendary = grade === gradeCount
    for (const [sign, power] of (legendary ? legends : signs).entries()) {
      const id = recipeId(slot, grade, sign)
      const effects = legendary ? [signs[slot], power] : [power]
      newItems[id] = [place, stat, (grade + 1) * increment, icon]
      stock[grade].push(id)
      recipes.set(id, { effects, legendary })
    }
  }
}

export function gearInfo(id) {
  const recipe = recipes.get(id)
  if (!recipe) return ''
  return (
    (recipe.legendary ? 'Legendary · ' : '') +
    recipe.effects.map((e) => e.text).join(' · ')
  )
}

// The same sign can stack on several pieces. Repeated legendary powers fire
// once, so a complete set cannot repeatedly drink poison in a single turn.
function equipped(s) {
  const active = []
  for (const id of Object.values(s.gear)) {
    const recipe = recipes.get(s.relics[id]?.name ?? id)
    if (!recipe) continue
    active.push(recipe.effects[0])
    if (recipe.legendary && !active.includes(recipe.effects[1]))
      active.push(recipe.effects[1])
  }
  return active
}

export function enhance(s, v) {
  for (const effect of equipped(s)) effect.stat?.(s, v)
}

export function onHit(s, f, damage) {
  const powers = equipped(s)
  for (const effect of powers) damage += effect.hit?.(s, f) ?? 0
  switch (beasts[f.type]?.[6]) {
    case 5:
      if (f.hp === f.max) damage -= 5
      break
    case 7:
      if (s.terrain[f.pos] === 'water') damage = Math.ceil(damage / 2)
      break
    case 8:
      if (near(s, f)) s.poison = Math.max(s.poison, 2)
      break
    case 9:
      if (2 * f.hp >= f.max && 2 * (f.hp - damage) < f.max) f.fear = 2
      break
    case 13:
      if (cold(s, f)) damage += 6
      break
    case 14:
      if (s.foes.some((o) => allied(o, f) && distance(o.pos, f.pos) === 1))
        damage -= 3
      break
    case 16:
      if (!near(s, f)) s.mp = Math.max(0, s.mp - 1)
      break
  }
  for (const effect of powers) damage = effect.impact?.(s, f, damage) ?? damage
  return Math.max(1, damage)
}

export function onKill(s, f, api) {
  const powers = equipped(s)
  if (!powers.length) return
  const v = api.stats(s)
  for (const effect of powers) effect.kill?.(s, f, v)
}

export function onTurn(s, api) {
  const v = api.stats(s)
  for (const effect of equipped(s)) effect.turn?.(s, v)
  for (const f of s.foes) {
    const strain = beasts[f.type]?.[6]
    if (strain === 13) f.burn = 0
    if (!strain || strain < 5 || f.ice || s.effects.hide) continue
    if (strain === 6 && s.turn % 3 === 0) {
      const friend = s.foes.find(
        (o) => allied(o, f) && o.hp < o.max && distance(f.pos, o.pos) <= 2,
      )
      if (friend) friend.hp = Math.min(friend.max, friend.hp + 3)
    }
    if (strain === 10 && f.hp < f.max) {
      const meal = s.corpses.findIndex((c) => distance(f.pos, c.pos) <= 1)
      if (meal >= 0) {
        s.corpses.splice(meal, 1)
        f.hp = Math.min(f.max, f.hp + 7)
      }
    }
    if (strain === 11 && s.ward > 0 && near(s, f)) s.ward--
    if (
      strain === 12 &&
      s.turn % 2 === 0 &&
      near(s, f) &&
      s.hp > 1 &&
      s.hp < v.HP
    ) {
      s.hp--
      f.hp = Math.min(f.max, f.hp + 1)
    }
    if (strain === 15 && s.effects.summon > 0 && distance(s.pos, f.pos) <= 2)
      s.effects.summon--
  }
}

export function onFloor(s, api) {
  const mayhem = s.mode === 'Mayhem'
  if ((!s.voyage && !mayhem) || s.daily || s.custom || s.branch) return
  const floor = s.voyage?.floor ?? s.depth + 1
  const pick = random(s.world ^ Math.imul(floor, 0x4b1d391f))
  // Let an untrained hero learn the new strains before meeting dragons.
  // Mayhem has no such reprieve.
  const families = !mayhem && floor <= 6 ? 5 : 12
  for (const f of s.foes) {
    if (
      f.mark ||
      f.ghost ||
      f.inherited ||
      f.rivalName ||
      f.pursuer ||
      pick(3) === 0
    )
      continue
    const type = 'beast' + pick(families) + 't' + (5 + pick(12))
    const bonus = f.max - api.monsters[f.type][2]
    f.type = type
    f.hp = f.max = Math.max(1, beasts[type][2] + bonus)
  }
  // Populate free tiles only. Never replace seals, original treasure or exits.
  const open = [...s.map].flatMap((tile, i) =>
    tile === '.' &&
    !s.loot[i] &&
    !s.terrain[i] &&
    !s.traps.includes(i) &&
    !s.foes.some((f) => f.pos === i) &&
    i !== s.pos &&
    i !== s.voyage?.bell
      ? [i]
      : [],
  )
  const grade = Math.min(
    gradeCount - 1,
    Math.floor((floor - 1) / (s.voyage ? 12 : 2)),
  )
  for (let i = 0; i < 2 && open.length; i++) {
    const legendary = pick(mayhem ? 10 : 20) === 0
    const pool = stock[legendary ? gradeCount : grade]
    const pos = open.splice(pick(open.length), 1)[0]
    s.loot[pos] = pool[pick(pool.length)]
  }
}

function selection(s) {
  const index = (value, count) =>
    Number.isInteger(value) && value >= 0 && value < count ? value : 0
  const slot = index(s.flags.smithSlot, slots.length)
  const grade = index(s.flags.smithMetal, metals.length)
  const list = grade === gradeCount ? legends : signs
  const sign = index(s.flags.smithSign, list.length)
  const id = recipeId(slot, grade, sign)
  const gold = grade === gradeCount ? 110 : 12 + grade * 10
  const ore = grade === gradeCount ? 12 : 2 + grade
  return { slot, grade, sign, list, id, gold, ore }
}

export function forgeOptions(s) {
  if (!s.town || s.end || s.daily || s.custom) return []
  const { slot, grade, sign, list, id, gold, ore } = selection(s)
  const [, stat, value] = newItems[id]
  return [
    ['Smithy:slot', 'Slot · ' + slots[slot][0]],
    ['Smithy:metal', 'Grade · ' + metals[grade]],
    ['Smithy:sign', 'Sign · ' + list[sign].name],
    ['Smithy:back', 'Previous sign'],
    [
      'Smithy:make',
      'Forge ' +
        id +
        ' · +' +
        value +
        ' ' +
        stat +
        ' · ' +
        gearInfo(id) +
        ' · ' +
        gold +
        ' gold and ' +
        ore +
        ' ore',
      s.gold < gold || s.ore < ore,
    ],
  ]
}

export function forgeAction(s, action, api) {
  if (typeof action !== 'string' || !action.startsWith('Smithy:')) return false
  if (!s.town || s.end || s.daily || s.custom) return true
  const { slot, grade, sign, list, id, gold, ore } = selection(s)
  switch (action) {
    case 'Smithy:slot':
      s.flags.smithSlot = (slot + 1) % slots.length
      break
    case 'Smithy:metal':
      s.flags.smithMetal = (grade + 1) % metals.length
      if (sign >= signs.length) s.flags.smithSign = 0
      break
    case 'Smithy:sign':
      s.flags.smithSign = (sign + 1) % list.length
      break
    case 'Smithy:back':
      s.flags.smithSign = (sign + list.length - 1) % list.length
      break
    case 'Smithy:make':
      if (s.gold < gold || s.ore < ore) {
        api.note(s, 'Insufficient gold or ore.')
        break
      }
      s.gold -= gold
      s.ore -= ore
      s.pack.push(id)
      api.note(s, 'Forged ' + id + '.')
      break
  }
  return true
}
