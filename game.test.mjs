import test from 'node:test'
import assert from 'node:assert/strict'
import {act,fresh,path,cells} from './play/game.mjs'

test('walls and equipment changes cost no turns',()=>{
  const s=fresh()
  act(s,-1)
  act(s,'weapon')
  assert.equal(s.turn,0)
  assert.equal(s.pos,92)
  assert.ok(s.axe)
})

test('collect both embers and relight the beacon',()=>{
  const s=fresh()
  act(s,'weapon')
  for (const goal of [cells.indexOf('e'),cells.lastIndexOf('e'),cells.indexOf('b')]) {
    while(s.pos!==goal && !s.end && s.turn<100) {
      if (s.hp<=10 && s.flasks) act(s,'heal')
      else act(s,path(s.pos,goal)[0]-s.pos)
    }
    assert.equal(s.pos,goal)
  }
  assert.equal(s.embers.length,2)
  assert.match(s.end,/safe/)
})
