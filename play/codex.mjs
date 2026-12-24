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
]
export const beasts = {}
for (const [family, [name, hp, power, hint]] of families.entries()) {
  for (const [tier, [prefix, extra]] of strains.entries()) {
    beasts['beast' + family + 't' + tier] = [
      prefix + ' ' + name,
      16 + family,
      hp + tier * 2,
      power + Math.floor(tier / 2),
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
