const prefix = 'last-beacon-static-'
const version = prefix + '7.0'
const assets = [
  './',
  'abyss.mp3',
  'acts.png',
  'adventure.mjs?v=7.0',
  'android.js?v=7.0',
  'arsenal.mjs?v=7.0',
  'atlas.png',
  'beasts.png',
  'cinema.js?v=7.0',
  'coast.js?v=7.0',
  'coast.png',
  'codex.mjs?v=7.0',
  'controller.mjs?v=7.0',
  'creation.js?v=7.0',
  'dawn.png',
  'disciplines.mjs?v=7.0',
  'errands.mjs?v=7.0',
  'field-guide.css?v=7.0',
  'field-guide.mjs?v=7.0',
  'frontier.mjs?v=7.0',
  'game.mjs?v=7.0',
  'harbour.mp3',
  'havoc.mjs?v=7.0',
  'household.png',
  'icon.svg',
  'index.html',
  'items.png',
  'journal.mjs?v=7.0',
  'lens.mp3',
  'manifest.webmanifest',
  'memories.mjs?v=7.0',
  'minimap.mjs?v=7.0',
  'north.png',
  'panels.js?v=7.0',
  'parry.mp3',
  'people.png',
  'portraits.mjs?v=7.0',
  'portraits.png',
  'privacy.html',
  'promise.mp3',
  'prompts.mjs?v=7.0',
  'render.js?v=7.0',
  'save-panel.js?v=7.0',
  'saves.mjs?v=7.0',
  'score.js?v=7.0',
  'settlers.mjs?v=7.0',
  'south.png',
  'stone.png',
  'story.mjs?v=7.0',
  'style.css?v=7.0',
  'towns.png',
  'ui.js?v=7.0',
  'undertow.css?v=7.0',
  'undertow.js?v=7.0',
  'vault.mp3',
  'visuals.mjs?v=7.0',
  'voyage.mjs?v=7.0',
  'world.mjs?v=7.0',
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
