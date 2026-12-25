import test from 'node:test'
import assert from 'node:assert/strict'
import { reader, neighbour } from './play/controller.mjs'

function pad(button, axes = [0, 0]) {
  return {
    axes,
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === button })),
  }
}

test('Steam layout maps standard buttons, with a neutral release between actions', () => {
  const read = reader()
  const keys = 'A B X Y LB RB LT RT View Menu L3 R3 Up Down Left Right'.split(
    ' ',
  )
  for (const [i, key] of keys.entries()) {
    assert.equal(read(pad(i), 0, false), key)
    assert.equal(read(pad(i), 1000, false), undefined)
    assert.equal(read(pad(), 1010, false), undefined)
  }
})

test('stick drift, diagonals and holding a direction cannot spend extra turns', () => {
  const read = reader()
  const move = (x, y) => read(pad(null, [x, y]), 0, false)
  assert.equal(move(0.4, 0), undefined)
  assert.equal(move(0.8, -0.65), 'Right')
  assert.equal(move(0.4, -0.9), undefined)
  assert.equal(move(0, 0), undefined)
  assert.equal(move(0, -0.8), 'Up')
})

test('only navigation directions repeat in a menu', () => {
  const read = reader()
  assert.equal(read(pad(12), 0, true), 'Up')
  assert.equal(read(pad(12), 350, true), undefined)
  assert.equal(read(pad(12), 450, true), 'Up')
  assert.equal(read(pad(12), 500, true), undefined)
  read(pad(), 510, true)
  assert.equal(read(pad(0), 520, true), 'A')
  assert.equal(read(pad(0), 2000, true), undefined)
})

test('spatial navigation prefers aligned controls and bumpers wrap', () => {
  const items = [
    [0, 0],
    [80, 0],
    [0, 40],
    [80, 40],
  ].map(([left, top]) => ({
    getBoundingClientRect: () => ({ left, top, width: 60, height: 30 }),
  }))
  assert.equal(neighbour(items, items[0], 'Down'), items[2])
  assert.equal(neighbour(items, items[3], 'Left'), items[2])
  assert.equal(neighbour(items, items[0], 'LB'), items[3])
  assert.equal(neighbour(items, items[3], 'RB'), items[0])
})
