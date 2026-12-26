// The coast watch uses the same four watches per day as the village calendar.
// Encounters are ordinary foes. The raid number keeps old stragglers from
// accidentally deciding a later battle on another floor.
import { towns, chapter, random, width } from './world.mjs?v=7.0'
import { coast, people, paired, bond, tick, calendar } from './story.mjs?v=7.0'
import { residents } from './settlers.mjs?v=7.0'

const caravans = ['Moss and Son', 'The Grey Cart', 'The Brass Gull']
const omens = [
  ['Thorn tide', 'beast0t1', 'Venomous wolves swim ashore.'],
  ['Black sun', 'beast11t0', 'An eclipse calls the hungry air to life.'],
  ['Blood moon', 'beast5t0', 'The grave callers dig their way out.'],
  ['White squall', 'beast8t2', 'Ice giants come down from the pass.'],
]
const lessons = ['Strength', 'Intelligence', 'Constitution', 'Dexterity']
const ranks = ['Turncoat', 'Captain', 'Warlord', 'Crowned']
const names = [
  'Varg',
  'Kelva',
  'Branok',
  'Sindra',
  'Hask',
  'Orsa',
  'Dreg',
  'Islen',
]
const title = (r) => r.name + ' the ' + ranks[r.rank - 1]
const enabled = (s) => !s.daily && !s.custom
const sailor = (id) =>
  id < people.length ? people[id] : residents[id - people.length]
const company = (s) =>
  s.frontier.crew.ids.map((i) => sailor(i).name).join(' and ')
const stateOf = (t) =>
  ['Fallen', 'Struggling', 'Standing', 'Flourishing'][t.life]
const trader = (w) => Math.floor(w.day / 2) % towns.length
const caravan = (w) => caravans[Math.floor(w.day / 6) % caravans.length]
const price = (w) => [0, 13, 10, 7][w.towns[trader(w)].life]
const region = (s) =>
  s.voyage ? Math.floor((s.voyage.floor - 1) / 6) % 10 : chapter(s)
const threat = (w) => (w.rival ? w.rival.rank : 0)

function send(s, api, text) {
  const w = s.frontier
  w.news.unshift('Day ' + (w.day + 1) + ' · ' + text)
  w.news.length = Math.min(6, w.news.length)
  api.note(s, text)
}

function enlist(s) {
  const day = coast(s).day
  return (s.frontier = {
    day,
    joined: day,
    ashore: day,
    rescued: -1,
    trade: -1,
    omen: -1,
    towns: towns.map(() => ({ life: 2, walls: 0 })),
    siege: null,
    crew: null,
    spoils: null,
    rival: null,
    news: [],
    lesson: -1,
    taught: -1,
    legacy: null,
    generation: 1,
    ancestors: [],
  })
}

// Return a legal, unoccupied square. Never overwrite loot, exits or quest tiles.
function summon(s, api, type, extras, anchor = s.pos, near = false) {
  const gaps = []
  for (let i = 0; i < s.map.length; i++) {
    if (
      s.map[i] !== '.' ||
      s.loot[i] ||
      s.terrain[i] ||
      s.glyphs[i] ||
      s.traps.includes(i) ||
      s.voyage?.bell === i ||
      s.havoc?.nest === i ||
      s.havoc?.bell === i ||
      s.havoc?.barrels?.includes(i) ||
      s.foes.some((f) => f.pos === i)
    )
      continue
    const dist = (a) =>
      Math.abs((i % width) - (a % width)) +
      Math.abs(Math.floor(i / width) - Math.floor(a / width))
    if (dist(s.pos) < 4) continue
    gaps.push([i, dist(anchor)])
  }
  if (!gaps.length) return
  gaps.sort((a, b) => (near ? a[1] - b[1] : b[1] - a[1]))
  const pos = gaps[0][0]
  const hp = api.monsters[type][2] + s.depth * 2 + s.cycle * 6
  const foe = { type, pos, hp, max: hp, hits: 0, ice: 0, ...extras }
  s.foes.push(foe)
  return foe
}

function deploy(s, api) {
  const w = s.frontier
  if (s.branch || s.end || !s.foes || s.town || !s.hp) return
  const siege = w.siege
  if (siege && !s.foes.some((f) => f.raid === siege.start)) {
    // Intercept the raiders on the road, even when defending another port.
    for (let i = 0; i < siege.left; i++)
      if (
        !summon(s, api, i % 2 ? 'r' : 's', { raid: siege.start }, s.pos, true)
      )
        break
    if (s.foes.some((f) => f.raid === siege.start))
      send(
        s,
        api,
        'Raiders on the road to ' +
          towns[siege.town] +
          '. Hunt the blue pennants or send aid in town.',
      )
  }
  if (w.crew?.lost && !s.foes.some((f) => f.captor === w.crew.due)) {
    if (summon(s, api, 'a', { captor: w.crew.due }))
      send(s, api, 'A crypt spider has the search party. Follow the cut ropes.')
  }
  const r = w.rival
  if (r && !s.foes.some((f) => f.rivalName) && s.turn >= 8) {
    const leader = summon(s, api, r.type, { rivalName: title(r) })
    if (!leader) return
    // A single roaming leader, even when returning to a visited floor.
    for (const floor of Object.values(s.visited)) {
      floor.foes = floor.foes.filter((f) => !f.rivalName && !f.retainer)
    }
    leader.max = leader.hp = Math.min(36 + s.depth * 4, leader.hp) + r.rank * 5
    leader.split = true
    for (let i = 1; i < r.rank; i++)
      summon(s, api, 'r', { retainer: true }, leader.pos, true)
    send(
      s,
      api,
      title(r) + ' calls out “' + r.victim + ' fell to me. You will too.”',
    )
  }
  if (w.day % 7 === 6 && w.omen !== w.day) {
    const [event, type, hint] = omens[calendar(s).season]
    if (summon(s, api, type, { omen: true })) {
      w.omen = w.day
      send(s, api, event + '. ' + hint)
    }
  }
}

function volunteers(s, funded) {
  const w = s.frontier,
    c = coast(s)
  const choices = people.flatMap((p, i) =>
    i >= 13 && p.town === chapter(s) && i !== c.ally ? [i] : [],
  )
  if (s.voyage && s.settlers) {
    const visitors = residents.flatMap((p, i) =>
      p.region === region(s) && p.region <= s.settlers.reached
        ? [people.length + i]
        : [],
    )
    choices.unshift(...visitors)
  }
  const pick = random(s.world + w.day * 131 + s.depth)
  const first = choices.splice(pick(choices.length), 1)[0]
  const partner = choices.find((id) =>
    c.pairs.some(
      (pair) =>
        pair === [sailor(first).name, sailor(id).name].join(' and ') ||
        pair === [sailor(id).name, sailor(first).name].join(' and '),
    ),
  )
  const second = partner ?? choices[pick(choices.length)]
  w.crew = {
    ids: [first, second],
    funded,
    due: w.day + 2,
    lost: false,
    town: chapter(s),
  }
}

// A party may have passed the player on several floors. Remove pennants
// from the stragglers as soon as the related dispatch has been settled.
function clearPennants(s, field) {
  for (const floor of [s, s.branch, ...Object.values(s.visited)]) {
    if (!floor) continue
    for (const f of floor.foes) delete f[field]
  }
}

function returnCrew(s, api) {
  const w = s.frontier,
    party = w.crew,
    c = coast(s)
  const text = company(s)
  const trust = party.ids.reduce(
    (v, id) =>
      v +
      (id < people.length
        ? bond(s, id).friend
        : s.settlers?.trust?.[id - people.length] || 0),
    0,
  )
  if (
    !party.lost &&
    !party.funded &&
    trust < 3 &&
    (party.due + s.world + party.town) % 3 === 0
  ) {
    party.lost = true
    send(
      s,
      api,
      text + ' never returned. Slay their captor below or send a rescue crew.',
    )
    return
  }
  const pair = party.ids.every((id) => id < people.length && !paired(c, id))
  if (pair) c.pairs.push(text)
  for (const id of party.ids) {
    if (id >= people.length) continue
    const b = bond(s, id)
    b.trust++
    b.friend = Math.min(14, b.friend + (party.lost ? 2 : 1))
  }
  const town = w.towns[party.town]
  if (town.life) town.life = Math.min(3, town.life + 1)
  s.ore += party.funded ? 4 : 1
  s.herbs += party.lost ? 3 : 1
  if (party.lost) {
    s.training++
    clearPennants(s, 'captor')
  }
  w.crew = null
  send(
    s,
    api,
    text +
      ' return with ore and herbs.' +
      (pair ? ' They ask the ferryman to marry them.' : '') +
      (party.lost ? ' Their captain teaches you a new drill.' : ''),
  )
}

function resolve(s, api, won) {
  const w = s.frontier,
    { town } = w.siege,
    t = w.towns[town]
  const name = towns[town]
  w.siege = null
  clearPennants(s, 'raid')
  if (won) {
    t.life = Math.min(3, t.life + 1)
    s.rep[town] += 2
    s.keys++
    send(
      s,
      api,
      name + ' holds. Its council awards you a vault key and two reputation.',
    )
  } else {
    t.life--
    s.rep[town] = Math.max(0, s.rep[town] - 2)
    send(
      s,
      api,
      name +
        (t.life
          ? ' loses a street to the tide.'
          : ' falls. The caravan turns back. Pay to rebuild the quay.'),
    )
  }
}

function dawn(s, api) {
  const w = s.frontier,
    age = w.day - w.joined
  if (w.crew && !w.crew.lost && w.day >= w.crew.due) returnCrew(s, api)
  if (!w.crew && age % 5 === 1) {
    volunteers(s, false)
    send(s, api, company(s) + ' strike out for a wreck on the shoals.')
  }
  if (w.siege && w.day >= w.siege.start + 2) resolve(s, api, false)
  if (age % 4 !== 2 || w.siege) return
  const index = Math.floor(age / 4) % towns.length
  const t = w.towns[index]
  if (!t.life) return
  w.siege = { town: index, start: w.day, left: 2 + Number(threat(w) >= 3) }
  if (t.walls) {
    t.walls--
    resolve(s, api, true)
  } else
    send(
      s,
      api,
      'The bell at ' + towns[index] + ' rings for raiders. You have two days.',
    )
}

function advance(s, api) {
  const w = s.frontier,
    day = coast(s).day
  // Cap catch-up after an exceptionally long absence or edited save.
  w.day = Math.max(day - 28, w.day)
  while (w.day < day) {
    w.day++
    dawn(s, api)
  }
  if (s.town) w.ashore = day
}

export function onTurn(s, api) {
  if (!enabled(s) || !(s.frontier || s.voyage || s.mode === 'Mayhem')) return
  const w = s.frontier ?? enlist(s)
  advance(s, api)
  deploy(s, api)
  const c = coast(s),
    partner = c.partner
  if (
    s.hp > 0 &&
    !s.town &&
    w.day - w.ashore >= 2 &&
    w.rescued < w.ashore &&
    partner >= 0 &&
    bond(s, partner).status === 'Married'
  ) {
    w.rescued = w.day
    s.flasks += 2
    s.effects.regen = Math.max(s.effects.regen || 0, 5)
    send(
      s,
      api,
      people[partner].name +
        ' found you at last. “You missed two dawns.” Two flasks and five turns of healing.',
    )
  }
}

export function onFloor(s, api) {
  if (!enabled(s) || !(s.frontier || s.voyage || s.mode === 'Mayhem')) return
  const w = s.frontier ?? enlist(s)
  advance(s, api)
  if (s.branch) return
  // The rival crew only risks taking loose supplies. Never steal a quest item.
  if (!w.spoils && s.depth > 0 && (s.depth + w.day) % 2 === 0) {
    const tile = Object.keys(s.loot).find((pos) =>
      ['Vial', 'Scroll', 'Book', 'Key'].includes(s.loot[pos]),
    )
    if (tile !== undefined) {
      w.spoils = s.loot[tile]
      delete s.loot[tile]
      send(
        s,
        api,
        'The Net Cutters got here first. Their skiff carries your ' +
          w.spoils.toLowerCase() +
          '.',
      )
    }
  }
  deploy(s, api)
}

export function onKill(s, foe, api) {
  if (!s.frontier || !enabled(s)) return
  const w = s.frontier
  if (w.siege && foe.raid === w.siege.start && --w.siege.left <= 0)
    resolve(s, api, true)
  if (w.crew?.lost && foe.captor === w.crew.due) returnCrew(s, api)
  if (foe.omen) {
    delete foe.omen
    s.blessing += 12
    send(
      s,
      api,
      'The sky clears. The chapel grants twelve turns of protection.',
    )
  }
  if (foe.rivalName && w.rival && title(w.rival) === foe.rivalName) {
    const rival = w.rival
    w.rival = null
    if (rival.prize) s.pack.push(rival.prize)
    s.training += rival.rank
    send(
      s,
      api,
      title(rival) +
        ' falls. You avenge ' +
        rival.victim +
        (rival.prize ? ' and reclaim ' + rival.prize : '') +
        '.',
    )
  }
}

const gear = (s) =>
  Object.values(s.gear)
    .filter(Boolean)
    .map((id) => s.relics[id]?.name ?? id)

export function onDeath(s, killer, api) {
  if (
    !enabled(s) ||
    !killer ||
    !(s.frontier || s.voyage || s.mode === 'Mayhem')
  )
    return
  const w = s.frontier ?? enlist(s),
    old = w.rival
  if (old && (killer.retainer || killer.rivalName === title(old))) {
    old.rank = Math.min(4, old.rank + 1)
    old.victim = s.name
    old.prize = gear(s)[0] ?? null
  } else {
    w.rival = {
      type: killer.type,
      rank: 1,
      victim: s.name,
      name: names[random(s.world + killer.pos + s.turn)(names.length)],
      prize: gear(s)[0] ?? null,
    }
  }
  send(
    s,
    api,
    title(w.rival) + ' claims your banner. The next expedition will meet them.',
  )
}

export function inherit(previous, next, api) {
  const old = previous?.frontier
  if (!old || !enabled(next) || !enabled(previous)) return
  if (!old.rival && !old.legacy && !(previous.coast?.child && old.lesson >= 0))
    return
  const w = enlist(next)
  w.rival = structuredClone(old.rival)
  w.generation = old.generation
  w.ancestors = [...old.ancestors]
  w.legacy = structuredClone(old.legacy)
  if (previous.coast?.child && old.lesson >= 0) {
    w.legacy = {
      parent: previous.name,
      kin: previous.coast.partner,
      lesson: old.lesson,
      gear: gear(previous).slice(0, 2),
    }
    send(next, api, 'Years later, Kit can claim the family name in town.')
  }
  if (w.rival) {
    send(
      next,
      api,
      title(w.rival) +
        ' still hunts this shore. Watch your back after eight turns.',
    )
  }
}

export function frontierOptions(s) {
  if (!enabled(s) || s.end || !s.town) return []
  const w = s.frontier
  if (!w) return [['Watch:join', 'Join the coast watch']]
  if (w.day !== s.coast.day)
    return [['Watch:read', 'Read the latest dispatches']]
  const options = []
  const add = (id, label, disabled = false) =>
    options.push(['Watch:' + id, label, disabled])
  if (w.legacy && !s.started && !s.coast.child && s.coast.partner < 0)
    add('claim', 'Play as Kit · claim family gear')
  if (w.siege)
    add('aid', 'Save ' + towns[w.siege.town] + ' · 15 gold', s.gold < 15)
  if (w.crew?.lost) add('rescue', 'Hire a rescue boat · 12 gold', s.gold < 12)
  if (!w.crew) add('fund', 'Sponsor a salvage crew · 8 gold', s.gold < 8)
  if (w.spoils)
    add(
      'parley',
      'Recover the ' + w.spoils.toLowerCase() + ' · 4 gold',
      s.gold < 4,
    )
  const market = trader(w)
  if (w.trade !== w.day && price(w))
    add(
      'trade',
      'Buy a flask and tonic · ' + price(w) + ' gold',
      s.gold < price(w),
    )
  w.towns.forEach((t, i) => {
    if (!t.life)
      add('build' + i, 'Rebuild ' + towns[i] + ' · 20 gold', s.gold < 20)
    else if (!t.walls)
      add('wall' + i, 'Fortify ' + towns[i] + ' · 2 ore', s.ore < 2)
  })
  if (s.coast.child && w.taught !== w.day)
    for (const [i, name] of lessons.entries())
      add('teach' + i, 'Teach Kit ' + name, w.lesson === i)
  add('rest', 'Keep watch until dawn')
  return options
}

export function frontierAction(s, a, api) {
  if (!enabled(s) || s.end) return false
  if (s.frontier && s.town) advance(s, api)
  if (typeof a !== 'string' || !a.startsWith('Watch:')) return false
  if (!s.town) return true
  const id = a.slice(6),
    i = Number(id.at(-1))
  if (id === 'read') return true
  const option = frontierOptions(s).find(([action]) => action === a)
  if (!option || option[2]) return true
  if (id === 'join') {
    enlist(s)
    send(
      s,
      api,
      'You take the watch. Two blasts mean raiders. Three mean a crew is missing.',
    )
    return true
  }
  const w = s.frontier
  if (id === 'claim') {
    const { parent, lesson, gear, kin } = w.legacy
    // The family remains on the coast. Keep the adoptive parent out of
    // the next generation’s courtship choices using the village pair ledger.
    if (kin >= 0 && !paired(s.coast, kin))
      s.coast.pairs.push(people[kin].name + ' and ' + parent)
    w.ancestors = [...w.ancestors, parent].slice(-8)
    w.generation++
    s.name = 'Kit'
    s.base[lessons[lesson]]++
    s.pack.push(...gear)
    s.hp = api.stats(s).HP
    s.mp = api.stats(s).MP
    w.legacy = null
    send(
      s,
      api,
      'Eighteen years later, Kit takes up the watch. ' +
        parent +
        ' taught her ' +
        lessons[lesson] +
        '.',
    )
  } else if (id === 'aid') {
    s.gold -= 15
    resolve(s, api, true)
  } else if (id === 'rescue') {
    s.gold -= 12
    returnCrew(s, api)
  } else if (id === 'fund') {
    s.gold -= 8
    volunteers(s, true)
    send(s, api, company(s) + ' take your colours down to the wrecks.')
  } else if (id === 'parley') {
    s.gold -= 4
    if (w.spoils === 'Key') s.keys++
    else if (w.spoils === 'Vial') s.vials.push(0)
    else if (w.spoils === 'Scroll') s.scrolls.push('Mend')
    else {
      const spell = api.spells.find(([name]) => !s.known.includes(name))
      if (spell) s.known.push(spell[0])
      else s.gold += 5
    }
    send(
      s,
      api,
      'The Net Cutters hand back the ' + w.spoils.toLowerCase() + '.',
    )
    w.spoils = null
  } else if (id === 'trade') {
    s.gold -= price(w)
    w.trade = w.day
    s.flasks++
    s.tonics++
    send(s, api, 'The carter wraps both bottles in felt.')
  } else if (id.startsWith('build')) {
    s.gold -= 20
    w.towns[i].life = 1
    send(
      s,
      api,
      'Fresh piles go into the mud. ' + towns[i] + ' reopens its quay.',
    )
  } else if (id.startsWith('wall')) {
    s.ore -= 2
    w.towns[i].walls = 1
    send(s, api, towns[i] + ' can repel the next raid.')
  } else if (id.startsWith('teach')) {
    w.taught = w.day
    w.lesson = i
    send(
      s,
      api,
      'Kit copies your stance. On the next expedition she can inherit ' +
        lessons[i] +
        ' and two pieces of gear.',
    )
  } else if (id === 'rest') {
    tick(s, 4 - s.coast.slot)
    advance(s, api)
    return true
  }
  tick(s)
  advance(s, api)
  return true
}

export function frontierStatus(s) {
  if (!enabled(s))
    return 'The watch keeps no record of trials or daily challenges.'
  const w = s.frontier
  if (!w)
    return 'Join in town to defend ports, sponsor crews and face past killers in future expeditions.'
  const day = w.day + 1,
    market = trader(w)
  return [
    'Day ' +
      day +
      ' · ' +
      w.towns
        .map(
          (t, i) => towns[i] + ' ' + stateOf(t) + (t.walls ? ' (walled)' : ''),
        )
        .join(' · '),
    w.siege &&
      towns[w.siege.town] +
        ' under siege. Defeat ' +
        w.siege.left +
        ' raiders below or send aid before day ' +
        (w.siege.start + 3) +
        '.',
    w.crew &&
      company(s) +
        (w.crew.lost
          ? ' missing. Kill the spider below or hire a boat.'
          : ' expected on day ' + (w.crew.due + 1) + '.'),
    (w.siege || w.crew?.lost || w.day % 7 === 6) &&
      'Blue pennants mark watch targets in the dungeon.',
    caravan(w) +
      (price(w)
        ? ' at ' + towns[market] + '. One bundle a day.'
        : ' missing beyond ' + towns[market] + '. Rebuild the quay.'),
    w.day % 7 === 6 && omens[calendar(s).season][0] + ' tonight.',
    w.rival &&
      title(w.rival) +
        ' · slew ' +
        w.rival.victim +
        (w.rival.prize ? ' · carries ' + w.rival.prize : '') +
        '.',
    w.legacy &&
      (!s.started && !s.coast.child && s.coast.partner < 0
        ? 'Claim the inheritance in town before your first departure or courtship.'
        : 'Kit’s inheritance is held for your next campaign.'),
    w.ancestors.length &&
      'Generation ' + w.generation + ' · ' + w.ancestors.join(' → '),
    w.lesson >= 0 &&
      'Kit will inherit ' + lessons[w.lesson] + ' and two equipped items.',
    ...w.news.slice(0, 3),
  ]
    .filter(Boolean)
    .join('\n')
}

export function validFrontier(s, items, monsters) {
  const w = s.frontier
  if (w === undefined) return true
  const range = (v, low, high) =>
    Number.isSafeInteger(v) && v >= low && v <= high
  const town = (v) => range(v, 0, towns.length - 1)
  const person = (v) => typeof v === 'string' && v.length > 0 && v.length <= 20
  const item = (v) =>
    typeof v === 'string' && (!items || Object.hasOwn(items, v))
  const list = (a, max, check) =>
    Array.isArray(a) && a.length <= max && a.every(check)
  if (
    !w ||
    !enabled(s) ||
    !s.coast ||
    !range(w.day, 0, s.coast.day) ||
    !range(w.joined, 0, w.day) ||
    !range(w.ashore, w.joined, w.day) ||
    ![w.rescued, w.trade, w.omen, w.taught].every((v) => range(v, -1, w.day)) ||
    !range(w.lesson, -1, 3) ||
    !range(w.generation, 1, 1e10) ||
    !list(w.ancestors, 8, person) ||
    !list(w.news, 6, (v) => typeof v === 'string' && v.length < 300) ||
    !list(
      w.towns,
      3,
      (t) => t && range(t.life, 0, 3) && range(t.walls, 0, 1),
    ) ||
    w.towns.length !== towns.length ||
    ![null, 'Key', 'Vial', 'Book', 'Scroll'].includes(w.spoils)
  )
    return false
  const { siege, crew, rival, legacy } = w
  if (
    siege !== null &&
    !(
      siege &&
      town(siege.town) &&
      w.towns[siege.town].life &&
      range(siege.start, Math.max(w.joined, w.day - 1), w.day) &&
      range(siege.left, 1, 3)
    )
  )
    return false
  if (
    crew !== null &&
    !(
      crew &&
      town(crew.town) &&
      typeof crew.lost === 'boolean' &&
      typeof crew.funded === 'boolean' &&
      range(crew.due, w.joined, w.day + 2) &&
      crew.lost === crew.due <= w.day &&
      list(crew.ids, 2, (i) =>
        range(i, 13, people.length + residents.length - 1),
      ) &&
      new Set(crew.ids).size === 2
    )
  )
    return false
  if (
    rival !== null &&
    !(
      rival &&
      names.includes(rival.name) &&
      person(rival.victim) &&
      range(rival.rank, 1, 4) &&
      typeof rival.type === 'string' &&
      (!monsters || Object.hasOwn(monsters, rival.type)) &&
      (rival.prize === null || item(rival.prize))
    )
  )
    return false
  return (
    legacy === null ||
    Boolean(
      legacy &&
      person(legacy.parent) &&
      range(legacy.kin, -1, 12) &&
      range(legacy.lesson, 0, 3) &&
      list(legacy.gear, 2, item),
    )
  )
}
