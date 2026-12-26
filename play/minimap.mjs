import { finalBeacon } from './visuals.mjs?v=7.0'
import { width, height } from './world.mjs?v=7.0'
import { view, distance } from './adventure.mjs?v=7.0'
import { monsters } from './game.mjs?v=7.0'
import { marker } from './errands.mjs?v=7.0'

const terrainColours = {
  water: '#2b7da8',
  oil: '#211b23',
  ice: '#76bde0',
  lava: '#c94516',
  plate: '#6f5f4b',
  cache: '#b59442',
  vault: '#966931',
  lever: '#7e6a50',
  rubble: '#575251',
}

export function isDisguisedMimic(s, f) {
  return (
    monsters[f.type]?.[1] === 20 &&
    !f.mark &&
    !f.pursuer &&
    !f.rivalName &&
    f.raid == null &&
    f.captor == null &&
    !f.omen &&
    !s.effects?.sight &&
    distance(s.pos, f.pos) > 1
  )
}

export function minimapCellFromPoint(x, y, rectWidth, rectHeight) {
  if (
    !(rectWidth > 0) ||
    !(rectHeight > 0) ||
    x < 0 ||
    y < 0 ||
    x >= rectWidth ||
    y >= rectHeight
  )
    return -1
  const col = Math.min(width - 1, Math.floor((x * width) / rectWidth))
  const row = Math.min(height - 1, Math.floor((y * height) / rectHeight))
  return col + row * width
}

export function viewportFraction(
  scrollLeft,
  scrollTop,
  viewWidth,
  viewHeight,
  mapWidth,
  mapHeight,
) {
  if (
    !(mapWidth > 0) ||
    !(mapHeight > 0) ||
    !(viewWidth > 0) ||
    !(viewHeight > 0)
  )
    return null
  if (mapWidth <= viewWidth + 1 && mapHeight <= viewHeight + 1) return null
  const x = Math.max(0, Math.min(1, scrollLeft / mapWidth))
  const y = Math.max(0, Math.min(1, scrollTop / mapHeight))
  const w = Math.max(0, Math.min(1 - x, viewWidth / mapWidth))
  const h = Math.max(0, Math.min(1 - y, viewHeight / mapHeight))
  return { x, y, w, h }
}

export function minimapSnapshot(s) {
  const map = s?.map || ''
  const visible = map ? view(s) : new Set()
  const charted = new Set(s?.charted ?? [])
  const seen = new Set([...(s?.seen ?? []), ...charted, ...visible])
  const traps = new Set(s?.traps ?? [])
  const foesByPos = new Map()
  for (const f of s?.foes ?? []) {
    if (visible.has(f.pos)) foesByPos.set(f.pos, f)
  }
  const exit = map.indexOf('>')
  const entrance = map.indexOf('@')
  const clue = map ? marker(s) : -1
  const cells = new Array(width * height)
  let explored = 0,
    total = 0

  for (let i = 0; i < width * height; i++) {
    const ch = map[i] ?? '#'
    const isWall = ch === '#'
    if (!isWall) {
      total++
      if (seen.has(i)) explored++
    }
    const visibility = visible.has(i)
      ? 'visible'
      : seen.has(i)
        ? 'seen'
        : 'unexplored'
    if (visibility === 'unexplored') {
      cells[i] = {
        kind: 'unexplored',
        visibility,
        terrain: null,
        trap: false,
        glyph: false,
        exit: false,
        entrance: false,
        loot: null,
        foe: null,
        hero: i === s?.pos,
      }
      continue
    }
    const rawTerrain = s?.terrain?.[i]
    const terrain =
      rawTerrain && (rawTerrain !== 'cache' || charted.has(i))
        ? rawTerrain
        : null
    const f = foesByPos.get(i)
    const disguised = f ? isDisguisedMimic(s, f) : false
    const foe =
      f && !disguised ? { mark: Boolean(f.mark), ice: Boolean(f.ice) } : null
    const rawLoot = s?.loot?.[i]
    const loot =
      rawLoot === 'Ember'
        ? 'ember'
        : rawLoot === 'Survivor'
          ? 'survivor'
          : rawLoot
            ? 'item'
            : disguised
              ? 'item'
              : null

    cells[i] = {
      kind: isWall ? 'wall' : 'floor',
      visibility,
      terrain,
      trap: traps.has(i),
      glyph: Boolean(s?.glyphs && Object.hasOwn(s.glyphs, i)),
      exit: i === exit,
      entrance: i === entrance,
      loot,
      foe,
      hero: i === s?.pos,
    }
  }

  return {
    width,
    height,
    explored,
    total,
    percent: total ? Math.round((explored / total) * 100) : 0,
    clue,
    exitUnlocked: s?.remaining === 0,
    finalBeacon: !!s && finalBeacon(s),
    ward: Boolean(s?.ward),
    cells,
  }
}

export function drawMinimap(ctx, s, options = {}) {
  const snap = options.snapshot ?? minimapSnapshot(s)
  const hover = options.hover ?? -1
  const viewport = options.viewport ?? null
  const cw = ctx.canvas.width,
    ch = ctx.canvas.height
  const tx = cw / width,
    ty = ch / height

  ctx.save()
  ctx.fillStyle = '#090907'
  ctx.fillRect(0, 0, cw, ch)

  const { cells } = snap

  // Pass 1: Walls, floors, bevels, terrain
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i]
    if (c.kind === 'unexplored') continue
    const col = i % width,
      row = Math.floor(i / width)
    const px = col * tx,
      py = row * ty

    if (c.kind === 'wall') {
      ctx.fillStyle = c.visibility === 'visible' ? '#302920' : '#201c17'
      ctx.fillRect(px, py, tx, ty)
      const edge = c.visibility === 'visible' ? '#584b39' : '#3a3228'
      ctx.fillStyle = edge
      if (row > 0 && cells[i - width]?.kind === 'floor')
        ctx.fillRect(px, py, tx, 2)
      if (row < height - 1 && cells[i + width]?.kind === 'floor')
        ctx.fillRect(px, py + ty - 2, tx, 2)
      if (col > 0 && cells[i - 1]?.kind === 'floor') ctx.fillRect(px, py, 2, ty)
      if (col < width - 1 && cells[i + 1]?.kind === 'floor')
        ctx.fillRect(px + tx - 2, py, 2, ty)
      continue
    }

    ctx.fillStyle = c.visibility === 'visible' ? '#665945' : '#3c352b'
    ctx.fillRect(px, py, tx, ty)
    if (c.visibility === 'visible') {
      ctx.strokeStyle = 'rgba(10, 9, 7, 0.22)'
      ctx.lineWidth = 1
      ctx.strokeRect(px + 0.5, py + 0.5, tx - 1, ty - 1)
    }

    if (c.terrain && terrainColours[c.terrain]) {
      ctx.save()
      ctx.globalAlpha = c.visibility === 'visible' ? 0.95 : 0.68
      ctx.fillStyle = terrainColours[c.terrain]
      ctx.fillRect(px + 2, py + 2, tx - 4, ty - 4)
      if (c.terrain === 'oil') {
        ctx.strokeStyle = '#534556'
        ctx.lineWidth = 1
        ctx.strokeRect(px + 2.5, py + 2.5, tx - 5, ty - 5)
      }
      ctx.restore()
    }
  }

  // Pass 2: Static markers (glyphs, traps, entrance, exit, loot)
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i]
    if (c.kind !== 'floor') continue
    const col = i % width,
      row = Math.floor(i / width)
    const cx = (col + 0.5) * tx,
      cy = (row + 0.5) * ty
    const dim = c.visibility !== 'visible'

    if (c.glyph) {
      ctx.save()
      ctx.globalAlpha = dim ? 0.65 : 1
      ctx.strokeStyle = '#fb621a'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(cx, cy, Math.min(tx, ty) * 0.34, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }

    if (c.trap) {
      ctx.save()
      ctx.globalAlpha = dim ? 0.72 : 1
      ctx.fillStyle = '#d46b46'
      ctx.beginPath()
      ctx.moveTo(cx, cy - ty * 0.28)
      ctx.lineTo(cx + tx * 0.28, cy + ty * 0.26)
      ctx.lineTo(cx - tx * 0.28, cy + ty * 0.26)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

    if (c.entrance && !c.hero && !c.exit) {
      ctx.save()
      ctx.globalAlpha = dim ? 0.6 : 0.85
      ctx.strokeStyle = '#a89f8d'
      ctx.lineWidth = 1.5
      ctx.strokeRect(col * tx + 4.5, row * ty + 4.5, tx - 9, ty - 9)
      ctx.restore()
    }

    if (c.exit) {
      ctx.save()
      if (snap.exitUnlocked) {
        const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, tx * 0.85)
        glow.addColorStop(0, 'rgba(255, 224, 125, 0.65)')
        glow.addColorStop(1, 'rgba(255, 224, 125, 0)')
        ctx.fillStyle = glow
        ctx.fillRect(cx - tx, cy - ty, tx * 2, ty * 2)
      }
      ctx.globalAlpha = dim && !snap.exitUnlocked ? 0.78 : 1
      ctx.fillStyle = '#120e09'
      ctx.fillRect(col * tx + 2, row * ty + 2, tx - 4, ty - 4)
      ctx.fillStyle = snap.exitUnlocked ? '#ffe282' : '#c09c56'
      if (snap.finalBeacon) {
        ctx.beginPath()
        ctx.moveTo(cx, row * ty + 3)
        ctx.lineTo(col * tx + tx - 4, cy + 1)
        ctx.lineTo(cx, row * ty + ty - 3)
        ctx.lineTo(col * tx + 4, cy + 1)
        ctx.closePath()
        ctx.fill()
      } else {
        // Ascending miniature staircase glyph
        const x0 = col * tx + 4,
          y0 = row * ty + 4,
          sw = tx - 8,
          sh = ty - 8
        ctx.fillRect(x0, y0 + sh * 0.68, sw, sh * 0.32)
        ctx.fillRect(x0 + sw * 0.33, y0 + sh * 0.34, sw * 0.67, sh * 0.34)
        ctx.fillRect(x0 + sw * 0.66, y0, sw * 0.34, sh * 0.34)
      }
      ctx.restore()
    }

    if (c.loot) {
      ctx.save()
      ctx.globalAlpha = dim ? 0.76 : 1
      if (c.loot === 'ember') {
        ctx.fillStyle = '#ff922e'
        ctx.strokeStyle = '#140c06'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(cx, cy - ty * 0.33)
        ctx.lineTo(cx + tx * 0.33, cy)
        ctx.lineTo(cx, cy + ty * 0.33)
        ctx.lineTo(cx - tx * 0.33, cy)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
      } else if (c.loot === 'survivor') {
        ctx.fillStyle = '#48c6ff'
        ctx.strokeStyle = '#09141c'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(cx, cy, Math.min(tx, ty) * 0.31, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      } else {
        ctx.fillStyle = '#e5c167'
        ctx.strokeStyle = '#14100a'
        ctx.lineWidth = 1.5
        const r = Math.min(tx, ty) * 0.24
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
        ctx.strokeRect(cx - r, cy - r, r * 2, r * 2)
      }
      ctx.restore()
    }
  }

  // Pass 3: Visible foes
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i]
    if (!c.foe) continue
    const col = i % width,
      row = Math.floor(i / width)
    const cx = (col + 0.5) * tx,
      cy = (row + 0.5) * ty
    const r = Math.min(tx, ty) * (c.foe.mark ? 0.36 : 0.29)

    ctx.save()
    if (c.foe.mark) {
      ctx.strokeStyle = '#ffd25a'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(cx, cy, r + 2.5, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.fillStyle = c.foe.ice ? '#80dff8' : '#e84d3d'
    ctx.strokeStyle = '#160a08'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  // Pass 4: Tracked favour diamond (visible through fog, matching render.js)
  if (snap.clue >= 0 && snap.clue < cells.length) {
    const col = snap.clue % width,
      row = Math.floor(snap.clue / width)
    const cx = (col + 0.5) * tx,
      cy = (row + 0.5) * ty
    const r = Math.min(tx, ty) * 0.34
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(Math.PI / 4)
    ctx.strokeStyle = '#ffe09a'
    ctx.lineWidth = 2
    ctx.shadowColor = '#ed9210'
    ctx.shadowBlur = 6
    ctx.strokeRect(-r, -r, r * 2, r * 2)
    ctx.restore()
  }

  // Pass 5: Hero position
  if (s?.pos >= 0 && s.pos < cells.length) {
    const col = s.pos % width,
      row = Math.floor(s.pos / width)
    const cx = (col + 0.5) * tx,
      cy = (row + 0.5) * ty
    const r = Math.min(tx, ty) * 0.34
    ctx.save()
    ctx.strokeStyle = snap.ward ? '#9ad8ff' : '#f6d17b'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, r + 2.5, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#fff5d6'
    ctx.strokeStyle = '#120e08'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  // Pass 6: Hovered tile highlight
  if (hover >= 0 && hover < cells.length) {
    const col = hover % width,
      row = Math.floor(hover / width)
    ctx.strokeStyle =
      cells[hover].visibility === 'unexplored'
        ? 'rgba(184, 174, 157, 0.35)'
        : '#ffda8a'
    ctx.lineWidth = 2
    ctx.strokeRect(col * tx + 1, row * ty + 1, tx - 2, ty - 2)
  }

  // Pass 7: Zoomed viewport indicator
  if (viewport) {
    ctx.save()
    ctx.strokeStyle = 'rgba(255, 224, 154, 0.9)'
    ctx.lineWidth = 2
    ctx.strokeRect(
      viewport.x * cw + 1,
      viewport.y * ch + 1,
      Math.max(4, viewport.w * cw - 2),
      Math.max(4, viewport.h * ch - 2),
    )
    ctx.restore()
  }

  ctx.restore()
  return snap
}
