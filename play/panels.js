import { ask, rememberCode } from './prompts.mjs?v=7.0'
import { towns, floors, chapter, width, height, dirs } from './world.mjs?v=7.0'
import { item, label, spells, fresh } from './game.mjs?v=7.0'
import { perks, talents, backgrounds } from './codex.mjs?v=7.0'
import { mass, capacity } from './adventure.mjs?v=7.0'
import { portraits, portraitPos } from './portraits.mjs?v=7.0'
import { gearInfo } from './arsenal.mjs?v=7.0'
import { voyageTitle } from './voyage.mjs?v=7.0'
import { btn, equipment, spellbook, bestiary } from './field-guide.mjs?v=7.0'
const $ = (id) => document.getElementById(id)
const tabs = [
  'Character',
  'Bags',
  'Magic',
  'Atlas',
  'Workshop',
  'Guild',
  'Bestiary',
  'Challenges',
]
const line = (title, content) =>
  '<h3>' + title + '</h3><div class="options">' + content + '</div>'
const say = (s, text) => s.log.unshift(text)
const stories = [
  [
    'Edda',
    'Half the wharf went to bed hungry last night. Bring me two fish and I’ll put the outer skiffs back on the water.',
    'Fish for the wharf',
  ],
  [
    'Ida',
    'The mountain fever has reached our dormitory. Bring four bundles of herbs before nightfall and High Tor will not forget it.',
    'Supply the hospice',
  ],
  [
    'Runa',
    'Bring me four ore to recast the signal bells. My crew will ring you safely past the shoals.',
    'Rebuild the bells',
  ],
]
function undertowButton(s) {
  return s.custom || s.daily || s.end ? '' : btn('Open:Passage', 'The Undertow')
}
export function character(s) {
  return (
    undertowButton(s) +
    (!s.started
      ? '<label>Name <input id="heroName" maxlength="20" value="' +
        s.name +
        '"></label>' +
        btn('Name', 'Set name') +
        line(
          'Portrait',
          portraits
            .map((p) =>
              btn(
                'Portrait:' + p.id,
                '<i class="face portrait-mini" style="background-position:' +
                  portraitPos(p.id) +
                  '"></i>' +
                  p.name +
                  '<small>' +
                  p.gender +
                  '</small>',
                s.portrait === p.id,
              ),
            )
            .join(''),
        ) +
        line(
          'Background',
          Object.entries(backgrounds)
            .map(([id, text]) =>
              btn(
                'Background:' + id,
                id + '<small>' + text + '</small>',
                s.background === id,
              ),
            )
            .join(''),
        ) +
        (!s.daily && !s.custom
          ? line(
              'Rules',
              btn(
                'Mode:Story',
                'Story<small>Retry a floor if you fall.</small>',
                s.mode === 'Story',
              ) +
                btn(
                  'Mode:Classic',
                  'Classic<small>Stronger foes. Retry with your checkpoint health.</small>',
                  s.mode === 'Classic',
                ) +
                btn(
                  'Mode:Ironman',
                  'Ironman<small>One life. No floor retries.</small>',
                  s.mode === 'Ironman',
                ) +
                btn(
                  'Mode:Mayhem',
                  'Mayhem<small>More monsters and spreading hazards. Floor retries.</small>',
                  s.mode === 'Mayhem',
                ),
            )
          : '')
      : '') +
    '<p>' +
    s.name +
    ' · ' +
    s.role +
    ' · ' +
    s.background +
    ' · ' +
    s.mode +
    '</p>' +
    line(
      'Training · ' + s.training + ' points',
      Object.entries(talents)
        .map(
          ([id, path]) =>
            '<div><b>' +
            id +
            '</b>' +
            path
              .map(
                (name) =>
                  '<small>' +
                  (s.talents.includes(name) ? '✓ ' : '') +
                  name +
                  ' · ' +
                  perks[name] +
                  '</small>',
              )
              .join('') +
            btn(
              'Talent:' + id,
              'Train',
              !s.training || s.talents.includes(path.at(-1)),
            ) +
            '</div>',
        )
        .join(''),
    ) +
    line(
      'Weapon proficiency',
      Object.entries(s.gearSkills)
        .map(
          ([id, n]) =>
            label(s, id) +
            ' · ' +
            n +
            ' strikes · +' +
            Math.min(5, Math.floor(n / 12)) +
            ' attack',
        )
        .join('<br>') || 'Strike enemies to improve your weapon skill.',
    )
  )
}
function bags(s, view) {
  return (
    '<div class="doll"><i></i>' +
    Object.entries(s.gear)
      .map(([slot, id]) =>
        btn(
          slot,
          slot + '<small>' + (id ? label(s, id) : 'Empty') + '</small>',
          !id,
        ),
      )
      .join('') +
    '</div><p>Load ' +
    mass(s) +
    ' / ' +
    capacity(s) +
    ' · Excess weight disables critical hits. The sack inside your pack reduces heavy gear to one unit. The belt holds two quick swaps.</p>' +
    Object.values(s.gear)
      .map((id) => {
        if (!id || s.relics[id]?.known === false) return ''
        const effect = gearInfo(s.relics[id]?.name ?? id)
        return effect
          ? '<p class="guide-note"><strong>' +
              label(s, id) +
              '</strong> · ' +
              effect +
              '</p>'
          : ''
      })
      .join('') +
    equipment(s, view) +
    line(
      'Field supplies',
      btn(
        'Vial',
        'Drink unknown vial × ' + s.vials.length,
        s.town || !s.vials.length,
      ) +
        btn(
          'Scroll',
          'Read sealed scroll × ' + s.scrolls.length,
          s.town || !s.scrolls.length,
        ) +
        btn('Appraise', 'Identify supplies · 3g', !s.town || s.gold < 3) +
        (s.flags.appraised
          ? '<p>' +
            s.vials
              .map((i) => ['Health', 'Mana', 'Venom'][i])
              .concat(s.scrolls)
              .join(' · ') +
            '</p>'
          : ''),
    )
  )
}
function routes(s) {
  if (s.voyage)
    return (
      '<p>' +
      voyageTitle(s) +
      ' · The coast road is out of reach. Look for the exit to descend.</p>' +
      undertowButton(s)
    )

  const known = [
    ...new Set([...Object.keys(s.visited).map(Number), s.depth]),
  ].sort((a, b) => a - b)
  const c = chapter(s)
  return (
    '<div class="land">' +
    towns
      .map((t, i) => {
        const dest = known.findLast((x) => Math.floor(x / 4) === i)
        return btn(
          'Travel:' + dest,
          t,
          !s.town || dest === undefined || dest === s.depth || !!s.branch,
        )
      })
      .join('') +
    btn('Road', 'Coast road', !s.town) +
    (s.flags['rumour' + c]
      ? btn(
          'Branch',
          ['Shipwreck', 'Abbey', 'Ruins'][c],
          !s.town || s.custom || !!s.branch || s.branches.includes(c),
        )
      : '') +
    '</div>' +
    line(
      'Travel from town',
      known
        .map((i) =>
          btn(
            'Travel:' + i,
            i + 1 + ' · ' + floors[i],
            i === s.depth || !s.town || !!s.branch,
          ),
        )
        .join(''),
    ) +
    line(
      'Wilderness',
      btn('Road', 'Walk the coast road', !s.town) +
        btn('Rumour', 'Ask the innkeeper', !s.town) +
        btn(
          'Branch',
          'Explore ' +
            ['the shipwreck', 'the abandoned abbey', 'the dragon ruins'][c],
          !s.town || s.custom || s.branches.includes(c) || !!s.branch,
        ) +
        btn('Return', 'Return from branch', !s.branch),
    )
  )
}
function atlas(s) {
  const c = chapter(s)
  const [npc, text, quest] = stories[c]
  return (
    routes(s) +
    line(
      ['Dockworkers', 'Keepers', 'Bell founders'][c] +
        ' · reputation ' +
        s.rep[c],
      '<p>' +
        npc +
        ' — ' +
        (s.flags['quest' + c] ? 'Your aid is remembered here.' : text) +
        '</p>' +
        btn('Quest', quest, !s.town || s.flags['quest' + c]),
    ) +
    line(
      'Exploration',
      btn('Search', 'Search nearby', s.town) +
        btn('Breach', 'Break wall · 1 ore', s.town || !s.ore) +
        btn('Collapse', 'Collapse tunnel · 2 ore', s.town || s.ore < 2),
    )
  )
}
function workshop(s) {
  return (
    '<p>' +
    s.gold +
    ' gold · ' +
    s.herbs +
    ' herbs · ' +
    s.ore +
    ' ore · ' +
    s.fish +
    ' fish · ' +
    s.keys +
    ' keys</p>' +
    (s.town ? '' : 'Visit town to use the workshop.') +
    line(
      'Forge · ' + s.wear + ' wear · +' + s.forge + ' power',
      btn(
        'Repair',
        'Repair · ' + (s.background === 'Smith' ? 3 : 6) + 'g',
        !s.town || !s.wear,
      ) +
        btn('Forge', 'Reforge · 12g + 2 ore', !s.town || s.forge >= 6) +
        btn(
          'Enchant',
          'Enchant weapon · 25g',
          !s.town || !s.gear.Weapon || s.gold < 25,
        ),
    ) +
    line(
      'Apothecary',
      btn('Brew', 'Brew flask · 2 herbs', !s.town || s.herbs < 2) +
        btn('Bless', 'Blessing · 12g', !s.town) +
        btn('Supper', 'Cook fish · +10 HP', !s.town || !s.fish),
    ) +
    line(
      'Fishing',
      '<p>Cast, then reel when the float enters the gold band.</p><div class="water"><i id="float"></i></div>' +
        btn('Fish', 'Cast line', !s.town) +
        btn('Reel', 'Reel in', !s.town),
    ) +
    line(
      'Cottage',
      s.house
        ? ['Rack', 'Hearth', 'Desk']
            .map((id, i) =>
              btn(
                'Furnish:' + id,
                id +
                  ' · 20g<small>' +
                  ['+10 capacity', 'Free inn rests', '+1 spell power'][i] +
                  '</small>',
                !s.town || s.furniture.includes(id),
              ),
            )
            .join('')
        : btn('Home', 'Buy cottage · 65g', !s.town),
    )
  )
}
function guild(s) {
  return (
    line(
      'Companion · ' + (s.companion || 'None'),
      btn('Hire:Guard', 'Guard · 20g · +1 armour', !s.town) +
        btn('Hire:Wolf', 'Wolf · 20g · bites foes', !s.town),
    ) +
    line(
      'The Harbour Gazette',
      '<p>' +
        s.role +
        ' ' +
        s.name +
        ' sighted at ' +
        (s.voyage ? voyageTitle(s) : floors[s.depth]) +
        '. Tally stands at ' +
        s.kills +
        ' beasts felled, ' +
        s.rescues.length +
        ' of 3 lost echoes brought ashore and ' +
        s.museum.length +
        ' curiosities logged in the museum.</p>',
    ) +
    line(
      'Guild hall',
      s.history
        .filter((h) => h.alive)
        .map((h) =>
          btn(
            'Mentor:' + h.name,
            h.name + ' · ' + h.role + ' · train for 20g',
            !s.town || s.gold < 20 || s.flags.mentor,
          ),
        )
        .join('') || 'Retire a hero to meet them in a later campaign.',
    ) +
    line(
      'Graveyard',
      s.history
        .filter((h) => !h.alive)
        .map((h) => h.name + ' · ' + floors[h.depth])
        .join('<br>') || 'No fallen heroes.',
    ) +
    btn('Retire', 'Retire this character', !s.town || !s.started)
  )
}
function challenges(s) {
  return (
    line(
      'New expeditions',
      undertowButton(s) +
        btn('Daily', 'Daily seed · ' + new Date().toISOString().slice(0, 10)) +
        btn('Plus', 'New Game Plus', !s.end || !s.hp || !!s.custom),
    ) +
    '<p>Design a single-floor trial. Paint the grid or paste a shared map. Include one entrance, one ember and one exit. Every open tile must connect.</p><select id="paint">' +
    Object.entries({
      '.': 'Floor',
      '#': 'Wall',
      '@': 'Entrance',
      '*': 'Ember',
      '>': 'Exit',
      r: 'Rat',
      s: 'Guard',
      n: 'Priest',
      w: 'Wraith',
      a: 'Spider',
      '^': 'Trap',
      C: 'Chest',
    })
      .map(([k, v]) => '<option value="' + k + '">' + v + '</option>')
      .join('') +
    '</select><div class="editor-wrap"><div id="editor"></div></div><textarea rows="3" id="layout" aria-label="Shared dungeon"></textarea>' +
    btn('MapCopy', 'Copy map') +
    btn('MapLoad', 'Read map') +
    btn('Trial', 'Play trial')
  )
}
export function checkMap(map) {
  if ((map.match(/[arnws]/g) || []).length > 60) return false
  if (
    map.length !== width * height ||
    /[^#.@*>rsnwa^C]/.test(map) ||
    ['@', '*', '>'].some((c) => map.split(c).length !== 2)
  )
    return false
  const seen = new Set([map.indexOf('@')])
  for (const i of seen) {
    if (
      i < width ||
      i >= width * (height - 1) ||
      !i ||
      i % width === 0 ||
      i % width === width - 1
    )
      return false
    for (const d of dirs) if (map[i + d] !== '#') seen.add(i + d)
  }
  return seen.size === map.replaceAll('#', '').length
}
export function panels(get, play, render, pause, restart, openUndertow) {
  let section = 'Character',
    draft = '',
    fishing = 0
  const dlg = $('adventure')
  let hero
  const guides = new Map()
  const guide = () => guides.get(section)

  function paint() {
    $('layout').value = 'LBMAP1-' + draft
    $('editor').innerHTML = [...draft]
      .map(
        (c, i) =>
          '<button data-cell="' +
          i +
          '" class="' +
          (c === '#' ? 'rock' : '') +
          '">' +
          c +
          '</button>',
      )
      .join('')
  }
  function show(previous) {
    const s = get()
    if (s !== hero) {
      hero = s
      guides.clear()
    }
    if (!guides.has(section)) guides.set(section, {})
    $('sections').innerHTML = tabs
      .map(
        (id) =>
          '<button data-section="' +
          id +
          '" aria-pressed="' +
          (section === id) +
          '">' +
          id +
          '</button>',
      )
      .join('')
    $('detail').innerHTML =
      '<h2>' +
      section +
      '</h2><p id="feedback"></p>' +
      [
        character,
        bags,
        spellbook,
        atlas,
        workshop,
        guild,
        bestiary,
        challenges,
      ][tabs.indexOf(section)](s, guide())
    $('feedback').textContent =
      previous !== undefined && previous !== s.log[0] ? s.log[0] : ''
    if (section === 'Bags') {
      const coarse = matchMedia('(pointer: coarse)').matches
      for (const row of $('detail').querySelectorAll('[data-id]')) {
        if (coarse || row.dataset.store !== 'pack') continue
        row.draggable = true
        row.ondragstart = (e) =>
          e.dataTransfer.setData('text/plain', row.dataset.id)
      }
      const doll = $('detail').querySelector('.doll')
      doll.ondragover = (e) => e.preventDefault()
      doll.ondrop = (e) => {
        e.preventDefault()
        const id = e.dataTransfer.getData('text/plain')
        if (
          s.pack.includes(id) &&
          item(s, id)[0] === e.target.closest('button')?.dataset.do
        ) {
          play(id)
          show()
        }
      }
    }
    if (section === 'Challenges') {
      draft ||= fresh(42).map
      paint()
    }
  }
  $('tools').onclick = () => {
    pause()
    show()
    dlg.showModal()
  }
  dlg.onclose = () => {
    fishing = 0
  }
  dlg.onchange = (e) => {
    const key = e.target.dataset.guide
    if (e.target.id === 'hot') guide().hot = e.target.value
    if (!key) return
    if (key === 'page') guide().page = Number(e.target.value)
    else {
      guide()[key] = e.target.value
      guide().page = 0
    }
    show()
    $('detail')
      .querySelector('[data-guide="' + key + '"]')
      .focus({ preventScroll: true })
  }
  dlg.onclick = async (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.section) {
      section = b.dataset.section
      dlg.scrollTop = 0
      fishing = 0
      show()
      $('sections')
        .querySelector('[aria-pressed="true"]')
        .focus({ preventScroll: true })
      return
    }
    if (b.dataset.cell) {
      const i = +b.dataset.cell
      if (
        i >= width &&
        i < width * (height - 1) &&
        i % width &&
        i % width !== width - 1
      ) {
        const c = $('paint').value
        if ('@*>'.includes(c)) draft = draft.replace(c, '.')
        draft = draft.slice(0, i) + c + draft.slice(i + 1)
        paint()
      }
      return
    }
    let a = b.dataset.do
    if (!a) return
    const s = get()
    const previous = s.log[0] ?? ''
    const [action] = a.split(':')
    if (a === 'Open:Passage') {
      dlg.close()
      openUndertow()
      return
    }
    if (action === 'Page') {
      guide().page += a === 'Page:next' ? 1 : -1
      show()
      const pages = $('detail').querySelector('.guide-pages')
      const next =
        pages.querySelector('[data-do="' + a + '"]:enabled') ||
        pages.querySelector('button:enabled')
      next?.focus({ preventScroll: true })
      pages.scrollIntoView({ block: 'nearest' })
      return
    }
    if (action === 'MapCopy') {
      rememberCode($('layout').value)
      if (document.body.classList.contains('using-pad')) {
        $('feedback').textContent =
          'Map ready. Choose Paste code in the dungeon field.'
        return
      }
      $('layout').select()
      try {
        await navigator.clipboard.writeText($('layout').value)
        $('feedback').textContent = 'Dungeon code copied.'
      } catch {
        $('feedback').textContent = 'Copy the selected dungeon code.'
      }
      return
    }
    if (action === 'MapLoad') {
      const map = $('layout')
        .value.trim()
        .replace(/^LBMAP1-/, '')
      if (!checkMap(map))
        return ($('feedback').textContent =
          'Invalid layout. Check borders, connected rooms and objectives.')
      draft = map
      paint()
      return
    }
    if (['Trial', 'Daily', 'Plus', 'Retire'].includes(action)) {
      if (action === 'Trial' && !checkMap(draft))
        return ($('feedback').textContent =
          'Finish a connected map with one entrance, ember and exit.')
      if (await ask('Keep a recovery save and start a new expedition?')) {
        await restart(action, draft)
        dlg.close()
      }
      return
    }
    if (s.end) return
    if (action === 'Name') {
      const name = $('heroName').value.trim()
      if (!/^[\p{L}0-9 '-]{1,20}$/u.test(name))
        return ($('feedback').textContent =
          'Use letters, numbers, spaces, hyphens or apostrophes.')
      s.name = name
    } else if (action === 'Fish') {
      fishing = performance.now()
      $('float').classList.remove('cast')
      void $('float').offsetWidth
      $('float').classList.add('cast')
      return
    } else if (action === 'Reel') {
      if (!fishing) return
      const phase = (performance.now() - fishing) % 2000
      if (phase >= 700 && phase <= 1300) {
        s.fish += s.background === 'Sailor' ? 2 : 1
        say(s, 'Fish landed.')
      } else say(s, 'It slipped the hook.')
      fishing = 0
    } else {
      if (action === 'Pin') a += ':' + $('hot').value
      if (action === 'Road') a = 'Visit:' + chapter(s)
      play(a)
      if (
        ['Travel', 'Branch', 'Return'].includes(action) ||
        s.end ||
        (!s.town && spells.some(([name]) => name === a))
      )
        dlg.close()
    }
    render()
    show(previous)
    if (dlg.open && ['Magic', 'Bags'].includes(section)) {
      const control =
        $('detail').querySelector(
          '[data-do="' + CSS.escape(b.dataset.do) + '"]:enabled',
        ) ||
        $('detail').querySelector(
          '.guide-list button:enabled, .guide-filters select',
        )
      control?.focus({ preventScroll: true })
      control?.scrollIntoView({ block: 'nearest' })
    }
  }
}
