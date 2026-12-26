import { typeText } from './prompts.mjs?v=7.0'
import { width } from './world.mjs?v=7.0'

const keys = 'A B X Y LB RB LT RT View Menu L3 R3 Up Down Left Right'.split(' ')
const steps = { Up: -width, Down: width, Left: -1, Right: 1 }

// One command per press. Latch the stick until it returns to centre so
// drifting across a diagonal cannot cost a second turn.
export function reader() {
  let held = '',
    repeatAt = 0
  return (pad, now, navigating) => {
    const [x = 0, y = 0] = pad.axes
    const magnitude = Math.max(Math.abs(x), Math.abs(y))
    let key = keys.find((_, i) => pad.buttons[i]?.pressed)
    if (!key && magnitude > 0.35 && held in steps) key = held
    if (!key && magnitude >= 0.58)
      key =
        Math.abs(x) > Math.abs(y)
          ? x < 0
            ? 'Left'
            : 'Right'
          : y < 0
            ? 'Up'
            : 'Down'
    if (!key) {
      held = ''
      return
    }
    if (held) {
      if (!navigating || key !== held || !(key in steps) || now < repeatAt)
        return
      repeatAt = now + 145
    } else {
      held = key
      repeatAt = now + 420
    }
    return key
  }
}

const controls =
  'button:enabled, summary, input:enabled, textarea:enabled, select:enabled, a[href]'
function options(root) {
  return [...root.querySelectorAll(controls)].filter(
    (el) => el.getClientRects().length && !el.closest('[inert]'),
  )
}

export function neighbour(items, current, key) {
  const index = items.indexOf(current)
  if (key === 'LB' || key === 'RB')
    return items[
      (index + (key === 'LB' ? -1 : 1) + items.length) % items.length
    ]
  const vertical = key === 'Up' || key === 'Down'
  const origin = current.getBoundingClientRect()
  let best = Infinity,
    result = current
  for (const el of items) {
    const rect = el.getBoundingClientRect()
    const dx = rect.left - origin.left + (rect.width - origin.width) / 2
    const dy = rect.top - origin.top + (rect.height - origin.height) / 2
    const distance = (vertical ? dy : dx) * Math.sign(steps[key])
    const offset = Math.abs(vertical ? dx : dy)
    if (distance <= 3 || offset > distance * 2) continue
    const score = distance + offset * 2
    if (score < best) {
      result = el
      best = score
    }
  }
  return result
}

export function controller(state, play, stopWalking) {
  if (!navigator.getGamepads) return
  const ribbon = document.createElement('div')
  ribbon.id = 'padHints'
  const byId = (id) => document.getElementById(id)
  const dialog = () =>
    document.querySelector('.pad-prompt[open]') ||
    document.querySelector('dialog[open]')
  const drawer = () =>
    document.querySelector('#sheet.is-open, #topNav.top-nav.is-open')
  const creating = () => document.body.classList.contains('is-creating')
  let browsing = false,
    selected = 0,
    focus,
    active,
    lastHints,
    lastRoot
  const menu = () =>
    dialog() ||
    drawer() ||
    (creating()
      ? byId('creator')
      : state().town || state().end || browsing
        ? byId('gameShell')
        : null)

  function highlight(el) {
    focus?.removeAttribute('data-pad-focus')
    focus = el
    if (!el) return
    el.setAttribute('data-pad-focus', '')
    el.focus({ preventScroll: true })
    el.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: 'instant',
    })
  }

  function sync() {
    const root = menu()
    if (creating() || state().town || state().end) browsing = false
    const changed = lastRoot !== root
    lastRoot = root
    document.body.classList.toggle('pad-walking', !root)
    if (!root) {
      highlight()
      if (changed) window.scrollTo(0, 0)
    } else if (
      !focus ||
      !root.contains(focus) ||
      focus.disabled ||
      !focus.getClientRects().length
    ) {
      const items = options(root)
      const previous = focus
      const sameAction = (el) =>
        ['action', 'tab', 'section', 'life', 'do', 'create', 'cell'].some(
          (attr) =>
            previous?.dataset[attr] &&
            previous.dataset[attr] === el.dataset[attr],
        )
      highlight(
        (changed &&
          items.find(
            (el) =>
              el === document.activeElement &&
              !el.matches('.close') &&
              (previous?.closest('.pad-prompt') || root.matches('.pad-prompt')),
          )) ||
          (!changed && items.find(sameAction)) ||
          (browsing &&
            !dialog() &&
            items.find((el) => el.matches('#pack button, #gear button'))) ||
          items.find((el) =>
            el.matches(
              '.answers button, [data-life="continue"], [data-create="begin"], [data-action="Depart"]',
            ),
          ) ||
          items.find(
            (el) => el === document.activeElement && !el.matches('.close'),
          ) ||
          items.find((el) => !el.matches('.close')) ||
          items[0],
      )
      if (changed && root.id === 'book') root.scrollTop = 0
    }
    const host = dialog() || document.body
    if (ribbon.parentElement !== host) host.append(ribbon)
    const spells = state().hotbar
    if (selected >= spells.length) selected = 0
    const spell = byId('actions').querySelectorAll('.act-spell')[selected]
    const cast = spell
      ? spells[selected] +
        ' · ' +
        spell.querySelector('small').textContent +
        (spell.disabled ? ' (low mana)' : '')
      : 'Cast'
    const hints =
      root?.id === 'padKeys'
        ? [
            ['A', 'Type'],
            ['X', 'Erase'],
            ['Y', 'Space'],
            ['LB', 'Shift'],
            ['Menu', 'Done'],
            ['B', 'Cancel'],
          ]
        : focus?.matches('[data-cell]')
          ? [
              ['✚', 'Move'],
              ['A', 'Paint'],
              ['LT RT', byId('paint').selectedOptions[0].text],
              ['LB RB', 'Leave grid'],
              ['B', 'Back'],
            ]
          : root
            ? [
                ['✚', 'Move'],
                ['A', focus?.matches('textarea, input') ? 'Write' : 'Select'],
                ['LB RB', 'Cycle'],
                ['R', 'Scroll'],
                ...(focus?.matches('select') ? [['← →', 'Change']] : []),
                ...(dialog() || drawer() || browsing ? [['B', 'Back']] : []),
                ...(!dialog() && !drawer() && !creating()
                  ? [
                      ['X', 'Story'],
                      ['Y', 'Saves'],
                    ]
                  : []),
              ]
            : [
                ['✚', 'Move'],
                ['A', 'Wait'],
                ['X', 'Search'],
                ['Y', 'Flask'],
                ['LT', 'Tonic'],
                ['LB RB', 'Spell'],
                ['RT', cast],
                ['B', 'Browse'],
                ['View', 'Journal'],
                ['Menu', 'Adventure'],
              ]
    const label = JSON.stringify(hints)
    if (label === lastHints) return
    lastHints = label
    ribbon.replaceChildren(
      ...hints.map(([key, name]) => {
        const group = document.createElement('span')
        const badge = document.createElement('b')
        badge.textContent = key
        group.append(badge, ' ' + name)
        return group
      }),
    )
  }

  function handle(key) {
    const root = menu()
    if (!dialog() && !creating()) {
      const shortcut = {
        Menu: 'tools',
        View: 'journal',
        ...(root && !drawer() ? { X: 'coast', Y: 'manage' } : {}),
      }[key]
      if (shortcut) return byId(shortcut).click()
    }
    if (key === 'B') {
      if (dialog()) return dialog().close()
      const openDrawer = drawer()
      if (openDrawer) {
        ;(openDrawer.id === 'topNav'
          ? byId('menuToggle')
          : byId('sheetClose')
        )?.click()
        return
      }
      if (!creating() && !state().town && !state().end) browsing = !browsing
      return
    }
    if (root) {
      if (!focus) return
      if (root.id === 'padKeys') {
        const command = { X: 'erase', Y: 'space', LB: 'shift', Menu: 'done' }[
          key
        ]
        if (command)
          return root.querySelector('[data-key="' + command + '"]').click()
      }
      if (
        key === 'A' &&
        focus.matches('textarea, input[type=text], input:not([type])')
      )
        return typeText(focus)
      if (focus.matches('[data-cell]')) {
        if (key === 'LB') return highlight(byId('paint'))
        if (key === 'RB') return highlight(byId('layout'))
        if (key === 'LT' || key === 'RT') {
          const brush = byId('paint')
          brush.selectedIndex =
            (brush.selectedIndex + brush.length + (key === 'LT' ? -1 : 1)) %
            brush.length
          return
        }
      }
      if (focus.matches('select') && ['Left', 'Right'].includes(key)) {
        focus.selectedIndex =
          (focus.selectedIndex + steps[key] + focus.length) % focus.length
        focus.dispatchEvent(new Event('change', { bubbles: true }))
      } else if (key === 'A' && focus.matches('select')) {
        focus.selectedIndex = (focus.selectedIndex + 1) % focus.length
        focus.dispatchEvent(new Event('change', { bubbles: true }))
      } else if (key === 'A') focus.click()
      else if (focus.id === 'paint' && (key === 'RB' || key === 'Down'))
        highlight(
          byId('editor').querySelector('[data-cell="' + (width + 1) + '"]'),
        )
      else if (key in steps || key === 'LB' || key === 'RB')
        highlight(neighbour(options(root), focus, key))
      return
    }
    if (key in steps) {
      window.scrollTo(0, 0)
      return play(steps[key])
    }
    if (key === 'L3') return byId('minimapToggle').click()
    if (key === 'R3') return byId('returnTown').click()
    const spells = state().hotbar
    if ((key === 'LB' || key === 'RB') && spells.length)
      selected =
        (selected + (key === 'LB' ? -1 : 1) + spells.length) % spells.length
    const action = {
      A: 'Wait',
      X: 'Search',
      Y: 'Flask',
      LT: 'Tonic',
      RT: spells[selected],
    }[key]
    if (action)
      byId('actions')
        .querySelector('[data-action="' + CSS.escape(action) + '"]')
        ?.click()
  }

  const pads = new Map()
  function release() {
    active = undefined
    browsing = false
    lastRoot = undefined
    highlight()
    ribbon.remove()
    document.body.classList.remove('using-pad', 'pad-walking')
  }
  window.addEventListener('pointerup', () => setTimeout(release, 0))
  window.addEventListener('keydown', release)
  window.addEventListener('blur', () => {
    release()
    pads.clear()
  })
  window.addEventListener('gamepaddisconnected', ({ gamepad }) => {
    pads.delete(gamepad.index)
    if (active === gamepad.index) release()
  })
  function poll(now) {
    if (document.hidden || !document.hasFocus()) return
    let devices
    try {
      devices = navigator.getGamepads()
    } catch {
      release()
      clearInterval(timer)
      return
    }
    if (active !== undefined && !devices[active]) release()
    for (const pad of devices) {
      if (!pad?.connected || pad.mapping !== 'standard') continue
      if (!pads.has(pad.index)) pads.set(pad.index, reader())
      const key = pads.get(pad.index)(
        pad,
        now,
        active === pad.index && !!menu(),
      )
      if (key) {
        stopWalking()
        const wake = active !== pad.index
        active = pad.index
        document.body.classList.add('using-pad')
        sync()
        if (!wake) {
          handle(key)
          sync()
        }
      }
      if (active === pad.index) {
        if (lastRoot !== menu() || (focus && !focus.isConnected)) sync()
        const y = pad.axes[3]
        if (Math.abs(y) > 0.3) {
          const scroller =
            dialog() ||
            focus?.closest?.('#hub, .sheet-pane, #pack, #actions') ||
            window
          scroller.scrollBy(0, y * 12)
        }
      }
    }
  }
  const timer = setInterval(() => poll(performance.now()), 16)
}
