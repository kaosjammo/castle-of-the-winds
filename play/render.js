import { marker } from './errands.mjs?v=6.6'
import { view, distance } from './adventure.mjs?v=6.6'
export const sheet = new Image()
sheet.src = 'beasts.png'
import { width, chapter } from './world.mjs?v=6.6'
import { monsters, item } from './game.mjs?v=6.6'
const gear = new Image()
gear.src = 'items.png'
const atlas = new Image(),
  stone = new Image(),
  portraitsImg = new Image()
atlas.src = 'atlas.png'
stone.src = 'stone.png'
portraitsImg.src = 'portraits.png'
export const ready = Promise.all([
  gear.decode(),
  sheet.decode(),
  atlas.decode(),
  stone.decode(),
  portraitsImg.decode().catch(() => {}),
])
const size = 80
const x = (i) => (i % width) * size,
  y = (i) => Math.floor(i / width) * size
export function sprite(ctx, id, left, top, w, h = w, image = atlas) {
  if (id >= 16) {
    image = sheet
    id -= 16
  }
  const u = (id % 4) * 313.5,
    v = Math.floor(id / 4) * 313.5
  ctx.drawImage(image, u + 2, v + 2, 309, 309, left, top, w, h)
}
function glow(ctx, i, r, colour) {
  const a = x(i) + 40,
    b = y(i) + 32
  const g = ctx.createRadialGradient(a, b, 0, a, b, r)
  g.addColorStop(0, colour)
  g.addColorStop(1, 'transparent')
  ctx.fillStyle = g
  ctx.fillRect(a - r, b - r, r * 2, r * 2)
}
export function draw(ctx, s, dx = 0, dy = 0) {
  cancelAnimationFrame(animation)
  const map = s.map,
    lights = []
  ctx.save()
  ctx.imageSmoothingQuality = 'high'
  for (let i = 0; i < map.length; i++) {
    const a = x(i),
      b = y(i),
      u = ((i * 7) % 4) * 156,
      v = (((i * 13) % 7) % 4) * 156
    if (map[i] === '#') {
      if (
        ![
          -width,
          width,
          1,
          -1,
          -width - 1,
          -width + 1,
          width - 1,
          width + 1,
        ].some((d) => map[i + d] && map[i + d] !== '#')
      ) {
        ctx.fillStyle = '#050608'
        ctx.fillRect(a, b, 80, 80)
        continue
      }
      const face = map[i + width] && map[i + width] !== '#'
      ctx.drawImage(stone, 630 + u, 630 + v, 153, 153, a, b, 80, 80)
      ctx.fillStyle = '#030406ca'
      ctx.fillRect(a, b, 80, 80)
      if (face) {
        ctx.drawImage(
          stone,
          (i % 3) * 207,
          630 + (i % 2) * 300,
          207,
          273,
          a,
          b + 11,
          80,
          69,
        )
        ctx.fillStyle = '#0008'
        ctx.fillRect(a, b + 11, 80, 69)
        ctx.fillStyle = '#9a886d'
        ctx.fillRect(a, b + 10, 80, 2)
        if (i % 4 === 2 || i === 4) lights.push(i)
      }
    } else {
      ctx.drawImage(
        stone,
        u + ((i * 11) % 9 < 4 ? 627 : 0),
        v,
        156,
        156,
        a,
        b,
        80,
        80,
      )
      for (const [d, dx, dy] of [
        [-width, 0, 1],
        [width, 0, -1],
        [1, -1, 0],
        [-1, 1, 0],
      ]) {
        if (map[i + d] !== '#') continue
        const g = ctx.createLinearGradient(
          a + 40 - 40 * dx,
          b + 40 - 40 * dy,
          a + 40,
          b + 40,
        )
        g.addColorStop(0, '#000b')
        g.addColorStop(1, 'transparent')
        ctx.fillStyle = g
        ctx.fillRect(a, b, 80, 80)
      }
      if (i % 13 === 5 && map[i] === '.') sprite(ctx, 11, a + 7, b + 24, 46)
    }
  }
  ctx.fillStyle = ['#0609126b', '#0a365c72', '#5c160f62'][chapter(s)]
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.globalCompositeOperation = 'screen'
  for (const i of lights) glow(ctx, i, 205, '#ff871cb0')
  glow(ctx, s.pos, 252, '#e3ae623f')
  ctx.globalCompositeOperation = 'source-over'
  for (const i of lights) sprite(ctx, 8, x(i) + 15, y(i) + 3, 50, 76)
  function piece(i, id, scale, image = atlas) {
    const w = 80 * scale
    ctx.save()
    ctx.shadowColor = 'black'
    ctx.shadowBlur = 7
    ctx.shadowOffsetY = 5
    sprite(ctx, id, x(i) + 40 - w / 2, y(i) + 76 - w, w, w, image)
    ctx.restore()
  }
  const visible = view(s)
  const seen = new Set([...s.seen, ...s.charted])
  for (const [key, kind] of Object.entries(s.terrain)) {
    const i = Number(key)
    if (kind === 'cache' && !s.charted.includes(i)) continue
    const [colour, symbol] = {
      water: ['#23729d', '≈'],
      oil: ['#1a161a', '●'],
      ice: ['#71b3d9', '❄'],
      lava: ['#b6390c', '≈'],
      plate: ['#72634d', '◇'],
      cache: ['#907737', '✧'],
      vault: ['#765329', '⚿'],
      lever: ['#645139', '⚒'],
      rubble: ['#484444', '▲'],
    }[kind]
    ctx.fillStyle = colour
    ctx.fillRect(x(i) + 5, y(i) + 5, 70, 70)
    ctx.font = 'bold 44px Georgia'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ecd5a1'
    ctx.fillText(symbol, x(i) + 40, y(i) + 55)
  }
  for (const key of Object.keys(s.glyphs)) glow(ctx, +key, 64, '#fb621aff')
  for (const i of s.traps) {
    ctx.fillStyle = '#c26947'
    for (let k = 0; k < 3; k++) {
      ctx.beginPath()
      ctx.moveTo(x(i) + 13 + k * 18, y(i) + 55)
      ctx.lineTo(x(i) + 22 + k * 18, y(i) + 23)
      ctx.lineTo(x(i) + 29 + k * 18, y(i) + 55)
      ctx.fill()
    }
  }
  const exit = map.indexOf('>')
  if (!s.remaining) glow(ctx, exit, 110, '#ffd767a8')
  piece(exit, s.depth === 11 ? 8 : 9, 1)
  for (const [key, name] of Object.entries(s.loot)) {
    const i = Number(key)
    if (name === 'Survivor') {
      glow(ctx, i, 100, '#38adffb0')
      ctx.save()
      ctx.filter = 'hue-rotate(180deg)'
      piece(i, 8, 0.9)
      ctx.restore()
    } else if (name === 'Ember') {
      glow(ctx, i, 84, '#fc8f2288')
      piece(i, 10, 0.7)
    } else if (map[i] === 'C') piece(i, 7, 0.83)
    else
      piece(
        i,
        item(s, name)?.[3] ?? (name === 'Mana tonic' ? 13 : 14),
        0.55,
        gear,
      )
  }
  for (const f of s.foes) {
    if (!visible.has(f.pos)) continue
    const [, id] = monsters[f.type]
    if (
      id === 20 &&
      !f.mark &&
      !s.effects.sight &&
      distance(s.pos, f.pos) > 1
    ) {
      piece(f.pos, 7, 0.85)
      continue
    }
    ctx.save()
    if (id >= 16)
      ctx.filter = [
        'none',
        'hue-rotate(55deg)',
        'hue-rotate(180deg)',
        'grayscale(90%)',
        'sepia(70%)',
      ][monsters[f.type][6]]
    if (f.mark) {
      glow(ctx, f.pos, 94, '#fb922277')
      ctx.strokeStyle = '#ffca54'
      ctx.lineWidth = 4
      ctx.strokeRect(x(f.pos) + 2, y(f.pos) + 2, 76, 76)
    }
    piece(f.pos, id, f.mark ? 1.12 : id === 1 ? 0.76 : id === 6 ? 1.18 : 0.98)
    ctx.restore()
    ctx.fillStyle = '#100907'
    ctx.fillRect(x(f.pos) + 10, y(f.pos) + 72, 60, 8)
    ctx.fillStyle = f.ice ? '#88eaff' : '#df5543'
    ctx.fillRect(x(f.pos) + 12, y(f.pos) + 74, (56 * f.hp) / f.max, 4)
  }
  for (let i = 0; i < map.length; i++)
    if (!visible.has(i)) {
      ctx.fillStyle = seen.has(i) ? '#03061195' : '#050608'
      ctx.fillRect(x(i), y(i), 80, 80)
    }
  const clue = marker(s)
  if (clue >= 0) {
    const u = x(clue) + 40,
      v = y(clue) + 40
    ctx.save()
    ctx.translate(u, v)
    ctx.rotate(Math.PI / 4)
    ctx.lineWidth = 4
    ctx.strokeStyle = '#ffe09a'
    ctx.shadowColor = '#ed9210'
    ctx.shadowBlur = 14
    ctx.strokeRect(-23, -23, 46, 46)
    ctx.restore()
  }
  ctx.strokeStyle = s.ward ? '#a7deff' : '#f6d17b'
  ctx.lineWidth = 2
  ctx.strokeRect(x(s.pos) + 1, y(s.pos) + 1, 78, 78)
  ctx.translate(dx, dy)
  piece(s.pos, 0, 1.06)
  ctx.restore()
}

let animation
export function impact(ctx, s, spell, points) {
  const colour =
    {
      'Fire bolt': '#ff7225',
      Hoarfrost: '#77ceff',
      Mend: '#5bffaf',
      Ward: '#b99aff',
      'Chain lightning': '#abacff',
      Leech: '#c73461',
      Purify: '#ffdb9c',
      'Stone skin': '#c6b687',
      Sunburst: '#ffc735',
      'Second wind': '#7ce6c9',
    }[spell] ?? '#d3bef7'
  const start = performance.now(),
    turn = s.turn
  cancelAnimationFrame(animation)
  function frame(now) {
    if (s.turn !== turn) return
    const t = Math.min(1, (now - start) / 350)
    draw(ctx, s)
    if (t >= 1) return
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.globalAlpha = 1 - t
    for (const p of points) {
      glow(ctx, p, 60 + t * 85, colour)
      ctx.strokeStyle = colour
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.arc(x(p) + 40, y(p) + 40, 8 + t * 52, 0, 2 * Math.PI)
      ctx.stroke()
    }
    ctx.restore()
    animation = requestAnimationFrame(frame)
  }
  animation = requestAnimationFrame(frame)
}

// Interpolate only the displayed step. A new action immediately owns the canvas.
export function motion(ctx, s, from, damage, hits) {
  const start = performance.now(),
    turn = s.turn
  const walk = from !== s.pos && distance(from, s.pos) === 1
  if (!walk && !hits.length && !damage) return
  const duration = hits.length || damage ? 410 : 120
  function frame(now) {
    if (turn !== s.turn) return
    const t = Math.min(1, (now - start) / duration)
    if (t === 1) {
      draw(ctx, s)
      return
    }
    const step = walk ? (1 - Math.min(1, (now - start) / 120)) ** 2 : 0
    draw(ctx, s, (x(from) - x(s.pos)) * step, (y(from) - y(s.pos)) * step)
    ctx.save()
    ctx.globalAlpha = Math.min(1, 2 - 2 * t)
    ctx.textAlign = 'center'
    ctx.font = 'bold 36px Georgia'
    ctx.lineWidth = 5
    ctx.strokeStyle = '#180e0a'
    for (const [pos, amount] of damage > 0
      ? [...hits, [s.pos, damage]]
      : hits) {
      const u = x(pos) + 40,
        v = y(pos) + 39
      const tone = pos === s.pos ? '#ff7766' : '#ffda89'
      ctx.fillStyle = tone
      ctx.strokeText('−' + amount, u, v - 46 * t)
      ctx.fillText('−' + amount, u, v - 46 * t)
      ctx.save()
      ctx.strokeStyle = tone
      ctx.globalCompositeOperation = 'screen'
      ctx.beginPath()
      ctx.arc(u, v, 38 + 14 * t, -2 + t * 3, -0.6 + t * 3)
      ctx.stroke()
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4,
          r = t * (66 + i * 5)
        ctx.fillRect(
          u + r * Math.cos(a),
          v + r * Math.sin(a) + 80 * t * t,
          4,
          4,
        )
      }
      ctx.restore()
    }
    ctx.restore()
    animation = requestAnimationFrame(frame)
  }
  animation = requestAnimationFrame(frame)
}
