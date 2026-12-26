// Development-only Electron integration checks. Excluded from packaged apps.
const { app } = require('electron')
const assert = require('node:assert/strict')
const { writeFile } = require('node:fs/promises')
const { join } = require('node:path')
const { once } = require('node:events')
const { openGame } = require(process.argv.includes('--source')
  ? './main.cjs'
  : join(__dirname, 'dist', 'offline', 'The Last Beacon-' + process.platform + '-x64',
      'resources', 'app.asar', 'main.cjs'))
const mock = process.argv.includes('--test-steam-ui')
const errors = []
app.on('web-contents-created', (_, contents) => {
  contents.on('console-message', (details) => {
    if (details.level === 'error') errors.push(details.message + ' at ' + details.sourceId)
  })
  contents.on('preload-error', (_event, _path, error) => errors.push(error.message))
})
app.whenReady().then(async () => {
  let cloudData
  const client = mock ? {
    localPlayer: { getSteamId: () => ({ steamId64: 'fixture' }) },
    cloud: {
      isEnabledForAccount: () => true, isEnabledForApp: () => true,
      writeFile: (_name, text) => { cloudData = text; return true },
      fileExists: () => !!cloudData, readFile: () => cloudData,
      getFileSize: () => BigInt(cloudData.length),
    },
    isSteamDeck: false, achievements: { isActivated: () => true },
  } : null
  const win = await openGame(client)
  const wc = win.webContents
  const run = code => wc.executeJavaScript(code)
  const click = selector => run('document.querySelector(' + JSON.stringify(selector) + ').click()')
  const wait = async expression => {
    const until = Date.now() + 8000
    while (!await run('!!(' + expression + ')')) {
      if (Date.now() > until || errors.length) throw Error('Not ready: ' + expression)
      await new Promise(resolve => setTimeout(resolve, 80))
    }
  }
  const capture = async name => {
    if (!process.argv.includes('--screenshots')) return
    await new Promise(resolve => setTimeout(resolve, 250))
    await writeFile(join(__dirname, 'dist', name + '.png'), (await wc.capturePage()).toPNG())
  }
  win.setContentSize(1280, 800)
  if (process.argv.includes('--screenshots')) win.showInactive()
  await wait('document.querySelector(\'[data-create="begin"]\')')
  assert.equal(await run('typeof require'), 'undefined')
  assert.equal(await run('window.isSecureContext && Boolean(crypto.subtle)'), true)
  assert.equal(await run('typeof window.beaconDesktop.progress'), 'function')
  assert.equal(await run('fetch("./privacy.html").then(r => r.ok)'), true)
  assert.equal(await run('fetch("./harbour.mp3").then(r => r.ok)'), true)
  await capture('creator')
  await click('[data-create="begin"]')
  await wait('!document.body.classList.contains("is-creating")')
  await click('#help')
  await click('#desktopControls button:last-of-type')
  await wait('document.querySelector(".pad-prompt[open]")')
  await click('.pad-prompt[open] button:first-of-type')
  await click('#policyButton')
  await wait('document.querySelector("#policyText h2")')
  await capture('guide')
  await click('#helpBook .close')
  await click('#openUndertow')
  await wait('document.querySelector("#undertow[open] #undertowOptions button")')
  await capture('undertow')
  await click('#undertowTabs [data-do="Discipline"]')
  await wait('document.querySelector("#undertowTabs [data-do=Discipline][aria-pressed=true]")')
  await click('#undertowOptions [data-do="Path:Learn:Stormcaller"]')
  await click('#undertowTabs [data-do="Passage"]')
  const sail = async () => {
    await click('#undertowOptions [data-do="Voyage:campaign"]')
    await wait('document.querySelector(".pad-prompt[open]")')
    await click('.pad-prompt[open] button:last-of-type')
    await wait('document.querySelector("#location").textContent.includes("Pilgrim Sound")')
  }
  const failWrites = key => run(`{
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === ${JSON.stringify(key)}) throw new DOMException('Full', 'QuotaExceededError')
      return set.call(this, key, value)
    }
    void 0
  }`)
  const reload = async () => {
    const ready = once(wc, 'did-finish-load')
    wc.reload()
    await ready
  }
  const checkWarning = async name => {
    for (const [w, h] of [[390, 844], [844, 390]]) {
      win.setMinimumSize(320, 360)
      win.setContentSize(w, h)
      await wait(w < h ? 'innerWidth < 500 && innerHeight > innerWidth' :
        'innerWidth <= 940 && innerHeight <= 500 && innerWidth > innerHeight')
      assert.ok(await run(`(() => {
        const button = document.querySelector('#storageWarning')
        const r = button.getBoundingClientRect()
        return r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 &&
          r.bottom <= innerHeight && document.elementFromPoint(r.x + r.width/2, r.y + r.height/2) === button
      })()`))
      await capture(name + '-' + w)
    }
    await click('#storageWarning')
    await wait('document.querySelector("#saves[open] #transfer[open] #copyCode")')
    win.setContentSize(1280, 800)
    await click('#copyCode')
    await wait('document.querySelector("#restoreCode").value.startsWith("LB1-")')
    const data = await run(`(async () => {
      const bytes = atob(document.querySelector('#restoreCode').value.slice(4).replaceAll('-', '+').replaceAll('_', '/'))
      const blob = new Blob([Uint8Array.from(bytes, c => c.charCodeAt(0))])
      return (await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).json()).data
    })()`)
    assert.equal(data.checkpoint.voyage.kind, 'campaign')
    assert.equal(data.checkpoint.voyage.floor, 1)
    assert.equal(data.checkpoint.turn, 0)
    assert.equal(data.state.turn, 1)
    await run('document.querySelector("#saves").close()')
  }
  if (!mock) {
    // The replacement game fails even though a new checkpoint would fit.
    // Keep both old values intact until the active write succeeds.
    const old = await run('localStorage.getItem("last-beacon-v4")')
    const point = await run('localStorage.getItem("last-beacon-v4-checkpoint")')
    assert.ok(point)
    await failWrites('last-beacon-v4')
    await sail()
    await click('[data-action="Wait"]')
    await wait('document.querySelector("#turn").textContent === "Turn 1"')
    assert.equal(await run('localStorage.getItem("last-beacon-v4")'), old)
    assert.equal(await run('localStorage.getItem("last-beacon-v4-checkpoint")'), point)
    await checkWarning('unsaved')
    await reload()
    await wait('!document.querySelector("#hub").hidden && document.querySelector("#hub [data-action=Depart]")')
    assert.equal(await run('localStorage.getItem("last-beacon-v4-checkpoint")'), point)
    assert.equal(await run('JSON.parse(localStorage.getItem("last-beacon-v4")).voyage'), undefined)
    console.log('PASS: active save failure keeps the original pair through reload and offers mobile backup')
    await click('#openUndertow')
    await wait('document.querySelector("#undertow[open] #undertowOptions button")')
    await click('#undertowTabs [data-do="Passage"]')
    await failWrites('last-beacon-v4-checkpoint')
  }
  await sail()
  await click('#actions [data-undertow]')
  await click('#undertowTabs [data-do="People"]')
  await click('#undertowOptions button[data-do^="Settlers:read:"]')
  await click('#undertowOptions button[data-do^="Settlers:take:"]')
  await click('#undertowTabs [data-do="Discipline"]')
  await click('#undertowOptions [data-do="Path:Flood"]')
  await wait('document.querySelector("#turn").textContent === "Turn 1"')
  if (!mock) {
    assert.match(await run('document.querySelector("#save").textContent'), /only available this session/)
    assert.equal(await run('localStorage.getItem("last-beacon-v4-checkpoint")'), null)
    await checkWarning('retry-unsaved')
    console.log('PASS: storage failure warns, drops the old coast checkpoint and exports a fresh voyage retry point')
  }
  await capture('pilgrim-sound')
  await click('#journal')
  await wait('document.querySelector("#pages").textContent.includes("Pilgrim Sound")')
  await click('#book .close')
  if (process.argv.includes('--screenshots')) {
    win.setMinimumSize(320, 360)
    win.setContentSize(390, 844)
    await click('#actions [data-undertow]')
    for (const section of ['Discipline', 'Tactics', 'Watch', 'People']) {
      await click('#undertowTabs [data-do="' + section + '"]')
      await capture('phone-' + section)
    }
    await click('#leaveUndertow')
    await capture('phone-dungeon')
    await click('#tools')
    for (const section of ['Character', 'Bestiary', 'Magic', 'Bags']) {
      await click('#sections [data-section="' + section + '"]')
      await capture('phone-' + section)
    }
    await run('document.querySelector("#adventure").close()')
    win.setContentSize(844, 390)
    await capture('landscape')
    win.setContentSize(1280, 800)
  }
  if (!mock) {
    await reload()
    await wait('document.querySelector("#location").textContent.includes("Pilgrim Sound")')
    assert.equal(await run('JSON.parse(localStorage.getItem("last-beacon-v4")).turn'), 1)
    assert.equal(await run('localStorage.getItem("last-beacon-v4-checkpoint")'), null)
    console.log('PASS: checkpoint failure preserves active voyage through reload')
  }
  await click('#manage')
  await wait('document.querySelector("#slots").textContent.includes("Before the voyage")')
  await click('#slots button')
  await wait('document.querySelector(".pad-prompt[open]")')
  await click('.pad-prompt[open] button:last-of-type')
  await wait('document.querySelector("#turn").textContent === "Turn 0" && !document.querySelector("#saves").open')
  assert.equal(await run('document.querySelector("#hub").hidden'), false)
  await click('#manage')
  await wait('document.querySelector("#saves[open]")')
  await capture('saves')
  assert.equal(await run('document.querySelector("#saves").textContent.includes("Save to cloud")'), mock)
  if (mock) {
    await click('#saves section button')
    await wait('document.querySelector(".pad-prompt[open]")')
    await click('.pad-prompt[open] button:last-of-type')
    await wait('document.querySelector("#saves section").textContent.includes("Saved to Steam Cloud")')
    assert.equal(JSON.parse(cloudData).data.format, 'LastBeacon')
    await click('#saves section button:last-of-type')
    await wait('document.querySelector(".pad-prompt[open]")')
    await click('.pad-prompt[open] button:first-of-type')
  }
  await click('#snapshot')
  await wait('document.querySelector("#slots button")')
  await click('#copyCode')
  await wait('document.querySelector("#restoreCode").value.startsWith("LB1-")')
  await run('document.querySelector("#saves").close()')
  await click('#tools')
  await click('[data-section="Challenges"]')
  await wait('document.querySelector("#layout")')
  assert.equal(await run('!!document.querySelector("#steamTrials")'), mock)
  await run('document.querySelector("#adventure").close()')
  await click('[data-action="Depart"]')
  await wait('!document.querySelector("#expedition").hidden')
  await run('document.querySelector("#life[open] form button")?.click()')
  await wait('!document.querySelector("dialog[open]")')
  await click('[data-action="Wait"]')
  await wait('JSON.parse(localStorage.getItem("last-beacon-v4")).turn > 0')
  await capture('dungeon')
  if (process.argv.includes('--screenshots')) {
    win.setMinimumSize(320, 480)
    win.setContentSize(412, 915)
    await capture('narrow')
  }
  const saved = await run('localStorage.getItem("last-beacon-v4")')
  assert.equal(JSON.parse(saved).town, false)
  const loaded = once(wc, 'did-finish-load')
  wc.reload()
  await loaded
  await wait('!document.querySelector("#expedition").hidden')
  assert.equal(await run('JSON.parse(localStorage.getItem("last-beacon-v4")).world'), JSON.parse(saved).world)
  // Migrate both halves of an old save before comparing their rules.
  await run(`{
    for (const suffix of ['', '-checkpoint']) {
      const value = JSON.parse(localStorage.getItem('last-beacon-v4' + suffix))
      for (const field of ['mode', 'cycle', 'custom', 'daily']) delete value[field]
      localStorage.setItem('last-beacon-v3' + suffix, JSON.stringify(value))
      localStorage.removeItem('last-beacon-v4' + suffix)
    }
  }`)
  const migrated = once(wc, 'did-finish-load')
  wc.reload()
  await migrated
  await wait('localStorage.getItem("last-beacon-v4")')
  const oldPoint = await run('JSON.parse(localStorage.getItem("last-beacon-v4-checkpoint"))')
  assert.equal(oldPoint.world, JSON.parse(saved).world)
  assert.equal(oldPoint.mode, 'Story')
  assert.deepEqual(errors, [])
  console.log('PASS: offline assets, context isolation, creation, Undertow, save, code, editor, dungeon turn and reload')
  app.exit(0)
}).catch(error => {
  console.error(error, errors)
  app.exit(1)
})
