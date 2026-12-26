import test from 'node:test'
import assert from 'node:assert/strict'
import {
  creatureFilter,
  finalBeacon,
  foeDetails,
  pennant,
  still,
  terrainTile,
  warningMark,
  warningSigns,
} from './play/visuals.mjs'
import { beasts } from './play/codex.mjs'
import { atmosphere } from './play/cinema.js'

test('keep boss warnings above effects, leave occupied tiles legible and protect fog of war', () => {
  const entries = [
    { pos: 25, kind: 'bell' },
    { pos: 26, kind: 'rescue' },
    { pos: 27, kind: 'fire' },
    { pos: 27, kind: 'fire' },
    { pos: 27, kind: 'steam' },
    { pos: 27, kind: 'fracture' },
    { pos: 28, kind: 'nest' },
  ]
  const signs = warningSigns(entries, new Set([25, 26, 27]), new Set([25]))
  assert.deepEqual(signs, [
    { pos: 25, kind: 'bell', small: true, index: 0 },
    { pos: 26, kind: 'rescue', small: false, index: 0 },
    { pos: 27, kind: 'fracture', small: true, index: 0 },
    { pos: 27, kind: 'fire', small: true, index: 1 },
  ])
})

test('all beast strains have a distinct colour treatment and legacy bosses fall back safely', () => {
  const tiers = new Set(Object.values(beasts).map((m) => m[6]))
  const filters = new Set([...tiers].map(creatureFilter))
  assert.equal(filters.size, tiers.size)
  assert.ok(!filters.has(undefined))
  assert.equal(creatureFilter(undefined), 'none')
})

test('the last lock and the lighthouse use a beacon, the Abyss always has stairs', () => {
  assert.ok(finalBeacon({ depth: 11 }))
  assert.ok(!finalBeacon({ depth: 11, branch: {} }))
  assert.ok(!finalBeacon({ depth: 11, custom: true }))
  for (const kind of ['campaign', 'abyss']) {
    for (let floor = 1; floor <= 60; floor++) {
      assert.equal(
        finalBeacon({ depth: 11, voyage: { kind, floor } }),
        kind === 'campaign' && floor === 60,
      )
    }
  }
})

test('all ten wall emblems, hazard and elite marks use balanced canvas transforms', (t) => {
  globalThis.Path2D = class {
    constructor(d) {
      this.d = d
    }
  }
  t.after(() => delete globalThis.Path2D)
  let depth = 0
  const paths = new Set()
  const ctx = {
    save() {
      depth++
    },
    restore() {
      depth--
    },
    stroke(path) {
      if (path) paths.add(path.d)
    },
    arc() {},
    translate() {},
    scale() {},
    beginPath() {},
    clip() {},
    closePath() {},
    createRadialGradient() {
      return { addColorStop() {} }
    },
    fill() {},
    fillRect() {},
    moveTo() {},
    lineTo() {},
  }
  for (let i = 1; i <= 60; i++) pennant(ctx, i, 0, 0)
  assert.equal(paths.size, 11) // one shared border, ten heraldic emblems
  pennant(ctx, 61, 0, 0)
  assert.equal(paths.size, 11)
  for (const kind of [
    'water',
    'lava',
    'ice',
    'oil',
    'plate',
    'cache',
    'vault',
    'lever',
    'rubble',
  ])
    terrainTile(ctx, { 25: kind }, 25, 0, 0, 23)
  for (const kind of [
    'rescue',
    'bell',
    'barrel',
    'fire',
    'nest',
    'shock',
    'steam',
    'fracture',
  ]) {
    const n = paths.size
    warningMark(ctx, { kind, index: 0, small: true }, 0, 0)
    assert.ok(paths.size > n, kind)
  }
  for (const elite of ['Iron', 'Cinder', 'Leech']) {
    foeDetails(
      ctx,
      { mark: true, phase: 2, elite, fever: 2, faction: 'Ash' },
      0,
      0,
    )
  }
  const before = paths.size
  foeDetails(ctx, { raid: 0 }, 0, 0)
  assert.equal(paths.size, before + 1)
  assert.equal(depth, 0)
})

test('battery saving and reduced motion each suppress the weather loop', (t) => {
  let power = false,
    reduced = false
  globalThis.document = {
    documentElement: {
      classList: { contains: (name) => name === 'power-save' && power },
    },
  }
  globalThis.matchMedia = () => ({ matches: reduced })
  t.after(() => {
    delete globalThis.document
    delete globalThis.matchMedia
  })
  assert.equal(still(), false)
  power = true
  assert.equal(still(), true)
  atmosphere({}, 0)
  reduced = true
  power = false
  assert.equal(still(), true)
  atmosphere({}, 0)
})

test('off-screen combat stays hidden and motion reuses its frame without modifying the run', async (t) => {
  const { fresh } = await import('./play/game.mjs')
  const s = fresh(324)
  s.town = false
  const before = structuredClone(s)
  let frame,
    copies = 0,
    power = false
  const backing = { width: 1840, height: 1200, getContext: () => ctx }
  const ctx = new Proxy(
    {
      canvas: { width: 1840, height: 1200 },
      drawImage(image) {
        if (image === backing) copies++
      },
      createLinearGradient() {
        return { addColorStop() {} }
      },
      createRadialGradient() {
        return { addColorStop() {} }
      },
    },
    { get: (obj, name) => obj[name] ?? (() => {}) },
  )
  const globals = {
    Image: class {
      async decode() {}
    },
    Path2D: class {},
    document: {
      createElement: () => backing,
      documentElement: { classList: { contains: () => power } },
    },
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: (fn) => {
      frame = fn
    },
    cancelAnimationFrame: () => {
      frame = null
    },
  }
  Object.assign(globalThis, globals)
  t.after(() => {
    for (const key of Object.keys(globals)) delete globalThis[key]
  })
  const { draw, impact, motion, ready } = await import('./play/render.js')
  await ready
  draw(ctx, s)
  impact(ctx, s, 'Fire bolt', [0])
  motion(ctx, s, s.pos, 0, [[0, 15]])
  assert.equal(frame, null)
  motion(ctx, s, s.pos + 1, 1, [])
  assert.equal(typeof frame, 'function')
  frame(performance.now() + 500)
  assert.equal(copies, 1)
  draw(ctx, s)
  power = true
  impact(ctx, s, 'Ward', [s.pos])
  motion(ctx, s, s.pos, 1, [])
  assert.equal(frame, null)
  assert.deepEqual(s, before)
})
