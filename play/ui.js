import { task } from './errands.mjs?v=5.4'
import { score } from './score.js?v=5.7'
import { living } from './coast.js?v=5.7'
import { coast, unlocked, endings, people } from './story.mjs?v=5.4'
import { panels } from './panels.js?v=5.7'
import { creation } from './creation.js?v=5.7'
import { portraits, portraitPos } from './portraits.mjs?v=5.7'
import {
  init,
  view,
  see,
  mass,
  capacity,
  distance,
} from './adventure.mjs?v=5.7'
import { bundle } from './saves.mjs?v=5.7'
import { saves } from './save-panel.js?v=5.7'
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
} from './game.mjs?v=5.7'
import {
  width,
  height,
  chapter,
  floors,
  towns,
  lore,
  objective,
  missing,
  rumours,
} from './world.mjs?v=5.4'
import { draw, ready, impact, motion } from './render.js?v=5.7'
const $ = (id) => document.getElementById(id),
  map = $('map'),
  ctx = map.getContext('2d')
const key = 'last-beacon-v4'
const escapeHtml = (str) =>
  String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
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
function hint() {
  return (
    s.end ||
    [
      s.stone ? 'Stone skin ' + s.stone : '',
      s.poison ? 'Poison ' + s.poison : '',
      s.ward ? 'Ward ' + s.ward : '',
      s.effects.hide ? 'Hidden ' + s.effects.hide : '',
      s.effects.summon ? 'Summon ' + s.effects.summon : '',
      (s.coast?.tracking != null ? task(s, s.coast.tracking)?.goal : null) ||
        'Walk into enemies to attack. Step onto loot to collect it.',
    ]
      .filter(Boolean)
      .join(' · ')
  )
}
function icon(name) {
  if (s.relics[name]?.known === false) return '<i class="sealed">?</i>'
  const id = item(s, name)[3]
  return `<i class="icon" style="background-position:${((id % 4) * 100) / 3}% ${(Math.floor(id / 4) * 100) / 3}%"></i>`
}
let closeView = false
function centre() {
  const view = $('viewport')
  view.classList.toggle('zoomed', closeView)
  $('zoom').textContent = closeView ? 'Full' : 'Zoom'
  if (closeView) {
    view.scrollLeft =
      (((s.pos % width) + 0.5) * map.clientWidth) / width - view.clientWidth / 2
    view.scrollTop =
      ((Math.floor(s.pos / width) + 0.5) * map.clientHeight) / height -
      view.clientHeight / 2
  }
}
$('zoom').onclick = () => {
  closeView = !closeView
  centre()
}
window.addEventListener('resize', centre)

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
)

let assetsReady = false
function render() {
  init(s)
  coast(s)
  music.update()
  creator.sync()
  const storyReady = unlocked(s)
  $('coast').textContent = storyReady ? 'Story ◆' : 'Living Coast'
  $('coast').classList.toggle('has-story', storyReady)
  const region = chapter(s)
  const realmEl = $('realm')
  if (realmEl) {
    realmEl.textContent = `${towns[region]} · Chapter ${region + 1}`
  }
  const v = stats(s)
  $('expedition').hidden = s.town || !!s.end
  $('hub').hidden = !s.town && !s.end
  if (s.town || s.end) hub()
  else if (assetsReady) {
    draw(ctx, s)
    centre()
  }
  $('location').textContent = s.town
    ? ['The Lost Crew', 'False Stars', 'The Last Crossing'][region]
    : `Floor ${s.depth + 1} / 12 · ${floors[s.depth]}`
  $('goal').textContent = s.town
    ? `Chapter ${region + 1} of 3`
    : objective(s)
  $('wallet').innerHTML =
    `<div class="purse-metrics"><span class="coin-chip"><b>${s.gold}</b> gold</span><span>${s.kills} slain</span><span>${s.known.length} spells</span></div>` +
    (!s.town && !s.end ? button('Town', 'Visit town', '', false, 'btn-town') : '')
  if (s.branch)
    $('location').textContent = [
      'The Shipwreck',
      'Silent Abbey',
      'Dragon Ruins',
    ][region]
  if (s.custom) $('location').textContent = 'Custom trial'
  $('turn').textContent = 'Turn ' + s.turn
  $('inspect').textContent = hint()
  const p = portraits[s.portrait] ?? portraits[0]
  $('hero').innerHTML =
    `<div class="hero-avatar" role="img" aria-label="${escapeHtml(p.name)}, ${escapeHtml(p.title)}" style="background-position:${portraitPos(p.id)}"></div>` +
    `<div class="vitals"><div class="hero-title-row"><h2>${escapeHtml(s.name)}</h2><span class="lv-badge">Lv ${s.level}</span></div>${bar('HP', s.hp, v.HP, '#a83226')}${bar('MP', s.mp, v.MP, '#275d94')}${bar('XP', s.xp, 15 * s.level, '#9e7d34')}</div>`
  const statuses = [
    s.role,
    s.background,
    s.mode,
    s.injury ? 'Injured' : '',
    s.wear >= 40 ? 'Worn weapon' : '',
  ].filter(Boolean)
  $('profile').innerHTML =
    `<span class="profile-tags">${statuses.map((t) => `<span>${escapeHtml(t)}</span>`).join('')}</span>` +
    (!s.started && s.town && !s.end && !s.custom
      ? '<button type="button" class="btn-edit-hero" data-edit-hero>Edit hero</button>'
      : '')
  const loadMass = mass(s)
  const loadCap = capacity(s)
  const loadPct = Math.min(100, Math.round((loadMass * 100) / Math.max(1, loadCap)))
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
        name ? 'Remove ' + label(s, name) : '',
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
            : 'Equip ' + label(s, name),
          false,
          `slot-btn filled${cursed ? ' cursed' : ''}`,
        )
      })
      .join('') || '<small class="empty-pack">Backpack empty</small>'
  $('actions').innerHTML =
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
      .join('')
  for (const b of document.querySelectorAll('#gear button,#pack button')) {
    b.draggable = !b.disabled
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
    tab = 'Inn'
    checkpoint()
  }
  if ((a === 'Depart' || a === 'Create') && s.turn === 0) checkpoint()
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
function cell(e) {
  const r = map.getBoundingClientRect()
  return (
    Math.floor(((e.clientX - r.left) * width) / r.width) +
    width * Math.floor(((e.clientY - r.top) * height) / r.height)
  )
}
map.onclick = (e) => walk(cell(e))
map.onpointermove = (e) => {
  const i = cell(e),
    f = s.foes.find((f) => f.pos === i)
  if (!view(s).has(i)) {
    $('inspect').textContent = s.seen.includes(i)
      ? 'Previously explored'
      : 'Unexplored'
    return
  }
  if (
    f &&
    monsters[f.type][1] === 20 &&
    !f.mark &&
    !s.effects.sight &&
    distance(s.pos, i) > 1
  ) {
    $('inspect').textContent = 'Chest'
    return
  }
  $('inspect').textContent =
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
            ? 'Stairs'
            : hint()))
}
map.onpointerleave = () => ($('inspect').textContent = hint())
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-edit-hero]')) {
    if (!s.started && !s.end && !s.custom) {
      s.created = false
      render()
      window.scrollTo(0, 0)
    }
    return
  }
  if (e.target.closest('[data-story]')) {
    openCoast()
    return
  }
  const tabBtn = e.target.closest('[data-tab]')
  if (tabBtn) {
    tab = tabBtn.dataset.tab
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
  const stepBtn = e.target.closest('[data-step]')
  if (stepBtn) return play(Number(stepBtn.dataset.step))
  const b = e.target.closest('[data-action]')
  if (!b) return
  const focus = b.matches(':focus-visible')
  play(b.dataset.action)
  if (focus)
    (
      document.querySelector(
        '[data-action="' + b.dataset.action + '"]:enabled',
      ) || map
    ).focus({ preventScroll: true })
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
    document.body.classList.contains('is-creating') ||
    s.town ||
    s.end ||
    document.querySelector('dialog[open]') ||
    dialog.open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey
  )
    return
  const a =
    keys[e.key.toLowerCase()] ??
    (/^[0-9]$/.test(e.key) ? s.hotbar[(Number(e.key) + 9) % 10] : undefined)
  if (a !== undefined) {
    e.preventDefault()
    play(a)
  }
})
$('journal').onclick = () => {
  clearTimeout(timer)
  const { tracking } = coast(s)
  const pages = $('pages')
  pages.replaceChildren()
  function entry(tag, text) {
    const row = document.createElement(tag)
    row.textContent = text
    pages.append(row)
  }
  entry('h3', s.custom ? 'Custom trial' : floors[s.depth])
  entry('p', objective(s))
  if (!s.custom) {
    if (!s.end && !s.branch) entry('p', rumours[s.depth])
    if (tracking != null && !s.end) {
      entry('h3', 'Tracked favour · ' + people[tracking].name)
      entry('p', task(s, tracking).goal)
    }
    entry('h3', 'Rescues · ' + s.rescues.length + ' / ' + missing.length)
    missing.forEach((name, i) => {
      const location = s.rescues.includes(i)
        ? 'Safe'
        : s.end
          ? 'Lost'
          : floors[4 * i + 1]
      entry('p', name + ' · ' + location)
    })
  }
  entry('small', 'Campaign seed ' + s.world)
  $('book').showModal()
}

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
    s.created = true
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
    (s.rep[region] >= 5 ? ' <span class="rebuilt-badge">Rebuilt</span>' : '') +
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
      '<article class="end-card"><h2>' +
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
      '</p><div class="end-stats"><span>Level ' +
      s.level +
      '</span><span>' +
      s.kills +
      ' slain</span><span>' +
      s.rescues.length +
      ' / 3 rescued</span><span>' +
      s.turn +
      ' turns</span><span>Seed ' +
      s.world +
      '</span></div><div class="end-actions">' +
      (retry ? '<button id="retry" class="btn-primary">Retry floor</button>' : '') +
      (unlocked(s)
        ? '<button data-story class="btn-primary">Decide the fate of the coast →</button>'
        : '') +
      '<button id="again">New campaign</button></div></article>'
    return
  }
  const choose = !s.started
    ? '<div class="roles">' +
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
        `<div class="offer-top"><strong>Region Bounty</strong><span class="price-tag">${s.bounty < 0 ? 'Paid' : '35g'}</span></div><small>${s.bounty < 0 ? 'Bounty collected for this region' : s.bounty >= 8 ? 'Ready to collect · 8/8 slain' : `${s.bounty} / 8 monsters slain`}</small>`,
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
    (s.daily ? '<span class="mode-tag">Daily ' + s.daily + '</span> ' : '') +
    (s.cycle ? '<span class="mode-tag">NG+' + s.cycle + '</span> ' : '') +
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
    (unlocked(s)
      ? '<button type="button" class="btn-story-cta" data-story>Open Story ◆</button>'
      : '') +
    (!s.started && !s.custom
      ? '<button type="button" class="btn-subtle" data-edit-hero>Character creation</button>'
      : '') +
    button(
      'Depart',
      s.custom
        ? 'Enter trial →'
        : s.branch
          ? 'Resume branch →'
          : 'Enter ' + floors[s.depth] + ' →',
      '',
      false,
      'btn-depart',
    ) +
    '</div><div class="quarters-head"><h3>Town Quarters</h3><span class="coin-chip"><b>' +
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
          t +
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
render()
try {
  await ready
  assetsReady = true
  if (!s.town && !s.end && s.created) {
    draw(ctx, s)
    centre()
  }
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
