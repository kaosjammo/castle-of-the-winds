import { androidLifecycle, androidProgress } from './android.js?v=7.0'
import { undertow } from './undertow.js?v=7.0'
import { voyageTitle, voyageStatus } from './voyage.mjs?v=7.0'
import { hazards, warning } from './havoc.mjs?v=7.0'
import { finalBeacon, still } from './visuals.mjs?v=7.0'
import { gearInfo } from './arsenal.mjs?v=7.0'
import { ask } from './prompts.mjs?v=7.0'
import { controller } from './controller.mjs?v=7.0'
import { journal } from './journal.mjs?v=7.0'
import { task } from './errands.mjs?v=7.0'
import { score } from './score.js?v=7.0'
import { living } from './coast.js?v=7.0'
import { coast, unlocked, endings, scenes } from './story.mjs?v=7.0'
import { panels } from './panels.js?v=7.0'
import { creation } from './creation.js?v=7.0'
import { portraits, portraitPos } from './portraits.mjs?v=7.0'
import {
  init,
  view,
  see,
  mass,
  capacity,
  distance,
} from './adventure.mjs?v=7.0'
import { bundle } from './saves.mjs?v=7.0'
import { saves } from './save-panel.js?v=7.0'
import {
  fresh,
  inherit,
  enter,
  act,
  attrs,
  items,
  spells,
  stats,
  targets,
  item,
  label,
  stock,
  price,
  bound,
  roles,
  monsters,
  path,
} from './game.mjs?v=7.0'
import {
  width,
  height,
  chapter,
  floors,
  towns,
  lore,
  objective,
  rumours,
} from './world.mjs?v=7.0'
import { draw, ready, impact, motion } from './render.js?v=7.0'
import {
  drawMinimap,
  minimapSnapshot,
  minimapCellFromPoint,
  viewportFraction,
  isDisguisedMimic,
} from './minimap.mjs?v=7.0'

const $ = (id) => document.getElementById(id),
  map = $('map'),
  ctx = map.getContext('2d'),
  minimap = $('minimap'),
  mctx = minimap.getContext('2d')
const key = 'last-beacon-v4',
  minimapKey = 'last-beacon-minimap'
const escapeHtml = (str) =>
  String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
let sessionCheckpoint
let s = fresh(),
  timer,
  assetsReady = false
try {
  const active = localStorage.getItem(key)
  const saved = JSON.parse(active ?? localStorage.getItem('last-beacon-v3'))
  if (saved) s = saved
  if (saved && active === null) {
    const old = localStorage.getItem('last-beacon-v3-checkpoint')
    if (old) {
      const cp = bundle(init(s), init(JSON.parse(old))).checkpoint
      if (cp) checkpoint(cp)
    }
  }
} catch {}
init(s)
see(s)

const button = (a, label, help = '', disabled = false, cls = '') =>
  `<button data-action="${a}" title="${help}" ${cls ? `class="${cls}"` : ''} ${disabled ? 'disabled' : ''}>${label}</button>`
const bonus = (name) =>
  s.relics[name]?.known === false
    ? 'May bind on wear'
    : '+' +
      item(s, name)[2] +
      ' ' +
      item(s, name)[1] +
      (s.relics[name]?.cursed ? ' · −2 armour' : '')
function bar(title, value, max, colour) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (100 * value) / max)) : 0
  return `<div class="bar"><i style="--colour:${colour};width:${pct}%"></i><span><em>${title}</em><strong>${value} / ${max}</strong></span></div>`
}
function foeTitle(f) {
  const name =
    f.rivalName || (f.ghost ? 'Echo of ' + f.ghost : monsters[f.type][0])
  return [
    f.elite,
    name,
    f.phase === 2 && 'enraged',
    f.faction,
    f.raid && 'raider',
    f.captor && 'captor',
  ]
    .filter(Boolean)
    .join(' · ')
}
function hint() {
  if (s.end) return s.end
  const nearby = s.foes.find((f) => distance(s.pos, f.pos) === 1)
  return [
    warning(s),
    nearby
      ? foeTitle(nearby) +
        ' · ' +
        nearby.hp +
        ' HP · ' +
        monsters[nearby.type][4]
      : '',
    s.stone ? 'Stone skin ' + s.stone : '',
    s.poison ? 'Poison ' + s.poison : '',
    s.ward ? 'Ward ' + s.ward : '',
    s.effects.hide ? 'Hidden ' + s.effects.hide : '',
    s.effects.summon ? 'Summon ' + s.effects.summon : '',
    (!s.voyage && s.coast?.tracking != null
      ? task(s, s.coast.tracking)?.goal
      : null) ||
      (nearby
        ? ''
        : 'Walk into enemies to attack. Step onto loot to collect it.'),
  ]
    .filter(Boolean)
    .join(' · ')
}
function icon(name) {
  if (s.relics[name]?.known === false) return '<i class="sealed">?</i>'
  const id = item(s, name)[3]
  return `<i class="icon" style="background-position:${((id % 4) * 100) / 3}% ${(Math.floor(id / 4) * 100) / 3}%"></i>`
}

const compactScreen = () =>
  matchMedia(
    '(max-width: 620px), (pointer: coarse), (max-width: 940px) and (max-height: 500px)',
  ).matches
const drawerScreen = () => matchMedia('(max-width: 940px)').matches
let closeView = compactScreen(),
  manualZoom = false,
  minimapOpen = true,
  minimapHover = -1,
  sheetTab = 'inventory',
  mobileDrawer = null
try {
  if (localStorage.getItem(minimapKey) === 'closed') minimapOpen = false
} catch {}
function syncPanels() {
  const inDungeon = !s.town && !s.end
  if (!inDungeon && sheetTab === 'map') sheetTab = 'inventory'
  if (!inDungeon && mobileDrawer === 'map') mobileDrawer = null
  if (!drawerScreen()) mobileDrawer = null
  const sheetOpen = mobileDrawer && mobileDrawer !== 'menu'
  const menuOpen = mobileDrawer === 'menu'
  $('sheet').classList.toggle('is-open', !!sheetOpen)
  $('topNav').classList.toggle('is-open', menuOpen)
  $('drawerScrim').hidden = !mobileDrawer
  $('menuToggle').setAttribute('aria-expanded', String(menuOpen))
  $('sheetTitle').textContent =
    {
      inventory: 'Inventory & Gear',
      hero: 'Character & Stats',
      map: 'Floor Map',
    }[sheetTab] || 'Character'
  for (const btn of document.querySelectorAll('#sheetTabs [data-sheet]')) {
    const id = btn.dataset.sheet
    if (id === 'map') btn.hidden = !inDungeon
    btn.setAttribute('aria-selected', String(sheetTab === id))
  }
  for (const pane of document.querySelectorAll('[data-sheet-pane]'))
    pane.hidden = pane.dataset.sheetPane !== sheetTab
  for (const btn of document.querySelectorAll('#mobileDock [data-dock]')) {
    const id = btn.dataset.dock
    if (id === 'map') btn.hidden = !inDungeon
    const active =
      id === 'play'
        ? !mobileDrawer
        : id === 'menu'
          ? menuOpen
          : sheetOpen && sheetTab === id
    btn.setAttribute('aria-pressed', String(active))
  }
}
function openSheet(tabId, asDrawer = drawerScreen()) {
  if (tabId === 'map' && (s.town || s.end)) tabId = 'inventory'
  sheetTab = tabId
  if (tabId === 'map') minimapOpen = true
  mobileDrawer = asDrawer ? tabId : null
  const inTabs = document.activeElement?.closest?.('#sheetTabs')
  syncPanels()
  if (inTabs && !asDrawer)
    document
      .querySelector(`#sheetTabs [data-sheet="${tabId}"]`)
      ?.focus({ preventScroll: true })
  if (tabId === 'map' && !s.town && !s.end) renderMinimap()
}
function closeDrawer() {
  if (!mobileDrawer) return
  mobileDrawer = null
  syncPanels()
}
function viewportBox() {
  if (!closeView) return null
  const viewEl = $('viewport')
  return viewportFraction(
    viewEl.scrollLeft,
    viewEl.scrollTop,
    viewEl.clientWidth,
    viewEl.clientHeight,
    map.clientWidth,
    map.clientHeight,
  )
}
function renderMinimap() {
  const hidden = s.town || !!s.end
  $('minimapBox').hidden = hidden
  $('minimapToggle').textContent = minimapOpen ? 'Hide' : 'Show'
  $('minimapToggle').setAttribute(
    'aria-label',
    minimapOpen ? 'Hide minimap' : 'Show minimap',
  )
  $('minimapToggle').setAttribute('aria-expanded', String(minimapOpen))
  $('minimapBody').hidden = !minimapOpen
  if (hidden) return
  const snap = minimapSnapshot(s)
  $('minimapStats').textContent = snap.percent + '% explored'
  const mapBadge = $('mapBadge')
  if (mapBadge) mapBadge.textContent = snap.percent + '%'
  const place = s.voyage
    ? voyageTitle(s)
    : s.custom
      ? 'Custom trial'
      : s.branch
        ? ['The Shipwreck', 'Silent Abbey', 'Dragon Ruins'][chapter(s)]
        : floors[s.depth]
  minimap.setAttribute(
    'aria-label',
    `Floor minimap for ${place}, ${snap.percent}% explored. Click an explored tile to walk there.`,
  )
  if (
    minimapOpen &&
    sheetTab === 'map' &&
    (!drawerScreen() || mobileDrawer === 'map')
  )
    drawMinimap(mctx, s, {
      hover: minimapHover,
      viewport: viewportBox(),
    })
}
function toggleMinimap() {
  if (s.town || s.end) return
  if (drawerScreen()) {
    if (mobileDrawer === 'map') closeDrawer()
    else openSheet('map', true)
    return
  }
  if (sheetTab !== 'map') {
    minimapOpen = true
    openSheet('map', false)
  } else {
    openSheet('inventory', false)
  }
  try {
    localStorage.setItem(minimapKey, sheetTab === 'map' ? 'open' : 'closed')
  } catch {}
}
$('minimapToggle').onclick = toggleMinimap

function centre() {
  const viewEl = $('viewport')
  viewEl.classList.toggle('zoomed', closeView)
  $('zoom').textContent = closeView ? 'Full' : 'Zoom'
  $('zoom').setAttribute('aria-pressed', String(closeView))
  if (closeView) {
    viewEl.scrollLeft =
      (((s.pos % width) + 0.5) * map.clientWidth) / width -
      viewEl.clientWidth / 2
    viewEl.scrollTop =
      ((Math.floor(s.pos / width) + 0.5) * map.clientHeight) / height -
      viewEl.clientHeight / 2
  }
  if (!s.town && !s.end) renderMinimap()
}
$('viewport').addEventListener(
  'scroll',
  () => {
    if (closeView && minimapOpen && !s.town && !s.end) renderMinimap()
  },
  { passive: true },
)
$('zoom').onclick = () => {
  manualZoom = true
  closeView = !closeView
  centre()
}
window.addEventListener('resize', () => {
  if (!manualZoom) closeView = compactScreen()
  syncPanels()
  centre()
})

const music = score(() => s)
const openCoast = living(
  () => s,
  render,
  () => clearTimeout(timer),
  current,
  music,
)
const creator = creation(
  () => s,
  play,
  render,
  () => $('manage').click(),
  () => music.toggle(),
  music,
  () => {
    ;(
      document.querySelector('#hub [data-action="Depart"]') || $('coast')
    )?.focus({ preventScroll: true })
  },
)

function persist() {
  // Never replace the old retry point until its replacement game is durable.
  // A failed active write leaves the previous pair together for reload.
  let saved = false
  try {
    localStorage.setItem(key, JSON.stringify(s))
    saved = true
    if (sessionCheckpoint !== undefined) {
      localStorage.setItem(key + '-checkpoint', sessionCheckpoint)
      sessionCheckpoint = undefined
    }
  } catch {
    if (saved) {
      // The new game fits but its checkpoint does not. Discard the stale
      // point, keep the fresh one for exports and try again on the next save.
      try {
        localStorage.removeItem(key + '-checkpoint')
      } catch {}
    }
  }
  const warning = $('storageWarning')
  warning.hidden = saved && sessionCheckpoint === undefined
  warning.textContent = !saved
    ? 'Unsaved · Back up'
    : 'Retry point unsaved · Back up'
  $('save').textContent = !saved
    ? 'Game unsaved. Export a backup before closing.'
    : sessionCheckpoint !== undefined
      ? 'Game saved. Retry point only available this session.'
      : 'Saved on this device'
  androidProgress(s)
  window.beaconDesktop?.progress({
    kills: s.kills,
    depth: s.depth,
    turn: s.turn,
    daily: s.daily,
    won: !!(s.end && s.hp),
    custom: !!s.custom,
  })
}

function render() {
  init(s)
  const life = coast(s)
  life.arrivals ??= {}
  if (!s.voyage) life.arrivals[s.depth] ??= life.day
  music.update()
  creator.sync()
  $('openUndertow').hidden = !!(s.daily || s.custom || s.end)
  const storyReady = unlocked(s)
  $('coast').textContent = storyReady ? 'Story ◆' : 'Living Coast'
  $('coast').classList.toggle('has-story', storyReady)
  $('coast').classList.toggle('pending', storyReady)
  const quickStory = $('quickStory')
  if (quickStory) {
    quickStory.hidden = !storyReady
    quickStory.classList.toggle('has-story', storyReady)
    quickStory.classList.toggle('pending', storyReady)
  }
  const ptsBadge = $('ptsBadge')
  if (ptsBadge) {
    ptsBadge.hidden = !s.points
    ptsBadge.textContent = s.points ? '+' + s.points : ''
  }
  const dockPts = $('dockPts')
  if (dockPts) {
    dockPts.hidden = !s.points
    dockPts.textContent = s.points ? String(s.points) : ''
  }
  syncPanels()
  const region = chapter(s)
  const realmEl = $('realm')
  if (realmEl) {
    realmEl.textContent = s.voyage
      ? towns[region] + ' · The Undertow'
      : `${towns[region]} · Chapter ${region + 1}`
  }
  const v = stats(s)
  $('expedition').hidden = s.town || !!s.end
  $('hub').hidden = !s.town && !s.end
  if (s.town || s.end) {
    minimapHover = -1
    renderMinimap()
    hub()
  } else if (!assetsReady) {
    renderMinimap()
  }
  $('location').textContent = s.town
    ? ['The Lost Crew', 'False Stars', 'The Last Crossing'][region]
    : `Floor ${s.depth + 1} / 12 · ${floors[s.depth]}`
  $('goal').textContent = s.town ? `Chapter ${region + 1} of 3` : objective(s)
  if (s.voyage) {
    $('location').textContent = voyageTitle(s)
    $('goal').textContent = objective(s)
  }
  $('wallet').innerHTML =
    `<div class="purse-metrics"><span class="coin-chip"><b>${s.gold}</b> gold</span><span>${s.kills} slain</span><span>${s.known.length} spells</span></div>`
  $('returnTown').hidden = s.town || !!s.end
  if (s.branch)
    $('location').textContent = [
      'The Shipwreck',
      'Silent Abbey',
      'Dragon Ruins',
    ][region]
  if (s.custom) $('location').textContent = 'Custom trial'
  $('turn').textContent = 'Turn ' + s.turn
  $('inspect').classList.remove('pinned')
  $('travelVitals').innerHTML =
    bar('HP', s.hp, v.HP, '#a83226') +
    bar('MP', s.mp, v.MP, '#275d94') +
    (s.points
      ? `<button id="jumpStats" type="button" title="Spend attribute points">+${s.points} pts</button>`
      : '')
  $('inspect').textContent = hint()
  const p = portraits[s.portrait] ?? portraits[0]
  $('hero').innerHTML =
    `<div class="hero-avatar" role="img" aria-label="${escapeHtml(p.name)}, ${escapeHtml(p.title)}" style="background-position:${portraitPos(p.id)}"></div>` +
    `<div class="vitals"><div class="hero-title-row"><h2>${escapeHtml(s.name)}</h2><span class="lv-badge">Lv ${s.level}</span></div>${bar('HP', s.hp, v.HP, '#a83226')}${bar('MP', s.mp, v.MP, '#275d94')}${bar('XP', s.xp, 15 * s.level, '#9e7d34')}</div>`
  const statuses = [
    s.role,
    s.background,
    s.discipline?.name,
    s.mode,
    s.injury ? 'Injured' : '',
    s.wear >= 40 ? 'Worn weapon' : '',
  ].filter(Boolean)
  $('profile').innerHTML =
    `<span class="profile-tags">${statuses.map((t) => `<span>${escapeHtml(t)}</span>`).join('')}</span>` +
    (!s.started && s.town && !s.end && !s.custom && !s.cycle
      ? '<button type="button" class="btn-edit-hero" data-edit-hero>Edit hero</button>'
      : '')
  const loadMass = mass(s)
  const loadCap = capacity(s)
  const loadPct = Math.min(
    100,
    Math.round((loadMass * 100) / Math.max(1, loadCap)),
  )
  const overloaded = loadMass > loadCap
  $('load').innerHTML =
    `<div class="load-meta ${overloaded ? 'overloaded' : ''}"><span>Carry load</span><strong>${loadMass} / ${loadCap}${overloaded ? ' · Heavy' : ''}</strong></div><div class="load-track"><i style="width:${loadPct}%"></i></div>`
  $('stats').innerHTML =
    (s.points
      ? `<div class="wide points-banner">${s.points} attribute point${s.points === 1 ? '' : 's'} available</div>`
      : '') +
    attrs
      .map(
        (name, i) =>
          `<div class="stat-tile"><span class="stat-name">${name.slice(0, 3)}</span><b>${v[name]}</b>${s.points ? button(name, '+', ['Attack', 'Spell power and mana', 'Maximum health', 'Critical hit chance'][i], false, 'stat-up') : ''}</div>`,
      )
      .join('') +
    `<div class="wide combat-readout"><span><small>ATK</small><b>${v.Attack}</b></span><span><small>ARM</small><b>${v.Armour}</b></span><span><small>CRIT</small><b>${v.crit}%</b></span></div>`
  $('gear').innerHTML = Object.entries(s.gear)
    .map(([slot, name]) => {
      const cursed = name && s.relics[name]?.cursed
      return button(
        slot,
        `${name ? icon(name) : ''}<small class="slot-label">${slot}</small><b>${name ? escapeHtml(label(s, name)) : 'Empty'}</b>${name ? '<small>' + bonus(name) + '</small>' : ''}`,
        name
          ? escapeHtml(
              [
                'Remove ' + label(s, name),
                gearInfo(s.relics[name]?.name ?? name),
              ]
                .filter(Boolean)
                .join(' · '),
            )
          : '',
        !name,
        `slot-btn ${name ? 'filled' : 'empty'}${cursed ? ' cursed' : ''}`,
      )
    })
    .join('')
  $('pack').innerHTML =
    s.pack
      .map((name) => {
        const cursed = s.relics[name]?.cursed && s.relics[name]?.known
        return button(
          name,
          icon(name) +
            '<b>' +
            escapeHtml(label(s, name)) +
            '</b><small>' +
            item(s, name)[0] +
            ' · ' +
            bonus(name) +
            '</small>',
          s.relics[name]?.known === false
            ? 'Equip at risk of a binding curse'
            : escapeHtml(
                [
                  'Equip ' + label(s, name),
                  gearInfo(s.relics[name]?.name ?? name),
                ]
                  .filter(Boolean)
                  .join(' · '),
              ),
          false,
          `slot-btn filled${cursed ? ' cursed' : ''}`,
        )
      })
      .join('') || '<small class="empty-pack">Backpack empty</small>'
  $('actions').innerHTML =
    '<div class="castbar">' +
    s.hotbar
      .map((id) => spells.find(([name]) => name === id))
      .map(([name, cost, help]) =>
        button(
          name,
          `<kbd>${(s.hotbar.indexOf(name) + 1) % 10}</kbd><strong>${name}</strong><small>${cost} MP</small>`,
          help,
          s.mp < cost,
          'act-btn act-spell',
        ),
      )
      .join('') +
    '</div><div class="utility">' +
    button(
      'Flask',
      `<strong>Flask ×${s.flasks}</strong><small>+18 HP</small>`,
      'Heal',
      !s.flasks || s.hp === v.HP,
      'act-btn act-item',
    ) +
    button(
      'Tonic',
      `<strong>Tonic ×${s.tonics}</strong><small>+12 MP</small>`,
      'Restore mana',
      !s.tonics || s.mp === v.MP,
      'act-btn act-item',
    ) +
    button(
      'Wait',
      '<kbd>Spc</kbd><strong>Wait</strong><small>+1 MP</small>',
      'Space',
      false,
      'act-btn act-util',
    ) +
    button(
      'Search',
      '<strong>Search</strong><small>4 steps</small>',
      'Reveal secrets & clues',
      false,
      'act-btn act-util',
    ) +
    (s.discipline || s.havoc
      ? '<button class="act-btn act-util" data-undertow="' +
        (s.discipline ? 'Discipline' : 'Tactics') +
        '"><strong>Abilities</strong><small>· Skills and tactics</small></button>'
      : '') +
    s.belt
      .map((id, i) =>
        button(
          'Quick:' + i,
          `<strong>${escapeHtml(label(s, id))}</strong><small>Belt</small>`,
          'Swap from belt',
          false,
          'act-btn act-belt',
        ),
      )
      .join('') +
    '</div>'
  const coarse = matchMedia('(pointer: coarse)').matches
  for (const b of document.querySelectorAll('#gear button,#pack button')) {
    b.draggable = !coarse && !b.disabled
    b.ondragstart = (e) =>
      e.dataTransfer.setData('text/plain', b.dataset.action)
    b.ondragover = (e) => e.preventDefault()
    b.ondrop = (e) => {
      e.preventDefault()
      const id = e.dataTransfer.getData('text/plain')
      if (s.pack.includes(id) && item(s, id)[0] === b.dataset.action) play(id)
    }
  }
  $('log').replaceChildren(
    ...[s.end, ...s.log].filter(Boolean).map((line) => {
      const row = document.createElement('div')
      row.textContent = line
      return row
    }),
  )
  $('log').scrollTop = 0
  if (!s.town && !s.end && assetsReady) {
    draw(ctx, s)
    centre()
  }
  persist()
}
function play(a) {
  clearTimeout(timer)
  const turn = s.turn
  const points = ['Fire bolt', 'Leech', 'Chain lightning', 'Sunburst'].includes(
    a,
  )
    ? targets(s)
        .slice(0, a === 'Chain lightning' ? 3 : a === 'Sunburst' ? Infinity : 1)
        .map((f) => f.pos)
    : a === 'Hoarfrost'
      ? targets(s, 3).map((f) => f.pos)
      : [s.pos]
  const wasBranch = !!s.branch
  const wasTown = s.town
  const from = s.pos,
    hp = s.hp,
    targetsBefore = s.foes.map((f) => [f, f.hp, f.pos])
  const depth = s.depth
  const floor = s.voyage?.floor
  const below = s.voyage?.below
  act(s, a)
  const changed =
    s.depth !== depth ||
    wasBranch !== !!s.branch ||
    floor !== s.voyage?.floor ||
    below !== s.voyage?.below
  if (changed) {
    stopHoldStep()
    minimapHover = -1
    tab = 'Inn'
    checkpoint()
  }
  if ((a === 'Depart' || a === 'Create') && s.turn === 0) checkpoint()
  if (typeof a === 'number' && turn !== s.turn && from === s.pos && !changed)
    music.parry()
  render()
  if (wasTown !== s.town || s.end) window.scrollTo(0, 0)
  if (
    unlocked(s) &&
    (a === 'Depart' || s.depth > depth || s.end) &&
    !document.querySelector('dialog[open]')
  )
    openCoast()
  if (
    assetsReady &&
    s.turn !== turn &&
    spells.some(([name]) => a === name) &&
    !still()
  ) {
    impact(ctx, s, a, points)
  } else if (
    assetsReady &&
    s.turn !== turn &&
    !s.town &&
    !s.end &&
    !changed &&
    !still()
  ) {
    const hits = targetsBefore
      .filter(([f, old]) => f.hp < old)
      .map(([f, old, pos]) => [pos, old - Math.max(0, f.hp)])
    motion(ctx, s, from, hp - s.hp, hits)
  }
}
function walk(goal) {
  clearTimeout(timer)
  if (s.end || document.querySelector('dialog[open]')) return
  if (!s.seen.includes(goal) && !s.charted.includes(goal)) return
  const next = path(
    s,
    s.pos,
    goal,
    [...s.map].flatMap((c, i) =>
      c !== '#' && !s.seen.includes(i) && i !== goal ? [i] : [],
    ),
  )[0]
  if (next === undefined) return
  const danger = () => s.foes.some((f) => path(s, f.pos, s.pos).length <= 5)
  const stop =
    danger() ||
    warning(s) ||
    hazards(s).some((h) => h.pos === next) ||
    s.terrain[next] ||
    s.traps.includes(next) ||
    s.loot[next] ||
    s.map[next] === '>'
  play(next - s.pos)
  if (!stop && !warning(s) && !danger() && s.pos !== goal)
    timer = setTimeout(() => walk(goal), 150)
}
function cell(e, el = map) {
  const r = el.getBoundingClientRect()
  return minimapCellFromPoint(
    e.clientX - r.left,
    e.clientY - r.top,
    r.width,
    r.height,
  )
}
function describe(i) {
  if (i < 0) return hint()
  if (!view(s).has(i)) {
    if (!s.seen.includes(i) && !s.charted.includes(i)) return 'Unexplored'
    const remembered =
      label(s, s.loot[i]) ||
      (s.terrain[i] !== 'cache' || s.charted.includes(i)
        ? s.terrain[i]
        : null) ||
      (s.traps.includes(i)
        ? 'Spike trap'
        : s.map[i] === '>'
          ? finalBeacon(s)
            ? 'Beacon torch'
            : 'Stairs'
          : null)
    return remembered ? remembered + ' · Explored' : 'Previously explored'
  }
  const f = s.foes.find((f) => f.pos === i)
  if (f && isDisguisedMimic(s, f)) return 'Chest'
  return (
    s.end ||
    (f
      ? foeTitle(f) + ' · ' + f.hp + ' HP · ' + monsters[f.type][4]
      : hazards(s).find((h) => h.pos === i)?.description ||
        (s.voyage?.bell === i && 'Bronze bell · Call the sailor aboard') ||
        label(s, s.loot[i]) ||
        (s.terrain[i] !== 'cache' || s.charted.includes(i)
          ? s.terrain[i]
          : null) ||
        (s.traps.includes(i)
          ? 'Spike trap'
          : s.map[i] === '>'
            ? finalBeacon(s)
              ? 'Beacon torch'
              : 'Stairs'
            : hint()))
  )
}
let holdInspect,
  touchStart = null,
  suppressMapClickUntil = 0
const activePointers = new Set()
map.oncontextmenu = (e) => {
  if (touchStart || performance.now() < suppressMapClickUntil)
    e.preventDefault()
}
map.onpointerdown = (e) => {
  suppressMapClickUntil = 0
  if (e.pointerType === 'mouse') return
  activePointers.add(e.pointerId)
  if (activePointers.size > 1) {
    clearTimeout(holdInspect)
    touchStart = null
    suppressMapClickUntil = performance.now() + 500
    return
  }
  clearTimeout(holdInspect)
  const startCell = cell(e)
  touchStart = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    cell: startCell,
    inspected: false,
  }
  holdInspect = setTimeout(() => {
    if (!touchStart || touchStart.id !== e.pointerId) return
    touchStart.inspected = true
    suppressMapClickUntil = performance.now() + 500
    $('inspect').textContent = describe(startCell)
    $('inspect').classList.add('pinned')
  }, 360)
}
map.onpointermove = (e) => {
  if (e.pointerType === 'mouse') {
    $('inspect').classList.remove('pinned')
    $('inspect').textContent = describe(cell(e))
    return
  }
  if (
    touchStart &&
    e.pointerId === touchStart.id &&
    Math.hypot(e.clientX - touchStart.x, e.clientY - touchStart.y) > 14
  )
    clearTimeout(holdInspect)
}
map.onpointerup = (e) => {
  if (e.pointerType === 'mouse') return
  activePointers.delete(e.pointerId)
  if (!touchStart || e.pointerId !== touchStart.id) return
  clearTimeout(holdInspect)
  const start = touchStart
  touchStart = null
  if (start.inspected) {
    suppressMapClickUntil = performance.now() + 450
    return
  }
  const dx = e.clientX - start.x,
    dy = e.clientY - start.y
  if (Math.hypot(dx, dy) >= 32) {
    suppressMapClickUntil = performance.now() + 450
    const step =
      Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : -1) : dy > 0 ? width : -width
    play(step)
  }
}
map.onpointercancel = (e) => {
  if (e.pointerType === 'mouse') return
  activePointers.delete(e.pointerId)
  if (touchStart && e.pointerId === touchStart.id) {
    clearTimeout(holdInspect)
    touchStart = null
  }
}
map.onclick = (e) => {
  if (performance.now() < suppressMapClickUntil) {
    suppressMapClickUntil = 0
    return
  }
  const i = cell(e)
  if (i >= 0) walk(i)
}
map.onpointerleave = (e) => {
  if (e.pointerType === 'mouse') $('inspect').textContent = hint()
}
minimap.onclick = (e) => {
  const i = cell(e, minimap)
  if (i >= 0) {
    if (mobileDrawer === 'map') closeDrawer()
    walk(i)
  }
}
minimap.onpointermove = (e) => {
  if (e.pointerType !== 'mouse') return
  const i = cell(e, minimap)
  if (i === minimapHover) return
  minimapHover = i
  $('inspect').textContent = describe(i)
  if (minimapOpen && !s.town && !s.end) renderMinimap()
}
minimap.onpointerleave = (e) => {
  if (e.pointerType !== 'mouse' || minimapHover === -1) return
  minimapHover = -1
  $('inspect').textContent = hint()
  if (minimapOpen && !s.town && !s.end) renderMinimap()
}
let holdStepDelay,
  holdStepRepeat,
  activeStepPointer = null,
  suppressStepClickUntil = 0
function stopHoldStep() {
  clearTimeout(holdStepDelay)
  clearInterval(holdStepRepeat)
}
function stepBlocked() {
  return (
    s.town ||
    s.end ||
    warning(s) ||
    document.querySelector('dialog[open]') ||
    s.foes.some((f) => distance(s.pos, f.pos) <= 1)
  )
}
$('directions').addEventListener('pointerdown', (e) => {
  const btn = e.target.closest('[data-step]')
  if (!btn || (e.pointerType === 'mouse' && e.button !== 0)) return
  e.preventDefault()
  stopHoldStep()
  activeStepPointer = e.pointerId
  suppressStepClickUntil = performance.now() + 450
  const step = Number(btn.dataset.step)
  const turn = s.turn,
    hp = s.hp,
    depth = s.depth,
    wasBranch = !!s.branch
  play(step)
  if (
    s.turn === turn ||
    s.hp < hp ||
    s.depth !== depth ||
    wasBranch !== !!s.branch ||
    stepBlocked()
  )
    return
  holdStepDelay = setTimeout(() => {
    holdStepRepeat = setInterval(() => {
      if (stepBlocked()) {
        stopHoldStep()
        return
      }
      const prevTurn = s.turn,
        prevHp = s.hp,
        prevDepth = s.depth,
        prevBranch = !!s.branch
      play(step)
      if (
        s.turn === prevTurn ||
        s.hp < prevHp ||
        s.depth !== prevDepth ||
        prevBranch !== !!s.branch ||
        stepBlocked()
      )
        stopHoldStep()
    }, 135)
  }, 280)
})
$('directions').addEventListener('pointerleave', (e) => {
  if (e.pointerId === activeStepPointer) stopHoldStep()
})
for (const ev of ['pointerup', 'pointercancel', 'blur'])
  window.addEventListener(ev, (e) => {
    if (ev === 'blur') {
      activePointers.clear()
      clearTimeout(holdInspect)
      touchStart = null
      stopHoldStep()
      activeStepPointer = null
      return
    }
    activePointers.delete(e.pointerId)
    if (e.pointerId === activeStepPointer) {
      stopHoldStep()
      activeStepPointer = null
      if (ev === 'pointerup') suppressStepClickUntil = performance.now() + 450
    }
  })
for (const dlg of document.querySelectorAll('dialog')) {
  let backdropDown = false
  const outside = (e) => {
    const r = dlg.getBoundingClientRect()
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
  }
  dlg.addEventListener('pointerdown', (e) => {
    backdropDown = e.target === dlg && outside(e)
  })
  dlg.addEventListener('pointercancel', () => {
    backdropDown = false
  })
  dlg.addEventListener('click', (e) => {
    const startedOutside = backdropDown
    backdropDown = false
    if (
      !startedOutside ||
      e.target !== dlg ||
      (e.clientX === 0 && e.clientY === 0)
    )
      return
    if (outside(e)) dlg.close()
  })
}

document.addEventListener('click', (e) => {
  const undertowButton = e.target.closest('[data-undertow]')
  if (undertowButton) {
    openUndertow(undertowButton.dataset.undertow)
    return
  }
  if (e.target.closest('#quickStory')) {
    closeDrawer()
    openCoast()
    return
  }
  if (e.target.closest('#menuToggle')) {
    mobileDrawer = mobileDrawer === 'menu' ? null : 'menu'
    syncPanels()
    return
  }
  if (e.target.closest('#sheetClose') || e.target.id === 'drawerScrim') {
    closeDrawer()
    return
  }
  const sheetBtn = e.target.closest('#sheetTabs [data-sheet]')
  if (sheetBtn) {
    openSheet(sheetBtn.dataset.sheet, drawerScreen())
    return
  }
  const dockBtn = e.target.closest('#mobileDock [data-dock]')
  if (dockBtn) {
    const target = dockBtn.dataset.dock
    if (target === 'play') closeDrawer()
    else if (target === 'menu') {
      mobileDrawer = mobileDrawer === 'menu' ? null : 'menu'
      syncPanels()
    } else if (mobileDrawer === target && sheetTab === target) {
      closeDrawer()
    } else {
      openSheet(target, true)
    }
    return
  }
  const advShortcut = e.target.closest('[data-open-adv]')
  if (advShortcut) {
    closeDrawer()
    $('tools').click()
    document
      .querySelector(
        `#sections [data-section="${CSS.escape(advShortcut.dataset.openAdv)}"]`,
      )
      ?.click()
    return
  }
  if (e.target.closest('#topNav button')) {
    closeDrawer()
  }
  if (e.target.closest('[data-edit-hero]')) {
    closeDrawer()
    if (!s.started && !s.end && !s.custom && !s.cycle) {
      s.created = false
      render()
      window.scrollTo(0, 0)
      creator.focus()
    }
    return
  }
  if (e.target.closest('[data-story]')) {
    closeDrawer()
    return openCoast()
  }
  if (e.target.id === 'jumpStats') {
    openSheet('hero', drawerScreen())
    return
  }
  const tabBtn = e.target.closest('[data-tab]')
  if (tabBtn) {
    tab = tabBtn.dataset.tab
    hub()
    return
  }
  if (e.target.id === 'retry') {
    const cp = current().checkpoint
    if (!cp || s.hp || s.mode === 'Ironman') return
    s = init(cp)
    see(s)
    render()
    return
  }
  if (e.target.id === 'again') {
    newGame()
    return
  }
  const stepBtn = e.target.closest('[data-step]')
  if (stepBtn) {
    if (e.detail !== 0 && performance.now() < suppressStepClickUntil) {
      suppressStepClickUntil = 0
      return
    }
    return play(Number(stepBtn.dataset.step))
  }
  const b = e.target.closest('[data-action]')
  if (!b) return
  const focus = b.matches(':focus-visible'),
    hostId = b.parentElement?.id
  play(b.dataset.action)
  if (focus) {
    const sel = '[data-action="' + b.dataset.action + '"]:enabled'
    ;(
      (hostId && document.getElementById(hostId)?.querySelector(sel)) ||
      document.querySelector(sel) ||
      map
    ).focus({ preventScroll: true })
  }
})
const dialog = document.querySelector('dialog')
$('help').onclick = () => {
  clearTimeout(timer)
  dialog.showModal()
}
$('reset').onclick = async () => {
  clearTimeout(timer)
  if (s.end || (await ask('Archive this expedition and start a new one?'))) {
    newGame()
  }
}
const keys = {
  w: -width,
  a: -1,
  s: width,
  d: 1,
  arrowup: -width,
  arrowleft: -1,
  arrowdown: width,
  arrowright: 1,
  ' ': 'Wait',
}
document.addEventListener('keydown', (e) => {
  const lower = e.key.toLowerCase()
  if (
    lower === 'escape' &&
    mobileDrawer &&
    !document.querySelector('dialog[open]') &&
    !dialog.open
  ) {
    e.preventDefault()
    closeDrawer()
    return
  }
  if (
    document.body.classList.contains('is-creating') ||
    s.end ||
    document.querySelector('dialog[open]') ||
    dialog.open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.closest?.('input, textarea, select')
  )
    return
  if (lower === 'u' && !e.repeat && !s.daily && !s.custom) {
    e.preventDefault()
    openUndertow(s.town ? 'Passage' : s.discipline ? 'Discipline' : 'Tactics')
    return
  }
  if ((lower === 'i' || lower === 'c') && !e.repeat) {
    e.preventDefault()
    const target = lower === 'i' ? 'inventory' : 'hero'
    if (drawerScreen() && mobileDrawer === target) closeDrawer()
    else openSheet(target, drawerScreen())
    return
  }
  if (lower === 'm' && !s.town) {
    e.preventDefault()
    if (!e.repeat) toggleMinimap()
    return
  }
  if (s.town || mobileDrawer) return
  const a =
    keys[lower] ??
    (/^[0-9]$/.test(e.key) ? s.hotbar[(Number(e.key) + 9) % 10] : undefined)
  if (a !== undefined) {
    e.preventDefault()
    play(a)
  }
})
const openJournal = journal(() => s, persist)
$('journal').onclick = () => {
  clearTimeout(timer)
  openJournal()
}

function current() {
  let cp = null
  try {
    cp = JSON.parse(
      sessionCheckpoint ?? localStorage.getItem(key + '-checkpoint'),
    )
    if (cp) init(cp)
  } catch {
    cp = null
  }
  return bundle(s, cp)
}
const snapshot = saves(
  current,
  (data) => {
    clearTimeout(timer)
    checkpoint(data.checkpoint)
    s = init(data.state)
    s.created = true
    see(s)
    tab = 'Inn'
    render()
    window.scrollTo(0, 0)
  },
  () => clearTimeout(timer),
)
const openUndertow = undertow(
  () => s,
  play,
  () => {
    clearTimeout(timer)
    stopHoldStep()
    closeDrawer()
  },
  snapshot,
)
let tab = 'Inn'
function checkpoint(point = s) {
  // Stage the retry point before render persists the active game.
  sessionCheckpoint = JSON.stringify(point)
}
async function newGame(action = '', draft = '') {
  const last = s
  if (last) {
    try {
      const k = 'last-beacon-library-v1',
        list = JSON.parse(localStorage.getItem(k) || '[]')
      list.unshift({
        name: 'Before new expedition',
        when: new Date().toISOString(),
        data: current(),
      })
      localStorage.setItem(k, JSON.stringify(list))
    } catch {
      if (
        !(await ask('Storage unavailable. Continue without a recovery save?'))
      )
        return
    }
  }
  tab = 'Inn'
  const date = new Date().toISOString().slice(0, 10)
  s = fresh(action === 'Daily' ? Number(date.replaceAll('-', '')) : undefined)
  s.history = last.history.slice(-15)
  if (last.end || action === 'Retire')
    s.history.push({
      name: last.name,
      role: last.role,
      alive: !!last.hp,
      depth: last.depth,
      gear: Object.values(last.gear)
        .filter(Boolean)
        .map((id) => last.relics[id]?.name ?? id),
    })
  if (action === 'Daily') {
    s.daily = date
    s.created = true
  }
  if (!s.daily && s.history.some((h) => !h.alive && h.depth === 0)) {
    enter(s, 0)
    s.town = true
  }
  if (action === 'Trial') {
    s.custom = draft
    s.created = true
    s.relics = {}
    enter(s, 0)
    s.town = true
  }
  if (action === 'Plus') {
    s.cycle = last.cycle + 1
    s.created = true
    s.base = { ...last.base }
    s.known = [...last.known]
    s.hotbar = [...last.hotbar]
    s.hp = stats(s).HP
    s.mp = stats(s).MP
    enter(s, 0)
    s.town = true
  }
  inherit(last, s)
  checkpoint()
  render()
  if (!s.created) creator.focus()
}
function hub() {
  const region = chapter(s)
  const art =
    '<div class="vista" style="filter:brightness(' +
    (s.rep[region] >= 5 ? 1.14 : 1) +
    ');background-position:center ' +
    region * 50 +
    '%"><h2>' +
    towns[region] +
    (s.rep[region] >= 5 ? ' <span class="rebuilt-badge">Rebuilt</span>' : '') +
    '</h2></div>'
  if (s.end) {
    const life = coast(s)
    let retry = false
    try {
      retry = s.mode !== 'Ironman' && !s.hp && !!current().checkpoint
    } catch {}
    $('hub').innerHTML =
      art +
      '<article class="end-card"><h2>' +
      (s.hp && !s.custom && !s.voyage
        ? (endings[life.ending]?.[1] ?? 'The lens awaits')
        : objective(s)) +
      '</h2><p>' +
      (s.hp && s.voyage
        ? escapeHtml(voyageStatus(s))
        : s.hp
          ? s.custom
            ? 'Trial complete.'
            : (endings[life.ending]?.[2] ??
              'Open Story to decide the fate of both shores.')
          : 'The tide claims another warden. The beacon waits in the dark.') +
      '</p><div class="end-stats"><span>Level ' +
      s.level +
      '</span><span>' +
      s.kills +
      ' slain</span><span>' +
      (s.voyage ? s.voyage.saved + ' sailors' : s.rescues.length + ' / 3') +
      ' rescued</span><span>' +
      s.turn +
      ' turns</span><span>Seed ' +
      s.world +
      '</span></div><div class="end-actions">' +
      (retry
        ? '<button id="retry" class="btn-primary">Retry floor</button>'
        : '') +
      (unlocked(s)
        ? '<button data-story class="btn-primary">Decide the fate of the coast →</button>'
        : '') +
      '<button id="again">New campaign</button></div></article>'
    return
  }
  const choose = !s.started
    ? '<h3>Choose your calling</h3><div class="roles">' +
      Object.entries(roles)
        .map(
          ([name, help]) =>
            '<button data-action="' +
            name +
            '" aria-pressed="' +
            (s.role === name) +
            '"><strong>' +
            name +
            '</strong><small>' +
            help +
            '</small></button>',
        )
        .join('') +
      '</div>'
    : ''
  const tabs = ['Inn', 'Merchant', 'Sell', 'Sage', 'Shrine']
  const offers = Object.entries(stock(s))
  const buy = ([id, cost]) => {
    const spell = spells.find(([name]) => name === id)
    return button(
      'Buy:' + id,
      (items[id] ? icon(id) : '') +
        '<div class="offer-top"><strong>' +
        escapeHtml(id) +
        '</strong><span class="price-tag">' +
        cost +
        'g</span></div><small>' +
        (spell
          ? spell[1] + ' MP · ' + spell[2]
          : items[id]
            ? item(s, id)[0] + ' · ' + bonus(id)
            : id === 'Healing flask'
              ? '+18 HP'
              : '+12 MP') +
        '</small>',
      'Buy ' + id,
      s.gold < cost,
      'offer-card',
    )
  }
  let content = ''
  if (tab === 'Inn')
    content =
      button(
        'Rest',
        `<div class="offer-top"><strong>Rest at the Inn</strong><span class="price-tag">${s.rested && !s.furniture.includes('Hearth') ? '8g' : 'Free'}</span></div><small>Restore full health, mana and injuries</small>`,
        'Restore health and mana',
        s.rested && !s.furniture.includes('Hearth') && s.gold < 8,
        'offer-card',
      ) +
      button(
        'Bounty',
        `<div class="offer-top"><strong>Region Bounty</strong><span class="price-tag">${s.bounty < 0 ? 'Paid' : '35g'}</span></div><small>${s.bounty < 0 ? 'Bounty collected for this region' : s.bounty >= 8 ? 'Collect bounty · 8/8 slain' : `${s.bounty} / 8 monsters slain`}</small>`,
        'Slay eight monsters in this region',
        s.bounty < 8,
        'offer-card',
      )
  if (tab === 'Merchant')
    content = offers
      .filter(([id]) => !spells.some(([n]) => n === id))
      .map(buy)
      .join('')
  if (tab === 'Sell')
    content =
      s.pack
        .map((id) =>
          button(
            'Sell:' + id,
            icon(id) +
              '<div class="offer-top"><strong>Sell ' +
              escapeHtml(label(s, id)) +
              '</strong><span class="price-tag">+' +
              price(s, id) +
              'g</span></div><small>' +
              item(s, id)[0] +
              ' · ' +
              bonus(id) +
              '</small>',
            'Sell ' + label(s, id),
            false,
            'offer-card',
          ),
        )
        .join('') || '<p class="empty-msg">Your backpack is empty.</p>'
  if (tab === 'Sage')
    content =
      s.pack
        .filter((id) => s.relics[id]?.known === false)
        .map((id) =>
          button(
            'Identify:' + id,
            '<div class="offer-top"><strong>Identify ' +
              escapeHtml(label(s, id)) +
              '</strong><span class="price-tag">4g</span></div><small>Reveal true stats and any curse</small>',
            'Reveal item and curse',
            s.gold < 4,
            'offer-card',
          ),
        )
        .join('') +
        offers
          .filter(([id]) => spells.some(([n]) => n === id))
          .map(buy)
          .join('') ||
      '<p class="empty-msg">All available spells learnt. Bring sealed items here for identification.</p>'
  if (tab === 'Shrine')
    content =
      button(
        'Shrine',
        `<div class="offer-top"><strong>Lift Curses</strong><span class="price-tag">12g</span></div><small>${bound(s).length} known curse${bound(s).length === 1 ? '' : 's'} · frees bound slots</small>`,
        'Cleanse all known curses',
        !bound(s).length || s.gold < 12,
        'offer-card',
      ) +
      '<p class="empty-msg">Cursed gear binds to its slot and costs two armour until cleansed.</p>'
  $('hub').innerHTML =
    art +
    '<article class="town-body"><p class="town-lore">' +
    (s.daily
      ? '<span class="mode-tag">Daily ' + escapeHtml(s.daily) + '</span> '
      : '') +
    (s.cycle ? '<span class="mode-tag">NG+' + s.cycle + '</span> ' : '') +
    (s.voyage
      ? escapeHtml(voyageStatus(s))
      : s.custom
        ? 'Custom trial. Collect the ember and reach the stairs.'
        : unlocked(s)
          ? [
              'A silent ship has returned carrying the dead. Open Story to continue the investigation.',
              'Smoke rises from the abbey furnace in High Tor. Open Story to follow the trail.',
              'The Winter Court has called your name. Open Story to answer the summons.',
              'The drowned have convened beneath the swell. Open Story to face their parliament.',
              'A brass clock ticks inside the Drowned Keep. Open Story before the last forty seconds run out.',
            ][scenes[coast(s).choices.length]?.[0] ?? 0]
          : s.depth % 4 === 0
            ? lore[region]
            : rumours[s.depth]) +
    '</p>' +
    choose +
    '<div class="departure">' +
    (unlocked(s)
      ? '<button type="button" class="btn-story-cta" data-story>Open Story ◆</button>'
      : '') +
    (!s.started && !s.custom && !s.cycle
      ? '<button type="button" class="btn-subtle" data-edit-hero>Character creation</button>'
      : '') +
    (!s.daily && !s.custom && !s.branch
      ? '<button type="button" data-undertow="Passage">The Undertow</button>'
      : '') +
    button(
      'Depart',
      s.custom
        ? 'Enter trial →'
        : s.branch
          ? 'Resume branch →'
          : 'Enter ' + (s.voyage ? voyageTitle(s) : floors[s.depth]) + ' →',
      '',
      false,
      'btn-depart',
    ) +
    '</div><div class="quarters-head"><h3>Town services</h3><span class="coin-chip"><b>' +
    s.gold +
    '</b> gold</span></div><nav class="quarter-tabs">' +
    tabs
      .map(
        (t) =>
          '<button data-tab="' +
          t +
          '" aria-pressed="' +
          (tab === t) +
          '">' +
          ({ Merchant: 'Buy gear', Sage: 'Spells', Shrine: 'Curses' }[t] || t) +
          '</button>',
      )
      .join('') +
    '</nav><div class="offers">' +
    content +
    '</div></article>'
}
panels(
  () => s,
  play,
  render,
  () => clearTimeout(timer),
  newGame,
  openUndertow,
)
$('pack').ondragover = (e) => e.preventDefault()
$('pack').ondrop = (e) => {
  e.preventDefault()
  const slot = e.dataTransfer.getData('text/plain')
  if (Object.hasOwn(s.gear, slot)) play(slot)
}
$('policyButton').onclick = async () => {
  const el = $('policyText')
  el.hidden = !el.hidden
  $('policyButton').setAttribute('aria-expanded', String(!el.hidden))
  if (el.hidden || el.childElementCount) return
  try {
    const response = await fetch('./privacy.html')
    if (!response.ok) throw Error()
    const page = new DOMParser().parseFromString(
      await response.text(),
      'text/html',
    )
    el.replaceChildren(
      ...[...page.querySelectorAll('main h2,main p')].map((part) => {
        const result = document.createElement(part.tagName)
        result.textContent = part.textContent.trim().replace(/\s+/g, ' ')
        return result
      }),
    )
  } catch {
    el.textContent =
      'Privacy policy unavailable. Reopen the guide when the game files are ready.'
  }
}
render()
androidLifecycle(() => {
  clearTimeout(timer)
  stopHoldStep()
  persist()
})
controller(
  () => s,
  play,
  () => clearTimeout(timer),
)
try {
  await ready
  assetsReady = true
  if (!s.town && !s.end) {
    draw(ctx, s)
    centre()
  }
} catch (error) {
  document.body.classList.remove('is-creating')
  $('creator').hidden = true
  $('hub').hidden = false
  $('hub').textContent =
    'The campaign could not load. Refresh to retry, or choose New game to reset your save.'
  console.error(error)
}

if (window.beaconDesktop || window.Capacitor?.isNativePlatform?.()) {
  $('offline').textContent = 'Installed offline'
} else if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      $('offline').textContent = 'Offline files ready'
    })
    .catch(() => {
      $('offline').textContent = 'Online only'
    })
}
