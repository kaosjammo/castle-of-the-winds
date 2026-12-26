import { still } from './visuals.mjs?v=7.0'

// The painting stays still. Wind, gravity and the current move the foreground.
export function atmosphere(canvas, act) {
  if (!canvas || still()) return
  const ctx = canvas.getContext('2d')
  const w = (canvas.width = 1120),
    h = (canvas.height = 500)
  const colours = ['#daedff', '#ffb44f', '#ffffff', '#c0ffff', '#ffe699']
  const speeds = [920, -105, 86, -54, -32]
  function create(randomHeight) {
    const z = 0.3 + Math.random()
    return {
      x: Math.random() * (w + 80),
      y: randomHeight ? Math.random() * h : speeds[act] > 0 ? -10 : h + 10,
      z,
      phase: Math.random() * 6.28,
    }
  }
  const dust = Array.from({ length: act === 0 ? 165 : 66 }, () => create(true))
  let last = performance.now()
  function frame(now) {
    if (!canvas.isConnected || !canvas.closest('dialog')?.open) return
    if (still()) {
      ctx.clearRect(0, 0, w, h)
      return
    }
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'screen'
    ctx.strokeStyle = ctx.fillStyle = colours[act]
    for (let i = 0; i < dust.length; i++) {
      const p = dust[i],
        wave = Math.sin(now / 850 + p.phase + p.y / 100)
      p.y += dt * speeds[act] * p.z
      p.x += dt * (act === 0 ? -210 : wave * 38 + (act === 2 ? -25 : 8)) * p.z
      if (p.y < -12 || p.y > h + 12 || p.x < -10) {
        dust[i] = create(false)
        continue
      }
      ctx.globalAlpha = Math.min(
        1,
        (act === 0 ? 0.25 : 0.48 + wave * 0.24) * p.z,
      )
      ctx.beginPath()
      if (!act) {
        ctx.moveTo(p.x, p.y)
        ctx.lineTo(p.x - 5 * p.z, p.y + 23 * p.z)
        ctx.stroke()
      } else {
        ctx.arc(p.x, p.y, p.z * (act === 3 ? 3 : 2), 0, Math.PI * 2)
        if (act === 3) ctx.stroke()
        else ctx.fill()
      }
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
