import { journal } from './journal.mjs?v=6'
import { task } from './errands.mjs?v=5.4'
import { score } from './score.js?v=5.4'
import { living } from './coast.js?v=6'
import { coast, unlocked, endings } from './story.mjs?v=5.4'
import { panels } from './panels.js?v=6.2'
import {
  init,
  view,
  see,
  mass,
  capacity,
  distance,
} from './adventure.mjs?v=5.4'
import { bundle } from './saves.mjs?v=6'
import { saves } from './save-panel.js?v=6'
import {
  fresh,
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
} from './game.mjs?v=5.4'
import {
  width,
  height,
  chapter,
  floors,
  towns,
  lore,
  objective,
  rumours,
} from './world.mjs?v=5.4'
import { draw, ready, sprite, impact, motion } from './render.js?v=5.4'
import {
  drawMinimap,
  minimapSnapshot,
  minimapCellFromPoint,
  viewportFraction,
  isDisguisedMimic,
} from './minimap.mjs?v=6.1'
const $ = (id) => document.getElementById(id),
  map = $('map'),
  ctx = map.getContext('2d'),
  minimap = $('minimap'),
  mctx = minimap.getContext('2d')
const key = 'last-beacon-v4',
  minimapKey = 'last-beacon-minimap'
let s = fresh(),
  timer
try {
  const saved = JSON.parse(
    localStorage.getItem(key) ?? localStorage.getItem('last-beacon-v3'),
  )
  if (saved) s = saved
} catch {}
init(s)
see(s)
const button = (a, label, help = '', disabled = false) =>
  `<button data-action="${a}" title="${help}" ${disabled ? 'disabled' : ''}>${label}</button>`
const bonus = (name) =>
  s.relics[name]?.known === false
    ? 'May bind on wear'
    : '+' +
      item(s, name)[2] +
      ' ' +
      item(s, name)[1] +
      (s.relics[name]?.cursed ? ' · −2 armour' : '')
function bar(title, value, max, colour) {
  return `<div class="bar"><i style="--colour:${colour};width:${(100 * value) / max}%"></i><span>${title} &nbsp; ${value} / ${max}</span></div>`
}
function hint() {
  if (s.end) return s.end
  const nearby = s.foes.find((f) => distance(s.pos, f.pos) === 1)
  return [
    nearby
      ? (nearby.ghost ? 'Echo of ' + nearby.ghost : monsters[nearby.type][0]) +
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
    (s.coast?.tracking != null ? task(s, s.coast.tracking)?.goal : null) ||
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
  matchMedia('(max-width: 620px), (pointer: coarse)').matches
let closeView = compactScreen(),
  manualZoom = false,
  minimapOpen = true,
  minimapHover = -1
try {
  if (localStorage.getItem(minimapKey) === 'closed') minimapOpen = false
} catch {}
function viewportBox() {
  if (!closeView) return null
  const view = $('viewport')
  return viewportFraction(
    view.scrollLeft,
    view.scrollTop,
    view.clientWidth,
    view.clientHeight,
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
  const place = s.custom
    ? 'Custom trial'
    : s.branch
      ? ['The Shipwreck', 'Silent Abbey', 'Dragon Ruins'][chapter(s)]
      : floors[s.depth]
  minimap.setAttribute(
    'aria-label',
    `Floor minimap for ${place}, ${snap.percent}% explored. Click an explored tile to walk there.`,
  )
  if (minimapOpen)
    drawMinimap(mctx, s, {
      hover: minimapHover,
      viewport: viewportBox(),
      snapshot: snap,
    })
}
function toggleMinimap() {
  minimapOpen = !minimapOpen
  minimapHover = -1
  try {
    localStorage.setItem(minimapKey, minimapOpen ? 'open' : 'closed')
  } catch {}
  renderMinimap()
}
$('minimapToggle').onclick = toggleMinimap
function centre() {
  const view = $('viewport')
  view.classList.toggle('zoomed', closeView)
  $('zoom').textContent = closeView ? 'Full' : 'Zoom'
  $('zoom').setAttribute('aria-pressed', String(closeView))
  if (closeView) {
    view.scrollLeft =
      (((s.pos % width) + 0.5) * map.clientWidth) / width - view.clientWidth / 2
    view.scrollTop =
      ((Math.floor(s.pos / width) + 0.5) * map.clientHeight) / height -
      view.clientHeight / 2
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
  centre()
})
function render() {
  init(s)
  const life = coast(s)
  life.arrivals ??= {}
  life.arrivals[s.depth] ??= life.day
  music.update()
  $('coast').textContent = unlocked(s) ? 'Story ◆' : 'Living Coast'
  $('coast').classList.toggle('pending', unlocked(s))
  const v = stats(s)
  $('expedition').hidden = s.town || !!s.end
  $('hub').hidden = !s.town && !s.end
  if (s.town || s.end) {
    minimapHover = -1
    renderMinimap()
    hub()
  } else {
    draw(ctx, s)
    centre()
  }
  $('location').textContent = s.town
    ? ['The lost crew', 'False stars', 'The last crossing'][chapter(s)]
    : s.depth + 1 + ' / 12 · ' + floors[s.depth]
  $('goal').textContent = s.town
    ? 'Chapter ' + (chapter(s) + 1) + ' of 3'
    : objective(s)
  $('wallet').innerHTML =
    '<b>' +
    s.gold +
    ' gold</b><span>' +
    s.kills +
    ' slain · ' +
    s.known.length +
    ' spells</span>'
  $('returnTown').hidden = s.town || !!s.end
  if (s.branch)
    $('location').textContent = [
      'The Shipwreck',
      'Silent Abbey',
      'Dragon Ruins',
    ][chapter(s)]
  if (s.custom) $('location').textContent = 'Custom trial'
  $('turn').textContent = 'Turn ' + s.turn
  $('inspect').classList.remove('pinned')
  $('travelVitals').innerHTML =
    bar('Health', s.hp, v.HP, '#922d20') +
    bar('Mana', s.mp, v.MP, '#264f83') +
    (s.points
      ? `<button id="jumpStats" type="button" title="Spend attribute points">+${s.points} pts</button>`
      : '')
  $('inspect').textContent = hint()
  $('hero').innerHTML =
    `<canvas id="portrait" width="156" height="184"></canvas><div class="vitals"><h2>${s.name} · Lv ${s.level}</h2>${bar('Health', s.hp, v.HP, '#922d20')}${bar('Mana', s.mp, v.MP, '#264f83')}${bar('XP', s.xp, 15 * s.level, '#716137')}</div>`
  sprite($('portrait').getContext('2d'), 28 + s.portrait, 0, 0, 156, 184)
  $('profile').textContent =
    s.role +
    ' · ' +
    s.background +
    ' · ' +
    s.mode +
    (s.injury ? ' · Injured' : '') +
    (s.wear >= 40 ? ' · Worn weapon' : '')
  $('load').textContent = 'Load ' + mass(s) + ' / ' + capacity(s)
  $('stats').innerHTML =
    (s.points
      ? `<div class="wide">${s.points} attribute points available</div>`
      : '') +
    attrs
      .map(
        (name, i) =>
          `<div class="flex">${name} <b>${v[name]}</b>${s.points ? button(name, '+', ['Attack', 'Spell power and mana', 'Maximum health', 'Critical hit chance'][i]) : ''}</div>`,
      )
      .join('') +
    `<small class="wide">Attack ${v.Attack} &nbsp; · &nbsp; Armour ${v.Armour} &nbsp; · &nbsp; Critical ${v.crit}%</small>`
  $('gear').innerHTML = Object.entries(s.gear)
    .map(([slot, name]) =>
      button(
        slot,
        `${name ? icon(name) : ''}<small>${slot}</small><b>${name ? label(s, name) : 'Empty'}</b>${name ? '<small>' + bonus(name) + '</small>' : ''}`,
        name ? 'Remove ' + label(s, name) : '',
        !name,
      ),
    )
    .join('')
  $('pack').innerHTML =
    s.pack
      .map((name) =>
        button(
          name,
          icon(name) +
            label(s, name) +
            '<small>' +
            item(s, name)[0] +
            ' · ' +
            bonus(name) +
            '</small>',
          s.relics[name]?.known === false
            ? 'Equip at risk of a binding curse'
            : 'Equip ' + label(s, name),
        ),
      )
      .join('') || '<small>Empty</small>'
  $('actions').innerHTML =
    '<div class="castbar">' +
    s.hotbar
      .map((id) => spells.find(([name]) => name === id))
      .map(([name, cost, help]) =>
        button(
          name,
          name +
            '<small>' +
            '<kbd>' +
            ((s.hotbar.indexOf(name) + 1) % 10) +
            '</kbd> ' +
            cost +
            ' MP</small>',
          help,
          s.mp < cost,
        ),
      )
      .join('') +
    '</div><div class="utility">' +
    button(
      'Flask',
      'Flask × ' + s.flasks + '<small>+18 HP</small>',
      'Heal',
      !s.flasks || s.hp === v.HP,
    ) +
    button(
      'Tonic',
      'Tonic × ' + s.tonics + '<small>+12 MP</small>',
      'Restore mana',
      !s.tonics || s.mp === v.MP,
    ) +
    button('Wait', 'Wait<small>+1 MP</small>', 'Space') +
    button('Search', 'Search<small>4 steps</small>') +
    s.belt
      .map((id, i) =>
        button('Quick:' + i, label(s, id) + '<small>Belt</small>'),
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
  persist()
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(s))
    $('save').textContent = 'Saved on this device'
  } catch {
    $('save').textContent = 'Saving unavailable'
  }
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
  act(s, a)
  if (s.depth !== depth || wasBranch !== !!s.branch) {
    minimapHover = -1
    tab = 'Inn'
    checkpoint()
  }
  if (a === 'Depart' && s.turn === 0) checkpoint()
  render()
  if (wasTown !== s.town || s.end) window.scrollTo(0, 0)
  if (
    unlocked(s) &&
    (a === 'Depart' || s.depth > depth || s.end) &&
    !document.querySelector('dialog[open]')
  )
    openCoast()
  if (
    s.turn !== turn &&
    spells.some(([name]) => a === name) &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    impact(ctx, s, a, points)
  } else if (
    s.turn !== turn &&
    !s.town &&
    !s.end &&
    s.depth === depth &&
    wasBranch === !!s.branch &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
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
    s.terrain[next] ||
    s.traps.includes(next) ||
    s.loot[next] ||
    s.map[next] === '>'
  play(next - s.pos)
  if (!stop && !danger() && s.pos !== goal)
    timer = setTimeout(() => walk(goal), 150)
}
function cell(e, el = map) {
  const r = el.getBoundingClientRect()
  return minimapCellFromPoint(e.clientX - r.left, e.clientY - r.top, r.width, r.height)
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
          ? s.depth === 11 && !s.branch && !s.custom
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
      ? (f.ghost ? 'Echo of ' + f.ghost : monsters[f.type][0]) +
        ' · ' +
        f.hp +
        ' HP · ' +
        monsters[f.type][4]
      : label(s, s.loot[i]) ||
        (s.terrain[i] !== 'cache' || s.charted.includes(i)
          ? s.terrain[i]
          : null) ||
        (s.traps.includes(i)
          ? 'Spike trap'
          : s.map[i] === '>'
            ? s.depth === 11 && !s.branch && !s.custom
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
  if (i >= 0) walk(i)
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
      if (ev === 'pointerup')
        suppressStepClickUntil = performance.now() + 450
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
  if (e.target.matches('[data-story]')) return openCoast()
  if (e.target.id === 'jumpStats') {
    $('stats').scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'center',
    })
    return
  }
  if (e.target.dataset.tab) {
    tab = e.target.dataset.tab
    hub()
    return
  }
  if (e.target.id === 'retry') {
    s = init(current().checkpoint)
    see(s)
    render()
    return
  }
  if (e.target.id === 'again') {
    newGame()
    return
  }
  if (e.target.dataset.step) {
    if (e.detail !== 0 && performance.now() < suppressStepClickUntil) {
      suppressStepClickUntil = 0
      return
    }
    return play(Number(e.target.dataset.step))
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
$('reset').onclick = () => {
  clearTimeout(timer)
  if (s.end || confirm('Archive this expedition and start a new one?')) {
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
  if (
    s.town ||
    s.end ||
    document.querySelector('dialog[open]') ||
    dialog.open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.closest?.('input, textarea, select')
  )
    return
  const lower = e.key.toLowerCase()
  if (lower === 'm') {
    e.preventDefault()
    if (!e.repeat) toggleMinimap()
    return
  }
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

const music = score(() => s)
const openCoast = living(
  () => s,
  render,
  () => clearTimeout(timer),
  current,
  music,
)
function current() {
  let cp = null
  try {
    cp = JSON.parse(
      localStorage.getItem(key + '-checkpoint') ??
        localStorage.getItem('last-beacon-v3-checkpoint'),
    )
  } catch {}
  return bundle(s, cp?.world === s.world ? init(cp) : null)
}
saves(
  current,
  (data) => {
    clearTimeout(timer)
    localStorage.setItem(key + '-checkpoint', JSON.stringify(data.checkpoint))
    s = init(data.state)
    see(s)
    tab = 'Inn'
    render()
    window.scrollTo(0, 0)
  },
  () => clearTimeout(timer),
)
let tab = 'Inn'
function checkpoint() {
  try {
    localStorage.setItem(key + '-checkpoint', JSON.stringify(s))
  } catch {}
}
function newGame(action = '', draft = '') {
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
      if (!confirm('Storage unavailable. Continue without a recovery save?'))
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
  if (action === 'Daily') s.daily = date
  if (!s.daily && s.history.some((h) => !h.alive && h.depth === 0)) {
    enter(s, 0)
    s.town = true
  }
  if (action === 'Trial') {
    s.custom = draft
    s.relics = {}
    enter(s, 0)
    s.town = true
  }
  if (action === 'Plus') {
    s.cycle = last.cycle + 1
    s.base = { ...last.base }
    s.known = [...last.known]
    s.hotbar = [...last.hotbar]
    s.hp = stats(s).HP
    s.mp = stats(s).MP
    enter(s, 0)
    s.town = true
  }
  checkpoint()
  render()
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
    (s.rep[region] >= 5 ? ' · Rebuilt' : '') +
    '</h2></div>'
  if (s.end) {
    const life = coast(s)
    let retry = false
    try {
      retry =
        s.mode !== 'Ironman' && !s.hp && current().checkpoint?.world === s.world
    } catch {}
    $('hub').innerHTML =
      art +
      '<article><h2>' +
      (s.hp && !s.custom
        ? (endings[life.ending]?.[1] ?? 'The lens awaits')
        : objective(s)) +
      '</h2><p>' +
      (s.hp
        ? s.custom
          ? 'Trial complete.'
          : (endings[life.ending]?.[2] ??
            'Open Story to decide the fate of both shores.')
        : 'The tide takes another warden.') +
      '</p><p>Level ' +
      s.level +
      ' · ' +
      s.kills +
      ' slain · ' +
      s.rescues.length +
      ' of 3 rescued · ' +
      s.turn +
      ' turns · Seed ' +
      s.world +
      '</p>' +
      (retry ? '<button id="retry">Retry floor</button> ' : '') +
      (unlocked(s)
        ? '<button data-story>Decide the fate of the coast →</button>'
        : '') +
      '<button id="again">New campaign</button></article>'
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
            '">' +
            name +
            '<small>' +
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
        id +
        ' · ' +
        cost +
        'g<small>' +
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
    )
  }
  let content = ''
  if (tab === 'Inn')
    content =
      button(
        'Rest',
        s.rested && !s.furniture.includes('Hearth')
          ? 'Rest · 8g'
          : 'Rest · Free',
        'Restore health and mana',
        s.rested && !s.furniture.includes('Hearth') && s.gold < 8,
      ) +
      button(
        'Bounty',
        s.bounty < 0
          ? 'Bounty paid'
          : s.bounty >= 8
            ? 'Collect bounty · 35g'
            : 'Bounty · ' + s.bounty + '/8 slain · 35g',
        'Slay eight monsters in this region',
        s.bounty < 8,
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
            icon(id) + 'Sell ' + label(s, id) + ' · ' + price(s, id) + 'g',
          ),
        )
        .join('') || 'Your pack is empty.'
  if (tab === 'Sage')
    content =
      s.pack
        .filter((id) => s.relics[id]?.known === false)
        .map((id) =>
          button(
            'Identify:' + id,
            'Identify ' + label(s, id) + ' · 4g',
            'Reveal item and curse',
            s.gold < 4,
          ),
        )
        .join('') +
        offers
          .filter(([id]) => spells.some(([n]) => n === id))
          .map(buy)
          .join('') ||
      'All available spells learnt. Bring sealed items here for identification.'
  if (tab === 'Shrine')
    content =
      button(
        'Shrine',
        'Lift curses · 12g',
        'Cleanse all known curses',
        !bound(s).length || s.gold < 12,
      ) +
      '<p>' +
      bound(s).length +
      ' known curses. Cursed gear binds to its slot and costs two armour.</p>'
  $('hub').innerHTML =
    art +
    '<article><p>' +
    (s.daily ? 'Daily challenge · ' + s.daily + ' · ' : '') +
    (s.cycle ? 'New Game +' + s.cycle + ' · ' : '') +
    (s.custom
      ? 'Custom trial. Collect the ember and reach the stairs.'
      : unlocked(s)
        ? 'A ship has returned carrying the dead. Open Story to continue the investigation.'
        : s.depth % 4 === 0
          ? lore[region]
          : rumours[s.depth]) +
    '</p>' +
    choose +
    '<div class="departure">' +
    (unlocked(s) ? '<button data-story>Read the story</button>' : '') +
    button(
      'Depart',
      s.custom
        ? 'Enter trial →'
        : s.branch
          ? 'Resume branch →'
          : 'Enter ' + floors[s.depth] + ' →',
    ) +
    '</div><h3>Town services · ' +
    s.gold +
    ' gold</h3><nav>' +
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
)
$('pack').ondragover = (e) => e.preventDefault()
$('pack').ondrop = (e) => {
  e.preventDefault()
  const slot = e.dataTransfer.getData('text/plain')
  if (Object.hasOwn(s.gear, slot)) play(slot)
}
try {
  await ready
  render()
} catch (error) {
  $('hub').hidden = false
  $('hub').textContent =
    'The campaign could not load. Refresh to retry, or choose New game to reset your save.'
  console.error(error)
}

if ('serviceWorker' in navigator) {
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
