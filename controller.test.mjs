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

import { rows, ask } from './play/prompts.mjs'
import { readFileSync } from 'node:fs'

test('the controller keyboard covers save and dungeon code alphabets', () => {
  const keys = rows.join('')
  for (const character of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_=.#@*>^')
    assert.ok((keys + keys.toUpperCase()).includes(character), character)
})

test('all gameplay decisions use in-game confirmations', () => {
  for (const name of ['coast', 'ui', 'panels', 'save-panel']) {
    const source = readFileSync('play/' + name + '.js', 'utf8')
    assert.doesNotMatch(source, /\b(?:confirm|prompt|alert)\s*\(/)
  }
})

test('confirm and cancel resolve before the browser delivers a close event', async (t) => {
  const buttons = []
  const original = globalThis.document
  t.after(() => {
    if (original) globalThis.document = original
    else delete globalThis.document
  })
  globalThis.document = {
    body: { append() {} },
    createElement(tag) {
      const el = {
        append() {},
        setAttribute() {},
        addEventListener() {},
        showModal() {},
        close() {},
      }
      if (tag === 'button') buttons.push(el)
      return el
    },
  }
  for (const accepted of [false, true]) {
    buttons.length = 0
    const decision = ask('Restore?')
    assert.equal(buttons[0].textContent, 'Cancel')
    assert.equal(buttons[0].autofocus, true)
    buttons[Number(accepted)].onclick()
    assert.equal(await decision, accepted)
  }
})
