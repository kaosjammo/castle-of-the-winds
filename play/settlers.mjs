import { width, height, dirs } from './world.mjs?v=7.0'

// A packet travels with the player. Couriers can reach every district already
// visited, even after its floors have disappeared beneath the tide.
const districts = [
  'Pilgrim Sound',
  'Blackfen',
  'Cairn Market',
  'Mirror Fjord',
  'Soot Abbey',
  'Red Loom',
  'Orphan Orchard',
  'The Brass Mile',
  'Starless Reach',
  'The Last Lock',
]

// Each commission has its own objective, report and payment. The final one
// settles a claim, either for the district or for a particular household.
function contact(name, trade, opening, ...jobs) {
  return {
    name,
    trade,
    opening,
    jobs: jobs.map(([goal, title, ...lines]) => ({ goal, title, lines })),
  }
}

export const residents = [
  // Pilgrim Sound
  contact(
    'Kelda',
    'wreck diver',
    '“Six hammocks in the hold. Five names on the roll. Who was rocking the sixth?”',
    [
      'gate',
      'Trace the boarding marks',
      'One pair of shoes went aboard backwards.',
    ],
    [
      'chest',
      'Lift the purser’s tin',
      'A birth certificate curls round a lock of red hair.',
    ],
    [
      'guard',
      'Shield the little berth',
      'The occupying spirit releases the rail. A grown woman on the quay opens her eyes.',
    ],
    [
      'gold',
      'A passenger’s due',
      'Endow a berth for stowaways',
      'Pay the lost daughter her passage money',
    ],
  ),
  contact(
    'Jannik',
    'rope walker',
    'Jannik has tied his ankle to the pier. “It pulls whenever my crew calls for me.”',
    ['wall', 'Test the mooring', 'The rope passes clean through the rock.'],
    [
      'hunt',
      'Cut away the lampreys',
      'At last the line runs freely. Three quick tugs come back.',
    ],
    [
      'steps',
      'Walk out the slack',
      'A lifeboat breaks the surface, six years late.',
    ],
    [
      'ore',
      'An anchor for the living',
      'Chain the rescue boat to the pier',
      'Give the crew their boat back',
    ],
  ),
  contact(
    'Mabli',
    'ship’s cook',
    '“Soup for the dead. They kick up a terrible fuss if I skim the fat.”',
    [
      'herbs',
      'Season the black broth',
      'A sailor offers his wedding ring for seconds.',
    ],
    ['grave', 'Learn the mess call', 'Two knocks for bread, three for home.'],
    [
      'exit',
      'Take supper to the watch',
      'Only one bowl comes back clean. A note lies under it.',
    ],
    [
      'flasks',
      'The last hot meal',
      'Open the galley to shore folk',
      'Keep the night table for the crew',
    ],
  ),
  contact(
    'Thane',
    'salvage judge',
    'Thane’s court sits in an upturned hull. Both claimants wear the same face.',
    [
      'chart',
      'Plot the line of wreck',
      'Half the keel lies on consecrated ground.',
    ],
    ['chest', 'Unseal the manifest', 'One signature covers two thumbprints.'],
    [
      'bright',
      'Hold court by lamplight',
      'The older twin admits to forging the younger’s will.',
    ],
    [
      'seal',
      'Two claims on one hull',
      'Seize the wreck for the widows’ fund',
      'Restore the younger twin’s share',
    ],
  ),
  contact(
    'Perrin',
    'gull keeper',
    'The birds have started returning with human teeth in their crops.',
    ['hunt', 'Flush the roost', 'Something hid a bone whistle in the nest.'],
    [
      'far',
      'Sound the whistle offshore',
      'Every gull turns to face a patch of open water.',
    ],
    [
      'ward',
      'Shelter the hatchlings',
      'One hatches with a brass tag from a hospital ship.',
    ],
    [
      'tonics',
      'A flight of mercy',
      'Train a hospital flock',
      'Send the gulls after Perrin’s sister',
    ],
  ),
  contact(
    'Neve',
    'sail mender',
    'A rip in Neve’s sail shows the ship as she was before she sank.',
    ['ore', 'Cast a blunt needle', 'A sharp one would pierce the other side.'],
    [
      'edge',
      'Pin the torn horizon',
      'You catch a glimpse of someone waving from the rigging.',
    ],
    ['quiet', 'Listen through the cloth', '“Take us off, one at a time.”'],
    [
      'gate',
      'The narrow seam',
      'Stretch a gangway for the whole watch',
      'Pull the smallest sailor through first',
    ],
  ),

  // Blackfen
  contact(
    'Ylva',
    'leech doctor',
    '“If the leeches turn white, take your hand out. If they sing, run.”',
    ['herbs', 'Pack the specimen jar', 'The contents hum a cradle tune.'],
    [
      'grave',
      'Draw the last fever',
      'A small black thread wriggles out of the corpse.',
    ],
    [
      'clear',
      'Quarantine the sickroom',
      'The thread bursts into a cloud of sleeping gnats.',
    ],
    [
      'flasks',
      'The first clean dose',
      'Treat the communal well',
      'Wake the sleeping ferryman',
    ],
  ),
  contact(
    'Eben',
    'peat cutter',
    'A whole street has surfaced under the turf. Eben’s front door is there.',
    ['wall', 'Test the buried lintel', 'The knocker is still warm.'],
    [
      'steps',
      'Pace the drowned lane',
      'Every house has the same number as Eben’s.',
    ],
    [
      'chest',
      'Search the rent box',
      'Each family paid to live on a different day.',
    ],
    [
      'gold',
      'Seven days of rent',
      'Buy the lane for the tenants',
      'Bring Eben’s Tuesday home',
    ],
  ),
  contact(
    'Tamsin',
    'reed piper',
    'Tamsin can pipe the venom out of a wound. Tonight she has lost the final note.',
    [
      'quiet',
      'Catch the falling note',
      'It comes from a cracked reed in the floor.',
    ],
    [
      'ore',
      'Bind the split mouthpiece',
      'The reed draws breath of its own accord.',
    ],
    [
      'close',
      'Charm a hungry listener',
      'A dark bead rolls up out of your shadow.',
    ],
    [
      'bright',
      'The antidote refrain',
      'Teach the song in the ward',
      'Let Tamsin keep her own voice',
    ],
  ),
  contact(
    'Haldor',
    'bog lanternist',
    '“My lamps follow the lost. Why have they all come to my bed?”',
    [
      'gate',
      'Watch the first flame',
      'The lamp bows politely to a muddy footprint.',
    ],
    [
      'far',
      'Follow the trail inland',
      'The prints stop at a sleeper’s empty boots.',
    ],
    [
      'hunt',
      'Drive off the sleep eaters',
      'Haldor wakes with mud between his toes.',
    ],
    [
      'tonics',
      'Light for a sleepwalker',
      'Hang a lantern over the causeway',
      'Set a watch beside Haldor',
    ],
  ),
  contact(
    'Cerys',
    'fen warden',
    'The marsh is moving its boundary poles a handspan nearer the school each morning.',
    [
      'chart',
      'Survey the hungry bank',
      'The marsh is spelling something in stakes.',
    ],
    [
      'edge',
      'Copy the first crooked letter',
      'A child recognises her grandfather’s initials.',
    ],
    [
      'ward',
      'Guard the school bell',
      'The stakes beat time to an old marching song.',
    ],
    [
      'herbs',
      'A garden of remembrance',
      'Plant a public war garden',
      'Mark one soldier’s grave',
    ],
  ),
  contact(
    'Birk',
    'coracle maker',
    'Birk’s newest boat paddles away whenever anyone says the word “home”.',
    ['ore', 'Weigh the little keel', 'A toy soldier falls out of the ballast.'],
    [
      'exit',
      'Trace the runaway boat',
      'A child has painted arrows below the waterline.',
    ],
    [
      'steps',
      'Carry the boat overland',
      'A girl in army boots runs out to meet it.',
    ],
    [
      'gold',
      'The right of return',
      'Start a ferry for displaced families',
      'Sign the boat over to the girl',
    ],
  ),

  // Cairn Market
  contact(
    'Idris',
    'auction caller',
    '“Lot forty. One perfectly good funeral. Kindly stop bidding for yourself.”',
    [
      'bright',
      'Read the faded lots',
      'The funeral includes a guarantee of survival.',
    ],
    [
      'gold',
      'Buy the reserve slip',
      'The seller’s name appears only in a mirror.',
    ],
    [
      'grave',
      'Ask a previous buyer',
      'A voice below the slab asks for a refund.',
    ],
    [
      'hunt',
      'A hammer falls twice',
      'Close the fraudulent auction house',
      'Secure a refund for the last buyer',
    ],
  ),
  contact(
    'Salla',
    'salt broker',
    'Every sack in Salla’s stall weighs exactly as much as a human heart.',
    ['wall', 'Mark the salt line', 'A pulse beats in the mortar.'],
    [
      'chest',
      'Prize open the scales',
      'The counterweight carries a physician’s stamp.',
    ],
    [
      'guard',
      'Keep the heartbeat steady',
      'Salla’s missing pulse returns to her wrist.',
    ],
    [
      'ore',
      'A measure of mercy',
      'Make honest scales for the market',
      'Cast Salla a new counterweight',
    ],
  ),
  contact(
    'Enid',
    'shadow tailor',
    'Enid’s shadow has opened a rival shop and taken all the good scissors.',
    [
      'edge',
      'Follow the hem of darkness',
      'An inch of black silk catches in a crack.',
    ],
    [
      'close',
      'Distract the shop guard',
      'You hear the particular snip of left-handed shears.',
    ],
    ['quiet', 'Sit for a fitting', 'The shadow asks for a day off each week.'],
    [
      'gold',
      'A second set of shears',
      'Fund a night school for shadows',
      'Make the rival a partner',
    ],
  ),
  contact(
    'Torben',
    'bone carver',
    '“Someone’s playing dice with the bones of a saint. She keeps winning.”',
    [
      'grave',
      'Read the saint’s knuckles',
      'The sixth face has grown a seventh spot.',
    ],
    [
      'hunt',
      'Clear the gaming den',
      'A heap of winnings moves slowly towards the door.',
    ],
    [
      'far',
      'Carry the pot to sanctuary',
      'A carved finger taps the donation box.',
    ],
    [
      'herbs',
      'A saint’s small vice',
      'Found a hospice with the winnings',
      'Grow the saint her own lucky clover',
    ],
  ),
  contact(
    'Wenna',
    'rain seller',
    '“Cheap today. There’s a storm spoiling at the back.”',
    [
      'tonics',
      'Bottle a blue squall',
      'A ship’s distress signal flickers in the bottle.',
    ],
    ['chart', 'Locate the eye', 'The storm circles a pin stuck in a chart.'],
    ['ward', 'Reach inside the gale', 'A wet hand squeezes yours and lets go.'],
    [
      'exit',
      'A sky for hire',
      'Release the rain over the farms',
      'Send the ship a following wind',
    ],
  ),
  contact(
    'Osric',
    'mask painter',
    'The magistrate ordered a face that could never lie. Now he wants it destroyed.',
    ['chest', 'Inspect the returned mask', 'Its lips have been stitched shut.'],
    [
      'ore',
      'Forge a stitch cutter',
      'The first words out are the price of a pardon.',
    ],
    [
      'quiet',
      'Take down the confession',
      'Osric recognises his brother’s case.',
    ],
    [
      'gate',
      'An honest face',
      'Nail the mask to the courthouse',
      'Give the testimony to the condemned man',
    ],
  ),

  // Mirror Fjord
  contact(
    'Signe',
    'ice pilot',
    'Signe’s reflection is a day ahead. This morning it came to work in mourning.',
    [
      'gate',
      'Compare the two dawns',
      'Tomorrow’s dawn breaks red over a split floe.',
    ],
    ['chart', 'Mark the fracture', 'The crack runs beneath the pilot house.'],
    [
      'steps',
      'Lead a silent evacuation',
      'At midnight only the reflection remains inside.',
    ],
    [
      'ward',
      'The shape of tomorrow',
      'Hold the floe together for the village',
      'Pull Signe’s reflection clear',
    ],
  ),
  contact(
    'Aksel',
    'winter beekeeper',
    '“The queen got out. If you hear a swarm, don’t breathe on it.”',
    ['quiet', 'Hear the snow hum', 'A hollow note leads to a frozen hive.'],
    ['herbs', 'Lay a trail of thyme', 'The workers spell a crown in the snow.'],
    [
      'far',
      'Follow the royal flight',
      'A tiny king lies frozen in a drop of honey.',
    ],
    [
      'tonics',
      'The thawing draught',
      'Restore the valley’s hives',
      'Wake the little king',
    ],
  ),
  contact(
    'Isolde',
    'mirror grinder',
    '“I can put your reflection back. Choosing which one takes time.”',
    ['ore', 'Polish the backing', 'A line of faces waits behind the silver.'],
    [
      'bright',
      'Question the bright face',
      'It knows your birthday and has forgotten your death.',
    ],
    ['edge', 'Question the dark face', 'It remembers who paid the ferryman.'],
    [
      'chest',
      'A gallery behind glass',
      'Leave a door for all the faces',
      'Find Isolde’s first reflection',
    ],
  ),
  contact(
    'Magnus',
    'sled driver',
    'Magnus returns every spring to look for six dogs that went through thin ice.',
    [
      'wall',
      'Find the scratched names',
      'Six names, and a seventh in a clumsier hand.',
    ],
    ['hunt', 'Scatter the bone wolves', 'Something wags a tail under the ice.'],
    [
      'flasks',
      'Warm a pair of paws',
      'An ageing lead dog trots straight back to her post.',
    ],
    [
      'steps',
      'One last run',
      'Carry medicine across the fjord',
      'Drive the team home to the hearth',
    ],
  ),
  contact(
    'Britta',
    'glacier clerk',
    'The glacier owes Britta nineteen years of back pay. It has offered her a mountain.',
    [
      'chart',
      'Survey the proposed estate',
      'The estate slides downhill six feet each spring.',
    ],
    [
      'chest',
      'Recover the title deeds',
      'The mountain already belongs to a sleeping giant.',
    ],
    [
      'close',
      'Take a difficult deposition',
      'A voice like an avalanche asks for a blanket.',
    ],
    [
      'gold',
      'A winter settlement',
      'Buy blankets for the ridge',
      'Pay Britta her wages in coin',
    ],
  ),
  contact(
    'Rolf',
    'whale singer',
    'The whales repeat the harbour prayers. Last night they added a name.',
    ['grave', 'Learn the drowned name', 'An old whaler turns at the sound.'],
    [
      'exit',
      'Test the echo below',
      'A second voice answers in the high register of a calf.',
    ],
    [
      'clear',
      'Silence the hunting horns',
      'Mother and calf find each other by ear.',
    ],
    [
      'bright',
      'A prayer in two parts',
      'Signal a sanctuary at sea',
      'Light the whaler’s way to rest',
    ],
  ),

  // Soot Abbey
  contact(
    'Alba',
    'ash sister',
    '“Our vows permit one word a year. Someone has stolen mine.”',
    ['quiet', 'Take the lesser vow', 'A word tickles the back of your throat.'],
    [
      'grave',
      'Consult the silent prior',
      'He writes a name in soot with your finger.',
    ],
    [
      'chest',
      'Find the box of voices',
      'Every bottle says the same thing. “Help.”',
    ],
    [
      'gate',
      'The first free word',
      'Lift the vow from the whole abbey',
      'Let Alba speak to her dying father',
    ],
  ),
  contact(
    'Colm',
    'chimney sweep',
    'Colm found a nest of firebirds inside the crematorium flue.',
    ['wall', 'Tap the hollow brick', 'A beak pecks back.'],
    [
      'herbs',
      'Smoke the nest gently',
      'The smallest bird sneezes a shower of sparks.',
    ],
    [
      'ward',
      'Catch a falling chick',
      'Colm cups a very small sun between his palms.',
    ],
    [
      'ore',
      'A home for the embers',
      'Heat the dormitory with a copper roost',
      'Build a travelling cage for Colm',
    ],
  ),
  contact(
    'Grete',
    'relic washer',
    'The bones of the founder go on bleeding through fresh linen.',
    [
      'flasks',
      'Wash the stained cloth',
      'A hidden pattern of pinpricks appears.',
    ],
    [
      'chart',
      'Read the pattern',
      'It matches the stars on the night of the founding.',
    ],
    [
      'hunt',
      'Break the reliquary watch',
      'Inside the shrine a living woman takes a shuddering breath.',
    ],
    [
      'exit',
      'The founder walks',
      'Lead her to the waiting congregation',
      'Show her a way out unseen',
    ],
  ),
  contact(
    'Pascal',
    'abbey brewer',
    '“A black head on the ale means a death in the house. Look at the whole barrel.”',
    ['bright', 'Read the foam', 'A tiny ship lists to port in the bubbles.'],
    ['far', 'Trace the barley cart', 'The grain came from a shipwreck.'],
    ['grave', 'Call the lost maltster', 'He asks for one decent wake.'],
    [
      'gold',
      'Drink to the departed',
      'Put a round on every table',
      'Pay the maltster’s tab in full',
    ],
  ),
  contact(
    'Ragna',
    'bell founder',
    'Ragna’s bell has a crack that widens whenever a novice tells a lie.',
    ['ore', 'Patch the bronze', 'The patch splits at the next morning prayer.'],
    [
      'close',
      'Ask a dangerous question',
      '“Were you hungry when you took the bread?”',
    ],
    [
      'guard',
      'Shelter the accused novice',
      'A dozen novices step out to share the blame.',
    ],
    [
      'herbs',
      'The bread hearing',
      'Fill the abbey pantry',
      'Pack the novice a bag for home',
    ],
  ),
  contact(
    'Theo',
    'script scraper',
    'Three alphabets lie beneath the book of rules. Theo reads the oldest by touch.',
    [
      'edge',
      'Peel a corner of the page',
      'The first rule begins with a kitchen recipe.',
    ],
    ['tonics', 'Dissolve the newer ink', 'The next is a list of safe houses.'],
    [
      'steps',
      'Check the hidden route',
      'Someone still leaves a candle in every window.',
    ],
    [
      'seal',
      'A page fit to keep',
      'Print a guide for the hunted',
      'Hide the route with Theo',
    ],
  ),

  // Red Loom
  contact(
    'Eira',
    'wire weaver',
    'A figure moves inside the hanging mail. Eira keeps weaving it new limbs.',
    ['ore', 'Spin a silver tendon', 'The left hand makes a fist.'],
    ['wall', 'Test the iron grip', 'A neat heart appears in the stone.'],
    [
      'bright',
      'Read the maker’s stamp',
      'It bears the name of Eira’s late husband.',
    ],
    [
      'guard',
      'A suit of its own',
      'Offer the armour a post on the watch',
      'Bring it home for supper',
    ],
  ),
  contact(
    'Hal',
    'slag runner',
    'Hal’s skiff has a hot stone in the bilge. It is growing teeth.',
    ['steps', 'Roll the stone ashore', 'A tooth catches in the tow rope.'],
    ['hunt', 'Feed the stone fresh bones', 'Two eyes open above the jaw.'],
    ['quiet', 'Wait for the first word', '“Dad?” Hal nearly drops it.'],
    [
      'ore',
      'A nest of nails',
      'Give the hatchling a place at the forge',
      'Build Hal a fireproof cradle',
    ],
  ),
  contact(
    'Yrden',
    'smelter',
    '“You can smell a bad sword by the lies in the steel.”',
    ['chest', 'Examine the faulty blades', 'The tangs crumble under a thumb.'],
    [
      'far',
      'Trace the night shipment',
      'Fresh steel went to the officers’ quarters.',
    ],
    [
      'close',
      'Challenge the armourer',
      'He offers a second bribe before you refuse the first.',
    ],
    [
      'gold',
      'A fair weight of iron',
      'Rearm the conscripts',
      'Buy Yrden out of his contract',
    ],
  ),
  contact(
    'Flora',
    'cinder gardener',
    'The ash lilies flower an hour before a furnace blows. Every bud has opened.',
    ['herbs', 'Save the seed pods', 'They burn through the first two bags.'],
    ['exit', 'Inspect the furnace vent', 'A mass of roots blocks the outlet.'],
    [
      'clear',
      'Clear the furnace room',
      'The root ball comes free with a terrible sigh.',
    ],
    [
      'flasks',
      'A cooler bed',
      'Ring the town with warning lilies',
      'Save Flora’s mother plant',
    ],
  ),
  contact(
    'Ivo',
    'chain inspector',
    '“That link is singing flat. The whole bridge could come down.”',
    ['edge', 'Find the broken note', 'A link has worn as thin as a coin.'],
    [
      'ward',
      'Brace the sagging span',
      'An empty cradle swings beneath the bridge.',
    ],
    [
      'grave',
      'Question the last inspector',
      'She hid the spare links under the cradle.',
    ],
    [
      'steps',
      'The load test',
      'Open the bridge to the miners',
      'Walk the inspector’s bones home',
    ],
  ),
  contact(
    'Maren',
    'glass blower',
    'Maren has blown a bubble of air that remembers the world before fire.',
    ['gate', 'Test the ancient air', 'You smell wet bracken and distant rain.'],
    ['tonics', 'Cool the glass', 'A forest grows along the inside curve.'],
    [
      'chart',
      'Map the tiny paths',
      'A woodcutter has marked a door with a cross.',
    ],
    [
      'bright',
      'Daylight in a bottle',
      'Open the forest to the smoke wards',
      'Let the woodcutter step out',
    ],
  ),

  // Orphan Orchard
  contact(
    'Agnes',
    'pear nurse',
    'Children grow inside the pears. Agnes counts the kicking feet each morning.',
    [
      'herbs',
      'Dress a split skin',
      'A pair of dark eyes blink out from the bandage.',
    ],
    [
      'guard',
      'Keep the crows away',
      'The little hands curl round your finger.',
    ],
    [
      'steps',
      'Rock the branches',
      'A lullaby rises from the neighbouring trees.',
    ],
    [
      'flasks',
      'The first harvest',
      'Supply the orchard nursery',
      'Help Agnes foster the first child',
    ],
  ),
  contact(
    'Ness',
    'rat catcher',
    '“The rats leave their tails at the gate. Helps them pass for respectable folk.”',
    ['gate', 'Count the tails', 'One wears a wedding ring.'],
    ['hunt', 'Chase the cellar pack', 'A magistrate scurries up a drainpipe.'],
    [
      'chest',
      'Open the bait box',
      'The rat catcher’s licence belongs to a mouse.',
    ],
    [
      'gold',
      'A clean election',
      'Pay for a fresh council ballot',
      'Hire the mouse as an investigator',
    ],
  ),
  contact(
    'Oren',
    'cider priest',
    '“Drink this and you forget one thing. I’ve spent years trying to remember what.”',
    ['tonics', 'Thin the cider', 'A face swims into view.'],
    [
      'grave',
      'Read the family stones',
      'The same face looks out from a chipped oval frame.',
    ],
    [
      'bright',
      'Restore the faded portrait',
      'Oren names his brother and weeps with relief.',
    ],
    [
      'wall',
      'Room for a memory',
      'Hang the portrait among the village dead',
      'Set it beside Oren’s bed',
    ],
  ),
  contact(
    'Maud',
    'graft keeper',
    'Two rival families have grafted their family trees together in secret.',
    ['wall', 'Look for roots in the stone', 'A thin root bears two surnames.'],
    [
      'quiet',
      'Hear the branches whisper',
      'A wedding is planned for the first frost.',
    ],
    [
      'far',
      'Find a quiet clearing',
      'The grass is already pressed flat for dancing.',
    ],
    [
      'herbs',
      'Banns in blossom',
      'Scatter petals down the high street',
      'Make a wreath for a private ceremony',
    ],
  ),
  contact(
    'Elian',
    'scarecrow',
    '“I was stuffed with a man’s letters. I’d like to deliver them.”',
    ['edge', 'Unpick the sleeve', 'An envelope drops into your hand.'],
    [
      'chart',
      'Find the old post road',
      'The last address lies inside a bramble hedge.',
    ],
    [
      'clear',
      'Open a path through the briars',
      'A woman waits with a pen poised above a reply.',
    ],
    [
      'ore',
      'The return post',
      'Build a letterbox for the orchard',
      'Give Elian a pocket for her answer',
    ],
  ),
  contact(
    'Disa',
    'seed thief',
    'Disa stole a single apple pip. A forest has been following her ever since.',
    [
      'exit',
      'Watch the moving roots',
      'A branch points insistently at Disa’s pocket.',
    ],
    [
      'close',
      'Turn and face the pursuer',
      'The oldest tree bends down to sniff your hair.',
    ],
    [
      'ward',
      'Hold back the saplings',
      'Disa opens her fist. The pip has sprouted.',
    ],
    [
      'steps',
      'A place to put down roots',
      'Plant a shelter belt around the homes',
      'Walk Disa back to the mother tree',
    ],
  ),

  // The Brass Mile
  contact(
    'Ansel',
    'minute hand',
    'Ansel carries the town clock’s missing minute on a chain round his neck.',
    [
      'gate',
      'Time the morning shift',
      'The workers leave a breath before the whistle.',
    ],
    [
      'quiet',
      'Stand in the missing minute',
      'A factory full of ghosts clocks in.',
    ],
    [
      'chest',
      'Read the time sheets',
      'Their wages have accumulated for eighty years.',
    ],
    [
      'gold',
      'The sixty-second strike',
      'Share the arrears among the workers',
      'Buy Ansel his retirement',
    ],
  ),
  contact(
    'Zora',
    'automaton dentist',
    '“All thirty-two teeth are keys. The patient is understandably nervous.”',
    ['tonics', 'Oil the jaw', 'A little click answers every question.'],
    [
      'bright',
      'Examine the molars',
      'A map of the mint is etched into the enamel.',
    ],
    ['wall', 'Try the hidden lock', 'The patient hums with recognition.'],
    [
      'ore',
      'A new set of teeth',
      'Return the keys to the mint',
      'Give the patient control of the vault',
    ],
  ),
  contact(
    'Nim',
    'lift attendant',
    'The lift stops at a floor between floors. Nim’s sister gets on there each night.',
    ['edge', 'Measure the gap', 'The gap is exactly a year wide.'],
    [
      'ward',
      'Wedge the doors apart',
      'A hand reaches through, older than Nim remembers.',
    ],
    [
      'hunt',
      'Clear the landing',
      'A crowd of stranded passengers presses forward.',
    ],
    [
      'exit',
      'Room for one more',
      'Run an extra public service',
      'Take Nim’s sister straight home',
    ],
  ),
  contact(
    'Bela',
    'street organist',
    'Every machine in the Mile dances when Bela plays a certain tune.',
    [
      'steps',
      'Learn the factory waltz',
      'Three steps and a pause for a missing leg.',
    ],
    ['close', 'Lead a reluctant partner', 'A rusty knee joint begins to move.'],
    ['herbs', 'Wrap the broken joint', 'Bela takes the machine by both hands.'],
    [
      'quiet',
      'The final bar',
      'Teach the whole street the steps',
      'Leave Bela and her partner the floor',
    ],
  ),
  contact(
    'Arno',
    'pneumatic postman',
    'A canister arrived from next Thursday with Arno’s resignation inside.',
    ['chest', 'Open the second canister', 'It contains a single burnt glove.'],
    [
      'chart',
      'Trace the pressure tubes',
      'All the routes converge under the foundry.',
    ],
    [
      'guard',
      'Hold the safety valve',
      'The gauge falls. Next Thursday’s glove comes through intact.',
    ],
    [
      'seal',
      'A change of address',
      'Redirect the post away from the foundry',
      'Send Arno a fresh contract',
    ],
  ),
  contact(
    'Embla',
    'lamp mechanic',
    'The last gas lamp in the city dreams of the stars.',
    ['ore', 'Fix the broken swivel', 'The lamp turns its face upwards.'],
    [
      'far',
      'Seek the edge of the smog',
      'A pinprick of light answers from above.',
    ],
    [
      'clear',
      'Quiet the rooftop patrol',
      'In the dark the lamp and the star blink in time.',
    ],
    [
      'bright',
      'A message in light',
      'Light a signal for the night shift',
      'Let the lamp finish its letter',
    ],
  ),

  // Starless Reach
  contact(
    'Rami',
    'void swimmer',
    'Rami swims in a sea without a surface. He has tied himself to a question.',
    ['wall', 'Tap the black horizon', 'The sound returns a word heavier.'],
    ['far', 'Follow the question out', '“Where do the stars go?”'],
    [
      'grave',
      'Ask an old navigator',
      '“The same place we do.” A light stirs under the stone.',
    ],
    [
      'gate',
      'The way back up',
      'Mark the passage with a public buoy',
      'Send Rami a private lifeline',
    ],
  ),
  contact(
    'Saffron',
    'star picker',
    '“I thought I was picking fruit. Now there’s a hole in the sky.”',
    [
      'bright',
      'Count the remaining lights',
      'A whole constellation has come loose.',
    ],
    [
      'herbs',
      'Bind the star stems',
      'The smallest light takes root in your palm.',
    ],
    [
      'steps',
      'Walk the shape of the bear',
      'The stars fall into formation behind you.',
    ],
    [
      'ward',
      'A place in the sky',
      'Restore the sailors’ north star',
      'Give Saffron a light for the nursery',
    ],
  ),
  contact(
    'Kit',
    'depth reader',
    'Kit’s lead line has come back with a knot tied by someone on the bottom.',
    ['exit', 'Take a second sounding', 'A little bell rings on the line.'],
    [
      'quiet',
      'Count the answering bells',
      'Four long notes and a request for tea.',
    ],
    [
      'tonics',
      'Lower a hot drink',
      'Up comes a saucer from a long-lost pleasure barge.',
    ],
    [
      'ore',
      'A cage for the ascent',
      'Bring the musicians up together',
      'Lift the frail old captain first',
    ],
  ),
  contact(
    'Miro',
    'night cartographer',
    'The ink on Miro’s chart eats the islands whenever he folds it.',
    [
      'chart',
      'Copy the vanishing coast',
      'One island has escaped to the margin.',
    ],
    ['edge', 'Catch the running ink', 'It wriggles like a live eel.'],
    [
      'hunt',
      'Drive off the ink shoal',
      'Miro pins the last island down with a thumb.',
    ],
    [
      'gold',
      'A chart that holds still',
      'Print a waterproof atlas',
      'Buy the islanders a page of their own',
    ],
  ),
  contact(
    'Lisbet',
    'darkroom keeper',
    'A plate exposed in complete darkness shows a crowd staring back.',
    [
      'chest',
      'Find the original negative',
      'Someone in the crowd is holding a camera.',
    ],
    [
      'close',
      'Stand for the other camera',
      'A white flash leaves a warm square in your hand.',
    ],
    [
      'flasks',
      'Rinse the second plate',
      'Lisbet recognises her missing apprentice among the faces.',
    ],
    [
      'bright',
      'One last exposure',
      'Hang the portraits in the rescue hall',
      'Develop a print for the apprentice’s mother',
    ],
  ),
  contact(
    'Silas',
    'anchorite',
    '“I came here for silence. Then the moon started snoring.”',
    ['quiet', 'Record the lunar breath', 'The snore catches halfway through.'],
    [
      'guard',
      'Hold the tide still',
      'A fishbone glints in the reflected mouth.',
    ],
    [
      'ore',
      'Forge a pair of long tongs',
      'The moon coughs and turns on her side.',
    ],
    [
      'herbs',
      'Sweet dreams at sea',
      'Brew a sleeping draught for the fleet',
      'Stuff Silas a pair of earplugs',
    ],
  ),

  // The Last Lock
  contact(
    'Linnea',
    'key turner',
    'Linnea has grown a key in the palm of her hand. It turns when prisoners sing.',
    ['grave', 'Learn the prison round', 'A ghost takes the high part.'],
    ['gate', 'Try the ward gate', 'The key turns painfully beneath the skin.'],
    [
      'tonics',
      'Loosen the living key',
      'Linnea lifts it free with two trembling fingers.',
    ],
    [
      'exit',
      'One turn of the lock',
      'Open the common cells',
      'Free Linnea’s condemned brother',
    ],
  ),
  contact(
    'Pavel',
    'gaol baker',
    '“The file inside this loaf has been used from the inside.”',
    [
      'chest',
      'Examine the bread bin',
      'A tunnel descends through a pile of crumbs.',
    ],
    [
      'steps',
      'Crawl the flour tunnel',
      'A tiny chain gang is digging beneath the ovens.',
    ],
    [
      'clear',
      'Disperse the kitchen guards',
      'Pavel tips out a sackful of miniature prisoners.',
    ],
    [
      'herbs',
      'A rising agent',
      'Bake a cure for all the shrunken inmates',
      'Restore the tiny foreman first',
    ],
  ),
  contact(
    'Solveig',
    'appeal writer',
    'Every appeal comes back stamped “sentence served” while its author is still inside.',
    [
      'gold',
      'Send a registered appeal',
      'The receipt carries tomorrow’s date.',
    ],
    [
      'far',
      'Follow the court runner',
      'He empties his satchel into a furnace.',
    ],
    [
      'ward',
      'Reach into the fire',
      'One order survives. It grants a general pardon.',
    ],
    [
      'seal',
      'An impression in ash',
      'Print the pardon on the prison walls',
      'Send the signed copy to Solveig’s wife',
    ],
  ),
  contact(
    'Bran',
    'cell mason',
    'Bran built a cell without a door. Each night a different man sleeps in it.',
    ['wall', 'Listen at the mortar', 'Someone is reading a bedtime story.'],
    [
      'chart',
      'Draw the missing room',
      'All the bunkhouses share a corner with the cell.',
    ],
    [
      'quiet',
      'Hear the story through',
      'A boy waits for his father to finish the final page.',
    ],
    [
      'ore',
      'A door in the dark',
      'Turn the cell into a visiting room',
      'Give father and son a private door',
    ],
  ),
  contact(
    'Una',
    'chain singer',
    'Una used to count the prisoners by the sound of their chains. Today she hears one extra.',
    [
      'edge',
      'Locate the stray rattle',
      'The sound comes from below the foundations.',
    ],
    [
      'hunt',
      'Silence the jailer’s dogs',
      'Una calls down. A girl answers with the same voice.',
    ],
    [
      'flasks',
      'Warm the second singer',
      'The girl sings a verse Una forgot as a child.',
    ],
    [
      'bright',
      'Two voices in the light',
      'Lead the prisoners in a dawn chorus',
      'Give Una her childhood song back',
    ],
  ),
  contact(
    'Gideon',
    'last sentry',
    '“I have the order to evacuate. I’m waiting for permission to read it.”',
    [
      'guard',
      'Relieve the sentry',
      'Gideon opens the envelope with his thumbnail.',
    ],
    [
      'gate',
      'Count the waiting boats',
      'Every boat has a seat reserved for a guard.',
    ],
    [
      'close',
      'Face the governor',
      'He demands the last boat for himself. Gideon looks to you.',
    ],
    [
      'exit',
      'When the sea comes in',
      'Give the boat to the infirmary',
      'Take the last sentry home',
    ],
  ),
].map((p, i) => ({ ...p, region: Math.floor(i / 6) }))

const near = (a, b) =>
  Math.abs((a % width) - (b % width)) +
  Math.abs(Math.floor(a / width) - Math.floor(b / width))
const enemyRange = (s) => Math.min(...s.foes.map((f) => near(f.pos, s.pos)))
const walls = (s) => dirs.filter((d) => s.map[s.pos + d] === '#').length
const spend = (key, n, unit) => ({
  hint: 'Send ' + n + ' ' + unit,
  cost: [key, n],
})
const field = (hint, check, count = 1) => ({ hint, check, count })
const goals = {
  gold: spend('gold', 12, 'gold'),
  ore: spend('ore', 2, 'ore'),
  herbs: spend('herbs', 2, 'herbs'),
  flasks: spend('flasks', 1, 'healing flask'),
  tonics: spend('tonics', 1, 'mana tonic'),
  gate: field('Stand at the entrance', (s) => s.map[s.pos] === '@'),
  exit: field(
    'Stand beside the stairs',
    (s) => near(s.pos, s.map.indexOf('>')) === 1,
  ),
  wall: field('Stand against two walls', (s) => walls(s) >= 2),
  edge: field(
    'Stand beside a wall at least four tiles from the entrance',
    (s) => walls(s) && near(s.pos, s.map.indexOf('@')) >= 4,
  ),
  chest: field(
    'Reach either chest site, even if emptied',
    (s) => s.map[s.pos] === 'C',
  ),
  grave: field('Stand on or beside a corpse', (s) =>
    s.corpses.some((c) => near(s.pos, c.pos) <= 1),
  ),
  close: field('End your move next to a foe', (s) => enemyRange(s) === 1),
  ward: field('Raise Ward', (s) => s.ward > 0),
  guard: field(
    'Keep a ward up for two turns',
    (s) => s.ward > 0 || s.stone > 0,
    2,
  ),
  quiet: field(
    'Spend three turns with no foe within four tiles',
    (s) => enemyRange(s) > 4,
    3,
  ),
  chart: field('Chart 60 tiles on one floor', (s) => s.seen.length >= 60),
  bright: field(
    'Reach full mana away from the entrance',
    (s, api) => s.map[s.pos] !== '@' && s.mp === api.stats(s).MP,
  ),
  far: field(
    'Travel eight tiles from the entrance',
    (s) => near(s.pos, s.map.indexOf('@')) >= 8,
  ),
  steps: field(
    'Change position six times',
    (s) => s.pos !== s.settlers.last,
    6,
  ),
  clear: field(
    'Reduce the floor to at most one enemy',
    (s) => s.foes.length <= 1,
  ),
  seal: field(
    'Complete the floor objective before taking the stairs',
    (s) => !s.remaining,
  ),
  hunt: { hint: 'Slay two foes', count: 2 },
}

const rewards = {
  gold: [10, 'gold'],
  herbs: [2, 'herbs'],
  ore: [2, 'ore'],
  keys: [1, 'brass key'],
  flasks: [1, 'flask'],
  tonics: [1, 'tonic'],
}
const payments = {
  gold: 'keys',
  herbs: 'tonics',
  ore: 'flasks',
  flasks: 'ore',
  tonics: 'herbs',
  hunt: 'flasks',
  clear: 'keys',
  ward: 'ore',
  far: 'tonics',
  guard: 'tonics',
  grave: 'herbs',
  quiet: 'ore',
}
const wage = (job) => payments[job.goal] || 'gold'
const payment = (job) => rewards[wage(job)].join(' ')
const enabled = (s) => !!s.voyage && !s.daily && !s.custom
const reached = (s) => Math.min(9, Math.floor((s.voyage.floor - 1) / 6))
const current = (x, i) => residents[i].jobs[x.trust[i] || 0]
const ready = (s, i) => {
  const x = s.settlers
  if (!Object.hasOwn(x.active, i)) return false
  const g = goals[current(x, i).goal]
  return g.cost ? s[g.cost[0]] >= g.cost[1] : x.active[i] >= g.count
}
function support(x) {
  const wishes = Object.values(x.choices)
  return [wishes.filter((v) => !v).length, wishes.filter(Boolean).length]
}
export function onFloor(s, api) {
  if (!enabled(s)) return
  const x = (s.settlers ??= {
    reached: -1,
    page: 0,
    focus: -1,
    trust: {},
    active: {},
    choices: {},
    last: s.pos,
  })
  x.last = s.pos
  if (reached(s) > x.reached) {
    x.page = x.reached = reached(s)
    x.focus = -1
    api.note(
      s,
      'Six letters from ' + districts[x.reached] + ' await you in People.',
    )
  }
  // One delivery every third floor. The optional chapel shares a floor number.
  if (s.voyage.floor % 3 || s.voyage.below) return
  const [publicWorks, households] = support(x)
  if (publicWorks >= 2) {
    s.flasks++
    api.note(s, 'The district clinic sends a flask.')
  }
  if (households >= 2) {
    s.tonics++
    api.note(s, 'Your host family sends a tonic.')
  }
}

function progress(s, api, kill) {
  const x = s.settlers
  if (!x || !enabled(s) || s.town || s.end || !s.hp) return
  for (const id of Object.keys(x.active)) {
    const job = current(x, id)
    const goal = goals[job.goal]
    if (goal.cost || x.active[id] >= goal.count) continue
    if (kill ? job.goal === 'hunt' : goal.check?.(s, api)) {
      if (++x.active[id] === goal.count)
        api.note(s, residents[id].name + ' awaits your report · ' + job.title)
    }
  }
  if (!kill) x.last = s.pos
}
export function onKill(s, f, api) {
  progress(s, api, true)
}
export function onTurn(s, api) {
  progress(s, api, false)
}

function entries(x) {
  return residents.map((_, i) => i).slice(x.page * 6, x.page * 6 + 6)
}
function describe(s, i) {
  const x = s.settlers
  const job = current(x, i)
  const goal = goals[job.goal]
  const working = Object.hasOwn(x.active, i)
  const count = goal.cost
    ? ' · carrying ' + s[goal.cost[0]]
    : working && goal.count > 1
      ? ' · ' + x.active[i] + '/' + goal.count
      : ''
  return [
    job.title,
    (ready(s, i) && !goal.cost ? 'Done · ' : '') + goal.hint + count,
    'Payment · ' + payment(job) + ' and 1 trust',
  ].join('\n')
}
export function settlersStatus(s) {
  const x = s.settlers
  if (!enabled(s) || !x) return 'Begin a voyage to hear from the districts.'
  const who = residents[x.focus]
  if (!who) {
    const [works, homes] = support(x)
    return [
      districts[x.page] +
        ' · ' +
        Object.keys(x.active).length +
        ' underway across the depths',
      'Take several jobs at once. Couriers collect reports on any floor. Each field task starts on your next turn.',
      'Earn a flask every third floor with two district pledges, a tonic with two household pledges, or both. You have ' +
        works +
        ' district and ' +
        homes +
        ' household pledges.',
    ].join('\n\n')
  }
  const n = x.trust[x.focus] || 0
  const reports = who.jobs
    .slice(0, n)
    .map((job, k) =>
      k === 3 ? 'Pledge · ' + job.lines[x.choices[x.focus]] : job.lines[0],
    )
  return [
    who.name + ' · ' + who.trade + ' · ' + n + '/4 trust',
    who.opening,
    ...reports,
    n < 4 ? describe(s, x.focus) : 'All four commissions settled.',
  ].join('\n\n')
}
export function settlersOptions(s) {
  const x = s.settlers
  if (!enabled(s) || !x || s.end || !s.hp) return []
  const id = x.focus
  const options = []
  if (id === -1) {
    for (const i of entries(x)) {
      const p = residents[i]
      const mark = ready(s, i)
        ? ' · report'
        : Object.hasOwn(x.active, i)
          ? ' · active'
          : ''
      options.push([
        'Settlers:read:' + i,
        p.name +
          ' · ' +
          p.trade +
          mark +
          (x.trust[i] === 4 ? ' · settled' : ''),
      ])
    }
    const next = Object.keys(x.active).find(
      (i) => residents[i].region !== x.page && ready(s, i),
    )
    if (next !== undefined)
      options.unshift([
        'Settlers:read:' + next,
        'Report to ' + residents[next].name,
      ])
    for (const page of [x.page - 1, x.page + 1])
      if (page >= 0 && page <= x.reached)
        options.push([
          'Settlers:post:' + page,
          (page < x.page ? '‹ ' : '› ') + districts[page],
        ])
    return options
  }
  const job = current(x, id)
  if (job) {
    // Include the job number so a stale button cannot accept or pay twice.
    const key = id + ':' + (x.trust[id] || 0)
    if (!Object.hasOwn(x.active, id))
      options.push(['Settlers:take:' + key, 'Accept commission'])
    else if (job.lines.length === 2)
      job.lines.forEach((text, i) =>
        options.push([
          'Settlers:finish:' + key + ':' + i,
          (i ? 'Household · ' : 'District · ') +
            text +
            (i ? ' · +3 herbs' : ' · +1 reputation'),
          !ready(s, id),
        ]),
      )
    else
      options.push([
        'Settlers:finish:' + key,
        goals[job.goal].cost ? 'Send supplies' : 'Send report',
        !ready(s, id),
      ])
  }
  options.push(['Settlers:back', 'All letters · ' + districts[x.page]])
  return options
}

export function settlersAction(s, a, api) {
  if (typeof a !== 'string' || !a.startsWith('Settlers:')) return false
  if (!settlersOptions(s).some(([key, , disabled]) => key === a && !disabled))
    return true
  const x = s.settlers
  const [, verb, raw, , choice] = a.split(':')
  const id = Number(raw)
  if (verb === 'read') {
    x.focus = id
    x.page = residents[id].region
  } else if (verb === 'post') x.page = id
  else if (verb === 'back') x.focus = -1
  else if (verb === 'take') {
    x.active[id] = 0
    api.note(s, 'Accepted · ' + current(x, id).title)
  } else {
    const job = current(x, id)
    const cost = goals[job.goal].cost
    if (cost) s[cost[0]] -= cost[1]
    delete x.active[id]
    x.trust[id] = (x.trust[id] || 0) + 1
    s[wage(job)] += rewards[wage(job)][0]
    if (choice !== undefined) {
      x.choices[id] = Number(choice)
      if (choice === '0') s.rep[Math.floor(s.depth / 4)]++
      else s.herbs += 3
    }
    api.note(
      s,
      job.title +
        ' · +' +
        payment(job) +
        (choice === undefined
          ? ''
          : choice === '0'
            ? ' · +1 reputation'
            : ' · +3 herbs'),
    )
  }
  return true
}

export function validSettlers(s) {
  const x = s.settlers
  if (x === undefined) return !s.voyage
  const record = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
  if (
    !enabled(s) ||
    !record(x) ||
    !record(x.trust) ||
    !record(x.active) ||
    !record(x.choices)
  )
    return false
  const within = (n, max) => Number.isInteger(n) && n >= 0 && n <= max
  if (
    !within(x.reached, districts.length - 1) ||
    x.reached !== reached(s) ||
    !within(x.page, x.reached) ||
    !within(x.last, width * height - 1) ||
    !(
      x.focus === -1 ||
      (within(x.focus, 59) && residents[x.focus].region === x.page)
    )
  )
    return false
  for (const group of [x.trust, x.active, x.choices])
    for (const key of Object.keys(group))
      if (key !== String(+key) || !within(+key, x.reached * 6 + 5)) return false
  for (const [i, n] of Object.entries(x.trust))
    if (!within(n, 4) || !n || (n === 4) !== Object.hasOwn(x.choices, i))
      return false
  for (const [i, choice] of Object.entries(x.choices))
    if (x.trust[i] !== 4 || !within(choice, 1)) return false
  for (const [i, n] of Object.entries(x.active)) {
    const job = current(x, i)
    if (!job || !within(n, goals[job.goal].count || 0)) return false
  }
  return true
}
