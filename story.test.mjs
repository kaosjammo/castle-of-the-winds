import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh } from './play/game.mjs'
import { bundle, backup, decode, code, validate } from './play/saves.mjs'
import {
  coast,
  choose,
  allowed,
  scenes,
  endings,
  unlocked,
  calendar,
  tick,
  bond,
  social,
  ringBell,
  routes,
  epilogue,
  echo,
  location,
} from './play/story.mjs'
function finale(s, flags = []) {
  const c = coast(s)
  for (const [i, scene] of scenes.slice(0, -1).entries()) {
    c.furthest = i
    assert.ok(unlocked(s))
    choose(
      s,
      Math.max(
        0,
        scene.slice(4).findIndex((x) => flags.includes(x[1])),
      ),
    )
    assert.ok(!unlocked(s))
  }
  s.end = 'The lens awaits.'
  assert.ok(unlocked(s))
}
test('every ending is reachable without dating, with its prerequisites', async () => {
  for (const [i, e] of endings.entries()) {
    const s = fresh(17)
    finale(s, [e[3]])
    assert.ok(allowed(s, i), e[1])
    choose(s, i)
    assert.equal(coast(s).ending, i)
    assert.ok(!unlocked(s))
    assert.deepEqual((await decode(await code(bundle(s)))).state, s)
  }
  const s = fresh(13)
  finale(s, ['authority', 'exchange'])
  choose(s, 8)
  assert.equal(coast(s).ending, -1)
})
test('friendship, ally and personal story stay platonic', () => {
  const s = fresh(12)
  for (let day = 0; day < 14; day++) {
    const line = social(s, 4, 'talk')
    assert.ok(!routes[4].slice(6).includes(line))
    assert.equal(social(s, 4, 'talk'), '')
    tick(s, 3)
  }
  social(s, 4, 'friends')
  social(s, 4, 'ally')
  assert.equal(coast(s).ally, 4)
  assert.ok(social(s, 4, 'listen'))
  assert.equal(social(s, 4, 'advise'), '')
  assert.equal(social(s, 4, 'flirt'), '')
  assert.equal(coast(s).partner, -1)
})
test('secret, wedding, family and epilogue survive backups and codes', async () => {
  const s = fresh(17),
    c = coast(s)
  tick(s, 3)
  ringBell(s)
  assert.ok(!c.secret)
  finale(s)
  tick(s, 1)
  ringBell(s)
  assert.ok(!c.secret)
  tick(s, 3)
  ringBell(s)
  assert.ok(c.secret)
  s.house = 1
  for (let i = 0; i < 10; i++) {
    social(s, 12, 'talk')
    social(s, 12, 'flirt')
    tick(s, 3)
  }
  for (const a of [
    'listen',
    'date',
    'outing',
    'kiss',
    'move',
    'propose',
    'wed',
    'adopt',
  ])
    assert.ok(social(s, 12, a), a)
  assert.equal(bond(s, 12).status, 'Married')
  choose(s, 8)
  assert.match(epilogue(s), /pulse/)
  for (const wire of [await backup(bundle(s)), await code(bundle(s))]) {
    const loaded = (await decode(wire)).state
    assert.deepEqual(loaded, s)
    social(loaded, 12, 'split')
    assert.equal(loaded.coast.partner, -1)
    assert.ok(loaded.coast.child)
  }
})
test('seasons, festivals and household production advance together', () => {
  const s = fresh(5),
    c = coast(s)
  c.stock.push('Goat')
  tick(s, 24)
  assert.equal(location(s, 1), 4)
  assert.equal(calendar(s).festival, 'First Tide')
  tick(s, 106 * 4)
  assert.equal(calendar(s).year, 2)
  assert.equal(c.produce, 112)
})
test('old saves load and invalid social data is rejected', () => {
  const s = fresh(17)
  delete s.coast
  validate(s)
  const c = coast(s)
  c.ally = 44
  assert.throws(() => validate(s))
  c.ally = -1
  bond(s, 1).friend = 15
  assert.throws(() => validate(s))
})
test('every resident has three completable favours and a valid conversation', () => {
  const s = fresh(30)
  coast(s).secret = true
  s.fish = s.ore = s.herbs = 150
  for (let i = 0; i < 46; i++) {
    bond(s, i).friend = 9
    assert.ok(social(s, i, 'talk'))
    for (let j = 0; j < 3; j++) assert.ok(social(s, i, 'help'))
    assert.equal(social(s, i, 'help'), '')
  }
  validate(s)
})
test('every adult route allows commitment, conflict, reconciliation and separation', () => {
  for (let i = 0; i < routes.length; i++) {
    const s = fresh(57),
      c = coast(s)
    c.secret = true
    s.house = 1
    bond(s, i).friend = 12
    const other = (i + 1) % 12
    bond(s, other).friend = 4
    social(s, i, 'flirt')
    tick(s, 4)
    social(s, i, 'flirt')
    for (const a of ['date', 'outing', 'move']) assert.ok(social(s, i, a))
    assert.ok(social(s, other, 'flirt'))
    assert.equal(social(s, i, 'propose'), '')
    for (const a of ['sorry', 'propose', 'wed', 'split'])
      assert.ok(social(s, i, a))
    assert.equal(c.partner, -1)
    validate(s)
  }
})
import { answer, letters, farewell } from './play/memories.mjs'
test('ledger responses are gated, permanent and portable across the finale', async () => {
  const s = fresh(28),
    c = coast(s)
  answer(c, 0, 1)
  assert.equal(c.ink, undefined)
  finale(s)
  assert.equal(letters.length, scenes.length - 1)
  for (const i of letters.keys()) {
    answer(c, i, i % 2)
    answer(c, i, 1 - (i % 2))
    assert.equal(c.ink[i], i % 2)
  }
  choose(s, 8)
  const loaded = (await decode(await code(bundle(s)))).state
  assert.match(farewell(loaded.coast), /pear seeds/)
  assert.match(farewell(loaded.coast), /Loved here/)
  assert.deepEqual(loaded, s)
})
import { cook, family, outing, keepsake } from './play/story.mjs'
import { stats } from './play/game.mjs'
test('household activities spend ingredients, respect daily limits and survive export', async () => {
  const s = fresh(90),
    c = coast(s)
  const max = stats(s)
  assert.equal(cook(s, 2, max), false)
  s.hp -= 4
  s.mp -= 3
  s.fish = 1
  s.herbs = 5
  c.produce = 5
  assert.ok(cook(s, 2, max))
  assert.equal(s.hp, max.HP)
  assert.equal(s.mp, max.MP)
  assert.equal(s.fish, 0)
  assert.equal(c.produce, 3)
  c.child = true
  assert.ok(family(s))
  assert.equal(family(s), '')
  c.partner = 2
  const b = bond(s, 2)
  b.status = 'Dating'
  b.quest = 3
  assert.ok(keepsake(s, 2))
  assert.equal(outing(s, 1), '')
  assert.ok(outing(s, 2))
  assert.equal(outing(s, 2), '')
  assert.deepEqual((await decode(await backup(bundle(s)))).state, s)
})
test('a later separation cannot rewrite the ending already witnessed', () => {
  const s = fresh(99),
    c = coast(s)
  c.partner = 12
  c.secret = true
  bond(s, 12).status = 'Married'
  finale(s)
  choose(s, 8)
  social(s, 12, 'split')
  assert.match(c.afterword, /pulse/)
})
import { task, follow, marker } from './play/errands.mjs'
import { enter, act } from './play/game.mjs'
import { people } from './play/story.mjs'
test('every resident has a unique street clue, a searchable landmark and two resolutions', async () => {
  const labels = new Set()
  for (const [i, p] of people.entries()) {
    const s = fresh(100 + i),
      c = coast(s)
    c.secret = true
    c.furthest = 11
    const b = bond(s, i)
    const first = task(s, i)
    assert.equal(follow(s, i, 'inspect', first.place), '')
    b.friend = 8
    assert.equal(follow(s, i, 'inspect', (first.place + 1) % 9), '')
    assert.ok(follow(s, i, 'inspect', first.place), p.name)
    assert.ok(follow(s, i, 'track'))
    assert.equal(follow(s, i, 'deliver'), '')
    const t = task(s, i)
    labels.add(t.label)
    labels.add(t.object)
    enter(s, t.depth)
    assert.equal(s.map[marker(s)], 'C')
    s.foes = []
    s.pos = marker(s)
    act(s, 'Search')
    assert.ok(b.clue, p.name)
    assert.equal(marker(s), -1)
    act(s, 'Town')
    assert.ok(follow(s, i, 'deliver'))
    for (const j of [0, 1]) {
      const copy = structuredClone(s)
      const before = copy.rep[p.town]
      assert.match(follow(copy, i, 'resolve', j), j ? /Trust/ : /reputation/)
      assert.equal(copy.rep[p.town], before + Number(j === 0))
      assert.equal(copy.coast.bonds[i].quest, 3)
      assert.equal(follow(copy, i, 'resolve', j), '')
      validate(copy)
    }
  }
  assert.equal(labels.size, people.length * 2)
})

test('every scene after the opening echoes prior choices, and platonic routes earn unique gifts, ally banter and epilogues', () => {
  const s = fresh(212)
  const c = coast(s)
  for (let i = 0; i < scenes.length - 1; i++) {
    c.furthest = i
    choose(s, 0)
    assert.ok(echo(s), 'missing echo before scene ' + (i + 1))
  }
  const gifts = new Set(),
    birthdays = new Set(),
    joins = new Set(),
    parts = new Set(),
    platonicEpilogues = new Set()
  for (let i = 0; i < routes.length; i++) {
    const run = fresh(300 + i)
    const rc = coast(run)
    rc.secret = true
    run.fish = run.ore = run.herbs = 5
    rc.flowers = 5
    bond(run, i).friend = 6
    gifts.add(social(run, i, 'gift'))
    rc.day = (i * 17 + 4) % 112
    birthdays.add(social(run, i, 'gift'))
    joins.add(social(run, i, 'ally'))
    assert.equal(rc.partner, -1)
    assert.equal(rc.ally, i)
    platonicEpilogues.add(epilogue(run))
    finale(run)
    assert.match(echo(run), new RegExp(people[i].name))
    parts.add(social(run, i, 'ally'))
    assert.equal(rc.ally, -1)
  }
  assert.equal(gifts.size, routes.length)
  assert.equal(birthdays.size, routes.length)
  assert.equal(joins.size, routes.length)
  assert.equal(parts.size, routes.length)
  assert.equal(platonicEpilogues.size, routes.length)

  // Local fallback gift/ally replies, separated ex exclusion, and 3-rescues epilogue
  const localRun = fresh(399)
  const lc = coast(localRun)
  localRun.fish = localRun.ore = localRun.herbs = 5
  lc.flowers = 5
  bond(localRun, 13).friend = 6
  assert.ok(social(localRun, 13, 'gift'))
  assert.ok(social(localRun, 13, 'ally'))
  assert.ok(social(localRun, 13, 'ally'))
  bond(localRun, 0).friend = 12
  bond(localRun, 0).status = 'Separated'
  localRun.rescues = [0, 1, 2]
  assert.match(epilogue(localRun), /along the coast/)

  const f0 = fresh(401),
    f1 = fresh(402)
  finale(f0)
  finale(f1)
  answer(coast(f0), 11, 0)
  answer(coast(f1), 11, 1)
  choose(f0, 0)
  choose(f1, 0)
  assert.match(farewell(coast(f0)), /brass key/)
  assert.match(farewell(coast(f1)), /dry shingle/)
})
