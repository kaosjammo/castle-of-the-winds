const { contextBridge, ipcRenderer } = require('electron')

const enabled = process.argv.includes('--beacon-steam')
const call = (method, data) => ipcRenderer.invoke('beacon:' + method, data)
const byId = id => document.getElementById(id)

function group(parent, title) {
  const heading = document.createElement('h3')
  heading.textContent = title
  const row = document.createElement('div')
  row.className = 'options'
  const status = document.createElement('p')
  status.setAttribute('role', 'status')
  parent.append(heading, row, status)

  return (name, action) => {
    const button = document.createElement('button')
    button.textContent = name
    button.type = 'button'
    row.append(button)
    button.onclick = async () => {
      if (row.ariaBusy === 'true') return
      row.ariaBusy = 'true'
      status.textContent = 'Contacting Steam…'
      try {
        status.textContent = (await action()) || ''
      } catch {
        status.textContent = 'Could not complete this action. Check Steam and try again.'
      } finally {
        row.ariaBusy = 'false'
      }
    }
  }
}

function bindSaves(backup, restore, ask) {
  const desktop = document.createElement('div')
  desktop.className = 'options'
  desktop.id = 'desktopControls'
  byId('helpBook').querySelector('.dlg-head').after(desktop)
  const fullscreen = document.createElement('button')
  fullscreen.type = 'button'
  fullscreen.textContent = 'Toggle full screen'
  fullscreen.onclick = () => call('fullscreen')
  const quit = document.createElement('button')
  quit.type = 'button'
  quit.textContent = 'Quit game'
  quit.onclick = async () => {
    if (await ask('Quit The Last Beacon? Check that your latest progress was saved.'))
      await call('quit')
  }
  const connection = document.createElement('small')
  connection.textContent = enabled ? 'Steam profile' : 'Local profile · Steam services unavailable'
  desktop.append(fullscreen, quit, connection)
  if (!enabled) return
  const area = document.createElement('section')
  byId('transfer').before(area)
  const cloud = group(area, 'Steam Cloud')
  cloud('Save to cloud', async () => {
    if (!await ask('Replace your Steam Cloud backup with this expedition, including notes and checkpoint?')) return
    await call('save', await backup())
    return 'Saved to Steam Cloud on this device. Steam manages synchronisation.'
  })
  cloud('Load from cloud', async () => {
    const data = await call('save')
    await restore(data)
  })

  const detail = byId('detail')
  new MutationObserver(() => {
    const layout = byId('layout')
    if (!layout || byId('steamTrials')) return
    const trials = document.createElement('section')
    trials.id = 'steamTrials'
    detail.append(trials)
    const board = group(trials, 'Steam · daily challenge')
    board('Top five', () => call('daily', false))
    board('Submit run', async () => {
      if (await ask('Share today’s winning turn count on the Steam leaderboard?'))
        return call('daily', true)
    })
    const workshop = group(trials, 'Steam Workshop')
    workshop('Share trial', async () => {
      const code = layout.value.trim()
      if (!await ask('Upload this layout as an unlisted Workshop item? Anyone with its link can play it.')) return
      return call('publish', code)
    })
    const picker = document.createElement('select')
    picker.setAttribute('aria-label', 'Installed Steam Workshop trials')
    picker.hidden = true
    workshop('Find subscriptions', async () => {
      const maps = await call('maps')
      picker.replaceChildren()
      for (const { id, code } of maps) {
        const option = document.createElement('option')
        option.textContent = 'Trial ' + id
        option.value = code
        picker.append(option)
      }
      picker.hidden = !maps.length
      return maps.length ? 'Select a trial, then choose Load trial.' : 'No valid installed trials.'
    })
    trials.append(picker)
    const load = group(trials, 'Community trials')
    load('Load trial', async () => {
      if (!picker.value) return 'Find subscriptions first.'
      if (!await ask('Replace the current map with this trial?')) return
      layout.value = picker.value
      detail.querySelector('[data-do="MapLoad"]').click()
    })
  }).observe(detail, { childList: true })
}

contextBridge.exposeInMainWorld('beaconDesktop', {
  bindSaves,
  progress(state) {
    if (enabled) call('update', state).catch(() => console.warn('Steam progress unavailable.'))
  },
})
