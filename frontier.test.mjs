import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fresh,
  act,
  enter,
  items,
  monsters,
  stats,
  spells,
  inherit,
} from './play/game.mjs'
import { bond, coast, tick, paired, people } from './play/story.mjs'
import { dirs } from './play/world.mjs'
import {
  frontierAction,
  frontierOptions,
  frontierStatus,
  onFloor,
  onKill,
  onTurn,
  validFrontier,
} from './play/frontier.mjs'
import { validate } from './play/saves.mjs'

const api = {
  note: (s, text) => s.log.unshift(text),
  items,
  monsters,
  stats,
  spells,
}
function join(seed = 11) {
  const s = fresh(seed)
  act(s, 'Watch:join')
  assert.ok(s.frontier)
  return s
}
function sleep(s, n) {
  while (n--) act(s, 'Watch:rest')
}
const roundtrip = (s) => validate(JSON.parse(JSON.stringify(s)))

test('the watch is optional, deterministic and never operates on a daily or custom map', () => {
  const s = fresh(91)
  onFloor(s, api)
  onTurn(s, api)
  assert.equal(s.frontier, undefined)
  assert.deepEqual(
    frontierOptions(s).map(([id]) => id),
    ['Watch:join'],
  )
  const a = join(2),
    b = join(2)
  sleep(a, 8)
  sleep(b, 8)
  assert.deepEqual(a, b)
  assert.equal(roundtrip(a).frontier.day, 8)
  const freshStart = fresh(92)
  inherit(a, freshStart)
  assert.equal(freshStart.frontier, undefined)
  for (const key of ['daily', 'custom']) {
    const trial = fresh(1)
    trial[key] = 'trial'
    trial.mode = 'Mayhem'
    const snapshot = structuredClone(trial)
    inherit(a, trial)
    assert.deepEqual(frontierOptions(trial), [])
    assert.equal(frontierAction(trial, 'Watch:join', api), false)
    onFloor(trial, api)
    onTurn(trial, api)
    assert.deepEqual(trial, snapshot)
  }
})

test('caravans rotate, ration stock and refuse to sell without payment', () => {
  const s = join()
  assert.match(frontierStatus(s), /Moss and Son at Greyhaven/)
  const stock = s.flasks
  act(s, 'Watch:trade')
  act(s, 'Watch:trade')
  assert.equal(s.gold, 25)
  assert.equal(s.flasks, stock + 1)
  sleep(s, 2)
  assert.match(frontierStatus(s), /Moss and Son at High Tor/)
  s.gold = 0
  act(s, 'Watch:trade')
  assert.equal(s.flasks, stock + 1)
  assert.equal(s.gold, 0)
})

test('watchtowers hold off raiders, unguarded towns can fall and reopen trade', () => {
  const s = join(3)
  s.ore = 2
  act(s, 'Watch:wall0')
  sleep(s, 2)
  assert.equal(s.frontier.towns[0].walls, 0)
  assert.equal(s.frontier.towns[0].life, 3)
  assert.equal(s.rep[0], 2)
  sleep(s, 18)
  assert.equal(s.frontier.towns[1].life, 0)
  assert.match(frontierStatus(s), /High Tor Fallen/)
  act(s, 'Watch:build1')
  assert.equal(s.frontier.towns[1].life, 1)
  assert.equal(s.gold, 15)
  roundtrip(s)
})

test('intercepting a raid saves its port, with no repeat reward for stragglers', () => {
  const s = join()
  sleep(s, 2)
  const keys = s.keys
  act(s, 'Depart')
  onTurn(s, api)
  const raiders = s.foes.filter((f) => f.raid)
  assert.equal(raiders.length, 2)
  for (const f of raiders) onKill(s, f, api)
  assert.equal(s.frontier.siege, null)
  assert.ok(raiders.every((f) => f.raid === undefined))
  onKill(s, raiders[1], api)
  assert.equal(s.keys, keys + 1)
  assert.equal(s.rep[0], 2)
  roundtrip(s)
})

test('salvagers can go missing, be rescued, form a household and remember the hero', () => {
  const s = join(3)
  sleep(s, 3)
  const crew = s.frontier.crew
  assert.equal(crew.lost, true)
  act(s, 'Depart')
  onTurn(s, api)
  const captor = s.foes.find((f) => f.captor)
  assert.ok(captor)
  onKill(s, captor, api)
  assert.equal(s.frontier.crew, null)
  assert.equal(s.coast.pairs.length, 1)
  assert.equal(s.training, 1)
  for (const id of crew.ids) assert.equal(bond(s, id).friend, 2)
  roundtrip(s)
})

test('a spouse sends help after two dawns, once per expedition', () => {
  const s = join()
  coast(s).partner = 0
  bond(s, 0).status = 'Married'
  act(s, 'Depart')
  const start = s.flasks
  tick(s, 8)
  onTurn(s, api)
  onTurn(s, api)
  assert.equal(s.flasks, start + 2)
  assert.match(frontierStatus(s), /Edda found you/)
  roundtrip(s)
})

test('spring and winter bring different encounters and each omen spawns only once', () => {
  for (const [day, expected] of [
    [6, 'beast0t1'],
    [90, 'beast8t2'],
  ]) {
    const s = join()
    tick(s, day * 4)
    act(s, 'Depart')
    onTurn(s, api)
    const omen = s.foes.find((f) => f.omen)
    assert.equal(omen.type, expected)
    onKill(s, omen, api)
    assert.equal(s.blessing, 12)
    s.foes.splice(s.foes.indexOf(omen), 1)
    onTurn(s, api)
    assert.ok(!s.foes.some((f) => f.omen))
    roundtrip(s)
  }
})

test('a rival party takes one loose supply without blocking an objective', () => {
  const s = join()
  enter(s, 2)
  assert.ok(s.frontier.spoils)
  assert.equal(Object.values(s.loot).filter((v) => v === 'Ember').length, 2)
  const before = s.gold
  s.town = true
  act(s, 'Watch:parley')
  assert.equal(s.gold, before - 4)
  assert.equal(s.frontier.spoils, null)
  roundtrip(s)
})

test('Kit inherits training and equipment once, without sharing references across saves', () => {
  const s = join()
  s.coast.child = true
  s.coast.partner = 0
  bond(s, 0).status = 'Married'
  s.name = 'Maeve'
  act(s, 'Watch:teach1')
  const heir = fresh(91)
  inherit(s, heir)
  assert.ok(heir.frontier.legacy)
  roundtrip(heir)
  const n = heir.pack.length
  act(heir, 'Watch:claim')
  act(heir, 'Watch:claim')
  assert.equal(heir.name, 'Kit')
  assert.equal(paired(heir.coast, 0), true)
  assert.equal(heir.base.Intelligence, 5)
  assert.equal(heir.mp, stats(heir).MP)
  assert.equal(heir.pack.length, n + 2)
  assert.equal(heir.frontier.generation, 2)
  assert.match(frontierStatus(heir), /Maeve/)
  assert.deepEqual(s.frontier.ancestors, [])
  roundtrip(heir)
})

test('a killer invades a new expedition, earns a retinue and can be put down for good', () => {
  const s = join()
  const killHero = (s, f) => {
    s.hp = 1
    f.pos = dirs.map((d) => s.pos + d).find((p) => s.map[p] !== '#')
    s.foes = [f]
    act(s, 'Wait')
    assert.equal(s.hp, 0)
    roundtrip(s)
  }
  act(s, 'Depart')
  killHero(s, { type: 'r', hp: 7, max: 7, ice: 0, hits: 0 })
  const next = fresh(14)
  inherit(s, next)
  act(next, 'Depart')
  next.turn = 8
  onTurn(next, api)
  const foe = next.foes.find((f) => f.rivalName)
  assert.match(foe.rivalName, /Turncoat/)
  killHero(next, foe)
  assert.equal(next.frontier.rival.rank, 2)
  assert.equal(s.frontier.rival.rank, 1)
  const third = fresh(17)
  inherit(next, third)
  act(third, 'Depart')
  third.turn = 8
  onTurn(third, api)
  assert.ok(third.foes.some((f) => f.retainer))
  const captain = third.foes.find((f) => f.rivalName)
  assert.match(captain.rivalName, /Captain/)
  third.foes = [captain]
  captain.hp = 1
  captain.pos = dirs.map((d) => third.pos + d).find((p) => third.map[p] !== '#')
  act(third, captain.pos - third.pos)
  assert.equal(third.frontier.rival, null)
  assert.ok(third.pack.includes('Iron sword'))
  assert.equal(third.training, 2)
  roundtrip(third)
})

test('bad dispatches, unrecognised trophies and invalid crew are refused on import', () => {
  const s = join()
  sleep(s, 2)
  for (const corrupt of [
    (w) => {
      w.news = 2
    },
    (w) => {
      w.crew.ids[0] = 9999
    },
    (w) => {
      w.siege.town = -1
    },
    (w) => {
      w.towns[0].life = 9
    },
    (w) => {
      w.legacy = { parent: 'Old', kin: -1, lesson: 1, gear: ['Fabricated'] }
    },
    (w) => {
      w.rival = {
        name: 'Orsa',
        rank: 1,
        victim: 'Ada',
        type: 'bad',
        prize: null,
      }
    },
  ]) {
    const bad = structuredClone(s)
    corrupt(bad.frontier)
    assert.equal(validFrontier(bad, items, monsters), false)
    assert.throws(() => validate(bad))
  }
})

test('Undertow volunteers join salvage crews without completing their own commissions', () => {
  const s = fresh(1)
  act(s, 'Voyage:campaign')
  assert.ok(s.frontier)
  // Simulate a safe return after the landing.
  s.town = true
  const initial = structuredClone(s.settlers.trust)
  const ore = s.ore
  act(s, 'Watch:fund')
  assert.ok(s.frontier.crew.ids.some((id) => id >= people.length))
  assert.match(frontierStatus(s), /Perrin/)
  roundtrip(s)
  sleep(s, 2)
  assert.equal(s.frontier.crew, null)
  assert.equal(s.ore, ore + 4)
  assert.deepEqual(s.settlers.trust, initial)
  roundtrip(s)
})

test('economy, catch-up and watch reports remain bounded during long absences', () => {
  const s = join(44)
  tick(s, 1000)
  assert.equal(frontierOptions(s)[0][0], 'Watch:read')
  act(s, 'Watch:read')
  assert.equal(s.frontier.day, 250)
  assert.ok(s.frontier.news.length <= 6)
  assert.ok(s.frontier.towns.every((t) => t.life >= 0 && t.life <= 3))
  roundtrip(s)
})
