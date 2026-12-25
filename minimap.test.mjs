import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, act, enter } from './play/game.mjs'
import { view, distance } from './play/adventure.mjs'
import { width, height } from './play/world.mjs'
import { coast, bond } from './play/story.mjs'
import { task } from './play/errands.mjs'
import {
  minimapSnapshot,
  minimapCellFromPoint,
  viewportFraction,
  drawMinimap,
  isDisguisedMimic,
} from './play/minimap.mjs'

function mockContext(w = 460, h = 300) {
  const calls = []
  const record = (name) => (...args) => calls.push([name, ...args])
  return {
    calls,
    canvas: { width: w, height: h },
    save: record('save'),
    restore: record('restore'),
    fillRect: record('fillRect'),
    strokeRect: record('strokeRect'),
    beginPath: record('beginPath'),
    closePath: record('closePath'),
    moveTo: record('moveTo'),
    lineTo: record('lineTo'),
    arc: record('arc'),
    fill: record('fill'),
    stroke: record('stroke'),
    translate: record('translate'),
    rotate: record('rotate'),
    createRadialGradient: () => ({ addColorStop() {} }),
  }
}

test('minimap respects fog of war and never leaks unexplored tiles or hidden foes', () => {
  const s = fresh(7)
  act(s, 'Depart')
  const visible = view(s)
  const seen = new Set([...s.seen, ...s.charted, ...visible])
  const snap = minimapSnapshot(s)

  assert.equal(snap.width, width)
  assert.equal(snap.height, height)
  assert.equal(snap.cells.length, width * height)
  assert.ok(snap.explored > 0 && snap.explored <= snap.total)
  assert.equal(snap.percent, Math.round((snap.explored / snap.total) * 100))
  assert.equal(snap.cells[s.pos].hero, true)
  assert.equal(snap.cells[s.pos].visibility, 'visible')

  for (let i = 0; i < snap.cells.length; i++) {
    const c = snap.cells[i]
    if (!seen.has(i)) {
      assert.equal(c.visibility, 'unexplored')
      assert.equal(c.kind, 'unexplored')
      assert.equal(c.foe, null)
      assert.equal(c.loot, null)
      assert.equal(c.terrain, null)
      assert.equal(c.trap, false)
      assert.equal(c.exit, false)
    }
    if (!visible.has(i)) {
      assert.equal(c.foe, null)
    }
  }
})

test('minimap hides uncharted caches until Search or detection charts them', () => {
  const s = fresh(11)
  act(s, 'Depart')
  const cacheTile = Number(
    Object.keys(s.terrain).find((k) => s.terrain[k] === 'cache'),
  )
  assert.ok(Number.isInteger(cacheTile))
  s.seen.push(cacheTile)
  assert.equal(minimapSnapshot(s).cells[cacheTile].terrain, null)

  s.charted.push(cacheTile)
  assert.equal(minimapSnapshot(s).cells[cacheTile].terrain, 'cache')
})

test('minimap disguises distant mimics as loot and reveals them up close or with sight', () => {
  const s = fresh(19)
  act(s, 'Depart')
  const visible = [...view(s)].filter(
    (i) => s.map[i] !== '#' && distance(s.pos, i) > 1 && !s.loot[i],
  )
  assert.ok(visible.length > 0)
  const mimicPos = visible[0]
  const mimic = {
    pos: mimicPos,
    type: 'beast4t0',
    hp: 20,
    max: 20,
    mark: false,
    ice: 0,
    hits: 0,
  }
  s.foes = [mimic]

  assert.equal(isDisguisedMimic(s, mimic), true)
  const disguisedSnap = minimapSnapshot(s)
  assert.equal(disguisedSnap.cells[mimicPos].foe, null)
  assert.equal(disguisedSnap.cells[mimicPos].loot, 'item')

  s.effects.sight = 5
  assert.equal(isDisguisedMimic(s, mimic), false)
  const revealedSnap = minimapSnapshot(s)
  assert.deepEqual(revealedSnap.cells[mimicPos].foe, { mark: false, ice: false })
  assert.equal(revealedSnap.cells[mimicPos].loot, null)
})

test('minimap exposes special markers: exit, ember, echo, marked foe, tracked clue, and final beacon', () => {
  const s = fresh(42)
  // Floor 0 has an Ember objective
  enter(s, 0)
  s.seen = Array.from({ length: width * height }, (_, i) => i)
  const ember = Number(Object.keys(s.loot).find((k) => s.loot[k] === 'Ember'))
  assert.ok(Number.isInteger(ember))
  assert.equal(minimapSnapshot(s).cells[ember].loot, 'ember')

  // Floor 1 has an Echo (Survivor) and a marked hunt target
  enter(s, 1)
  s.seen = Array.from({ length: width * height }, (_, i) => i)
  const exit = s.map.indexOf('>')
  const survivor = Number(
    Object.keys(s.loot).find((k) => s.loot[k] === 'Survivor'),
  )
  const hunted = s.foes.find((f) => f.mark)
  assert.ok(exit >= 0)
  assert.ok(Number.isInteger(survivor))
  assert.ok(hunted)
  // Bring hero within sight of the hunted foe to verify visible marked foe rendering
  s.pos = hunted.pos
  const snap = minimapSnapshot(s)
  assert.equal(snap.percent, 100)
  assert.equal(snap.cells[exit].exit, true)
  assert.equal(snap.cells[survivor].loot, 'survivor')
  assert.deepEqual(snap.cells[hunted.pos].foe, { mark: true, ice: false })
  assert.equal(snap.exitUnlocked, false)

  // Track a resident favour whose quest depth matches floor 1
  const residentIndex = 1
  const t = task(s, residentIndex)
  assert.equal(t.depth, 1)
  const c = coast(s)
  const b = bond(s, residentIndex)
  b.quest = 1
  b.clue = false
  c.tracking = residentIndex
  const clueSnap = minimapSnapshot(s)
  assert.ok(clueSnap.clue >= 0)

  // Final floor beacon flag and unlocked exit (false in branch/custom modes)
  enter(s, 11)
  s.remaining = 0
  const finalSnap = minimapSnapshot(s)
  assert.equal(finalSnap.finalBeacon, true)
  assert.equal(finalSnap.exitUnlocked, true)
  assert.equal(minimapSnapshot({ ...s, branch: {} }).finalBeacon, false)
  assert.equal(minimapSnapshot({ ...s, custom: s.map }).finalBeacon, false)
})

test('minimap hit-testing and zoomed viewport fractions handle boundaries cleanly', () => {
  assert.equal(minimapCellFromPoint(0, 0, 230, 150), 0)
  assert.equal(minimapCellFromPoint(229.9, 149.9, 230, 150), width * height - 1)
  assert.equal(minimapCellFromPoint(15, 25, 230, 150), 1 + 2 * width)
  assert.equal(minimapCellFromPoint(-1, 10, 230, 150), -1)
  assert.equal(minimapCellFromPoint(230, 10, 230, 150), -1)
  assert.equal(minimapCellFromPoint(10, 10, 0, 150), -1)

  assert.equal(viewportFraction(0, 0, 400, 300, 400, 300), null)
  assert.deepEqual(viewportFraction(100, 50, 200, 150, 400, 300), {
    x: 0.25,
    y: 50 / 300,
    w: 0.5,
    h: 0.5,
  })
})

test('drawMinimap renders all layers cleanly without DOM dependencies', () => {
  const s = fresh(15)
  act(s, 'Depart')
  const ctx = mockContext()
  const snap = drawMinimap(ctx, s, {
    hover: s.pos,
    viewport: { x: 0.1, y: 0.1, w: 0.5, h: 0.5 },
  })
  assert.ok(snap.explored > 0)
  assert.ok(ctx.calls.some(([name]) => name === 'fillRect'))
  assert.ok(ctx.calls.some(([name]) => name === 'arc'))
  assert.ok(ctx.calls.some(([name]) => name === 'strokeRect'))
})
