import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, enter } from './play/game.mjs'
import { coast, choose, scenes } from './play/story.mjs'
import { leaf } from './play/journal.mjs'
import { bundle, backup, decode, code, validate } from './play/saves.mjs'

test('each choice adds its own reflection without revealing future pages', () => {
  for (const [i, row] of scenes.slice(0, -1).entries()) {
    const entries = new Set()
    for (const [j] of row.slice(4).entries()) {
      const s = fresh(22)
      const c = coast(s)
      c.furthest = i
      for (let k = 0; k < i; k++) choose(s, 0)
      const before = leaf(s, i).prose.length
      choose(s, j)
      const after = leaf(s, i).prose
      assert.equal(after.length, before + 1)
      entries.add(after[1])
    }
    assert.equal(entries.size, row.length - 4)
  }
})
test('older pages retain encounters, rescues and editable notes in both portable formats', async () => {
  const s = fresh(45),
    c = coast(s)
  s.started = true
  choose(s, 1)
  s.corpses.push({ type: 'r', pos: s.pos })
  enter(s, 1)
  s.rescues = [0]
  c.furthest = 1
  c.arrivals = { 0: 0, 1: 3 }
  c.notes = {
    0: encodeURIComponent('Edda & the sea <3'),
    1: encodeURIComponent('海'.repeat(200)),
  }
  for (const input of [await backup(bundle(s)), await code(bundle(s))]) {
    const { state } = await decode(input)
    assert.deepEqual(state.coast, c)
    assert.match(leaf(state, 0).prose.join(' '), /caught the tooth.*grave rat/)
    assert.match(leaf(state, 1).prose.join(' '), /Edda’s echo/)
  }
  c.notes = 'broken'
  assert.throws(() => validate(s))
})
