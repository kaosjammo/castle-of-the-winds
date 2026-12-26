import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, act, stats } from './play/game.mjs'
import { bundle, code, decode, validate } from './play/saves.mjs'
import {
  disciplineOptions,
  disciplineStatus,
  echoPosition,
  validDiscipline,
} from './play/disciplines.mjs'

function hero(name) {
  const s = fresh(71)
  act(s, 'Path:Learn:' + name)
  assert.equal(s.discipline.name, name)
  act(s, 'Depart')
  // A clear sight line independent of the random placements on this floor.
  s.pos = s.map.indexOf('....')
  assert.ok(s.pos > 0)
  s.terrain = {}
  s.traps = []
  s.loot = {}
  s.foes = []
  return s
}
function spawn(s, offset, type = 's', hp = 80) {
  const f = { pos: s.pos + offset, hp, max: hp, type, hits: 0, ice: 20 }
  s.foes.push(f)
  return f
}

test('disciplines are opt-in, learnable only in town and distinct from a calling', () => {
  const s = fresh(7)
  assert.equal(s.discipline, undefined)
  assert.ok(validDiscipline(s))
  const paths = disciplineOptions(s)
  assert.equal(paths.length, 12)
  for (const [choice] of paths) {
    act(s, choice)
    assert.equal(s.role, 'Warden')
    assert.match(disciplineStatus(s), /rank 1/)
    validate(s)
  }
  act(s, 'Depart')
  const name = s.discipline.name
  act(s, paths[0][0])
  assert.equal(s.discipline.name, name)
  assert.equal(s.turn, 0)
})

test('blood costs are non-lethal, mastery unlocks a signature and then a portable gift', () => {
  const s = hero('Blood Knight')
  const f = spawn(s, 1, 'r', 1)
  s.hp = 4
  act(s, 'Path:Blood')
  assert.equal(s.hp, 4)
  assert.equal(s.turn, 0)
  s.hp = 10
  act(s, 'Path:Blood')
  assert.equal(s.hp, 9)
  assert.ok(!s.foes.includes(f))
  for (let i = 1; i < 12; i++) {
    spawn(s, 1, 'r', 1)
    act(s, 1)
    assert.equal(
      disciplineOptions(s).some(([id]) => id === 'Path:Master'),
      i >= 3,
    )
  }
  act(s, 'Town')
  act(s, 'Path:Learn:Berserker')
  act(s, 'Path:Keep:Blood Knight')
  assert.equal(s.discipline.legacy, 'Blood Knight')
  act(s, 'Depart')
  const attack = stats(s).Attack
  s.hp = 12
  assert.ok(stats(s).Attack > attack)
  spawn(s, 1, 'r', 1)
  act(s, 'Path:Cleave')
  assert.equal(s.hp, 15)
  validate(s)
})

test('chronomancy rewinds the hero after a portable restore without copying loot or resetting turns', async () => {
  const s = hero('Chronomancer')
  const start = s.pos
  s.traps.push(start + 1)
  s.loot[start + 1] = 'Healing flask'
  const { hp, mp, flasks } = s
  act(s, 1)
  assert.ok(s.hp < hp)
  assert.equal(s.flasks, flasks + 1)
  const restored = (await decode(await code(bundle(s)))).state
  const blocked = spawn(restored, -1)
  act(restored, 'Path:Rewind0')
  assert.equal(restored.pos, start + 1)
  assert.equal(restored.mp, mp)
  restored.foes.splice(restored.foes.indexOf(blocked), 1)
  act(restored, 'Path:Rewind0')
  assert.equal(restored.pos, start)
  assert.equal(restored.hp, hp)
  assert.equal(restored.mp, mp - 5)
  assert.equal(restored.flasks, flasks + 1)
  assert.equal(restored.loot[start + 1], undefined)
  assert.equal(restored.turn, 1)
  assert.equal(echoPosition(restored), start + 1)
  const target = spawn(restored, 3)
  act(restored, 'Wait')
  assert.ok(target.hp < target.max)
  act(restored, 'Wait')
  assert.equal(echoPosition(restored), null)
  validate(restored)
})

test('fever spreads just one tile each turn and flooded tiles conduct beyond the first target', () => {
  const s = hero('Plague Doctor')
  const [a, b, c] = [1, 2, 3].map((i) => spawn(s, i))
  act(s, 'Path:Fever')
  assert.ok(a.hp < a.max)
  assert.ok(b.fever && b.hp === b.max)
  assert.equal(c.fever, undefined)
  act(s, 'Wait')
  assert.ok(c.fever && c.hp === c.max)
  validate(s)
  const t = hero('Stormcaller')
  const [x, y, z] = [1, 2, 3].map((i) => spawn(t, i))
  t.terrain[z.pos] = 'vault'
  act(t, 'Path:Flood')
  act(t, 'Path:Arc')
  assert.ok(x.hp < x.max && y.hp < y.max)
  assert.equal(z.hp, z.max)
  assert.equal(t.terrain[z.pos], 'vault')
  validate(t)
})

test('a necromancer consumes a real corpse, then orders the risen to guard or finish the weakest foe', () => {
  const s = hero('Necromancer')
  spawn(s, 1, 'r', 1)
  act(s, 1)
  act(s, 'Path:Raise')
  assert.equal(s.corpses.length, 0)
  assert.equal(s.discipline.dead, 1)
  const strong = spawn(s, 1)
  const weak = spawn(s, 2, 'r', 4)
  const armour = stats(s).Armour
  act(s, 'Path:Order:Guard')
  assert.ok(stats(s).Armour > armour)
  act(s, 'Wait')
  assert.equal(weak.hp, 4)
  act(s, 'Path:Order:Cull')
  act(s, 'Wait')
  assert.equal(weak.hp, 2)
  assert.equal(strong.hp, strong.max)
  validate(s)
})

test('the pack ignores unique enemies and can breed two captured species and evolve a leader', () => {
  const s = hero('Beastmaster')
  const unique = spawn(s, 1, 'r', 1)
  for (const key of [
    'mark',
    'rivalName',
    'omen',
    'raid',
    'captor',
    'pursuer',
    'elite',
  ]) {
    unique[key] = true
    act(s, 'Path:Snare')
    assert.equal(s.turn, 0, key)
    delete unique[key]
  }
  act(s, 'Path:Snare')
  spawn(s, 1, 'a', 6)
  act(s, 'Path:Snare')
  assert.equal(s.discipline.stable.length, 2)
  assert.equal(s.kills, 0)
  assert.equal(s.foes.length, 0)
  s.herbs = 6
  act(s, 'Town')
  act(s, 'Path:Breed')
  const baby = s.discipline.stable[0]
  assert.deepEqual(baby, { breed: 1, trait: 0, stage: 0, wins: 0 })
  act(s, 'Depart')
  for (let i = 0; i < 3; i++) {
    spawn(s, 1, 'r', 1)
    act(s, 'Wait')
  }
  act(s, 'Town')
  act(s, 'Path:Evolve')
  assert.equal(baby.stage, 1)
  assert.equal(baby.wins, 0)
  validate(s)
})

test('a mimic learns marked powers and a curse adds both damage and risk', () => {
  const s = hero('Mimic')
  spawn(s, 1, 'v', 1).mark = true
  act(s, 1)
  assert.deepEqual(s.discipline.powers, [0])
  const prey = spawn(s, 1)
  act(s, 'Path:Stolen0')
  assert.ok(prey.fever)
  validate(s)
  const t = hero('Cursed Saint')
  const armour = stats(t).Armour
  const hp = t.hp
  act(t, 'Path:Vow')
  assert.equal(t.hp, hp - 3)
  assert.equal(stats(t).Armour, armour - 1)
  const pair = [spawn(t, 1), spawn(t, 2)]
  act(t, 'Path:Judgement')
  assert.ok(pair.every((f) => f.hp < f.max))
  validate(t)
})

test('a hireling fights, a rune bursts once and a lantern keeper burns blood for mana', () => {
  const s = hero('Merchant King')
  act(s, 'Town')
  const gold = s.gold
  act(s, 'Path:Hire')
  assert.equal(s.gold, gold - 15)
  act(s, 'Depart')
  const target = spawn(s, 3)
  act(s, 'Wait')
  assert.ok(target.hp < target.max)
  const t = hero('Rune smith')
  t.discipline.practice['Rune smith'] = 4
  const victim = spawn(t, 2)
  act(t, 'Path:Rune')
  act(t, 'Path:Master')
  assert.deepEqual(t.glyphs, {})
  assert.ok(victim.hp < victim.max)
  act(t, 'Path:Master')
  assert.equal(t.turn, 2)
  const u = hero('Lantern keeper')
  u.mp = 1
  const burnt = spawn(u, 2)
  act(u, 'Path:Brand')
  assert.ok(burnt.burn)
  assert.equal(u.mp, 3)
  for (const save of [s, t, u]) validate(save)
})

test('malformed imported histories, powers and minion rosters are rejected', () => {
  const s = hero('Chronomancer')
  act(s, 'Wait')
  for (const change of [
    (d) => (d.name = 'constructor'),
    (d) => (d.frames[0].pos = -1),
    (d) => (d.frames[0].hp = 0),
    (d) => (d.frames[0].turn = s.turn),
    (d) => (d.frames[0].seal = 'wrong'),
    (d) => (d.frames[0].injury = -1),
    (d) => (d.legacy = 'Berserker'),
    (d) => (d.crew = 100),
    (d) => d.stable.push({ trait: -1 }),
    (d) => (d.powers = [0, 0]),
  ]) {
    const copy = structuredClone(s)
    change(copy.discipline)
    assert.equal(validDiscipline(copy), false)
    assert.throws(() => validate(copy))
  }
})

test('each rank-two signature resolves once and observes its recovery time', () => {
  for (const [choice] of disciplineOptions(fresh(7))) {
    const name = choice.split(':')[2]
    const s = hero(name)
    const d = s.discipline
    d.practice[name] = 4
    d.crew = 1
    d.dead = 1
    d.stable = [{ breed: 2, trait: 1, stage: 0, wins: 0 }]
    d.vows = 1
    s.glyphs[s.pos] = 14
    spawn(s, 1).fever = 4
    spawn(s, 2)
    act(s, 'Path:Master')
    assert.equal(s.turn, 1, name)
    assert.equal(d.ready, 5, name)
    assert.equal(s.mp, 10, name)
    act(s, 'Path:Master')
    assert.equal(s.turn, 1, name)
    validate(s)
  }
})

test('a chronomancer can rewind up to three turns, but never into another floor', () => {
  const s = hero('Chronomancer')
  s.discipline.practice.Chronomancer = 12
  const start = s.pos
  for (let i = 0; i < 3; i++) act(s, 1)
  assert.equal(s.pos, start + 3)
  const other = structuredClone(s)
  other.depth++
  act(other, 'Path:Rewind2')
  assert.equal(other.pos, start + 3)
  assert.equal(other.mp, s.mp)
  act(s, 'Path:Rewind2')
  assert.equal(s.pos, start)
  assert.equal(s.turn, 3)
  assert.equal(s.discipline.frames.length, 0)
  validate(s)
})

test('a Mimic steals the gaoler’s regional power and can only rob the same target once', () => {
  const s = hero('Mimic')
  spawn(s, 1, 'tide6', 1).mark = true
  act(s, 1)
  assert.ok(
    disciplineOptions(s).some(
      ([id, title]) => id === 'Path:Stolen5' && title.includes('Cutpurse'),
    ),
  )
  const gold = s.gold
  spawn(s, 1)
  act(s, 'Path:Stolen5')
  act(s, 'Path:Stolen5')
  assert.equal(s.gold, gold + 3)
  validate(s)
})
