// Rows describe a species. Each regional strain adds a second combat trait.
const families = [
  ['wolf', 10, 4, 'Nearby pack members strengthen each bite.'],
  ['goblin', 11, 4, 'Fires arrows and retreats when wounded.'],
  ['troll', 21, 6, 'Regenerates unless scorched.'],
  ['slime', 14, 3, 'Splits under a blade.'],
  ['mimic', 17, 6, 'Disguises itself as treasure until approached.'],
  ['necromancer', 16, 5, 'Raises a fallen monster once.'],
  ['dragon', 30, 8, 'Breathes fire across open ground.'],
  ['reaver', 16, 6, 'Hits harder below half health.'],
  ['golem', 27, 5, 'Resists physical attacks.'],
  ['harpy', 12, 5, 'Steals gold on contact.'],
  ['bat', 8, 3, 'Follows prey over long distances.'],
  ['elemental', 17, 5, 'Drains mana with ranged attacks.'],
]
const strains = [
  ['Cave', ''],
  ['Mire', ' Venomous.'],
  ['Rime', ' Drains mana.'],
  ['Iron', ' Thick hide.'],
  ['Ash', ' Fires burn hotter.'],
  ['Pearl', ' Its first wound absorbs 5 damage.'],
  ['Cantor', ' Restores 3 HP to a nearby ally every third turn.'],
  ['Brine', ' Takes half damage in water.'],
  ['Nettle', ' Spills venom when struck at close range.'],
  ['Gale', ' Flees for two turns when first wounded below half health.'],
  ['Tomb', ' Eats nearby corpses to mend its wounds.'],
  ['Rift', ' Shortens wards while adjacent.'],
  ['Leech', ' Drinks 1 HP from wounded prey on alternate turns in melee.'],
  [
    'Cinder',
    ' Shrugs off fire over time, but takes extra damage while frozen.',
  ],
  ['Legion', ' Takes 3 less damage while beside an ally.'],
  ['Hush', ' Shortens summoned aid within two steps.'],
  ['Mirror', ' Ranged hits cost the attacker 1 extra mana.'],
]
export const beasts = {}
for (const [family, [name, hp, power, hint]] of families.entries()) {
  for (const [tier, [prefix, extra]] of strains.entries()) {
    // Undertow strains are sidegrades. Their ID identifies a behaviour, not
    // an ever-increasing power level. Keep the first five save IDs intact.
    const rank = tier < 5 ? tier : 1 + ((tier - 5) % 4)
    beasts['beast' + family + 't' + tier] = [
      prefix + ' ' + name,
      16 + family,
      hp + rank * 2,
      power + Math.floor(rank / 2),
      hint + extra,
      family,
      tier,
    ]
  }
}
export const schoolNames = [
  'Elemental',
  'Necromancy',
  'Restoration',
  'Conjuration',
  'Illusion',
  'Divination',
  'Translocation',
  'Runic',
]
// name, mana, effect, magnitude, range, number of targets, description
const library = [
  [
    ['Spark', 2, 'fire', 3, 4, 1, 'Scorch one foe.'],
    ['Ice needle', 3, 'frost', 2, 5, 1, 'Freeze one foe for two turns.'],
    ['Forked flame', 5, 'fire', 5, 4, 2, 'Burn two foes.'],
    ['Blizzard', 9, 'frost', 5, 5, 9, 'Freeze nearby enemies.'],
    ['Thunderhead', 10, 'hit', 13, 6, 3, 'Blast three foes.'],
    ['Inferno', 14, 'fire', 20, 4, 12, 'Burn a whole room.'],
  ],
  [
    ['Chill touch', 2, 'drain', 3, 1, 1, 'Steal life at arm’s length.'],
    ['Raise skeleton', 5, 'summon', 6, 0, 0, 'Call a skeleton for six turns.'],
    ['Soul harvest', 8, 'drain', 4, 3, 3, 'Drain three souls.'],
    ['Death ward', 7, 'revive', 8, 0, 0, 'Survive one fatal blow at 8 health.'],
    ['Grave frost', 8, 'frost', 9, 2, 5, 'Freeze nearby foes.'],
    ['Requiem', 12, 'drain', 9, 5, 5, 'Steal life from five foes.'],
  ],
  [
    ['Field dressing', 2, 'heal', 3, 0, 0, 'Bind a small wound.'],
    ['Cleanse', 2, 'cure', 0, 0, 0, 'Purge venom and injury.'],
    ['Regeneration', 6, 'regen', 6, 0, 0, 'Heal 3 each turn for six turns.'],
    ['Sanctuary', 6, 'shield', 8, 0, 0, 'Gain a ward for eight turns.'],
    [
      'Resurrection',
      13,
      'revive',
      25,
      0,
      0,
      'Return once with up to 25 health.',
    ],
    ['Renewal', 11, 'heal', 32, 0, 0, 'Restore a major wound.'],
  ],
  [
    ['Summon wolf', 4, 'summon', 5, 0, 0, 'Call a wolf for five turns.'],
    [
      'Spectral armour',
      6,
      'armour',
      5,
      0,
      0,
      'Gain seven armour for five turns.',
    ],
    [
      'Arcane servant',
      8,
      'summon',
      12,
      0,
      0,
      'Call a servant for twelve turns.',
    ],
    ['Briar wall', 5, 'frost', 1, 2, 6, 'Root nearby enemies.'],
    ['Call raven', 3, 'reveal', 8, 0, 0, 'Scout eight tiles around you.'],
    [
      'Elder sentinel',
      12,
      'summon',
      20,
      0,
      0,
      'Call a sentinel for twenty turns.',
    ],
  ],
  [
    ['Blur', 3, 'shield', 3, 0, 0, 'Reduce damage for three turns.'],
    ['Invisibility', 5, 'hide', 4, 0, 0, 'Slip past enemies for four turns.'],
    ['Mirror image', 7, 'hide', 6, 0, 0, 'Confuse enemies for six turns.'],
    ['Fear', 6, 'fear', 4, 4, 3, 'Drive three enemies back.'],
    ['Waking dream', 10, 'sleep', 4, 5, 5, 'Halt five foes for four turns.'],
    [
      'Phantom host',
      11,
      'summon',
      16,
      0,
      0,
      'Conjure attackers for sixteen turns.',
    ],
  ],
  [
    ['Detect treasure', 2, 'treasure', 0, 0, 0, 'Mark all remaining loot.'],
    ['Reveal traps', 2, 'traps', 0, 0, 0, 'Locate spikes and pressure plates.'],
    [
      'Identify',
      4,
      'identify',
      0,
      0,
      0,
      'Name the first sealed item in your pack.',
    ],
    ['Far sight', 5, 'reveal', 12, 0, 0, 'Survey twelve tiles around you.'],
    [
      'True sight',
      6,
      'sight',
      12,
      0,
      0,
      'Extend torchlight and expose mimics.',
    ],
    ['Cartographer', 11, 'reveal', 50, 0, 0, 'Map the entire floor.'],
  ],
  [
    [
      'Blink',
      3,
      'blink',
      3,
      0,
      0,
      'Jump up to three steps towards the objective.',
    ],
    ['Recall', 4, 'home', 0, 0, 0, 'Return to the entrance.'],
    [
      'Teleport other',
      6,
      'banish',
      1,
      4,
      1,
      'Send a foe to an empty distant tile.',
    ],
    ['Town portal', 8, 'town', 0, 0, 0, 'Visit town even in combat.'],
    [
      'Long stride',
      7,
      'blink',
      7,
      0,
      0,
      'Jump up to seven steps towards the objective.',
    ],
    ['Dispersal', 12, 'banish', 3, 5, 3, 'Scatter three foes.'],
  ],
  [
    [
      'Explosive glyph',
      4,
      'glyph',
      14,
      0,
      0,
      'Trap your current tile for 14 damage.',
    ],
    ['Binding rune', 5, 'sleep', 3, 4, 2, 'Halt two enemies for three turns.'],
    ['Enchant weapon', 7, 'edge', 10, 0, 0, 'Add six damage for ten turns.'],
    [
      'Seal of iron',
      9,
      'armour',
      12,
      0,
      0,
      'Gain seven armour for twelve turns.',
    ],
    ['Rune of ruin', 9, 'glyph', 35, 0, 0, 'Trap this tile for 35 damage.'],
    ['World breaker', 12, 'hit', 25, 5, 2, 'Strike two foes with runic force.'],
  ],
]
export const magic = {}
for (const [i, rows] of library.entries())
  for (const [
    j,
    [name, cost, kind, power, range, count, help],
  ] of rows.entries())
    magic[name] = {
      school: schoolNames[i],
      tier: Math.floor(j / 2),
      cost,
      kind,
      power,
      range,
      count,
      help,
    }
// Paired incantations use two existing spell effects in order. Offensive
// riders apply only to the original targets that survived the first effect.
// Each page unlocks four spells in each of the three regions.
// name, mana, first effect, strength, range, targets, second effect, strength
const pairings = [
  [
    ['Kiln breath', 3, 'fire', 5, 1, 1, 'shield', 2],
    ['Rime hook', 4, 'frost', 2, 4, 1, 'edge', 3],
    ['Glass lance', 4, 'hit', 6, 5, 1, 'glyph', 8],
    ['Wildfire', 5, 'fire', 3, 3, 2, 'fear', 2],
    ['White squall', 7, 'frost', 6, 3, 3, 'shield', 3],
    ['Scalding spray', 7, 'fire', 8, 2, 4, 'hide', 2],
    ['Cloudburst', 8, 'hit', 11, 5, 2, 'sleep', 2],
    ['Basalt skin', 8, 'armour', 6, 0, 0, 'glyph', 18],
    ['Furnace heart', 11, 'fire', 18, 2, 5, 'regen', 4],
    ['Northern lights', 12, 'frost', 12, 6, 4, 'sight', 10],
    ['Cyclone', 14, 'hit', 14, 5, 6, 'banish', 1],
    ['Red eclipse', 16, 'fire', 24, 6, 8, 'edge', 8],
  ],
  [
    ['Bone needle', 3, 'drain', 2, 2, 1, 'fear', 2],
    ['Coffin nail', 4, 'hit', 5, 4, 1, 'summon', 2],
    ['Corpse candle', 4, 'fire', 4, 4, 1, 'sight', 6],
    ['Grave dirt', 5, 'glyph', 12, 0, 0, 'summon', 3],
    ['Blood compact', 6, 'drain', 6, 3, 1, 'edge', 5],
    ['Pallbearer', 7, 'summon', 8, 0, 0, 'shield', 4],
    ['Cold embrace', 8, 'drain', 5, 2, 3, 'sleep', 2],
    ['Dust to dust', 9, 'drain', 8, 4, 2, 'banish', 1],
    ['Wake the barrow', 11, 'fear', 5, 5, 5, 'summon', 12],
    ['Thirteenth bell', 13, 'drain', 13, 6, 3, 'revive', 8],
    ['King of worms', 14, 'drain', 10, 3, 6, 'summon', 16],
    ['Last procession', 15, 'revive', 24, 0, 0, 'hide', 5],
  ],
  [
    ['Salt rinse', 3, 'heal', 4, 0, 0, 'cure', 0],
    ['Warm compress', 4, 'heal', 3, 0, 0, 'regen', 3],
    ['Lifeline', 5, 'heal', 6, 0, 0, 'shield', 2],
    ['Pilgrim light', 4, 'heal', 4, 0, 0, 'reveal', 6],
    ['Monastery tea', 7, 'cure', 0, 0, 0, 'regen', 6],
    ['Last rites', 7, 'revive', 6, 0, 0, 'cure', 0],
    ['Safe haven', 8, 'heal', 13, 0, 0, 'hide', 3],
    ['Suture', 9, 'heal', 15, 0, 0, 'armour', 4],
    ['Golden fleece', 10, 'regen', 8, 0, 0, 'armour', 6],
    ['Bright vigil', 12, 'heal', 22, 0, 0, 'summon', 9],
    ['Mercy of dawn', 13, 'heal', 27, 0, 0, 'revive', 12],
    ['Hallowed ground', 15, 'heal', 32, 0, 0, 'glyph', 38],
  ],
  [
    ['Ember moth', 3, 'fire', 2, 3, 1, 'summon', 3],
    ['Salt hound', 4, 'summon', 4, 0, 0, 'traps', 0],
    ['Marsh wisp', 5, 'summon', 4, 0, 0, 'treasure', 0],
    ['Iron thorns', 5, 'glyph', 10, 0, 0, 'armour', 2],
    ['Night watch', 7, 'summon', 7, 0, 0, 'sight', 8],
    ['Shale giant', 8, 'summon', 8, 0, 0, 'armour', 4],
    ['Frost hawk', 8, 'frost', 6, 6, 2, 'summon', 5],
    ['Unseen knife', 9, 'summon', 8, 0, 0, 'edge', 6],
    ['Tide rider', 10, 'summon', 10, 0, 0, 'blink', 6],
    ['White hart', 12, 'summon', 13, 0, 0, 'regen', 6],
    ['Clockwork legion', 14, 'summon', 17, 0, 0, 'glyph', 32],
    ['Star serpent', 16, 'hit', 19, 5, 4, 'summon', 18],
  ],
  [
    ['Smoke bomb', 3, 'fear', 2, 2, 2, 'hide', 1],
    ['Hedge maze', 4, 'sleep', 2, 3, 1, 'glyph', 8],
    ['Borrowed face', 4, 'hide', 2, 0, 0, 'identify', 0],
    ['Whisper blade', 5, 'hide', 2, 0, 0, 'edge', 3],
    ['Shadow lantern', 6, 'hide', 3, 0, 0, 'sight', 8],
    ['False trail', 7, 'hide', 4, 0, 0, 'glyph', 16],
    ['Empty cradle', 8, 'sleep', 4, 4, 3, 'hide', 2],
    ['Black dog', 9, 'fear', 5, 3, 4, 'edge', 6],
    ['Witching hour', 10, 'sleep', 5, 4, 4, 'regen', 5],
    ['Ghost dance', 12, 'hide', 5, 0, 0, 'summon', 10],
    ['Panic room', 13, 'fear', 7, 6, 6, 'armour', 8],
    ['Long nightmare', 15, 'sleep', 7, 6, 8, 'edge', 9],
  ],
  [
    ['Dowsing rod', 3, 'treasure', 0, 0, 0, 'traps', 0],
    ['Surveyor', 4, 'reveal', 7, 0, 0, 'traps', 0],
    ['Assay', 5, 'identify', 0, 0, 0, 'treasure', 0],
    ['Omen', 4, 'sight', 5, 0, 0, 'shield', 2],
    ['Star chart', 6, 'reveal', 14, 0, 0, 'treasure', 0],
    ['Augury', 7, 'sight', 8, 0, 0, 'edge', 6],
    ['Forked path', 7, 'reveal', 10, 0, 0, 'blink', 4],
    ['Blind spot', 8, 'hit', 13, 7, 1, 'sight', 12],
    ['Forewarning', 10, 'revive', 13, 0, 0, 'traps', 0],
    ['Glass eye', 11, 'reveal', 50, 0, 0, 'identify', 0],
    ['Fate of kings', 13, 'reveal', 50, 0, 0, 'revive', 10],
    ['Inner eye', 14, 'reveal', 50, 0, 0, 'sight', 25],
  ],
  [
    ['Quickstep', 3, 'blink', 2, 0, 0, 'shield', 2],
    ['Sidestep', 4, 'blink', 3, 0, 0, 'hide', 1],
    ['Escape hatch', 4, 'home', 0, 0, 0, 'glyph', 9],
    ['Skirmish', 5, 'blink', 3, 0, 0, 'edge', 3],
    ['Undertow', 6, 'banish', 1, 3, 1, 'shield', 4],
    ['Anchor line', 7, 'home', 0, 0, 0, 'regen', 5],
    ['Rift stitch', 8, 'banish', 1, 4, 2, 'glyph', 15],
    ['Long shadow', 9, 'blink', 7, 0, 0, 'hide', 3],
    ['Cast adrift', 10, 'banish', 1, 6, 3, 'fear', 4],
    ['Ice floe', 12, 'frost', 8, 5, 4, 'blink', 7],
    ['Shore leave', 13, 'home', 0, 0, 0, 'cure', 0],
    ['Event horizon', 15, 'banish', 1, 6, 6, 'sleep', 6],
  ],
  [
    ['Chalk circle', 3, 'glyph', 8, 0, 0, 'shield', 2],
    ['Kindling mark', 4, 'fire', 5, 3, 1, 'glyph', 10],
    ['Stone script', 4, 'armour', 2, 0, 0, 'edge', 2],
    ['Waymark', 5, 'glyph', 12, 0, 0, 'blink', 3],
    ['Harpoon seal', 6, 'edge', 5, 0, 0, 'shield', 4],
    ['Cold iron', 7, 'frost', 8, 2, 2, 'armour', 4],
    ['Broken lock', 8, 'hit', 15, 3, 1, 'glyph', 20],
    ['Charm of nettles', 9, 'glyph', 22, 0, 0, 'regen', 5],
    ['Oath of stone', 11, 'armour', 8, 0, 0, 'shield', 8],
    ['Dragon script', 12, 'fire', 14, 5, 4, 'glyph', 26],
    ['Rune of exile', 13, 'hit', 22, 6, 2, 'fear', 6],
    ['Final inscription', 16, 'glyph', 48, 0, 0, 'revive', 20],
  ],
]
const effectHelp = {
  hit: (p) => 'Hit for ' + p + ' + INT',
  fire: (p) => 'Burn for ' + p + ' + INT, then 2 per turn',
  frost: (p) => 'Freeze and hit for ' + p + ' + INT',
  drain: (p) => 'Drain ' + p + ' + INT life',
  fear: (p) => 'Repel for ' + p + ' turns',
  sleep: (p) => 'Halt for ' + p + ' turns',
  banish: () => 'Banish to distant ground',
  summon: (p) => 'Summon aid for ' + p + ' turns',
  shield: (p) => 'Ward for ' + p + ' turns',
  edge: (p) => '+6 attack for ' + p + ' turns',
  armour: (p) => '+7 armour for ' + p + ' turns',
  heal: (p) => 'Heal ' + p + ' + INT',
  cure: () => 'Cure poison and injury',
  regen: (p) => 'Heal 3 each turn for ' + p + ' turns',
  hide: (p) => 'Vanish for ' + p + (p === 1 ? ' turn' : ' turns'),
  revive: (p) => 'Return once with up to ' + p + ' HP',
  reveal: (p) => 'Chart ' + (p === 50 ? 'the whole floor' : p + ' steps'),
  traps: () => 'Mark traps',
  treasure: () => 'Mark loot',
  identify: () => 'Identify a sealed item',
  sight: (p) => 'See hidden foes for ' + p + ' turns',
  home: () => 'Return to the entrance',
  blink: (p) => 'Blink up to ' + p + ' steps',
  glyph: (p) => 'Leave a ' + p + ' damage glyph',
}
for (const [school, rows] of pairings.entries()) {
  for (const [
    row,
    [name, cost, kind, power, range, count, second, strength],
  ] of rows.entries()) {
    const aim = count
      ? ' · up to ' +
        count +
        (count === 1 ? ' foe' : ' foes') +
        ' within ' +
        range +
        (range === 1 ? ' step' : ' steps')
      : ''
    const target = ['fear', 'sleep', 'banish'].includes(second)
    magic[name] = {
      school: schoolNames[school],
      tier: Math.floor(row / 4),
      cost,
      kind,
      power,
      range,
      count,
      help:
        effectHelp[kind](power) +
        aim +
        '. ' +
        effectHelp[second](strength) +
        '.',
      rider: { kind: second, power: strength, count: target ? count : 0 },
    }
  }
}
export const tomes = Object.entries(magic).map(([id, m]) => [
  id,
  m.cost,
  m.help,
])
export const talents = {
  Vanguard: ['Bulwark', 'Riposte', 'Titan'],
  Mystic: ['Scholar', 'Channel', 'Archmage'],
  Ranger: ['Tracker', 'Forager', 'Deadeye'],
}
export const perks = {
  Bulwark: '+1 armour',
  Riposte: '+3 melee',
  Titan: '+16 health',
  Scholar: '+8 mana',
  Channel: '+1 mana when waiting',
  Archmage: '+5 spell power',
  Tracker: '+2 vision',
  Forager: '+1 herb per kill',
  Deadeye: '+20% critical chance',
}
export const backgrounds = {
  Sailor: 'Fishing yields two catches',
  Smith: 'Half-price repairs',
  Herbalist: 'Double healing flasks when brewing',
}
