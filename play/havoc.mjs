// The dungeon only advances when the hero spends a turn. Its own random
// stream keeps a restored ambush identical without altering combat rolls.
import { width, height, dirs } from './world.mjs?v=7.0'
import { magic } from './codex.mjs?v=7.0'

const active = (s) => !!(s.voyage || s.mode === 'Mayhem') && s.havoc
const distance = (a, b) =>
  Math.abs((a % width) - (b % width)) +
  Math.abs(Math.floor(a / width) - Math.floor(b / width))
const adjacent = (p) => dirs.map((d) => p + d)
const open = (s, p) => !!s.map[p] && s.map[p] !== '#'
const elements = ['fire', 'steam', 'shock', 'fracture']
const mutations = ['Iron', 'Leech', 'Cinder']
const factions = ['Ash', 'Tide']
const wettable = (tile) =>
  !tile || ['oil', 'water', 'lava', 'ice'].includes(tile)
function roll(h, n) {
  h.seed = (Math.imul(h.seed, 1664525) + 1013904223) >>> 0
  return Math.floor((h.seed / 4294967296) * n)
}
function choose(h, list) {
  return list[roll(h, list.length)]
}
function spawn(s, type, pos, api) {
  if (pos == null || s.foes.length >= 40) return false
  const hp = api.monsters[type][2] + 2 * s.depth + 6 * s.cycle
  s.foes.push({ type, pos, hp, max: hp, hits: 0, ice: 0 })
  return true
}
function vacant(s, p) {
  return (
    open(s, p) &&
    p !== s.pos &&
    s.map[p] !== '>' &&
    !s.loot[p] &&
    !s.foes.some((f) => f.pos === p)
  )
}
function call(s, api, type, near, radius) {
  const cells = [...s.map].flatMap((_, p) =>
    distance(near, p) <= radius && distance(s.pos, p) >= 2 && vacant(s, p)
      ? [p]
      : [],
  )
  return spawn(s, type, choose(s.havoc, cells), api)
}

export function onFloor(s, api) {
  if (!s.voyage && s.mode !== 'Mayhem') {
    s.havoc = false
    return
  }
  const h = (s.havoc = {
    seed: (s.world ^ Math.imul(7919, s.voyage?.floor ?? s.depth + 1)) >>> 0,
    turns: 0,
    noise: 0,
    calls: 2,
    eggs: 3,
    trial: 0,
    casts: 0,
    bleeding: 0,
    dread: 0,
    possession: 0,
    nest: null,
    bell: null,
    barrels: [],
    fire: {},
    steam: {},
    shock: {},
    fracture: {},
  })
  const floor = [...s.map].flatMap((tile, p) =>
    tile === '.' &&
    distance(s.pos, p) >= 4 &&
    vacant(s, p) &&
    !s.terrain[p] &&
    !s.traps.includes(p)
      ? [p]
      : [],
  )
  const take = () => floor.splice(roll(h, floor.length), 1)[0] ?? null
  const mayhem = s.mode === 'Mayhem'
  const count = s.foes.length
  if (mayhem) {
    for (let i = 0; i < 2 * count && floor.length; i++) {
      const f = s.foes[i % count]
      const type =
        f.mark || f.ghost || f.pursuer || f.rivalName
          ? choose(h, ['s', 'r', 'a'])
          : f.type
      spawn(s, type, take(), api)
    }
  }
  let rank = 0
  for (const f of s.foes) {
    if (f.mark || f.ghost || f.inherited || f.rivalName || f.pursuer) continue
    f.faction = factions[rank % 2]
    if (++rank % (mayhem ? 4 : 7) === 0) {
      f.elite = choose(h, mutations)
      f.hp = f.max = f.max + Math.ceil(f.max / 4)
    }
  }
  h.nest = take()
  h.bell = take()
  // Powder stores are deliberately clustered. A single spark can burn
  // along an oil trail into the second barrel.
  const barrel = take()
  if (barrel !== null) {
    h.barrels.push(barrel)
    let last = barrel
    for (const step of ['oil', 'oil', 'barrel']) {
      const p = choose(
        h,
        adjacent(last).filter((q) => floor.includes(q)),
      )
      if (p == null) break
      floor.splice(floor.indexOf(p), 1)
      if (step === 'oil') s.terrain[p] = 'oil'
      else h.barrels.push(p)
      last = p
    }
  }
  const pool = take()
  if (pool !== null)
    for (const p of [pool, ...adjacent(pool).filter((q) => floor.includes(q))])
      s.terrain[p] = 'water'
}

const hints = {
  barrel: 'Powder barrel. Fire blasts nearby stone and creatures.',
  nest: 'Brood nest. Stamp it out from the next tile or burn it.',
  bell: 'Ring for a six-turn siege. Survive for gold, ore and medicine.',
  fire: 'Flames spread to oil, nests and powder. Flood to raise steam.',
  steam: 'Steam blinds enemies standing here.',
  shock: 'Charged water stuns enemies and shocks anyone in it.',
  fracture: 'Fracture. Move before the ground gives way.',
}
export function hazards(s) {
  const h = active(s)
  if (!h) return []
  const result = []
  const add = (pos, kind) => {
    if (pos !== null) result.push({ pos, kind, description: hints[kind] })
  }
  add(h.nest, 'nest')
  add(h.bell, 'bell')
  for (const p of h.barrels) add(p, 'barrel')
  for (const kind of elements)
    for (const key of Object.keys(h[kind])) add(+key, kind)
  return result
}

export function warning(s) {
  const h = active(s)
  if (!h || s.town || s.end) return ''
  const lines = []
  if (h.fracture[s.pos]) lines.push('Move off the fracture!')
  if (h.shock[s.pos]) lines.push('Charged water')
  if (h.fire[s.pos]) lines.push('Burning ground')
  if (h.bleeding) lines.push('Bleeding ' + h.bleeding)
  if (h.possession) lines.push('Possessed ' + h.possession)
  else if (h.dread) lines.push('Dread ' + h.dread + '/3')
  if (h.trial)
    lines.push('Hold for ' + h.trial + (h.trial === 1 ? ' turn' : ' turns'))
  if (h.calls && h.noise >= 4) lines.push('Noise ' + h.noise + '/8')
  if (h.nest !== null && distance(s.pos, h.nest) <= 1)
    lines.push('Nest within reach')
  if (h.bell !== null && distance(s.pos, h.bell) <= 1)
    lines.push('Siege bell within reach')
  if (s.mode === 'Mayhem' && h.casts === 2) lines.push('Next spell unstable')
  return lines.join(' · ')
}

function flood(s, centre) {
  const h = s.havoc
  for (const p of [centre, ...adjacent(centre)]) {
    if (!open(s, p) || !wettable(s.terrain[p])) continue
    if (h.fire[p] || s.terrain[p] === 'lava') {
      delete h.fire[p]
      h.steam[p] = 3
    }
    s.terrain[p] = 'water'
  }
}
function ignite(s, p) {
  const h = s.havoc
  if (['ice', 'water'].includes(s.terrain[p])) {
    h.steam[p] = 3
    delete s.terrain[p]
    delete h.shock[p]
  } else {
    if (s.terrain[p] === 'oil') delete s.terrain[p]
    h.fire[p] = 3
  }
}
function charge(s, start) {
  const pool = new Set([start])
  for (const p of pool) {
    s.havoc.shock[p] = 2
    for (const q of adjacent(p)) if (s.terrain[q] === 'water') pool.add(q)
  }
}

// Resolve secondary damage on the turn boundary, after the spell has
// finished iterating its target list. This prevents double kills and drops.
export function onCast(s, spell, api) {
  const h = active(s)
  if (!h) return
  const kind = magic[spell]?.kind
  h.noise = Math.min(8, h.noise + 3)
  if (
    kind === 'cure' ||
    magic[spell]?.rider?.kind === 'cure' ||
    spell === 'Purify'
  ) {
    h.bleeding = h.dread = h.possession = 0
  } else if (kind === 'heal' || spell === 'Mend') h.bleeding = 0
  const fire = kind === 'fire' || spell === 'Fire bolt'
  const frost = kind === 'frost' || spell === 'Hoarfrost'
  const lightning = spell === 'Chain lightning' || spell === 'Thunderhead'
  if (fire || frost || lightning) {
    const target = api.targets(s, magic[spell]?.range || 5)[0]?.pos
    for (let p = 0; p < s.map.length; p++) {
      if (!open(s, p) || (distance(p, s.pos) > 3 && p !== target)) continue
      const tile = s.terrain[p]
      if (
        fire &&
        (p === target ||
          tile === 'oil' ||
          h.barrels.includes(p) ||
          p === h.nest)
      )
        ignite(s, p)
      if (frost) {
        delete h.fire[p]
        delete h.shock[p]
        if (tile === 'water' || tile === 'lava' || h.steam[p]) {
          delete h.steam[p]
          s.terrain[p] = 'ice'
        }
      }
      if (lightning && tile === 'water' && !h.shock[p]) charge(s, p)
    }
  }
  if (s.mode !== 'Mayhem') return
  // Recasting a maintained spell can extend its life. This is applied
  // after the base spell resets the timer, in onTurn.
  const buff = { Ward: 'ward', 'Stone skin': 'stone' }[spell]
  if (buff && s[buff]) h[buff] = Math.min(s[buff], 12)
  h.casts = (h.casts + 1) % 3
  if (h.casts) return
  const surge = roll(h, 4)
  if (surge === 0) {
    s.mp = Math.min(api.stats(s).MP, s.mp + 6)
    api.note(s, 'The undertow returns six mana.')
  } else if (surge === 1) {
    for (const f of api.targets(s, 4)) f.ice = 2
    api.note(s, 'A rogue frost arrests nearby foes.')
  } else if (surge === 2) {
    flood(s, s.pos)
    api.note(s, 'Salt water bursts through the flagstones.')
  } else {
    h.dread = Math.min(3, h.dread + 1)
    api.note(s, 'Someone else speaks the words through your mouth.')
  }
}

function breakWall(s, p) {
  if (
    s.map[p] !== '#' ||
    p < width ||
    p >= (height - 1) * width ||
    p % width === 0 ||
    p % width === width - 1
  )
    return
  // Only carve next to walkable space.
  if (!adjacent(p).some((q) => open(s, q))) return
  s.map = s.map.slice(0, p) + '.' + s.map.slice(p + 1)
  s.terrain[p] = 'rubble'
}
// Both the hero and a powder blast can bring down a ceiling. Every
// walkable tile must still be reachable, including unmarked quest sites.
export function collapseAt(s, p) {
  if (
    s.map[p] !== '.' ||
    !vacant(s, p) ||
    s.terrain[p] ||
    s.glyphs?.[p] ||
    s.traps.includes(p) ||
    s.corpses?.some((c) => c.pos === p) ||
    hazards(s).some((h) => h.pos === p) ||
    s.voyage?.bell === p ||
    s.discipline?.echo?.pos === p
  )
    return false
  const reached = new Set([s.pos])
  for (const tile of reached)
    for (const d of dirs)
      if (tile + d !== p && open(s, tile + d)) reached.add(tile + d)
  if (reached.size !== s.map.replaceAll('#', '').length - 1) return false
  s.map = s.map.slice(0, p) + '#' + s.map.slice(p + 1)
  return true
}
function hitTile(s, p, power, api) {
  if (p === s.pos) {
    const loss = Math.max(1, power - (s.ward || s.stone ? 4 : 0))
    s.hp -= loss
    api.note(s, 'The blast costs ' + loss + ' health.')
  }
  const victim = s.foes.find((f) => f.pos === p)
  if (victim) api.strike(s, victim, power)
}
function burn(s, api) {
  const h = s.havoc
  const front = new Set(Object.keys(h.fire).map(Number))
  for (const p of front) {
    if (p === h.nest) {
      h.nest = null
      api.note(s, 'The brood nest burns to ash.')
    }
    if (h.barrels.includes(p)) {
      h.barrels.splice(h.barrels.indexOf(p), 1)
      h.noise += 8
      api.note(s, 'Black powder tears through the stone.')
      for (const q of [p, ...adjacent(p)]) {
        if (s.map[q] === '#') breakWall(s, q)
        else {
          hitTile(s, q, 12, api)
          if (h.barrels.includes(q)) {
            ignite(s, q)
            front.add(q)
          }
        }
      }
      if (adjacent(p).some((q) => collapseAt(s, q)))
        api.note(s, 'A roof beam gives way. Falling stone blocks a passage.')
    }
    // Each turn advances one tile along a fuel trail. Newly lit barrels
    // explode on the next turn unless another explosion touches them.
    for (const q of adjacent(p)) {
      if (h.fire[q] || h.steam[q]) continue
      if (s.terrain[q] === 'oil' || h.barrels.includes(q) || q === h.nest)
        ignite(s, q)
      else if (['water', 'ice'].includes(s.terrain[q])) ignite(s, q)
    }
    hitTile(s, p, 3, api)
  }
}
function disturbance(s, api) {
  const h = s.havoc
  if (h.calls && h.noise >= 8) {
    h.noise = 0
    h.calls--
    if (call(s, api, s.depth < 4 ? 's' : 'w', s.pos, 5))
      api.note(s, 'A patrol answers the noise.')
  } else h.noise = h.calls ? Math.max(0, h.noise - 1) : 0
  if (
    h.nest !== null &&
    h.eggs &&
    h.turns % 9 === 0 &&
    call(s, api, s.depth < 4 ? 'r' : 'a', h.nest, 1)
  ) {
    h.eggs--
    api.note(s, 'Something claws free of the nest.')
    if (!h.eggs) h.nest = null
  }
  if (h.trial && --h.trial === 0) {
    if (s.hp > 0) {
      s.gold += 45
      s.ore += 4
      s.flasks += 2
      api.note(s, 'The bell cracks. You take 45 gold, four ore and two flasks.')
    }
  } else if (h.trial && h.trial % 2 === 0) {
    call(s, api, h.trial === 2 ? 'n' : 's', s.pos, 3)
    api.note(s, 'Another toll. The dead draw closer.')
  }
}

function storm(s, api) {
  const h = s.havoc
  const event = roll(h, 6)
  if (
    event === 5 &&
    h.turns >= 12 &&
    !h.incursion &&
    !s.foes.some((f) => f.mark)
  ) {
    const type = 'vhk'[Math.floor(s.depth / 4)]
    if (call(s, api, type, s.pos, 5)) {
      // A wandering boss is dangerous but never becomes a mandatory hunt.
      const boss = s.foes.at(-1)
      boss.invader = true
      h.incursion = true
      api.note(s, api.monsters[type][0] + ' has come for you!')
      return
    }
  }
  if (event === 0) {
    flood(s, s.pos)
    api.note(s, 'The tide breaches the vault.')
  } else if (event === 1) {
    h.fracture[s.pos] = 2
    api.note(s, 'The rock gives a warning crack. Move!')
  } else if (event === 2) {
    const f = choose(
      h,
      s.foes.filter((f) => !f.mark && !f.elite),
    )
    if (f) {
      f.elite = choose(h, mutations)
      api.note(
        s,
        api.monsters[f.type][0] + ' mutates into a ' + f.elite + ' elite.',
      )
    }
  } else if (event === 3 && call(s, api, 'a', s.pos, 4))
    api.note(s, 'Spiders drop from the roof.')
  else {
    s.ward = Math.max(4, s.ward)
    api.note(s, 'An old ward flares in the stone.')
  }
}

export function onTurn(s, api) {
  const h = active(s)
  if (!h) return
  h.turns++
  for (const buff of ['ward', 'stone'])
    if (h[buff]) {
      s[buff] += h[buff]
      delete h[buff]
    }
  if (h.bleeding) {
    h.bleeding--
    s.hp--
    api.note(s, 'Bleeding costs one health.')
  }
  if (h.dread >= 3) {
    h.dread = 0
    h.possession = 3
    api.note(s, 'The dead possess you. Break their hold with a herb.')
  }
  if (h.possession) {
    h.possession--
    if (s.mp) s.mp--
    else s.hp--
    const f = api.targets(s, 4)[0]
    if (f) f.hp = Math.min(f.max, f.hp + 3)
  }
  if (s.mode === 'Mayhem' && h.turns % 6 === 0) storm(s, api)
  burn(s, api)
  for (const key of elements) {
    for (const idx of Object.keys(h[key])) {
      const p = +idx
      if (key === 'shock') {
        for (const f of s.foes) if (f.pos === p) f.ice = Math.max(f.ice, 1)
        hitTile(s, p, 5, api)
      }
      if (key === 'fracture' && h[key][p] === 1) {
        hitTile(s, p, 9, api)
        for (const q of adjacent(p)) breakWall(s, q)
        if (!s.terrain[p]) s.terrain[p] = 'rubble'
      }
      if (!--h[key][p]) delete h[key][p]
    }
  }
  disturbance(s, api)
}

export function onHit(s, f, damage, api) {
  const h = active(s)
  if (!h) return damage
  if (distance(s.pos, f.pos) === 1) h.noise = Math.min(8, h.noise + 2)
  if (f.elite === 'Iron' && !f.ice) damage = Math.max(1, damage - 3)
  if (
    (f.mark || f.invader) &&
    !f.phase &&
    f.hp > 1 &&
    f.hp - damage <= Math.floor(f.max / 2)
  ) {
    f.phase = 2
    f.ice = 0
    h.fracture[s.pos] = 2
    api.note(
      s,
      'The guardian splits the ground beneath you. Move or sever its claw!',
    )
    return Math.max(
      0,
      Math.min(damage, f.hp - Math.max(1, Math.floor(f.max / 2))),
    )
  }
  return damage
}

export function onKill(s, f, api) {
  const h = active(s)
  if (!h) return
  if (f.elite === 'Cinder') ignite(s, f.pos)
  if (f.elite) {
    s.ore += 2
    api.note(s, 'You salvage two ore from the ' + f.elite + ' elite.')
  }
  if (f.mark || f.invader) h.fracture = {}
}

export function enemyAction(s, f, api) {
  const h = active(s)
  if (!h) return false
  if (h.steam[f.pos]) return true
  const d = distance(s.pos, f.pos)
  if (f.phase === 2 && !f.maimed && d <= 4 && h.turns % 5 === 0) {
    h.fracture[s.pos] = 1
    api.note(s, 'The guardian raises its claw. Step away!')
    return true
  }
  if (d === 1) {
    if (f.elite === 'Leech' && s.mp) {
      s.mp--
      f.hp = Math.min(f.max, f.hp + 2)
    }
    if (f.elite === 'Cinder' && !h.fire[s.pos]) ignite(s, s.pos)
    if (f.hits && f.hits % 3 === 0 && !s.ward && !s.stone) {
      if (f.type === 'w' || api.monsters[f.type][5] === 11) {
        h.dread = Math.min(3, h.dread + 1)
        api.note(s, 'A drowned voice whispers your name.')
      } else {
        h.bleeding = 3
        s.injury = 1
        api.note(s, 'A slash opens your sword arm. Bind it with a herb.')
      }
    }
    return false
  }
  if (d > 6) return false
  // Only fight rival colours in the local encounter. Distant rooms never
  // clear their own objectives or silently shower the player with rewards.
  if (f.faction && !f.mark) {
    const rival = s.foes.find(
      (o) =>
        o.faction &&
        o.faction !== f.faction &&
        !o.mark &&
        distance(o.pos, f.pos) === 1,
    )
    if (rival) {
      api.note(
        s,
        'The ' + f.faction + ' host turns on the ' + rival.faction + '.',
      )
      api.strike(s, rival, api.monsters[f.type][3])
      return true
    }
  }
  if (d === 2 && [2, 8].includes(api.monsters[f.type][5])) {
    const wall = adjacent(f.pos).find(
      (p) => distance(p, s.pos) === 1 && s.map[p] === '#',
    )
    if (wall !== undefined) {
      breakWall(s, wall)
      api.note(s, 'Stone bursts inward as the creature charges.')
      return true
    }
  }
  return false
}

function near(s, p) {
  return p !== null && distance(s.pos, p) <= 1
}
function weakPoint(s) {
  return s.foes.find((f) => f.phase === 2 && !f.maimed && near(s, f.pos))
}
export function havocOptions(s) {
  const h = active(s)
  if (!h || s.end || s.town) return []
  const choices = [
    ['Flood', 'Flood nearest foe or your ground · 3 mana', s.mp < 3],
    [
      'Flint',
      'Light nearby powder, oil or nest · 1 mana',
      s.mp < 1 || !fuel(s).length,
    ],
  ]
  if (near(s, h.nest)) choices.push(['Stamp', 'Crush brood nest'])
  if (near(s, h.bell))
    choices.push(['Toll', 'Ring bell · survive six turns for treasure'])
  if (weakPoint(s)) choices.push(['Sever', 'Sever the guardian’s claw'])
  if (h.dread || h.possession || h.bleeding || s.injury)
    choices.push(['Bind', 'Bind wounds and dispel voices · 1 herb', !s.herbs])
  return choices
}
function fuel(s) {
  const h = s.havoc
  return [
    ...h.barrels,
    h.nest,
    ...Object.keys(s.terrain)
      .map(Number)
      .filter((p) => s.terrain[p] === 'oil'),
  ].filter((p) => p !== null && distance(p, s.pos) <= 3)
}
export function havocAction(s, action, api) {
  if (!['Flood', 'Flint', 'Stamp', 'Toll', 'Sever', 'Bind'].includes(action))
    return false
  if (!havocOptions(s).some(([key, , disabled]) => action === key && !disabled))
    return false
  const h = s.havoc
  if (action === 'Flood') {
    s.mp -= 3
    flood(s, api.targets(s, 4)[0]?.pos ?? s.pos)
    api.note(s, 'Cold water spreads. Lightning will travel along it.')
  } else if (action === 'Flint') {
    s.mp--
    ignite(
      s,
      fuel(s).sort((a, b) => distance(a, s.pos) - distance(b, s.pos))[0],
    )
    h.noise += 2
    api.note(s, 'A spark catches.')
  } else if (action === 'Stamp') {
    h.nest = null
    s.herbs++
    api.note(s, 'You crush the eggs and gather a bitter herb.')
  } else if (action === 'Toll') {
    h.bell = null
    h.trial = 7
    api.note(s, 'The bell wakes the drowned. Hold for six turns.')
  } else if (action === 'Sever') {
    const f = weakPoint(s)
    f.maimed = true
    h.fracture = {}
    api.note(s, 'The claw falls away. The ground is still.')
    api.strike(s, f, Math.max(1, Math.floor(api.stats(s).Attack / 2)))
  } else if (action === 'Bind') {
    s.herbs--
    h.dread = h.possession = h.bleeding = s.injury = 0
    api.note(s, 'You staunch the blood. The voices recede.')
  }
  return true
}

export function validHavoc(s) {
  const h = s.havoc
  if (h === undefined || h === false) return true
  if (
    !h ||
    typeof h !== 'object' ||
    Array.isArray(h) ||
    typeof s.map !== 'string' ||
    !Array.isArray(s.foes)
  )
    return false
  const uint = (n, max) => Number.isInteger(n) && n >= 0 && n <= max
  const cell = (p) => uint(p, width * height - 1) && open(s, p)
  if (
    ![h.nest, h.bell].every((p) => p === null || cell(p)) ||
    !Array.isArray(h.barrels) ||
    h.barrels.length > 2 ||
    !h.barrels.every(cell)
  )
    return false
  const limits = {
    seed: 0xffffffff,
    turns: 1e12,
    noise: 8,
    calls: 2,
    eggs: 3,
    trial: 7,
    casts: 2,
    bleeding: 3,
    dread: 3,
    possession: 3,
  }
  if (!Object.entries(limits).every(([k, n]) => uint(h[k], n))) return false
  if (h.incursion !== undefined && h.incursion !== true) return false
  if (![h.ward, h.stone].every((n) => n === undefined || uint(n, 12)))
    return false
  if (
    !elements.every((kind) => {
      const cells = h[kind]
      return (
        cells &&
        typeof cells === 'object' &&
        !Array.isArray(cells) &&
        Object.entries(cells).every(
          ([p, ttl]) => String(+p) === p && cell(+p) && uint(ttl, 3) && ttl > 0,
        )
      )
    })
  )
    return false
  return s.foes.every(
    (f) =>
      f &&
      (f.elite === undefined || mutations.includes(f.elite)) &&
      (f.faction === undefined || factions.includes(f.faction)) &&
      (f.phase === undefined || f.phase === 2) &&
      (f.invader === undefined || f.invader === true) &&
      (f.maimed === undefined || typeof f.maimed === 'boolean'),
  )
}
