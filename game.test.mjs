import { bond, coast, choose, unlocked, tick, social } from './play/story.mjs'
import { answer } from './play/memories.mjs'
import { validate, bundle, code, decode } from './play/saves.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fresh,
  act,
  path,
  stats,
  enter,
  label,
  stock,
  spells,
  targets,
} from './play/game.mjs'
import { generate, dirs, width, height, floors } from './play/world.mjs'

test('1,200 generated floors have connected, irregular interiors and reachable objectives', () => {
  for (let d = 0; d < floors.length; d++) {
    const layouts = new Set()
    for (let seed = 1; seed <= 100; seed++) {
      const map = generate(seed, d)
      assert.equal(map, generate(seed, d))
      assert.equal(map.length, width * height)
      const cells = [...map]
        .map((c, i) => (c === '#' ? -1 : i))
        .filter((i) => i >= 0)
      const seen = new Set([map.indexOf('@')])
      for (const i of seen)
        for (const delta of dirs)
          if (map[i + delta] !== '#') seen.add(i + delta)
      assert.equal(seen.size, cells.length)
      const xs = cells.map((i) => i % width),
        ys = cells.map((i) => Math.floor(i / width))
      assert.ok(
        cells.length <
          (Math.max(...xs) - Math.min(...xs) + 1) *
            (Math.max(...ys) - Math.min(...ys) + 1) *
            0.9,
      )
      for (const [token, n] of [
        ['@', 1],
        ['>', 1],
        ['!', d % 2],
        ['*', [1, 0, 2, 0][d % 4]],
        ['C', 2],
      ])
        assert.equal(map.split(token).length - 1, n)
      layouts.add(map.replace(/[^#]/g, '.'))
    }
    assert.ok(layouts.size > 95)
  }
})
test('town trading, identification, bound slots and shrine', () => {
  const s = fresh(1)
  act(s, 'Buy:Kite shield')
  act(s, 'Kite shield')
  assert.equal(stats(s).Armour, 4)
  act(s, 'Buy:Frostbrand')
  assert.equal(s.gold, 16)
  act(s, 'Sell:Hand axe')
  assert.equal(s.gold, 22)
  s.relics.relic1 = {
    name: 'Kingsguard',
    known: false,
    cursed: true,
    number: 1,
  }
  s.pack.push('relic1')
  assert.match(label(s, 'relic1'), /Sealed/)
  act(s, 'Identify:relic1')
  assert.equal(s.gold, 18)
  assert.match(label(s, 'relic1'), /Cursed/)
  act(s, 'relic1')
  act(s, 'Shield')
  act(s, 'Kite shield')
  assert.equal(s.gear.Shield, 'relic1')
  act(s, 'Shrine')
  act(s, 'Kite shield')
  assert.equal(s.gear.Shield, 'Kite shield')
  assert.equal(s.gold, 6)
  assert.equal(s.turn, 0)
})
test('unknown gear binds on wear, Purify frees the slot', () => {
  const s = fresh(30)
  s.pack.push('relic2')
  s.relics.relic2.cursed = true
  act(s, 'relic2')
  assert.ok(s.relics.relic2.known)
  act(s, 'Depart')
  act(s, 'Purify')
  assert.equal(s.mp, 16)
  s.known.push('Purify')
  act(s, 'Purify')
  assert.equal(s.mp, 8)
  assert.equal(s.relics.relic2.cursed, false)
})
test('buying spells, affordable stock, chapter unlocks and saving', () => {
  const s = fresh(4)
  act(s, 'Buy:Leech')
  act(s, 'Buy:Leech')
  assert.equal(s.gold, 10)
  assert.equal(s.known.length, 5)
  assert.ok(!stock(s).Sunburst)
  enter(s, 8)
  assert.ok(stock(s).Sunburst)
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s)
})
test('ten foundation spells have effects and costs', () => {
  for (const [name, cost] of spells.slice(0, 10)) {
    const s = fresh(9)
    act(s, 'Depart')
    s.known = spells.map((x) => x[0])
    s.hp = 10
    if (name === 'Purify') s.poison = 3
    s.foes = dirs
      .slice(0, 3)
      .map((d) => ({ type: 's', pos: s.pos + d, hp: 80, ice: 1, hits: 0 }))
    act(s, name)
    assert.equal(s.mp, 16 - cost, name)
    if (['Mend', 'Leech', 'Second wind'].includes(name)) assert.ok(s.hp > 10)
    if (['Hoarfrost', 'Chain lightning', 'Sunburst'].includes(name))
      assert.ok(s.foes.every((f) => f.hp < 80))
    if (name === 'Fire bolt') assert.equal(s.foes[0].hp, 65)
    if (name === 'Ward') assert.equal(s.ward, 5)
    if (name === 'Stone skin') assert.equal(s.stone, 8)
    if (name === 'Purify') assert.equal(s.poison, 0)
  }
})
test('town travel preserves the expedition and is blocked in melee', () => {
  const s = fresh(10)
  act(s, 'Depart')
  const original = structuredClone(s)
  act(s, 'Town')
  assert.ok(s.town)
  act(s, 'Depart')
  assert.deepEqual(s.foes, original.foes)
  s.foes[0].pos = s.pos + 1
  act(s, 'Town')
  assert.ok(!s.town)
  for (let i = 0; i < 60; i++) act(s, 'Wait')
  assert.equal(s.hp, 0)
  const turn = s.turn
  act(s, 'Flask')
  assert.equal(s.turn, turn)
})
function campaign(seed, living = false) {
  const s = fresh(seed)
  act(s, 'Hand axe')
  act(s, 'Bone charm')
  let depth = -1
  if (living) {
    for (let day = 0; day < 8; day++) {
      social(s, 0, 'talk')
      tick(s, 3)
    }
    social(s, 0, 'friends')
    social(s, 0, 'ally')
  }
  while (!s.end && s.turn < 1500) {
    while (s.points) act(s, 'Strength')
    if (s.depth !== depth) {
      depth = s.depth
      if (living) {
        assert.ok(unlocked(s))
        validate(s)
        choose(s, 0)
        answer(coast(s), s.depth, s.depth % 2)
      }
      if (!s.town) act(s, 'Town')
      if (s.town) {
        act(s, 'Bounty')
        for (const name of [
          'Kite shield',
          'Salt mail',
          'Kingsguard',
          'Frostbrand',
          'Fathom plate',
          'Sun cleaver',
        ]) {
          if (
            !Object.values(s.gear).includes(name) &&
            !s.pack.includes(name) &&
            stock(s)[name] <= s.gold
          ) {
            act(s, 'Buy:' + name)
            act(s, name)
          }
        }
        if (s.flasks < 2) act(s, 'Buy:Healing flask')
        act(s, 'Rest')
        act(s, 'Depart')
      }
    }
    if (s.hp <= 18 && s.flasks) {
      act(s, 'Flask')
      continue
    }
    if (s.hp <= 16 && s.mp >= 5) {
      act(s, 'Mend')
      continue
    }
    const mark = s.foes.find((f) => f.mark)
    if (mark && targets(s, 3).includes(mark) && !mark.ice && s.mp >= 6) {
      act(s, 'Hoarfrost')
      continue
    }
    const echo = Object.keys(s.loot).find((i) => s.loot[i] === 'Survivor')
    const goal =
      (living && echo !== undefined ? +echo : undefined) ??
      mark?.pos ??
      (s.remaining
        ? Number(Object.keys(s.loot).find((i) => s.loot[i] === 'Ember'))
        : s.map.indexOf('>'))
    const step = path(s, s.pos, goal)[0]
    assert.ok(step !== undefined, 'No route on floor ' + (s.depth + 1))
    act(s, step - s.pos)
  }
  return s
}
test('complete all chapters, including bosses, through ordinary player actions', () => {
  for (const seed of [1, 13, 42, 74, 159, 2026]) {
    const s = campaign(seed)
    assert.match(s.end, /safe/, seed + ' ' + s.log.join(' '))
    assert.equal(s.depth, 11)
    assert.equal(s.remaining, 0)
    assert.equal(s.embers, 9)
  }
})
test('roles lock on departure and rescues give one reward each', () => {
  const s = fresh(99)
  act(s, 'Scout')
  assert.equal(stats(s).crit, 27)
  act(s, 'Depart')
  act(s, 'Town')
  act(s, 'Seer')
  assert.equal(s.role, 'Scout')
  for (const depth of [1, 5, 9]) {
    enter(s, depth)
    const survivor = s.map.indexOf('?')
    assert.equal(s.loot[survivor], 'Survivor')
    s.foes = []
    s.pos = path(s, survivor, s.pos)[0]
    const points = s.points
    act(s, survivor - s.pos)
    assert.equal(s.points, points + 1)
    assert.equal(s.loot[survivor], undefined)
  }
  assert.deepEqual(s.rescues, [0, 1, 2])
})
test('marked kills, unclaimed objectives and one-time bounties', () => {
  const s = fresh(888)
  enter(s, 1)
  const door = s.map.indexOf('>')
  s.pos = path(s, door, s.pos)[0]
  s.foes = s.foes.filter((f) => f.mark)
  s.foes[0].pos = s.pos
  s.foes[0].ice = 2
  act(s, door - s.pos)
  assert.equal(s.depth, 1)
  s.foes[0].hp = 1
  act(s, s.foes[0].pos - s.pos)
  assert.equal(s.remaining, 0)
  s.bounty = 8
  act(s, 'Town')
  const gold = s.gold
  act(s, 'Bounty')
  act(s, 'Bounty')
  assert.equal(s.gold, gold + 35)
})

test('play a complete campaign with an ally, all echoes, ledger and peaceful ending', async () => {
  const s = campaign(42, true)
  assert.equal(s.depth, 11)
  assert.deepEqual(s.rescues, [0, 1, 2])
  assert.equal(bond(s, 0).trust, 11)
  assert.equal(s.coast.ally, 0)
  assert.equal(s.coast.partner, -1)
  assert.ok(unlocked(s))
  choose(s, 8)
  assert.equal(s.coast.ending, 8)
  assert.equal(Object.keys(s.coast.ink).length, 12)
  assert.deepEqual((await decode(await code(bundle(s)))).state, s)
})
