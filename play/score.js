import { distance } from './adventure.mjs?v=7.0'

const names = {
  harbour: 'The Empty Ships',
  vault: 'Beneath the Vault',
  abyss: 'A City on a Fuse',
  promise: 'Our Eighth Morning',
  lens: 'Who Gets the Morning?',
}
export function score(get) {
  const button = document.getElementById('sound')
  const listen = document.getElementById('listenScore')
  const tracks = new Map()
  let steel
  let enabled = false,
    current = '',
    frame,
    scene
  function select() {
    const s = get()
    if (scene) return scene
    if (s.end) return 'lens'
    if (s.town) return 'harbour'
    if (
      s.foes.some(
        (f) => distance(s.pos, f.pos) <= (current === 'abyss' ? 5 : 3),
      )
    )
      return 'abyss'
    return 'vault'
  }
  function update() {
    const next = enabled && !document.hidden ? select() : ''
    if (current === next) return
    current = next
    cancelAnimationFrame(frame)
    if (next && !tracks.has(next)) {
      const audio = new Audio(next + '.mp3')
      audio.volume = 0
      audio.loop = true
      tracks.set(next, audio)
    }
    if (next)
      tracks
        .get(next)
        .play()
        .catch(() => {
          if (current !== next) return
          enabled = false
          update()
          button.textContent = 'Retry sound'
        })
    button.textContent = enabled ? 'Sound on' : 'Sound off'
    listen.textContent = enabled ? 'Mute music' : 'Play music'
    listen.title = names[next] || 'Enable the soundtrack'
    button.title = names[next] || 'Enable the soundtrack'
    button.setAttribute('aria-pressed', String(enabled))
    const creatorSound = document.querySelector('[data-create="sound"]')
    if (creatorSound) {
      creatorSound.textContent = enabled ? 'Score on' : 'Score off'
      creatorSound.setAttribute('aria-pressed', String(enabled))
      creatorSound.title = names[next] || 'Enable the soundtrack'
    }
    const started = performance.now()
    const mix = Array.from(tracks, ([id, track]) => [
      track,
      track.volume,
      id === next ? (id === 'abyss' ? 0.34 : 0.58) : 0,
    ])
    function fade(now) {
      const t = next ? Math.min(1, (now - started) / 1150) : 1
      for (const [track, from, to] of mix) {
        track.volume = from * (1 - t) + to * t
        if (!to && t === 1) track.pause()
      }
      if (t < 1) frame = requestAnimationFrame(fade)
    }
    fade(started)
  }
  listen.onclick = button.onclick = () => {
    enabled = !enabled
    update()
  }
  document.addEventListener('visibilitychange', update)
  return {
    update,
    on: () => enabled,
    parry() {
      if (!enabled || document.hidden) return
      steel ??= new Audio('parry.mp3')
      steel.volume = 0.22
      steel.currentTime = 0
      steel.play().catch(() => {})
    },
    toggle() {
      enabled = !enabled
      update()
    },
    scene(id) {
      scene = id
      update()
    },
  }
}
