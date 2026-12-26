import { ask, rememberCode } from './prompts.mjs?v=7.0'
import { people, calendar, seasons } from './story.mjs?v=7.0'
import { backup, decode, code } from './saves.mjs?v=7.0'
import { saveLocation } from './saves.mjs?v=7.0'
export function saves(current, replace, pause) {
  const $ = (id) => document.getElementById(id),
    dlg = $('saves'),
    status = $('saveStatus'),
    area = $('restoreCode')
  const slotKey = 'last-beacon-library-v1'
  const read = () => JSON.parse(localStorage.getItem(slotKey) || '[]')
  const write = (list) => localStorage.setItem(slotKey, JSON.stringify(list))
  const summary = (s) =>
    [
      s.name || s.role,
      'Lv ' + s.level,
      saveLocation(s),
      'Turn ' + s.turn,
      s.coast ? seasons[calendar(s).season] + ' ' + calendar(s).day : '',
      people[s.coast?.partner]?.name,
    ]
      .filter(Boolean)
      .join(' · ')
  function add(name, data) {
    const list = read()
    list.unshift({ name, when: new Date().toISOString(), data })
    write(list)
  }
  function task(fn) {
    return async (...args) => {
      try {
        await fn(...args)
      } catch (e) {
        status.textContent =
          e.name === 'QuotaExceededError'
            ? 'Storage full. Download a backup before removing old saves.'
            : 'Unable to complete this action. Check the file or code and browser storage.'
      }
    }
  }
  function control(title, fn) {
    const b = document.createElement('button')
    b.textContent = title
    if (title === 'Download') b.dataset.download = ''
    b.onclick = task(fn)
    return b
  }
  async function download(data) {
    if (window.Capacitor?.Plugins?.Beacon?.exportSave) {
      const { saved } = await window.Capacitor.Plugins.Beacon.exportSave({
        json: await backup(data),
        filename:
          'last-beacon-' +
          data.state.world +
          '-turn-' +
          data.state.turn +
          '.json',
      })
      status.textContent = saved ? 'Backup saved.' : 'Backup cancelled.'
      return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([await backup(data)], { type: 'application/json' }),
    )
    a.download =
      'last-beacon-' + data.state.world + '-turn-' + data.state.turn + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    status.textContent = 'Backup download requested.'
  }
  async function copy(data) {
    $('transfer').open = true
    area.value = await code(data)
    rememberCode(area.value)
    if (document.body.classList.contains('using-pad')) {
      status.textContent = 'Code ready. Choose Paste code in the restore field.'
      return
    }
    area.focus()
    area.select()
    try {
      await navigator.clipboard.writeText(area.value)
      status.textContent = 'Restore code copied.'
    } catch {
      status.textContent = 'Select and copy the complete code below.'
    }
  }
  async function restore(input) {
    const data = await decode(input)
    if (
      !(await ask(
        'Load ' +
          summary(data.state) +
          '? Your current game will be kept as a recovery save.',
      ))
    )
      return
    add('Before restore', current())
    replace(data)
    dlg.close()
  }
  function list() {
    $('slots').replaceChildren()
    const entries = read()
    if (!entries.length)
      $('slots').textContent =
        'Your named saves and decision snapshots will appear here.'
    for (const entry of entries) {
      const row = document.createElement('div'),
        description = document.createElement('small')
      description.textContent =
        summary(entry.data.state) +
        ' · ' +
        new Date(entry.when).toLocaleString('en-AU')
      const title = document.createElement('strong')
      title.textContent = entry.name
      row.append(
        title,
        description,
        control('Load', async () => restore(await backup(entry.data))),
        control('Download', () => download(entry.data)),
        control('Code', () => copy(entry.data)),
        control('Delete', async () => {
          if (await ask('Delete this named save?')) {
            write(read().filter((x) => x.when !== entry.when))
            list()
          }
        }),
      )
      $('slots').append(row)
    }
  }
  $('storageWarning').onclick = () => $('manage').click()
  $('manage').onclick = task(() => {
    pause()
    area.value = ''
    const issue = !$('storageWarning').hidden
    if (issue) $('transfer').open = true
    status.textContent = issue
      ? $('save').textContent + ' Download this game or keep its restore code.'
      : summary(current().state) + ' · Seed ' + current().state.world
    dlg.showModal()
    list()
  })
  $('snapshot').onclick = task(() => {
    add($('slotName').value.trim() || 'Expedition', current())
    $('slotName').value = ''
    list()
    status.textContent = 'Named save created.'
  })
  $('download').onclick = task(() => download(current()))
  $('copyCode').onclick = task(() => copy(current()))
  $('importCode').onclick = task(() => restore(area.value))
  $('upload').onchange = task(async () => {
    const file = $('upload').files[0]
    $('upload').value = ''
    if (!file || file.size > 2000000) throw Error()
    await restore(await file.text())
  })
  window.beaconDesktop?.bindSaves(
    async () => backup(current()),
    task(restore),
    ask,
  )
  return (name) => add(name, current())
}
