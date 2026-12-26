const { app, BrowserWindow, Menu, ipcMain, net, protocol, session, shell } = require('electron')
const { join } = require('node:path')
const { pathToFileURL } = require('node:url')
const { appId, services } = require('./services.cjs')
const { origin, asset } = require('./assets.cjs')

const packaged = app.isPackaged || __dirname.endsWith('.asar')
const dir = packaged ? join(__dirname, 'play') : join(__dirname, '../../play')
const page = origin + 'index.html'
const links = new Set([
  'https://github.com/kaosjammo/castle-of-the-winds',
  'https://github.com/kaosjammo/castle-of-the-winds/issues',
  'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
  'https://store.steampowered.com/privacy_agreement/',
  'https://policies.google.com/privacy',
])

protocol.registerSchemesAsPrivileged([{
  scheme: 'beacon',
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
}])

function connect() {
  const id = appId(app.isPackaged
    ? require('./package.json').steamAppId
    : process.env.BEACON_STEAM_APP_ID)
  if (!id || String(id) !== process.env.SteamAppId) return null
  try {
    const client = require('steam-bridge').startSteam({ appId: id })
    app.on('will-quit', () => client.close())
    return client
  } catch (error) {
    console.warn('Steam unavailable. Using the offline profile.', error.message)
    return null
  }
}

async function openGame(client) {
  const profile = client ? 'steam-' + client.localPlayer.getSteamId().steamId64 : 'offline'
  const store = session.fromPartition('persist:' + profile)
  store.setPermissionCheckHandler(() => false)
  store.setPermissionRequestHandler((_contents, _permission, respond) => respond(false))
  store.protocol.handle('beacon', async request => {
    const file = asset(request.url)
    if (!file || request.method !== 'GET') return new Response(null, { status: 404 })
    const headers = new Headers()
    if (request.headers.has('Range')) headers.set('Range', request.headers.get('Range'))
    const response = await net.fetch(pathToFileURL(join(dir, file.name)).href, { headers })
    const result = new Headers(response.headers)
    result.set('Content-Type', file.type)
    result.set('Content-Security-Policy',
      "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'")
    return new Response(response.body, { status: response.status, headers: result })
  })
  const win = new BrowserWindow({
    icon: packaged ? join(__dirname, 'icon.png') : undefined,
    width: 1280, height: 800, minWidth: 740, minHeight: 480,
    useContentSize: true, backgroundColor: '#0b0d12', show: false,
    fullscreen: client?.isSteamDeck || process.env.SteamDeck === '1' || process.argv.includes('--fullscreen'),
    webPreferences: {
      session: store, sandbox: true, contextIsolation: true, nodeIntegration: false,
      preload: join(__dirname, 'preload.cjs'),
      additionalArguments: client ? ['--beacon-steam'] : [],
    },
  })
  const contents = win.webContents
  const external = url => {
    if (links.has(url)) shell.openExternal(url).catch(console.warn)
  }
  contents.setWindowOpenHandler(({ url }) => {
    external(url)
    return { action: 'deny' }
  })
  contents.on('will-navigate', event => {
    event.preventDefault()
    external(event.url)
  })
  contents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.isAutoRepeat) return
    if (input.key === 'F11' || (input.alt && input.key === 'Enter')) {
      event.preventDefault()
      win.setFullScreen(!win.isFullScreen())
    }
  })
  const api = {
    fullscreen: () => win.setFullScreen(!win.isFullScreen()),
    quit: () => win.close(),
  }
  if (client) {
    const { checkMap } = await import(pathToFileURL(join(dir, 'panels.js')).href)
    const { decode } = await import(pathToFileURL(join(dir, 'saves.mjs')).href)
    Object.assign(api, services(client, checkMap, decode))
  }
  for (const [method, call] of Object.entries(api)) {
    ipcMain.handle('beacon:' + method, (event, data) => {
      if (event.sender !== contents || event.senderFrame !== contents.mainFrame ||
          event.senderFrame.url !== page) throw Error('Invalid request')
      return call(data)
    })
  }
  await win.loadURL(page)
  return win
}

module.exports = { openGame }
if (require.main === module) {
  if (!app.requestSingleInstanceLock()) app.quit()
  else {
    app.on('second-instance', () => {
      const win = BrowserWindow.getAllWindows()[0]
      if (win?.isMinimized()) win.restore()
      win?.focus()
    })
    app.on('window-all-closed', () => app.quit())
    app.whenReady().then(async () => {
      Menu.setApplicationMenu(null)
      const win = await openGame(connect())
      win.show()
    }).catch(error => {
      console.error(error)
      app.exit(1)
    })
  }
}
