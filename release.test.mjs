import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

test('offline cache contains every browser import with the exact release query', () => {
  const read = (name) => readFileSync('play/' + name, 'utf8')
  const sw = read('sw.js')
  const assets = Array.from(
    sw
      .split('const assets = [')[1]
      .split(']')[0]
      .matchAll(/'([^']+)'/g),
    (m) => m[1],
  )
  for (const path of assets) {
    const name = path.split('?')[0]
    assert.ok(existsSync('play/' + name), path)
    if (
      !name.endsWith('.js') &&
      !name.endsWith('.mjs') &&
      !name.endsWith('.html')
    )
      continue
    for (const [, imported] of read(name).matchAll(
      /(?:from '\.\/|src="|href=")([\w.-]+\.(?:m?js|css)(?:\?v=[.\d]+)?)/g,
    ))
      assert.ok(assets.includes(imported), name + ' imports ' + imported)
  }
})

test('mobile viewport, compact expedition vitals and input sizing stay configured', () => {
  const html = readFileSync('play/index.html', 'utf8')
  const css = readFileSync('play/style.css', 'utf8')
  assert.match(html, /viewport-fit=cover/)
  assert.match(html, /id="travelVitals"/)
  assert.match(html, /id="zoom"[^>]*aria-pressed=/)
  assert.match(html, /id="sheetTabs"/)
  assert.match(html, /id="mobileDock"/)
  assert.match(css, /textarea,\s*input,\s*select\s*\{[^}]*font:\s*16px\b/)
  assert.match(css, /\.editor-wrap\s*\{[^}]*overflow-x:\s*auto/)
  assert.match(css, /body:not\(\.is-creating\)\s*main\s*\{[^}]*height:\s*100dvh/)
})
