import { test } from 'node:test'
import assert from 'node:assert/strict'
import { androidLifecycle, androidProgress } from '../../play/android.js'

test('web edition never requires Android globals', () => {
  androidLifecycle(() => assert.fail('unexpected pause'))
  androidProgress({ kills: 10 })
})

test('optional Google Play Games skips trials, checks daily victory and deduplicates', () => {
  const sent = []
  globalThis.Capacitor = {
    Plugins: { BeaconGames: { unlock: async ({ name }) => sent.push(name) } },
  }
  try {
    const won = { kills: 2, depth: 11, turn: 20, hp: 1, end: 'The fleet is safe.' }
    androidProgress({ ...won, custom: 'map' })
    assert.deepEqual(sent, [])
    androidProgress({ ...won, hp: 0 })
    assert.deepEqual(sent, ['FIRST_KILL', 'HIGH_TOR', 'STORMGATE'])
    androidProgress({ ...won, daily: '2000-01-01' })
    assert.deepEqual(sent.slice(3), ['LIGHT_THE_BEACON'])
    androidProgress({ ...won, daily: new Date().toISOString().slice(0, 10) })
    assert.deepEqual(sent.slice(4), ['DAILY_VICTORY'])
  } finally {
    delete globalThis.Capacitor
  }
})

test('Back dismisses a prompt, then a drawer, then saves before backgrounding', () => {
  const calls = []
  const controls = []
  const listeners = {}
  let panel = { requestClose: () => { panel = null; calls.push('prompt') } }
  let drawer = true
  const element = () => ({
    setAttribute(name, value) { this[name] = value },
    getAttribute(name) { return this[name] },
    append(node) { controls.push(node) },
    after() {},
  })
  globalThis.Capacitor = { Plugins: { Beacon: {} } }
  globalThis.window = { addEventListener: (name, fn) => listeners[name] = fn }
  globalThis.document = {
    get activeElement() { return { closest: () => panel } },
    getElementById: () => ({ click() { drawer = false; calls.push('drawer') } }),
    querySelector: (selector) =>
      selector.includes('#sheet') ? drawer : selector.includes('dlg-head') ? element() : null,
    addEventListener: window.addEventListener,
    createElement: element,
    documentElement: { classList: { toggle: (_, enabled) => calls.push(enabled) } },
    head: { append() {} },
    hidden: true,
  }
  try {
    androidLifecycle(() => calls.push('save'))
    controls[0].onclick()
    assert.equal(window.handleBeaconBack(), true)
    assert.equal(window.handleBeaconBack(), true)
    assert.equal(window.handleBeaconBack(), false)
    listeners.beaconpause()
    listeners.visibilitychange()
    assert.deepEqual(calls, [false, true, 'prompt', 'drawer', 'save', 'save', 'save'])
  } finally {
    delete globalThis.window
    delete globalThis.document
    delete globalThis.Capacitor
  }
})
