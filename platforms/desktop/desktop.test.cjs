const test = require('node:test')
const assert = require('node:assert/strict')
const { mkdtemp, rm, readFile, writeFile } = require('node:fs/promises')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { appId, services, progress } = require('./services.cjs')
const { asset, origin } = require('./assets.cjs')

test('desktop protocol can only resolve flat, bundled game assets', () => {
  for (const name of ['index.html', 'ui.js?v=6', 'game.mjs', 'vault.mp3', 'icon.svg'])
    assert.equal(asset(origin + name).name, name.split('?')[0])
  for (const name of [
    'main.cjs', 'index.html.exe', 'foo%2Fbar.js', 'dir/file.css', 'a%5Cb.js',
    'x.png%00.txt', 'C:/tmp.html', 'foo..js',
  ]) assert.equal(asset(origin + name), null)
  for (const url of ['file:///index.html', 'beacon://game@other/index.html', 'https://game/index.html'])
    assert.equal(asset(url), null)
})

test('standalone builds carry no Steam App ID and reject ambiguous IDs', () => {
  assert.equal(appId(), null)
  assert.equal(appId(''), null)
  for (const token of ['00', '0', ' 1', '1e6', '-1', '99999999999'])
    assert.throws(() => appId(token))
})

test('achievements reject trials, negative turns and invalid victories', () => {
  const run = { kills: 1, depth: 4, turn: 70, daily: '', won: false }
  assert.deepEqual(progress(run), ['FIRST_KILL', 'HIGH_TOR'])
  assert.deepEqual(progress({ ...run, custom: true }), [])
  assert.deepEqual(progress({ ...run, turn: -1 }), [])
  assert.ok(!progress({ ...run, won: true }).includes('LIGHT_THE_BEACON'))
})

test('a daily win unlocks once and scores only on explicit submission', async () => {
  const earned = [], uploaded = []
  const api = services({
    achievements: {
      isActivated: () => false,
      activate: id => earned.push(id),
    },
    stats: {
      store: () => true,
      findOrCreateLeaderboard: async () => ({ leaderboard: 1n, found: true }),
      uploadLeaderboardScore: async (...args) => {
        uploaded.push(args)
        return { success: true, globalRankNew: 1 }
      },
    },
  })
  const run = { kills: 13, depth: 11, turn: 530, won: true, daily: new Date().toISOString().slice(0, 10) }
  api.update(run)
  api.update(run)
  assert.equal(earned.length, 5)
  assert.deepEqual(uploaded, [])
  assert.match(await api.daily(true), /rank/)
  assert.deepEqual(uploaded, [[1n, 1, 530]])
  api.update({ ...run, daily: '2000-01-01' })
  assert.match(await api.daily(true), /Complete/)
  assert.equal(uploaded.length, 1)
})

test('a cloud backup is validated before replacement', async () => {
  let data = ''
  const api = services({
    cloud: {
      isEnabledForAccount: () => true, isEnabledForApp: () => true,
      fileExists: () => Boolean(data), getFileSize: () => BigInt(data.length),
      readFile: () => data,
      writeFile: (name, text) => {
        assert.equal(name, 'expedition.json')
        data = text
        return true
      },
    },
  }, null, async text => assert.equal(text, 'backup'))
  await assert.rejects(api.save())
  await api.save('backup')
  await assert.rejects(api.save('invalid'))
  await assert.rejects(api.save('x'.repeat(2_000_001)))
  assert.equal(await api.save(), 'backup')
})

test('Workshop publishes layout only and validates subscriptions in both directions', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'beacon-fixture-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  let temp, published = 0
  const api = services({
    workshop: {
      getSubscribedItems: () => [7n],
      installInfo: () => ({ folder: dir }),
      createItem: () => ({ itemId: 7n }),
      updateItem: async (id, { contentPath, visibility }) => {
        temp = contentPath
        published++
        assert.equal(visibility, 3)
        assert.equal(await readFile(join(temp, 'map.txt'), 'utf8'), 'LBMAP1-layout')
        return { itemId: id, needsToAcceptAgreement: false }
      },
    },
  }, layout => layout === 'layout')
  await assert.rejects(api.publish('LB1-save'))
  await assert.rejects(api.publish('LBMAP1-invalid'))
  assert.equal(published, 0)
  await api.publish('LBMAP1-layout')
  await assert.rejects(readFile(join(temp, 'map.txt')), { code: 'ENOENT' })
  const file = join(dir, 'map.txt')
  await writeFile(file, 'LBMAP1-malformed')
  assert.deepEqual(await api.maps(), [])
  await writeFile(file, 'LBMAP1-layout')
  assert.deepEqual(await api.maps(), [{ id: '7', code: 'LBMAP1-layout' }])
})
