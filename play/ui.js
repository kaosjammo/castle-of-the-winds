import {
  fresh,
  act,
  attrs,
  items,
  spells,
  stats,
  targets,
  maps,
  floors,
  monsters,
  path,
} from './game.mjs'
import { draw, ready, sprite, impact } from './render.js'
const $ = (id) => document.getElementById(id),
  map = $('map'),
  ctx = map.getContext('2d')
const key = 'last-beacon-v2'
let s = fresh(),
  timer
try {
  s = JSON.parse(localStorage.getItem(key)) || s
} catch {}
const button = (a, label, help = '', disabled = false) =>
  `<button data-action="${a}" title="${help}" ${disabled ? 'disabled' : ''}>${label}</button>`
const bonus = (name) => '+' + items[name][2] + ' ' + items[name][1]
function bar(title, value, max, colour) {
  return `<div class="bar"><i style="--colour:${colour};width:${(100 * value) / max}%"></i><span>${title} &nbsp; ${value} / ${max}</span></div>`
}
function hint() {
  return (
    s.end ||
    [
      s.poison ? 'Poison ' + s.poison : '',
      s.ward ? 'Ward ' + s.ward : '',
      'Walk into enemies to attack. Step onto loot to collect it.',
    ]
      .filter(Boolean)
      .join(' · ')
  )
}
function icon(name) {
  const id = items[name][3]
  return `<i class="icon" style="background-position:${((id % 4) * 100) / 3}% ${(Math.floor(id / 4) * 100) / 3}%"></i>`
}
function render() {
  const v = stats(s)
  draw(ctx, s)
  $('location').textContent =
    ['I', 'II', 'III'][s.depth] + ' · ' + floors[s.depth]
  $('goal').textContent =
    s.depth === 2
      ? s.foes.some((f) => f.type === 'k')
        ? 'Slay the king'
        : 'Reach the beacon'
      : s.embers > s.depth
        ? 'Find the stairs'
        : 'Find the ember'
  $('turn').textContent = 'Turn ' + s.turn
  $('inspect').textContent = hint()
  $('hero').innerHTML =
    `<canvas id="portrait" width="156" height="184"></canvas><div class="vitals"><h2>Warden · Lv ${s.level}</h2>${bar('Health', s.hp, v.HP, '#922d20')}${bar('Mana', s.mp, v.MP, '#264f83')}${bar('XP', s.xp, 15 * s.level, '#716137')}</div>`
  sprite($('portrait').getContext('2d'), 0, 0, 0, 156, 184)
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
        `${name ? icon(name) : ''}<small>${slot}</small><b>${name || 'Empty'}</b>${name ? '<small>' + bonus(name) + '</small>' : ''}`,
        name ? 'Remove ' + name : '',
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
            name +
            '<small>' +
            items[name][0] +
            ' · ' +
            bonus(name) +
            '</small>',
          'Equip ' + name,
        ),
      )
      .join('') || '<small>Empty</small>'
  $('actions').innerHTML =
    spells
      .map(([name, cost, help], i) =>
        button(
          name,
          name + '<small>' + (i + 1) + ' · ' + cost + ' MP</small>',
          help,
          s.mp < cost,
        ),
      )
      .join('') +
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
    button('Wait', 'Wait<small>+1 MP</small>', 'Space')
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
  const points =
    a === 'Fire bolt'
      ? targets(s)
          .slice(0, 1)
          .map((f) => f.pos)
      : a === 'Hoarfrost'
        ? targets(s, 3).map((f) => f.pos)
        : [s.pos]
  act(s, a)
  render()
  if (
    s.turn !== turn &&
    spells.some(([name]) => a === name) &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    impact(ctx, s, a, points)
  }
}
function walk(goal) {
  clearTimeout(timer)
  if (s.end) return
  const next = path(s, s.pos, goal)[0]
  if (next === undefined) return
  const danger = () => s.foes.some((f) => path(s, f.pos, s.pos).length <= 5)
  const stop = danger() || s.loot[next] || maps[s.depth][next] === '>'
  play(next - s.pos)
  if (!stop && !danger() && s.pos !== goal)
    timer = setTimeout(() => walk(goal), 150)
}
function cell(e) {
  const r = map.getBoundingClientRect()
  return (
    Math.floor(((e.clientX - r.left) * 17) / r.width) +
    17 * Math.floor(((e.clientY - r.top) * 11) / r.height)
  )
}
map.onclick = (e) => walk(cell(e))
map.onpointermove = (e) => {
  const i = cell(e),
    f = s.foes.find((f) => f.pos === i)
  $('inspect').textContent =
    s.end ||
    (f
      ? monsters[f.type][0] + ' · ' + f.hp + ' HP · ' + monsters[f.type][4]
      : s.loot[i] || (maps[s.depth][i] === '>' ? 'Stairs' : hint()))
}
map.onpointerleave = () => ($('inspect').textContent = hint())
document.addEventListener('click', (e) => {
  if (e.target.dataset.step) return play(Number(e.target.dataset.step))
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
  if (s.end || confirm('Discard this expedition and start again?')) {
    s = fresh()
    render()
  }
}
const keys = {
  w: -17,
  a: -1,
  s: 17,
  d: 1,
  arrowup: -17,
  arrowleft: -1,
  arrowdown: 17,
  arrowright: 1,
  ' ': 'Wait',
}
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey) return
  const a = keys[e.key.toLowerCase()] ?? spells[Number(e.key) - 1]?.[0]
  if (a !== undefined) {
    e.preventDefault()
    play(a)
  }
})
await ready
render()
