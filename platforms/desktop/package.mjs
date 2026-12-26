import { packager } from '@electron/packager'
import { flipFuses, FuseVersion, FuseV1Options as switches } from '@electron/fuses'
import { Resvg } from '@resvg/resvg-js'
import { cp, mkdtemp, rm, writeFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import pkg from './package.json' with { type: 'json' }
import services from './services.cjs'

process.chdir(import.meta.dirname)
const steamAppId = services.appId(process.env.BEACON_STEAM_APP_ID)
const targets = process.argv.slice(2)
if (!targets.length) targets.push('linux', 'win32')
for (const platform of targets) {
  if (!['linux', 'win32'].includes(platform)) throw Error('Unknown target ' + platform)
  const dir = await mkdtemp(join(tmpdir(), 'beacon-stage-'))
  try {
    const { name, version, main, author, license, productName } = pkg
    await writeFile(join(dir, 'package.json'), JSON.stringify({
      name, version, main, author, license, productName, steamAppId, type: 'module',
    }))
    for (const file of ['assets.cjs', 'services.cjs', 'main.cjs', 'preload.cjs'])
      await cp(file, join(dir, file))
    await cp('../../play', join(dir, 'play'), { recursive: true })
    await cp('../../LICENSE', join(dir, 'LICENSE'))
    if (steamAppId) {
      const bridge = 'node_modules/steam-bridge'
      const runtime = platform === 'linux'
        ? ['libsteam_api.so', 'libsdkencryptedappticket.so', 'steam_bridge_native.linux-x64-gnu.node']
        : ['steam_api64.dll', 'sdkencryptedappticket64.dll', 'steam_bridge_native.win32-x64-msvc.node']
      for (const file of ['package.json', 'LICENSE', 'dist', ...runtime])
        await cp(join(bridge, file), join(dir, bridge, file), { recursive: true })
    }

    const windows = platform === 'win32'
    const png = new Resvg(await readFile('../../play/icon.svg'), {
      fitTo: { mode: 'width', value: 256 },
    }).render().asPng()
    await writeFile(join(dir, 'icon.png'), png)
    // A single 256×256 PNG icon entry in the Windows icon container.
    const header = Buffer.from([0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 32, 0, 0, 0, 0, 0, 22, 0, 0, 0])
    header.writeUInt32LE(png.length, 14)
    const icon = join(dir, 'icon.ico')
    if (windows) await writeFile(icon, Buffer.concat([header, png]))
    const [folder] = await packager({
      icon: windows ? icon : undefined,
      dir, name: productName, executableName: 'LastBeacon', appVersion: version,
      electronVersion: pkg.devDependencies.electron, platform, arch: 'x64',
      out: steamAppId ? 'dist/steam' : 'dist/offline',
      prune: false, overwrite: true,
      asar: steamAppId ? { unpackDir: 'node_modules/steam-bridge' } : true,
    })
    const exe = join(folder, windows ? 'LastBeacon.exe' : 'LastBeacon')
    await flipFuses(exe, {
      version: FuseVersion.V1,
      [switches.RunAsNode]: false,
      [switches.EnableNodeOptionsEnvironmentVariable]: false,
      [switches.EnableNodeCliInspectArguments]: false,
      [switches.OnlyLoadAppFromAsar]: true,
      [switches.GrantFileProtocolExtraPrivileges]: false,
      [switches.EnableEmbeddedAsarIntegrityValidation]: windows,
    })
    await cp('../../LICENSE', join(folder, 'GAME-LICENCE.txt'))
    console.log(exe)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}
