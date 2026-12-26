import { random, dirs, width } from './world.mjs?v=7.0'

// Each sound has a bell, three gaolers and a hunter that follows the crew
// between levels. A hunter keeps its wounds until you kill it or leave its region.
const sounds = [
  {
    name: 'Pilgrim Sound',
    wash: '#00535a61',
    ground: 'water',
    story:
      'A buoy tolls beneath the keel. Inside it someone has stitched a chart of ten drowned ports.',
    first: 'the pilot’s lantern',
    last: 'the ballast stones',
    secret:
      'The chart is a contract. Every port owes the keeper one living voice.',
    hunter: 'Halyard Jack',
    guards: [
      ['The Salt Groom', 7],
      ['Mother Knots', 0],
      ['Old Keel', 8],
    ],
    threat: 'A wave strips your ward.',
  },
  {
    name: 'Blackfen',
    wash: '#203c0878',
    ground: 'plate',
    story:
      'Lanterns move through the reeds in pairs. One is a guide. The other is a mouth.',
    first: 'the eel lamp',
    last: 'the ferryman’s coins',
    secret:
      'The ferryman’s ledger lists the same passage paid for twice. Someone came back.',
    hunter: 'Widow Pike',
    guards: [
      ['Mossjaw', 2],
      ['The Bog Surgeon', 5],
      ['Rain-in-the-Lungs', 11],
    ],
    threat: 'Green mist carries venom.',
  },
  {
    name: 'Cairn Market',
    wash: '#55311c60',
    ground: 'rubble',
    story:
      'Here the dead bid against their heirs for a place in the boat. The auctioneer knows your name.',
    first: 'the auction seal',
    last: 'the brass weights',
    secret:
      'The auctioneer kept one lot off the books. A child bought her own name for a button.',
    hunter: 'Long Measure',
    guards: [
      ['The Tallyman', 9],
      ['Velvet Teeth', 4],
      ['Dame Usury', 1],
    ],
    threat: 'A toll of three coins falls due.',
  },
  {
    name: 'Mirror Fjord',
    wash: '#154e826d',
    ground: 'ice',
    story:
      'Pale figures keep pace below the ice. When you stop, one walks on towards a locked door.',
    first: 'the silver needle',
    last: 'the looking glasses',
    secret:
      'The prints on the far bank are your own. Their heels point out to sea.',
    hunter: 'The Glass Fox',
    guards: [
      ['Floe Walker', 0],
      ['Silent Hail', 1],
      ['The Shard Regent', 6],
    ],
    threat: 'Rime shatters stone skin.',
  },
  {
    name: 'Soot Abbey',
    wash: '#38293881',
    ground: 'oil',
    story:
      'The monks keep each stolen voice in a little pipe. Wind through the organ sounds like a city waking.',
    first: 'the choir key',
    last: 'the organ stops',
    secret:
      'Three notes in the margin open the cells. A fourth wakes the gaoler.',
    hunter: 'Brother Tinder',
    guards: [
      ['Sister Cinder', 5],
      ['The Cantor of Flies', 10],
      ['Abbot Kiln', 11],
    ],
    threat: 'The choir consumes two mana.',
  },
  {
    name: 'Red Loom',
    wash: '#88190461',
    ground: 'lava',
    story:
      'Molten wire runs through the loom. Each pull tightens a chain round a harbour far above.',
    first: 'the fire shuttle',
    last: 'the counterweights',
    secret:
      'The smith left a loose link in every chain. The fourth tap of her hammer gives it away.',
    hunter: 'Burnt Hands',
    guards: [
      ['Quench', 8],
      ['The Wire Wife', 9],
      ['Anvil Drake', 6],
    ],
    threat: 'Sparks set oil alight near the gaoler.',
  },
  {
    name: 'Orphan Orchard',
    wash: '#36442778',
    ground: 'cache',
    story:
      'The trees bear fruit in the shape of small fists. Each holds a front door key.',
    first: 'the gardener’s brand',
    last: 'the root keys',
    secret:
      'The gardener knew all the children by name. He carved their heights into the trees.',
    hunter: 'The Graft',
    guards: [
      ['Thornfather', 2],
      ['Orchard Crow', 9],
      ['The Green Mourner', 5],
    ],
    threat: 'The roots mend the gaoler’s wounds.',
  },
  {
    name: 'The Brass Mile',
    wash: '#78461062',
    ground: 'plate',
    story:
      'A hundred clocks strike an hour apart. The locked streets advance one tooth with every stroke.',
    first: 'the watch spring',
    last: 'the escapements',
    secret:
      'The clocks record time stolen at sea. The hands can turn the other way.',
    hunter: 'Sixpence',
    guards: [
      ['Hand without a Face', 8],
      ['The Flywheel', 10],
      ['Chancellor Brass', 7],
    ],
    threat: 'The rack grinds against your weapon.',
  },
  {
    name: 'Starless Reach',
    wash: '#150d4b82',
    ground: 'water',
    story:
      'The stars are down here. A net hauled over the rail comes up full of burning holes.',
    first: 'the north star',
    last: 'the compass points',
    secret:
      'Through one hole in the net you see the empty chair at your own table.',
    hunter: 'The Black Kite',
    guards: [
      ['Sleepless Lark', 9],
      ['Void Fluke', 11],
      ['The Lantern Eater', 6],
    ],
    threat: 'Darkness steals sight and concealment.',
  },
  {
    name: 'The Last Lock',
    wash: '#3213287b',
    ground: 'rubble',
    story:
      'Behind the last door a tide turns a key in its sleep. Ten harbours hold their breath.',
    first: 'the turnkey’s brand',
    last: 'the lock pins',
    secret:
      'An inscription inside the door reads “There was room for all of us.”',
    hunter: 'The Bailiff',
    guards: [
      ['Rust Crown', 7],
      ['The First Prisoner', 5],
      ['The Keeper Below', 11],
    ],
    threat: 'The key turns. Your ward and two mana slip away.',
  },
]

export const voyageMonsters = {}
for (const [region, sound] of sounds.entries()) {
  const tier = Math.floor(region / 2)
  for (const [i, [name, family]] of sound.guards.entries()) {
    voyageMonsters['tide' + (region * 3 + i)] = [
      name,
      16 + family,
      25 + region * 9 + i * 8,
      5 + region + i,
      'Every fourth turn within four steps. ' + sound.threat,
      family,
      tier,
    ]
  }
  voyageMonsters['hunter' + region] = [
    sound.hunter,
    26,
    18 + region * 7,
    4 + region,
    'Follows you down the stairs. Wounds carry over.',
    10,
    tier,
  ]
}

const regionOf = (v) => Math.floor((v.floor - 1) / 6) % sounds.length
const stageOf = (v) => 1 + ((v.floor - 1) % 6)
const distance = (a, b) =>
  Math.abs((a % width) - (b % width)) +
  Math.abs(Math.floor(a / width) - Math.floor(b / width))
const isFinal = (v) => v.kind === 'campaign' && v.floor === 60
const hunt = (s) => s.foes.find((f) => f.pursuer)
const guardId = (v) => 'tide' + (regionOf(v) * 3 + stageOf(v) / 2 - 1)

export function voyageTitle(s) {
  const v = s.voyage
  if (!v) return ''
  return (
    (v.kind === 'abyss' ? 'Abyss ' : 'Undertow ') +
    v.floor +
    ' · ' +
    (v.below ? 'The Inverse Chapel' : sounds[regionOf(v)].name)
  )
}

export function voyageTint(s) {
  const v = s.voyage
  return !v ? null : v.below ? '#610e7469' : sounds[regionOf(v)].wash
}

export function voyageObjective(s) {
  const v = s.voyage
  if (!v) return ''
  if (!s.hp) return 'Fallen in battle'
  if (v.ending >= 0) return endings[v.ending][0]
  if (!s.remaining) return isFinal(v) ? 'Open the last lock' : 'Take the stairs'
  if (v.below) return 'Recover the chapel flame'
  const region = sounds[regionOf(v)]
  switch (stageOf(v)) {
    case 1:
      return 'Recover ' + region.first
    case 3:
      return (
        'Fetch the signal flame' +
        (v.bell >= 0 ? ' · Optional bell rescue' : '')
      )
    case 5:
      return 'Gather ' + region.last + ' · ' + (2 - s.remaining) + '/2'
    default:
      return 'Slay ' + voyageMonsters[guardId(v)][0]
  }
}

export function voyageStatus(s) {
  const v = s.voyage
  if (!v) return ''
  const sound = sounds[regionOf(v)]
  const stage = stageOf(v)
  const hint = v.below
    ? 'A curse brought you through this glass. Take the flame to leave with a training point and a clean slate.'
    : stage === 1 && !v.hunted
      ? 'Step on the lever to lock the hunter out of this region, or face it for a kill. Surviving hunters claim the shore.'
      : stage === 3 && v.bell >= 0
        ? 'Step on the bronze bell to call a lost sailor aboard before leaving.'
        : stage === 5
          ? 'Search beside a thin wall for a page. Wear a cursed relic down the stairs to enter the Inverse Chapel.'
          : stage % 2 === 0 && s.remaining
            ? voyageMonsters[guardId(v)][4]
            : ''
  return [
    v.ending >= 0 ? s.end : sound.story,
    v.ending < 0 ? hint : '',
    v.ending < 0 && hunt(s)
      ? sound.hunter + ' is hunting you across this region.'
      : '',
    'Sailors rescued ' +
      v.saved +
      ' · Hunters slain ' +
      v.hunts +
      ' · Pages found ' +
      v.pages,
  ]
    .filter(Boolean)
    .join('\n\n')
}

// Rescue, pursuit and exploration are independent. Each combination changes
// the fate of the harbour, with no random roll and no dependence on a romance.
const endings = [
  [
    'A pilotless sea',
    'The gates open on empty boats. A hunting horn carries out past the breakwater. Nobody lights a window.',
  ],
  [
    'The ink fleet',
    'You copy the lost pages onto white sails. They leave without crews, carrying the names of the dead home.',
  ],
  [
    'Still water',
    'The last hunter sinks. You tie a black ribbon to every empty berth and stand the first quiet watch alone.',
  ],
  [
    'The register',
    'The hunters are dead. At the inquest you read every entry in the ledger, including the name of the person who sold the boats.',
  ],
  [
    'A boat at dusk',
    'The few you brought home learn to scull in the dark. The hunters never catch their little boat twice.',
  ],
  [
    'The hidden quay',
    'By the light of a stolen chart the survivors find a harbour behind the cliffs. No bell betrays it.',
  ],
  [
    'The rescue watch',
    'Free of the hunt, your crew puts out again at dawn. This time the harbour pays them for every life they save.',
  ],
  [
    'Names on the wall',
    'Your crew nails the pages to the town hall. Before morning a dozen families arrive with tools to break the remaining chains.',
  ],
  [
    'The floating town',
    'The hunters keep the shore. Your sailors lash their ships together and open a school on the broadest deck.',
  ],
  [
    'The other passage',
    'The crew follows the route in the margin. When the hunters reach the lock they find only an empty sea and a single drifting hat.',
  ],
  [
    'All hands',
    'A living crew hauls the bell onto the quay. The rope passes from hand to hand until the last child has had a turn.',
  ],
  [
    'Room for all',
    'The sailors read the contract aloud, then feed it to the beacon. Far below, the cells open. By morning the whole coast is singing.',
  ],
]

function outcome(v) {
  return (
    (v.saved >= 7 ? 8 : v.saved ? 4 : 0) +
    (v.hunts >= 5 ? 2 : 0) +
    Number(v.pages >= 4)
  )
}

function finish(s, api) {
  const v = s.voyage
  v.ending = outcome(v)
  const [title, text] = endings[v.ending]
  s.end = title + '. ' + text
  api.note(s, s.end)
}

export function embark(s, kind, api) {
  if (
    !['campaign', 'abyss'].includes(kind) ||
    !s.town ||
    !s.hp ||
    s.end ||
    s.voyage ||
    s.branch ||
    s.daily ||
    s.custom
  )
    return false
  s.voyage = {
    kind,
    floor: 1,
    below: false,
    saved: 0,
    hunts: 0,
    pages: 0,
    bell: -1,
    ending: -1,
    hunted: false,
    page: false,
    pulse: 0,
  }
  s.started = s.created = true
  sail(s, api)
  return true
}

// The engine uses depth to select one of three supply tiers. Keep the voyage
// number separate so legacy save slots, maps and town inventories stay valid.
function supplyDepth(v) {
  const chapter = Math.min(2, Math.floor((v.floor - 1) / 20))
  return chapter * 4 + (v.below ? 0 : [0, 1, 0, 3, 2, 3][stageOf(v) - 1])
}

function sail(s, api, survivor = null) {
  const v = s.voyage
  const stage = stageOf(v)
  const region = regionOf(v)
  const sound = sounds[region]
  const depth = supplyDepth(v)
  const bounty = s.bounty
  const world = s.world
  const seed =
    world ^ Math.imul(v.floor, 0x74d829b1) ^ (v.below ? 0x95ab6739 : 0)
  const pick = random(seed)
  const cycles = Math.floor((v.floor - 1) / 60)
  // A one-way voyage discards the previous map. Retire only unclaimed
  // chests, leaving carried or banked relics and their curses untouched.
  for (const id of Object.values(s.loot))
    if (/^relic\d+$/.test(id) && s.relics[id]?.number > 24) delete s.relics[id]
  s.visited = {}
  s.depth = depth
  delete s.flags['lever' + depth]
  delete s.flags['secret' + depth]
  v.pulse = 0
  v.bell = -1
  v.page = false
  if (stage === 1) v.hunted = false
  s.world = seed >>> 0
  try {
    api.enter(s, depth)
  } finally {
    s.world = world
  }
  s.bounty = stage === 1 ? 0 : bounty
  s.rested = false
  // Surface echoes belong to the lighthouse campaign, not this passage.
  for (const [i, name] of Object.entries(s.loot))
    if (name === 'Survivor') delete s.loot[i]
  const vacant = [...s.map].flatMap((tile, i) =>
    tile === '.' &&
    !s.terrain[i] &&
    !s.loot[i] &&
    !s.foes.some((f) => f.pos === i)
      ? [i]
      : [],
  )
  vacant.sort((a, b) => distance(s.pos, a) - distance(s.pos, b))
  if (stage === 1) {
    // Put the sluice within sight. Even a hero without teleportation or
    // stealth can choose to spare all ten hunters.
    const old = Object.keys(s.terrain).find((key) => s.terrain[key] === 'lever')
    const index = vacant.findIndex((p) => {
      if (distance(p, s.pos) > 4) return false
      const steps = api.path(s, s.pos, p).length
      return steps >= 2 && steps <= 4
    })
    if (index >= 0) {
      delete s.terrain[old]
      const [lever] = vacant.splice(index, 1)
      s.terrain[lever] = 'lever'
      s.charted.push(lever)
    }
  }
  if (stage === 3) {
    v.bell = vacant.pop()
    s.terrain[v.bell] = 'cache'
    s.charted.push(v.bell)
  }
  if (!v.hunted) {
    const type = 'hunter' + region
    const max = voyageMonsters[type][2] + cycles * 75 + s.cycle * 6
    s.foes.push({
      type,
      pos: vacant.pop(),
      hp: survivor?.hp ?? max,
      max,
      ice: 0,
      hits: 0,
      pursuer: true,
      boss: true,
    })
  }
  const guard = s.foes.find((f) => f.mark)
  if (guard) {
    guard.type = guardId(v)
    guard.hp = guard.max =
      voyageMonsters[guard.type][2] + cycles * 120 + s.cycle * 6
  }
  for (const f of s.foes)
    if (!f.mark && !f.pursuer && !f.ghost) {
      f.hp += cycles * 38 + region * 2
      f.max = f.hp
    }
  // Lay connected strips so frost bridges and oil fires are useful.
  let at = vacant[pick(vacant.length)]
  for (let n = 0; n < 8 && vacant.length; n++) {
    s.terrain[at] = v.below ? 'oil' : sound.ground
    vacant.splice(vacant.indexOf(at), 1)
    const next = dirs.map((d) => at + d).filter((i) => vacant.includes(i))
    const choices = next.length ? next : vacant
    at = choices[pick(choices.length)]
  }
  api.prepare(s)
  if (stage === 1) {
    api.note(s, sound.story)
    api.note(
      s,
      'The lever shuts the hunter out alive. Leave it alone to hunt them down.',
    )
    if (v.floor !== 1) {
      s.town = true
      s.hp = api.stats(s).HP
      s.mp = api.stats(s).MP
      s.poison = 0
    }
  }
  if (stage === 3)
    api.note(
      s,
      'A sailor is trapped below. Step on the bronze bell to call them aboard.',
    )
  if (stage === 5 && !v.below)
    api.note(
      s,
      'Search thin walls for a page. A worn curse opens another way down.',
    )
  if (v.below)
    api.note(
      s,
      'A curse bends the stairs through the Inverse Chapel. The flame here can cleanse you.',
    )
  api.note(s, voyageTitle(s) + ' · ' + voyageObjective(s))
}

// Allies and ongoing effects may kill the hunter after voyageTurn, even
// on the last turn before taking the stairs.
function trackHunter(s, api) {
  const v = s.voyage
  const pursuer = hunt(s)
  if (pursuer && stageOf(v) === 1 && s.flags['lever' + s.depth]) {
    s.foes.splice(s.foes.indexOf(pursuer), 1)
    v.hunted = true
    api.note(
      s,
      'The sluice falls. ' +
        sounds[regionOf(v)].hunter +
        ' retreats to the shore.',
    )
    return
  }
  if (!v.hunted && !pursuer) {
    v.hunted = true
    v.hunts++
    api.note(s, sounds[regionOf(v)].hunter + ' will never follow another boat.')
  }
  return pursuer
}

export function descend(s, api) {
  const v = s.voyage
  if (!v || s.end || !s.hp || s.town || s.remaining || s.map[s.pos] !== '>')
    return false
  const pursuer = trackHunter(s, api)
  if (isFinal(v)) {
    finish(s, api)
    return true
  }
  if (v.below) {
    for (const id of Object.values(s.gear))
      if (s.relics[id]) s.relics[id].cursed = false
    s.training++
    api.note(s, 'The glass cracks. Worn curses fall away. +1 training.')
  }
  v.below =
    !v.below &&
    stageOf(v) === 5 &&
    Object.values(s.gear).some((id) => s.relics[id]?.cursed)
  if (!v.below) v.floor++
  sail(s, api, stageOf(v) === 1 ? null : pursuer)
  return true
}

export function voyageTurn(s, api) {
  const v = s.voyage
  if (!v || s.end || s.town) return
  const region = regionOf(v)
  const sound = sounds[region]
  if (s.pos === v.bell) {
    v.bell = -1
    v.saved++
    s.tonics++
    api.note(
      s,
      'One more voice joins the crew. The sailor shares a mana tonic.',
    )
  }
  if (stageOf(v) === 5 && !v.below && !v.page && s.flags['secret' + s.depth]) {
    v.page = true
    v.pages++
    s.gold += 15
    api.note(s, 'Lost page. ' + sound.secret + ' +15 gold.')
  }
  const pursuer = trackHunter(s, api)
  v.pulse = (v.pulse + 1) % 4
  if (v.pulse) return
  // Beyond normal detection range, hunters still follow the player's trail.
  if (pursuer && !pursuer.ice && !s.effects.hide) {
    const route = api.path(
      s,
      pursuer.pos,
      s.pos,
      s.foes.map((f) => f.pos),
    )
    if (route.length > 10) pursuer.pos = route[0]
  }
  const guard = s.foes.find((f) => f.mark)
  if (
    !guard ||
    guard.ice ||
    distance(guard.pos, s.pos) > 4 ||
    !api.targets(s, 4).includes(guard)
  )
    return
  switch (region) {
    case 0:
      s.ward = 0
      break
    case 1:
      s.poison = Math.max(s.poison, 2)
      break
    case 2:
      s.gold = Math.max(0, s.gold - 3)
      break
    case 3:
      s.stone = 0
      break
    case 4:
      s.mp = Math.max(0, s.mp - 2)
      break
    case 5:
      for (const [p, tile] of Object.entries(s.terrain)) {
        if (s.havoc && tile === 'oil' && distance(+p, guard.pos) <= 4) {
          delete s.terrain[p]
          s.havoc.fire[p] = 3
        }
      }
      break
    case 6:
      guard.hp = Math.min(guard.max, guard.hp + 6)
      break
    case 7:
      s.wear += 4
      break
    case 8:
      s.effects.hide = s.effects.sight = 0
      break
    case 9:
      s.ward = 0
      s.mp = Math.max(0, s.mp - 2)
      break
  }
  api.note(s, sound.threat)
}

export function validVoyage(s) {
  const v = s.voyage
  if (v === undefined) return true
  const within = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max
  if (
    !v ||
    !['campaign', 'abyss'].includes(v.kind) ||
    !within(v.floor, v.kind === 'campaign' ? 60 : Number.MAX_SAFE_INTEGER) ||
    !v.floor ||
    s.depth !== supplyDepth(v) ||
    s.branch ||
    s.custom ||
    s.daily ||
    !s.started ||
    !['below', 'hunted', 'page'].every((key) => typeof v[key] === 'boolean') ||
    !within(v.pulse, 3) ||
    (v.below && stageOf(v) !== 5)
  )
    return false
  const hunters = s.foes.filter((f) => f.pursuer)
  const guardians = s.foes.filter((f) => f.mark)
  const flames = Object.values(s.loot).filter((id) => id === 'Ember').length
  if (
    hunters.length > Number(!v.hunted) ||
    hunters.some((f) => f.type !== 'hunter' + regionOf(v) || f.mark) ||
    guardians.length > 1 ||
    guardians.some((f) => f.type !== guardId(v)) ||
    s.remaining !== guardians.length + flames ||
    (stageOf(v) % 2 === 0 && flames > 0) ||
    (v.page && (stageOf(v) !== 5 || v.below))
  )
    return false
  return (
    within(v.saved, Math.floor((v.floor + 3) / 6)) &&
    within(v.pages, Math.floor((v.floor + 1) / 6)) &&
    within(v.hunts, Math.ceil(v.floor / 6)) &&
    (v.bell === -1 ||
      (stageOf(v) === 3 &&
        within(v.bell, s.map.length - 1) &&
        s.map[v.bell] !== '#')) &&
    (s.end && s.hp
      ? isFinal(v) && v.ending === outcome(v) && !s.remaining
      : v.ending === -1)
  )
}
