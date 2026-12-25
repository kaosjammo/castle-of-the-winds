import { ask, rememberCode } from './prompts.mjs?v=6.5'
import { towns, floors, chapter, width, height, dirs } from './world.mjs?v=6.6'
import { item, label, spells, monsters, fresh } from './game.mjs?v=6.3'
import {
  magic,
  perks,
  talents,
  backgrounds,
  schoolNames,
} from './codex.mjs?v=5.4'
import { mass, capacity } from './adventure.mjs?v=6.6'
import { portraits, portraitPos } from './portraits.mjs?v=6.6'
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
const btn = (a, text, disabled = false) =>
  `<button data-do="${a}" ${disabled ? 'disabled' : ''}>${text}</button>`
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
export function character(s) {
  return (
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
        line(
          'Rules',
          btn('Mode:Story', 'Story · floor retries', s.mode === 'Story') +
            btn('Mode:Ironman', 'Ironman · no retries', s.mode === 'Ironman'),
        )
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
function bags(s) {
  const containers = [
    'pack',
    'sack',
    'belt',
    ...(s.town ? ['chest', 'museum'] : []),
  ]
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
    containers
      .map((c) =>
        line(
          {
            pack: 'Backpack',
            sack: 'Inner sack · 8 slots',
            belt: 'Belt · 2 slots',
            chest: 'Town chest',
            museum: 'Museum',
          }[c],
          s[c]
            .map(
              (id, i) =>
                '<div class="bagrow" data-id="' +
                id +
                '">' +
                label(s, id) +
                ' ' +
                (c === 'pack' ? btn(id, 'Equip') : '') +
                containers
                  .filter((to) => to !== c)
                  .map((to) => btn('Move:' + i + ':' + c + '-' + to, '→ ' + to))
                  .join('') +
                (c === 'belt' ? btn('Quick:' + i, 'Equip') : '') +
                '</div>',
            )
            .join('') || 'Empty',
        ),
      )
      .join('') +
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
function spellbook(s) {
  return (
    '<label>Prepare in slot <select id="hot">' +
    s.hotbar
      .map(
        (id, i) =>
          '<option value="' +
          i +
          '">' +
          ((i + 1) % 10) +
          ' · ' +
          id +
          '</option>',
      )
      .join('') +
    '</select></label>' +
    ['Foundations', ...schoolNames]
      .map((school) =>
        line(
          school + ' · ' + (s.mastery[school] || 0) + ' casts',
          btn(
            'Focus:' + school,
            s.focus === school ? 'Specialised' : 'Specialise +3 power',
            !s.town || s.focus === school,
          ) +
            spells
              .filter(
                ([id]) =>
                  (magic[id]?.school ?? 'Foundations') === school &&
                  s.known.includes(id),
              )
              .map(
                ([id, cost, help]) =>
                  '<div class="bagrow">' +
                  id +
                  ' · ' +
                  cost +
                  ' MP ' +
                  btn('Pin:' + id, 'Prepare') +
                  btn(id, 'Cast', s.town || s.mp < cost) +
                  '<small>' +
                  help +
                  '</small></div>',
              )
              .join(''),
        ),
      )
      .join('')
  )
}
function atlas(s) {
  const known = [
    ...new Set([...Object.keys(s.visited).map(Number), s.depth]),
  ].sort((a, b) => a - b)
  const c = chapter(s)
  const [npc, text, quest] = stories[c]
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
    ) +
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
      '<p>LATEST DISPATCH: Warden ' +
        s.name +
        ' sighted at ' +
        floors[s.depth] +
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
function bestiary(s) {
  return (
    '<p>' +
    s.bestiary.length +
    ' / ' +
    Object.keys(monsters).length +
    ' identified</p>' +
    s.bestiary
      .map((id) => {
        const [name, , hp, power, hint] = monsters[id]
        return (
          '<p>' +
          name +
          ' · base HP ' +
          hp +
          ' · power ' +
          power +
          '<small>' +
          hint +
          '</small></p>'
        )
      })
      .join('')
  )
}
function challenges(s) {
  return (
    line(
      'New expeditions',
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
export function panels(get, play, render, pause, restart) {
  let section = 'Character',
    draft = '',
    fishing = 0
  const dlg = $('adventure')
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
      ][tabs.indexOf(section)](s)
    $('feedback').textContent =
      previous !== undefined && previous !== s.log[0] ? s.log[0] : ''
    if (section === 'Bags') {
      const coarse = matchMedia('(pointer: coarse)').matches
      for (const row of $('detail').querySelectorAll('[data-id]')) {
        if (coarse || !s.pack.includes(row.dataset.id)) continue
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
  dlg.onclick = async (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.section) {
      section = b.dataset.section
      dlg.scrollTop = 0
      fishing = 0
      show()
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
  }
}
