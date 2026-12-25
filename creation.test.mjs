import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, act, stats } from './play/game.mjs'
import { portraits, portraitCount, portraitPos } from './play/portraits.mjs'
import { init, startBase } from './play/adventure.mjs'
import { bundle, backup, code, decode, validate } from './play/saves.mjs'

test('roster provides at least 10 portraits with 5 male and 5 female options', () => {
  assert.ok(portraitCount >= 10)
  assert.equal(portraits.filter((p) => p.gender === 'Male').length, 5)
  assert.equal(portraits.filter((p) => p.gender === 'Female').length, 5)
  assert.equal(new Set(portraits.map((p) => p.id)).size, portraitCount)
  assert.equal(portraitPos(0), '0% 0%')
  assert.equal(portraitPos(4), '100% 0%')
  assert.equal(portraitPos(5), '0% 100%')
  assert.equal(portraitPos(9), '100% 100%')
})

test('character creation allows selecting all 10 portraits, refunding starting points, and locks on departure', async () => {
  const s = fresh(2026)
  assert.equal(s.created, false)
  assert.equal(s.started, false)

  for (let i = 0; i < portraitCount; i++) {
    act(s, 'Portrait:' + i)
    assert.equal(s.portrait, i)
  }
  act(s, 'Portrait:10')
  assert.equal(s.portrait, 9)
  act(s, 'Portrait:-1')
  assert.equal(s.portrait, 9)
  act(s, 'Portrait:')
  assert.equal(s.portrait, 9)

  // Allocate and refund Constitution & Intelligence before departure
  const initialHp = s.hp
  const initialMp = s.mp
  act(s, 'Constitution')
  act(s, 'Intelligence')
  assert.equal(s.points, 0)
  assert.equal(s.base.Constitution, startBase.Constitution + 1)
  assert.equal(s.base.Intelligence, startBase.Intelligence + 1)
  assert.equal(s.hp, initialHp + 4)
  assert.equal(s.mp, initialMp + 3)

  act(s, 'Refund:Constitution')
  act(s, 'Refund:Intelligence')
  assert.equal(s.points, 2)
  assert.equal(s.base.Constitution, startBase.Constitution)
  assert.equal(s.base.Intelligence, startBase.Intelligence)
  assert.equal(s.hp, initialHp)
  assert.equal(s.mp, initialMp)

  // Cannot refund below starting base
  act(s, 'Refund:Strength')
  assert.equal(s.base.Strength, startBase.Strength)
  assert.equal(s.points, 2)

  // Spend both points on Dexterity, pick Scout/Herbalist/Ironman and finish creation
  act(s, 'Dexterity')
  act(s, 'Dexterity')
  act(s, 'Scout')
  act(s, 'Background:Herbalist')
  act(s, 'Mode:Ironman')
  s.name = 'Astrid'
  act(s, 'Create')
  assert.equal(s.created, true)
  assert.equal(s.started, false)

  // Save & restore code preserves all character creation choices including portrait 9
  const restored = await decode(await code(bundle(s)))
  assert.deepEqual(restored.state, s)
  assert.equal(restored.state.portrait, 9)
  assert.equal(restored.state.created, true)

  // Depart locks character creation & refunds
  act(s, 'Depart')
  assert.equal(s.started, true)
  act(s, 'Portrait:1')
  act(s, 'Refund:Dexterity')
  act(s, 'Mode:Story')
  assert.equal(s.portrait, 9)
  assert.equal(s.base.Dexterity, startBase.Dexterity + 2)
  assert.equal(s.mode, 'Ironman')
  assert.ok(s.hp <= stats(s).HP && s.mp <= stats(s).MP)
})

test('NG+ blocks refunding inherited stats and legacy saves without created validate and initialise properly', async () => {
  const ng = fresh(101)
  ng.cycle = 1
  ng.base.Strength = 8
  act(ng, 'Refund:Strength')
  assert.equal(ng.base.Strength, 8)

  // Legacy saves omitting `created`
  for (const [edits, expectedCreated] of [
    [{ started: false, turn: 0 }, false],
    [{ started: true, turn: 0 }, true],
    [{ started: false, turn: 3 }, true],
    [{ started: false, turn: 0, daily: '2026-12-25' }, true],
    [{ started: false, turn: 0, custom: fresh(5).map }, true],
    [{ started: false, turn: 0, cycle: 1 }, true],
  ]) {
    const legacy = fresh(55)
    Object.assign(legacy, edits)
    delete legacy.created
    validate(legacy)
    init(legacy)
    assert.equal(legacy.created, expectedCreated)
  }
})

test('save validation accepts portraits 0..9 and rejects out-of-range portrait or invalid created flag', async () => {
  const s = fresh(77)
  act(s, 'Portrait:9')
  validate(s)
  for (const bad of [{ portrait: -1 }, { portrait: 10 }, { created: 'yes' }]) {
    await assert.rejects(decode(await backup(bundle({ ...s, ...bad }))))
  }
})
