import { item, label, spells, monsters } from './game.mjs?v=7.0'
import { magic, schoolNames } from './codex.mjs?v=7.0'
import { gearInfo } from './arsenal.mjs?v=7.0'
import { creatureFilter } from './visuals.mjs?v=7.0'

export const btn = (a, text, disabled = false) =>
  `<button data-do="${a}" ${disabled ? 'disabled' : ''}>${text}</button>`

// Keep browsing separate from campaign state and portable saves. Every filter
// is a native select so a controller can cycle it with left and right.
function filter(key, title, choices, value) {
  const options = Object.entries(choices)
    .map(
      ([id, name]) =>
        `<option value="${id}"${value === id ? ' selected' : ''}>${name}</option>`,
    )
    .join('')
  return `<label>${title}<select data-guide="${key}">${options}</select></label>`
}

function leaf(entries, view, render, empty, className = '') {
  if (!entries.length) {
    view.page = 0
    return `<p role="status">${empty}</p>`
  }
  const size = 6
  const count = Math.ceil(entries.length / size)
  view.page = Math.max(0, Math.min(view.page || 0, count - 1))
  const first = size * view.page
  const range = (start) =>
    `${start + 1}–${Math.min(start + size, entries.length)} of ${entries.length}`
  // A full bestiary runs to dozens of pages. Keep adjacent buttons for
  // browsing, and let touch/keyboard users jump straight to a known plate.
  const position =
    count <= 3
      ? `<span role="status">${range(first)}</span>`
      : `<select data-guide="page" aria-label="Jump to entries">${Array.from(
          { length: count },
          (_, i) =>
            `<option value="${i}"${i === view.page ? ' selected' : ''}>${range(i * size)}</option>`,
        ).join('')}</select>`
  const pages = `<div class="guide-pages">
    ${count > 1 ? btn('Page:back', '‹ Previous', !first) : ''}
    ${position}
    ${count > 1 ? btn('Page:next', 'Next ›', view.page + 1 === count) : ''}
  </div>`
  return (
    pages +
    `<div class="guide-list ${className}">${entries
      .slice(first, first + size)
      .map(render)
      .join('')}</div>`
  )
}

function sprite(sheet, slot, tone = 0) {
  const x = ((slot % 4) * 100) / 3
  const y = (Math.floor((slot % 16) / 4) * 100) / 3
  const tint = tone ? `; filter:${creatureFilter(tone)}` : ''
  return `<span aria-hidden="true" class="guide-art ${sheet}" style="background-position:${x}% ${y}%${tint}"></span>`
}

const stores = {
  pack: 'Backpack',
  sack: 'Inner sack',
  belt: 'Belt',
  chest: 'Town chest',
  museum: 'Museum',
}

export function equipment(s, view) {
  const open = s.town ? Object.keys(stores) : ['pack', 'sack', 'belt']
  if (!open.includes(view.store)) view.store = 'all'
  const locations = { all: 'All stores' }
  const rows = []
  for (const store of open) {
    const limit = { sack: ' / 8', belt: ' / 2' }[store] || ''
    locations[store] = stores[store] + ' · ' + s[store].length + limit
    if (view.store !== 'all' && store !== view.store) continue
    // Preserve the true container index, even for duplicate items on later pages.
    s[store].forEach((id, index) => {
      if (!view.slot || view.slot === 'all' || item(s, id)[0] === view.slot)
        rows.push({ id, store, index })
    })
  }
  const slots = { all: 'All slots' }
  for (const key of Object.keys(s.gear)) slots[key] = key
  const toolbar = `<div class="guide-filters">
    ${filter('store', 'Container', locations, view.store)}
    ${filter('slot', 'Equipment', slots, view.slot)}
  </div>`
  return (
    toolbar +
    leaf(
      rows,
      view,
      ({ id, store, index }) => {
        const [slot, attribute, bonus, icon] = item(s, id)
        const sealed = s.relics[id] && !s.relics[id].known
        const effect = sealed ? '' : gearInfo(s.relics[id]?.name ?? id)
        const traits = sealed
          ? 'May bind when worn'
          : `+${bonus} ${attribute}${s.relics[id]?.cursed ? ' · −2 armour' : ''}`
        const moves = open
          .filter((to) => to !== store)
          .map((to) =>
            btn('Move:' + index + ':' + store + '-' + to, '→ ' + stores[to]),
          )
          .join('')
        return `<div class="bagrow" data-id="${id}" data-store="${store}">
      <div class="guide-title">${sealed ? '<span class="guide-seal">?</span>' : sprite('gear-art', icon)}
        <div><strong>${label(s, id)}</strong>
          <small>${stores[store]} · ${slot} · ${traits}</small>
          ${effect ? `<small class="gear-trait">${effect}</small>` : ''}
        </div>
      </div>
      <div class="guide-commands">
        ${store === 'pack' ? btn(id, 'Equip') : ''}
        ${store === 'belt' ? btn('Quick:' + index, 'Equip') : ''}
        ${moves}
      </div>
    </div>`
      },
      'No equipment here matches those filters.',
    )
  )
}

const schools = ['Foundations', ...schoolNames]
const schoolOf = (id) => magic[id]?.school ?? schools[0]

export function spellbook(s, view) {
  const selected = view.school || 'all'
  const schoolsInBook = { all: 'All schools' }
  for (const school of schools) schoolsInBook[school] = school
  const learnt = new Set(s.known)
  const list = spells.filter(([id, cost]) => {
    if (selected !== 'all' && schoolOf(id) !== selected) return false
    if (view.show === 'all') return true
    if (view.show === 'prepared') return s.hotbar.includes(id)
    if (view.show === 'affordable' && cost > s.mp) return false
    return learnt.has(id)
  })
  const options = s.hotbar
    .map(
      (name, index) =>
        `<option value="${index}"${String(index) === view.hot ? ' selected' : ''}>${(index + 1) % 10} · ${name}</option>`,
    )
    .join('')
  const controls = `<div class="guide-filters">
    ${filter('school', 'School', schoolsInBook, selected)}
    ${filter('show', 'Spellbook', { learnt: 'Learnt', prepared: 'Prepared', affordable: 'Within mana', all: 'All spells' }, view.show)}
    <label>Prepare in slot<select id="hot">${options}</select></label>
  </div>`
  const focus =
    selected === 'all'
      ? `Choose a school to specialise in town. Current school · ${s.focus || 'None'}`
      : `${s.mastery[selected] || 0} casts · ${btn(
          'Focus:' + selected,
          s.focus === selected ? 'Specialised' : 'Specialise +3 power',
          !s.town || s.focus === selected,
        )}`
  return (
    controls +
    `<p class="guide-note">${focus}</p>` +
    leaf(
      list,
      view,
      ([id, cost, help]) => {
        const pin = s.hotbar.indexOf(id)
        return `<div class="bagrow">
        <div><strong>${id}</strong> · ${cost} MP
          <small>${schoolOf(id)}${pin >= 0 ? ' · Slot ' + ((pin + 1) % 10) : ''}</small>
          <span>${help}</span>
        </div>
        <div class="guide-commands">${
          learnt.has(id)
            ? btn('Pin:' + id, 'Prepare') +
              btn(id, 'Cast', s.town || s.mp < cost)
            : '<small>Not yet learnt</small>'
        }</div>
      </div>`
      },
      'No spells match. Select All spells to browse the library.',
    )
  )
}

const catalogue = Object.entries(monsters).map(([id, entry], index) => {
  const [name, icon, hp, power, hint, species, tone] = entry
  const kind = /^[vhk]$|^tide\d+$/.test(id)
    ? 'guardian'
    : /^hunter\d+$/.test(id)
      ? 'hunter'
      : Number.isInteger(species)
        ? 'family' + species
        : 'coast'
  return {
    id,
    name,
    icon,
    hp,
    power,
    hint,
    tone,
    kind,
    number: String(index + 1).padStart(3, '0'),
  }
})
const kinds = {
  all: 'All creatures',
  guardian: 'Guardians',
  hunter: 'Hunters',
  coast: 'Coastal foes',
}
for (const { kind, name } of catalogue) {
  if (kind.startsWith('family') && !kinds[kind]) {
    const family = name.split(' ').at(-1)
    kinds[kind] = family[0].toUpperCase() + family.slice(1)
  }
}

export function bestiary(s, view) {
  const discovered = new Map(s.bestiary.map((id, i) => [id, i]))
  const seen = catalogue.filter(({ id }) => discovered.has(id))
  const scope = view.scope || (seen.length ? 'seen' : 'all')
  const entries = catalogue.filter(
    ({ id, kind }) =>
      (!view.kind || view.kind === 'all' || view.kind === kind) &&
      (scope === 'all' || discovered.has(id) === (scope === 'seen')),
  )
  if (scope === 'seen')
    entries.sort((a, b) => discovered.get(b.id) - discovered.get(a.id))
  return (
    `<div class="guide-filters">
      ${filter('scope', 'Collection', { seen: 'Identified', hidden: 'Unseen', all: 'All entries' }, scope)}
      ${filter('kind', 'Kind', kinds, view.kind)}
    </div>
    <div class="guide-count"><progress max="${catalogue.length}" value="${seen.length}" aria-label="Bestiary completion"></progress>
      ${seen.length} / ${catalogue.length} identified
    </div>
    ${seen.length ? '' : '<p class="guide-note">Sight a creature in the dungeon to reveal its portrait and tactics.</p>'}` +
    leaf(
      entries,
      view,
      ({ id, name, icon, hp, power, hint, tone, kind, number }) => {
        if (!discovered.has(id))
          return `<article class="beast-card unknown"><small>№ ${number}</small>
          <span aria-hidden="true">◇</span>Unseen</article>`
        return `<article class="beast-card ${kind}">
        <div class="beast-print">
          ${sprite(icon >= 16 ? 'beast-art' : 'coast-art', icon, tone)}
          <small>№ ${number}</small>
        </div>
        <div><strong>${name}</strong>
          <small>Base HP ${hp} · Power ${power}</small>
          <span>${hint}</span>
        </div>
      </article>`
      },
      'No entries match. Sight a creature in the dungeon to reveal its details.',
      'bestiary',
    )
  )
}
