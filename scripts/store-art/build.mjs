import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { artwork } from './scene.mjs'

const outputs = [
  ['steam-store-header', 920, 430],
  ['steam-library-header', 920, 430],
  ['steam-small-capsule', 462, 174],
  ['steam-main-capsule', 1232, 706],
  ['steam-vertical-capsule', 748, 896, 'portrait'],
  ['steam-library-capsule', 600, 900, 'portrait'],
  ['steam-library-hero', 3840, 1240, 'hero'],
  ['steam-library-logo', 1280, 696, 'logo'],
  ['steam-shortcut-icon', 256, 256, 'icon'],
  ['steam-app-icon', 184, 184, 'icon', 'jpg'],
  ['google-play-icon', 512, 512, 'icon'],
  ['google-play-feature', 1024, 500],
]
const folder = fileURLToPath(new URL('../../dist/store/art/', import.meta.url))
mkdirSync(folder + 'svg/', { recursive: true })
for (const [name, width, height, layout = 'wide', format = 'png'] of outputs) {
  const source = folder + 'svg/' + name + '.svg'
  const target = folder + name + '.' + format
  writeFileSync(source, artwork({ width, height, layout }))
  const png = execFileSync('rsvg-convert', [source], {
    maxBuffer: 64 * 1024 * 1024,
  })
  const alpha = layout === 'logo' || name === 'google-play-icon'
  const encoder = format === 'jpg' ? 'jpeg' : alpha ? 'png32' : 'png24'
  execFileSync(
    'magick',
    [
      'png:-',
      '-strip',
      '-depth',
      '8',
      '-quality',
      '95',
      encoder + ':' + target,
    ],
    { input: png },
  )
  const [w, h, depth, channels] = execFileSync(
    'magick',
    ['identify', '-format', '%w %h %z %[channels]', target],
    { encoding: 'utf8' },
  ).split(' ')
  if (
    +w !== width ||
    +h !== height ||
    depth !== '8' ||
    /a$/i.test(channels) !== alpha
  )
    throw Error('Unexpected dimensions or colour format for ' + name)
  console.log(name, w + '×' + h, channels)
}
