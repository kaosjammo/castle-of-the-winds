const prefix = 'last-beacon-static-'
const version = prefix + '4.1'
const assets = [
  './',
  'index.html',
  'style.css',
  'ui.js',
  'game.mjs',
  'adventure.mjs',
  'codex.mjs',
  'panels.js',
  'render.js',
  'saves.mjs',
  'save-panel.js',
  'world.mjs',
  'vault.mp3',
  'beasts.png',
  'atlas.png',
  'stone.png',
  'towns.png',
  'items.png',
  'coast.png',
  'icon.svg',
  'manifest.webmanifest',
]
const urls = new Set(
  assets.map((p) => new URL(p, self.registration.scope).href),
)
self.addEventListener('install', (e) =>
  e.waitUntil(caches.open(version).then((c) => c.addAll(assets))),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(prefix) && name !== version)
          await caches.delete(name)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || !urls.has(req.url)) return
  e.respondWith(
    (async () => {
      const cache = await caches.open(version)
      try {
        const response = await fetch(req)
        if (response.ok && response.status === 200)
          await cache.put(req, response.clone())
        if (response.ok) return response
      } catch {}
      return (await cache.match(req)) || Response.error()
    })(),
  )
})
