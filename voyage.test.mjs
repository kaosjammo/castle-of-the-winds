import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, act, path, targets, stock } from './play/game.mjs'
import { dirs, width, height, objective } from './play/world.mjs'
import { validate, bundle, code, decode } from './play/saves.mjs'
import {
  voyageMonsters,
  voyageObjective,
  voyageStatus,
  voyageTitle,
  voyageTint,
  validVoyage,
} from './play/voyage.mjs'

test('choose a passage once, from town, outside daily and custom games', () => {
  const s = fresh(30)
  assert.ok(validVoyage(s))
  for (const condition of [
    { daily: '2026' },
    { custom: s.map },
    { town: false },
  ]) {
    const blocked = { ...structuredClone(s), ...condition }
    act(blocked, 'Voyage:campaign')
    assert.equal(blocked.voyage, undefined)
  }
  act(s, 'Voyage:campaign')
  assert.equal(s.town, false)
  assert.ok(s.started && s.created)
  assert.match(voyageTitle(s), /Pilgrim Sound/)
  assert.match(voyageStatus(s), /Halyard Jack/)
  assert.equal(objective(s), voyageObjective(s))
  assert.equal(s.world, 30)
  const map = s.map
  act(s, 'Town')
  for (const cmd of ['Voyage:abyss', 'Branch', 'Travel:1']) act(s, cmd)
  assert.equal(s.voyage.kind, 'campaign')
  assert.equal(s.map, map)
  assert.throws(() => validate({ ...s, remaining: 0 }))
  const duplicate = structuredClone(s)
  duplicate.foes.push(duplicate.foes.find((f) => f.pursuer))
  assert.throws(() => validate(duplicate))
  for (const patch of [
    { bell: 123 },
    { hunted: 0 },
    { floor: 61 },
    { saved: 2 },
    { below: true },
    { pulse: -1 },
    { ending: 1 },
    { kind: 'unknown' },
  ]) {
    const invalid = { ...s, voyage: { ...s.voyage, ...patch } }
    assert.throws(() => validate(invalid))
  }
})

// Build isolated scenarios at the exit. The final campaign test below
// reaches each objective through player actions, without these shortcuts.
function cross(s) {
  if (s.town) act(s, 'Depart')
  const exit = s.map.indexOf('>')
  s.pos = path(s, exit, s.map.indexOf('@'))[0]
  s.remaining = 0
  s.foes = s.foes.filter((f) => f.pos !== exit && !f.mark)
  act(s, exit - s.pos)
}

test('the sluice lets a player spare a hunter without a kill or a spell', () => {
  const s = fresh(62)
  act(s, 'Voyage:campaign')
  const lever = +Object.keys(s.terrain).find((p) => s.terrain[p] === 'lever')
  assert.ok(s.charted.includes(lever))
  for (const p of path(s, s.pos, lever)) act(s, p - s.pos)
  assert.equal(
    s.foes.some((f) => f.pursuer),
    false,
  )
  assert.equal(s.kills, 0)
  cross(s)
  assert.equal(
    s.foes.some((f) => f.pursuer),
    false,
  )
  assert.equal(s.voyage.hunts, 0)
  validate(s)
})

test('a wounded pursuer follows across maps, then stays dead until the next region', () => {
  const s = fresh(11)
  act(s, 'Voyage:campaign')
  const hunter = s.foes.find((f) => f.pursuer)
  hunter.hp = 3
  cross(s)
  const next = s.foes.find((f) => f.pursuer)
  assert.equal(next.type, hunter.type)
  assert.equal(next.hp, 3)
  s.foes = s.foes.filter((f) => !f.pursuer)
  cross(s)
  assert.equal(s.voyage.hunts, 1)
  assert.equal(
    s.foes.some((f) => f.pursuer),
    false,
  )
  assert.ok(s.charted.includes(s.voyage.bell))
  for (let floor = 3; floor < 7; floor++) cross(s)
  assert.ok(s.town)
  assert.equal(s.voyage.saved, 0)
  assert.equal(s.voyage.hunts, 1)
  assert.equal(s.foes.find((f) => f.pursuer).type, 'hunter1')
})

test('a worn curse diverts the descent once and cleansing preserves the equipped relic', async () => {
  const s = fresh(18)
  s.relics.relic1 = { number: 1, name: 'Iron sword', cursed: true, known: true }
  s.pack.push('relic1')
  act(s, 'relic1')
  act(s, 'Voyage:campaign')
  for (let floor = 1; floor < 5; floor++) cross(s)
  const training = s.training
  cross(s)
  assert.match(voyageTitle(s), /Inverse Chapel/)
  assert.equal(s.voyage.floor, 5)
  assert.equal(s.remaining, 1)
  assert.equal(s.relics.relic1.cursed, true)
  const checkpoint = structuredClone(s)
  cross(s)
  assert.equal(s.voyage.floor, 6)
  assert.equal(s.voyage.below, false)
  assert.equal(s.training, training + 1)
  assert.equal(s.gear.Weapon, 'relic1')
  assert.equal(s.relics.relic1.cursed, false)
  const data = bundle(s, checkpoint)
  assert.deepEqual(await decode(await code(data)), data)
})

test('twelve conclusions follow from rescues, hunting and lost pages', () => {
  const s = fresh(17)
  act(s, 'Voyage:campaign')
  for (let floor = 1; floor < 60; floor++) cross(s)
  const outcomes = new Set()
  for (const saved of [0, 1, 7])
    for (const hunts of [0, 5])
      for (const pages of [0, 4]) {
        const scenario = structuredClone(s)
        Object.assign(scenario.voyage, { saved, hunts, pages })
        cross(scenario)
        assert.ok(scenario.end)
        validate(scenario)
        assert.throws(() =>
          validate({ ...scenario, voyage: { ...scenario.voyage, ending: -1 } }),
        )
        outcomes.add(scenario.end)
      }
  assert.equal(outcomes.size, 12)
})

test('the Abyss refreshes its maps beyond two cycles and saves a bounded floor history', () => {
  const s = fresh(42)
  act(s, 'Voyage:abyss')
  const layouts = new Set()
  for (let floor = 1; floor <= 121; floor++) {
    assert.equal(s.voyage.floor, floor)
    assert.equal(s.world, 42)
    assert.equal(s.end, undefined)
    assert.deepEqual(s.visited, {})
    assert.ok(Object.keys(s.relics).length <= 4)
    layouts.add(s.map)
    validate(s)
    cross(s)
  }
  assert.equal(layouts.size, 121)
})

function thinWall(s) {
  return dirs.some((d) => {
    const i = s.pos + d
    return (
      s.map[i] === '#' &&
      i >= width &&
      i < width * (height - 1) &&
      i % width > 0 &&
      i % width < width - 1 &&
      dirs.filter((step) => s.map[i + step] !== '#').length >= 2
    )
  })
}

test('sail sixty floors through player actions, defeat thirty gaolers and rescue ten sailors', async () => {
  const s = fresh(42)
  const regions = new Set(),
    bosses = new Set()
  for (const cmd of [
    'Hand axe',
    'Bone charm',
    'Buy:Kite shield',
    'Kite shield',
    'Strength',
    'Strength',
    'Voyage:campaign',
  ])
    act(s, cmd)
  let floor = 0,
    steps = 0
  while (!s.end && steps++ < 4000) {
    if (floor !== s.voyage.floor) {
      floor = s.voyage.floor
      validate(s)
      regions.add(voyageTint(s))
      const guard = s.foes.find((f) => f.mark)
      if (guard) {
        assert.ok(voyageMonsters[guard.type])
        assert.ok(objective(s).includes(voyageMonsters[guard.type][0]))
        bosses.add(guard.type)
      }
      if (!s.town) act(s, 'Town')
      if (s.town) {
        act(s, 'Bounty')
        for (const id of [
          'Salt mail',
          'Kingsguard',
          'Fathom plate',
          'Stone skin',
          'Sunburst',
        ]) {
          if (
            stock(s)[id] <= s.gold &&
            !Object.values(s.gear).includes(id) &&
            !s.known.includes(id)
          ) {
            act(s, 'Buy:' + id)
            if (s.pack.includes(id)) act(s, id)
          }
        }
        act(s, 'Rest')
        if (s.wear > 25) act(s, 'Repair')
        if (s.flasks < 4) act(s, 'Buy:Healing flask')
        if (s.gold >= 25) act(s, 'Enchant')
        act(s, 'Depart')
      }
    }
    while (s.points) act(s, s.points % 2 ? 'Constitution' : 'Strength')
    if (s.hp <= 22 && s.flasks) {
      act(s, 'Flask')
      continue
    }
    if (s.hp <= 20 && s.mp >= 5) {
      act(s, 'Mend')
      continue
    }
    if (floor % 6 === 5 && !s.voyage.page && thinWall(s)) {
      act(s, 'Search')
      continue
    }
    const mark = s.foes.find((f) => f.mark)
    if (mark && !mark.ice && targets(s, 3).includes(mark) && s.mp >= 6) {
      act(s, 'Hoarfrost')
      continue
    }
    const dest =
      (s.voyage.bell >= 0 ? s.voyage.bell : undefined) ??
      mark?.pos ??
      (s.remaining
        ? +Object.keys(s.loot).find((k) => s.loot[k] === 'Ember')
        : s.map.indexOf('>'))
    const step = path(s, s.pos, dest)[0]
    assert.ok(step, 'No route on floor ' + floor)
    act(s, step - s.pos)
  }
  assert.equal(floor, 60, s.log.join(' '))
  assert.equal(bosses.size, 30)
  assert.equal(regions.size, 10)
  assert.equal(s.voyage.saved, 10)
  assert.ok(s.voyage.pages >= 4)
  assert.equal(s.voyage.ending, 11)
  assert.equal(objective(s), 'Room for all')
  assert.deepEqual((await decode(await code(bundle(s)))).state, s)
})

test('the ship’s log keeps repeated supply depths separate and preserves coastal notes', async () => {
  const s = fresh(515)
  act(s, 'Create')
  s.coast.notes = { 0: 'From%20the%20quay' }
  act(s, 'Voyage:abyss')
  s.shipLog[0].note = encodeURIComponent('Read the flood marks.')
  cross(s)
  cross(s)
  assert.equal(s.depth, 0)
  assert.equal(s.shipLog.length, 3)
  assert.equal(s.shipLog[2].note, '')
  assert.match(s.shipLog[0].title, /Abyss 1 · Pilgrim Sound/)
  assert.equal(s.coast.notes[0], 'From%20the%20quay')
  const loaded = (await decode(await code(bundle(s)))).state
  assert.deepEqual(loaded.shipLog, s.shipLog)
  loaded.shipLog[0].note = 'a'.repeat(201)
  assert.throws(() => validate(loaded))
  while (s.voyage.floor < 75) cross(s)
  assert.equal(s.shipLog.length, 70)
  assert.match(s.shipLog[0].title, /Abyss 6 ·/)
  validate(s)
})

test('coastal ghosts and their heirlooms stay off repeated voyage depths', () => {
  const s = fresh(42)
  s.history.push({ alive: false, name: 'Rowan', depth: 0, gear: ['Widowfang'] })
  act(s, 'Voyage:campaign')
  for (let i = 1; i <= 14; i++) {
    assert.equal(s.voyage.floor, i)
    assert.ok(!s.foes.some((f) => f.inherited || f.ghost))
    cross(s)
  }
})

test('coastal clues stay on the coast when voyages reuse supply depths', async () => {
  const { bond, coast } = await import('./play/story.mjs')
  const { task, follow, marker, searchTrail } =
    await import('./play/errands.mjs')
  for (const kind of ['campaign', 'abyss']) {
    const s = fresh(42)
    coast(s)
    bond(s, 0).friend = 8
    assert.ok(follow(s, 0, 'inspect', task(s, 0).place))
    assert.ok(follow(s, 0, 'track'))
    const beach = marker(s)
    assert.ok(beach > 0)
    const before = await code(bundle(s))
    act(s, 'Voyage:' + kind)
    for (let i = 1; i <= 3; i++) {
      if (i !== 2) assert.equal(s.depth, 0)
      assert.equal(marker(s), -1)
      assert.match(task(s, 0).goal, /Before the voyage/)
      const copy = structuredClone(s)
      copy.pos = copy.map.lastIndexOf('C')
      assert.equal(searchTrail(copy), '')
      act(copy, 'Search')
      assert.ok(!copy.coast.bonds[0].clue)
      copy.town = true
      assert.equal(follow(copy, 0, 'track'), '')
      cross(s)
    }
    const restored = (await decode(before)).state
    assert.equal(marker(restored), beach)
    restored.town = false
    restored.pos = beach
    assert.match(searchTrail(restored), /lead sinker/)
  }
})
