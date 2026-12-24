import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, act, stats, path, maps, items } from './play/game.mjs'

test('all objectives and loot are reachable', () => {
  for (const [depth, map] of maps.entries()) {
    assert.equal(map.length, 187)
    for (let i = 0; i < map.length; i++)
      if (map[i] !== '#' && map[i] !== '@')
        assert.ok(
          path({ depth }, map.indexOf('@'), i).length,
          depth + ' / ' + i,
        )
  }
})
test('gear swaps, loot and point limits', () => {
  const s = fresh()
  act(s, 'Hand axe')
  assert.equal(stats(s).Attack, 9)
  act(s, 'Weapon')
  assert.equal(stats(s).Attack, 4)
  for (let i = 0; i < 3; i++) act(s, 'Intelligence')
  assert.equal(stats(s).Intelligence, 6)
  assert.equal(s.turn, 0)
  act(s, -17)
  act(s, -17)
  assert.ok(s.pack.includes('Kite shield'))
  act(s, 'Kite shield')
  assert.equal(stats(s).Armour, 3)
})
test('spells consume mana only with valid targets', () => {
  const s = fresh()
  act(s, 'Mend')
  act(s, 'Hoarfrost')
  assert.equal(s.turn, 0)
  act(s, 'Fire bolt')
  assert.equal(s.mp, 12)
  assert.equal(s.xp, 5)
  assert.equal(s.loot[107], 'Healing flask')
  act(s, 'Ward')
  assert.equal(s.ward, 5)
  s.poison = 3
  act(s, 'Mend')
  assert.equal(s.poison, 0)
})
test('frost stops adjacent foes for two subsequent actions', () => {
  const s = fresh()
  s.foes = [{ type: 's', hp: 16, pos: s.pos + 1, ice: 0, hits: 0 }]
  act(s, 'Hoarfrost')
  act(s, 'Wait')
  act(s, 'Wait')
  assert.equal(s.hp, 34)
  act(s, 'Wait')
  assert.equal(s.hp, 29)
})
test('death ends play', () => {
  const s = fresh()
  for (let i = 0; i < 50; i++) act(s, 'Wait')
  assert.equal(s.hp, 0)
  const turn = s.turn
  act(s, 'Flask')
  assert.equal(s.turn, turn)
})
test('complete an expedition with normal actions', () => {
  const s = fresh()
  act(s, 'Hand axe')
  act(s, 'Bone charm')
  function travel(depth, goal) {
    while (!s.end && s.depth === depth && s.pos !== goal && s.turn < 300) {
      while (s.points) act(s, 'Strength')
      for (const name of [
        'Kite shield',
        'War gloves',
        'Frostbrand',
        'Salt mail',
      ])
        if (s.pack.includes(name)) act(s, name)
      if (s.hp < 18 && s.flasks) act(s, 'Flask')
      else act(s, path(s, s.pos, goal)[0] - s.pos)
    }
    assert.ok(s.depth > depth || s.pos === goal, JSON.stringify(s))
  }
  travel(0, 37)
  travel(0, 127)
  for (let d = 0; d < 3; d++) {
    if (d === 1) travel(d, maps[d].lastIndexOf('C'))
    if (d < 2) travel(d, maps[d].indexOf('*'))
    travel(d, maps[d].indexOf('>'))
  }
  assert.match(s.end, /safe/)
  assert.equal(s.embers, 2)
  assert.ok(s.level > 1)
  assert.ok(Object.values(s.gear).every((name) => !name || items[name]))
})
