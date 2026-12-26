import { portraits, portraitNames, portraitPos } from './portraits.mjs?v=7.0'
import { startBase, capacity } from './adventure.mjs?v=7.0'
import { act, roles, attrs, stats } from './game.mjs?v=7.0'
import { backgrounds } from './codex.mjs?v=7.0'

const $ = (id) => document.getElementById(id)

const roleMeta = {
  Warden: {
    tag: 'Steel & Shield',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5.5v5.8c0 5.1 3.4 9.6 8 10.7 4.6-1.1 8-5.6 8-10.7V5.5L12 2Zm0 3.1 5 2.2v4c0 3.7-2.2 7-5 8-2.8-1-5-4.3-5-8v-4l5-2.2Z" fill="currentColor"/></svg>',
  },
  Seer: {
    tag: 'Tide & Flame',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c2.8 3.6 5.5 6.8 5.5 10.2A5.5 5.5 0 0 1 6.5 12.7C6.5 9.3 9.2 6.1 12 2.5Zm0 6.1c-1.4 1.8-2.5 3.3-2.5 4.7a2.5 2.5 0 0 0 5 0c0-1.4-1.1-2.9-2.5-4.7Z" fill="currentColor"/></svg>',
  },
  Scout: {
    tag: 'Mist & Blade',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 4.5 13 6.2l1.8 1.8-8.7 8.7 1.2 1.2 8.7-8.7 1.8 1.8 1.7-6.5ZM5 19.5h6v-1.8H6.8V13.5H5v6Z" fill="currentColor"/></svg>',
  },
}

const originFlavor = {
  Sailor: 'Weathered by cold tides',
  Smith: 'Steady hand at the forge',
  Herbalist: 'Keeper of bitter roots',
}

const attrHelp = {
  Strength: 'Melee attack & carry weight',
  Intelligence: 'Spell power & maximum mana',
  Constitution: 'Maximum health & endurance',
  Dexterity: 'Critical strike chance & traps',
}

const escapeHtml = (str) =>
  String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

export function creation(
  get,
  play,
  render,
  onLoadSave,
  onToggleSound,
  music,
  onComplete,
) {
  const root = $('creator')
  let filter = 'All'
  let customName = false
  let draftName = null
  let error = ''
  let lastWorld = null

  function visiblePortraits() {
    return filter === 'All'
      ? portraits
      : portraits.filter((p) => p.gender === filter)
  }

  function validName(name) {
    return /^[\p{L}0-9 '-]{1,20}$/u.test(name)
  }

  function updateLiveSummary(s) {
    const p = portraits[s.portrait] ?? portraits[0]
    const nameEl = root.querySelector('[data-live-name]')
    const errorEl = root.querySelector('[data-name-error]')
    const display = (draftName ?? s.name).trim() || p.name
    if (nameEl) nameEl.textContent = display
    if (errorEl) {
      errorEl.textContent = error
      errorEl.hidden = !error
    }
  }

  function captureFocus() {
    const active = document.activeElement
    if (!active || !root.contains(active)) return null
    if (active.id === 'creatorName') {
      return {
        kind: 'input',
        start: active.selectionStart,
        end: active.selectionEnd,
      }
    }
    const token = active.closest?.('[data-create]')?.dataset.create
    return token ? { kind: 'action', token } : null
  }

  function restoreFocus(saved) {
    if (!saved) return
    if (saved.kind === 'input') {
      const input = $('creatorName')
      if (!input) return
      input.focus({ preventScroll: true })
      if (saved.start != null && saved.end != null) {
        try {
          input.setSelectionRange(saved.start, saved.end)
        } catch {}
      }
      return
    }
    const exact = root.querySelector(`[data-create="${CSS.escape(saved.token)}"]`)
    if (exact && !exact.disabled) {
      exact.focus({ preventScroll: true })
      return
    }
    const [kind, value] = saved.token.split(':')
    if (kind === 'spend' || kind === 'refund') {
      const alt = root.querySelector(
        `[data-create="${CSS.escape((kind === 'spend' ? 'refund:' : 'spend:') + value)}"]`,
      )
      if (alt && !alt.disabled) {
        alt.focus({ preventScroll: true })
        return
      }
    }
    root.querySelector('[data-create="begin"]')?.focus({ preventScroll: true })
  }

  function draw() {
    const s = get()
    if (s.world !== lastWorld) {
      lastWorld = s.world
      filter = 'All'
      customName = false
      draftName = s.name
      error = ''
    } else if (draftName === null) {
      draftName = s.name
    }
    const savedFocus = captureFocus()
    const p = portraits[s.portrait] ?? portraits[0]
    const v = stats(s)
    const list = visiblePortraits()
    const maleCount = portraits.filter((x) => x.gender === 'Male').length
    const femaleCount = portraits.filter((x) => x.gender === 'Female').length
    const soundOn = music.on()
    const soundLabel = soundOn ? 'Score on' : 'Score off'
    const inputValue = draftName ?? s.name

    root.innerHTML = `
      <div class="creator-backdrop" aria-hidden="true"></div>
      <div class="creator-shell">
        <header class="creator-header">
          <div class="creator-brand">
            <span class="beacon-emblem" aria-hidden="true">
              <svg viewBox="0 0 32 32"><path d="M16 3 19.5 10h-7L16 3Zm-3.2 8.5h6.4l1.8 14.5H11l1.8-14.5ZM8 27.5h16V29H8v-1.5Z" fill="currentColor"/><circle cx="16" cy="7.5" r="2.2" fill="#fff2cc"/></svg>
            </span>
            <div>
              <div class="creator-kicker">Character Creation</div>
              <h1>The Last Beacon</h1>
            </div>
          </div>
          <div class="creator-util">
            <button type="button" class="btn-ghost" data-create="sound" aria-pressed="${soundOn}">${soundLabel}</button>
            <button type="button" class="btn-ghost" data-create="saves">Load save / code</button>
          </div>
        </header>

        <div class="creator-grid">
          <section class="creator-panel creator-portrait-stage" aria-label="Portrait and identity">
            <div class="hero-showcase">
              <div class="portrait-frame-lg">
                <div class="portrait-art" style="background-position:${portraitPos(p.id)}" role="img" aria-label="${escapeHtml(p.name)}, ${escapeHtml(p.title)}"></div>
                <span class="portrait-gender-pill">${p.gender}</span>
              </div>
              <div class="showcase-meta">
                <span class="showcase-title">${escapeHtml(p.title)}</span>
                <p class="showcase-bio">${escapeHtml(p.bio)}</p>
                <div class="name-row">
                  <label class="field-label" for="creatorName">Warden Name</label>
                  <div class="name-input-group">
                    <input
                      id="creatorName"
                      type="text"
                      maxlength="20"
                      autocomplete="off"
                      spellcheck="false"
                      value="${escapeHtml(inputValue)}"
                      placeholder="Enter name"
                    />
                    <button type="button" class="btn-subtle" data-create="randomName" title="Generate a coastal name">Random</button>
                  </div>
                  <p class="field-error" data-name-error role="alert" ${error ? '' : 'hidden'}>${escapeHtml(error)}</p>
                </div>
              </div>
            </div>

            <div class="gallery-bar">
              <span class="panel-label">Choose Portrait</span>
              <div class="filter-pills" role="group" aria-label="Filter portraits by gender">
                ${[
                  ['All', `All (${portraits.length})`],
                  ['Male', `Male (${maleCount})`],
                  ['Female', `Female (${femaleCount})`],
                ]
                  .map(
                    ([id, text]) =>
                      `<button type="button" data-create="filter:${id}" aria-pressed="${filter === id}">${text}</button>`,
                  )
                  .join('')}
              </div>
            </div>

            <div class="portrait-grid" role="group" aria-label="Character portraits">
              ${list
                .map(
                  (item) => `
                  <button
                    type="button"
                    class="portrait-tile"
                    data-create="portrait:${item.id}"
                    aria-pressed="${s.portrait === item.id}"
                    aria-label="${escapeHtml(item.name)} — ${escapeHtml(item.title)} (${item.gender})"
                  >
                    <span class="portrait-thumb" style="background-position:${portraitPos(item.id)}"></span>
                    <span class="portrait-caption">
                      <strong>${escapeHtml(item.name)}</strong>
                      <small>${escapeHtml(item.title)}</small>
                    </span>
                  </button>`,
                )
                .join('')}
            </div>
          </section>

          <section class="creator-panel creator-build-stage" aria-label="Calling, origin, attributes and rules">
            <div class="build-block">
              <div class="block-head">
                <span class="panel-label">Calling</span>
                <button type="button" class="btn-link" data-create="randomAll">Randomise hero</button>
              </div>
              <div class="choice-grid choice-grid-3">
                ${Object.entries(roles)
                  .map(
                    ([name, help]) => `
                    <button
                      type="button"
                      class="rpg-card"
                      data-create="role:${name}"
                      aria-pressed="${s.role === name}"
                    >
                      <span class="rpg-card-top">
                        <span class="rpg-card-icon">${roleMeta[name].icon}</span>
                        <span>
                          <strong>${name}</strong>
                          <em class="card-tag">${roleMeta[name].tag}</em>
                        </span>
                      </span>
                      <small>${help}</small>
                    </button>`,
                  )
                  .join('')}
              </div>
            </div>

            <div class="build-block">
              <div class="block-head">
                <span class="panel-label">Origin</span>
              </div>
              <div class="choice-grid choice-grid-3">
                ${Object.entries(backgrounds)
                  .map(
                    ([name, help]) => `
                    <button
                      type="button"
                      class="rpg-card rpg-card-compact"
                      data-create="bg:${name}"
                      aria-pressed="${s.background === name}"
                    >
                      <strong>${name}</strong>
                      <em class="card-tag">${originFlavor[name]}</em>
                      <small>${help}</small>
                    </button>`,
                  )
                  .join('')}
              </div>
            </div>

            <div class="build-block">
              <div class="block-head">
                <span class="panel-label">Starting Attributes</span>
                <span class="points-pill ${s.points ? 'has-points' : ''}">
                  ${s.points ? `${s.points} point${s.points === 1 ? '' : 's'} remaining` : 'All points allocated'}
                </span>
              </div>
              <div class="attr-alloc-grid">
                ${attrs
                  .map((attr) => {
                    const baseVal = s.base[attr]
                    const totalVal = v[attr]
                    const gearDiff = totalVal - baseVal
                    return `
                    <div class="attr-row">
                      <div class="attr-info">
                        <strong>${attr}</strong>
                        <small>${attrHelp[attr]}</small>
                      </div>
                      <div class="attr-stepper">
                        <button
                          type="button"
                          class="step-btn"
                          data-create="refund:${attr}"
                          aria-label="Decrease ${attr}"
                          ${baseVal <= startBase[attr] ? 'disabled' : ''}
                        >−</button>
                        <span class="attr-val" title="Base ${baseVal}${gearDiff ? ` (+${gearDiff} gear)` : ''}">${totalVal}</span>
                        <button
                          type="button"
                          class="step-btn"
                          data-create="spend:${attr}"
                          aria-label="Increase ${attr}"
                          ${!s.points ? 'disabled' : ''}
                        >+</button>
                      </div>
                    </div>`
                  })
                  .join('')}
              </div>
              <div class="derived-strip" aria-label="Derived combat statistics">
                <span><small>Health</small><strong>${v.HP}</strong></span>
                <span><small>Mana</small><strong>${v.MP}</strong></span>
                <span><small>Attack</small><strong>${v.Attack}</strong></span>
                <span><small>Armour</small><strong>${v.Armour}</strong></span>
                <span><small>Critical</small><strong>${v.crit}%</strong></span>
                <span><small>Carry</small><strong>${capacity(s)}</strong></span>
              </div>
            </div>

            <div class="build-block">
              <div class="block-head">
                <span class="panel-label">Campaign Rules</span>
              </div>
              <div class="choice-grid choice-grid-2">
                <button
                  type="button"
                  class="rpg-card rpg-card-compact"
                  data-create="mode:Story"
                  aria-pressed="${s.mode === 'Story'}"
                >
                  <strong>Story</strong>
                  <small>Floor checkpoints let you retry if you fall.</small>
                </button>
                <button
                  type="button"
                  class="rpg-card rpg-card-compact"
                  data-create="mode:Ironman"
                  aria-pressed="${s.mode === 'Ironman'}"
                >
                  <strong>Ironman</strong>
                  <small>No floor retries. Every descent carries final stakes.</small>
                </button>
                <button type="button" class="rpg-card rpg-card-compact"
                  data-create="mode:Classic" aria-pressed="${s.mode === 'Classic'}">
                  <strong>Classic</strong>
                  <small>Harder blows. Retry from the start of a floor.</small>
                </button>
                <button type="button" class="rpg-card rpg-card-compact"
                  data-create="mode:Mayhem" aria-pressed="${s.mode === 'Mayhem'}">
                  <strong>Mayhem</strong>
                  <small>Enemy hordes, unstable magic and more legendary loot.</small>
                </button>
              </div>
            </div>
          </section>
        </div>

        <footer class="creator-footer">
          <div class="creator-summary">
            <strong data-live-name>${escapeHtml(inputValue.trim() || p.name)}</strong>
            <span>${escapeHtml(p.title)} · ${escapeHtml(s.role)} · ${escapeHtml(s.background)} · ${escapeHtml(s.mode)}</span>
            ${s.points ? `<small class="unspent-note">${s.points} unspent attribute point${s.points === 1 ? '' : 's'} (can also spend later)</small>` : ''}
          </div>
          <button type="button" class="btn-embark" data-create="begin">
            Begin Expedition <span aria-hidden="true">→</span>
          </button>
        </footer>
      </div>
    `
    restoreFocus(savedFocus)
  }

  root.addEventListener('input', (e) => {
    if (e.target.id !== 'creatorName') return
    const s = get()
    customName = true
    draftName = e.target.value
    const trimmed = draftName.trim()
    if (!trimmed) {
      error = 'Enter a name for your warden.'
    } else if (!validName(trimmed)) {
      error = 'Use letters, numbers, spaces, hyphens or apostrophes.'
    } else {
      error = ''
      s.name = trimmed
    }
    updateLiveSummary(s)
  })

  root.addEventListener('keydown', (e) => {
    if (e.target.id === 'creatorName' && e.key === 'Enter') {
      e.preventDefault()
      root.querySelector('[data-create="begin"]')?.click()
    }
  })

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-create]')
    if (!btn) return
    const s = get()
    const [kind, value] = btn.dataset.create.split(':')

    if (kind === 'sound') {
      onToggleSound()
      return
    }
    if (kind === 'saves') {
      onLoadSave()
      return
    }
    if (kind === 'filter') {
      filter = value
      draw()
      return
    }
    if (kind === 'portrait') {
      const id = Number(value)
      const chosen = portraits[id]
      if (!chosen) return
      if (!customName) {
        s.name = chosen.name
        draftName = chosen.name
        error = ''
      }
      play('Portrait:' + id)
      return
    }
    if (kind === 'role') {
      play(value)
      return
    }
    if (kind === 'bg') {
      play('Background:' + value)
      return
    }
    if (kind === 'mode') {
      play('Mode:' + value)
      return
    }
    if (kind === 'spend') {
      play(value)
      return
    }
    if (kind === 'refund') {
      play('Refund:' + value)
      return
    }
    if (kind === 'randomName') {
      const p = portraits[s.portrait] ?? portraits[0]
      const pool = portraitNames[p.gender].filter((n) => n !== s.name)
      const picked = pool[Math.floor(Math.random() * pool.length)] ?? p.name
      s.name = picked
      draftName = picked
      customName = false
      error = ''
      render()
      return
    }
    if (kind === 'randomAll') {
      const pool = visiblePortraits()
      const picked = pool[Math.floor(Math.random() * pool.length)] ?? portraits[0]
      const roleList = Object.keys(roles)
      const bgList = Object.keys(backgrounds)
      const names = portraitNames[picked.gender]
      act(s, 'Portrait:' + picked.id)
      act(s, roleList[Math.floor(Math.random() * roleList.length)])
      act(s, 'Background:' + bgList[Math.floor(Math.random() * bgList.length)])
      const chosenName = names[Math.floor(Math.random() * names.length)]
      s.name = chosenName
      draftName = chosenName
      customName = false
      error = ''
      render()
      return
    }
    if (kind === 'begin') {
      const input = $('creatorName')
      const candidate = (input ? input.value : draftName ?? s.name).trim()
      if (!validName(candidate)) {
        draftName = input ? input.value : draftName ?? ''
        error = candidate
          ? 'Use letters, numbers, spaces, hyphens or apostrophes.'
          : 'Enter a name for your warden.'
        updateLiveSummary(s)
        input?.focus()
        return
      }
      error = ''
      s.name = candidate
      draftName = candidate
      play('Create')
      window.scrollTo(0, 0)
      onComplete?.()
    }
  })

  return {
    sync() {
      const s = get()
      const showCreator =
        !s.created && !s.started && !s.end && !s.custom && !s.cycle
      root.hidden = !showCreator
      document.body.classList.toggle('is-creating', showCreator)
      if (showCreator) draw()
    },
    focus() {
      const input = $('creatorName')
      if (input) input.focus({ preventScroll: true })
    },
  }
}
