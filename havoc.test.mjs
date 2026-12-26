import test from 'node:test'
import assert from 'node:assert/strict'
import {
  collapseAt,
  onFloor,
  onCast,
  onTurn,
  onHit,
  onKill,
  enemyAction,
  havocAction,
  havocOptions,
  hazards,
  warning,
  validHavoc,
} from './play/havoc.mjs'
import { width, height, generate } from './play/world.mjs'

const start = 7 * width + 5
const api = {
  targets: (s) => s.foes,
  stats: () => ({ HP: 40, MP: 25, Attack: 10 }),
  note: (s, text) => s.log.push(text),
  monsters: {
    s: ['guard', 2, 16, 6],
    w: ['wraith', 5, 20, 6],
    r: ['rat', 1, 7, 3],
    a: ['spider', 4, 12, 4],
    n: ['priest', 3, 14, 5],
    ogre: ['ogre', 3, 20, 5, '', 2],
    v: ['Salt Widow', 4, 44, 8],
  },
  strike(s, f, damage) {
    f.hp -= onHit(s, f, damage, api)
    if (f.hp > 0) return
    s.foes.splice(s.foes.indexOf(f), 1)
    onKill(s, f, api)
    if (f.mark) s.remaining--
  },
}
function foe(pos, props = {}) {
  return { type: 's', pos, hp: 40, max: 40, ice: 0, hits: 0, ...props }
}
function arena() {
  const s = {
    mode: 'Story',
    voyage: { floor: 1 },
    turn: 0,
    depth: 0,
    cycle: 0,
    world: 131,
    pos: start,
    hp: 40,
    mp: 25,
    gold: 0,
    herbs: 0,
    ore: 0,
    flasks: 0,
    remaining: 1,
    map: Array.from({ length: width * height }, (_, p) =>
      p < width ||
      p >= width * (height - 1) ||
      p % width === 0 ||
      p % width === width - 1
        ? '#'
        : '.',
    ).join(''),
    terrain: {},
    traps: [],
    loot: {},
    foes: [],
    log: [],
  }
  onFloor(s, api)
  s.terrain = {}
  Object.assign(s.havoc, { barrels: [], nest: null, bell: null })
  return s
}
function wall(s, p) {
  s.map = s.map.slice(0, p) + '#' + s.map.slice(p + 1)
}
test('ordinary campaign has no extra effects or commands', () => {
  const s = arena()
  delete s.voyage
  onFloor(s, api)
  const old = structuredClone(s)
  onTurn(s, api)
  onCast(s, 'Fire bolt', api)
  assert.deepEqual(havocOptions(s), [])
  assert.deepEqual(hazards(s), [])
  assert.equal(warning(s), '')
  assert.equal(havocAction(s, 'Flood', api), false)
  assert.deepEqual(s, old)
})
test('Mayhem triples a seeded encounter without copying the hunter or objective', () => {
  for (let seed = 0; seed < 32; seed++) {
    const s = arena()
    s.world = seed
    s.map = generate(seed, 3)
    s.pos = s.map.indexOf('@')
    s.mode = 'Mayhem'
    const cells = [...s.map].flatMap((c, i) => (c === '.' ? [i] : []))
    s.foes = [
      foe(s.map.indexOf('!'), { type: 'boss', mark: true }),
      foe(cells[0], { type: 'hunter', pursuer: true }),
      foe(cells[1]),
      foe(cells[2]),
    ]
    s.loot[cells[3]] = 'Ember'
    const copy = structuredClone(s)
    onFloor(s, api)
    onFloor(copy, api)
    assert.deepEqual(s, copy)
    assert.equal(s.foes.length, 12)
    assert.equal(new Set(s.foes.map((f) => f.pos)).size, 12)
    assert.equal(s.foes.filter((f) => f.type === 'hunter').length, 1)
    assert.equal(s.foes.filter((f) => f.mark).length, 1)
    assert.ok(s.foes.some((f) => f.elite))
    assert.ok([...s.foes, ...hazards(s)].every((x) => !s.loot[x.pos]))
    assert.ok(validHavoc(s))
  }
})
test('oil spreads one tile per turn, explodes powder, breaches walls and calls a patrol', () => {
  const s = arena()
  s.terrain[start + 2] = 'oil'
  s.terrain[start + 3] = 'oil'
  s.havoc.barrels = [start + 4, start + 5]
  const stone = start + 4 - width
  wall(s, stone)
  const guard = foe(start + 5)
  s.foes.push(guard)
  assert.ok(havocAction(s, 'Flint', api))
  onTurn(s, api)
  assert.equal(s.havoc.barrels.length, 2)
  assert.ok(s.havoc.fire[start + 3])
  onTurn(s, api)
  assert.ok(s.havoc.fire[start + 4])
  onTurn(s, api)
  assert.deepEqual(s.havoc.barrels, [])
  assert.equal(s.map[stone], '.')
  assert.equal(s.terrain[stone], 'rubble')
  assert.equal(guard.hp, 13)
  assert.equal(s.foes.length, 2)
  assert.equal(s.havoc.calls, 1)
  assert.ok(validHavoc(s))
})
test('water conducts beyond direct range. Frost insulates, heat makes blinding steam', () => {
  const s = arena()
  const first = foe(start + 2),
    far = foe(start + 6),
    dry = foe(start + 8)
  s.foes.push(first, far, dry)
  assert.ok(havocAction(s, 'Flood', api))
  for (let p = start + 4; p <= far.pos; p++) s.terrain[p] = 'water'
  s.terrain[dry.pos] = 'water'
  onCast(s, 'Chain lightning', api)
  onTurn(s, api)
  assert.deepEqual([first.hp, far.hp, dry.hp], [35, 35, 40])
  assert.ok(far.ice)
  onCast(s, 'Hoarfrost', api)
  assert.equal(s.terrain[first.pos], 'ice')
  assert.ok(!s.havoc.shock[first.pos])
  onCast(s, 'Fire bolt', api)
  assert.ok(s.havoc.steam[first.pos])
  assert.ok(enemyAction(s, first, api))
  assert.ok(validHavoc(s))
})
test('a boss telegraphs the second phase, and severing its claw cancels the rupture', () => {
  const s = arena()
  const boss = foe(start + 1, { mark: true })
  s.foes = [boss]
  api.strike(s, boss, 100)
  onTurn(s, api)
  assert.equal(boss.hp, 20)
  assert.equal(s.remaining, 1)
  assert.match(warning(s), /fracture/)
  const copy = structuredClone(s)
  onTurn(copy, api)
  assert.equal(copy.hp, 31)
  assert.ok(havocAction(s, 'Sever', api))
  onTurn(s, api)
  assert.equal(s.hp, 40)
  assert.ok(!havocAction(s, 'Sever', api))
  api.strike(s, boss, 100)
  assert.equal(s.remaining, 0)
})
test('rival colours skirmish, ogres can knock down interior walls, nests hatch until crushed', () => {
  const s = arena()
  const ash = foe(start + 4, { faction: 'Ash' }),
    tide = foe(start + 5, { faction: 'Tide' })
  s.foes = [ash, tide]
  assert.ok(enemyAction(s, ash, api))
  assert.equal(tide.hp, 34)
  wall(s, start + 1)
  assert.ok(enemyAction(s, foe(start + 2, { type: 'ogre' }), api))
  assert.equal(s.map[start + 1], '.')
  s.havoc.nest = start + 1
  s.havoc.turns = 8
  onTurn(s, api)
  assert.equal(s.foes.length, 3)
  assert.ok(havocAction(s, 'Stamp', api))
  assert.ok(!havocAction(s, 'Stamp', api))
  assert.equal(s.herbs, 1)
})
test('wounds and possession can be treated with herbs, the siege reward is earned once', () => {
  const s = arena()
  enemyAction(s, foe(start + 1, { hits: 3 }), api)
  assert.ok(s.injury)
  assert.ok(!havocAction(s, 'Bind', api))
  s.havoc.dread = 3
  onTurn(s, api)
  assert.equal(s.mp, 24)
  assert.equal(s.hp, 39)
  s.herbs = 1
  assert.ok(havocAction(s, 'Bind', api))
  assert.equal(s.herbs, 0)
  assert.equal(warning(s), '')
  s.havoc.bell = start + 1
  assert.ok(havocAction(s, 'Toll', api))
  for (let i = 0; i < 6; i++) onTurn(s, api)
  assert.equal(s.gold, 0)
  onTurn(s, api)
  assert.equal(s.gold, 45)
  assert.equal(s.flasks, 2)
  assert.ok(!havocAction(s, 'Toll', api))
})
test('Mayhem replays the same surges and encounters after saving, malformed hazards are rejected', () => {
  const s = arena()
  s.mode = 'Mayhem'
  s.ward = 3
  onCast(s, 'Ward', api)
  s.ward = 6
  onTurn(s, api)
  assert.equal(s.ward, 9)
  onCast(s, 'Ward', api)
  onTurn(s, api)
  assert.match(warning(s), /unstable/)
  const copy = JSON.parse(JSON.stringify(s))
  for (const state of [s, copy])
    for (let i = 0; i < 24; i++) {
      onCast(state, 'Ward', api)
      onTurn(state, api)
      assert.ok(validHavoc(state))
    }
  assert.deepEqual(copy, s)
  for (const change of [
    { nest: 0 },
    { barrels: ['x'] },
    { calls: -1 },
    { fire: { [start]: 700 } },
    { shock: { '01': 1 } },
    { fracture: [] },
  ])
    assert.equal(validHavoc({ ...s, havoc: { ...s.havoc, ...change } }), false)
})

test('a Mayhem incursion summons one optional boss without changing the objective', () => {
  const s = arena()
  s.mode = 'Mayhem'
  // Seed the next event roll to force a guardian incursion.
  s.havoc.seed = 1587
  s.havoc.turns = 11
  onTurn(s, api)
  const invader = s.foes.find((f) => f.invader)
  assert.equal(invader.type, 'v')
  api.strike(s, invader, 999)
  assert.equal(invader.phase, 2)
  api.strike(s, invader, 999)
  assert.equal(s.remaining, 1)
  assert.ok(validHavoc(s))
})

test('rockfall cannot strand an area or bury a pickup, marker, trap or hazard', () => {
  const s = arena()
  s.map = '#'.repeat(start) + '@...>' + '#'.repeat(s.map.length - start - 5)
  assert.ok(!collapseAt(s, start + 1))
  assert.ok(!collapseAt(s, start + 4))
  const room = arena()
  room.loot[start + 1] = 'Ember'
  room.traps.push(start + 2)
  room.havoc.bell = start + 3
  for (const p of [start, start + 1, start + 2, start + 3])
    assert.ok(!collapseAt(room, p))
  assert.ok(collapseAt(room, start + 4))
  assert.equal(room.map[start + 4], '#')
})

test('real Mayhem turns survive code transfer, including a pending surge and revisited map', async () => {
  const { fresh, act, enter } = await import('./play/game.mjs')
  const { validate, bundle, code, decode } = await import('./play/saves.mjs')
  const s = fresh(2)
  const original = s.foes.length
  act(s, 'Mode:Mayhem')
  act(s, 'Depart')
  assert.equal(s.foes.length, original * 3)
  act(s, 'Flood')
  act(s, 'Ward')
  act(s, 'Ward')
  assert.equal(s.turn, 3)
  assert.equal(s.havoc.casts, 2)
  assert.ok(Object.values(s.terrain).includes('water'))
  const clone = (await decode(await code(bundle(s)))).state
  for (const a of ['Ward', 'Wait', 'Wait']) {
    act(s, a)
    act(clone, a)
    assert.deepEqual(clone, s)
    validate(s)
  }
  assert.equal(s.havoc.casts, 0)
  const first = structuredClone(s.havoc)
  enter(s, 1)
  assert.equal(s.havoc.turns, 0)
  enter(s, 0)
  assert.deepEqual(s.havoc, first)
  validate(s)
  s.visited[1].havoc.barrels = [0]
  assert.throws(() => validate(s), /Invalid/)
})

test('the first Mayhem floor is prepared once after a shipwreck detour', async () => {
  const { act, fresh } = await import('./play/game.mjs')
  const { bundle, code, decode } = await import('./play/saves.mjs')
  const s = fresh(42)
  for (const a of ['Mode:Mayhem', 'Create', 'Branch', 'Return', 'Depart'])
    act(s, a)
  assert.equal(s.foes.length, 12)
  assert.ok(s.havoc)
  const restored = (await decode(await code(bundle(s)))).state
  const first = restored.havoc
  restored.town = true
  act(restored, 'Depart')
  assert.equal(restored.havoc, first)
  assert.equal(restored.foes.length, 12)
})
