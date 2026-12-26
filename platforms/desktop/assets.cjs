const origin = 'beacon://game/'
const types = {
  html: 'text/html', js: 'text/javascript', mjs: 'text/javascript',
  css: 'text/css', png: 'image/png', svg: 'image/svg+xml',
  mp3: 'audio/mpeg', webmanifest: 'application/manifest+json',
  webp: 'image/webp', woff2: 'font/woff2', json: 'application/json',
}
function asset(url) {
  const target = new URL(url)
  if (!target.href.startsWith(origin)) return null
  const name = target.pathname.slice(1)
  if (!/^[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(name)) return null
  const type = types[name.split('.')[1]]
  return type ? { name, type } : null
}
module.exports = { origin, asset }
