import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, act } from './play/game.mjs'
import { bundle, backup, decode, code } from './play/saves.mjs'
test('backup and code resume the same battle and random sequence', async () => {
  const s = fresh(367)
  act(s, 'Depart')
  const cp = structuredClone(s)
  s.foes[0].pos = s.pos + 1
  act(s, 'Ward')
  const data = bundle(s, cp)
  for (const input of [await backup(data), await code(data)]) {
    const loaded = await decode(input)
    assert.deepEqual(loaded, data)
    const control = structuredClone(s)
    for (const a of [1, 1, 'Fire bolt', 'Wait']) {
      act(loaded.state, a)
      act(control, a)
    }
    assert.deepEqual(loaded.state, control)
  }
})
test('reject damaged, incompatible and unsafe inputs', async () => {
  const s = fresh(42)
  const raw = await backup(bundle(s))
  await assert.rejects(decode(raw.replace('Warden', 'Scout')))
  await assert.rejects(decode((await code(bundle(s))).slice(0, -10)))
  for (const edit of [
    { map: '.'.repeat(345) },
    { pack: ['<img>'] },
    { role: 'ghost' },
    { foes: [{}] },
    { gear: {} },
  ])
    await assert.rejects(decode(await backup(bundle({ ...s, ...edit }))))
})

import { enter, spells, monsters, stats, targets } from './play/game.mjs'
import { magic } from './play/codex.mjs'
import { checkMap } from './play/panels.js'
import { generate } from './play/world.mjs'
test('each spell can be cast and saved including ongoing effects', async () => {
  for (const [name, cost] of spells.slice(10)) {
    const s = fresh(50)
    act(s, 'Depart')
    s.known.push(name)
    s.foes = [{ type: 's', hp: 60, max: 60, hits: 0, pos: s.pos + 1, ice: 0 }]
    act(s, name)
    assert.equal(s.mp, 16 - cost, name)
    assert.equal(s.turn, 1, name)
    assert.deepEqual((await decode(await code(bundle(s)))).state, s, name)
  }
  assert.equal(Object.keys(magic).length, 144)
  assert.ok(Object.keys(monsters).length >= 242)
})
test('campaign floor memory survives re-entry, save codes, branch exit and travel', async () => {
  const s = fresh(712)
  act(s, 'Branch')
  assert.ok(s.branch)
  const restore = await decode(await code(bundle(s)))
  assert.deepEqual(restore.state, s)
  act(s, 'Return')
  assert.equal(s.branch, undefined)
  const old = s.pos
  s.chest.push('Bloodstone')
  for (let i = 1; i <= 11; i++) enter(s, i)
  s.town = true
  act(s, 'Travel:0')
  assert.equal(s.pos, old)
  act(s, 'Travel:11')
  assert.equal(s.depth, 11)
  assert.deepEqual((await decode(await backup(bundle(s)))).state, s)
})
test('custom maps reject unconnected rooms and open borders', () => {
  const map = generate(42, 0)
  assert.ok(checkMap(map))
  assert.ok(!checkMap('.' + map.slice(1)))
  assert.ok(!checkMap(map.replace('>', '#')))
  assert.ok(!checkMap(map.replace('@', '*')))
})
test('portable containers, item swaps and crafting', () => {
  const s = fresh()
  act(s, 'Move:0:pack-belt')
  act(s, 'Quick:0')
  assert.equal(s.gear.Weapon, 'Hand axe')
  s.ore = 4
  act(s, 'Forge')
  assert.equal(stats(s).Attack, 10)
  act(s, 'Move:0:pack-chest')
  assert.equal(s.chest.length, 1)
  act(s, 'Depart')
  act(s, 'Move:0:chest-pack')
  assert.equal(s.chest.length, 1)
})
test('permanent defeat and legacy echo use actual equipment', () => {
  const s = fresh()
  s.history.push({
    name: 'Asha',
    role: 'Scout',
    depth: 1,
    gear: ['Starfall'],
    alive: false,
  })
  enter(s, 1)
  const echo = s.foes.find((f) => f.ghost)
  assert.deepEqual(echo.inherited, ['Starfall'])
})

test('stories from the previous release upgrade without losing progress', async () => {
  const old = fresh(143)
  act(old, 'Depart')
  act(old, 'Wait')
  const keep =
    'role started rescues turn base points level xp gear pack flasks tonics embers poison ward log seed world gold kills relics known bounty stone rested map depth pos foes loot traps remaining town hp mp'.split(
      ' ',
    )
  const v3 = Object.fromEntries(keep.map((k) => [k, old[k]]))
  act(v3, 'Wait')
  assert.equal(v3.turn, 2)
  assert.equal(v3.world, 143)
  assert.equal((await decode(await code(bundle(v3)))).state.pos, old.pos)
})
test('saved side guardians can be defeated and their prize carried home', async () => {
  const s = fresh(912)
  const original = s.map
  act(s, 'Branch')
  const f = s.foes[0]
  s.pos = f.pos + [-1, 1, 23, -23].find((d) => s.map[f.pos + d] !== '#')
  f.hp = 1
  act(s, f.pos - s.pos)
  assert.equal(s.remaining, 0)
  const door = s.map.indexOf('>')
  s.pos = door + [-1, 1, 23, -23].find((d) => s.map[door + d] !== '#')
  act(s, door - s.pos)
  assert.equal(s.map, original)
  assert.ok(s.town)
  assert.ok(s.pack.includes('Widowfang'))
  assert.equal((await decode(await code(bundle(s)))).state.branches[0], 0)
})
test('the hotbar swaps learnt spells and never forgets the unprepared spell', () => {
  const s = fresh(31)
  act(s, 'Buy:Leech')
  act(s, 'Pin:Leech:0')
  assert.equal(s.hotbar[0], 'Leech')
  assert.equal(s.hotbar[4], 'Fire bolt')
  assert.equal(s.known.length, 5)
})
test('all item, monster and spell catalogues are reachable by the renderer', () => {
  assert.ok(
    Object.values(monsters).every(
      ([, sprite]) => Number.isInteger(sprite) && sprite >= 0 && sprite < 28,
    ),
  )
  assert.equal(new Set(spells.map(([id]) => id)).size, 154)
})

import { saveLocation } from './play/saves.mjs'
test('slot summaries distinguish town, main floor and optional branches', () => {
  const s = fresh(518)
  assert.equal(saveLocation(s), 'Greyhaven / The Salt Vault')
  act(s, 'Branch')
  assert.equal(saveLocation(s), 'The Shipwreck')
  act(s, 'Return')
  act(s, 'Depart')
  assert.equal(saveLocation(s), 'The Salt Vault')
})

test('Retry and portable saves only accept a living checkpoint on the current route and floor', async () => {
  const s = fresh(42)
  act(s, 'Create')
  const coast = structuredClone(s)
  act(s, 'Voyage:campaign')
  const valid = structuredClone(s)
  assert.equal(bundle(s, valid).checkpoint, valid)
  for (const cp of [
    coast,
    { ...valid, voyage: { ...valid.voyage, kind: 'abyss' } },
    { ...valid, voyage: { ...valid.voyage, floor: 3 } },
    { ...valid, voyage: { ...valid.voyage, below: true } },
    { ...valid, hp: 0 },
  ])
    assert.equal(bundle(s, cp).checkpoint, null)
  const stale = { ...bundle(s), checkpoint: coast }
  assert.equal((await decode(await code(stale))).checkpoint, null)
  assert.equal(JSON.parse(await backup(stale)).data.checkpoint, null)
  const legacy = JSON.stringify(stale)
  const hash = Buffer.from(
    await crypto.subtle.digest('SHA-256', new TextEncoder().encode(legacy)),
  ).toString('hex')
  const loaded = await decode(JSON.stringify({ data: stale, hash }))
  assert.equal(loaded.checkpoint, null)
  assert.deepEqual(loaded.state, s)
  act(coast, 'Branch')
  assert.equal(bundle(coast, fresh(42)).checkpoint, null)
})
