import { ask } from './prompts.mjs?v=7.0'
import { voyageStatus, voyageTitle } from './voyage.mjs?v=7.0'
import { disciplineOptions, disciplineStatus } from './disciplines.mjs?v=7.0'
import { frontierOptions, frontierStatus } from './frontier.mjs?v=7.0'
import { settlersOptions, settlersStatus } from './settlers.mjs?v=7.0'
import { forgeOptions } from './arsenal.mjs?v=7.0'
import { havocOptions, warning } from './havoc.mjs?v=7.0'

const byId = (id) => document.getElementById(id)
const sections = {
  Passage: (s) =>
    s.voyage
      ? [voyageTitle(s), voyageStatus(s), []]
      : [
          'Below the wreck line',
          'A bell rings under the harbour. Each time it sounds, a little more of the sea drains down the steps.\n\nTake this hero through ten regions and sixty floors, or venture into the endless Abyss. Both routes keep your equipment, calling and ties to the coast.',
          s.town && !s.branch
            ? [
                ['Voyage:campaign', 'Begin The Undertow · 60 floors'],
                ['Voyage:abyss', 'Enter the endless Abyss'],
              ]
            : [],
        ],
  Discipline: (s) => [
    s.discipline?.name || 'Choose your discipline',
    disciplineStatus(s),
    disciplineOptions(s),
  ],
  Tactics: (s) => [
    'The next move',
    [
      warning(s),
      'Fire catches on oil. Lightning travels through flooded ground. Look for an escape before making noise. Hold a tile to inspect it.',
    ]
      .filter(Boolean)
      .join('\n\n'),
    havocOptions(s),
  ],
  Watch: (s) => ['The coast watch', frontierStatus(s), frontierOptions(s)],
  People: (s) => [
    'Letters from the depths',
    settlersStatus(s),
    settlersOptions(s),
  ],
  Forge: (s) => [
    'The deep forge',
    'Choose a pattern, then check its cost before you forge. You carry ' +
      s.ore +
      ' ore and ' +
      s.gold +
      ' gold.',
    forgeOptions(s),
  ],
}

export function undertow(get, play, pause, snapshot) {
  const dlg = byId('undertow')
  const tabs = byId('undertowTabs')
  const options = byId('undertowOptions')
  const message = byId('undertowFeedback')
  let page
  function control(parent, id, label, disabled, run) {
    const b = document.createElement('button')
    b.type = 'button'
    b.dataset.do = id
    b.textContent = label
    b.disabled = !!disabled
    b.onclick = run
    parent.append(b)
    return b
  }
  function draw(focus) {
    const s = get()
    const available = Object.keys(sections).filter((k) => {
      if (s.daily || s.custom || s.end) return false
      if (k === 'People') return !!s.voyage
      if (k === 'Tactics') return !s.town && !!s.havoc
      if (k === 'Forge') return s.town
      return true
    })
    if (!available.includes(page)) page = available[0]
    tabs.replaceChildren()
    options.replaceChildren()
    message.textContent = ''
    for (const key of available) {
      const tab = control(tabs, key, key, false, () => {
        page = key
        draw(key)
        dlg.scrollTop = 0
      })
      tab.setAttribute('aria-pressed', String(page === key))
    }
    if (!page) {
      byId('undertowTitle').textContent = 'The passage is closed'
      byId('undertowText').textContent =
        'Return to town in a regular campaign to set sail.'
      return
    }
    const [heading, text, actions] = sections[page](s)
    byId('undertowTitle').textContent = heading
    byId('undertowText').textContent = text
    byId('undertowVitals').textContent =
      s.name + ' · ' + s.mode + ' · ' + s.hp + ' HP · ' + s.mp + ' MP'
    if (page === 'Passage' && !s.voyage && !actions.length)
      message.textContent =
        'Return to town from the main dungeon to book passage.'
    for (const [key, label, disabled] of actions) {
      control(options, key, label, disabled, async () => {
        if (key === 'Path:Wild' && !(await ask('Release this beast for good?')))
          return
        if (key.startsWith('Voyage:')) {
          if (
            !(await ask(
              'Set sail with this hero? Your current route will be kept in Saves under “Before the voyage”. Load it to return to the original campaign.',
            ))
          )
            return
          try {
            snapshot('Before the voyage')
          } catch {
            message.textContent =
              'Unable to save this route. Free some space in Saves before setting sail.'
            return
          }
        }
        const last = s.log[0]
        const turn = s.turn
        play(key)
        if (
          s.end ||
          s.turn !== turn ||
          key.startsWith('Voyage:') ||
          (key.startsWith('Path:Rewind') && s.discipline?.echo)
        ) {
          dlg.close()
          return
        }
        draw(key)
        if (last !== s.log[0]) message.textContent = s.log[0]
      })
    }
    if (focus) {
      const controls = [...dlg.querySelectorAll('[data-do]:enabled')]
      const target =
        controls.find((el) => el.dataset.do === focus) ||
        options.querySelector('button:enabled') ||
        tabs.querySelector('[aria-pressed=true]')
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'nearest' })
    }
  }
  const open = (section = 'Passage') => {
    pause()
    page = section
    draw()
    dlg.showModal()
    dlg.scrollTop = 0
    tabs.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true })
  }
  byId('leaveUndertow').onclick = () => dlg.close()
  return open
}
