import test from 'node:test'
import assert from 'node:assert/strict'
import { creatureFilter } from './play/visuals.mjs'
import { act, fresh, monsters, spells } from './play/game.mjs'
import { newItems, gearInfo } from './play/arsenal.mjs'
import { character, panels } from './play/panels.js'
import { bestiary, equipment, spellbook } from './play/field-guide.mjs'

test('all monster plates are reachable, in discovery order, without spoiling unseen entries', () => {
  const s = fresh(36)
  s.bestiary = ['r', 'tide0', 'beast11t16']
  const html = bestiary(s, {})
  assert.ok(
    html.indexOf(monsters.beast11t16[0]) < html.indexOf(monsters.tide0[0]),
  )
  assert.match(html, /beast-art/)
  assert.ok(html.includes(creatureFilter(16)))
  assert.match(html, /coast-art/)
  assert.match(html, /Base HP 7 · Power 3/)
  const locked = bestiary(s, { scope: 'hidden', kind: 'hunter' })
  assert.match(locked, /Unseen/)
  assert.doesNotMatch(locked, /Base HP|beast-art/)
  assert.ok(!locked.includes(monsters.hunter0[0]))
  const foe = bestiary(s, { kind: 'guardian' })
  assert.ok(foe.includes(monsters.tide0[0]))
  assert.doesNotMatch(foe, /Grave rat/)
  s.bestiary = Object.keys(monsters)
  const names = []
  for (let page = 0; page * 6 < s.bestiary.length; page++) {
    const entry = bestiary(s, { page })
    const cards = [...entry.matchAll(/<strong>(.*?)<\/strong>/g)]
    assert.ok(cards.length > 0 && cards.length <= 6)
    names.push(...cards.map((m) => m[1]))
  }
  assert.deepEqual(names, s.bestiary.map((id) => monsters[id][0]).reverse())
})

test('filtered gear uses original indexes, hides sealed traits and handles a shrinking last page', () => {
  const s = fresh(37)
  const legendary = Object.keys(newItems).find((id) =>
    gearInfo(id).startsWith('Legendary'),
  )
  s.relics.relic55 = { name: legendary, number: 55, known: false }
  s.pack = ['relic55', legendary]
  const view = { store: 'pack' }
  let rows = equipment(s, view)
  assert.match(rows, /Sealed weapon #55/)
  assert.equal(rows.split(gearInfo(legendary)).length, 2)
  s.pack = ['Iron helm', ...Array(6).fill('Hand axe'), 'Iron sword']
  Object.assign(view, { slot: 'Weapon', page: 1 })
  rows = equipment(s, view)
  assert.match(rows, /Move:7:pack-chest/)
  assert.doesNotMatch(rows, /Hand axe/)
  act(s, 'Move:7:pack-chest')
  assert.deepEqual(s.chest, ['Iron sword'])
  assert.match(equipment(s, view), /Hand axe/)
  assert.equal(view.page, 0)
  s.town = false
  view.store = 'chest'
  assert.doesNotMatch(equipment(s, view), /Town chest|Iron sword|museum/)
  assert.equal(view.store, 'all')
})

test('the spellbook retains the hotbar slot across pages, keeps unlearnt spells read-only and exposes every school', () => {
  const s = fresh(38)
  s.known = ['Fire bolt']
  s.hotbar = ['Fire bolt']
  const book = spellbook(s, { show: 'all', school: 'Elemental' })
  assert.match(book, /Focus:Elemental/)
  assert.match(book, /Not yet learnt/)
  assert.doesNotMatch(book, /data-do="Pin:/)
  s.known = spells.map(([id]) => id)
  s.hotbar = s.known.slice(0, 10)
  const prepared = spellbook(s, { show: 'prepared', page: 1, hot: '9' })
  assert.match(prepared, /value="9" selected/)
  assert.match(prepared, /data-do="Pin:Second wind"/)
  assert.match(prepared, /data-do="Second wind" disabled/)
  s.town = false
  s.mp = 0
  assert.match(spellbook(s, { show: 'affordable' }), /No spells match/)
  const names = []
  for (let page = 0; page * 6 < spells.length; page++) {
    const html = spellbook(s, { page })
    names.push(...[...html.matchAll(/data-do="Pin:([^"]+)"/g)].map((m) => m[1]))
  }
  assert.deepEqual(names, s.known)
})

test('character rules are locked in trials, dailies and started runs', () => {
  const s = fresh(39)
  for (const mode of ['Story', 'Classic', 'Ironman', 'Mayhem'])
    assert.ok(character(s).includes('Mode:' + mode))
  for (const patch of [
    { started: true },
    { custom: s.map },
    { daily: '2026-01-01' },
  ])
    assert.doesNotMatch(character({ ...s, ...patch }), /Mode:/)
})

function setup(t, s) {
  const original = globalThis.document
  t.after(() => {
    if (original) globalThis.document = original
    else delete globalThis.document
  })
  const dlg = {
    showModal() {
      this.open = true
    },
    close() {
      this.open = false
    },
  }
  const nodes = {
    adventure: dlg,
    tools: {},
    detail: {
      querySelector(selector) {
        if (selector === '.guide-pages')
          return {
            querySelector: (key) => ({
              focus() {
                nodes.active = key
              },
            }),
            scrollIntoView() {},
          }
        return {
          focus() {
            nodes.active = selector
          },
        }
      },
    },
    feedback: {},
    sections: { querySelector: () => ({ focus() {} }) },
  }
  globalThis.document = { getElementById: (id) => nodes[id] }
  const click = (dataset) =>
    dlg.onclick({ target: { closest: () => ({ dataset }) } })
  panels(
    () => s,
    (a) => act(s, a),
    () => {},
    () => {},
    null,
    () => {
      assert.equal(dlg.open, false)
      nodes.undertowOpen = true
    },
  )
  nodes.tools.onclick()
  return {
    click,
    nodes,
    change: (guide, value) =>
      dlg.onchange({ target: { dataset: { guide }, value } }),
  }
}

test('Adventure closes before the Undertow opens and the voyage atlas keeps only local actions', async (t) => {
  const s = fresh(40)
  const { click, nodes } = setup(t, s)
  assert.match(nodes.detail.innerHTML, /data-do="Open:Passage"/)
  await click({ do: 'Open:Passage' })
  assert.ok(nodes.undertowOpen)
  nodes.tools.onclick()
  await click({ section: 'Atlas' })
  assert.match(nodes.detail.innerHTML, /data-do="Road"/)
  s.voyage = { floor: 1, kind: 'campaign' }
  await click({ section: 'Atlas' })
  assert.doesNotMatch(
    nodes.detail.innerHTML,
    /data-do="(Travel|Road|Branch|Return|Rumour)/,
  )
  assert.match(nodes.detail.innerHTML, /data-do="Search"/)
})

test('controller selections keep their focus, page and independent section filters', async (t) => {
  const s = fresh(41)
  s.bestiary = Object.keys(monsters)
  const { click, change, nodes } = setup(t, s)
  await click({ section: 'Bestiary' })
  change('page', '5')
  assert.match(nodes.detail.innerHTML, /31–36 of/)
  assert.equal(nodes.active, '[data-guide="page"]')
  await click({ do: 'Page:next' })
  assert.match(nodes.detail.innerHTML, /37–42 of/)
  assert.equal(nodes.active, '[data-do="Page:next"]:enabled')
  await click({ section: 'Magic' })
  change('show', 'all')
  change('page', '3')
  assert.match(nodes.detail.innerHTML, /19–24 of/)
  await click({ section: 'Bestiary' })
  assert.match(nodes.detail.innerHTML, /37–42 of/)
  change('kind', 'coast')
  assert.match(nodes.detail.innerHTML, /1–5 of 5/)
  assert.equal(nodes.active, '[data-guide="kind"]')
  await click({ section: 'Magic' })
  assert.match(nodes.detail.innerHTML, /19–24 of/)
})

test('casting Undertow dispatches the spell without opening Passage', async (t) => {
  const s = fresh(42)
  s.known.push('Undertow')
  act(s, 'Depart')
  s.foes[0].pos = s.pos + 1
  const { click, nodes } = setup(t, s)
  await click({ section: 'Magic' })
  assert.match(nodes.detail.innerHTML, /data-do="Undertow" [^>]*>Cast/)
  await click({ do: 'Undertow' })
  assert.equal(s.turn, 1)
  assert.equal(nodes.adventure.open, false)
  assert.ok(!nodes.undertowOpen)
})
