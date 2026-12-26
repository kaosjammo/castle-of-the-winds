import { width, floors, towns } from './world.mjs?v=7.0'
import { people, coast, bond, places, social } from './story.mjs?v=7.0'

// The first clue sits in a street. The next is hidden by one of the two
// permanent chest landmarks. A breached wall cannot move a clue.
const trails = [
  [
    0,
    'Unpick the black net',
    'a lead sinker marked with two birthdays',
    'Mark a berth for each brother',
    'Teach them the family knot',
  ],
  [
    5,
    'Read the stamp on the anvil',
    'a cuff stamped with the magistrate’s crest',
    'Give the mould to the school',
    'Let the prisoners strike the first bell',
  ],
  [
    1,
    'Follow the trail of purple chalk',
    'the guild’s original list of free medicines',
    'Train a second healer',
    'Open a night clinic',
  ],
  [
    8,
    'Fish out the other boot',
    'a levy notice bearing a pardon',
    'Send the uniform back',
    'Sew it into a quilt',
  ],
  [
    2,
    'Copy the damaged oath',
    'the missing verb cut into a sandstone lintel',
    'Teach the new reading in public',
    'Write to every prisoner',
  ],
  [
    3,
    'Find the owner of the medals',
    'a dispatch ordering the retreat',
    'Hang the medals on the bridge',
    'Return them to the families',
  ],
  [
    6,
    'Trace the notches on the pear tree',
    'a compass scratched with the route to the tent',
    'Mark the path with cairns',
    'Lead the first search party',
  ],
  [
    7,
    'Lift the loose floorboard',
    'the list of soldiers who never enlisted',
    'Issue new names',
    'Hide the register with the families',
  ],
  [
    0,
    'Check the depth at low tide',
    'a copper sounding line cut two feet short',
    'Lay buoys across the reef',
    'Train a new pilot',
  ],
  [
    1,
    'Examine the auction catalogue',
    'a deed signed by the first tenants',
    'Give each tenant a share',
    'Put the estate in trust',
  ],
  [
    5,
    'Compare the brands on the blades',
    'a pay chit from the quarantine fleet',
    'Call an open vote',
    'Split the company and escort the sick',
  ],
  [
    1,
    'Weigh the heaviest cabbage',
    'a customs seal carved from a turnip',
    'Run a decoy boat',
    'Give the dock guard a share of the medicine',
  ],
  [
    8,
    'Listen below the planks',
    'a brass key engraved with the date of your first wedding',
    'Give the key back to Aurel',
    'Open the old room together',
  ],
  [
    2,
    'Check the lamp beside the altar',
    'a glass seed still warm from the wick',
    'Plant the seed by the graves',
    'Share cuttings with the town',
  ],
  [
    3,
    'Count the jury’s empty mugs',
    'a summons served after death',
    'Pay the jurors in passage',
    'Put their names on the roll',
  ],
  [
    5,
    'Inspect the candle moulds',
    'a wax impression of the statue’s jaw',
    'Restore the old smile',
    'Give the statue a gold tooth',
  ],
  [
    3,
    'Tap the barrel under the stairs',
    'a copper funnel full of hail',
    'Send rain to the orchards',
    'Save the storm for the fire brigade',
  ],
  [
    0,
    'Roll the barrel onto the scales',
    'a royal warrant signed in vinegar',
    'Offer the officer an apprenticeship',
    'Pension him off with a boat',
  ],
  [
    1,
    'Follow a floating loaf',
    'a recipe written on prison linen',
    'Bake for the night shift',
    'Send the prisoners yeast',
  ],
  [
    8,
    'Try on the empty helmet',
    'a pearl with a tiny eye inside',
    'Set the diver free of the suit',
    'Sink the helmet in deep water',
  ],
  [
    2,
    'Run a thread through the shroud',
    'a silver needle pointing to a heartbeat',
    'Bring blankets to the ward',
    'Teach the nurses to follow the thread',
  ],
  [
    4,
    'Count the steps in the well',
    'a stone mason’s mark facing upwards',
    'Finish the stairs',
    'Lower a basket of food',
  ],
  [
    1,
    'Fill the cracked jug',
    'a miniature anchor baked into the glaze',
    'Build a porcelain harbour',
    'Launch the fleet with the spring tide',
  ],
  [
    0,
    'Pay the fare twice',
    'a ticket for a crossing that never happened',
    'Cancel tomorrow’s crossing',
    'Give the passenger the tiller',
  ],
  [
    2,
    'Whisper a lie beside the bell',
    'a confession scratched into the clapper',
    'Publish the confession',
    'Confront the prior in private',
  ],
  [
    6,
    'Wait for the lamb’s shadow',
    'a wolf’s tooth in a collar of wool',
    'Keep the shadow with the flock',
    'Introduce it to the sheepdogs',
  ],
  [
    7,
    'Follow the ink under the sill',
    'the missing treaty seal',
    'Read the treaty in the square',
    'Carry a copy to the other side',
  ],
  [
    5,
    'Sound the seam with a pick',
    'a splinter of bone that hums when struck',
    'Move the mine downhill',
    'Negotiate quiet hours',
  ],
  [
    6,
    'Check which way the seedlings lean',
    'a patrol badge tangled in roots',
    'Mark a rescue trail',
    'Send a search dog',
  ],
  [
    3,
    'Set out the extra bowl',
    'a spoon carved with a family name',
    'Find the boy’s aunt',
    'Invite the boy to cook',
  ],
  [
    4,
    'Look beneath the watchman’s visor',
    'a message tied to an owl’s feather',
    'Build a high roost',
    'Give the owls their own watch',
  ],
  [
    7,
    'Trace the loose red thread',
    'a caravan pennant woven into a map',
    'Send the thread across the pass',
    'Hang a lantern at every bend',
  ],
  [
    1,
    'Sift the flour backwards',
    'a sack of seed from a vanished valley',
    'Sow a communal field',
    'Return a handful to each farm',
  ],
  [
    0,
    'Cut the trunk’s mooring line',
    'a luggage tag from a floating railway',
    'Ballast the trunk with stones',
    'Give its owner a parachute',
  ],
  [
    4,
    'Step through the shadow arch',
    'a keystone with daylight on both sides',
    'Leave the gate open',
    'Appoint a gatekeeper',
  ],
  [
    8,
    'Haul on the rope from the clouds',
    'a ship’s log that ends above the weather',
    'Lower the wounded first',
    'Send up the doctors',
  ],
  [
    7,
    'Chalk a line along the wall',
    'a gate hinge polished by invisible hands',
    'Cut a new gate',
    'Move the barracks inside',
  ],
  [
    0,
    'Raise the sail in the boathouse',
    'a scrap of canvas smelling of feverfew',
    'Rig a hospital boat',
    'Send the sail to the island',
  ],
  [
    1,
    'Sit before the smallest mirror',
    'a childhood portrait folded into a razor case',
    'Arrange a family sitting',
    'Let the siblings keep the mirror',
  ],
  [
    3,
    'Look for the missing room key',
    'a brass number six on a travelling trunk',
    'Invite the room home',
    'Give it a forwarding address',
  ],
  [
    1,
    'Balance the missing years',
    'a withdrawal slip signed by a child',
    'Return the years to the vault',
    'Fund a pension for the very old',
  ],
  [
    8,
    'Drop the letter into the surf',
    'a reply written on the inside of a shell',
    'Read it to the council',
    'Invite the sea to the negotiations',
  ],
  [
    7,
    'Turn out the governor’s pockets',
    'an iron key sewn into a hem',
    'Hide the keys in the laundry',
    'Give them to the prisoners’ families',
  ],
  [
    2,
    'Sing into the empty choir loft',
    'a tuning fork that remembers a lost verse',
    'Write the verse down',
    'Teach it to the street singers',
  ],
  [
    4,
    'Measure the crumbling steps',
    'a child’s blueprint on a sheet of slate',
    'Build a ramp to the council',
    'Turn the courtyard into a playground',
  ],
  [
    3,
    'Taste the soup with your eyes shut',
    'a map stitched into a kitchen cloth',
    'Host a reunion supper',
    'Start a register of missing families',
  ],
]
export function task(s, i) {
  const b = bond(s, i),
    p = people[i],
    row = trails[i]
  if (!row || b.quest >= 3) return
  const depth = p.town * 4 + (i % 4)
  const paused = !!s.voyage && b.quest === 1 && !b.clue
  return {
    paused,
    place: row[0],
    label: row[1],
    object: row[2],
    options: row.slice(3),
    depth,
    ready: b.friend >= 2 + 3 * b.quest,
    goal: [
      row[1] + ' · ' + places[row[0]] + ', ' + towns[p.town],
      paused
        ? 'This clue is on the coast. Load “Before the voyage” in Saves to search ' +
          floors[depth] +
          '.'
        : 'Find ' +
          row[2] +
          ' on floor ' +
          (1 + depth) +
          ' · ' +
          floors[depth] +
          '. Search beside the gold diamond.',
      'Decide with ' + p.name + ' what happens next.',
    ][b.quest],
  }
}
export function marker(s) {
  const c = s.coast,
    i = c?.tracking
  if (i == null || s.voyage || s.branch || s.custom || s.end) return -1
  const b = c.bonds[i]
  if (!b || b.quest !== 1 || b.clue || s.depth !== task(s, i).depth) return -1
  return i % 2 ? s.map.indexOf('C') : s.map.lastIndexOf('C')
}
export function searchTrail(s) {
  const at = marker(s)
  if (
    s.town ||
    at < 0 ||
    Math.max(
      Math.abs((s.pos % width) - (at % width)),
      Math.abs(Math.floor(s.pos / width) - Math.floor(at / width)),
    ) > 1
  )
    return ''
  const c = coast(s),
    i = c.tracking
  bond(s, i).clue = true
  delete c.tracking
  return 'Found ' + task(s, i).object + '. Return to ' + people[i].name + '.'
}
export function follow(s, i, a, place) {
  const c = coast(s),
    b = bond(s, i),
    t = task(s, i)
  if (
    !t?.ready ||
    (!s.town && !s.end) ||
    !s.hp ||
    s.custom ||
    c.furthest < people[i].town * 4 ||
    (i === 12 && !c.secret)
  )
    return ''
  if (a === 'track' && !t.paused && b.quest === 1 && !b.clue && !s.end) {
    c.tracking = i
    return t.goal
  }
  const finish =
    a === 'resolve' && b.quest === 2 && (place === 0 || place === 1)
  if (!(
    (a === 'inspect' && b.quest === 0 && place === t.place) ||
    (a === 'deliver' && b.quest === 1 && b.clue) ||
    finish
  ))
    return ''
  let line = social(s, i, 'completeTrail')
  if (line && discoveries[i] && !finish) {
    line = discoveries[i][b.quest - 1]
    c.history.at(-1).text = line
  }
  if (!line) return ''
  delete b.clue
  if (c.tracking === i) delete c.tracking
  b.friend = Math.min(14, b.friend + 1)
  if (finish) {
    b.decision = place
    const region = people[i].town
    if (place === 0) s.rep[region]++
    else b.trust += 2
    const record =
      t.options[place] +
      ' · ' +
      (place === 0 ? 'Town reputation +1' : 'Trust +2')
    c.history.at(-1).text = record + '\n' + line
    return record + '\n' + line
  }
  return line
}

export const discoveries = [
  [
    'Two strands of hair, one grey and one still the colour of straw. Edda winds them round her little finger. “He went into the water at twenty. Which one of them got to grow old?”',
    'Edda holds the sinker to her good ear. Two voices count down together. At zero, a second boat puts in beside the first.',
  ],
  [
    'The stamp reads RETURN TO SCHOOLHOUSE. Soren puts his thumb over the part where somebody ground away a child’s name.',
    'The crest is on the inside of the cuff. “He tried the things on himself. He knew exactly how tight they were.”',
  ],
  [
    'Each chalk mark is a house where a doctor turned away. The last is on Mara’s own step.',
    '“Free from the day the guild was founded.” Mara laughs once, without much pleasure, and slides the list under the magistrate’s door.',
  ],
  [
    'The boots are different sizes. One belonged to a boy, the other to the man he grew into.',
    'The pardon is dated the day after Isak ran. He asks you to give him a minute. Then he asks you to stay.',
  ],
  [
    'Astrid takes a rubbing. The gap is barely the width of a thumbnail. “An entire war went through there.”',
    '“May,” she reads. “I gave them must.” She writes to the prison before she even takes her coat off.',
  ],
  [
    'The innkeeper has been saving them behind the bar. Every one was sent by a soldier Leif thought he left behind.',
    'He reads the list of signatures twice. The retreat was a unanimous vote. “How did I manage to forget that?”',
  ],
  [
    'One notch for every year, including this one. Someone is still climbing down from the pass.',
    'Yrsa lays the compass on the table. The needle trembles once and points straight up the mountain.',
  ],
  [
    'The cavity is warm. A pencil rolls out, chewed at both ends, and then a note asking for more paper.',
    'Viggo knows all the names by heart. He reads them to you anyway, in case the library burns.',
  ],
  [
    'You put the line down twice. Each time the bottom is two feet closer than the chart says.',
    'Runa fits the cut ends together. “I drew it right.” She drops to a sitting position on the quay. “I drew it right.”',
  ],
  [
    'Kasper bids a penny for the catalogue itself. A furious auctioneer watches him peel the cover apart.',
    'Three families still have the same surname as the first tenants. Kasper goes to borrow their best pens.',
  ],
  [
    'One sword bears the number of a ship under quarantine. The next bears the number of a second.',
    'Freya takes off her captain’s braid. “They hired us with the wages of the people we’re meant to kill.”',
  ],
  [
    'The scales ring like a bell. Njal winces. “That’s the one my sister packed.”',
    'His sister’s initials are carved underneath. She has been letting the medicine through since the first night.',
  ],
  [
    'Something knocks eight times against the timber. Aurel knocks back seven. “I can never bring myself to finish it.”',
    'The key still smells of rosemary. Aurel sits down on the wet planks. “You used to leave this under the pot when I worked late.”',
  ],
]
