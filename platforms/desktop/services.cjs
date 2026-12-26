const { lstat, mkdtemp, readFile, rm, writeFile } = require('node:fs/promises')
const { join } = require('node:path')
const { tmpdir } = require('node:os')

const saveFile = 'expedition.json'
const maxSave = 2_000_000
const today = () => new Date().toISOString().slice(0, 10)

// Never infer the game ID from an arbitrary Steam shortcut.
function appId(value) {
  if (!value) return null
  if (!/^[1-9]\d{0,9}$/.test(value) || Number(value) > 0xffffffff)
    throw Error('Invalid Steam App ID')
  return Number(value)
}

function progress(s) {
  if (!s || s.custom || ![s.kills, s.depth, s.turn].every(
    n => Number.isSafeInteger(n) && n >= 0 && n <= 0x7fffffff,
  )) return []
  const ids = []
  if (s.kills) ids.push('FIRST_KILL')
  if (s.depth >= 4) ids.push('HIGH_TOR')
  if (s.depth >= 8) ids.push('STORMGATE')
  if (s.won === true && s.depth >= 11 && s.turn) {
    ids.push('LIGHT_THE_BEACON')
    if (s.daily === today()) ids.push('DAILY_VICTORY')
  }
  return ids
}

function services(client, checkMap, decode) {
  const { achievements, stats, cloud, workshop } = client
  const unlocked = new Set()
  let score = null
  const checkLayout = code => {
    if (typeof code !== 'string' || !code.startsWith('LBMAP1-') ||
        code.length > 4096 || !checkMap(code.slice(7)))
      throw Error('Invalid dungeon')
  }

  function update(state) {
    const ids = progress(state)
    score = ids.includes('DAILY_VICTORY') ? { turns: state.turn, date: state.daily } : null
    for (const id of ids) {
      if (unlocked.has(id)) continue
      if (achievements.isActivated(id) ||
          (achievements.activate(id) && stats.store())) unlocked.add(id)
    }
  }

  async function daily(upload) {
    const date = today()
    // Ascending, numeric, fewest turns first. The client supplies no board name.
    const board = await stats.findOrCreateLeaderboard('Beacon-' + date, 1, 1)
    if (!board.found) throw Error('No leaderboard')
    if (upload) {
      if (score?.date !== date) return 'Complete today’s daily expedition first.'
      const result = await stats.uploadLeaderboardScore(board.leaderboard, 1, score.turns)
      if (!result.success) throw Error('Score rejected')
      return 'Best rank today · ' + result.globalRankNew
    }
    const top = await stats.downloadLeaderboardEntries(board.leaderboard, 0, 1, 5)
    return top.entries.length
      ? 'Today’s fastest runs · ' + top.entries.map(e => e.score).join(' / ') + ' turns'
      : 'No completed runs on today’s board.'
  }

  async function save(input) {
    if (!cloud.isEnabledForAccount() || !cloud.isEnabledForApp())
      throw Error('Steam Cloud disabled')
    if (input === undefined) {
      if (!cloud.fileExists(saveFile) || cloud.getFileSize(saveFile) > maxSave)
        throw Error('No suitable cloud save')
      return cloud.readFile(saveFile)
    }
    if (typeof input !== 'string' || Buffer.byteLength(input) > maxSave)
      throw Error('Invalid backup')
    await decode(input)
    if (!cloud.writeFile(saveFile, input)) throw Error('Unable to write cloud save')
  }

  async function publish(code) {
    checkLayout(code)
    const dir = await mkdtemp(join(tmpdir(), 'beacon-'))
    try {
      await writeFile(join(dir, 'map.txt'), code)
      const { itemId } = await workshop.createItem(client.appId)
      const item = await workshop.updateItem(itemId, {
        title: 'The Last Beacon · Trial ' + itemId,
        description: 'A single-floor community dungeon.',
        contentPath: dir,
        visibility: 3, // Unlisted. The author controls visibility on Steam.
      }, client.appId)
      return item.needsToAcceptAgreement
        ? 'Review the Workshop agreement on Steam to finish publishing.'
        : 'Unlisted Workshop trial · ' + itemId
    } finally {
      await rm(dir, { force: true, recursive: true })
    }
  }

  async function maps() {
    const list = []
    for (const id of workshop.getSubscribedItems()) {
      const entry = workshop.installInfo(id)
      if (!entry) continue
      try {
        const file = join(entry.folder, 'map.txt')
        const info = await lstat(file)
        if (!info.isFile() || info.size > 4096) continue
        const code = await readFile(file, 'utf8')
        checkLayout(code)
        list.push({ id: String(id), code })
      } catch {
        // Skip incomplete downloads and invalid layouts. Never execute Workshop files.
      }
    }
    return list
  }
  return { update, daily, save, publish, maps }
}
module.exports = { appId, progress, services }
