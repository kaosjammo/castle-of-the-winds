import assert from 'node:assert/strict'
import test from 'node:test'
import {
  newItems,
  gearInfo,
  forgeOptions,
  forgeAction,
  enhance,
  onHit,
  onKill,
  onTurn,
  onFloor,
  followThrough,
} from './play/arsenal.mjs'
import { beasts, magic, schoolNames } from './play/codex.mjs'
import { cast } from './play/adventure.mjs'
import { generate } from './play/world.mjs'
import { act, fresh, stats } from './play/game.mjs'

const api = {
  monsters: beasts,
  stats: () => ({ HP: 30, MP: 20, Attack: 8, Intelligence: 4, Armour: 5 }),
  note: (s, msg) => s.log.push(msg),
  strike: (s, f, damage) => {
    f.hp -= damage
    if (f.hp <= 0) s.foes.splice(s.foes.indexOf(f), 1)
  },
}
const monster = (strain, pos = 51) => ({
  pos,
  hp: 24,
  max: 24,
  type: 'beast1t' + strain,
  faction: 'Tide',
})
function hero() {
  return {
    town: true,
    flags: {},
    pack: [],
    log: [],
    gold: 0,
    ore: 0,
    turn: 6,
    hp: 12,
    mp: 10,
    pos: 50,
    gear: {},
    relics: {},
    effects: {},
    poison: 0,
    ward: 0,
    stone: 0,
    terrain: {},
    glyphs: {},
    charted: [],
    traps: [84],
    foes: [],
    corpses: [],
    map: '.'.repeat(345),
  }
}
const smith = (s, command) => forgeAction(s, 'Smithy:' + command, api)

test('all 504 forge combinations have distinct traits and selectable recipes', () => {
  const s = hero()
  const ids = new Set()
  const traits = new Set()
  s.gold = s.ore = 100000
  for (let slot = 0; slot < 8; slot++) {
    for (let grade = 0; grade < 6; grade++) {
      for (let sign = 0; sign < (grade === 5 ? 13 : 10); sign++) {
        const [action, preview, disabled] = forgeOptions(s).at(-1)
        assert.equal(disabled, false)
        assert.ok(forgeAction(s, action, api))
        const id = s.pack.pop()
        const [place, stat, value, icon] = newItems[id]
        assert.ok(preview.includes(id) && preview.includes(gearInfo(id)))
        assert.ok(value > 0 && icon >= 0 && icon < 16)
        assert.equal(gearInfo(id).startsWith('Legendary'), grade === 5)
        ids.add(id)
        traits.add([place, stat, value, gearInfo(id)].join('/'))
        smith(s, 'sign')
      }
      smith(s, 'metal')
    }
    smith(s, 'slot')
  }
  assert.equal(ids.size, 504)
  assert.equal(traits.size, ids.size)
  assert.deepEqual(ids, new Set(Object.keys(newItems)))
})

test('forge charges exactly once, only with the required supplies in town', () => {
  const s = hero()
  s.gold = 12
  s.ore = 1
  assert.ok(forgeOptions(s).at(-1)[2])
  smith(s, 'make')
  assert.equal(s.gold, 12)
  assert.equal(s.ore, 1)
  s.ore = 2
  s.town = false
  smith(s, 'make')
  assert.deepEqual(s.pack, [])
  s.town = true
  smith(s, 'back')
  smith(s, 'make')
  assert.deepEqual(s.pack, ['Copper glaive of Sails'])
  assert.equal(s.ore + s.gold, 0)
  assert.equal(forgeAction(s, 'Forge', api), false)
})

test('legendary powers alter combat, recovery, summons, terrain and exploration', () => {
  const s = hero()
  const f = monster(1)
  const equip = (name) => {
    const id = 'Signet of the ' + name
    assert.ok(newItems[id])
    s.gear.Ring = id
  }
  equip('First Snow')
  onHit(s, f, 5)
  assert.equal(f.ice, 2)
  f.hp = 4
  equip('Candle')
  onHit(s, f, 5)
  assert.equal(f.burn, 4)
  equip('Gallows')
  assert.equal(onHit(s, f, 1), f.hp)
  f.mark = true
  assert.equal(onHit(s, f, 1), 1)
  equip('Viper')
  s.poison = 3
  onTurn(s, api)
  assert.deepEqual([s.hp, s.poison], [18, 0])
  equip('Shroud')
  s.hp = 12
  const v = api.stats(s)
  enhance(s, v)
  assert.equal(v.Armour, 7)
  const ally = monster(2, 52)
  s.foes.push(ally)
  for (const name of [
    'Red Wake',
    'Keel',
    'Last Light',
    'Wolf Moon',
    'Gate',
    'Hollow',
    'Leviathan',
    'Compass',
  ]) {
    equip(name)
    onKill(s, f, api)
  }
  assert.equal(s.glyphs[s.pos], 16)
  assert.equal(s.effects.summon, 5)
  assert.equal(s.effects.revive, 18)
  assert.equal(ally.fear, 2)
  assert.equal(s.stone, 3)
  assert.equal(s.effects.hide, 2)
  assert.equal(s.terrain[f.pos], 'water')
  assert.deepEqual(s.charted, [84])
  assert.equal(s.effects.sight, 9)
  assert.equal(s.mp, 18) // Signets retain their native sign of Tides.
})

test('each new strain changes its defence or its decisions, respecting factions', () => {
  const s = hero()
  assert.equal(onHit(s, monster(5), 9), 4)
  const friend = monster(5, 52)
  friend.hp = 10
  s.foes = [monster(6), friend]
  onTurn(s, api)
  assert.equal(friend.hp, 13)
  s.terrain[51] = 'water'
  assert.equal(onHit(s, monster(7), 9), 5)
  onHit(s, monster(8), 5)
  assert.equal(s.poison, 2)
  const gale = monster(9)
  onHit(s, gale, 14)
  assert.equal(gale.fear, 2)
  const tomb = monster(10)
  tomb.hp = 10
  s.corpses.push({ pos: 52, type: 's' })
  s.foes = [tomb]
  onTurn(s, api)
  assert.equal(tomb.hp, 17)
  assert.deepEqual(s.corpses, [])
  const cinder = monster(13)
  cinder.ice = cinder.burn = 1
  s.foes = [monster(11), monster(12, 49), cinder, monster(15, 52)]
  s.ward = 2
  s.effects.summon = 2
  onTurn(s, api)
  assert.equal(s.ward, 1)
  assert.equal(s.hp, 11)
  assert.equal(cinder.burn, 0)
  assert.equal(onHit(s, cinder, 5), 11)
  assert.equal(s.effects.summon, 1)
  s.foes = [friend]
  assert.equal(onHit(s, monster(14), 5), 2)
  friend.faction = 'Ash'
  assert.equal(onHit(s, monster(14), 5), 5)
  onHit(s, monster(16, 54), 8)
  assert.equal(s.mp, 9)
})

test('paired spells have distinct mechanics and preserve the original target set', () => {
  const spells = Object.values(magic).filter((m) => m.rider)
  const signatures = new Set(
    spells.map(({ kind, power, range, count, rider }) =>
      JSON.stringify([kind, power, range, count, rider]),
    ),
  )
  assert.equal(signatures.size, 96)
  for (const school of schoolNames)
    for (let tier = 0; tier < 3; tier++)
      assert.equal(
        spells.filter((m) => m.school === school && m.tier === tier).length,
        4,
      )
  const s = hero()
  const first = monster(1)
  const next = monster(2, 52)
  s.foes = [first, next]
  function invoke(name) {
    const foes = [...s.foes]
    const m = magic[name]
    cast(s, m, foes, api.stats(s), api.strike, api.path, api.note)
    followThrough(s, m, foes, api)
  }
  invoke('Kiln breath')
  assert.equal(first.burn, 4)
  assert.equal(s.ward, 3)
  first.hp = 1
  invoke('Bone needle')
  assert.deepEqual(s.foes, [next])
  assert.equal(next.fear, undefined)
  assert.equal(s.hp, 13)
  invoke('Bone needle')
  assert.equal(next.fear, 2)
  assert.equal(s.hp, 19)
})

test('seeded encounters preserve named enemies and objectives and leave classic floors untouched', () => {
  const strains = new Set()
  let legendary = 0
  for (let seed = 0; seed < 500; seed++) {
    const s = hero()
    s.world = seed
    s.depth = seed % 12
    s.map = generate(seed, s.depth)
    s.pos = s.map.indexOf('@')
    s.loot = { [s.map.indexOf('C')]: 'Key' }
    const protectedFoes = [
      'mark',
      'pursuer',
      'ghost',
      'inherited',
      'rivalName',
    ].map((key, i) => ({ ...monster(1, 33 + i), [key]: true }))
    s.foes = [
      ...structuredClone(protectedFoes),
      ...Array.from({ length: 8 }, (_, i) => monster(1, 55 + i)),
    ]
    const before = structuredClone(s)
    onFloor(s, api)
    assert.deepEqual(s, before)
    s.mode = 'Mayhem'
    const sameSeed = structuredClone(s)
    onFloor(s, api)
    onFloor(sameSeed, api)
    assert.deepEqual(s, sameSeed)
    assert.deepEqual(s.foes.slice(0, 5), protectedFoes)
    for (const f of s.foes) if (beasts[f.type][6] >= 5) strains.add(f.type)
    assert.equal(s.loot[s.map.indexOf('C')], 'Key')
    for (const [i, id] of Object.entries(s.loot)) {
      if (id === 'Key') continue
      assert.equal(s.map[i], '.')
      assert.ok(newItems[id])
      if (gearInfo(id).startsWith('Legendary')) legendary++
    }
  }
  assert.equal(strains.size, 144)
  assert.ok(legendary > 0)
})

test('forge actions, venom conversion and all 504 equipment swaps run through play', () => {
  const s = fresh(12)
  s.gold = 110
  s.ore = 12
  for (let i = 0; i < 5; i++) act(s, 'Smithy:metal')
  act(s, 'Smithy:sign')
  act(s, 'Smithy:sign')
  act(s, 'Smithy:make')
  assert.equal(s.pack.at(-1), 'Glaive of the Viper')
  assert.equal(s.ore + s.gold, 0)
  act(s, s.pack.at(-1))
  act(s, 'Depart')
  s.hp = 12
  s.poison = 3
  s.foes = []
  act(s, 'Wait')
  assert.deepEqual([s.hp, s.poison], [18, 0])
  for (const [id, [slot]] of Object.entries(newItems)) {
    s.pack.push(id)
    act(s, id)
    assert.equal(s.gear[slot], id)
    assert.ok(Object.values(stats(s)).every(Number.isFinite))
  }
})
