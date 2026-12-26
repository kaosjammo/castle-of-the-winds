import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, act, stats } from './play/game.mjs'
import { bundle, code, decode, validate } from './play/saves.mjs'
import { people } from './play/story.mjs'
import {
  residents,
  settlersStatus,
  settlersOptions,
  settlersAction,
  onFloor,
  onKill,
  onTurn,
  validSettlers,
} from './play/settlers.mjs'

const api = { stats, note: (s, text) => s.log.unshift(text) }
function start() {
  const s = fresh(32)
  act(s, 'Voyage:campaign')
  return s
}

test('a letter from Pilgrim Sound survives a portable save and pays only once', async () => {
  let s = start()
  assert.equal(settlersOptions(s).length, 6)
  act(s, 'Settlers:read:6')
  assert.equal(s.settlers.focus, -1)
  act(s, 'Settlers:read:0')
  assert.match(settlersStatus(s), /Kelda/)
  act(s, 'Settlers:take:0:0')
  const gold = s.gold
  act(s, 'Settlers:finish:0:0')
  assert.equal(s.gold, gold)
  act(s, 'Wait')
  assert.match(settlersStatus(s), /Done/)
  s = (await decode(await code(bundle(s)))).state
  act(s, 'Settlers:finish:0:0')
  act(s, 'Settlers:finish:0:0')
  assert.equal(s.gold, gold + 10)
  assert.equal(s.settlers.trust[0], 1)
  assert.match(settlersStatus(s), /backwards/)
  assert.match(settlersStatus(s), /purser/)
  validate(s)
})

test('concurrent reports track across regions and supplies are charged at handover', () => {
  const s = start()
  act(s, 'Settlers:read:2')
  act(s, 'Settlers:take:2:0')
  act(s, 'Settlers:back')
  act(s, 'Settlers:read:5')
  act(s, 'Settlers:take:5:0')
  s.ore = 1
  act(s, 'Settlers:finish:5:0')
  assert.equal(s.ore, 1)
  assert.equal(s.settlers.trust[5], undefined)
  s.voyage.floor = 7
  onFloor(s, api)
  s.herbs = 2
  assert.match(settlersStatus(s), /Blackfen/)
  act(s, 'Settlers:read:2')
  assert.equal(s.settlers.page, 0)
  const n = s.tonics
  act(s, 'Settlers:finish:2:0')
  assert.equal(s.herbs, 0)
  assert.equal(s.tonics, n + 1)
  assert.deepEqual(s.settlers.active, { 5: 0 })
  assert.ok(validSettlers(s))
})

test('all authored commissions can be settled with their stated objectives', () => {
  assert.equal(new Set([...people, ...residents].map((p) => p.name)).size, 106)
  assert.equal(
    new Set(residents.flatMap((p) => p.jobs.map((j) => j.title))).size,
    240,
  )
  const s = start()
  const x = s.settlers
  const choose = (action) => {
    assert.ok(
      settlersOptions(s).some(
        ([key, , disabled]) => key === action && !disabled,
      ),
      action,
    )
    assert.ok(settlersAction(s, action, api))
    assert.ok(validSettlers(s))
  }
  // Inject each objective's environment, leaving the progress, reports,
  // prices, choices and unlocked district checks to the real game hooks.
  for (const [i, p] of residents.entries()) {
    if (i % 6 === 0) {
      s.voyage.floor = p.region * 6 + 1
      onFloor(s, api)
    }
    choose('Settlers:read:' + i)
    for (const [k, j] of p.jobs.entries()) {
      const key = i + ':' + k
      assert.match(settlersStatus(s), new RegExp(j.title))
      choose('Settlers:take:' + key)
      for (const item of ['gold', 'herbs', 'flasks', 'tonics', 'ore'])
        s[item] = 50
      const start = s.map.indexOf('@')
      s.pos = start
      s.foes = []
      switch (j.goal) {
        case 'gate':
          break
        case 'exit':
          s.pos = s.map.indexOf('>') - 1
          break
        case 'wall':
          s.pos = [...s.map].findIndex(
            (tile, n) =>
              tile !== '#' &&
              [-23, 23, -1, 1].filter((d) => s.map[n + d] === '#').length >= 2,
          )
          break
        case 'chest':
          s.pos = s.map.indexOf('C')
          break
        case 'grave':
          s.corpses = [{ type: 'r', pos: start }]
          break
        case 'close':
          s.foes = [{ type: 'r', pos: start + 1 }]
          break
        case 'guard':
        case 'ward':
          s.ward = 5
          break
        case 'chart':
          s.seen = Array.from({ length: 60 }, (_, n) => n)
          break
        case 'bright':
          s.mp = stats(s).MP
          s.pos = s.map.indexOf('C')
          break
        case 'far':
        case 'edge':
          s.pos = s.map.indexOf('>')
          break
        case 'seal':
          s.remaining = 0
          break
        case 'hunt':
          onKill(s, { type: 'r' }, api)
          assert.equal(x.active[i], 1)
          onKill(s, { type: 'r' }, api)
          break
      }
      for (let t = 0; t < 7; t++) {
        if (j.goal === 'steps') s.pos = t % 2 ? start : start + 1
        onTurn(s, api)
      }
      choose('Settlers:finish:' + key + (k === 3 ? ':' + (i % 2) : ''))
      assert.equal(x.trust[i], k + 1)
    }
    assert.equal(x.choices[i], i % 2)
    assert.match(settlersStatus(s), /All four/)
    choose('Settlers:back')
  }
  assert.equal(Object.keys(x.choices).length, 60)
  s.voyage.floor = 60
  const n = s.flasks,
    m = s.tonics
  onFloor(s, api)
  assert.equal(s.flasks, n + 1)
  assert.equal(s.tonics, m + 1)
  s.voyage.below = true
  onFloor(s, api)
  assert.equal(s.flasks, n + 1)
})

test('saves reject malformed letter state without excluding the original campaign', () => {
  const classic = fresh(4)
  assert.ok(validSettlers(classic))
  assert.deepEqual(settlersOptions(classic), [])
  assert.equal(settlersAction(classic, 'Ward', api), false)
  const s = start()
  for (const bad of [
    { focus: 6 },
    { reached: 1 },
    { page: -1 },
    { trust: { 0: 4 } },
    { active: { 0: 99 } },
    { choices: { 2: 0 } },
    { trust: { '00': 2 } },
    { trust: { 0: -1 } },
    { choices: [] },
    { trust: { 0: 4 }, choices: { 0: 1 }, active: { 0: 1 } },
  ])
    assert.throws(() => validate({ ...s, settlers: { ...s.settlers, ...bad } }))
})
