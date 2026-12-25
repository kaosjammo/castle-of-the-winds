const prefix = 'last-beacon-static-'
const version = prefix + '6.2'
const assets = [
  './',
  'journal.mjs?v=6',
  'errands.mjs?v=5.4',
  'coast.js?v=6',
  'memories.mjs?v=5.4',
  'story.mjs?v=5.4',
  'people.png',
  'household.png',
  'north.png',
  'south.png',
  'acts.png',
  'dawn.png',
  'score.js?v=5.4',
  'cinema.js?v=5.4',
  'harbour.mp3',
  'promise.mp3',
  'abyss.mp3',
  'lens.mp3',
  'index.html',
  'style.css?v=6.2',
  'ui.js?v=6.2',
  'minimap.mjs?v=6.1',
  'game.mjs?v=5.4',
  'adventure.mjs?v=5.4',
  'codex.mjs?v=5.4',
  'panels.js?v=6.2',
  'render.js?v=5.4',
  'saves.mjs?v=6',
  'save-panel.js?v=6',
  'world.mjs?v=5.4',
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
