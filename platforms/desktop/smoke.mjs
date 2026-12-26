import electron from 'electron'
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { once } from 'node:events'
import { setTimeout as wait } from 'node:timers/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const profile = mkdtempSync(join(tmpdir(), 'beacon-check-'))
const env = { ...process.env }
delete env.ELECTRON_RUN_AS_NODE
delete env.BEACON_STEAM_APP_ID
delete env.SteamAppId

// Prove the hardened binary boots and writes the game's first save. The Electron
// harness then checks interactions in the same packaged application archive.
async function launchLinux() {
  const exe = join(import.meta.dirname, 'dist/offline/The Last Beacon-linux-x64/LastBeacon')
  const proc = spawn(exe, [
    '--ozone-platform=headless', '--user-data-dir=' + profile, '--enable-logging=stderr',
  ], { env })
  let log = ''
  proc.stderr.on('data', data => { log += data })
  await once(proc, 'spawn')
  const exited = once(proc, 'exit')
  try {
    const saved = join(profile, 'Partitions/offline/Local Storage/leveldb')
    for (let i = 0; i < 120; i++) {
      if (proc.exitCode !== null || proc.signalCode || log.includes('Uncaught')) break
      try {
        if (readdirSync(saved).some(file => file.endsWith('.log') &&
            readFileSync(join(saved, file)).includes('last-beacon-v4'))) {
          console.log('PASS: Linux binary wrote a game save in a clean profile')
          return
        }
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
      await wait(100)
    }
    throw Error('Linux launch failed. ' + log)
  } finally {
    proc.kill()
    await exited
  }
}

try {
  if (process.platform === 'linux' && !process.argv.includes('--source')) await launchLinux()
  const result = spawnSync(electron, [
    'smoke-host.cjs', ...(process.platform === 'linux' ? ['--ozone-platform=headless'] : []), '--user-data-dir=' + profile, ...process.argv.slice(2),
  ], { cwd: import.meta.dirname, env, stdio: 'inherit', timeout: 40000 })
  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
} finally {
  rmSync(profile, { recursive: true, force: true, maxRetries: 3 })
}
