export const portraits = [
  {
    id: 0,
    name: 'Kael',
    title: 'Harbour Warden',
    gender: 'Male',
    role: 'Warden',
    origin: 'Sailor',
    bio: 'Salt-bitten watchman of Greyhaven’s outer pier, first to spot the dark lighthouse.',
  },
  {
    id: 1,
    name: 'Torsten',
    title: 'Ironclad Knight',
    gender: 'Male',
    role: 'Warden',
    origin: 'Smith',
    bio: 'Veteran of the northern sea-forts who trusts riveted iron more than omens.',
  },
  {
    id: 2,
    name: 'Soren',
    title: 'Tidecaller Seer',
    gender: 'Male',
    role: 'Seer',
    origin: 'Herbalist',
    bio: 'Reads storm-signs in the tidewrack and steeps cold-water wards before dawn.',
  },
  {
    id: 3,
    name: 'Bram',
    title: 'Cliff Scout',
    gender: 'Male',
    role: 'Scout',
    origin: 'Sailor',
    bio: 'Knows every smuggling stair and sea-cave from Greyhaven to Stormgate.',
  },
  {
    id: 4,
    name: 'Eirik',
    title: 'Beacon Keeper',
    gender: 'Male',
    role: 'Warden',
    origin: 'Smith',
    bio: 'Tended the brass lens and oil-flames until the night the beacon went out.',
  },
  {
    id: 5,
    name: 'Astrid',
    title: 'Shieldmaiden',
    gender: 'Female',
    role: 'Warden',
    origin: 'Smith',
    bio: 'Sworn to hold the harbour breakwater against whatever climbs out of the swell.',
  },
  {
    id: 6,
    name: 'Nadia',
    title: 'Salt Oracle',
    gender: 'Female',
    role: 'Seer',
    origin: 'Herbalist',
    bio: 'Charts the false stars over the shoals and keeps the harbour’s oldest rites.',
  },
  {
    id: 7,
    name: 'Freya',
    title: 'Fen Tracker',
    gender: 'Female',
    role: 'Scout',
    origin: 'Herbalist',
    bio: 'Tracks the salt-marsh paths by ear and brews bitter fever-tonics.',
  },
  {
    id: 8,
    name: 'Signe',
    title: 'Storm Captain',
    gender: 'Female',
    role: 'Scout',
    origin: 'Sailor',
    bio: 'Brought three schooners home through winter shoals nobody else dared sail.',
  },
  {
    id: 9,
    name: 'Ylva',
    title: 'Ash Mystic',
    gender: 'Female',
    role: 'Seer',
    origin: 'Smith',
    bio: 'Scholar of sealed relics who knows better than to trust an unsigned rune.',
  },
]

export const portraitCount = portraits.length

export const portraitNames = {
  Male: [
    'Kael',
    'Torsten',
    'Soren',
    'Bram',
    'Eirik',
    'Halvor',
    'Rowan',
    'Orin',
    'Leif',
    'Callum',
    'Stellan',
    'Gunnar',
  ],
  Female: [
    'Astrid',
    'Nadia',
    'Freya',
    'Signe',
    'Ylva',
    'Maren',
    'Ingrid',
    'Tove',
    'Solveig',
    'Linnea',
    'Bryn',
    'Klara',
  ],
}

export function portraitPos(id) {
  const safe = Number.isInteger(id) && id >= 0 && id < portraitCount ? id : 0
  const col = safe % 5
  const row = Math.floor(safe / 5)
  return `${(col * 100) / 4}% ${row * 100}%`
}
