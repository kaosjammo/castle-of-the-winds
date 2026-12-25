const prefix = 'last-beacon-static-'
const version = prefix + '5.3'
const assets = [
  './',
  'coast.js?v=5.3',
  'memories.mjs?v=5.3',
  'story.mjs?v=5.3',
  'people.png',
  'household.png',
  'north.png',
  'south.png',
  'acts.png',
  'dawn.png',
  'score.js?v=5.3',
  'cinema.js?v=5.3',
  'harbour.mp3',
  'promise.mp3',
  'abyss.mp3',
  'lens.mp3',
  'index.html',
  'style.css?v=5.3',
  'ui.js?v=5.3',
  'game.mjs?v=5.3',
  'adventure.mjs?v=5.3',
  'codex.mjs?v=5.3',
  'panels.js?v=5.3',
  'render.js?v=5.3',
  'saves.mjs?v=5.3',
  'save-panel.js?v=5.3',
  'world.mjs?v=5.3',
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
