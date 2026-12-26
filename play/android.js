// Capacitor injects native plugins before the game's module graph runs.
// Browser and desktop builds never need to install the Android SDK.
const profile = () => globalThis.Capacitor?.Plugins?.BeaconGames
const submitted = new Set()

export function androidProgress(s) {
  const games = profile()
  if (!games || s.custom) return
  const won = s.end && s.hp > 0 && s.turn > 0 && s.depth >= 11
  const earned = {
    FIRST_KILL: s.kills > 0,
    HIGH_TOR: s.depth >= 4,
    STORMGATE: s.depth >= 8,
    LIGHT_THE_BEACON: won,
    DAILY_VICTORY: won && s.daily === new Date().toISOString().slice(0, 10),
  }
  for (const [name, reached] of Object.entries(earned)) {
    if (!reached || submitted.has(name)) continue
    submitted.add(name)
    games.unlock({ name }).catch(() => {
      // Back off if Play Games is offline or the player has no profile.
      setTimeout(() => submitted.delete(name), 60000)
    })
  }
}

export function androidLifecycle(pause) {
  if (!globalThis.Capacitor?.Plugins?.Beacon) return
  window.addEventListener('beaconpause', pause)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  window.handleBeaconBack = () => {
    const panel =
      document.activeElement?.closest('dialog[open]') ||
      document.querySelector('.pad-prompt[open]') ||
      document.querySelector('dialog[open]')
    if (panel) {
      if (panel.requestClose) panel.requestClose()
      else panel.close()
      return true
    }
    if (document.querySelector('#sheet.is-open, #topNav.is-open')) {
      document.getElementById('drawerScrim').click()
      return true
    }
    pause()
    return false
  }
  const style = document.createElement('style')
  style.textContent = `
    .power-save *, .power-save *::before, .power-save *::after {
      animation: none !important;
      transition: none !important;
    }`
  document.head.append(style)
  const controls = document.createElement('div')
  controls.className = 'options'
  document.querySelector('#helpBook .dlg-head').after(controls)
  const power = document.createElement('button')
  power.type = 'button'
  controls.append(power)
  const update = (enabled) => {
    document.documentElement.classList.toggle('power-save', enabled)
    power.setAttribute('aria-pressed', String(enabled))
    power.textContent = enabled ? 'Battery saver on' : 'Battery saver off'
  }
  const key = 'last-beacon-power-save'
  let initial = false
  try {
    initial = localStorage.getItem(key) === 'true'
  } catch {}
  update(initial)
  power.onclick = () => {
    const enabled = power.getAttribute('aria-pressed') !== 'true'
    update(enabled)
    try {
      localStorage.setItem(key, String(enabled))
    } catch {}
  }
  const games = profile()
  if (!games) return
  const achievements = document.createElement('button')
  achievements.type = 'button'
  achievements.textContent = 'Google Play achievements'
  const status = document.createElement('small')
  status.setAttribute('role', 'status')
  controls.append(achievements, status)
  achievements.onclick = async () => {
    status.textContent = ''
    achievements.disabled = true
    try {
      await games.show()
      submitted.clear()
      pause()
    } catch {
      status.textContent = 'Play Games unavailable. Check your connection and profile.'
    } finally {
      achievements.disabled = false
    }
  }
}
